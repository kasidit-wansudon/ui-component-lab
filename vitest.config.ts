import vue from '@vitejs/plugin-vue'
import { playwright } from '@vitest/browser-playwright'
import { defineConfig } from 'vitest/config'

// Dialogs, popovers and focus are the work of the browser, so there is nothing to test without one.
const browser = () => ({
  enabled: true,
  headless: true,
  screenshotFailures: false,
  provider: playwright({ launchOptions: { channel: 'chrome' } }),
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
