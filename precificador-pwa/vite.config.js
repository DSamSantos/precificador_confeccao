import { defineConfig } from 'vite';

export default defineConfig({
  root: '.',
  publicDir: false,
  server: {
    port: 3000,
    fs: {
      allow: ['..'],
    },
  },
  build: {
    outDir: 'dist',
  },
});