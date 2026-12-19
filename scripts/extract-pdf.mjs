import { adaptCourseMap, adaptLesson } from './shop-lessons.mjs';
import { explainTopics } from './js-explanations.mjs';
import { buildGuide } from './js-tutorial.mjs';
import fs from 'node:fs';
import path from 'node:path';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { isLicenseOrFooterLine, normalizeBengaliText } from './bengali-normalizer.mjs';
import { classifyLinesToBlocks, detectCodeLanguage, detectRuntime } from './pdf-block-classifier.mjs';
import {
  preparePdfFontExtraction,
  decodePdfFontString,
  finalizeVisualBengali,
  carryTrailingPreBaseMatras,
} from './pdf-font-decoder.mjs';

const CONTENTS_DIR = path.resolve(process.cwd(), 'contents');
const OUT_DIR = path.resolve(process.cwd(), 'public/data');
const COURSES_DIR = path.join(OUT_DIR, 'courses');

const BN_DIGITS = {
  '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4',
  '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9',
};

function bengaliToInt(str) {
  const ascii = String(str).replace(/[০-৯]/g, (d) => BN_DIGITS[d] ?? d);
  return Number.parseInt(ascii, 10);
}

function getRealFontName(page, fontKey) {
  if (!fontKey) return '';
  try {
    const obj = page.commonObjs.get(fontKey);
    if (obj && obj.name) return obj.name;
  } catch {
    // Fallback to raw key
  }
  return fontKey;
}

function isMonospaceFont(shortFont) {
  return (
    shortFont.includes('JetBrains-Mono') ||
    shortFont.includes('JB-Mono') ||
    shortFont === 'JB' ||
    shortFont.startsWith('JB-') ||
    shortFont.includes('DejaVu-Sans-Mono')
  );
}

function isHeadingFont(shortFont, fontSize, profile) {
  if (profile === 'js') {
    return shortFont.includes('Baloo-Da-2') && fontSize >= 12;
  }
  if (profile === 'algorithm') {
    return (
      (shortFont.includes('Hind-Siliguri-Bold') || shortFont.includes('Hind-Siliguri-Semi-Bold')) &&
      fontSize >= 13
    );
  }
  if (profile === 'git-github') {
    return (shortFont.startsWith('BDB') || shortFont.startsWith('BDL')) && fontSize >= 12;
  }
  if (profile === 'git-cheat-sheet') {
    return (shortFont.startsWith('BDB') || shortFont.startsWith('BDL')) && fontSize >= 10;
  }
  return false;
}

function isBodyBengaliFont(shortFont, fontSize, profile) {
  if (profile === 'js') {
    return shortFont.includes('Hind-Siliguri') && fontSize >= 9.5;
  }
  if (profile === 'algorithm') {
    return shortFont.includes('Hind-Siliguri') && fontSize >= 9.0;
  }
  if (profile === 'git-github' || profile === 'git-cheat-sheet') {
    return (shortFont.startsWith('HSB') || shortFont.startsWith('HSL')) && fontSize >= 9.0;
  }
  return false;
}

function isCodeLine(nonSpaceItems, minX, maxFontSize, profile) {
  const hasMono = nonSpaceItems.some((it) => isMonospaceFont(it.shortFont));
  if (!hasMono) return false;
  const hasBodyBn = nonSpaceItems.some((it) => isBodyBengaliFont(it.shortFont, it.fontSize, profile));

  if (profile === 'js') {
    const allBoxOrMono = nonSpaceItems.every(
      (it) =>
        isMonospaceFont(it.shortFont) ||
        it.shortFont.includes('Noto-Color-Emoji') ||
        it.shortFont.includes('DejaVu-Sans') ||
        it.shortFont.includes('Unifont') ||
        it.shortFont.includes('FreeSerif') ||
        (it.shortFont.includes('Hind-Siliguri') && it.fontSize <= 8.9)
    );
    return (
      (maxFontSize <= 8.9 && minX >= 66) ||
      (allBoxOrMono && !hasBodyBn && maxFontSize <= 9.5)
    );
  }

  if (profile === 'algorithm') {
    return !hasBodyBn && maxFontSize <= 8.9 && minX >= 42;
  }

  if (profile === 'git-github') {
    return !hasBodyBn && maxFontSize <= 8.6 && minX >= 48;
  }

  return false;
}

/**
 * Extract structured baseline-grouped raw lines from a single PDF page (or an x-column slice).
 */
