import zlib from 'node:zlib';

// Private-use sentinels for visually-ordered PDF glyphs:
const REPH_SENTINEL = '\uE001'; // visually AFTER consonant cluster -> logical র্ BEFORE cluster
const PRE_I = '\uE002';         // visually BEFORE consonant cluster -> logical ি AFTER cluster
const PRE_E = '\uE003';         // visually BEFORE consonant cluster -> logical ে AFTER cluster
const PRE_AI = '\uE004';        // visually BEFORE consonant cluster -> logical ৈ AFTER cluster
const CARRY_PREFIX = '\uE005';  // non-final combining GID (গু/শু/দ্রু) stranded at line end -> carry to next line
const PUA_GID_BASE = 0xE100;    // PUA range for raw GIDs emitted via patched identity ToUnicode CMap
const PUA_GID_LIMIT = 0xF0FF;

// Compact compressed CMap mapping CIDs 0x0000..0x0FFF -> PUA U+E100..U+F0FF
const PUA_IDENTITY_CMAP_ZLIB = zlib.deflateSync(Buffer.from(
  `/CIDInit /ProcSet findresource begin 12 dict begin begincmap ` +
  `/CMapName /AgyPUA def /CMapType 2 def ` +
  `1 begincodespacerange <0000><ffff> endcodespacerange ` +
  `1 beginbfrange <0000><0fff><e100> endbfrange ` +
  `endcmap CMapName currentdict /CMap defineresource pop end end`,
  'ascii'
));

// Empty-ToUnicode visual pre-base matra GIDs in Google Fonts Bengali subsets (HSB / BDB)
const KNOWN_SUBSET_EMPTY_GIDS = {
  HSB: new Map([
    [0x1e8, PRE_E],
    [0x1e9, PRE_AI],
    [0x1e4, PRE_I],
    [0x1e5, PRE_I],
  ]),
  BDB: new Map([
    [0x1cc, PRE_E],
    [0x1cd, PRE_AI],
    [0x1be, PRE_I],
    [0x1ba, PRE_I],
  ]),
  NSB: new Map([
    [0x1c2, PRE_E],
    [0x1c3, PRE_AI],
    [0x1ec, PRE_I],
    [0x1ee, PRE_I],
  ]),
};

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

const FREESERIF_CONS = {
  k: 'ক', ka: 'ক', kh: 'খ', kha: 'খ', g: 'গ', ga: 'গ', gh: 'ঘ', gha: 'ঘ', ng: 'ঙ', nga: 'ঙ',
  c: 'চ', ca: 'চ', ch: 'ছ', cha: 'ছ', j: 'জ', ja: 'জ', jh: 'ঝ', jha: 'ঝ', ny: 'ঞ', nya: 'ঞ',
  tt: 'ট', tta: 'ট', tth: 'ঠ', ttha: 'ঠ', dd: 'ড', dda: 'ড', ddh: 'ঢ', ddha: 'ঢ', nn: 'ণ', nna: 'ণ',
  t: 'ত', ta: 'ত', th: 'থ', tha: 'থ', d: 'দ', da: 'দ', dh: 'ধ', dha: 'ধ', n: 'ন', na: 'ন',
  p: 'প', pa: 'প', ph: 'ফ', pha: 'ফ', b: 'ব', ba: 'ব', bh: 'ভ', bha: 'ভ', m: 'ম', ma: 'ম',
  y: 'য', ya: 'য', r: 'র', ra: 'র', l: 'ল', la: 'ল',
  sh: 'শ', sha: 'শ', ss: 'ষ', ssa: 'ষ', s: 'স', sa: 'স', h: 'হ', ha: 'হ',
  rr: 'ড়', rd: 'ড়', rh: 'ঢ়', yy: 'য়',
};

