import type { LessonExamples } from './types';

export const cheatsheet: LessonExamples = {
  'overview': ['কোন Git নির্দেশটি খুঁজবে?', 'ইতিহাস দেখতে চাই', 'History অংশে যাই', '`git log`', 'আগে কাজটি ঠিক করো। ইতিহাস, শাখা আর ভুল সংশোধনের জন্য আলাদা অংশ আছে।'],
  'setup-daily': ['আজকের কাজ থেকে কোন ফাইলটি রাখবে?', '`git status`', '`git add prices.txt`', 'prices.txt স্টেজে', 'কমিটের আগে আবার status দেখে ঠিক ফাইলটি বেছেছ কি না মিলিয়ে নাও।'],
  'history-undo': ['ভুলটি কোন কমিটে হয়েছে দেখবে কীভাবে?', '`git log --oneline`', 'একটি কমিটের আইডি নাও', '`git show` দিয়ে বদল দেখো', 'git show-এর পরে আইডি বসাও। ভুলটি ফাইলে, স্টেজে নাকি কমিটে আছে বুঝে পরের কাজ ঠিক করো।'],
  'branch-github': ['নতুন শাখাটি GitHub-এ পাঠাবে কীভাবে?', 'স্থানীয় শাখা menu', '`git push -u origin menu`', 'দূরেও menu শাখা', 'এখানে origin হলো GitHub-এর রিপোজিটরি। -u দিয়ে স্থানীয় শাখার সঙ্গে দূরের শাখার সম্পর্ক রাখা হয়।'],
  'errors-gitignore': ['নতুন ফাইলটি status-এ নেই কেন?', 'debug.log', '`git check-ignore -v debug.log`', 'মিললে নিয়ম ও লাইন দেখায়', 'যেমন *.log নিয়মটি এই নামের সঙ্গে মেলে। কোন ফাইলে নিয়মটি আছে তাও দেখা যায়।'],
};