async function extractPageLines(
  doc,
  pageNum,
  decoders,
  {
    profile = 'js',
    includeMargins = false,
    topMargin = 55,
    bottomMargin = 55,
    xMin = -Infinity,
    xMax = Infinity,
    yMin = -Infinity,
    yMax = Infinity,
    codeBaseX = 71,
  } = {}
) {
  const page = await doc.getPage(pageNum);
  const vp = page.getViewport({ scale: 1 });
  const pageHeight = vp.height;

  await page.getOperatorList();
  const tc = await page.getTextContent();

  const rows = [];
  for (const item of tc.items) {
    if (!item || typeof item.str !== 'string' || item.str.length === 0) continue;
    const x = item.transform[4];
    const y = item.transform[5];
    if (!includeMargins && (y > pageHeight - topMargin || y < bottomMargin)) continue;
    if (x < xMin || x >= xMax || y < yMin || y > yMax) continue;

    const fontSize = Math.abs(item.transform[0]) || Math.abs(item.transform[3]) || 11;
    const fullFontName = getRealFontName(page, item.fontName);
    const shortFont = fullFontName.replace(/^[A-Z]+\+/, '');
    const decoded = decodePdfFontString(item.str, fullFontName, decoders);

    let row = rows.find((r) => Math.abs(r.y - y) < 3);
    if (!row) {
      row = { y, items: [] };
      rows.push(row);
    }
    row.items.push({
      x,
      width: item.width || 0,
      fontSize,
      fontName: fullFontName,
      shortFont,
      str: decoded,
    });
  }

  rows.sort((a, b) => b.y - a.y);

  const rawLines = [];
  for (const row of rows) {
    row.items.sort((a, b) => a.x - b.x);
    const nonSpaceItems = row.items.filter((it) => it.str.trim().length > 0);
    if (nonSpaceItems.length === 0) continue;

    const minX = nonSpaceItems[0].x;
    const maxFontSize = Math.max(...nonSpaceItems.map((it) => it.fontSize));
    const isCode = isCodeLine(nonSpaceItems, minX, maxFontSize, profile);
    const isHeading =
      !isCode && nonSpaceItems.some((it) => isHeadingFont(it.shortFont, it.fontSize, profile));

    // Join items on the baseline, inserting spaces where there's an explicit visual gap
    let joined = '';
    for (let k = 0; k < row.items.length; k++) {
      const it = row.items[k];
      if (!isCode && it.str === ' ' && /\uE005[^\s]+$/.test(joined)) {
        continue;
      }
      if (k > 0) {
        const prev = row.items[k - 1];
        const prevEnd = prev.x + prev.width;
        const gap = it.x - prevEnd;
        if (isCode) {
          if (gap > it.fontSize * 0.45 && !joined.endsWith(' ') && !it.str.startsWith(' ')) {
            const spaces = Math.max(1, Math.round(gap / (it.fontSize * 0.6)));
            joined += ' '.repeat(Math.min(spaces, 16));
          }
        } else if (
          gap > it.fontSize * 0.28 &&
          !joined.endsWith(' ') &&
          !it.str.startsWith(' ') &&
          !/\uE005[^\s]+$/.test(joined)
        ) {
          joined += ' ';
        }
      }
      joined += it.str;
    }

    const indentSpaces = isCode ? Math.max(0, Math.round((minX - codeBaseX) / 5.2)) : 0;

    rawLines.push({
      y: row.y,
      minX,
      fontSize: maxFontSize,
      isCode,
      isHeading,
      indentSpaces,
      rawText: joined,
      items: nonSpaceItems,
      pageNum,
    });
  }

  carryTrailingPreBaseMatras(rawLines);

  const lines = [];
  let prevLine = null;

  for (const rl of rawLines) {
    const finalized = finalizeVisualBengali(rl.rawText);
    const trimmed = finalized.trim();
    if (!trimmed) continue;
    if (!includeMargins && isLicenseOrFooterLine(trimmed)) continue;

    if (prevLine && prevLine.isCode && rl.isCode) {
      const gap = prevLine.y - rl.y;
      if (gap > 20 && gap < 40) {
        lines.push({
          text: '',
          rawText: '',
          isCode: true,
          isHeading: false,
          fontSize: rl.fontSize,
          paragraphBreakAfterPrevious: false,
          pageNum,
        });
      }
    }

    const gap = prevLine ? prevLine.y - rl.y : 0;
    const paragraphBreakAfterPrevious = prevLine
      ? !rl.isCode && !prevLine.isCode && gap > rl.fontSize * 2.0
      : false;

    const codeText = rl.isCode
      ? ' '.repeat(rl.indentSpaces) + finalized.replace(/^\s+/, '').trimEnd()
      : trimmed;

    lines.push({
      text: rl.isCode ? codeText : trimmed,
      rawText: codeText,
      isCode: rl.isCode,
      isHeading: rl.isHeading,
      fontSize: rl.fontSize,
      minX: rl.minX,
      paragraphBreakAfterPrevious,
      items: rl.items,
      pageNum,
      y: rl.y,
    });
    prevLine = rl;
  }

  return lines;
}

function buildExcerpt(blocks) {
  const parts = [];
  for (const b of blocks) {
    if (b.type === 'paragraph') parts.push(b.text);
    else if (b.type === 'callout') parts.push(b.content.join(' '));
    else if (b.type === 'table' && b.rows.length > 0) {
      parts.push(b.rows.slice(0, 3).map((r) => r.join(' — ')).join(' · '));
    }
    if (parts.join(' ').length >= 240) break;
  }
  return parts.join(' ').replace(/\s+/g, ' ').trim().slice(0, 220);
}

function mergePageLines(allLines, pageLines) {
  if (allLines.length > 0 && pageLines.length > 0) {
    const lastPrev = allLines[allLines.length - 1];
    const firstCurr = pageLines[0];
    if (!lastPrev.isCode && !firstCurr.isCode && /[^\s](?:শু|গু|দ্রু)$/.test(lastPrev.text)) {
      const mCarry = lastPrev.text.match(/(শু|গু|দ্রু)$/);
      if (mCarry) {
        lastPrev.text = lastPrev.text.slice(0, -mCarry[1].length);
        firstCurr.text = mCarry[1] + firstCurr.text;
      }
    }
    if (
      lastPrev.isCode ||
      lastPrev.isHeading ||
      firstCurr.isCode ||
      firstCurr.isHeading ||
      /[।?!:]$/.test(lastPrev.text)
    ) {
      firstCurr.paragraphBreakAfterPrevious = true;
    }
  }
  allLines.push(...pageLines);
}

