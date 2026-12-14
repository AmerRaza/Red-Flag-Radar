/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'paper': '#F7F4EE',
        'ink': '#262220',
        'teal': '#3F6E64',
        'red-flag': '#B1503A',
        'green-flag': '#5E7C4F',
        'dark': {
          'bg': '#1A1A1A',
          'surface': '#242424',
          'border': '#333333',
          'text': '#E0E0E0',
          'muted': '#888888',
        },
      },
      fontFamily: {
        'fraunces': ['Fraunces', 'serif'],
        'inter': ['Inter', 'sans-serif'],
        'mono': ['IBM Plex Mono', 'monospace'],
      },
      spacing: {
        'safe-bottom': 'env(safe-area-inset-bottom)',
        'safe-top': 'env(safe-area-inset-top)',
      },
      screens: {
        'md': '768px',
        'lg': '1024px',
        'xl': '1280px',
      }
    },
  },
  plugins: [],
}
