import { trpc } from '../trpc.js';

export function AnalyticsScreen() {
  const { data: dashboard } = trpc.home.getDashboard.useQuery();
  const { data: timeline, isLoading } = trpc.timeline.list.useQuery();

  if (isLoading) return <div className="screen-title">جاري التحميل...</div>;

  return (
    <>
      <h2 className="screen-title">📊 التحليلات</h2>

      {dashboard && (
        <div className="card">
          <div className="card-label">نمو الثروة</div>
          <div className="change-row">
            <span className="change-pill">
              ↑ {dashboard.netWorth.monthly.amount.toLocaleString()} هذا الشهر
            </span>
            <span className="change-pill">
              ↑ {dashboard.netWorth.yearly.amount.toLocaleString()} هذه السنة
            </span>
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-label">📖 رحلتي المالية</div>
        {!timeline?.length ? (
          <p style={{ color: 'var(--muted)' }}>ستظهر محطاتك المالية هنا مع الوقت.</p>
        ) : (
          timeline.map((m) => (
            <div key={m.id} className="timeline-item">
              <div className="timeline-date">
                {new Date(m.occurredAt).toLocaleDateString('ar-SA', {
                  year: 'numeric',
                  month: 'long',
                })}
              </div>
              <div className="timeline-title">{m.description ?? m.title}</div>
            </div>
          ))
        )}
      </div>
    </>
  );
}
