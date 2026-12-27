import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  // Keep the 2.0 preview independent from the root 1.17 GitHub Pages app.
  // The final Pages base path will be set by the dedicated deployment workflow.
  base: process.env.GITHUB_PAGES === 'true' ? '/jiuziqiai/v2/' : './',
  plugins: [vue()],
  build: {
    target: 'es2022',
    sourcemap: true,
    reportCompressedSize: true,
  },
  server: {
    host: '127.0.0.1',
    port: 4173,
    strictPort: true,
  },
});
