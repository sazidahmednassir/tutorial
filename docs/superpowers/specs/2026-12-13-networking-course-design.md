# Design Spec: Bengali Computer Networking Course (freeCodeCamp Video Curriculum)

**Date:** 2026-12-13
**Reference Video:** https://www.youtube.com/watch?v=fQbBPa0ADvs (*Computer Networking Fundamentals Course* — Kshitij Sharma / freeCodeCamp.org)
**Language & Style:** Bengali storytelling + English networking terms matching *জাদুর শহর JS*.

## 1. Course Curriculum (6 Parts, 20 Chapters)
- `id`: `'networking'`, `shortLabel`: `'Networking'`, `title`: `'জাদুর শহর Networking'`, `icon`: `'🌐'`, `hasRunnableJs`: `true`
- Position in `courses.json` & Subject Bar: 4th (immediately after `Linux & Bash`).
- **পর্ব ১: নেটওয়ার্কিংয়ের ভিত্তি** (`ch-01` নেটওয়ার্ক ও ডেটা কমিউনিকেশন, `ch-02` টপোলজি, `ch-03` OSI ও TCP/IP মডেল)
- **পর্ব ২: IP অ্যাড্রেসিং ও সাবনেটিং** (`ch-04` বাইনারি ও IPv4, `ch-05` Classful অ্যাড্রেসিং, `ch-06` CIDR ও সাবনেট মাস্ক, `ch-07` সাবনেটিং ও VLSM, `ch-08` সুপারনেটিং ও রাউটিং টেবিল)
- **পর্ব ৩: Error Control ও Flow Control** (`ch-09` Parity ও Hamming Distance, `ch-10` CRC ও Checksum, `ch-11` ডিলে ও Stop-and-Wait, `ch-12` Sliding Window — GBN ও Selective Repeat)
- **পর্ব ৪: MAC প্রোটোকল ও Switching** (`ch-13` Random Access: ALOHA/CSMA, `ch-14` Controlled Access ও Channelization, `ch-15` Switching ও Routing: RIP/OSPF)
- **পর্ব ৫: Transport ও Application Layer** (`ch-16` TCP বনাম UDP ও Congestion Control, `ch-17` DNS ও HTTP/HTTPS, `ch-18` DHCP, ARP, ICMP, FTP ও SMTP)
- **পর্ব ৬: Cybersecurity ও প্র্যাকটিস** (`ch-19` Cybersecurity পরিচিতি, `ch-20` অনুশীলন ও প্র্যাকটিস প্রবলেম DPP)

## 2. Interactive Examples & Verification
- Includes runnable JS interactive calculators/simulations (`language: 'javascript', runtime: 'both'`) for IPv4 binary/CIDR subnetting, Parity/CRC/Checksum, and Stop-and-Wait efficiency, PLUS real Linux networking terminal commands (`language: 'bash', runtime: 'terminal'`).
- Add `'networking'` to `CourseId` and `VALID_COURSE_IDS` in `src/types/content.ts`.
- Create `scripts/build-networking-course.mjs` (`npm run build:networking-course`) updating `courses.json` (7 courses) and `search-index.json` (157 entries) idempotently.
- Verified with Vitest (`npm test`), `npm run build`, and live Chrome DevTools E2E (`chrome-devtools-plugin`), then pushed to `main` for Netlify auto-deploy.
