# জাদুর শহর JS — W3Schools-Style Tutorial Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a W3Schools-style interactive Bengali JavaScript tutorial site from all 485 pages (10 Parts, 46 Chapters, 4 Projects) of `jadur-shohor-js.pdf`, ready for free Netlify static hosting.

**Architecture:** An offline Node.js extraction pipeline (`pdfjs-dist` + Bengali Unicode normalizer + font/layout block classifier) converts `jadur-shohor-js.pdf` into lazy-loaded static JSON under `public/data/`. A Vite + React + TypeScript SPA renders the classic W3Schools 3-zone layout (sticky navbar, collapsible sidebar, tutorial column with Prev/Next, syntax-highlighted code cards, styled book callouts, search, dark/light mode, localStorage progress) plus a split-pane sandboxed "Try it Yourself" JS/DOM runner.

**Tech Stack:** Vite 6, React 19, TypeScript 5, `react-router-dom`, `prismjs`, `pdfjs-dist`, Vitest + React Testing Library + jsdom, Netlify (`netlify.toml`), Chrome DevTools (`chrome-devtools-plugin`) for live E2E verification.

## Global Constraints

- Classic W3Schools green (`#04AA6D`, hover `#059862`) light theme + W3Schools dark theme (`#1D2A35` / `#15202B`).
- Fonts: `Hind Siliguri` (body), `Baloo Da 2` (headings), `JetBrains Mono` (code).
- UI labels in Bengali paired with familiar English coding terms (e.g., `নিজে চালিয়ে দেখো (Try it Yourself)`).
- Exclude `jadur-shohor-js.pdf` from git (`.gitignore`) and strip personal license footer text (`Licensed to ...`) from all extracted JSON.
- Free Netlify hosting: `netlify.toml` with `command = "npm run build"`, `publish = "dist"`, and `/* -> /index.html 200`.
- Live browser verification MUST use `chrome-devtools-plugin`.

---

### Task 1: Project Scaffold, Types, Theme Variables & Netlify Config

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `vite.config.ts`
- Create: `vitest.config.ts`
- Create: `index.html`
- Create: `netlify.toml`
- Create: `src/types/content.ts`
- Create: `src/styles/theme.css`
- Create: `tests/setup.ts`
- Test: `tests/types.test.ts`

**Interfaces:**
- Consumes: none
- Produces:
  - `src/types/content.ts`: `TocData`, `TocPart`, `TocChapter`, `ChapterData`, `ContentBlock`, `SearchEntry`, `RuntimeKind`, `CalloutVariant`
  - `netlify.toml`: Netlify build & SPA redirect config
  - `npm test`, `npm run build`, `npm run extract` scripts in `package.json`

- [ ] **Step 1: Create `package.json`, `tsconfig.json`, `vite.config.ts`, `vitest.config.ts`, `index.html`, and `netlify.toml`**

`package.json`:
```json
{
  "name": "jadur-shohor-js-site",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc --noEmit && vite build",
    "preview": "vite preview --port 4173 --host 127.0.0.1",
    "extract": "node scripts/extract-pdf.mjs",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "prismjs": "^1.29.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "react-router-dom": "^7.1.0"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "^6.6.3",
    "@testing-library/react": "^16.2.0",
    "@testing-library/user-event": "^14.6.1",
    "@types/prismjs": "^1.26.5",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "@vitejs/plugin-react": "^4.3.4",
    "jsdom": "^26.0.0",
    "pdfjs-dist": "^4.10.38",
    "typescript": "^5.7.3",
    "vite": "^6.1.0",
    "vitest": "^3.0.5"
  }
}
```

`tsconfig.json`:
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "isolatedModules": true,
    "noEmit": true
  },
  "include": ["src", "tests"]
}
```

`vite.config.ts`:
```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
});
```

`vitest.config.ts`:
```ts
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    globals: true,
  },
});
```

`index.html`:
```html
<!doctype html>
<html lang="bn">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>জাদুর শহর JS — JavaScript Tutorial</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Baloo+Da+2:wght@600;700;800&family=Hind+Siliguri:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;700&display=swap"
      rel="stylesheet"
    />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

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

- [ ] **Step 2: Install dependencies**

Run: `npm install`
Expected: `node_modules/` installed cleanly with exit code 0.

- [ ] **Step 3: Create `src/types/content.ts`, `src/styles/theme.css`, `tests/setup.ts`, and `tests/types.test.ts`**

