import { existsSync } from 'node:fs'
import vue from '@vitejs/plugin-vue'
import { playwright } from '@vitest/browser-playwright'
import { chromium } from 'playwright'
import { defineConfig } from 'vitest/config'

// The browser at CHROME_PATH, else an installed Chrome or Chromium, else the Chromium of Playwright
const executablePath = process.env.CHROME_PATH || [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/opt/google/chrome/chrome',
  '/usr/bin/chromium',
  ...[process.env.LOCALAPPDATA, process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)']].map((folder) => `${folder}/Google/Chrome/Application/chrome.exe`),
  chromium.executablePath(),
].find((path) => existsSync(path))
if (!executablePath) throw new Error('No Chrome or Chromium found. Name one: CHROME_PATH=/path/to/chrome npm test')

// Dialogs, popovers and focus are the work of the browser, so there is nothing to test without one.
const browser = () => ({
  enabled: true,
  headless: true,
  screenshotFailures: false,
  provider: playwright({ launchOptions: { executablePath } }),
  instances: [{ browser: 'chromium' as const, viewport: { width: 800, height: 600 } }],
})
const project = (name: string, include: string[], framework = `./contract/${name}.ts`) => ({
  plugins: [vue()],
  resolve: { alias: { '#framework': new URL(framework, import.meta.url).pathname } },
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-dom/client', 'react-dom/server.browser', 'react/jsx-dev-runtime', 'vue', '@vue/server-renderer', '@floating-ui/dom', 'axe-core'],
  },
  test: { name, include, browser: browser() },
})

export default defineConfig({
  test: {
    projects: [
      // The same files twice
      project('react', ['contract/*.test.ts']),
      project('vue', ['contract/*.test.ts']),
      project('parity', ['contract/parity/*.test.ts'], './contract/react.ts'),
    ],
    fileParallelism: false,
    api: { port: Number(process.env.PORT ?? 63315) },
  },
})
