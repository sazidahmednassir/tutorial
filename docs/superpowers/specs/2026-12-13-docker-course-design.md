# Design Spec: Bengali Docker Course (freeCodeCamp Docker Handbook Curriculum)

**Date:** 2026-12-13
**Reference Handbook:** https://www.freecodecamp.org/news/the-docker-handbook/ (*The Docker Handbook* — Farhan Hasin Chowdhury / freeCodeCamp.org)
**Language & Style:** Bengali explanations + English Docker/CLI terms matching *জাদুর শহর JS*.

## 1. Course Curriculum (5 Parts, 18 Chapters)
- `id`: `'docker'`, `shortLabel`: `'Docker'`, `title`: `'জাদুর শহর Docker'`, `icon`: `'🐳'`, `hasRunnableJs`: `false`
- Position in `courses.json` & Subject Bar: 5th (immediately after `Networking`).
- **পর্ব ১: কন্টেইনার ও Docker-এর হাতেখড়ি** (`ch-01` কন্টেইনারাইজেশন ও VM vs Container, `ch-02` ইনস্টলেশন, `ch-03` Hello World ও আর্কিটেকচার)
- **পর্ব ২: কন্টেইনার ম্যানেজমেন্ট** (`ch-04` `docker run`, পোর্ট ও Detached Mode, `ch-05` `ps`/`stop`/`kill`/`restart`/`rm`/`prune`, `ch-06` ইন্টারঅ্যাক্টিভ মোড, `exec` ও `logs`)
- **পর্ব ৩: Docker Image ও Dockerfile** (`ch-07` প্রথম Dockerfile ও `docker build`, `ch-08` ইমেজ লেয়ার, ক্যাশিং ও `.dockerignore`, `ch-09` Alpine Linux ও অপটিমাইজেশন, `ch-10` Multi-Stage Builds, `ch-11` ট্যাগিং ও Docker Hub)
- **পর্ব ৪: ডেটা পার্সিস্টেন্স ও নেটওয়ার্কিং** (`ch-12` Bind Mounts ও লাইভ-রিলোড, `ch-13` Named Volumes ও ডেটাবেস, `ch-14` Docker নেটওয়ার্কিং)
- **পর্ব ৫: Docker Compose, ফুল-স্ট্যাক অ্যাপ ও প্র্যাকটিস** (`ch-15` Docker Compose, `ch-16` Full-Stack JS অ্যাপ কন্টেইনারাইজেশন, `ch-17` প্রোডাকশন সিকিউরিটি ও Best Practices, `ch-18` ৫টি বাস্তব Docker চ্যালেঞ্জ)

## 2. Integration & Verification
- Add `'docker'` to `CourseId` and `VALID_COURSE_IDS` in `src/types/content.ts`.
- Create `scripts/build-docker-course.mjs` (`npm run build:docker-course`) updating `courses.json` (8 courses) and `search-index.json` (175 entries) idempotently, validating all `bash` CLI blocks with `bash -n`.
- Verified with Vitest (`npm test`), `npm run build`, and live Chrome DevTools E2E (`chrome-devtools-plugin`), then pushed to `main` for Netlify auto-deploy.
