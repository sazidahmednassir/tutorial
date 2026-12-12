import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT_DIR, 'public/data');
const COURSE_DIR = path.join(DATA_DIR, 'courses/docker');
const CHAPTERS_DIR = path.join(COURSE_DIR, 'chapters');

const COURSE_META = {
  id: 'docker',
  shortLabel: 'Docker',
  title: 'জাদুর শহর Docker',
  subtitle: 'কন্টেইনার, Dockerfile, Volumes ও Docker Compose — The Docker Handbook বাংলায়',
  author: 'freeCodeCamp (Farhan Hasin Chowdhury) ভিত্তিক বাংলা টিউটোরিয়াল',
  icon: '🐳',
  hasRunnableJs: false,
  totalChapters: 18,
  totalParts: 5,
};

// Block builders
const h2 = (text) => ({ type: 'heading', level: 2, text });
const h3 = (text) => ({ type: 'heading', level: 3, text });
const p = (text) => ({ type: 'paragraph', text });
const bash = (code) => ({ type: 'code', code: code.trim(), language: 'bash', runtime: 'terminal' });
const textCode = (code) => ({ type: 'code', code: code.trim(), language: 'text', runtime: 'terminal' });
const tip = (title, ...content) => ({ type: 'callout', variant: 'tip', title: `🪄 জাদুর কৌশল: ${title}`, content });
const trap = (title, ...content) => ({ type: 'callout', variant: 'trap', title: `⚠ ফাঁদ: ${title}`, content });
const puzzle = (title, ...content) => ({ type: 'callout', variant: 'puzzle', title: `🔥 কঠিন ধাঁধা: ${title}`, content });
const list = (items, ordered = false) => ({ type: 'list', ordered, items });
const table = (headers, rows) => ({ type: 'table', headers, rows });

