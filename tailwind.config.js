/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        xbox: {
          green: '#107c41',
          darkGreen: '#0b532b',
          blade: '#1e293b',
          glow: '#00ff66',
        },
        wii: {
          blue: '#00a3e0',
          lightBlue: '#52d2ff',
          bg: '#eef2f5',
        },
        ps3: {
          wave: '#1e1b4b',
          glass: 'rgba(255, 255, 255, 0.08)',
        },
      },
      fontFamily: {
        console: ['"M PLUS Rounded 1c"', 'Nunito', 'Segoe UI', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
