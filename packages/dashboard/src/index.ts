import type { WealthInput } from '@atlas/wealth-engine';
import { calculateWealthState } from '@atlas/wealth-engine';
import { generateInsights, generateMorningBrief } from '@atlas/intelligence-engine';

export type UserState = 'new' | 'partial' | 'active';

export interface HomeDashboard {
  greeting: string;
  greetingAr: string;
  lastUpdated: string;
  userState: UserState;
  netWorth: {
    amount: number;
    currency: string;
    daily: { amount: number; percentage: number };
    monthly: { amount: number; percentage: number };
    yearly: { amount: number; percentage: number };
    breakdown: { totalAssets: number; totalLiabilities: number };
  };
  healthScore: {
    total: number;
    maxTotal: number;
    label: string;
    labelAr: string;
    factors: {
      name: string;
      nameAr: string;
      score: number;
      maxScore: number;
      status: string;
    }[];
    suggestion: string;
    suggestionAr: string;
  };
  allocation: {
    items: { category: string; percentage: number; icon: string; labelAr: string; labelEn: string }[];
  };
  goals: { id: string; name: string; progress: number }[];
  dailySummary: {
    lines: string[];
    linesAr: string[];
    insights: string[];
    insightsAr: string[];
    suggestion: string;
    suggestionAr: string;
    disclaimer: string;
    disclaimerAr: string;
  };
  assetsCount: number;
}

export function determineUserState(assetsCount: number): UserState {
  if (assetsCount === 0) return 'new';
  if (assetsCount < 3) return 'partial';
  return 'active';
}

export function buildHomeDashboard(
  userName: string,
  input: WealthInput,
  locale: 'ar' | 'en' = 'ar',
): HomeDashboard {
  const state = calculateWealthState(input);
  const insights = generateInsights(state);
  const brief = generateMorningBrief(userName, state, insights, locale);
  const userState = determineUserState(input.assets.length);

  return {
    greeting: brief.greeting,
    greetingAr: brief.greetingAr,
    lastUpdated: state.calculatedAt.toISOString(),
    userState,
    netWorth: {
      amount: state.netWorth.netWorth,
      currency: 'SAR',
      daily: state.growth.daily,
      monthly: state.growth.monthly,
      yearly: state.growth.yearly,
      breakdown: {
        totalAssets: state.netWorth.totalAssets,
        totalLiabilities: state.netWorth.totalLiabilities,
      },
    },
    healthScore: {
      total: state.healthScore.total,
      maxTotal: state.healthScore.maxTotal,
      label: state.healthScore.label,
      labelAr: state.healthScore.labelAr,
      factors: state.healthScore.factors.map((f) => ({
        name: f.name,
        nameAr: f.nameAr,
        score: f.score,
        maxScore: f.maxScore,
        status: f.status,
      })),
      suggestion: state.healthScore.topSuggestion,
      suggestionAr: state.healthScore.topSuggestionAr,
    },
    allocation: {
      items: state.allocation.map((a) => ({
        category: a.category,
        percentage: a.percentage,
        icon: a.icon,
        labelAr: a.labelAr,
        labelEn: a.labelEn,
      })),
    },
    goals: state.goals.map((g) => ({
      id: g.goal.id,
      name: g.goal.name,
      progress: g.progressPercent,
    })),
    dailySummary: {
      lines: brief.lines,
      linesAr: brief.linesAr,
      insights: insights.map((i) => i.message),
      insightsAr: insights.map((i) => i.messageAr),
      suggestion: brief.suggestion,
      suggestionAr: brief.suggestionAr,
      disclaimer: brief.disclaimer,
      disclaimerAr: brief.disclaimerAr,
    },
    assetsCount: input.assets.length,
  };
}