const PARTS = [
  {
    id: 'part-1',
    number: '১',
    title: 'কন্টেইনার ও Docker-এর হাতেখড়ি',
    summary: 'কন্টেইনারাইজেশনের ধারণা, Docker বনাম Virtual Machine, ইনস্টলেশন এবং Docker আর্কিটেকচার',
    chapters: [
      {
        id: 'ch-01',
        slug: 'ch-01',
        label: 'অধ্যায় ১',
        title: 'কন্টেইনারাইজেশন ও Docker কী?',
        blocks: [
          p('সফটওয়্যার ডেভেলপমেন্ট জগতের সবচেয়ে পরিচিত অজুহাত কী জানো? **"ভাই, আমার মেশিনে তো ঠিকই চলছিল!"** (It works on my machine!)। তুমি রাত জেগে চমৎকার একটা Node.js বা Python অ্যাপ বানালে, তোমার ল্যাপটপে দারুণ চলছে, অথচ টিমমেটের পিসিতে বা প্রোডাকশন সার্ভারে তুলতেই লাল রঙের এরর!'),
          p('এই সমস্যার মূল কারণ হলো **পরিবেশের অমিল (Environment Mismatch)**। তোমার কম্পিউটারে হয়তো Node 20, PostgreSQL 16 আর নির্দিষ্ট কিছু সিস্টেম লাইব্রেরি আছে; কিন্তু সার্ভারে আছে Node 18 আর পুরনো OpenSSL। এই চিরন্তন ঝামেলার জাদুকরী সমাধান নিয়েই এসেছে **Docker** এবং **কন্টেইনারাইজেশন (Containerization)**।'),

          h2('১.১ কন্টেইনারাইজেশন কী? (বাস্তব জীবনের উপমা)'),
          p('১৯৫০-এর দশকের আগে জাহাজে মালপত্র তোলা ছিল ভয়াবহ ঝামেলার কাজ—কখনো বস্তা, কখনো ব্যারেল, কখনো কাঠের বাক্স। এরপর এলো **শিপিং কন্টেইনার**! ভেতরে যাই থাকুক না কেন (চাল, গাড়ি বা ইলেকট্রনিক্স), বাইরের মাপ এক হওয়ায় যেকোনো জাহাজ, ট্রেন বা ট্রাকে একইভাবে তোলা যায়।'),
          p('সফটওয়্যারে **Docker Container** ঠিক তেমনই একটি স্ট্যান্ডার্ড বাক্স! তুমি তোমার কোড, রানটাইম (যেমন Node.js), লাইব্রেরি, সিস্টেম টুল আর কনফিগারেশন—সব একসাথে একটা কন্টেইনারে ভরে দাও। এরপর সেটা তোমার ল্যাপটপ হোক, টিমমেটের MacBook হোক, কিংবা AWS/DigitalOcean-এর Linux সার্ভার হোক—সব জায়গায় ঠিক একইভাবে চলবে।'),
          list([
            '**পোর্টেবিলিটি (Portability):** একবার বিল্ড করো, যেকোনো মেশিনে কোনো কনফিগারেশন ঝামেলা ছাড়াই চালাও।',
            '**আইসোলেশন (Isolation):** একই সার্ভারে একটা অ্যাপ Node 18 আর আরেকটা অ্যাপ Node 22-এ পাশাপাশি চলতে পারে কোনো সংঘর্ষ ছাড়াই।',
            '**দ্রুত অনবোর্ডিং:** নতুন ডেভেলপার টিমে এলে সারাদিন ধরে ডাটাবেস-লাইব্রেরি ইনস্টল না করে এক কমান্ডেই পুরো প্রজেক্ট চালু করতে পারে।',
            '**সহজ স্কেলিং:** ট্রাফিক বাড়লে মুহূর্তেই একই অ্যাপের ৫টা বা ৫০টা কন্টেইনার চালু করে দেওয়া যায়।',
          ]),

          h2('১.২ Docker বনাম Virtual Machine (VM)'),
          p('অনেকেই প্রশ্ন করেন—"Virtual Machine (যেমন VirtualBox বা VMware) তো আগে থেকেই ছিল, তাহলে Docker কেন?" পার্থক্যটা আসলে আর্কিটেকচারে। একটা Virtual Machine-এর ভেতর সম্পূর্ণ আলাদা একটা Guest Operating System (নিজস্ব কার্নেলসহ) চলে, যা প্রচুর RAM ও ডিস্ক খেয়ে ফেলে।'),
          p('অন্যদিকে **Docker Container** হোস্ট মেশিনের Linux কার্নেল (Kernel) শেয়ার করে, কিন্তু প্রতিটি কন্টেইনারের নিজস্ব ফাইল সিস্টেম, নেটওয়ার্ক আর প্রসেস স্পেস আলাদা রাখে (Linux `namespaces` এবং `cgroups`-এর মাধ্যমে)। ফলে কন্টেইনার হয় অবিশ্বাস্য হালকা ও দ্রুত!'),
          textCode(`
  Virtual Machines (ভারী)                 Docker Containers (হালকা ও দ্রুত)
+---------+ +---------+                 +---------+ +---------+ +---------+
|  App A  | |  App B  |                 |  App A  | |  App B  | |  App C  |
| Bins/Lib| | Bins/Lib|                 | Bins/Lib| | Bins/Lib| | Bins/Lib|
+---------+ +---------+                 +---------+ +---------+ +---------+
|Guest OS | |Guest OS |                 |          Docker Engine          |
+---------+ +---------+                 +---------------------------------+
|      Hypervisor     |                 |         Host OS (Kernel)        |
+---------------------+                 +---------------------------------+
|   Host OS / Server  |                 |             Hardware            |
+---------------------+                 +---------------------------------+
`),

          h2('১.৩ কন্টেইনার বনাম ভার্চুয়াল মেশিন: তুলনামূলক ছক'),
          table(
            ['বৈশিষ্ট্য', 'Virtual Machine (VM)', 'Docker Container'],
            [
              ['অপারেটিং সিস্টেম', 'প্রতিটি VM-এর নিজস্ব পূর্ণাঙ্গ Guest OS থাকে', 'হোস্টের Linux কার্নেল শেয়ার করে'],
              ['ইমেজ সাইজ', 'কয়েক গিগাবাইট (GB)', 'কয়েক মেগাবাইট (MB) — Alpine হলে মাত্র ~5 MB!'],
              ['চালু হতে সময়', 'কয়েক মিনিট (OS বুট হয়)', 'কয়েক মিলিসেকেন্ড থেকে ১-২ সেকেন্ড'],
              ['রিসোর্স খরচ', 'বেশি RAM ও CPU আগে থেকেই রিজার্ভ করে রাখে', 'খুব কম ওভারহেড; যতটুকু দরকার ততটুকুই ব্যবহার করে'],
              ['আইসোলেশন লেভেল', 'হার্ডওয়্যার-লেভেল সম্পূর্ণ আইসোলেশন', 'প্রসেস-লেভেল আইসোলেশন (Linux namespaces & cgroups)'],
              ['প্রধান ব্যবহার', 'ভিন্ন OS চালানো বা হার্ড-আইসোলেশন দরকার হলে', 'মাইক্রোসার্ভিস, CI/CD, ওয়েব অ্যাপ ডিপ্লয়মেন্ট ও লোকাল ডেভ'],
            ]
          ),

          tip(
            'Docker কি শুধুই Linux-এ চলে?',
            'কন্টেইনার প্রযুক্তি মূলত Linux কার্নেলের ফিচার। তবে Windows (WSL2 ব্যাকএন্ড) এবং macOS-এ Docker Desktop নিজে থেকেই পেছনে একটি হালকা Linux VM চালিয়ে তোমাকে পুরোপুরি নেটিভ Docker অভিজ্ঞতা দেয়!'
          ),
          trap(
            'কন্টেইনার কোনো মিনি-VM নয়!',
            'নতুনরা প্রায়ই কন্টেইনারের ভেতর SSH সার্ভার, ডাটাবেস আর ওয়েব সার্ভার—সব একসাথে ঢোকানোর চেষ্টা করে। Docker-এর সোনালি নিয়ম হলো: **এক কন্টেইনার = এক প্রধান প্রসেস**। ওয়েব অ্যাপের জন্য আলাদা কন্টেইনার এবং ডাটাবেসের জন্য আলাদা কন্টেইনার রাখো।'
          ),
        ],
      },
      {
        id: 'ch-02',
        slug: 'ch-02',
        label: 'অধ্যায় ২',
        title: 'Docker ইনস্টলেশন (Linux, Windows, macOS)',
        blocks: [
          p('তত্ত্ব অনেক হলো—এবার চলো নিজের কম্পিউটারে Docker ইনস্টল করে প্রস্তুত হয়ে নিই! তুমি Linux, Windows বা macOS যেটাই ব্যবহার করো না কেন, প্রতিটি অপারেটিং সিস্টেমের জন্য সঠিক ও অফিসিয়াল পদ্ধতি নিচে ধাপে ধাপে দেওয়া হলো।'),

          h2('২.১ Ubuntu / Debian Linux-এ Docker Engine ইনস্টল'),
          p('Linux-এ Docker সবচেয়ে দ্রুত ও সরাসরি চলে, কারণ এখানে আলাদা কোনো ভার্চুয়াল মেশিনের প্রয়োজন হয় না। Ubuntu বা Debian-এ অফিসিয়াল Docker রিপোজিটরি থেকে ইনস্টল করার কমান্ডগুলো হলো:'),
          bash(`
# ১. পুরনো আনঅফিশিয়াল প্যাকেজ থাকলে সরিয়ে নাও
sudo apt-get update
sudo apt-get install -y ca-certificates curl

# ২. Docker-এর অফিসিয়াল GPG Key যুক্ত করো
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc

# ৩. Docker apt রিপোজিটরি যোগ করো
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# ৪. Docker Engine, CLI এবং Compose প্লাগইন ইনস্টল করো
sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
`),

          h2('২.২ প্রতিবার `sudo` ছাড়া Docker চালানোর সেটআপ (Linux)'),
          p('Linux-এ ইনস্টলেশনের পর ডিফল্টভাবে শুধু `root` ইউজারই Docker Daemon-এর সাথে কথা বলতে পারে। তাই সাধারণ ইউজার দিয়ে `docker ps` চালালে `permission denied` এরর আসে। নিজের ইউজারকে `docker` গ্রুপে যোগ করে নিলে আর বারবার `sudo` লিখতে হবে না:'),
          bash(`
# docker গ্রুপ না থাকলে তৈরি করো এবং বর্তমান ইউজারকে যোগ করো
sudo groupadd docker 2>/dev/null || true
sudo usermod -aG docker "$USER"

# লগআউট না করেই নতুন গ্রুপ অ্যাক্টিভ করতে
newgrp docker

# Docker সার্ভিস চালু ও বুট-টাইমে এনাবল আছে কিনা দেখো
sudo systemctl enable --now docker
`),

          h2('২.৩ Windows ও macOS-এ Docker Desktop'),
          p('Windows এবং macOS-এ সবচেয়ে সহজ উপায় হলো **Docker Desktop** ব্যবহার করা। এর ভেতরে Docker Engine, Docker CLI, Docker Compose এবং একটি সুন্দর গ্রাফিক্যাল ড্যাশবোর্ড একসাথে থাকে।'),
          table(
            ['অপারেটিং সিস্টেম', 'পূর্বশর্ত', 'ইনস্টলেশন পদ্ধতি'],
            [
              ['Windows 10/11', 'WSL2 (Windows Subsystem for Linux 2) এনাবল থাকতে হবে', 'PowerShell-এ `wsl --install` চালিয়ে রিস্টার্ট করো, এরপর docker.com থেকে Docker Desktop for Windows ইনস্টল করো'],
              ['macOS (Apple Silicon / Intel)', 'macOS 12+ (M1/M2/M3/M4 বা Intel চিপ অনুযায়ী সঠিক বিল্ড)', 'docker.com থেকে `.dmg` ডাউনলোড করে Applications ফোল্ডারে ড্র্যাগ করো, অথবা `brew install --cask docker`'],
              ['Linux (Ubuntu/Fedora/Arch)', '64-bit Linux কার্নেল', 'অফিসিয়াল `docker-ce` প্যাকেজ (সার্ভারে GUI ছাড়া Docker Engine-ই সেরা)'],
            ]
          ),

          h2('২.৪ ইনস্টলেশন যাচাই করো'),
          p('ইনস্টলেশন শেষ হলে টার্মিনাল খুলে নিচের কমান্ডগুলো চালিয়ে নিশ্চিত হয়ে নাও সবকিছু ঠিকঠাক কাজ করছে:'),
          bash(`
# Docker CLI-এর ভার্সন দেখো
docker --version

# Docker Compose V2 প্লাগইন আছে কিনা দেখো
docker compose version

# Client ও Server (Daemon)-এর বিস্তারিত তথ্য দেখো
docker info
`),

          tip(
            'Windows-এ প্রজেক্ট রাখো WSL2 ফাইল সিস্টেমে',
            'Windows-এ Docker ব্যবহার করলে প্রজেক্ট ফাইলগুলো `C:\\Users\\...`-এর বদলে WSL2 Ubuntu-এর ভেতর (`/home/user/projects`) রাখো। এতে ফাইল সিঙ্ক ও বিল্ড স্পিড ১০ গুণ পর্যন্ত দ্রুত হবে!'
          ),
          trap(
            '`Cannot connect to the Docker daemon` এরর কেন আসে?',
            'Windows বা macOS-এ Docker Desktop অ্যাপটা খোলা না থাকলে, অথবা Linux-এ `docker` সার্ভিস বন্ধ থাকলে এই এরর দেখা দেয়। প্রথমে Docker Desktop চালু করো অথবা Linux-এ `sudo systemctl start docker` চালাও।'
          ),
        ],
      },
      {
        id: 'ch-03',
        slug: 'ch-03',
        label: 'অধ্যায় ৩',
        title: 'Hello World ও Docker আর্কিটেকচার',
        blocks: [
          p('নতুন যেকোনো প্রযুক্তি শেখার প্রথম আনন্দ হলো স্ক্রিনে প্রথম `Hello World` দেখা! চলো আমাদের প্রথম Docker কন্টেইনার চালাই এবং সেই সাথে পর্দার আড়ালে আসলে কী ঘটে তা বুঝে নিই।'),

          h2('৩.১ প্রথম কন্টেইনার চালানো (`docker run hello-world`)'),
          p('টার্মিনালে নিচের কমান্ডটি চালাও:'),
          bash(`
# প্রথম টেস্ট কন্টেইনার চালাও
docker run hello-world
`),
          p('তুমি স্ক্রিনে দেখবে `Unable to find image \'hello-world:latest\' locally`, তারপর ইমেজটি ডাউনলোড হবে এবং শেষে সুন্দর একটি বার্তা দেখাবে: `Hello from Docker! This message shows that your installation appears to be working correctly.`'),

          h2('৩.২ Docker আর্কিটেকচার (Client, Daemon ও Registry)'),
          p('তুমি যখন `docker run hello-world` লিখলে, তখন একা একটা প্রোগ্রাম সব কাজ করেনি। Docker আসলে একটি **Client-Server** আর্কিটেকচারে কাজ করে, যার তিনটি প্রধান অংশ আছে:'),
          textCode(`
+------------------+      REST API       +---------------------------+
|  Docker Client   | ------------------> |   Docker Daemon (dockerd) |
| (docker CLI)     |  (Unix Socket/TCP)  |  - Images ম্যানেজ করে      |
+------------------+                     |  - Containers চালায়       |
                                         |  - Networks & Volumes     |
                                         +-------------+-------------+
                                                       | pull / push
                                                       v
                                         +---------------------------+
                                         |      Docker Registry      |
                                         | (Docker Hub / GHCR / ECR) |
                                         +---------------------------+
`),
          list([
            '**Docker Client (`docker`):** তুমি টার্মিনালে যে কমান্ড টাইপ করো (`docker run`, `docker build`, `docker pull`)। এটি REST API-এর মাধ্যমে Docker Daemon-কে নির্দেশ পাঠায়।',
            '**Docker Daemon (`dockerd`):** ব্যাকগ্রাউন্ডে চলা আসল ইঞ্জিন বা সার্ভার। এটি ইমেজ তৈরি করা, ডাউনলোড করা, কন্টেইনার চালু-বন্ধ করা, নেটওয়ার্ক ও ভলিউম ম্যানেজ করার সব ভারী কাজ করে।',
            '**Docker Registry:** ইমেজ জমা রাখার ক্লাউড ভান্ডার (যেমন **Docker Hub**, GitHub Container Registry বা AWS ECR)। ডিফল্টভাবে Docker Hub থেকেই ইমেজ ডাউনলোড হয়।',
          ]),

          h2('৩.৩ `docker run hello-world` চালালে ভেতরে কী ঘটে?'),
          list(
            [
              'Docker Client (`docker`) কমান্ডটি পড়ে `dockerd` (Daemon)-এর কাছে পাঠায়।',
              'Daemon প্রথমে নিজের লোকাল কম্পিউটারে `hello-world:latest` ইমেজটি আছে কিনা খোঁজে।',
              'লোকালি না পেয়ে সে **Docker Hub** (Registry) থেকে ইমেজটি ডাউনলোড (`pull`) করে।',
              'ওই ইমেজ থেকে Daemon একটি নতুন **Container** তৈরি করে এবং এর ভেতরের প্রোগ্রামটি চালায়।',
              'প্রোগ্রামটি `"Hello from Docker!"` টেক্সট আউটপুট হিসেবে পাঠিয়ে নিজেই বন্ধ (exit) হয়ে যায়।',
            ],
            true
          ),

          h2('৩.৪ Image বনাম Container বনাম Registry'),
          p('Docker শিখতে গেলে এই তিনটি শব্দ তুমি প্রতিদিন শতবার শুনবে। প্রোগ্রামিংয়ের সাথে তুলনা করলে এক সেকেন্ডে পরিষ্কার হয়ে যাবে:'),
          table(
            ['ধারণা', 'কী এটি?', 'প্রোগ্রামিং / বাস্তব উপমা'],
            [
              ['**Image**', 'Read-only ব্লুপ্রিন্ট বা টেমপ্লেট, যাতে অ্যাপের কোড ও ডিপেন্ডেন্সি প্যাক করা থাকে', 'অবজেক্ট-ওরিয়েন্টেড প্রোগ্রামিংয়ের `Class` বা রান্নার রেসিপি'],
              ['**Container**', 'ইমেজের একটি জীবন্ত, চলমান (বা থামানো) ইনস্ট্যান্স, যার নিজস্ব রাইটেবল লেয়ার আছে', 'ওই ক্লাসের `Object` (ইনস্ট্যান্স) বা রেসিপি থেকে রান্না করা খাবার'],
              ['**Registry**', 'ইমেজ সংরক্ষণ ও শেয়ার করার রিপোজিটরি সার্ভার (যেমন Docker Hub)', 'কোডের জন্য যেমন GitHub বা npmjs.com'],
            ]
          ),

          h2('৩.৫ লোকালি ডাউনলোড হওয়া ইমেজ ও কন্টেইনার দেখো'),
          bash(`
# লোকাল মেশিনে কোন কোন ইমেজ আছে দেখো
docker images

# সব কন্টেইনার (চালু ও বন্ধ উভয়ই) দেখো
docker ps -a
`),

          tip(
            'একই ইমেজ থেকে অসংখ্য কন্টেইনার!',
            'যেমন একটা `Class` থেকে তুমি ১০০টা `Object` বানাতে পারো, তেমনি একটি `nginx` বা `node` ইমেজ থেকে তুমি যত খুশি আলাদা আলাদা কন্টেইনার চালাতে পারো—একটার পরিবর্তন আরেকটাকে প্রভাবিত করবে না।'
          ),
        ],
      },
    ],
  },
  {
    id: 'part-2',
    number: '২',
    title: 'কন্টেইনার ম্যানেজমেন্ট',
    summary: 'কন্টেইনার চালানো, পোর্ট ম্যাপিং, ব্যাকগ্রাউন্ড মোড, লাইফসাইকেল কন্ট্রোল, exec ও লগ ডিবাগিং',
    chapters: [
      {
        id: 'ch-04',
        slug: 'ch-04',
        label: 'অধ্যায় ৪',
        title: 'কন্টেইনার চালানো, পোর্ট ও Detached Mode',
        blocks: [
          p('আগের অধ্যায়ে `hello-world` কন্টেইনারটি শুধু একটা মেসেজ দেখিয়েই বন্ধ হয়ে গিয়েছিল। কিন্তু বাস্তব জীবনে আমরা কন্টেইনারের ভেতর ওয়েব সার্ভার (যেমন NGINX, Express, Django) বা ডাটাবেস চালাই, যেগুলো চলতেই থাকে এবং ব্রাউজার থেকে অ্যাক্সেস করতে হয়। চলো একটা আসল **NGINX ওয়েব সার্ভার** কন্টেইনারে চালাই!'),

          h2('৪.১ ফোরগ্রাউন্ড বনাম Detached Mode (`-d`)'),
          p('তুমি যদি শুধু `docker run nginx` চালাও, তবে NGINX তোমার টার্মিনাল দখল করে (foreground বা attached মোডে) বসে থাকবে। টার্মিনাল বন্ধ করলে বা `Ctrl+C` চাপলে কন্টেইনারও থেমে যাবে। ব্যাকগ্রাউন্ডে চালানোর জন্য ব্যবহার করা হয় `-d` (`--detach`) ফ্ল্যাগ।'),
          bash(`
# ব্যাকগ্রাউন্ডে (detached mode) একটি NGINX কন্টেইনার চালাও
docker run -d nginx

# এখন চলমান কন্টেইনারগুলো দেখো
docker ps
`),

          h2('৪.২ পোর্ট পাবলিশিং (`-p HOST_PORT:CONTAINER_PORT`)'),
          p('NGINX কন্টেইনারের ভেতর পোর্ট `80`-এ শুনছে, কিন্তু তুমি ব্রাউজারে `http://localhost:80` খুললে কিছুই পাবে না! কারণ কন্টেইনারের নেটওয়ার্ক হোস্ট মেশিন থেকে আলাদা (isolated)। হোস্টের কোনো পোর্টকে কন্টেইনারের পোর্টের সাথে জুড়ে দিতে `-p` (`--publish`) ফ্ল্যাগ লাগে।'),
          textCode(`
  ব্রাউজার (http://localhost:8080)
             │
             ▼  Host Port: 8080
     ┌───────────────┐
     │  Host Machine │  -p 8080:80
     └───────┬───────┘
             │  Port Forwarding
             ▼  Container Port: 80
     ┌───────────────┐
     │ NGINX কন্টেইনার│
     └───────────────┘
`),
          bash(`
# হোস্টের 8080 পোর্টকে কন্টেইনারের 80 পোর্টে ম্যাপ করো এবং নাম দাও my-web
docker run -d --name my-web -p 8080:80 nginx

# curl দিয়ে পরীক্ষা করো (অথবা ব্রাউজারে http://localhost:8080 খোলো)
curl -I http://localhost:8080
`),

          h2('৪.৩ অর্থবহ নাম দেওয়া (`--name`) ও একাধিক কন্টেইনার'),
          p('তুমি `--name` না দিলে Docker নিজে থেকেই মজার র্যান্ডম নাম দেয় (যেমন `quirky_einstein`, `happy_turing`)। কিন্তু বাস্তব কাজে `--name` দিয়ে অর্থবহ নাম দিলে পরে স্টপ, লগ দেখা বা রিমুভ করা অনেক সহজ হয়।'),
          p('একই `nginx` ইমেজ থেকে তুমি আলাদা নাম ও আলাদা হোস্ট পোর্ট দিয়ে একাধিক কন্টেইনার একসাথে চালাতে পারো:'),
          bash(`
# দ্বিতীয় আরেকটি NGINX কন্টেইনার চালাও 8081 পোর্টে
docker run -d --name web-two -p 8081:80 nginx

# নির্দিষ্ট ট্যাগ (ভার্সন) ও এনভায়রনমেন্ট ভেরিয়েবলসহ চালানো
docker run -d --name app-cache -p 6379:6379 redis:7-alpine
`),

          h2('৪.৪ `docker run`-এর সবচেয়ে দরকারি ফ্ল্যাগগুলোর তালিকা'),
          table(
            ['ফ্ল্যাগ', 'পূর্ণরূপ', 'কাজ কী?'],
            [
              ['`-d`', '`--detach`', 'কন্টেইনার ব্যাকগ্রাউন্ডে চালায় এবং কন্টেইনার আইডি প্রিন্ট করে'],
              ['`-p 8080:80`', '`--publish`', 'হোস্টের `8080` পোর্টকে কন্টেইনারের `80` পোর্টে ফরওয়ার্ড করে'],
              ['`--name web`', '`--name`', 'কন্টেইনারকে একটি ইউনিক ও সহজে মনে রাখার মতো নাম দেয়'],
              ['`-e KEY=VAL`', '`--env`', 'কন্টেইনারের ভেতর এনভায়রনমেন্ট ভেরিয়েবল পাস করে'],
              ['`--rm`', '`--rm`', 'কন্টেইনার বন্ধ হওয়ার সাথে সাথে নিজে থেকেই ডিলিট হয়ে যায়'],
              ['`--restart unless-stopped`', '`--restart`', 'ক্র্যাশ করলে বা সার্ভার রিবুট হলে কন্টেইনার অটো রিস্টার্ট করে'],
            ]
          ),

          trap(
            '`-p` ফ্ল্যাগে পোর্টের ক্রম উল্টে ফেলো না!',
            'মনে রাখার সহজ সূত্র হলো **বাম দিকে তোমার মেশিন (Host), ডান দিকে কন্টেইনার (Container)** → `-p HOST:CONTAINER`। যেমন `-p 3000:80` মানে তোমার ব্রাউজারের `localhost:3000` যাবে কন্টেইনারের `80` পোর্টে। আর একই হোস্ট পোর্ট দুটো কন্টেইনারে দিলে `port is already allocated` এরর দেবে!'
          ),
        ],
      },
      {
        id: 'ch-05',
        slug: 'ch-05',
        label: 'অধ্যায় ৫',
        title: 'কন্টেইনার তালিকা, স্টপ, রিস্টার্ট ও রিমুভ',
        blocks: [
          p('কন্টেইনার চালু করতে তো শিখলে, কিন্তু সেগুলো থামানো, আবার চালু করা আর অপ্রয়োজনীয় কন্টেইনার পরিষ্কার না করলে কিছুদিন পর তোমার ডিস্ক ভরে যাবে! এই অধ্যায়ে আমরা কন্টেইনারের সম্পূর্ণ **লাইফসাইকেল (Lifecycle)** নিয়ন্ত্রণ করা শিখব।'),

          h2('৫.১ কন্টেইনারের তালিকা দেখা (`docker ps`)'),
          p('`docker ps` (Process Status) দিয়ে বর্তমানে কোন কোন কন্টেইনার চলছে তা দেখা যায়। তবে বন্ধ হয়ে যাওয়া কন্টেইনারগুলো দেখতে `-a` (`--all`) ফ্ল্যাগ যোগ করতে হয়।'),
          bash(`
# শুধু চলমান কন্টেইনারগুলো দেখো
docker ps

# চালু ও বন্ধ—সব কন্টেইনার দেখো
docker ps -a

# শুধু কন্টেইনার ID গুলো দেখো (স্ক্রিপ্টে খুব কাজে লাগে)
docker ps -aq

# কাস্টম কলাম ফরম্যাটে পরিষ্কার তালিকা দেখো
docker ps -a --format "table {{.Names}}\t{{.Image}}\t{{.Status}}\t{{.Ports}}"
`),

          h2('৫.২ কন্টেইনার থামানো: `stop` বনাম `kill`'),
          p('একটা চলমান কন্টেইনার বন্ধ করার দুটি উপায় আছে—ভদ্রভাবে (`stop`) এবং জোর করে (`kill`)। Linux-এর সিগন্যাল সিস্টেমের ওপর ভিত্তি করে এরা কাজ করে:'),
          table(
            ['কমান্ড', 'কোন সিগন্যাল পাঠায়?', 'ভেতরে কী ঘটে?'],
            [
              ['`docker stop my-web`', '`SIGTERM` → (১০ সেকেন্ড পর) `SIGKILL`', 'অ্যাপকে গুছিয়ে বন্ধ হওয়ার (ডাটাবেস কানেকশন ক্লোজ, ফাইল সেভ) ১০ সেকেন্ড সময় দেয়; না থামলে জোর করে বন্ধ করে'],
              ['`docker kill my-web`', 'সরাসরি `SIGKILL`', 'কোনো সময় না দিয়ে মুহূর্তের মধ্যে প্রসেসটি মেরে ফেলে (ডেটা করাপ্ট হওয়ার ঝুঁকি থাকে)'],
            ]
          ),
          bash(`
# ভদ্রভাবে কন্টেইনার থামাও (প্রস্তাবিত)
docker stop my-web

# কাস্টম টাইমআউট (যেমন ৫ সেকেন্ড) দিয়ে থামাও
docker stop -t 5 my-web

# থামানো কন্টেইনার আবার চালু করো
docker start my-web

# এক কমান্ডে রিস্টার্ট করো
docker restart my-web

# কন্টেইনার হ্যাং হয়ে গেলে জোর করে বন্ধ করো
docker kill web-two
`),

          h2('৫.৩ কন্টেইনার রিমুভ ও ক্লিনআপ (`rm`, `--rm`, `prune`)'),
          p('একটা কন্টেইনার `stop` করলে সেটি শুধু থেমে থাকে—ডিলিট হয় না! `docker ps -a` চালালে দেখবে সেটি `Exited` অবস্থায় পড়ে আছে এবং তার নামটি (`my-web`) এখনো দখল করে আছে।'),
          bash(`
# থামানো কন্টেইনার ডিলিট করো
docker rm my-web

# চলমান কন্টেইনারকে এক কমান্ডে জোর করে (force) ডিলিট করো
docker rm -f web-two

# সব বন্ধ (stopped) কন্টেইনার একসাথে পরিষ্কার করো
docker container prune -f

# একবার চালানোর পর অটো-ডিলিট হবে এমন অস্থায়ী কন্টেইনার
docker run --rm alpine echo "কাজ শেষেই আমি নিজে মুছে যাব!"
`),

          h2('৫.৪ কন্টেইনার লাইফসাইকেল ডায়াগ্রাম'),
          textCode(`
  docker create ──▶ [ Created ] ──▶ docker start ──▶ [ Running ]
                                                        │   ▲
                       docker run (একসাথে create+start)  │   │ docker unpause
                                                        ▼   │
                                                    [ Paused ]
                                                        │
                     docker stop / kill / exit ◀────────┘
                                │
                                ▼
                           [ Exited ] ──▶ docker rm ──▶ (মুছে গেল)
`),

          tip(
            'একবার ব্যবহারের কন্টেইনারে সবসময় `--rm` দাও',
            'কোনো ছোট টেস্ট বা কমান্ড চালানোর জন্য কন্টেইনার চালালে `docker run --rm ...` ব্যবহার করার অভ্যাস করো। এতে `docker ps -a` কখনোই ডজনখানেক মৃত কন্টেইনারে ভরে উঠবে না!'
          ),
          trap(
            'নাম ইতিমধ্যেই ব্যবহৃত (`Conflict. The container name is already in use`)',
            'তুমি যদি `my-web` থামিয়ে আবার `docker run --name my-web ...` চালাও, Docker এরর দেবে কারণ পুরনো বন্ধ কন্টেইনারটি এখনো আছে। আগে `docker rm my-web` দিয়ে মুছে ফেলো, অথবা পুরনোটিকেই `docker start my-web` দিয়ে চালু করো।'
          ),
        ],
      },
      {
        id: 'ch-06',
        slug: 'ch-06',
        label: 'অধ্যায় ৬',
        title: 'ইন্টারঅ্যাক্টিভ মোড, exec ও লগস',
        blocks: [
          p('কন্টেইনার চলছে, কিন্তু কোনো কারণে অ্যাপটা ঠিকমতো কাজ করছে না! তখন তোমার দরকার হবে কন্টেইনারের **ভেতরে ঢুকে দেখা**, তার **লগস পড়া**, আর সে কতটুকু **CPU/RAM** খাচ্ছে তা চেক করা। এই অধ্যায়ে আমরা Docker ডিবাগিংয়ের সবচেয়ে শক্তিশালী চারটি টুল শিখব।'),

          h2('৬.১ ইন্টারঅ্যাক্টিভ মোডে কন্টেইনার চালানো (`-it`)'),
          p('তুমি যদি একটা ফ্রেশ Ubuntu বা Alpine Linux শেলের ভেতর ঢুকে কাজ করতে চাও, তবে `-i` (interactive — stdin খোলা রাখে) এবং `-t` (pseudo-TTY — টার্মিনাল ইন্টারফেস দেয়) একসাথে `-it` হিসেবে ব্যবহার করবে:'),
          bash(`
# ফ্রেশ Ubuntu কন্টেইনারের bash শেলে ঢোকো (বের হলেই কন্টেইনার মুছে যাবে)
docker run -it --rm ubuntu bash

# হালকা Alpine Linux-এ (এখানে bash নেই, sh ব্যবহার করতে হয়)
docker run -it --rm alpine sh
`),
          p('কন্টেইনারের ভেতরে ঢোকার পর তুমি যেকোনো Linux কমান্ড (`ls`, `cat /etc/os-release`, `apt update`) চালাতে পারবে। বের হয়ে আসতে শুধু `exit` লিখো বা `Ctrl+D` চাপো।'),

          h2('৬.২ চলমান কন্টেইনারের ভেতর ঢোকা (`docker exec -it`)'),
          p('ধরো তোমার `my-web` (NGINX) কন্টেইনারটা ব্যাকগ্রাউন্ডে আগে থেকেই চলছে। তুমি নতুন কন্টেইনার না বানিয়ে ওই চলমান কন্টেইনারের ভেতর ঢুকে ফাইল বা কনফিগ দেখতে চাও। এর জন্য `docker exec` হলো সুপারপাওয়ার!'),
          bash(`
# প্রথমে একটি NGINX কন্টেইনার চালু করি
docker run -d --name my-web -p 8080:80 nginx

# চলমান কন্টেইনারের ভেতরে নতুন একটি bash শেল চালু করো
docker exec -it my-web bash

# শেল না খুলেও সরাসরি ভেতরে একটি কমান্ড চালানো যায়
docker exec my-web ls -la /usr/share/nginx/html
`),
          p('খেয়াল রাখো: `docker exec` দিয়ে ঢুকে `exit` করলে শুধু তোমার শেল বন্ধ হবে—মূল NGINX কন্টেইনারটি আগের মতোই ব্যাকগ্রাউন্ডে চলতে থাকবে!'),

          h2('৬.৩ কন্টেইনারের লগস দেখা (`docker logs`)'),
          p('কোনো কন্টেইনার ক্র্যাশ করলে বা API এরর দিলে প্রথম কাজ হলো তার লগস (`stdout` এবং `stderr`) চেক করা।'),
          bash(`
# কন্টেইনারের সব লগ দেখো
docker logs my-web

# রিয়েল-টাইমে (live) নতুন লগ দেখতে থাকো (বের হতে Ctrl+C)
docker logs -f my-web

# শেষ ২০ লাইনের লগ টাইমস্ট্যাম্পসহ দেখো
docker logs --tail 20 -t my-web

# শেষ ১০ মিনিটের লগ দেখো
docker logs --since 10m my-web
`),

          h2('৬.৪ গভীর তদন্ত ও রিসোর্স মনিটরিং (`inspect`, `stats`, `top`)'),
          p('কন্টেইনারের IP অ্যাড্রেস, এনভায়রনমেন্ট ভেরিয়েবল, মাউন্ট করা ভলিউম কিংবা রিয়েল-টাইম RAM/CPU খরচ জানতে নিচের কমান্ডগুলো অসাধারণ কাজের:'),
          bash(`
# কন্টেইনারের সম্পূর্ণ JSON মেটাডেটা দেখো
docker inspect my-web

# শুধু কন্টেইনারের IP অ্যাড্রেস বের করে আনো
docker inspect -f '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' my-web

# সব চলমান কন্টেইনারের লাইভ CPU, RAM ও Network ব্যবহার দেখো
docker stats --no-stream

# কন্টেইনারের ভেতর কোন কোন প্রসেস চলছে দেখো
docker top my-web
`),

          tip(
            'Alpine ইমেজে `bash` না পেলে `sh` ব্যবহার করো',
            'অনেক মিনিমাল ইমেজে (বিশেষ করে `alpine`-ভিত্তিক ইমেজে) সাইজ কমানোর জন্য `bash` ইনস্টল করা থাকে না। তখন `docker exec -it my-app bash` এরর দিলে ঘাবড়ে যেও না—স্রেফ `docker exec -it my-app sh` চালাও!'
          ),
          puzzle(
            'কন্টেইনার চালু করার সাথে সাথেই `Exited (0)` হয়ে যাচ্ছে কেন?',
            'একটি কন্টেইনার ততক্ষণই জীবিত থাকে যতক্ষণ তার মূল প্রসেস (PID 1) চালু থাকে। `docker run ubuntu` চালালে কোনো কমান্ড না থাকায় `bash` কোনো ইনপুট না পেয়েই সাথে সাথে বন্ধ হয়ে যায়! এজন্যই শেল ধরে রাখতে `-it` দিতে হয়, আর ওয়েব সার্ভারে `nginx -g "daemon off;"`-এর মতো ফোরগ্রাউন্ড প্রসেস চলে।'
          ),
        ],
      },
    ],
  },
  {
    id: 'part-3',
    number: '৩',
    title: 'Docker Image ও Dockerfile',
    summary: 'নিজের অ্যাপের জন্য Dockerfile লেখা, লেয়ার ক্যাশিং, Alpine অপটিমাইজেশন, Multi-Stage Builds ও Docker Hub',
    chapters: [
      {
        id: 'ch-07',
        slug: 'ch-07',
        label: 'অধ্যায় ৭',
        title: 'প্রথম Dockerfile ও ইমেজ বিল্ড',
        blocks: [
          p('এতক্ষণ আমরা অন্যদের বানানো রেডিমেড ইমেজ (`nginx`, `redis`, `ubuntu`) চালিয়েছি। কিন্তু আসল মজা তখনই শুরু হয়, যখন তুমি **নিজের লেখা অ্যাপকে** একটা Docker Image-এ পরিণত করবে! আর এর জন্যই আমাদের লিখতে হয় একটি **Dockerfile**।'),
          p('`Dockerfile` হলো কোনো এক্সটেনশন ছাড়া সাধারণ একটি টেক্সট ফাইল, যেখানে ধাপে ধাপে নির্দেশ দেওয়া থাকে—কীভাবে একটি বেস ইমেজের ওপর তোমার কোড ও ডিপেন্ডেন্সি সাজিয়ে চূড়ান্ত ইমেজ তৈরি করতে হবে।'),

          h2('৭.১ Dockerfile-এর ৬টি মৌলিক নির্দেশনা (Instructions)'),
          table(
            ['নির্দেশনা', 'কাজ কী?', 'উদাহরণ'],
            [
              ['`FROM`', 'কোন বেস ইমেজের ওপর ভিত্তি করে বিল্ড শুরু হবে (সবসময় প্রথম লাইন)', '`FROM node:20-alpine`'],
              ['`WORKDIR`', 'কন্টেইনারের ভেতর ওয়ার্কিং ডিরেক্টরি সেট করে (না থাকলে বানিয়ে নেয়)', '`WORKDIR /app`'],
              ['`COPY`', 'হোস্ট মেশিন থেকে ফাইল/ফোল্ডার ইমেজের ভেতর কপি করে', '`COPY package*.json ./`'],
              ['`RUN`', 'ইমেজ **বিল্ড হওয়ার সময়** শেল কমান্ড চালায় (যেমন প্যাকেজ ইনস্টল)', '`RUN npm ci`'],
              ['`EXPOSE`', 'অ্যাপটি কোন পোর্টে শুনবে তার ডকুমেন্টেশন (অটো পাবলিশ করে না)', '`EXPOSE 3000`'],
              ['`CMD`', 'ইমেজ থেকে **কন্টেইনার চালু হলে** কোন ডিফল্ট কমান্ড চলবে', '`CMD ["node", "server.js"]`'],
            ]
          ),

          h2('৭.২ একটি Node.js অ্যাপের পূর্ণাঙ্গ `Dockerfile`'),
          p('ধরো তোমার প্রজেক্ট ফোল্ডারে `package.json`, `package-lock.json` এবং `server.js` আছে (যা পোর্ট `3000`-এ একটা Express বা HTTP সার্ভার চালায়)। এবার প্রজেক্টের রুটে `Dockerfile` নামে ফাইল বানিয়ে নিচের মতো লেখো:'),
          textCode(`
# ১. হালকা Node.js 20 বেস ইমেজ নাও
FROM node:20-alpine

# ২. কন্টেইনারের ভেতর /app ফোল্ডারকে ওয়ার্কিং ডিরেক্টরি বানাও
WORKDIR /app

# ৩. প্রথমে শুধু প্যাকেজ ফাইলগুলো কপি করে ডিপেন্ডেন্সি ইনস্টল করো
COPY package*.json ./
RUN npm ci --omit=dev

# ৪. এবার বাকি সোর্স কোড কপি করো
COPY . .

# ৫. অ্যাপটি পোর্ট 3000-এ চলে তা জানিয়ে রাখো
EXPOSE 3000

# ৬. কন্টেইনার চালু হলে সার্ভার স্টার্ট করার কমান্ড (exec form)
CMD ["node", "server.js"]
`),

          h2('৭.৩ ইমেজ বিল্ড ও রান করা (`docker build`)'),
          p('এবার টার্মিনালে প্রজেক্ট ফোল্ডারের ভেতর থেকে `docker build` চালিয়ে তোমার প্রথম কাস্টম ইমেজ তৈরি করো:'),
          bash(`
# ইমেজ বিল্ড করো (-t দিয়ে নাম:ট্যাগ দাও, শেষের ডট . হলো build context)
docker build -t myapp:1.0 .

# নতুন তৈরি হওয়া ইমেজটি তালিকায় দেখো
docker images myapp

# নিজের বানানো ইমেজ থেকে কন্টেইনার চালাও!
docker run -d --name my-node-app -p 3000:3000 myapp:1.0

# লগ দেখে নিশ্চিত হও সার্ভার চলছে
docker logs my-node-app
`),

          h2('৭.৪ `RUN` বনাম `CMD` পার্থক্য কী?'),
          p('নতুনদের সবচেয়ে বেশি যে জায়গায় খটকা লাগে তা হলো `RUN` আর `CMD`-এর পার্থক্য। খুব সহজে মনে রাখো:'),
          list([
            '**`RUN` চলে Build-Time-এ:** অর্থাৎ `docker build` করার সময়। যেমন `npm install`, `apt-get install`, বা কোড কম্পাইল করা। এর ফলাফল ইমেজের ভেতর স্থায়ীভাবে সেভ হয়ে যায়।',
            '**`CMD` চলে Run-Time-এ:** অর্থাৎ `docker run` করে কন্টেইনার চালু করার সময়। যেমন `node server.js`। একটি Dockerfile-এ একাধিক `RUN` থাকতে পারে, কিন্তু কার্যকর `CMD` থাকে কেবল শেষেরটি।',
          ]),

          trap(
            '`docker build`-এর শেষে ডট (`.`) দিতে ভুলে যেও না!',
            '`docker build -t myapp:1.0 .`-এর শেষের `.` (ডট) হলো **Build Context**—অর্থাৎ বর্তমান ফোল্ডারের ফাইলগুলো Docker Daemon-এর কাছে পাঠাতে হবে। ডট না দিলে `docker build requires exactly 1 argument` এরর আসবে।'
          ),
          tip(
            'সবসময় `CMD`-এ JSON Array (Exec Form) ব্যবহার করো',
            '`CMD node server.js`-এর বদলে `CMD ["node", "server.js"]` লেখো। এতে `node` সরাসরি PID 1 হিসেবে চলে এবং `docker stop`-এর `SIGTERM` সিগন্যাল সঠিকভাবে পেয়ে দ্রুত ও নিরাপদে বন্ধ হয়।'
          ),
        ],
      },
      {
        id: 'ch-08',
        slug: 'ch-08',
        label: 'অধ্যায় ৮',
        title: 'ইমেজ লেয়ার, ক্যাশিং ও .dockerignore',
        blocks: [
          p('তুমি হয়তো খেয়াল করেছো—আগের অধ্যায়ে আমরা একসাথে `COPY . .` না লিখে, আগে `COPY package*.json ./` আর `RUN npm ci` লিখেছি, তারপর `COPY . .` লিখেছি! কেন এই বাড়তি কষ্ট? এর পেছনে লুকিয়ে আছে Docker-এর **Layer Caching** জাদু, যা তোমার বিল্ড টাইম ২ মিনিট থেকে কমিয়ে ২ সেকেন্ডে নামিয়ে আনতে পারে!'),

          h2('৮.১ Docker Image কীভাবে লেয়ার (Union FS) দিয়ে তৈরি হয়?'),
          p('একটি Docker Image কোনো একটিমাত্র বিশাল ফাইল নয়—এটি পেঁয়াজের খোসার মতো একাধিক **Read-Only Layer**-এর স্তূপ (Union File System)। Dockerfile-এর প্রতিটি `FROM`, `COPY`, `RUN` নির্দেশনা একটি করে নতুন লেয়ার তৈরি করে।'),
          textCode(`
  ┌─────────────────────────────────────────┐
  │ Container Writable Layer (R/W)          │ ◀── কন্টেইনার চালু হলে যোগ হয়
  ├─────────────────────────────────────────┤
  │ Layer 4: COPY . .                       │ ◀── কোড বদলালে শুধু এটাই রিবিল্ড হয়!
  ├─────────────────────────────────────────┤
  │ Layer 3: RUN npm ci --omit=dev          │ ◀── ক্যাশ থেকে মুহূর্তেই পাওয়া যায়!
  ├─────────────────────────────────────────┤
  │ Layer 2: COPY package*.json ./          │ ◀── package.json না বদলালে CACHED
  ├─────────────────────────────────────────┤
  │ Layer 1: FROM node:20-alpine            │ ◀── বেস ইমেজ লেয়ার (CACHED)
  └─────────────────────────────────────────┘
`),

          h2('৮.২ Layer Caching-এর সোনালি নিয়ম'),
          p('Docker বিল্ড করার সময় উপর থেকে নিচে প্রতিটি লাইন চেক করে। যদি কোনো লেয়ারে কোনো পরিবর্তন না থাকে, তবে Docker সেটা আবার রান না করে **Cache** থেকে বসিয়ে দেয়। কিন্তু **যেকোনো একটি লেয়ার বদলে গেলে, তার নিচের সব লেয়ারের ক্যাশ বাতিল হয়ে নতুন করে বিল্ড হয়!**'),
          p('তাই সোনালি নিয়ম হলো: **কম পরিবর্তন হয় এমন জিনিস (যেমন `package.json` ও ডিপেন্ডেন্সি) উপরে রাখো, আর ঘনঘন পরিবর্তন হয় এমন জিনিস (যেমন সোর্স কোড) নিচে রাখো।**'),
          table(
            ['অপটিমাইজড নয় (ধীর বিল্ড)', 'অপটিমাইজড (দ্রুত বিল্ড)'],
            [
              ['`COPY . .` আগে, তারপর `RUN npm ci`', '`COPY package*.json ./` আগে, তারপর `RUN npm ci`, শেষে `COPY . .`'],
              ['সোর্স কোডে একটা কমা বদলালেও প্রতিবার পুরো `npm ci` নতুন করে চলবে!', 'সোর্স কোড বদলালেও `npm ci` লেয়ার ক্যাশড থাকবে—১ সেকেন্ডেই বিল্ড শেষ!'],
            ]
          ),

          h2('৮.৩ ইমেজের লেয়ার ইতিহাস দেখা (`docker history`)'),
          p('কোন লেয়ার কতটুকু জায়গা দখল করেছে তা দেখতে `docker history` খুবই কাজের:'),
          bash(`
# ইমেজের প্রতিটি লেয়ার ও তার সাইজ দেখো
docker history myapp:1.0

# ক্যাশ ছাড়াই একদম শুরু থেকে ফ্রেশ বিল্ড করতে চাইলে
docker build --no-cache -t myapp:1.0 .
`),

          h2('৮.৪ `.dockerignore` ফাইল কেন অপরিহার্য?'),
          p('`docker build .` চালালে Docker প্রথমে তোমার প্রজেক্ট ফোল্ডারের সবকিছু (Build Context) Daemon-এ পাঠায়। তোমার ফোল্ডারে যদি ৫০০ MB-র `node_modules`, `.git` ফোল্ডার, কিংবা গোপন `.env` ফাইল থাকে, তবে সেগুলোও ইমেজের ভেতর ঢুকে পড়বে!'),
          p('ঠিক `.gitignore`-এর মতোই প্রজেক্টের রুটে একটি `.dockerignore` ফাইল বানাও:'),
          textCode(`
# ডিপেন্ডেন্সি ও বিল্ড আউটপুট (ইমেজের ভেতর ফ্রেশ ইনস্টল হবে)
node_modules
npm-debug.log
dist
build
coverage

# ভার্সন কন্ট্রোল ও এডিটর ফাইল
.git
.gitignore
.vscode
.idea

# গোপন কনফিগারেশন ও লোকাল এনভায়রনমেন্ট (কখনোই ইমেজে দিও না!)
.env
.env.*
*.pem

# ডকার ফাইল নিজেই
Dockerfile
compose.yaml
.dockerignore
`),

          trap(
            '`node_modules` কপি হয়ে গেলে OS ক্র্যাশ করতে পারে!',
            'তোমার macOS বা Windows-এ ইনস্টল করা `node_modules`-এ থাকা নেটিভ বাইনারিগুলো (যেমন `bcrypt`, `sharp`) Linux কন্টেইনারের ভেতর কাজ করবে না। তাই `.dockerignore`-এ `node_modules` বাদ দেওয়া বাধ্যতামূলক!'
          ),
          tip(
            'একই `RUN`-এ ইনস্টল ও ক্লিনআপ করো',
            'যদি `apt-get install` চালাও, তবে আলাদা `RUN` লাইনে ক্যাশ ডিলিট করলে সাইজ কমবে না—কারণ আগের লেয়ারে ফাইলটা থেকেই যায়! এক লাইনে লেখো: `RUN apt-get update && apt-get install -y curl && rm -rf /var/lib/apt/lists/*`।'
          ),
        ],
      },
      {
        id: 'ch-09',
        slug: 'ch-09',
        label: 'অধ্যায় ৯',
        title: 'Alpine Linux, CMD vs ENTRYPOINT ও অপটিমাইজেশন',
        blocks: [
          p('তুমি যদি `FROM node:20` দিয়ে একটা ছোট্ট Hello World API বানাও, তবে দেখবে ইমেজটার সাইজ হয়ে গেছে প্রায় **১.১ গিগাবাইট**! একটা ৫০ লাইনের কোডের জন্য ১ GB ইমেজ কি মানায়? এই অধ্যায়ে আমরা সঠিক বেস ইমেজ বাছাই করা এবং `CMD` বনাম `ENTRYPOINT`-এর সূক্ষ্ম পার্থক্য শিখব।'),

          h2('৯.১ বেস ইমেজ নির্বাচন: Default বনাম Slim বনাম Alpine'),
          p('Docker Hub-এ প্রায় প্রতিটি অফিসিয়াল ইমেজের (Node, Python, NGINX, Postgres) একাধিক ভ্যারিয়েন্ট থাকে। এদের সাইজ ও সুবিধার পার্থক্য দেখে নাও:'),
          table(
            ['ইমেজ ট্যাগ', 'ভিত্তি (Base OS)', 'আনুমানিক সাইজ (Node 20)', 'কখন ব্যবহার করবে?'],
            [
              ['`node:20`', 'পূর্ণাঙ্গ Debian (ব্যাপক সিস্টেম টুলসহ)', '~1,100 MB (1.1 GB)', 'যখন অনেক নেটিভ C/C++ কম্পাইল টুল দরকার (সাধারণত শুধু বিল্ডার স্টেজে)'],
              ['`node:20-slim`', 'মিনিমাল Debian (`glibc` আছে)', '~210 MB', 'সর্বোত্তম ব্যালেন্স! `glibc` লাগে এমন প্যাকেজ (যেমন Prisma, Python wheels) নির্বিঘ্নে চলে'],
              ['`node:20-alpine`', 'Alpine Linux (`musl libc`, BusyBox)', '~130 MB (বেস Alpine মাত্র ~7 MB!)', 'সবচেয়ে ছোট সাইজ ও কম সিকিউরিটি ভালনারেবিলিটি—বেশিরভাগ Node/Go অ্যাপের জন্য সেরা'],
            ]
          ),
          bash(`
# সাইজের পার্থক্য নিজেই চোখে দেখে নাও
docker pull node:20-alpine
docker pull node:20-slim
docker images node
`),

          h2('৯.২ `CMD` বনাম `ENTRYPOINT`'),
          p('কন্টেইনার চালু হলে কোন প্রোগ্রাম চলবে তা নির্ধারণ করার দুটি নির্দেশনা আছে: `CMD` এবং `ENTRYPOINT`। অনেক ডেভেলপার এই দুটোর মধ্যে গুলিয়ে ফেলেন। নিচের ছকটি দেখলে আর কখনো ভুল হবে না:'),
          table(
            ['দিক', '`CMD`', '`ENTRYPOINT`'],
            [
              ['মূল ভূমিকা', 'ডিফল্ট কমান্ড বা আর্গুমেন্ট সেট করে', 'কন্টেইনারের স্থায়ী মূল এক্সিকিউটেবল নির্ধারণ করে'],
              ['`docker run` থেকে ওভাররাইড', 'খুব সহজেই ওভাররাইড হয় (`docker run img ls`)', 'সহজে ওভাররাইড হয় না; `docker run`-এর আর্গুমেন্ট এর **শেষে যোগ** হয়'],
              ['একসাথে ব্যবহার', '`ENTRYPOINT`-এর ডিফল্ট আর্গুমেন্ট হিসেবে কাজ করে', 'মূল প্রোগ্রাম হিসেবে কাজ করে'],
            ]
          ),

          h2('৯.৩ `ENTRYPOINT` + `CMD` একসাথে (Executable Image প্যাটার্ন)'),
          p('ধরো তুমি এমন একটা কন্টেইনার বানাতে চাও যেটা একটা `ping` টুলের মতো কাজ করবে—কোনো আর্গুমেন্ট না দিলে ডিফল্টভাবে `google.com`-এ পিং করবে, আর আর্গুমেন্ট দিলে সেই ডোমেইনে পিং করবে!'),
          textCode(`
FROM alpine:3.20

# স্থায়ী মূল কমান্ড
ENTRYPOINT ["ping", "-c", "3"]

# ডিফল্ট আর্গুমেন্ট (ইউজার চাইলে বদলাতে পারবে)
CMD ["google.com"]
`),
          bash(`
# ইমেজ বিল্ড করো
docker build -t my-pinger .

# ডিফল্ট আর্গুমেন্টে চলবে: ping -c 3 google.com
docker run --rm my-pinger

# ইউজার নতুন আর্গুমেন্ট দিলে CMD ওভাররাইড হয়ে চলবে: ping -c 3 cloudflare.com
docker run --rm my-pinger cloudflare.com
`),

          trap(
            'Alpine-এ `musl` বনাম `glibc` ফাঁদ!',
            'Alpine Linux `glibc`-এর বদলে `musl libc` ব্যবহার করে। কিছু Python প্যাকেজ বা প্রি-কম্পাইল্ড বাইনারি Alpine-এ ইনস্টল হতে অনেক সময় নেয় বা ক্র্যাশ করে। এমনটা হলে নির্দ্বিধায় `-slim` (যেমন `python:3.12-slim` বা `node:20-slim`) ব্যবহার করো!'
          ),
          tip(
            'ইমেজের ভেতর অপ্রয়োজনীয় টুল কম থাকা মানে বেশি নিরাপত্তা',
            'Alpine বা Slim ইমেজে `curl`, `wget`, `gcc`-এর মতো বাড়তি টুল কম থাকায় হ্যাকারদের আক্রমণের ক্ষেত্র (Attack Surface) অনেক কমে যায় এবং ক্লাউডে পুশ-পুলও হয় বিদ্যুতের গতিতে!'
          ),
        ],
      },
      {
        id: 'ch-10',
        slug: 'ch-10',
        label: 'অধ্যায় ১০',
        title: 'Multi-Stage Builds (প্রোডাকশন ইমেজ অপটিমাইজেশন)',
        blocks: [
          p('ধরো তুমি একটা React (Vite) বা TypeScript অ্যাপ বানাচ্ছো। অ্যাপটা বিল্ড (`npm run build`) করার জন্য তোমার দরকার Node.js, TypeScript কম্পাইলার, Vite, ESLint আর শত শত `devDependencies`। কিন্তু বিল্ড হয়ে যাওয়ার পর প্রোডাকশনে চালানোর জন্য কি ওইসব ভারী টুলের কোনো দরকার আছে?'),
          p('একদমই না! React-এর ক্ষেত্রে দরকার শুধু `dist/` ফোল্ডারের স্ট্যাটিক HTML/CSS/JS ফাইল আর একটা হালকা NGINX সার্ভার। **Multi-Stage Builds** দিয়ে তুমি একই `Dockerfile`-এর ভেতর প্রথম ধাপে বিল্ড করে, দ্বিতীয় ধাপে শুধু তৈরি হওয়া আউটপুট ফাইলগুলো কপি করে নিতে পারো!'),

          h2('১০.১ Multi-Stage Build কীভাবে কাজ করে?'),
          p('একই `Dockerfile`-এ একাধিক `FROM` লাইন লেখা যায়। প্রতিটি `FROM` একটি নতুন স্টেজ শুরু করে। প্রথম স্টেজকে `AS builder` নাম দিয়ে, পরের স্টেজে `COPY --from=builder` দিয়ে শুধু প্রয়োজনীয় ফাইলগুলো নিয়ে আসা হয়—বাকি ভারী সোর্স কোড আর `devDependencies` চূড়ান্ত ইমেজে যায়ই না!'),
          textCode(`
  Stage 1: builder (node:20-alpine)           Stage 2: production (nginx:alpine)
  ┌─────────────────────────────────┐         ┌─────────────────────────────────┐
  │ npm ci (devDeps সহ ~350 MB)     │         │ শুধু NGINX (~40 MB)             │
  │ npm run build ──▶ /app/dist     │ ──────▶ │ COPY --from=builder /app/dist   │
  └─────────────────────────────────┘         └─────────────────────────────────┘
         (বিল্ড শেষে ফেলে দেওয়া হয়!)                   চূড়ান্ত ইমেজ: মাত্র ~45 MB!
`),

          h2('১০.২ উদাহরণ ১: React / Vite + NGINX Multi-Stage Dockerfile'),
          p('প্রোডাকশনে ফ্রন্টএন্ড অ্যাপ ডিপ্লয় করার জন্য এটি ইন্ডাস্ট্রির সবচেয়ে জনপ্রিয় ও কার্যকর প্যাটার্ন:'),
          textCode(`
# -------- Stage 1: Build Stage --------
FROM node:20-alpine AS builder
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# -------- Stage 2: Production Stage --------
FROM nginx:1.27-alpine AS production

# আগের স্টেজ থেকে শুধু বিল্ড করা dist ফোল্ডার কপি করো
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
`),

          h2('১০.৩ উদাহরণ ২: TypeScript + Node.js API Multi-Stage Dockerfile'),
          p('ব্যাকএন্ড TypeScript অ্যাপের ক্ষেত্রেও একই জাদু খাটে—প্রথম স্টেজে `tsc` চালিয়ে JavaScript বানাও, দ্বিতীয় স্টেজে শুধু প্রোডাকশন ডিপেন্ডেন্সি আর `dist/` রাখো:'),
          textCode(`
# -------- Stage 1: Compile TypeScript --------
FROM node:20-alpine AS builder
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY tsconfig.json ./
COPY src ./src
RUN npm run build

# -------- Stage 2: Minimal Production Runtime --------
FROM node:20-alpine AS production
WORKDIR /app
ENV NODE_ENV=production

COPY package*.json ./
RUN npm ci --omit=dev

# কম্পাইল করা JavaScript কোড নিয়ে আসো
COPY --from=builder /app/dist ./dist

USER node
EXPOSE 3000
CMD ["node", "dist/index.js"]
`),

          h2('১০.৪ সাইজ তুলনা: Single-Stage বনাম Multi-Stage'),
          table(
            ['অ্যাপের ধরন', 'Single-Stage ইমেজ', 'Multi-Stage ইমেজ', 'সাশ্রয়'],
            [
              ['React / Vite ফ্রন্টএন্ড', '~600 MB – 1.1 GB', '~45 MB (NGINX Alpine)', 'প্রায় ৯৫% ছোট!'],
              ['TypeScript + Express API', '~450 MB', '~160 MB', 'প্রায় ৬৫% ছোট!'],
              ['Go / Rust সার্ভার অ্যাপ', '~900 MB', '~15 MB (Alpine বা Scratch)', 'প্রায় ৯৮% ছোট!'],
            ]
          ),
          bash(`
# নির্দিষ্ট কোনো স্টেজ পর্যন্ত বিল্ড করতে চাইলে (--target)
docker build --target builder -t myapp:dev-builder .

# পূর্ণাঙ্গ প্রোডাকশন ইমেজ বিল্ড করো
docker build -t myapp:prod .
`),

          tip(
            'একই Dockerfile দিয়ে Dev আর Prod উভয়ই!',
            '`--target builder` ফ্ল্যাগ দিয়ে তুমি লোকাল ডেভেলপমেন্টের সময় শুধু প্রথম স্টেজটি বিল্ড করতে পারো, আর CI/CD পাইপলাইনে পুরো ফাইল বিল্ড করে একদম মিনিমাল প্রোডাকশন ইমেজ তৈরি করতে পারো।'
          ),
        ],
      },
      {
        id: 'ch-11',
        slug: 'ch-11',
        label: 'অধ্যায় ১১',
        title: 'ইমেজ ট্যাগিং ও Docker Hub-এ শেয়ার',
        blocks: [
          p('তুমি দারুণ অপটিমাইজড একটা ইমেজ তৈরি করে ফেলেছো। এখন সেটা টিমমেটদের সাথে শেয়ার করবে বা ক্লাউড সার্ভারে ডিপ্লয় করবে কীভাবে? ঠিক যেমন আমরা কোড GitHub-এ পুশ করি, তেমনি Docker ইমেজ আমরা পুশ করি **Docker Hub** (বা অন্য কোনো Container Registry)-এ।'),

          h2('১১.১ ইমেজের নামের গঠন ও Semantic Versioning'),
          p('Docker Hub-এ ইমেজ পুশ করতে হলে ইমেজের নাম একটি নির্দিষ্ট ফরম্যাটে ট্যাগ (`tag`) করতে হয়:'),
          textCode(`
  [registry-host/]username/repository:tag

  উদাহরণ:
  rafi123/todo-api:1.2.0
  │       │        └── ট্যাগ বা ভার্সন (Semantic Version: MAJOR.MINOR.PATCH)
  │       └─────────── রিপোজিটরি বা অ্যাপের নাম
  └─────────────────── তোমার Docker Hub ইউজারনেম
`),
          p('কোনো ট্যাগ না দিলে Docker নিজে থেকে `:latest` ধরে নেয়। কিন্তু প্রোডাকশনে কখনোই শুধু `:latest`-এর ওপর ভরসা করা উচিত নয়!'),

          h2('১১.২ ইমেজ ট্যাগ, লগইন, পুশ ও পুল'),
          p('ধরো তোমার Docker Hub ইউজারনেম `rafi123`। প্রথমে লোকাল ইমেজটিকে নতুন নামে ট্যাগ করে তারপর পুশ করতে হবে:'),
          bash(`
# ১. লোকাল ইমেজগুলো দেখো
docker images

# ২. বিদ্যমান ইমেজকে Docker Hub ফরম্যাটে ট্যাগ দাও
docker tag myapp:1.0 rafi123/myapp:1.0.0
docker tag myapp:1.0 rafi123/myapp:latest

# ৩. Docker Hub অ্যাকাউন্টে লগইন করো
docker login

# ৪. ইমেজ Docker Hub-এ আপলোড (push) করো
docker push rafi123/myapp:1.0.0
docker push rafi123/myapp:latest

# ৫. অন্য যেকোনো সার্ভার থেকে ইমেজ ডাউনলোড (pull) করো
docker pull rafi123/myapp:1.0.0
`),

          h2('১১.৩ পুরনো ও অপ্রয়োজনীয় ইমেজ পরিষ্কার করা (`rmi`, `prune`)'),
          p('বারবার বিল্ড করতে থাকলে তোমার ডিস্কে অনেক অব্যবহৃত ও `<none>` (dangling) ইমেজ জমে যাবে। নিচের কমান্ডগুলো দিয়ে সহজেই ডিস্ক খালি রাখতে পারবে:'),
          bash(`
# নির্দিষ্ট ইমেজ ডিলিট করো
docker rmi myapp:1.0

# কোনো ট্যাগ নেই এমন অব্যবহৃত (dangling) ইমেজগুলো মুছো
docker image prune -f

# পুরো সিস্টেমে Docker কতটুকু ডিস্ক স্পেস নিয়েছে দেখো
docker system df

# সব বন্ধ কন্টেইনার, অব্যবহৃত নেটওয়ার্ক ও dangling ইমেজ একসাথে পরিষ্কার করো
docker system prune
`),

          trap(
            '`:latest` ট্যাগের ফাঁদ!',
            'অনেকে ভাবেন `:latest` মানে স্বয়ংক্রিয়ভাবে সবসময় নতুন ভার্সন—আসলে তা নয়! এটি শুধু একটি সাধারণ লেবেল। প্রোডাকশনে `:latest` ব্যবহার করলে আজ এক ভার্সন আর কাল অন্য ভার্সন চলতে পারে, ফলে রোলব্যাক করা অসম্ভব হয়ে পড়ে। সবসময় নির্দিষ্ট ভার্সন (`1.2.0`) বা Git Commit SHA (`sha-a1b2c3d`) ট্যাগ ব্যবহার করো!'
          ),
          tip(
            'পাসওয়ার্ডের বদলে Personal Access Token ব্যবহার করো',
            'Docker Hub-এ `docker login` করার সময় মূল অ্যাকাউন্ট পাসওয়ার্ডের বদলে Docker Hub Settings থেকে একটি **Personal Access Token (PAT)** তৈরি করে সেটি ব্যবহার করা অনেক বেশি নিরাপদ (বিশেষ করে CI/CD-তে)।'
          ),
        ],
      },
    ],
  },

  {
    id: 'part-4',
    number: '৪',
    title: 'ডেটা পার্সিস্টেন্স ও নেটওয়ার্কিং',
    summary: 'Bind Mounts দিয়ে লাইভ-রিলোড, Named Volumes দিয়ে ডেটাবেস পার্সিস্টেন্স ও Docker নেটওয়ার্কিং',
    chapters: [
      {
        id: 'ch-12',
        slug: 'ch-12',
        label: 'অধ্যায় ১২',
        title: 'Bind Mounts ও লাইভ-রিলোড ডেভেলপমেন্ট',
        blocks: [
          p('কন্টেইনার নিয়ে কাজ করতে গিয়ে তুমি খুব দ্রুতই একটা বাস্তব সমস্যার মুখোমুখি হবে: কোডে একটা ছোট্ট পরিবর্তন করলে কি প্রতিবার `docker build` আর `docker run` আবার চালাতে হবে? আর তার চেয়েও বড় কথা—একটা কন্টেইনার `docker rm` করে ডিলিট করলে তার ভেতরে তৈরি হওয়া **সব ডেটাও চিরতরে মুছে যায়**!'),
          p('কারণ কন্টেইনারের নিজস্ব ফাইল সিস্টেম **ক্ষণস্থায়ী (Ephemeral)**। এই সমস্যার প্রথম সমাধান হলো **Bind Mounts**, যা ডেভেলপমেন্টের সময় তোমার লোকাল ফোল্ডারকে সরাসরি কন্টেইনারের ভেতর যুক্ত করে দেয়!'),

          h2('১২.১ Bind Mount কী এবং কীভাবে কাজ করে?'),
          p('Bind Mount হলো তোমার হোস্ট মেশিনের একটি নির্দিষ্ট ফোল্ডার (যেমন তোমার প্রজেক্ট কোড) এবং কন্টেইনারের একটি ফোল্ডারের মধ্যে **সরাসরি দ্বিমুখী সংযোগ**। তুমি VS Code-এ কোড সেভ করলে সেটি সাথে সাথে কন্টেইনারের ভেতরেও আপডেট হয়ে যায়—কোনো রিবিল্ড ছাড়াই!'),
          textCode(`
  হোস্ট মেশিন (তোমার ল্যাপটপ)                 Docker কন্টেইনার
  /home/rafi/my-app/               <=====>    /app/
   ├── server.js (এডিট করলেই!)                 ├── server.js (সাথে সাথে আপডেট!)
   └── package.json                           └── package.json
`),

          h2('১২.২ `-v` ফ্ল্যাগ দিয়ে Bind Mount ও `node_modules` ট্রিক'),
          p('Node.js বা React ডেভেলপমেন্টে Bind Mount ব্যবহার করার সময় একটি বিখ্যাত ট্রিক মনে রাখতে হয়—**Anonymous Volume দিয়ে `node_modules` বাঁচানো**।'),
          p('তুমি যদি `-v "$(pwd):/app"` চালাও, তবে হোস্টের ফোল্ডার কন্টেইনারের পুরো `/app`-কে ঢেকে দেবে। হোস্টে যদি `node_modules` না থাকে (বা অন্য OS-এর থাকে), তবে কন্টেইনারের ভেতরে বিল্ডের সময় ইনস্টল করা `node_modules` হারিয়ে যাবে! সমাধান হলো সাথে `-v /app/node_modules` যোগ করা:'),
          bash(`
# বর্তমান প্রজেক্ট ফোল্ডারকে কন্টেইনারের /app-এ Bind Mount করো
# এবং কন্টেইনারের /app/node_modules-কে সুরক্ষিত রাখো
docker run -d \
  --name dev-api \
  -p 3000:3000 \
  -v "$(pwd):/app" \
  -v /app/node_modules \
  myapp:dev

# শুধু পড়ার জন্য (Read-Only Bind Mount — NGINX স্ট্যাটিক ফাইলের জন্য দারুণ)
docker run -d \
  --name static-site \
  -p 8080:80 \
  -v "$(pwd)/public:/usr/share/nginx/html:ro" \
  nginx:1.27-alpine
`),

          h2('১২.৩ আধুনিক ও স্পষ্ট `--mount` সিনট্যাক্স'),
          p('`-v` ছোট ও জনপ্রিয় হলেও, নতুন এবং বড় প্রজেক্টে `--mount` ফ্ল্যাগটি বেশি স্পষ্ট ও সহজে পড়া যায় (এবং হোস্ট পাথ না থাকলে নীরবে খালি ফোল্ডার না বানিয়ে স্পষ্ট এরর দেয়):'),
          bash(`
# --mount সিনট্যাক্স দিয়ে Bind Mount (Read-Only)
docker run -d \
  --name static-site-v2 \
  -p 8081:80 \
  --mount type=bind,source="$(pwd)/public",target=/usr/share/nginx/html,readonly \
  nginx:1.27-alpine
`),

          tip(
            'লাইভ-রিলোডের জন্য `nodemon` বা `node --watch` ব্যবহার করো',
            'Bind Mount শুধু ফাইল আপডেট করে; Node সার্ভার রিস্টার্ট করতে ডেভ ইমেজে `CMD ["node", "--watch", "server.js"]` বা `nodemon` ব্যবহার করো। তাহলে কোড সেভ করলেই ১ সেকেন্ডে সার্ভার অটো রিস্টার্ট হবে!'
          ),
          trap(
            'প্রোডাকশনে কখনোই সোর্স কোডের জন্য Bind Mount ব্যবহার কোরো না',
            'Bind Mount ডেভেলপমেন্টের জন্য অসাধারণ, কিন্তু প্রোডাকশনে কোড সবসময় ইমেজের ভেতরেই (`COPY`) প্যাক করা থাকা উচিত, যাতে ইমেজটি সম্পূর্ণ স্বয়ংসম্পূর্ণ (self-contained) ও পোর্টেবল হয়।'
          ),
        ],
      },
      {
        id: 'ch-13',
        slug: 'ch-13',
        label: 'অধ্যায় ১৩',
        title: 'Named Volumes ও ডেটাবেস পার্সিস্টেন্স',
        blocks: [
          p('ডেভেলপমেন্ট কোডের জন্য Bind Mount দারুণ, কিন্তু **ডাটাবেস (PostgreSQL, MySQL, MongoDB)**-এর ডেটা রাখার জন্য কি Bind Mount ভালো? একদমই না! ডাটাবেসের ডেটা স্থায়ীভাবে, নিরাপদে ও সর্বোচ্চ পারফরম্যান্সে সংরক্ষণের জন্য Docker-এর নিজস্ব ব্যবস্থা হলো **Named Volumes**।'),

          h2('১৩.১ Docker স্টোরেজ অপশনগুলোর তুলনা'),
          table(
            ['ধরন', 'কোথায় থাকে?', 'কে ম্যানেজ করে?', 'সেরা ব্যবহার'],
            [
              ['**Named Volume**', 'Docker-এর নিজস্ব স্টোরেজ ডিরেক্টরি (`/var/lib/docker/volumes/`)', 'Docker নিজেই', 'ডাটাবেস (Postgres, MySQL, MongoDB), ইউজার আপলোড ও প্রোডাকশন ডেটা'],
              ['**Bind Mount**', 'হোস্ট মেশিনের যেকোনো নির্দিষ্ট পাথ', 'তুমি (হোস্ট OS)', 'লোকাল ডেভেলপমেন্টে সোর্স কোড লাইভ-রিলোড ও কনফিগ ফাইল মাউন্ট'],
              ['**tmpfs Mount**', 'শুধুমাত্র হোস্টের RAM (মেমোরি)-এ', 'হোস্ট OS (কন্টেইনার বন্ধ হলেই মুছে যায়)', 'অস্থায়ী গোপন টোকেন, সেশন বা সুপার-ফাস্ট ক্যাশ (ডিস্কে লেখা হয় না)'],
            ]
          ),

          h2('১৩.২ Volume ম্যানেজমেন্ট কমান্ডসমূহ'),
          bash(`
# নতুন একটি Named Volume তৈরি করো
docker volume create pg_data

# সব ভলিউমের তালিকা দেখো
docker volume ls

# ভলিউমের বিস্তারিত তথ্য (হোস্টে কোথায় সেভ আছে) দেখো
docker volume inspect pg_data

# অব্যবহৃত ভলিউম ডিলিট করো (সতর্কতা: ডেটা মুছে যাবে!)
docker volume rm pg_data

# কোনো কন্টেইনারে যুক্ত নয় এমন সব ভলিউম পরিষ্কার করো
docker volume prune
`),

          h2('১৩.৩ বাস্তব উদাহরণ: PostgreSQL ডেটা পার্সিস্টেন্স'),
          p('চলো একটি PostgreSQL কন্টেইনারে `pg_data` নামে Named Volume যুক্ত করি, তারপর কন্টেইনারটি ডিলিট করে নতুন কন্টেইনারে আবার ওই একই ভলিউম জুড়ে দিই—দেখবে তোমার সব টেবিল আর ডেটা অক্ষত রয়ে গেছে!'),
          bash(`
# ১. Named Volume (pg_data) সহ PostgreSQL 16 চালাও
docker run -d \
  --name my-postgres \
  -e POSTGRES_USER=admin \
  -e POSTGRES_PASSWORD=secretpass \
  -e POSTGRES_DB=shopdb \
  -v pg_data:/var/lib/postgresql/data \
  -p 5432:5432 \
  postgres:16-alpine

# ২. কন্টেইনারের ভেতরে psql দিয়ে একটি টেবিল ও ডেটা ইনসার্ট করো
docker exec my-postgres psql -U admin -d shopdb -c "CREATE TABLE users (id SERIAL PRIMARY KEY, name TEXT); INSERT INTO users (name) VALUES ('Rafi'), ('Mina');"

# ৩. কন্টেইনারটি সম্পূর্ণ থামিয়ে ডিলিট করে দাও!
docker rm -f my-postgres

# ৪. নতুন আরেকটি কন্টেইনার চালু করো একই pg_data ভলিউম দিয়ে
docker run -d \
  --name my-postgres-v2 \
  -e POSTGRES_USER=admin \
  -e POSTGRES_PASSWORD=secretpass \
  -e POSTGRES_DB=shopdb \
  -v pg_data:/var/lib/postgresql/data \
  postgres:16-alpine

# ৫. যাচাই করো—আগের ডেটা এখনো অক্ষত আছে!
docker exec my-postgres-v2 psql -U admin -d shopdb -c "SELECT * FROM users;"
`),

          tip(
            'একই Named Volume একাধিক কন্টেইনারে শেয়ার করা যায়',
            'তুমি চাইলে একটি ভলিউম একটি কন্টেইনারে রাইট-মোডে এবং আরেকটি ব্যাকআপ বা অ্যানালিটিক্স কন্টেইনারে `:ro` (read-only) মোডে একসাথে মাউন্ট করতে পারো।'
          ),
          trap(
            '`docker rm -v` বা `docker compose down -v` চালানোর আগে দুবার ভাবো!',
            'সাধারণ `docker rm` কন্টেইনার মুছে দেয় কিন্তু Named Volume অক্ষত রাখে। তবে শেষে `-v` ফ্ল্যাগ যোগ করলে ভলিউমসহ তোমার সব ডাটাবেস ডেটাও উড়ে যাবে! প্রোডাকশনে `-v` ব্যবহারে সর্বোচ্চ সতর্ক থাকো।'
          ),
        ],
      },
      {
        id: 'ch-14',
        slug: 'ch-14',
        label: 'অধ্যায় ১৪',
        title: 'Docker নেটওয়ার্কিং (Bridge, Host ও কন্টেইনার DNS)',
        blocks: [
          p('আগের অধ্যায়ে আমরা আলাদা করে API কন্টেইনার আর PostgreSQL কন্টেইনার চালানো শিখেছি। এখন প্রশ্ন হলো: **API কন্টেইনারটি কীভাবে PostgreSQL কন্টেইনারের সাথে কথা বলবে?**'),
          p('তুমি যদি API-এর ভেতরে `localhost:5432` লেখো, তবে কানেকশন ফেইল হবে! কারণ প্রতিটি কন্টেইনারের কাছে `localhost` মানে **নিজেকেই বোঝায়**, হোস্ট মেশিন বা অন্য কন্টেইনারকে নয়। এই সমস্যার মার্জিত সমাধান হলো **Docker Networking**।'),

          h2('১৪.১ Docker নেটওয়ার্ক ড্রাইভারসমূহ'),
          table(
            ['নেটওয়ার্ক ড্রাইভার', 'কীভাবে কাজ করে?', 'কখন ব্যবহার করবে?'],
            [
              ['**bridge** (ডিফল্ট ও ইউজার-ডিফাইন্ড)', 'হোস্টের ভেতর একটি ভার্চুয়াল প্রাইভেট সুইচ তৈরি করে কন্টেইনারগুলোকে যুক্ত করে', 'একই হোস্টে চলা মাল্টি-কন্টেইনার অ্যাপের জন্য (৯৫% ক্ষেত্রে এটাই ব্যবহৃত হয়)'],
              ['**host**', 'কন্টেইনারের নেটওয়ার্ক আইসোলেশন তুলে দিয়ে সরাসরি হোস্টের নেটওয়ার্ক ব্যবহার করে', 'সর্বোচ্চ নেটওয়ার্ক পারফরম্যান্স বা বিশেষ সিস্টেম মনিটরিং টুলের জন্য (মূলত Linux-এ)'],
              ['**none**', 'কন্টেইনারকে পুরোপুরি নেটওয়ার্ক বিচ্ছিন্ন (অফলাইন) রাখে', 'অতি সংবেদনশীল অফলাইন ব্যাচ প্রসেসিং বা সিকিউরিটি স্যান্ডবক্সের জন্য'],
            ]
          ),

          h2('১৪.২ Default Bridge বনাম User-Defined Bridge (স্বয়ংক্রিয় DNS!)'),
          p('Docker-এ একটি ডিফল্ট `bridge` নেটওয়ার্ক থাকে, কিন্তু সেখানে কন্টেইনারগুলো একে অপরকে **নামে চেনে না**—শুধু IP অ্যাড্রেস দিয়ে চেনে (যা রিস্টার্ট করলে বদলে যেতে পারে)।'),
          p('অন্যদিকে তুমি নিজে একটি **User-Defined Bridge Network** বানালে Docker-এর বিল্ট-ইন **Embedded DNS Server** চালু হয়ে যায়! তখন তোমার API কন্টেইনার সরাসরি `postgres://admin:secret@app-db:5432/shopdb` লিখেই `app-db` কন্টেইনারকে খুঁজে পাবে—ডাটাবেসের পোর্ট হোস্টে (`-p 5432:5432`) এক্সপোজ করারও কোনো দরকার নেই!'),
          textCode(`
                   ┌─────────── app-net (User-Defined Bridge) ───────────┐
                   │                                                     │
  ব্রাউজার ──▶ :3000 │  [ api-server ] ─── DNS: "app-db:5432" ───▶ [ app-db ] │
                   │   (পোর্ট 3000)                      (পোর্ট বাইরে খোলা নেই!) │
                   └─────────────────────────────────────────────────────┘
`),

          h2('১৪.৩ কাস্টম নেটওয়ার্ক তৈরি ও দুটি কন্টেইনার যুক্ত করা'),
          bash(`
# ১. একটি কাস্টম bridge নেটওয়ার্ক তৈরি করো
docker network create app-net

# ২. সব নেটওয়ার্কের তালিকা দেখো
docker network ls

# ৩. ডাটাবেস কন্টেইনারটিকে app-net-এ চালাও (বাইরে কোনো -p পোর্ট এক্সপোজ না করেই!)
docker run -d \
  --name app-db \
  --network app-net \
  -e POSTGRES_PASSWORD=secretpass \
  postgres:16-alpine

# ৪. একই app-net নেটওয়ার্কে আরেকটি কন্টেইনার চালিয়ে নাম দিয়ে পিং করে দেখো!
docker run --rm --network app-net alpine ping -c 3 app-db

# ৫. নেটওয়ার্কের ভেতরে কোন কোন কন্টেইনার যুক্ত আছে ও তাদের IP দেখো
docker network inspect app-net
`),

          h2('১৪.৪ কন্টেইনার থেকে হোস্ট মেশিনের সার্ভিসে যোগাযোগ'),
          p('মাঝে মাঝে এমন হতে পারে যে তোমার কন্টেইনারের ভেতর থেকে তোমার ল্যাপটপে (হোস্টে) সরাসরি চলা কোনো সার্ভিসে (যেমন লোকাল পোর্ট `8000`) রিকোয়েস্ট পাঠাতে হবে। তখন `localhost`-এর বদলে বিশেষ হোস্টনেম `host.docker.internal` ব্যবহার করো:'),
          bash(`
# Linux-এ host.docker.internal এনাবল করতে --add-host যোগ করতে হয়
docker run --rm \
  --add-host=host.docker.internal:host-gateway \
  alpine wget -qO- http://host.docker.internal:8000/health || true
`),

          tip(
            'ডাটাবেস পোর্ট কখনোই অপ্রয়োজনে পাবলিক কোরো না',
            'ইউজার-ডিফাইন্ড নেটওয়ার্ক ব্যবহার করলে শুধু API বা NGINX কন্টেইনারের পোর্ট হোস্টে পাবলিশ (`-p`) করলেই চলে। ডাটাবেস ও Redis থাকবে প্রাইভেট নেটওয়ার্কের আড়ালে—যা নিরাপত্তার জন্য বিশাল প্লাস পয়েন্ট!'
          ),
        ],
      },
    ],
  },
  {
    id: 'part-5',
    number: '৫',
    title: 'Docker Compose, ফুল-স্ট্যাক অ্যাপ ও প্র্যাকটিস',
    summary: 'Docker Compose দিয়ে মাল্টি-কন্টেইনার অর্কেস্ট্রেশন, Full-Stack JS প্রজেক্ট, প্রোডাকশন সিকিউরিটি ও ৫টি বাস্তব চ্যালেঞ্জ',
    chapters: [
      {
        id: 'ch-15',
        slug: 'ch-15',
        label: 'অধ্যায় ১৫',
        title: 'Docker Compose পরিচিতি (Multi-Container অ্যাপ)',
        blocks: [
          p('আগের অধ্যায়গুলোতে আমরা দেখেছি—একটা অ্যাপের জন্য নেটওয়ার্ক বানাও, ভলিউম বানাও, লম্বা `docker run` কমান্ড দিয়ে ডাটাবেস চালাও, তারপর আবার আরেকটা লম্বা কমান্ড দিয়ে API চালাও! অ্যাপে যদি ৪-৫টা সার্ভিস থাকে (Frontend, Backend, Postgres, Redis, Worker), তবে প্রতিদিন এসব কমান্ড হাতে লেখা রীতিমতো দুঃস্বপ্ন!'),
          p('এই সমস্যার চূড়ান্ত জাদুকরী সমাধান হলো **Docker Compose**! একটিমাত্র `compose.yaml` ফাইলে তোমার পুরো অ্যাপ্লিকেশন স্ট্যাকের সব সার্ভিস, নেটওয়ার্ক আর ভলিউম সুন্দর করে লিখে রাখো—এরপর স্রেফ `docker compose up -d` এক কমান্ডেই পুরো শহর জেগে উঠবে!'),

          h2('১৫.১ `compose.yaml`-এর মূল কাঠামো'),
          p('প্রজেক্টের রুটে `compose.yaml` (আগে `docker-compose.yml` লেখা হতো, এখন অফিসিয়াল স্ট্যান্ডার্ড হলো `compose.yaml`) তৈরি করো। নিচে একটি Node API + Redis + PostgreSQL স্ট্যাকের পরিষ্কার উদাহরণ দেখো:'),
          textCode(`
services:
  api:
    build: .
    ports:
      - "3000:3000"
    environment:
      NODE_ENV: development
      DATABASE_URL: postgres://admin:secretpass@db:5432/appdb
      REDIS_URL: redis://cache:6379
    depends_on:
      - db
      - cache
    restart: unless-stopped

  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: admin
      POSTGRES_PASSWORD: secretpass
      POSTGRES_DB: appdb
    volumes:
      - pg_data:/var/lib/postgresql/data

  cache:
    image: redis:7-alpine

volumes:
  pg_data:
`),
          p('মজার ব্যাপার লক্ষ্য করেছো? আমরা কোনো `networks:` সেকশন না লিখলেও Docker Compose নিজে থেকেই পুরো প্রজেক্টের জন্য একটি **ডিফল্ট User-Defined Bridge Network** বানিয়ে দেয়! ফলে `api` সার্ভিস সরাসরি `db` এবং `cache` নামে অন্য সার্ভিসগুলোর সাথে কথা বলতে পারে।'),

          h2('১৫.২ প্রতিদিনের জরুরি Docker Compose কমান্ডসমূহ'),
          bash(`
# সব সার্ভিস বিল্ড ও ব্যাকগ্রাউন্ডে চালু করো
docker compose up -d --build

# এই প্রজেক্টের সব কন্টেইনারের বর্তমান অবস্থা দেখো
docker compose ps

# সব সার্ভিসের লাইভ লগ একসাথে দেখো (বা নির্দিষ্ট সার্ভিস: docker compose logs -f api)
docker compose logs -f

# কোনো সার্ভিসের ভেতরে কমান্ড চালাও
docker compose exec api sh

# সব কন্টেইনার থামিয়ে ও নেটওয়ার্ক রিমুভ করে বন্ধ করো (ভলিউম নিরাপদ থাকবে!)
docker compose down

# সতর্কতা: ভলিউমসহ (ডাটাবেস ডেটাসহ) সবকিছু মুছে ফেলতে চাইলে
docker compose down -v
`),

          h2('১৫.৩ `docker-compose` (V1) বনাম `docker compose` (V2)'),
          table(
            ['বৈশিষ্ট্য', 'পুরনো V1 (`docker-compose`)', 'আধুনিক V2 (`docker compose`)'],
            [
              ['কমান্ড ফরম্যাট', 'হাইফেনযুক্ত আলাদা Python বাইনারি', 'Docker CLI-এর বিল্ট-ইন Go প্লাগইন (স্পেস দিয়ে)'],
              ['ফাইলের নাম', '`docker-compose.yml` + `version: "3.8"` লাগত', '`compose.yaml` (শীর্ষে `version:` লেখার দরকার নেই!)'],
              ['স্ট্যাটাস', 'Deprecated (সাপোর্ট বন্ধ)', 'বর্তমান অফিসিয়াল স্ট্যান্ডার্ড'],
            ]
          ),

          trap(
            '`depends_on` মানেই ডাটাবেস "রেডি" হয়ে গেছে তা নয়!',
            'সাধারণ `depends_on: [db]` শুধু নিশ্চিত করে যে `db` কন্টেইনার **চালু হয়েছে**, কিন্তু Postgres ভেতরে কানেকশন নেওয়ার জন্য পুরোপুরি প্রস্তুত (`ready`) হতে আরও ২-৩ সেকেন্ড লাগতে পারে। এজন্য পরের অধ্যায়ে আমরা `healthcheck` + `condition: service_healthy` ব্যবহার করা শিখব!'
          ),
        ],
      },
      {
        id: 'ch-16',
        slug: 'ch-16',
        label: 'অধ্যায় ১৬',
        title: 'Full-Stack JavaScript অ্যাপ কন্টেইনারাইজেশন',
        blocks: [
          p('চলো এবার বাস্তব একটা **Full-Stack JavaScript** প্রজেক্টকে Docker Compose দিয়ে সাজাই! আমাদের স্ট্যাকে থাকবে তিনটি সার্ভিস: **React/Vite Frontend** (`client/`), **Express/Node Backend API** (`server/`), এবং **PostgreSQL Database**—সাথে থাকবে `.env` দিয়ে সিক্রেট ম্যানেজমেন্ট ও `healthcheck`!'),

          h2('১৬.১ প্রজেক্ট ফোল্ডার স্ট্রাকচার'),
          textCode(`
fullstack-app/
├── .env                  # লোকাল ভেরিয়েবল (গিট-এ কমিট কোরো না!)
├── .env.example          # টিমমেটদের জন্য টেমপ্লেট (গিট-এ কমিট করো)
├── compose.yaml          # পুরো স্ট্যাকের অর্কেস্ট্রেশন ফাইল
├── client/
│   ├── Dockerfile
│   └── package.json
└── server/
    ├── Dockerfile
    └── package.json
`),

          h2('১৬.২ `.env` ফাইল (কনফিগারেশন আলাদা রাখা)'),
          p('`compose.yaml`-এর ভেতর সরাসরি পাসওয়ার্ড হার্ডকোড না করে `.env` ফাইলে রাখো। Docker Compose নিজে থেকেই একই ফোল্ডারের `.env` ফাইল পড়ে ভেরিয়েবলগুলো বসিয়ে নেয়:'),
          textCode(`
# .env (এই ফাইলটি .gitignore-এ রাখো)
POSTGRES_USER=devuser
POSTGRES_PASSWORD=super_secret_local_pw
POSTGRES_DB=taskmanager
API_PORT=4000
WEB_PORT=5173
`),

          h2('১৬.৩ পূর্ণাঙ্গ Full-Stack `compose.yaml` (Healthcheck সহ)'),
          p('খেয়াল করো কীভাবে `db` সার্ভিসে `healthcheck` দেওয়া হয়েছে এবং `server` সার্ভিস `condition: service_healthy` দিয়ে ডাটাবেস পুরোপুরি প্রস্তুত না হওয়া পর্যন্ত অপেক্ষা করছে:'),
          textCode(`
services:
  db:
    image: postgres:16-alpine
    restart: unless-stopped
    environment:
      POSTGRES_USER: \${POSTGRES_USER}
      POSTGRES_PASSWORD: \${POSTGRES_PASSWORD}
      POSTGRES_DB: \${POSTGRES_DB}
    volumes:
      - db_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U \${POSTGRES_USER} -d \${POSTGRES_DB}"]
      interval: 5s
      timeout: 5s
      retries: 5

  server:
    build:
      context: ./server
      dockerfile: Dockerfile
    restart: unless-stopped
    ports:
      - "\${API_PORT:-4000}:4000"
    environment:
      NODE_ENV: development
      PORT: 4000
      DATABASE_URL: postgres://\${POSTGRES_USER}:\${POSTGRES_PASSWORD}@db:5432/\${POSTGRES_DB}
    volumes:
      - ./server:/app
      - /app/node_modules
    depends_on:
      db:
        condition: service_healthy

  client:
    build:
      context: ./client
      dockerfile: Dockerfile
    ports:
      - "\${WEB_PORT:-5173}:5173"
    environment:
      VITE_API_URL: http://localhost:\${API_PORT:-4000}
    volumes:
      - ./client:/app
      - /app/node_modules
    depends_on:
      - server

volumes:
  db_data:
`),

          h2('১৬.৪ পুরো স্ট্যাক চালানো ও কনফিগ যাচাই'),
          bash(`
# .env ভেরিয়েবলগুলো ঠিকমতো বসছে কিনা আগে প্রিভিউ দেখো
docker compose config

# পুরো Full-Stack অ্যাপ এক কমান্ডে চালু করো!
docker compose up -d --build

# শুধু backend-এর লগ ফলো করো
docker compose logs -f server

# ডাটাবেস মাইগ্রেশন বা সিড স্ক্রিপ্ট চালাও
docker compose exec server npm run db:migrate
`),

          tip(
            'এক কমান্ডেই নতুন টিমমেটের সেটআপ!',
            'নতুন কোনো ডেভেলপার প্রজেক্ট ক্লোন করলে তাকে শুধু দুটো কমান্ড চালাতে হবে: `cp .env.example .env` আর `docker compose up -d`। ব্যস—পাঁচ মিনিটেই ফ্রন্টএন্ড, ব্যাকএন্ড আর ডাটাবেস সব প্রস্তুত!'
          ),
          trap(
            'Vite ডেভ সার্ভার কন্টেইনারের বাইরে থেকে দেখা যাচ্ছে না?',
            'Vite ডিফল্টভাবে শুধু `localhost` (`127.0.0.1`)-এ শোনে, ফলে কন্টেইনারের বাইরে থেকে অ্যাক্সেস করা যায় না। `package.json`-এ `"dev": "vite --host 0.0.0.0"` ব্যবহার করো যাতে কন্টেইনারের পোর্ট ফরওয়ার্ডিং কাজ করে!'
          ),
        ],
      },
      {
        id: 'ch-17',
        slug: 'ch-17',
        label: 'অধ্যায় ১৭',
        title: 'প্রোডাকশন সিকিউরিটি ও Best Practices',
        blocks: [
          p('তোমার অ্যাপ এখন কন্টেইনারে দারুণ চলছে! কিন্তু লোকাল মেশিনে চলা আর **প্রোডাকশন সার্ভারে নিরাপদে চলা** এক কথা নয়। ছোট একটি অসাবধানতা—যেমন `root` ইউজার দিয়ে কন্টেইনার চালানো বা ইমেজের ভেতর `.env` ঢুকিয়ে ফেলা—বড় ধরনের সিকিউরিটি বিপর্যয় ঘটাতে পারে। চলো প্রোডাকশন-রেডি Docker চেকলিস্টটা আয়ত্ত করি।'),

          h2('১৭.১ কখনোই `root` ইউজার হিসেবে অ্যাপ চালিও না (`USER`)'),
          p('ডিফল্টভাবে Docker কন্টেইনারের ভেতর প্রসেসগুলো `root` (UID 0) হিসেবে চলে। কোনো হ্যাকার যদি তোমার অ্যাপের দুর্বলতা কাজে লাগিয়ে কন্টেইনারের ভেতর শেল অ্যাক্সেস পায়, তবে সে `root` অধিকার পেয়ে যাবে!'),
          p('সমাধান খুবই সহজ: অফিসিয়াল `node` ইমেজে আগে থেকেই একটি নন-রুট `node` ইউজার তৈরি করা থাকে। ফাইল কপি করার সময় `--chown=node:node` দিয়ে শেষে `USER node` সেট করে দাও:'),
          textCode(`
FROM node:20.18-alpine3.20

WORKDIR /app
ENV NODE_ENV=production

# নন-রুট ইউজারের মালিকানায় ফাইল কপি করো
COPY --chown=node:node package*.json ./
RUN npm ci --omit=dev

COPY --chown=node:node . .

# রুট ছেড়ে সাধারণ node ইউজারে সুইচ করো
USER node

EXPOSE 3000

# কন্টেইনার সুস্থ আছে কিনা Docker নিজেই চেক করবে
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://localhost:3000/health || exit 1

CMD ["node", "server.js"]
`),

          h2('১৭.২ প্রোডাকশন সিকিউরিটি ও অপটিমাইজেশন চেকলিস্ট'),
          table(
            ['নিয়ম', 'খারাপ অভ্যাস', 'প্রোডাকশন Best Practice'],
            [
              ['বেস ইমেজ ভার্সন পিন করা', '`FROM node:latest`', '`FROM node:20.18-alpine3.20` (নির্দিষ্ট ভার্সন বা SHA256 ডাইজেস্ট)'],
              ['নন-রুট ইউজার', 'ডিফল্ট `root` ইউজার ব্যবহার', '`USER node` বা নিজস্ব `adduser -S appuser` তৈরি করে ব্যবহার'],
              ['সিক্রেট ও `.env`', '`COPY .env .` বা `ENV API_KEY=xyz`', 'রানটাইমে এনভায়রনমেন্ট বা Docker Secrets দিয়ে ইনজেক্ট করা; `.dockerignore`-এ `.env` রাখা'],
              ['ইমেজ সাইজ ও টুল', 'পুরো Debian + devDependencies', 'Multi-Stage Build + Alpine/Slim বা Distroless ইমেজ'],
              ['হেলথ চেক ও রিসোর্স লিমিট', 'কোনো লিমিট বা হেলথচেক নেই', '`HEALTHCHECK` + Compose/Run-এ `--memory` ও `--cpus` লিমিট সেট করা'],
            ]
          ),

          h2('১৭.৩ ভালনারেবিলিটি স্ক্যানিং ও রিসোর্স লিমিট'),
          p('প্রোডাকশনে কোনো ইমেজ ডিপ্লয় করার আগে তার ভেতর পরিচিত কোনো সিকিউরিটি বাগ (CVE) আছে কিনা **Docker Scout** (বা Trivy) দিয়ে স্ক্যান করে নেওয়া দারুণ অভ্যাস:'),
          bash(`
# Docker Scout দিয়ে ইমেজের সিকিউরিটি ভালনারেবিলিটি দেখো
docker scout quickview myapp:1.0

# মেমোরি ও CPU লিমিট এবং Read-Only ফাইলসিস্টেম দিয়ে নিরাপদে কন্টেইনার চালাও
docker run -d \
  --name prod-api \
  --memory="512m" \
  --cpus="1.0" \
  --read-only \
  --tmpfs /tmp \
  --restart unless-stopped \
  -p 3000:3000 \
  myapp:1.0
`),

          trap(
            'একবার ইমেজে সিক্রেট ঢুকলে পরের লেয়ারে `rm` করলেও মুছে যায় না!',
            'তুমি যদি কোনো লেয়ারে `.env` বা SSH Key কপি করে পরের `RUN rm .env` দিয়ে মুছে দাও, তবুও আগের ইমেজ লেয়ারে সেই ফাইলটা থেকেই যায় এবং যে কেউ `docker save` বা `docker history` দিয়ে তা বের করে ফেলতে পারবে! তাই সিক্রেট কখনোই `Dockerfile`-এ কপি কোরো না।'
          ),
          tip(
            'ক্লাউডে `--read-only` ফ্ল্যাগ দারুণ সুরক্ষা দেয়',
            '`--read-only` দিয়ে কন্টেইনার চালালে হ্যাকার ভেতরে ঢুকলেও কোনো ম্যালওয়্যার ফাইল রাইট করতে পারবে না! শুধু অস্থায়ী ফাইলের জন্য `--tmpfs /tmp` খোলা রাখলেই বেশিরভাগ ওয়েব অ্যাপ নির্বিঘ্নে চলে।'
          ),
        ],
      },
      {
        id: 'ch-18',
        slug: 'ch-18',
        label: 'অধ্যায় ১৮',
        title: 'অনুশীলন ও ৫টি বাস্তব Docker চ্যালেঞ্জ',
        blocks: [
          p('অভিনন্দন! তুমি কন্টেইনারের একদম শূন্য থেকে শুরু করে Dockerfile, Multi-Stage Builds, Volumes, Networking, Docker Compose এবং প্রোডাকশন সিকিউরিটি—সবকিছুই শিখে ফেলেছো! এখন শুধু পড়লেই হবে না; চলো **৫টি বাস্তব চ্যালেঞ্জ** সমাধান করে নিজের দক্ষতা যাচাই করে নিই।'),
          p('প্রতিটি চ্যালেঞ্জের উত্তর দেখার আগে নিজে কয়েক মিনিট ভেবে সমাধান লেখার চেষ্টা করো, তারপর নিচের সমাধানের সাথে মিলিয়ে নাও!'),

          h2('চ্যালেঞ্জ ১: ক্যাশ-অপটিমাইজড ও নন-রুট Node.js API Dockerfile'),
          p('**সমস্যা:** একটি Express API (পোর্ট `5000`, এন্ট্রি ফাইল `src/server.js`) এর জন্য এমন একটি `Dockerfile` লেখো যাতে: (১) Alpine ইমেজ ব্যবহার হয়, (২) সোর্স কোড বদলালে `npm ci` রিবিল্ড না হয়, এবং (৩) কন্টেইনারটি নন-রুট ইউজারে চলে।'),
          textCode(`
# সমাধান ১: Optimized & Secure Node.js Dockerfile
FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production

COPY --chown=node:node package*.json ./
RUN npm ci --omit=dev

COPY --chown=node:node src ./src

USER node
EXPOSE 5000
CMD ["node", "src/server.js"]
`),

          h2('চ্যালেঞ্জ ২: Multi-Stage React (Vite) + NGINX প্রোডাকশন বিল্ড'),
          p('**সমস্যা:** একটি Vite React অ্যাপের জন্য Multi-Stage `Dockerfile` লেখো যেখানে Node 20-এ `npm run build` হবে এবং চূড়ান্ত ইমেজে শুধু `nginx:1.27-alpine` আর `dist/` ফোল্ডার থাকবে।'),
          textCode(`
# সমাধান ২: Multi-Stage Frontend Dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:1.27-alpine
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
`),

          h2('চ্যালেঞ্জ ৩: API + Redis Docker Compose স্ট্যাক'),
          p('**সমস্যা:** এমন একটি `compose.yaml` লেখো যাতে `api` (বর্তমান ফোল্ডার থেকে বিল্ড, পোর্ট `3000:3000`) এবং `redis` (`redis:7-alpine`, ডেটা পার্সিস্টেন্সের জন্য Named Volume `redis_data`) একসাথে চলে এবং `api`-এর ভেতরে `REDIS_HOST=redis` পাস হয়।'),
          textCode(`
# সমাধান ৩: API + Redis compose.yaml
services:
  api:
    build: .
    ports:
      - "3000:3000"
    environment:
      REDIS_HOST: redis
      REDIS_PORT: 6379
    depends_on:
      - redis
    restart: unless-stopped

  redis:
    image: redis:7-alpine
    command: ["redis-server", "--appendonly", "yes"]
    volumes:
      - redis_data:/data

volumes:
  redis_data:
`),

          h2('চ্যালেঞ্জ ৪: Named Volume-এর ডেটা `.tar.gz` ফাইলে ব্যাকআপ নেওয়া'),
          p('**সমস্যা:** তোমার `pg_data` নামের একটি Named Volume আছে। হোস্টের বর্তমান ফোল্ডারে `pg_data_backup.tar.gz` নামে সেটির একটি ব্যাকআপ তৈরি করার এক লাইনের Docker কমান্ড লেখো (একটি অস্থায়ী `alpine` কন্টেইনার ব্যবহার করে)।'),
          bash(`
# সমাধান ৪: অস্থায়ী Alpine কন্টেইনার দিয়ে Named Volume ব্যাকআপ
docker run --rm \
  -v pg_data:/source:ro \
  -v "$(pwd):/backup" \
  alpine tar -czf /backup/pg_data_backup.tar.gz -C /source .
`),

          h2('চ্যালেঞ্জ ৫: ক্র্যাশ করা কন্টেইনার ডিবাগিং চেকলিস্ট'),
          p('**সমস্যা:** তুমি `docker run -d --name broken-app -p 8080:8080 myapp:1.0` চালালে, কিন্তু `docker ps`-এ কন্টেইনারটা দেখা যাচ্ছে না এবং ব্রাউজারেও খুলছে না! ধাপে ধাপে কোন ৪টি কমান্ড চালিয়ে তুমি সমস্যা খুঁজে বের করবে?'),
          bash(`
# সমাধান ৫: ৪ ধাপের ডিবাগিং ফ্লো
# ১. বন্ধ হয়ে যাওয়া কন্টেইনারের এক্সিট কোড দেখো (যেমন Exited (1) বা Exited (137) OOM)
docker ps -a --filter "name=broken-app"

# ২. ক্র্যাশের আসল এরর মেসেজ পড়তে লগ চেক করো
docker logs --tail 50 broken-app

# ৩. এনভায়রনমেন্ট ভেরিয়েবল, পোর্ট ও এক্সিট স্ট্যাটাস গভীরভাবে দেখো
docker inspect broken-app --format '{{json .State}}'

# ৪. মূল CMD ওভাররাইড করে শেল চালু করে ভেতরে ফাইল ও কনফিগ পরীক্ষা করো
docker run -it --rm --entrypoint sh myapp:1.0
`),

          puzzle(
            'বোনাস চ্যালেঞ্জ: `Exited (137)` মানে কী?',
            'যদি `docker ps -a`-এ দেখো কোনো কন্টেইনার `Exited (137)` স্ট্যাটাস নিয়ে বন্ধ হয়েছে, তবে `137 = 128 + 9 (SIGKILL)`! বাস্তব প্রোডাকশনে এর ৯০% ক্ষেত্রে কারণ হলো **OOM Killed (Out of Memory)**—অর্থাৎ কন্টেইনারটি তার নির্ধারিত RAM লিমিট ছাড়িয়ে যাওয়ায় Linux কার্নেল তাকে মেরে ফেলেছে। `docker inspect` এর `OOMKilled: true` দেখেই তা নিশ্চিত হওয়া যায়!'
          ),
          tip(
            'এরপর তোমার পরবর্তী পদক্ষেপ কী?',
            'নিজের যেকোনো একটি পুরনো Node.js, Python বা React প্রজেক্ট নাও—তাতে একটি `.dockerignore`, Multi-Stage `Dockerfile` এবং `compose.yaml` যোগ করে Docker Hub-এ পুশ করে ফেলো। এরপর যদি বড় স্কেলে কন্টেইনার অর্কেস্ট্রেশন শিখতে চাও, তবে তোমার পরবর্তী গন্তব্য হবে **Kubernetes (K8s)** এবং **GitHub Actions CI/CD**!'
          ),
        ],
      },
    ],
  },
];

