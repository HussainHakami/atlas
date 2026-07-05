import type { Asset, Liability, NetWorthSnapshot } from '@atlas/data';
import { assetValueInSAR } from './asset-engine.js';
import { liabilityValueInSAR } from './liability-engine.js';

export interface NetWorthResult {
  totalAssets: number;
  totalLiabilities: number;
  netWorth: number;
  breakdown: NetWorthSnapshot['breakdown'];
}

export function calculateNetWorth(assets: Asset[], liabilities: Liability[]): NetWorthResult {
  const totalAssets = assets.reduce((s, a) => s + assetValueInSAR(a), 0);
  const totalLiabilities = liabilities.reduce((s, l) => s + liabilityValueInSAR(l), 0);

  return {
    totalAssets,
    totalLiabilities,
    netWorth: totalAssets - totalLiabilities,
    breakdown: {
      assets: assets.map((a) => ({
        type: a.type,
        name: a.name,
        value: assetValueInSAR(a),
      })),
      liabilities: liabilities.map((l) => ({
        type: l.type,
        name: l.name,
        value: liabilityValueInSAR(l),
      })),
    },
  };
}

export function createSnapshot(
  assets: Asset[],
  liabilities: Liability[],
  id = crypto.randomUUID(),
): NetWorthSnapshot {
  const result = calculateNetWorth(assets, liabilities);
  return {
    id,
    ...result,
    capturedAt: new Date(),
  };
}
