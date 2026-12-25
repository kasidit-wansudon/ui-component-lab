import { defineConfig } from 'vite'

export default defineConfig({
  publicDir: '../../shared/public', // style.css
  build: {
    lib: { entry: 'src/index.ts', formats: ['es'], fileName: 'index' },
    minify: false,
    rolldownOptions: {
      external: [/^react/, '@floating-ui/dom'],
      output: { banner: "'use client'" }, // for frameworks with server components
    },
  },
})
