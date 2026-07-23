export interface Box {
  id: string;
  name: string;
  currentAmount: number;
  targetAmount: number;
  yieldRate: string;
  category: string;
  createdAt?: Date;
}

export type CreateBoxDTO = Omit<Box, 'id' | 'createdAt'>;
