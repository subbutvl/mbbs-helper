import { useCallback, useEffect, useRef, useState } from 'react';
import { Compass, Moon, Stethoscope, Sun, UserCog, WifiOff } from 'lucide-react';
import { DEFAULT_SETTINGS, getGoal, getPhase } from './data/promptTemplates.js';
import { useLocalStorage } from './hooks/useLocalStorage.js';
import GoalGrid from './components/GoalGrid.jsx';
import PromptBuilder from './components/PromptBuilder.jsx';
import SetupDrawer from './components/SetupDrawer.jsx';
import ToolGuideModal from './components/ToolGuideModal.jsx';
import Toast from './components/Toast.jsx';

export default function App() {
  const [settings, setSettings] = useLocalStorage('mbbs-studio-settings', DEFAULT_SETTINGS);
  const [goalId, setGoalId] = useState(null);
  const [setupOpen, setSetupOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef();
  const online = useOnline();

  const isDark = settings.theme
    ? settings.theme === 'dark'
    : window.matchMedia?.('(prefers-color-scheme: dark)').matches;

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', isDark ? '#020617' : '#0F766E');
  }, [isDark]);

  const showToast = useCallback((msg) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2200);
  }, []);

  const goal = getGoal(goalId);
  const phase = getPhase(settings.phaseId);
  const closeSetup = useCallback(() => setSetupOpen(false), []);
  const closeGuide = useCallback(() => setGuideOpen(false), []);

  return (
    <div className="min-h-dvh pb-[env(safe-area-inset-bottom)]">
      <header className="sticky top-0 z-30 border-b border-ivory-300/80 bg-ivory-100/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
        <div className="mx-auto flex max-w-5xl items-center gap-2 px-4 py-2">
          <button
            type="button"
            onClick={() => setGoalId(null)}
            className="flex min-h-[44px] min-w-0 flex-1 items-center gap-2 text-left"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-700 text-white dark:bg-brand-400 dark:text-slate-950">
              <Stethoscope className="h-5 w-5" aria-hidden />
            </span>
            <span className="min-w-0">
              <span className="block truncate font-bold leading-tight text-slate-900 dark:text-slate-50">MBBS AI Prompt Studio</span>
              <span className="block truncate text-xs text-slate-500 dark:text-slate-400">NMC CBME · {phase.label.split(':')[0]}</span>
            </span>
          </button>

          <IconButton label="Tool guide & setup" onClick={() => setGuideOpen(true)}>
            <Compass className="h-5 w-5" />
          </IconButton>
          <IconButton
            label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            onClick={() => setSettings((s) => ({ ...s, theme: isDark ? 'light' : 'dark' }))}
          >
            {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </IconButton>
          <button
            type="button"
            onClick={() => setSetupOpen(true)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-brand-700 px-3 text-sm font-semibold text-brand-800 hover:bg-brand-50 dark:border-brand-400 dark:text-brand-300 dark:hover:bg-slate-800"
          >
            <UserCog className="h-5 w-5" aria-hidden />
            <span className="hidden sm:inline">My Setup</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-5 sm:py-8">
        {!online && (
          <p className="mb-4 flex items-center gap-2 rounded-xl bg-ivory-200 px-3 py-2 text-sm text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            <WifiOff className="h-4 w-4" aria-hidden /> You are offline. Prompts still work; open the AI once you are back online.
          </p>
        )}

        {goal ? (
          <PromptBuilder
            key={goal.id}
            goal={goal}
            settings={settings}
            onBack={() => setGoalId(null)}
            onToast={showToast}
            onOpenSetup={() => setSetupOpen(true)}
          />
        ) : (
          <>
            <div className="mb-5">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
                Pick a goal. Type a topic. Copy.
              </h1>
              <p className="mt-1 text-slate-600 dark:text-slate-400">
                Exam-ready AI prompts for Indian MBBS, anchored to your textbooks.
                {settings.studyBlock.trim() && (
                  <> This week: <span className="font-medium text-slate-800 dark:text-slate-200">{settings.studyBlock.trim()}</span>.</>
                )}
              </p>
            </div>
            <GoalGrid selectedId={goalId} onSelect={setGoalId} />
          </>
        )}

        <footer className="mt-10 text-center text-xs text-slate-500 dark:text-slate-500">
          No login, no tracking. Your setup stays on this device. AI can be wrong: verify in your textbook.
        </footer>
      </main>

      <SetupDrawer open={setupOpen} onClose={closeSetup} settings={settings} onChange={setSettings} />
      <ToolGuideModal open={guideOpen} onClose={closeGuide} onToast={showToast} />
      <Toast message={toast} />
    </div>
  );
}

function IconButton({ label, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-700 hover:bg-ivory-200 dark:text-slate-300 dark:hover:bg-slate-800"
    >
      {children}
    </button>
  );
}

function useOnline() {
  const [online, setOnline] = useState(() => navigator.onLine);
  useEffect(() => {
    const up = () => setOnline(true);
    const down = () => setOnline(false);
    window.addEventListener('online', up);
    window.addEventListener('offline', down);
    return () => {
      window.removeEventListener('online', up);
      window.removeEventListener('offline', down);
    };
  }, []);
  return online;
}
