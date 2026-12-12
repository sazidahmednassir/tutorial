import fs from 'node:fs';
import path from 'node:path';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { isLicenseOrFooterLine } from './bengali-normalizer.mjs';
import { classifyLinesToBlocks } from './pdf-block-classifier.mjs';
import {
  buildPdfFontDecoders,
  decodePdfFontString,
  finalizeVisualBengali,
  carryTrailingPreBaseMatras,
} from './pdf-font-decoder.mjs';

const PDF_PATH = path.resolve(process.cwd(), 'jadur-shohor-js.pdf');
const OUT_DIR = path.resolve(process.cwd(), 'public/data');
const CHAPTERS_DIR = path.join(OUT_DIR, 'chapters');

const BN_DIGITS = { '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4', '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9' };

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

/**
 * Extract structured baseline-grouped raw lines from a single PDF page.
 */
async function extractPageLines(doc, pageNum, decoders, { includeMargins = false } = {}) {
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
    if (!includeMargins && (y > pageHeight - 55 || y < 55)) continue;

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
    const hasMono = nonSpaceItems.some((it) => it.shortFont.includes('JetBrains-Mono'));
    const hasBaloo = nonSpaceItems.some((it) => it.shortFont.includes('Baloo-Da-2'));
    const hasBodyHind = nonSpaceItems.some(
      (it) => it.shortFont.includes('Hind-Siliguri') && it.fontSize >= 9.5
    );
    const allBoxOrMono = nonSpaceItems.every(
      (it) =>
        it.shortFont.includes('JetBrains-Mono') ||
        it.shortFont.includes('Noto-Color-Emoji') ||
        it.shortFont.includes('DejaVu-Sans') ||
        it.shortFont.includes('Unifont') ||
        it.shortFont.includes('FreeSerif') ||
        (it.shortFont.includes('Hind-Siliguri') && it.fontSize <= 8.9)
    );

    const isCode =
      (hasMono && maxFontSize <= 8.9 && minX >= 66) ||
      (allBoxOrMono && hasMono && !hasBodyHind && maxFontSize <= 9.5);

    const isHeading = !isCode && hasBaloo && maxFontSize >= 12;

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
          // Preserve exact spacing inside code lines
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

    const indentSpaces = isCode ? Math.max(0, Math.round((minX - 71) / 5.2)) : 0;

    rawLines.push({
      y: row.y,
      minX,
      fontSize: maxFontSize,
      isCode,
      isHeading,
      indentSpaces,
      rawText: joined,
      pageNum,
    });
  }

  // Carry any trailing visual pre-base matra sentinel from the end of a wrapped line to the next line
  carryTrailingPreBaseMatras(rawLines);

  const lines = [];
  let prevLine = null;

  for (const rl of rawLines) {
    const finalized = finalizeVisualBengali(rl.rawText);
    const trimmed = finalized.trim();
    if (!trimmed) continue;
    if (!includeMargins && isLicenseOrFooterLine(trimmed)) continue;

    // Preserve intentional blank lines inside a multi-line code block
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

    const lineObj = {
      text: rl.isCode ? codeText : trimmed,
      rawText: codeText,
      isCode: rl.isCode,
      isHeading: rl.isHeading,
      fontSize: rl.fontSize,
      minX: rl.minX,
      paragraphBreakAfterPrevious,
      pageNum,
      y: rl.y,
    };
    lines.push(lineObj);
    prevLine = rl;
  }

  return lines;
}

/**
 * Parse pages 4–5 (the PDF Table of Contents) to get exact parts, chapters, and PDF page numbers.
 */
async function parseTableOfContents(doc, decoders) {
  const tocLines = [
    ...(await extractPageLines(doc, 4, decoders)),
    ...(await extractPageLines(doc, 5, decoders)),
  ];

  // Page offset: printed page 1 ("শুরুর কথা") is on PDF page 2
  const PAGE_OFFSET = 1;

  const entries = [];
  for (const line of tocLines) {
    const txt = line.text.replace(/\s+/g, ' ').trim();
    if (txt === 'সূচিপত্র') continue;

    // Match "<title> .. ..... <bengali page number>"
    const m = txt.match(/^(.+?)\s*\.{2,}[\s.]*([০-৯]+)$/);
    if (!m) continue;

    const rawTitle = m[1].trim();
    const printedPage = bengaliToInt(m[2]);
    const pdfPage = printedPage + PAGE_OFFSET;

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
      entries.push({
        kind: 'intro',
        label: 'ভূমিকা',
        slug: 'intro',
        title: rawTitle,
        pdfPage,
      });
      continue;
    }

    if (rawTitle.includes('লেখক পরিচিতি')) {
      entries.push({
        kind: 'author',
        label: 'পরিশিষ্ট',
        slug: 'author',
        title: rawTitle,
        pdfPage,
      });
    }
  }

  return entries;
}

/**
 * Extract the short summary subtitle from a Part divider page (e.g. "JS কী, কোথায় চলে, প্রথম program").
 */
async function extractPartSummary(doc, pdfPage, decoders) {
  const lines = await extractPageLines(doc, pdfPage, decoders);
  for (const line of lines) {
    const t = line.text.trim();
    if (!t) continue;
    if (/^পর্ব\s+[০-৯]+/.test(t)) continue;
    if (/^অধ্যায়\s+[০-৯]+/.test(t)) break;
    if (line.isHeading) continue;
    return t;
  }
  return '';
}

function buildExcerpt(blocks) {
  const parts = [];
  for (const b of blocks) {
    if (b.type === 'paragraph') parts.push(b.text);
    else if (b.type === 'callout') parts.push(b.content.join(' '));
    if (parts.join(' ').length >= 240) break;
  }
  return parts.join(' ').replace(/\s+/g, ' ').trim().slice(0, 220);
}