`src/types/content.ts`:
```ts
export type RuntimeKind = 'browser' | 'node' | 'both';
export type CalloutVariant = 'tip' | 'trap' | 'framework' | 'puzzle';
export type CodeLanguage = 'javascript' | 'html' | 'css' | 'text';

export interface TocChapter {
  id: string;
  slug: string;
  partId: string;
  label: string;
  title: string;
  pageStart: number;
  pageEnd: number;
  codeCount: number;
}

export interface TocPart {
  id: string;
  number: string;
  title: string;
  summary: string;
  chapters: TocChapter[];
}

export interface TocData {
  bookTitle: string;
  subtitle: string;
  author: string;
  totalChapters: number;
  parts: TocPart[];
}

export type ContentBlock =
  | { type: 'heading'; id: string; level: 2 | 3; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'code'; code: string; language: CodeLanguage; runtime: RuntimeKind }
  | { type: 'callout'; variant: CalloutVariant; title: string; content: string[] }
  | { type: 'list'; ordered: boolean; items: string[] }
  | { type: 'table'; headers: string[]; rows: string[][] };

export interface ChapterData extends TocChapter {
  partTitle: string;
  prevSlug: string | null;
  nextSlug: string | null;
  blocks: ContentBlock[];
}

export interface SearchEntry {
  slug: string;
  partTitle: string;
  label: string;
  title: string;
  headings: string[];
  excerpt: string;
}

export function getAllChapters(toc: TocData): TocChapter[] {
  return toc.parts.flatMap((part) => part.chapters);
}
```

`src/styles/theme.css`:
```css
:root {
  --w3-green: #04aa6d;
  --w3-green-hover: #059862;
  --w3-green-soft: #d9eee1;
  --w3-topbar-bg: #282a35;
  --w3-topbar-text: #f1f1f1;

  --bg-page: #ffffff;
  --bg-sidebar: #e7e9eb;
  --bg-sidebar-hover: #cccccc;
  --bg-card: #e7e9eb;
  --bg-code: #ffffff;
  --bg-inline-code: rgba(222, 222, 222, 0.45);

  --text-primary: #1a1a1a;
  --text-secondary: #4a5568;
  --border-color: #d1d5db;

  --callout-tip-bg: #d9eee1;
  --callout-tip-border: #04aa6d;
  --callout-trap-bg: #fff4cc;
  --callout-trap-border: #e6a800;
  --callout-framework-bg: #e7f3fe;
  --callout-framework-border: #2196f3;
  --callout-puzzle-bg: #fde8e8;
  --callout-puzzle-border: #e53e3e;

  --font-body: 'Hind Siliguri', system-ui, -apple-system, sans-serif;
  --font-heading: 'Baloo Da 2', 'Hind Siliguri', system-ui, sans-serif;
  --font-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
}

[data-theme='dark'] {
  --bg-page: #1d2a35;
  --bg-sidebar: #15202b;
  --bg-sidebar-hover: #2c3e50;
  --bg-card: #283645;
  --bg-code: #15202b;
  --bg-inline-code: rgba(255, 255, 255, 0.12);

  --text-primary: #e8eaed;
  --text-secondary: #a8b3cf;
  --border-color: #38444d;

  --w3-green-soft: #173b2d;
  --callout-tip-bg: #153328;
  --callout-trap-bg: #3b2f10;
  --callout-framework-bg: #152d44;
  --callout-puzzle-bg: #3b1c22;
}

*,
*::before,
*::after {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: var(--font-body);
  background: var(--bg-page);
  color: var(--text-primary);
  line-height: 1.75;
  font-size: 16px;
}

h1, h2, h3, h4 {
  font-family: var(--font-heading);
  line-height: 1.3;
}

code, pre {
  font-family: var(--font-mono);
}
```

`tests/setup.ts`:
```ts
import '@testing-library/jest-dom';
```

`tests/types.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { getAllChapters, type TocData } from '../src/types/content';

describe('content types helper', () => {
  it('flattens all chapters across parts in order', () => {
    const toc: TocData = {
      bookTitle: 'জাদুর শহর JS',
      subtitle: 'JS কঠিন না',
      author: 'Ifte Samul Ohy',
      totalChapters: 2,
      parts: [
        {
          id: 'part-1',
          number: 'পর্ব ১',
          title: 'শহরের দরজা',
          summary: 'শুরু',
          chapters: [
            { id: 'ch-01', slug: 'ch-01', partId: 'part-1', label: 'অধ্যায় ১', title: 'স্বাগতম', pageStart: 6, pageEnd: 11, codeCount: 3 },
          ],
        },
        {
          id: 'part-2',
          number: 'পর্ব ২',
          title: 'জাদুর বাক্স',
          summary: 'ভ্যারিয়েবল',
          chapters: [
            { id: 'ch-04', slug: 'ch-04', partId: 'part-2', label: 'অধ্যায় ৪', title: 'বাক্স', pageStart: 30, pageEnd: 40, codeCount: 5 },
          ],
        },
      ],
    };
    expect(getAllChapters(toc).map((c) => c.slug)).toEqual(['ch-01', 'ch-04']);
  });
});
```

- [ ] **Step 4: Run test to verify scaffold works**

Run: `npm test`
Expected: PASS (`tests/types.test.ts` passes).

- [ ] **Step 5: Commit**

```bash
git add package.json package-lock.json tsconfig.json vite.config.ts vitest.config.ts index.html netlify.toml src/types/content.ts src/styles/theme.css tests/setup.ts tests/types.test.ts
git commit -m "chore: scaffold Vite React TypeScript project, theme variables, and Netlify config"
```

---

### Task 2: Bengali Unicode Normalizer (PDF Text Cleanup)

**Files:**
- Create: `scripts/bengali-normalizer.mjs`
- Test: `tests/bengali-normalizer.test.ts`

