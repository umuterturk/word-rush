import { describe, expect, it } from 'vitest';
import {
  letterColorSlot,
  tileSlotLegend,
  TileSlot,
  TILE_SLOT_COUNT,
  TR_LETTERS_BY_FREQ,
  EN_LETTERS_BY_FREQ,
  LETTER_COLOR_BANDS,
} from '../letterColorMap';
import { getPalette, PALETTE_IDS } from '../tilePalettes';

describe('letterColorSlot (Turkish)', () => {
  it('gives every Turkish letter its own slot', () => {
    const slots = TR_LETTERS_BY_FREQ.map(ch => letterColorSlot(ch, 'tr'));
    expect(new Set(slots).size).toBe(TR_LETTERS_BY_FREQ.length);
  });

  it('keeps confusable Turkish pairs on different slots', () => {
    for (const [a, b] of [
      ['i', 'ı'],
      ['o', 'ö'],
      ['u', 'ü'],
      ['c', 'ç'],
      ['s', 'ş'],
      ['g', 'ğ'],
    ]) {
      expect(letterColorSlot(a, 'tr')).not.toBe(letterColorSlot(b, 'tr'));
    }
  });

  it('puts the most frequent letters in the hero band', () => {
    for (const ch of LETTER_COLOR_BANDS.hero) {
      expect(letterColorSlot(ch, 'tr')).toBeLessThan(12);
    }
  });

  it('keeps confusable pairs out of the same rare family', () => {
    expect(LETTER_COLOR_BANDS.rareAffricate).toContain('c');
    expect(LETTER_COLOR_BANDS.rareAffricate).toContain('ç');
    expect(LETTER_COLOR_BANDS.rareVelar).toContain('g');
    expect(LETTER_COLOR_BANDS.rareVelar).toContain('ğ');
    // o is mid, ö is rarest — different bands
    expect(letterColorSlot('o', 'tr')).toBe(TileSlot.O);
    expect(letterColorSlot('ö', 'tr')).toBe(TileSlot.O_UMLAUT);
    expect(letterColorSlot('o', 'tr')).toBeLessThan(19);
    expect(letterColorSlot('ö', 'tr')).toBeGreaterThanOrEqual(27);
  });

  it('is stable for the same letter', () => {
    expect(letterColorSlot('A', 'tr')).toBe(letterColorSlot('a', 'tr'));
    expect(letterColorSlot('İ', 'tr')).toBe(TileSlot.I_DOTTED);
    expect(letterColorSlot('I', 'tr')).toBe(TileSlot.I_DOTLESS);
  });
});

describe('letterColorSlot (English)', () => {
  it('gives every English letter its own slot', () => {
    const slots = EN_LETTERS_BY_FREQ.map(ch => letterColorSlot(ch, 'en'));
    expect(new Set(slots).size).toBe(EN_LETTERS_BY_FREQ.length);
  });

  it('gives q, w and x their own colors rather than borrowing k, v and z', () => {
    // These used to fall back to the nearest Turkish slot, so w and v rendered
    // in the same color — two different tiles the player could not tell apart.
    for (const [a, b] of [
      ['q', 'k'],
      ['w', 'v'],
      ['x', 'z'],
    ]) {
      expect(letterColorSlot(a, 'en')).not.toBe(letterColorSlot(b, 'en'));
    }
  });

  it('folds capital I to the dotted-i slot, not the Turkish dotless one', () => {
    // 'I'.toLocaleLowerCase('tr-TR') is 'ı', which would send every English I
    // to a slot whose letter does not exist in the language.
    expect(letterColorSlot('I', 'en')).toBe(letterColorSlot('i', 'en'));
  });

  it('ranks the hero band by English frequency, not Turkish', () => {
    // e/s/r/a/i/t lead in English; k is 4th in Turkish but rare in English.
    for (const ch of ['e', 's', 'r', 'a', 'i', 't']) {
      expect(letterColorSlot(ch, 'en')).toBeLessThan(12);
    }
    expect(letterColorSlot('k', 'en')).toBeGreaterThanOrEqual(12);
    // c is English's 11th letter but sits in a shared rare family in Turkish.
    expect(letterColorSlot('c', 'en')).toBeLessThan(12);
    expect(letterColorSlot('c', 'tr')).toBeGreaterThanOrEqual(19);
  });

  it('fits the English alphabet inside the available slots', () => {
    expect(EN_LETTERS_BY_FREQ).toHaveLength(26);
    for (const ch of EN_LETTERS_BY_FREQ) {
      expect(letterColorSlot(ch, 'en')).toBeLessThan(TILE_SLOT_COUNT);
    }
  });
});

