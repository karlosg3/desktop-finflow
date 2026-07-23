export type CardType = 'credit' | 'debit';

export interface Card {
  id: string;
  name: string;
  cardType?: CardType;
  // Debit Card
  balance?: number;
  // Credit Card
  limit: number; // Real bank limit
  userLimit?: number; // Inner user-established limit
  closingDay: number;
  dueDay: number;
  color?: string;
  createdAt?: Date;
}

export type CreateCardDTO = Omit<Card, 'id' | 'createdAt'>;
