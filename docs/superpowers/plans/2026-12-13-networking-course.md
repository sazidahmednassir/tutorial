# Bengali Computer Networking Course Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development.

**Goal:** Add a complete 20-chapter Bengali Computer Networking course based on freeCodeCamp's *Computer Networking Fundamentals Course* (`fQbBPa0ADvs`), featuring runnable JS protocol calculators, Linux networking terminal commands, tables, and callouts.

**Architecture:** Extend `CourseId`/`VALID_COURSE_IDS` with `'networking'`, create `scripts/build-networking-course.mjs` to emit `public/data/courses/networking/{toc.json,chapters/ch-01..ch-20.json}` and idempotently register `'networking'` in `public/data/courses.json` (4th) and `public/data/search-index.json` (157 entries).

**Tech Stack:** Vite 6, React 19, TypeScript 5, PrismJS (`prism-javascript`, `prism-bash`), Vitest + RTL, Chrome DevTools (`chrome-devtools-plugin`), Netlify.

## Global Constraints

- Classic W3Schools green (`#04AA6D`) light & dark themes, Bengali UI labels + English networking terms.
- Runnable JS networking demos use `language: 'javascript', runtime: 'both'` (runnable live in "Try it Yourself") and must execute cleanly with `console.log` output; CLI networking commands use `language: 'bash', runtime: 'terminal'` and pass `bash -n`.
- All 7 courses (`js`, `typescript`, `linux`, `networking`, `algorithm`, `git-github`, `git-cheat-sheet`) pass data integrity tests with unique heading IDs and 0 license leaks.
- Live browser verification MUST use `chrome-devtools-plugin`.

---

### Task 1: Add `'networking'` CourseId, Author All 20 Bengali Networking Chapters, & Wire Manifest/Search

**Files:**
- Modify: `src/types/content.ts` (add `'networking'` to `CourseId` and `VALID_COURSE_IDS`)
- Create: `scripts/build-networking-course.mjs`
- Modify: `package.json` (add `"build:networking-course": "node scripts/build-networking-course.mjs"`)
- Create: `public/data/courses/networking/toc.json` and `public/data/courses/networking/chapters/ch-01.json` .. `ch-20.json`
- Modify: `public/data/courses.json` (insert `networking` 4th, right after `linux`)
- Modify: `public/data/search-index.json` (include all 20 Networking chapters — 157 total)
- Modify: `tests/extracted-data.test.ts` (assert all 7 courses, 20 Networking chapters, unique heading IDs, valid JS syntax & `bash -n` on Networking code blocks)

---

### Task 2: Live Chrome DevTools Verification (`chrome-devtools-plugin`) & Deploy

- Run `npm test && npm run build`, serve `npm run preview`, verify live in Chrome via `chrome-devtools-plugin` (7 course cards on Home, `🌐 NETWORKING` in Subject Bar, `/course/networking` 20 chapters, `ch-06` CIDR & `ch-16` TCP vs UDP, live JS CIDR/protocol calculator execution in "Try it Yourself", cross-course search for `CIDR` & `TCP`, 0 console/network errors).
- Merge to `main` and push to `origin` for Netlify auto-deploy.
