export interface Account {
  id: string;
  name: string;
  balance: number;
  type: 'checking' | 'savings' | 'investment';
  color?: string;
  icon?: string;
  createdAt?: Date;
}

export type CreateAccountDTO = Omit<Account, 'id' | 'createdAt'>;