export function decodeHindGlyphName(name) {
  if (!name || !name.startsWith('bn')) return null;
  const base = name.slice(2).split('.')[0];
  if (!base || base === 'Null') return '';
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

/**
 * Decode a FreeSerif `bn_*` glyph name to Bengali Unicode.
 */
export function decodeFreeSerifGlyphName(name) {
  if (!name || !name.startsWith('bn_')) return null;
  const isHalf = name.includes('.half');
  const base = name.slice(3).split('.')[0];

  // Exact special glyphs
  if (base === 'initekaar') return PRE_E;
  if (base === 'initaikaar') return PRE_AI;
  if (base === 'repha') return REPH_SENTINEL;
  if (base === 'dahri') return '।';
  if (base === 'dahridbl') return '॥';
  if (base === 'urdha_comma') return '\u2019';
  if (base === 'ta_hasanta') return 'ৎ';
  if (base === 'yaphala' || base === 'yaphala1') return '্য';
  if (base === 'ba_falaa') return '্ব';
  if (base === 'la_falaa' || base === 'la' || base === 'la1') return '্ল';
  if (base === 'ma_falaa' || base === 'ma_falaa1') return '্ম';
  if (base.startsWith('ra_folaa')) return '্র';
  if (base === 'ukaar' || base === 'ukaar1') return 'ু';
  if (base === 'uukaar' || base === 'uukaar1') return 'ূ';
  if (base === 'rikaar' || base === 'rikaar1') return 'ৃ';
  if (base === 'below_ba' || base === 'below_ba1' || base === 'post_ba') return '্ব';
  if (base === 'below_da') return '্দ';
  if (base === 'below_dha') return '্ধ';
  if (base === 'below_na' || base === 'below_na1') return '্ন';
  if (base === 'below_ta') return '্ত';
  if (base === 'below_tha') return '্থ';
  if (base === 'below_t_ra') return '্ত্র';
  if (base === 'below_t_ukaar') return '্তু';
  if (base === 'above_la') return 'ল্';
  if (base === 'above_na') return 'ন্';
  if (base === 'post_ka') return '্ক';
  if (base === 'pre_sa1') return 'স্';
  if (base === 'pre_ssa1') return 'ষ্';

  // Strip variant suffixes like _transp, _trad, _alt, _vert, _horiz
  const cleaned = base.replace(/(?:_transp|_trad|_alt|_vert|_horiz|_asami)+$/g, '');
  const parts = cleaned.split('_').filter(Boolean);
  if (parts.length === 0) return null;

  let out = '';
  let prevWasCons = false;
  for (const rawPart of parts) {
    const part = rawPart.replace(/\d+$/, '');
    if (part === 'ukaar') { out += 'ু'; prevWasCons = false; continue; }
    if (part === 'uukaar') { out += 'ূ'; prevWasCons = false; continue; }
    if (part === 'rikaar') { out += 'ৃ'; prevWasCons = false; continue; }
    if (part === 'falaa') { continue; }
    // Handle reph + consonant prefixes like rn_ya, rs_ya, rsh_ya, rss_ya
    if (/^r(?:n|s|sh|ss)$/.test(part)) {
      const c = FREESERIF_CONS[part.slice(1)];
      if (c) {
        out += 'র্' + c;
        prevWasCons = true;
        continue;
      }
    }
    const cons = FREESERIF_CONS[part];
    if (cons) {
      if (prevWasCons) out += '্';
      out += cons;
      prevWasCons = true;
      continue;
    }
    return null;
  }
  if (!out) return null;
  if (isHalf) out += '্';
  return out;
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

function extractPdfObjectStream(pdfBuffer, latin, objId) {
  const om = new RegExp(`(?:^|[\\r\\n])${objId} 0 obj\\b`).exec(latin);
  if (!om) return null;
  const streamStart = latin.indexOf('stream', om.index);
  const endStream = latin.indexOf('endstream', streamStart);
  if (streamStart === -1 || endStream === -1) return null;
  let dataStart = streamStart + 6;
  if (pdfBuffer[dataStart] === 0x0d && pdfBuffer[dataStart + 1] === 0x0a) dataStart += 2;
  else if (pdfBuffer[dataStart] === 0x0a) dataStart += 1;
  let dataEnd = endStream;
  if (pdfBuffer[dataEnd - 1] === 0x0a) dataEnd--;
  if (pdfBuffer[dataEnd - 1] === 0x0d) dataEnd--;
  try {
    return zlib.inflateSync(pdfBuffer.subarray(dataStart, dataEnd));
  } catch {
    return null;
  }
}

function patchToUnicodeStreamToPua(pdfBuffer, latin, objId) {
  const om = new RegExp(`(?:^|[\\r\\n])${objId} 0 obj\\b`).exec(latin);
  if (!om) return false;
  const streamStart = latin.indexOf('stream', om.index);
  const endStream = latin.indexOf('endstream', streamStart);
  if (streamStart === -1 || endStream === -1) return false;
  let dataStart = streamStart + 6;
  if (pdfBuffer[dataStart] === 0x0d && pdfBuffer[dataStart + 1] === 0x0a) dataStart += 2;
  else if (pdfBuffer[dataStart] === 0x0a) dataStart += 1;
  let dataEnd = endStream;
  if (pdfBuffer[dataEnd - 1] === 0x0a) dataEnd--;
  if (pdfBuffer[dataEnd - 1] === 0x0d) dataEnd--;
  if (PUA_IDENTITY_CMAP_ZLIB.length > dataEnd - dataStart) return false;

  const header = latin.slice(om.index, streamStart);
  const lenMatch = /\/Length\s+(\d+)/.exec(header);
  if (lenMatch) {
    const oldStr = lenMatch[1];
    const newStr = String(PUA_IDENTITY_CMAP_ZLIB.length);
    if (newStr.length <= oldStr.length) {
      const lenPos = om.index + lenMatch.index + lenMatch[0].indexOf(oldStr);
      pdfBuffer.write(newStr.padEnd(oldStr.length, ' '), lenPos, 'ascii');
    }
  }
  PUA_IDENTITY_CMAP_ZLIB.copy(pdfBuffer, dataStart);
  pdfBuffer.fill(0x20, dataStart + PUA_IDENTITY_CMAP_ZLIB.length, dataEnd);
  return true;
}

function parseTtfCmapGidToUnicode(ttf) {
  if (!ttf || ttf.length < 12) return new Map();
  const numTables = ttf.readUInt16BE(4);
  let cmapOff = 0;
  for (let i = 0; i < numTables; i++) {
    const off = 12 + i * 16;
    if (off + 16 > ttf.length) break;
    if (ttf.subarray(off, off + 4).toString('ascii') === 'cmap') {
      cmapOff = ttf.readUInt32BE(off + 8);
      break;
    }
  }
  if (!cmapOff || cmapOff + 4 > ttf.length) return new Map();
  const numSub = ttf.readUInt16BE(cmapOff + 2);
  let subOff = 0;
  for (let i = 0; i < numSub; i++) {
    const pid = ttf.readUInt16BE(cmapOff + 4 + i * 8);
    const eid = ttf.readUInt16BE(cmapOff + 4 + i * 8 + 2);
    const off = ttf.readUInt32BE(cmapOff + 4 + i * 8 + 4);
    if ((pid === 3 && eid === 1) || (pid === 0 && eid === 3)) {
      subOff = cmapOff + off;
      break;
    }
  }
  if (!subOff || subOff + 14 > ttf.length || ttf.readUInt16BE(subOff) !== 4) return new Map();
  const segCount = ttf.readUInt16BE(subOff + 6) / 2;
  const endCodes = subOff + 14;
  const startCodes = endCodes + segCount * 2 + 2;
  const idDeltas = startCodes + segCount * 2;
  const idRangeOffsets = idDeltas + segCount * 2;
  const gidToUni = new Map();
  for (let s = 0; s < segCount; s++) {
    const endC = ttf.readUInt16BE(endCodes + s * 2);
    const startC = ttf.readUInt16BE(startCodes + s * 2);
    const delta = ttf.readInt16BE(idDeltas + s * 2);
    const rangeOff = ttf.readUInt16BE(idRangeOffsets + s * 2);
    if (startC === 0xffff) break;
    for (let c = startC; c <= endC; c++) {
      let gid;
      if (rangeOff === 0) {
        gid = (c + delta) & 0xffff;
      } else {
        const roPos = idRangeOffsets + s * 2 + rangeOff + (c - startC) * 2;
        if (roPos + 2 > ttf.length) continue;
        gid = ttf.readUInt16BE(roPos);
        if (gid !== 0) gid = (gid + delta) & 0xffff;
      }
      if (gid !== 0 && !gidToUni.has(gid)) {
        gidToUni.set(gid, c);
      }
    }
  }
  return gidToUni;
}

function parsePdfToUnicodeStream(cmapStr) {
  const map = new Map();
  for (const bm of cmapStr.matchAll(/<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]*)>/g)) {
    const cid = Number.parseInt(bm[1], 16);
    const hex = bm[2];
    let str = '';
    for (let i = 0; i < hex.length; i += 4) {
      str += String.fromCharCode(Number.parseInt(hex.slice(i, i + 4), 16));
    }
    map.set(cid, str);
  }
  return map;
}

