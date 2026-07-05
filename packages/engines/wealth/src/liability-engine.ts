import type { Liability } from '@atlas/data';
import { toSAR } from '@atlas/data';

export function liabilityValueInSAR(liability: Liability): number {
  return toSAR(liability.outstandingBalance, liability.currency);
}

export function calculateTotalLiabilities(liabilities: Liability[]): number {
  return liabilities.reduce((sum, l) => sum + liabilityValueInSAR(l), 0);
}

export function calculateMonthlyInstallments(liabilities: Liability[]): number {
  return liabilities.reduce((sum, l) => sum + (l.monthlyPayment ?? 0), 0);
}

export function debtToWealthRatio(totalDebt: number, netWorth: number): number {
  if (netWorth <= 0) return totalDebt > 0 ? 1 : 0;
  return totalDebt / (netWorth + totalDebt);
}

export function debtToIncomeRatio(totalDebt: number, monthlyIncome: number | null): number | null {
  if (!monthlyIncome || monthlyIncome <= 0) return null;
  return totalDebt / (monthlyIncome * 12);
}
