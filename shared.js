// Shared by index.html and rating.html: chart data shapes and the search helpers.

// Column order in the table: id, short label, level suffix in SEGA's file.
export const DIFFS = [
  ['basic', 'BAS', 'bas'],
  ['advanced', 'ADV', 'adv'],
  ['expert', 'EXP', 'exp'],
  ['master', 'MAS', 'mas'],
  ['remaster', 'RE:M', 'remas'],
];
// Sort priority: master, re:master, expert, advanced, basic (highest first).
export const SORT_ORDER = ['master', 'remaster', 'expert', 'advanced', 'basic'];
// SEGA's key prefix -> chart type shown, and diving-fish's name for it.
export const CHART_TYPES = [
  ['dx_lev_', 'DX', 'DX'],
  ['lev_', 'STD', 'SD'],
];
// SEGA category -> [full name for the table, short name for the cards].
export const CATEGORIES = {
  'POPS＆アニメ': ['POPS & ANIME', 'POPS/Anime'],
  'niconico＆ボーカロイド': ['niconico & VOCALOID', 'niconico'],
  東方Project: ['東方Project', '東方'],
  'ゲーム＆バラエティ': ['GAME & VARIETY', 'Game/Variety'],
  maimai: ['maimai', 'maimai'],
  'オンゲキ＆CHUNITHM': ['ONGEKI & CHUNITHM', 'Ongeki/Chuni'],
};
export const UTAGE = '宴会場';
// Cover images are loaded from SEGA's maimai DX NET site, not stored in this repo.
// (maimai.sega.jp/storage/DX_jacket/ is missing about half of them.)
export const JACKET_URL = 'https://maimaidx.jp/maimai-mobile/img/Music/';

// "13" -> 13, "13+" -> 13.6. Blank or unknown -> null.
export function levelValue(level) {
  const m = /^(\d+)(\+?)$/.exec(level || '');
  return m ? Number(m[1]) + (m[2] ? 0.6 : 0) : null;
}
export const key = (t) => t.normalize('NFKC').trim().toLowerCase();

// Song text with kana or kanji, wrapped in lang="ja" so kanji take their Japanese shapes
// (a Chinese-language phone would otherwise draw some, like 直 or 骨, the Chinese way).
// Latin-only text is left alone: on Windows, lang="ja" would switch it to the Japanese font.
const escapeHtml = (s) =>
  String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const jaText = (s) =>
  /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(s)
    ? `<span lang="ja">${escapeHtml(s)}</span>`
    : escapeHtml(s);

// Internal levels (譜面定数). Returns lookup(song, prefix, type, cnType) -> five values
// (basic to re:master), each a number or null when not known exactly.
// 1. JP values from data/jp.json (DXRating, see scripts/jp_levels.py), while the JP level
//    they were given for is still the current one.
// 2. Else diving-fish (CN), when the CN level equals JP's: a different level means a
//    different constant.
// 3. Level 15 is always 15.0.
export function internalLevels(jp, cnList) {
  const jpBy = new Map(),
    jpByTitle = new Map();
  for (const [title, artist, type, charts] of jp?.songs || []) {
    jpBy.set(key(title) + '\t' + key(artist) + '\t' + type, charts);
    const k = key(title) + '\t' + type;
    jpByTitle.set(k, jpByTitle.has(k) ? null : charts); // null: two songs share the title
  }
  const cnBy = new Map(cnList.map((s) => [key(s.title) + '\t' + s.type, s]));
  return (song, prefix, type, cnType) => {
    const j =
      jpBy.get(key(song.title) + '\t' + key(song.artist) + '\t' + type) ||
      jpByTitle.get(key(song.title) + '\t' + type);
    const c = cnBy.get(key(song.title) + '\t' + cnType);
    return DIFFS.map(([, , suffix], i) => {
      const shown = song[prefix + suffix] || '';
      if (!shown) return null;
      if (j?.[i] && j[i][0] === shown && j[i][1] !== null) return j[i][1];
      if (c && c.level[i] === shown) return c.ds[i];
      return levelValue(shown) >= 15 ? 15 : null;
    });
  };
}

