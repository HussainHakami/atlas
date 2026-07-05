import type { AllocationItem } from './allocation-engine.js';
import type { GoalProgress } from './goal-engine.js';
import { debtToWealthRatio } from './liability-engine.js';

export interface HealthScoreFactor {
  name: string;
  nameAr: string;
  score: number;
  maxScore: number;
  status: 'excellent' | 'good' | 'needs_attention';
  explanation: string;
  explanationAr: string;
}

export interface HealthScore {
  total: number;
  maxTotal: number;
  label: string;
  labelAr: string;
  factors: HealthScoreFactor[];
  topSuggestion: string;
  topSuggestionAr: string;
}

const WEIGHT = 20;

function factorStatus(score: number, max: number): 'excellent' | 'good' | 'needs_attention' {
  const pct = score / max;
  if (pct >= 0.85) return 'excellent';
  if (pct >= 0.6) return 'good';
  return 'needs_attention';
}

export function calculateHealthScore(input: {
  allocation: AllocationItem[];
  totalDebt: number;
  netWorth: number;
  goals: GoalProgress[];
  savingsRate?: number;
  liquidityPercent?: number;
}): HealthScore {
  const liquidityPct =
    input.liquidityPercent ??
    (input.allocation.find((a) => a.category === 'cash' || a.category === 'bank')?.percentage ?? 0);

  const savingsScore = Math.min(
    WEIGHT,
    Math.round(((input.savingsRate ?? 0.15) / 0.2) * WEIGHT),
  );
  const liquidityScore = Math.min(
    WEIGHT,
    liquidityPct >= 5 && liquidityPct <= 20
      ? WEIGHT
      : liquidityPct >= 3 && liquidityPct <= 30
        ? Math.round(WEIGHT * 0.7)
        : Math.round(WEIGHT * 0.4),
  );
  const debtRatio = debtToWealthRatio(input.totalDebt, input.netWorth);
  const debtScore =
    debtRatio < 0.1 ? WEIGHT : debtRatio < 0.25 ? Math.round(WEIGHT * 0.75) : Math.round(WEIGHT * 0.4);

  const maxAllocation = Math.max(...input.allocation.map((a) => a.percentage), 0);
  const diversityScore =
    maxAllocation <= 40
      ? WEIGHT
      : maxAllocation <= 60
        ? Math.round(WEIGHT * 0.7)
        : Math.round(WEIGHT * 0.5);

  const avgGoalProgress =
    input.goals.length > 0
      ? input.goals.reduce((s, g) => s + g.progressPercent, 0) / input.goals.length
      : 50;
  const goalsScore = Math.min(WEIGHT, Math.round((avgGoalProgress / 100) * WEIGHT));

  const factors: HealthScoreFactor[] = [
    {
      name: 'Savings',
      nameAr: 'الادخار',
      score: savingsScore,
      maxScore: WEIGHT,
      status: factorStatus(savingsScore, WEIGHT),
      explanation: 'Based on estimated savings rate',
      explanationAr: 'بناءً على معدل الادخار التقديري',
    },
    {
      name: 'Liquidity',
      nameAr: 'السيولة',
      score: liquidityScore,
      maxScore: WEIGHT,
      status: factorStatus(liquidityScore, WEIGHT),
      explanation: `Cash allocation is ${liquidityPct.toFixed(0)}%`,
      explanationAr: `نسبة النقد ${liquidityPct.toFixed(0)}%`,
    },
    {
      name: 'Debt',
      nameAr: 'الديون',
      score: debtScore,
      maxScore: WEIGHT,
      status: factorStatus(debtScore, WEIGHT),
      explanation: `Debt ratio is ${(debtRatio * 100).toFixed(0)}%`,
      explanationAr: `نسبة الدين ${(debtRatio * 100).toFixed(0)}%`,
    },
    {
      name: 'Diversification',
      nameAr: 'التنويع',
      score: diversityScore,
      maxScore: WEIGHT,
      status: factorStatus(diversityScore, WEIGHT),
      explanation: `Largest allocation is ${maxAllocation.toFixed(0)}%`,
      explanationAr: `أكبر توزيع ${maxAllocation.toFixed(0)}%`,
    },
    {
      name: 'Goals',
      nameAr: 'الأهداف',
      score: goalsScore,
      maxScore: WEIGHT,
      status: factorStatus(goalsScore, WEIGHT),
      explanation: `Average goal progress ${avgGoalProgress.toFixed(0)}%`,
      explanationAr: `متوسط تقدم الأهداف ${avgGoalProgress.toFixed(0)}%`,
    },
  ];

  const total = factors.reduce((s, f) => s + f.score, 0);
  const weakest = [...factors].sort((a, b) => a.score / a.maxScore - b.score / b.maxScore)[0];

  const label =
    total >= 85 ? 'Excellent' : total >= 70 ? 'Very Good' : total >= 55 ? 'Good' : 'Needs Work';
  const labelAr =
    total >= 85 ? 'ممتازة' : total >= 70 ? 'جيدة جداً' : total >= 55 ? 'جيدة' : 'تحتاج تحسين';

  return {
    total,
    maxTotal: 100,
    label,
    labelAr,
    factors,
    topSuggestion: `Improving ${weakest.name.toLowerCase()} could raise your score`,
    topSuggestionAr: `تحسين ${weakest.nameAr} قد يرفع درجتك`,
  };
}
