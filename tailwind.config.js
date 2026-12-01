import { nextui } from '@nextui-org/theme'

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './node_modules/@nextui-org/theme/dist/**/*.{js,ts,jsx,tsx}'
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
    },
  },
  darkMode: "class",
  plugins: [
    nextui({
      themes: {
        light: {
          colors: {
            background: "#fafafa",
            foreground: "#09090b",
            content1: "#ffffff",
            content2: "#f4f4f5",
            content3: "#e4e4e7",
            default: {
              50: "#fafafa",
              100: "#f4f4f5",
              200: "#e4e4e7",
              300: "#d4d4d8",
              400: "#a1a1aa",
              500: "#71717a",
              600: "#52525b",
              700: "#3f3f46",
              800: "#27272a",
              900: "#18181b",
              DEFAULT: "#e4e4e7",
              foreground: "#09090b",
            },
            primary: {
              DEFAULT: "#18181b",
              foreground: "#fafafa",
            },
            secondary: {
              DEFAULT: "#4f46e5",
              foreground: "#ffffff",
            },
            success: {
              DEFAULT: "#059669",
              foreground: "#ffffff",
            },
            warning: {
              50: "#fffbeb",
              300: "#fcd34d",
              700: "#b45309",
              DEFAULT: "#d97706",
              foreground: "#ffffff",
            },
            danger: {
              50: "#fef2f2",
              200: "#fecaca",
              DEFAULT: "#dc2626",
              foreground: "#ffffff",
            },
          },
        },
        dark: {
          colors: {
            background: "#09090b",
            foreground: "#fafafa",
            content1: "#111114",
            content2: "#18181b",
            content3: "#27272a",
            default: {
              50: "#111114",
              100: "#18181b",
              200: "#27272a",
              300: "#3f3f46",
              400: "#71717a",
              500: "#a1a1aa",
              600: "#d4d4d8",
              700: "#e4e4e7",
              800: "#f4f4f5",
              900: "#fafafa",
              DEFAULT: "#27272a",
              foreground: "#fafafa",
            },
            primary: {
              DEFAULT: "#fafafa",
              foreground: "#09090b",
            },
            secondary: {
              DEFAULT: "#6366f1",
              foreground: "#ffffff",
            },
            success: {
              DEFAULT: "#10b981",
              foreground: "#022c22",
            },
            warning: {
              50: "#2a1d06",
              300: "#92400e",
              700: "#fbbf24",
              DEFAULT: "#f59e0b",
              foreground: "#1c1917",
            },
            danger: {
              50: "#2a0b0e",
              200: "#7f1d1d",
              DEFAULT: "#ef4444",
              foreground: "#ffffff",
            },
          },
        },
      },
    }),
  ],
}
