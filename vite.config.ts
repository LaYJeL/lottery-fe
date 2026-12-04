import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  build: {
    rollupOptions: {
      output: {
        // One long-lived vendor chunk keeps the app chunk under Vite's 500 kB warning. Rollup's virtual helper
        // modules ("\0…") go with it so the vendor chunk never imports back from the app chunk (no chunk cycle).
        manualChunks(id) {
          return id.includes('/node_modules/') || id.startsWith('\0') ? 'vendor' : undefined;
        },
      },
    },
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8088',
        changeOrigin: true,
      }
    }
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    // Vitest blanks CSS modules by default; the global stylesheet is read as text by styles/__tests__/globalCss.test.ts
    css: { include: [/src\/index\.css/] },
    include: ['src/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'src/test/',
        '**/*.d.ts',
        'src/main.tsx',
        'src/vite-env.d.ts',
      ],
    },
  },
})