function collectPdfDictionarySource(pdfBuffer, latin) {
  let source = latin;
  const objStmRe = /\/Type\s*\/ObjStm\b/g;
  let om;
  while ((om = objStmRe.exec(latin)) !== null) {
    const streamStart = latin.indexOf('stream', om.index);
    const endStream = latin.indexOf('endstream', streamStart);
    if (streamStart === -1 || endStream === -1) continue;
    let dataStart = streamStart + 6;
    if (pdfBuffer[dataStart] === 0x0d && pdfBuffer[dataStart + 1] === 0x0a) dataStart += 2;
    else if (pdfBuffer[dataStart] === 0x0a) dataStart += 1;
    let dataEnd = endStream;
    if (pdfBuffer[dataEnd - 1] === 0x0a) dataEnd--;
    if (pdfBuffer[dataEnd - 1] === 0x0d) dataEnd--;
    try {
      source += '\n' + zlib.inflateSync(pdfBuffer.subarray(dataStart, dataEnd)).toString('latin1');
    } catch {
      // Ignore unreadable object streams
    }
  }
  return source;
}

/**
 * Prepare a PDF buffer and font decoder map for pdfjs-dist extraction.
 * - For PDFs whose embedded Bengali TTFs include post v2.0 glyph names (e.g. jadur-shohor-js.pdf),
 *   returns the original buffer and post-table decoders untouched.
 * - For WeasyPrint subsetted PDFs whose Bengali TTFs use post v3.0 (e.g. dakghore-algorithm.pdf,
 *   git-o-github.pdf, git-github-cheat-sheet.pdf, Appium-WebdriverIO-Tutorial-v6.pdf), builds exact
 *   GID decoders from TTF cmap + reference Hind-Siliguri map / cleaned ToUnicode, and patches Bengali
 *   /ToUnicode streams in-place to emit raw GIDs in the PUA range U+E100..U+F0FF so pdfjs-dist never
 *   corrupts reused GIDs.
 */
