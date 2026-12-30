import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/@lezer/')) return 'syntax'
          if (id.includes('/node_modules/@codemirror/') || id.includes('/node_modules/@uiw/')) return 'editor'
          if (id.includes('/node_modules/highlight.js/')) return 'highlight'
          if (id.includes('/node_modules/markdown-it') || id.includes('/node_modules/dompurify/')) return 'markdown'
          if (id.includes('/node_modules/react') || id.includes('/node_modules/scheduler/')) return 'react'
        },
      },
    },
  },
})
