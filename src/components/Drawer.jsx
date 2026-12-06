import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

/**
 * Accessible overlay panel. `side="right"` slides in from the right
 * (full height); `side="center"` is a modal sheet (bottom sheet on mobile).
 */
export default function Drawer({ open, onClose, title, icon: Icon, side = 'right', children }) {
  const panelRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panelRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  const panelClass =
    side === 'right'
      ? 'ml-auto h-full w-full max-w-md'
      : 'mx-auto mt-auto h-[92dvh] w-full max-w-3xl rounded-t-2xl sm:my-auto sm:h-auto sm:max-h-[88dvh] sm:rounded-2xl';

  return (
    <div className="fixed inset-0 z-40 flex" role="dialog" aria-modal="true" aria-label={title}>
      <button
        type="button"
        aria-label="Close"
        tabIndex={-1}
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div
        ref={panelRef}
        tabIndex={-1}
        className={`relative flex flex-col overflow-hidden bg-ivory-50 shadow-2xl outline-none dark:bg-slate-900 ${panelClass}`}
      >
        <div className="flex items-center gap-3 border-b border-ivory-300 px-4 py-3 dark:border-slate-800">
          {Icon && <Icon className="h-5 w-5 text-brand-700 dark:text-brand-400" aria-hidden />}
          <h2 className="flex-1 text-lg font-semibold">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl hover:bg-ivory-200 dark:hover:bg-slate-800"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain">{children}</div>
      </div>
    </div>
  );
}
