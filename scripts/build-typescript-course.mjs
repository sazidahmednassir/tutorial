import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { transform } from 'sucrase';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT_DIR, 'public/data');
const COURSE_DIR = path.join(DATA_DIR, 'courses/typescript');
const CHAPTERS_DIR = path.join(COURSE_DIR, 'chapters');

const COURSE_META = {
  id: 'typescript',
  shortLabel: 'TypeScript',
  title: 'জাদুর শহর TypeScript',
  subtitle: 'JavaScript-এর ওপর টাইপের বর্ম — W3Schools গাইড বাংলায়',
  author: 'W3Schools-ভিত্তিক বাংলা টিউটোরিয়াল',
  icon: '🔷',
  hasRunnableJs: true,
  totalChapters: 20,
  totalParts: 4,
};

// Block builders
const h2 = (text) => ({ type: 'heading', level: 2, text });
const h3 = (text) => ({ type: 'heading', level: 3, text });
const p = (text) => ({ type: 'paragraph', text });
const ts = (code) => ({ type: 'code', code: code.trim(), language: 'typescript', runtime: 'both' });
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
    title: 'শুরু করা',
    summary: 'TypeScript পরিচিতি, ইনস্টলেশন ও tsconfig.json সেটআপ',
    chapters: [
      {
        id: 'ch-01',
        slug: 'ch-01',
        label: 'অধ্যায় ১',
        title: 'TypeScript পরিচিতি (Introduction)',
        blocks: [
          p('তুমি যদি আগে JavaScript শিখে থাকো, তবে জানো JavaScript কতটা স্বাধীন আর মজার ভাষা। কিন্তু প্রজেক্ট যখন বড় হতে শুরু করে, তখন সেই স্বাধীনতাই অনেক সময় বড় বিপদ ডেকে আনে। একটা ভ্যারিয়েবলে `number` রাখার কথা ছিল, ভুলে `string` ঢুকে গেল—অথবা কোনো অবজেক্টের নামের বানান ভুল হলো (`user.nmae`)—JavaScript কোড লেখার সময় কিচ্ছু বলবে না, সরাসরি ব্রাউজারে গিয়ে ক্র্যাশ করবে!'),
          p('ঠিক এই সমস্যার সমাধান নিয়ে এসেছে TypeScript। একে বলতে পারো JavaScript-এর ওপর পরানো এক অদৃশ্য টাইপের বর্ম (Type Armor), যে কোড চালানোর আগেই তোমার সব ভুল ধরে দেয়।'),

          h2('১.১ TypeScript আসলে কী?'),
          p('TypeScript হলো Microsoft-এর তৈরি একটি ওপেন-সোর্স প্রোগ্রামিং ভাষা, যা JavaScript-এর একটি সিনট্যাক্টিক সুপারসেট (Syntactic Superset)। সহজ ভাষায়, যেকোনো বৈধ JavaScript কোডই বৈধ TypeScript কোড—শুধু এর সাথে যোগ হয়েছে স্ট্যাটিক টাইপিং (Static Typing)।'),
          list([
            'TypeScript-এ আমরা ভ্যারিয়েবল, ফাংশন প্যারামিটার, রিটার্ন ভ্যালু এবং অবজেক্টের নির্দিষ্ট টাইপ বলে দিতে পারি।',
            'ব্রাউজার বা Node.js সরাসরি TypeScript বোঝে না; তাই TypeScript কম্পাইলার (`tsc`) আমাদের `.ts` ফাইলকে সাধারণ `.js` ফাইলে রূপান্তর (transpile) করে দেয়।',
            'রানটাইমে কোনো অতিরিক্ত ওজন থাকে না—কম্পাইল হওয়ার পর সব টাইপ অ্যানোটেশন মুছে গিয়ে ঝকঝকে JavaScript তৈরি হয়।',
          ]),

          h2('১.২ JavaScript থাকতে TypeScript কেন শিখবে?'),
          p('ছোট স্ক্রিপ্টে JavaScript দারুণ, কিন্তু মাঝারি বা বড় ওয়েব অ্যাপে (React, Next.js, Angular, Node.js ব্যাকএন্ড) TypeScript এখন ইন্ডাস্ট্রি স্ট্যান্ডার্ড। নিচের টেবিলটি দেখলে পার্থক্যটা পরিষ্কার হবে:'),
          table(
            ['বৈশিষ্ট্য', 'JavaScript', 'TypeScript'],
            [
              ['টাইপ চেকিং', 'ডায়নামিক (রানটাইমে ধরা পড়ে)', 'স্ট্যাটিক (কোড লেখার সময়েই ধরা পড়ে)'],
              ['এডিটর অটোকমপ্লিট', 'সীমিত', 'অসাধারণ IntelliSense ও অটো-সাজেশন'],
              ['রিফ্যাক্টরিং', 'বড় কোডবেসে ঝুঁকিপূর্ণ', 'নিরাপদ—নাম বা টাইপ বদলালে সব জায়গায় সতর্ক করে'],
              ['কম্পাইলেশন', 'দরকার নেই, সরাসরি চলে', '`tsc` বা বান্ডলার দিয়ে JS-এ কম্পাইল হয়'],
              ['টিমওয়ার্ক', 'ডকুমেন্টেশন ছাড়া বোঝা কঠিন', 'টাইপ নিজেই জীবন্ত ডকুমেন্টেশন হিসেবে কাজ করে'],
            ]
          ),

          h2('১.৩ প্রথম TypeScript কোড'),
          p('নিচের উদাহরণটি দেখো। এখানে আমরা `name` কে `string` এবং `age` কে `number` হিসেবে নির্ধারণ করে দিয়েছি। নিচের "নিজে চালিয়ে দেখো" বাটনে ক্লিক করে এখনই রান করে দেখো!'),
          ts(`
const studentName: string = "রাফি";
const age: number = 22;
const isEnrolled: boolean = true;

function greet(name: string, years: number): string {
  return \`স্বাগতম \${name}! তোমার বয়স \${years} বছর।\`;
}

console.log(greet(studentName, age));
console.log("কোর্সে ভর্তি:", isEnrolled);
`),

          h2('১.৪ TypeScript কীভাবে JavaScript-এ কম্পাইল হয়?'),
          p('যখন তুমি `.ts` ফাইলে কোড লেখো, TypeScript কম্পাইলার (`tsc`) দুটি কাজ করে:'),
          list([
            'প্রথমে সে পুরো কোডের টাইপ চেক করে দেখে কোথাও ভুল টাইপের মান বসানো হয়েছে কিনা।',
            'সব ঠিক থাকলে, সব `: string`, `: number`, `interface` ইত্যাদি মুছে দিয়ে নিখুঁত JavaScript তৈরি করে, যা যেকোনো ব্রাউজার বা Node.js-এ চলে।',
          ], true),

          tip(
            'ধীরে ধীরে শেখা যায়',
            'TypeScript-এ একদিনেই সব জটিল টাইপ শিখতে হয় না। তুমি সাধারণ JavaScript দিয়ে শুরু করে ধীরে ধীরে ভ্যারিয়েবল ও ফাংশনে টাইপ যোগ করতে পারো।'
          ),
          trap(
            'রানটাইমে টাইপ থাকে না',
            'মনে রেখো, TypeScript-এর টাইপ চেকিং শুধু কম্পাইল টাইমে কাজ করে। API থেকে আসা অজানা JSON ডেটা রানটাইমে ভুল ফরম্যাটে এলে TypeScript একা তা আটকাতে পারবে না—সেজন্য রানটাইম ভ্যালিডেশনও জানতে হবে।'
          ),
        ],
      },
      {
        id: 'ch-02',
        slug: 'ch-02',
        label: 'অধ্যায় ২',
        title: 'শুরু করো ও সেটআপ (Get Started & tsconfig.json)',
        blocks: [
          p('এই ওয়েবসাইটে তুমি ব্রাউজারেই সরাসরি TypeScript কোড চালিয়ে দেখতে পারবে। তবে নিজের কম্পিউটারে আসল প্রজেক্ট বানাতে হলে TypeScript কম্পাইলার (`tsc`) ইনস্টল এবং কনফিগার করা জানতে হবে। চলো ধাপে ধাপে সেটআপ শিখে নিই।'),

          h2('২.১ TypeScript ইনস্টল করা'),
          p('TypeScript ইনস্টল করার আগে তোমার কম্পিউটারে Node.js ও `npm` থাকতে হবে। এরপর টার্মিনালে নিচের কমান্ড দিয়ে গ্লোবালি অথবা প্রজেক্টের ভেতরে লোকালি TypeScript ইনস্টল করতে পারো:'),
          bash(`
# গ্লোবালি ইনস্টল করতে (যেকোনো ফোল্ডার থেকে tsc চালানো যাবে)
npm install -g typescript

# ইনস্টল হয়েছে কিনা এবং ভার্সন চেক করতে
tsc --version

# অথবা নির্দিষ্ট প্রজেক্টে devDependency হিসেবে ইনস্টল করতে
npm init -y
npm install typescript --save-dev
`),

          h2('২.২ tsconfig.json তৈরি ও গুরুত্বপূর্ণ অপশন'),
          p('প্রতিটি TypeScript প্রজেক্টের মূল কনফিগারেশন ফাইল হলো `tsconfig.json`। এই ফাইলটি কম্পাইলারকে বলে দেয় কোন ফাইলগুলো কম্পাইল হবে, কোন JavaScript ভার্সন তৈরি হবে এবং কতটা কড়াভাবে (strict) টাইপ চেক করা হবে।'),
          bash(`
# ডিফল্ট tsconfig.json তৈরি করতে
npx tsc --init
`),
          p('একটি আধুনিক ও পরিচ্ছন্ন `tsconfig.json` দেখতে সাধারণত এরকম হয়:'),
          textCode(`
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "rootDir": "./src",
    "outDir": "./dist",
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "esModuleInterop": true,
    "skipLibCheck": true
  },
  "include": ["src/**/*"]
}
`),
          table(
            ['অপশন', 'কাজ কী?'],
            [
              ['`target`', 'কম্পাইল হয়ে কোন ভার্সনের JavaScript (`ES6`, `ES2020`, `ES2022`) তৈরি হবে তা নির্ধারণ করে।'],
              ['`rootDir` ও `outDir`', 'কোথায় `.ts` ফাইল থাকবে (`./src`) এবং কম্পাইলড `.js` ফাইল কোথায় জমা হবে (`./dist`)।'],
              ['`strict`', '`true` রাখলে TypeScript-এর সব কঠোর টাইপ চেকিং নিয়ম চালু হয়—সবসময় এটি অন রাখা ভালো!'],
              ['`noEmitOnError`', '`true` করলে কোডে কোনো টাইপ এরর থাকলে `.js` ফাইল তৈরি হবে না।'],
            ]
          ),

          h2('২.৩ প্রথম ফাইল কম্পাইল ও রান করার ওয়ার্কফ্লো'),
          p('ধরো `src/app.ts` ফাইলে তুমি কিছু TypeScript কোড লিখলে। এখন টার্মিনালে `npx tsc` চালালেই `dist/app.js` তৈরি হয়ে যাবে, আর `node dist/app.js` দিয়ে সেটি রান করতে পারবে।'),
          bash(`
# পুরো প্রজেক্ট কম্পাইল করতে
npx tsc

# ফাইল সেভ করলেই অটো-কম্পাইল (Watch Mode)
npx tsc --watch

# কম্পাইল করা JavaScript ফাইল চালাতে
node dist/app.js
`),

          h2('২.৪ একটা কাজের উদাহরণ চালিয়ে দেখো'),
          p('নিচের TypeScript কোডটি একটি সিম্পল বিল ক্যালকুলেটর। `strict` মোডে প্রতিটি প্যারামিটার ও রিটার্ন টাইপ স্পষ্ট করে দেওয়া হয়েছে:'),
          ts(`
function calculateTotal(price: number, quantity: number, vatRate: number): number {
  const subtotal: number = price * quantity;
  const vat: number = subtotal * vatRate;
  return subtotal + vat;
}

const totalBill: number = calculateTotal(250, 3, 0.15);
console.log("মোট বিল (ভ্যাটসহ):", totalBill, "টাকা");
`),

          tip(
            'VS Code-এ বিল্ট-ইন সাপোর্ট',
            'VS Code নিজেই TypeScript দিয়ে তৈরি! তাই কোনো এক্সটেনশন ছাড়াই `.ts` ফাইল খুললে লাল দাগ, সাজেশন এবং হোভার টাইপ ইনফো পেয়ে যাবে।'
          ),
          trap(
            '`strict: false` রাখলে আসল সুবিধা হারাবে',
            'শুরুতে অনেকেই এরর এড়াতে `tsconfig.json`-এ `strict: false` করে দেয়। এতে TypeScript-এর অর্ধেক শক্তিই নষ্ট হয়ে যায়। প্রথম দিন থেকেই `strict: true` অভ্যাস করো।'
          ),
        ],
      },
    ],
  },
  {
    id: 'part-2',
    number: '২',
    title: 'মূল টাইপসমূহ',
    summary: 'সহজ ও বিশেষ টাইপ, অ্যারে, টাপল, অবজেক্ট, ইনাম, ইন্টারফেস ও ইউনিয়ন',
    chapters: [
      {
        id: 'ch-03',
        slug: 'ch-03',
        label: 'অধ্যায় ৩',
        title: 'সহজ টাইপসমূহ (Simple Types)',
        blocks: [
          p('JavaScript-এর মূল তিনটি প্রিমিটিভ ডেটা টাইপই TypeScript-এর সবচেয়ে বেশি ব্যবহৃত সহজ টাইপ: `boolean`, `number` এবং `string`। এগুলো ছাড়াও আধুনিক JS-এ `bigint` ও `symbol` আছে।'),

          h2('৩.১ প্রধান তিনটি সহজ টাইপ'),
          table(
            ['টাইপ', 'কী ধরনের মান রাখে', 'উদাহরণ'],
            [
              ['`string`', 'টেক্সট বা অক্ষরের সমষ্টি', `\`"ঢাকা"\`, \`'বাংলা'\`, \`\\\`হ্যালো\\\``],
              ['`number`', 'পূর্ণসংখ্যা ও দশমিক উভয়ই', '`42`, `3.14`, `-10`, `0xff`'],
              ['`boolean`', 'সত্য বা মিথ্যা মান', '`true`, `false`'],
            ]
          ),

          h2('৩.২ Explicit Type বনাম Implicit Type (Type Inference)'),
          p('TypeScript-এ ভ্যারিয়েবলে টাইপ দেওয়ার দুটি উপায় আছে:'),
          list([
            'Explicit (স্পষ্টভাবে লেখা): কোলন (`:`) দিয়ে তুমি নিজেই টাইপ লিখে দেবে, যেমন `let city: string = "চট্টগ্রাম";`।',
            'Implicit (অনুমান বা Type Inference): তুমি টাইপ না লিখলেও, প্রথম মানটি দেখেই TypeScript নিজেই টাইপ বুঝে নেবে, যেমন `let city = "চট্টগ্রাম";`—এখানে TypeScript বুঝে নিয়েছে `city` একটি `string`।',
          ]),
          ts(`
// Explicit টাইপ অ্যানোটেশন
let firstName: string = "তানভীর";
let score: number = 95.5;
let isPassed: boolean = true;

// Implicit টাইপ (TypeScript নিজেই অনুমান করে)
let courseName = "TypeScript"; // string হিসেবে ধরে নেবে
let totalLessons = 20;         // number হিসেবে ধরে নেবে
let isFree = true;             // boolean হিসেবে ধরে নেবে

console.log(firstName, "পেয়েছে:", score, "| পাস:", isPassed);
console.log(courseName, "কোর্সে অধ্যায়:", totalLessons, "| ফ্রি:", isFree);
`),

          h2('৩.৩ টাইপ না মিললে কী হয়?'),
          p('একবার কোনো ভ্যারিয়েবলের টাইপ `string` হয়ে গেলে (Explicit হোক বা Implicit), পরে তাতে `number` বা `boolean` বসাতে গেলে TypeScript সাথে সাথে কম্পাইল এরর দেবে!'),
          ts(`
let username: string = "নাদিয়া";
username = "নাদিয়া ইসলাম"; // ঠিক আছে, কারণ এটিও string

// নিচের লাইনটি আনকমেন্ট করলে tsc এরর দেবে:
// Type 'number' is not assignable to type 'string'.
// username = 12345;

let points = 100;
points = points + 50; // ঠিক আছে, number
// points = "একশো"; // এরর!

console.log("ইউজার:", username, "| পয়েন্ট:", points);
`),

          tip(
            'কখন Explicit লিখবে আর কখন Inference?',
            'ভ্যারিয়েবল ডিক্লেয়ার করার সাথে সাথেই মান বসিয়ে দিলে TypeScript-এর Inference-এর ওপর ভরসা করো—কোড পরিষ্কার থাকে। আর যখন মান পরে বসাবে (`let result: number;`) বা ফাংশনের প্যারামিটার লিখবে, তখন অবশ্যই Explicit টাইপ দাও।'
          ),
          trap(
            '`String` নয়, `string` লেখো!',
            'TypeScript-এ প্রিমিটিভ টাইপ সবসময় ছোট হাতের অক্ষরে লিখতে হয়: `string`, `number`, `boolean`। বড় হাতের `String`, `Number`, `Boolean` হলো JavaScript-এর অবজেক্ট র‍্যাপার, যেগুলো টাইপ হিসেবে ব্যবহার করা উচিত নয়।'
          ),
        ],
      },
      {
        id: 'ch-04',
        slug: 'ch-04',
        label: 'অধ্যায় ৪',
        title: 'বিশেষ টাইপসমূহ (Special Types)',
        blocks: [
          p('সহজ টাইপগুলো ছাড়াও TypeScript-এ কিছু বিশেষ টাইপ আছে—`any`, `unknown`, `never`, `undefined` এবং `null`। এগুলো ঠিকমতো না বুঝলে কোডে লুকানো বাগ থেকে যেতে পারে।'),

          h2('৪.১ `any` — টাইপ চেকিং বন্ধ করার সুইচ'),
          p('কোনো ভ্যারিয়েবলের টাইপ `any` দিলে TypeScript সেটির ওপর সব ধরনের টাইপ চেকিং বন্ধ করে দেয়। তখন তাতে `string`, `number`, অবজেক্ট—যা খুশি রাখা যায়।'),
          ts(`
let flexible: any = "হ্যালো";
console.log("প্রথমে:", flexible);

flexible = 404;
console.log("পরে সংখ্যা:", flexible);

flexible = { city: "সিলেট" };
console.log("এখন অবজেক্ট:", flexible);
`),
          trap(
            '`any` হলো TypeScript-এর সবচেয়ে বড় ফাঁদ',
            'কথাই আছে—যেখানে `any` ঢোকে, সেখানে TypeScript মারা যায়! `any` ব্যবহার করলে অটোকমপ্লিট বন্ধ হয়ে যায় এবং ভুল মেথড কল করলেও কম্পাইলার ধরতে পারে না। একান্ত বাধ্য না হলে `any` এড়িয়ে চলো।'
          ),

          h2('৪.২ `unknown` — `any`-এর নিরাপদ বিকল্প'),
          p('যখন তুমি জানো না কী টাইপের ডেটা আসবে (যেমন ইউজার ইনপুট বা বাইরের API রেসপন্স), তখন `any`-এর বদলে `unknown` ব্যবহার করো। `unknown` টাইপের ভ্যারিয়েবলে যেকোনো মান রাখা যায়, কিন্তু সেটি ব্যবহার করার আগে `typeof` বা টাইপ গার্ড দিয়ে নিশ্চিত হতে হয়!'),
          ts(`
let apiData: unknown = "জাদুর শহর TypeScript";

// সরাসরি apiData.toUpperCase() কল করলে TypeScript এরর দেবে!
// আগে টাইপ চেক (Type Narrowing) করতে হবে:
if (typeof apiData === "string") {
  console.log("বড় হাতের অক্ষরে:", apiData.toUpperCase());
  console.log("দৈর্ঘ্য:", apiData.length);
}

apiData = 42;
if (typeof apiData === "number") {
  console.log("দ্বিগুণ মান:", apiData * 2);
}
`),

          h2('৪.৩ `never`, `undefined` এবং `null`'),
          p('এই তিনটি টাইপ বিশেষ পরিস্থিতিতে ব্যবহৃত হয়:'),
          list([
            '`never`: এমন মান বোঝায় যা কখনোই ঘটবে না। যেমন কোনো ফাংশন সবসময় `Error` থ্রো করলে বা অসীম লুপে চললে তার রিটার্ন টাইপ হয় `never`।',
            '`undefined` ও `null`: JavaScript-এর মতোই এদের নিজস্ব টাইপ আছে (`undefined` ও `null`)। `strictNullChecks: true` থাকলে এগুলো সাধারণ `string` বা `number`-এ বসানো যায় না।',
          ]),
          ts(`
function failWithError(message: string): never {
  throw new Error(message);
}

let nothingYet: undefined = undefined;
let emptyBox: null = null;

console.log("nothingYet:", nothingYet, "| emptyBox:", emptyBox);

try {
  failWithError("অপ্রত্যাশিত সমস্যা ঘটেছে!");
} catch (err) {
  if (err instanceof Error) {
    console.log("ক্যাচ করা এরর:", err.message);
  }
}
`),

          table(
            ['বিশেষ টাইপ', 'নিরাপদ?', 'কখন ব্যবহার করবে'],
            [
              ['`any`', 'না (বিপজ্জনক)', 'পুরোনো JS কোড মাইগ্রেট করার সময় সাময়িকভাবে'],
              ['`unknown`', 'হ্যাঁ (নিরাপদ)', 'যখন ডেটার ধরন আগে থেকে জানা নেই (যেমন JSON.parse)'],
              ['`never`', 'হ্যাঁ', 'যে ফাংশন কখনো রিটার্ন করে না বা অসম্ভব কেস ধরতে'],
              ['`undefined` / `null`', 'হ্যাঁ (Union-এর সাথে)', 'মান অনুপস্থিত বা খালি বোঝাতে'],
            ]
          ),
        ],
      },
      {
        id: 'ch-05',
        slug: 'ch-05',
        label: 'অধ্যায় ৫',
        title: 'অ্যারে (Arrays ও readonly)',
        blocks: [
          p('JavaScript-এ একটা অ্যারের ভেতর সংখ্যা, স্ট্রিং, অবজেক্ট—সব মিলিয়ে জগাখিচুড়ি রাখা যেত। TypeScript-এ আমরা অ্যারের প্রতিটি উপাদানের নির্দিষ্ট টাইপ বেঁধে দিতে পারি, যাতে ভুল ডেটা ঢুকতে না পারে।'),

          h2('৫.১ টাইপড অ্যারে লেখার দুটি উপায়'),
          p('TypeScript-এ অ্যারে টাইপ লেখার দুটি জনপ্রিয় সিনট্যাক্স আছে: `type[]` (সবচেয়ে বেশি ব্যবহৃত) এবং জেনেরিক `Array<type>`। দুটোর কাজ হুবহু এক।'),
          ts(`
const fruits: string[] = ["আম", "জাম", "কাঁঠাল"];
fruits.push("লিচু");
// fruits.push(100); // এরর! string অ্যারেতে number ঢোকানো যাবে না

const marks: Array<number> = [85, 92, 78, 96];
const total = marks.reduce((sum, m) => sum + m, 0);

console.log("ফলসমূহ:", fruits);
console.log("মোট নম্বর:", total, "| গড়:", total / marks.length);
`),

          h2('৫.২ `readonly` অ্যারে — পরিবর্তন নিষিদ্ধ!'),
          p('কখনো কখনো তুমি চাও কোনো অ্যারে তৈরি হওয়ার পর কেউ যেন তাতে `.push()`, `.pop()` বা ইনডেক্স ধরে মান বদলাতে না পারে। তখন `readonly` কীওয়ার্ড ব্যবহার করতে হয়।'),
          ts(`
const days: readonly string[] = ["শনি", "রবি", "সোম", "মঙ্গল"];

// নিচের দুটি লাইনই কম্পাইল এরর দেবে:
// days.push("বুধ");
// days[0] = "শুক্র";

// তবে পড়া বা নতুন অ্যারে বানানো (map/filter) সম্পূর্ণ বৈধ!
const numberedDays = days.map((day, idx) => \`\${idx + 1}. \${day}বার\`);
console.log(numberedDays.join(" | "));
`),

          h2('৫.৩ অ্যারেতে Type Inference'),
          p('তুমি যদি প্রাথমিক মান দিয়ে অ্যারে তৈরি করো, TypeScript নিজেই অ্যারের টাইপ অনুমান করে নেয়। যেমন `[10, 20, 30]` দেখলেই সে এটিকে `number[]` ধরে নেবে।'),
          ts(`
const numbers = [10, 20, 30]; // TypeScript ধরে নেয়: number[]
numbers.push(40);
// numbers.push("৫০"); // এরর!

const firstNum = numbers[0]; // inferred type: number
console.log("প্রথম সংখ্যা:", firstNum, "| সব সংখ্যা:", numbers);
`),

          tip(
            'খালি অ্যারেতে সবসময় টাইপ দাও',
            '`const items = [];` লিখলে TypeScript বুঝতে পারে না এতে কী থাকবে, তাই `any[]` ধরে নেয়। খালি অ্যারে বানালে সবসময় `const items: string[] = [];` এভাবে টাইপ বলে দাও।'
          ),
          puzzle(
            'একটি `readonly` অ্যারে থেকে নতুন উপাদানসহ অ্যারে বানাবে কীভাবে?',
            'সরাসরি `push` করা না গেলেও স্প্রেড অপারেটর ব্যবহার করে নতুন অ্যারে বানানো যায়: `const updated = [...days, "বুধ"];`—এতে মূল `days` অ্যারে অক্ষত থাকে!'
          ),
        ],
      },
      {
        id: 'ch-06',
        slug: 'ch-06',
        label: 'অধ্যায় ৬',
        title: 'টাপল (Tuples ও Named Tuples)',
        blocks: [
          p('সাধারণ অ্যারেতে যত খুশি উপাদান রাখা যায়। কিন্তু কখনো কখনো আমাদের এমন অ্যারে দরকার হয় যার দৈর্ঘ্য (length) নির্দিষ্ট এবং প্রতিটি পজিশনে কোন টাইপ থাকবে তা আগে থেকেই ঠিক করা। TypeScript-এ এর নাম টাপল (Tuple)।'),

          h2('৬.১ টাপল কীভাবে তৈরি করে?'),
          p('টাপল লিখতে হয় স্কয়ার ব্র্যাকেটের ভেতর প্রতিটি ইনডেক্সের টাইপ ক্রমানুসারে বসিয়ে। ক্রম (order) না মিললে TypeScript এরর দেয়।'),
          ts(`
// ঠিক ৩টি উপাদান: প্রথমটি number, দ্বিতীয়টি boolean, তৃতীয়টি string
let userRecord: [number, boolean, string];
userRecord = [101, true, "সাব্বির"];

// ভুল ক্রমে বসালে এরর হবে:
// userRecord = [true, 101, "সাব্বির"];

console.log("আইডি:", userRecord[0]);
console.log("সক্রিয়:", userRecord[1]);
console.log("নাম:", userRecord[2]);
`),

          h2('৬.২ `readonly` টাপল — গোপন `.push()` ফাঁদ আটকানো'),
          p('টাপলের একটা অদ্ভুত দিক হলো: সাধারণ টাপলে শুরুতে দৈর্ঘ্য চেক করলেও, পরে `.push()` দিয়ে নতুন মান ঢোকালে TypeScript বাধা দেয় না! তাই বাস্তব প্রজেক্টে টাপলের সাথে `readonly` ব্যবহার করা সবচেয়ে ভালো অভ্যাস।'),
          ts(`
const rgbColor: readonly [number, number, number] = [255, 128, 0];
// rgbColor.push(100); // এরর! readonly টাপলে push করা যায় না

console.log(\`RGB রং: rgb(\${rgbColor[0]}, \${rgbColor[1]}, \${rgbColor[2]})\`);
`),

          h2('৬.৩ Named Tuples ও Destructuring'),
          p('শুধু `[number, number]` দেখলে বোঝা যায় না কোনটা X আর কোনটা Y। তাই TypeScript-এ টাপলের প্রতিটি উপাদানের নাম দেওয়া যায়—একে Named Tuple বলে। আর সাধারণ অ্যারের মতোই টাপল Destructure করা যায়!'),
          ts(`
// Named Tuple: কোড পড়লেই বোঝা যায় কোন মান কী বোঝাচ্ছে
const point: readonly [x: number, y: number] = [55.2, 41.3];

// Destructuring
const [posX, posY] = point;
console.log(\`স্থানাঙ্ক -> X: \${posX}, Y: \${posY}\`);

// ফাংশন থেকে একাধিক মান রিটার্ন করতে টাপল দারুণ কাজের
function getMinMax(nums: number[]): [min: number, max: number] {
  return [Math.min(...nums), Math.max(...nums)];
}

const [lowest, highest] = getMinMax([12, 45, 7, 89, 23]);
console.log(\`সর্বনিম্ন: \${lowest}, সর্বোচ্চ: \${highest}\`);
`),

          tip(
            'React-এর `useState` কিন্তু টাপল!',
            'React-এ `const [count, setCount] = useState(0)` লেখার সময় যে `[value, setter]` পাও, সেটিই বাস্তব জীবনে টাপলের সবচেয়ে বিখ্যাত উদাহরণ।'
          ),
          trap(
            'টাপলে `readonly` না দিলে `.push()` ঢুকে যেতে পারে',
            'টাপলের দৈর্ঘ্য সত্যিই স্থির রাখতে চাইলে সবসময় `readonly [string, number]` এভাবে `readonly` জুড়ে দাও।'
          ),
        ],
      },
      {
        id: 'ch-07',
        slug: 'ch-07',
        label: 'অধ্যায় ৭',
        title: 'অবজেক্ট টাইপ (Object Types)',
        blocks: [
          p('বাস্তব প্রজেক্টে আমাদের বেশিরভাগ ডেটাই থাকে অবজেক্টের ভেতর—যেমন একজন ইউজার, একটি প্রোডাক্ট বা একটি অর্ডার। TypeScript-এ অবজেক্টের প্রতিটি প্রপার্টির নাম ও টাইপ সুনির্দিষ্টভাবে বলে দেওয়া যায়।'),

          h2('৭.১ ইনলাইন অবজেক্ট টাইপ'),
          p('অবজেক্ট ভ্যারিয়েবল লেখার সময় সরাসরি `{ key: type }` আকারে তার গঠন (shape) বলে দেওয়া যায়। কোনো প্রয়োজনীয় প্রপার্টি বাদ পড়লে বা ভুল টাইপ দিলে TypeScript সাথে সাথে ধরে ফেলবে।'),
          ts(`
const car: { brand: string; model: string; year: number } = {
  brand: "Toyota",
  model: "Corolla",
  year: 2022,
};

console.log(\`\${car.brand} \${car.model} (\${car.year})\`);
`),

          h2('৭.২ ঐচ্ছিক প্রপার্টি (Optional Properties `?`)'),
          p('সব অবজেক্টে সব প্রপার্টি সবসময় নাও থাকতে পারে। যে প্রপার্টি থাকলেও চলে, না থাকলেও চলে, তার নামের শেষে প্রশ্নবোধক চিহ্ন (`?`) বসিয়ে দিতে হয়।'),
          ts(`
const product: { name: string; price: number; discount?: number } = {
  name: "যান্ত্রিক কীবোর্ড",
  price: 4500,
};

console.log("পণ্য:", product.name, "| দাম:", product.price);
console.log("ছাড়:", product.discount ?? "কোনো ছাড় নেই");

product.discount = 500;
console.log("ছাড়ের পর দাম:", product.price - product.discount);
`),

          h2('৭.৩ ইনডেক্স সিগনেচার (Index Signatures)'),
          p('ধরো তুমি এমন একটা অবজেক্ট বানাচ্ছো যেখানে প্রপার্টির নামগুলো আগে থেকে জানা নেই (যেমন বিভিন্ন শিক্ষার্থীর নাম ও তাদের নম্বর), কিন্তু তুমি জানো সব কী হবে `string` এবং সব মান হবে `number`। তখন Index Signature `[index: string]: number` ব্যবহার করতে হয়।'),
          ts(`
const studentScores: { [studentName: string]: number } = {};
studentScores["আরিফ"] = 88;
studentScores["মেহজাবিন"] = 95;
studentScores["কামাল"] = 79;
// studentScores["রহিম"] = "নব্বই"; // এরর! মান অবশ্যই number হতে হবে

for (const name in studentScores) {
  console.log(\`\${name}: \${studentScores[name]} নম্বর\`);
}
`),

          tip(
            'একই অবজেক্ট টাইপ বারবার লাগলে?',
            'একই অবজেক্টের গঠন যদি একাধিক জায়গায় দরকার হয়, তবে ইনলাইন না লিখে `interface` বা `type` বানিয়ে নাও—যা আমরা অধ্যায় ৯-এ বিস্তারিত শিখব।'
          ),
          trap(
            'Optional প্রপার্টির মান `undefined` হতে পারে',
            '`discount?: number` মানে এর টাইপ আসলে `number | undefined`। তাই এটি দিয়ে যোগ-বিয়োগ করার আগে চেক করে নেওয়া (`if (product.discount !== undefined)`) অথবা `??` ব্যবহার করা জরুরি।'
          ),
        ],
      },
      {
        id: 'ch-08',
        slug: 'ch-08',
        label: 'অধ্যায় ৮',
        title: 'ইনাম (Enums)',
        blocks: [
          p('অনেক সময় আমাদের প্রোগ্রামে নির্দিষ্ট কিছু স্থির মানের (constants) সেট থাকে—যেমন চারটি দিক (North, East, South, West), অর্ডারের অবস্থা (Pending, Shipped, Delivered) বা HTTP স্ট্যাটাস কোড। এগুলোকে সুন্দরভাবে গুছিয়ে রাখার জন্য TypeScript-এ আছে `enum`।'),

          h2('৮.১ নিউমেরিক ইনাম (Numeric Enums)'),
          p('কোনো মান না দিলে TypeScript-এর নিউমেরিক ইনাম স্বয়ংক্রিয়ভাবে `0` থেকে শুরু করে `1` করে বাড়তে থাকে। আবার প্রথমটির মান বলে দিলে (যেমন `1` বা `200`) পরেরগুলো সেখান থেকেই গুনতে শুরু করে।'),
          ts(`
enum Direction {
  North, // 0
  East,  // 1
  South, // 2
  West,  // 3
}

let currentHeading: Direction = Direction.East;
console.log("East-এর মান:", currentHeading);

// কাস্টম শুরু মান (Initialized Numeric Enum)
enum StatusCode {
  NotFound = 404,
  Success = 200,
  Accepted = 202,
  BadRequest = 400,
}

console.log("সফল কোড:", StatusCode.Success);
console.log("পাওয়া যায়নি:", StatusCode.NotFound);
`),

          h2('৮.২ স্ট্রিং ইনাম (String Enums)'),
          p('নিউমেরিক ইনামের চেয়ে স্ট্রিং ইনাম ডিবাগ করা অনেক সহজ, কারণ `console.log` করলে `0` বা `1`-এর বদলে অর্থবহ টেক্সট দেখা যায়।'),
          ts(`
enum OrderStatus {
  Pending = "PENDING",
  Processing = "PROCESSING",
  Shipped = "SHIPPED",
  Delivered = "DELIVERED",
}

function printOrderMessage(status: OrderStatus): void {
  if (status === OrderStatus.Delivered) {
    console.log("অর্ডার সফলভাবে পৌঁছে গেছে! ✅");
  } else {
    console.log("বর্তমান অবস্থা:", status);
  }
}

printOrderMessage(OrderStatus.Processing);
printOrderMessage(OrderStatus.Delivered);
`),

          h2('৮.৩ `enum` বনাম আধুনিক `as const` অবজেক্ট (Best Practices)'),
          p('TypeScript-এ `enum` রানটাইমে অতিরিক্ত JavaScript কোড তৈরি করে। আধুনিক TypeScript প্রজেক্টে অনেকেই স্ট্রিং ইউনিয়ন অথবা `as const` অবজেক্ট পছন্দ করেন, কারণ তা আরও হালকা ও দ্রুত।'),
          ts(`
const UserRole = {
  Admin: "ADMIN",
  Editor: "EDITOR",
  Viewer: "VIEWER",
} as const;

type UserRoleType = (typeof UserRole)[keyof typeof UserRole];

function checkAccess(role: UserRoleType): string {
  return role === UserRole.Admin ? "সম্পূর্ণ নিয়ন্ত্রণ" : "সীমিত অ্যাক্সেস";
}

console.log("Admin:", checkAccess(UserRole.Admin));
console.log("Viewer:", checkAccess(UserRole.Viewer));
`),

          tip(
            'কখন String Enum ব্যবহার করবে?',
            'যখন লগ, ডাটাবেজ বা API-তে মানটি পাঠাতে হবে, তখন নিউমেরিক ইনামের বদলে String Enum বা `as const` অবজেক্ট ব্যবহার করো—এতে মানগুলো পড়তে সুবিধা হয়।'
          ),
          trap(
            'একই ইনামে সংখ্যা ও স্ট্রিং মেশাবে না',
            'যদিও TypeScript টেকনিক্যালি মিশ্র (Heterogeneous) ইনাম অনুমোদন করে, তবে একই ইনামে `number` আর `string` মেশালে কোড বিভ্রান্তিকর হয়ে যায়। সবসময় একরকম মান রাখো।'
          ),
        ],
      },
      {
        id: 'ch-09',
        slug: 'ch-09',
        label: 'অধ্যায় ৯',
        title: 'টাইপ অ্যালিয়াস ও ইন্টারফেস (Type Aliases & Interfaces)',
        blocks: [
          p('একই অবজেক্ট টাইপ বা ইউনিয়ন টাইপ বারবার লিখতে গেলে কোড অগোছালো হয়ে যায়। TypeScript আমাদের দুটি শক্তিশালী টুল দিয়েছে নিজস্ব নামযুক্ত টাইপ বানানোর জন্য: Type Alias (`type`) এবং Interface (`interface`)।'),

          h2('৯.১ Type Aliases (`type`)'),
          p('`type` কীওয়ার্ড দিয়ে তুমি যেকোনো টাইপের একটা কাস্টম নাম দিতে পারো—তা প্রিমিটিভ (`string`, `number`) হোক, ইউনিয়ন হোক, টাপল হোক বা অবজেক্ট হোক!'),
          ts(`
type CarYear = number;
type CarBrand = string;
type Car = {
  year: CarYear;
  brand: CarBrand;
  electric?: boolean;
};

const myCar: Car = {
  year: 2024,
  brand: "Honda",
  electric: true,
};

console.log("গাড়ির তথ্য:", myCar);
`),

          h2('৯.২ Interfaces (`interface`) ও `extends`'),
          p('`interface` বিশেষভাবে অবজেক্টের গঠন (shape) সংজ্ঞায়িত করার জন্য তৈরি। এর সবচেয়ে সুন্দর বৈশিষ্ট্য হলো `extends` কীওয়ার্ড দিয়ে একটি ইন্টারফেস থেকে আরেকটি ইন্টারফেস তৈরি করা যায়।'),
          ts(`
interface Rectangle {
  height: number;
  width: number;
}

// Rectangle-এর সব প্রপার্টি নিয়ে নতুন ইন্টারফেস
interface ColoredRectangle extends Rectangle {
  color: string;
}

const box: ColoredRectangle = {
  height: 20,
  width: 15,
  color: "নীল",
};

console.log(\`\${box.color} বাক্সের ক্ষেত্রফল: \${box.height * box.width}\`);
`),

          h2('৯.৩ `type` বনাম `interface` — কোনটা কখন ব্যবহার করবে?'),
          p('অবজেক্টের ক্ষেত্রে দুটোই প্রায় একরকম কাজ করে, তবে কিছু গুরুত্বপূর্ণ পার্থক্য আছে। নিচের তুলনামূলক টেবিলটি মনে রাখো:'),
          table(
            ['বৈশিষ্ট্য', 'Type Alias (`type`)', 'Interface (`interface`)'],
            [
              ['প্রিমিটিভ / ইউনিয়ন / টাপল', 'সাপোর্ট করে (`type ID = string | number`)', 'সাপোর্ট করে না (শুধু অবজেক্ট/ক্লাস)'],
              ['এক্সটেন্ড করা', 'Intersection (`&`) ব্যবহার করে', '`extends` কীওয়ার্ড ব্যবহার করে'],
              ['Declaration Merging', 'একই নামে দুবার লেখা যায় না', 'একই নামে দুবার লিখলে অটো মার্জ হয়ে যায়'],
              ['ক্লাস ইমপ্লিমেন্টেশন', '`implements` করা যায় (অবজেক্ট টাইপ হলে)', '`implements` করার জন্য সবচেয়ে উপযোগী'],
            ]
          ),
          ts(`
// type দিয়ে Intersection (&) উদাহরণ
type HasName = { name: string };
type HasAge = { age: number };
type Person = HasName & HasAge;

const learner: Person = { name: "সুমাইয়া", age: 21 };
console.log("শিক্ষার্থী:", learner.name, "| বয়স:", learner.age);
`),

          tip(
            'সহজ নিয়ম মনে রাখো',
            'অবজেক্ট ও ক্লাসের কন্ট্রাক্টের জন্য `interface` ব্যবহার করো, আর ইউনিয়ন, টাপল বা জটিল ইউটিলিটি টাইপের জন্য `type` ব্যবহার করো।'
          ),
        ],
      },
      {
        id: 'ch-10',
        slug: 'ch-10',
        label: 'অধ্যায় ১০',
        title: 'ইউনিয়ন টাইপ (Union Types)',
        blocks: [
          p('কখনো কখনো একটি ভ্যারিয়েবল বা ফাংশন প্যারামিটার একাধিক টাইপের মান গ্রহণ করতে পারে—যেমন কোনো ইউজারের ID সংখ্যা (`101`) হতে পারে, আবার স্ট্রিং (`"USR-101"`) হতে পারে। এই পরিস্থিতিতে পাইপ চিহ্ন (`|`) দিয়ে ইউনিয়ন টাইপ তৈরি করা হয়।'),

          h2('১০.১ বেসিক ইউনিয়ন টাইপ (`|`)'),
          p('`string | number` মানে হলো ভ্যারিয়েবলটি `string` অথবা `number`—এই দুটির যেকোনো একটি হতে পারবে, কিন্তু `boolean` হতে পারবে না।'),
          ts(`
function printStatusCode(code: string | number): void {
  console.log(\`আমার স্ট্যাটাস কোড হলো: \${code}\`);
}

printStatusCode(404);
printStatusCode("404");
// printStatusCode(true); // এরর! boolean অনুমোদিত নয়
`),

          h2('১০.২ Type Narrowing (`typeof` দিয়ে টাইপ সরু করা)'),
          p('ইউনিয়ন টাইপের ওপর এমন কোনো মেথড সরাসরি কল করা যায় না যা শুধু একটি টাইপেই আছে (যেমন `.toUpperCase()` শুধু `string`-এ আছে, `number`-এ নেই)। তাই আগে `typeof` দিয়ে চেক করে টাইপটা নিশ্চিত (narrow) করে নিতে হয়।'),
          ts(`
function formatId(id: string | number): string {
  if (typeof id === "string") {
    // এখানে TypeScript জানে id অবশ্যই string!
    return id.trim().toUpperCase();
  }
  // আর এখানে id অবশ্যই number!
  return \`ID-\${id.toFixed(0)}\`;
}

console.log(formatId("  abc-99 "));
console.log(formatId(42));
`),

          h2('১০.৩ ডিসক্রিমিনেটেড ইউনিয়ন (Discriminated Unions)'),
          p('বড় TypeScript অ্যাপে সবচেয়ে শক্তিশালী প্যাটার্ন হলো Discriminated Union। এখানে প্রতিটি অবজেক্ট টাইপে একটি কমন লিটারাল প্রপার্টি (যেমন `kind` বা `status`) থাকে, যা দেখে `switch` স্টেটমেন্টে প্রতিটি কেস একদম নিখুঁতভাবে হ্যান্ডেল করা যায়।'),
          ts(`
type Circle = { kind: "circle"; radius: number };
type Square = { kind: "square"; side: number };
type Shape = Circle | Square;

function getArea(shape: Shape): number {
  switch (shape.kind) {
    case "circle":
      return Number((Math.PI * shape.radius * shape.radius).toFixed(2));
    case "square":
      return shape.side * shape.side;
  }
}

console.log("বৃত্তের ক্ষেত্রফল:", getArea({ kind: "circle", radius: 5 }));
console.log("বর্গের ক্ষেত্রফল:", getArea({ kind: "square", side: 6 }));
`),

          tip(
            'লিটারাল ইউনিয়ন দিয়ে ভ্যালিডেশন',
            '`type Theme = "light" | "dark" | "system";`—এভাবে নির্দিষ্ট কয়েকটি স্ট্রিংয়ের ইউনিয়ন বানালে বানান ভুল হওয়ার কোনো সুযোগ থাকে না!'
          ),
          trap(
            'Narrowing ছাড়া টাইপ-নির্দিষ্ট মেথড কল কোরো না',
            '`code: string | number`-এর ওপর সরাসরি `code.toUpperCase()` লিখলে কম্পাইলার এরর দেবে, কারণ `code` যদি `number` হয় তবে রানটাইমে ক্র্যাশ করবে। আগে `typeof` চেক করো।'
          ),
        ],
      },
    ],
  },
  {
    id: 'part-3',
    number: '৩',
    title: 'ফাংশন, ক্লাস ও জেনারিক্স',
    summary: 'ফাংশন, টাইপ কাস্টিং, ক্লাস ও OOP এবং জেনারিক্স',
    chapters: [
      {
        id: 'ch-11',
        slug: 'ch-11',
        label: 'অধ্যায় ১১',
        title: 'ফাংশন (Functions)',
        blocks: [
          p('TypeScript-এ ফাংশনের প্যারামিটার এবং রিটার্ন ভ্যালুর নির্দিষ্ট টাইপ বলে দেওয়া যায়। এতে ফাংশন কল করার সময় ভুল আর্গুমেন্ট পাস করলে বা ভুল টাইপ রিটার্ন করলে সাথে সাথেই ধরা পড়ে।'),

          h2('১১.১ প্যারামিটার টাইপ, রিটার্ন টাইপ এবং `void`'),
          p('প্যারামিটারের পাশে `: type` এবং ফাংশনের প্রথম বন্ধনী `)`-এর পর `: ReturnType` লিখতে হয়। কোনো ফাংশন যদি কিছুই রিটার্ন না করে, তবে তার রিটার্ন টাইপ হয় `void`।'),
          ts(`
function multiply(a: number, b: number): number {
  return a * b;
}

function logGreeting(name: string): void {
  console.log(\`শুভ সকাল, \${name}!\`);
}

console.log("গুণফল:", multiply(7, 8));
logGreeting("ফাহিম");
`),

          h2('১১.২ Optional (`?`), Default ও Named প্যারামিটার'),
          p('কোনো প্যারামিটার ঐচ্ছিক করতে `?` চিহ্ন, ডিফল্ট মান দিতে `=` চিহ্ন এবং অবজেক্ট ডিস্ট্রাকচারিং দিয়ে Named প্যারামিটার লেখা যায়।'),
          ts(`
// Optional প্যারামিটার (c?: number)
function add(a: number, b: number, c?: number): number {
  return a + b + (c || 0);
}

// Default প্যারামিটার (exponent: number = 2)
function pow(base: number, exponent: number = 2): number {
  return base ** exponent;
}

// Named Object প্যারামিটার
function divide({ dividend, divisor }: { dividend: number; divisor: number }): number {
  return dividend / divisor;
}

console.log("যোগ (২টি):", add(5, 10), "| যোগ (৩টি):", add(5, 10, 15));
console.log("বর্গ:", pow(4), "| ঘন:", pow(4, 3));
console.log("ভাগফল:", divide({ dividend: 50, divisor: 5 }));
`),

          h2('১১.৩ Rest প্যারামিটার (`...rest`) ও Function Type Alias'),
          p('অনির্দিষ্ট সংখ্যক আর্গুমেন্ট নিতে Rest প্যারামিটারের টাইপ সবসময় একটি অ্যারে হয় (যেমন `...rest: number[]`)। আর ফাংশনের সম্পূর্ণ সিগনেচারকেও `type` অ্যালিয়াস হিসেবে সংরক্ষণ করা যায়।'),
          ts(`
function sumAll(first: number, ...rest: number[]): number {
  return first + rest.reduce((acc, n) => acc + n, 0);
}

console.log("মোট যোগফল:", sumAll(10, 20, 30, 40));

// Function Type Alias
type MathOperation = (x: number, y: number) => number;

const subtract: MathOperation = (x, y) => x - y;
const average: MathOperation = (x, y) => (x + y) / 2;

console.log("বিয়োগ:", subtract(50, 18));
console.log("গড়:", average(80, 90));
`),

          tip(
            'Optional প্যারামিটার সবসময় শেষে রাখো',
            'আবশ্যিক (required) প্যারামিটারের আগে কখনো Optional প্যারামিটার রাখা যায় না। যেমন `(a?: number, b: number)` ভুল—লিখতে হবে `(b: number, a?: number)`।'
          ),
        ],
      },
      {
        id: 'ch-12',
        slug: 'ch-12',
        label: 'অধ্যায় ১২',
        title: 'টাইপ কাস্টিং (Casting)',
        blocks: [
          p('কখনো কখনো ডেভেলপার হিসেবে তুমি TypeScript কম্পাইলারের চেয়ে বেশি ভালো জানো কোনো ভ্যারিয়েবলের আসল টাইপ কী (যেমন DOM এলিমেন্ট বা `unknown` মান)। তখন কম্পাইলারকে জোর করে নির্দিষ্ট টাইপ জানিয়ে দেওয়ার প্রক্রিয়াকে Type Casting বা Type Assertion বলে।'),

          h2('১২.১ `as` কীওয়ার্ড দিয়ে কাস্টিং'),
          p('TypeScript-এ কাস্টিং করার সবচেয়ে আধুনিক ও নিরাপদ উপায় হলো `as` কীওয়ার্ড। এটি TSX (React)-এর ভেতরেও নির্বিঘ্নে কাজ করে।'),
          ts(`
let value: unknown = "বাংলাদেশ";
let textLength: number = (value as string).length;

console.log("টেক্সট:", value, "| দৈর্ঘ্য:", textLength);
`),

          h2('১২.২ Angle-Bracket (`<>`) সিনট্যাক্স'),
          p('`as`-এর বিকল্প হিসেবে `<type>` সিনট্যাক্সও ব্যবহার করা যায়। দুটোর কাজ একই, তবে `.tsx` ফাইলে এটি JSX ট্যাগের সাথে কনফ্লিক্ট করে বলে `as` বেশি জনপ্রিয়।'),
          ts(`
let message: unknown = "টাইপস্ক্রিপ্ট শেখা সহজ";
let upper: string = (<string>message).toUpperCase();

console.log("ফলাফল:", upper);
`),

          h2('১২.৩ Force Casting (`as unknown as ...`)'),
          p('একটি `string`-কে সরাসরি `number` হিসেবে কাস্ট করতে গেলে TypeScript বাধা দেয়, কারণ দুটি টাইপ সম্পূর্ণ আলাদা। একান্ত বাধ্য হলে প্রথমে `unknown`-এ কাস্ট করে তারপর লক্ষ্য টাইপে কাস্ট করা যায়—একে Force Casting বলে।'),
          ts(`
let rawInput: string = "123";
// সরাসরি (rawInput as number) দিলে TypeScript এরর দেয়।
// Force Casting শুধু কম্পাইলারকে শান্ত করে, মান কিন্তু বদলায় না!
let forced = (rawInput as unknown) as number;
console.log("forced মান:", forced, "| আসল typeof:", typeof forced);

// সঠিক উপায়ে সত্যিই number বানাতে চাইলে Number() ব্যবহার করো:
let realNumber: number = Number(rawInput);
console.log("আসল সংখ্যা:", realNumber + 7, "| typeof:", typeof realNumber);
`),

          trap(
            'কাস্টিং রানটাইমে ডেটা বদলায় না!',
            'মনে রেখো, `as number` লিখলে কোনো স্ট্রিং ম্যাজিকের মতো সংখ্যায় রূপান্তর হয়ে যায় না। এটি শুধু কম্পাইলারকে বলে "আমার ওপর ভরসা রাখো"। তুমি ভুল করলে রানটাইমে প্রোগ্রাম ক্র্যাশ করবে। তাই কাস্টিংয়ের চেয়ে `typeof` বা কনভার্সন ফাংশন (`Number()`, `String()`) বেশি নিরাপদ।'
          ),
        ],
      },
      {
        id: 'ch-13',
        slug: 'ch-13',
        label: 'অধ্যায় ১৩',
        title: 'ক্লাস (Classes ও OOP)',
        blocks: [
          p('TypeScript ক্লাসের ভেতর প্রপার্টির টাইপ, ভিজিবিলিটি মডিফায়ার (`public`, `private`, `protected`), `readonly`, ইন্টারফেস ইমপ্লিমেন্টেশন এবং `abstract` ক্লাস যোগ করে JavaScript-এর OOP-কে আরও শক্তিশালী করেছে।'),

          h2('১৩.১ টাইপড মেম্বার ও ভিজিবিলিটি মডিফায়ার'),
          table(
            ['মডিফায়ার', 'কোথা থেকে অ্যাক্সেস করা যায়'],
            [
              ['`public` (ডিফল্ট)', 'ক্লাসের ভেতরে, সাবক্লাসে এবং বাইরে—সব জায়গা থেকে'],
              ['`private`', 'শুধুমাত্র ওই ক্লাসের ভেতর থেকেই'],
              ['`protected`', 'ওই ক্লাস এবং তার চাইল্ড (সাবক্লাস) ক্লাসের ভেতর থেকে'],
              ['`readonly`', 'কনস্ট্রাক্টরে একবার সেট করার পর আর বদলানো যায় না'],
            ]
          ),
          ts(`
class BankAccount {
  public readonly owner: string;
  private balance: number;

  public constructor(owner: string, initialBalance: number) {
    this.owner = owner;
    this.balance = initialBalance;
  }

  public deposit(amount: number): void {
    if (amount > 0) {
      this.balance += amount;
    }
  }

  public getBalance(): number {
    return this.balance;
  }
}

const acc = new BankAccount("জাহিদ", 5000);
acc.deposit(1500);
// acc.balance = 999999; // এরর! private প্রপার্টি বাইরে থেকে বদলানো যাবে না
console.log(\`\${acc.owner}-এর ব্যালেন্স: \${acc.getBalance()} টাকা\`);
`),

          h2('১৩.২ কনস্ট্রাক্টর প্যারামিটার প্রপার্টি (Shorthand)'),
          p('কনস্ট্রাক্টরের প্যারামিটারের সামনেই `public`, `private` বা `readonly` লিখলে TypeScript স্বয়ংক্রিয়ভাবে প্রপার্টি ডিক্লেয়ার ও অ্যাসাইন করে দেয়—অনেক কম কোড লিখতে হয়!'),
          ts(`
class Book {
  constructor(
    public readonly title: string,
    private price: number
  ) {}

  public summary(): string {
    return \`বই: \${this.title} | মূল্য: \${this.price} টাকা\`;
  }
}

const tsBook = new Book("জাদুর শহর TypeScript", 350);
console.log(tsBook.summary());
`),

          h2('১৩.৩ `implements`, `extends`, `override` ও `abstract` ক্লাস'),
          p('একটি ক্লাস `implements` দিয়ে কোনো `interface`-এর নিয়ম মানতে বাধ্য হয়, `extends` দিয়ে প্যারেন্ট ক্লাস থেকে ইনহেরিট করে, `override` দিয়ে প্যারেন্ট মেথড নিরাপদে ওভাররাইড করে এবং `abstract` ক্লাস দিয়ে বেস ব্লুপ্রিন্ট বানানো যায় (যার সরাসরি অবজেক্ট বানানো যায় না)।'),
          ts(`
interface Printable {
  describe(): string;
}

abstract class Shape implements Printable {
  public abstract getArea(): number;

  public describe(): string {
    return \`ক্ষেত্রফল = \${this.getArea()}\`;
  }
}

class Rectangle extends Shape {
  constructor(protected readonly width: number, protected readonly height: number) {
    super();
  }

  public getArea(): number {
    return this.width * this.height;
  }
}

class Square extends Rectangle {
  constructor(side: number) {
    super(side, side);
  }

  public override describe(): string {
    return \`বর্গক্ষেত্র (বাহু \${this.width}): \${super.describe()}\`;
  }
}

const sq = new Square(6);
console.log(sq.describe());
`),

          tip(
            'কেন `override` কীওয়ার্ড ব্যবহার করবে?',
            'প্যারেন্ট ক্লাসে মেথডের নাম বদলে গেলে `override` লেখা চাইল্ড মেথডে TypeScript সাথে সাথে এরর দেখাবে—ফলে নীরব বাগ তৈরি হবে না।'
          ),
        ],
      },
      {
        id: 'ch-14',
        slug: 'ch-14',
        label: 'অধ্যায় ১৪',
        title: 'বেসিক জেনারিক্স (Basic Generics)',
        blocks: [
          p('ধরো এমন একটা ফাংশন বানাতে চাও যা যেকোনো টাইপের দুটি মান নিয়ে একটি টাপল রিটার্ন করবে। `any` দিলে টাইপ সেফটি নষ্ট হয়, আবার `string`, `number` প্রতিটার জন্য আলাদা ফাংশন লেখাও সম্ভব নয়। এর জাদুকরী সমাধান হলো Generics (`<T>`)—যাকে টাইপের ভ্যারিয়েবল বলতে পারো!'),

          h2('১৪.১ জেনেরিক ফাংশন (`<S, T>`)'),
          p('অ্যাঙ্গেল ব্র্যাকেটের ভেতর `<S, T>` লিখে আমরা ফাংশন কল করার সময় ডায়নামিকভাবে টাইপ পাস করতে পারি—অথবা TypeScript নিজেই আর্গুমেন্ট দেখে টাইপ বুঝে নেয়।'),
          ts(`
function createPair<S, T>(v1: S, v2: T): [S, T] {
  return [v1, v2];
}

// Explicit ভাবে টাইপ বলে দেওয়া
const p1 = createPair<string, number>("বয়স", 25);
// TypeScript নিজেই অনুমান করে নেয়
const p2 = createPair("সক্রিয়", true);

console.log("জোড়া ১:", p1);
console.log("জোড়া ২:", p2);
`),

          h2('১৪.২ জেনেরিক ক্লাস ও ডিফল্ট টাইপ (`<T = string>`)'),
          p('ফাংশনের মতো ক্লাস এবং `type` অ্যালিয়াসেও জেনারিক্স ব্যবহার করা যায়। এমনকি কোনো টাইপ না দিলে কী হবে, তার জন্য ডিফল্ট জেনেরিক টাইপ `<T = string>` সেট করা যায়।'),
          ts(`
class NamedValue<T = string> {
  private _value: T | undefined;

  constructor(private name: string) {}

  public setValue(value: T): void {
    this._value = value;
  }

  public getValue(): T | undefined {
    return this._value;
  }

  public toString(): string {
    return \`\${this.name}: \${this._value}\`;
  }
}

const scoreBox = new NamedValue<number>("মোট স্কোর");
scoreBox.setValue(98);
console.log(scoreBox.toString());

const labelBox = new NamedValue("ডিফল্ট স্ট্রিং"); // T = string
labelBox.setValue("হ্যালো জেনারিক্স");
console.log(labelBox.toString());
`),

          h2('১৪.৩ জেনেরিক টাইপ অ্যালিয়াস ও `extends` সীমাবদ্ধতা (Constraints)'),
          p('কখনো কখনো তুমি চাও জেনেরিক টাইপ `T` যেন যেকোনো কিছু না হয়ে অন্তত নির্দিষ্ট কিছু বৈশিষ্ট্য (যেমন `string | number` বা `{ length: number }`) ধারণ করে। এজন্য `extends` কীওয়ার্ড ব্যবহার করা হয়।'),
          ts(`
// জেনেরিক Type Alias
type ApiResponse<T> = {
  success: boolean;
  data: T;
};

const userRes: ApiResponse<{ name: string; role: string }> = {
  success: true,
  data: { name: "ইমরান", role: "Developer" },
};
console.log("API রেসপন্স:", userRes);

// Generic Constraint (extends)
function logLength<T extends { length: number }>(item: T): void {
  console.log("দৈর্ঘ্য:", item.length);
}

logLength("জাদুর শহর");
logLength([10, 20, 30, 40]);
// logLength(123); // এরর! number-এর length প্রপার্টি নেই
`),

          tip(
            'এক অক্ষরের জেনেরিক নামকরণ রীতি',
            'সাধারণত `T` (Type), `K` (Key), `V` (Value), `S` (Second/State) ব্যবহার করা হয়। তবে জটিল কোডে `TItem` বা `TResponse`-এর মতো অর্থবহ নাম দিলে পড়া আরও সহজ হয়।'
          ),
        ],
      },
    ],
  },
  {
    id: 'part-4',
    number: '৪',
    title: 'অ্যাডভান্সড টাইপস্ক্রিপ্ট',
    summary: 'ইউটিলিটি টাইপ, keyof, Null সেফটি, @types, TS 5.x ও অনুশীলন',
    chapters: [
      {
        id: 'ch-15',
        slug: 'ch-15',
        label: 'অধ্যায় ১৫',
        title: 'ইউটিলিটি টাইপস (Utility Types)',
        blocks: [
          p('বাস্তব প্রজেক্টে একই অবজেক্ট টাইপের নানা সংস্করণ লাগে—কখনো সব প্রপার্টি ঐচ্ছিক করতে হয় (Update ফর্মের জন্য), কখনো দু-একটি প্রপার্টি বাদ দিতে হয় (যেমন `password` বাদ দেওয়া), আবার কখনো সব `readonly` করতে হয়। TypeScript-এর বিল্ট-ইন Utility Types এগুলো এক লাইনেই করে দেয়!'),

          h2('১৫.১ সবচেয়ে জরুরি Utility Types-এর তালিকা'),
          table(
            ['Utility Type', 'কাজ কী?'],
            [
              ['`Partial<T>`', 'অবজেক্টের সব প্রপার্টিকে ঐচ্ছিক (`?`) বানায়'],
              ['`Required<T>`', 'সব ঐচ্ছিক প্রপার্টিকে বাধ্যতামূলক বানায়'],
              ['`Readonly<T>`', 'সব প্রপার্টিকে অপরিবর্তনীয় (`readonly`) করে'],
              ['`Record<K, V>`', 'নির্দিষ্ট কী `K` ও মান `V` দিয়ে অবজেক্ট টাইপ বানায়'],
              ['`Pick<T, K>`', 'শুধু বেছে নেওয়া প্রপার্টিগুলো রেখে নতুন টাইপ বানায়'],
              ['`Omit<T, K>`', 'নির্দিষ্ট প্রপার্টিগুলো বাদ দিয়ে নতুন টাইপ বানায়'],
              ['`Exclude<U, T>`', 'ইউনিয়ন টাইপ `U` থেকে `T` বাদ দেয়'],
              ['`ReturnType<F>`', 'একটি ফাংশন টাইপের রিটার্ন টাইপ বের করে আনে'],
              ['`Parameters<F>`', 'একটি ফাংশন টাইপের প্যারামিটারগুলোকে টাপল হিসেবে দেয়'],
            ]
          ),

          h2('১৫.২ `Partial`, `Required`, `Readonly` ও `Record`'),
          ts(`
interface Point {
  x: number;
  y?: number;
}

// Partial: সব প্রপার্টি optional
const partPoint: Partial<Point> = { x: 10 };

// Required: y-ও এখন বাধ্যতামূলক
const fullPoint: Required<Point> = { x: 10, y: 20 };

// Readonly: পরে পরিবর্তন করা যাবে না
const lockedPoint: Readonly<Point> = { x: 5, y: 8 };

// Record: কী এবং ভ্যালুর ম্যাপ
const nameAgeMap: Record<string, number> = {
  রাকিব: 24,
  সাদিয়া: 22,
};

console.log("Partial:", partPoint);
console.log("Required:", fullPoint);
console.log("Readonly:", lockedPoint);
console.log("Record:", nameAgeMap);
`),

          h2('১৫.৩ `Pick`, `Omit`, `Exclude`, `ReturnType` ও `Parameters`'),
          ts(`
interface User {
  id: number;
  name: string;
  email: string;
  password: string;
}

// শুধু name ও email বেছে নেওয়া
type UserPreview = Pick<User, "name" | "email">;

// password বাদ দিয়ে পাবলিক প্রোফাইল
type PublicUser = Omit<User, "password">;

const preview: UserPreview = { name: "আরিফা", email: "arifa@example.com" };
const publicProfile: PublicUser = { id: 1, name: "আরিফা", email: "arifa@example.com" };

// Exclude: ইউনিয়ন থেকে boolean বাদ
type Primitive = string | number | boolean;
const valueOnly: Exclude<Primitive, boolean> = "হ্যালো";

// ReturnType ও Parameters
type PointGenerator = (x: number, y: number) => { x: number; y: number };
const generated: ReturnType<PointGenerator> = { x: 15, y: 30 };
const params: Parameters<PointGenerator> = [15, 30];

console.log("Preview:", preview);
console.log("Public:", publicProfile);
console.log("Exclude মান:", valueOnly);
console.log("ReturnType:", generated, "| Parameters:", params);
`),

          tip(
            'একই টাইপ দুবার লিখবে না (DRY)',
            'মূল মডেল (`User`) একবার লিখে বাকি সব ফর্ম, API পেলোড বা রেসপন্স টাইপ `Pick`, `Omit`, `Partial` দিয়ে তৈরি করো—এতে ভবিষ্যতে মূল মডেলে পরিবর্তন আনলে সব জায়গা স্বয়ংক্রিয়ভাবে আপডেট থাকবে।'
          ),
        ],
      },
      {
        id: 'ch-16',
        slug: 'ch-16',
        label: 'অধ্যায় ১৬',
        title: 'Keyof অপারেটর (keyof)',
        blocks: [
          p('`keyof` হলো TypeScript-এর একটি দারুণ অপারেটর, যা কোনো অবজেক্ট টাইপের সব প্রপার্টি নাম (keys) বের করে একটি ইউনিয়ন টাইপ বানিয়ে দেয়। এতে ডায়নামিকভাবে অবজেক্টের প্রপার্টি অ্যাক্সেস করা হয় শতভাগ টাইপ-সেফ!'),

          h2('১৬.১ নির্দিষ্ট কী-সহ `keyof` (`keyof Person`)'),
          p('ধরো `Person` ইন্টারফেসে `name`, `age` ও `city` আছে। তাহলে `keyof Person` মানে হলো `"name" | "age" | "city"`। ভুল কোনো প্রপার্টির নাম পাস করলেই কম্পাইলার আটকে দেবে!'),
          ts(`
interface Person {
  name: string;
  age: number;
  city: string;
}

function printPersonProperty(person: Person, property: keyof Person): void {
  console.log(\`প্রপার্টি "\${property}"-এর মান:\`, person[property]);
}

const student: Person = { name: "নাফিস", age: 23, city: "রাজশাহী" };
printPersonProperty(student, "name");
printPersonProperty(student, "city");
// printPersonProperty(student, "salary"); // এরর! "salary" Person-এর কী নয়
`),

          h2('১৬.২ Index Signature-এর সাথে `keyof`'),
          p('কোনো অবজেক্টে যদি Index Signature থাকে (যেমন `{ [key: string]: string }`), তবে `keyof` তার কী-এর টাইপ (`string` বা `string | number`) রিটার্ন করে।'),
          ts(`
type StringMap = { [key: string]: string };

function createStringPair(property: keyof StringMap, value: string): StringMap {
  return { [property]: value };
}

console.log(createStringPair("greeting", "শুভ রাত্রি"));
`),

          h2('১৬.৩ জেনেরিক নিরাপদ প্রপার্টি গেটার (`K extends keyof T`)'),
          p('জেনারিক্স আর `keyof` একসাথে মিলে তৈরি হয় সবচেয়ে কাজের প্যাটার্ন: `getProp<T, K extends keyof T>`। এটি যেকোনো অবজেক্ট থেকে কেবল বৈধ কী-ই নিতে দেয় এবং ঠিক সেই প্রপার্টির সঠিক টাইপ (`T[K]`) রিটার্ন করে!'),
          ts(`
function getProp<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

const laptop = {
  brand: "ThinkPad",
  ramGB: 16,
  inStock: true,
};

const brand = getProp(laptop, "brand");   // inferred type: string
const ram = getProp(laptop, "ramGB");     // inferred type: number
const stock = getProp(laptop, "inStock"); // inferred type: boolean

console.log(\`\${brand} | RAM: \${ram}GB | স্টকে আছে: \${stock}\`);
`),

          tip(
            'রিফ্যাক্টরিংয়ের সেরা বন্ধু `keyof`',
            'ভবিষ্যতে `laptop.ramGB`-এর নাম বদলে `memoryGB` করলে `getProp(laptop, "ramGB")` লাইনটি সাথে সাথে লাল দাগ দেখাবে—একটা বানান ভুলও চোখ এড়াবে না।'
          ),
        ],
      },
      {
        id: 'ch-17',
        slug: 'ch-17',
        label: 'অধ্যায় ১৭',
        title: 'Null ও Undefined',
        blocks: [
          p('JavaScript-এর ইতিহাসে সবচেয়ে কুখ্যাত রানটাইম এরর হলো: `Cannot read properties of undefined`। TypeScript-এর `strictNullChecks` চালু থাকলে কম্পাইলারই আগে থেকে সতর্ক করে দেয় কোথায় মান `null` বা `undefined` হতে পারে।'),

          h2('১৭.১ `strictNullChecks` ও Nullable ইউনিয়ন'),
          p('`strictNullChecks: true` থাকলে কোনো `string` ভ্যারিয়েবলে `null` বা `undefined` রাখা যায় না—যতক্ষণ না তুমি স্পষ্টভাবে `string | null | undefined` ইউনিয়ন টাইপ দিচ্ছো।'),
          ts(`
let nickname: string | null | undefined = null;
console.log("শুরুতে:", nickname);

nickname = "জাদুকর";
console.log("পরে:", nickname);

nickname = undefined;
console.log("শেষে:", nickname);
`),

          h2('১৭.২ Optional Chaining (`?.`) ও Nullish Coalescing (`??`)'),
          p('নেস্টেড অবজেক্টের কোনো প্রপার্টি না থাকলেও ক্র্যাশ এড়াতে Optional Chaining (`?.`) এবং `null`/`undefined` হলে ডিফল্ট মান বসাতে Nullish Coalescing (`??`) ব্যবহার করো।'),
          ts(`
interface House {
  sqft: number;
  yard?: {
    sqft: number;
  };
}

function printYardSize(house: House): void {
  const yardSize = house.yard?.sqft;
  console.log("উঠানের মাপ:", yardSize ?? "উঠান নেই");
}

printYardSize({ sqft: 1200 });
printYardSize({ sqft: 1800, yard: { sqft: 400 } });
`),

          h2('১৭.৩ Non-Null Assertion (`!`) ও অ্যারে বাউন্ডস'),
          p('কোনো ভ্যারিয়েবলের শেষে `!` (Non-Null Assertion) বসালে তুমি কম্পাইলারকে জোর করে বলো—"আমি নিশ্চিত এটি `null` বা `undefined` নয়"। তবে এটি খুব সাবধানে ব্যবহার করতে হয়! আর অ্যারের বাইরে ইনডেক্স অ্যাক্সেস করলে রানটাইমে `undefined` আসতে পারে, তাই সবসময় চেক করা ভালো।'),
          ts(`
function getFirstItem(items: string[]): string {
  // অ্যারে খালি থাকলে items[0] হবে undefined
  return items[0] ?? "তালিকা খালি";
}

console.log("ফল ১:", getFirstItem(["আম", "লিচু"]));
console.log("ফল ২:", getFirstItem([]));

// Non-null assertion (!) শুধু তখনই ব্যবহার করো যখন ১০০% নিশ্চিত
const maybeName: string | undefined = "সাকিব";
const guaranteedLength: number = maybeName!.length;
console.log("নিশ্চিত দৈর্ঘ্য:", guaranteedLength);
`),

          trap(
            'অকারণে `!` (Non-Null Assertion) ব্যবহার কোরো না',
            'ভ্যারিয়েবল আসলেই `undefined` হলে `value!.toUpperCase()` রানটাইমে ক্র্যাশ করবে। `!`-এর বদলে `if (value)` চেক, `?.` অথবা `??` ব্যবহার করাই পেশাদার অভ্যাস।'
          ),
        ],
      },
      {
        id: 'ch-18',
        slug: 'ch-18',
        label: 'অধ্যায় ১৮',
        title: 'Definitely Typed (@types/*)',
        blocks: [
          p('npm-এ লাখ লাখ JavaScript লাইব্রেরি আছে যেগুলো অনেক আগে শুধু JavaScript-এ লেখা হয়েছিল। তাহলে TypeScript প্রজেক্টে `lodash`, `express` বা `node`-এর মতো প্যাকেজ ব্যবহার করলে টাইপ সাজেশন পাই কীভাবে? উত্তর হলো: Definitely Typed!'),

          h2('১৮.১ Definitely Typed ও `@types/*` কী?'),
          p('Definitely Typed হলো গিটহাবে কমিউনিটি-পরিচালিত বিশাল একটি রিপোজিটরি, যেখানে হাজার হাজার জনপ্রিয় JavaScript লাইব্রেরির জন্য TypeScript টাইপ ডেফিনিশন (`.d.ts`) ফাইল রাখা আছে। এগুলো npm-এ `@types/প্যাকেজের-নাম` হিসেবে পাওয়া যায়।'),
          bash(`
# Node.js-এর বিল্ট-ইন মডিউল (fs, path, http) এর টাইপ পেতে
npm install --save-dev @types/node

# lodash বা express-এর মতো লাইব্রেরির টাইপ পেতে
npm install lodash
npm install --save-dev @types/lodash
`),

          h2('১৮.২ `.d.ts` ডিক্লেয়ারেশন ফাইল কীভাবে কাজ করে?'),
          p('ডিক্লেয়ারেশন ফাইল (`.d.ts`) কোনো আসল কোড রান করে না—এতে শুধু ফাংশন, ভ্যারিয়েবল বা মডিউলের টাইপ সিগনেচার (`declare`) লেখা থাকে। অনেক আধুনিক প্যাকেজ (যেমন Vite, Prisma, Zod) এখন নিজের ভেতরেই `.d.ts` ফাইল দিয়ে দেয়, তাই আলাদা `@types/*` লাগে না।'),
          textCode(`
// উদাহরণ: custom-math.d.ts (একটি JavaScript লাইব্রেরির টাইপ বর্ণনা)
declare module "custom-math" {
  export function add(a: number, b: number): number;
  export const PI: number;
}
`),

          h2('১৮.৩ টাইপ-সেফ র‍্যাপার দিয়ে বাইরের ডেটা ব্যবহার'),
          p('নিচে একটি উদাহরণ দেখো—যেন কোনো বাইরের JS ইউটিলিটি ফাংশনের জন্য আমরা পরিষ্কার টাইপ ইন্টারফেস বানিয়ে সেটি নিরাপদে ব্যবহার করছি:'),
          ts(`
interface FormatterOptions {
  currency: "BDT" | "USD";
  decimals?: number;
}

function formatPrice(amount: number, options: FormatterOptions): string {
  const fixed = amount.toFixed(options.decimals ?? 2);
  const symbol = options.currency === "BDT" ? "৳" : "$";
  return \`\${symbol}\${fixed}\`;
}

console.log(formatPrice(1499.5, { currency: "BDT" }));
console.log(formatPrice(29.99, { currency: "USD", decimals: 0 }));
`),

          tip(
            'কীভাবে বুঝবে `@types/*` লাগবে কিনা?',
            'কোনো প্যাকেজ ইম্পোর্ট করলে VS Code যদি এরর দেয় `Could not find a declaration file for module "..."`, তাহলে মেসেজের নিচেই লেখা থাকে `Try npm i --save-dev @types/...`—ওই কমান্ডটি চালালেই সমাধান!'
          ),
        ],
      },
      {
        id: 'ch-19',
        slug: 'ch-19',
        label: 'অধ্যায় ১৯',
        title: 'TypeScript 5.x আপডেট',
        blocks: [
          p('TypeScript প্রতিনিয়ত আরও স্মার্ট ও দ্রুত হচ্ছে। TypeScript 5.x (এবং আধুনিক 4.9+) সংস্করণে এমন কিছু চমৎকার ফিচার এসেছে যা টাইপ কোডকে আগের চেয়ে অনেক বেশি শক্তিশালী ও পরিচ্ছন্ন করেছে।'),

          h2('১৯.১ Template Literal Types'),
          p('JavaScript-এর টেমপ্লেট স্ট্রিং (`` `hello ${name}` ``)-এর মতোই TypeScript-এ টাইপ লেভেলেও স্ট্রিং জোড়া লাগিয়ে নতুন ইউনিয়ন টাইপ বানানো যায়!'),
          ts(`
type Color = "red" | "green" | "blue";
type HexColor<T extends string> = \`#\${T}\`;
type EventName = \`on\${Capitalize<"click" | "hover" | "focus">}\`;

const primaryHex: HexColor<string> = "#04AA6D";
const buttonEvent: EventName = "onClick";
const badgeColor: \`bg-\${Color}\` = "bg-green";

console.log("Hex:", primaryHex, "| ইভেন্ট:", buttonEvent, "| ক্লাস:", badgeColor);
`),

          h2('১৯.২ `satisfies` অপারেটর'),
          p('আগে `: Record<string, string | number[]>` লিখলে TypeScript ভুলে যেত নির্দিষ্ট কোনো কী স্ট্রিং নাকি অ্যারে। `satisfies` অপারেটর ভ্যালিডেশনও করে, আবার প্রতিটি প্রপার্টির আসল নির্দিষ্ট টাইপও মনে রাখে!'),
          ts(`
type ColorValue = string | [number, number, number];

const palette = {
  red: [255, 0, 0],
  green: "#00ff00",
  blue: [0, 0, 255],
} satisfies Record<string, ColorValue>;

// TypeScript জানে palette.green হলো string, আর palette.red হলো number[]!
console.log("সবুজ বড় হাতের:", palette.green.toUpperCase());
console.log("লাল মানের যোগফল:", palette.red.reduce((a, b) => a + b, 0));
`),

          h2('১৯.৩ `const` টাইপ প্যারামিটার (`<const T>`)'),
          p('TypeScript 5.0-এ জেনেরিক ফাংশনের প্যারামিটারে `const` যোগ করলে (`<const T>`) কল করার সময় `as const` না লিখলেও কম্পাইলার হুবহু লিটারাল টাইপ ও `readonly` টাপল ধরে রাখে।'),
          ts(`
function getRoutes<const T extends readonly string[]>(routes: T): T {
  return routes;
}

// inferred type: readonly ["/home", "/courses", "/about"]
const appRoutes = getRoutes(["/home", "/courses", "/about"]);
console.log("অ্যাপের রুটসমূহ:", appRoutes.join(" -> "));
`),

          h2('১৯.৪ Index Signature Labels ও উন্নত টাইপ নিরাপত্তা'),
          p('ডায়নামিক অবজেক্টে পরিষ্কার অর্থবহ নাম দিয়ে ইনডেক্স সিগনেচার লেখা যায় (যেমন `[cityName: string]: number`), যা কোড রিডেবিলিটি ও এডিটর হিন্টস দারুণভাবে বাড়িয়ে দেয়।'),
          ts(`
type TemperatureByCity = {
  [cityName: string]: number;
};

const todayTemp: TemperatureByCity = {
  ঢাকা: 31,
  চট্টগ্রাম: 29,
  সিলেট: 27,
};

for (const [city, temp] of Object.entries(todayTemp)) {
  console.log(\`\${city}: \${temp}°C\`);
}
`),

          tip(
            '`as` বনাম `satisfies`',
            'যখন তুমি টাইপ চেক করতে চাও কিন্তু ভ্যারিয়েবলের সুনির্দিষ্ট টাইপ হারাতে চাও না, তখন `: Type` বা `as Type`-এর বদলে `satisfies Type` ব্যবহার করো।'
          ),
        ],
      },
      {
        id: 'ch-20',
        slug: 'ch-20',
        label: 'অধ্যায় ২০',
        title: 'অনুশীলন ও প্র্যাকটিস প্রবলেম (Exercises)',
        blocks: [
          p('অভিনন্দন! তুমি TypeScript-এর একদম শুরু থেকে অ্যাডভান্সড পর্যন্ত সব গুরুত্বপূর্ণ বিষয় শিখে ফেলেছ। এখন সময় নিজের হাত পাকানোর। নিচে ৫টি বাস্তবধর্মী চ্যালেঞ্জ দেওয়া হলো—প্রতিটি নিজে চেষ্টা করো, তারপর সমাধানটি চালিয়ে মিলিয়ে নাও!'),

          h2('চ্যালেঞ্জ ১: শিক্ষার্থীর রেজাল্ট কার্ড (Interface ও Optional Property)'),
          p('একটি `Student` ইন্টারফেস বানাও যেখানে `name: string`, `marks: number[]` এবং ঐচ্ছিক `bonus?: number` থাকবে। একটি ফাংশন লেখো যা গড় নম্বর (বোনাসসহ) হিসাব করে রিটার্ন করবে।'),
          puzzle(
            'ইঙ্গিত (Hint)',
            '`bonus?: number` এর মান না থাকলে `student.bonus ?? 0` ব্যবহার করো যাতে `undefined` যোগ হয়ে `NaN` না হয়ে যায়।'
          ),
          ts(`
interface Student {
  name: string;
  marks: number[];
  bonus?: number;
}

function getFinalScore(student: Student): number {
  const total = student.marks.reduce((sum, m) => sum + m, 0);
  const avg = total / student.marks.length;
  return Number((avg + (student.bonus ?? 0)).toFixed(2));
}

console.log("তাসনিম:", getFinalScore({ name: "তাসনিম", marks: [80, 90, 85], bonus: 3 }));
console.log("রাহাত:", getFinalScore({ name: "রাহাত", marks: [75, 82, 79] }));
`),

          h2('চ্যালেঞ্জ ২: পেমেন্ট হ্যান্ডলার (Discriminated Union)'),
          p('বিকাশ (`bkash`) এবং কার্ড (`card`)—এই দুটি পেমেন্ট মেথডের জন্য একটি Discriminated Union `Payment` তৈরি করো এবং `processPayment` ফাংশনে প্রতিটি মেথডের আলাদা মেসেজ প্রিন্ট করো।'),
          puzzle(
            'ইঙ্গিত (Hint)',
            'দুটি টাইপেই `method: "bkash"` এবং `method: "card"` লিটারাল প্রপার্টি রাখো, তারপর `switch (payment.method)` ব্যবহার করো।'
          ),
          ts(`
type Payment =
  | { method: "bkash"; phone: string; amount: number }
  | { method: "card"; last4: string; amount: number };

function processPayment(payment: Payment): string {
  switch (payment.method) {
    case "bkash":
      return \`বিকাশ (\${payment.phone}) থেকে ৳\${payment.amount} পরিশোধ সফল।\`;
    case "card":
      return \`কার্ড (****\${payment.last4}) থেকে ৳\${payment.amount} পরিশোধ সফল।\`;
  }
}

console.log(processPayment({ method: "bkash", phone: "01711-000000", amount: 500 }));
console.log(processPayment({ method: "card", last4: "4242", amount: 1200 }));
`),

          h2('চ্যালেঞ্জ ৩: জেনেরিক স্ট্যাক ক্লাস (`Stack<T>`)'),
          p('যেকোনো টাইপের ডেটা রাখার জন্য একটি জেনেরিক `Stack<T>` ক্লাস তৈরি করো, যার মধ্যে `push(item: T)`, `pop(): T | undefined` এবং `size(): number` মেথড থাকবে।'),
          ts(`
class Stack<T> {
  private items: T[] = [];

  public push(item: T): void {
    this.items.push(item);
  }

  public pop(): T | undefined {
    return this.items.pop();
  }

  public size(): number {
    return this.items.length;
  }
}

const taskStack = new Stack<string>();
taskStack.push("অধ্যায় ১৯ পড়া");
taskStack.push("অনুশীলন শেষ করা");
console.log("পপ করা কাজ:", taskStack.pop());
console.log("বাকি কাজ:", taskStack.size());
`),

          h2('চ্যালেঞ্জ ৪: নিরাপদ ইউজার আপডেট (`Partial` ও `Omit`)'),
          p('একটি `Account` ইন্টারফেস থেকে `id` বাদ দিয়ে বাকি প্রপার্টিগুলো ঐচ্ছিক করে `AccountUpdate` টাইপ বানাও (`Partial<Omit<Account, "id">>`) এবং একটি আপডেট ফাংশন লেখো।'),
          ts(`
interface Account {
  id: number;
  username: string;
  email: string;
  active: boolean;
}

type AccountUpdate = Partial<Omit<Account, "id">>;

function updateAccount(acc: Account, patch: AccountUpdate): Account {
  return { ...acc, ...patch };
}

const initial: Account = { id: 7, username: "mahmud", email: "m@example.com", active: true };
const updated = updateAccount(initial, { email: "mahmud.dev@example.com" });
console.log("আপডেট হওয়া অ্যাকাউন্ট:", updated);
`),

          h2('চ্যালেঞ্জ ৫: জেনেরিক পিকার (`keyof` ও Generics)'),
          p('এমন একটি জেনেরিক ফাংশন `pluck<T, K extends keyof T>(list: T[], key: K): T[K][]` লেখো যা অবজেক্টের অ্যারে থেকে নির্দিষ্ট একটি প্রপার্টির মানগুলো আলাদা অ্যারে হিসেবে বের করে আনে।'),
          ts(`
function pluck<T, K extends keyof T>(list: T[], key: K): T[K][] {
  return list.map((item) => item[key]);
}

const courses = [
  { id: 1, title: "JavaScript", lessons: 48 },
  { id: 2, title: "TypeScript", lessons: 20 },
  { id: 3, title: "Algorithm", lessons: 14 },
];

console.log("কোর্সের নাম:", pluck(courses, "title"));
console.log("অধ্যায় সংখ্যা:", pluck(courses, "lessons"));
`),

          tip(
            'এরপর কী করবে?',
            'তোমার পরবর্তী React, Next.js বা Node.js প্রজেক্টে `npx tsc --init` দিয়ে TypeScript চালু করে ফেলো। প্রতিদিন একটু করে টাইপ লিখলেই TypeScript তোমার সেরা সুপারপাওয়ার হয়ে উঠবে!'
          ),
        ],
      },
    ],
  },
];

