# Design Spec: Bengali Mobile Automation Course (Appium + WebdriverIO)

**Date:** 2026-12-15
**Source PDF:** `contents/Appium-WebdriverIO-Tutorial-v6.pdf` (80 pages, 40 chapters, WeasyPrint 70.0, `Noto-Sans-Bengali` + `DejaVu-Sans-Mono`)

## 1. Course Curriculum (6 Parts, 40 Chapters)
- `id`: `'mobile-automation'`, `shortLabel`: `'Mobile Automation'`, `title`: `'Appium + WebdriverIO (Mobile Automation)'`, `icon`: `'📱'`, `hasRunnableJs`: `false`
- Position in `courses.json` & Subject Bar: 6th (immediately after `Docker`).
- **পর্ব ১: শুরু করা ও বেসিকস** (`ch-01`..`ch-07`: Appium HOME, Introduction, Get Started, Project Structure, First Test, Element Actions, Async / Await)
- **পর্ব ২: লোকেটর, ওয়েট ও জেসচার** (`ch-08`..`ch-13`: Locators, `el()` & `elAll()`, `getBy` Locators, Custom Locator Function, Wait, Scroll and Swipe)
- **পর্ব ৩: আর্কিটেকচার ও টেস্ট লেখা** (`ch-14`..`ch-19`: Page Object Model, Spec File, Assertions, Capabilities Android, Capabilities iOS, `wdio.conf`)
- **পর্ব ৪: কনফিগ, রেজিস্ট্রি ও ডিবাগিং** (`ch-20`..`ch-27`: Session Cleanup, Dynamic Config, `env.conf.ts`, Device Registry, Runner & Registry, API + UI Test, Debugging, Create Your Own Test)
- **পর্ব ৫: প্রজেক্ট ফাইল ও ইউটিলিটি** (`ch-28`..`ch-37`: `package.json`, Formatter & Linter, `tsconfig.json`, `.env` File, `deepLink.json`, `setup.ts` & Global Types, API Registry, Helper Scripts, `utility/utilities.ts`, `types/index.ts`)
- **পর্ব ৬: অনুশীলন, কুইজ ও রেফারেন্স** (`ch-38`..`ch-40`: Exercises, Quiz, Reference)

## 2. Extraction, Code Rendering & Verification
- Decode `Noto-Sans-Bengali` cleanly into logical Unicode Bengali (0 undecoded/PUA glyphs, 0 license leaks, unique heading IDs).
- Preserve all tables, `Note:` callouts, and `DejaVu-Sans-Mono` code blocks with Prism `typescript`/`bash`/`text` highlighting and `runtime: 'terminal'` (Copy button, no broken browser runner button).
- Emit `public/data/courses/mobile-automation/{toc.json,chapters/ch-01..ch-40.json}` and idempotently update `courses.json` (9 courses) & `search-index.json` (215 entries).
- Verify with Vitest (`npm test`), `npm run build`, and live Chrome DevTools E2E (`chrome-devtools-plugin`), then push to `main` for Netlify auto-deploy.
