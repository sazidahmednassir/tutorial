import type { CourseId } from '../types/content';
import type { LessonExamples } from './types';
import { js } from './js';
import { typescript } from './typescript';
import { algorithm } from './algorithm';
import { git } from './git';
import { cheatsheet } from './cheatsheet';
import { sql } from './sql';
import { linux } from './linux';
import { networking } from './networking';
import { docker } from './docker';
import { mobile } from './mobile';

export const examples: Record<CourseId, LessonExamples> = {
  js, typescript, sql, linux, networking, docker, algorithm,
  'git-github': git,
  'git-cheat-sheet': cheatsheet,
  'mobile-automation': mobile,
};

export const courseGoals: Record<CourseId, string> = {
  js: 'বোতামে ক্লিক করলে লেখা বদলাও। তারপর নিজের কাজের তালিকা আর খরচের হিসাব রাখার অ্যাপ বানাও।',
  typescript: 'নাম, বয়স আর নম্বরের মতো তথ্যের ধরন লিখে কোড চালানোর আগেই ভুল খুঁজতে শেখো।',
  sql: 'বই, ক্রেতা আর অর্ডারের তথ্য দিয়ে SQL শেখো। ব্রাউজারেই কুয়েরি চালিয়ে ফল দেখো।',
  linux: 'টার্মিনালে ফাইল খোঁজো, লেখা বাছাই করো আর বারবার করতে হয় এমন কাজের জন্য স্ক্রিপ্ট লেখো।',
  networking: 'ফোন থেকে পাঠানো বার্তার পথ অনুসরণ করো। সাইটের নাম থেকে ঠিকানা খোঁজা আর নেটওয়ার্ক ভাগ করা শেখো।',
  docker: 'নিজের অ্যাপ আর তার দরকারি ফাইল একসঙ্গে রাখো। তারপর অ্যাপ ও ডেটাবেস পাশাপাশি চালাও।',
  'mobile-automation': 'কোড দিয়ে ফোনে ট্যাপ করো। Android ও iOS অ্যাপে ঠিক তথ্য দেখা যাচ্ছে কি না পরীক্ষা করো।',
  algorithm: 'ডাকঘরের চিঠি খুঁজতে আর সাজাতে গিয়ে শেখো কোন পদ্ধতিতে কত ধাপ লাগে।',
  'git-github': 'কাজের আগের সংস্করণ খুঁজে বের করো। আলাদা শাখায় কাজ করে দলের পরিবর্তনের সঙ্গে মেলাও।',
  'git-cheat-sheet': 'কাজ অনুযায়ী Git কমান্ড খুঁজে নাও। ভুল হলে কোন পরিবর্তন কোথায় আছে দেখে ঠিক করো।',
};
