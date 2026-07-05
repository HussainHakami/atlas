import { useState } from 'react';
import { trpc } from '../trpc.js';
import { NetWorthSheet } from './NetWorthSheet.js';
import { HealthScoreSheet } from './HealthScoreSheet.js';

function formatMoney(n: number) {
  return n.toLocaleString('ar-SA') + ' ريال';
}

function formatTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString('ar-SA', { hour: '2-digit', minute: '2-digit' });
}

export function HomeScreen() {
  const { data, isLoading } = trpc.home.getDashboard.useQuery();
  const [showNetWorth, setShowNetWorth] = useState(false);
  const [showHealth, setShowHealth] = useState(false);

  if (isLoading) {
    return <div className="screen-title">جاري التحميل...</div>;
  }

  if (!data) return null;

  if (data.userState === 'new') {
    return (
      <div className="welcome-card">
        <h2>أهلاً بك 👋</h2>
        <p>لنبدأ بإضافة أول أصل لمعرفة صافي ثروتك.</p>
        <p className="disclaimer">اضغط زر + لإضافة أصل</p>
      </div>
    );
  }

  const nw = data.netWorth;

  return (
    <>
      <header className="app-header">
        <h1>اليوم في ثروتك</h1>
        <p className="greeting">{data.greetingAr}</p>
        <p className="last-updated">آخر تحديث: {formatTime(data.lastUpdated)}</p>
      </header>

      {data.userState === 'partial' && (
        <div className="card">
          <p>بقي {3 - data.assetsCount} أصول لإكمال صورة ثروتك.</p>
        </div>
      )}

      <div className="card clickable" onClick={() => setShowNetWorth(true)}>
        <div className="card-label">💰 صافي الثروة</div>
        <div className="net-worth-amount">{formatMoney(nw.amount)}</div>
        <div className="change-row">
          <span className={`change-pill ${nw.daily.amount < 0 ? 'negative' : ''}`}>
            {nw.daily.amount >= 0 ? '↑' : '↓'} {Math.abs(nw.daily.amount).toLocaleString()} اليوم
          </span>
          <span className={`change-pill ${nw.monthly.amount < 0 ? 'negative' : ''}`}>
            {nw.monthly.amount >= 0 ? '↑' : '↓'} {Math.abs(nw.monthly.amount).toLocaleString()} الشهر
          </span>
          <span className={`change-pill ${nw.yearly.amount < 0 ? 'negative' : ''}`}>
            {nw.yearly.amount >= 0 ? '↑' : '↓'} {Math.abs(nw.yearly.amount).toLocaleString()} السنة
          </span>
        </div>
      </div>

      <div className="card clickable" onClick={() => setShowHealth(true)}>
        <div className="card-label">❤️ درجة صحة الثروة</div>
        <div className="health-score-row">
          <span className="health-score-value">{data.healthScore.total}</span>
          <div>
            <div>/ {data.healthScore.maxTotal}</div>
            <div style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>{data.healthScore.labelAr}</div>
          </div>
        </div>
        <div className="health-reasons">
          {data.healthScore.factors.slice(0, 3).map((f) => (
            <div key={f.nameAr} className={f.status === 'needs_attention' ? 'warn' : 'ok'}>
              {f.status === 'needs_attention' ? '⚠' : '✓'} {f.nameAr}
            </div>
          ))}
        </div>
      </div>

      {data.allocation.items.length > 0 && (
        <div className="card">
          <div className="card-label">📊 توزيع الثروة</div>
          <div className="allocation-grid">
            {data.allocation.items.map((item) => (
              <div key={item.category} className="allocation-item">
                <span>{item.icon} {item.labelAr}</span>
                <span>{item.percentage}%</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {data.goals.length > 0 && (
        <div className="card">
          <div className="card-label">🎯 الأهداف</div>
          {data.goals.map((g) => (
            <div key={g.id} className="goal-bar-wrap">
              <div className="goal-bar-label">
                <span>{g.name}</span>
                <span>{g.progress}%</span>
              </div>
              <div className="goal-bar">
                <div className="goal-bar-fill" style={{ width: `${g.progress}%` }} />
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="card">
        <div className="card-label">🤖 ملخص اليوم</div>
        {data.dailySummary.linesAr.map((line, i) => (
          <p key={i} className="summary-text">{line}</p>
        ))}
        <p className="summary-text" style={{ color: 'var(--accent)' }}>
          💡 {data.dailySummary.suggestionAr}
        </p>
        <p className="disclaimer">{data.dailySummary.disclaimerAr}</p>
      </div>

      {showNetWorth && (
        <NetWorthSheet
          breakdown={nw.breakdown}
          netWorth={nw.amount}
          onClose={() => setShowNetWorth(false)}
        />
      )}

      {showHealth && (
        <HealthScoreSheet
          healthScore={data.healthScore}
          onClose={() => setShowHealth(false)}
        />
      )}
    </>
  );
}
