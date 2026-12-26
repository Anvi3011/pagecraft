import { defineConfig, mergeConfig } from 'vitest/config';
import viteConfig from './vite.config.js';

export default mergeConfig(viteConfig, defineConfig({
  test: {
    environment: 'jsdom',
    pool: 'forks',
    maxWorkers: 2,
    testTimeout: 15000,
    include: ['src/**/*.test.{js,jsx}'],
    exclude: [
      '**/node_modules/**',
      'src/components/editor/portfolioBlockState.test.js',
      'src/components/editor/portfolioThemeState.test.js',
      'src/components/editor/sectionLibraryState.test.js',
    ],
    setupFiles: './src/test/setupTests.js',
  },
}));
