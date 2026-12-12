# Design Spec: জাদুর শহর JS — W3Schools-Style Tutorial Site

**Date:** 2026-12-12
**Source Material:** `jadur-shohor-js.pdf` (*জাদুর শহর JS* — 485 pages, 10 Parts, 46 Chapters, 4 Projects)
**Target Hosting:** Netlify (Free Tier, static SPA deployment)

---

## 1. Goal & Scope

Build a fast, responsive, W3Schools-style interactive JavaScript tutorial website in Bengali based on the full content of *জাদুর শহর JS*.

### In Scope
- **Full Book Content (Automated Pipeline):** All 10 Parts, 46 Chapters, Front Matter / Intro, and 4 Projects extracted cleanly from `jadur-shohor-js.pdf` into lazy-loaded JSON files.
- **Classic W3Schools Experience:**
  - Classic W3Schools green (`#04AA6D`) branding with full Dark/Light mode toggle.
  - Bengali UI labels paired with familiar English coding terms (e.g., `নিজে চালিয়ে দেখো (Try it Yourself)`).
  - Sticky top navigation bar with global search, reading progress indicator, and theme toggle.
  - Collapsible left sidebar organized by Parts and Chapters with instant filter and completion checkmarks.
  - Main tutorial reader with top/bottom Previous/Next buttons, syntax-highlighted W3Schools example cards, Copy button, and styled book callouts (`🪄 জাদুর কৌশল`, `⚠ ফাঁদ`, `🪟 পাশের শহরের জানালা`, `🔥 কঠিন ধাঁধা`).
  - Interactive **"Try it Yourself"** live JavaScript editor & sandboxed runner supporting both console output (`console.log`/`warn`/`error`) and live DOM preview (`// 🌐 browser` snippets).
  - Persistent reading progress & theme preference via `localStorage`.
- **Netlify Free-Tier Ready:** `netlify.toml` with SPA fallback redirects and lightweight on-demand chapter loading.
- **Verification:** Automated Vitest unit/component tests + live browser verification using `chrome-devtools-plugin`.

### Out of Scope
- User accounts, backend database, or cloud-synced progress.
- Server-side Node.js execution for `// 🟢 node` examples (these are clearly badged as Node.js examples and remain copyable/editable in the runner with a helpful note when Node-only APIs like `fs` are used).
- Redistribution of the raw PDF file (`jadur-shohor-js.pdf` is excluded via `.gitignore`).

---

## 2. System Architecture

The system has two cleanly separated parts:

1. **Offline PDF Extraction Pipeline (`scripts/`):** Node.js scripts that parse `jadur-shohor-js.pdf` using `pdfjs-dist`, normalize Bengali Unicode text, classify content blocks by font/geometry, and emit static JSON artifacts into `public/data/`.
2. **Frontend SPA (`src/`):** Vite + React + TypeScript application that loads `public/data/toc.json` and `public/data/search-index.json` on startup, and lazy-loads `public/data/chapters/<slug>.json` per route.

```text
jadur-shohor-js.pdf
        │
        ▼ (npm run extract)
┌───────────────────────────────────────┐
│ scripts/extract-pdf.mjs               │
│  ├─ pdfjs-dist (text + font + x,y)    │
│  ├─ bengali-normalizer.mjs            │
│  └─ pdf-block-classifier.mjs          │
└───────────────────────────────────────┘
        │ emits static JSON
        ▼
public/data/
  ├─ toc.json
  ├─ search-index.json
  └─ chapters/<slug>.json
        │ fetched at runtime
        ▼
┌───────────────────────────────────────┐
│ Vite + React + TypeScript SPA         │
│  ├─ Navbar + Search + Theme + Progress│
│  ├─ Sidebar (Parts / Chapters)        │
│  ├─ ChapterPage + BlockRenderer       │
│  └─ TryItRunner (sandboxed iframe)    │
└───────────────────────────────────────┘
        │ npm run build → dist/
        ▼
Netlify Static Hosting (netlify.toml)
```

---

## 3. PDF Extraction Pipeline & Content Schema

### 3.1 Font & Layout Signals Observed in `jadur-shohor-js.pdf`
- **Headings / Titles:** `Baloo-Da-2-Ultra-Bold`, `Baloo-Da-2-Bold`
- **Body Text:** `Hind-Siliguri`, `Hind-Siliguri-Medium`, `Hind-Siliguri-Semi-Bold`, `Hind-Siliguri-Bold`
- **Code (blocks & inline):** `JetBrains-Mono`, `JetBrains-Mono-Medium`, `JetBrains-Mono-Ultra-Bold`
- **Icons / Callout Markers:** `Noto-Color-Emoji` (`🪄`, `⚠`, `🪟`, `🔥`, `🌐`, `🟢`)

