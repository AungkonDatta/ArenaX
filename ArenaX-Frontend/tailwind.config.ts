import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0A0B14',
        bg2: '#0F1120',
        surface: '#151829',
        surface2: '#1C2036',
        surface3: '#252A45',
        line: '#2A2F4D',
        line2: '#3A4066',
        primary: '#7C5CFF',
        primary2: '#9B82FF',
        cyan: '#22D3EE',
        pink: '#FF3D81',
        green: '#22C55E',
        amber: '#F59E0B',
        red: '#EF4444',
        text: '#F4F5FF',
        text2: '#B4BAD9',
        muted: '#7D84A8',
      },
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        xl: '14px',
        '2xl': '18px',
        '3xl': '22px',
      },
      maxWidth: {
        page: '1280px',
      },
    },
  },
  plugins: [],
};

export default config;