function finalizeCourseBlocks(blocks, courseId) {
  if (courseId === 'algorithm') {
    return blocks.map((b) => {
      if (b.type !== 'code') return b;
      const isRealJs =
        /\b(const|let|var|console\.log)\b|\bfunction\s+[a-z_$]/i.test(b.code) &&
        !/←|\b(?:FUNCTION|RETURN|WHILE|FOR\s+.+\s+IN)\b|^\s*(?:def\s+|#include|[০-৯]+\.)/m.test(b.code);
      if (!isRealJs) {
        return {
          ...b,
          language: 'text',
          runtime: 'terminal',
        };
      }
      return b;
    });
  }
  if (courseId !== 'git-github' && courseId !== 'git-cheat-sheet') return blocks;
  return blocks.map((b) => {
    if (b.type !== 'code') return b;
    const lang = detectCodeLanguage(b.code);
    // In Git books, non-HTML/CSS code blocks are terminal commands or git output
    const isJsSnippet = /\b(const|let|var|function|console\.log|import\s+|export\s+)\b/.test(b.code);
    if (lang === 'bash' || (!isJsSnippet && lang === 'javascript')) {
      const finalLang = lang === 'bash' ? 'bash' : 'text';
      return {
        ...b,
        language: finalLang,
        runtime: 'terminal',
      };
    }
    return {
      ...b,
      runtime: detectRuntime(b.code, b.language),
    };
  });
}

async function writeCourseOutput(courseMeta, parts, chapterBlocksMap) {
  adaptCourseMap(courseMeta.id, parts);
  const courseDir = path.join(COURSES_DIR, courseMeta.id);
  const chaptersDir = path.join(courseDir, 'chapters');
  fs.mkdirSync(chaptersDir, { recursive: true });
  for (const f of fs.readdirSync(chaptersDir)) {
    if (f.endsWith('.json')) fs.unlinkSync(path.join(chaptersDir, f));
  }

  const flatChapters = parts.flatMap((part) => part.chapters.map((ch) => ({ part, ch })));
  let totalCodeBlocks = 0;
  let totalCallouts = 0;
  let licenseLeaks = 0;
  const searchEntries = [];

  for (let i = 0; i < flatChapters.length; i++) {
    const { part, ch } = flatChapters[i];
    const prevSlug = i > 0 ? flatChapters[i - 1].ch.slug : null;
    const nextSlug = i < flatChapters.length - 1 ? flatChapters[i + 1].ch.slug : null;
    const blocks = finalizeCourseBlocks(chapterBlocksMap.get(ch.slug) || [], courseMeta.id);

    adaptLesson(courseMeta.id, ch.slug, blocks);
    if (courseMeta.id === 'js') explainTopics(ch.slug, blocks);
    const codeCount = blocks.filter((b) => b.type === 'code').length;
    const calloutCount = blocks.filter((b) => b.type === 'callout').length;
    ch.codeCount = codeCount;
    totalCodeBlocks += codeCount;
    totalCallouts += calloutCount;

    const guide = courseMeta.id === 'js' ? buildGuide(ch.slug, blocks) : undefined;
    const chapterData = {
      ...ch,
      partTitle: part.title,
      prevSlug,
      nextSlug,
      guide,
      blocks,
    };

    const jsonStr = JSON.stringify(chapterData, null, 2);
    if (/Licensed to|Do not redistribute/i.test(jsonStr)) {
      licenseLeaks++;
    }
    fs.writeFileSync(path.join(chaptersDir, `${ch.slug}.json`), jsonStr, 'utf8');

    const headings = blocks.filter((b) => b.type === 'heading').map((b) => b.text);
    searchEntries.push({
      courseId: courseMeta.id,
      courseShortLabel: courseMeta.shortLabel,
      slug: ch.slug,
      partTitle: part.title,
      label: ch.label,
      title: ch.title,
      headings,
      excerpt: guide ? [guide.introduction, guide.title, buildExcerpt(blocks)].join(' ') : buildExcerpt(blocks),
    });
  }

  const tocData = {
    bookTitle: courseMeta.title,
    subtitle: courseMeta.subtitle,
    author: courseMeta.author,
    totalChapters: flatChapters.length,
    parts,
  };
  fs.writeFileSync(path.join(courseDir, 'toc.json'), JSON.stringify(tocData, null, 2), 'utf8');

  return {
    meta: {
      ...courseMeta,
      totalChapters: flatChapters.length,
      totalParts: parts.length,
    },
    searchEntries,
    stats: {
      parts: parts.length,
      chapters: flatChapters.length,
      codeBlocks: totalCodeBlocks,
      callouts: totalCallouts,
      licenseLeaks,
    },
  };
}

// ============================================================================
// Course 1: জাদুর শহর JS (jadur-shohor-js.pdf)
// ============================================================================
async function extractJsCourse(pdfPath) {
  const rawBuffer = fs.readFileSync(pdfPath);
  const { pdfBuffer, decoders } = preparePdfFontExtraction(rawBuffer);

  // Save reference Hind-Siliguri GID map for subsetted Hind-Siliguri PDFs (dakghore-algorithm.pdf)
  let referenceHindMap = null;
  for (const [fontName, map] of decoders.entries()) {
    if (fontName.includes('Hind-Siliguri') && map.size > 400) {
      referenceHindMap = map;
      break;
    }
  }

  const doc = await pdfjsLib.getDocument({
    data: new Uint8Array(pdfBuffer),
    useSystemFonts: true,
    disableFontFace: true,
    verbosity: 0,
  }).promise;

  const tocLines = [
    ...(await extractPageLines(doc, 4, decoders, { profile: 'js' })),
    ...(await extractPageLines(doc, 5, decoders, { profile: 'js' })),
  ];

  const PAGE_OFFSET = 1;
  const entries = [];
  for (const line of tocLines) {
    const txt = line.text.replace(/\s+/g, ' ').trim();
    if (txt === 'সূচিপত্র') continue;
    const m = txt.match(/^(.+?)\s*\.{2,}[\s.]*([০-৯]+)$/);
    if (!m) continue;

    const rawTitle = m[1].trim();
    const pdfPage = bengaliToInt(m[2]) + PAGE_OFFSET;

    const partMatch = rawTitle.match(/^পর্ব\s+([০-৯]+)\s*:\s*(.+)$/);
    if (partMatch) {
      entries.push({
        kind: 'part',
        numberBn: partMatch[1],
        number: bengaliToInt(partMatch[1]),
        title: partMatch[2].trim(),
        pdfPage,
      });
      continue;
    }
    const chMatch = rawTitle.match(/^অধ্যায়\s+([০-৯]+)\s*:\s*(.+)$/);
    if (chMatch) {
      const chNum = bengaliToInt(chMatch[1]);
      entries.push({
        kind: 'chapter',
        chNum,
        label: `অধ্যায় ${chMatch[1]}`,
        slug: `ch-${String(chNum).padStart(2, '0')}`,
        title: chMatch[2].trim(),
        pdfPage,
      });
      continue;
    }
    if (rawTitle.includes('শুরুর কথা')) {
      entries.push({ kind: 'intro', label: 'ভূমিকা', slug: 'intro', title: rawTitle, pdfPage });
      continue;
    }
    if (rawTitle.includes('লেখক পরিচিতি')) {
      entries.push({ kind: 'author', label: 'পরিশিষ্ট', slug: 'author', title: rawTitle, pdfPage });
    }
  }

  if (entries.length < 50) {
    throw new Error(`Unexpected JS TOC parse count: ${entries.length}`);
  }

  const parts = [];
  let currentPart = null;

  for (let idx = 0; idx < entries.length; idx++) {
    const entry = entries[idx];
    const nextEntry = entries[idx + 1];

    if (entry.kind === 'intro') {
      const introPart = {
        id: 'part-0',
        number: '০',
        title: 'শুরুর কথা',
        summary: 'খাতার দাম দিয়ে প্রথম হিসাব',
        chapters: [
          {
            id: 'intro',
            slug: 'intro',
            partId: 'part-0',
            label: entry.label,
            title: entry.title,
            pageStart: entry.pdfPage,
            pageEnd: 3,
            codeCount: 0,
          },
        ],
      };
      parts.push(introPart);
      currentPart = introPart;
      continue;
    }

    if (entry.kind === 'part') {
      const partLines = await extractPageLines(doc, entry.pdfPage, decoders, { profile: 'js' });
      let summary = '';
      for (const l of partLines) {
        const t = l.text.trim();
        if (!t || /^পর্ব\s+[০-৯]+/.test(t) || l.isHeading) continue;
        if (/^অধ্যায়\s+[০-৯]+/.test(t)) break;
        summary = t;
        break;
      }
      currentPart = {
        id: `part-${entry.number}`,
        number: entry.numberBn,
        title: entry.title,
        summary,
        chapters: [],
      };
      parts.push(currentPart);
      continue;
    }

    if (entry.kind === 'chapter' || entry.kind === 'author') {
      const pageEnd = nextEntry ? nextEntry.pdfPage - 1 : doc.numPages;
      currentPart.chapters.push({
        id: entry.slug,
        slug: entry.slug,
        partId: currentPart.id,
        label: entry.label,
        title: entry.title,
        pageStart: entry.pdfPage,
        pageEnd: Math.max(entry.pdfPage, pageEnd),
        codeCount: 0,
      });
    }
  }

  const chapterBlocksMap = new Map();
  for (const part of parts) {
    for (const ch of part.chapters) {
      const allLines = [];
      for (let p = ch.pageStart; p <= ch.pageEnd; p++) {
        const pageLines = await extractPageLines(doc, p, decoders, { profile: 'js' });
        mergePageLines(allLines, pageLines);
      }
      const filtered = allLines.filter((line, idx) => {
        if (idx <= 2 && line.isHeading && line.fontSize >= 18) {
          if (/^অধ্যায়\s+[০-৯]+/.test(line.text) || line.text === ch.title) return false;
        }
        return true;
      });
      chapterBlocksMap.set(ch.slug, classifyLinesToBlocks(filtered));
    }
  }

  const result = await writeCourseOutput(
    {
      id: 'js',
      shortLabel: 'JavaScript',
      title: 'সহজ JavaScript',
      subtitle: 'খাতার দাম থেকে শুরু করে নিজের ওয়েব অ্যাপ বানাও।',
      author: 'Ifte Samul Ohy',
      icon: '⚡',
      hasRunnableJs: true,
    },
    parts,
    chapterBlocksMap
  );

  return { result, referenceHindMap };
}

// ============================================================================
// Course 2: ডাকঘরে Algorithm (dakghore-algorithm.pdf)
// ============================================================================
async function extractAlgorithmCourse(pdfPath, referenceHindMap) {
  const rawBuffer = fs.readFileSync(pdfPath);
  const { pdfBuffer, decoders } = preparePdfFontExtraction(rawBuffer, { referenceHindMap });

  const doc = await pdfjsLib.getDocument({
    data: new Uint8Array(pdfBuffer),
    useSystemFonts: true,
    disableFontFace: true,
    verbosity: 0,
  }).promise;

  // Parse Page 3 TOC: each chapter has chapter number (১..১৩), title, subtitle, and start page
  const tocLines = await extractPageLines(doc, 3, decoders, {
    profile: 'algorithm',
    topMargin: 45,
    bottomMargin: 40,
  });

  const tocEntries = [];
  for (let i = 0; i < tocLines.length; i++) {
    const txt = normalizeBengaliText(tocLines[i].text);
    if (!txt || txt === 'সূচিপত্র') continue;
    // Rows in TOC have: "<chNum> <title> <page>" OR "<title> <chNum> <page>"
    // Check if the line has a Bengali chapter number and trailing Bengali page number
    const m = txt.match(/^([০-৯]+)\s+(.+?)\s+([০-৯]+)$/);
    if (m) {
      const chNum = bengaliToInt(m[1]);
      const pageNum = bengaliToInt(m[3]);
      if (chNum >= 1 && chNum <= 20 && pageNum >= 4 && pageNum <= doc.numPages) {
        tocEntries.push({ chNum, chNumBn: m[1], title: m[2].trim(), pageStart: pageNum });
        continue;
      }
    }
    const m2 = txt.match(/^(.+?)\s+([০-৯]+)\s+([০-৯]+)$/);
    if (m2) {
      const chNum = bengaliToInt(m2[2]);
      const pageNum = bengaliToInt(m2[3]);
      if (chNum >= 1 && chNum <= 20 && pageNum >= 4 && pageNum <= doc.numPages) {
        tocEntries.push({ chNum, chNumBn: m2[2], title: m2[1].trim(), pageStart: pageNum });
      }
    }
  }

  // Fallback: if TOC layout puts chNum/title/page on adjacent lines, group by items x-positions
  if (tocEntries.length < 13) {
    tocEntries.length = 0;
    for (const line of tocLines) {
      if (!line.items) continue;
      const rightNums = line.items
        .filter((it) => it.x >= 340 && /^[০-৯]+$/.test(finalizeVisualBengali(it.str).trim()))
        .map((it) => bengaliToInt(finalizeVisualBengali(it.str).trim()));
      const leftNums = line.items
        .filter((it) => it.x <= 60 && /^[০-৯]+$/.test(finalizeVisualBengali(it.str).trim()))
        .map((it) => finalizeVisualBengali(it.str).trim());
      if (leftNums.length > 0 && rightNums.length > 0) {
        const titleItems = line.items.filter((it) => it.x > 60 && it.x < 340);
        const title = normalizeBengaliText(
          finalizeVisualBengali(titleItems.map((it) => it.str).join(''))
        );
        const chNum = bengaliToInt(leftNums[0]);
        if (title && chNum >= 1 && chNum <= 20) {
          tocEntries.push({ chNum, chNumBn: leftNums[0], title, pageStart: rightNums[0] });
        }
      }
    }
  }

  if (tocEntries.length < 10) {
    throw new Error(`Unexpected Algorithm TOC parse count: ${tocEntries.length}`);
  }

  tocEntries.sort((a, b) => a.chNum - b.chNum);

  const partDefs = [
    {
      id: 'part-0',
      number: '০',
      title: 'শুরুর আগে',
      summary: 'বইটা কীভাবে পড়বে এবং ডাকঘরের গল্পের পরিচিতি',
      chapters: [
        {
          id: 'intro',
          slug: 'intro',
          partId: 'part-0',
          label: 'ভূমিকা',
          title: 'শুরুর আগে',
          pageStart: 2,
          pageEnd: 2,
          codeCount: 0,
        },
      ],
    },
    {
      id: 'part-1',
      number: '১',
      title: 'মৌলিক ধারণা ও খোঁজা',
      summary: 'Algorithm, Big-O, Linear Search ও Binary Search',
      range: [1, 4],
      chapters: [],
    },
    {
      id: 'part-2',
      number: '২',
      title: 'সাজানো ও ডেটা স্ট্রাকচার',
      summary: 'Sorting, Recursion, Stack, Queue ও Hashing',
      range: [5, 9],
      chapters: [],
    },
    {
      id: 'part-3',
      number: '৩',
      title: 'অ্যাডভান্সড অ্যালগরিদম',
      summary: 'Greedy, Graph (BFS/DFS), Dynamic Programming ও Problem Solving',
      range: [10, 99],
      chapters: [],
    },
  ];

  for (let i = 0; i < tocEntries.length; i++) {
    const e = tocEntries[i];
    const next = tocEntries[i + 1];
    const pageEnd = next ? Math.max(e.pageStart, next.pageStart - 1) : doc.numPages;
    const part = partDefs.find((p) => p.range && e.chNum >= p.range[0] && e.chNum <= p.range[1]);
    if (!part) continue;
    part.chapters.push({
      id: `ch-${String(e.chNum).padStart(2, '0')}`,
      slug: `ch-${String(e.chNum).padStart(2, '0')}`,
      partId: part.id,
      label: `অধ্যায় ${e.chNumBn}`,
      title: e.title,
      pageStart: e.pageStart,
      pageEnd,
      codeCount: 0,
    });
  }

  const parts = partDefs.map(({ range: _r, ...rest }) => rest).filter((p) => p.chapters.length > 0);
  const chapterBlocksMap = new Map();

  for (const part of parts) {
    for (const ch of part.chapters) {
      const allLines = [];
      for (let p = ch.pageStart; p <= ch.pageEnd; p++) {
        const pageLines = await extractPageLines(doc, p, decoders, {
          profile: 'algorithm',
          topMargin: 45,
          bottomMargin: 40,
          codeBaseX: 46,
        });
        mergePageLines(allLines, pageLines);
      }
      const filtered = allLines.filter((line, idx) => {
        if (idx <= 4) {
          if (/^অধ্যায়\s+[০-৯]+(?:\s|$)/.test(line.text)) return false;
          if (line.text === ch.title) return false;
        }
        return true;
      });
      chapterBlocksMap.set(ch.slug, classifyLinesToBlocks(filtered));
    }
  }

  return writeCourseOutput(
    {
      id: 'algorithm',
      shortLabel: 'Algorithm',
      title: 'ডাকঘরে Algorithm',
      subtitle: 'গল্পে গল্পে ডেটা স্ট্রাকচার ও অ্যালগরিদম',
      author: 'Ifte Samul Ohy',
      icon: '📮',
      hasRunnableJs: false,
    },
    parts,
    chapterBlocksMap
  );
}

// ============================================================================
// Course 3: Git ও GitHub: আদি থেকে অন্ত (git-o-github.pdf)
// ============================================================================
async function extractGitGithubCourse(pdfPath) {
  const rawBuffer = fs.readFileSync(pdfPath);
  const { pdfBuffer, decoders } = preparePdfFontExtraction(rawBuffer);

  const doc = await pdfjsLib.getDocument({
    data: new Uint8Array(pdfBuffer),
    useSystemFonts: true,
    disableFontFace: true,
    verbosity: 0,
  }).promise;

  const tocLines = [
    ...(await extractPageLines(doc, 4, decoders, {
      profile: 'git-github',
      topMargin: 45,
      bottomMargin: 40,
    })),
    ...(await extractPageLines(doc, 5, decoders, {
      profile: 'git-github',
      topMargin: 45,
      bottomMargin: 40,
    })),
  ];

  const entries = [];
  for (const line of tocLines) {
    const txt = normalizeBengaliText(line.text.replace(/\s+/g, ' ').trim());
    if (!txt || txt === 'সূচিপত্র') continue;
    const m = txt.match(/^(.+?)\s*\.{2,}[\s.]*([০-৯]+)$/);
    if (!m) continue;

    const rawTitle = m[1].trim();
    const pdfPage = bengaliToInt(m[2]);

    const partMatch = rawTitle.match(/^পার্ট\s+([০-৯]+)\s*[—–:-]\s*(.+)$/);
    if (partMatch) {
      entries.push({
        kind: 'part',
        numberBn: partMatch[1],
        number: bengaliToInt(partMatch[1]),
        title: partMatch[2].trim(),
        pdfPage,
      });
      continue;
    }

    const chMatch = rawTitle.match(/^অধ্যায়\s+([০-৯]+)\s*[—–:-]\s*(.+)$/);
    if (chMatch) {
      const chNum = bengaliToInt(chMatch[1]);
      entries.push({
        kind: 'chapter',
        chNum,
        label: `অধ্যায় ${chMatch[1]}`,
        slug: `ch-${String(chNum).padStart(2, '0')}`,
        title: chMatch[2].trim(),
        pdfPage,
      });
      continue;
    }

    const appMatch = rawTitle.match(/^পরিশিষ্ট\s*[—–:-]\s*(.+)$/);
    if (appMatch) {
      entries.push({
        kind: 'appendix',
        label: 'পরিশিষ্ট',
        slug: 'appendix',
        title: appMatch[1].trim(),
        pdfPage,
      });
    }
  }

  if (entries.length < 30) {
    throw new Error(`Unexpected Git & GitHub TOC parse count: ${entries.length}`);
  }

  const parts = [];
  let currentPart = null;

  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    const nextEntry = entries[i + 1];

    if (entry.kind === 'part') {
      currentPart = {
        id: `part-${entry.number}`,
        number: entry.numberBn,
        title: entry.title,
        summary: '',
        chapters: [],
      };
      parts.push(currentPart);
      continue;
    }

    if (entry.kind === 'appendix') {
      currentPart = {
        id: 'part-appendix',
        number: '★',
        title: 'পরিশিষ্ট',
        summary: 'কুইক রেফারেন্স ও শব্দকোষ',
        chapters: [],
      };
      parts.push(currentPart);
      currentPart.chapters.push({
        id: entry.slug,
        slug: entry.slug,
        partId: currentPart.id,
        label: entry.label,
        title: entry.title,
        pageStart: entry.pdfPage,
        pageEnd: doc.numPages,
        codeCount: 0,
      });
      continue;
    }

    if (entry.kind === 'chapter' && currentPart) {
      const pageEnd = nextEntry ? Math.max(entry.pdfPage, nextEntry.pdfPage - 1) : doc.numPages;
      currentPart.chapters.push({
        id: entry.slug,
        slug: entry.slug,
        partId: currentPart.id,
        label: entry.label,
        title: entry.title,
        pageStart: entry.pdfPage,
        pageEnd,
        codeCount: 0,
      });
    }
  }

  const chapterBlocksMap = new Map();
  for (const part of parts) {
    for (const ch of part.chapters) {
      const allLines = [];
      for (let p = ch.pageStart; p <= ch.pageEnd; p++) {
        const pageLines = await extractPageLines(doc, p, decoders, {
          profile: 'git-github',
          topMargin: 45,
          bottomMargin: 40,
          codeBaseX: 56,
        });
        mergePageLines(allLines, pageLines);
      }
      const filtered = allLines.filter((line, idx) => {
        if (idx <= 4) {
          if (/^অধ্যায়\s+[০-৯]+(?:\s|[—–:-]|$)/.test(line.text)) return false;
          if (line.text === ch.title) return false;
        }
        return true;
      });
      chapterBlocksMap.set(ch.slug, classifyLinesToBlocks(filtered));
    }
  }

  return writeCourseOutput(
    {
      id: 'git-github',
      shortLabel: 'Git & GitHub',
      title: 'সহজ Git ও GitHub',
      subtitle: 'দোকানের দামের তালিকা দিয়ে কমিট, ব্রাঞ্চ আর দলবদ্ধ কাজ শেখো।',
      author: 'ইফতে সামউল ওহী',
      icon: '🌿',
      hasRunnableJs: false,
    },
    parts,
    chapterBlocksMap
  );
}

