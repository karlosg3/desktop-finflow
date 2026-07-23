export interface Installment {
  id: string;
  description: string;
  cardId: string;
  totalAmount: number;
  totalInstallments: number;
  remainingInstallments: number;
  monthlyAmount: number;
  category: string;
  startDate?: string;
  createdAt?: Date;
}

export type CreateInstallmentDTO = Omit<Installment, 'id' | 'createdAt'>;