### 3.2 Extraction Stages
1. **Page Filtering & Header/Footer Stripping:**
   - Ignore running page headers (`y` near top margin) and footers (`y` near bottom margin, including page numbers and personal license footer lines).
2. **Bengali Unicode Normalizer (`scripts/bengali-normalizer.mjs`):**
   - Reorder visually-placed pre-base vowel signs (`ি`, `ে`, `ৈ`) to logical Unicode order (after their base consonant or consonant conjunct).
   - Fix split two-part vowel signs (`ে` + `া` → `ো`, `ে` + `ৗ` → `ৌ`) and stray whitespace around virama/conjuncts.
   - Normalize whitespace while preserving exact code indentation for `JetBrains-Mono` lines.
   - Generate a diagnostic summary (`scripts/extract-report.json` or stdout summary) showing total parts, chapters, code blocks, callouts, and any flagged anomalies.
3. **Block Classifier (`scripts/pdf-block-classifier.mjs`):**
   - Groups lines into typed blocks:
     - `heading` (`level: 2 | 3`)
     - `paragraph` (with inline `code` and `strong` spans)
     - `code` (`language: 'javascript' | 'html' | 'css' | 'text'`, `runtime: 'browser' | 'node' | 'both'`, `code: string`)
     - `callout` (`variant: 'tip' | 'trap' | 'framework' | 'puzzle'`, `title: string`, `content: string[]`)
     - `list` (`ordered: boolean`, `items: string[]`)
     - `table` (`headers: string[]`, `rows: string[][]`)
4. **Chapter Splitting:**
   - Detects `পর্ব <১-১০>` part dividers, `অধ্যায় <১-৪৬>` chapters, front matter (`শুরুর কথা`), and projects (`প্রজেক্ট ১-৪`), assigning stable URL slugs (e.g., `intro`, `ch-01`, …, `ch-46`, `project-01`, …, `project-04`).

### 3.3 Output JSON Schemas (`src/types/content.ts`)

```ts
export interface TocPart {
  id: string;           // e.g. "part-1"
  number: string;       // e.g. "পর্ব ১"
  title: string;        // e.g. "শহরের দরজা"
  summary: string;
  chapters: TocChapter[];
}

export interface TocChapter {
  id: string;           // e.g. "ch-01"
  slug: string;         // e.g. "ch-01"
  partId: string;
  label: string;        // e.g. "অধ্যায় ১"
  title: string;        // e.g. "জাদুর শহরে স্বাগতম"
  pageStart: number;
  pageEnd: number;
  codeCount: number;
}

export interface ChapterData extends TocChapter {
  partTitle: string;
  prevSlug: string | null;
  nextSlug: string | null;
  blocks: ContentBlock[];
}

export type ContentBlock =
  | { type: 'heading'; id: string; level: 2 | 3; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'code'; code: string; language: 'javascript' | 'html' | 'css' | 'text'; runtime: 'browser' | 'node' | 'both' }
  | { type: 'callout'; variant: 'tip' | 'trap' | 'framework' | 'puzzle'; title: string; content: string[] }
  | { type: 'list'; ordered: boolean; items: string[] }
  | { type: 'table'; headers: string[]; rows: string[][] };

export interface SearchEntry {
  slug: string;
  partTitle: string;
  label: string;
  title: string;
  headings: string[];
  excerpt: string;
}
```

---

## 4. UI Architecture & Interactive Features

### 4.1 Visual Theme & Typography
- **Light Mode (Default — Classic W3Schools):**
  - Primary green: `#04AA6D` (hover `#059862`)
  - Topbar: `#282A35` with white text
  - Sidebar background: `#E7E9EB`
  - Main content background: `#FFFFFF`, text `#1A1A1A`
  - Example card outer: `#E7E9EB`, inner code box `#FFFFFF` with `4px solid #04AA6D` left border
- **Dark Mode (W3Schools Dark):**
  - Main background: `#1D2A35`, surface `#15202B`, sidebar `#15202B`, text `#E8EAED`, muted border `#38444D`
- **Typography:** Google Fonts `Hind Siliguri` (body), `Baloo Da 2` (headings), `JetBrains Mono` (code).

