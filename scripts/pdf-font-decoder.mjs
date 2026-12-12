import zlib from 'node:zlib';

// Private-use sentinels for visually-ordered PDF glyphs:
const REPH_SENTINEL = '\uE001'; // visually AFTER consonant cluster -> logical র্ BEFORE cluster
const PRE_I = '\uE002';         // visually BEFORE consonant cluster -> logical ি AFTER cluster
const PRE_E = '\uE003';         // visually BEFORE consonant cluster -> logical ে AFTER cluster
const PRE_AI = '\uE004';        // visually BEFORE consonant cluster -> logical ৈ AFTER cluster

const HIND_TOKENS = {
  A: 'অ', AA: 'আ', I: 'ই', II: 'ঈ', U: 'উ', UU: 'ঊ',
  vR: 'ঋ', vRR: 'ৠ', vL: 'ঌ', vLL: 'ৡ',
  E: 'এ', AI: 'ঐ', O: 'ও', AU: 'ঔ',
  K: 'ক', KA: 'ক', KH: 'খ', KHA: 'খ', G: 'গ', GA: 'গ', GH: 'ঘ', GHA: 'ঘ', NG: 'ঙ', NGA: 'ঙ',
  C: 'চ', CA: 'চ', CH: 'ছ', CHA: 'ছ', J: 'জ', JA: 'জ', JH: 'ঝ', JHA: 'ঝ', NY: 'ঞ', NYA: 'ঞ',
  TT: 'ট', TTA: 'ট', TTH: 'ঠ', TTHA: 'ঠ', DD: 'ড', DDA: 'ড', DDH: 'ঢ', DDHA: 'ঢ', NN: 'ণ', NNA: 'ণ',
  T: 'ত', TA: 'ত', TH: 'থ', THA: 'থ', D: 'দ', DA: 'দ', DH: 'ধ', DHA: 'ধ', N: 'ন', NA: 'ন',
  P: 'প', PA: 'প', PH: 'ফ', PHA: 'ফ', B: 'ব', BA: 'ব', BH: 'ভ', BHA: 'ভ', M: 'ম', MA: 'ম',
  Y: 'য', YA: 'য', R: 'র', RA: 'র', L: 'ল', LA: 'ল',
  SH: 'শ', SHA: 'শ', SS: 'ষ', SSA: 'ষ', S: 'স', SA: 'স', H: 'হ', HA: 'হ',
  DDx: 'ড়', DDxA: 'ড়', DDHx: 'ঢ়', DDHxA: 'ঢ়', Yx: 'য়', YxA: 'য়',
  TAkhanda: 'ৎ',
  mAA: 'া', mI: 'ি', mII: 'ী', mU: 'ু', mUU: 'ূ',
  mvR: 'ৃ', mvRR: 'ৄ', mvL: 'ৢ', mvLL: 'ৣ',
  mE: 'ে', mAI: 'ৈ', mO: 'ো', mAU: 'ৌ',
  AUlengthmark: 'ৗ',
  Candrabindu: 'ঁ', Anusvara: 'ং', Visarga: 'ঃ', Nukta: '়', Virama: '্',
  Avagraha: 'ঽ', Anji: 'ঀ', Isshar: '৺', Bangladeshitaka: '৳', Ganda: '৻',
  YAc2: '্য', BAc2: '্ব', RAc2: '্র',
  Reph: REPH_SENTINEL,
  Zero: '০', One: '১', Two: '২', Three: '৩', Four: '৪',
  Five: '৫', Six: '৬', Seven: '৭', Eight: '৮', Nine: '৯',
};

const HIND_CONSONANTS = new Set([
  'K', 'KA', 'KH', 'KHA', 'G', 'GA', 'GH', 'GHA', 'NG', 'NGA',
  'C', 'CA', 'CH', 'CHA', 'J', 'JA', 'JH', 'JHA', 'NY', 'NYA',
  'TT', 'TTA', 'TTH', 'TTHA', 'DD', 'DDA', 'DDH', 'DDHA', 'NN', 'NNA',
  'T', 'TA', 'TH', 'THA', 'D', 'DA', 'DH', 'DHA', 'N', 'NA',
  'P', 'PA', 'PH', 'PHA', 'B', 'BA', 'BH', 'BHA', 'M', 'MA',
  'Y', 'YA', 'R', 'RA', 'L', 'LA',
  'SH', 'SHA', 'SS', 'SSA', 'S', 'SA', 'H', 'HA',
  'DDx', 'DDxA', 'DDHx', 'DDHxA', 'Yx', 'YxA',
]);