**Interfaces:**
- Consumes: none
- Produces:
  - `normalizeBengaliText(input: string): string` — reorders visually-placed Bengali pre-base vowel signs (`ি`, `ে`, `ৈ`), merges split two-part vowel signs (`ে`+`া`→`ো`, `ে`+`ৗ`→`ৌ`), cleans stray spaces around virama (`্`), and normalizes line whitespace.
  - `isLicenseOrFooterLine(text: string): boolean` — returns `true` for personal license lines (`Licensed to ...`, `Do not redistribute`) and standalone Bengali/ASCII page numbers.

- [ ] **Step 1: Write the failing test**

`tests/bengali-normalizer.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { normalizeBengaliText, isLicenseOrFooterLine } from '../scripts/bengali-normalizer.mjs';

describe('normalizeBengaliText', () => {
  it('reorders pre-base vowel signs (ি, ে, ৈ) after their consonant', () => {
    // Visual order "েদখ" -> logical order "দেখ"
    expect(normalizeBengaliText('েদখ')).toBe('দেখ');
    // Visual order "িকছু" -> logical order "কিছু"
    expect(normalizeBengaliText('িকছু')).toBe('কিছু');
    // Visual order "ৈতরি" -> logical order "তৈরি"
    expect(normalizeBengaliText('ৈতরি')).toBe('তৈরি');
  });

  it('reorders pre-base vowel signs after consonant conjuncts (C + ্ + C)', () => {
    // Visual order "েপ্রাগ্রাম" -> "প্রোগ্রাম"
    expect(normalizeBengaliText('েপ্রাগ্রাম')).toBe('প্রোগ্রাম');
    // Visual order "িভত" -> "ভিত"
    expect(normalizeBengaliText('িভত')).toBe('ভিত');
  });

  it('merges split two-part vowel signs (ে + C + া -> C + ো, ে + C + ৗ -> C + ৌ)', () => {
    expect(normalizeBengaliText('েকাড')).toBe('কোড');
    expect(normalizeBengaliText('েকৗশল')).toBe('কৌশল');
  });

  it('preserves already-valid logical Unicode Bengali and English text', () => {
    expect(normalizeBengaliText('জাদুর শহর JS কঠিন না।')).toBe('জাদুর শহর JS কঠিন না।');
  });
});

describe('isLicenseOrFooterLine', () => {
  it('detects personal license footer and standalone page numbers', () => {
    expect(isLicenseOrFooterLine('Licensed to sazidahmednassir@gmail.com · Do not redistribute')).toBe(true);
    expect(isLicenseOrFooterLine('১২৩')).toBe(true);
    expect(isLicenseOrFooterLine('42')).toBe(true);
    expect(isLicenseOrFooterLine('অধ্যায় ১: জাদুর শহরে স্বাগতম')).toBe(false);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/bengali-normalizer.test.ts`
Expected: FAIL (cannot find module `../scripts/bengali-normalizer.mjs`).

- [ ] **Step 3: Write minimal implementation in `scripts/bengali-normalizer.mjs`**

```js
// Bengali consonants (ক-হ + ড়, ঢ়, য়)
const CONS = '[\\u0995-\\u09B9\\u09DC\\u09DD\\u09DF]';
// A consonant cluster: C (্ C)* (with optional nukta/hasant-yaphala)
const CLUSTER = `(?:${CONS}(?:\\u09CD${CONS})*)`;

// Matches a pre-base matra (ি \u09BF, ে \u09C7, ৈ \u09C8) placed BEFORE a cluster
// when it is NOT already preceded by a consonant or virama (i.e. visually misplaced)
const PREBASE_BEFORE_CLUSTER = new RegExp(
  `(^|[^\\u0995-\\u09B9\\u09DC\\u09DD\\u09DF\\u09CD])([\\u09BF\\u09C7\\u09C8])(${CLUSTER})`,
  'g'
);

export function normalizeBengaliText(input) {
  if (!input) return '';
  let text = input.normalize('NFC');

  // Reorder visually-placed pre-base matras (may need 2 passes for adjacent words)
  for (let i = 0; i < 3; i++) {
    const next = text.replace(PREBASE_BEFORE_CLUSTER, '$1$3$2');
    if (next === text) break;
    text = next;
  }

  // Merge split two-part vowel signs: ে (\u09C7) + া (\u09BE) -> ো (\u09CB)
  // and ে (\u09C7) + ৗ (\u09D7) -> ৌ (\u09CC)
  text = text.replace(/\u09C7\u09BE/g, '\u09CB');
  text = text.replace(/\u09C7\u09D7/g, '\u09CC');

  // Collapse spurious spaces immediately before combining vowel signs or virama
  text = text.replace(/\s+([\u09BE-\u09CD\u09D7\u0981-\u0983])/g, '$1');

  // Normalize multiple spaces (non-code prose)
  text = text.replace(/[ \t]{2,}/g, ' ').trim();
  return text;
}

export function isLicenseOrFooterLine(text) {
  const trimmed = (text || '').trim();
  if (!trimmed) return true;
  if (/Licensed to\s+/i.test(trimmed) || /Do not redistribute/i.test(trimmed)) {
    return true;
  }
  // Standalone Bengali or ASCII page number
  if (/^[\d০-৯]+$/.test(trimmed)) {
    return true;
  }
  return false;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/bengali-normalizer.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add scripts/bengali-normalizer.mjs tests/bengali-normalizer.test.ts
git commit -m "feat: add Bengali Unicode normalizer and license/footer detector"
```

