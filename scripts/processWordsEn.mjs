/**
 * Preprocesses the English word list into a compact JSON array for the game.
 *
 * Every word here can end up on a board as a target the player must spell, so
 * the bar is "a player will recognize this", not "it is in a dictionary". A raw
 * dictionary is the wrong source: a Scrabble list is mostly real-but-unfindable
 * words (aardwolf, aasvogel, foziest), and the grid generator picks uniformly at
 * random. So the list is assembled from two curated sources instead:
 *
 *  1. The Oxford 5000 headwords, plus regular inflections we generate. Oxford
 *     lists headwords only, so on its own it never yields "cats", "walked" or
 *     "carrying" — all obvious board words. Inflection is guided by each entry's
 *     part of speech so we don't form "lazying" from an adjective.
 *  2. The most contextually diverse forms in the SUBTLEX-US subtitle corpus.
 *     Subtitle data tracks how familiar a word feels better than written-corpus
 *     frequency, and already contains real inflected forms, so nothing is
 *     guessed. This roughly doubles the list.
 *
 * Both sources also supply the longer words a headword list lacks, which keeps
 * English board lengths roughly comparable to Turkish.
 *
 * Filters:
 *  - 3–8 characters (game word length range)
 *  - a–z only (no punctuation, digits, or accented characters)
 *  - Lowercased and de-duplicated
 *  - Present in safe-words-english.txt, which is used purely as a build-time
 *    filter (it never ships). It drops proper nouns (April, Monday), parsing
 *    artifacts, and terms the safe-word filter already excluded.
 *
 * Output: src/domain/wordListEn.json
 */

import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

const MIN_LENGTH = 3;
const MAX_LENGTH = 8;
const asciiAlpha = /^[a-z]+$/;

// ─── Build-time filter: the dictionary (never shipped) ───────────────────────

const raw = readFileSync(join(root, 'safe-words-english.txt'), 'utf-8');

const seen = new Set();

for (const line of raw.split('\n')) {
  const word = line.trim().toLowerCase();
  if (!word) continue;
  if (word.length < MIN_LENGTH || word.length > MAX_LENGTH) continue;
  if (!asciiAlpha.test(word)) continue;

  seen.add(word);
}

// ─── Word list: the Oxford 5000, plus regular inflections ────────────────────

const VOWELS = 'aeiou';
const isVowel = ch => VOWELS.includes(ch);

/**
 * True for a consonant-vowel-consonant ending, which doubles before a suffix
 * ("run" → "running"). The w/x/y exclusion is the standard exception: "snow"
 * gives "snowing", not "snowwing".
 */
function doublesFinalConsonant(word) {
  if (word.length < 3) return false;
  const [c1, v, c2] = [word.at(-3), word.at(-2), word.at(-1)];
  return !isVowel(c1) && isVowel(v) && !isVowel(c2) && !'wxy'.includes(c2);
}

const endsConsonantY = word => word.endsWith('y') && !isVowel(word.at(-2));

function pluralOf(word) {
  if (/[sxz]$/.test(word) || /(ch|sh)$/.test(word)) return `${word}es`;
  if (endsConsonantY(word)) return `${word.slice(0, -1)}ies`;
  return `${word}s`;
}

function pastOf(word) {
  if (word.endsWith('e')) return `${word}d`;
  if (endsConsonantY(word)) return `${word.slice(0, -1)}ied`;
  if (doublesFinalConsonant(word)) return `${word}${word.at(-1)}ed`;
  return `${word}ed`;
}

function gerundOf(word) {
  if (word.endsWith('e') && !word.endsWith('ee')) return `${word.slice(0, -1)}ing`;
  if (doublesFinalConsonant(word)) return `${word}${word.at(-1)}ing`;
  return `${word}ing`;
}

