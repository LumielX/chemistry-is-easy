import { defineConfig } from '@playwright/test';

// Uses the Chrome or Edge already installed on the machine (DECISIONS D-009):
// set PW_CHANNEL=msedge if Chrome is not available.
export default defineConfig({
  testDir: 'tests/e2e',
  use: { baseURL: 'http://localhost:3100', channel: process.env.PW_CHANNEL ?? 'chrome' },
  webServer: { command: 'npm run start -- -p 3100', url: 'http://localhost:3100', reuseExistingServer: true, timeout: 120_000 },
});
