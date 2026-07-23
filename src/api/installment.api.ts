import { eq } from 'drizzle-orm';
import { db, isOnlineDatabaseAvailable } from '../db';
import { installments as installmentsTable } from '../db/schema';
import { Installment, CreateInstallmentDTO } from '../interfaces';

let memoryInstallments: Installment[] = [];

// READ ALL FROM REAL DB
export const fetchInstallments = async (): Promise<Installment[]> => {
  if (isOnlineDatabaseAvailable() && db) {
    try {
      const records = await db.select().from(installmentsTable);
      return records.map((r) => ({
        id: r.id,
        description: r.description,
        cardId: r.cardId || '',
        totalAmount: Number(r.totalAmount),
        totalInstallments: r.totalInstallments,
        remainingInstallments: r.remainingInstallments,
        monthlyAmount: Number(r.monthlyAmount),
        category: r.category || 'General',
        startDate: r.startDate || undefined,
        createdAt: r.createdAt || undefined,
      }));
    } catch (err) {
      console.warn('[Installment API] Neon DB read failed, falling back to memory store:', err);
    }
  }
  return memoryInstallments;
};

// READ ONE FROM REAL DB
export const fetchInstallmentById = async (id: string): Promise<Installment | null> => {
  if (isOnlineDatabaseAvailable() && db) {
    try {
      const [record] = await db
        .select()
        .from(installmentsTable)
        .where(eq(installmentsTable.id, id));
      if (record) {
        return {
          id: record.id,
          description: record.description,
          cardId: record.cardId || '',
          totalAmount: Number(record.totalAmount),
          totalInstallments: record.totalInstallments,
          remainingInstallments: record.remainingInstallments,
          monthlyAmount: Number(record.monthlyAmount),
          category: record.category || 'General',
          startDate: record.startDate || undefined,
          createdAt: record.createdAt || undefined,
        };
      }
      return null;
    } catch (err) {
      console.warn('[Installment API] Neon DB fetchById failed:', err);
    }
  }
  return memoryInstallments.find((i) => i.id === id) || null;
};

// CREATE REAL DB ROW
export const createInstallment = async (dto: CreateInstallmentDTO): Promise<Installment> => {
  if (isOnlineDatabaseAvailable() && db) {
    try {
      const valuesToInsert: Record<string, unknown> = {
        description: dto.description,
        totalAmount: dto.totalAmount.toFixed(2),
        totalInstallments: dto.totalInstallments,
        remainingInstallments: dto.remainingInstallments,
        monthlyAmount: dto.monthlyAmount.toFixed(2),
        category: dto.category,
      };

      // Only pass cardId if it is non-empty
      if (dto.cardId && dto.cardId.trim().length > 0) {
        valuesToInsert.cardId = dto.cardId;
      }

      const [inserted] = await db
        .insert(installmentsTable)
        .values(valuesToInsert as any)
        .returning();

      if (inserted) {
        return {
          id: inserted.id,
          description: inserted.description,
          cardId: inserted.cardId || '',
          totalAmount: Number(inserted.totalAmount),
          totalInstallments: inserted.totalInstallments,
          remainingInstallments: inserted.remainingInstallments,
          monthlyAmount: Number(inserted.monthlyAmount),
          category: inserted.category || 'General',
          startDate: inserted.startDate || undefined,
          createdAt: inserted.createdAt || undefined,
        };
      }
    } catch (err) {
      console.warn('[Installment API] Neon DB write failed, updating memory store:', err);
    }
  }

  const newInst: Installment = {
    id: `inst-${Date.now()}`,
    ...dto,
    createdAt: new Date(),
  };
  memoryInstallments.push(newInst);
  return newInst;
};

// UPDATE REAL DB ROW
export const updateInstallment = async (
  id: string,
  dto: Partial<CreateInstallmentDTO>
): Promise<Installment | null> => {
  if (isOnlineDatabaseAvailable() && db) {
    try {
      const updateData: Record<string, unknown> = {};
      if (dto.description !== undefined) updateData.description = dto.description;
      if (dto.cardId !== undefined && dto.cardId.trim().length > 0) updateData.cardId = dto.cardId;
      if (dto.totalAmount !== undefined) updateData.totalAmount = dto.totalAmount.toFixed(2);
      if (dto.totalInstallments !== undefined) updateData.totalInstallments = dto.totalInstallments;
      if (dto.remainingInstallments !== undefined)
        updateData.remainingInstallments = dto.remainingInstallments;
      if (dto.monthlyAmount !== undefined) updateData.monthlyAmount = dto.monthlyAmount.toFixed(2);
      if (dto.category !== undefined) updateData.category = dto.category;

      const [updated] = await db
        .update(installmentsTable)
        .set(updateData)
        .where(eq(installmentsTable.id, id))
        .returning();

      if (updated) {
        return {
          id: updated.id,
          description: updated.description,
          cardId: updated.cardId || '',
          totalAmount: Number(updated.totalAmount),
          totalInstallments: updated.totalInstallments,
          remainingInstallments: updated.remainingInstallments,
          monthlyAmount: Number(updated.monthlyAmount),
          category: updated.category || 'General',
          startDate: updated.startDate || undefined,
          createdAt: updated.createdAt || undefined,
        };
      }
    } catch (err) {
      console.warn('[Installment API] Neon DB update failed:', err);
    }
  }

  const idx = memoryInstallments.findIndex((i) => i.id === id);
  if (idx !== -1) {
    memoryInstallments[idx] = { ...memoryInstallments[idx], ...dto };
    return memoryInstallments[idx];
  }
  return null;
};

// DELETE REAL DB ROW
export const deleteInstallment = async (id: string): Promise<boolean> => {
  if (isOnlineDatabaseAvailable() && db) {
    try {
      await db.delete(installmentsTable).where(eq(installmentsTable.id, id));
      return true;
    } catch (err) {
      console.warn('[Installment API] Neon DB delete failed:', err);
    }
  }

  memoryInstallments = memoryInstallments.filter((i) => i.id !== id);
  return true;
};
