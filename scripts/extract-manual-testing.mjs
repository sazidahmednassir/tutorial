import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const PDF_PATH = path.join(ROOT_DIR, 'contents/manual-testing-scenario-questions (1).pdf');
const DATA_DIR = path.join(ROOT_DIR, 'public/data');
const COURSE_DIR = path.join(DATA_DIR, 'courses/manual-testing');
const CHAPTERS_DIR = path.join(COURSE_DIR, 'chapters');

const COURSE_META = {
  id: 'manual-testing',
  shortLabel: 'Manual Testing',
  title: 'Manual Testing (SQA Interview Prep)',
  subtitle: '২২টি বাস্তব SQA সিনারিও প্রশ্ন, ইংরেজি ইন্টারভিউ উত্তর ও সহজ বাংলা ব্যাখ্যা',
  author: 'SQA Interview Preparation Guide',
  icon: '🧪',
  hasRunnableJs: false,
  totalChapters: 25,
  totalParts: 5,
};

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
function toBnNum(n) {
  return String(n)
    .split('')
    .map((d) => BN_DIGITS[Number(d)] ?? d)
    .join('');
}

const PART_DEFS = [
  {
    id: 'part-1',
    number: '১',
    title: 'টেস্টিং লেভেল ও ফ্লো',
    summary: 'সম্পূর্ণ টেস্টিং ফ্লো, Smoke, Sanity vs Retesting, Functional, Integration, System/E2E, Regression এবং UAT',
    chapters: [
      { id: 'intro', slug: 'intro', label: 'ভূমিকা', title: 'Full Testing Flow (Smoke → Regression → Retest)', kind: 'intro' },
      { id: 'ch-01', slug: 'ch-01', label: `টপিক ${toBnNum(1)}`, title: 'Smoke Testing', kind: 'topic', topicNum: 1 },
      { id: 'ch-02', slug: 'ch-02', label: `টপিক ${toBnNum(2)}`, title: 'Sanity vs Retesting', kind: 'topic', topicNum: 2 },
      { id: 'ch-03', slug: 'ch-03', label: `টপিক ${toBnNum(3)}`, title: 'Functional Testing', kind: 'topic', topicNum: 3 },
      { id: 'ch-04', slug: 'ch-04', label: `টপিক ${toBnNum(4)}`, title: 'Integration Testing', kind: 'topic', topicNum: 4 },
      { id: 'ch-05', slug: 'ch-05', label: `টপিক ${toBnNum(5)}`, title: 'System and End-to-End Testing', kind: 'topic', topicNum: 5 },
      { id: 'ch-06', slug: 'ch-06', label: `টপিক ${toBnNum(6)}`, title: 'Regression Testing', kind: 'topic', topicNum: 6 },
      { id: 'ch-07', slug: 'ch-07', label: `টপিক ${toBnNum(7)}`, title: 'User Acceptance Testing', kind: 'topic', topicNum: 7 },
    ],
  },
  {
    id: 'part-2',
    number: '২',
    title: 'টেস্ট ডিজাইন ও টেকনিক',
    summary: 'Requirements ও Acceptance Criteria, ভালো টেস্ট কেস লেখা, Boundary ও Equivalence, Positive/Negative এবং Risk-Based Priority',
    chapters: [
      { id: 'ch-08', slug: 'ch-08', label: `টপিক ${toBnNum(8)}`, title: 'Requirements and Acceptance Criteria', kind: 'topic', topicNum: 8 },
      { id: 'ch-09', slug: 'ch-09', label: `টপিক ${toBnNum(9)}`, title: 'Writing a Good Test Case', kind: 'topic', topicNum: 9 },
      { id: 'ch-10', slug: 'ch-10', label: `টপিক ${toBnNum(10)}`, title: 'Boundary and Equivalence Testing', kind: 'topic', topicNum: 10 },
      { id: 'ch-11', slug: 'ch-11', label: `টপিক ${toBnNum(11)}`, title: 'Positive and Negative Testing', kind: 'topic', topicNum: 11 },
      { id: 'ch-12', slug: 'ch-12', label: `টপিক ${toBnNum(12)}`, title: 'Test Case Priority (Risk-Based)', kind: 'topic', topicNum: 12 },
    ],
  },
  {
    id: 'part-3',
    number: '৩',
    title: 'বাগ ম্যানেজমেন্ট ও ডিফেক্ট',
    summary: 'Defect Life Cycle, Severity vs Priority এবং Bug Report ও “Cannot Reproduce” সমাধান',
    chapters: [
      { id: 'ch-13', slug: 'ch-13', label: `টপিক ${toBnNum(13)}`, title: 'Defect Life Cycle', kind: 'topic', topicNum: 13 },
      { id: 'ch-14', slug: 'ch-14', label: `টপিক ${toBnNum(14)}`, title: 'Severity vs Priority', kind: 'topic', topicNum: 14 },
      { id: 'ch-15', slug: 'ch-15', label: `টপিক ${toBnNum(15)}`, title: 'Bug Report and "Cannot Reproduce"', kind: 'topic', topicNum: 15 },
    ],
  },
  {
    id: 'part-4',
    number: '৪',
    title: 'স্পেশালাইজড ও নন-ফাংশনাল টেস্টিং',
    summary: 'Exploratory, Compatibility, Usability, Performance Basics এবং Security ও Access Control টেস্টিং',
    chapters: [
      { id: 'ch-16', slug: 'ch-16', label: `টপিক ${toBnNum(16)}`, title: 'Exploratory Testing', kind: 'topic', topicNum: 16 },
      { id: 'ch-17', slug: 'ch-17', label: `টপিক ${toBnNum(17)}`, title: 'Compatibility Testing', kind: 'topic', topicNum: 17 },
      { id: 'ch-18', slug: 'ch-18', label: `টপিক ${toBnNum(18)}`, title: 'Usability Testing', kind: 'topic', topicNum: 18 },
      { id: 'ch-19', slug: 'ch-19', label: `টপিক ${toBnNum(19)}`, title: 'Performance Testing Basics', kind: 'topic', topicNum: 19 },
      { id: 'ch-20', slug: 'ch-20', label: `টপিক ${toBnNum(20)}`, title: 'Security and Access Control', kind: 'topic', topicNum: 20 },
    ],
  },
  {
    id: 'part-5',
    number: '৫',
    title: 'Agile, রিলিজ, চিট শিট ও প্র্যাকটিস',
    summary: 'Agile/Scrum-এ টেস্টারের ভূমিকা, Entry/Exit Criteria ও রিলিজ সিদ্ধান্ত, চিট শিট এবং ১০টি প্র্যাকটিস প্রশ্ন',
    chapters: [
      { id: 'ch-21', slug: 'ch-21', label: `টপিক ${toBnNum(21)}`, title: 'Tester in Agile / Scrum', kind: 'topic', topicNum: 21 },
      { id: 'ch-22', slug: 'ch-22', label: `টপিক ${toBnNum(22)}`, title: 'Entry, Exit and Release Decision', kind: 'topic', topicNum: 22 },
      { id: 'cheat-sheet', slug: 'cheat-sheet', label: 'চিট শিট', title: 'Cheat Sheet (Quick Interview Reference)', kind: 'cheat-sheet' },
      { id: 'practice-questions', slug: 'practice-questions', label: 'প্র্যাকটিস', title: 'Practice Questions (Self-Test)', kind: 'practice' },
    ],
  },
];

