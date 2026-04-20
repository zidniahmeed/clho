/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eef2ff',
          100: '#e0e7ff',
          200: '#C1FBD4', // Aloe
          300: '#D4F9E0', // Pistachio
          400: '#36F4A4', // Neon Green
          500: '#36F4A4', // Neon Green (Main CTA focus)
          600: '#2DBB80',
          700: '#239565',
          800: '#102620',
          900: '#061A1C',
        },
        surface: {
          DEFAULT: '#000000', // Void
          card: '#02090A', // Deep Teal
          border: '#1E2C31', // Dark Card Border
        },
        forest: {
          DEFAULT: '#102620', // Elevated
          dark: '#061A1C', // Section Background
        },
        zinc: {
          30: '#D4D4D8',
          40: '#A1A1AA', // Muted Text
          50: '#71717A',
          60: '#52525B',
          70: '#3F3F46',
          80: '#27272A',
          90: '#18181B',
          border: '#E4E4E7',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Neue Haas Grotesk"', 'Helvetica', 'Arial', 'sans-serif'],
      },
      boxShadow: {
        'stacked': 'rgba(0,0,0,0.1) 0px 0px 0px 1px, rgba(0,0,0,0.1) 0px 2px 2px, rgba(0,0,0,0.1) 0px 4px 4px, rgba(0,0,0,0.1) 0px 8px 8px, rgba(255,255,255,0.03) 0px 1px 0px inset',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'pulse-slow': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}
