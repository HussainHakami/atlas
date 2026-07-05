import { describe, expect, it } from 'vitest';
import { calculateNetWorth } from '../src/net-worth-engine.js';
import type { Asset, Liability } from '@atlas/data';

const asset = (partial: Partial<Asset> & Pick<Asset, 'type' | 'name' | 'value'>): Asset => ({
  id: '1',
  currency: 'SAR',
  createdAt: new Date(),
  updatedAt: new Date(),
  ...partial,
});

const liability = (partial: Partial<Liability> & Pick<Liability, 'type' | 'name' | 'outstandingBalance'>): Liability => ({
  id: '1',
  currency: 'SAR',
  createdAt: new Date(),
  updatedAt: new Date(),
  ...partial,
});

describe('Net Worth Engine', () => {
  it('calculates net worth as assets minus liabilities', () => {
    const result = calculateNetWorth(
      [asset({ type: 'bank', name: 'Bank', value: 500_000 })],
      [liability({ type: 'credit_card', name: 'Card', outstandingBalance: 50_000 })],
    );
    expect(result.netWorth).toBe(450_000);
    expect(result.totalAssets).toBe(500_000);
    expect(result.totalLiabilities).toBe(50_000);
  });
});

describe('Health Score Engine', () => {
  it('returns score out of 100', async () => {
    const { calculateHealthScore } = await import('../src/health-score-engine.js');
    const score = calculateHealthScore({
      allocation: [{ category: 'bank', value: 100, percentage: 50, icon: '🏦', labelAr: 'بنك', labelEn: 'Bank' }],
      totalDebt: 10_000,
      netWorth: 90_000,
      goals: [],
    });
    expect(score.total).toBeLessThanOrEqual(100);
    expect(score.factors).toHaveLength(5);
  });
});
