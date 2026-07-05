import { useState } from 'react';
import { trpc } from '../trpc.js';

const ASSET_TYPES = [
  { value: 'cash', label: 'نقد' },
  { value: 'bank', label: 'حساب بنكي' },
  { value: 'stocks_sa', label: 'أسهم سعودية' },
  { value: 'stocks_global', label: 'أسهم عالمية' },
  { value: 'funds', label: 'صناديق' },
  { value: 'gold', label: 'ذهب' },
  { value: 'real_estate', label: 'عقار' },
  { value: 'crypto', label: 'عملات رقمية' },
  { value: 'business', label: 'أعمال' },
  { value: 'retirement', label: 'تقاعد' },
] as const;

interface AddAssetModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

export function AddAssetModal({ onClose, onSuccess }: AddAssetModalProps) {
  const [type, setType] = useState<string>('bank');
  const [name, setName] = useState('');
  const [value, setValue] = useState('');

  const create = trpc.assets.create.useMutation({
    onSuccess: () => onSuccess(),
    onError: (e) => alert(e.message),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(value);
    if (!name || isNaN(num) || num <= 0) return;
    create.mutate({
      type: type as 'bank',
      name,
      value: num,
      currency: 'SAR',
    });
  };

  return (
    <div className="sheet-overlay" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <h2>إضافة أصل</h2>
        <form className="modal-form" onSubmit={handleSubmit}>
          <label>نوع الأصل</label>
          <select value={type} onChange={(e) => setType(e.target.value)}>
            {ASSET_TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
          <label>الاسم</label>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="مثال: حساب الراجحي" required />
          <label>القيمة (ريال)</label>
          <input type="number" value={value} onChange={(e) => setValue(e.target.value)} placeholder="100000" required min="1" />
          <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: 20 }} disabled={create.isPending}>
            {create.isPending ? 'جاري الحفظ...' : 'حفظ'}
          </button>
        </form>
      </div>
    </div>
  );
}
