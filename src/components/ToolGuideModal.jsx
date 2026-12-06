import { useState } from 'react';
import { Compass, Copy, Check, ExternalLink, ShieldCheck, Table2, Terminal } from 'lucide-react';
import {
  AI_TOOLS, MATRIX_ORDER, SYSTEM_PROMPTS, ANTI_HALLUCINATION_CHECKLIST,
} from '../data/promptTemplates.js';
import { useClipboard } from '../hooks/useClipboard.js';
import Drawer from './Drawer.jsx';
import Collapsible from './Collapsible.jsx';

const TABS = [
  { id: 'matrix', label: 'AI Decision Matrix', icon: Table2 },
  { id: 'setup', label: 'Master System Prompts', icon: Terminal },
];

/** Module D: tool comparison + first-time setup. */
export default function ToolGuideModal({ open, onClose, onToast }) {
  const [tab, setTab] = useState('matrix');

  return (
    <Drawer open={open} onClose={onClose} title="Tool Guide & First-Time Setup" icon={Compass} side="center">
      <div className="sticky top-0 z-10 border-b border-ivory-300 bg-ivory-50 px-4 pt-3 dark:border-slate-800 dark:bg-slate-900">
        <div role="tablist" className="flex gap-1">
          {TABS.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setTab(t.id)}
                className={`-mb-px inline-flex min-h-[44px] items-center gap-2 border-b-2 px-3 text-sm font-semibold ${
                  active
                    ? 'border-brand-700 text-brand-800 dark:border-brand-400 dark:text-brand-300'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <t.icon className="h-4 w-4" aria-hidden />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>
      <div className="p-4">{tab === 'matrix' ? <Matrix /> : <SystemPrompts onToast={onToast} />}</div>
    </Drawer>
  );
}

function Matrix() {
  return (
    <>
      {/* Desktop: table */}
      <div className="hidden overflow-hidden rounded-xl border border-ivory-300 md:block dark:border-slate-800">
        <table className="w-full text-left text-sm">
          <thead className="bg-ivory-200 text-xs uppercase tracking-wide text-slate-600 dark:bg-slate-800 dark:text-slate-400">
            <tr>
              <th className="px-3 py-2.5">Tool</th>
              <th className="px-3 py-2.5">Best for</th>
              <th className="px-3 py-2.5">Weakness / watch-out</th>
              <th className="px-3 py-2.5">Ideal input</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ivory-300 dark:divide-slate-800">
            {MATRIX_ORDER.map((id) => {
              const t = AI_TOOLS[id];
              return (
                <tr key={id} className="align-top">
                  <td className="px-3 py-3 font-semibold text-slate-900 dark:text-slate-100"><ToolName tool={t} /></td>
                  <td className="px-3 py-3 text-slate-700 dark:text-slate-300">{t.bestFor}</td>
                  <td className="px-3 py-3 text-slate-700 dark:text-slate-300">{t.weakness}</td>
                  <td className="px-3 py-3 text-slate-700 dark:text-slate-300">{t.idealInput}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile: cards */}
      <div className="space-y-3 md:hidden">
        {MATRIX_ORDER.map((id) => {
          const t = AI_TOOLS[id];
          return (
            <div key={id} className="rounded-xl border border-ivory-300 bg-white p-3 dark:border-slate-800 dark:bg-slate-950">
              <p className="font-semibold text-slate-900 dark:text-slate-100"><ToolName tool={t} /></p>
              <dl className="mt-2 space-y-1.5 text-sm">
                <Row label="Best for">{t.bestFor}</Row>
                <Row label="Watch-out">{t.weakness}</Row>
                <Row label="Ideal input">{t.idealInput}</Row>
              </dl>
            </div>
          );
        })}
      </div>
    </>
  );
}

function ToolName({ tool }) {
  if (!tool.url) return tool.name;
  return (
    <a href={tool.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-brand-700 dark:hover:text-brand-400">
      {tool.name} <ExternalLink className="h-3.5 w-3.5 opacity-60" aria-hidden />
    </a>
  );
}

function Row({ label, children }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{label}</dt>
      <dd className="text-slate-700 dark:text-slate-300">{children}</dd>
    </div>
  );
}

function SystemPrompts({ onToast }) {
  const [copied, copy] = useClipboard();

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600 dark:text-slate-400">
        Paste these once as permanent instructions, so every chat in that tool already knows you are an Indian MBBS student.
      </p>
      {SYSTEM_PROMPTS.map((sp) => (
        <div key={sp.id} className="rounded-xl border border-ivory-300 bg-white p-3 dark:border-slate-800 dark:bg-slate-950">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="flex-1 font-semibold text-slate-900 dark:text-slate-100">{sp.title}</h3>
            <button
              type="button"
              onClick={() => copy(sp.text, sp.id).then(() => onToast(`${sp.title} instructions copied!`))}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-brand-700 px-4 text-sm font-semibold text-white hover:bg-brand-800 dark:bg-brand-400 dark:text-slate-950"
            >
              {copied === sp.id ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied === sp.id ? 'Copied!' : 'Copy'}
            </button>
            <a
              href={AI_TOOLS[sp.toolId].url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-ivory-300 px-3 text-sm font-medium hover:bg-ivory-200 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              Open <ExternalLink className="h-3.5 w-3.5" aria-hidden />
            </a>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{sp.where}</p>
          <Collapsible summary="Show instructions" className="mt-2">
            <pre className="whitespace-pre-wrap break-words font-mono text-xs">{sp.text}</pre>
          </Collapsible>
        </div>
      ))}

      <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 dark:border-amber-400/30 dark:bg-amber-400/5">
        <h3 className="flex items-center gap-2 font-semibold text-amber-900 dark:text-amber-300">
          <ShieldCheck className="h-5 w-5" aria-hidden /> Anti-Hallucination Checklist
        </h3>
        <ol className="mt-2 space-y-2">
          {ANTI_HALLUCINATION_CHECKLIST.map((item, i) => (
            <li key={item.title} className="flex gap-3 text-sm">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-200 text-xs font-bold text-amber-900 dark:bg-amber-400/20 dark:text-amber-300">
                {i + 1}
              </span>
              <span className="text-slate-700 dark:text-slate-300">
                <strong className="text-slate-900 dark:text-slate-100">{item.title}.</strong> {item.detail}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