function slugifyHeading(text, index) {
  const clean = text
    .toLowerCase()
    .replace(/[`'"()[\]{}:;.,!?/\\|&*+~^%$#@=<>—–]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 48)
    .replace(/-+$/, '');
  return `sec-${index}-${clean || 'heading'}`;
}

function buildExcerpt(blocks) {
  const text = blocks
    .filter((b) => b.type === 'paragraph')
    .map((b) => b.text)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
  return text.slice(0, 220);
}

function validateBashBlock(code, chapterSlug, blockIndex) {
  const res = spawnSync('bash', ['-n'], {
    input: code,
    encoding: 'utf8',
  });
  if (res.error) {
    throw new Error(`Failed to run bash -n for ${chapterSlug} block #${blockIndex}: ${res.error.message}`);
  }
  if (res.status !== 0) {
    throw new Error(
      `bash -n syntax error in ${chapterSlug} block #${blockIndex}:\n${res.stderr || res.stdout}\n--- CODE ---\n${code}`
    );
  }
}

function main() {
  fs.mkdirSync(CHAPTERS_DIR, { recursive: true });

  const flatChapters = [];
  for (const part of PARTS) {
    for (const ch of part.chapters) {
      flatChapters.push({ part, ch });
    }
  }

  let totalBashBlocks = 0;
  let totalTextBlocks = 0;
  let totalCodeBlocks = 0;
  let totalCallouts = 0;

  const tocParts = [];
  const searchEntries = [];

  let flatIndex = 0;
  for (const part of PARTS) {
    const tocChapters = [];

    for (const ch of part.chapters) {
      const prevSlug = flatIndex > 0 ? flatChapters[flatIndex - 1].ch.slug : null;
      const nextSlug = flatIndex < flatChapters.length - 1 ? flatChapters[flatIndex + 1].ch.slug : null;

      let headingSeq = 0;
      const seenHeadingIds = new Set();
      let codeCount = 0;

      const processedBlocks = ch.blocks.map((block, bIdx) => {
        if (block.type === 'heading') {
          headingSeq += 1;
          let id = slugifyHeading(block.text, headingSeq);
          while (seenHeadingIds.has(id)) {
            id = `${id}-${bIdx}`;
          }
          seenHeadingIds.add(id);
          return { type: 'heading', id, level: block.level, text: block.text };
        }
        if (block.type === 'code') {
          codeCount += 1;
          totalCodeBlocks += 1;
          if (block.language === 'bash') {
            validateBashBlock(block.code, ch.slug, bIdx);
            totalBashBlocks += 1;
          } else if (block.language === 'text') {
            totalTextBlocks += 1;
          }
          return block;
        }
        if (block.type === 'callout') {
          totalCallouts += 1;
          return block;
        }
        return block;
      });

      const pageStart = flatIndex * 5 + 1;
      const pageEnd = pageStart + 4;

      const tocChapter = {
        id: ch.id,
        slug: ch.slug,
        partId: part.id,
        label: ch.label,
        title: ch.title,
        pageStart,
        pageEnd,
        codeCount,
      };
      tocChapters.push(tocChapter);

      const chapterData = {
        ...tocChapter,
        partTitle: part.title,
        prevSlug,
        nextSlug,
        blocks: processedBlocks,
      };

      fs.writeFileSync(
        path.join(CHAPTERS_DIR, `${ch.slug}.json`),
        JSON.stringify(chapterData, null, 2) + '\n',
        'utf8'
      );

      searchEntries.push({
        courseId: COURSE_META.id,
        courseShortLabel: COURSE_META.shortLabel,
        slug: ch.slug,
        partTitle: part.title,
        label: ch.label,
        title: ch.title,
        headings: processedBlocks.filter((b) => b.type === 'heading').map((b) => b.text),
        excerpt: buildExcerpt(processedBlocks),
      });

      flatIndex += 1;
    }

    tocParts.push({
      id: part.id,
      number: part.number,
      title: part.title,
      summary: part.summary,
      chapters: tocChapters,
    });
  }

  const tocData = {
    bookTitle: COURSE_META.title,
    subtitle: COURSE_META.subtitle,
    author: COURSE_META.author,
    totalChapters: flatChapters.length,
    parts: tocParts,
  };

  fs.writeFileSync(
    path.join(COURSE_DIR, 'toc.json'),
    JSON.stringify(tocData, null, 2) + '\n',
    'utf8'
  );

  // Update public/data/courses.json idempotently (docker right after networking)
  const coursesPath = path.join(DATA_DIR, 'courses.json');
  const coursesManifest = JSON.parse(fs.readFileSync(coursesPath, 'utf8'));
  const filteredCourses = coursesManifest.courses.filter((c) => c.id !== 'docker');
  const netIndex = filteredCourses.findIndex((c) => c.id === 'networking');
  const insertAt = netIndex >= 0 ? netIndex + 1 : 0;
  filteredCourses.splice(insertAt, 0, {
    ...COURSE_META,
    totalChapters: flatChapters.length,
    totalParts: tocParts.length,
  });
  coursesManifest.courses = filteredCourses;
  fs.writeFileSync(coursesPath, JSON.stringify(coursesManifest, null, 2) + '\n', 'utf8');

  // Update public/data/search-index.json idempotently (insert docker entries right after networking entries)
  const searchPath = path.join(DATA_DIR, 'search-index.json');
  const existingIndex = JSON.parse(fs.readFileSync(searchPath, 'utf8'));
  const withoutDocker = existingIndex.filter((e) => e.courseId !== 'docker');
  let lastNetIdx = -1;
  for (let i = 0; i < withoutDocker.length; i++) {
    if (withoutDocker[i].courseId === 'networking') lastNetIdx = i;
  }
  const searchInsertAt = lastNetIdx >= 0 ? lastNetIdx + 1 : 0;
  withoutDocker.splice(searchInsertAt, 0, ...searchEntries);
  fs.writeFileSync(searchPath, JSON.stringify(withoutDocker, null, 2) + '\n', 'utf8');

  console.log(
    `Built Docker course: ${tocParts.length} parts, ${flatChapters.length} chapters, ` +
      `${totalBashBlocks} bash CLI blocks, ${totalTextBlocks} text/Dockerfile/YAML blocks ` +
      `(${totalCodeBlocks} total code blocks), ${totalCallouts} callouts — all bash -n checks passed.`
  );
  console.log(
    `Updated courses.json (${coursesManifest.courses.length} courses) and search-index.json (${withoutDocker.length} entries).`
  );
}

main();
