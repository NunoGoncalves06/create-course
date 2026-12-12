import { defineConfig } from '@playwright/test'

// Uses the installed Chrome. Another browser: PW_CHANNEL=msedge npm test (or empty, after `npx playwright install chromium`).
const porta = 4188
export default defineConfig({
  testDir: 'tests', testMatch: '*.spec.js', fullyParallel: true, timeout: 60_000, globalTimeout: 600_000, reporter: 'list',
  use: { baseURL: `http://localhost:${porta}/`, channel: (process.env.PW_CHANNEL ?? 'chrome') || undefined, locale: 'pt-PT', viewport: { width: 1440, height: 900 }, trace: 'retain-on-failure' },
  webServer: { command: `npm run build && npm run preview -- --port ${porta} --strictPort`, port: porta, timeout: 120_000, reuseExistingServer: false },
})
