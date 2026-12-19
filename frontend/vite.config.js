import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

const here = path.dirname(fileURLToPath(import.meta.url))
const outDir = path.resolve(here, '../public')
const proxyTarget = process.env.DEV_PROXY_TARGET || 'http://localhost/FP_5025251025_5025251043_PersonalPage/public'

function cleanOldBuild() {
  return {
    name: 'clean-old-build',
    apply: 'build',
    buildStart() {
      for (const f of ['assets', 'icons', 'index.html', 'manifest.webmanifest', 'registerSW.js']) {
        fs.rmSync(path.join(outDir, f), { recursive: true, force: true })
      }
      for (const f of fs.existsSync(outDir) ? fs.readdirSync(outDir) : []) {
        if (/^(sw|workbox-).*\.js(\.map)?$/.test(f)) fs.rmSync(path.join(outDir, f), { force: true })
      }
    },
  }
}

export default defineConfig({
  base: './',
  plugins: [
    cleanOldBuild(),
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/*.png'],
      manifest: {
        name: 'Personal Page',
        short_name: 'Personal Page',
        description: 'Dua halaman profil pribadi dengan editor konten untuk pemiliknya.',
        lang: 'id',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#f6f7f9',
        theme_color: '#172033',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,woff2}'],
        globIgnores: ['uploads/**', 'api/**'],
        navigateFallback: 'index.html',
        navigateFallbackDenylist: [/\/api\//, /\/uploads\//],
        runtimeCaching: [
          {
            urlPattern: ({ url, request }) => request.method === 'GET' && /\/api\/(index\.php\/?)?(\?r=)?\/?profiles/.test(url.pathname + url.search),
            handler: 'NetworkFirst',
            options: { cacheName: 'api-profiles', networkTimeoutSeconds: 4, expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 14 } },
          },
          {
            urlPattern: ({ url }) => /\/uploads\//.test(url.pathname),
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'uploads', expiration: { maxEntries: 100, maxAgeSeconds: 60 * 60 * 24 * 30 } },
          },
        ],
      },
    }),
  ],
  build: { outDir, emptyOutDir: false },
  server: {
    proxy: {
      '/api': { target: proxyTarget, changeOrigin: true },
      '/uploads': { target: proxyTarget, changeOrigin: true },
    },
  },
  test: { environment: 'jsdom', setupFiles: ['./src/test/setup.js'], include: ['src/**/*.test.js'] },
})
