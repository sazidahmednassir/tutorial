# Bengali Mobile Automation (Appium + WebdriverIO) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development.

**Goal:** Extract all 40 chapters (80 pages) from `contents/Appium-WebdriverIO-Tutorial-v6.pdf` into a clean, W3Schools-style Bengali Mobile Automation course with Prism TypeScript/Bash code highlighting, tables, callouts, and cross-course search.

**Architecture:** Extend `CourseId`/`VALID_COURSE_IDS` with `'mobile-automation'`, add `Noto-Sans-Bengali` decoding support for WeasyPrint 70.0, create `scripts/extract-mobile-automation.mjs` (`npm run build:mobile-course`) emitting `public/data/courses/mobile-automation/{toc.json,chapters/ch-01..ch-40.json}` and idempotently updating `public/data/courses.json` (6th) and `public/data/search-index.json` (215 entries).

**Tech Stack:** Vite 6, React 19, TypeScript 5, `pdfjs-dist`, PrismJS (`prism-typescript`, `prism-bash`), Vitest + RTL, Chrome DevTools (`chrome-devtools-plugin`), Netlify.

## Global Constraints

- Never commit `.pdf` files (`*.pdf` stays ignored in `.gitignore`).
- Zero undecoded/PUA Bengali glyphs, zero `Licensed to` leaks, unique heading IDs per chapter.
- Code blocks use `language: 'typescript' | 'bash' | 'text'` with `runtime: 'terminal'` (Prism highlighting + Copy button, no browser runner button).
- All 9 courses (`js`, `typescript`, `linux`, `networking`, `docker`, `mobile-automation`, `algorithm`, `git-github`, `git-cheat-sheet`) pass data integrity tests.
- Live browser verification MUST use `chrome-devtools-plugin`.

---

### Task 1: Add `'mobile-automation'` CourseId, Extract All 40 Chapters from PDF, & Wire Manifest/Search

**Files:**
- Modify: `src/types/content.ts` (add `'mobile-automation'` to `CourseId` and `VALID_COURSE_IDS` 6th, right after `'docker'`)
- Modify: `scripts/pdf-font-decoder.mjs` (if needed to support `Noto-Sans-Bengali` embedded font decoding)
- Create: `scripts/extract-mobile-automation.mjs`
- Modify: `package.json` (add `"build:mobile-course": "node scripts/extract-mobile-automation.mjs"`)
- Create: `public/data/courses/mobile-automation/toc.json` and `public/data/courses/mobile-automation/chapters/ch-01.json` .. `ch-40.json`
- Modify: `public/data/courses.json` (insert `mobile-automation` 6th, right after `docker`)
- Modify: `public/data/search-index.json` (include all 40 Mobile Automation chapters — 215 total)
- Modify: `tests/extracted-data.test.ts` (assert all 9 courses, 40 Mobile Automation chapters, unique heading IDs, 0 PUA/undecoded Bengali glyphs)

---

### Task 2: Live Chrome DevTools Verification (`chrome-devtools-plugin`) & Deploy

- Run `npm test && npm run build`, serve `npm run preview`, verify live in Chrome via `chrome-devtools-plugin` (9 course cards on Home, `📱 MOBILE AUTOMATION` in Subject Bar, `/course/mobile-automation` 40 chapters across 6 parts, `ch-02`/`ch-08`/`ch-14`/`ch-38` Bengali text + tables + callouts + Prism TypeScript/Bash cards, cross-course search for `Appium` & `UIAutomator2`, 0 console/network errors).
- Merge to `main` and push to `origin` for Netlify auto-deploy.
