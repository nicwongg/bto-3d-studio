import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

const isSingle = process.env.SINGLE_FILE === '1';

export default defineConfig({
  base: './',
  plugins: isSingle ? [viteSingleFile()] : [],
  build: {
    target: 'es2020',
    assetsInlineLimit: isSingle ? 100000000 : 4096,
    rollupOptions: isSingle
      ? {}
      : {
          output: {
            manualChunks: {
              three: ['three'],
            },
          },
        },
  },
});
