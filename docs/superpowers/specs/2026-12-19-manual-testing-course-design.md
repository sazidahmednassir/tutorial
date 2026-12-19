# Design Spec: Bilingual Manual Testing (SQA Interview Prep) Course

**Date:** 2026-12-19
**Source PDF:** `contents/manual-testing-scenario-questions (1).pdf` (15 pages, Skia/PDF, clean Unicode Bengali + simple English)

## 1. Course Curriculum (5 Parts, 25 Chapters)
- `id`: `'manual-testing'`, `shortLabel`: `'Manual Testing'`, `title`: `'Manual Testing (SQA Interview Prep)'`, `icon`: `'🧪'`, `hasRunnableJs`: `false`
- Position in `courses.json` & Subject Bar: 7th (immediately after `Mobile Automation`).
- **পর্ব ১: টেস্টিং লেভেল ও ফ্লো** (`intro` Full Testing Flow, `ch-01` Smoke Testing, `ch-02` Sanity vs Retesting, `ch-03` Functional Testing, `ch-04` Integration Testing, `ch-05` System & End-to-End Testing, `ch-06` Regression Testing, `ch-07` User Acceptance Testing)
- **পর্ব ২: টেস্ট ডিজাইন ও টেকনিক** (`ch-08` Requirements & Acceptance Criteria, `ch-09` Writing a Good Test Case, `ch-10` Boundary & Equivalence Testing, `ch-11` Positive & Negative Testing, `ch-12` Test Case Priority (Risk-Based))
- **পর্ব ৩: বাগ ম্যানেজমেন্ট ও ডিফেক্ট** (`ch-13` Defect Life Cycle, `ch-14` Severity vs Priority, `ch-15` Bug Report & "Cannot Reproduce")
- **পর্ব ৪: স্পেশালাইজড ও নন-ফাংশনাল টেস্টিং** (`ch-16` Exploratory Testing, `ch-17` Compatibility Testing, `ch-18` Usability Testing, `ch-19` Performance Testing Basics, `ch-20` Security & Access Control)
- **পর্ব ৫: Agile, রিলিজ, চিট শিট ও প্র্যাকটিস** (`ch-21` Tester in Agile / Scrum, `ch-22` Entry, Exit & Release Decision, `cheat-sheet` Cheat Sheet, `practice-questions` Practice Questions)

## 2. Bilingual Presentation & Verification
- Every topic preserves **Concept**, **বাংলায় সহজ ব্যাখ্যা** (Bengali explanation callout), **SCENARIO** (`trap`/amber callout), **SAY THIS — Interview Answer** (`tip`/green callout), and **WHY** (`framework`/blue callout), plus structured tables for the Testing Flow, Severity/Priority matrices, and Cheat Sheet.
- Add `'manual-testing'` to `CourseId` and `VALID_COURSE_IDS` in `src/types/content.ts`.
- Create `scripts/extract-manual-testing.mjs` (`npm run build:manual-testing-course`) emitting `public/data/courses/manual-testing/{toc.json,chapters/*.json}` and idempotently updating `courses.json` (10 courses) & `search-index.json` (240 entries).
- Verify with Vitest (`npm test`), `npm run build`, and live Chrome DevTools E2E (`chrome-devtools-plugin`), then push to `main` for Netlify auto-deploy.
