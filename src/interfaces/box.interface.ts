export interface Box {
  id: string;
  name: string;
  currentAmount: number;
  targetAmount: number;
  yieldRate: string;
  annualYieldPct: number;
  principalDeposited: number;
  lastAccrualAt?: Date;
  category: string;
  createdAt?: Date;
}

export interface CreateBoxDTO {
  name: string;
  currentAmount: number;
  targetAmount: number;
  yieldRate: string;
  annualYieldPct?: number;
  category: string;
}