function slugifyHeading(text, index) {
  const clean = text
    .toLowerCase()
    .replace(/[`'"()[\]{}:;.,!?/\\|&*+~^%$#@=<>]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 48);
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

function validateTypeScriptBlock(code, chapterSlug, blockIndex) {
  try {
    transform(code, { transforms: ['typescript'] });
  } catch (err) {
    throw new Error(
      `Sucrase failed to transpile TS block #${blockIndex} in ${chapterSlug}: ${err instanceof Error ? err.message : String(err)}`
    );
  }
}

function main() {
  fs.mkdirSync(CHAPTERS_DIR, { recursive: true });

  // Flatten chapters to compute prevSlug / nextSlug across the entire course
  const flatChapters = [];
  for (const part of PARTS) {
    for (const ch of part.chapters) {
      flatChapters.push({ part, ch });
    }
  }

  let totalTsBlocks = 0;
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
          if (block.language === 'typescript') {
            validateTypeScriptBlock(block.code, ch.slug, bIdx);
            totalTsBlocks += 1;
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

  // Update public/data/courses.json idempotently (typescript right after js)
  const coursesPath = path.join(DATA_DIR, 'courses.json');
  const coursesManifest = JSON.parse(fs.readFileSync(coursesPath, 'utf8'));
  const filteredCourses = coursesManifest.courses.filter((c) => c.id !== 'typescript');
  const jsIndex = filteredCourses.findIndex((c) => c.id === 'js');
  const insertAt = jsIndex >= 0 ? jsIndex + 1 : 0;
  filteredCourses.splice(insertAt, 0, {
    ...COURSE_META,
    totalChapters: flatChapters.length,
    totalParts: tocParts.length,
  });
  coursesManifest.courses = filteredCourses;
  fs.writeFileSync(coursesPath, JSON.stringify(coursesManifest, null, 2) + '\n', 'utf8');

  // Update public/data/search-index.json idempotently (insert TS entries right after js entries)
  const searchPath = path.join(DATA_DIR, 'search-index.json');
  const existingIndex = JSON.parse(fs.readFileSync(searchPath, 'utf8'));
  const withoutTs = existingIndex.filter((e) => e.courseId !== 'typescript');
  let lastJsIdx = -1;
  for (let i = 0; i < withoutTs.length; i++) {
    if (withoutTs[i].courseId === 'js') lastJsIdx = i;
  }
  const searchInsertAt = lastJsIdx >= 0 ? lastJsIdx + 1 : 0;
  withoutTs.splice(searchInsertAt, 0, ...searchEntries);
  fs.writeFileSync(searchPath, JSON.stringify(withoutTs, null, 2) + '\n', 'utf8');

  console.log(
    `Built TypeScript course: ${tocParts.length} parts, ${flatChapters.length} chapters, ` +
      `${totalTsBlocks} runnable TS blocks (${totalCodeBlocks} total code blocks), ${totalCallouts} callouts.`
  );
  console.log(`Updated courses.json (${coursesManifest.courses.length} courses) and search-index.json (${withoutTs.length} entries).`);
}

main();

