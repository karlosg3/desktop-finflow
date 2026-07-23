import { eq } from 'drizzle-orm';
import { db, isOnlineDatabaseAvailable } from '../db';
import { boxes as boxesTable } from '../db/schema';
import { Box, CreateBoxDTO } from '../interfaces';
import { accrueToNow, NUBOX_DEFAULT_ANNUAL_YIELD_PCT } from '../lib/interest';

let memoryBoxes: Box[] = [];

type BoxRow = {
  id: string;
  name: string;
  currentAmount: string;
  targetAmount: string;
  yieldRate: string | null;
  annualYieldPct: string | null;
  principalDeposited: string | null;
  lastAccrualAt: Date | null;
  category: string | null;
  createdAt: Date | null;
};

// Maps a DB row to a Box with interest accrued live up to "now" for display —
// the stored currentAmount/lastAccrualAt are only settled on deposit/withdraw (see below),
// not on every read, to avoid a write on every page load.
const toBox = (r: BoxRow): Box => {
  const annualYieldPct = Number(r.annualYieldPct ?? NUBOX_DEFAULT_ANNUAL_YIELD_PCT);
  const storedAmount = Number(r.currentAmount);
  const lastAccrualAt = r.lastAccrualAt || r.createdAt || new Date();
  const liveAmount = accrueToNow(storedAmount, annualYieldPct, lastAccrualAt);

  return {
    id: r.id,
    name: r.name,
    currentAmount: liveAmount,
    targetAmount: Number(r.targetAmount),
    yieldRate: r.yieldRate || '100% CDI',
    annualYieldPct,
    principalDeposited: Number(r.principalDeposited ?? 0),
    lastAccrualAt,
    category: r.category || 'General',
    createdAt: r.createdAt || undefined,
  };
};

// Applies the same live-accrual view used by the DB path to an in-memory record, without
// mutating the stored copy (mirrors toBox's read-time-only accrual behavior).
const liveMemoryBox = (b: Box): Box => ({
  ...b,
  currentAmount: accrueToNow(b.currentAmount, b.annualYieldPct, b.lastAccrualAt || new Date()),
});

// READ ALL FROM REAL DB
export const fetchBoxes = async (): Promise<Box[]> => {
  if (isOnlineDatabaseAvailable() && db) {
    try {
      const records = await db.select().from(boxesTable);
      return records.map((r) => toBox(r as unknown as BoxRow));
    } catch (err) {
      console.warn('[Box API] Neon DB read failed, falling back to memory store:', err);
    }
  }
  return memoryBoxes.map(liveMemoryBox);
};

// READ ONE FROM REAL DB
export const fetchBoxById = async (id: string): Promise<Box | null> => {
  if (isOnlineDatabaseAvailable() && db) {
    try {
      const [record] = await db.select().from(boxesTable).where(eq(boxesTable.id, id));
      return record ? toBox(record as unknown as BoxRow) : null;
    } catch (err) {
      console.warn('[Box API] Neon DB fetchById failed:', err);
    }
  }
  const found = memoryBoxes.find((b) => b.id === id);
  return found ? liveMemoryBox(found) : null;
};

// CREATE REAL DB ROW
export const createBox = async (dto: CreateBoxDTO): Promise<Box> => {
  const now = new Date();
  const annualYieldPct = dto.annualYieldPct ?? NUBOX_DEFAULT_ANNUAL_YIELD_PCT;

  if (isOnlineDatabaseAvailable() && db) {
    try {
      const [inserted] = await db
        .insert(boxesTable)
        .values({
          name: dto.name,
          currentAmount: dto.currentAmount.toFixed(2),
          targetAmount: dto.targetAmount.toFixed(2),
          yieldRate: dto.yieldRate,
          annualYieldPct: annualYieldPct.toFixed(2),
          principalDeposited: dto.currentAmount.toFixed(2),
          lastAccrualAt: now,
          category: dto.category,
        })
        .returning();

      if (inserted) return toBox(inserted as unknown as BoxRow);
    } catch (err) {
      console.warn('[Box API] Neon DB write failed, updating memory store:', err);
    }
  }

  const newBox: Box = {
    id: `box-${Date.now()}`,
    name: dto.name,
    currentAmount: dto.currentAmount,
    targetAmount: dto.targetAmount,
    yieldRate: dto.yieldRate,
    annualYieldPct,
    principalDeposited: dto.currentAmount,
    lastAccrualAt: now,
    category: dto.category,
    createdAt: now,
  };
  memoryBoxes.push(newBox);
  return newBox;
};