export function preparePdfFontExtraction(pdfBuffer, { referenceHindMap = null } = {}) {
  const decoders = buildPdfFontDecoders(pdfBuffer);
  const latin = pdfBuffer.toString('latin1');
  const dictSource = collectPdfDictionarySource(pdfBuffer, latin);

  const fdMap = new Map();
  const fdRegex = /\/FontName\s*\/([A-Z]+\+[^\s/<>]+)(?:(?!endobj)[\s\S])*?\/FontFile2\s+(\d+)\s+0\s+R/g;
  let fm;
  while ((fm = fdRegex.exec(dictSource)) !== null) {
    fdMap.set(fm[1], Number(fm[2]));
  }

  // Find Bengali subset fonts that were NOT decoded by post v2.0
  const subsetFontRe = /\/BaseFont\s*\/([A-Z]+\+(?:Hind-Siliguri|HSB|BDB|Noto-Sans-Bengali)[^\s/<>]*)[\s\S]{0,600}?\/ToUnicode\s+(\d+)\s+0\s+R/g;
  const targets = [];
  const seenTargets = new Set();
  let m;
  while ((m = subsetFontRe.exec(dictSource)) !== null) {
    const fontName = m[1];
    if (decoders.has(fontName) || seenTargets.has(fontName)) continue;
    seenTargets.add(fontName);
    targets.push({ fontName, tuId: Number(m[2]) });
  }

  if (targets.length === 0) {
    return { pdfBuffer, decoders };
  }

  const patchedBuffer = Buffer.from(pdfBuffer);
  for (const { fontName, tuId } of targets) {
    const tuBuf = extractPdfObjectStream(pdfBuffer, latin, tuId);
    const ffId = fdMap.get(fontName);
    const ttf = ffId ? extractPdfObjectStream(pdfBuffer, latin, ffId) : null;
    const gidMap = new Map();

    // 1. Exact base character mappings from embedded TTF cmap
    if (ttf) {
      for (const [gid, cp] of parseTtfCmapGidToUnicode(ttf).entries()) {
        if (cp === 0x09bf) gidMap.set(gid, PRE_I);
        else if (cp === 0x09c7) gidMap.set(gid, PRE_E);
        else if (cp === 0x09c8) gidMap.set(gid, PRE_AI);
        else gidMap.set(gid, String.fromCodePoint(cp));
      }
    }

    const isFullHind = fontName.includes('Hind-Siliguri');
    if (isFullHind && referenceHindMap) {
      // Full Hind-Siliguri GID space matches jadur-shohor-js.pdf 1:1
      for (const [gid, val] of referenceHindMap.entries()) {
        gidMap.set(gid, val);
      }
    } else if (tuBuf) {
      const family = fontName.includes('+HSB')
        ? 'HSB'
        : fontName.includes('+BDB')
          ? 'BDB'
          : fontName.includes('Noto-Sans-Bengali')
            ? 'NSB'
            : null;
      const knownEmpty = family ? KNOWN_SUBSET_EMPTY_GIDS[family] : null;
      const tu = parsePdfToUnicodeStream(tuBuf.toString('utf8'));
      for (const [cid, val] of tu.entries()) {
        if (cid === 0 || val === '\uffff') continue;
        if (gidMap.has(cid)) continue;
        if (val === '') {
          const known = knownEmpty?.get(cid);
          if (known) gidMap.set(cid, known);
        } else if (
          val === '\u09c0' ||
          /^\u09b0\u09cd[\u0995-\u09b9\u09dc-\u09df][\u09bf\u09c7\u09c8]?$/.test(val)
        ) {
          // Standalone visual Reph glyph (or Reph-over-ী variant like HSB 0x1eb)
          gidMap.set(cid, REPH_SENTINEL);
        } else if (/^[\u0995-\u09b9]\u09bf$/.test(val)) {
          // Pre-composed single-consonant + ি ligature (e.g. টি, ঠি)
          gidMap.set(cid, val);
        } else {
          // Strip spurious trailing pre-base matras glued onto conjuncts by WeasyPrint ToUnicode
          let cleaned = val
            .replace(/\u09cb$/g, '\u09be')
            .replace(/\u09cc$/g, '\u09d7')
            .replace(/[\u09bf\u09c7\u09c8]+$/g, '');
          gidMap.set(cid, cleaned || val);
        }
      }
    }

    if (gidMap.size > 0 && patchToUnicodeStreamToPua(patchedBuffer, latin, tuId)) {
      decoders.set(fontName, gidMap);
    }
  }

  return { pdfBuffer: patchedBuffer, decoders };
}