// ============================================================================
// Course 4: Git ও GitHub চিট শিট (git-github-cheat-sheet.pdf)
// ============================================================================
function joinItemsWithGaps(items) {
  let out = '';
  for (let k = 0; k < items.length; k++) {
    const it = items[k];
    if (k > 0 && !out.endsWith(' ') && !it.str.startsWith(' ')) {
      const prev = items[k - 1];
      const gap = it.x - (prev.x + prev.width);
      const prevTail = out.slice(-1);
      const nextHead = it.str[0] || '';
      const isBnToAscii =
        /[\u0980-\u09FF\uE001-\uE005]/.test(prevTail) && /[A-Za-z0-9(]/.test(nextHead);
      const isAsciiToBn =
        /[A-Za-z0-9)]/.test(prevTail) && /[\u0980-\u09FF\uE001-\uE005]/.test(nextHead);
      if (gap > it.fontSize * 0.25 || ((isBnToAscii || isAsciiToBn) && gap > -0.5)) {
        out += ' ';
      }
    }
    out += it.str;
  }
  return out;
}

function extractCheatSheetColumnBlocks(lines, colMidX, headingCounter) {
  const blocks = [];
  let tableRows = [];

  const flushTable = () => {
    if (tableRows.length > 0) {
      blocks.push({
        type: 'table',
        headers: ['Command / অবস্থা', 'ব্যাখ্যা / সমাধান'],
        rows: tableRows,
      });
      tableRows = [];
    }
  };

  for (const line of lines) {
    const text = normalizeBengaliText(line.text);
    if (!text) continue;
    // Skip promo button/footer noise
    if (/বইটি দেখুন|বইটি সংগ্রহ করুন|iftesamulohy\.com/.test(text)) continue;

    if (line.isHeading && line.fontSize >= 10) {
      flushTable();
      const idx = headingCounter.next++;
      blocks.push({
        type: 'heading',
        id: `cs-${idx}`,
        level: line.fontSize >= 14 ? 2 : 3,
        text,
      });
      continue;
    }

    // Split 2-column command/description row inside this half-page column
    if (line.items && line.items.length >= 1) {
      const leftItems = line.items.filter((it) => it.x < colMidX);
      const rightItems = line.items.filter((it) => it.x >= colMidX);
      const leftText = normalizeBengaliText(finalizeVisualBengali(joinItemsWithGaps(leftItems)));
      const rightText = normalizeBengaliText(finalizeVisualBengali(joinItemsWithGaps(rightItems)));

      if (leftText && rightText) {
        const lastLeft = leftItems[leftItems.length - 1];
        const firstRight = rightItems[0];
        const colGap = firstRight.x - (lastLeft.x + lastLeft.width);
        const fontBoundary =
          isMonospaceFont(lastLeft.shortFont) !== isMonospaceFont(firstRight.shortFont);
        // Only treat as a 2-cell table row when there is an actual column gap or mono/prose boundary
        if (colGap >= 3.5 || fontBoundary) {
          tableRows.push([leftText, rightText]);
          continue;
        }
        // Full-width prose line crossing colMidX without a column gap -> do NOT split mid-word
        flushTable();
        blocks.push({
          type: 'paragraph',
          text,
        });
        continue;
      }
      if (!leftText && rightText && tableRows.length > 0) {
        // Wrapped continuation of the right description column
        tableRows[tableRows.length - 1][1] = `${tableRows[tableRows.length - 1][1]} ${rightText}`;
        continue;
      }
      if (leftText && !rightText && tableRows.length > 0 && line.items.every((it) => isMonospaceFont(it.shortFont))) {
        // Wrapped continuation of a long command on the left
        tableRows[tableRows.length - 1][0] = `${tableRows[tableRows.length - 1][0]} ${leftText}`;
        continue;
      }
    }

    flushTable();
    blocks.push({
      type: 'paragraph',
      text,
    });
  }

  flushTable();
  return blocks;
}