async function main() {
  if (!fs.existsSync(PDF_PATH)) {
    throw new Error(`Source PDF not found at ${PDF_PATH}`);
  }

  const pdfBuffer = fs.readFileSync(PDF_PATH);
  const decoders = buildPdfFontDecoders(pdfBuffer);

  const doc = await pdfjsLib.getDocument({
    data: new Uint8Array(pdfBuffer),
    useSystemFonts: true,
    disableFontFace: true,
    verbosity: 0,
  }).promise;

  const entries = await parseTableOfContents(doc, decoders);
  if (entries.length < 50) {
    throw new Error(`Unexpected TOC parse count: ${entries.length}`);
  }

  // Compute pageEnd for each entry
  const parts = [];
  let currentPart = null;

  for (let idx = 0; idx < entries.length; idx++) {
    const entry = entries[idx];
    const nextEntry = entries[idx + 1];

    if (entry.kind === 'intro') {
      // Intro spans printed pages 1-2 (PDF pages 2-3); pages 4-5 are the TOC
      const introPart = {
        id: 'part-0',
        number: '০',
        title: 'শুরুর কথা',
        summary: 'লেখকের কথা, বইটা কার জন্য এবং শহরের মানচিত্র',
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
      const summary = await extractPartSummary(doc, entry.pdfPage, decoders);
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
      const ch = {
        id: entry.slug,
        slug: entry.slug,
        partId: currentPart.id,
        label: entry.label,
        title: entry.title,
        pageStart: entry.pdfPage,
        pageEnd: Math.max(entry.pdfPage, pageEnd),
        codeCount: 0,
      };
      currentPart.chapters.push(ch);
    }
  }

  fs.mkdirSync(CHAPTERS_DIR, { recursive: true });
  // Clean stale chapter files if any
  for (const f of fs.readdirSync(CHAPTERS_DIR)) {
    if (f.endsWith('.json')) fs.unlinkSync(path.join(CHAPTERS_DIR, f));
  }

  const flatChapters = parts.flatMap((part) =>
    part.chapters.map((ch) => ({ part, ch }))
  );

  let totalCodeBlocks = 0;
  let licenseLeaks = 0;
  const searchIndex = [];

  for (let i = 0; i < flatChapters.length; i++) {
    const { part, ch } = flatChapters[i];
    const prevSlug = i > 0 ? flatChapters[i - 1].ch.slug : null;
    const nextSlug = i < flatChapters.length - 1 ? flatChapters[i + 1].ch.slug : null;

    const allLines = [];
    for (let p = ch.pageStart; p <= ch.pageEnd; p++) {
      const pageLines = await extractPageLines(doc, p, decoders);
      if (allLines.length > 0 && pageLines.length > 0) {
        const lastPrev = allLines[allLines.length - 1];
        const firstCurr = pageLines[0];
        // Carry stranded non-final combining-range syllable (গু/শু/দ্রু) across page breaks
        if (!lastPrev.isCode && !firstCurr.isCode && /[^\s](?:শু|গু|দ্রু)$/.test(lastPrev.text)) {
          const mCarry = lastPrev.text.match(/(শু|গু|দ্রু)$/);
          if (mCarry) {
            lastPrev.text = lastPrev.text.slice(0, -mCarry[1].length);
            firstCurr.text = mCarry[1] + firstCurr.text;
          }
        }
        // Mark paragraph break across page boundary if previous line ended a sentence or was code/heading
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

    // Remove the duplicate chapter title heading on the first page of the chapter
    const filteredLines = allLines.filter((line, idx) => {
      if (idx <= 2 && line.isHeading && line.fontSize >= 18) {
        if (/^অধ্যায়\s+[০-৯]+/.test(line.text) || line.text === ch.title) {
          return false;
        }
      }
      return true;
    });

    const blocks = classifyLinesToBlocks(filteredLines);
    const codeCount = blocks.filter((b) => b.type === 'code').length;
    ch.codeCount = codeCount;
    totalCodeBlocks += codeCount;

    const chapterData = {
      ...ch,
      partTitle: part.title,
      prevSlug,
      nextSlug,
      blocks,
    };

    const jsonStr = JSON.stringify(chapterData, null, 2);
    if (/Licensed to|Do not redistribute/i.test(jsonStr)) {
      licenseLeaks++;
    }
    fs.writeFileSync(path.join(CHAPTERS_DIR, `${ch.slug}.json`), jsonStr, 'utf8');

    const headings = blocks.filter((b) => b.type === 'heading').map((b) => b.text);
    searchIndex.push({
      slug: ch.slug,
      partTitle: part.title,
      label: ch.label,
      title: ch.title,
      headings,
      excerpt: buildExcerpt(blocks),
    });
  }

  const tocData = {
    bookTitle: 'জাদুর শহর JS',
    subtitle: 'JS কঠিন না, শুধু শহরটা চেনা হয়নি।',
    author: 'Ifte Samul Ohy',
    totalChapters: flatChapters.length,
    parts,
  };

  fs.writeFileSync(path.join(OUT_DIR, 'toc.json'), JSON.stringify(tocData, null, 2), 'utf8');
  fs.writeFileSync(
    path.join(OUT_DIR, 'search-index.json'),
    JSON.stringify(searchIndex, null, 2),
    'utf8'
  );

  console.log('=== Extraction Summary ===');
  console.log(`Parts:        ${parts.length} (including Front Matter)`);
  console.log(`Chapters:     ${flatChapters.length}`);
  console.log(`Code blocks:  ${totalCodeBlocks}`);
  console.log(`License leaks:${licenseLeaks}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
