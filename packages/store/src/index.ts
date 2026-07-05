import type {
  Asset,
  AssetType,
  Currency,
  Goal,
  GoalType,
  Liability,
  LiabilityType,
  Milestone,
  MilestoneType,
} from '@atlas/data';
import { prisma } from '@atlas/database';
import { createAuditEntry } from '@atlas/trust';
import { createSnapshot } from '@atlas/wealth-engine';
import bcrypt from 'bcryptjs';

function parseAsset(row: {
  id: string;
  type: string;
  name: string;
  value: number;
  currency: string;
  metadata: string;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
}): Asset {
  return {
    id: row.id,
    type: row.type as AssetType,
    name: row.name,
    value: row.value,
    currency: row.currency as Currency,
    metadata: JSON.parse(row.metadata || '{}'),
    notes: row.notes ?? undefined,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function parseLiability(row: {
  id: string;
  type: string;
  name: string;
  outstandingBalance: number;
  monthlyPayment: number | null;
  interestRate: number | null;
  currency: string;
  createdAt: Date;
  updatedAt: Date;
}): Liability {
  return {
    id: row.id,
    type: row.type as LiabilityType,
    name: row.name,
    outstandingBalance: row.outstandingBalance,
    monthlyPayment: row.monthlyPayment ?? undefined,
    interestRate: row.interestRate ?? undefined,
    currency: row.currency as Currency,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function parseGoal(row: {
  id: string;
  type: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: Date | null;
  monthlyContribution: number;
  createdAt: Date;
  updatedAt: Date;
}): Goal {
  return {
    id: row.id,
    type: row.type as GoalType,
    name: row.name,
    targetAmount: row.targetAmount,
    currentAmount: row.currentAmount,
    targetDate: row.targetDate ?? undefined,
    monthlyContribution: row.monthlyContribution,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

async function recordSnapshot(userId: string) {
  const [assets, liabilities] = await Promise.all([
    prisma.asset.findMany({ where: { userId } }),
    prisma.liability.findMany({ where: { userId } }),
  ]);
  const snapshot = createSnapshot(
    assets.map(parseAsset),
    liabilities.map(parseLiability),
  );
  await prisma.netWorthSnapshot.create({
    data: {
      userId,
      totalAssets: snapshot.totalAssets,
      totalLiabilities: snapshot.totalLiabilities,
      netWorth: snapshot.netWorth,
      breakdown: JSON.stringify(snapshot.breakdown),
    },
  });
  return snapshot;
}

async function detectMilestones(userId: string, netWorth: number, assetCount: number) {
  const existing = await prisma.milestone.findMany({ where: { userId } });
  const types = new Set(existing.map((m) => m.type));
  const toCreate: { type: MilestoneType; title: string; titleAr: string; amount?: number }[] = [];

  if (assetCount >= 1 && !types.has('first_asset')) {
    toCreate.push({ type: 'first_asset', title: 'First asset added', titleAr: 'أول أصل' });
  }
  if (netWorth >= 100_000 && !types.has('first_100k')) {
    toCreate.push({ type: 'first_100k', title: 'Reached 100,000 SAR', titleAr: 'وصلت 100,000 ريال', amount: netWorth });
  }
  if (netWorth >= 500_000 && !types.has('first_500k')) {
    toCreate.push({ type: 'first_500k', title: 'Reached 500,000 SAR', titleAr: 'وصلت 500,000 ريال', amount: netWorth });
  }
  if (netWorth >= 1_000_000 && !types.has('first_1m')) {
    toCreate.push({ type: 'first_1m', title: 'Reached 1 million SAR', titleAr: 'وصلت مليون ريال', amount: netWorth });
  }

  const liabilities = await prisma.liability.findMany({ where: { userId } });
  if (liabilities.length === 0 && assetCount > 0 && !types.has('debt_free')) {
    const hadDebt = existing.some((m) => m.type === 'debt_free');
    if (!hadDebt && existing.length > 0) {
      toCreate.push({ type: 'debt_free', title: 'Debt free', titleAr: 'خالٍ من الديون' });
    }
  }

  for (const m of toCreate) {
    await prisma.milestone.create({
      data: {
        userId,
        type: m.type,
        title: m.title,
        description: m.titleAr,
        amount: m.amount,
        occurredAt: new Date(),
        isAutomatic: true,
      },
    });
  }
}

export async function registerUser(email: string, password: string, name: string) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new Error('EMAIL_EXISTS');
  const passwordHash = await bcrypt.hash(password, 10);
  return prisma.user.create({
    data: { email, passwordHash, name },
  });
}

export async function loginUser(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw new Error('INVALID_CREDENTIALS');
  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) throw new Error('INVALID_CREDENTIALS');
  const token = crypto.randomUUID();
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 30);
  await prisma.session.create({ data: { userId: user.id, token, expiresAt } });
  return { user, token, expiresAt };
}

export async function getUserByToken(token: string) {
  const session = await prisma.session.findUnique({
    where: { token },
    include: { user: true },
  });
  if (!session || session.expiresAt < new Date()) return null;
  return session.user;
}

export async function logoutUser(token: string) {
  await prisma.session.deleteMany({ where: { token } });
}

export async function getUserData(userId: string) {
  const [user, assets, liabilities, goals, snapshots, milestones] = await Promise.all([
    prisma.user.findUniqueOrThrow({ where: { id: userId } }),
    prisma.asset.findMany({ where: { userId }, orderBy: { updatedAt: 'desc' } }),
    prisma.liability.findMany({ where: { userId }, orderBy: { updatedAt: 'desc' } }),
    prisma.goal.findMany({ where: { userId }, orderBy: { updatedAt: 'desc' } }),
    prisma.netWorthSnapshot.findMany({ where: { userId }, orderBy: { capturedAt: 'desc' }, take: 365 }),
    prisma.milestone.findMany({ where: { userId }, orderBy: { occurredAt: 'desc' } }),
  ]);

  return {
    user,
    assets: assets.map(parseAsset),
    liabilities: liabilities.map(parseLiability),
    goals: goals.map(parseGoal),
    snapshots: snapshots.map((s) => ({
      id: s.id,
      totalAssets: s.totalAssets,
      totalLiabilities: s.totalLiabilities,
      netWorth: s.netWorth,
      breakdown: JSON.parse(s.breakdown),
      capturedAt: s.capturedAt,
    })),
    milestones: milestones.map(
      (m): Milestone => ({
        id: m.id,
        type: m.type as MilestoneType,
        title: m.title,
        description: m.description ?? undefined,
        amount: m.amount ?? undefined,
        occurredAt: m.occurredAt,
        isAutomatic: m.isAutomatic,
      }),
    ),
  };
}

export async function createAsset(
  userId: string,
  data: { type: AssetType; name: string; value: number; currency?: Currency },
) {
  const asset = await prisma.asset.create({
    data: {
      userId,
      type: data.type,
      name: data.name,
      value: data.value,
      currency: data.currency ?? 'SAR',
    },
  });
  const entry = createAuditEntry(userId, 'CREATE', 'Asset', asset.id, undefined, asset);
  await prisma.auditLog.create({
    data: {
      userId,
      action: entry.action,
      entity: entry.entity,
      entityId: entry.entityId,
      after: JSON.stringify(asset),
    },
  });
  const snapshot = await recordSnapshot(userId);
  const count = await prisma.asset.count({ where: { userId } });
  await detectMilestones(userId, snapshot.netWorth, count);
  return parseAsset(asset);
}

export async function deleteAsset(userId: string, id: string) {
  const asset = await prisma.asset.findFirst({ where: { id, userId } });
  if (!asset) throw new Error('NOT_FOUND');
  await prisma.asset.delete({ where: { id } });
  await prisma.auditLog.create({
    data: {
      userId,
      action: 'DELETE',
      entity: 'Asset',
      entityId: id,
      before: JSON.stringify(asset),
    },
  });
  await recordSnapshot(userId);
}

export async function createLiability(
  userId: string,
  data: {
    type: LiabilityType;
    name: string;
    outstandingBalance: number;
    monthlyPayment?: number;
    currency?: Currency;
  },
) {
  const liability = await prisma.liability.create({
    data: {
      userId,
      type: data.type,
      name: data.name,
      outstandingBalance: data.outstandingBalance,
      monthlyPayment: data.monthlyPayment,
      currency: data.currency ?? 'SAR',
    },
  });
  await recordSnapshot(userId);
  return parseLiability(liability);
}

export async function createGoal(
  userId: string,
  data: {
    type: GoalType;
    name: string;
    targetAmount: number;
    monthlyContribution?: number;
  },
) {
  const goal = await prisma.goal.create({
    data: {
      userId,
      type: data.type,
      name: data.name,
      targetAmount: data.targetAmount,
      monthlyContribution: data.monthlyContribution ?? 0,
    },
  });
  return parseGoal(goal);
}

export async function exportUserData(userId: string) {
  const data = await getUserData(userId);
  const auditLogs = await prisma.auditLog.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  });
  return { ...data, auditLogs };
}

export async function deleteUserAccount(userId: string) {
  await prisma.user.delete({ where: { id: userId } });
}
