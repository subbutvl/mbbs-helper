import { Paperclip, Sparkles, ChevronRight } from 'lucide-react';
import { GOALS, recommendedLabel } from '../data/promptTemplates.js';
import { GOAL_ICONS } from './icons.js';

/** Step 1: the six "I want to..." goal cards. */
export default function GoalGrid({ selectedId, onSelect }) {
  return (
    <section aria-labelledby="goals-heading">
      <h2 id="goals-heading" className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-brand-700 text-xs text-white dark:bg-brand-400 dark:text-slate-950">1</span>
        I want to…
      </h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {GOALS.map((goal) => {
          const Icon = GOAL_ICONS[goal.icon];
          const active = goal.id === selectedId;
          return (
            <button
              key={goal.id}
              type="button"
              onClick={() => onSelect(goal.id)}
              aria-pressed={active}
              className={`group flex min-h-[44px] flex-col gap-2 rounded-2xl border p-4 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 ${
                active
                  ? 'border-brand-600 bg-brand-50 shadow-sm ring-1 ring-brand-600 dark:border-brand-400 dark:bg-brand-800/20 dark:ring-brand-400'
                  : 'border-ivory-300 bg-white hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-brand-600'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-800 dark:bg-slate-800 dark:text-brand-300">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <span className="font-mono text-[11px] font-semibold tracking-wide text-brand-700 dark:text-brand-400">[{goal.tag}]</span>
                  <h3 className="font-semibold leading-snug text-slate-900 dark:text-slate-100">{goal.title}</h3>
                </div>
                <ChevronRight className="h-5 w-5 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5" aria-hidden />
              </div>
              <div className="flex flex-wrap gap-1.5 text-xs">
                <span className="inline-flex items-center gap-1 rounded-full bg-ivory-200 px-2 py-1 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  <Sparkles className="h-3 w-3" aria-hidden /> {recommendedLabel(goal)}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-1 text-amber-900 dark:bg-amber-400/10 dark:text-amber-300">
                  <Paperclip className="h-3 w-3" aria-hidden /> {goal.attachment.replace(/^Attach: /, '')}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
