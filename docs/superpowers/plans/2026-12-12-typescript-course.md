# Bengali TypeScript Course Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development.

**Goal:** Add a complete 20-chapter Bengali TypeScript tutorial (modeled on W3Schools TypeScript) with live in-browser TS→JS execution in "Try it Yourself" and Prism TypeScript syntax highlighting.

**Architecture:** Extend `CourseId`/`CodeLanguage` with `'typescript'`, transpile TypeScript via `sucrase` inside `buildSandboxSrcDoc`, add `prism-typescript` highlighting, generate structured JSON for all 20 Bengali chapters via `scripts/build-typescript-course.mjs`, and register in `courses.json` + `search-index.json`.

**Tech Stack:** Vite 6, React 19, TypeScript 5, `sucrase`, `prismjs` (`prism-typescript`), Vitest + RTL, Chrome DevTools (`chrome-devtools-plugin`), Netlify.

## Global Constraints

- Classic W3Schools green (`#04AA6D`) light & dark themes, Bengali UI labels + English coding terms.
- TypeScript code blocks MUST run live in **"নিজে চালিয়ে দেখো (Try it Yourself) »"** via in-browser TS→JS transpilation.
- All 5 courses (`js`, `typescript`, `algorithm`, `git-github`, `git-cheat-sheet`) pass data integrity tests with 0 license leaks and unique heading IDs.
- Live browser verification MUST use `chrome-devtools-plugin`.

---

### Task 1: TypeScript Runtime Support (`sucrase` Transpiler, Prism TS Highlighting & Shared `CourseId`)

**Files:**
- Modify: `package.json` (install `sucrase`)
- Modify: `src/types/content.ts` (add `'typescript'` to `CourseId` and `CodeLanguage`, export `VALID_COURSE_IDS` and `isValidCourseId`)
- Modify: `src/App.tsx`, `src/pages/ChapterPage.tsx` (use shared `isValidCourseId` from `src/types/content.ts`)
- Modify: `src/utils/sandboxHtml.ts` (transpile `language === 'typescript'` via `sucrase`, emit clean console error on syntax failure)
- Modify: `src/components/CodeExampleCard.tsx` (import `prismjs/components/prism-typescript`, highlight `'typescript'`, enable Try-it-Yourself for `'typescript'`)
- Modify: `tests/runner.test.ts`, `tests/components.test.tsx`

---

### Task 2: Author All 20 Bengali TypeScript Chapters & Wire Course Manifest / Search Index

**Files:**
- Create: `scripts/build-typescript-course.mjs`
- Modify: `package.json` (add `"build:ts-course": "node scripts/build-typescript-course.mjs"`)
- Create: `public/data/courses/typescript/toc.json` and `public/data/courses/typescript/chapters/ch-01.json` .. `ch-20.json`
- Modify: `public/data/courses.json` (insert `typescript` 2nd, right after `js`)
- Modify: `public/data/search-index.json` (include all 20 TypeScript chapters)
- Modify: `tests/extracted-data.test.ts` (verify all 5 courses including 20 TypeScript chapters, runnable TS blocks, unique heading IDs)

---

### Task 3: Live Chrome DevTools Verification (`chrome-devtools-plugin`) & Deploy

- Run `npm test && npm run build`, serve `npm run preview`, verify live in Chrome via `chrome-devtools-plugin` (5 course cards on Home, `🔷 TYPESCRIPT` in Subject Bar, TS chapters, live TS execution with `interface`/`enum`/types in "Try it Yourself", cross-course search for `interface` & `keyof`, dark mode, 0 console/network errors).
- Merge to `main` and push to `origin` for Netlify auto-deploy.
