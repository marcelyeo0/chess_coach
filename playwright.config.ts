import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { defineConfig, devices } from '@playwright/test';

const WEB_PORT = 5299;
const API_PORT = 8799;
// A fresh database for each run, and no API key: the e2e tests never pay for LLM calls.
const database = join(tmpdir(), `coach64-e2e-${Date.now()}.db`);

export default defineConfig({
  testDir: 'e2e',
  timeout: 90_000,
  fullyParallel: false,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: `http://localhost:${WEB_PORT}`,
    viewport: { width: 1400, height: 1000 },
    locale: 'fr-FR',
  },
  projects: [
    {
      name: 'chromium',
      testIgnore: /screenshots\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], viewport: { width: 1400, height: 1000 } },
    },
    {
      // README screenshots: `npm run screenshots` writes them to docs/screenshots/.
      name: 'screenshots',
      testMatch: /screenshots\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 1000 } },
    },
  ],
  webServer: [
    {
      command: 'npx tsx server/index.ts',
      port: API_PORT,
      env: { PORT: String(API_PORT), DATABASE_PATH: database, ANTHROPIC_API_KEY: '' },
      reuseExistingServer: false,
    },
    {
      command: `npm run dev:web -- --port ${WEB_PORT} --strictPort`,
      port: WEB_PORT,
      env: { PORT: String(API_PORT) },
      reuseExistingServer: false,
    },
  ],
});
