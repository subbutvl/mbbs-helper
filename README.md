# MBBS AI Prompt Studio

An offline-first PWA that turns a study goal + topic into a ready-to-paste AI prompt for Indian MBBS students (NMC CBME). No backend, no login, no API keys. Settings live in `localStorage`.

**3 clicks:** pick a goal → type a topic → **Copy & Open** the recommended AI.

## Run it

Requires Node.js 18+ (20 or 22 recommended).

```bash
npm install
npm run dev       # http://localhost:5173 (service worker is off in dev)
npm run build     # production build into dist/
npm run preview   # serve dist/ at http://localhost:4173 (service worker on)
```

To check offline mode: `npm run build && npm run preview`, open the app once, then in DevTools → Network tick **Offline** and reload. Install it from the browser's "Install app" / "Add to Home screen" option.

Deploy by uploading `dist/` to any static host (Netlify, Vercel, GitHub Pages, Cloudflare Pages). It must be served from the site root (`/`), over HTTPS.

## Folder structure

```
index.html                  App shell, manifest link, no-flash theme script
vite.config.js              React + Tailwind v4 + precache plugin
scripts/precache-plugin.js  After build, writes every built file into dist/sw.js
public/
  manifest.json             PWA manifest
  sw.js                     Service worker (precache + offline fallback)
  icons/                    App icons (SVG, 192, 512, maskable)
src/
  main.jsx                  Entry; registers the service worker in production
  App.jsx                   Layout, header, theme, routing between grid and builder
  index.css                 Tailwind + ivory/slate/teal tokens
  data/promptTemplates.js   6 goal templates, AI tool metadata, anchor footer, system prompts
  hooks/useLocalStorage.js  Persisted settings
  hooks/useClipboard.js     Copy with fallback + "Copied!" state
  components/
    GoalGrid.jsx            Module B: the 6 goal cards
    PromptBuilder.jsx       Module C: topic, notes, live preview, copy, quick-launch
    SetupDrawer.jsx         Module A: "My Setup" (phase, anchor toggle, weekly block)
    ToolGuideModal.jsx      Module D: decision matrix, system prompts, anti-hallucination checklist
    Drawer.jsx, Collapsible.jsx, Toast.jsx, icons.js
```

## Editing prompts

Everything students see as prompt text lives in `src/data/promptTemplates.js`. Each goal has a `build({ topic, notes, phase, studyBlock })` function; `assemblePrompt()` appends the Indian Textbook & Unit Anchor footer when it is ON. Rebuild to ship changes; the service worker picks up the new version automatically on the next visit.

## How offline works

`vite build` produces hashed JS/CSS file names. `scripts/precache-plugin.js` lists every file in `dist/` and writes that list, plus a content-hash cache version, into `dist/sw.js`. On install the worker caches all of them. Page loads are network-first with a cached fallback; assets are cache-first. Links to AI tools always go to the network.
