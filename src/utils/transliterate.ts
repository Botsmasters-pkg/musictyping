const VOWELS: Record<string, string> = {
  अ: 'a',
  आ: 'aa',
  इ: 'i',
  ई: 'ee',
  उ: 'u',
  ऊ: 'oo',
  ऋ: 'ri',
  ए: 'e',
  ऐ: 'ai',
  ओ: 'o',
  औ: 'au',
  ऑ: 'o',
  ऍ: 'e',
};

const MATRAS: Record<string, string> = {
  'ा': 'a',
  'ि': 'i',
  'ी': 'i',
  'ु': 'u',
  'ू': 'oo',
  'ृ': 'ri',
  'े': 'e',
  'ै': 'ai',
  'ो': 'o',
  'ौ': 'au',
  'ॉ': 'o',
  'ॅ': 'e',
};

const CONSONANTS: Record<string, string> = {
  क: 'k',
  ख: 'kh',
  ग: 'g',
  घ: 'gh',
  ङ: 'n',
  च: 'ch',
  छ: 'chh',
  ज: 'j',
  झ: 'jh',
  ञ: 'n',
  ट: 't',
  ठ: 'th',
  ड: 'd',
  ढ: 'dh',
  ण: 'n',
  त: 't',
  थ: 'th',
  द: 'd',
  ध: 'dh',
  न: 'n',
  प: 'p',
  फ: 'ph',
  ब: 'b',
  भ: 'bh',
  म: 'm',
  य: 'y',
  र: 'r',
  ल: 'l',
  व: 'v',
  श: 'sh',
  ष: 'sh',
  स: 's',
  ह: 'h',
  क़: 'q',
  ख़: 'kh',
  ग़: 'gh',
  ज़: 'z',
  ड़: 'd',
  ढ़: 'dh',
  फ़: 'f',
  य़: 'y',
};

const DIGITS: Record<string, string> = {
  '०': '0',
  '१': '1',
  '२': '2',
  '३': '3',
  '४': '4',
  '५': '5',
  '६': '6',
  '७': '7',
  '८': '8',
  '९': '9',
};

const NUKTA = '\u093C';
const HALANT = '\u094D';
const ANUSVARA = '\u0902';
const CHANDRABINDU = '\u0901';
const VISARGA = '\u0903';

export function containsDevanagari(text: string): boolean {
  return /[\u0900-\u097F]/.test(text);
}

/**
 * Transliterates Hindi Devanagari lyrics into keyboard-typable Hinglish (Roman script)
 * and normalizes smart quotes / danda punctuation into standard ASCII.
 */
export function toHinglish(input: string): string {
  const normalizedQuotes = input
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[।॥]/g, '.');

  if (!containsDevanagari(normalizedQuotes)) {
    return normalizedQuotes;
  }

  let out = '';
  const chars = Array.from(normalizedQuotes);

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const next = chars[i + 1];

    if (DIGITS[ch]) {
      out += DIGITS[ch];
      continue;
    }

    if (VOWELS[ch]) {
      out += VOWELS[ch];
      continue;
    }

    // Handle consonant + optional nukta
    let consKey = ch;
    if (CONSONANTS[ch] && next === NUKTA && CONSONANTS[ch + NUKTA]) {
      consKey = ch + NUKTA;
      i++;
    }

    const base = CONSONANTS[consKey];
    if (base) {
      const afterCons = chars[i + 1];
      if (afterCons === HALANT) {
        out += base;
        i++;
      } else if (afterCons && MATRAS[afterCons]) {
        out += base + MATRAS[afterCons];
        i++;
      } else {
        // Omit trailing schwa at word boundaries (e.g. दिल -> dil, इश्क़ -> ishq)
        const isWordEnd =
          !afterCons ||
          (!CONSONANTS[afterCons] && !VOWELS[afterCons] && !MATRAS[afterCons] && afterCons !== NUKTA);
        out += isWordEnd ? base : `${base}a`;
      }
      continue;
    }

    if (ch === ANUSVARA || ch === CHANDRABINDU) {
      const nextCons = chars[i + 1];
      out += nextCons === 'प' || nextCons === 'ब' || nextCons === 'भ' || nextCons === 'म' ? 'm' : 'n';
      continue;
    }

    if (ch === VISARGA) {
      out += 'h';
      continue;
    }

    if (MATRAS[ch]) {
      out += MATRAS[ch];
      continue;
    }

    if (ch === HALANT || ch === NUKTA) {
      continue;
    }

    out += ch;
  }

  return out.replace(/\s+/g, ' ').trim();
}