const BALOO_CONSONANTS = {
  Ka: 'ক', Kha: 'খ', Ga: 'গ', Gha: 'ঘ', Nga: 'ঙ',
  Ca: 'চ', Cha: 'ছ', Ja: 'জ', Jha: 'ঝ', Nya: 'ঞ',
  Tta: 'ট', Ttha: 'ঠ', Dda: 'ড', Ddha: 'ঢ', Nna: 'ণ',
  Ta: 'ত', Tha: 'থ', Da: 'দ', Dha: 'ধ', Na: 'ন',
  Pa: 'প', Pha: 'ফ', Ba: 'ব', Bha: 'ভ', Ma: 'ম',
  Ya: 'য', Ra: 'র', La: 'ল',
  Sha: 'শ', Ssa: 'ষ', Sa: 'স', Ha: 'হ',
  Rra: 'ড়', Rha: 'ঢ়', Yya: 'য়',
};

const BALOO_VOWELS = {
  A: 'অ', Aa: 'আ', I: 'ই', Ii: 'ঈ', U: 'উ', Uu: 'ঊ',
  Ru: 'ঋ', Ruu: 'ৠ', Lru: 'ঌ', Lruu: 'ৡ',
  E: 'এ', Ai: 'ঐ', O: 'ও', Au: 'ঔ',
};

const BALOO_SIGNS = {
  Aa: 'া', I: 'ি', Ii: 'ী', U: 'ু', Uu: 'ূ',
  Ru: 'ৃ', Ruu: 'ৄ', Lru: 'ৢ', Lruu: 'ৣ',
  E: 'ে', Ai: 'ৈ', O: 'ো', Au: 'ৌ',
  AuMark: 'ৗ',
};

const BALOO_DIGITS = {
  Zero: '০', One: '১', Two: '২', Three: '৩', Four: '৪',
  Five: '৫', Six: '৬', Seven: '৭', Eight: '৮', Nine: '৯',
};

export function decodeHindGlyphName(name) {
  if (!name || !name.startsWith('bn')) return null;
  const base = name.slice(2).split('.')[0];
  if (!base || base === 'Null') return '';
  // Standalone visual pre-base matras -> sentinels
  if (base === 'mI') return PRE_I;
  if (base === 'mE') return PRE_E;
  if (base === 'mAI') return PRE_AI;
  if (HIND_TOKENS[base] !== undefined) return HIND_TOKENS[base];

  const parts = base.split('_');
  let out = '';
  let prevWasConsonant = false;

  for (const part of parts) {
    const val = HIND_TOKENS[part];
    if (val === undefined) return null;
    const isCons = HIND_CONSONANTS.has(part);
    if (isCons) {
      if (prevWasConsonant) out += '্';
      out += val;
      prevWasConsonant = true;
    } else if (part === 'Reph') {
      out += REPH_SENTINEL;
      prevWasConsonant = false;
    } else {
      out += val;
      prevWasConsonant = false;
    }
  }
  return out || null;
}

