import { eq } from 'drizzle-orm';
import { db, isOnlineDatabaseAvailable } from '../db';
import { transactions as transactionsTable } from '../db/schema';
import { Transaction, CreateTransactionDTO } from '../interfaces';

let memoryTransactions: Transaction[] = [];

// READ ALL FROM REAL DB
export const fetchTransactions = async (): Promise<Transaction[]> => {
  if (isOnlineDatabaseAvailable() && db) {
    try {
      const records = await db.select().from(transactionsTable);
      return records.map((r) => ({
        id: r.id,
        type: r.type as Transaction['type'],
        description: r.description,
        amount: Number(r.amount),
        date: r.transactionDate,
        category: r.category,
        accountId: r.accountId || '',
        createdAt: r.createdAt || undefined,
      }));
    } catch (err) {
      console.warn('[Transaction API] Neon DB read failed, falling back to memory store:', err);
    }
  }
  return memoryTransactions;
};

// READ ONE FROM REAL DB
export const fetchTransactionById = async (id: string): Promise<Transaction | null> => {
  if (isOnlineDatabaseAvailable() && db) {
    try {
      const [record] = await db
        .select()
        .from(transactionsTable)
        .where(eq(transactionsTable.id, id));
      if (record) {
        return {
          id: record.id,
          type: record.type as Transaction['type'],
          description: record.description,
          amount: Number(record.amount),
          date: record.transactionDate,
          category: record.category,
          accountId: record.accountId || '',
          createdAt: record.createdAt || undefined,
        };
      }
      return null;
    } catch (err) {
      console.warn('[Transaction API] Neon DB fetchById failed:', err);
    }
  }
  return memoryTransactions.find((t) => t.id === id) || null;
};

// CREATE REAL DB ROW
export const createTransaction = async (dto: CreateTransactionDTO): Promise<Transaction> => {
  if (isOnlineDatabaseAvailable() && db) {
    try {
      const valuesToInsert: Record<string, unknown> = {
        type: dto.type,
        description: dto.description,
        amount: dto.amount.toFixed(2),
        transactionDate: dto.date,
        category: dto.category,
      };

      if (dto.accountId && dto.accountId.trim().length > 0) {
        valuesToInsert.accountId = dto.accountId;
      }

      const [inserted] = await db
        .insert(transactionsTable)
        .values(valuesToInsert as any)
        .returning();

      if (inserted) {
        return {
          id: inserted.id,
          type: inserted.type as Transaction['type'],
          description: inserted.description,
          amount: Number(inserted.amount),
          date: inserted.transactionDate,
          category: inserted.category,
          accountId: inserted.accountId || '',
          createdAt: inserted.createdAt || undefined,
        };
      }
    } catch (err) {
      console.warn('[Transaction API] Neon DB write failed, updating memory store:', err);
    }
  }

  const newTx: Transaction = {
    id: `tx-${Date.now()}`,
    ...dto,
    createdAt: new Date(),
  };
  memoryTransactions.push(newTx);
  return newTx;
};

// UPDATE REAL DB ROW
export const updateTransaction = async (
  id: string,
  dto: Partial<CreateTransactionDTO>
): Promise<Transaction | null> => {
  if (isOnlineDatabaseAvailable() && db) {
    try {
      const updateData: Record<string, unknown> = {};
      if (dto.type !== undefined) updateData.type = dto.type;
      if (dto.description !== undefined) updateData.description = dto.description;
      if (dto.amount !== undefined) updateData.amount = dto.amount.toFixed(2);
      if (dto.date !== undefined) updateData.transactionDate = dto.date;
      if (dto.category !== undefined) updateData.category = dto.category;
      if (dto.accountId !== undefined && dto.accountId.trim().length > 0)
        updateData.accountId = dto.accountId;

      const [updated] = await db
        .update(transactionsTable)
        .set(updateData)
        .where(eq(transactionsTable.id, id))
        .returning();

      if (updated) {
        return {
          id: updated.id,
          type: updated.type as Transaction['type'],
          description: updated.description,
          amount: Number(updated.amount),
          date: updated.transactionDate,
          category: updated.category,
          accountId: updated.accountId || '',
          createdAt: updated.createdAt || undefined,
        };
      }
    } catch (err) {
      console.warn('[Transaction API] Neon DB update failed:', err);
    }
  }

  const idx = memoryTransactions.findIndex((t) => t.id === id);
  if (idx !== -1) {
    memoryTransactions[idx] = { ...memoryTransactions[idx], ...dto };
    return memoryTransactions[idx];
  }
  return null;
};

// DELETE REAL DB ROW
export const deleteTransaction = async (id: string): Promise<boolean> => {
  if (isOnlineDatabaseAvailable() && db) {
    try {
      await db.delete(transactionsTable).where(eq(transactionsTable.id, id));
      return true;
    } catch (err) {
      console.warn('[Transaction API] Neon DB delete failed:', err);
    }
  }

  memoryTransactions = memoryTransactions.filter((t) => t.id !== id);
  return true;
};
