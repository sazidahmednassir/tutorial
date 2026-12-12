# Design Spec: Multi-Course Bengali W3Schools Hub

**Date:** 2026-12-12
**Source Content:** `contents/`
1. `contents/jadur-shohor-js.pdf` — *জাদুর শহর JS* (485 pages)
2. `contents/dakghore-algorithm.pdf` — *ডাকঘরে Algorithm* (107 pages)
3. `contents/git-o-github.pdf` — *Git ও GitHub: আদি থেকে অন্ত* (291 pages)
4. `contents/git-github-cheat-sheet.pdf` — *Git ও GitHub চিট শিট* (6 pages)

## 1. Architecture & Data Layout
- `.gitignore` ignores `*.pdf` so no PDFs in `contents/` are committed.
- Existing JS JSON (`public/data/toc.json`, `public/data/chapters/*`) moves into `public/data/courses/js/`.
- All 4 courses live under `public/data/courses/<courseId>/` (`toc.json` + `chapters/<slug>.json`), indexed by:
  - `public/data/courses.json` (`CoursesManifest`)
  - `public/data/search-index.json` (unified `SearchEntry[]` with `courseId` & `courseShortLabel`)
- `scripts/pdf-font-decoder.mjs` & `scripts/extract-pdf.mjs` handle WeasyPrint font aliases (`HSB`/`HSL`, `BDB`/`BDL`, `JB`/`JB-Mono`/`DejaVu-Sans-Mono`, `FreeSerif`), bash/git language detection, 0 undecoded Bengali glyphs, and 0 license leaks across all 4 books.

## 2. Navigation, Routing & UI
- **W3Schools Subject Bar** (`SubjectBar.tsx`) directly below the sticky topbar:
  `JAVASCRIPT` | `ALGORITHM` | `GIT & GITHUB` | `GIT CHEAT SHEET` | `▶ PLAYGROUND`
- **Routes:**
  - `/` — Multi-Course Home Hub (Hero, Continue Reading across any course, 4 course cards with per-course progress bars).
  - `/course/:courseId` — Course overview & Parts/Chapters map.
  - `/course/:courseId/:slug` — Chapter reader with course-scoped Sidebar, Prev/Next, Mark Complete.
  - `/chapter/:slug` — Redirect to `/course/js/:slug` for backward compatibility.
  - `/try` — Standalone JS Playground.
- **Code Cards:** JS/HTML/CSS blocks show **"নিজে চালিয়ে দেখো (Try it Yourself) »"**; `bash`/`terminal` blocks show `💻 Terminal` badge + Prism bash highlighting + Copy button.
- **Progress Migration:** `useProgress` stores `${courseId}/${slug}` keys and auto-migrates legacy `ch-XX` entries to `js/ch-XX`.

## 3. Verification
- Vitest tests for all 4 extracted courses, hooks migration, UI components, and routing.
- Live E2E verification via `chrome-devtools-plugin` across all 4 courses with 0 console/network errors.
- Push to `main` on GitHub for Netlify auto-deploy.
