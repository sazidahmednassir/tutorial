# জাদুর শহর · Bengali tutorial project handoff

Updated 18 December 2026 · [Public site](https://resonant-flan-ae2ea0.netlify.app/) · [Repository](https://github.com/sazidahmednassir/tutorial) · [Verified application release `09d461d`](https://github.com/sazidahmednassir/tutorial/commit/09d461d3f40026903a4ae2c9a05fbf63c46080c8)

The live site has **10 courses, 55 parts and 247 chapters**. Each chapter starts with a Bengali question, a three-step example and an answer the reader can reveal. The original lessons follow the examples. The newest course is [SQL](https://resonant-flan-ae2ea0.netlify.app/course/sql), with 32 editable examples, 32 exercises with solutions and a final sales report and quiz.

The release passed 120 tests in 10 files. All 48 changed data files and built assets checked against production matched. The homepage demo, live SQL query, mobile quiz and binary search exercise also passed browser checks. No release blocker remains.

## Start locally

Use Node.js 22 and npm. The verified build used Node 22.18.0 and npm 10.9.3. Run these commands from the repository root.

```sh
npm ci
npm run dev
```

Open the URL Vite prints, usually [localhost:5173](http://localhost:5173/). A clean checkout includes the generated lesson data. Normal development, tests and production builds work without source PDFs or a database server.

## Edit a lesson

| What to change | Source and next step |
| --- | --- |
| Course goals and chapter previews | [src/lessons/index.ts](src/lessons/index.ts) registers the courses. Edit the corresponding file in [src/lessons](src/lessons) for each non-SQL course. Match the chapter slug exactly. |
| Teaching style | Keep one concrete question, a starting value, an action, a result and a short Bengali explanation. [LessonPreview.tsx](src/components/LessonPreview.tsx) displays those five fields. The course map and search use the same examples. |
| Interactive visuals | [PriceDemo.tsx](src/components/PriceDemo.tsx) drives the homepage. [Practice.tsx](src/components/Practice.tsx) contains binary search, binary numbers and Git staging. Styles are in [lessons.css](src/styles/lessons.css). |
| SQL lessons, solutions and quiz | Edit [scripts/sql-course.mjs](scripts/sql-course.mjs). Edit [src/sql/shop.js](src/sql/shop.js) for the bookshop schema and seed rows. Run `npm run build:sql-course` and review the generated changes. |
| TypeScript, Linux, networking or Docker lessons | Edit the matching `scripts/build-*-course.mjs` file and run its individual build command below. |
| PDF-derived lessons | [extract-pdf.mjs](scripts/extract-pdf.mjs) handles JavaScript, Algorithm and the two Git courses. [extract-mobile-automation.mjs](scripts/extract-mobile-automation.mjs) handles Appium separately. Use the rebuild order below. |

The React app reads [courses.json](public/data/courses.json), [search-index.json](public/data/search-index.json), and each course's `toc.json` and chapter files under `public/data/courses/<courseId>/`. Commit regenerated data with its source. The SQL builder also writes `src/lessons/sql.ts` and `src/sql/tables.json`. Hand edits to those generated files will be overwritten.

Preserve course IDs and slugs when editing titles. They form both public links and local progress keys. For a new course, update [content.ts](src/types/content.ts), the lesson registry, the manifest and search generation, and the coverage expectations in [tests/extracted-data.test.ts](tests/extracted-data.test.ts) and [tests/lessons.test.tsx](tests/lessons.test.tsx).

## Rebuild all content only when needed

**Running `npm run extract` replaces the shared manifest and search index with the four base courses.** To restore all ten, finish the sequence below. For a SQL-only update, run just `npm run build:sql-course`.

The two PDF extractors read five local files in `contents/`. Git ignores PDFs. Keep them out of `public/`.

- `jadur-shohor-js.pdf`
- `dakghore-algorithm.pdf`
- `git-o-github.pdf`
- `git-github-cheat-sheet.pdf`
- `Appium-WebdriverIO-Tutorial-v6.pdf`

```sh
npm run extract
npm run build:ts-course
npm run build:sql-course
npm run build:linux-course
npm run build:networking-course
npm run build:docker-course
npm run build:mobile-course
```

This sequence reproduced the checked-in data in a clean temporary checkout. The dated [plans and designs](docs/superpowers) describe earlier releases. Use the current manifest for counts and course order.

## Runtime behavior

- [App.tsx](src/App.tsx) serves `/`, `/course/:courseId`, `/course/:courseId/:slug` and `/try`. Old `/chapter/:slug` links redirect to JavaScript. Progress and theme live in the current browser's local storage.
- [BlockRenderer.tsx](src/components/BlockRenderer.tsx) renders the lesson blocks. The JS playground runs in a sandboxed iframe. TypeScript examples use Sucrase to remove types. Use `npm run build` to type-check the application. Terminal and mobile automation examples are for use in their own environments.
- [SQL exercises](src/components/SqlExercise.tsx) use SQLite via sql.js in a [web worker](src/sql/worker.ts). Each run starts with a fresh bookshop. Put related statements in the same run. The editor allows 20 statements and 200 result rows per run, with a 10-second timeout. SQL Server procedures are explained separately from runnable SQLite queries.

## Verify and publish

```sh
npm test
npm run build
npm run preview
```

Check [the production preview](http://127.0.0.1:4173/) on desktop and mobile. For an approved release, push the reviewed commit to `origin/main`. Netlify builds with `npm run build`, publishes `dist/` and rewrites direct chapter URLs to the app through [netlify.toml](netlify.toml). The build uses committed data. It does not run the course generators.

| Live check | Expected result |
| --- | --- |
| [Homepage](https://resonant-flan-ae2ea0.netlify.app/) | Ten course cards. Increase the notebook count to three and confirm the total is ১৫০ টাকা. |
| [SQL editor](https://resonant-flan-ae2ea0.netlify.app/course/sql/ch-01) | Run `SELECT COUNT(*), SUM(stock) FROM books;` and expect 6 titles and 19 copies. If the example appears but Run fails, check the worker and WASM requests under `/assets/`. |
| [SQL project](https://resonant-flan-ae2ea0.netlify.app/course/sql/ch-32) | March sales total 850. Check quiz feedback, mark the chapter complete and reload to confirm saved progress. |
| [Binary search](https://resonant-flan-ae2ea0.netlify.app/course/algorithm/ch-04) | With 8 selected, advance one step and find it in the fourth position. |

After deployment, compare the live [course manifest](https://resonant-flan-ae2ea0.netlify.app/data/courses.json) and [search index](https://resonant-flan-ae2ea0.netlify.app/data/search-index.json) with the build. Confirm a direct chapter link loads after a refresh. Record the verified application commit and any remaining issues here.
