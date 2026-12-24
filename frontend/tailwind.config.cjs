module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        obsidian: {
          950: '#0B1215', // Main background
          900: '#111C20', // Secondary background / inputs
          850: '#0D171B', // Sidebar background
          800: '#162429', // Card / panel background
          700: '#26383D', // Borders
        },
        teal: {
          50: '#0F2927',
          100: '#133E3A',
          200: '#115E59',
          300: '#0D9488',
          400: '#5EEAD4',
          500: '#14B8A6',
          600: '#0D9488',
          700: '#0F766E',
          800: '#115E59',
          900: '#134E4A',
        },
        brand: {
          50: '#0F2927',
          100: '#133E3A',
          200: '#115E59',
          300: '#0D9488',
          400: '#5EEAD4',
          500: '#14B8A6',
          600: '#14B8A6',
          700: '#0D9488',
          800: '#115E59',
          900: '#0B1215',
        },
        slate: {
          50: '#111C20',
          100: '#162429',
          200: '#26383D',
          300: '#26383D',
          400: '#94A3B8',
          500: '#94A3B8',
          600: '#CBD5E1',
          700: '#CBD5E1',
          800: '#F1F5F9',
          900: '#F1F5F9',
        }
      },
      backgroundColor: {
        main: '#0B1215',
        secondary: '#111C20',
        card: '#162429',
        sidebar: '#0D171B',
        white: '#162429', // Maps bg-white to Obsidian card background #162429
      },
      textColor: {
        primary: '#F1F5F9',
        secondary: '#94A3B8',
        slate: {
          50: '#F1F5F9',
          100: '#F1F5F9',
          200: '#CBD5E1',
          300: '#CBD5E1',
          400: '#94A3B8',
          500: '#94A3B8',
          600: '#CBD5E1',
          700: '#CBD5E1',
          800: '#F1F5F9',
          900: '#F1F5F9',
        }
      },
      borderColor: {
        DEFAULT: '#26383D',
        theme: '#26383D',
        slate: {
          100: '#26383D',
          200: '#26383D',
          300: '#26383D',
          400: '#26383D',
        }
      },
      borderRadius: {
        DEFAULT: '8px',
        md: '8px',
        lg: '10px',
        xl: '12px',
        '2xl': '16px',
      },
      boxShadow: {
        subtle: '0 1px 3px 0 rgba(0, 0, 0, 0.4), 0 1px 2px -1px rgba(0, 0, 0, 0.4)',
        card: '0 4px 6px -1px rgba(0, 0, 0, 0.5), 0 2px 4px -2px rgba(0, 0, 0, 0.5)',
        dropdown: '0 10px 15px -3px rgba(0, 0, 0, 0.6), 0 4px 6px -4px rgba(0, 0, 0, 0.6)',
      }
    },
  },
  plugins: [],
};