export function buildPdfFontDecoders(pdfBuffer) {
  const latin = pdfBuffer.toString('latin1');
  const fontToFfId = new Map();

  const fdRegex = /\/FontName\/([A-Z]+\+[^\s/<>]+)(?:(?!endobj)[\s\S])*?\/FontFile2\s+(\d+)\s+0\s+R/g;
  let m;
  while ((m = fdRegex.exec(latin)) !== null) {
    const fontName = m[1];
    const ffId = Number(m[2]);
    if (
      fontName.includes('Hind-Siliguri') ||
      fontName.includes('Baloo-Da-2') ||
      fontName.includes('FreeSerif')
    ) {
      fontToFfId.set(fontName, ffId);
    }
  }

  const ffCache = new Map();
  const decoders = new Map();
  let defaultHindDecoder = null;
  let defaultBalooDecoder = null;
  let defaultFreeSerifDecoder = null;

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
            const isFreeSerif = fontName.includes('FreeSerif');
            for (const [gid, glyphName] of postNames.entries()) {
              const decoded = isHind
                ? decodeHindGlyphName(glyphName)
                : isFreeSerif
                  ? decodeFreeSerifGlyphName(glyphName)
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
      if (fontName.includes('FreeSerif') && !defaultFreeSerifDecoder) defaultFreeSerifDecoder = gidMap;
    }
  }

  for (const fontName of fontToFfId.keys()) {
    if (!decoders.has(fontName)) {
      if (fontName.includes('Hind-Siliguri') && defaultHindDecoder) {
        decoders.set(fontName, defaultHindDecoder);
      } else if (fontName.includes('Baloo-Da-2') && defaultBalooDecoder) {
        decoders.set(fontName, defaultBalooDecoder);
      } else if (fontName.includes('FreeSerif') && defaultFreeSerifDecoder) {
        decoders.set(fontName, defaultFreeSerifDecoder);
      }
    }
  }

  return decoders;
}

