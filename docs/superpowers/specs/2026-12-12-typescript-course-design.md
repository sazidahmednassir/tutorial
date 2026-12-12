# Design Spec: Bengali TypeScript Tutorial Course (W3Schools Curriculum)

**Date:** 2026-12-12
**Reference Curriculum:** https://www.w3schools.com/typescript/
**Language & Style:** Bengali explanations + English coding terms matching *জাদুর শহর JS*.

## 1. Course Curriculum (4 Parts, 20 Chapters)
- `id`: `'typescript'`, `shortLabel`: `'TypeScript'`, `title`: `'জাদুর শহর TypeScript'`, `icon`: `'🔷'`, `hasRunnableJs`: `true`
- Position in `courses.json` & Subject Bar: 2nd (immediately after `JavaScript`).
- **পর্ব ১: শুরু করা** (`ch-01` পরিচিতি, `ch-02` সেটআপ ও `tsconfig.json`)
- **পর্ব ২: মূল টাইপসমূহ** (`ch-03` সহজ টাইপ, `ch-04` বিশেষ টাইপ, `ch-05` অ্যারে ও `readonly`, `ch-06` টাপল, `ch-07` অবজেক্ট টাইপ, `ch-08` ইনাম, `ch-09` টাইপ অ্যালিয়াস ও ইন্টারফেস, `ch-10` ইউনিয়ন টাইপ)
- **পর্ব ৩: ফাংশন, ক্লাস ও জেনারিক্স** (`ch-11` ফাংশন, `ch-12` টাইপ কাস্টিং, `ch-13` ক্লাস, `ch-14` বেসিক জেনারিক্স)
- **পর্ব ৪: অ্যাডভান্সড টাইপস্ক্রিপ্ট** (`ch-15` ইউটিলিটি টাইপস, `ch-16` `keyof`, `ch-17` `null` ও `undefined`, `ch-18` Definitely Typed, `ch-19` TypeScript 5.x আপডেট, `ch-20` অনুশীলন ও প্র্যাকটিস প্রবলেম)

## 2. Live TypeScript Execution & Syntax Highlighting
- Add `'typescript'` to `CourseId` and `CodeLanguage` in `src/types/content.ts` (plus shared `isValidCourseId`).
- Install `sucrase` and transpile `language === 'typescript'` in `src/utils/sandboxHtml.ts` before executing in the sandboxed iframe; catch transpilation syntax errors and forward them as `console.error` output in the runner.
- Import `prismjs/components/prism-typescript` in `src/components/CodeExampleCard.tsx` and enable **"নিজে চালিয়ে দেখো (Try it Yourself) »"** for `typescript` blocks.

## 3. Data Integration & Verification
- `scripts/build-typescript-course.mjs` generates `public/data/courses/typescript/{toc.json,chapters/ch-01..ch-20.json}` and updates `public/data/courses.json` & `public/data/search-index.json` cleanly.
- Verified with Vitest (`npm test`), production build (`npm run build`), and live Chrome DevTools E2E (`chrome-devtools-plugin`), then pushed to `main` for Netlify auto-deploy.
