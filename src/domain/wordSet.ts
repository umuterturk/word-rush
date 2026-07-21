export type WordLanguage = 'tr' | 'en';

// Both lists are curated so that every word can serve as a board target the
// player has to spell: Turkish from its own filtered list, English from the
// Oxford 5000 plus common subtitle forms. See scripts/processWordsEn.mjs.
//
// English can be disabled via VITE_ENABLE_ENGLISH. The ternary is a compile-time
// constant after Vite inlines import.meta.env, which lets Rollup tree-shake the
// English word list chunk out of the production build entirely.
const loaders: Record<WordLanguage, () => Promise<{ default: string[] }>> = {
  tr: () => import('./wordList.json'),
  en: () =>
    import.meta.env.VITE_ENABLE_ENGLISH === 'true'
      ? import('./wordListEn.json')
      : Promise.reject(new Error('English word list is disabled in this build.')),
};

const wordArrays: Partial<Record<WordLanguage, readonly string[]>> = {};
const loadPromises: Partial<Record<WordLanguage, Promise<void>>> = {};

/** Loads the word list for a language on first use. Safe to call multiple times. */
export function ensureWordListLoaded(language: WordLanguage): Promise<void> {
  if (wordArrays[language]) return Promise.resolve();

  if (!loadPromises[language]) {
    loadPromises[language] = loaders[language]().then(mod => {
      wordArrays[language] = mod.default as string[];
    });
  }

  return loadPromises[language]!;
}

export function getWordList(language: WordLanguage): readonly string[] {
  const list = wordArrays[language];
  if (!list) {
    throw new Error(`Word list for "${language}" not loaded. Call ensureWordListLoaded first.`);
  }
  return list;
}
