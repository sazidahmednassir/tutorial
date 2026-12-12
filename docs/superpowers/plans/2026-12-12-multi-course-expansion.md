# Multi-Course Bengali W3Schools Hub Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development.

**Goal:** Expand the W3Schools-style Bengali tutorial site into a 4-course hub covering *জাদুর শহর JS*, *ডাকঘরে Algorithm*, *Git ও GitHub: আদি থেকে অন্ত*, and *Git ও GitHub চিট শিট* from `contents/`.

**Architecture:** Unified multi-book extraction pipeline emitting `public/data/courses.json`, unified `public/data/search-index.json`, and per-course `public/data/courses/<courseId>/{toc.json,chapters/*.json}`. React SPA adds a classic W3Schools Subject Bar, course-scoped lazy loading and sidebar, cross-course search, Bash/Terminal code cards, and auto-migrated progress tracking.

**Tech Stack:** Vite 6, React 19, TypeScript 5, `react-router-dom`, `prismjs` (+ `prism-bash`), `pdfjs-dist`, Vitest + RTL, Chrome DevTools (`chrome-devtools-plugin`), Netlify.

## Global Constraints

- Ignore all `*.pdf` files in `.gitignore` (never commit PDFs from `contents/`).
- Classic W3Schools green (`#04AA6D`, hover `#059862`) light theme + W3Schools dark theme (`#1D2A35` / `#15202B`).
- Zero `Licensed to` / `Do not redistribute` strings and zero undecoded Bengali glyphs across all 4 courses.
- Backward-compatible `/chapter/:slug` redirect to `/course/js/:slug` and automatic `localStorage` migration from `ch-XX` to `js/ch-XX`.
- Live browser verification MUST use `chrome-devtools-plugin`.

---

### Task 1: Multi-Course Types, `.gitignore`, and 4-Book PDF Extraction Pipeline

**Files:**
- Modify: `.gitignore` (add `*.pdf`)
- Modify: `src/types/content.ts`
- Modify: `scripts/pdf-font-decoder.mjs`
- Modify: `scripts/pdf-block-classifier.mjs`
- Modify: `scripts/extract-pdf.mjs`
- Remove: old `public/data/toc.json` and `public/data/chapters/` (migrated into `public/data/courses/js/`)
- Create: `public/data/courses.json`, `public/data/search-index.json`, `public/data/courses/{js,algorithm,git-github,git-cheat-sheet}/`
- Modify: `tests/pdf-block-classifier.test.ts`, `tests/extracted-data.test.ts`

**Interfaces:**
- Produces in `src/types/content.ts`:
  - `CourseId = 'js' | 'algorithm' | 'git-github' | 'git-cheat-sheet'`
  - `CodeLanguage = 'javascript' | 'html' | 'css' | 'bash' | 'text'`
  - `RuntimeKind = 'browser' | 'node' | 'both' | 'terminal'`
  - `CourseMeta`, `CoursesManifest`
  - `SearchEntry` with `courseId: CourseId` and `courseShortLabel: string`
- Produces via `npm run extract`:
  - `public/data/courses.json`
  - `public/data/search-index.json`
  - `public/data/courses/<courseId>/toc.json` & `chapters/<slug>.json` for all 4 books in `contents/`.

---

### Task 2: Multi-Course Hooks (`useProgress`, `useCourseToc`, `useChapterData`, `useSearch`)

**Files:**
- Create: `src/hooks/useCourseToc.ts`
- Modify: `src/hooks/useProgress.ts`
- Modify: `src/hooks/useChapterData.ts`
- Modify: `src/hooks/useSearch.ts`
- Modify: `tests/hooks.test.ts`

**Interfaces:**
- `makeProgressKey(courseId: CourseId, slug: string): string` (`${courseId}/${slug}`)
- `useProgress()` auto-migrates legacy unqualified slugs (e.g. `ch-01` → `js/ch-01`), exposes `isCompleted(courseId, slug)`, `toggleComplete(courseId, slug)`, `markVisited(courseId, slug)`, `lastVisited: { courseId: CourseId; slug: string } | null`, `getCourseCompletedCount(courseId)`.
- `useCourseToc(courseId: CourseId | undefined): { toc: TocData | null; loading: boolean; error: string | null; retry: () => void }`
- `useChapterData(courseId: CourseId | undefined, slug: string | undefined)` fetches `/data/courses/${courseId}/chapters/${slug}.json` with composite cache key `${courseId}/${slug}`.

---

### Task 3: W3Schools Subject Bar, Course-Aware Navbar/Sidebar, & Terminal Code Cards

**Files:**
- Create: `src/components/SubjectBar.tsx`
- Modify: `src/components/Navbar.tsx`
- Modify: `src/components/Sidebar.tsx`
- Modify: `src/components/CodeExampleCard.tsx`
- Modify: `src/styles/layout.css`
- Modify: `tests/components.test.tsx`

**Interfaces:**
- `SubjectBar({ courses, activeCourseId, isPlayground })`: classic W3Schools horizontal dark sub-bar (`JAVASCRIPT`, `ALGORITHM`, `GIT & GITHUB`, `GIT CHEAT SHEET`, `▶ PLAYGROUND`), active item in `#04AA6D`.
- `Navbar`: cross-course search dropdown showing course badge (`JS`, `Algorithm`, `Git`, `Cheat Sheet`) and navigating to `/course/${entry.courseId}/${entry.slug}`.
- `Sidebar`: course-scoped links `/course/${courseId}/${ch.slug}`, course title header, `isCompleted(slug)`.
- `CodeExampleCard`: Prism `bash` highlighting, `💻 Terminal` badge for `bash`/`terminal` blocks, shows **"নিজে চালিয়ে দেখো (Try it Yourself) »"** only for runnable web languages (`javascript`, `html`, `css`) when `runtime !== 'terminal'`.

---

### Task 4: Multi-Course Pages (`HomePage`, `CoursePage`, `ChapterPage`, `App.tsx`) & Routing

**Files:**
- Create: `src/pages/CoursePage.tsx`
- Modify: `src/pages/HomePage.tsx`
- Modify: `src/pages/ChapterPage.tsx`
- Modify: `src/App.tsx`
- Modify: `tests/app.test.tsx`

**Interfaces:**
- `/` → `HomePage` (4 course cards with progress bars, Continue Reading across any course, Playground CTA)
- `/course/:courseId` → `CoursePage` (course hero + Parts/Chapters map)
- `/course/:courseId/:slug` → `ChapterPage`
- `/chapter/:slug` → `<Navigate to={'/course/js/' + slug} replace />`
- `/try` → `PlaygroundPage`
- Full `npm test && npm run build` passes cleanly.

---

### Task 5: Live Chrome DevTools Verification (`chrome-devtools-plugin`) & Deploy

- Run `npm run preview` and verify all 4 courses live via `chrome-devtools-plugin` (SubjectBar switching, Home Hub, JS/Algorithm/Git/Cheat Sheet chapters, cross-course search, Try-it-Yourself + Bash terminal card, Dark mode, Mobile drawer, 0 console/network errors).
- Merge to `main` and push to `origin` (`git@github.com:sazidahmednassir/tutorial.git`) for automatic Netlify deploy.
