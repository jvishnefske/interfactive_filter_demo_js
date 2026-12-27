import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['tests/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html', 'lcov'],
      include: ['*.{ts,tsx}', 'components/**/*.tsx', 'services/**/*.ts', 'utils/**/*.ts'],
      exclude: ['vitest.config.ts', 'tailwind.config.js'],
    },
  },
});
