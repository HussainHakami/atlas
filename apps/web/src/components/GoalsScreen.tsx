import { trpc } from '../trpc.js';

export function GoalsScreen() {
  const { data: goals, isLoading } = trpc.goals.list.useQuery();

  if (isLoading) return <div className="screen-title">جاري التحميل...</div>;

  if (!goals?.length) {
    return (
      <div className="welcome-card">
        <h2>🎯 الأهداف</h2>
        <p>حدّد هدفك الأول — مثل صندوق الطوارئ أو التقاعد.</p>
      </div>
    );
  }

  return (
    <>
      <h2 className="screen-title">🎯 الأهداف</h2>
      {goals.map((g) => {
        const progress = g.targetAmount > 0
          ? Math.min(100, Math.round((g.currentAmount / g.targetAmount) * 100))
          : 0;
        return (
          <div key={g.id} className="card">
            <div className="goal-bar-label">
              <span>{g.name}</span>
              <span>{progress}%</span>
            </div>
            <div className="goal-bar">
              <div className="goal-bar-fill" style={{ width: `${progress}%` }} />
            </div>
            <p style={{ marginTop: 8, fontSize: '0.85rem', color: 'var(--muted)' }}>
              {g.currentAmount.toLocaleString('ar-SA')} / {g.targetAmount.toLocaleString('ar-SA')} ريال
            </p>
          </div>
        );
      })}
    </>
  );
}
