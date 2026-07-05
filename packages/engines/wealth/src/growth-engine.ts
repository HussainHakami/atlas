import type { NetWorthSnapshot } from '@atlas/data';

export interface Change {
  amount: number;
  percentage: number;
}

export interface GrowthMetrics {
  daily: Change;
  weekly: Change;
  monthly: Change;
  yearly: Change;
  sinceInception: Change;
}

function calcChange(current: number, previous: number): Change {
  const amount = current - previous;
  const percentage = previous !== 0 ? (amount / Math.abs(previous)) * 100 : current > 0 ? 100 : 0;
  return {
    amount: Math.round(amount),
    percentage: Math.round(percentage * 10) / 10,
  };
}

function findSnapshotNear(
  snapshots: NetWorthSnapshot[],
  daysAgo: number,
): NetWorthSnapshot | null {
  if (snapshots.length === 0) return null;
  const target = Date.now() - daysAgo * 24 * 60 * 60 * 1000;
  const sorted = [...snapshots].sort(
    (a, b) => Math.abs(a.capturedAt.getTime() - target) - Math.abs(b.capturedAt.getTime() - target),
  );
  return sorted[0] ?? null;
}

export function calculateGrowth(
  snapshots: NetWorthSnapshot[],
  currentNetWorth: number,
): GrowthMetrics {
  const daily = findSnapshotNear(snapshots, 1);
  const weekly = findSnapshotNear(snapshots, 7);
  const monthly = findSnapshotNear(snapshots, 30);
  const yearly = findSnapshotNear(snapshots, 365);
  const first = snapshots.length > 0
    ? [...snapshots].sort((a, b) => a.capturedAt.getTime() - b.capturedAt.getTime())[0]
    : null;

  return {
    daily: calcChange(currentNetWorth, daily?.netWorth ?? currentNetWorth),
    weekly: calcChange(currentNetWorth, weekly?.netWorth ?? currentNetWorth),
    monthly: calcChange(currentNetWorth, monthly?.netWorth ?? currentNetWorth),
    yearly: calcChange(currentNetWorth, yearly?.netWorth ?? currentNetWorth),
    sinceInception: calcChange(currentNetWorth, first?.netWorth ?? currentNetWorth),
  };
}

export interface GrowthAttribution {
  source: string;
  amount: number;
  labelAr: string;
  labelEn: string;
}

export function explainGrowth(
  current: NetWorthSnapshot,
  previous: NetWorthSnapshot | null,
): GrowthAttribution[] {
  if (!previous) return [];
  const diff = current.netWorth - previous.netWorth;
  if (Math.abs(diff) < 1) return [];

  return [
    {
      source: 'net_change',
      amount: diff,
      labelAr: diff >= 0 ? 'صافي التغيّر' : 'صافي الانخفاض',
      labelEn: diff >= 0 ? 'Net change' : 'Net decrease',
    },
  ];
}
