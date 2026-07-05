import type { WealthState } from '@atlas/wealth-engine';

export interface Insight {
  id: string;
  priority: 1 | 2 | 3;
  message: string;
  messageAr: string;
  category: string;
  actionable: boolean;
}

const LEGAL_DISCLAIMER =
  'Educational suggestion — not investment advice.';
const LEGAL_DISCLAIMER_AR =
  'اقتراح تعليمي — ليس نصيحة استثمارية.';

export function generateInsights(state: WealthState): Insight[] {
  const candidates: Insight[] = [];

  if (state.netWorth.breakdown.assets.length < 3) {
    candidates.push({
      id: 'complete-data',
      priority: 1,
      message: 'Add more assets to get a clearer picture of your wealth.',
      messageAr: 'أضف المزيد من الأصول للحصول على صورة أوضح لثروتك.',
      category: 'data',
      actionable: true,
    });
  }

  const debtRatio =
    state.netWorth.totalLiabilities /
    Math.max(state.netWorth.totalAssets, 1);
  if (debtRatio > 0.2) {
    candidates.push({
      id: 'high-debt',
      priority: 1,
      message: 'There is an opportunity to review your debt repayment plan.',
      messageAr: 'هناك فرصة لمراجعة خطة سداد الديون.',
      category: 'debt',
      actionable: true,
    });
  }

  if (state.allocationDeviations.length > 0) {
    const d = state.allocationDeviations[0];
    candidates.push({
      id: 'allocation-gap',
      priority: 2,
      message: `Your portfolio is concentrated — consider rebalancing.`,
      messageAr: `محفظتك مركّزة — قد يكون إعادة التوازن مفيداً.`,
      category: 'allocation',
      actionable: true,
    });
  }

  const nearGoal = state.goals.find((g) => g.progressPercent >= 80 && g.progressPercent < 100);
  if (nearGoal) {
    candidates.push({
      id: 'near-goal',
      priority: 2,
      message: `You are close to achieving "${nearGoal.goal.name}".`,
      messageAr: `أنت قريب من تحقيق "${nearGoal.goal.name}".`,
      category: 'goals',
      actionable: false,
    });
  }

  if (state.growth.monthly.amount > 0) {
    candidates.push({
      id: 'positive-growth',
      priority: 3,
      message: `Your wealth grew ${state.growth.monthly.amount.toLocaleString()} SAR this month.`,
      messageAr: `ثروتك نمت ${state.growth.monthly.amount.toLocaleString()} ريال هذا الشهر.`,
      category: 'growth',
      actionable: false,
    });
  }

  if (candidates.length === 0) {
    candidates.push({
      id: 'all-good',
      priority: 3,
      message: 'No risks require attention today.',
      messageAr: 'لا توجد مخاطر تتطلب تدخلاً اليوم.',
      category: 'general',
      actionable: false,
    });
  }

  return candidates
    .sort((a, b) => a.priority - b.priority)
    .slice(0, 3);
}

export interface MorningBrief {
  greeting: string;
  greetingAr: string;
  lines: string[];
  linesAr: string[];
  suggestion: string;
  suggestionAr: string;
  disclaimer: string;
  disclaimerAr: string;
}

export function generateMorningBrief(
  userName: string,
  state: WealthState,
  insights: Insight[],
  locale: 'ar' | 'en' = 'ar',
): MorningBrief {
  const hour = new Date().getHours();
  const timeGreeting =
    hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const timeGreetingAr =
    hour < 12 ? 'صباح الخير' : hour < 17 ? 'مساء الخير' : 'مساء الخير';

  const lines: string[] = [];
  const linesAr: string[] = [];

  if (state.growth.daily.amount !== 0) {
    lines.push(
      `Your wealth ${state.growth.daily.amount > 0 ? 'rose' : 'fell'} by ${Math.abs(state.growth.daily.amount).toLocaleString()} SAR today.`,
    );
    linesAr.push(
      `${state.growth.daily.amount > 0 ? 'ارتفعت' : 'انخفضت'} ثروتك اليوم بمقدار ${Math.abs(state.growth.daily.amount).toLocaleString()} ريال.`,
    );
  }

  if (state.allocation.length > 0) {
    const top = state.allocation[0];
    lines.push(`${top.labelEn} is now your largest asset at ${top.percentage}%.`);
    linesAr.push(`${top.labelAr} أصبح أكبر أصل لديك بنسبة ${top.percentage}%.`);
  }

  const topGoal = state.goals[0];
  if (topGoal) {
    lines.push(`You are ${topGoal.progressPercent}% toward "${topGoal.goal.name}".`);
    linesAr.push(`أنت على بعد ${topGoal.progressPercent}% من "${topGoal.goal.name}".`);
  }

  const suggestion = insights[0]?.message ?? 'Keep building your wealth consistently.';
  const suggestionAr = insights[0]?.messageAr ?? 'استمر في بناء ثروتك بانتظام.';

  return {
    greeting: `${timeGreeting}, ${userName}.`,
    greetingAr: `${timeGreetingAr}، ${userName}.`,
    lines,
    linesAr,
    suggestion,
    suggestionAr,
    disclaimer: LEGAL_DISCLAIMER,
    disclaimerAr: LEGAL_DISCLAIMER_AR,
  };
}

export interface AssistantAnswer {
  question: string;
  questionAr: string;
  answer: string;
  answerAr: string;
  assumptions: string[];
  assumptionsAr: string[];
  disclaimer: string;
  disclaimerAr: string;
}

