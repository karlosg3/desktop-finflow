import { eq } from 'drizzle-orm';
import { db, isOnlineDatabaseAvailable } from '../db';
import { boxes as boxesTable } from '../db/schema';
import { Box, CreateBoxDTO } from '../interfaces';

let memoryBoxes: Box[] = [];

// READ ALL FROM REAL DB
export const fetchBoxes = async (): Promise<Box[]> => {
  if (isOnlineDatabaseAvailable() && db) {
    try {
      const records = await db.select().from(boxesTable);
      return records.map((r) => ({
        id: r.id,
        name: r.name,
        currentAmount: Number(r.currentAmount),
        targetAmount: Number(r.targetAmount),
        yieldRate: r.yieldRate || '100% CDI',
        category: r.category || 'General',
        createdAt: r.createdAt || undefined,
      }));
    } catch (err) {
      console.warn('[Box API] Neon DB read failed, falling back to memory store:', err);
    }
  }
  return memoryBoxes;
};

// READ ONE FROM REAL DB
export const fetchBoxById = async (id: string): Promise<Box | null> => {
  if (isOnlineDatabaseAvailable() && db) {
    try {
      const [record] = await db.select().from(boxesTable).where(eq(boxesTable.id, id));
      if (record) {
        return {
          id: record.id,
          name: record.name,
          currentAmount: Number(record.currentAmount),
          targetAmount: Number(record.targetAmount),
          yieldRate: record.yieldRate || '100% CDI',
          category: record.category || 'General',
          createdAt: record.createdAt || undefined,
        };
      }
      return null;
    } catch (err) {
      console.warn('[Box API] Neon DB fetchById failed:', err);
    }
  }
  return memoryBoxes.find((b) => b.id === id) || null;
};

// CREATE REAL DB ROW
export const createBox = async (dto: CreateBoxDTO): Promise<Box> => {
  if (isOnlineDatabaseAvailable() && db) {
    try {
      const [inserted] = await db
        .insert(boxesTable)
        .values({
          name: dto.name,
          currentAmount: dto.currentAmount.toFixed(2),
          targetAmount: dto.targetAmount.toFixed(2),
          yieldRate: dto.yieldRate,
          category: dto.category,
        })
        .returning();

      if (inserted) {
        return {
          id: inserted.id,
          name: inserted.name,
          currentAmount: Number(inserted.currentAmount),
          targetAmount: Number(inserted.targetAmount),
          yieldRate: inserted.yieldRate || '100% CDI',
          category: inserted.category || 'General',
          createdAt: inserted.createdAt || undefined,
        };
      }
    } catch (err) {
      console.warn('[Box API] Neon DB write failed, updating memory store:', err);
    }
  }

  const newBox: Box = {
    id: `box-${Date.now()}`,
    ...dto,
    createdAt: new Date(),
  };
  memoryBoxes.push(newBox);
  return newBox;
};

// UPDATE REAL DB ROW
export const updateBox = async (id: string, dto: Partial<CreateBoxDTO>): Promise<Box | null> => {
  if (isOnlineDatabaseAvailable() && db) {
    try {
      const updateData: Record<string, unknown> = {};
      if (dto.name !== undefined) updateData.name = dto.name;
      if (dto.currentAmount !== undefined) updateData.currentAmount = dto.currentAmount.toFixed(2);
      if (dto.targetAmount !== undefined) updateData.targetAmount = dto.targetAmount.toFixed(2);
      if (dto.yieldRate !== undefined) updateData.yieldRate = dto.yieldRate;
      if (dto.category !== undefined) updateData.category = dto.category;

      const [updated] = await db
        .update(boxesTable)
        .set(updateData)
        .where(eq(boxesTable.id, id))
        .returning();

      if (updated) {
        return {
          id: updated.id,
          name: updated.name,
          currentAmount: Number(updated.currentAmount),
          targetAmount: Number(updated.targetAmount),
          yieldRate: updated.yieldRate || '100% CDI',
          category: updated.category || 'General',
          createdAt: updated.createdAt || undefined,
        };
      }
    } catch (err) {
      console.warn('[Box API] Neon DB update failed:', err);
    }
  }

  const idx = memoryBoxes.findIndex((b) => b.id === id);
  if (idx !== -1) {
    memoryBoxes[idx] = { ...memoryBoxes[idx], ...dto };
    return memoryBoxes[idx];
  }
  return null;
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
