/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        emerald: {
          deep: 'var(--color-emerald-deep)',
          muted: 'var(--color-emerald-muted)',
        },
        beige: {
          soft: 'var(--color-beige-soft)',
          warm: 'var(--color-beige-warm)',
        },
        gold: {
          subtle: 'var(--color-gold-subtle)',
          bright: 'var(--color-gold-bright)',
        },
        ink: 'var(--color-ink)',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
