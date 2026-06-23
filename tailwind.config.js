/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#08142f',
        primary: '#2563eb',
        mint: '#16b8b2',
        violet: '#7c5cff',
        line: '#dce5f4',
        panel: '#ffffff'
      },
      boxShadow: {
        soft: '0 18px 55px rgba(36, 74, 130, 0.12)',
        card: '0 10px 28px rgba(36, 74, 130, 0.09)'
      }
    }
  },
  plugins: []
};
