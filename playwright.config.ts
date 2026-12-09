import { defineConfig, devices } from '@playwright/test';

if (
  process.env.PLAYWRIGHT_REQUIRE_COLAB === '1' &&
  process.env.COLAB_E2E !== '1' &&
  !process.env.PLAYWRIGHT_WS_ENDPOINT
) {
  throw new Error(
    '[Colab Offload Guard] Execute `npm run test:workstage:colab` or set PLAYWRIGHT_WS_ENDPOINT from your Colab runtime.'
  );
}

const colabExtraArgs: string[] = (() => {
  try {
    const raw = process.env.PLAYWRIGHT_LAUNCH_ARGS_JSON;
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
})();

const baseArgs = [
  '--max-active-webgl-contexts=64',
  '--enable-webgl',
  '--disable-gpu-process-crash-limit',
  ...colabExtraArgs,
];

const wsEndpoint = process.env.PLAYWRIGHT_WS_ENDPOINT;

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 60000,
  expect: {
    timeout: 10000,
  },
  fullyParallel: false,
  workers: 1,
  reporter: 'list',
  use: {
    viewport: { width: 1440, height: 900 },
    headless: true,
    actionTimeout: 10000,
    trace: 'off',
    ...(wsEndpoint ? { connectOptions: { wsEndpoint } } : {}),
    launchOptions: {
      args: Array.from(new Set(baseArgs)),
    },
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 },
      },
    },
  ],
});
