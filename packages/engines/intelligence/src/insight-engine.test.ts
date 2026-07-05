import { describe, expect, it } from 'vitest';
import { generateInsights } from '../src/index.js';
import { calculateWealthState } from '@atlas/wealth-engine';
import type { Asset } from '@atlas/data';

describe('Insight Engine', () => {
  it('returns at most 3 insights', () => {
    const assets: Asset[] = [{
      id: '1', type: 'bank', name: 'Bank', value: 100_000,
      currency: 'SAR', createdAt: new Date(), updatedAt: new Date(),
    }];
    const state = calculateWealthState({ assets, liabilities: [], goals: [], snapshots: [] });
    const insights = generateInsights(state);
    expect(insights.length).toBeLessThanOrEqual(3);
    expect(insights.length).toBeGreaterThan(0);
  });
});
