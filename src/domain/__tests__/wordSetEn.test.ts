import { describe, it, expect, beforeAll } from 'vitest';
import { createSeededRng } from '../seededRng';
import { fillGrid } from '../gridUtils';
import { ensureWordListLoaded, getWordList } from '../wordSet';
import { MIN_WORD_LENGTH, MAX_WORD_LENGTH } from '../constants';

/**
 * Every English word can become a board target the player must spell, so the
 * list is curated for recognizability (Oxford 5000 headwords, their regular
 * inflections, and high-contextual-diversity subtitle forms) rather than taken
 * from a dictionary. These tests pin that: swapping in a raw dictionary would
 * fill grids with real words nobody can find.
 */
describe('English word list', () => {
  let words: Set<string>;

  beforeAll(async () => {
    await ensureWordListLoaded('en');
    words = new Set(getWordList('en'));
  });

  it('excludes dictionary words that no player would recognize', () => {
    // All Scrabble-legal, all absent from ordinary usage.
    for (const obscure of ['aasvogel', 'foziest', 'wabbling', 'aalii', 'aardwolf']) {
      expect(words.has(obscure)).toBe(false);
    }
  });

  it('excludes proper nouns that subtitle corpora rank highly', () => {
    // Character names are repeated constantly in subtitles, so raw frequency
    // promotes them past ordinary words. They are filtered by case ratio.
    for (const name of ['bree', 'caesar', 'deke']) {
      expect(words.has(name)).toBe(false);
    }
  });

  it('includes everyday words and their inflections', () => {
    for (const common of ['house', 'water', 'friend', 'orange', 'simple',
                          'cats', 'walked', 'carrying', 'boxes']) {
      expect(words.has(common)).toBe(true);
    }
  });

  it('keeps a usable pool at every playable word length', () => {
    const byLength = new Map<number, number>();
    for (const word of getWordList('en')) {
      byLength.set(word.length, (byLength.get(word.length) ?? 0) + 1);
    }

    for (let length = MIN_WORD_LENGTH; length <= MAX_WORD_LENGTH; length++) {
      // The grid generator draws repeatedly without replacement, so a thin
      // bucket at any length makes board generation fail or repeat itself.
      // 3-letter words are the scarcest in the Oxford list (~200), which the
      // generation stress test below confirms is still enough to fill boards.
      expect(byLength.get(length) ?? 0).toBeGreaterThan(150);
    }
  });

  it('is lowercase a-z within the playable length range', () => {
    for (const word of getWordList('en')) {
      expect(word).toMatch(/^[a-z]+$/);
      expect(word.length).toBeGreaterThanOrEqual(MIN_WORD_LENGTH);
      expect(word.length).toBeLessThanOrEqual(MAX_WORD_LENGTH);
    }
  });
});

describe('fillGrid with English', () => {
  beforeAll(async () => {
    await ensureWordListLoaded('en');
  });

  it('builds boards drawn only from the word list', () => {
    const words = new Set(getWordList('en'));

    for (const seed of ['en-1', 'en-2', 'en-3', 'en-4', 'en-5']) {
      const { wordPool } = fillGrid(createSeededRng(seed), 'en');

      expect(wordPool.length).toBeGreaterThan(0);
      for (const word of wordPool) {
        expect(words.has(word)).toBe(true);
      }
    }
  });

  it('fills the board exactly from the word pool with no orphan letters', () => {
    const { columns, wordPool } = fillGrid(createSeededRng('en-exact'), 'en');

    const boardLetters = columns.flat().map(cell => cell.letter).sort();
    const poolLetters = Array.from(wordPool.join('')).sort();

    expect(boardLetters).toEqual(poolLetters);
  });

  it('generates boards reliably across many seeds', () => {
    // The curated list is an order of magnitude smaller than a dictionary, and
    // buildWordPool needs word lengths that sum exactly to the board size before
    // it gives up. This guards against that pool being too thin for an exact fit.
    for (let seed = 0; seed < 250; seed++) {
      expect(() => fillGrid(createSeededRng(`stress-${seed}`), 'en')).not.toThrow();
    }
  });
});