// Hind-Siliguri GIDs that fall in the Unicode combining-mark range (U+0300..U+036F)
// and are NEVER standalone word-final syllables, so pdfjs-dist's synthetic trailing space
// must be stripped to prevent "গু লো", "শু ধু", "দ্রু ত" word-splitting.
const HIND_NON_FINAL_COMBINING_GIDS = new Set([
  0x0303, // bnGA_mU (গু)
  0x0304, // bnSHA_mU (শু)
  0x0306, // bnJ_RA_mU (জ্রু)
  0x0307, // bnD_RA_mU (দ্রু)
  0x0308, // bnM_RA_mU (ম্রু)
  0x030c, // bnBH_RA_mU (ভ্রু)
  0x030f, // bnS_RA_mU (স্রু)
  0x0311, // bnS_LA_mU (স্লু)
  0x0331, // bnmE.init (ে)
  0x0332, // bnmAI.init (ৈ)
]);

/**
 * Decode unmapped GIDs and mark visual pre-base matras (ি, ে, ৈ) from Bengali PDF fonts
 * with private-use sentinels so finalizeVisualBengali() can reorder them cleanly across item boundaries.
 */
export function decodePdfFontString(str, fontName, decoders) {
  if (!str) return '';
  const map = decoders.get(fontName);
  if (!map) return str;
  const isHind = fontName.includes('Hind-Siliguri');

  let out = '';
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    // Raw GID emitted via patched PUA identity ToUnicode CMap
    if (code >= PUA_GID_BASE && code <= PUA_GID_LIMIT) {
      const gid = code - PUA_GID_BASE;
      const rep = map.get(gid);
      if (rep !== undefined) out += rep;
      continue;
    }
    if (code === 0x09bf) { out += PRE_I; continue; }
    if (code === 0x09c7) { out += PRE_E; continue; }
    if (code === 0x09c8) { out += PRE_AI; continue; }

    // Keep standard ASCII, Bengali block (0980-09FF), and Devanagari danda (0964-0965) untouched
    if (
      (code >= 0x0020 && code <= 0x007e) ||
      (code >= 0x0980 && code <= 0x09ff) ||
      code === 0x0964 ||
      code === 0x0965
    ) {
      out += str[i];
      continue;
    }

    const replacement = map.get(code);
    if (replacement !== undefined) {
      if (isHind && HIND_NON_FINAL_COMBINING_GIDS.has(code) && replacement !== PRE_E && replacement !== PRE_AI && i === str.length - 1) {
        out += CARRY_PREFIX + replacement;
      } else {
        out += replacement;
      }
      if (
        (replacement === PRE_E ||
          replacement === PRE_AI ||
          (isHind && HIND_NON_FINAL_COMBINING_GIDS.has(code))) &&
        str[i + 1] === ' '
      ) {
        i++;
      }
    } else {
      out += str[i];
    }
  }
  return out;
}