### 4.2 Routes & Pages
- `/` — **HomePage:** W3Schools-style hero intro ("জাদুর শহর JS Tutorial"), "শুরু করো (Start Learning)" CTA, "যেখান থেকে শেষ করেছিলে (Continue Reading)" card if a last chapter exists, overall progress bar, and the interactive **"শহরের মানচিত্র" (City Map)** grid linking to all 10 Parts.
- `/chapter/:slug` — **ChapterPage:** Fetches `/data/chapters/${slug}.json` (with in-memory cache + loading skeleton + clean error/retry state). Displays chapter header, Mark Complete button, top Prev/Next buttons, rendered `ContentBlock[]`, and bottom Prev/Next buttons.
- `/try` — **PlaygroundPage:** Full-height standalone "Try it Yourself" sandbox pre-loaded with a starter Bengali JS example (or code passed via route state).

### 4.3 "Try it Yourself" Live JS Runner (`src/components/TryItRunner.tsx`)
- Triggered either from any `CodeExampleCard`'s green **"নিজে চালিয়ে দেখো (Try it Yourself) »"** button (opens a full-screen/split-pane modal keeping reading position) or directly at `/try`.
- **Left Pane:** Monospace code editor (`<textarea>` with Tab-key indentation support + `Ctrl/Cmd+Enter` run shortcut), **▶ চালাও (Run)** green button, **↺ রিসেট (Reset)** button, and **📋 কপি (Copy)** button.
- **Right Pane:** Sandboxed `<iframe sandbox="allow-scripts">` executing generated HTML via `srcdoc`:
  - Overrides `console.log`, `console.info`, `console.warn`, `console.error` and `window.onerror` / `unhandledrejection` to `postMessage` structured log entries back to the parent window.
  - Displays a **Console Output** view and (for DOM/HTML code) a live **DOM Preview** view.
  - Includes a clear notice if the snippet is tagged `// 🟢 node` and uses Node-only APIs.
  - Regenerates the iframe on every Run so state starts clean with no leftover globals or timers.

### 4.4 Search, Progress & Persistence
- **Search (`useSearch`):** Filters `search-index.json` across chapter titles, Bengali/English keywords, and section headings in real time with keyboard navigation (`Enter` to jump, `Escape` to close).
- **Progress (`useProgress`):** Stores `completedSlugs: string[]` and `lastVisitedSlug: string | null` in `localStorage` under `jadur-shohor-progress-v1`.
- **Theme (`useTheme`):** Stores `'light' | 'dark'` in `localStorage` under `jadur-shohor-theme-v1` and sets `data-theme` on `document.documentElement`.

---

## 5. Error Handling & Edge Cases

- **Missing/Invalid Chapter Slug:** Renders a friendly Bengali 404 state with a button back to Home or Chapter 1.
- **Network/Fetch Failure:** Displays an inline error banner with a "আবার চেষ্টা করো (Retry)" button.
- **Infinite Loops / Runtime Errors in Runner:** Runtime errors are caught inside the iframe and displayed cleanly in red in the Console Output pane; clicking Run replaces the iframe completely.
- **LocalStorage Unavailable (private browsing):** Hooks gracefully fall back to in-memory state without throwing.

---

## 6. Testing & Verification Strategy

1. **Unit & Component Tests (Vitest + React Testing Library):**
   - `tests/bengali-normalizer.test.ts`: Verifies pre-base matra reordering, two-part vowel sign merging, and code preservation.
   - `tests/pdf-block-classifier.test.ts`: Verifies classification of headings, code blocks, runtime tags, callout boxes, lists, and tables.
   - `tests/hooks.test.ts`: Verifies `useProgress`, `useTheme`, and `useSearch` behavior and `localStorage` persistence.
   - `tests/runner.test.ts`: Verifies sandbox `srcdoc` builder escapes closing script tags and hooks console/error forwarding.
   - `tests/components.test.tsx`: Verifies `Sidebar`, `CodeExampleCard`, and `ChapterPage` rendering and interactions.
2. **Extraction Quality Check:**
   - Automated check after `npm run extract` verifying all 10 Parts and 46 Chapters exist in `toc.json`, every chapter JSON is valid and non-empty, and no personal license footer text leaks into any chapter file.
3. **Live Browser Verification via `chrome-devtools-plugin`:**
   - Serve the production build (`npm run build && npm run preview`) and verify live in Chrome via `chrome-devtools-plugin`:
     - Home page & City Map rendering and Bengali fonts.
     - Sidebar navigation, mobile drawer responsiveness, and Prev/Next buttons.
     - Search across Bengali & English terms (e.g., `closure`, `DOM`, `অধ্যায়`).
     - Dark/Light mode toggle & reading progress persistence across page reload.
     - "Try it Yourself" live JS execution (both `console.log` output and DOM manipulation preview).
     - Zero console errors and zero failed network requests.

---

## 7. Netlify Deployment Configuration

`netlify.toml`:
```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

`.gitignore` excludes `node_modules/`, `dist/`, and `jadur-shohor-js.pdf`.
