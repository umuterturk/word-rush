import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    setupFiles: ['./src/domain/__tests__/setup.ts'],
    // The English word lists sit behind a build flag; tests always exercise both
    // languages, so they must not depend on whichever .env the dev has locally.
    env: {
      VITE_ENABLE_ENGLISH: 'true',
    },
  },
});
