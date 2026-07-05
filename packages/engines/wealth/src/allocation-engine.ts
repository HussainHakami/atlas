import type { Asset, AssetType, TargetAllocationItem } from '@atlas/data';
import { ASSET_CATEGORY_LABELS } from '@atlas/data';
import { assetValueInSAR } from './asset-engine.js';

export interface AllocationItem {
  category: AssetType;
  value: number;
  percentage: number;
  icon: string;
  labelAr: string;
  labelEn: string;
}

export interface AllocationDeviation {
  category: AssetType;
  actual: number;
  target: number;
  deviation: number;
}

export function calculateAllocation(assets: Asset[]): AllocationItem[] {
  const total = assets.reduce((s, a) => s + assetValueInSAR(a), 0);
  if (total === 0) return [];

  const groups = new Map<AssetType, number>();
  for (const asset of assets) {
    groups.set(asset.type, (groups.get(asset.type) ?? 0) + assetValueInSAR(asset));
  }

  return Array.from(groups.entries())
    .map(([category, value]) => {
      const labels = ASSET_CATEGORY_LABELS[category];
      return {
        category,
        value,
        percentage: Math.round((value / total) * 1000) / 10,
        icon: labels.icon,
        labelAr: labels.ar,
        labelEn: labels.en,
      };
    })
    .sort((a, b) => b.value - a.value);
}

export function compareToTarget(
  actual: AllocationItem[],
  target: TargetAllocationItem[],
): AllocationDeviation[] {
  const deviations: AllocationDeviation[] = [];
  for (const t of target) {
    const found = actual.find((a) => a.category === t.type);
    const actualPct = found?.percentage ?? 0;
    const deviation = actualPct - t.percentage;
    if (Math.abs(deviation) >= 5) {
      deviations.push({
        category: t.type,
        actual: actualPct,
        target: t.percentage,
        deviation,
      });
    }
  }
  return deviations.sort((a, b) => Math.abs(b.deviation) - Math.abs(a.deviation));
}

export function getConcentrationRisk(allocation: AllocationItem[]): number {
  if (allocation.length === 0) return 0;
  return Math.max(...allocation.map((a) => a.percentage)) / 100;
}
