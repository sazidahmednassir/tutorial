# Bengali Docker Course Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development.

**Goal:** Add a complete 18-chapter Bengali Docker course based on freeCodeCamp's *The Docker Handbook* (`https://www.freecodecamp.org/news/the-docker-handbook/`), featuring Bash Docker CLI commands, Dockerfiles, Docker Compose YAML configs, comparison tables, and callouts.

**Architecture:** Extend `CourseId`/`VALID_COURSE_IDS` with `'docker'`, create `scripts/build-docker-course.mjs` to emit `public/data/courses/docker/{toc.json,chapters/ch-01..ch-18.json}` and idempotently register `'docker'` in `public/data/courses.json` (5th) and `public/data/search-index.json` (175 entries).

**Tech Stack:** Vite 6, React 19, TypeScript 5, PrismJS (`prism-bash`), Vitest + RTL, Chrome DevTools (`chrome-devtools-plugin`), Netlify.

## Global Constraints

- Classic W3Schools green (`#04AA6D`) light & dark themes, Bengali UI labels + English Docker terms.
- All Docker CLI blocks use `language: 'bash', runtime: 'terminal'` and pass `bash -n`; Dockerfile / `compose.yaml` / `.dockerignore` blocks use `language: 'text', runtime: 'terminal'` (clean copy cards, no irrelevant JS runner button).
- All 8 courses (`js`, `typescript`, `linux`, `networking`, `docker`, `algorithm`, `git-github`, `git-cheat-sheet`) pass data integrity tests with unique heading IDs and 0 license leaks.
- Live browser verification MUST use `chrome-devtools-plugin`.

---

### Task 1: Add `'docker'` CourseId, Author All 18 Bengali Docker Chapters, & Wire Manifest/Search

**Files:**
- Modify: `src/types/content.ts` (add `'docker'` to `CourseId` and `VALID_COURSE_IDS`)
- Create: `scripts/build-docker-course.mjs`
- Modify: `package.json` (add `"build:docker-course": "node scripts/build-docker-course.mjs"`)
- Create: `public/data/courses/docker/toc.json` and `public/data/courses/docker/chapters/ch-01.json` .. `ch-18.json`
- Modify: `public/data/courses.json` (insert `docker` 5th, right after `networking`)
- Modify: `public/data/search-index.json` (include all 18 Docker chapters — 175 total)
- Modify: `tests/extracted-data.test.ts` (assert all 8 courses, 18 Docker chapters, unique heading IDs, `bash -n` passing on all Docker `bash` blocks)

---

### Task 2: Live Chrome DevTools Verification (`chrome-devtools-plugin`) & Deploy

- Run `npm test && npm run build`, serve `npm run preview`, verify live in Chrome via `chrome-devtools-plugin` (8 course cards on Home, `🐳 DOCKER` in Subject Bar, `/course/docker` 18 chapters, `ch-07` Dockerfile & `ch-10` Multi-Stage Builds & `ch-15` Docker Compose, cross-course search for `Dockerfile` & `compose`, 0 console/network errors).
- Merge to `main` and push to `origin` for Netlify auto-deploy.
