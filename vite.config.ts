import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
// Test config lives in vitest.config.ts to avoid a type clash between Vite 8
// (rolldown) and Vitest's bundled Vite.
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        // Stable entry filename so a Shopify theme / embed page can reference a
        // predictable script path. CSS is inlined into the JS (Shadow DOM), so
        // no separate stylesheet asset is emitted.
        entryFileNames: 'assets/kitchen-visualiser.js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]',
      },
    },
  },
})
