import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#17211b',
        muted: '#65736b',
        canvas: '#f4f6f3',
        brand: {
          50: '#eef9f1',
          100: '#d8f0df',
          500: '#2f8f52',
          600: '#247641',
          700: '#1e5e36'
        }
      },
      boxShadow: {
        card: '0 1px 2px rgba(23,33,27,.04), 0 8px 24px rgba(23,33,27,.04)'
      }
    }
  },
  plugins: []
} satisfies Config;
