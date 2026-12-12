# Bengali Linux & Bash Course Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development.

**Goal:** Add a complete 20-chapter Bengali Linux & Bash tutorial (modeled on W3Schools Bash/Linux) with Prism `bash` highlighting, `💻 Terminal` code cards, comparison tables, callouts, and cross-course search.

**Architecture:** Extend `CourseId`/`VALID_COURSE_IDS` with `'linux'`, create `scripts/build-linux-course.mjs` to emit `public/data/courses/linux/{toc.json,chapters/ch-01..ch-20.json}` and idempotently register `'linux'` in `public/data/courses.json` (3rd) and `public/data/search-index.json` (137 entries).

**Tech Stack:** Vite 6, React 19, TypeScript 5, PrismJS (`prism-bash`), Vitest + RTL, Chrome DevTools (`chrome-devtools-plugin`), Netlify.

## Global Constraints

- Classic W3Schools green (`#04AA6D`) light & dark themes, Bengali UI labels + English coding terms.
- All Bash code blocks use `language: 'bash'` and `runtime: 'terminal'` (Prism bash highlighting + `💻 Terminal` badge + Copy button, no JS runner button).
- All 6 courses (`js`, `typescript`, `linux`, `algorithm`, `git-github`, `git-cheat-sheet`) pass data integrity tests with unique heading IDs and 0 license leaks.
- Live browser verification MUST use `chrome-devtools-plugin`.

---

### Task 1: Add `'linux'` CourseId, Author All 20 Bengali Linux & Bash Chapters, & Wire Manifest/Search

**Files:**
- Modify: `src/types/content.ts` (add `'linux'` to `CourseId` and `VALID_COURSE_IDS`)
- Create: `scripts/build-linux-course.mjs`
- Modify: `package.json` (add `"build:linux-course": "node scripts/build-linux-course.mjs"`)
- Create: `public/data/courses/linux/toc.json` and `public/data/courses/linux/chapters/ch-01.json` .. `ch-20.json`
- Modify: `public/data/courses.json` (insert `linux` 3rd, right after `typescript`)
- Modify: `public/data/search-index.json` (include all 20 Linux & Bash chapters — 137 total)
- Modify: `tests/extracted-data.test.ts` (assert all 6 courses, 20 Linux chapters, unique heading IDs, `bash -n` syntax validity on Bash script blocks)

---

### Task 2: Live Chrome DevTools Verification (`chrome-devtools-plugin`) & Deploy

- Run `npm test && npm run build`, serve `npm run preview`, verify live in Chrome via `chrome-devtools-plugin` (6 course cards on Home, `🐧 LINUX & BASH` in Subject Bar, `/course/linux` 20 chapters, `ch-05` & `ch-14` Prism bash highlighting + `💻 Terminal` cards + tables/callouts, cross-course search for `chmod` & `crontab`, 0 console/network errors).
- Merge to `main` and push to `origin` for Netlify auto-deploy.