export function answerAssistantQuestion(
  questionId: string,
  state: WealthState,
): AssistantAnswer | null {
  const disclaimer = LEGAL_DISCLAIMER;
  const disclaimerAr = LEGAL_DISCLAIMER_AR;

  switch (questionId) {
    case 'net-worth-change': {
      const g = state.growth.monthly;
      return {
        question: 'How did my wealth change?',
        questionAr: 'كم تغيرت ثروتي؟',
        answer: `Your net worth is ${state.netWorth.netWorth.toLocaleString()} SAR. Monthly change: ${g.amount >= 0 ? '+' : ''}${g.amount.toLocaleString()} SAR (${g.percentage}%).`,
        answerAr: `صافي ثروتك ${state.netWorth.netWorth.toLocaleString()} ريال. التغيّر الشهري: ${g.amount >= 0 ? '+' : ''}${g.amount.toLocaleString()} ريال (${g.percentage}%).`,
        assumptions: ['Based on recorded snapshots and current asset values.'],
        assumptionsAr: ['بناءً على اللقطات المسجّلة وقيم الأصول الحالية.'],
        disclaimer,
        disclaimerAr,
      };
    }
    case 'reach-million': {
      const monthly = state.goals[0]?.goal.monthlyContribution ?? 3000;
      const remaining = Math.max(0, 1_000_000 - state.netWorth.netWorth);
      const months = monthly > 0 ? Math.ceil(remaining / monthly) : 0;
      const years = Math.round(months / 12);
      return {
        question: 'How much to reach 1 million?',
        questionAr: 'كم أحتاج لأصل لمليون ريال؟',
        answer: `At ${monthly.toLocaleString()} SAR/month savings with current wealth, you could reach 1M in about ${years} years.`,
        answerAr: `مع ادخار ${monthly.toLocaleString()} ريال شهرياً وثروتك الحالية، قد تصل للمليون خلال نحو ${years} سنة.`,
        assumptions: ['7% annual return not included in this estimate.', `Monthly savings: ${monthly} SAR.`],
        assumptionsAr: ['العائد السنوي 7% غير مضمّن في هذا التقدير.', `الادخار الشهري: ${monthly} ريال.`],
        disclaimer,
        disclaimerAr,
      };
    }
    case 'debt-level': {
      const ratio = (state.netWorth.totalLiabilities / Math.max(state.netWorth.totalAssets, 1)) * 100;
      return {
        question: 'Are my debts high?',
        questionAr: 'هل ديوني مرتفعة؟',
        answer: `Your debts are ${state.netWorth.totalLiabilities.toLocaleString()} SAR (${ratio.toFixed(0)}% of assets). ${ratio > 25 ? 'Consider a repayment review.' : 'Within a reasonable range.'}`,
        answerAr: `ديونك ${state.netWorth.totalLiabilities.toLocaleString()} ريال (${ratio.toFixed(0)}% من الأصول). ${ratio > 25 ? 'قد يكون مراجعة السداد مفيداً.' : 'ضمن نطاق معقول.'}`,
        assumptions: ['Based on recorded liabilities.'],
        assumptionsAr: ['بناءً على الالتزامات المسجّلة.'],
        disclaimer,
        disclaimerAr,
      };
    }
    case 'improve-health': {
      const weakest = [...state.healthScore.factors].sort(
        (a, b) => a.score / a.maxScore - b.score / b.maxScore,
      )[0];
      return {
        question: 'How to improve health score?',
        questionAr: 'كيف أحسن درجة صحة الثروة؟',
        answer: `Your score is ${state.healthScore.total}/100. Focus on ${weakest.name}: ${weakest.explanation}.`,
        answerAr: `درجتك ${state.healthScore.total}/100. ركّز على ${weakest.nameAr}: ${weakest.explanationAr}.`,
        assumptions: ['Score weights: savings, liquidity, debt, diversification, goals (20% each).'],
        assumptionsAr: ['أوزان الدرجة: ادخار، سيولة، ديون، تنويع، أهداف (20% لكل منها).'],
        disclaimer,
        disclaimerAr,
      };
    }
    case 'balance-allocation': {
      const dev = state.allocationDeviations[0];
      return {
        question: 'How to balance my assets?',
        questionAr: 'كيف أوازن توزيع أصولي؟',
        answer: dev
          ? `Your ${dev.category} allocation is ${dev.deviation > 0 ? 'above' : 'below'} target by ${Math.abs(dev.deviation).toFixed(0)}%.`
          : 'Your allocation is within target ranges.',
        answerAr: dev
          ? `توزيع ${dev.category} ${dev.deviation > 0 ? 'أعلى' : 'أقل'} من المستهدف بـ ${Math.abs(dev.deviation).toFixed(0)}%.`
          : 'توزيعك ضمن النطاقات المستهدفة.',
        assumptions: ['Compared to default Saudi allocation targets.'],
        assumptionsAr: ['مقارنة بالتوزيع المستهدف الافتراضي.'],
        disclaimer,
        disclaimerAr,
      };
    }
    default:
      return null;
  }
}

export const ASSISTANT_QUESTIONS = [
  { id: 'net-worth-change', ar: 'كم تغيرت ثروتي؟', en: 'How did my wealth change?' },
  { id: 'reach-million', ar: 'كم أحتاج لأصل لمليون ريال؟', en: 'How to reach 1 million?' },
  { id: 'debt-level', ar: 'هل ديوني مرتفعة؟', en: 'Are my debts high?' },
  { id: 'improve-health', ar: 'كيف أحسن درجة صحة الثروة؟', en: 'How to improve health score?' },
  { id: 'balance-allocation', ar: 'كيف أوازن توزيع أصولي؟', en: 'How to balance assets?' },
] as const;
