import { eq } from 'drizzle-orm';
import { db, isOnlineDatabaseAvailable } from '../db';
import { accounts as accountsTable } from '../db/schema';
import { Account, CreateAccountDTO } from '../interfaces';

let memoryAccounts: Account[] = [];

// READ ALL FROM REAL DB
export const fetchAccounts = async (): Promise<Account[]> => {
  if (isOnlineDatabaseAvailable() && db) {
    try {
      const records = await db.select().from(accountsTable);
      return records.map((r) => ({
        id: r.id,
        name: r.name,
        balance: Number(r.balance),
        type: r.accountType as Account['type'],
        color: r.color || undefined,
        icon: r.icon || undefined,
        createdAt: r.createdAt || undefined,
      }));
    } catch (err) {
      console.warn('[Account API] Neon DB read failed, falling back to memory store:', err);
    }
  }
  return memoryAccounts;
};

// READ ONE FROM REAL DB
export const fetchAccountById = async (id: string): Promise<Account | null> => {
  if (isOnlineDatabaseAvailable() && db) {
    try {
      const [record] = await db.select().from(accountsTable).where(eq(accountsTable.id, id));
      if (record) {
        return {
          id: record.id,
          name: record.name,
          balance: Number(record.balance),
          type: record.accountType as Account['type'],
          color: record.color || undefined,
          icon: record.icon || undefined,
          createdAt: record.createdAt || undefined,
        };
      }
      return null;
    } catch (err) {
      console.warn('[Account API] Neon DB fetchById failed:', err);
    }
  }
  return memoryAccounts.find((a) => a.id === id) || null;
};

// CREATE REAL DB ROW
export const createAccount = async (dto: CreateAccountDTO): Promise<Account> => {
  if (isOnlineDatabaseAvailable() && db) {
    try {
      const [inserted] = await db
        .insert(accountsTable)
        .values({
          name: dto.name,
          balance: dto.balance.toFixed(2),
          accountType: dto.type,
          color: dto.color,
          icon: dto.icon,
        })
        .returning();

      if (inserted) {
        return {
          id: inserted.id,
          name: inserted.name,
          balance: Number(inserted.balance),
          type: inserted.accountType as Account['type'],
          color: inserted.color || undefined,
          icon: inserted.icon || undefined,
          createdAt: inserted.createdAt || undefined,
        };
      }
    } catch (err) {
      console.warn('[Account API] Neon DB write failed, updating memory store:', err);
    }
  }

  const newAccount: Account = {
    id: `acc-${Date.now()}`,
    ...dto,
    createdAt: new Date(),
  };
  memoryAccounts.push(newAccount);
  return newAccount;
};

// UPDATE REAL DB ROW
export const updateAccount = async (
  id: string,
  dto: Partial<CreateAccountDTO>
): Promise<Account | null> => {
  if (isOnlineDatabaseAvailable() && db) {
    try {
      const updateData: Record<string, unknown> = {};
      if (dto.name !== undefined) updateData.name = dto.name;
      if (dto.balance !== undefined) updateData.balance = dto.balance.toFixed(2);
      if (dto.type !== undefined) updateData.accountType = dto.type;
      if (dto.color !== undefined) updateData.color = dto.color;
      if (dto.icon !== undefined) updateData.icon = dto.icon;

      const [updated] = await db
        .update(accountsTable)
        .set(updateData)
        .where(eq(accountsTable.id, id))
        .returning();

      if (updated) {
        return {
          id: updated.id,
          name: updated.name,
          balance: Number(updated.balance),
          type: updated.accountType as Account['type'],
          color: updated.color || undefined,
          icon: updated.icon || undefined,
          createdAt: updated.createdAt || undefined,
        };
      }
    } catch (err) {
      console.warn('[Account API] Neon DB update failed:', err);
    }
  }

  const idx = memoryAccounts.findIndex((a) => a.id === id);
  if (idx !== -1) {
    memoryAccounts[idx] = { ...memoryAccounts[idx], ...dto };
    return memoryAccounts[idx];
  }
  return null;
};

// DELETE REAL DB ROW
export const deleteAccount = async (id: string): Promise<boolean> => {
  if (isOnlineDatabaseAvailable() && db) {
    try {
      await db.delete(accountsTable).where(eq(accountsTable.id, id));
      return true;
    } catch (err) {
      console.warn('[Account API] Neon DB delete failed:', err);
    }
  }

  memoryAccounts = memoryAccounts.filter((a) => a.id !== id);
  return true;
};
