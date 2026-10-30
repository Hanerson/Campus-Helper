import { useEffect } from 'react';
import { X } from 'lucide-react';

export default function Dialog({ open, title, description, tone = 'default',
  confirmText = '确定', cancelText = '取消', onConfirm, onCancel, children }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === 'Escape' && onCancel) onCancel(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;
  const danger = tone === 'danger';

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center px-4 animate-fade-in" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-black/50" onClick={onCancel} />
      <div className="relative w-full max-w-md bg-white border border-line p-6 shadow-2xl space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-ink">{title}</h3>
            {description && <p className="mt-2 text-sm text-muted leading-relaxed">{description}</p>}
          </div>
          {onCancel && (
            <button onClick={onCancel} className="p-1 text-gray-400 hover:text-ink" aria-label="关闭">
              <X size={18} />
            </button>
          )}
        </div>
        {children}
        <div className="flex justify-end gap-3 text-sm font-bold">
          {onCancel && (
            <button onClick={onCancel} className="px-5 py-2.5 border border-line text-gray-600 hover:bg-gray-50">
              {cancelText}
            </button>
          )}
          {onConfirm && (
            <button onClick={onConfirm}
              className={danger ? 'px-5 py-2.5 bg-red-600 text-white hover:bg-red-700'
                               : 'px-5 py-2.5 bg-brand text-white hover:bg-brand-hover'}>
              {confirmText}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