const CONS = '[\\u0995-\\u09B9\\u09DC\\u09DD\\u09DF]';
const CLUSTER = `(?:${CONS}\\u09BC?(?:\\u09CD${CONS}\\u09BC?)*)`;
const PRE_BEFORE_BULLET_CLUSTER = new RegExp(`([${PRE_I}${PRE_E}${PRE_AI}])\\s*([•▪▸])\\s*(${CLUSTER})`, 'g');
const PRE_MATRA_BEFORE_CLUSTER = new RegExp(`([${PRE_I}${PRE_E}${PRE_AI}])\\s*(${CLUSTER})`, 'g');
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
  let text = input
    .replace(/\u09A1\u09BC/g, '\u09DC')
    .replace(/\u09A2\u09BC/g, '\u09DD')
    .replace(/\u09AF\u09BC/g, '\u09DF');

  // 0. If a visual pre-base sentinel landed before a bullet symbol, move it onto the cluster after the bullet
  text = text.replace(PRE_BEFORE_BULLET_CLUSTER, (_, sentinel, bullet, cluster) => {
    return `${bullet} ${cluster}${SENTINEL_TO_MATRA[sentinel]}`;
  });

  // 1. Reorder visual pre-base matras (ি, ে, ৈ) to AFTER their consonant cluster
  text = text.replace(PRE_MATRA_BEFORE_CLUSTER, (_, sentinel, cluster) => {
    return cluster + SENTINEL_TO_MATRA[sentinel];
  });
  text = text
    .replaceAll(PRE_I, '\u09BF')
    .replaceAll(PRE_E, '\u09C7')
    .replaceAll(PRE_AI, '\u09C8');

  // 2. Reorder visual Reph to logical র্ BEFORE the consonant cluster
  if (text.includes(REPH_SENTINEL)) {
    text = text.replace(REPH_AFTER_CLUSTER, '\u09B0\u09CD$1');
    text = text.replaceAll(REPH_SENTINEL, '\u09B0\u09CD');
  }

  // 3. Collapse spurious spaces right before combining vowel signs/virama/candrabindu and strip carry sentinel
  //    (must run BEFORE candrabindu/matra reordering so "দঁ া" -> "দঁা" -> "দাঁ")
  text = text.replaceAll(CARRY_PREFIX, '');
  text = text.replace(/[ \t]+([\u09BE-\u09CD\u09D7\u0981-\u0983])/g, '$1');

  // 4. Reorder vowel matra before yaphala (দু্য -> দ্যু) and split candrabindu across two-part vowels (ছেঁায় -> ছোঁয়)
  text = text.replace(/([\u09BE-\u09CC])(\u09CD\u09AF)/g, '$2$1');
  text = text.replace(/\u09C7\u0981\u09BE/g, '\u09CB\u0981');
  text = text.replace(/\u09C7\u0981\u09D7/g, '\u09CC\u0981');

  // 5. Merge split two-part vowel signs: ে + া -> ো, ে + ৗ -> ৌ
  text = text.replace(/\u09C7\u09BE/g, '\u09CB');
  text = text.replace(/\u09C7\u09D7/g, '\u09CC');

  // 6. Reorder candrabindu before aa-kar/o-kar/au-kar/yaphala (দঁা -> দাঁ, হঁ্যা -> হ্যাঁ)
  text = text.replace(/\u0981(\u09CD\u09AF[\u09BE-\u09CC]?)/g, '$1\u0981');
  text = text.replace(/\u0981([\u09BE\u09CB\u09CC])/g, '$1\u0981');

  return text.normalize('NFC');
}

/**
 * Carry any visual pre-base matra sentinel or non-final combining-range syllable (গু/শু/দ্রু)
 * stranded at the end of a line onto the beginning of the next line — placing it AFTER any
 * leading bullet/list marker.
 */
export function carryTrailingPreBaseMatras(lines) {
  const trailingRe = new RegExp(`(?:[${PRE_I}${PRE_E}${PRE_AI}]+|${CARRY_PREFIX}[^\\s]+)\\s*$`);
  const listPrefixRe = /^(\s*(?:[•▪▸]\s*|[\d০-৯]+[.)]\s*))/;
  for (let i = 0; i < lines.length - 1; i++) {
    const m = lines[i].rawText.match(trailingRe);
    if (m) {
      const carried = m[0].trimEnd().replaceAll(CARRY_PREFIX, '');
      lines[i].rawText = lines[i].rawText.slice(0, m.index).trimEnd();
      const nextRaw = lines[i + 1].rawText;
      const prefixMatch = nextRaw.match(listPrefixRe);
      if (prefixMatch) {
        const prefix = prefixMatch[1];
        lines[i + 1].rawText = prefix + carried + nextRaw.slice(prefix.length).replace(/^\s+/, '');
      } else {
        lines[i + 1].rawText = carried + nextRaw.replace(/^\s+/, '');
      }
    }
  }
  return lines;
}