// UPDATE REAL DB ROW — non-monetary fields only (name/target/category/yield label & rate).
// Balance changes must go through depositToBox/withdrawFromBox so interest settles correctly.
export const updateBox = async (
  id: string,
  dto: Partial<Pick<CreateBoxDTO, 'name' | 'targetAmount' | 'yieldRate' | 'annualYieldPct' | 'category'>>
): Promise<Box | null> => {
  if (isOnlineDatabaseAvailable() && db) {
    try {
      const updateData: Record<string, unknown> = {};
      if (dto.name !== undefined) updateData.name = dto.name;
      if (dto.targetAmount !== undefined) updateData.targetAmount = dto.targetAmount.toFixed(2);
      if (dto.yieldRate !== undefined) updateData.yieldRate = dto.yieldRate;
      if (dto.annualYieldPct !== undefined)
        updateData.annualYieldPct = dto.annualYieldPct.toFixed(2);
      if (dto.category !== undefined) updateData.category = dto.category;

      const [updated] = await db
        .update(boxesTable)
        .set(updateData)
        .where(eq(boxesTable.id, id))
        .returning();

      if (updated) return toBox(updated as unknown as BoxRow);
    } catch (err) {
      console.warn('[Box API] Neon DB update failed:', err);
    }
  }

  const idx = memoryBoxes.findIndex((b) => b.id === id);
  if (idx !== -1) {
    memoryBoxes[idx] = { ...memoryBoxes[idx], ...dto };
    return liveMemoryBox(memoryBoxes[idx]);
  }
  return null;
};

// Settles interest accrued since lastAccrualAt, then applies a signed delta to the balance
// and to principalDeposited (deposit: positive delta; withdraw: negative delta, pre-clamped
// by the caller). Shared by depositToBox/withdrawFromBox for both DB and memory paths.
const settleAndAdjust = async (id: string, delta: number): Promise<Box | null> => {
  const now = new Date();

  if (isOnlineDatabaseAvailable() && db) {
    try {
      const [record] = await db.select().from(boxesTable).where(eq(boxesTable.id, id));
      if (!record) return null;

      const row = record as unknown as BoxRow;
      const annualYieldPct = Number(row.annualYieldPct ?? NUBOX_DEFAULT_ANNUAL_YIELD_PCT);
      const settledAmount = accrueToNow(
        Number(row.currentAmount),
        annualYieldPct,
        row.lastAccrualAt || row.createdAt || now
      );
      const newAmount = Math.max(0, settledAmount + delta);
      const newPrincipal = Math.max(0, Number(row.principalDeposited ?? 0) + delta);

      const [updated] = await db
        .update(boxesTable)
        .set({
          currentAmount: newAmount.toFixed(2),
          principalDeposited: newPrincipal.toFixed(2),
          lastAccrualAt: now,
        })
        .where(eq(boxesTable.id, id))
        .returning();

      if (updated) return toBox(updated as unknown as BoxRow);
    } catch (err) {
      console.warn('[Box API] Neon DB deposit/withdraw failed, updating memory store:', err);
    }
  }

  const idx = memoryBoxes.findIndex((b) => b.id === id);
  if (idx === -1) return null;

  const box = memoryBoxes[idx];
  const settledAmount = accrueToNow(
    box.currentAmount,
    box.annualYieldPct,
    box.lastAccrualAt || now
  );
  const updatedBox: Box = {
    ...box,
    currentAmount: Math.max(0, settledAmount + delta),
    principalDeposited: Math.max(0, box.principalDeposited + delta),
    lastAccrualAt: now,
  };
  memoryBoxes[idx] = updatedBox;
  return updatedBox;
};

export const depositToBox = async (id: string, amount: number): Promise<Box | null> => {
  if (amount <= 0) return fetchBoxById(id);
  return settleAndAdjust(id, amount);
};

export const withdrawFromBox = async (id: string, amount: number): Promise<Box | null> => {
  if (amount <= 0) return fetchBoxById(id);
  const current = await fetchBoxById(id);
  if (!current) return null;
  const clamped = Math.min(amount, current.currentAmount);
  return settleAndAdjust(id, -clamped);
};

// DELETE REAL DB ROW
export const deleteBox = async (id: string): Promise<boolean> => {
  if (isOnlineDatabaseAvailable() && db) {
    try {
      await db.delete(boxesTable).where(eq(boxesTable.id, id));
      return true;
    } catch (err) {
      console.warn('[Box API] Neon DB delete failed:', err);
    }
  }

  memoryBoxes = memoryBoxes.filter((b) => b.id !== id);
  return true;
};
