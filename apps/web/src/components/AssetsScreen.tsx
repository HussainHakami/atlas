import { ASSET_CATEGORY_LABELS, type AssetType } from '@atlas/data';
import { trpc } from '../trpc.js';

export function AssetsScreen() {
  const { data: assets, isLoading } = trpc.assets.list.useQuery();

  if (isLoading) return <div className="screen-title">جاري التحميل...</div>;

  const grouped = new Map<AssetType, { total: number; items: NonNullable<typeof assets> }>();
  for (const asset of assets ?? []) {
    const type = asset.type as AssetType;
    const existing = grouped.get(type) ?? { total: 0, items: [] as NonNullable<typeof assets> };
    existing.total += asset.value;
    existing.items.push(asset);
    grouped.set(type, existing);
  }

  if (!assets?.length) {
    return (
      <div className="welcome-card">
        <h2>💼 الأصول</h2>
        <p>لم تُضف أصولاً بعد. اضغط + لإضافة أول أصل.</p>
      </div>
    );
  }

  return (
    <>
      <h2 className="screen-title">💼 الأصول</h2>
      {Array.from(grouped.entries()).map(([type, group]) => {
        const labels = ASSET_CATEGORY_LABELS[type];
        return (
          <div key={type} className="card">
            <div className="asset-card">
              <div>
                <div className="card-label">{labels.icon} {labels.ar}</div>
                <div className="asset-value">{group.total.toLocaleString('ar-SA')} ريال</div>
              </div>
              <span style={{ color: 'var(--muted)' }}>{group.items.length} عنصر</span>
            </div>
            {group.items.map((a) => (
              <div key={a.id} className="sheet-row" style={{ fontSize: '0.85rem' }}>
                <span>{a.name}</span>
                <span>{a.value.toLocaleString('ar-SA')}</span>
              </div>
            ))}
          </div>
        );
      })}
    </>
  );
}
