import { defineConfig } from '@playwright/test'

// Usa o Chrome já instalado. Noutro browser: PW_CHANNEL=msedge npm test (ou vazio, depois de `npx playwright install chromium`).
const porta = 4188
export default defineConfig({
  testDir: 'tests', testMatch: '*.spec.js', fullyParallel: true, timeout: 60_000, globalTimeout: 600_000, reporter: 'list',
  use: { baseURL: `http://localhost:${porta}/`, channel: (process.env.PW_CHANNEL ?? 'chrome') || undefined, viewport: { width: 1440, height: 900 }, trace: 'retain-on-failure' },
  webServer: { command: `npm run build && npm run preview -- --port ${porta} --strictPort`, port: porta, timeout: 120_000, reuseExistingServer: false },
})
