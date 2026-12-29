import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#242822',
        muted: '#747970',
        canvas: '#f7f7f3',
        brand: {
          50: '#f0f4ec',
          100: '#dde8d7',
          500: '#718c63',
          600: '#5f7954',
          700: '#43563d'
        }
      },
      boxShadow: {
        card: '0 1px 2px rgba(35,40,34,.025), 0 6px 20px rgba(35,40,34,.025)'
      }
    }
  },
  plugins: []
} satisfies Config;