async function extractGitCheatSheetCourse(pdfPath) {
  const rawBuffer = fs.readFileSync(pdfPath);
  const { pdfBuffer, decoders } = preparePdfFontExtraction(rawBuffer);

  const doc = await pdfjsLib.getDocument({
    data: new Uint8Array(pdfBuffer),
    useSystemFonts: true,
    disableFontFace: true,
    verbosity: 0,
  }).promise;

  const sheetChapters = [
    {
      slug: 'overview',
      label: 'পরিচিতি',
      title: 'চিট শিট সূচি ও ব্যবহারবিধি',
      pageStart: 1,
      pageEnd: 1,
      twoColumn: false,
    },
    {
      slug: 'setup-daily',
      label: 'ধাপ ১',
      title: 'Setup ও প্রতিদিনের কাজ',
      pageStart: 2,
      pageEnd: 2,
      twoColumn: true,
    },
    {
      slug: 'history-undo',
      label: 'ধাপ ২',
      title: 'History ও ভুল শোধরানো',
      pageStart: 3,
      pageEnd: 3,
      twoColumn: true,
    },
    {
      slug: 'branch-github',
      label: 'ধাপ ৩',
      title: 'Branch, merge ও GitHub',
      pageStart: 4,
      pageEnd: 4,
      twoColumn: true,
    },
    {
      slug: 'errors-gitignore',
      label: 'ধাপ ৪',
      title: 'ভুল শোধরানোর ছক, Error ও .gitignore',
      pageStart: 5,
      pageEnd: 5,
      twoColumn: true,
    },
  ];

  const parts = [
    {
      id: 'part-1',
      number: '১',
      title: 'Git ও GitHub কুইক রেফারেন্স',
      summary: 'প্রতিদিনের command, ভুল শোধরানো ও সাধারণ error-এর একপাতার গাইড',
      chapters: sheetChapters.map((c) => ({
        id: c.slug,
        slug: c.slug,
        partId: 'part-1',
        label: c.label,
        title: c.title,
        pageStart: c.pageStart,
        pageEnd: c.pageEnd,
        codeCount: 0,
      })),
    },
  ];

  const chapterBlocksMap = new Map();

  for (const ch of sheetChapters) {
    if (!ch.twoColumn) {
      const p1Lines = await extractPageLines(doc, 1, decoders, {
        profile: 'git-cheat-sheet',
        topMargin: 0,
        bottomMargin: 30,
      });
      const filtered = p1Lines.filter(
        (l) => !/বইটি দেখুন|iftesamulohy\.com/.test(l.text)
      );
      chapterBlocksMap.set(ch.slug, classifyLinesToBlocks(filtered));
    } else {
      // Top banner (y >= 780) + Left column (x < 298) + Right column (x >= 298)
      const bannerLines = await extractPageLines(doc, ch.pageStart, decoders, {
        profile: 'git-cheat-sheet',
        topMargin: 0,
        bottomMargin: 30,
        yMin: 780,
      });
      const leftLines = await extractPageLines(doc, ch.pageStart, decoders, {
        profile: 'git-cheat-sheet',
        topMargin: 0,
        bottomMargin: 110,
        xMin: 0,
        xMax: 298,
        yMax: 779,
      });
      const rightLines = await extractPageLines(doc, ch.pageStart, decoders, {
        profile: 'git-cheat-sheet',
        topMargin: 0,
        bottomMargin: 110,
        xMin: 298,
        xMax: 600,
        yMax: 779,
      });

      const blocks = [];
      for (const b of bannerLines) {
        const txt = normalizeBengaliText(b.text);
        if (txt && txt !== ch.title) {
          blocks.push({
            type: 'callout',
            variant: 'tip',
            title: ch.title,
            content: [txt],
          });
        }
      }
      const headingCounter = { next: 1 };
      blocks.push(...extractCheatSheetColumnBlocks(leftLines, 165, headingCounter));
      blocks.push(...extractCheatSheetColumnBlocks(rightLines, 422, headingCounter));
      chapterBlocksMap.set(ch.slug, blocks);
    }
  }

  return writeCourseOutput(
    {
      id: 'git-cheat-sheet',
      shortLabel: 'Git Cheat Sheet',
      title: 'Git ও GitHub চিট শিট',
      subtitle: 'প্রতিদিনের Git ও GitHub command, ভুল শোধরানোর ছক আর সাধারণ error-এর সমাধান — এক জায়গায়',
      author: 'ইফতে সামউল ওহী',
      icon: '📋',
      hasRunnableJs: false,
    },
    parts,
    chapterBlocksMap
  );
}