export function decodeBalooGlyphName(name) {
  if (!name || !name.includes('.bn')) return null;
  const rawBase = name.split('.bn')[0];
  const base = rawBase.split('.')[0].replace(/_alt\d*$/i, '');
  if (!base || base === 'null') return '';

  if (base === 'SignI') return PRE_I;
  if (base === 'SignE') return PRE_E;
  if (base === 'SignAi') return PRE_AI;

  if (base === 'KhandaTa') return 'ৎ';
  if (base === 'Anuswara') return 'ং';
  if (base === 'Visarga') return 'ঃ';
  if (base === 'Candrabindu') return 'ঁ';
  if (base === 'Nukta') return '়';
  if (base === 'Hasant') return '্';
  if (base === 'Avagraha') return 'ঽ';
  if (base === 'Danda') return '।';
  if (base === 'Doubledanda') return '॥';
  if (base === 'Isshar') return '৺';
  if (base === 'RupeeMark' || base === 'RupeeSign') return '৳';
  if (base === 'Reph') return REPH_SENTINEL;
  if (base === 'Yaphala') return '্য';
  if (base === 'Baphala') return '্ব';
  if (base === 'Raphala') return '্র';
  if (base === 'Laphala') return '্ল';
  if (base === 'Maphala') return '্ম';
  if (base === 'Naphala') return '্ন';
  if (base === 'Dhaphala') return '্ধ';
  if (BALOO_DIGITS[base]) return BALOO_DIGITS[base];

  if (base.startsWith('Sign')) {
    const rest = base.slice(4);
    if (BALOO_SIGNS[rest]) return BALOO_SIGNS[rest];
    if (rest === 'AuMark') return 'ৗ';
  }
  if (base.startsWith('Vowel')) {
    const rest = base.slice(5);
    if (BALOO_VOWELS[rest]) return BALOO_VOWELS[rest];
  }
  if (BALOO_VOWELS[base]) return BALOO_VOWELS[base];

  const tokens = base.replace(/_/g, '').match(/[A-Z][a-z]*/g);
  if (!tokens || tokens.length === 0) return null;

  let out = '';
  let prevWasCons = false;
  let i = 0;
  while (i < tokens.length) {
    const tok = tokens[i];
    if (tok === 'Sign' && i + 1 < tokens.length && BALOO_SIGNS[tokens[i + 1]]) {
      out += BALOO_SIGNS[tokens[i + 1]];
      prevWasCons = false;
      i += 2;
      continue;
    }
    if (tok === 'Half' || tok === 'Hasant') {
      out += '্';
      prevWasCons = false;
      i++;
      continue;
    }
    if (tok === 'Yaphala') { out += '্য'; prevWasCons = false; i++; continue; }
    if (tok === 'Baphala') { out += '্ব'; prevWasCons = false; i++; continue; }
    if (tok === 'Raphala') { out += '্র'; prevWasCons = false; i++; continue; }
    if (tok === 'Laphala') { out += '্ল'; prevWasCons = false; i++; continue; }
    if (tok === 'Maphala') { out += '্ম'; prevWasCons = false; i++; continue; }
    if (tok === 'Naphala') { out += '্ন'; prevWasCons = false; i++; continue; }
    if (tok === 'Dhaphala') { out += '্ধ'; prevWasCons = false; i++; continue; }
    if (tok === 'Reph') { out += REPH_SENTINEL; prevWasCons = false; i++; continue; }
    if (tok === 'Candrabindu') { out += 'ঁ'; prevWasCons = false; i++; continue; }
    if (tok === 'Anuswara') { out += 'ং'; prevWasCons = false; i++; continue; }
    if (tok === 'Visarga') { out += 'ঃ'; prevWasCons = false; i++; continue; }
    if (tok === 'Ukar') { out += 'ু'; prevWasCons = false; i++; continue; }
    if (BALOO_CONSONANTS[tok]) {
      if (prevWasCons) out += '্';
      out += BALOO_CONSONANTS[tok];
      prevWasCons = true;
      i++;
      continue;
    }
    if (BALOO_SIGNS[tok] && out.length > 0) {
      out += BALOO_SIGNS[tok];
      prevWasCons = false;
      i++;
      continue;
    }
    return null;
  }
  return out || null;
}

function parseTtfPostTable(ttf) {
  if (!ttf || ttf.length < 12) return new Map();
  const numTables = ttf.readUInt16BE(4);
  let postOff = 0;
  let postLen = 0;
  for (let i = 0; i < numTables; i++) {
    const off = 12 + i * 16;
    if (off + 16 > ttf.length) break;
    const tag = ttf.subarray(off, off + 4).toString('ascii');
    if (tag === 'post') {
      postOff = ttf.readUInt32BE(off + 8);
      postLen = ttf.readUInt32BE(off + 12);
      break;
    }
  }
  if (!postOff || postOff + 34 > ttf.length) return new Map();
  const ver = ttf.readUInt32BE(postOff);
  if (ver !== 0x00020000) return new Map();

  const numGlyphs = ttf.readUInt16BE(postOff + 32);
  const end = Math.min(ttf.length, postOff + postLen);
  const indices = [];
  for (let g = 0; g < numGlyphs; g++) {
    const p = postOff + 34 + g * 2;
    if (p + 2 > end) break;
    indices.push(ttf.readUInt16BE(p));
  }
  let pos = postOff + 34 + numGlyphs * 2;
  const extraNames = [];
  while (pos < end) {
    const len = ttf[pos++];
    if (pos + len > end) break;
    extraNames.push(ttf.subarray(pos, pos + len).toString('latin1'));
    pos += len;
  }
  const map = new Map();
  for (let gid = 0; gid < indices.length; gid++) {
    const idx = indices[gid];
    if (idx >= 258 && idx - 258 < extraNames.length) {
      map.set(gid, extraNames[idx - 258]);
    }
  }
  return map;
}

