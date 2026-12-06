import { UserCog, ShieldCheck, Eye, RotateCcw } from 'lucide-react';
import { MBBS_PHASES, DEFAULT_SETTINGS, buildAnchorFooter, getPhase } from '../data/promptTemplates.js';
import Drawer from './Drawer.jsx';
import Collapsible from './Collapsible.jsx';

/** Module A: "My Context Anchor". All values persist in localStorage. */
export default function SetupDrawer({ open, onClose, settings, onChange }) {
  const set = (patch) => onChange((prev) => ({ ...prev, ...patch }));

  return (
    <Drawer open={open} onClose={onClose} title="My Setup" icon={UserCog}>
      <div className="space-y-6 p-4">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Set this once. It is saved on this device only and added to every prompt you copy.
        </p>

        {/* Phase */}
        <fieldset>
          <legend className="mb-2 text-sm font-semibold text-slate-800 dark:text-slate-200">MBBS phase</legend>
          <div className="space-y-2">
            {MBBS_PHASES.map((p) => {
              const checked = settings.phaseId === p.id;
              return (
                <label
                  key={p.id}
                  className={`flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 text-sm ${
                    checked
                      ? 'border-brand-600 bg-brand-50 dark:border-brand-400 dark:bg-brand-800/20'
                      : 'border-ivory-300 hover:bg-ivory-200 dark:border-slate-800 dark:hover:bg-slate-800'
                  }`}
                >
                  <input
                    type="radio"
                    name="phase"
                    value={p.id}
                    checked={checked}
                    onChange={() => set({ phaseId: p.id })}
                    className="h-4 w-4 accent-brand-700"
                  />
                  <span className="font-medium">{p.label}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {/* Anchor toggle */}
        <div>
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand-700 dark:text-brand-400" aria-hidden />
            <div className="flex-1">
              <p id="anchor-label" className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                Indian Textbook &amp; Unit Anchor
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Adds a footer enforcing Indian textbooks, NMC CBME and Indian/SI lab ranges.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.anchorOn}
              aria-labelledby="anchor-label"
              onClick={() => set({ anchorOn: !settings.anchorOn })}
              className="inline-flex min-h-[44px] min-w-[56px] items-center justify-center"
            >
              <span
                className={`relative inline-block h-7 w-12 rounded-full transition-colors ${
                  settings.anchorOn ? 'bg-brand-700 dark:bg-brand-400' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform ${
                    settings.anchorOn ? 'translate-x-[22px]' : 'translate-x-0.5'
                  }`}
                />
              </span>
            </button>
          </div>
          <Collapsible summary="Preview the anchor footer" icon={Eye} className="mt-3">
            <pre className="whitespace-pre-wrap break-words font-mono text-xs">
              {buildAnchorFooter(getPhase(settings.phaseId))}
            </pre>
          </Collapsible>
        </div>

        {/* Study block */}
        <div>
          <label htmlFor="study-block" className="mb-1 block text-sm font-semibold text-slate-800 dark:text-slate-200">
            Current weekly study block
          </label>
          <input
            id="study-block"
            type="text"
            value={settings.studyBlock}
            onChange={(e) => set({ studyBlock: e.target.value })}
            placeholder="Upper Limb, Nerve-Muscle Physiology, Carbohydrates"
            className="min-h-[48px] w-full rounded-xl border border-ivory-300 bg-white px-3.5 text-base placeholder:text-slate-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/30 dark:border-slate-700 dark:bg-slate-950"
          />
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Used to link new topics to what you are studying this week.
          </p>
        </div>

        <div className="flex gap-2 border-t border-ivory-300 pt-4 dark:border-slate-800">
          <button
            type="button"
            onClick={() => onChange((prev) => ({ ...DEFAULT_SETTINGS, theme: prev.theme }))}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-3 text-sm font-medium text-slate-600 hover:bg-ivory-200 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-4 w-4" aria-hidden /> Reset to defaults
          </button>
          <button
            type="button"
            onClick={onClose}
            className="ml-auto inline-flex min-h-[44px] items-center rounded-xl bg-brand-700 px-5 text-sm font-semibold text-white hover:bg-brand-800 dark:bg-brand-400 dark:text-slate-950"
          >
            Done
          </button>
        </div>
      </div>
    </Drawer>
  );
}