---

### Task 3: PDF Block Classifier & Full Book Extraction CLI

**Files:**
- Create: `scripts/pdf-block-classifier.mjs`
- Create: `scripts/extract-pdf.mjs`
- Test: `tests/pdf-block-classifier.test.ts`
- Test: `tests/extracted-data.test.ts`

**Interfaces:**
- Consumes: `normalizeBengaliText`, `isLicenseOrFooterLine` from `scripts/bengali-normalizer.mjs`
- Produces:
  - `classifyLinesToBlocks(lines: RawLine[]): ContentBlock[]`
  - `detectRuntime(code: string): 'browser' | 'node' | 'both'`
  - `detectCalloutVariant(text: string): { variant, title } | null`
  - Static JSON files in `public/data/toc.json`, `public/data/search-index.json`, and `public/data/chapters/*.json` generated by `npm run extract`.

- [ ] **Step 1: Write the failing unit tests for `pdf-block-classifier.mjs`**

`tests/pdf-block-classifier.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import {
  classifyLinesToBlocks,
  detectRuntime,
  detectCalloutVariant,
} from '../scripts/pdf-block-classifier.mjs';

describe('detectRuntime', () => {
  it('detects browser, node, and universal runtime annotations', () => {
    expect(detectRuntime('// 🌐 browser\ndocument.title = "hi";')).toBe('browser');
    expect(detectRuntime('// 🟢 node\nconst fs = require("fs");')).toBe('node');
    expect(detectRuntime('console.log(2 + 2);')).toBe('both');
  });
});

describe('detectCalloutVariant', () => {
  it('recognizes all 4 book callout box types', () => {
    expect(detectCalloutVariant('🪄 জাদুর কৌশল: শর্টকাট')?.variant).toBe('tip');
    expect(detectCalloutVariant('⚠ ফাঁদ: সাবধান')?.variant).toBe('trap');
    expect(detectCalloutVariant('🪟 পাশের শহরের জানালা: React')?.variant).toBe('framework');
    expect(detectCalloutVariant('🔥 কঠিন ধাঁধা')?.variant).toBe('puzzle');
    expect(detectCalloutVariant('সাধারণ অনুচ্ছেদ')).toBeNull();
  });
});

describe('classifyLinesToBlocks', () => {
  it('groups heading, paragraph, code, list, and callout lines into typed ContentBlocks', () => {
    const lines = [
      { text: 'ভ্যারিয়েবল কী?', isHeading: true, fontSize: 16, isCode: false },
      { text: 'ভ্যারিয়েবল হলো একটি বাক্স।', isHeading: false, fontSize: 11, isCode: false },
      { text: 'let name = "ঢাকা";', isHeading: false, fontSize: 10, isCode: true },
      { text: 'console.log(name);', isHeading: false, fontSize: 10, isCode: true },
      { text: '• প্রথম আইটেম', isHeading: false, fontSize: 11, isCode: false },
      { text: '• দ্বিতীয় আইটেম', isHeading: false, fontSize: 11, isCode: false },
      { text: '🪄 জাদুর কৌশল: সবসময় const ব্যবহার করো।', isHeading: false, fontSize: 11, isCode: false },
    ];
    const blocks = classifyLinesToBlocks(lines);
    expect(blocks.map((b) => b.type)).toEqual(['heading', 'paragraph', 'code', 'list', 'callout']);
    expect(blocks[2]).toMatchObject({
      type: 'code',
      language: 'javascript',
      runtime: 'both',
      code: 'let name = "ঢাকা";\nconsole.log(name);',
    });
    expect(blocks[3]).toMatchObject({
      type: 'list',
      ordered: false,
      items: ['প্রথম আইটেম', 'দ্বিতীয় আইটেম'],
    });
    expect(blocks[4]).toMatchObject({ type: 'callout', variant: 'tip' });
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/pdf-block-classifier.test.ts`
Expected: FAIL (module not found).

- [ ] **Step 3: Implement `scripts/pdf-block-classifier.mjs`**

