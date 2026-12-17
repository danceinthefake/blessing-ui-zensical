import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: '../tests/e2e',
  projects: [{ name: 'chromium' }, { name: 'firefox' }, { name: 'webkit' }].map(
    ({ name }) => ({
      name,
      use: { browserName: name as 'chromium' | 'firefox' | 'webkit' },
    }),
  ),
  use: { baseURL: 'http://127.0.0.1:8271' },
  webServer: {
    command:
      'cd .. && uv run zensical build --clean -f example/zensical.toml && uv run python -m http.server 8271 --bind 127.0.0.1 -d example/site',
    url: 'http://127.0.0.1:8271',
  },
})
