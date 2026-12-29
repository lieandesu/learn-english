import { copyFileSync } from 'node:fs'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: '/learn-english/', // the folder GitHub Pages serves it from
  // One bundle on purpose: the whole app is cached for offline use anyway.
  build: { chunkSizeWarningLimit: 900 },
  plugins: [
    react(),
    tailwindcss(),
    {
      // GitHub Pages shows 404.html for unknown paths, so a link such as /grammar/articles still opens the app.
      name: 'deep-links',
      apply: 'build',
      writeBundle: () => copyFileSync('dist/index.html', 'dist/404.html'),
    },
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Learn English',
        short_name: 'Learn English',
        description: 'Grammar, vocabulary, reading and writing practice that works offline',
        theme_color: '#faf6ee',
        background_color: '#faf6ee',
        display: 'standalone',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globIgnores: ['404.html'],
        // Only the Latin font files are needed offline; the other subsets would triple the download.
        globPatterns: ['**/*.{js,css,html,svg,png}', '**/*-latin-wght-*.woff2'],
      },
    }),
  ],
})
