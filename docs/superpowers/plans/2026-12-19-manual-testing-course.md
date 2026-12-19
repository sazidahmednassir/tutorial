# Bilingual Manual Testing (SQA Interview Prep) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development.

**Goal:** Extract all 25 chapters (Intro + 22 Scenario Topics + Cheat Sheet + Practice Questions) from `contents/manual-testing-scenario-questions (1).pdf` into a bilingual (Bengali + English) W3Schools-style Manual Testing course.

**Architecture:** Extend `CourseId`/`VALID_COURSE_IDS` with `'manual-testing'`, create `scripts/extract-manual-testing.mjs` (`npm run build:manual-testing-course`) emitting `public/data/courses/manual-testing/{toc.json,chapters/*.json}` and idempotently updating `public/data/courses.json` (7th, 10 total) and `public/data/search-index.json` (240 total entries).

**Tech Stack:** Vite 6, React 19, TypeScript 5, `pdfjs-dist` (or `pdftotext`), Vitest + RTL, Chrome DevTools (`chrome-devtools-plugin`), Netlify.

## Global Constraints

- Never commit `.pdf` files (`*.pdf` stays ignored in `.gitignore`).
- Preserve both the clear Bengali explanations (`বাংলায় সহজ ব্যাখ্যা`) and English interview Scenario / Say This / Why sections in styled callout cards.
- Zero PUA/undecoded Bengali glyphs, zero license leaks, unique heading IDs per chapter, non-empty table headers.
- All 10 courses pass data integrity tests in `tests/extracted-data.test.ts`.
- Live browser verification MUST use `chrome-devtools-plugin`.

---

### Task 1: Add `'manual-testing'` CourseId, Extract All 25 Bilingual Chapters from PDF, & Wire Manifest/Search

**Files:**
- Modify: `src/types/content.ts` (add `'manual-testing'` to `CourseId` and `VALID_COURSE_IDS` 7th, right after `'mobile-automation'`)
- Create: `scripts/extract-manual-testing.mjs`
- Modify: `package.json` (add `"build:manual-testing-course": "node scripts/extract-manual-testing.mjs"`)
- Create: `public/data/courses/manual-testing/toc.json` and `public/data/courses/manual-testing/chapters/{intro,ch-01..ch-22,cheat-sheet,practice-questions}.json`
- Modify: `public/data/courses.json` (insert `manual-testing` 7th, right after `mobile-automation`)
- Modify: `public/data/search-index.json` (include all 25 Manual Testing chapters — 240 total)
- Modify: `tests/extracted-data.test.ts` (assert all 10 courses, 25 Manual Testing chapters, unique heading IDs, non-empty table headers, bilingual Bengali+English content present)

---

### Task 2: Live Chrome DevTools Verification (`chrome-devtools-plugin`) & Deploy

- Run `npm test && npm run build`, serve `npm run preview`, verify live in Chrome via `chrome-devtools-plugin` (10 course cards on Home, `🧪 MANUAL TESTING` in Subject Bar, `/course/manual-testing` 25 chapters across 5 parts, `intro`, `ch-01` Smoke Testing, `ch-14` Severity vs Priority, `cheat-sheet`, `practice-questions`, cross-course search for `Regression` & `Severity`, 0 console/network errors).
- Merge to `main` and push to `origin` for Netlify auto-deploy.
