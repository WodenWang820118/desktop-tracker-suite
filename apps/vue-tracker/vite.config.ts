/// <reference types='vitest' />
import { defineConfig } from 'vitest/config';
import vue from '@vitejs/plugin-vue';
import { nxReadySignal } from '@nx/vite/plugins/nx-ready-signal.plugin';
import path from 'node:path';

export default defineConfig(({ mode }) => ({
  base: './',
  root: path.resolve(__dirname),
  cacheDir: path.resolve(__dirname, '../../node_modules/.vite/vue-tracker'),
  resolve: {
    tsconfigPaths: true,
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 4200,
    host: 'localhost',
    hmr: mode !== 'production',
    proxy: {
      '/tasks': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
  preview: {
    port: 4300,
    host: 'localhost',
  },
  plugins: [vue(), nxReadySignal()],
  build: {
    outDir: '../../dist/vue-tracker',
    emptyOutDir: true,
    reportCompressedSize: true,
    commonjsOptions: {
      transformMixedEsModules: true,
    },
  },
  test: {
    name: 'vue-tracker',
    watch: false,
    globals: true,
    environment: 'jsdom',
    include: ['{src,tests}/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    reporters: ['default'],
    coverage: {
      reportsDirectory: path.resolve(__dirname, '../../coverage/vue-tracker'),
      provider: 'v8' as const,
    },
  },
}));
