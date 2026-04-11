import type { Config } from 'tailwindcss'

// Tailwind configuration for ui-component-lab
export default {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {},
  },
  plugins: [],
} satisfies Config
