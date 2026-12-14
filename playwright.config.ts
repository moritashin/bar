import { defineConfig } from '@playwright/test'

const preview = !!process.env.BAR_PREVIEW
const baseURL = preview ? 'http://127.0.0.1:4183/bar/' : 'http://127.0.0.1:5183/'
export default defineConfig({
  testDir: 'e2e',
  workers: 2,
  timeout: 15000,
  expect: { timeout: 3500 },
  use: { baseURL, viewport: { width: 390, height: 844 }, trace: 'retain-on-failure' },
  webServer: {
    command: preview
      ? 'npm run preview:bar -- --port 4183 --bypass-lock'
      : 'npm run dev -- --host 127.0.0.1 --port 5183 --strictPort',
    url: baseURL,
    stderr: 'pipe',
  },
})
