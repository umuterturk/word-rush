import { describe, it, expect } from 'vitest';
import { createSeededRng } from '../seededRng';
import { fillGrid, pickTargetWord, buildLetterFreqMap, calculateWordDuration, calculateWordLetterScarcity, letterFrequencyMultiplier, pityTimeMultiplier, findHintCellId, refillEmptySlots, getPlayerWordDuration, doubleBonusStreakTimeMultiplier, doubleBonusStreakScoreMultiplier, getMultiplayerScoreMultiplier, formatDoubleBonusMultiplierLabel, computeWordPoints, wordTimerScoreMultiplier, buildVictoryAlphabetGrid, updateSoloAdaptiveMultiplier, soloAdaptiveStepFactor } from '../gridUtils';
import { GRID_COLS, GRID_ROWS, DEFAULT_GRID, SECONDS_PER_LETTER, WARMUP_BONUS_MS, DOUBLE_BONUS_SCORE_MULTIPLIER, SOLO_ADAPT_STEP_FAST, SOLO_ADAPT_STEP_SLOW, SOLO_ADAPTIVE_MIN, SOLO_ADAPTIVE_MAX } from '../constants';
import { createInitialPlayerState } from '../gameReducer';

describe('fillGrid', () => {
  it('creates exactly GRID_COLS columns', () => {
    const rng = createSeededRng('test');
    const { columns } = fillGrid(rng);
    expect(columns).toHaveLength(GRID_COLS);
  });

  it('returns word pool and columns', () => {
    const rng = createSeededRng('pool');
    const result = fillGrid(rng);
    expect(result.columns).toBeDefined();
    expect(result.wordPool).toBeDefined();
    expect(Array.isArray(result.wordPool)).toBe(true);
    expect(result.wordPool.length).toBeGreaterThan(0);
  });

  it('fills the board exactly from the word pool with no orphan letters', () => {
    const rng = createSeededRng('strategic');
    const { columns, wordPool } = fillGrid(rng);

    const targetCells = GRID_COLS * GRID_ROWS;
    const totalCells = columns.reduce((sum, col) => sum + col.length, 0);
    const poolLetters = wordPool.join('');
    const boardLetters = columns.flat().map(c => c.letter).join('');

    expect(totalCells).toBe(targetCells);
    expect(poolLetters.length).toBe(targetCells);
    expect([...poolLetters].sort().join('')).toBe([...boardLetters].sort().join(''));
  });

  it('word pool sums to board size across many seeds', () => {
    const targetCells = GRID_COLS * GRID_ROWS;
    for (let i = 0; i < 200; i++) {
      const { columns, wordPool } = fillGrid(createSeededRng(`fill-${i}`));
      const poolSum = wordPool.reduce((sum, w) => sum + w.length, 0);
      const boardCells = columns.reduce((sum, col) => sum + col.length, 0);
      expect(poolSum).toBe(targetCells);
      expect(boardCells).toBe(targetCells);
    }
  });

  it('all cell IDs are unique', () => {
    const rng = createSeededRng('unique');
    const { columns } = fillGrid(rng);
    const ids = columns.flat().map(c => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('all cells have lowercase Turkish letters', () => {
    const rng = createSeededRng('letters');
    const { columns } = fillGrid(rng);
    
    for (const col of columns) {
      for (const cell of col) {
        expect(cell.letter).toMatch(/^[a-zçğıöşü]$/);
        expect(Array.from(cell.letter)).toHaveLength(1);
      }
    }
  });

  it('is deterministic for same seed', () => {
    const result1 = fillGrid(createSeededRng('same'));
    const result2 = fillGrid(createSeededRng('same'));
    
    expect(result1.columns.flat().map(c => c.letter).join('')).toBe(
      result2.columns.flat().map(c => c.letter).join('')
    );
    expect(result1.wordPool).toEqual(result2.wordPool);
  });

  it('uses each word at most once in the initial word pool', () => {
    for (let i = 0; i < 200; i++) {
      const { wordPool } = fillGrid(createSeededRng(`unique-fill-${i}`));
      expect(new Set(wordPool).size).toBe(wordPool.length);
    }
  });
});

describe('buildVictoryAlphabetGrid', () => {
  it('fills the board with the alphabet in reading order', () => {
    const { columns } = buildVictoryAlphabetGrid('tr');
    const totalCells = columns.reduce((sum, col) => sum + col.length, 0);
    expect(totalCells).toBe(GRID_COLS * GRID_ROWS);

    const letterAt = (col: number, rowFromTop: number) => {
      const rowFromBottom = GRID_ROWS - 1 - rowFromTop;
      return columns[col][rowFromBottom].letter;
    };

    expect(letterAt(0, 0)).toBe('a');
    expect(letterAt(4, 0)).toBe('d');
    expect(letterAt(0, 1)).toBe('e');
    expect(letterAt(4, 5)).toBe('a');
  });

  it('uses the English alphabet when requested', () => {
    const { columns } = buildVictoryAlphabetGrid('en');
    const rowFromBottom = GRID_ROWS - 1;
    expect(columns[0][rowFromBottom].letter).toBe('a');
    expect(columns[4][rowFromBottom].letter).toBe('e');
    expect(columns[0][rowFromBottom - 1].letter).toBe('f');
  });
});

describe('refillEmptySlots', () => {
  it('fills every empty slot on an otherwise empty board', () => {
    const columns = Array.from({ length: GRID_COLS }, () => [] as { id: string; letter: string }[]);
    const result = refillEmptySlots(createSeededRng('refill-empty'), columns, 'test');
    expect(result).not.toBeNull();
    if (!result) return;

    const totalCells = result.columns.reduce((sum, col) => sum + col.length, 0);
    expect(totalCells).toBe(GRID_COLS * GRID_ROWS);
    const poolLetters = result.words.join('');
    const boardLetters = result.columns.flat().map(c => c.letter).join('');
    expect(poolLetters.length).toBe(GRID_COLS * GRID_ROWS);
    expect([...poolLetters].sort().join('')).toBe([...boardLetters].sort().join(''));
  });

  it('fills all gaps after partial removal', () => {
    const columns = [
      [{ id: 'a', letter: 'a' }],
      [{ id: 'b', letter: 'b' }, { id: 'c', letter: 'c' }],
      [],
      [],
      [],
    ];
    const before = columns.reduce((sum, col) => sum + col.length, 0);
    const emptyBefore = GRID_COLS * GRID_ROWS - before;
    const result = refillEmptySlots(createSeededRng('refill-partial'), columns, 'test', 'tr', new Set(), DEFAULT_GRID);
    expect(result).not.toBeNull();
    if (!result) return;

    const after = result.columns.reduce((sum, col) => sum + col.length, 0);
    expect(after).toBe(GRID_COLS * GRID_ROWS);
    expect(result.words.join('').length).toBe(emptyBefore);
  });

  it('keeps the board full across many simulated word finds', () => {
    for (let seed = 0; seed < 20; seed++) {
      const rng = createSeededRng(`sim-${seed}`);
      let { columns, wordPool } = fillGrid(rng);
      const usedWords = [...wordPool];
      let wordsCompleted = 0;

      for (let round = 0; round < 12; round++) {
        const target = pickTargetWord(
          createSeededRng(`pick-${seed}-${round}`),
          columns,
          wordPool,
        );
        if (!target) break;

        const ids: string[] = [];
        const used = new Set<string>();
        for (const ch of target) {
          let found = false;
          for (const col of columns) {
            for (const cell of col) {
              if (cell.letter === ch && !used.has(cell.id)) {
                ids.push(cell.id);
                used.add(cell.id);
                found = true;
                break;
              }
            }
            if (found) break;
          }
        }
        expect(ids).toHaveLength(target.length);

        const clearSet = new Set(ids);
        columns = columns.map(col => col.filter(c => !clearSet.has(c.id)));
        wordPool = wordPool.filter(w => w !== target);
        wordsCompleted++;

        const refill = refillEmptySlots(
          createSeededRng(`refill-${seed}-${wordsCompleted}`),
          columns,
          `inj${wordsCompleted}`,
          'tr',
          new Set(usedWords),
        );
        expect(refill).not.toBeNull();
        if (!refill) break;
        columns = refill.columns;
        wordPool.push(...refill.words);
        usedWords.push(...refill.words);
        expect(new Set(usedWords).size).toBe(usedWords.length);

        const totalCells = columns.reduce((sum, col) => sum + col.length, 0);
        expect(totalCells).toBe(GRID_COLS * GRID_ROWS);
      }
    }
  });

  it('does not reuse words already seen in the match', () => {
    const columns = Array.from({ length: GRID_COLS }, () => [] as { id: string; letter: string }[]);
    const excludeWords = new Set(['elma', 'armut']);
    const result = refillEmptySlots(createSeededRng('refill-unique'), columns, 'test', 'tr', excludeWords);
    expect(result).not.toBeNull();
    if (!result) return;

    for (const word of result.words) {
      expect(excludeWords.has(word)).toBe(false);
    }
    expect(new Set(result.words).size).toBe(result.words.length);
  });

  it('returns null when there is not enough room for a word', () => {
    const colHeight = GRID_ROWS;
    const columns = Array.from({ length: GRID_COLS }, (_, col) =>
      Array.from({ length: colHeight }, (_, row) => ({ id: `c${col}r${row}`, letter: 'a' })),
    );
    const result = refillEmptySlots(createSeededRng('refill-full'), columns, 'test');
    expect(result).toBeNull();
  });
});

describe('buildLetterFreqMap', () => {
  it('counts letters correctly', () => {
    const columns = [
      [{ id: 'a', letter: 'a' }, { id: 'b', letter: 'a' }],
      [{ id: 'c', letter: 'b' }],
    ];
    const freq = buildLetterFreqMap(columns);
    expect(freq.get('a')).toBe(2);
    expect(freq.get('b')).toBe(1);
  });

  it('returns undefined for missing letters', () => {
    const freq = buildLetterFreqMap([]);
    expect(freq.get('z')).toBeUndefined();
  });
});

describe('pickTargetWord', () => {
  it('returns a word from the word pool that can be spelled', () => {
    const rng = createSeededRng('pick-test');
    const { columns, wordPool } = fillGrid(createSeededRng('pick-test-grid'));
    const word = pickTargetWord(rng, columns, wordPool);
    expect(word).not.toBeNull();

    if (word) {
      // Word should be in the pool
      expect(wordPool).toContain(word);
      
      // Word should be spellable from grid
      const freq = buildLetterFreqMap(columns);
      const needed = new Map<string, number>();
      for (const ch of word) needed.set(ch, (needed.get(ch) ?? 0) + 1);
      for (const [ch, count] of needed) {
        expect((freq.get(ch) ?? 0)).toBeGreaterThanOrEqual(count);
      }
    }
  });

  it('returns null for an empty grid', () => {
    const rng = createSeededRng('empty');
    const word = pickTargetWord(rng, [], []);
    expect(word).toBeNull();
  });

  it('is deterministic for the same rng state', () => {
    const { columns, wordPool } = fillGrid(createSeededRng('same-grid'));
    const a = pickTargetWord(createSeededRng('same-rng'), columns, wordPool);
    const b = pickTargetWord(createSeededRng('same-rng'), columns, wordPool);
    expect(a).toBe(b);
  });
  
  it('only returns words from the word pool', () => {
    const { columns, wordPool } = fillGrid(createSeededRng('pool-test'));
    const rng = createSeededRng('pick');
    
    for (let i = 0; i < 10; i++) {
      const word = pickTargetWord(rng, columns, wordPool);
      if (word) {
        expect(wordPool).toContain(word);
      }
    }
  });

  it('picks uniformly among equally spellable words', () => {
    const columns = [[
      { id: 'a', letter: 'a' },
      { id: 'b', letter: 'b' },
      { id: 'c', letter: 'c' },
      { id: 'd', letter: 'd' },
      { id: 'e', letter: 'e' },
    ]];
    const wordPool = ['abc', 'abcd', 'abcde'];
    const counts = { abc: 0, abcd: 0, abcde: 0 };

    for (let i = 0; i < 3000; i++) {
      const word = pickTargetWord(createSeededRng(`uniform-${i}`), columns, wordPool);
      if (word) counts[word as keyof typeof counts]++;
    }

    for (const count of Object.values(counts)) {
      expect(count).toBeGreaterThan(700);
      expect(count).toBeLessThan(1300);
    }
  });
});

describe('calculateWordDuration', () => {
  /** Past the last warm-up slot so duration math is not offset by bonus ms. */
  const pastWarmup = WARMUP_BONUS_MS.length;

  function fullBoardColumns() {
    const letters = 'abcde'.repeat(Math.ceil((GRID_COLS * GRID_ROWS) / 5)).slice(0, GRID_COLS * GRID_ROWS);
    const columns = Array.from({ length: GRID_COLS }, () => [] as { id: string; letter: string }[]);
    letters.split('').forEach((letter, i) => {
      columns[i % GRID_COLS].push({ id: String(i), letter });
    });
    return columns;
  }

  it('gives ~12s on full board when letter scarcity is neutral', () => {
    const columns = fullBoardColumns();
    const word = 'abcde';
    const duration = calculateWordDuration(word, columns, SECONDS_PER_LETTER, 0, true, pastWarmup);
    const boardDensity = 1;
    const expected =
      word.length *
      SECONDS_PER_LETTER *
      (1.0 + 1.2 * boardDensity) *
      letterFrequencyMultiplier(calculateWordLetterScarcity(word, columns)) *
      1000;
    expect(duration).toBeCloseTo(expected, 0);
    expect(duration).toBeLessThan(12_000);
    expect(duration).toBeGreaterThan(10_000);
  });

  it('uses baseline density on an empty board with a min-duration floor', () => {
    const emptyColumns = Array.from({ length: GRID_COLS }, () => []);
    const word = 'abcde';
    const duration = calculateWordDuration(word, emptyColumns, SECONDS_PER_LETTER, 0, true, pastWarmup);
    const calculated =
      word.length *
      SECONDS_PER_LETTER *
      (1.0 + 1.2 * 0) *
      letterFrequencyMultiplier(calculateWordLetterScarcity(word, emptyColumns)) *
      1000;
    const minDuration = word.length * 0.8 * SECONDS_PER_LETTER * 1000;
    expect(duration).toBeCloseTo(Math.max(calculated, minDuration), 0);
  });

  it('adds time when word letters are scarce on the board', () => {
    const columns = [[
      { id: '1', letter: 'a' },
      { id: '2', letter: 'a' },
      { id: '3', letter: 'a' },
      { id: '4', letter: 'b' },
      { id: '5', letter: 'c' },
    ]];
    const scarce = calculateWordDuration('abc', columns, SECONDS_PER_LETTER, 0, true, pastWarmup);
    const abundant = calculateWordDuration('aaa', columns, SECONDS_PER_LETTER, 0, true, pastWarmup);
    expect(scarce).toBeGreaterThan(abundant);
  });

  it('never drops below 0.8× word length', () => {
    const cases = [
      { word: 'aaa', columns: [[{ id: '1', letter: 'a' }]] },
      { word: 'abcde', columns: fullBoardColumns() },
    ];
    for (const { word, columns } of cases) {
      const duration = calculateWordDuration(word, columns, SECONDS_PER_LETTER, 0, true, pastWarmup);
      const minDuration = word.length * 0.8 * SECONDS_PER_LETTER * 1000;
      expect(duration).toBeGreaterThanOrEqual(minDuration);
    }
  });

  it('adds extra time for pity after auto-skips', () => {
    const columns = fullBoardColumns();
    const base = calculateWordDuration('abcde', columns, SECONDS_PER_LETTER, 0, true, pastWarmup);
    const withPity = calculateWordDuration('abcde', columns, SECONDS_PER_LETTER, 2, true, pastWarmup);
    expect(withPity).toBeCloseTo(base * pityTimeMultiplier(2), 0);
    expect(withPity).toBeGreaterThan(base);
  });

  it('excludes pity from scoring baseline', () => {
    const columns = fullBoardColumns();
    const baseline = calculateWordDuration('abcde', columns, SECONDS_PER_LETTER, 0, false, pastWarmup);
    const withPityTimer = calculateWordDuration('abcde', columns, SECONDS_PER_LETTER, 3, true, pastWarmup);
    expect(baseline).toBe(calculateWordDuration('abcde', columns, SECONDS_PER_LETTER, 0, true, pastWarmup));
    expect(withPityTimer).toBeGreaterThan(baseline);
  });

  it('adds warm-up bonus for early words (timer only)', () => {
    const columns = fullBoardColumns();
    const base = calculateWordDuration('abcde', columns, SECONDS_PER_LETTER, 0, false, 0);
    for (let i = 0; i < WARMUP_BONUS_MS.length; i++) {
      expect(calculateWordDuration('abcde', columns, SECONDS_PER_LETTER, 0, true, i)).toBe(
        base + WARMUP_BONUS_MS[i],
      );
    }
    expect(calculateWordDuration('abcde', columns, SECONDS_PER_LETTER, 0, true, pastWarmup)).toBe(base);
    expect(calculateWordDuration('abcde', columns, SECONDS_PER_LETTER, 0, false, 0)).toBe(base);
  });

  it('applies solo difficulty time multiplier when pity is enabled', () => {
    const columns = fullBoardColumns();
    const base = calculateWordDuration('abcde', columns, SECONDS_PER_LETTER, 0, true, pastWarmup);
    expect(calculateWordDuration('abcde', columns, SECONDS_PER_LETTER, 0, true, pastWarmup, 2)).toBeCloseTo(base * 2, 0);
    expect(calculateWordDuration('abcde', columns, SECONDS_PER_LETTER, 0, true, pastWarmup, 4)).toBeCloseTo(base * 4, 0);
    expect(calculateWordDuration('abcde', columns, SECONDS_PER_LETTER, 0, false, pastWarmup, 4)).toBe(base);
  });
});

describe('2× mode streak', () => {
  it('compounds streak multipliers', () => {
    expect(doubleBonusStreakTimeMultiplier(0)).toBe(1);
    expect(doubleBonusStreakTimeMultiplier(1)).toBeCloseTo(0.9);
    expect(doubleBonusStreakTimeMultiplier(2)).toBeCloseTo(0.81);
    expect(doubleBonusStreakScoreMultiplier(2)).toBeCloseTo(1.21);
  });

  it('shortens timer compounding with 2× streak', () => {
    const { columns } = fillGrid(createSeededRng('streak-timer'));
    const player = {
      ...createInitialPlayerState(),
      columns,
      targetWord: 'abcde',
      doubleBonusActive: true,
      doubleBonusStreak: 2,
    };
    const base = getPlayerWordDuration(
      { ...player, doubleBonusStreak: 0 },
      'multiplayer',
    );
    const streaked = getPlayerWordDuration(player, 'multiplayer');
    expect(streaked).toBeCloseTo(base * 0.81, 0);
  });

  it('does not shorten timer without 2× active', () => {
    const { columns } = fillGrid(createSeededRng('streak-off'));
    const player = {
      ...createInitialPlayerState(),
      columns,
      targetWord: 'abcde',
      doubleBonusStreak: 3,
    };
    const normal = getPlayerWordDuration(player, 'multiplayer');
    const withoutStreak = getPlayerWordDuration(
      { ...player, doubleBonusStreak: 0 },
      'multiplayer',
    );
    expect(normal).toBe(withoutStreak);
  });

  it('returns 1× score without 2× active', () => {
    const player = {
      ...createInitialPlayerState(),
      doubleBonusStreak: 3,
    };
    expect(getMultiplayerScoreMultiplier(player)).toBe(1);
  });

  it('stacks 2× base multiplier on top of streak', () => {
    const player = {
      ...createInitialPlayerState(),
      doubleBonusStreak: 2,
      doubleBonusActive: true,
    };
    expect(getMultiplayerScoreMultiplier(player)).toBeCloseTo(1.21 * DOUBLE_BONUS_SCORE_MULTIPLIER);
  });

  it('formats active 2× multiplier labels to one decimal', () => {
    expect(formatDoubleBonusMultiplierLabel(0)).toBe('2.0×');
    expect(formatDoubleBonusMultiplierLabel(1)).toBe('2.2×');
    expect(formatDoubleBonusMultiplierLabel(2)).toBe('2.4×');
  });
});

describe('findHintCellId', () => {
  it('returns an unselected cell matching the next target letter', () => {
    const columns = [
      [{ id: 'a1', letter: 'b' }, { id: 'a2', letter: 'a' }],
      [{ id: 'b1', letter: 'l' }],
    ];
    const hintId = findHintCellId(columns, 'bal', []);
    expect(hintId).toBe('a1');
  });

  it('skips already selected cells', () => {
    const columns = [[{ id: 'a1', letter: 'b' }], [{ id: 'b1', letter: 'a' }]];
    const hintId = findHintCellId(columns, 'ba', ['a1']);
    expect(hintId).toBe('b1');
  });
});

describe('computeWordPoints', () => {
  function scoreInput(
    word: string,
    submittedAt: number,
    opts: {
      matchMode?: 'solo' | 'multiplayer';
      soloDifficulty?: 'easy' | 'normal' | 'hard';
      doubleActive?: boolean;
      wordStartedAt?: number;
    } = {},
  ) {
    const { columns, wordPool } = fillGrid(createSeededRng('score-test'));
    const player = {
      ...createInitialPlayerState(),
      columns,
      wordPool,
      targetWord: word,
      wordStartedAt: opts.wordStartedAt ?? 1000,
      doubleBonusActive: opts.doubleActive ?? false,
    };
    return {
      word,
      columns,
      submittedAt,
      wordStartedAt: player.wordStartedAt,
      matchMode: opts.matchMode ?? 'solo',
      player,
      soloDifficulty: opts.soloDifficulty ?? 'hard',
      grid: DEFAULT_GRID,
    };
  }

  it('awards more points for faster completion', () => {
    const started = 1000;
    const input = scoreInput('bal', started, { wordStartedAt: started });
    const allowed = getPlayerWordDuration(input.player, input.matchMode, 'gameplay', DEFAULT_GRID);
    const fast = computeWordPoints({ ...input, submittedAt: started + allowed * 0.1 }).timerMultiplier;
    const slow = computeWordPoints({ ...input, submittedAt: started + allowed * 0.85 }).timerMultiplier;
    expect(fast).toBeGreaterThan(slow);
  });

  it('scores solo words on a fixed difficulty baseline regardless of selected mode', () => {
    const started = 1000;
    const submitted = started + 500;
    const easy = computeWordPoints(
      scoreInput('bal', submitted, { soloDifficulty: 'easy', wordStartedAt: started }),
    ).timerMultiplier;
    const hard = computeWordPoints(
      scoreInput('bal', submitted, { soloDifficulty: 'hard', wordStartedAt: started }),
    ).timerMultiplier;
    expect(easy).toBe(hard);
  });

  it('awards more for scarce letters on the board', () => {
    const word = 'balon';
    const abundantColumns = [
      [
        { id: 'a1', letter: 'b' },
        { id: 'a2', letter: 'a' },
        { id: 'a3', letter: 'l' },
        { id: 'a4', letter: 'o' },
        { id: 'a5', letter: 'n' },
      ],
      [
        { id: 'b1', letter: 'b' },
        { id: 'b2', letter: 'a' },
        { id: 'b3', letter: 'l' },
        { id: 'b4', letter: 'o' },
        { id: 'b5', letter: 'n' },
      ],
    ];
    const scarceColumns = [
      [{ id: 'a1', letter: 'b' }],
      [{ id: 'b1', letter: 'a' }],
      [{ id: 'c1', letter: 'l' }],
      [{ id: 'd1', letter: 'o' }],
      [{ id: 'e1', letter: 'n' }],
    ];
    const player = { ...createInitialPlayerState(), targetWord: word, wordStartedAt: 1000 };
    const abundant = computeWordPoints({
      word,
      columns: abundantColumns,
      submittedAt: 2000,
      wordStartedAt: 1000,
      matchMode: 'solo',
      player: { ...player, columns: abundantColumns },
      soloDifficulty: 'hard',
      grid: DEFAULT_GRID,
    });
    const scarce = computeWordPoints({
      word,
      columns: scarceColumns,
      submittedAt: 2000,
      wordStartedAt: 1000,
      matchMode: 'solo',
      player: { ...player, columns: scarceColumns },
      soloDifficulty: 'hard',
      grid: DEFAULT_GRID,
    });
    expect(scarce.scarcityMultiplier).toBeGreaterThan(abundant.scarcityMultiplier);
    expect(scarce.total).toBeGreaterThan(abundant.total);
  });

  it('awards more points under 2× via a tighter timer', () => {
    const started = 1000;
    const submitted = started + 100;
    const base = computeWordPoints(scoreInput('bal', submitted, { wordStartedAt: started })).timerMultiplier;
    const withDouble = computeWordPoints(
      scoreInput('bal', submitted, { wordStartedAt: started, doubleActive: true }),
    ).timerMultiplier;
    expect(withDouble).toBeGreaterThan(base);
  });

  it('matches multiplayer normal timer pressure for solo scoring', () => {
    const mp = computeWordPoints(scoreInput('bal', 2000, { matchMode: 'multiplayer' })).timerMultiplier;
    const soloHard = computeWordPoints(scoreInput('bal', 2000, { matchMode: 'solo', soloDifficulty: 'hard' })).timerMultiplier;
    expect(soloHard).toBe(mp);
  });

  it('always returns whole-number totals', () => {
    const { total } = computeWordPoints(scoreInput('bal', 2500));
    expect(Number.isInteger(total)).toBe(true);
  });
});

describe('wordTimerScoreMultiplier', () => {
  it('scores less when more time is allotted', () => {
    const tight = wordTimerScoreMultiplier(10_000, 5_000);
    const loose = wordTimerScoreMultiplier(40_000, 5_000);
    expect(tight).toBeGreaterThan(loose);
  });

  it('scores less when more time is spent solving', () => {
    const fast = wordTimerScoreMultiplier(20_000, 2_000);
    const slow = wordTimerScoreMultiplier(20_000, 18_000);
    expect(fast).toBeGreaterThan(slow);
  });

  it('uses 60s as the maximum reference for allotted time', () => {
    const atCap = wordTimerScoreMultiplier(60_000, 10_000);
    const aboveCap = wordTimerScoreMultiplier(90_000, 10_000);
    expect(atCap).toBe(aboveCap);
  });

  it('scores speed against the 60s reference, not allotted time', () => {
    const elapsed = 5_000;
    const hardWith2x = wordTimerScoreMultiplier(7_500, elapsed);
    const easyWith2x = wordTimerScoreMultiplier(30_000, elapsed);
    expect(hardWith2x).toBeGreaterThan(easyWith2x);
  });

  it('doubles timer score when allotted time is halved', () => {
    const elapsed = 5_000;
    const full = wordTimerScoreMultiplier(60_000, elapsed);
    const half = wordTimerScoreMultiplier(30_000, elapsed);
    expect(half / full).toBeCloseTo(2, 5);
  });

  it('keeps climbing as clocks get tighter', () => {
    const elapsed = 5_000;
    const at30 = wordTimerScoreMultiplier(30_000, elapsed);
    const at15 = wordTimerScoreMultiplier(15_000, elapsed);
    const at7_5 = wordTimerScoreMultiplier(7_500, elapsed);
    expect(at15).toBeGreaterThan(at30);
    expect(at7_5).toBeGreaterThan(at15);
  });

  it('targets 10 pts on hard and 20 pts on hard 2× for a 4-letter word at 5s', () => {
    const elapsed = 5_000;
    const hard = wordTimerScoreMultiplier(15_000, elapsed);
    const hardWith2x = wordTimerScoreMultiplier(7_500, elapsed);
    expect(Math.round(2 * hard)).toBe(10);
    expect(Math.round(2 * hardWith2x)).toBe(20);
    expect(hardWith2x / hard).toBeCloseTo(2, 5);
  });
});

describe('solo adaptive difficulty', () => {
  it('applies −50% step for 0–10% time used', () => {
    expect(soloAdaptiveStepFactor(0)).toBe(SOLO_ADAPT_STEP_FAST);
    expect(soloAdaptiveStepFactor(0.05)).toBe(SOLO_ADAPT_STEP_FAST);
    expect(soloAdaptiveStepFactor(0.1)).toBe(SOLO_ADAPT_STEP_FAST);
    expect(updateSoloAdaptiveMultiplier(1, 500, 10_000, 'success')).toBe(SOLO_ADAPT_STEP_FAST);
  });

  it('interpolates linearly from −50% to 0% between 10% and 80% used', () => {
    expect(soloAdaptiveStepFactor(0.45)).toBeCloseTo(0.75, 5);
    expect(updateSoloAdaptiveMultiplier(1, 4_500, 10_000, 'success')).toBeCloseTo(0.75, 5);
  });

  it('keeps multiplier unchanged between 80% and 90% used', () => {
    expect(soloAdaptiveStepFactor(0.85)).toBe(1);
    expect(updateSoloAdaptiveMultiplier(0.95, 8_500, 10_000, 'success')).toBe(0.95);
  });

  it('interpolates from 0% to +20% between 90% and 100% used', () => {
    expect(soloAdaptiveStepFactor(0.95)).toBeCloseTo(1.1, 5);
    expect(soloAdaptiveStepFactor(1)).toBe(SOLO_ADAPT_STEP_SLOW);
    expect(updateSoloAdaptiveMultiplier(1, 10_000, 10_000, 'timeout')).toBe(SOLO_ADAPT_STEP_SLOW);
  });

  it('clamps adaptive multiplier within configured bounds', () => {
    expect(updateSoloAdaptiveMultiplier(SOLO_ADAPTIVE_MIN, 500, 10_000, 'success')).toBe(
      SOLO_ADAPTIVE_MIN,
    );
    expect(updateSoloAdaptiveMultiplier(SOLO_ADAPTIVE_MAX, 9_800, 10_000, 'success')).toBe(
      SOLO_ADAPTIVE_MAX,
    );
  });

  it('shortens gameplay timer but not scoring timer when adaptive is below 1', () => {
    const { columns } = fillGrid(createSeededRng('adaptive-timer'));
    const player = {
      ...createInitialPlayerState(),
      columns,
      targetWord: 'abcde',
      soloAdaptiveMultiplier: 0.8,
    };
    const gameplay = getPlayerWordDuration(player, 'solo', 'gameplay', DEFAULT_GRID);
    const scoring = getPlayerWordDuration(player, 'solo', 'scoring', DEFAULT_GRID);
    const baseline = getPlayerWordDuration(
      { ...player, soloAdaptiveMultiplier: 1 },
      'solo',
      'gameplay',
      DEFAULT_GRID,
    );
    expect(gameplay).toBeCloseTo(baseline * 0.8, 0);
    expect(scoring).toBeGreaterThan(gameplay);
  });
});
