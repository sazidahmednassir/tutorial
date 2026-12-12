# Design Spec: Bengali Linux & Bash Tutorial Course (W3Schools Curriculum)

**Date:** 2026-12-12
**Reference Curriculum:** https://www.w3schools.com/bash/index.php
**Language & Style:** Bengali explanations + English coding terms matching *জাদুর শহর JS* and *জাদুর শহর TypeScript*.

## 1. Course Curriculum (4 Parts, 20 Chapters)
- `id`: `'linux'`, `shortLabel`: `'Linux & Bash'`, `title`: `'জাদুর শহর Linux & Bash'`, `icon`: `'🐧'`, `hasRunnableJs`: `false`
- Position in `courses.json` & Subject Bar: 3rd (immediately after `TypeScript`).
- **পর্ব ১: Linux ও Bash পরিচিতি** (`ch-01` পরিচিতি, `ch-02` প্রথম কমান্ড, `ch-03` ফাইল সিস্টেম ও নেভিগেশন, `ch-04` ফাইল ও ফোল্ডার ম্যানেজমেন্ট)
- **পর্ব ২: পারমিশন, পাইপ ও টেক্সট প্রসেসিং** (`ch-05` পারমিশন `chmod`/`chown`, `ch-06` রিডাইরেকশন ও পাইপ, `ch-07` `grep`/`find`/`sort`, `ch-08` `sed` ও `awk`, `ch-09` প্রসেস, নেটওয়ার্ক ও আর্কাইভ)
- **পর্ব ৩: Bash স্ক্রিপ্টিং বেসিকস** (`ch-10` প্রথম স্ক্রিপ্ট ও Shebang, `ch-11` ভ্যারিয়েবল ও `$PATH`, `ch-12` ইনপুট ও আর্গুমেন্ট, `ch-13` অপারেটর ও গণিত, `ch-14` `if`/`elif`/`else` ও ফাইল টেস্ট, `ch-15` `case` স্টেটমেন্ট)
- **পর্ব ৪: লুপ, ফাংশন, অ্যারে ও অটোমেশন** (`ch-16` লুপ, `ch-17` ফাংশন ও `local`, `ch-18` অ্যারে ও স্ট্রিং, `ch-19` ডিবাগিং ও `cron`, `ch-20` অনুশীলন ও ৫টি বাস্তব Bash প্রজেক্ট)

## 2. Integration & Verification
- Add `'linux'` to `CourseId` and `VALID_COURSE_IDS` in `src/types/content.ts`.
- Create `scripts/build-linux-course.mjs` (`npm run build:linux-course`) generating `public/data/courses/linux/{toc.json,chapters/ch-01..ch-20.json}` and idempotently updating `courses.json` (6 courses) and `search-index.json` (137 entries).
- Validate Bash script blocks with `bash -n`, pass Vitest (`npm test`), production build (`npm run build`), and live Chrome DevTools E2E (`chrome-devtools-plugin`), then push to `main` for Netlify auto-deploy.
