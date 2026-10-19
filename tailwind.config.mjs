/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        brand: {
          violet: '#3E1EF9',
          'violet-soft': '#6c55ff',
          lime: '#CAF200',
          ink: '#161427',
          navy: '#17112d',
          'navy-deep': '#11142b',
          text: '#49465b',
          muted: '#6c687e',
          mist: '#f5f3ff',
          soft: '#f2efff',
          hero: '#faf9ff',
          line: '#e8e4f2',
          paper: '#ffffff',
        },
      },
      fontFamily: {
        sans: ['"Segoe UI"', 'Inter', 'Arial', 'sans-serif'],
      },
      spacing: {
        header: '84px',
        'header-sm': '70px',
      },
      maxWidth: {
        container: '1220px',
      },
      boxShadow: {
        brand: '0 24px 70px rgba(42, 23, 101, 0.10)',
        'brand-card': '0 8px 25px rgba(33, 22, 74, 0.03)',
        'brand-module': '0 10px 30px rgba(51, 33, 102, 0.05)',
        'brand-btn': '0 8px 22px rgba(62, 30, 249, 0.18)',
        'hero-lime': '14px 16px 0 #CAF200',
        floating: '0 10px 30px rgba(21, 17, 43, 0.16)',
        'landing-pad': '0 12px 30px rgba(31, 32, 71, 0.08)',
        'flight-plane': '0 10px 28px rgba(62, 30, 249, 0.28)',
        'flight-plane-travel': '0 22px 38px rgba(62, 30, 249, 0.24)',
        video: '0 22px 55px rgba(20, 12, 101, 0.25)',
        'cabin-deck': '0 24px 60px rgba(9, 5, 27, 0.27), inset 0 1px 0 #ffffff',
        'cabin-card': '0 8px 16px rgba(27, 18, 59, 0.09), inset 0 1px 0 #ffffff',
        'cabin-window': '0 5px 9px rgba(39, 32, 64, 0.16), inset 0 1px 2px #ffffff',
        'cabin-portrait': 'inset 0 0 10px rgba(34, 25, 86, 0.27)',
      },
      keyframes: {
        cloudFloat: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(125vw)' },
        },
        dashMove: {
          '0%': { strokeDashoffset: '0' },
          '100%': { strokeDashoffset: '-280' },
        },
        floatOrb: {
          '0%, 100%': { transform: 'translate3d(0, 0, 0)' },
          '50%': { transform: 'translate3d(0, -18px, 0)' },
        },
      },
      animation: {
        'cloud-1': 'cloudFloat 26s linear infinite',
        'cloud-2': 'cloudFloat 31s linear infinite -8s',
        'cloud-3': 'cloudFloat 34s linear infinite -15s',
        'dash-move': 'dashMove 18s linear infinite',
        'orb-1': 'floatOrb 14s ease-in-out infinite',
        'orb-2': 'floatOrb 14s ease-in-out infinite -4s',
        'orb-3': 'floatOrb 14s ease-in-out infinite -7s',
      },
    },
  },
};
