import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from 'tailwindcss'
import autoprefixer from 'autoprefixer'

export default defineConfig({
  plugins: [react()],
  css: {
    postcss: {
      plugins: [
        tailwindcss({
          content: [
            "./index.html",
            "./src/**/*.{js,ts,jsx,tsx}",
          ],
          theme: {
            extend: {
              colors: {
                background: "#121212",
                card: "#1E1E1E",
                border: "#2E2E2E",
                accent: {
                  blue: "#3B82F6",
                  green: "#10B981",
                  red: "#EF4444",
                  yellow: "#F59E0B",
                  purple: "#8B5CF6",
                }
              }
            },
          },
          plugins: [],
        }),
        autoprefixer(),
      ],
    },
  },
})
