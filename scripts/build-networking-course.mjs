import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT_DIR, 'public/data');
const COURSE_DIR = path.join(DATA_DIR, 'courses/networking');
const CHAPTERS_DIR = path.join(COURSE_DIR, 'chapters');

const COURSE_META = {
  id: 'networking',
  shortLabel: 'Networking',
  title: 'জাদুর শহর Networking',
  subtitle: 'OSI থেকে Subnetting, TCP/UDP ও DNS — freeCodeCamp কোর্স বাংলায়',
  author: 'freeCodeCamp (Kshitij Sharma) ভিত্তিক বাংলা টিউটোরিয়াল',
  icon: '🌐',
  hasRunnableJs: true,
  totalChapters: 20,
  totalParts: 6,
};

// Block builders
const h2 = (text) => ({ type: 'heading', level: 2, text });
const h3 = (text) => ({ type: 'heading', level: 3, text });
const p = (text) => ({ type: 'paragraph', text });
const js = (code) => ({ type: 'code', code: code.trim(), language: 'javascript', runtime: 'both' });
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
    title: 'নেটওয়ার্কিংয়ের ভিত্তি',
    summary: 'কম্পিউটার নেটওয়ার্ক, ডেটা কমিউনিকেশন, টপোলজি এবং OSI ও TCP/IP লেয়ার মডেল',
    chapters: [
      {
        id: 'ch-01',
        slug: 'ch-01',
        label: 'অধ্যায় ১',
        title: 'কম্পিউটার নেটওয়ার্ক ও ডেটা কমিউনিকেশন',
        blocks: [
          p('তুমি যখন ফোনে বন্ধুকে একটা মেসেজ পাঠাও, YouTube-এ ভিডিও দেখো, কিংবা GitHub-এ কোড পুশ করো—তখন চোখের পলকে পৃথিবীর এক প্রান্ত থেকে আরেক প্রান্তে কোটি কোটি বিট ঘুরে আসে! এই অদৃশ্য ডাকব্যবস্থা বা মহাসড়কের নামই হলো কম্পিউটার নেটওয়ার্ক।'),
          p('জাদুর শহর Networking কোর্সে আমরা freeCodeCamp-এর Computer Networking Fundamentals কোর্সের সম্পূর্ণ রোডম্যাপ অনুসরণ করে একদম গোড়া থেকে নেটওয়ার্কিং শিখব—সহজ বাংলায়, উদাহরণ আর রান করা যায় এমন JavaScript ডেমোসহ!'),

          h2('১.১ কম্পিউটার নেটওয়ার্ক ও ডেটা কমিউনিকেশন কী?'),
          p('দুটি বা ততোধিক ডিভাইস (কম্পিউটার, ফোন, সার্ভার, প্রিন্টার) যখন তার (Wired) বা তারবিহীন (Wireless) মাধ্যম দিয়ে যুক্ত হয়ে নিজেদের মধ্যে ডেটা ও রিসোর্স আদান-প্রদান করে, তখন তাকে কম্পিউটার নেটওয়ার্ক বলে। আর এই ডেটা আদান-প্রদানের প্রক্রিয়াকেই বলে ডেটা কমিউনিকেশন (Data Communication)।'),
          p('প্রতিটি ডেটা কমিউনিকেশন সিস্টেমের ৫টি অপরিহার্য উপাদান থাকে:'),
          list([
            'Sender (প্রেরক): যে ডিভাইস ডেটা পাঠায় (যেমন তোমার ল্যাপটপ বা ফোন)।',
            'Receiver (প্রাপক): যে ডিভাইস ডেটা গ্রহণ করে (যেমন ওয়েব সার্ভার বা বন্ধুর ফোন)।',
            'Message (বার্তা): যে তথ্য পাঠানো হচ্ছে—টেক্সট, ছবি, অডিও, ভিডিও বা JSON ডেটা।',
            'Transmission Medium (মাধ্যম): যে পথ দিয়ে ডেটা যায়—Twisted-pair কেবল, ফাইবার অপটিক, কিংবা Wi-Fi রেডিও তরঙ্গ।',
            'Protocol (প্রোটোকল): যোগাযোগের নিয়মাবলি বা চুক্তি (যেমন HTTP, TCP, IP)। প্রোটোকল ছাড়া দুই ডিভাইস যুক্ত থাকলেও একে অপরের ভাষা বুঝতে পারবে না!',
          ], true),

          h2('১.২ কার্যকর ডেটা কমিউনিকেশনের ৪টি মাপকাঠি'),
          p('একটি নেটওয়ার্ক কতটা ভালো কাজ করছে, তা বিচার করা হয় ৪টি মূল বৈশিষ্ট্য দিয়ে:'),
          table(
            ['মাপকাঠি', 'বাংলা অর্থ', 'কী বোঝায়?'],
            [
              ['Delivery', 'সঠিক গন্তব্যে পৌঁছানো', 'ডেটা অবশ্যই নির্দিষ্ট প্রাপকের কাছেই পৌঁছাতে হবে, অন্য কারো কাছে নয়।'],
              ['Accuracy', 'নির্ভুলতা', 'পথে নয়েজ বা বিট ফ্লিপের কারণে ডেটা বিকৃত হলে চলবে না—যা পাঠানো হয়েছে, হুবহু তাই পেতে হবে।'],
              ['Timeliness', 'সময়ানুবর্তিতা', 'নির্দিষ্ট সময়ের মধ্যে ডেটা পৌঁছানো জরুরি। লাইভ ভিডিও কলে ৫ সেকেন্ড পর অডিও এলে তার কোনো দাম নেই!'],
              ['Jitter', 'প্যাকেট আসার সময়ের তারতম্য', 'ধারাবাহিক প্যাকেটগুলো পৌঁছানোর সময়ের অসম পার্থক্য। Jitter বেশি হলে ভিডিও কল বা গেমে ল্যাগ হয়।'],
            ]
          ),

          h2('১.৩ ডেটা ফ্লো-এর ৩টি ধরন (Data Flow Modes)'),
          p('দুটি ডিভাইসের মধ্যে ডেটা কোন দিকে প্রবাহিত হবে তার ওপর ভিত্তি করে কমিউনিকেশন ৩ প্রকার:'),
          table(
            ['মোড', 'দিকনির্দেশনা', 'বাস্তব উদাহরণ'],
            [
              ['Simplex', 'একমুখী (শুধু Sender → Receiver)', 'কিবোর্ড থেকে মনিটর, টিভি বা রেডিও ব্রডকাস্ট'],
              ['Half-Duplex', 'দ্বিমুখী, কিন্তু এক সময়ে একজন পাঠাতে পারে', 'পুলিশ বা সিকিউরিটির ওয়াকি-টকি (Walkie-Talkie)'],
              ['Full-Duplex', 'দ্বিমুখী, একই সময়ে দুজনই পাঠাতে ও গ্রহণ করতে পারে', 'ফোন কল, আধুনিক Ethernet ও ফাইবার ইন্টারনেট'],
            ]
          ),

          h2('১.৪ নেটওয়ার্কের পরিধি: LAN, MAN ও WAN'),
          list([
            'LAN (Local Area Network): একটি ঘর, অফিস বা ক্যাম্পাসের ভেতরের নেটওয়ার্ক (যেমন তোমার বাসার Wi-Fi রাউটার)। গতি অনেক বেশি, ডিলে কম।',
            'MAN (Metropolitan Area Network): একটি শহরের ভেতরে একাধিক অফিস বা ক্যাম্পাস যুক্ত করে (যেমন শহরের কেবল টিভি বা ISP মেট্রো নেটওয়ার্ক)।',
            'WAN (Wide Area Network): দেশ বা মহাদেশজুড়ে বিস্তৃত নেটওয়ার্ক। পুরো ইন্টারনেট হলো পৃথিবীর সবচেয়ে বড় WAN!',
          ]),

          tip(
            'Jitter আর Latency এক জিনিস নয়!',
            'Latency হলো একটা প্যাকেট যেতে মোট কত সময় লাগল (যেমন 40 ms)। আর Jitter হলো একটার পর একটা প্যাকেটের Latency কতটা ওঠানামা করছে (যেমন একটা 40 ms, পরেরটা 95 ms, তার পরেরটা 38 ms)। রিয়েল-টাইম অডিও/ভিডিওতে কম Jitter খুবই গুরুত্বপূর্ণ।'
          ),
          trap(
            'প্রোটোকল ছাড়া কানেকশন মানেই কমিউনিকেশন নয়',
            'দুটি কম্পিউটারের মধ্যে কেবল লাগানো থাকলেও যদি তারা একই প্রোটোকল না মানে, তবে কেউ কারো ডেটা বুঝতে পারবে না—ঠিক যেমন বাংলা আর জাপানি ভাষার দুজন মানুষ ফোনে যুক্ত থেকেও কথা বুঝতে পারে না।'
          ),
        ],
      },
      {
        id: 'ch-02',
        slug: 'ch-02',
        label: 'অধ্যায় ২',
        title: 'নেটওয়ার্ক টপোলজি (Topologies)',
        blocks: [
          p('একটা শহরের রাস্তাগুলো কীভাবে সাজানো থাকবে—সব বাড়ি কি একটা কেন্দ্রীয় চত্বরের সাথে যুক্ত থাকবে, নাকি গোল রিং রোডে, নাকি প্রতিটি বাড়ির সাথে প্রতিটি বাড়ির সরাসরি রাস্তা থাকবে? নেটওয়ার্কের ডিভাইসগুলো শারীরিক বা লজিক্যালভাবে যে নকশায় সাজানো থাকে, তাকেই বলে নেটওয়ার্ক টপোলজি (Network Topology)।'),

          h2('২.১ পাঁচটি প্রধান নেটওয়ার্ক টপোলজি'),
          list([
            'Mesh Topology: প্রতিটি ডিভাইস নেটওয়ার্কের বাকি প্রতিটি ডিভাইসের সাথে ডেডিকেটেড পয়েন্ট-টু-পয়েন্ট লিংকে যুক্ত। সর্বোচ্চ নির্ভরযোগ্যতা, কিন্তু কেবল খরচ বিশাল!',
            'Star Topology: প্রতিটি ডিভাইস একটি কেন্দ্রীয় হাব (Hub) বা সুইচের (Switch) সাথে যুক্ত। আধুনিক LAN-এ সবচেয়ে জনপ্রিয়।',
            'Bus Topology: একটি মূল ব্যাকবোন কেবলের সাথে ড্রপ লাইন দিয়ে সব ডিভাইস যুক্ত। সস্তা, কিন্তু মূল কেবল কাটলে পুরো নেটওয়ার্ক বন্ধ!',
            'Ring Topology: প্রতিটি ডিভাইস ঠিক তার ডান ও বাম পাশের প্রতিবেশীর সাথে যুক্ত হয়ে একটি বৃত্ত তৈরি করে। সিগন্যাল একদিকে ঘুরে।',
            'Hybrid Topology: দুই বা ততোধিক টপোলজির সমন্বয় (যেমন একাধিক Star নেটওয়ার্ক একটি Bus বা Mesh ব্যাকবোনে যুক্ত)। বড় প্রতিষ্ঠান ও ইন্টারনেটে এটাই ব্যবহৃত হয়।',
          ]),

          h2('২.২ টপোলজি তুলনা টেবিল'),
          table(
            ['টপোলজি', 'nটি নোডে লিংক সংখ্যা', 'ফল্ট টলারেন্স (Fault Tolerance)', 'প্রধান অসুবিধা'],
            [
              ['Mesh (Full-Duplex)', 'n(n - 1) / 2', 'সর্বোচ্চ—একটি লিংক কাটলেও বিকল্প পথ আছে', 'কেবল ও পোর্টের সংখ্যা দ্রুত বেড়ে যায়'],
              ['Star', 'n', 'ভালো—একটি নোডের কেবল কাটলে বাকি সবাই চলে', 'কেন্দ্রীয় Switch/Hub নষ্ট হলে পুরো নেটওয়ার্ক ডাউন'],
              ['Bus', '১টি ব্যাকবোন + n ড্রপ লাইন', 'দুর্বল—ব্যাকবোন কাটলে সব বন্ধ', 'নতুন নোড যোগ করা ও ফল্ট খোঁজা কঠিন'],
              ['Ring', 'n', 'দুর্বল (ডুয়াল রিং না হলে)', 'একটি নোড বা লিংক নষ্ট হলে পুরো রিং থেমে যায়'],
              ['Hybrid', 'ডিজাইনের ওপর নির্ভরশীল', 'খুব ভালো ও স্কেলেবল', 'ডিজাইন ও রক্ষণাবেক্ষণ তুলনামূলক জটিল'],
            ]
          ),

          h2('২.৩ Mesh বনাম Star লিংক ক্যালকুলেটর (JS ডেমো)'),
          p('Mesh টপোলজিতে `n`টি ডিভাইসের জন্য প্রতিটি ডিভাইসে `(n - 1)`টি I/O পোর্ট লাগে এবং মোট ডুপ্লেক্স লিংক লাগে `n(n - 1) / 2`। নিচের JavaScript কোডটি চালিয়ে দেখো ডিভাইস বাড়লে লিংক কীভাবে বিস্ফোরকের মতো বাড়ে:'),
          js(`
function topologyLinks(n) {
  return {
    devices: n,
    meshLinks: (n * (n - 1)) / 2,
    meshPortsPerNode: n - 1,
    starLinks: n,
    ringLinks: n,
  };
}

for (const n of [4, 6, 10, 50]) {
  const info = topologyLinks(n);
  console.log(
    \`n=\${info.devices} => Mesh: \${info.meshLinks} links (\${info.meshPortsPerNode} ports/node) | Star: \${info.starLinks} | Ring: \${info.ringLinks}\`
  );
}
`),

          tip(
            'পরীক্ষা বা ইন্টারভিউয়ের শর্টকাট সূত্র',
            'Mesh টপোলজিতে `n`টি নোড থাকলে Duplex লিংক = `n(n - 1) / 2`। তবে যদি প্রশ্ন করে Simplex (একমুখী) লিংক কয়টি লাগবে, তবে উত্তর হবে দ্বিগুণ: `n(n - 1)`!'
          ),
          trap(
            'Star টপোলজির Single Point of Failure',
            'Star টপোলজি রক্ষণাবেক্ষণে দারুণ সহজ হলেও কেন্দ্রীয় Switch বা Hub-টিই হলো Single Point of Failure। এজন্য বড় ডেটা সেন্টারে ব্যাকআপ (Redundant) সুইচ রাখা হয়।'
          ),
        ],
      },
      {
        id: 'ch-03',
        slug: 'ch-03',
        label: 'অধ্যায় ৩',
        title: 'OSI মডেল ও TCP/IP স্ট্যাক',
        blocks: [
          p('ধরো তুমি ঢাকায় বসে লন্ডনের একটা সার্ভারে ছবি পাঠাচ্ছ। এর ভেতরে বৈদ্যুতিক সিগন্যাল, MAC অ্যাড্রেস, IP রাউটিং, প্যাকেট হারালে পুনরায় পাঠানো, এনক্রিপশন আর ব্রাউজারে ছবি দেখানো—সব কাজ একসাথে একটা বিশাল সফটওয়্যারে করলে সেটা সামলানো অসম্ভব হতো! তাই নেটওয়ার্কিংকে ছোট ছোট স্তরে বা লেয়ারে ভাগ করা হয়েছে।'),

          h2('৩.১ OSI মডেলের ৭টি লেয়ার (Open Systems Interconnection)'),
          p('ISO-এর তৈরি OSI মডেল নেটওয়ার্কিং শেখার সবচেয়ে পরিষ্কার মানচিত্র। নিচ থেকে ওপরে (Layer 1 → Layer 7) প্রতিটি লেয়ারের দায়িত্ব নিচে দেওয়া হলো:'),
          table(
            ['লেয়ার', 'নাম', 'ডেটা ইউনিট (PDU)', 'মূল কাজ ও উদাহরণ'],
            [
              ['Layer 7', 'Application', 'Data', 'ব্যবহারকারীর অ্যাপকে নেটওয়ার্ক সেবা দেয় (HTTP, DNS, SMTP, FTP)'],
              ['Layer 6', 'Presentation', 'Data', 'ডেটা ফরম্যাট অনুবাদ, এনক্রিপশন (TLS/SSL) ও কম্প্রেশন'],
              ['Layer 5', 'Session', 'Data', 'দুই ডিভাইসের মধ্যে সেশন তৈরি, বজায় রাখা ও সমাপ্ত করা'],
              ['Layer 4', 'Transport', 'Segment / Datagram', 'প্রসেস-টু-প্রসেস ডেলিভারি, পোর্ট নম্বর, Flow ও Error Control (TCP, UDP)'],
              ['Layer 3', 'Network', 'Packet', 'লজিক্যাল অ্যাড্রেসিং (IP) ও সেরা পথ নির্বাচন বা রাউটিং (IPv4, IPv6, ICMP)'],
              ['Layer 2', 'Data Link', 'Frame', 'হপ-টু-হপ ডেলিভারি, ফিজিক্যাল অ্যাড্রেস (MAC), এরর ডিটেকশন (Ethernet, Wi-Fi)'],
              ['Layer 1', 'Physical', 'Bits', 'বিটগুলোকে ইলেকট্রিক, লাইট বা রেডিও সিগন্যালে রূপান্তর (কেবল, হাব, রিপিটার)'],
            ]
          ),

          h2('৩.২ Encapsulation ও Decapsulation কীভাবে কাজ করে?'),
          p('Sender যখন ডেটা পাঠায়, তখন Layer 7 থেকে Layer 1-এ নামার সময় প্রতিটি লেয়ার ডেটার সামনে নিজের একটি Header (আর Data Link লেয়ারে শেষে একটি Trailer) জুড়ে দেয়—ঠিক যেমন একটা চিঠিকে খামের ভেতর, তারপর প্যাকেটের ভেতর, তারপর কার্টনের ভেতর ভরা হয়! এই প্রক্রিয়াকে বলে Encapsulation।'),
          textCode(`
Sender (Encapsulation: ওপর → নিচ)              Receiver (Decapsulation: নিচ → ওপর)
-----------------------------------            ------------------------------------
[Data]                      (L7-L5)            [Data]                       (L7-L5)
[TCP Hdr | Data]            (L4: Segment)      [TCP Hdr | Data]             (L4)
[IP Hdr | TCP | Data]       (L3: Packet)       [IP Hdr | TCP | Data]        (L3)
[MAC Hdr | IP | TCP | FCS]  (L2: Frame)        [MAC Hdr | IP | TCP | FCS]   (L2)
010110010110...             (L1: Bits)   ===>  010110010110...              (L1)
`),
          p('Receiver-এর কাছে বিটগুলো পৌঁছানোর পর Layer 1 থেকে Layer 7-এ ওঠার সময় প্রতিটি লেয়ার নিজের Header/Trailer খুলে পড়ে এবং ভেতরের আসল ডেটা ওপরের লেয়ারে পাঠিয়ে দেয়—একে বলে Decapsulation।'),

          h2('৩.৩ OSI বনাম TCP/IP মডেল'),
          p('OSI একটি চমৎকার তাত্ত্বিক রেফারেন্স মডেল, কিন্তু বাস্তব ইন্টারনেট চলে TCP/IP (4-layer বা 5-layer) স্ট্যাকের ওপর!'),
          table(
            ['OSI (7 Layers)', 'TCP/IP (4 Layers)', 'TCP/IP-তে জনপ্রিয় প্রোটোকল'],
            [
              ['Application, Presentation, Session (L7–L5)', 'Application Layer', 'HTTP/HTTPS, DNS, DHCP, SSH, SMTP'],
              ['Transport (L4)', 'Transport Layer', 'TCP, UDP'],
              ['Network (L3)', 'Internet Layer', 'IPv4, IPv6, ICMP, ARP'],
              ['Data Link, Physical (L2–L1)', 'Network Access / Link Layer', 'Ethernet, Wi-Fi (802.11), PPP'],
            ]
          ),

          tip(
            '৭টি লেয়ার মনে রাখার সহজ সূত্র',
            'নিচ থেকে ওপরে (L1 → L7): "Please Do Not Throw Sausage Pizza Away" — Physical, Data Link, Network, Transport, Session, Presentation, Application। অথবা ওপর থেকে নিচে (L7 → L1): "All People Seem To Need Data Processing"!'
          ),
          trap(
            'Router কোন লেয়ারে আর Switch কোন লেয়ারে কাজ করে?',
            'সাধারণ Hub/Repeater কাজ করে Layer 1-এ, সাধারণ Switch/Bridge কাজ করে Layer 2-এ (MAC দেখে), আর Router কাজ করে Layer 3-এ (IP দেখে)। এই তিনটা পার্থক্য ইন্টারভিউতে বারবার আসে!'
          ),
        ],
      },
    ],
  },
  {
    id: 'part-2',
    number: '২',
    title: 'IP অ্যাড্রেসিং ও সাবনেটিং',
    summary: 'বাইনারি অক্টেট, IPv4, Classful বনাম CIDR অ্যাড্রেসিং, সাবনেটিং, VLSM এবং সুপারনেটিং',
    chapters: [
      {
        id: 'ch-04',
        slug: 'ch-04',
        label: 'অধ্যায় ৪',
        title: 'বাইনারি, অক্টেট ও IPv4 পরিচিতি',
        blocks: [
          p('চিঠি পাঠাতে যেমন বাড়ির ঠিকানা লাগে, ইন্টারনেটে প্রতিটি ডিভাইসকে খুঁজে পেতে তেমনি একটি অনন্য ঠিকানা লাগে—যার নাম IP Address (Internet Protocol Address)। IPv4 ঠিকানা দেখতে মানুষের জন্য দশমিক (`192.168.1.10`), কিন্তু রাউটার আর কম্পিউটার আসলে দেখে ৩২টি বাইনারি বিট!'),

          h2('৪.১ অক্টেট ও বাইনারি ওজন (128 থেকে 1)'),
          p('একটি IPv4 অ্যাড্রেস মোট 32 বিটের, যা ডট (`.`) দিয়ে ৪টি ৮-বিটের ভাগে বিভক্ত। প্রতিটি ৮-বিট ভাগকে বলে একটি Octet। প্রতিটি অক্টেটের মান `0` থেকে `255` পর্যন্ত হতে পারে।'),
          table(
            ['বিট পজিশন', '2^7', '2^6', '2^5', '2^4', '2^3', '2^2', '2^1', '2^0'],
            [
              ['ওজন (Weight)', '128', '64', '32', '16', '8', '4', '2', '1'],
              ['উদাহরণ: 192', '1', '1', '0', '0', '0', '0', '0', '0'],
              ['উদাহরণ: 168', '1', '0', '1', '0', '1', '0', '0', '0'],
            ]
          ),
          p('খেয়াল করো: `128 + 64 = 192`, তাই `192`-এর বাইনারি হলো `11000000`। আর `128 + 32 + 8 = 168`, তাই `168`-এর বাইনারি `10101000`!'),

          h2('৪.২ Network ID, Host ID, IANA ও বিশেষ অ্যাড্রেস'),
          p('প্রতিটি IPv4 অ্যাড্রেসের দুটি অংশ থাকে: Network ID (কোন মহল্লা বা নেটওয়ার্ক) এবং Host ID (সেই মহল্লার কোন বাড়ি বা ডিভাইস)। বিশ্বব্যাপী পাবলিক IP অ্যাড্রেস বরাদ্দ ও সমন্বয় করে IANA (Internet Assigned Numbers Authority)।'),
          list([
            'মোট IPv4 অ্যাড্রেস সংখ্যা: 2^32 = 4,294,967,296 (প্রায় ৪৩০ কোটি)।',
            'Loopback Address (`127.0.0.1` বা পুরো `127.0.0.0/8`): নিজের কম্পিউটারের নিজেকেই টেস্ট করার ঠিকানা (`localhost`)।',
            'Private IP Ranges (RFC 1918): `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`—এগুলো বাসা বা অফিসের ভেতরে বিনামূল্যে ব্যবহার করা যায়, সরাসরি পাবলিক ইন্টারনেটে রাউট হয় না।',
            'Broadcast Address: নেটওয়ার্কের সব হোস্টের কাছে একসাথে প্যাকেট পাঠাতে ব্যবহৃত হয় (যেমন `255.255.255.255` বা সাবনেটের শেষ IP)।',
          ]),

          h2('৪.৩ IPv4 ↔ Binary কনভার্টার (রানযোগ্য JS ডেমো)'),
          p('যেকোনো IPv4 অ্যাড্রেসকে ৩২-বিট বাইনারিতে এবং ৩২-বিট বাইনারি থেকে আবার IPv4-এ রূপান্তর করে দেখো:'),
          js(`
function ipv4ToBinary(ip) {
  const octets = ip.split('.').map(Number);
  if (octets.length !== 4 || octets.some((o) => Number.isNaN(o) || o < 0 || o > 255)) {
    throw new Error('Invalid IPv4: ' + ip);
  }
  return octets.map((o) => o.toString(2).padStart(8, '0')).join('.');
}

function binaryToIpv4(bin) {
  return bin
    .split('.')
    .map((bits) => parseInt(bits, 2))
    .join('.');
}

const samples = ['192.168.1.10', '127.0.0.1', '10.0.0.1', '255.255.255.0'];
for (const ip of samples) {
  const bin = ipv4ToBinary(ip);
  console.log(\`\${ip.padEnd(15)} => \${bin} => \${binaryToIpv4(bin)}\`);
}
`),

          tip(
            '৮টি সংখ্যা মুখস্থ রাখলেই সাবনেটিং জলবৎ তরলং!',
            '`128, 64, 32, 16, 8, 4, 2, 1` এবং এদের ক্রমযোগফল `128, 192, 224, 240, 248, 252, 254, 255`—এই ৮টি সংখ্যা মনে রাখলে কাগজ-কলম ছাড়াই তুমি যেকোনো সাবনেট মাস্ক বলে দিতে পারবে।'
          ),
          trap(
            'কোনো অক্টেট কখনোই 255-এর বেশি হতে পারে না',
            '`192.168.256.1` একটি অবৈধ IPv4 অ্যাড্রেস, কারণ ৮ বিটে সর্বোচ্চ মান `11111111` = `255`। আবার অক্টেটে শূন্যের আগে অপ্রয়োজনীয় শূন্য (যেমন `010`) লেখাও এড়িয়ে চলা উচিত, অনেক টুল সেটাকে অক্টাল (Octal) ধরে বসে!'
          ),
        ],
      },
      {
        id: 'ch-05',
        slug: 'ch-05',
        label: 'অধ্যায় ৫',
        title: 'Classful অ্যাড্রেসিং (Class A–E)',
        blocks: [
          p('ইন্টারনেটের শুরুর দিকে (১৯৮০-এর দশকে) IPv4 অ্যাড্রেসগুলোকে ৫টি স্থির ক্লাসে ভাগ করা হয়েছিল—Class A, B, C, D এবং E। প্রথম অক্টেটের শুরুর কয়েকটি বিট দেখেই রাউটার বুঝে যেত অ্যাড্রেসটি কোন ক্লাসের এবং তার Network ID ও Host ID কোথায় ভাগ হয়েছে।'),

          h2('৫.১ Class A থেকে Class E সম্পূর্ণ ছক'),
          table(
            ['ক্লাস', 'শুরুর বিট', 'প্রথম অক্টেট রেঞ্জ', 'ডিফল্ট মাস্ক', 'প্রতি নেটওয়ার্কে ব্যবহারযোগ্য হোস্ট', 'ব্যবহার'],
            [
              ['Class A', '0', '0 – 127 (1–126 ব্যবহারযোগ্য)', '255.0.0.0 (/8)', '2^24 - 2 = 16,777,214', 'বিশাল প্রতিষ্ঠান'],
              ['Class B', '10', '128 – 191', '255.255.0.0 (/16)', '2^16 - 2 = 65,534', 'মাঝারি থেকে বড় প্রতিষ্ঠান'],
              ['Class C', '110', '192 – 223', '255.255.255.0 (/24)', '2^8 - 2 = 254', 'ছোট অফিস ও হোম LAN'],
              ['Class D', '1110', '224 – 239', 'প্রযোজ্য নয়', 'Multicast গ্রুপ', 'মাল্টিকাস্টিং (ভিডিও স্ট্রিম, OSPF)'],
              ['Class E', '1111', '240 – 255', 'প্রযোজ্য নয়', 'সংরক্ষিত', 'গবেষণা ও পরীক্ষামূলক কাজ'],
            ]
          ),

          h2('৫.২ কেন Classful অ্যাড্রেসিং ব্যর্থ হলো? (IP অপচয়ের গল্প)'),
          p('ধরো তোমার কোম্পানির দরকার মাত্র ৫০০টি পাবলিক IP অ্যাড্রেস। Classful যুগে তোমার সামনে কী বিকল্প ছিল?'),
          list([
            'Class C নিলে পাবে মাত্র 254টি হোস্ট—তোমার ৫০০টি হোস্টের জন্য যথেষ্ট নয়!',
            'তাই বাধ্য হয়ে তোমাকে নিতে হতো একটি Class B ব্লক, যেখানে আছে 65,534টি হোস্ট!',
            'ফলাফল: তোমার দরকার ৫০০টি, কিন্তু নষ্ট বা অব্যবহৃত পড়ে রইল 65,034টি মূল্যবান IPv4 অ্যাড্রেস—প্রায় ৯৯.২% অপচয়!',
          ]),
          p('এই বিশাল IP অপচয় ঠেকাতেই ১৯৯৩ সালে Classful অ্যাড্রেসিং বাদ দিয়ে চালু করা হয় Classless অ্যাড্রেসিং বা CIDR (Classless Inter-Domain Routing)—যা আমরা পরের অধ্যায়ে শিখব।'),

          tip(
            'ব্যবহারযোগ্য হোস্টে "- 2" কেন বিয়োগ হয়?',
            'প্রতিটি নেটওয়ার্কের একদম প্রথম IP-টি সংরক্ষিত থাকে Network ID হিসেবে (সব হোস্ট বিট `0`) এবং একদম শেষ IP-টি সংরক্ষিত থাকে Broadcast Address হিসেবে (সব হোস্ট বিট `1`)। তাই এই দুটি IP কোনো ডিভাইসকে দেওয়া যায় না—ফলে usable hosts = `2^h - 2`।'
          ),
          trap(
            '127.x.x.x কিন্তু Class A-এর সাধারণ নেটওয়ার্ক নয়!',
            'গাণিতিকভাবে `127` (`01111111`) Class A রেঞ্জের ভেতর পড়লেও পুরো `127.0.0.0/8` ব্লকটি Loopback টেস্টিংয়ের জন্য সংরক্ষিত। আর `0.0.0.0/8` সংরক্ষিত ডিফল্ট/বর্তমান নেটওয়ার্ক বোঝাতে।'
          ),
        ],
      },
      {
        id: 'ch-06',
        slug: 'ch-06',
        label: 'অধ্যায় ৬',
        title: 'Classless অ্যাড্রেসিং (CIDR) ও সাবনেট মাস্ক',
        blocks: [
          p('Classful অ্যাড্রেসিংয়ের অপচয় দূর করতে এসেছিল CIDR (Classless Inter-Domain Routing)। এখানে কোনো ধরাবাঁধা Class A/B/C নেই—তুমি `/n` প্রিফিক্স নোটেশন দিয়ে ঠিক যতগুলো বিট দরকার, ততগুলো বিট নেটওয়ার্কের জন্য নির্ধারণ করতে পারো!'),

          h2('৬.১ Slash Notation (`/n`) ও Subnet Mask'),
          p('`192.168.10.25/26` লেখার অর্থ হলো: প্রথম `26`টি বিট হলো Network Prefix (মাস্কে সব `1`), আর বাকি `32 - 26 = 6`টি বিট হলো Host ID (মাস্কে সব `0`)।'),
          list([
            'মোট IP সংখ্যা = `2^(32 - n)`। যেমন `/26`-এর জন্য `2^6 = 64`টি IP।',
            'ব্যবহারযোগ্য হোস্ট = `2^(32 - n) - 2`। যেমন `/26`-এর জন্য `64 - 2 = 62`টি হোস্ট।',
            'Network Address (First IP) = `IP AND SubnetMask` (বিটওয়াইজ AND অপারেশন)।',
            'Broadcast Address (Last IP) = `Network Address OR (~SubnetMask)`।',
          ]),

          h2('৬.২ একটি বৈধ CIDR ব্লকের ৩টি নিয়ম'),
          list([
            'ব্লকের সব অ্যাড্রেস পরপর (Contiguous) হতে হবে।',
            'ব্লকের আকার অবশ্যই `2`-এর ঘাত (`2^k`) হতে হবে (যেমন 4, 8, 16, 32, 64, 128, 256...)।',
            'ব্লকের প্রথম অ্যাড্রেসটি অবশ্যই ব্লকের আকার দিয়ে নিঃশেষে বিভাজ্য হতে হবে! (যেমন 64 সাইজের ব্লক `0`, `64`, `128`, `192` থেকে শুরু হতে পারে, `32` থেকে নয়।)',
          ], true),

          h2('৬.৩ CIDR সাবনেট ক্যালকুলেটর (রানযোগ্য JS ডেমো)'),
          p('নিচের কোডটি যেকোনো CIDR ইনপুট নিয়ে সাবনেট মাস্ক, Network ID, Broadcast Address, প্রথম-শেষ ব্যবহারযোগ্য হোস্ট এবং মোট হোস্ট সংখ্যা বের করে দেয়—চালিয়ে পরীক্ষা করে দেখো!'),
          js(`
function ipToInt(ip) {
  return ip.split('.').reduce((acc, oct) => ((acc << 8) | Number(oct)) >>> 0, 0);
}

function intToIp(num) {
  return [(num >>> 24) & 255, (num >>> 16) & 255, (num >>> 8) & 255, num & 255].join('.');
}

function analyzeCidr(cidr) {
  const [ip, prefixStr] = cidr.split('/');
  const prefix = Number(prefixStr);
  const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const ipInt = ipToInt(ip);
  const network = (ipInt & mask) >>> 0;
  const broadcast = (network | (~mask >>> 0)) >>> 0;
  const totalIps = 2 ** (32 - prefix);
  const usableHosts = prefix >= 31 ? 0 : totalIps - 2;

  return {
    cidr,
    mask: intToIp(mask),
    network: intToIp(network),
    broadcast: intToIp(broadcast),
    firstHost: usableHosts > 0 ? intToIp(network + 1) : 'N/A',
    lastHost: usableHosts > 0 ? intToIp(broadcast - 1) : 'N/A',
    usableHosts,
  };
}

for (const sample of ['192.168.10.25/26', '10.20.30.40/20', '172.16.5.130/28']) {
  const r = analyzeCidr(sample);
  console.log(\`\${r.cidr} | Mask: \${r.mask} | Net: \${r.network} | Bcast: \${r.broadcast} | Hosts: \${r.firstHost} - \${r.lastHost} (\${r.usableHosts})\`);
}
`),

          tip(
            'JavaScript-এ `>>> 0` কেন ব্যবহার করা হলো?',
            'JavaScript-এর বিটওয়াইজ অপারেটরগুলো ৩২-বিট সাইনড ইন্টিজার নিয়ে কাজ করে, তাই প্রথম বিট `1` হলে সংখ্যা ঋণাত্মক হয়ে যায়। শেষে `>>> 0` (unsigned right shift by 0) দিলে সেটি নিখুঁত 32-bit unsigned integer হয়ে যায়!'
          ),
          trap(
            'যেকোনো IP থেকে সাবনেট শুরু করা যায় না!',
            'ধরো কেউ বলল `192.168.1.32/26` হলো একটি নেটওয়ার্ক আইডি। ভুল! `/26`-এর ব্লক সাইজ `64`, আর `32` সংখ্যাটি `64` দিয়ে বিভাজ্য নয়। এর আসল নেটওয়ার্ক আইডি হলো `192.168.1.0/26`।'
          ),
        ],
      },
      {
        id: 'ch-07',
        slug: 'ch-07',
        label: 'অধ্যায় ৭',
        title: 'সাবনেটিং ও VLSM (Subnetting)',
        blocks: [
          p('ধরো তোমার অফিস পেল `192.168.1.0/24` (মোট 256টি IP)। কিন্তু অফিসে ৪টা আলাদা বিভাগ আছে—Engineering, Design, HR আর Guest Wi-Fi। সবাইকে এক বিশাল নেটওয়ার্কে রাখলে ব্রডকাস্ট ট্রাফিক বাড়বে আর সিকিউরিটি ঝুঁকি তৈরি হবে। একটা বড় নেটওয়ার্ককে ছোট ছোট উপ-নেটওয়ার্কে ভাগ করার কৌশলই হলো Subnetting!'),

          h2('৭.১ Fixed-Length Subnetting (FLSM): হোস্ট বিট ধার করা'),
          p('হোস্ট অংশ থেকে `s`টি বিট ধার করলে মোট `2^s`টি সমান আকারের সাবনেট তৈরি হয়, আর প্রতিটি সাবনেটে হোস্ট বিট কমে দাঁড়ায় `h - s`। যেমন `192.168.1.0/24`-কে ৪টি সমান সাবনেটে ভাগ করতে `s = 2` বিট ধার করব (`2^2 = 4`), নতুন প্রিফিক্স হবে `/24 + 2 = /26` (প্রতিটিতে 64টি IP, 62টি ব্যবহারযোগ্য হোস্ট):'),
          table(
            ['সাবনেট', 'CIDR', 'ব্যবহারযোগ্য রেঞ্জ', 'Broadcast'],
            [
              ['সাবনেট ১', '192.168.1.0/26', '192.168.1.1 – 192.168.1.62', '192.168.1.63'],
              ['সাবনেট ২', '192.168.1.64/26', '192.168.1.65 – 192.168.1.126', '192.168.1.127'],
              ['সাবনেট ৩', '192.168.1.128/26', '192.168.1.129 – 192.168.1.190', '192.168.1.191'],
              ['সাবনেট ৪', '192.168.1.192/26', '192.168.1.193 – 192.168.1.254', '192.168.1.255'],
            ]
          ),

          h2('৭.২ Variable Length Subnet Masking (VLSM)'),
          p('কিন্তু বাস্তবে সব বিভাগে সমান লোক থাকে না! ধরো Engineering-এ দরকার 100টি হোস্ট, Design-এ 50টি, HR-এ 20টি, আর দুটি রাউটারের পয়েন্ট-টু-পয়েন্ট লিংকে মাত্র 2টি হোস্ট। সবাইকে `/26` দিলে Engineering-এ জায়গা হবে না, আবার `/25` দিলে HR-এ প্রচুর IP নষ্ট হবে।'),
          p('এর সমাধান হলো VLSM—প্রতিটি সাবনেটকে তার প্রয়োজনমতো আলাদা আলাদা প্রিফিক্স দেওয়া। VLSM-এর সোনালি নিয়ম হলো: সবসময় সবচেয়ে বড় চাহিদার বিভাগকে আগে বরাদ্দ দাও, তারপর ক্রমান্বয়ে ছোটগুলোতে যাও!'),

          h2('৭.৩ অটোমেটিক VLSM অ্যালোকেটর (রানযোগ্য JS ডেমো)'),
          p('নিচের JavaScript ফাংশনটি একটি মূল CIDR ব্লক এবং প্রতিটি বিভাগের প্রয়োজনীয় হোস্ট সংখ্যা নিয়ে নিখুঁত VLSM সাবনেট টেবিল তৈরি করে দেবে:'),
          js(`
function ipToInt(ip) {
  return ip.split('.').reduce((acc, oct) => ((acc << 8) | Number(oct)) >>> 0, 0);
}
function intToIp(num) {
  return [(num >>> 24) & 255, (num >>> 16) & 255, (num >>> 8) & 255, num & 255].join('.');
}

function allocateVlsm(baseIp, requirements) {
  const sorted = [...requirements].sort((a, b) => b.hosts - a.hosts);
  let cursor = ipToInt(baseIp);
  const plan = [];

  for (const req of sorted) {
    const needed = req.hosts + 2; // Network ID + Broadcast
    const hostBits = Math.ceil(Math.log2(needed));
    const blockSize = 2 ** hostBits;
    const prefix = 32 - hostBits;
    const network = cursor;
    const broadcast = (network + blockSize - 1) >>> 0;

    plan.push({
      name: req.name,
      needed: req.hosts,
      cidr: \`\${intToIp(network)}/\${prefix}\`,
      usable: blockSize - 2,
      range: \`\${intToIp(network + 1)} - \${intToIp(broadcast - 1)}\`,
    });
    cursor = (broadcast + 1) >>> 0;
  }
  return plan;
}

const result = allocateVlsm('192.168.1.0', [
  { name: 'HR', hosts: 20 },
  { name: 'Engineering', hosts: 100 },
  { name: 'Router-Link', hosts: 2 },
  { name: 'Design', hosts: 50 },
]);

for (const row of result) {
  console.log(\`\${row.name.padEnd(12)} (need \${String(row.needed).padStart(3)}) => \${row.cidr.padEnd(18)} | usable: \${String(row.usable).padStart(3)} | \${row.range}\`);
}
`),

          tip(
            'VLSM-এ কেন বড় থেকে ছোট সাজাতে হয়?',
            'ছোট ব্লক (যেমন `/30`) আগে দিলে পরের অ্যাড্রেসটি হয়তো `4` হবে—যা একটি `/25` (128 সাইজের) ব্লকের জন্য বৈধ শুরুর অ্যাড্রেস নয়! বড় ব্লক আগে বরাদ্দ দিলে প্রতিটি পরবর্তী ব্লক স্বাভাবিকভাবেই নিজের আকার দিয়ে নিঃশেষে বিভাজ্য অ্যাড্রেস থেকে শুরু হয়।'
          ),
          trap(
            'প্রয়োজনীয় হোস্টে +2 যোগ করতে ভুলো না!',
            'ধরো কোনো বিভাগে ঠিক `64`টি হোস্ট দরকার। `/26` দিলে মোট IP হয় `64`, কিন্তু ব্যবহারযোগ্য হোস্ট মাত্র `62`! তাই `64`টি হোস্টের জন্য `64 + 2 = 66` ধরে `/25` (126টি ব্যবহারযোগ্য হোস্ট) নিতে হবে।'
          ),
        ],
      },
      {
        id: 'ch-08',
        slug: 'ch-08',
        label: 'অধ্যায় ৮',
        title: 'সুপারনেটিং (Supernetting) ও রাউটিং টেবিল',
        blocks: [
          p('সাবনেটিং মানে একটা বড় নেটওয়ার্ককে ভেঙে ছোট করা। আর সুপারনেটিং (Supernetting বা Route Aggregation) হলো ঠিক তার উল্টো—একাধিক সংলগ্ন ছোট নেটওয়ার্ককে একত্র করে একটি বড় CIDR ব্লক বানানো!'),

          h2('৮.১ সুপারনেটিং কেন দরকার?'),
          p('ইন্টারনেটের কোর রাউটারগুলোতে লাখ লাখ নেটওয়ার্কের পথ মনে রাখতে হয়। যদি একটা ISP-র অধীনে থাকা ৪টা `/24` নেটওয়ার্ককে (`192.168.0.0/24` থেকে `192.168.3.0/24`) আলাদা ৪টা এন্ট্রির বদলে মাত্র একটা এন্ট্রি `192.168.0.0/22` হিসেবে ঘোষণা করা যায়, তবে রাউটিং টেবিল ছোট হয় এবং প্যাকেট ফরোয়ার্ডিং অনেক দ্রুত হয়!'),

          h2('৮.২ সুপারনেটিংয়ের ৩টি শর্ত'),
          list([
            'ব্লকগুলো অবশ্যই পরপর (Contiguous) হতে হবে।',
            'একত্রিত করা ব্লকের সংখ্যা `2`-এর ঘাত (`2, 4, 8...`) হতে হবে এবং সব ব্লক সমান আকারের হতে হবে।',
            'প্রথম ব্লকের শুরুর IP-টি নতুন বড় ব্লকের আকার দিয়ে নিঃশেষে বিভাজ্য হতে হবে।',
          ], true),

          h2('৮.৩ রাউটিং টেবিল ও Longest Prefix Match'),
          p('একটা প্যাকেট রাউটারে এলে রাউটার তার Destination IP-টিকে রাউটিং টেবিলের প্রতিটি এন্ট্রির সাবনেট মাস্ক দিয়ে `AND` করে দেখে কোন কোন এন্ট্রির সাথে মিলছে। যদি একাধিক এন্ট্রির সাথে মিলে যায়, তবে রাউটার কোনটা বেছে নেবে?'),
          p('উত্তর: যার প্রিফিক্স দৈর্ঘ্য (`/n`) সবচেয়ে বড়—অর্থাৎ যে রুটটি সবচেয়ে সুনির্দিষ্ট (Most Specific)! একেই বলে Longest Prefix Match। আর কোনো রুটের সাথে না মিললে প্যাকেট যায় ডিফল্ট রুট `0.0.0.0/0`-এ।'),

          h2('৮.৪ Longest Prefix Match সিমুলেটর (রানযোগ্য JS ডেমো)'),
          js(`
function ipToInt(ip) {
  return ip.split('.').reduce((acc, oct) => ((acc << 8) | Number(oct)) >>> 0, 0);
}

const routingTable = [
  { cidr: '0.0.0.0/0', nextHop: 'ISP-Gateway (Default)' },
  { cidr: '192.168.0.0/22', nextHop: 'Supernet-Router-A' },
  { cidr: '192.168.2.0/24', nextHop: 'Branch-Router-B' },
  { cidr: '192.168.2.128/25', nextHop: 'Lab-Switch-C' },
];

function lookupRoute(destIp) {
  const destInt = ipToInt(destIp);
  let bestMatch = null;
  let bestPrefix = -1;

  for (const route of routingTable) {
    const [netIp, prefixStr] = route.cidr.split('/');
    const prefix = Number(prefixStr);
    const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
    if (((destInt & mask) >>> 0) === ((ipToInt(netIp) & mask) >>> 0)) {
      if (prefix > bestPrefix) {
        bestPrefix = prefix;
        bestMatch = route;
      }
    }
  }
  return bestMatch;
}

for (const ip of ['192.168.2.200', '192.168.2.50', '192.168.1.15', '8.8.8.8']) {
  const match = lookupRoute(ip);
  console.log(\`\${ip.padEnd(15)} => matched \${match.cidr.padEnd(18)} via \${match.nextHop}\`);
}
`),

          tip(
            'দুটি /24 মিলিয়ে /23, চারটি /24 মিলিয়ে /22',
            'যতবার ব্লক সংখ্যা দ্বিগুণ করবে, প্রিফিক্স থেকে `1` কমবে! ২টি `/24` = `/23`, ৪টি `/24` = `/22`, ৮টি `/24` = `/21`।'
          ),
          trap(
            'সুপারনেটে শুরুর অ্যাড্রেস মিলছে কি না যাচাই করো',
            '`192.168.1.0/24` আর `192.168.2.0/24` পরপর হলেও এদের একত্র করে `/23` বানানো যাবে না! কারণ `192.168.0.0/23` কভার করে `0` ও `1`, আর `192.168.2.0/23` কভার করে `2` ও `3`।'
          ),
        ],
      },
    ],
  },
  {
    id: 'part-3',
    number: '৩',
    title: 'Error Control ও Flow Control',
    summary: 'Parity, Hamming Distance, CRC, Checksum, নেটওয়ার্ক ডিলে, Stop-and-Wait এবং Sliding Window প্রোটোকল',
    chapters: [
      {
        id: 'ch-09',
        slug: 'ch-09',
        label: 'অধ্যায় ৯',
        title: 'Error Detection: Parity ও Hamming Distance',
        blocks: [
          p('ডেটা যখন তার বা বাতাসের মধ্য দিয়ে ইলেকট্রিক বা রেডিও সিগন্যাল হিসেবে ভ্রমণ করে, তখন ইলেকট্রোম্যাগনেটিক নয়েজ বা সিগন্যাল দুর্বল হওয়ার কারণে `0` হয়ে যেতে পারে `1`, বা `1` হয়ে যেতে পারে `0`! প্রাপক কীভাবে বুঝবে যে পথে ডেটা বদলে গেছে? এখানেই আসে Error Detection!'),

          h2('৯.১ Single-Bit Error বনাম Burst Error'),
          list([
            'Single-Bit Error: পুরো ডেটা ইউনিটে মাত্র ১টি বিট বদলে গেছে (`0 → 1` বা `1 → 0`)।',
            'Burst Error: ২ বা ততোধিক বিট বদলে গেছে। Burst-এর দৈর্ঘ্য মাপা হয় প্রথম বদলানো বিট থেকে শেষ বদলানো বিট পর্যন্ত (মাঝের বিটগুলো অক্ষত থাকলেও)। উচ্চগতির নেটওয়ার্কে Burst Error-ই বেশি ঘটে।',
          ]),

          h2('৯.২ Hamming Distance (`d_min`)'),
          p('সমান দৈর্ঘ্যের দুটি বাইনারি স্ট্রিংয়ের যতগুলো অবস্থানে বিট ভিন্ন, সেই সংখ্যাকে বলে তাদের Hamming Distance। সহজে বলতে গেলে: দুটি স্ট্রিংকে XOR করে ফলাফলে কয়টি `1` আছে তা গুনলেই Hamming Distance পাওয়া যায়!'),
          list([
            '`s`টি পর্যন্ত বিট এরর শনাক্ত (Detect) করতে কোডিং স্কিমের ন্যূনতম হ্যামিং ডিস্ট্যান্স হতে হবে: `d_min ≥ s + 1`।',
            '`t`টি পর্যন্ত বিট এরর সংশোধন (Correct) করতে ন্যূনতম হ্যামিং ডিস্ট্যান্স হতে হবে: `d_min ≥ 2t + 1`।',
          ]),

          h2('৯.৩ Even/Odd Parity ও 2D Parity'),
          p('সবচেয়ে সহজ এরর ডিটেকশন হলো Parity Bit। Even Parity-তে ডেটার সাথে এমন ১টি অতিরিক্ত বিট (`0` বা `1`) যোগ করা হয় যাতে পুরো কোডওয়ার্ডে মোট `1`-এর সংখ্যা জোড় (Even) হয়।'),
          p('তবে সাধারণ ১-বিট Parity শুধু বিজোড় সংখ্যক (1, 3, 5...) বিট এরর ধরতে পারে—২টি বিট একসাথে বদলে গেলে মোট `1`-এর সংখ্যা আবার জোড় হয়ে যায়, ফলে এরর ধরা পড়ে না! 2D Parity-তে সারি ও কলাম দুই দিকেই প্যারিটি বিট যোগ করে অনেক Burst Error-ও ধরা যায়।'),

          h2('৯.৪ Parity ও Hamming Distance ক্যালকুলেটর (JS ডেমো)'),
          js(`
function hammingDistance(a, b) {
  if (a.length !== b.length) throw new Error('Equal lengths required');
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) diff++;
  }
  return diff;
}

function addEvenParity(dataBits) {
  const ones = [...dataBits].filter((b) => b === '1').length;
  const parityBit = ones % 2 === 0 ? '0' : '1';
  return dataBits + parityBit;
}

function checkEvenParity(codeword) {
  const ones = [...codeword].filter((b) => b === '1').length;
  return ones % 2 === 0;
}

const data = '1011001';
const sent = addEvenParity(data);
const corrupted1Bit = '10100010';
const corrupted2Bit = '10000010';

console.log('Sent codeword (even parity):', sent);
console.log('Hamming distance (sent vs 1-bit err):', hammingDistance(sent, corrupted1Bit), '| Parity valid?', checkEvenParity(corrupted1Bit));
console.log('Hamming distance (sent vs 2-bit err):', hammingDistance(sent, corrupted2Bit), '| Parity valid?', checkEvenParity(corrupted2Bit));
`),

          tip(
            'Redundancy-ই এরর ধরার মূল চাবিকাঠি',
            'এরর ধরতে গেলে আসল ডেটার সাথে কিছু অতিরিক্ত (Redundant) বিট পাঠাতেই হয়। প্রাপক সেই অতিরিক্ত বিট যাচাই করেই বুঝে নেয় ডেটা পথে অক্ষত ছিল কি না।'
          ),
          trap(
            'Even Parity ২-বিট এররে নীরবে ব্যর্থ হয়!',
            'ওপরের ডেমোতেই দেখতে পাবে: ২টি বিট ফ্লিপ হওয়ার পরও `checkEvenParity` রিটার্ন করেছে `true`! তাই বাস্তব নেটওয়ার্কে (Ethernet, TCP/IP) শুধু Parity নয়, CRC ও Checksum ব্যবহার করা হয়।'
          ),
        ],
      },
      {
        id: 'ch-10',
        slug: 'ch-10',
        label: 'অধ্যায় ১০',
        title: 'CRC ও Checksum অ্যালগরিদম',
        blocks: [
          p('Parity বিটের দুর্বলতা কাটিয়ে বাস্তব নেটওয়ার্কে সবচেয়ে বেশি ব্যবহৃত দুটি শক্তিশালী Error Detection কৌশল হলো CRC (Cyclic Redundancy Check) এবং Internet Checksum। Ethernet ফ্রেমে ব্যবহৃত হয় CRC, আর IP, TCP, UDP হেডারে ব্যবহৃত হয় Checksum!'),

          h2('১০.১ CRC (Cyclic Redundancy Check) কীভাবে কাজ করে?'),
          p('CRC-তে ডেটা বিটকে একটি বিশাল বাইনারি সংখ্যা ধরে নিয়ে প্রেরক ও প্রাপকের পূর্বনির্ধারিত একটি Generator Polynomial (`G`, দৈর্ঘ্য `r + 1` বিট) দিয়ে মডিউলো-২ ভাগ (অর্থাৎ Carry ছাড়া XOR ভাগ) করা হয়:'),
          list([
            'ধাপ ১: আসল ডেটার শেষে `r`টি শূন্য (`0`) যোগ করো (যেখানে `r = G.length - 1`)।',
            'ধাপ ২: এই বর্ধিত ডেটাকে Generator `G` দিয়ে XOR ভাগ করে `r` বিটের ভাগশেষ (Remainder) বের করো—এটাই CRC বিট।',
            'ধাপ ৩: আসল ডেটার শেষে সেই `r`টি `0`-এর জায়গায় CRC বিটগুলো বসিয়ে পাঠিয়ে দাও।',
            'ধাপ ৪: প্রাপক পুরো কোডওয়ার্ডটিকে একই `G` দিয়ে XOR ভাগ করবে। ভাগশেষ সব `0` হলে ডেটা নির্ভুল, নইলে এরর হয়েছে!',
          ], true),

          h2('১০.২ Internet Checksum (One\'s Complement Sum)'),
          p('IPv4, TCP এবং UDP-তে ব্যবহৃত Internet Checksum আরও সহজ: ডেটাকে ১৬-বিট (বা উদাহরণে ৮-বিট) খণ্ডে ভাগ করে যোগ করা হয়। যোগফলে ক্যারি (Carry) থাকলে সেটি নিচে ঘুরিয়ে (Wrap-around) যোগ করা হয়, এবং শেষে সব বিট উল্টে (1\'s Complement) Checksum হিসেবে পাঠানো হয়। প্রাপক সব খণ্ড + Checksum যোগ করে উল্টে দিলে সব `0` পাবে!'),

          h2('১০.৩ CRC ও Checksum রানযোগ্য ডেমো (JavaScript)'),
          js(`
function xorSlice(a, b) {
  let out = '';
  for (let i = 1; i < b.length; i++) {
    out += a[i] === b[i] ? '0' : '1';
  }
  return out;
}

function crcRemainder(dividend, divisor) {
  const n = divisor.length;
  let tmp = dividend.slice(0, n);
  for (let i = n; i < dividend.length; i++) {
    tmp = (tmp[0] === '1' ? xorSlice(tmp, divisor) : tmp.slice(1)) + dividend[i];
  }
  return tmp[0] === '1' ? xorSlice(tmp, divisor) : tmp.slice(1);
}

// CRC Demo: Data = 100100, Generator = 1101 (x^3 + x^2 + 1)
const data = '100100';
const gen = '1101';
const crc = crcRemainder(data + '0'.repeat(gen.length - 1), gen);
const transmitted = data + crc;
console.log('CRC bits:', crc, '| Transmitted:', transmitted);
console.log('Receiver check (clean):', crcRemainder(transmitted, gen));
console.log('Receiver check (1-bit flip):', crcRemainder('101100' + crc, gen));

// 8-bit 1's Complement Checksum Demo
function checksum8(bytes) {
  let sum = bytes.reduce((acc, b) => acc + b, 0);
  while (sum > 0xff) {
    sum = (sum & 0xff) + (sum >> 8);
  }
  return (~sum) & 0xff;
}

const payload = [0x45, 0x00, 0x00, 0x3c];
const csum = checksum8(payload);
const verify = checksum8([...payload, csum]);
console.log('Checksum:', '0x' + csum.toString(16), '| Verify (0 = valid):', verify);
`),

          tip(
            'CRC হার্ডওয়্যারে অবিশ্বাস্য দ্রুত!',
            'CRC-তে কোনো যোগ-বিয়োগ বা ক্যারি প্রোপাগেশন নেই—শুধু XOR আর Shift রেজিস্টার! তাই নেটওয়ার্ক কার্ড (NIC) গিগাবিট গতিতে হার্ডওয়্যারেই CRC-32 যাচাই করে ফেলতে পারে।'
          ),
          trap(
            'Checksum কিন্তু TCP/IP-তে একাই ১০০% নিখুঁত নয়',
            'দুটো আলাদা খণ্ডে এমনভাবে বিট বদলালে যাতে মোট যোগফল আগের মতোই থাকে, Checksum সেটা ধরতে পারে না। তবু সফটওয়্যারে গণনা করা সহজ বলেই TCP/UDP-তে এটি ব্যবহৃত হয়, আর নিচে Ethernet লেয়ারে শক্তিশালী CRC-32 সুরক্ষা দেয়।'
          ),
        ],
      },
      {
        id: 'ch-11',
        slug: 'ch-11',
        label: 'অধ্যায় ১১',
        title: 'নেটওয়ার্ক ডিলে ও Stop-and-Wait প্রোটোকল',
        blocks: [
          p('তোমার কম্পিউটার থেকে একটা প্যাকেট সার্ভারে গিয়ে উত্তর ফিরে আসতে ঠিক কত সময় লাগে? এই সময়টা ৪ ধরনের ডিলের যোগফল—যা নেটওয়ার্ক পারফরম্যান্স বোঝার মূল ভিত্তি।'),

          h2('১১.১ চার ধরনের নেটওয়ার্ক ডিলে'),
          table(
            ['ডিলের নাম', 'সূত্র', 'কিসের ওপর নির্ভর করে?'],
            [
              ['Transmission Delay (Tt)', 'L / B (প্যাকেট সাইজ / ব্যান্ডউইথ)', 'সব বিট লিংকে তুলে দিতে যে সময় লাগে'],
              ['Propagation Delay (Tp)', 'd / v (দূরত্ব / সিগন্যালের বেগ)', 'একটি বিট তারের এক মাথা থেকে আরেক মাথায় যেতে যে সময় লাগে'],
              ['Queuing Delay', 'ট্রাফিক লোডের ওপর নির্ভরশীল', 'রাউটারের বাফারে লাইনে দাঁড়িয়ে থাকার সময়'],
              ['Processing Delay', 'হার্ডওয়্যারের গতি', 'হেডার পড়া, এরর চেক ও রাউটিং টেবিল দেখার সময়'],
            ]
          ),
          p('একটি প্যাকেট গিয়ে তার Acknowledgment (ACK) ফিরে আসার মোট প্রোপাগেশন সময়কে বলে Round-Trip Time (`RTT ≈ 2 × Tp`)।'),

          h2('১১.২ Stop-and-Wait প্রোটোকল ও এর দক্ষতা (Efficiency)'),
          p('Flow Control-এর সবচেয়ে সহজ প্রোটোকল হলো Stop-and-Wait: Sender ১টি ফ্রেম পাঠাবে, তারপর চুপচাপ অপেক্ষা করবে যতক্ষণ না Receiver-এর কাছ থেকে ACK ফিরে আসে! ACK পেলে পরের ফ্রেম পাঠাবে।'),
          p('এই প্রোটোকলের দক্ষতা (Utilization বা Efficiency) নির্ণয়ের বিখ্যাত সূত্র হলো: `η = Tt / (Tt + 2 × Tp) = 1 / (1 + 2a)`, যেখানে `a = Tp / Tt`।'),

          h2('১১.৩ Stop-and-Wait দক্ষতা ক্যালকুলেটর (রানযোগ্য JS ডেমো)'),
          p('দেখো কীভাবে ব্যান্ডউইথ বা দূরত্ব বাড়লে Stop-and-Wait-এর দক্ষতা ভয়াবহভাবে কমে যায়!'),
          js(`
function stopAndWaitEfficiency({ packetBits, bandwidthBps, distanceMeters, speedMps }) {
  const Tt = packetBits / bandwidthBps; // seconds
  const Tp = distanceMeters / speedMps; // seconds
  const a = Tp / Tt;
  const efficiency = 1 / (1 + 2 * a);
  return {
    TtMs: (Tt * 1000).toFixed(3),
    TpMs: (Tp * 1000).toFixed(3),
    a: a.toFixed(2),
    efficiencyPct: (efficiency * 100).toFixed(2) + '%',
  };
}

const lan = stopAndWaitEfficiency({
  packetBits: 8000, // 1 KB
  bandwidthBps: 10e6, // 10 Mbps
  distanceMeters: 1000, // 1 km
  speedMps: 2e8, // 2 x 10^8 m/s
});

const wan = stopAndWaitEfficiency({
  packetBits: 8000, // 1 KB
  bandwidthBps: 100e6, // 100 Mbps
  distanceMeters: 2000e3, // 2000 km
  speedMps: 2e8,
});

console.log('Short LAN (1 km, 10 Mbps):', lan);
console.log('Long WAN (2000 km, 100 Mbps):', wan);
`),

          tip(
            'এককের (Unit) দিকে কড়া নজর রাখো!',
            'ব্যান্ডউইথ সাধারণত bits per second (`bps`, `Mbps = 10^6`) এ থাকে, আর ফাইল সাইজ থাকে Bytes (`1 Byte = 8 bits`) এ। অঙ্ক করার আগে সবসময় Byte-কে 8 দিয়ে গুণ করে bit বানিয়ে নেবে!'
          ),
          trap(
            'উচ্চগতির লম্বা লিংকে Stop-and-Wait মারাত্মক ধীর!',
            'ওপরের আউটপুটেই দেখো: 2000 কিমি 100 Mbps লিংকে Stop-and-Wait-এর দক্ষতা মাত্র ০.৪০%—মানে লিংক ৯৯.৬% সময় খালি পড়ে থাকে! এই সমস্যা সমাধান করে Pipelining বা Sliding Window প্রোটোকল।'
          ),
        ],
      },
      {
        id: 'ch-12',
        slug: 'ch-12',
        label: 'অধ্যায় ১২',
        title: 'Sliding Window: Go-Back-N ও Selective Repeat',
        blocks: [
          p('Stop-and-Wait-এ একটা ফ্রেম পাঠিয়ে বসে থাকা মানে বিশাল হাইওয়েতে এক সময়ে মাত্র একটা গাড়ি চলতে দেওয়া! এর বদলে যদি ACK আসার আগেই আমরা একসাথে `N`টি ফ্রেম পাইপলাইনে পাঠিয়ে দিই, তবে লিংকের দক্ষতা বহুগুণ বেড়ে যায় (`η = N / (1 + 2a)`, সর্বোচ্চ `100%`)। এই কৌশলের নাম Sliding Window!'),

          h2('১২.১ Go-Back-N (GBN) বনাম Selective Repeat (SR)'),
          p('পাইপলাইনে অনেকগুলো ফ্রেম একসাথে চলার সময় মাঝখানের কোনো একটা ফ্রেম হারিয়ে গেলে কী হবে? এর দুটি জনপ্রিয় সমাধান হলো Go-Back-N এবং Selective Repeat:'),
          table(
            ['বৈশিষ্ট্য', 'Go-Back-N (GBN)', 'Selective Repeat (SR)'],
            [
              ['Sender Window Size', 'N (সর্বোচ্চ 2^k - 1)', 'N (সর্বোচ্চ 2^(k-1))'],
              ['Receiver Window Size', '1 (শুধু ক্রমানুযায়ী পরের ফ্রেম নেয়)', 'N (আউট-অফ-অর্ডার ফ্রেম বাফার করে রাখে)'],
              ['ফ্রেম হারালে কী হয়?', 'হারানো ফ্রেমসহ পরের সব Nটি ফ্রেম আবার পাঠাতে হয়', 'শুধু যে ফ্রেমটি হারিয়েছে কেবল সেটিই আবার পাঠানো হয়'],
              ['ACK-এর ধরন', 'Cumulative ACK (ACK 4 মানে 0–3 সব পেয়েছে)', 'Individual / Selective ACK (প্রতিটি ফ্রেমের আলাদা ACK)'],
              ['রিসিভার জটিলতা', 'কম (কোনো বাফারিং বা সর্টিং লাগে না)', 'বেশি (বাফার ও সর্টিং লজিক লাগে)'],
              ['ব্যান্ডউইথ সাশ্রয়', 'এরর বেশি হলে অনেক ফ্রেম পুনরায় পাঠিয়ে নষ্ট হয়', 'অত্যন্ত সাশ্রয়ী—অপ্রয়োজনীয় রিট্রান্সমিশন হয় না'],
            ]
          ),

          h2('১২.২ Sequence Number Space কেন গুরুত্বপূর্ণ?'),
          p('ফ্রেমের হেডারে সিকোয়েন্স নম্বরের জন্য যদি `k` বিট থাকে, তবে মোট `2^k`টি অনন্য সিকোয়েন্স নম্বর (`0` থেকে `2^k - 1`) পাওয়া যায়।'),
          list([
            'Go-Back-N-এ পুরোনো আর নতুন ফ্রেম গুলিয়ে না ফেলতে হলে: `Sender Window ≤ 2^k - 1` হতে হবে। (যেমন `k = 3` বিটে মোট 8টি নম্বর, তাই সর্বোচ্চ উইন্ডো `7`)।',
            'Selective Repeat-এ Sender ও Receiver উইন্ডো সমান (`W_s = W_r = N`) হয় এবং `W_s + W_r ≤ 2^k` হতে হয়, অর্থাৎ `N ≤ 2^(k - 1)`। (যেমন `k = 3` বিটে সর্বোচ্চ উইন্ডো `4`)।',
          ]),

          tip(
            'বাস্তব TCP কোনটা ব্যবহার করে?',
            'বাস্তব TCP মূলত Go-Back-N এবং Selective Repeat-এর একটি হাইব্রিড! এটি Cumulative ACK ব্যবহার করে, আবার আধুনিক TCP-তে SACK (Selective Acknowledgment) অপশন থাকায় আউট-অফ-অর্ডার সেগমেন্ট বাফার করে শুধু হারানো অংশটুকুই রিট্রান্সমিট করতে পারে।'
          ),
          trap(
            'GBN-এ Window Size কখনোই 2^k হতে পারবে না!',
            'ধরো `k = 2` (নম্বর `0, 1, 2, 3`) এবং তুমি উইন্ডো `4` নিলে। তুমি `0, 1, 2, 3` পাঠালে, রিসিভার সব পেয়ে `ACK 0` পাঠাল, কিন্তু সব ACK পথে হারিয়ে গেল! তুমি টাইমআউটের পর আবার `0` পাঠালে—রিসিভার ভাববে ওটা পরের রাউন্ডের নতুন `0`! এই বিভ্রান্তি এড়াতেই `N ≤ 2^k - 1`।'
          ),
        ],
      },
    ],
  },
  {
    id: 'part-4',
    number: '৪',
    title: 'MAC প্রোটোকল ও Switching',
    summary: 'ALOHA, CSMA/CD, CSMA/CA, Controlled Access, Channelization এবং Switching ও Routing অ্যালগরিদম',
    chapters: [
      {
        id: 'ch-13',
        slug: 'ch-13',
        label: 'অধ্যায় ১৩',
        title: 'Random Access: ALOHA, CSMA/CD ও CSMA/CA',
        blocks: [
          p('ধরো একটা রুমে ১০ জন মানুষ আছে এবং সবার কথা বলার জন্য মাধ্যম একটাই—ঘরের বাতাস! যদি দুজন একসাথে কথা বলে, তবে কারো কথাই বোঝা যাবে না (Collision)। নেটওয়ার্কে যখন একাধিক ডিভাইস একটি শেয়ার্ড লিংক (যেমন Wi-Fi বা Ethernet বাস) ব্যবহার করে, তখন কে কখন ডেটা পাঠাবে তা ঠিক করে MAC (Medium Access Control) প্রোটোকল।'),

          h2('১৩.১ Pure ALOHA ও Slotted ALOHA'),
          p('১৯৭০-এর দশকে হাওয়াই বিশ্ববিদ্যালয়ে তৈরি ALOHA ছিল প্রথম Random Access প্রোটোকল—যার মূল কথা ছিল: "ডেটা থাকলেই পাঠিয়ে দাও; কলিশন হলে একটু অপেক্ষা করে আবার পাঠাও!"'),
          table(
            ['প্রোটোকল', 'পাঠানোর নিয়ম', 'Vulnerable Time', 'সর্বোচ্চ দক্ষতা (Throughput)'],
            [
              ['Pure ALOHA', 'যেকোনো মুহূর্তে ফ্রেম পাঠানো যায়', '2 × Tfr', '1 / (2e) ≈ 18.4%'],
              ['Slotted ALOHA', 'সময়কে সমান স্লটে ভাগ করে শুধু স্লটের শুরুতে পাঠানো যায়', '1 × Tfr', '1 / e ≈ 36.8%'],
            ]
          ),

          h2('১৩.২ CSMA/CD (Wired Ethernet-এর প্রাণ)'),
          p('ALOHA-তে পাঠানোর আগে কেউ শুনত না চ্যানেল খালি আছে কি না। CSMA (Carrier Sense Multiple Access) বলে: "কথা বলার আগে শোনো (Listen before talk)!" আর তারযুক্ত Ethernet (IEEE 802.3)-এ ব্যবহৃত হয় CSMA/CD (Collision Detection):'),
          list([
            'পাঠানোর আগে চ্যানেল খালি কি না শোনো (Carrier Sense)।',
            'পাঠানোর সময়ও শুনতে থাকো—অন্য কারো সিগন্যালের সাথে সংঘর্ষ (Collision) হলো কি না!',
            'কলিশন ধরা পড়লে সঙ্গে সঙ্গে পাঠানো বন্ধ করো এবং একটি Jam Signal পাঠিয়ে সবাইকে জানিয়ে দাও।',
            'Binary Exponential Backoff: `k`-তম কলিশনের পর `[0, 2^k - 1]` থেকে একটি র‍্যান্ডম সংখ্যা বেছে ততগুলো টাইম-স্লট অপেক্ষা করে আবার চেষ্টা করো।',
          ], true),
          p('কলিশন নিশ্চিতভাবে ধরতে হলে ফ্রেমটি পুরোটা পাঠানো শেষ হওয়ার আগেই কলিশনের সিগন্যাল প্রেরকের কাছে ফিরে আসতে হবে—অর্থাৎ `Tt ≥ 2 × Tp` (Minimum Frame Size শর্ত; Ethernet-এ তাই ন্যূনতম ফ্রেম সাইজ 64 Bytes)।'),

          h2('১৩.৩ CSMA/CA (Wi-Fi / IEEE 802.11)'),
          p('তারবিহীন Wi-Fi নেটওয়ার্কে নিজের শক্তিশালী ট্রান্সমিটারের কারণে পাঠানোর সময় দুর্বল কলিশন সিগন্যাল শোনা যায় না! তাছাড়া Hidden Terminal Problem-ও থাকে (A ও C দুজনেই B-কে পায়, কিন্তু একে অপরকে শুনতে পায় না)। তাই Wi-Fi কলিশন ঘটার পর ধরার বদলে কলিশন এড়িয়ে চলে—একে বলে CSMA/CA (Collision Avoidance):'),
          list([
            'Interframe Space (IFS) ও Contention Window: চ্যানেল খালি পেলেও নির্দিষ্ট সময় অপেক্ষা করে পাঠায়।',
            'RTS / CTS (Request to Send / Clear to Send): বড় ফ্রেম পাঠানোর আগে হ্যান্ডশেক করে চ্যানেল রিজার্ভ করে নেয় যাতে Hidden Node নীরব থাকে।',
            'প্রতিটি সফল ফ্রেমের জন্য Receiver একটি ACK পাঠায়।',
          ]),

          tip(
            'আধুনিক Switched Ethernet-এ কলিশন কি এখনও হয়?',
            'আধুনিক Full-Duplex Switch-এ প্রতিটি ডিভাইসের জন্য আলাদা ডেডিকেটেড কেবল ও কলিশন ডোমেইন থাকে, ফলে সেখানে আর কলিশন হয় না! কিন্তু Wi-Fi-তে বাতাস শেয়ার্ড মাধ্যম বলে CSMA/CA আজও পুরোদমে ব্যবহৃত হয়।'
          ),
          trap(
            'CSMA/CD আর CSMA/CA গুলিয়ে ফেলো না!',
            'মনে রাখার সহজ উপায়: Wired Ethernet = CD (Collision Detection—তারে ভোল্টেজ স্পাইক মাপা যায়), আর Wireless Wi-Fi = CA (Collision Avoidance—বাতাসে কলিশন শোনা যায় না, তাই আগে থেকে এড়াতে হয়)।'
          ),
        ],
      },
      {
        id: 'ch-14',
        slug: 'ch-14',
        label: 'অধ্যায় ১৪',
        title: 'Controlled Access ও Channelization',
        blocks: [
          p('Random Access-এ সবাই প্রতিযোগিতা করে চ্যানেল দখল করে, ফলে কলিশন হতে পারে। কিন্তু যদি আমরা আগে থেকেই পালা ঠিক করে দিই (Controlled Access) অথবা চ্যানেলটিকে ফ্রিকোয়েন্সি, সময় বা কোড অনুযায়ী ভাগ করে নিই (Channelization), তবে কলিশন শূন্যে নামিয়ে আনা সম্ভব!'),

          h2('১৪.১ Controlled Access-এর ৩টি পদ্ধতি'),
          list([
            'Reservation: ডেটা পাঠানোর আগে একটি ছোট রিজার্ভেশন ফ্রেমে নিজের স্লট বুক করে নিতে হয়।',
            'Polling: একটি কেন্দ্রীয় Primary (Master) ডিভাইস একে একে সব Secondary ডিভাইসকে জিজ্ঞেস করে—"তোমার কি কোনো ডেটা পাঠানোর আছে?" (Poll/Select)।',
            'Token Passing: নেটওয়ার্কে একটি বিশেষ ছোট ফ্রেম (Token) চক্রাকারে ঘুরতে থাকে। যার হাতে টোকেন থাকবে, কেবল সেই ডেটা পাঠাতে পারবে। কাজ শেষে সে টোকেন পরের নোডকে দিয়ে দেবে।',
          ]),

          h2('১৪.২ Channelization: FDMA, TDMA ও CDMA'),
          p('মোবাইল নেটওয়ার্ক (2G, 3G, 4G, 5G) এবং স্যাটেলাইট কমিউনিকেশনে লাখ লাখ ব্যবহারকারীকে একসাথে চ্যানেল ভাগ করে দিতে ব্যবহৃত হয় Channelization:'),
          table(
            ['প্রযুক্তি', 'কীভাবে চ্যানেল ভাগ হয়?', 'সহজ উপমা', 'বাস্তব উদাহরণ'],
            [
              ['FDMA (Frequency Division)', 'পুরো ব্যান্ডউইথকে আলাদা ফ্রিকোয়েন্সি ব্যান্ডে ভাগ করা হয়', 'একই সময়ে আলাদা আলাদা রুমে কথা বলা', 'FM রেডিও, 1G মোবাইল নেটওয়ার্ক'],
              ['TDMA (Time Division)', 'একই ফ্রিকোয়েন্সিতে সবাইকে পালাক্রমে নির্দিষ্ট টাইম-স্লট দেওয়া হয়', 'একই রুমে পালা করে ২ সেকেন্ড করে কথা বলা', '2G GSM মোবাইল নেটওয়ার্ক'],
              ['CDMA (Code Division)', 'সবাই একই সময়ে একই ফ্রিকোয়েন্সিতে পাঠায়, কিন্তু প্রত্যেকের আলাদা Orthogonal (Walsh) কোড থাকে', 'একই রুমে সবাই একসাথে আলাদা আলাদা ভাষায় কথা বলা—শুধু একই ভাষা জানা শ্রোতা বুঝতে পারবে!', '3G মোবাইল নেটওয়ার্ক, GPS'],
            ]
          ),

          h2('১৪.৩ CDMA-তে Walsh Code-এর জাদু'),
          p('CDMA-তে প্রতিটি স্টেশনকে এমন একটি কোড ভেক্টর (Chip Sequence) দেওয়া হয় যাতে দুটি ভিন্ন স্টেশনের কোডের ডট-প্রোডাক্ট `0` (Orthogonal) হয়, কিন্তু নিজের কোডের সাথে নিজের ডট-প্রোডাক্ট `N` হয়। ফলে সবার সিগন্যাল বাতাসে মিশে গেলেও প্রাপক নির্দিষ্ট কোড দিয়ে গুণ করে একদম নিখুঁতভাবে কাঙ্ক্ষিত স্টেশনের ডেটা আলাদা করে নিতে পারে!'),

          tip(
            'তিনটি MAC পরিবার এক নজরে',
            'Random Access = আগে গেলে আগে পাবে (ALOHA, CSMA/CD, CSMA/CA)। Controlled Access = অনুমতি বা টোকেন নিয়ে পাঠানো (Polling, Token Passing)। Channelization = চ্যানেল ভাগ করে নেওয়া (FDMA, TDMA, CDMA)।'
          ),
          trap(
            'Polling আর Token Passing-এর দুর্বলতা',
            'Polling-এ কেন্দ্রীয় Primary নোড নষ্ট হলে পুরো নেটওয়ার্ক অচল হয়ে পড়ে। আর Token Passing-এ যদি কোনোভাবে টোকেন হারিয়ে যায় বা ডুপ্লিকেট হয়, তবে বিশেষ রিকভারি মেকানিজম ছাড়া কেউই আর ডেটা পাঠাতে পারবে না।'
          ),
        ],
      },
      {
        id: 'ch-15',
        slug: 'ch-15',
        label: 'অধ্যায় ১৫',
        title: 'Switching ও Routing অ্যালগরিদম (RIP, OSPF)',
        blocks: [
          p('তোমার কম্পিউটার থেকে গুগলের সার্ভার পর্যন্ত কোনো সরাসরি একটানা তার নেই! মাঝখানে আছে অসংখ্য রাউটার ও সুইচের জাল। এই জালের মধ্য দিয়ে ডেটা কীভাবে এক প্রান্ত থেকে আরেক প্রান্তে পৌঁছায়, তা নির্ধারণ করে Switching এবং Routing অ্যালগরিদম।'),

          h2('১৫.১ Circuit Switching বনাম Packet Switching'),
          table(
            ['বৈশিষ্ট্য', 'Circuit Switching', 'Packet Switching'],
            [
              ['পথ নির্ধারণ', 'যোগাযোগের আগেই পুরো ডেডিকেটেড পথ রিজার্ভ করা হয়', 'কোনো পূর্ব-রিজার্ভেশন নেই; প্রতিটি প্যাকেট স্বাধীনভাবে পথ খোঁজে'],
              ['রিসোর্স ব্যবহার', 'কথা না বললেও লাইন দখল থাকে (অপচয় বেশি)', 'চাহিদা অনুযায়ী শেয়ার্ড লিংক ব্যবহার হয় (অত্যন্ত দক্ষ)'],
              ['ডিলে ও অর্ডার', 'কানেকশন সেটআপের পর ডিলে স্থির ও ক্রমানুযায়ী', 'প্যাকেট ভিন্ন পথে গিয়ে আগে-পরে পৌঁছাতে পারে'],
              ['উদাহরণ', 'ঐতিহ্যবাহী ল্যান্ডলাইন টেলিফোন (PSTN)', 'আধুনিক ইন্টারনেট (IP নেটওয়ার্ক)'],
            ]
          ),

          h2('১৫.২ Routing অ্যালগরিদম: RIP (Distance Vector) বনাম OSPF (Link State)'),
          p('রাউটারগুলো কীভাবে জানে কোন গন্তব্যে যাওয়ার সবচেয়ে ছোট বা দ্রুত পথ কোনটি? এর দুটি ক্লাসিক ডায়নামিক রাউটিং পরিবার আছে:'),
          table(
            ['বৈশিষ্ট্য', 'Distance Vector (যেমন RIP)', 'Link State (যেমন OSPF)'],
            [
              ['মূল অ্যালগরিদম', 'Bellman-Ford Algorithm', 'Dijkstra Shortest Path First (SPF)'],
              ['তথ্য শেয়ারিং', 'শুধু সরাসরি প্রতিবেশীর সাথে নিজের পুরো রাউটিং টেবিল শেয়ার করে', 'পুরো নেটওয়ার্কের সব রাউটারের সাথে নিজের লিংক-স্টেট ফ্লাড করে'],
              ['নেটওয়ার্ক জ্ঞান', 'প্রতিবেশীর ওপর নির্ভরশীল ("গুজব শুনে পথ চেনা")', 'প্রতিটি রাউটারের কাছে পুরো নেটওয়ার্কের সম্পূর্ণ মানচিত্র থাকে'],
              ['মেট্রিক (Cost)', 'Hop Count (সর্বোচ্চ ১৫ হপ)', 'লিংকের Bandwidth-ভিত্তিক Cost'],
              ['কনভার্জেন্স গতি', 'ধীর (Count-to-Infinity সমস্যা হতে পারে)', 'খুব দ্রুত ও লুপ-মুক্ত'],
            ]
          ),

          h2('১৫.৩ OSPF-এর প্রাণ: Dijkstra Shortest Path (রানযোগ্য JS ডেমো)'),
          p('একটি রাউটার নেটওয়ার্কে সোর্স `R1` থেকে বাকি সব রাউটারে যাওয়ার সর্বনিম্ন খরচের (Cost) পথ বের করে দেখো Dijkstra অ্যালগরিদম দিয়ে:'),
          js(`
const graph = {
  R1: { R2: 2, R3: 5 },
  R2: { R1: 2, R3: 1, R4: 4 },
  R3: { R1: 5, R2: 1, R4: 2, R5: 6 },
  R4: { R2: 4, R3: 2, R5: 1 },
  R5: { R3: 6, R4: 1 },
};

function dijkstra(adj, start) {
  const dist = {};
  const prev = {};
  const unvisited = new Set(Object.keys(adj));
  for (const node of unvisited) dist[node] = Infinity;
  dist[start] = 0;

  while (unvisited.size > 0) {
    let curr = null;
    for (const node of unvisited) {
      if (curr === null || dist[node] < dist[curr]) curr = node;
    }
    if (dist[curr] === Infinity) break;
    unvisited.delete(curr);

    for (const [neighbor, weight] of Object.entries(adj[curr])) {
      const alt = dist[curr] + weight;
      if (alt < dist[neighbor]) {
        dist[neighbor] = alt;
        prev[neighbor] = curr;
      }
    }
  }
  return { dist, prev };
}

const { dist, prev } = dijkstra(graph, 'R1');
for (const node of Object.keys(graph)) {
  const path = [];
  for (let cur = node; cur; cur = prev[cur]) path.unshift(cur);
  console.log(\`R1 -> \${node}: cost = \${dist[node]} | path = \${path.join(' -> ')}\`);
}
`),

          tip(
            'ইন্টারনেটের বাইরের রাউটিং কে করে? BGP!',
            'RIP ও OSPF হলো Intra-AS (একই প্রতিষ্ঠান বা ISP-র ভেতরের) রাউটিং প্রোটোকল। আর দুটি ভিন্ন ISP বা Autonomous System-এর মধ্যে ইন্টারনেট-ব্যাপী রাউটিং করে BGP (Border Gateway Protocol)—যাকে ইন্টারনেটের আঠা বলা হয়!'
          ),
          trap(
            'কম Hop Count মানেই সবসময় দ্রুত পথ নয়!',
            'RIP শুধু হপ সংখ্যা গোনে—তাই ১ হপের ধীরগতির 10 Mbps লিংক আর ২ হপের সুপারফাস্ট 10 Gbps ফাইবার লিংকের মধ্যে RIP ধীর লিংকটাকেই বেছে নেবে! OSPF ব্যান্ডউইথ-ভিত্তিক Cost ব্যবহার করে এই সমস্যার সমাধান করে।'
          ),
        ],
      },
    ],
  },
  {
    id: 'part-5',
    number: '৫',
    title: 'Transport ও Application Layer',
    summary: 'TCP বনাম UDP, Congestion Control, DNS, HTTP/HTTPS এবং DHCP, ARP, ICMP, FTP, SMTP প্রোটোকল',
    chapters: [
      {
        id: 'ch-16',
        slug: 'ch-16',
        label: 'অধ্যায় ১৬',
        title: 'TCP বনাম UDP ও Congestion Control',
        blocks: [
          p('IP অ্যাড্রেস প্যাকেটকে সঠিক কম্পিউটার পর্যন্ত পৌঁছে দেয়। কিন্তু সেই কম্পিউটারে তো একসাথে ব্রাউজার, Spotify, VS Code আর গেম চলছে—কোন প্যাকেট কোন অ্যাপের? এই প্রসেস-টু-প্রসেস ডেলিভারির কাজ করে Transport Layer (Layer 4), পোর্ট নম্বর (0–65535) ব্যবহার করে! এর দুই মহারথী হলো TCP এবং UDP।'),

          h2('১৬.১ TCP বনাম UDP তুলনা টেবিল'),
          table(
            ['বৈশিষ্ট্য', 'TCP (Transmission Control Protocol)', 'UDP (User Datagram Protocol)'],
            [
              ['কানেকশন', 'Connection-Oriented (আগে Handshake করে)', 'Connectionless (সরাসরি ডেটাগ্রাম ছুঁড়ে মারে)'],
              ['নির্ভরযোগ্যতা', '১০০% নির্ভরযোগ্য (ACK ও Retransmission আছে)', 'Best-effort (প্যাকেট হারালে পুনরায় পাঠায় না)'],
              ['ক্রমানুসারে ডেলিভারি', 'হ্যাঁ (Sequence Number দিয়ে সাজায়)', 'না (আগে-পরে পৌঁছাতে পারে)'],
              ['হেডার সাইজ', 'ন্যূনতম 20 Bytes', 'মাত্র 8 Bytes (অত্যন্ত হালকা)'],
              ['Flow & Congestion Control', 'আছে', 'নেই'],
              ['ব্যবহারের ক্ষেত্র', 'HTTP/HTTPS, SSH, SMTP, ফাইল ট্রান্সফার', 'DNS, লাইভ ভিডিও/ভয়েস কল, অনলাইন গেমিং, QUIC/HTTP3'],
            ]
          ),

          h2('১৬.২ TCP 3-Way Handshake ও 4-Way Teardown'),
          p('ডেটা পাঠানোর আগে Client ও Server ৩টি ধাপে নিশ্চিত হয় যে দুজনেই প্রস্তুত (3-Way Handshake):'),
          textCode(`
Client                             Server
  | ---- 1. SYN (seq=x) ----------> |   "আমি কথা বলতে চাই!"
  | <--- 2. SYN-ACK (ack=x+1) ----- |   "হ্যাঁ, আমিও প্রস্তুত!"
  | ---- 3. ACK (ack=y+1) --------> |   "দারুণ, কানেকশন শুরু!"
`),
          p('আর কানেকশন বন্ধ করার সময় যেহেতু TCP Full-Duplex, তাই দুদিক আলাদাভাবে `FIN → ACK` পাঠিয়ে ৪টি ধাপে (4-Way Teardown) কানেকশন শেষ করে।'),

          h2('১৬.৩ TCP Congestion Control: Slow Start ও Congestion Avoidance'),
          p('নেটওয়ার্ক জ্যাম এড়াতে TCP একটি Congestion Window (`cwnd`) বজায় রাখে:'),
          list([
            'Slow Start: `cwnd = 1 MSS` দিয়ে শুরু করে এবং প্রতিটি সফল RTT-তে সূচকীয়ভাবে দ্বিগুণ (`1 → 2 → 4 → 8...`) হতে থাকে যতক্ষণ না `ssthresh` সীমায় পৌঁছায়।',
            'Congestion Avoidance: `ssthresh` পার হওয়ার পর সতর্কভাবে প্রতি RTT-তে মাত্র `+1 MSS` করে বাড়ে (Linear growth)।',
            'প্যাকেট লস (Timeout বা 3 Duplicate ACKs) হলে TCP বুঝে নেয় রাস্তায় জ্যাম হয়েছে—তখন `cwnd` কমিয়ে গতি নিয়ন্ত্রণে আনে।',
          ]),

          h2('১৬.৪ জনপ্রিয় Well-Known Ports ও Linux-এ পোর্ট দেখা'),
          p('Linux টার্মিনালে `ss -tuln` চালিয়ে তুমি এখনই দেখতে পারো তোমার কম্পিউটারে কোন কোন TCP ও UDP পোর্ট লিসেন করছে:'),
          bash(`
# তোমার মেশিনে চালু থাকা সব TCP (-t) ও UDP (-u) লিসেনিং (-l) পোর্ট সংখ্যা (-n) দেখতে
ss -tuln

# কিছু জনপ্রিয় পোর্ট নম্বর মনে রাখো:
# 22 = SSH, 53 = DNS, 80 = HTTP, 443 = HTTPS, 3306 = MySQL, 5432 = PostgreSQL
`),

          tip(
            'কেন অনলাইন গেম ও ভিডিও কলে TCP-র বদলে UDP ব্যবহার হয়?',
            'ধরো তুমি লাইভ ফুটবল দেখছ আর ৩ সেকেন্ড আগের একটা ফ্রেম হারিয়ে গেল। TCP হলে ওই পুরোনো ফ্রেমটা আবার আনতে গিয়ে পুরো লাইভ ভিডিও আটকে যেত (Head-of-Line Blocking)! UDP-তে একটা ফ্রেম হারালে হালকা গ্লিচ হয়, কিন্তু লাইভ স্ট্রিম রিয়েল-টাইমে চলতেই থাকে।'
          ),
          trap(
            'TCP শুধু নির্ভরযোগ্য, কিন্তু নিরাপদ (Encrypted) নয়!',
            'অনেকে ভাবেন TCP মানেই ডেটা সুরক্ষিত। ভুল! TCP শুধু নিশ্চিত করে ডেটা অক্ষত ও ক্রমানুসারে পৌঁছাবে; ডেটা এনক্রিপ্ট করার কাজ করে ওপরের TLS লেয়ার (যেমন HTTPS)।'
          ),
        ],
      },
      {
        id: 'ch-17',
        slug: 'ch-17',
        label: 'অধ্যায় ১৭',
        title: 'DNS ও HTTP / HTTPS প্রোটোকল',
        blocks: [
          p('তুমি ব্রাউজারে লিখলে `https://freecodecamp.org`, আর মুহূর্তের মধ্যে পুরো ওয়েবসাইট হাজির! পর্দার আড়ালে এই জাদুটা ঘটায় দুটি প্রোটোকল: প্রথমে DNS নামটাকে IP অ্যাড্রেসে অনুবাদ করে, তারপর HTTP/HTTPS সেই IP থেকে ওয়েবপেজ নিয়ে আসে।'),

          h2('১৭.১ DNS (Domain Name System): ইন্টারনেটের ফোনবুক'),
          p('মানুষ মনে রাখে নাম (`google.com`), কিন্তু রাউটার বোঝে IP (`142.250.190.46`)। ব্রাউজার প্রথমে স্থানীয় ক্যাশ দেখে, না পেলে Recursive DNS Resolver (তোমার ISP বা `8.8.8.8` / `1.1.1.1`)-কে জিজ্ঞেস করে। Resolver পর্যায়ক্রমে (Iterative Query) ৩টি স্তরে খোঁজ নেয়:'),
          list([
            'Root Nameserver (`.`): বলে দেয় `.org` বা `.com` TLD সার্ভারের ঠিকানা।',
            'TLD Nameserver (`.org`): বলে দেয় `freecodecamp.org`-এর Authoritative Nameserver-এর ঠিকানা।',
            'Authoritative Nameserver: চূড়ান্ত IP অ্যাড্রেস রিটার্ন করে, যা TTL সময় পর্যন্ত ক্যাশ হয়ে থাকে!',
          ], true),

          h3('গুরুত্বপূর্ণ DNS রেকর্ডসমূহ'),
          table(
            ['রেকর্ড', 'কাজ', 'উদাহরণ'],
            [
              ['A', 'ডোমেইন নামকে IPv4 অ্যাড্রেসে ম্যাপ করে', 'example.com → 93.184.216.34'],
              ['AAAA', 'ডোমেইন নামকে IPv6 অ্যাড্রেসে ম্যাপ করে', 'example.com → 2606:2800:220:1:...'],
              ['CNAME', 'একটি ডোমেইনকে আরেকটি ডোমেইনের উপনাম (Alias) বানায়', 'www.site.com → site.com'],
              ['MX', 'ইমেইল কোন মেইল সার্ভারে যাবে তা নির্দেশ করে', 'mail.google.com (priority 10)'],
              ['TXT', 'ডোমেইন ভেরিফিকেশন ও ইমেইল সিকিউরিটি (SPF, DKIM)', 'v=spf1 include:_spf.google.com ~all'],
            ]
          ),

          h2('১৭.২ HTTP ও HTTPS: ওয়েবের ভাষা'),
          p('HTTP (HyperText Transfer Protocol) হলো একটি Stateless Request-Response প্রোটোকল। Client একটি Request (Method + URL + Headers + Body) পাঠায়, আর Server একটি Response (Status Code + Headers + Body) ফিরিয়ে দেয়। HTTPS হলো সেই একই HTTP, তবে TLS এনক্রিপশনের ভেতরে সুরক্ষিত!'),
          table(
            ['HTTP স্ট্যাটাস কোড পরিবার', 'অর্থ', 'জনপ্রিয় উদাহরণ'],
            [
              ['2xx (Success)', 'অনুরোধ সফল হয়েছে', '200 OK, 201 Created, 204 No Content'],
              ['3xx (Redirection)', 'অন্য URL-এ রিডাইরেক্ট করা হয়েছে', '301 Moved Permanently, 304 Not Modified'],
              ['4xx (Client Error)', 'ক্লায়েন্টের অনুরোধে ভুল আছে', '400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found'],
              ['5xx (Server Error)', 'সার্ভারের ভেতরে সমস্যা হয়েছে', '500 Internal Server Error, 502 Bad Gateway, 503 Service Unavailable'],
            ]
          ),

          h2('১৭.৩ টার্মিনালে `dig` ও `curl` দিয়ে হাতেনাতে পরীক্ষা'),
          bash(`
# DNS A রেকর্ড এবং TTL দেখতে
dig example.com A +short

# DNS রেজোলিউশনের পুরো ধাপ (Root -> TLD -> Authoritative) দেখতে
dig +trace example.com

# কোনো ওয়েবসাইটের HTTP স্ট্যাটাস কোড ও রেসপন্স হেডার দেখতে (-I শুধু HEAD রিকোয়েস্ট পাঠায়)
curl -I https://example.com
`),

          tip(
            'HTTP Method-গুলোর মূল পার্থক্য',
            '`GET` শুধু ডেটা পড়ে (Safe ও Idempotent), `POST` নতুন রিসোর্স তৈরি করে, `PUT` পুরো রিসোর্স রিপ্লেস করে, `PATCH` আংশিক আপডেট করে, আর `DELETE` রিসোর্স মুছে ফেলে।'
          ),
          trap(
            '401 Unauthorized বনাম 403 Forbidden!',
            'ইন্টারভিউয়ের অতি জনপ্রিয় প্রশ্ন: `401` মানে সার্ভার জানেই না তুমি কে (লগইন করোনি বা টোকেন ভুল), আর `403` মানে সার্ভার চেনে তুমি কে, কিন্তু এই পেজ দেখার অনুমতি (Permission) তোমার নেই!'
          ),
        ],
      },
      {
        id: 'ch-18',
        slug: 'ch-18',
        label: 'অধ্যায় ১৮',
        title: 'DHCP, ARP, ICMP, FTP ও SMTP',
        blocks: [
          p('HTTP আর DNS ছাড়াও পর্দার আড়ালে আরও কয়েকটি নীরব নায়ক আছে যারা ছাড়া তোমার ল্যাপটপ Wi-Fi-তে যুক্তই হতে পারবে না, রাউটারকে চিনতে পারবে না, কিংবা ইমেইল পাঠাতে পারবে না! চলো তাদের সাথে পরিচিত হই।'),

          h2('১৮.১ DHCP (Dynamic Host Configuration Protocol) — DORA প্রক্রিয়া'),
          p('নতুন কোনো Wi-Fi-তে যুক্ত হলেই তোমার ফোন কীভাবে নিজে নিজে একটা IP অ্যাড্রেস, Subnet Mask, Default Gateway আর DNS সার্ভার পেয়ে যায়? এর পেছনে আছে DHCP-এর ৪ ধাপের DORA প্রক্রিয়া:'),
          list([
            'Discover (Client → Broadcast): "হ্যালো! এই নেটওয়ার্কে কোনো DHCP সার্ভার আছে? আমার একটা IP লাগবে!"',
            'Offer (Server → Client): "হ্যাঁ, আমি আছি! তুমি চাইলে `192.168.1.42` নিতে পারো।"',
            'Request (Client → Broadcast): "দারুণ! আমি `192.168.1.42` ঠিকানাটা গ্রহণ করছি।"',
            'Acknowledge (Server → Client): "ডান! এই নাও তোমার IP, Subnet Mask, Gateway ও Lease Time।"',
          ], true),

          h2('১৮.২ ARP (Address Resolution Protocol): IP থেকে MAC খোঁজা'),
          p('একই LAN-এর ভেতরে প্যাকেট ফ্রেম করে পাঠাতে হলে প্রাপকের IP অ্যাড্রেস জানলেই চলে না—তার ৪৮-বিট ফিজিক্যাল MAC অ্যাড্রেসও জানতে হয়! ARP তখন পুরো LAN-এ ব্রডকাস্ট করে জিজ্ঞেস করে: "কার IP `192.168.1.1`? দয়া করে নিজের MAC অ্যাড্রেস বলো!" উত্তর পেয়ে সেটি নিজের ARP Cache-এ জমা রাখে।'),

          h2('১৮.৩ ICMP, FTP ও ইমেইল প্রোটোকল (SMTP, IMAP, POP3)'),
          table(
            ['প্রোটোকল', 'পোর্ট / লেয়ার', 'মূল কাজ'],
            [
              ['ICMP', 'Layer 3 (পোর্ট নেই)', 'নেটওয়ার্ক ডায়াগনস্টিক ও এরর রিপোর্টিং—`ping` (Echo Request/Reply) ও `traceroute` (TTL Exceeded) এর ওপর চলে'],
              ['FTP', 'TCP 21 (Control), 20 (Data)', 'ক্লায়েন্ট ও সার্ভারের মধ্যে ফাইল আপলোড ও ডাউনলোড (নিরাপদ বিকল্প: SFTP, পোর্ট 22)'],
              ['SMTP', 'TCP 25 / 587', 'ইমেইল পাঠানোর (Push) প্রোটোকল—ক্লায়েন্ট থেকে মেইল সার্ভার এবং সার্ভার থেকে সার্ভারে'],
              ['IMAP', 'TCP 143 / 993 (SSL)', 'সার্ভারেই ইমেইল রেখে একাধিক ডিভাইসে সিঙ্ক করে পড়ার প্রোটোকল'],
              ['POP3', 'TCP 110 / 995 (SSL)', 'সার্ভার থেকে ইমেইল ডাউনলোড করে সাধারণত সার্ভার থেকে মুছে ফেলার পুরোনো প্রোটোকল'],
            ]
          ),

          h2('১৮.৪ Linux-এ ARP, Ping ও Traceroute কমান্ড'),
          bash(`
# তোমার লোকাল নেটওয়ার্কের ARP টেবিল (IP -> MAC ম্যাপিং) দেখতে
arp -a

# ICMP Echo পাঠিয়ে কানেক্টিভিটি ও RTT ল্যাটেন্সি মাপতে (-c 4 মানে ৪টি প্যাকেট)
ping -c 4 8.8.8.8

# তোমার কম্পিউটার থেকে গন্তব্য পর্যন্ত মাঝের প্রতিটি রাউটার (Hop) দেখতে
traceroute example.com
`),

          tip(
            'DORA মনে রাখো, DHCP ভুলবে না!',
            'D = Discover, O = Offer, R = Request, A = Acknowledge। DHCP চলে UDP পোর্ট `67` (সার্ভার) ও `68` (ক্লায়েন্ট)-এ।'
          ),
          trap(
            'সাধারণ FTP কিন্তু পাসওয়ার্ড প্লেইন-টেক্সটে পাঠায়!',
            'সাধারণ FTP-তে কোনো এনক্রিপশন নেই—একই Wi-Fi-তে বসে কেউ Wireshark দিয়ে তোমার ইউজারনেম ও পাসওয়ার্ড পড়ে ফেলতে পারবে! তাই প্রোডাকশনে সবসময় SFTP (SSH-এর ওপর) বা FTPS ব্যবহার করো।'
          ),
        ],
      },
    ],
  },
  {
    id: 'part-6',
    number: '৬',
    title: 'Cybersecurity ও প্র্যাকটিস',
    summary: 'নেটওয়ার্ক সিকিউরিটি, CIA Triad, এনক্রিপশন, TLS, ফায়ারওয়াল, অ্যাটাক এবং DPP অনুশীলন প্রবলেম',
    chapters: [
      {
        id: 'ch-19',
        slug: 'ch-19',
        label: 'অধ্যায় ১৯',
        title: 'নেটওয়ার্ক সিকিউরিটি ও Cybersecurity পরিচিতি',
        blocks: [
          p('ডেটা কীভাবে এক প্রান্ত থেকে আরেক প্রান্তে যায় তা আমরা শিখলাম। কিন্তু ইন্টারনেট শুধু ভালো মানুষদের জায়গা নয়—পথে আড়ি পাতা, প্যাকেট বদলে দেওয়া, বা সার্ভার অচল করে দেওয়ার মতো অসংখ্য হুমকি রয়েছে। নেটওয়ার্ককে এসব হুমকি থেকে বাঁচানোর বিদ্যাই হলো Cybersecurity!'),

          h2('১৯.১ সিকিউরিটির তিন স্তম্ভ: CIA Triad'),
          table(
            ['স্তম্ভ', 'অর্থ', 'কীভাবে নিশ্চিত করা হয়?'],
            [
              ['Confidentiality (গোপনীয়তা)', 'অননুমোদিত কেউ ডেটা পড়তে পারবে না', 'Encryption (AES, TLS/HTTPS), Access Control'],
              ['Integrity (অখণ্ডতা)', 'পথে ডেটা কেউ গোপনে বদলে দিতে পারবে না', 'Cryptographic Hashing (SHA-256), HMAC, Digital Signatures'],
              ['Availability (প্রাপ্যতা)', 'বৈধ ব্যবহারকারীরা যখন চাইবে তখনই সেবা পাবে', 'Load Balancing, Redundancy, DDoS Mitigation'],
            ]
          ),

          h2('১৯.২ Symmetric বনাম Asymmetric Encryption এবং TLS Handshake'),
          list([
            'Symmetric Encryption (যেমন AES-256): এনক্রিপ্ট ও ডিক্রিপ্ট করতে একই গোপন চাবি (Shared Key) ব্যবহৃত হয়। এটি দারুণ দ্রুত, কিন্তু ইন্টারনেটের ওপর দিয়ে সেই চাবি নিরাপদে আদান-প্রদান করাই বড় চ্যালেঞ্জ!',
            'Asymmetric Encryption (যেমন RSA, ECC): দুটি গাণিতিকভাবে যুক্ত চাবি থাকে—একটি Public Key (সবাই জানে) এবং একটি Private Key (শুধু মালিকের কাছে)। এটি তুলনামূলক ধীর, কিন্তু চাবি আদান-প্রদানে অবিশ্বাস্য নিরাপদ।',
            'TLS/HTTPS Handshake: প্রথমে Asymmetric Encryption ও Digital Certificate (CA স্বাক্ষরিত) ব্যবহার করে সার্ভারের পরিচয় যাচাই করে এবং নিরাপদে একটি অস্থায়ী Symmetric Session Key ঠিক করে নেয়। এরপর বাকি সব ডেটা দ্রুতগতির Symmetric Encryption-এ আদান-প্রদান হয়!',
          ]),

          h2('১৯.৩ সাধারণ নেটওয়ার্ক অ্যাটাক ও প্রতিরক্ষা (Firewall, VPN)'),
          list([
            'MITM (Man-in-the-Middle): হ্যাকার ক্লায়েন্ট ও সার্ভারের মাঝখানে বসে গোপনে ট্রাফিক পড়ে বা বদলে দেয় (যেমন ভুয়া পাবলিক Wi-Fi-তে ARP Spoofing করে)। HTTPS/TLS এটি ঠেকায়।',
            'DoS / DDoS (Distributed Denial of Service): হাজার হাজার আক্রান্ত ডিভাইস (Botnet) দিয়ে একসাথে কোটি কোটি রিকোয়েস্ট পাঠিয়ে সার্ভার অচল করে দেওয়া।',
            'Firewall: পূর্বনির্ধারিত নিয়ম (IP, Port, Protocol) অনুযায়ী ইনকামিং ও আউটগোয়িং ট্রাফিক ফিল্টার করে অননুমোদিত অ্যাক্সেস আটকায়।',
            'VPN (Virtual Private Network): পাবলিক ইন্টারনেটের ওপর দিয়ে তোমার ডিভাইস ও VPN সার্ভারের মধ্যে একটি এনক্রিপ্টেড টানেল তৈরি করে গোপনীয়তা রক্ষা করে।',
          ]),

          tip(
            'ব্যাংক বা লগইন পেজে সবসময় ব্রাউজারের HTTPS যাচাই করো',
            'TLS শুধু ডেটা এনক্রিপ্ট করে না, সার্ভারের ডিজিটাল সার্টিফিকেটও যাচাই করে—ফলে ভুয়া সার্ভার নিজেকে তোমার ব্যাংক বলে দাবি করলে ব্রাউজার সাথে সাথে লাল সতর্কবার্তা দেখায়!'
          ),
          trap(
            'শুধু Firewall থাকলেই তুমি ১০০% নিরাপদ নও!',
            'Firewall পোর্ট `443` (HTTPS) খোলা রাখতেই হয় যাতে ওয়েবসাইট চলে। সেই খোলা পোর্ট দিয়েই SQL Injection, Phishing বা দুর্বল পাসওয়ার্ডের মাধ্যমে অ্যাটাক হতে পারে—তাই প্রতিরক্ষা হতে হয় স্তরে স্তরে (Defense in Depth)।'
          ),
        ],
      },
      {
        id: 'ch-20',
        slug: 'ch-20',
        label: 'অধ্যায় ২০',
        title: 'অনুশীলন ও প্র্যাকটিস প্রবলেম (DPP)',
        blocks: [
          p('অভিনন্দন! তুমি জাদুর শহর Networking-এর ১৯টি অধ্যায় সফলভাবে শেষ করে ফেলেছ! এবার freeCodeCamp কোর্সের Daily Practice Problems (DPP) থেকে অনুপ্রাণিত ৫টি ক্লাসিক প্রবলেম নিজে সমাধান করার পালা। আগে নিজে কাগজে-কলমে চেষ্টা করো, তারপর নিচের রানযোগ্য JavaScript কোড চালিয়ে উত্তর মিলিয়ে নাও!'),

          h2('প্রবলেম ১: CIDR সাবনেট বিশ্লেষণ'),
          p('একটি হোস্টের IP অ্যাড্রেস `172.16.45.190/26`। এই সাবনেটের Subnet Mask, Network ID, Broadcast Address এবং ব্যবহারযোগ্য প্রথম ও শেষ হোস্ট IP বের করো।'),
          puzzle(
            'হিন্ট (প্রবলেম ১)',
            '`/26` মানে শেষ অক্টেটে ২টি নেটওয়ার্ক বিট (`128 + 64 = 192`), আর হোস্ট বিট `32 - 26 = 6`টি। ফলে ব্লক সাইজ `2^6 = 64`। এবার দেখো `190` সংখ্যাটি `64`-এর কোন গুণিতক রেঞ্জের (`0, 64, 128, 192`) ভেতরে পড়ে!'
          ),

          h2('প্রবলেম ২: VLSM সাবনেট ডিজাইন'),
          p('তোমার কাছে `192.168.50.0/24` নেটওয়ার্ক আছে। তিনটি ডিপার্টমেন্টের জন্য সর্বনিম্ন অপচয়ে VLSM প্রিফিক্স ও রেঞ্জ বরাদ্দ করো: Dept-A (55 হোস্ট), Dept-B (28 হোস্ট), Dept-C (10 হোস্ট)।'),
          puzzle(
            'হিন্ট (প্রবলেম ২)',
            'বড় থেকে ছোট সাজাও এবং প্রতিটিতে `+2` যোগ করে নিকটতম `2^h` বের করো: `55+2=57 → 64 (/26)`, `28+2=30 → 32 (/27)`, `10+2=12 → 16 (/28)`।'
          ),

          h2('প্রবলেম ৩: Hamming Distance ও এরর ক্ষমতা'),
          p('একটি কোডওয়ার্ড সেটে চারটি বৈধ কোডওয়ার্ড আছে: `00000`, `01011`, `10101`, `11110`। এর ন্যূনতম হ্যামিং ডিস্ট্যান্স (`d_min`) কত? এটি সর্বোচ্চ কয়টি বিট এরর Detect এবং কয়টি বিট এরর Correct করতে পারবে?'),
          puzzle(
            'হিন্ট (প্রবলেম ৩)',
            'সব জোড়ার মধ্যে সর্বনিম্ন ভিন্ন বিট সংখ্যা `d_min` বের করো। তারপর সূত্র বসাও: সর্বোচ্চ Detect = `d_min - 1`, সর্বোচ্চ Correct = `floor((d_min - 1) / 2)`।'
          ),

          h2('প্রবলেম ৪: Stop-and-Wait দক্ষতা ও Sliding Window'),
          p('একটি 1 Mbps লিংকের প্রোপাগেশন ডিলে `Tp = 20 ms` এবং ফ্রেম সাইজ `1000 Bytes`। Stop-and-Wait প্রোটোকলের দক্ষতা কত শতাংশ? আর অন্তত ৫০% দক্ষতা পেতে Sliding Window সাইজ `N` ন্যূনতম কত হতে হবে?'),
          puzzle(
            'হিন্ট (প্রবলেম ৪)',
            'আগে `1000 Bytes = 8000 bits` বানাও! `Tt = 8000 / 10^6 = 8 ms`। তাহলে `a = Tp / Tt = 20 / 8 = 2.5`, এবং `1 + 2a = 6`।'
          ),

          h2('প্রবলেম ৫: প্রোটোকল ও লেয়ার শনাক্তকরণ'),
          p('নিচের প্রতিটি কাজের জন্য সঠিক প্রোটোকল ও OSI লেয়ার শনাক্ত করো: (ক) ডোমেইন নাম থেকে IP বের করা, (খ) IP থেকে লোকাল LAN-এ MAC অ্যাড্রেস বের করা, (গ) নতুন ডিভাইসকে স্বয়ংক্রিয় IP দেওয়া, (ঘ) `ping` কমান্ডের পেছনের প্রোটোকল, (ঙ) নির্ভরযোগ্য ওয়েব ডেটা ট্রান্সফার।'),

          h2('২০.৬ সব ৫টি DPP প্রবলেমের ভেরিফিকেশন স্ক্রিপ্ট (JS ডেমো)'),
          p('নিচের JavaScript কোডটি রান করে তোমার করা ৫টি প্রবলেমের উত্তর মুহূর্তেই যাচাই করে নাও!'),
          js(`
// 1. CIDR Analysis for 172.16.45.190/26
const ipToInt = (ip) => ip.split('.').reduce((a, o) => ((a << 8) | Number(o)) >>> 0, 0);
const intToIp = (n) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
const mask26 = (0xffffffff << 6) >>> 0;
const net1 = (ipToInt('172.16.45.190') & mask26) >>> 0;
const bcast1 = (net1 | (~mask26 >>> 0)) >>> 0;
console.log('P1:', { mask: intToIp(mask26), network: intToIp(net1), broadcast: intToIp(bcast1), first: intToIp(net1 + 1), last: intToIp(bcast1 - 1) });

// 2. VLSM for 192.168.50.0/24 -> 55, 28, 10 hosts
let cur = ipToInt('192.168.50.0');
const p2 = [55, 28, 10].map((h, i) => {
  const bits = Math.ceil(Math.log2(h + 2));
  const size = 2 ** bits;
  const out = \`Dept-\${String.fromCharCode(65 + i)}: \${intToIp(cur)}/\${32 - bits} (\${size - 2} usable)\`;
  cur = (cur + size) >>> 0;
  return out;
});
console.log('P2:', p2.join(' | '));

// 3. Minimum Hamming Distance
const words = ['00000', '01011', '10101', '11110'];
let dMin = Infinity;
for (let i = 0; i < words.length; i++) {
  for (let j = i + 1; j < words.length; j++) {
    let d = 0;
    for (let k = 0; k < words[i].length; k++) if (words[i][k] !== words[j][k]) d++;
    dMin = Math.min(dMin, d);
  }
}
console.log(\`P3: d_min = \${dMin}, maxDetect = \${dMin - 1}, maxCorrect = \${Math.floor((dMin - 1) / 2)}\`);

// 4. Stop-and-Wait Efficiency & Min Window for 50%
const Tt = (1000 * 8) / 1e6; // 0.008 s
const Tp = 0.02; // 0.020 s
const a = Tp / Tt;
const eff = 1 / (1 + 2 * a);
const minWindow50 = Math.ceil(0.5 * (1 + 2 * a));
console.log(\`P4: a = \${a}, Stop-and-Wait = \${(eff * 100).toFixed(2)}%, Min N for >=50% = \${minWindow50}\`);

// 5. Protocol Identification
console.log('P5:', {
  a: 'DNS (Layer 7 / Application)',
  b: 'ARP (Layer 2-3)',
  c: 'DHCP (Layer 7 / Application)',
  d: 'ICMP (Layer 3 / Network)',
  e: 'TCP + HTTPS (Layer 4 + Layer 7)',
});
`),

          tip(
            'নেটওয়ার্কিং শেখার পরবর্তী ধাপ কী?',
            'এখন তোমার ফাউন্ডেশন একদম মজবুত! পরের ধাপে Wireshark ইনস্টল করে নিজের ল্যাপটপের আসল TCP 3-Way Handshake, DNS Query আর ARP প্যাকেটগুলো চোখে দেখে নাও—তখন প্রতিটি অধ্যায় জীবন্ত হয়ে উঠবে!'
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

function validateJsBlock(code, chapterSlug, blockIndex) {
  const res = spawnSync(process.execPath, ['-e', code], {
    encoding: 'utf8',
    timeout: 5000,
  });
  if (res.error) {
    throw new Error(`Failed to execute JS for ${chapterSlug} block #${blockIndex}: ${res.error.message}`);
  }
  if (res.status !== 0) {
    throw new Error(
      `JS execution error in ${chapterSlug} block #${blockIndex}:\n${res.stderr || res.stdout}\n--- CODE ---\n${code}`
    );
  }
  if (!res.stdout || res.stdout.trim().length === 0) {
    throw new Error(`JS block #${blockIndex} in ${chapterSlug} produced empty stdout.`);
  }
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

  let totalJsBlocks = 0;
  let totalBashBlocks = 0;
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
          if (block.language === 'javascript') {
            validateJsBlock(block.code, ch.slug, bIdx);
            totalJsBlocks += 1;
          } else if (block.language === 'bash') {
            validateBashBlock(block.code, ch.slug, bIdx);
            totalBashBlocks += 1;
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

  // Update public/data/courses.json idempotently (networking right after linux)
  const coursesPath = path.join(DATA_DIR, 'courses.json');
  const coursesManifest = JSON.parse(fs.readFileSync(coursesPath, 'utf8'));
  const filteredCourses = coursesManifest.courses.filter((c) => c.id !== 'networking');
  const linuxIndex = filteredCourses.findIndex((c) => c.id === 'linux');
  const insertAt = linuxIndex >= 0 ? linuxIndex + 1 : 0;
  filteredCourses.splice(insertAt, 0, {
    ...COURSE_META,
    totalChapters: flatChapters.length,
    totalParts: tocParts.length,
  });
  coursesManifest.courses = filteredCourses;
  fs.writeFileSync(coursesPath, JSON.stringify(coursesManifest, null, 2) + '\n', 'utf8');

  // Update public/data/search-index.json idempotently (insert networking entries right after linux entries)
  const searchPath = path.join(DATA_DIR, 'search-index.json');
  const existingIndex = JSON.parse(fs.readFileSync(searchPath, 'utf8'));
  const withoutNetworking = existingIndex.filter((e) => e.courseId !== 'networking');
  let lastLinuxIdx = -1;
  for (let i = 0; i < withoutNetworking.length; i++) {
    if (withoutNetworking[i].courseId === 'linux') lastLinuxIdx = i;
  }
  const searchInsertAt = lastLinuxIdx >= 0 ? lastLinuxIdx + 1 : 0;
  withoutNetworking.splice(searchInsertAt, 0, ...searchEntries);
  fs.writeFileSync(searchPath, JSON.stringify(withoutNetworking, null, 2) + '\n', 'utf8');

  console.log(
    `Built Networking course: ${tocParts.length} parts, ${flatChapters.length} chapters, ` +
      `${totalJsBlocks} runnable JS blocks, ${totalBashBlocks} bash blocks (${totalCodeBlocks} total code blocks), ` +
      `${totalCallouts} callouts — all Node JS & bash -n checks passed.`
  );
  console.log(
    `Updated courses.json (${coursesManifest.courses.length} courses) and search-index.json (${withoutNetworking.length} entries).`
  );
}

main();
