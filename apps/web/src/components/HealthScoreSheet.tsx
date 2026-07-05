interface HealthScoreSheetProps {
  healthScore: {
    total: number;
    maxTotal: number;
    labelAr: string;
    factors: {
      nameAr: string;
      score: number;
      maxScore: number;
      status: string;
    }[];
    suggestionAr: string;
  };
  onClose: () => void;
}

export function HealthScoreSheet({ healthScore, onClose }: HealthScoreSheetProps) {
  return (
    <div className="sheet-overlay" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <h2>كيف نحسب الدرجة؟</h2>
        <p style={{ marginBottom: 16, color: 'var(--muted)' }}>
          {healthScore.total}/{healthScore.maxTotal} — {healthScore.labelAr}
        </p>
        {healthScore.factors.map((f) => (
          <div key={f.nameAr} className="factor-row">
            <div className="factor-header">
              <span>{f.nameAr}</span>
              <span>{f.score}/{f.maxScore}</span>
            </div>
            <div className="factor-bar">
              <div
                className="factor-bar-fill"
                style={{ width: `${(f.score / f.maxScore) * 100}%` }}
              />
            </div>
          </div>
        ))}
        <p style={{ marginTop: 16, color: 'var(--accent)' }}>
          💡 {healthScore.suggestionAr}
        </p>
        <p className="disclaimer">
          الدرجة لإعطائك صورة سريعة — ليست حكماً على وضعك المالي.
        </p>
      </div>
    </div>
  );
}
