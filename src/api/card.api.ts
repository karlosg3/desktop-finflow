import { eq } from 'drizzle-orm';
import { db, isOnlineDatabaseAvailable } from '../db';
import { cards as cardsTable } from '../db/schema';
import { Card, CreateCardDTO, CardType } from '../interfaces';

let memoryCards: Card[] = [];

// READ ALL FROM REAL DB
export const fetchCards = async (): Promise<Card[]> => {
  if (isOnlineDatabaseAvailable() && db) {
    try {
      const records = await db.select().from(cardsTable);
      return records.map((r) => ({
        id: r.id,
        name: r.name,
        cardType: (r.cardType || 'credit') as CardType,
        balance: Number(r.balance || 0),
        limit: Number(r.creditLimit || 0),
        userLimit: r.userLimit ? Number(r.userLimit) : undefined,
        closingDay: r.closingDay,
        dueDay: r.dueDay,
        color: r.color || undefined,
        createdAt: r.createdAt || undefined,
      }));
    } catch (err) {
      console.warn('[Card API] Neon DB read failed, falling back to memory store:', err);
    }
  }
  return memoryCards;
};

// READ ONE FROM REAL DB
export const fetchCardById = async (id: string): Promise<Card | null> => {
  if (isOnlineDatabaseAvailable() && db) {
    try {
      const [record] = await db.select().from(cardsTable).where(eq(cardsTable.id, id));
      if (record) {
        return {
          id: record.id,
          name: record.name,
          cardType: (record.cardType || 'credit') as CardType,
          balance: Number(record.balance || 0),
          limit: Number(record.creditLimit || 0),
          userLimit: record.userLimit ? Number(record.userLimit) : undefined,
          closingDay: record.closingDay,
          dueDay: record.dueDay,
          color: record.color || undefined,
          createdAt: record.createdAt || undefined,
        };
      }
      return null;
    } catch (err) {
      console.warn('[Card API] Neon DB fetchById failed:', err);
    }
  }
  return memoryCards.find((c) => c.id === id) || null;
};

// CREATE REAL DB ROW
export const createCard = async (dto: CreateCardDTO): Promise<Card> => {
  if (isOnlineDatabaseAvailable() && db) {
    try {
      const [inserted] = await db
        .insert(cardsTable)
        .values({
          name: dto.name,
          cardType: dto.cardType || 'credit',
          balance: (dto.balance || 0).toFixed(2),
          creditLimit: (dto.limit || 0).toFixed(2),
          userLimit: dto.userLimit !== undefined ? dto.userLimit.toFixed(2) : null,
          closingDay: dto.closingDay || 5,
          dueDay: dto.dueDay || 12,
          color: dto.color,
        })
        .returning();

      if (inserted) {
        return {
          id: inserted.id,
          name: inserted.name,
          cardType: (inserted.cardType || 'credit') as CardType,
          balance: Number(inserted.balance || 0),
          limit: Number(inserted.creditLimit || 0),
          userLimit: inserted.userLimit ? Number(inserted.userLimit) : undefined,
          closingDay: inserted.closingDay,
          dueDay: inserted.dueDay,
          color: inserted.color || undefined,
          createdAt: inserted.createdAt || undefined,
        };
      }
    } catch (err) {
      console.warn('[Card API] Neon DB write failed, updating memory store:', err);
    }
  }

  const newCard: Card = {
    id: `card-${Date.now()}`,
    ...dto,
    createdAt: new Date(),
  };
  memoryCards.push(newCard);
  return newCard;
};

// UPDATE REAL DB ROW
export const updateCard = async (id: string, dto: Partial<CreateCardDTO>): Promise<Card | null> => {
  if (isOnlineDatabaseAvailable() && db) {
    try {
      const updateData: Record<string, unknown> = {};
      if (dto.name !== undefined) updateData.name = dto.name;
      if (dto.cardType !== undefined) updateData.cardType = dto.cardType;
      if (dto.balance !== undefined) updateData.balance = dto.balance.toFixed(2);
      if (dto.limit !== undefined) updateData.creditLimit = dto.limit.toFixed(2);
      if (dto.userLimit !== undefined)
        updateData.userLimit = dto.userLimit ? dto.userLimit.toFixed(2) : null;
      if (dto.closingDay !== undefined) updateData.closingDay = dto.closingDay;
      if (dto.dueDay !== undefined) updateData.dueDay = dto.dueDay;
      if (dto.color !== undefined) updateData.color = dto.color;

      const [updated] = await db
        .update(cardsTable)
        .set(updateData)
        .where(eq(cardsTable.id, id))
        .returning();

      if (updated) {
        return {
          id: updated.id,
          name: updated.name,
          cardType: (updated.cardType || 'credit') as CardType,
          balance: Number(updated.balance || 0),
          limit: Number(updated.creditLimit || 0),
          userLimit: updated.userLimit ? Number(updated.userLimit) : undefined,
          closingDay: updated.closingDay,
          dueDay: updated.dueDay,
          color: updated.color || undefined,
          createdAt: updated.createdAt || undefined,
        };
      }
    } catch (err) {
      console.warn('[Card API] Neon DB update failed:', err);
    }
  }

  const idx = memoryCards.findIndex((c) => c.id === id);
  if (idx !== -1) {
    memoryCards[idx] = { ...memoryCards[idx], ...dto };
    return memoryCards[idx];
  }
  return null;
};

// DELETE REAL DB ROW
export const deleteCard = async (id: string): Promise<boolean> => {
  if (isOnlineDatabaseAvailable() && db) {
    try {
      await db.delete(cardsTable).where(eq(cardsTable.id, id));
      return true;
    } catch (err) {
      console.warn('[Card API] Neon DB delete failed:', err);
    }
  }

  memoryCards = memoryCards.filter((c) => c.id !== id);
  return true;
};
