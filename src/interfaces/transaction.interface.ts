export interface Transaction {
  id: string;
  type: 'income' | 'expense';
  description: string;
  amount: number;
  date: string;
  category: string;
  accountId: string;
  createdAt?: Date;
}

export type CreateTransactionDTO = Omit<Transaction, 'id' | 'createdAt'>;