```js
import { normalizeBengaliText } from './bengali-normalizer.mjs';

export function detectRuntime(code) {
  if (/\/\/\s*🌐\s*browser/i.test(code) || /document\.(querySelector|getElementById|body|createElement)/.test(code)) {
    return 'browser';
  }
  if (/\/\/\s*🟢\s*node/i.test(code) || /\brequire\(['"](fs|path|http|os)['"]\)/.test(code)) {
    return 'node';
  }
  return 'both';
}

export function detectCodeLanguage(code) {
  const trimmed = code.trim();
  if (/^<!doctype\s+html|^<html|^<div|^<button|^<script|^<p[\s>]/i.test(trimmed)) {
    return 'html';
  }
  if (/^[.#a-z][\w-]*\s*\{[^}]*:[^}]*\}/im.test(trimmed) && !/\b(const|let|var|function)\b/.test(trimmed)) {
    return 'css';
  }
  return 'javascript';
}

export function detectCalloutVariant(text) {
  const clean = text.trim();
  if (/^(?:🪄|জাদুর\s+কৌশল)/.test(clean) && /জাদুর\s+কৌশল/.test(clean)) {
    return { variant: 'tip', title: '🪄 জাদুর কৌশল' };
  }
  if (/^(?:⚠|⚠️|ফাঁদ)/.test(clean) && /ফাঁদ/.test(clean)) {
    return { variant: 'trap', title: '⚠ ফাঁদ' };
  }
  if (/^(?:🪟|পাশের\s+শহরের\s+জানালা)/.test(clean) && /পাশের\s+শহরের\s+জানালা/.test(clean)) {
    return { variant: 'framework', title: '🪟 পাশের শহরের জানালা' };
  }
  if (/^(?:🔥|কঠিন\s+ধাঁধা)/.test(clean) && /কঠিন\s+ধাঁধা/.test(clean)) {
    return { variant: 'puzzle', title: '🔥 কঠিন ধাঁধা' };
  }
  return null;
}

function slugifyHeading(text, index) {
  const ascii = text
    .toLowerCase()
    .replace(/[^a-z0-9\u0980-\u09FF]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return ascii ? `sec-${index}-${ascii}` : `sec-${index}`;
}

export function classifyLinesToBlocks(lines) {
  const blocks = [];
  let i = 0;
  let headingIdx = 0;

  while (i < lines.length) {
    const line = lines[i];
    const rawText = (line.text || '').trim();
    if (!rawText) {
      i++;
      continue;
    }

    // 1. Code block
    if (line.isCode) {
      const codeLines = [];
      while (i < lines.length && lines[i].isCode) {
        codeLines.push(lines[i].rawText ?? lines[i].text);
        i++;
      }
      const code = codeLines.join('\n').trimEnd();
      if (code.trim()) {
        blocks.push({
          type: 'code',
          code,
          language: detectCodeLanguage(code),
          runtime: detectRuntime(code),
        });
      }
      continue;
    }

    const text = normalizeBengaliText(rawText);

    // 2. Callout box
    const callout = detectCalloutVariant(text);
    if (callout) {
      const content = [];
      const remainder = text.replace(/^(?:🪄|⚠|⚠️|🪟|🔥)?\s*(?:জাদুর\s+কৌশল|ফাঁদ|পাশের\s+শহরের\s+জানালা|কঠিন\s+ধাঁধা)\s*[:：]?\s*/, '').trim();
      if (remainder) content.push(remainder);
      i++;
      while (
        i < lines.length &&
        !lines[i].isCode &&
        !lines[i].isHeading &&
        !detectCalloutVariant(normalizeBengaliText(lines[i].text)) &&
        !/^[•▪▸\-]\s+/.test(lines[i].text.trim()) &&
        !lines[i].paragraphBreakAfterPrevious
      ) {
        const nextNorm = normalizeBengaliText(lines[i].text);
        if (nextNorm) content.push(nextNorm);
        i++;
        if (content.length >= 6) break;
      }
      blocks.push({
        type: 'callout',
        variant: callout.variant,
        title: callout.title,
        content: content.length ? content : [text],
      });
      continue;
    }

    // 3. Heading
    if (line.isHeading) {
      headingIdx++;
      blocks.push({
        type: 'heading',
        id: slugifyHeading(text, headingIdx),
        level: line.fontSize >= 15 ? 2 : 3,
        text,
      });
      i++;
      continue;
    }

    // 4. Unordered or ordered list
    if (/^[•▪▸]\s*/.test(text) || /^[\d০-৯]+[.)]\s+/.test(text)) {
      const ordered = /^[\d০-৯]+[.)]\s+/.test(text);
      const items = [];
      while (i < lines.length && !lines[i].isCode && !lines[i].isHeading) {
        const t = normalizeBengaliText(lines[i].text);
        const isBullet = ordered ? /^[\d০-৯]+[.)]\s+/.test(t) : /^[•▪▸]\s*/.test(t);
        if (!isBullet) break;
        items.push(t.replace(/^(?:[•▪▸]\s*|[\d০-৯]+[.)]\s+)/, '').trim());
        i++;
      }
      if (items.length) {
        blocks.push({ type: 'list', ordered, items });
      }
      continue;
    }

    // 5. Paragraph (merge consecutive body lines until a blank/gap or different block type)
    const paraParts = [text];
    i++;
    while (
      i < lines.length &&
      !lines[i].isCode &&
      !lines[i].isHeading &&
      !lines[i].paragraphBreakAfterPrevious &&
      !detectCalloutVariant(normalizeBengaliText(lines[i].text)) &&
      !/^[•▪▸]\s*/.test(normalizeBengaliText(lines[i].text)) &&
      !/^[\d০-৯]+[.)]\s+/.test(normalizeBengaliText(lines[i].text))
    ) {
      const nextText = normalizeBengaliText(lines[i].text);
      if (nextText) paraParts.push(nextText);
      i++;
    }
    blocks.push({ type: 'paragraph', text: paraParts.join(' ') });
  }

  return blocks;
}
```

- [ ] **Step 4: Run classifier tests**