/** Regular forms for a headword, chosen by part of speech. */
function inflectionsOf(word, tags) {
  const forms = new Set();

  if (tags.has('n')) forms.add(pluralOf(word));

  if (tags.has('v')) {
    forms.add(pluralOf(word)); // third person singular shares the plural rule
    forms.add(pastOf(word));
    forms.add(gerundOf(word));
  }

  if (tags.has('adj')) {
    if (word.endsWith('e')) {
      forms.add(`${word}r`).add(`${word}st`);
    } else if (endsConsonantY(word)) {
      const stem = word.slice(0, -1);
      forms.add(`${stem}ier`).add(`${stem}iest`).add(`${stem}ily`);
    } else if (doublesFinalConsonant(word)) {
      forms.add(`${word}${word.at(-1)}er`).add(`${word}${word.at(-1)}est`);
    } else {
      forms.add(`${word}er`).add(`${word}est`);
    }
    // "simple" → "simply"; -y adjectives took the -ily branch above.
    if (word.endsWith('le')) forms.add(`${word.slice(0, -1)}y`);
    else if (!word.endsWith('y')) forms.add(`${word}ly`);
  }

  return forms;
}

const oxfordEntries = readFileSync(join(__dirname, 'oxford-5000.txt'), 'utf-8')
  .split('\n')
  .map(line => line.replace(/#.*$/, '').trim())
  .filter(Boolean)
  .map(line => {
    const [word, tags = ''] = line.split('\t');
    return { word: word.trim().toLowerCase(), tags: new Set(tags.split(',').filter(Boolean)) };
  });

const commonSeen = new Set();
const rejected = [];
let inflectedCount = 0;

/** Adds a word to the output list if the dictionary confirms it. */
function addPlaceable(word, { track = false } = {}) {
  if (word.length < MIN_LENGTH || word.length > MAX_LENGTH) return false;
  if (!asciiAlpha.test(word)) return false;
  if (commonSeen.has(word)) return false;
  if (!seen.has(word)) {
    if (track) rejected.push(word);
    return false;
  }
  commonSeen.add(word);
  return true;
}

// Headwords first, so a form that is itself a headword is never counted twice.
for (const { word } of oxfordEntries) addPlaceable(word, { track: true });
const placeableHeadwords = new Set(commonSeen);

// Only inflect words we would place anyway. Headwords too short to place are
// almost all irregular ("be", "go", "do"), and the regular rules mangle them —
// usually into a non-word the dictionary rejects, but sometimes into a real
// word that is not a form of the headword at all ("be" + "d" → "bed").
for (const { word, tags } of oxfordEntries) {
  if (!placeableHeadwords.has(word)) continue;
  for (const form of inflectionsOf(word, tags)) {
    if (addPlaceable(form)) inflectedCount++;
  }
}

// Source 2: frequent subtitle forms. Already real surface forms, so they are
// taken as-is rather than inflected.
const subtlexWords = readFileSync(join(__dirname, 'subtlex-common.txt'), 'utf-8')
  .split('\n')
  .map(line => line.replace(/#.*$/, '').trim().toLowerCase())
  .filter(Boolean);

let subtlexCount = 0;
for (const word of subtlexWords) {
  if (addPlaceable(word)) subtlexCount++;
}

const commonWords = Array.from(commonSeen).sort();

// ─── Diagnostics ─────────────────────────────────────────────────────────────

function lengthHistogram(words) {
  const byLength = {};
  for (const word of words) byLength[word.length] = (byLength[word.length] ?? 0) + 1;
  return Array.from({ length: MAX_LENGTH - MIN_LENGTH + 1 }, (_, i) => {
    const length = MIN_LENGTH + i;
    return `${length}:${byLength[length] ?? 0}`;
  }).join('  ');
}

console.log(`\nDictionary filter (build-time only): ${seen.size} words`);
console.log(`\nWord list: ${commonWords.length} words`);
console.log(
  `  ${commonWords.length - inflectedCount - subtlexCount} Oxford headwords` +
    ` + ${inflectedCount} inflected + ${subtlexCount} subtitle forms`,
);
console.log(`  ${lengthHistogram(commonWords)}`);

console.log(`\nDropped ${rejected.length} Oxford entries missing from the dictionary:`);
console.log(`  ${rejected.join(', ')}`);

// ─── Write ───────────────────────────────────────────────────────────────────

mkdirSync(join(root, 'src/domain'), { recursive: true });

const outPath = join(root, 'src/domain/wordListEn.json');
const json = JSON.stringify(commonWords);
writeFileSync(outPath, json);
console.log(`\nWritten: ${outPath} (${Math.round(json.length / 1024)} KB)`);
