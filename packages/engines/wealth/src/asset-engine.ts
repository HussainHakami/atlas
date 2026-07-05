import type { Asset, Currency } from '@atlas/data';
import { toSAR } from '@atlas/data';

export function assetValueInSAR(asset: Asset): number {
  return toSAR(asset.value, asset.currency);
}

export function calculateTotalAssets(assets: Asset[]): number {
  return assets.reduce((sum, a) => sum + assetValueInSAR(a), 0);
}

export function groupAssetsByType(assets: Asset[]): Map<string, number> {
  const groups = new Map<string, number>();
  for (const asset of assets) {
    const value = assetValueInSAR(asset);
    groups.set(asset.type, (groups.get(asset.type) ?? 0) + value);
  }
  return groups;
}

export function convertCurrency(amount: number, from: Currency, to: Currency): number {
  const inSar = toSAR(amount, from);
  return inSar / toSAR(1, to);
}