Run: `npx vitest run tests/pdf-block-classifier.test.ts`
Expected: PASS.

- [ ] **Step 5: Implement `scripts/extract-pdf.mjs` and run `npm run extract`**

`scripts/extract-pdf.mjs` uses `pdfjs-dist/legacy/build/pdf.mjs` to inspect all 485 pages of `jadur-shohor-js.pdf`:
- Resolves each text item's font name via `page.commonObjs` (detecting `JetBrains-Mono` for code, `Baloo-Da-2` for headings/titles, `Hind-Siliguri` for body).
- Strips top running header (`y > pageHeight - 55`) and bottom footer (`y < 55`) plus `isLicenseOrFooterLine`.
- Groups items on the same baseline (`|y1 - y2| < 3`) into lines, preserving indentation for code lines and marking vertical gaps (`gap > fontSize * 1.6`) as `paragraphBreakAfterPrevious`.
- Detects Part dividers (`পর্ব ১` .. `পর্ব ১০`), Chapters (`অধ্যায় ১` .. `অধ্যায় ৪৬`), Intro (`লেখকের কথা` / `শুরুর কথা`), and Projects (`প্রজেক্ট ১` .. `প্রজেক্ট ৪`), falling back cleanly to the PDF's Table of Contents page mapping if any title spans multiple lines.
- Writes `public/data/toc.json`, `public/data/search-index.json`, and `public/data/chapters/<slug>.json`.
- Prints a verification summary: total parts, total chapters, total code blocks, and confirms zero `Licensed to` occurrences.

- [ ] **Step 6: Write `tests/extracted-data.test.ts` and verify extracted JSON**

`tests/extracted-data.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import type { TocData, ChapterData, SearchEntry } from '../src/types/content';

const DATA_DIR = path.resolve(process.cwd(), 'public/data');

describe('extracted book JSON integrity', () => {
  it('generates toc.json with all 10 parts and at least 46 chapters', () => {
    const toc: TocData = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'toc.json'), 'utf8'));
    expect(toc.parts.length).toBeGreaterThanOrEqual(10);
    const total = toc.parts.reduce((sum, p) => sum + p.chapters.length, 0);
    expect(total).toBeGreaterThanOrEqual(46);
  });

  it('generates valid non-empty chapter JSON files with zero license leaks', () => {
    const toc: TocData = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'toc.json'), 'utf8'));
    const all = toc.parts.flatMap((p) => p.chapters);
    for (const ch of all) {
      const filePath = path.join(DATA_DIR, 'chapters', `${ch.slug}.json`);
      expect(fs.existsSync(filePath), `Missing ${ch.slug}.json`).toBe(true);
      const raw = fs.readFileSync(filePath, 'utf8');
      expect(raw).not.toMatch(/Licensed to/i);
      expect(raw).not.toMatch(/Do not redistribute/i);
      const parsed: ChapterData = JSON.parse(raw);
      expect(parsed.blocks.length).toBeGreaterThan(0);
    }
  });

  it('generates search-index.json matching toc chapters', () => {
    const index: SearchEntry[] = JSON.parse(
      fs.readFileSync(path.join(DATA_DIR, 'search-index.json'), 'utf8')
    );
    expect(index.length).toBeGreaterThanOrEqual(46);
  });
});
```

Run: `npm run extract && npx vitest run tests/extracted-data.test.ts`
Expected: Extraction succeeds and all 3 integrity assertions PASS.

- [ ] **Step 7: Commit**

```bash
git add scripts/pdf-block-classifier.mjs scripts/extract-pdf.mjs public/data tests/pdf-block-classifier.test.ts tests/extracted-data.test.ts
git commit -m "feat: add PDF extraction pipeline and generate Jadur Shohor JS chapter JSON"
```

---

### Task 4: Core Hooks (`useTheme`, `useProgress`, `useSearch`, `useChapterData`)

**Files:**
- Create: `src/hooks/useTheme.ts`
- Create: `src/hooks/useProgress.ts`
- Create: `src/hooks/useSearch.ts`
- Create: `src/hooks/useChapterData.ts`
- Test: `tests/hooks.test.ts`

**Interfaces:**
- Consumes: `TocData`, `ChapterData`, `SearchEntry` from `src/types/content.ts`
- Produces:
  - `useTheme(): { theme: 'light' | 'dark'; toggleTheme: () => void }`
  - `useProgress(): { completedSlugs: string[]; lastVisitedSlug: string | null; isCompleted: (slug: string) => boolean; toggleComplete: (slug: string) => void; markVisited: (slug: string) => void }`
  - `useSearch(entries: SearchEntry[]): { query: string; setQuery: (q: string) => void; results: SearchEntry[] }`
  - `useChapterData(slug: string | undefined): { chapter: ChapterData | null; loading: boolean; error: string | null; retry: () => void }`

- [ ] **Step 1: Write failing tests in `tests/hooks.test.ts`**

