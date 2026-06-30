import { defineConfig } from 'vitest/config'

// Pure-function tests only (model/pricing/presets/packer) — no JSX, so no React
// plugin is needed here, which also sidesteps the Vite/Vitest plugin type clash.
export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
  },
})
