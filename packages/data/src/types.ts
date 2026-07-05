export type Currency = 'SAR' | 'USD' | 'EUR' | 'AED';

export type AssetType =
  | 'cash'
  | 'bank'
  | 'stocks_sa'
  | 'stocks_global'
  | 'funds'
  | 'crypto'
  | 'gold'
  | 'real_estate'
  | 'business'
  | 'retirement';

export type LiabilityType =
  | 'credit_card'
  | 'personal_loan'
  | 'mortgage'
  | 'car_finance'
  | 'other';

export type GoalType =
  | 'emergency_fund'
  | 'retirement'
  | 'home'
  | 'education'
  | 'custom';

export type MilestoneType =
  | 'first_asset'
  | 'first_100k'
  | 'first_500k'
  | 'first_1m'
  | 'first_property'
  | 'debt_free'
  | 'goal_achieved'
  | 'custom';

export interface Money {
  amount: number;
  currency: Currency;
}

export interface Asset {
  id: string;
  type: AssetType;
  name: string;
  value: number;
  currency: Currency;
  metadata?: Record<string, unknown>;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Liability {
  id: string;
  type: LiabilityType;
  name: string;
  outstandingBalance: number;
  monthlyPayment?: number;
  interestRate?: number;
  currency: Currency;
  createdAt: Date;
  updatedAt: Date;
}

export interface Goal {
  id: string;
  type: GoalType;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate?: Date;
  monthlyContribution: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Milestone {
  id: string;
  type: MilestoneType;
  title: string;
  description?: string;
  amount?: number;
  occurredAt: Date;
  isAutomatic: boolean;
}

export interface NetWorthSnapshot {
  id: string;
  totalAssets: number;
  totalLiabilities: number;
  netWorth: number;
  breakdown: {
    assets: { type: AssetType; name: string; value: number }[];
    liabilities: { type: LiabilityType; name: string; value: number }[];
  };
  capturedAt: Date;
}

export interface TargetAllocationItem {
  type: AssetType;
  percentage: number;
}

export const ASSET_CATEGORY_LABELS: Record<AssetType, { ar: string; en: string; icon: string }> = {
  cash: { ar: 'نقد', en: 'Cash', icon: '💵' },
  bank: { ar: 'بنك', en: 'Bank', icon: '🏦' },
  stocks_sa: { ar: 'أسهم سعودية', en: 'SA Stocks', icon: '📈' },
  stocks_global: { ar: 'أسهم عالمية', en: 'Global Stocks', icon: '🌍' },
  funds: { ar: 'صناديق', en: 'Funds', icon: '📊' },
  crypto: { ar: 'عملات رقمية', en: 'Crypto', icon: '₿' },
  gold: { ar: 'ذهب', en: 'Gold', icon: '🥇' },
  real_estate: { ar: 'عقارات', en: 'Real Estate', icon: '🏠' },
  business: { ar: 'أعمال', en: 'Business', icon: '💼' },
  retirement: { ar: 'تقاعد', en: 'Retirement', icon: '🏖️' },
};

export const DEFAULT_TARGET_ALLOCATION: TargetAllocationItem[] = [
  { type: 'cash', percentage: 10 },
  { type: 'bank', percentage: 5 },
  { type: 'stocks_sa', percentage: 15 },
  { type: 'stocks_global', percentage: 15 },
  { type: 'funds', percentage: 10 },
  { type: 'real_estate', percentage: 30 },
  { type: 'gold', percentage: 5 },
  { type: 'crypto', percentage: 5 },
  { type: 'business', percentage: 10 },
  { type: 'retirement', percentage: 5 },
];

export const FX_RATES_TO_SAR: Record<Currency, number> = {
  SAR: 1,
  USD: 3.75,
  EUR: 4.05,
  AED: 1.02,
};

export function toSAR(amount: number, currency: Currency): number {
  return amount * FX_RATES_TO_SAR[currency];
}