```tsx
import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useTheme } from '../src/hooks/useTheme';
import { useProgress } from '../src/hooks/useProgress';
import { useSearch } from '../src/hooks/useSearch';
import type { SearchEntry } from '../src/types/content';

describe('useTheme', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  it('defaults to light and toggles to dark while persisting to localStorage', () => {
    const { result } = renderHook(() => useTheme());
    expect(result.current.theme).toBe('light');
    act(() => result.current.toggleTheme());
    expect(result.current.theme).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(localStorage.getItem('jadur-shohor-theme-v1')).toBe('dark');
  });
});

describe('useProgress', () => {
  beforeEach(() => localStorage.clear());

  it('toggles completed chapters and remembers last visited slug', () => {
    const { result } = renderHook(() => useProgress());
    act(() => result.current.toggleComplete('ch-01'));
    expect(result.current.isCompleted('ch-01')).toBe(true);
    act(() => result.current.markVisited('ch-02'));
    expect(result.current.lastVisitedSlug).toBe('ch-02');
    act(() => result.current.toggleComplete('ch-01'));
    expect(result.current.isCompleted('ch-01')).toBe(false);
  });
});

describe('useSearch', () => {
  const entries: SearchEntry[] = [
    { slug: 'ch-01', partTitle: 'পর্ব ১', label: 'অধ্যায় ১', title: 'জাদুর শহরে স্বাগতম', headings: ['JS কী'], excerpt: 'JavaScript শুরু' },
    { slug: 'ch-15', partTitle: 'পর্ব ৪', label: 'অধ্যায় ১৫', title: 'ক্লোজার (Closure)', headings: ['Lexical Scope'], excerpt: 'closure memory' },
  ];

  it('matches Bengali and English queries case-insensitively', () => {
    const { result } = renderHook(() => useSearch(entries));
    act(() => result.current.setQuery('closure'));
    expect(result.current.results.map((r) => r.slug)).toEqual(['ch-15']);
    act(() => result.current.setQuery('স্বাগতম'));
    expect(result.current.results.map((r) => r.slug)).toEqual(['ch-01']);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/hooks.test.ts`
Expected: FAIL (modules not found).

- [ ] **Step 3: Implement `useTheme.ts`, `useProgress.ts`, `useSearch.ts`, and `useChapterData.ts`**

Implement each hook cleanly with `try/catch` around `localStorage` access and an in-memory `Map<string, ChapterData>` cache in `useChapterData.ts`.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/hooks.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/hooks/ tests/hooks.test.ts
git commit -m "feat: add theme, progress, search, and lazy chapter-loading hooks"
```

---

### Task 5: "Try it Yourself" Sandbox Builder & Interactive Runner Component

**Files:**
- Create: `src/utils/sandboxHtml.ts`
- Create: `src/components/TryItRunner.tsx`
- Create: `src/components/TryItRunner.css`
- Test: `tests/runner.test.ts`

**Interfaces:**
- Consumes: `RuntimeKind`, `CodeLanguage` from `src/types/content.ts`
- Produces:
  - `buildSandboxSrcDoc(code: string, language: CodeLanguage, runId: string): string`
  - `TryItRunner` React component (`initialCode`, `language`, `runtime`, `onClose?`, `standalone?`)

- [ ] **Step 1: Write failing tests in `tests/runner.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { buildSandboxSrcDoc } from '../src/utils/sandboxHtml';

