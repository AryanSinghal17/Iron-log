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
        iron: {
          950: '#060606', // Pure black industrial
          900: '#0d0d0d', // Pitch black panels
          850: '#141414', // Very dark metallic charcoal
          800: '#1a1a1a', // Charcoal gray
          700: '#2c2c2c', // Metallic gray
          600: '#3f3f3f', // Medium industrial gray
          550: '#4e4e4e',
          500: '#737373',
          400: '#a3a3a3',
          300: '#d4d4d4',
          100: '#f5f5f5'
        },
        gold: {
          50: '#fefdf0',
          100: '#fef9c3',
          200: '#fef08a',
          300: '#fde047',
          400: '#facc15',
          500: '#eab308', // Gold Accent Primary
          600: '#ca8a04',
          700: '#a16207',
          800: '#854d0e',
          900: '#713f12'
        },
        blood: {
          500: '#dc2626', // Crimson Red Accent Primary
          600: '#b91c1c',
          700: '#991b1b',
          800: '#7f1d1d'
        }
      },
      fontFamily: {
        display: ['"Bebas Neue"', 'Oswald', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'brushed': 'inset 0 1px 0 rgba(255, 255, 255, 0.1), 0 4px 6px -1px rgba(0, 0, 0, 0.5)',
        'gold-glow': '0 0 15px rgba(234, 179, 8, 0.15)',
        'red-glow': '0 0 15px rgba(220, 38, 38, 0.15)',
      }
    },
  },
  plugins: [],
}
