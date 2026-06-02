import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Syne', 'sans-serif'],
        body: ['DM Sans', 'sans-serif'],
      },
      colors: {
        bg: '#09090f',
        surface: '#111118',
        surface2: '#1a1a24',
        violet: '#7c3aed',
        'violet-lt': '#a78bfa',
        'violet-dim': '#3b1f6e',
        active: '#4ade80',
        amber: '#fbbf24',
        danger: '#f87171',
        'text-hi': '#e2e8ff',
        'text-md': '#9194a8',
        'text-lo': '#4b4d5e',
      },
      borderRadius: {
        sm: '6px',
        md: '10px',
        lg: '14px',
        xl: '20px',
      },
    },
  },
  plugins: [],
}

export default config
