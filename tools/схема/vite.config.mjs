import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const modules = path.resolve(here, '../excalidraw-animate/node_modules');

export default {
  root: here,
  base: '/',
  resolve: {
    modules: [modules, 'node_modules'],
    alias: {
      '@excalidraw/excalidraw': path.join(
        modules,
        '@excalidraw/excalidraw/dist/prod/index.js',
      ),
    },
  },
  define: {
    'process.env.IS_PREACT': JSON.stringify('false'),
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    chunkSizeWarningLimit: 4000,
    rollupOptions: {
      input: path.join(here, 'кадр.html'),
    },
  },
};
