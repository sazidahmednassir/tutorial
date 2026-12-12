import { normalizeBengaliText } from './bengali-normalizer.mjs';

const BASH_BADGE_RE = /^(?:bash|sh|shell|zsh|terminal)\s+/i;
const BASH_COMMAND_RE =
  /^(?:\$\s+|(?:git|cd|mkdir|ls|rm|cp|mv|cat|echo|pwd|touch|chmod|npm|npx|yarn|pnpm|gh|ssh|ssh-keygen|curl|wget|brew|apt|sudo|export|code|nano|vim|tail|head|grep|find)\b(?:\s|$))/m;

/**
 * @param {string} code
 * @param {string | null} [language]
 */
export function detectRuntime(code, language = null) {
  if (language === 'bash') {
    return 'terminal';
  }
  if (/\/\/\s*🌐\s*browser/i.test(code) || /<!--\s*🌐\s*browser/i.test(code) || /document\.(querySelector|getElementById|body|createElement)/.test(code)) {
    return 'browser';
  }
  if (/\/\/\s*🟢\s*node/i.test(code) || /\brequire\(['"](fs|path|http|os)['"]\)/.test(code)) {
    return 'node';
  }
  if (detectCodeLanguage(code) === 'bash') {
    return 'terminal';
  }
  return 'both';
}

const NON_JS_PSEUDO_RE =
  /←|\b(?:FUNCTION|RETURN|ELSE\s+IF|ENDIF|ENDFOR|ENDWHILE)\b|^\s*(?:def\s+\w+\s*\(|#include\s*<|int\s+main\s*\(|[০-৯]+\.\s)/m;

export function detectCodeLanguage(code) {
  const trimmed = code.trim();
  if (BASH_BADGE_RE.test(trimmed)) {
    return 'bash';
  }
  const badge = trimmed.match(/^(js|ts|jsx|html)\s+/i);
  if (badge) {
    return badge[1].toLowerCase() === 'html' ? 'html' : 'javascript';
  }
  if (/^(?:<!doctype\s+html|<!--|<html|<div|<button|<script|<p[\s>]|<span|<h[1-6]|<ul|<li|<form|<input|<section)/i.test(trimmed)) {
    return 'html';
  }
  if (/^[.#a-z][\w-]*\s*\{[^}]*:[^}]*\}/im.test(trimmed) && !/\b(const|let|var|function)\b/.test(trimmed)) {
    return 'css';
  }
  if (
    !/\b(const|let|var|function|class|console\.log|return)\b/.test(trimmed) &&
    BASH_COMMAND_RE.test(trimmed)
  ) {
    return 'bash';
  }
  if (
    NON_JS_PSEUDO_RE.test(trimmed) &&
    !/\b(const|let|var|console\.log)\b|\bfunction\s+[a-z_$]/.test(trimmed)
  ) {
    return 'text';
  }
  return 'javascript';
}

export function detectCalloutVariant(text) {
  const clean = text.trim();
  if (/^(?:🪄|জাদুর\s+কৌশল)/.test(clean) && /জাদুর\s+কৌশল/.test(clean)) {
    return { variant: 'tip', title: '🪄 জাদুর কৌশল' };
  }
  if (/^(?:⚠|⚠️|ফাঁদ)/.test(clean) && /ফাঁদ/.test(clean)) {
    return { variant: 'trap', title: '⚠ ফাঁদ' };
  }
  if (/^(?:🪟|পাশের\s+শহরের\s+জানালা)/.test(clean) && /পাশের\s+শহরের\s+জানালা/.test(clean)) {
    return { variant: 'framework', title: '🪟 পাশের শহরের জানালা' };
  }
  if (/^(?:🔥|কঠিন\s+ধাঁধা)/.test(clean) && /কঠিন\s+ধাঁধা/.test(clean)) {
    return { variant: 'puzzle', title: '🔥 কঠিন ধাঁধা' };
  }
  return null;
}

const UNORDERED_BULLET_RE = /^[•▪▸]\s*/;
// Matches "1. foo", "১. foo", "1.\"Java...", "1.নতুন..." without matching decimals like "3.14"
const ORDERED_BULLET_RE = /^[\d০-৯]+[.)](?:\s+|(?=[^\d০-৯\s]))/;

function isListLine(text) {
  return UNORDERED_BULLET_RE.test(text) || ORDERED_BULLET_RE.test(text);
}

function slugifyHeading(text, index) {
  const ascii = text
    .toLowerCase()
    .replace(/[^a-z0-9\u0980-\u09FF]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return ascii ? `sec-${index}-${ascii}` : `sec-${index}`;
}

export function classifyLinesToBlocks(lines) {
  const blocks = [];
  let i = 0;
  let headingIdx = 0;

  while (i < lines.length) {
    const line = lines[i];
    const rawText = (line.text || '').trim();
    if (!rawText) {
      i++;
      continue;
    }

    // 1. Code block
    if (line.isCode) {
      const codeLines = [];
      while (i < lines.length && lines[i].isCode) {
        codeLines.push(lines[i].rawText ?? lines[i].text);
        i++;
      }
      const rawCode = codeLines.join('\n').trimEnd();
      if (rawCode.trim()) {
        const language = detectCodeLanguage(rawCode);
        // Strip leading (possibly indented) inline language-badge prefix
        const cleanedCode = rawCode.replace(/^\s*(?:js|ts|jsx|html|bash|sh|shell|zsh|terminal)\s+(?=\S)/i, '');
        blocks.push({
          type: 'code',
          code: cleanedCode,
          language,
          runtime: detectRuntime(cleanedCode, language),
        });
      }
      continue;
    }

    const text = normalizeBengaliText(rawText);

    // 2. Callout box
    const callout = detectCalloutVariant(text);
    if (callout) {
      const headerX = typeof line.minX === 'number' ? line.minX : null;
      const isIndentedBox = headerX !== null && headerX >= 70;
      const isPuzzle = callout.variant === 'puzzle';
      const content = [];
      const remainder = text
        .replace(/^(?:🪄|⚠|⚠️|🪟|🔥)?\s*(?:জাদুর\s+কৌশল|ফাঁদ|পাশের\s+শহরের\s+জানালা|কঠিন\s+ধাঁধা)\s*[:：]?\s*/, '')
        .trim();
      let currentPara = remainder ? [remainder] : [];
      i++;

      while (i < lines.length) {
        const nextLine = lines[i];
        const nextRaw = (nextLine.text || '').trim();
        if (!nextRaw) {
          i++;
          continue;
        }
        if (nextLine.isCode || nextLine.isHeading) break;
        const nextNorm = normalizeBengaliText(nextRaw);
        if (!nextNorm) {
          i++;
          continue;
        }
        if (detectCalloutVariant(nextNorm)) break;
        if (isListLine(nextNorm) && !isIndentedBox && !isPuzzle) break;

        // For indented callout boxes (x >= 70), stop once layout returns to outer body margin (x < 68)
        if (isIndentedBox && typeof nextLine.minX === 'number' && nextLine.minX < 68) {
          break;
        }

        const hasCollectedAnything = content.length > 0 || currentPara.length > 0;
        if (nextLine.paragraphBreakAfterPrevious) {
          if (hasCollectedAnything) {
            if (currentPara.length) {
              content.push(currentPara.join(' '));
              currentPara = [];
            }
            // For non-indented non-puzzle callouts (e.g. inline single-paragraph callouts),
            // stop after collecting the first paragraph when a paragraph break occurs.
            if (!isIndentedBox && !isPuzzle) {
              break;
            }
          }
          // Note: when hasCollectedAnything is false (gap immediately after callout header),
          // we do NOT abort — we proceed to collect the callout's body paragraph!
        }

        currentPara.push(nextNorm);
        i++;
      }

      if (currentPara.length) {
        content.push(currentPara.join(' '));
      }

      blocks.push({
        type: 'callout',
        variant: callout.variant,
        title: callout.title,
        content: content.length ? content : [text],
      });
      continue;
    }

    // 3. Heading
    if (line.isHeading) {
      headingIdx++;
      blocks.push({
        type: 'heading',
        id: slugifyHeading(text, headingIdx),
        level: line.fontSize >= 15 ? 2 : 3,
        text,
      });
      i++;
      continue;
    }

    // 4. Unordered or ordered list (with wrapped continuation line merging)
    if (isListLine(text)) {
      const ordered = ORDERED_BULLET_RE.test(text);
      const bulletRe = ordered ? ORDERED_BULLET_RE : UNORDERED_BULLET_RE;
      const items = [];
      while (i < lines.length && !lines[i].isCode && !lines[i].isHeading) {
        const t = normalizeBengaliText(lines[i].text);
        if (!t) {
          i++;
          continue;
        }
        if (detectCalloutVariant(t)) break;
        if (bulletRe.test(t)) {
          items.push(t.replace(bulletRe, '').trim());
          i++;
        } else if (
          items.length > 0 &&
          !lines[i].paragraphBreakAfterPrevious &&
          !isListLine(t)
        ) {
          // Wrapped continuation line of the current list item
          items[items.length - 1] = `${items[items.length - 1]} ${t}`;
          i++;
        } else {
          break;
        }
      }
      if (items.length) {
        blocks.push({ type: 'list', ordered, items });
      }
      continue;
    }

    // 5. Paragraph (merge consecutive body lines until a blank/gap or different block type)
    const paraParts = [text];
    i++;
    while (
      i < lines.length &&
      !lines[i].isCode &&
      !lines[i].isHeading &&
      !lines[i].paragraphBreakAfterPrevious &&
      !detectCalloutVariant(normalizeBengaliText(lines[i].text)) &&
      !isListLine(normalizeBengaliText(lines[i].text))
    ) {
      const nextText = normalizeBengaliText(lines[i].text);
      if (nextText) paraParts.push(nextText);
      i++;
    }
    blocks.push({ type: 'paragraph', text: paraParts.join(' ') });
  }

  return blocks;
}
