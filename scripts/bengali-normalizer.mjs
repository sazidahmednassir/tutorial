// Bengali consonants (ক-হ + ড়, ঢ়, য়)
const CONS = '[\\u0995-\\u09B9\\u09DC\\u09DD\\u09DF]';
// A consonant cluster: C (্ C)* (with optional nukta/hasant-yaphala)
const CLUSTER = `(?:${CONS}(?:\\u09CD${CONS})*)`;

// Matches a pre-base matra (ি \u09BF, ে \u09C7, ৈ \u09C8) placed BEFORE a cluster
// when it is NOT already preceded by a consonant, virama, or nukta (i.e. visually misplaced).
// Note: Unicode NFC decomposes ড়/ঢ়/য় into ড/ঢ/য + nukta (\u09BC), so \u09BC must be excluded.
const PREBASE_BEFORE_CLUSTER = new RegExp(
  `(^|[^\\u0995-\\u09B9\\u09DC\\u09DD\\u09DF\\u09CD\\u09BC])([\\u09BF\\u09C7\\u09C8])(${CLUSTER})`,
  'g'
);

/**
 * Reorders visually-placed Bengali pre-base vowel signs, merges split two-part
 * vowel signs, cleans stray spaces around combining marks/virama, and normalizes
 * line whitespace.
 * @param {string} input
 * @returns {string}
 */
export function normalizeBengaliText(input) {
  if (!input) return '';
  let text = input.normalize('NFC');

  // Reorder visually-placed pre-base matras (may need multiple passes for adjacent words)
  for (let i = 0; i < 3; i++) {
    const next = text.replace(PREBASE_BEFORE_CLUSTER, '$1$3$2');
    if (next === text) break;
    text = next;
  }

  // Merge split two-part vowel signs: ে (\u09C7) + া (\u09BE) -> ো (\u09CB)
  // and ে (\u09C7) + ৗ (\u09D7) -> ৌ (\u09CC)
  text = text.replace(/\u09C7\u09BE/g, '\u09CB');
  text = text.replace(/\u09C7\u09D7/g, '\u09CC');

  // Collapse spurious spaces immediately before combining vowel signs or virama
  text = text.replace(/\s+([\u09BE-\u09CD\u09D7\u0981-\u0983])/g, '$1');

  // Normalize multiple spaces (non-code prose)
  text = text.replace(/[ \t]{2,}/g, ' ').trim();
  return text;
}

/**
 * Returns true for personal license lines and standalone Bengali/ASCII page numbers.
 * @param {string} text
 * @returns {boolean}
 */
export function isLicenseOrFooterLine(text) {
  const trimmed = (text || '').trim();
  if (!trimmed) return true;
  if (/Licensed to\s+/i.test(trimmed) || /Do not redistribute/i.test(trimmed)) {
    return true;
  }
  // Standalone Bengali or ASCII page number
  if (/^[\d০-৯]+$/.test(trimmed)) {
    return true;
  }
  return false;
}
