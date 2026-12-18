import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import {
  preparePdfFontExtraction,
  decodePdfFontString,
  finalizeVisualBengali,
} from './pdf-font-decoder.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const PDF_PATH = path.join(ROOT_DIR, 'contents/Appium-WebdriverIO-Tutorial-v6.pdf');
const DATA_DIR = path.join(ROOT_DIR, 'public/data');
const COURSE_DIR = path.join(DATA_DIR, 'courses/mobile-automation');
const CHAPTERS_DIR = path.join(COURSE_DIR, 'chapters');

const COURSE_META = {
  id: 'mobile-automation',
  shortLabel: 'Mobile Automation',
  title: 'Appium + WebdriverIO (Mobile Automation)',
  subtitle: 'প্রজেক্টের আসল কোড ব্যবহার করে Android ও iOS অটোমেশন — বাংলায়',
  author: 'Appium + WebdriverIO Tutorial (v6)',
  icon: '📱',
  hasRunnableJs: false,
  totalChapters: 40,
  totalParts: 6,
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
    title: 'শুরু করা ও বেসিকস',
    summary: 'Appium ও WebdriverIO পরিচিতি, সেটআপ, প্রজেক্ট স্ট্রাকচার, প্রথম টেস্ট, এলিমেন্ট অ্যাকশন ও Async/Await',
    chapters: [
      'Appium HOME',
      'Appium Introduction',
      'Appium Get Started',
      'Project Structure',
      'First Test',
      'Element Actions',
      'Async / Await',
    ],
  },
  {
    id: 'part-2',
    number: '২',
    title: 'লোকেটর, ওয়েট ও জেসচার',
    summary: 'Locators, el()/elAll(), getBy helpers, কাস্টম লোকেটর ফাংশন, Wait কৌশল এবং Scroll ও Swipe',
    chapters: [
      'Locators',
      'el() and elAll()',
      'getBy Locators',
      'Custom Locator Function',
      'Wait',
      'Scroll and Swipe',
    ],
  },
  {
    id: 'part-3',
    number: '৩',
    title: 'আর্কিটেকচার ও টেস্ট লেখা',
    summary: 'Page Object Model, Spec ফাইল, Assertions, Android ও iOS Capabilities এবং wdio.conf',
    chapters: [
      'Page Object Model',
      'Spec File',
      'Assertions',
      'Capabilities Android',
      'Capabilities iOS',
      'wdio.conf',
    ],
  },
  {
    id: 'part-4',
    number: '৪',
    title: 'কনফিগ, রেজিস্ট্রি ও ডিবাগিং',
    summary: 'Session Cleanup, Dynamic Config, env.conf.ts, Device Registry, Runner, API + UI টেস্ট ও ডিবাগিং',
    chapters: [
      'Appium Session Cleanup',
      'Dynamic Config',
      'env.conf.ts',
      'Device Registry',
      'Runner and Registry',
      'API + UI Test',
      'Debugging',
      'Create Your Own Test',
    ],
  },
  {
    id: 'part-5',
    number: '৫',
    title: 'প্রজেক্ট ফাইল ও ইউটিলিটি',
    summary: 'package.json, Formatter/Linter, tsconfig.json, .env, deepLink.json, setup.ts, API Registry ও ইউটিলিটি ফাইল',
    chapters: [
      'package.json',
      'Formatter and Linter',
      'tsconfig.json',
      '.env File',
      'deepLink.json',
      'setup.ts and Global Types',
      'API Registry',
      'Helper Scripts',
      'utility/utilities.ts',
      'types/index.ts',
    ],
  },
  {
    id: 'part-6',
    number: '৬',
    title: 'অনুশীলন, কুইজ ও রেফারেন্স',
    summary: 'হাতে-কলমে অনুশীলনী, কুইজ প্রশ্নোত্তর এবং সম্পূর্ণ শব্দের তালিকা ও রেফারেন্স',
    chapters: ['Exercises', 'Quiz', 'Reference'],
  },
];

