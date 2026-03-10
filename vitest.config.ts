import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    reporters: ['verbose', 'json'],
    outputFile: {
      json: 'test-results.json',
    },
  },
});