// ============================================================================
// Main orchestrator
// ============================================================================
async function main() {
  // Remove legacy root toc.json and chapters/ directory
  const legacyToc = path.join(OUT_DIR, 'toc.json');
  const legacyChapters = path.join(OUT_DIR, 'chapters');
  if (fs.existsSync(legacyToc)) fs.unlinkSync(legacyToc);
  if (fs.existsSync(legacyChapters)) fs.rmSync(legacyChapters, { recursive: true, force: true });

  fs.mkdirSync(COURSES_DIR, { recursive: true });

  const jsPdf = path.join(CONTENTS_DIR, 'jadur-shohor-js.pdf');
  const algoPdf = path.join(CONTENTS_DIR, 'dakghore-algorithm.pdf');
  const gitPdf = path.join(CONTENTS_DIR, 'git-o-github.pdf');
  const cheatPdf = path.join(CONTENTS_DIR, 'git-github-cheat-sheet.pdf');

  for (const p of [jsPdf, algoPdf, gitPdf, cheatPdf]) {
    if (!fs.existsSync(p)) {
      throw new Error(`Missing source PDF: ${p}`);
    }
  }

  const { result: jsRes, referenceHindMap } = await extractJsCourse(jsPdf);
  const algoRes = await extractAlgorithmCourse(algoPdf, referenceHindMap);
  const gitRes = await extractGitGithubCourse(gitPdf);
  const cheatRes = await extractGitCheatSheetCourse(cheatPdf);

  const allResults = [jsRes, algoRes, gitRes, cheatRes];
  const coursesManifest = {
    courses: allResults.map((r) => r.meta),
  };
  const unifiedSearchIndex = allResults.flatMap((r) => r.searchEntries);

  fs.writeFileSync(
    path.join(OUT_DIR, 'courses.json'),
    JSON.stringify(coursesManifest, null, 2),
    'utf8'
  );
  fs.writeFileSync(
    path.join(OUT_DIR, 'search-index.json'),
    JSON.stringify(unifiedSearchIndex, null, 2),
    'utf8'
  );

  console.log('=== Multi-Course Extraction Summary ===');
  for (const r of allResults) {
    console.log(
      `${r.meta.id.padEnd(16)} | parts: ${String(r.stats.parts).padStart(2)} | chapters: ${String(r.stats.chapters).padStart(2)} | code: ${String(r.stats.codeBlocks).padStart(3)} | callouts: ${String(r.stats.callouts).padStart(3)} | leaks: ${r.stats.licenseLeaks}`
    );
  }
  console.log(`Total search entries: ${unifiedSearchIndex.length}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