export function buildPdfFontDecoders(pdfBuffer) {
  const latin = pdfBuffer.toString('latin1');
  const fontToFfId = new Map();

  const fdRegex = /\/FontName\/([A-Z]+\+[^\s/<>]+)(?:(?!endobj)[\s\S])*?\/FontFile2\s+(\d+)\s+0\s+R/g;
  let m;
  while ((m = fdRegex.exec(latin)) !== null) {
    const fontName = m[1];
    const ffId = Number(m[2]);
    if (fontName.includes('Hind-Siliguri') || fontName.includes('Baloo-Da-2')) {
      fontToFfId.set(fontName, ffId);
    }
  }

  const ffCache = new Map();
  const decoders = new Map();
  let defaultHindDecoder = null;
  let defaultBalooDecoder = null;

  for (const [fontName, ffId] of fontToFfId.entries()) {
    let gidMap = ffCache.get(ffId);
    if (!gidMap) {
      const objHeader = `${ffId} 0 obj`;
      const idx = latin.indexOf(objHeader);
      if (idx !== -1) {
        const streamStart = latin.indexOf('stream', idx);
        const endStream = latin.indexOf('endstream', streamStart);
        if (streamStart !== -1 && endStream !== -1) {
          let dataStart = streamStart + 6;
          if (pdfBuffer[dataStart] === 0x0d && pdfBuffer[dataStart + 1] === 0x0a) dataStart += 2;
          else if (pdfBuffer[dataStart] === 0x0a) dataStart += 1;
          let dataEnd = endStream;
          if (pdfBuffer[dataEnd - 1] === 0x0a) dataEnd--;
          if (pdfBuffer[dataEnd - 1] === 0x0d) dataEnd--;
          try {
            const ttf = zlib.inflateSync(pdfBuffer.subarray(dataStart, dataEnd));
            const postNames = parseTtfPostTable(ttf);
            gidMap = new Map();
            const isHind = fontName.includes('Hind-Siliguri');
            for (const [gid, glyphName] of postNames.entries()) {
              const decoded = isHind
                ? decodeHindGlyphName(glyphName)
                : decodeBalooGlyphName(glyphName);
              if (decoded !== null) {
                gidMap.set(gid, decoded);
              }
            }
          } catch {
            gidMap = new Map();
          }
        }
      }
      ffCache.set(ffId, gidMap || new Map());
    }
    if (gidMap && gidMap.size > 0) {
      decoders.set(fontName, gidMap);
      if (fontName.includes('Hind-Siliguri') && !defaultHindDecoder) defaultHindDecoder = gidMap;
      if (fontName.includes('Baloo-Da-2') && !defaultBalooDecoder) defaultBalooDecoder = gidMap;
    }
  }

  for (const fontName of fontToFfId.keys()) {
    if (!decoders.has(fontName)) {
      if (fontName.includes('Hind-Siliguri') && defaultHindDecoder) {
        decoders.set(fontName, defaultHindDecoder);
      } else if (fontName.includes('Baloo-Da-2') && defaultBalooDecoder) {
        decoders.set(fontName, defaultBalooDecoder);
      }
    }
  }

  return decoders;
}

/**
 * Decode unmapped GIDs and mark visual pre-base matras (ি, ে, ৈ) from Bengali PDF fonts
 * with private-use sentinels so finalizeVisualBengali() can reorder them cleanly across item boundaries.
 */
export function decodePdfFontString(str, fontName, decoders) {
  if (!str) return '';
  const map = decoders.get(fontName);
  if (!map) return str;

  let out = '';
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    // Visual pre-base matras in PDF glyph stream -> sentinels
    if (code === 0x09bf) { out += PRE_I; continue; }
    if (code === 0x09c7) { out += PRE_E; continue; }
    if (code === 0x09c8) { out += PRE_AI; continue; }

    if (
      (code >= 0x0020 && code <= 0x007e) ||
      (code >= 0x0980 && code <= 0x09ff) ||
      code === 0x0964 ||
      code === 0x0965 ||
      code >= 0x2000
    ) {
      out += str[i];
      continue;
    }
    const replacement = map.get(code);
    if (replacement !== undefined) {
      out += replacement;
      // pdfjs-dist inserts a synthetic space after zero-width combining marks like U+0331 (bnmE.init) and U+0304 (bnSHA_mU = শু)
      if ((replacement === PRE_E || code === 0x0304) && str[i + 1] === ' ') {
        i++;
      }
    } else {
      out += str[i];
    }
  }
  return out;
}

