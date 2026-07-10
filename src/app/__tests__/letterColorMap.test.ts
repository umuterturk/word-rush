import { describe, expect, it } from 'vitest';
import {
  letterColorSlot,
  TileSlot,
  TILE_SLOT_COUNT,
  TR_LETTERS_BY_FREQ,
  LETTER_COLOR_BANDS,
} from '../letterColorMap';
import { getPalette, PALETTE_IDS } from '../tilePalettes';

describe('letterColorSlot', () => {
  it('gives every Turkish letter its own slot', () => {
    const slots = TR_LETTERS_BY_FREQ.map(letterColorSlot);
    expect(new Set(slots).size).toBe(TR_LETTERS_BY_FREQ.length);
  });

  it('keeps confusable Turkish pairs on different slots', () => {
    expect(letterColorSlot('i')).not.toBe(letterColorSlot('ı'));
    expect(letterColorSlot('o')).not.toBe(letterColorSlot('ö'));
    expect(letterColorSlot('u')).not.toBe(letterColorSlot('ü'));
    expect(letterColorSlot('c')).not.toBe(letterColorSlot('ç'));
    expect(letterColorSlot('s')).not.toBe(letterColorSlot('ş'));
    expect(letterColorSlot('g')).not.toBe(letterColorSlot('ğ'));
  });

  it('puts the most frequent letters in the hero band', () => {
    for (const ch of LETTER_COLOR_BANDS.hero) {
      expect(letterColorSlot(ch)).toBeLessThan(12);
    }
  });

  it('keeps confusable pairs out of the same rare family', () => {
    expect(LETTER_COLOR_BANDS.rareAffricate).toContain('c');
    expect(LETTER_COLOR_BANDS.rareAffricate).toContain('ç');
    expect(LETTER_COLOR_BANDS.rareVelar).toContain('g');
    expect(LETTER_COLOR_BANDS.rareVelar).toContain('ğ');
    // o is mid, ö is rarest — different bands
    expect(letterColorSlot('o')).toBe(TileSlot.O);
    expect(letterColorSlot('ö')).toBe(TileSlot.O_UMLAUT);
    expect(letterColorSlot('o')).toBeLessThan(19);
    expect(letterColorSlot('ö')).toBeGreaterThanOrEqual(27);
  });

  it('is stable for the same letter', () => {
    expect(letterColorSlot('A')).toBe(letterColorSlot('a'));
    expect(letterColorSlot('İ')).toBe(TileSlot.I_DOTTED);
    expect(letterColorSlot('I')).toBe(TileSlot.I_DOTLESS);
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
});
