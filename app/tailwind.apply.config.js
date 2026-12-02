/** @type {import('tailwindcss').Config} */
// Утилиты только для страницы /apply. Префикс не даёт им задеть остальной 0err.
// Шрифты ярлыков — как на Ультре.
export default {
  important: ':is(.fk, .fm)',
  corePlugins: { preflight: false },
  content: ['./src/apply/**/*.{vue,js,ts}'],
  theme: {
    extend: {
      fontFamily: {
        brand: ['"Ranscale Display"', '"Helvetica Neue Condensed"', 'Impact', 'sans-serif'],
        label: ['"Ranscale Label"', '"Helvetica Neue Condensed"', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
    },
  },
  plugins: [],
}