function decodeXmlEntities(str) {
  return str
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function normalizeText(text) {
  return text
    .replace(/\u00A0/g, ' ')
    .replace(/\s+/g, ' ')
    // Fix kerning-induced spaces in PDF text layer for Bengali words
    .replace(/বুঝু\s+ন/g, 'বুঝুন')
    .replace(/নতু\s+ন/g, 'নতুন')
    .replace(/ভু\s+লে/g, 'ভুলে')
    .replace(/ভু\s+ল/g, 'ভুল')
    .replace(/পরিবর্ত\s+নের/g, 'পরিবর্তনের')
    .trim();
}

/**
 * Parse `pdftotext -bbox-layout` XHTML output into structured pages -> blocks -> lines -> words.
 * Strips running page footers (yMin > 790).
 */
function extractPdfPages(pdfPath) {
  const xml = execFileSync('pdftotext', ['-bbox-layout', pdfPath, '-'], {
    encoding: 'utf8',
    maxBuffer: 20 * 1024 * 1024,
  });

  const pages = [];
  const pageRegex = /<page\s+width="([^"]+)"\s+height="([^"]+)">([\s\S]*?)<\/page>/g;
  let pageMatch;
  let pageNum = 0;

  while ((pageMatch = pageRegex.exec(xml)) !== null) {
    pageNum += 1;
    const width = Number(pageMatch[1]);
    const height = Number(pageMatch[2]);
    const pageBody = pageMatch[3];

    const blocks = [];
    const blockRegex = /<block\s+xMin="([^"]+)"\s+yMin="([^"]+)"\s+xMax="([^"]+)"\s+yMax="([^"]+)">([\s\S]*?)<\/block>/g;
    let blockMatch;

    while ((blockMatch = blockRegex.exec(pageBody)) !== null) {
      const xMin = Number(blockMatch[1]);
      const yMin = Number(blockMatch[2]);
      const xMax = Number(blockMatch[3]);
      const yMax = Number(blockMatch[4]);
      const blockBody = blockMatch[5];

      // Strip running page footer ("Manual Testing Scenario Questions" + page number at yMin ~800)
      if (yMin > 790) continue;

      const lines = [];
      const lineRegex = /<line\s+xMin="([^"]+)"\s+yMin="([^"]+)"\s+xMax="([^"]+)"\s+yMax="([^"]+)">([\s\S]*?)<\/line>/g;
      let lineMatch;

      while ((lineMatch = lineRegex.exec(blockBody)) !== null) {
        const lxMin = Number(lineMatch[1]);
        const lyMin = Number(lineMatch[2]);
        const lxMax = Number(lineMatch[3]);
        const lyMax = Number(lineMatch[4]);
        const lineBody = lineMatch[5];

        const words = [];
        const wordRegex = /<word\s+xMin="([^"]+)"\s+yMin="([^"]+)"\s+xMax="([^"]+)"\s+yMax="([^"]+)">([\s\S]*?)<\/word>/g;
        let wordMatch;

        while ((wordMatch = wordRegex.exec(lineBody)) !== null) {
          words.push({
            xMin: Number(wordMatch[1]),
            yMin: Number(wordMatch[2]),
            xMax: Number(wordMatch[3]),
            yMax: Number(wordMatch[4]),
            text: decodeXmlEntities(wordMatch[5]),
          });
        }

        const lineText = normalizeText(words.map((w) => w.text).join(' '));
        if (lineText) {
          lines.push({ xMin: lxMin, yMin: lyMin, xMax: lxMax, yMax: lyMax, text: lineText, words });
        }
      }

      const blockText = normalizeText(lines.map((l) => l.text).join(' '));
      if (blockText) {
        blocks.push({ xMin, yMin, xMax, yMax, text: blockText, lines });
      }
    }

    pages.push({ pageNum, width, height, blocks });
  }

  return pages;
}

/**
 * Group table cell blocks into rows by yMin proximity and columns by xMin thresholds.
 */
function parseTableFromBlocks(cellBlocks, colThresholds) {
  const sorted = [...cellBlocks].sort((a, b) => (Math.abs(a.yMin - b.yMin) > 8 ? a.yMin - b.yMin : a.xMin - b.xMin));
  const rowGroups = [];

  for (const blk of sorted) {
    const lastRow = rowGroups[rowGroups.length - 1];
    if (lastRow && Math.abs(blk.yMin - lastRow.yMin) <= 10) {
      lastRow.blocks.push(blk);
    } else {
      rowGroups.push({ yMin: blk.yMin, blocks: [blk] });
    }
  }

  const numCols = colThresholds.length;
  const rows = rowGroups.map((rg) => {
    const cells = Array.from({ length: numCols }, () => []);
    for (const blk of rg.blocks) {
      let colIdx = 0;
      for (let c = numCols - 1; c >= 0; c--) {
        if (blk.xMin >= colThresholds[c]) {
          colIdx = c;
          break;
        }
      }
      cells[colIdx].push(blk.text);
    }
    return cells.map((parts) => normalizeText(parts.join(' ')));
  });

  const headers = rows[0] || [];
  const dataRows = rows.slice(1).filter((r) => r.some((cell) => cell.length > 0));
  return { type: 'table', headers, rows: dataRows };
}

function buildIntroChapter(page1, page2) {
  const blocks = [];

  // Page 1 content
  const p1Blocks = [...page1.blocks].sort((a, b) => a.yMin - b.yMin);
  const subtitleBlk = p1Blocks.find((b) => b.text.startsWith('Every topic in simple English'));
  const howToBlk = p1Blocks.find((b) => b.text.startsWith('How to use this book:'));

  // Split howToBlk lines into English vs Bengali
  let englishHowTo = '';
  let bengaliHowTo = '';
  if (howToBlk) {
    const enLines = [];
    const bnLines = [];
    let inBn = false;
    for (const line of howToBlk.lines) {
      if (line.text.startsWith('বাংলায়:')) inBn = true;
      if (inBn) bnLines.push(line.text);
      else enLines.push(line.text);
    }
    englishHowTo = normalizeText(enLines.join(' '));
    bengaliHowTo = normalizeText(bnLines.join(' ')).replace(/^বাংলায়:\s*/, '');
  }

  blocks.push({
    type: 'heading',
    id: 'sec-1-how-to-use',
    level: 2,
    text: 'গাইডটি যেভাবে ব্যবহার করবেন (How to Use This Guide)',
  });

  if (subtitleBlk) {
    blocks.push({ type: 'paragraph', text: subtitleBlk.text });
  }
  if (englishHowTo) {
    blocks.push({ type: 'paragraph', text: englishHowTo });
  }
  if (bengaliHowTo) {
    blocks.push({
      type: 'callout',
      variant: 'puzzle',
      title: '🟣 বাংলায় গাইডলাইন (How to Study in Bengali)',
      content: [bengaliHowTo],
    });
  }

  // Page 2 content: "First, understand the full flow" + table + Bengali note + English note
  const p2Blocks = [...page2.blocks].sort((a, b) => a.yMin - b.yMin);
  const flowHeading = p2Blocks.find((b) => b.text.startsWith('First, understand the full flow'));
  const flowIntro = p2Blocks.find((b) => b.text.startsWith('When a developer gives a new build'));
  const bnNoteBlk = p2Blocks.find((b) => b.text.startsWith('বাংলায় মনে রাখুন:'));
  const enNoteBlk = p2Blocks.find((b) => b.text.startsWith('Remember:'));

  blocks.push({
    type: 'heading',
    id: 'sec-2-full-testing-flow',
    level: 2,
    text: 'সম্পূর্ণ টেস্টিং ফ্লো (Full Testing Flow)',
  });

  if (flowIntro) {
    blocks.push({ type: 'paragraph', text: flowIntro.text });
  }

  // Extract 3-column table between flowIntro and bnNoteBlk
  const tableTop = flowIntro ? flowIntro.yMax + 2 : (flowHeading ? flowHeading.yMax + 20 : 370);
  const tableBottom = bnNoteBlk ? bnNoteBlk.yMin - 5 : 600;
  const tableCells = p2Blocks.filter((b) => b.yMin > tableTop && b.yMax < tableBottom);
  // Columns: Step (~46), What you check (~181), Simple meaning (~408)
  const flowTable = parseTableFromBlocks(tableCells, [0, 150, 380]);
  blocks.push(flowTable);

  if (bnNoteBlk) {
    blocks.push({
      type: 'callout',
      variant: 'puzzle',
      title: '🟣 বাংলায় মনে রাখুন (Smoke vs Sanity)',
      content: [bnNoteBlk.text.replace(/^বাংলায় মনে রাখুন:\s*/, '')],
    });
  }

  if (enNoteBlk) {
    blocks.push({
      type: 'callout',
      variant: 'tip',
      title: '🟢 Remember (Smoke vs Sanity)',
      content: [enNoteBlk.text.replace(/^Remember:\s*/, '')],
    });
  }

  return { pageStart: 1, pageEnd: 2, blocks };
}

/**
 * Extract all 22 topics from pages 3..13 (2 topics per page).
 */
function extractTopics(pages) {
  const topics = new Map();

  for (let p = 3; p <= 13; p++) {
    const page = pages[p - 1];
    // Sort all blocks top-to-bottom, left-to-right
    const sorted = [...page.blocks].sort((a, b) => (Math.abs(a.yMin - b.yMin) > 8 ? a.yMin - b.yMin : a.xMin - b.xMin));

    // Find the two topic headers on this page:
    // Each topic starts with a badge number (1..22) around xMin ~55-65 and title right beside it around xMin ~75,
    // or combined in a block/line. Let's detect topic start Y coordinates by finding `Concept:` blocks!
    const conceptBlocks = sorted.filter((b) => b.text.startsWith('Concept:'));
    if (conceptBlocks.length !== 2) {
      throw new Error(`Expected 2 topics on page ${p}, found ${conceptBlocks.length} Concept blocks`);
    }

    const expectedTopicNums = [(p - 3) * 2 + 1, (p - 3) * 2 + 2];

    for (let idx = 0; idx < 2; idx++) {
      const topicNum = expectedTopicNums[idx];
      const conceptBlk = conceptBlocks[idx];
      const yStart = conceptBlk.yMin - 2;
      const yEnd = idx === 0 ? conceptBlocks[1].yMin - 40 : 790;

      const slice = sorted.filter((b) => b.yMin >= yStart && b.yMin < yEnd);

      // Walk through the lines of this topic slice in order
      const allLines = [];
      for (const blk of slice) {
        for (const line of blk.lines) {
          allLines.push(line.text);
        }
      }

      const sections = {
        concept: [],
        scenario: [],
        sayThis: [],
        why: [],
        bengali: [],
      };

      let current = 'concept';
      for (const line of allLines) {
        if (line === 'SCENARIO') {
          current = 'scenario';
          continue;
        }
        if (line === 'SAY THIS') {
          current = 'sayThis';
          continue;
        }
        if (line === 'WHY') {
          current = 'why';
          continue;
        }
        if (line === 'বাংলায় বুঝুন') {
          current = 'bengali';
          continue;
        }
        sections[current].push(line);
      }

      const conceptText = normalizeText(sections.concept.join(' ')).replace(/^Concept:\s*/, '');
      const scenarioText = normalizeText(sections.scenario.join(' '));
      const sayThisText = normalizeText(sections.sayThis.join(' '));
      const whyText = normalizeText(sections.why.join(' '));
      const bengaliText = normalizeText(sections.bengali.join(' '));

      if (!conceptText || !scenarioText || !sayThisText || !whyText || !bengaliText) {
        throw new Error(`Incomplete sections for topic ${topicNum} on page ${p}`);
      }

      const blocks = [
        {
          type: 'heading',
          id: `sec-1-concept`,
          level: 2,
          text: 'মূল ধারণা (Concept)',
        },
        {
          type: 'paragraph',
          text: conceptText,
        },
        {
          type: 'callout',
          variant: 'puzzle',
          title: '🟣 বাংলায় সহজ ব্যাখ্যা (Easy Bengali Explanation)',
          content: [bengaliText],
        },
        {
          type: 'callout',
          variant: 'trap',
          title: '🟡 SCENARIO (ইন্টারভিউ প্রশ্ন)',
          content: [scenarioText],
        },
        {
          type: 'callout',
          variant: 'tip',
          title: '🟢 SAY THIS (ইন্টারভিউতে যা বলবেন)',
          content: [sayThisText],
        },
        {
          type: 'callout',
          variant: 'framework',
          title: '🔵 WHY (কেন এই উত্তরটি সঠিক)',
          content: [whyText],
        },
      ];

      topics.set(topicNum, { pageStart: p, pageEnd: p, blocks });
    }
  }

  return topics;
}

function buildCheatSheetChapter(page14) {
  const blocks = [];
  const p14Blocks = [...page14.blocks].sort((a, b) => a.yMin - b.yMin);

  const bnSummaryBlk = p14Blocks.find((b) => b.text.startsWith('বাংলায় সারসংক্ষেপ:'));
  const oneLineHeadingBlk = p14Blocks.find((b) => b.text.startsWith('One-Line Definitions to Memorise'));
  const formulaBlk = p14Blocks.find((b) => b.text.startsWith('Interview formula:'));

  blocks.push({
    type: 'heading',
    id: 'sec-1-confusing-pairs',
    level: 2,
    text: 'বিভ্রান্তিকর জোড়াগুলোর তুলনা (Confusing Pairs)',
  });

  // Table is between heading (y ~50) and bnSummaryBlk
  const tableTop = 60;
  const tableBottom = bnSummaryBlk ? bnSummaryBlk.yMin - 5 : 420;
  const tableCells = p14Blocks.filter((b) => b.yMin > tableTop && b.yMax < tableBottom);
  // Columns: Pair (~46), First one (~170), Second one (~351)
  const pairsTable = parseTableFromBlocks(tableCells, [0, 150, 330]);
  blocks.push(pairsTable);

  if (bnSummaryBlk) {
    blocks.push({
      type: 'callout',
      variant: 'puzzle',
      title: '🟣 বাংলায় সারসংক্ষেপ (Quick Bengali Summary)',
      content: [bnSummaryBlk.text.replace(/^বাংলায় সারসংক্ষেপ:\s*/, '')],
    });
  }

  blocks.push({
    type: 'heading',
    id: 'sec-2-one-line-definitions',
    level: 2,
    text: 'মুখস্থ রাখার মতো এক-লাইনের সংজ্ঞা (One-Line Definitions to Memorise)',
  });

  const defTop = oneLineHeadingBlk ? oneLineHeadingBlk.yMax + 2 : 470;
  const defBottom = formulaBlk ? formulaBlk.yMin - 5 : 680;
  const defBlocks = p14Blocks.filter((b) => b.yMin > defTop && b.yMax < defBottom);
  const defItems = [];
  for (const blk of defBlocks) {
    for (const line of blk.lines) {
      if (line.text) defItems.push(line.text);
    }
  }
  if (defItems.length > 0) {
    blocks.push({
      type: 'list',
      ordered: false,
      items: defItems,
    });
  }

  if (formulaBlk) {
    blocks.push({
      type: 'callout',
      variant: 'framework',
      title: '🔵 Interview Formula (ইন্টারভিউ উত্তর দেওয়ার ফর্মুলা)',
      content: [formulaBlk.text.replace(/^Interview formula:\s*/, '')],
    });
  }

  return { pageStart: 14, pageEnd: 14, blocks };
}

function buildPracticeChapter(page15) {
  const blocks = [];
  const p15Blocks = [...page15.blocks].sort((a, b) => a.yMin - b.yMin);

  const introBlk = p15Blocks.find((b) => b.text.startsWith('Cover the topics'));
  const bnBlk = p15Blocks.find((b) => b.text.startsWith('বাংলায়:'));
  const adviceBlk = p15Blocks.find((b) => b.text.startsWith('Final advice:'));

  blocks.push({
    type: 'heading',
    id: 'sec-1-practice-questions',
    level: 2,
    text: 'নিজে উত্তর বলুন (Practice Questions — Answer Out Loud)',
  });

  if (introBlk) {
    blocks.push({ type: 'paragraph', text: introBlk.text });
  }

  if (bnBlk) {
    blocks.push({
      type: 'callout',
      variant: 'puzzle',
      title: '🟣 বাংলায় প্র্যাকটিস নির্দেশনা',
      content: [bnBlk.text.replace(/^বাংলায়:\s*/, '')],
    });
  }

  const qTop = bnBlk ? bnBlk.yMax + 5 : 120;
  const qBottom = adviceBlk ? adviceBlk.yMin - 5 : 650;
  const qBlocks = p15Blocks.filter((b) => b.yMin > qTop && b.yMax < qBottom);

  const questions = [];
  for (const blk of qBlocks) {
    for (const line of blk.lines) {
      const m = line.text.match(/^(\d+)\.\s+(.*)$/);
      if (m) {
        questions.push(m[2].trim());
      } else if (questions.length > 0) {
        questions[questions.length - 1] = normalizeText(`${questions[questions.length - 1]} ${line.text}`);
      }
    }
  }

  if (questions.length > 0) {
    blocks.push({
      type: 'list',
      ordered: true,
      items: questions,
    });
  }

  if (adviceBlk) {
    blocks.push({
      type: 'callout',
      variant: 'tip',
      title: '🟢 Final Advice (চূড়ান্ত পরামর্শ)',
      content: [adviceBlk.text.replace(/^Final advice:\s*/, '')],
    });
  }

  return { pageStart: 15, pageEnd: 15, blocks };
}

function buildExcerpt(blocks) {
  const parts = [];
  for (const b of blocks) {
    if (b.type === 'paragraph') parts.push(b.text);
    else if (b.type === 'callout') parts.push(...b.content);
    else if (b.type === 'list') parts.push(...b.items.slice(0, 2));
    if (parts.join(' ').length >= 220) break;
  }
  const text = normalizeText(parts.join(' '));
  return text.length > 220 ? `${text.slice(0, 217)}...` : text;
}

function main() {
  if (!fs.existsSync(PDF_PATH)) {
    throw new Error(`Source PDF not found: ${PDF_PATH}`);
  }

  const pages = extractPdfPages(PDF_PATH);
  if (pages.length !== 15) {
    throw new Error(`Expected 15 pages in Manual Testing PDF, got ${pages.length}`);
  }

  const introData = buildIntroChapter(pages[0], pages[1]);
  const topicsMap = extractTopics(pages);
  const cheatSheetData = buildCheatSheetChapter(pages[13]);
  const practiceData = buildPracticeChapter(pages[14]);

  fs.mkdirSync(CHAPTERS_DIR, { recursive: true });

  const flatSpecs = PART_DEFS.flatMap((part) =>
    part.chapters.map((ch) => ({ ...ch, partId: part.id, partTitle: part.title }))
  );

  const tocParts = [];
  const searchEntries = [];
  let totalTables = 0;
  let totalCallouts = 0;
  let totalCodeBlocks = 0;
  let flatIdx = 0;

  for (const part of PART_DEFS) {
    const tocChapters = [];

    for (const ch of part.chapters) {
      let extracted;
      if (ch.kind === 'intro') extracted = introData;
      else if (ch.kind === 'topic') extracted = topicsMap.get(ch.topicNum);
      else if (ch.kind === 'cheat-sheet') extracted = cheatSheetData;
      else if (ch.kind === 'practice') extracted = practiceData;
      else throw new Error(`Unknown chapter kind: ${ch.kind}`);

      if (!extracted) {
        throw new Error(`Missing extracted content for ${ch.slug}`);
      }

      const blocks = extracted.blocks;
      const codeCount = blocks.filter((b) => b.type === 'code').length;
      totalCodeBlocks += codeCount;
      totalTables += blocks.filter((b) => b.type === 'table').length;
      totalCallouts += blocks.filter((b) => b.type === 'callout').length;

      const tocChapter = {
        id: ch.id,
        slug: ch.slug,
        partId: part.id,
        label: ch.label,
        title: ch.title,
        pageStart: extracted.pageStart,
        pageEnd: extracted.pageEnd,
        codeCount,
      };
      tocChapters.push(tocChapter);

      const chapterData = {
        ...tocChapter,
        partTitle: part.title,
        prevSlug: flatIdx > 0 ? flatSpecs[flatIdx - 1].slug : null,
        nextSlug: flatIdx < flatSpecs.length - 1 ? flatSpecs[flatIdx + 1].slug : null,
        blocks,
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
        headings: blocks.filter((b) => b.type === 'heading').map((b) => b.text),
        excerpt: buildExcerpt(blocks),
      });

      flatIdx += 1;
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
    totalChapters: flatSpecs.length,
    parts: tocParts,
  };

  fs.writeFileSync(
    path.join(COURSE_DIR, 'toc.json'),
    JSON.stringify(tocData, null, 2) + '\n',
    'utf8'
  );

  // Update public/data/courses.json idempotently (insert right after 'mobile-automation')
  const coursesPath = path.join(DATA_DIR, 'courses.json');
  const coursesManifest = JSON.parse(fs.readFileSync(coursesPath, 'utf8'));
  const filteredCourses = coursesManifest.courses.filter((c) => c.id !== 'manual-testing');
  const mobileIdx = filteredCourses.findIndex((c) => c.id === 'mobile-automation');
  const insertAt = mobileIdx >= 0 ? mobileIdx + 1 : filteredCourses.length;
  filteredCourses.splice(insertAt, 0, {
    ...COURSE_META,
    totalChapters: flatSpecs.length,
    totalParts: tocParts.length,
  });
  coursesManifest.courses = filteredCourses;
  fs.writeFileSync(coursesPath, JSON.stringify(coursesManifest, null, 2) + '\n', 'utf8');

  // Update public/data/search-index.json idempotently (insert right after 'mobile-automation')
  const searchPath = path.join(DATA_DIR, 'search-index.json');
  const existingIndex = JSON.parse(fs.readFileSync(searchPath, 'utf8'));
  const withoutManual = existingIndex.filter((e) => e.courseId !== 'manual-testing');
  let lastMobileIdx = -1;
  for (let i = 0; i < withoutManual.length; i++) {
    if (withoutManual[i].courseId === 'mobile-automation') lastMobileIdx = i;
  }
  const searchInsertAt = lastMobileIdx >= 0 ? lastMobileIdx + 1 : withoutManual.length;
  withoutManual.splice(searchInsertAt, 0, ...searchEntries);
  fs.writeFileSync(searchPath, JSON.stringify(withoutManual, null, 2) + '\n', 'utf8');

  console.log(
    `Extracted Manual Testing course: ${tocParts.length} parts, ${flatSpecs.length} chapters, ` +
      `${totalCallouts} callouts, ${totalTables} tables, ${totalCodeBlocks} code blocks.`
  );
  console.log(
    `Updated courses.json (${coursesManifest.courses.length} courses) and search-index.json (${withoutManual.length} entries).`
  );
}

main();
