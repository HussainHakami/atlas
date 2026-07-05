interface NetWorthSheetProps {
  breakdown: { totalAssets: number; totalLiabilities: number };
  netWorth: number;
  onClose: () => void;
}

export function NetWorthSheet({ breakdown, netWorth, onClose }: NetWorthSheetProps) {
  return (
    <div className="sheet-overlay" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <h2>كيف تم حساب صافي الثروة؟</h2>
        <div className="sheet-row">
          <span>الأصول</span>
          <span>{breakdown.totalAssets.toLocaleString('ar-SA')} ريال</span>
        </div>
        <div className="sheet-row">
          <span>الالتزامات</span>
          <span>− {breakdown.totalLiabilities.toLocaleString('ar-SA')} ريال</span>
        </div>
        <div className="sheet-total">
          <span>= صافي الثروة</span>
          <span>{netWorth.toLocaleString('ar-SA')} ريال</span>
        </div>
        <p className="disclaimer" style={{ marginTop: 20 }}>
          كل رقم قابل للتفسير — أنت مالك بياناتك.
        </p>
      </div>
    </div>
  );
}