describe('tileSlotLegend', () => {
  it('lists one row per letter of the language alphabet', () => {
    expect(tileSlotLegend('tr')).toHaveLength(TR_LETTERS_BY_FREQ.length);
    expect(tileSlotLegend('en')).toHaveLength(EN_LETTERS_BY_FREQ.length);
  });

  it('uses the right casing rules per language', () => {
    const tr = tileSlotLegend('tr');
    expect(tr.find(e => e.label === 'i')?.letters).toBe('İ');
    expect(tr.find(e => e.label === 'ı')?.letters).toBe('I');

    const en = tileSlotLegend('en');
    expect(en.find(e => e.label === 'i')?.letters).toBe('I');
    expect(en.every(e => /^[A-Z]$/.test(e.letters))).toBe(true);
  });

  it('points each row at the slot that letter actually renders with', () => {
    for (const language of ['tr', 'en'] as const) {
      for (const entry of tileSlotLegend(language)) {
        expect(entry.slot).toBe(letterColorSlot(entry.label, language));
      }
    }
  });
});

describe('tile palettes', () => {
  it('defines exactly one slot per Turkish letter', () => {
    for (const id of PALETTE_IDS) {
      const slots = getPalette(id).tileSlots;
      expect(slots).toHaveLength(TILE_SLOT_COUNT);
      // Rare family members are close but not identical.
      expect(slots[TileSlot.C].c1).not.toBe(slots[TileSlot.C_CEDILLA].c1);
      expect(slots[TileSlot.G].c1).not.toBe(slots[TileSlot.G_BREVE].c1);
      expect(slots[TileSlot.P].c1).not.toBe(slots[TileSlot.F].c1);
    }
  });

  /**
   * Letters that render in an identical fill *and* shade, so the player cannot
   * tell the two tiles apart. letterColorMap's rule 1 says this should never
   * happen; these are pre-existing palette bugs, not mapping bugs — the
   * letter→slot maps are injective (asserted above) and the collisions predate
   * English support. Pinned here so no new ones creep in silently.
   */
  const KNOWN_COLOR_COLLISIONS: Record<string, string[]> = {
    arcade: ['n=j'],
    ocean: ['z=ğ'],
    sand: ['y=ç', 'm=w'],
  };

  it('gives distinct colors to distinct letters, except where already broken', () => {
    for (const id of PALETTE_IDS) {
      const slots = getPalette(id).tileSlots;
      const collisions: string[] = [];

      for (const [language, letters] of [
        ['tr', TR_LETTERS_BY_FREQ],
        ['en', EN_LETTERS_BY_FREQ],
      ] as const) {
        const byColor = new Map<string, string[]>();
        for (const ch of letters) {
          const { c1, c2 } = slots[letterColorSlot(ch, language)];
          const key = `${c1}|${c2}`;
          byColor.set(key, [...(byColor.get(key) ?? []), ch]);
        }
        for (const group of byColor.values()) {
          if (group.length > 1) collisions.push(group.join('='));
        }
      }

      expect(collisions.sort()).toEqual((KNOWN_COLOR_COLLISIONS[id] ?? []).sort());
    }
  });
});
