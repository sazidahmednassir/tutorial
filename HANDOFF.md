# সহজ কোড · Bengali tutorial project handoff

Updated 19 December 2026 · [Public site](https://resonant-flan-ae2ea0.netlify.app/) · [Repository](https://github.com/sazidahmednassir/tutorial) · [Verified application release `c87161a`](https://github.com/sazidahmednassir/tutorial/commit/c87161a0149ca4383ca07a9983122b86280196cf)

The live site has **10 courses, 55 parts and 247 chapters**. Each chapter includes a Bengali question, a three-step example and an answer the reader can reveal. The 46 numbered JavaScript lessons now open with a short definition and place the three-step review at the end. Every chapter has a checklist with browser-saved topic ticks. The newest course is [SQL](https://resonant-flan-ae2ea0.netlify.app/course/sql), with 32 editable examples, 32 exercises with solutions and a final sales report and quiz.

## Reading and editing the JavaScript lessons

The [JavaScript variables lesson](https://resonant-flan-ae2ea0.netlify.app/course/js/ch-04) illustrates the pattern. Use **উদাহরণ দেখো** to jump from the introduction to an existing snippet. Under the code, the reader sees its result, two short steps and a question with a collapsible answer. **নিজে যাচাই করো** jumps straight to the question. The [scope](https://resonant-flan-ae2ea0.netlify.app/course/js/ch-13) and [closure](https://resonant-flan-ae2ea0.netlify.app/course/js/ch-14) lessons follow the same pattern. The introduction and author pages keep the earlier layout.

- [js-explanations.mjs](scripts/js-explanations.mjs) edits headings and prose after the shop and variable adaptations. Match the opening words of the normalized source paragraph. The extractor reports missing matches. Retain the heading ID when changing its visible text.
- [js-tutorial.mjs](scripts/js-tutorial.mjs) matches one code fragment per numbered chapter. It generates the guide and example index. Keep the match unique. Add a setup note for partial examples or projects that need other files or a server. Those examples have an editor label and may require an external runtime.
- [BlockRenderer.tsx](src/components/BlockRenderer.tsx) renders the guide around the existing code card. The search excerpt includes the definition and example title. The original 960 JavaScript code blocks and 741 heading IDs match release `b1f276d`. Some original comments and sample strings still use the earlier analogies or names. They are part of the preserved code.
- The TypeScript, Linux, Networking and Docker titles now use সহজ. Their tip labels display the actual tip title. SQL uses সহজ কোড in the course credits.

## Shop examples in JavaScript and Git

[সহজ JavaScript](https://resonant-flan-ae2ea0.netlify.app/course/js) starts with the price of a notebook. Readers change the quantity, see the bill and run the code. [সহজ Git ও GitHub](https://resonant-flan-ae2ea0.netlify.app/course/git-github) follows a price change from the file to the staging area, a local commit and GitHub. The exercise is a browser simulation. It never runs a Git command or contacts GitHub. The shared navigation now says সহজ কোড.

[shop-lessons.mjs](scripts/shop-lessons.mjs) adapts the PDF text for the web after normalization and before the chapter files and search index are written. Edit the chapter titles, section rewrites, shared project names and sample output there. If a source paragraph changes, check the matching text in the script. Keep existing heading IDs even when the Bengali label changes. The 83 pages across JavaScript, Git and the Git cheat sheet retain their original routes and 1,067 heading IDs.

[variable-lessons.mjs](scripts/variable-lessons.mjs) supplies the explanations and tables for JavaScript chapters 4 and 5. The examples change one T-shirt price from 450 to 490, then show how two names can refer to the same product. Chapter 16 applies the rule to shopping carts in [shop-lessons.mjs](scripts/shop-lessons.mjs). Keep the original anchor IDs, which also identify previously checked topics.

The production build and all 130 tests in 10 files passed. A clean data rebuild preserved chapter order, code blocks and heading IDs across all 247 chapters. All eight assets and 123 changed data files matched the Netlify deployment byte for byte. Desktop Chrome and mobile touch emulation verified saved topic progress after reload, the example and question links, answer disclosure, and the console results in chapters 4, 13 and 14. Chapters 23, 29 and 46 also loaded at both widths.

## Topic and chapter progress

- Open **অধ্যায়ের চেকলিস্ট** near the top of a lesson or use the box next to a topic heading. Selecting the title in the checklist jumps to the topic. The box changes progress without navigating. The last tick completes the chapter. Clearing one topic keeps the other ticks.
- The sidebar and course map show an empty box for an untouched chapter, a minus sign for partial progress and a check mark for completion. Clicking an empty or partial box marks the entire chapter complete. Clicking a completed chapter's box clears all its topic ticks. Use the lesson checklist to undo just one topic.
- [ChapterPage.tsx](src/pages/ChapterPage.tsx) builds the list from heading IDs. Keep those IDs stable across content rebuilds. Generic Example and Syntax headings are skipped. Eight chapters without topic headings use the preview and main lesson as their two items. [ProgressCheck.tsx](src/components/ProgressCheck.tsx) and [checklist.css](src/styles/checklist.css) provide the shared controls.
- [useProgress.ts](src/hooks/useProgress.ts) stores `completedSlugs`, `lastVisitedSlug` and optional `checkedTopics` under `jadur-shohor-progress-v1` in localStorage. The topic map stores only partial chapters, for example `{"sql/ch-01":["practice"]}`. A completed chapter implies all its topics are checked. Existing completions still work, including old JavaScript slugs without a course ID.
- Tabs on the same site and browser profile share updates. Progress stays on that browser and device. Clearing site data removes it. If saving fails, a Bengali warning appears and ticks remain in memory until the page reloads.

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
| Interactive visuals | [PriceDemo.tsx](src/components/PriceDemo.tsx) drives the homepage and opening JavaScript lessons. [Practice.tsx](src/components/Practice.tsx) contains binary search, binary numbers, the Git price history simulation and file staging. Styles are in [lessons.css](src/styles/lessons.css). |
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
| [JavaScript variables](https://resonant-flan-ae2ea0.netlify.app/course/js/ch-04) | In section ৪.৩, run the product example. Expect 450 then 490. Append `product = { dam: 500 };` and rerun to see the assignment error. In chapter 5, the shared product should print 490 twice. |
| [JavaScript closure](https://resonant-flan-ae2ea0.netlify.app/course/js/ch-14) | Follow উদাহরণ দেখো, run the counter and verify 1, 2, 3. Expand উত্তর মিলিয়ে নাও and check the question against the code. |
| [JavaScript bill](https://resonant-flan-ae2ea0.netlify.app/course/js/ch-01) | Increase the quantity to three for ১৫০ টাকা. Run the first HTML snippet and click its button twice for 150 টাকা. Reload after ticking a topic. |
| [Git price change](https://resonant-flan-ae2ea0.netlify.app/course/git-github/ch-02) | Change the price from ৫০ to ৬০. Step through add, commit and push. The new price reaches GitHub only at the last step. Reset to ৫০. |
| [Topic checklist](https://resonant-flan-ae2ea0.netlify.app/course/sql/ch-01) | Tick the box beside নিজে SQL চালাও and reload. Open অধ্যায়ের চেকলিস্ট and check for ১/৩. Tick the other two, then undo one and confirm ২/৩. |
| [Course map](https://resonant-flan-ae2ea0.netlify.app/course/sql) | Open in another tab. Mark the partial first chapter complete without navigating. Check the first tab for three ticks. Click the sidebar check mark to clear the chapter. |
| [Algorithm introduction](https://resonant-flan-ae2ea0.netlify.app/course/algorithm/intro) | Confirm the checklist opens by default and both শুরুর উদাহরণ and মূল পাঠ can be checked. |
| [SQL editor](https://resonant-flan-ae2ea0.netlify.app/course/sql/ch-01) | Run `SELECT COUNT(*), SUM(stock) FROM books;` and expect 6 titles and 19 copies. If the example appears but Run fails, check the worker and WASM requests under `/assets/`. |
| [SQL project](https://resonant-flan-ae2ea0.netlify.app/course/sql/ch-32) | March sales total 850. Check quiz feedback, mark the chapter complete and reload to confirm saved progress. |
| [Binary search](https://resonant-flan-ae2ea0.netlify.app/course/algorithm/ch-04) | With 8 selected, advance one step and find it in the fourth position. |

After deployment, compare the live [course manifest](https://resonant-flan-ae2ea0.netlify.app/data/courses.json) and [search index](https://resonant-flan-ae2ea0.netlify.app/data/search-index.json) with the build. Confirm a direct chapter link loads after a refresh. Record the verified application commit and any remaining issues here.