function slugifyHeading(text, seen) {
  let base = text
    .toLowerCase()
    .replace(/[`'"()[\]{}.,:;!?/\\+*~@#$%^&|=<>—–]/g, ' ')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  if (!base || !/[a-z0-9\u0980-\u09ff]/.test(base)) {
    base = 'section';
  }
  base = base.slice(0, 60).replace(/-+$/g, '') || 'section';
  let candidate = base;
  let counter = 2;
  while (seen.has(candidate)) {
    candidate = `${base}-${counter}`;
    counter += 1;
  }
  seen.add(candidate);
  return candidate;
}

function detectCodeLanguage(code) {
  const trimmed = code.trim();
  const lines = trimmed.split('\n').map((l) => l.trim()).filter(Boolean);
  if (lines.length === 0) return 'text';

  // Pure JSON object / array
  if ((trimmed.startsWith('{') && trimmed.endsWith('}')) || (trimmed.startsWith('[') && trimmed.endsWith(']'))) {
    try {
      JSON.parse(trimmed);
      return 'text';
    } catch {
      // Fall through (might be JS/TS object literal)
    }
  }

  // JSON snippet with quoted keys like `"scripts": {`
  if (/^"[^"]+"\s*:\s*[\[{"\d]/.test(trimmed) && !/\b(?:const|let|async|await|function|import|export)\b/.test(trimmed)) {
    return 'text';
  }

  // .env KEY=VALUE format
  if (lines.every((l) => l.startsWith('#') || /^[A-Z][A-Z0-9_]*=/.test(l))) {
    return 'text';
  }

  // Directory tree
  if (/[├└│]/.test(trimmed) || lines.every((l) => /^[a-zA-Z0-9_./-]+\/?(\s+#.*)?$/.test(l) && l.includes('/'))) {
    return 'text';
  }

  // Explicit bash / shell script or CLI commands
  const hasTsKeywords = /\b(?:describe|it|const|let|async|await|import|export\s+(?:default|const|function|type|interface|class)|interface|function|class|expect|return|try\s*\{|catch\s*\()\b/.test(trimmed) ||
    /\$\(|=>|el\(|elAll\(|driver\.|browser\.|process\.env\./.test(trimmed);

  const looksLikeShell =
    trimmed.startsWith('#!/') ||
    lines.some((l) =>
      /^(?:npm\s+run|npx\s+|adb\s+|appium\b|git\s+|export\s+[A-Z0-9_]+=|chmod\s+|lsof\s+|kill\s+|brew\s+|xcrun\s+|\.\/[a-zA-Z0-9_.-]+|node\s+|tsc\s+|prettier\s+|eslint\s+|curl\s+)/.test(
        l
      )
    );

  if (looksLikeShell && !hasTsKeywords) {
    return 'bash';
  }

  if (hasTsKeywords) {
    return 'typescript';
  }

  // TypeScript property / method snippets (e.g. `minuteTxt: () => ...`, `platformName: "Android"`)
  if (
    /^\s*(?:platformName|[a-zA-Z_$][\w$]*)\s*\??:\s*/m.test(trimmed) &&
    (trimmed.includes('=>') ||
      trimmed.includes('(') ||
      trimmed.includes(';') ||
      trimmed.includes('{') ||
      /^\s*platformName\s*:/m.test(trimmed))
  ) {
    return 'typescript';
  }

  // Simple selector or single method call
  if (/^(?:await\s+)?(?:\$\$?|[a-zA-Z_$][\w$]*)\s*\(/.test(trimmed)) {
    return 'typescript';
  }

  return 'text';
}

function getRealFontName(page, fontKey) {
  if (!fontKey) return '';
  try {
    const obj = page.commonObjs.get(fontKey);
    if (obj && obj.name) return obj.name;
  } catch {
    // ignore
  }
  return fontKey;
}

/**
 * Extract code block boxes (#282C34) and table grids (#cccccc borders + #04AA6D headers)
 * from a WeasyPrint PDF page's operator list, converted into PDF page coordinates.
 */
function extractPageGeometry(ops, pageHeight) {
  const OPS = pdfjsLib.OPS;
  const SCALE = 0.75; // WeasyPrint 96dpi -> 72pt
  const toPdfX = (cx) => cx * SCALE;
  const toPdfY = (cy) => pageHeight - cy * SCALE;

  let fillRGB = [0, 0, 0];
  let strokeRGB = [0, 0, 0];

  const codeBoxes = [];
  const hLines = [];
  const vLines = [];
  const greenHeaderRects = [];

  for (let i = 0; i < ops.fnArray.length; i++) {
    const fn = ops.fnArray[i];
    const args = ops.argsArray[i];

    if (fn === OPS.setFillRGBColor) {
      fillRGB = [args[0], args[1], args[2]];
    } else if (fn === OPS.setStrokeRGBColor) {
      strokeRGB = [args[0], args[1], args[2]];
    } else if (fn === OPS.constructPath) {
      const [subOps, coords] = args;
      const nextOp = ops.fnArray[i + 1];
      const isFilled = nextOp === OPS.fill || nextOp === OPS.eoFill;

      // Code block dark background (#282C34 = 40,44,52) — must be an actual fill, not a clip/endPath
      if (
        isFilled &&
        subOps.length === 1 &&
        subOps[0] === OPS.rectangle &&
        fillRGB[0] === 40 &&
        fillRGB[1] === 44 &&
        fillRGB[2] === 52
      ) {
        const [cx, cy, cw, ch] = coords;
        if (cw > 200 && ch > 15) {
          const box = {
            x1: toPdfX(cx),
            x2: toPdfX(cx + cw),
            yTop: toPdfY(cy),
            yBot: toPdfY(cy + ch),
          };
          if (!codeBoxes.some((b) => Math.abs(b.yTop - box.yTop) < 2 && Math.abs(b.yBot - box.yBot) < 2)) {
            codeBoxes.push(box);
          }
        }
      }

      // Table green header cells (#04AA6D = 4,170,109)
      if (
        isFilled &&
        subOps.length === 1 &&
        subOps[0] === OPS.rectangle &&
        fillRGB[0] === 4 &&
        fillRGB[1] === 170 &&
        fillRGB[2] === 109
      ) {
        const [cx, cy, cw, ch] = coords;
        if (ch >= 20 && ch <= 80 && cw < 640) {
          greenHeaderRects.push({
            x1: toPdfX(cx),
            x2: toPdfX(cx + cw),
            yTop: toPdfY(cy),
            yBot: toPdfY(cy + ch),
          });
        }
      }

      // Table border lines (#cccccc = 204,204,204)
      if (
        subOps.length === 2 &&
        subOps[0] === OPS.moveTo &&
        subOps[1] === OPS.lineTo &&
        strokeRGB[0] === 204 &&
        strokeRGB[1] === 204 &&
        strokeRGB[2] === 204
      ) {
        const [x1, y1, x2, y2] = coords;
        if (Math.abs(y1 - y2) < 0.5 && Math.abs(x2 - x1) > 20) {
          hLines.push({
            y: toPdfY(y1),
            x1: toPdfX(Math.min(x1, x2)),
            x2: toPdfX(Math.max(x1, x2)),
          });
        } else if (Math.abs(x1 - x2) < 0.5 && Math.abs(y2 - y1) > 10) {
          vLines.push({
            x: toPdfX(x1),
            yTop: toPdfY(Math.min(y1, y2)),
            yBot: toPdfY(Math.max(y1, y2)),
          });
        }
      }
    }
  }

  // Group horizontal/vertical table borders into distinct table grids on the page
  const tables = buildTablesFromGridLines(hLines, vLines, greenHeaderRects);
  return { codeBoxes, tables };
}

function clusterValues(vals, tol = 2.0) {
  const sorted = [...vals].sort((a, b) => a - b);
  const clusters = [];
  for (const v of sorted) {
    if (clusters.length === 0 || v - clusters[clusters.length - 1].avg > tol) {
      clusters.push({ sum: v, count: 1, avg: v });
    } else {
      const c = clusters[clusters.length - 1];
      c.sum += v;
      c.count += 1;
      c.avg = c.sum / c.count;
    }
  }
  return clusters.map((c) => c.avg);
}

function buildTablesFromGridLines(hLines, vLines, greenHeaderRects) {
  if (hLines.length < 2 || vLines.length < 2) return [];

  // Cluster vLines by vertical span overlap into separate tables
  const segs = vLines.map((v) => ({ yTop: v.yTop, yBot: v.yBot, x: v.x }));
  segs.sort((a, b) => b.yTop - a.yTop);

  const groups = [];
  for (const s of segs) {
    let matched = null;
    for (const g of groups) {
      if (s.yTop >= g.yBot - 4 && s.yBot <= g.yTop + 4) {
        matched = g;
        break;
      }
    }
    if (matched) {
      matched.yTop = Math.max(matched.yTop, s.yTop);
      matched.yBot = Math.min(matched.yBot, s.yBot);
      matched.xs.push(s.x);
    } else {
      groups.push({ yTop: s.yTop, yBot: s.yBot, xs: [s.x] });
    }
  }

  // Merge any groups that became overlapping after expansion
  let merged = true;
  while (merged) {
    merged = false;
    for (let i = 0; i < groups.length; i++) {
      for (let j = i + 1; j < groups.length; j++) {
        const a = groups[i];
        const b = groups[j];
        if (a.yTop >= b.yBot - 4 && a.yBot <= b.yTop + 4) {
          a.yTop = Math.max(a.yTop, b.yTop);
          a.yBot = Math.min(a.yBot, b.yBot);
          a.xs.push(...b.xs);
          groups.splice(j, 1);
          merged = true;
          break;
        }
      }
      if (merged) break;
    }
  }

  const tables = [];
  for (const g of groups) {
    const colXs = clusterValues(g.xs, 3.0);
    if (colXs.length < 2) continue;

    const groupHs = hLines.filter((h) => h.y <= g.yTop + 3 && h.y >= g.yBot - 3);
    const rowYs = clusterValues(
      groupHs.map((h) => h.y),
      2.5
    ).sort((a, b) => b - a); // descending (top to bottom in PDF coords)

    if (rowYs.length < 2) continue;

    const hasHeader = greenHeaderRects.some(
      (r) => r.yTop <= rowYs[0] + 4 && r.yBot >= rowYs[1] - 4
    );

    tables.push({
      x1: colXs[0],
      x2: colXs[colXs.length - 1],
      yTop: rowYs[0],
      yBot: rowYs[rowYs.length - 1],
      colXs,
      rowYs,
      hasHeader,
    });
  }

  tables.sort((a, b) => b.yTop - a.yTop);
  return tables;
}

/**
 * Join text items on a single baseline, wrapping inline DejaVu-Sans-Mono spans in backticks.
 */
function formatInlineItems(items, { wrapInlineCode = true } = {}) {
  if (items.length === 0) return '';
  const sorted = [...items].sort((a, b) => a.x - b.x);

  // Merge adjacent items into styled runs (mono vs prose)
  const runs = [];
  let prevEnd = null;
  for (const it of sorted) {
    const isMono = wrapInlineCode && it.shortFont.includes('DejaVu-Sans-Mono');
    const text = it.dec;
    if (!text) continue;

    const gap = prevEnd !== null ? it.x - prevEnd : 0;
    const prevRun = runs[runs.length - 1];

    if (prevRun && prevRun.isMono === isMono) {
      if (gap > 2.5 && !prevRun.text.endsWith(' ') && !text.startsWith(' ')) {
        prevRun.text += ' ';
      }
      prevRun.text += text;
    } else {
      if (prevRun && gap > 1.5 && !prevRun.text.endsWith(' ') && !text.startsWith(' ')) {
        // Insert space in prose run (not inside backticks)
        if (!prevRun.isMono) {
          prevRun.text += ' ';
        } else {
          runs.push({ isMono: false, text: ' ' });
        }
      }
      runs.push({ isMono, text });
    }
    prevEnd = Math.max(prevEnd ?? 0, it.x + it.w);
  }

  let out = '';
  for (const r of runs) {
    const finalized = finalizeVisualBengali(r.text);
    if (r.isMono) {
      const trimmed = finalized.trim();
      if (!trimmed) {
        if (finalized.length > 0 && !out.endsWith(' ')) out += ' ';
        continue;
      }
      const leadSpace = /^\s/.test(finalized) && out.length > 0 && !out.endsWith(' ') ? ' ' : '';
      const trailSpace = /\s$/.test(finalized) ? ' ' : '';
      out += `${leadSpace}\`${trimmed}\`${trailSpace}`;
    } else {
      out += finalized;
    }
  }

  return out
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([,।?!;:])/g, '$1')
    .replace(/`\s+-(এর|এ|কে|র|টা|গুলো)/g, '`-$1')
    .trim();
}

function assembleCodeBox(items, box) {
  if (items.length === 0) return '';
  const rows = [];
  for (const it of items) {
    if (!it.dec) continue;
    let row = rows.find((r) => Math.abs(r.y - it.y) < 2.5);
    if (!row) {
      row = { y: it.y, items: [] };
      rows.push(row);
    }
    row.items.push(it);
  }
  rows.sort((a, b) => b.y - a.y);

  // Estimate base left X and character width for indentation
  const nonEmptyRows = rows.filter((r) => r.items.some((it) => it.dec.trim().length > 0));
  if (nonEmptyRows.length === 0) return '';

  // Use consistent code-box left margin (box.x1 + 8.6pt ≈ 60pt) so indented continuations
  // split across page breaks keep exact indentation relative to column 0.
  const minItemX = Math.min(...nonEmptyRows.map((r) => Math.min(...r.items.map((it) => it.x))));
  const expectedBaseX = box.x1 + 8.6;
  const baseX = minItemX < expectedBaseX ? minItemX : expectedBaseX;
  const charW = 5.72; // DejaVu-Sans-Mono at 9.5pt

  const lines = [];
  let prevY = null;
  for (const r of nonEmptyRows) {
    if (prevY !== null && prevY - r.y > 26) {
      lines.push('');
    }
    r.items.sort((a, b) => a.x - b.x);
    const firstX = r.items[0].x;
    const indentSpaces = Math.max(0, Math.round((firstX - baseX) / charW));
    let text = '';
    let prevEnd = null;
    for (const it of r.items) {
      if (prevEnd !== null && it.x - prevEnd > charW * 0.6) {
        const extra = Math.max(1, Math.round((it.x - prevEnd) / charW));
        text += ' '.repeat(extra);
      }
      text += it.dec;
      prevEnd = it.x + it.w;
    }
    const clean = finalizeVisualBengali(text).trimEnd();
    lines.push(' '.repeat(indentSpaces) + clean);
    prevY = r.y;
  }

  return lines.join('\n').trimEnd();
}

function assembleTable(items, table) {
  const numCols = table.colXs.length - 1;
  const numRows = table.rowYs.length - 1;
  const grid = Array.from({ length: numRows }, () =>
    Array.from({ length: numCols }, () => [])
  );

  for (const it of items) {
    const cx = it.x + Math.min(it.w, 6) / 2;
    const cy = it.y + 3; // slightly above baseline = inside cell vertically
    let rIdx = -1;
    for (let r = 0; r < numRows; r++) {
      if (cy <= table.rowYs[r] + 3 && cy >= table.rowYs[r + 1] - 3) {
        rIdx = r;
        break;
      }
    }
    let cIdx = -1;
    for (let c = 0; c < numCols; c++) {
      if (cx >= table.colXs[c] - 3 && cx <= table.colXs[c + 1] + 3) {
        cIdx = c;
        break;
      }
    }
    if (rIdx >= 0 && cIdx >= 0) {
      grid[rIdx][cIdx].push(it);
    }
  }

  const rowsText = grid
    .map((rowCells) =>
      rowCells.map((cellItems) => {
        if (cellItems.length === 0) return '';
        const cellLines = [];
        for (const it of cellItems) {
          let line = cellLines.find((l) => Math.abs(l.y - it.y) < 2.5);
          if (!line) {
            line = { y: it.y, items: [] };
            cellLines.push(line);
          }
          line.items.push(it);
        }
        cellLines.sort((a, b) => b.y - a.y);
        return cellLines
          .map((l) => formatInlineItems(l.items, { wrapInlineCode: true }))
          .filter(Boolean)
          .join(' ')
          .replace(/\s{2,}/g, ' ')
          .trim();
      })
    )
    .filter((r) => r.some((cell) => cell.length > 0));

  if (rowsText.length === 0) return null;

  return {
    type: 'table',
    hasHeader: table.hasHeader,
    headers: table.hasHeader ? rowsText[0] : [],
    rows: table.hasHeader ? rowsText.slice(1) : rowsText,
    yTop: table.yTop,
    yBot: table.yBot,
  };
}

async function extractPageElements(doc, pageNum, decoders) {
  const page = await doc.getPage(pageNum);
  const vp = page.getViewport({ scale: 1 });
  const pageHeight = vp.height;

  const ops = await page.getOperatorList();
  const { codeBoxes, tables } = extractPageGeometry(ops, pageHeight);
  const tc = await page.getTextContent();

  const codeItems = codeBoxes.map(() => []);
  const tableItems = tables.map(() => []);
  const flowItems = [];

  for (const item of tc.items) {
    if (!item || typeof item.str !== 'string' || item.str.length === 0) continue;
    const x = item.transform[4];
    const y = item.transform[5];
    if (y < 40) continue; // bottom page number

    const fontSize = Math.round((Math.abs(item.transform[0]) || Math.abs(item.transform[3]) || 11) * 10) / 10;
    const fullFontName = getRealFontName(page, item.fontName);
    const shortFont = fullFontName.replace(/^[A-Z]+\+/, '');
    const dec = decodePdfFontString(item.str, fullFontName, decoders);

    const rec = { x, y, w: item.width, fontSize, shortFont, dec };

    // 1. Check code boxes
    let placed = false;
    for (let i = 0; i < codeBoxes.length; i++) {
      const b = codeBoxes[i];
      if (x >= b.x1 - 4 && x <= b.x2 + 4 && y <= b.yTop + 3 && y >= b.yBot - 3) {
        codeItems[i].push(rec);
        placed = true;
        break;
      }
    }
    if (placed) continue;

    // 2. Check table boxes
    for (let i = 0; i < tables.length; i++) {
      const t = tables[i];
      if (x >= t.x1 - 4 && x <= t.x2 + 4 && y <= t.yTop + 4 && y >= t.yBot - 4) {
        tableItems[i].push(rec);
        placed = true;
        break;
      }
    }
    if (placed) continue;

    flowItems.push(rec);
  }

  // Group flow items into baseline lines
  const flowRows = [];
  for (const it of flowItems) {
    if (!it.dec.trim()) continue;
    let row = flowRows.find((r) => Math.abs(r.y - it.y) < 2.5);
    if (!row) {
      row = { y: it.y, items: [] };
      flowRows.push(row);
    }
    row.items.push(it);
  }

  const elements = [];

  for (let i = 0; i < codeBoxes.length; i++) {
    const code = assembleCodeBox(codeItems[i], codeBoxes[i]);
    if (code) {
      elements.push({
        kind: 'code',
        pageNum,
        yTop: codeBoxes[i].yTop,
        yBot: codeBoxes[i].yBot,
        code,
      });
    }
  }

  for (let i = 0; i < tables.length; i++) {
    const tbl = assembleTable(tableItems[i], tables[i]);
    if (tbl) {
      elements.push({
        kind: 'table',
        pageNum,
        yTop: tbl.yTop,
        yBot: tbl.yBot,
        hasHeader: tbl.hasHeader,
        headers: tbl.headers,
        rows: tbl.rows,
      });
    }
  }

  for (const r of flowRows) {
    const maxSz = Math.max(...r.items.map((it) => it.fontSize));
    const minX = Math.min(...r.items.map((it) => it.x));
    const isHeading = maxSz >= 12;
    const text = formatInlineItems(r.items, { wrapInlineCode: !isHeading });
    if (!text) continue;
    elements.push({
      kind: 'line',
      pageNum,
      yTop: r.y,
      yBot: r.y,
      x: minX,
      fontSize: maxSz,
      text,
    });
  }

  elements.sort((a, b) => b.yTop - a.yTop);
  return elements;
}

function buildBlocksFromElements(elements) {
  const blocks = [];
  const seenHeadingIds = new Set();

  let curPara = null;
  let curList = null;
  let curCallout = null;

  const flushPara = () => {
    if (curPara) {
      const text = curPara.lines.join(' ').replace(/\s{2,}/g, ' ').trim();
      if (text) blocks.push({ type: 'paragraph', text });
      curPara = null;
    }
  };
  const flushList = () => {
    if (curList) {
      if (curList.items.length > 0) {
        blocks.push({ type: 'list', ordered: curList.ordered, items: curList.items });
      }
      curList = null;
    }
  };
  const flushCallout = () => {
    if (curCallout) {
      const text = curCallout.lines.join(' ').replace(/\s{2,}/g, ' ').trim();
      if (text) {
        blocks.push({
          type: 'callout',
          variant: curCallout.variant,
          title: curCallout.title,
          content: [text],
        });
      }
      curCallout = null;
    }
  };
  const flushAll = () => {
    flushPara();
    flushList();
    flushCallout();
  };

  for (let i = 0; i < elements.length; i++) {
    const el = elements[i];

    if (el.kind === 'code') {
      flushAll();
      const prev = blocks[blocks.length - 1];
      if (prev && prev.type === 'code' && prev._lastPage === el.pageNum - 1) {
        prev.code = `${prev.code}\n${el.code}`;
        prev.language = detectCodeLanguage(prev.code);
        prev._lastPage = el.pageNum;
      } else {
        const language = detectCodeLanguage(el.code);
        blocks.push({
          type: 'code',
          code: el.code,
          language,
          runtime: 'terminal',
          _lastPage: el.pageNum,
        });
      }
      continue;
    }

    if (el.kind === 'table') {
      flushAll();
      const sameHeaders = (a, b) =>
        a.length > 0 && a.length === b.length && a.every((h, idx) => h === b[idx]);
      const prev = blocks[blocks.length - 1];
      const prevPrev = blocks[blocks.length - 2];

      // Merge repeated-header table split across a page break (even if a 1-token first cell spilled between them)
      if (
        el.hasHeader &&
        prev &&
        prev.type === 'paragraph' &&
        !/\s/.test(prev.text) &&
        prevPrev &&
        prevPrev.type === 'table' &&
        sameHeaders(prevPrev.headers, el.headers) &&
        el.rows.length > 0 &&
        el.rows[0][0] === ''
      ) {
        blocks.pop();
        el.rows[0][0] = prev.text;
        prevPrev.rows.push(...el.rows);
      } else if (
        el.hasHeader &&
        prev &&
        prev.type === 'table' &&
        sameHeaders(prev.headers, el.headers)
      ) {
        prev.rows.push(...el.rows);
      } else if (
        !el.hasHeader &&
        prev &&
        prev.type === 'table' &&
        el.rows.length > 0 &&
        prev.headers.length === el.rows[0].length
      ) {
        prev.rows.push(...el.rows);
      } else if (el.hasHeader) {
        blocks.push({
          type: 'table',
          headers: el.headers,
          rows: el.rows,
        });
      } else if (el.rows.length > 1) {
        blocks.push({
          type: 'table',
          headers: el.rows[0],
          rows: el.rows.slice(1),
        });
      }
      continue;
    }

    // el.kind === 'line'
    const text = el.text.trim();
    if (!text) continue;

    // Strip standalone W3Schools-style dummy button
    if (/^(?:নিজে চেষ্টা করো|Try it Yourself)\s*»?\s*$/i.test(text)) {
      flushAll();
      continue;
    }

    // Mini-exercise prompt: "নিজে চেষ্টা করো » <prompt>"
    const tryMatch = text.match(/^(?:নিজে চেষ্টা করো|Try it Yourself)\s*»\s*(.+)$/i);
    if (tryMatch) {
      flushAll();
      curCallout = {
        variant: 'puzzle',
        title: 'নিজে চেষ্টা করো',
        lines: [tryMatch[1].trim()],
        lastY: el.yTop,
        lastPage: el.pageNum,
      };
      continue;
    }

    // Headings (sz >= 14.5 -> H2, sz >= 12 -> H3)
    if (el.fontSize >= 12) {
      flushAll();
      const level = el.fontSize >= 14.5 ? 2 : 3;
      blocks.push({
        type: 'heading',
        id: slugifyHeading(text, seenHeadingIds),
        level,
        text,
      });
      continue;
    }

    // Callouts: Note: / Tip: / সতর্কতা: / টিপ:
    const noteMatch = text.match(/^(Note|সতর্কতা|Warning)\s*:\s*(.+)$/i);
    if (noteMatch) {
      flushAll();
      curCallout = {
        variant: 'trap',
        title: 'নোট',
        lines: [noteMatch[2].trim()],
        lastY: el.yTop,
        lastPage: el.pageNum,
      };
      continue;
    }
    const tipMatch = text.match(/^(Tip|টিপ)\s*:\s*(.+)$/i);
    if (tipMatch) {
      flushAll();
      curCallout = {
        variant: 'tip',
        title: 'টিপ',
        lines: [tipMatch[2].trim()],
        lastY: el.yTop,
        lastPage: el.pageNum,
      };
      continue;
    }

    // Continuation of an active callout (same page, tight line spacing <= 23pt)
    if (curCallout) {
      const samePage = el.pageNum === curCallout.lastPage;
      const dy = curCallout.lastY - el.yTop;
      const isBullet = /^[•▪▸]\s*/.test(text);
      if (!isBullet && samePage && dy > 0 && dy <= 23) {
        curCallout.lines.push(text);
        curCallout.lastY = el.yTop;
        continue;
      }
      flushCallout();
    }

    // Bullet list items
    if (/^[•▪▸]\s*/.test(text)) {
      flushPara();
      const itemText = text.replace(/^[•▪▸]\s*/, '').trim();
      if (!curList || curList.ordered) {
        flushList();
        curList = { ordered: false, items: [], lastY: el.yTop, lastPage: el.pageNum };
      }
      curList.items.push(itemText);
      curList.lastY = el.yTop;
      curList.lastPage = el.pageNum;
      continue;
    }

    // Wrapped continuation of a bullet list item (indented x >= 68 and tight spacing)
    if (curList && el.x >= 68 && el.pageNum === curList.lastPage && curList.lastY - el.yTop <= 23) {
      curList.items[curList.items.length - 1] += ' ' + text;
      curList.lastY = el.yTop;
      continue;
    }

    flushList();

    // Paragraph (merge wrapped lines on same page when dy <= 23)
    if (curPara && el.pageNum === curPara.lastPage && curPara.lastY - el.yTop <= 23 && curPara.lastY - el.yTop > 0) {
      curPara.lines.push(text);
      curPara.lastY = el.yTop;
    } else {
      flushPara();
      curPara = {
        lines: [text],
        lastY: el.yTop,
        lastPage: el.pageNum,
      };
    }
  }

  flushAll();
  return blocks.map((b) => {
    if (b.type === 'code' && '_lastPage' in b) {
      const { _lastPage, ...rest } = b;
      return rest;
    }
    return b;
  });
}

function buildExcerpt(blocks) {
  const texts = [];
  for (const b of blocks) {
    if (b.type === 'paragraph') texts.push(b.text);
    else if (b.type === 'callout') texts.push(b.content.join(' '));
    else if (b.type === 'list') texts.push(b.items.join(' '));
    if (texts.join(' ').length >= 260) break;
  }
  const combined = texts
    .join(' ')
    .replace(/`/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return combined.length > 220 ? combined.slice(0, 217).trimEnd() + '...' : combined;
}

async function main() {
  const rawPdf = fs.readFileSync(PDF_PATH);
  const { pdfBuffer, decoders } = preparePdfFontExtraction(rawPdf);
  const doc = await pdfjsLib.getDocument({
    data: new Uint8Array(pdfBuffer),
    verbosity: 0,
  }).promise;

  // Extract elements from pages 3..80 (pages 1-2 are Tutorial Menu)
  const rawChapters = [];
  let current = null;

  for (let p = 3; p <= doc.numPages; p++) {
    const elements = await extractPageElements(doc, p, decoders);
    for (const el of elements) {
      if (el.kind === 'line' && el.fontSize >= 19) {
        if (current) rawChapters.push(current);
        current = {
          pdfTitle: el.text,
          pageStart: p,
          pageEnd: p,
          elements: [],
        };
      } else if (current) {
        current.pageEnd = p;
        current.elements.push(el);
      }
    }
  }
  if (current) rawChapters.push(current);

  const flatChapterSpecs = [];
  let idx = 1;
  for (const part of PART_DEFS) {
    for (const title of part.chapters) {
      flatChapterSpecs.push({
        id: `ch-${String(idx).padStart(2, '0')}`,
        slug: `ch-${String(idx).padStart(2, '0')}`,
        partId: part.id,
        partTitle: part.title,
        label: `অধ্যায় ${toBnNum(idx)}`,
        title,
      });
      idx += 1;
    }
  }

  if (rawChapters.length !== flatChapterSpecs.length) {
    throw new Error(
      `Expected ${flatChapterSpecs.length} chapters from PDF, but found ${rawChapters.length}`
    );
  }

  fs.mkdirSync(CHAPTERS_DIR, { recursive: true });

  const tocParts = [];
  const searchEntries = [];
  let totalCodeBlocks = 0;
  let totalTsBlocks = 0;
  let totalBashBlocks = 0;
  let totalTextBlocks = 0;
  let totalTables = 0;
  let totalCallouts = 0;

  let flatIdx = 0;
  for (const part of PART_DEFS) {
    const tocChapters = [];
    for (let j = 0; j < part.chapters.length; j++) {
      const spec = flatChapterSpecs[flatIdx];
      const rawCh = rawChapters[flatIdx];
      const blocks = buildBlocksFromElements(rawCh.elements);
      if (spec.slug === 'ch-01') {
        const introduction = new Map([
          ['Learn Appium and WebdriverIO', 'Appium আর WebdriverIO কীভাবে একসঙ্গে কাজ করে?'],
          ['Appium is a tool for automating mobile apps.', 'ধরো, প্রতিবার অ্যাপ খোলার পর ব্যালেন্স কার্ডে ট্যাপ করতে হয়। Appium দিয়ে ফোনে এই কাজটি করাতে পারো।'],
          ['WebdriverIO is a JavaScript / TypeScript framework for writing automation tests.', 'WebdriverIO দিয়ে JavaScript বা TypeScript-এ পরীক্ষার ধাপ লেখো। নিচে প্রথম লাইনে কার্ডটি খুঁজি। দ্বিতীয় লাইনে সেটিতে ট্যাপ করি।'],
          ['Examples in Each Chapter', 'উদাহরণ কীভাবে অনুশীলন করবে?'],
          ['প্রতিটা অধ্যায়ে ছোট Example দেওয়া আছে।', 'আগে কোডটি পড়ে ফোনে কী ঘটবে অনুমান করো।'],
          ['Example কোড নিজে টাইপ করে চালালে শেখা সহজ হয়।', 'সেটআপ শেষ হলে প্রজেক্টের টেস্টে কোডটি চালিয়ে নিজের অনুমানের সঙ্গে মিলিয়ে নাও।'],
        ]);
        for (const block of blocks) {
          if (introduction.has(block.text)) block.text = introduction.get(block.text);
        }
      }

      const codeCount = blocks.filter((b) => b.type === 'code').length;
      totalCodeBlocks += codeCount;
      totalTsBlocks += blocks.filter((b) => b.type === 'code' && b.language === 'typescript').length;
      totalBashBlocks += blocks.filter((b) => b.type === 'code' && b.language === 'bash').length;
      totalTextBlocks += blocks.filter((b) => b.type === 'code' && b.language === 'text').length;
      totalTables += blocks.filter((b) => b.type === 'table').length;
      totalCallouts += blocks.filter((b) => b.type === 'callout').length;

      const tocChapter = {
        id: spec.id,
        slug: spec.slug,
        partId: spec.partId,
        label: spec.label,
        title: spec.title,
        pageStart: rawCh.pageStart,
        pageEnd: rawCh.pageEnd,
        codeCount,
      };
      tocChapters.push(tocChapter);

      const chapterData = {
        ...tocChapter,
        partTitle: spec.partTitle,
        prevSlug: flatIdx > 0 ? flatChapterSpecs[flatIdx - 1].slug : null,
        nextSlug: flatIdx < flatChapterSpecs.length - 1 ? flatChapterSpecs[flatIdx + 1].slug : null,
        blocks,
      };

      fs.writeFileSync(
        path.join(CHAPTERS_DIR, `${spec.slug}.json`),
        JSON.stringify(chapterData, null, 2) + '\n',
        'utf8'
      );

      searchEntries.push({
        courseId: COURSE_META.id,
        courseShortLabel: COURSE_META.shortLabel,
        slug: spec.slug,
        partTitle: spec.partTitle,
        label: spec.label,
        title: spec.title,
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
    totalChapters: flatChapterSpecs.length,
    parts: tocParts,
  };

  fs.writeFileSync(
    path.join(COURSE_DIR, 'toc.json'),
    JSON.stringify(tocData, null, 2) + '\n',
    'utf8'
  );

  // Update public/data/courses.json idempotently (insert 6th, right after 'docker')
  const coursesPath = path.join(DATA_DIR, 'courses.json');
  const coursesManifest = JSON.parse(fs.readFileSync(coursesPath, 'utf8'));
  const filteredCourses = coursesManifest.courses.filter((c) => c.id !== 'mobile-automation');
  const dockerIdx = filteredCourses.findIndex((c) => c.id === 'docker');
  const insertAt = dockerIdx >= 0 ? dockerIdx + 1 : filteredCourses.length;
  filteredCourses.splice(insertAt, 0, {
    ...COURSE_META,
    totalChapters: flatChapterSpecs.length,
    totalParts: tocParts.length,
  });
  coursesManifest.courses = filteredCourses;
  fs.writeFileSync(coursesPath, JSON.stringify(coursesManifest, null, 2) + '\n', 'utf8');

  // Update public/data/search-index.json idempotently (insert right after 'docker')
  const searchPath = path.join(DATA_DIR, 'search-index.json');
  const existingIndex = JSON.parse(fs.readFileSync(searchPath, 'utf8'));
  const withoutMobile = existingIndex.filter((e) => e.courseId !== 'mobile-automation');
  let lastDockerIdx = -1;
  for (let i = 0; i < withoutMobile.length; i++) {
    if (withoutMobile[i].courseId === 'docker') lastDockerIdx = i;
  }
  const searchInsertAt = lastDockerIdx >= 0 ? lastDockerIdx + 1 : withoutMobile.length;
  withoutMobile.splice(searchInsertAt, 0, ...searchEntries);
  fs.writeFileSync(searchPath, JSON.stringify(withoutMobile, null, 2) + '\n', 'utf8');

  console.log(
    `Extracted Mobile Automation course: ${tocParts.length} parts, ${flatChapterSpecs.length} chapters, ` +
      `${totalCodeBlocks} code blocks (${totalTsBlocks} ts, ${totalBashBlocks} bash, ${totalTextBlocks} text), ` +
      `${totalTables} tables, ${totalCallouts} callouts.`
  );
  console.log(
    `Updated courses.json (${coursesManifest.courses.length} courses) and search-index.json (${withoutMobile.length} entries).`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