describe('buildSandboxSrcDoc', () => {
  it('escapes closing script tags and injects console/error forwarding bridge', () => {
    const html = buildSandboxSrcDoc('console.log("</script>");', 'javascript', 'run-1');
    expect(html).not.toContain('console.log("</script>");');
    expect(html).toContain('console.log("<\\/script>");');
    expect(html).toContain('window.parent.postMessage');
    expect(html).toContain('run-1');
  });

  it('renders raw HTML snippets directly with bridge script injected', () => {
    const html = buildSandboxSrcDoc('<button id="btn">Click</button><script>console.log(1)</script>', 'html', 'run-2');
    expect(html).toContain('<button id="btn">Click</button>');
    expect(html).toContain('window.parent.postMessage');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/runner.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement `src/utils/sandboxHtml.ts`, `src/components/TryItRunner.tsx`, and `src/components/TryItRunner.css`**

Key details:
- `buildSandboxSrcDoc` creates an isolated HTML document that intercepts `console.log`, `console.info`, `console.warn`, `console.error`, `window.onerror`, and `unhandledrejection`, serializing objects safely (handling circular references) and posting `{ type: 'sandbox-log', runId, level, args }` to `window.parent`.
- `TryItRunner` renders W3Schools-style split pane: green **▶ চালাও (Run)** button (`Ctrl+Enter`), **↺ রিসেট (Reset)**, **📋 কপি (Copy)**, editable code pane, and output pane with **Console Output** + **DOM Preview** tabs (auto-selecting DOM Preview for HTML/browser examples), plus a sandboxed `<iframe sandbox="allow-scripts" srcDoc={srcDoc} />`.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/runner.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/utils/sandboxHtml.ts src/components/TryItRunner.tsx src/components/TryItRunner.css tests/runner.test.ts
git commit -m "feat: add Try it Yourself sandboxed JS and DOM runner"
```

---

### Task 6: W3Schools Layout Shell & Content Renderers

**Files:**
- Create: `src/styles/layout.css`
- Create: `src/components/Navbar.tsx`
- Create: `src/components/Sidebar.tsx`
- Create: `src/components/CodeExampleCard.tsx`
- Create: `src/components/BlockRenderer.tsx`
- Test: `tests/components.test.tsx`

**Interfaces:**
- Consumes: `TocData`, `ContentBlock`, `SearchEntry` from `src/types/content.ts`; `Prism` from `prismjs`
- Produces:
  - `Navbar`: sticky top bar (`#282A35`) with brand link, mobile menu toggle, search input + dropdown results, progress pill, `/try` playground link, and Dark/Light toggle.
  - `Sidebar`: collapsible left sidebar grouped by Parts with filter input, active chapter highlight (`#04AA6D`), and green checkmarks for completed chapters.
  - `CodeExampleCard`: W3Schools example card with Prism syntax highlighting, runtime badge (`🌐 Browser` / `🟢 Node` / `⚡ Both`), Copy button, and green **"নিজে চালিয়ে দেখো (Try it Yourself) »"** button.
  - `BlockRenderer`: renders all `ContentBlock` types (`heading`, `paragraph` with inline backtick code support, `code`, `callout` with 4 distinct variants, `list`, `table`).

- [ ] **Step 1: Write failing component tests in `tests/components.test.tsx`**

Test `CodeExampleCard` (renders code, runtime badge, triggers `onTryIt` callback with code/language/runtime) and `Sidebar` (renders parts & chapters, filters by query, shows checkmark for completed chapter).

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/components.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement `layout.css`, `Navbar.tsx`, `Sidebar.tsx`, `CodeExampleCard.tsx`, and `BlockRenderer.tsx`**

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/components.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/styles/layout.css src/components/Navbar.tsx src/components/Sidebar.tsx src/components/CodeExampleCard.tsx src/components/BlockRenderer.tsx tests/components.test.tsx
git commit -m "feat: add W3Schools navbar, sidebar, code example card, and block renderer"
```

---

### Task 7: Pages (`HomePage`, `ChapterPage`, `PlaygroundPage`) & App Router Wiring

**Files:**
- Create: `src/pages/HomePage.tsx`
- Create: `src/pages/ChapterPage.tsx`
- Create: `src/pages/PlaygroundPage.tsx`
- Create: `src/App.tsx`
- Create: `src/main.tsx`
- Test: `tests/app.test.tsx`

**Interfaces:**
- Consumes: All hooks (`src/hooks/*`) and components (`src/components/*`)
- Produces: Full routed SPA (`/`, `/chapter/:slug`, `/try`, plus 404 fallback).

- [ ] **Step 1: Write failing integration test in `tests/app.test.tsx`**

Tests rendering `App` with `MemoryRouter` and mocked `fetch` for `toc.json`, `search-index.json`, and `chapters/ch-01.json`: verifies HomePage renders "জাদুর শহর JS" & City Map, clicking a chapter navigates to `/chapter/ch-01`, and clicking "নিজে চালিয়ে দেখো" opens the `TryItRunner` modal.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/app.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement `HomePage.tsx`, `ChapterPage.tsx`, `PlaygroundPage.tsx`, `App.tsx`, and `main.tsx`**

- [ ] **Step 4: Run full test suite and TypeScript/Vite build**

Run: `npm test && npm run build`
Expected: All tests PASS and `dist/` builds cleanly with zero TypeScript errors.

- [ ] **Step 5: Commit**

```bash
git add src/pages/ src/App.tsx src/main.tsx tests/app.test.tsx
git commit -m "feat: add HomePage, ChapterPage, PlaygroundPage, and App routing"
```

---

### Task 8: Live Browser E2E Verification via `chrome-devtools-plugin`

**Files:**
- None (verification task; fix any defects found and re-verify)

- [ ] **Step 1: Start production preview server**

Run in background (`IsDaemon: true`): `npm run preview` (serves `dist/` at `http://127.0.0.1:4173`).

- [ ] **Step 2: Run live browser verification using `chrome-devtools-plugin` (via `browser` subagent / Chrome DevTools)**

Verify:
1. Home page (`http://127.0.0.1:4173/`) loads cleanly, Bengali fonts render properly, W3Schools green theme and "শহরের মানচিত্র" (City Map) with all 10 Parts appear.
2. Sidebar navigation works: clicking Chapter 1 loads `/chapter/ch-01`, Prev/Next buttons navigate cleanly, Mark Complete updates the progress pill and sidebar checkmark, and persists after page reload.
3. Global search finds chapters for both English (`closure`) and Bengali (`জাদুর`) queries.
4. Dark/Light mode toggle switches theme cleanly and persists across reload.
5. Clicking **"নিজে চালিয়ে দেখো (Try it Yourself) »"** opens the runner, clicking **▶ চালাও (Run)** executes JS in the sandboxed iframe and displays console output (and DOM preview for a DOM snippet).
6. Mobile viewport (~390px width) hides sidebar into a clean toggleable drawer with no horizontal overflow.
7. Zero console errors and zero failed network requests.

- [ ] **Step 3: Stop preview server and confirm `git status` is clean**

Run: `npm test && npm run build`
Expected: All tests pass, production build succeeds, live Chrome verification passed.
