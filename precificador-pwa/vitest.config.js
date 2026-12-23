import { defineConfig } from 'vitest/config';
import preact from '@preact/preset-vite';

export default defineConfig({
  plugins: [preact()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.js'],
    include: ['tests/unit/**/*.test.{js,jsx,mjs}'],
    exclude: ['tests/e2e/**', 'tests/**/*.mjs', 'src/main.jsx', 'src/App.jsx', 'vite.config.js'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 70,
        statements: 80
      },
      exclude: ['tests/**', 'src/main.jsx', 'src/App.jsx', 'vite.config.js']
    }
  },
  resolve: {
    alias: {
      '@': '/src',
      '@components': '/src/components',
      '@hooks': '/src/hooks',
      '@lib': '/src/lib',
      '@styles': '/styles',
      '@assets': '/src/assets'
    }
  }
});