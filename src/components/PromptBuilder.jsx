import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft, Copy, Check, ExternalLink, Info, Paperclip, Sparkles, LifeBuoy, ShieldCheck, NotebookPen,
} from 'lucide-react';
import {
  AI_TOOLS, LAUNCH_ORDER, assemblePrompt, backupLabel, getPhase, primaryLaunchTool, recommendedLabel,
} from '../data/promptTemplates.js';
import { useClipboard } from '../hooks/useClipboard.js';
import Collapsible from './Collapsible.jsx';
import { GOAL_ICONS } from './icons.js';

/** Steps 2 and 3: enter a topic, then copy the prompt and open the AI. */
export default function PromptBuilder({ goal, settings, onBack, onToast, onOpenSetup }) {
  const [topic, setTopic] = useState('');
  const [notes, setNotes] = useState('');
  const [showError, setShowError] = useState(false);
  const [copied, copy] = useClipboard();
  const topicRef = useRef(null);
  const rootRef = useRef(null);

  useEffect(() => {
    rootRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    topicRef.current?.focus({ preventScroll: true });
  }, []);

  const prompt = useMemo(
    () => assemblePrompt(goal, { topic, notes }, settings),
    [goal, topic, notes, settings],
  );
  const launchTool = primaryLaunchTool(goal);
  const Icon = GOAL_ICONS[goal.icon];
  const hasTopic = topic.trim().length > 0;

  function guard() {
    if (hasTopic) return true;
    setShowError(true);
    topicRef.current?.focus();
    return false;
  }

  function handleCopy() {
    if (!guard()) return;
    copy(prompt, 'copy').then(() => onToast('Copied! Paste it into your AI.'), () => onToast('Copy failed. Select the preview text instead.'));
  }

  function handleCopyAndOpen() {
    if (!guard()) return;
    // Start the copy and open the tab in the same click so neither is blocked.
    copy(prompt, 'open').then(() => onToast(`Copied! Paste it into ${launchTool.short}.`), () => onToast('Copy failed. Select the preview text instead.'));
    window.open(launchTool.url, '_blank', 'noopener,noreferrer');
  }

  return (
    <section ref={rootRef} aria-labelledby="builder-heading" className="scroll-mt-20">
      <button
        type="button"
        onClick={onBack}
        className="mb-3 inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-2 text-sm font-medium text-slate-600 hover:bg-ivory-200 dark:text-slate-400 dark:hover:bg-slate-800"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden /> All goals
      </button>

      <div className="rounded-2xl border border-ivory-300 bg-white p-4 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        {/* Goal header */}
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-700 text-white dark:bg-brand-400 dark:text-slate-950">
            <Icon className="h-5 w-5" aria-hidden />
          </span>
          <div className="min-w-0">
            <span className="font-mono text-xs font-semibold text-brand-700 dark:text-brand-400">[{goal.tag}]</span>
            <h2 id="builder-heading" className="text-xl font-bold leading-tight text-slate-900 dark:text-slate-50">{goal.title}</h2>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <Badge icon={Sparkles} tone="brand">Recommended: {recommendedLabel(goal)}</Badge>
          <Badge icon={LifeBuoy} tone="slate">Backup: {backupLabel(goal)}</Badge>
          <Badge icon={Paperclip} tone="amber">{goal.attachment}</Badge>
        </div>

        <Collapsible summary="Why this AI? Strengths & watch-outs" icon={Info} className="mt-3">
          <p>{goal.note}</p>
          <ul className="mt-2 space-y-1">
            {[...new Set([...goal.recommended, ...goal.backup])].map((id) => (
              <li key={id}>
                <strong className="text-slate-700 dark:text-slate-300">{AI_TOOLS[id].name}:</strong> {AI_TOOLS[id].weakness}
              </li>
            ))}
          </ul>
        </Collapsible>

        {/* Step 2 */}
        <div className="mt-5">
          <label htmlFor="topic" className="mb-1.5 flex items-center text-sm font-semibold text-slate-800 dark:text-slate-200">
            <StepDot n={2} /> Topic name <span className="ml-1 text-red-600">*</span>
          </label>
          <input
            id="topic"
            ref={topicRef}
            type="text"
            value={topic}
            onChange={(e) => { setTopic(e.target.value); setShowError(false); }}
            onKeyDown={(e) => e.key === 'Enter' && handleCopy()}
            placeholder={goal.topicPlaceholder}
            autoComplete="off"
            enterKeyHint="done"
            aria-invalid={showError}
            aria-describedby={showError ? 'topic-error' : undefined}
            className={`min-h-[48px] w-full rounded-xl border bg-ivory-50 px-3.5 text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 dark:bg-slate-950 dark:text-slate-100 ${
              showError
                ? 'border-red-500 focus:ring-red-500/40'
                : 'border-ivory-300 focus:border-brand-600 focus:ring-brand-600/30 dark:border-slate-700'
            }`}
          />
          {showError && (
            <p id="topic-error" className="mt-1 text-sm text-red-600 dark:text-red-400">Enter a topic first.</p>
          )}
        </div>

        <Collapsible summary={notes.trim() ? 'Pasted notes / focus (added)' : 'Add pasted notes or a specific focus (optional)'} icon={NotebookPen} className="mt-3">
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={4}
            placeholder="Paste lecture points, a textbook paragraph, or e.g. 'Focus on Erb's and Klumpke's palsy'"
            className="mt-1 w-full resize-y rounded-xl border border-ivory-300 bg-white p-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/30 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </Collapsible>

        {/* Step 3 */}
        <div className="mt-5">
          <p className="mb-1.5 flex items-center text-sm font-semibold text-slate-800 dark:text-slate-200">
            <StepDot n={3} /> Copy &amp; open
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={handleCopyAndOpen}
              className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-brand-700 px-4 text-base font-semibold text-white shadow-sm hover:bg-brand-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 active:scale-[0.99] dark:bg-brand-400 dark:text-slate-950 dark:hover:bg-brand-300"
            >
              {copied === 'open' ? <Check className="h-5 w-5" /> : <ExternalLink className="h-5 w-5" />}
              {copied === 'open' ? 'Copied!' : `Copy & Open ${launchTool.short}`}
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl border-2 border-brand-700 px-4 text-base font-semibold text-brand-800 hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 dark:border-brand-400 dark:text-brand-300 dark:hover:bg-slate-800"
            >
              {copied === 'copy' ? <Check className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
              {copied === 'copy' ? 'Copied!' : 'Copy Complete Prompt'}
            </button>
          </div>

          <div className="mt-3 flex flex-wrap gap-2" aria-label="Open an AI tool">
            {LAUNCH_ORDER.map((id) => {
              const t = AI_TOOLS[id];
              const rec = goal.recommended.includes(id);
              return (
                <a
                  key={id}
                  href={t.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 text-sm font-medium transition-colors ${
                    rec
                      ? 'border-brand-600 bg-brand-50 text-brand-800 dark:border-brand-400 dark:bg-brand-800/20 dark:text-brand-300'
                      : 'border-ivory-300 text-slate-700 hover:bg-ivory-200 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  Open {t.short}
                  <ExternalLink className="h-3.5 w-3.5 opacity-60" aria-hidden />
                </a>
              );
            })}
          </div>
          {goal.recommended.includes('medgemma') && (
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              MedGemma 2 runs locally (e.g. LM Studio or Ollama). Paste the copied prompt there with your image.
            </p>
          )}
        </div>

        {/* Live preview */}
        <div className="mt-5">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">Live prompt preview</p>
            <button
              type="button"
              onClick={onOpenSetup}
              className={`inline-flex min-h-[36px] items-center gap-1 rounded-full px-2.5 text-xs font-medium ${
                settings.anchorOn
                  ? 'bg-brand-100 text-brand-800 dark:bg-brand-800/30 dark:text-brand-300'
                  : 'bg-ivory-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
              }`}
              title="Change in My Setup"
            >
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
              Anchor {settings.anchorOn ? 'ON' : 'OFF'} · {getPhase(settings.phaseId).label.split(':')[0]}
            </button>
          </div>
          <pre
            tabIndex={0}
            aria-label="Assembled prompt"
            className="max-h-[50vh] overflow-auto whitespace-pre-wrap break-words rounded-xl border border-ivory-300 bg-ivory-100 p-3.5 font-mono text-[13px] leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300"
          >
            {prompt}
          </pre>
        </div>
      </div>
    </section>
  );
}

function StepDot({ n }) {
  return (
    <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-brand-700 text-xs text-white dark:bg-brand-400 dark:text-slate-950">
      {n}
    </span>
  );
}

const TONES = {
  brand: 'bg-brand-50 text-brand-800 dark:bg-brand-800/20 dark:text-brand-300',
  slate: 'bg-ivory-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  amber: 'bg-amber-50 text-amber-900 dark:bg-amber-400/10 dark:text-amber-300',
};

function Badge({ icon: Icon, tone, children }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-medium ${TONES[tone]}`}>
      <Icon className="h-3.5 w-3.5" aria-hidden />
      {children}
    </span>
  );
}
