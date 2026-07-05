interface AddMenuProps {
  onClose: () => void;
  onAddAsset: () => void;
}

export function AddMenu({ onClose, onAddAsset }: AddMenuProps) {
  return (
    <>
      <div className="sheet-overlay" onClick={onClose} style={{ background: 'transparent' }} />
      <div className="add-menu">
        <button type="button" onClick={onAddAsset}>إضافة أصل</button>
        <button type="button" onClick={onClose}>إلغاء</button>
      </div>
    </>
  );
}
