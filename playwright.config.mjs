import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.mjs',
  use: { baseURL: 'http://127.0.0.1:4381', actionTimeout: 5000 },
  webServer: {
    command: 'python -m http.server 4381 --bind 127.0.0.1 --directory dist',
    url: 'http://127.0.0.1:4381',
    stderr: 'pipe',
  },
  projects: [320, 390, 1024].map((width) => ({
    name: 'width-' + width,
    use: { viewport: { width, height: width === 320 ? 660 : 850 } },
  })),
});