// Romaji search. SEGA's sort readings use only the 46 plain katakana: no voicing
// marks (ド→ト), no small kana (ッ→ツ, ャ→ヤ) and no ー (ドーナツ→トオナツ). So both
// the query and the reading are reduced to one loose spelling before comparing.
export const KANA = {
  ア: 'a',
  イ: 'i',
  ウ: 'u',
  エ: 'e',
  オ: 'o',
  カ: 'ka',
  キ: 'ki',
  ク: 'ku',
  ケ: 'ke',
  コ: 'ko',
  サ: 'sa',
  シ: 'shi',
  ス: 'su',
  セ: 'se',
  ソ: 'so',
  タ: 'ta',
  チ: 'chi',
  ツ: 'tsu',
  テ: 'te',
  ト: 'to',
  ナ: 'na',
  ニ: 'ni',
  ヌ: 'nu',
  ネ: 'ne',
  ノ: 'no',
  ハ: 'ha',
  ヒ: 'hi',
  フ: 'fu',
  ヘ: 'he',
  ホ: 'ho',
  マ: 'ma',
  ミ: 'mi',
  ム: 'mu',
  メ: 'me',
  モ: 'mo',
  ヤ: 'ya',
  ユ: 'yu',
  ヨ: 'yo',
  ラ: 'ra',
  リ: 'ri',
  ル: 'ru',
  レ: 're',
  ロ: 'ro',
  ワ: 'wa',
  ヰ: 'i',
  ヱ: 'e',
  ヲ: 'wo',
  ン: 'n',
  ガ: 'ga',
  ギ: 'gi',
  グ: 'gu',
  ゲ: 'ge',
  ゴ: 'go',
  ザ: 'za',
  ジ: 'ji',
  ズ: 'zu',
  ゼ: 'ze',
  ゾ: 'zo',
  ダ: 'da',
  ヂ: 'ji',
  ヅ: 'zu',
  デ: 'de',
  ド: 'do',
  バ: 'ba',
  ビ: 'bi',
  ブ: 'bu',
  ベ: 'be',
  ボ: 'bo',
  パ: 'pa',
  ピ: 'pi',
  プ: 'pu',
  ペ: 'pe',
  ポ: 'po',
  ヴ: 'vu',
  ァ: 'a',
  ィ: 'i',
  ゥ: 'u',
  ェ: 'e',
  ォ: 'o',
  ャ: 'ya',
  ュ: 'yu',
  ョ: 'yo',
  ッ: 'tsu',
  ヮ: 'wa',
};
export function kanaToRomaji(text) {
  let out = '';
  for (const ch of text.normalize('NFKC')) {
    const code = ch.codePointAt(0);
    const kata = code >= 0x3041 && code <= 0x3096 ? String.fromCodePoint(code + 0x60) : ch; // hiragana → katakana
    if (kata === 'ー') out += out.match(/[aeiou]$/)?.[0] ?? '';
    else out += KANA[kata] ?? kata;
  }
  return out;
}
// dropSmallTsu: also treat ツ before a consonant as a small ッ (ケツト = ketto).
export function looseRomaji(text, dropSmallTsu = false) {
  let s = text
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .replace(/m(?=[bmp])/g, 'n')
    .replace(/tch/g, 'tty')
    .replace(/shi/g, 'si')
    .replace(/sh/g, 'sy')
    .replace(/chi/g, 'ti')
    .replace(/ch/g, 'ty')
    .replace(/tsu/g, 'tu')
    .replace(/ji/g, 'zi')
    .replace(/j/g, 'zy')
    .replace(/dzu|du/g, 'zu')
    .replace(/di/g, 'zi')
    .replace(/wo/g, 'o')
    .replace(/w(?=[ie])/g, 'u')
    .replace(/fu/g, 'hu')
    .replace(/hu(?=[aeio])/g, 'h')
    .replace(/f/g, 'h')
    .replace(/v/g, 'b')
    .replace(/l/g, 'r')
    .replace(/[cq]/g, 'k')
    .replace(/([^aeiou])iy/g, '$1y')
    .replace(/([^aeiou])ie/g, '$1ye') // シヤ = sya = sha, シエ = sye = je
    .replace(/g/g, 'k')
    .replace(/z/g, 's')
    .replace(/d/g, 't')
    .replace(/[bp]/g, 'h'); // no voicing marks
  if (dropSmallTsu) s = s.replace(/tu(?=[ksth])/g, ''); // っ only comes before k, s, t, p (p → h above)
  return s
    .replace(/(.)\1+/g, '$1')
    .replace(/ou/g, 'o')
    .replace(/ei/g, 'e'); // long vowels, double consonants
}
// What romaji searches match: each text (the title's reading, the artist) in both
// spellings, kept apart so a query can't run from one into the next. Artists have no
// reading in the data, but their kana converts as it is (かめりあ = kameria) and kanji drop out.
export function romajiKeys(...texts) {
  return texts.flatMap((text) => [true, false].map((drop) => looseRomaji(kanaToRomaji(text), drop))).join('|');
}
// Only for queries in romaji or kana; anything with kanji is left to the plain search.
export const ROMAJI_QUERY = /^[\p{Script=Hiragana}\p{Script=Katakana}ーa-z0-9\s'’-]+$/iu;
export function romajiQuery(query) {
  return ROMAJI_QUERY.test(query) ? looseRomaji(kanaToRomaji(query)) : '';
}

// SEGA's sort reading (title_kana), when it tells you something the title doesn't: how to
// read kanji (系ぎて → ツナキテ), a Latin word in katakana (ヒミツCULT → ヒミツカルト) or a
// title of symbols ([X] → INFINITY). Otherwise it is only the title respelled the way SEGA
// sorts it, which is left out: capitals without symbols, one katakana spelling without voicing
// marks, small kana or ー (みんなのマイマイマー → ミンナノマイマイマア), a number to tell
// same-sorting titles apart (LINK1), or the start of the title (DADDYMULK).
const SMALL_KANA = { ァ: 'ア', ィ: 'イ', ゥ: 'ウ', ェ: 'エ', ォ: 'オ', ッ: 'ツ', ャ: 'ヤ', ュ: 'ユ', ョ: 'ヨ', ヮ: 'ワ', ヵ: 'カ', ヶ: 'ケ' };
const VOWEL_KANA = { a: 'ア', i: 'イ', u: 'ウ', e: 'エ', o: 'オ' };
function segaSpelling(title) {
  let out = '';
  for (let ch of title.normalize('NFKC').toUpperCase()) {
    const code = ch.codePointAt(0);
    if (code >= 0x3041 && code <= 0x3096) ch = String.fromCodePoint(code + 0x60); // hiragana → katakana
    ch = ch.normalize('NFD').replace(/[\u3099\u309A]/g, ''); // ガ → カ, パ → ハ
    ch = SMALL_KANA[ch] ?? ch;
    if (ch === 'ー') ch = VOWEL_KANA[kanaToRomaji(out.slice(-1)).slice(-1)] ?? ''; // ヒー → ヒイ
    out += ch;
  }
  return out.replace(/[^\p{L}\p{N}]/gu, '');
}
const JAPANESE = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;
export function readingToShow(title, kana) {
  if (!kana || /^\d+$/.test(kana)) return ''; // 999999: a placeholder
  const reading = kana.replace(/(?<=\D)\d$/, ''); // LINK1, LINK2
  if (!/\p{Script=Han}/u.test(title)) {
    const spelled = segaSpelling(title);
    if (spelled.startsWith(reading)) return '';
    if (looseRomaji(kanaToRomaji(title)) === looseRomaji(kanaToRomaji(reading))) return '';
  }
  if (JAPANESE.test(title) || JAPANESE.test(reading)) return kana;
  // A Latin reading: only for a title that is mostly symbols ([X] → INFINITY, I ♥ → ILOVE).
  const letters = (s) => (s.match(/[A-Za-z]/g) || []).length;
  return letters(title) < letters(reading) / 2 ? kana : '';
}

// Pinned title row: keep --head-h set to its height, so the filter bar can pin below it.
export function trackHeaderHeight() {
  const header = document.querySelector('header');
  new ResizeObserver(() =>
    document.documentElement.style.setProperty('--head-h', header.offsetHeight + 'px'),
  ).observe(header);
}
