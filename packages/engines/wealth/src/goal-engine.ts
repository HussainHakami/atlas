import type { Goal } from '@atlas/data';

export interface GoalProgress {
  goal: Goal;
  progressPercent: number;
  remainingAmount: number;
  projectedDate: Date | null;
  impactOfExtraSavings: { extraMonthly: number; monthsSaved: number }[];
}

export function calculateGoalProgress(goal: Goal): GoalProgress {
  const progressPercent =
    goal.targetAmount > 0
      ? Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100))
      : 0;
  const remainingAmount = Math.max(0, goal.targetAmount - goal.currentAmount);

  let projectedDate: Date | null = null;
  if (goal.monthlyContribution > 0 && remainingAmount > 0) {
    const monthsNeeded = Math.ceil(remainingAmount / goal.monthlyContribution);
    projectedDate = new Date();
    projectedDate.setMonth(projectedDate.getMonth() + monthsNeeded);
  } else if (goal.targetDate) {
    projectedDate = goal.targetDate;
  }

  const impactOfExtraSavings = [500, 1000, 2000].map((extra) => {
    const totalMonthly = goal.monthlyContribution + extra;
    if (totalMonthly <= 0 || remainingAmount <= 0) {
      return { extraMonthly: extra, monthsSaved: 0 };
    }
    const monthsWithExtra = Math.ceil(remainingAmount / totalMonthly);
    const monthsDefault =
      goal.monthlyContribution > 0
        ? Math.ceil(remainingAmount / goal.monthlyContribution)
        : monthsWithExtra;
    return { extraMonthly: extra, monthsSaved: Math.max(0, monthsDefault - monthsWithExtra) };
  });

  return {
    goal,
    progressPercent,
    remainingAmount,
    projectedDate,
    impactOfExtraSavings,
  };
}

export function simulateExtraSavings(goal: Goal, extraAmount: number): number {
  const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);
  const totalMonthly = goal.monthlyContribution + extraAmount;
  if (totalMonthly <= 0 || remaining <= 0) return 0;
  const monthsWithExtra = Math.ceil(remaining / totalMonthly);
  const monthsDefault =
    goal.monthlyContribution > 0
      ? Math.ceil(remaining / goal.monthlyContribution)
      : monthsWithExtra;
  return Math.max(0, monthsDefault - monthsWithExtra);
}