const CONS = '[\\u0995-\\u09B9\\u09DC\\u09DD\\u09DF]';
// Consonant + optional nukta (in case decomposed), joined by virama
const CLUSTER = `(?:${CONS}\\u09BC?(?:\\u09CD${CONS}\\u09BC?)*)`;
// Visual pre-base sentinel + optional stray space (from zero-width combining GIDs like U+0331) + cluster
const PRE_MATRA_BEFORE_CLUSTER = new RegExp(`([${PRE_I}${PRE_E}${PRE_AI}])\\s*(${CLUSTER})`, 'g');
// Visual Reph sentinel placed AFTER a consonant cluster (and possibly after a matra)
const REPH_AFTER_CLUSTER = new RegExp(`(${CLUSTER}[\\u09BE-\\u09CC\\u09D7]*)${REPH_SENTINEL}`, 'g');

const SENTINEL_TO_MATRA = {
  [PRE_I]: '\u09BF',
  [PRE_E]: '\u09C7',
  [PRE_AI]: '\u09C8',
};

/**
 * Convert an assembled PDF line containing visual Bengali sentinels into logical NFC Bengali Unicode.
 */
export function finalizeVisualBengali(input) {
  if (!input) return '';
  // Normalize decomposed nukta (ড+় -> ড়, য+় -> য়) first so CLUSTER matches cleanly
  let text = input
    .replace(/\u09A1\u09BC/g, '\u09DC')
    .replace(/\u09A2\u09BC/g, '\u09DD')
    .replace(/\u09AF\u09BC/g, '\u09DF');

  // 1. Reorder visual pre-base matras (ি, ে, ৈ) to AFTER their consonant cluster
  text = text.replace(PRE_MATRA_BEFORE_CLUSTER, (_, sentinel, cluster) => {
    return cluster + SENTINEL_TO_MATRA[sentinel];
  });
  // Fallback for any remaining unattached sentinels
  text = text
    .replaceAll(PRE_I, '\u09BF')
    .replaceAll(PRE_E, '\u09C7')
    .replaceAll(PRE_AI, '\u09C8');

  // 2. Reorder visual Reph to logical র্ BEFORE the consonant cluster
  if (text.includes(REPH_SENTINEL)) {
    text = text.replace(REPH_AFTER_CLUSTER, '\u09B0\u09CD$1');
    text = text.replaceAll(REPH_SENTINEL, '\u09B0\u09CD');
  }

  // 3. Reorder candrabindu before aa-kar (দঁা -> দাঁ) and vowel matra before yaphala (দু্য -> দ্যু)
  text = text.replace(/\u0981\u09BE/g, '\u09BE\u0981');
  text = text.replace(/([\u09BE-\u09CC])(\u09CD\u09AF)/g, '$2$1');

  // 4. Merge split two-part vowel signs: ে + া -> ো, ে + ৗ -> ৌ
  text = text.replace(/\u09C7\u09BE/g, '\u09CB');
  text = text.replace(/\u09C7\u09D7/g, '\u09CC');

  // 5. Collapse spurious spaces right before combining vowel signs/virama/candrabindu
  text = text.replace(/[ \t]+([\u09BE-\u09CD\u09D7\u0981-\u0983])/g, '$1');

  return text.normalize('NFC');
}

/**
 * Carry any visual pre-base matra sentinel stranded at the end of a line
 * (due to pdfjs-dist attaching zero-width U+0331 to the previous line)
 * onto the beginning of the next line.
 */
export function carryTrailingPreBaseMatras(lines) {
  const trailingRe = new RegExp(`([${PRE_I}${PRE_E}${PRE_AI}]+)\\s*$`);
  for (let i = 0; i < lines.length - 1; i++) {
    const m = lines[i].rawText.match(trailingRe);
    if (m) {
      lines[i].rawText = lines[i].rawText.slice(0, m.index).trimEnd();
      lines[i + 1].rawText = m[1] + lines[i + 1].rawText.replace(/^\s+/, '');
    }
  }
  return lines;
}
