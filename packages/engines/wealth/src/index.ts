import type {
  Asset,
  Goal,
  Liability,
  NetWorthSnapshot,
  TargetAllocationItem,
} from '@atlas/data';
import { DEFAULT_TARGET_ALLOCATION } from '@atlas/data';
import { calculateAllocation, compareToTarget } from './allocation-engine.js';
import { calculateGoalProgress } from './goal-engine.js';
import { calculateGrowth } from './growth-engine.js';
import { calculateHealthScore } from './health-score-engine.js';
import { calculateTotalLiabilities } from './liability-engine.js';
import { calculateNetWorth, createSnapshot } from './net-worth-engine.js';

export { createSnapshot } from './net-worth-engine.js';
export type { NetWorthResult } from './net-worth-engine.js';

export interface WealthInput {
  assets: Asset[];
  liabilities: Liability[];
  goals: Goal[];
  snapshots: NetWorthSnapshot[];
  targetAllocation?: TargetAllocationItem[];
  savingsRate?: number;
  monthlyIncome?: number;
}

export interface WealthState {
  netWorth: ReturnType<typeof calculateNetWorth>;
  allocation: ReturnType<typeof calculateAllocation>;
  allocationDeviations: ReturnType<typeof compareToTarget>;
  growth: ReturnType<typeof calculateGrowth>;
  goals: ReturnType<typeof calculateGoalProgress>[];
  healthScore: ReturnType<typeof calculateHealthScore>;
  calculatedAt: Date;
}

export function calculateWealthState(input: WealthInput): WealthState {
  const netWorth = calculateNetWorth(input.assets, input.liabilities);
  const allocation = calculateAllocation(input.assets);
  const target = input.targetAllocation ?? DEFAULT_TARGET_ALLOCATION;
  const allocationDeviations = compareToTarget(allocation, target);
  const growth = calculateGrowth(input.snapshots, netWorth.netWorth);
  const goals = input.goals.map(calculateGoalProgress);
  const totalDebt = calculateTotalLiabilities(input.liabilities);
  const liquidityPercent = allocation
    .filter((a) => a.category === 'cash' || a.category === 'bank')
    .reduce((s, a) => s + a.percentage, 0);

  const healthScore = calculateHealthScore({
    allocation,
    totalDebt,
    netWorth: netWorth.netWorth,
    goals,
    savingsRate: input.savingsRate,
    liquidityPercent,
  });

  return {
    netWorth,
    allocation,
    allocationDeviations,
    growth,
    goals,
    healthScore,
    calculatedAt: new Date(),
  };
}
