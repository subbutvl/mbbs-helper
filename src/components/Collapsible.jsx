import { ChevronDown } from 'lucide-react';

/** Progressive-disclosure wrapper around native <details>. */
export default function Collapsible({ summary, icon: Icon, children, className = '', defaultOpen = false }) {
  return (
    <details
      open={defaultOpen}
      className={`group rounded-xl border border-ivory-300 bg-ivory-50 dark:border-slate-800 dark:bg-slate-900/60 ${className}`}
    >
      <summary className="flex min-h-[44px] cursor-pointer select-none items-center gap-2 px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-300">
        {Icon && <Icon className="h-4 w-4 shrink-0 text-brand-700 dark:text-brand-400" aria-hidden />}
        <span className="flex-1">{summary}</span>
        <ChevronDown className="chevron h-4 w-4 shrink-0 transition-transform" aria-hidden />
      </summary>
      <div className="px-3 pb-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{children}</div>
    </details>
  );
}
