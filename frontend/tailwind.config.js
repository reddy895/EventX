/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // EVENTX Approved Peach & Coral Warm Visual Direction
        peach: {
          DEFAULT: '#FFD6C2',
          light: '#FFEAE0',
          soft: '#FFF1EA',
          accent: '#FFB199',
          pale: '#FFF9F6',
        },
        coral: {
          DEFAULT: '#FF8F7A',
          accent: '#F26B4F',
          dark: '#E85337',
          soft: '#FFF0EA',
          border: '#FFD6C2',
        },
        brand: {
          primary: '#F26B4F',
          DEFAULT: '#F26B4F',
          dark: '#E85337',
          hover: '#DB482C',
          light: '#FFF0EA',
          soft: '#FFF1EA',
          pale: '#FFF9F6',
          peach: '#FFD6C2',
          coral: '#FF8F7A',
          warm: '#FFB199',
        },
        ops: {
          DEFAULT: '#F26B4F',
          light: '#FFF0EA',
          dark: '#E85337',
        },
        canvas: {
          bg: '#FFF9F6',       // Warm Cream Background
          warm: '#FFF9F6',     // Alias
          card: '#FFFFFF',     // Clean White Card Surface
          surface: '#FFFFFF',
          soft: '#FFF1EA',     // Soft Peach Surface
          border: '#F1E3DD',   // Warm Neutral Border
          muted: '#FFF4EE',
          dark: '#171717',     // Dark Charcoal Text / Elements
        },
        ink: {
          primary: '#171717',   // Dark Charcoal Primary Text
          secondary: '#64748B', // Secondary Text
          subtle: '#94A3B8',    // Muted Captions
          muted: '#94A3B8',
          inverse: '#FFFFFF',
          link: '#F26B4F',
        },
        state: {
          success: '#10B981',
          successLight: '#ECFDF5',
          warning: '#F59E0B',
          warningLight: '#FFFBEB',
          danger: '#EF4444',
          dangerLight: '#FEF2F2',
          critical: '#EF4444',
          info: '#F26B4F',
          infoLight: '#FFF1EA',
        }
      },
      backgroundImage: {
        'gradient-hero': 'linear-gradient(135deg, #FFF1EA 0%, #FFD6C2 45%, #FFB199 100%)',
        'gradient-primary': 'linear-gradient(135deg, #FFD6C2 0%, #FF8F7A 100%)',
        'gradient-btn': 'linear-gradient(135deg, #FF9580 0%, #F26B4F 100%)',
        'gradient-btn-hover': 'linear-gradient(135deg, #F58169 0%, #E05335 100%)',
        'gradient-nav-active': 'linear-gradient(135deg, #FFF1EA 0%, #FFE2D4 100%)',
        'gradient-progress': 'linear-gradient(90deg, #FFD6C2 0%, #F26B4F 100%)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        'subtle': '0 2px 8px 0 rgba(242, 107, 79, 0.04)',
        'card': '0 4px 16px -2px rgba(242, 107, 79, 0.06), 0 1px 3px 0 rgba(242, 107, 79, 0.03)',
        'elevated': '0 8px 24px -4px rgba(242, 107, 79, 0.10), 0 2px 6px -2px rgba(242, 107, 79, 0.04)',
        'hero': '0 10px 30px -5px rgba(242, 107, 79, 0.12)',
        'peach-glow': '0 0 20px -2px rgba(255, 143, 122, 0.35)',
      }
    },
  },
  plugins: [],
}
