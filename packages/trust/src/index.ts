export interface AuditLogEntry {
  id: string;
  userId: string;
  action: string;
  entity: string;
  entityId: string;
  before?: unknown;
  after?: unknown;
  createdAt: Date;
}

export function createAuditEntry(
  userId: string,
  action: string,
  entity: string,
  entityId: string,
  before?: unknown,
  after?: unknown,
): AuditLogEntry {
  return {
    id: crypto.randomUUID(),
    userId,
    action,
    entity,
    entityId,
    before,
    after,
    createdAt: new Date(),
  };
}

export const TRUST_PRINCIPLES = {
  ar: [
    'لا نبيع بياناتك',
    'أنت مالك بياناتك',
    'كل عملية قابلة للتتبع',
    'الأرقام قابلة للتفسير',
    'الخصوصية أولاً',
    'شفافية في كل توصية',
  ],
  en: [
    'We never sell your data',
    'You own your data',
    'Every action is traceable',
    'Every number is explainable',
    'Privacy first',
    'Transparency in every suggestion',
  ],
} as const;

export const LEGAL_DISCLAIMER = {
  ar: 'اقتراح تعليمي — ليس نصيحة استثمارية ملزمة.',
  en: 'Educational suggestion — not binding investment advice.',
} as const;
