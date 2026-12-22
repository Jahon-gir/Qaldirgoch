import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import pkg from './package.json' with { type: 'json' }
import type { Plugin } from 'vite'

/**
 * Kontent paketlarini ilova uchun yengillashtirish (faqat build, 0.35.0): ilovada ishlatilmaydigan maydonlar
 * (manba izohi, kasblar roʻyxati, soʻz darajasi, tekshiruvchi, rasm manbasi) va qoralama soʻz/dialoglar olib tashlanadi.
 * Excel va src/content/packs/*.json oʻzgarmaydi; testlar toʻliq paket bilan ishlaydi.
 */
function slimPacks(): Plugin {
  const DROP_WORD = ['source', 'jobs', 'level', 'verifiedBy', 'verifiedAt']
  const strip = (o: Record<string, unknown>) => { delete o.source; delete o.verifiedBy; delete o.verifiedAt }
  return {
    name: 'slim-packs',
    apply: 'build',
    enforce: 'pre',
    transform(code, id) {
      if (!/[\\/]src[\\/]content[\\/]packs[\\/][a-z]+[\\/][^\\/]+\.json$/.test(id)) return null
      const p = JSON.parse(code)
      p.words = p.words.filter((w: { status: string }) => w.status !== 'draft').map((w: Record<string, unknown>) => {
        for (const k of DROP_WORD) delete w[k]
        if (w.image && typeof w.image === 'object') w.image = { src: (w.image as { src: string }).src }
        return w
      })
      for (const s of p.situations) {
        for (const k of ['dialog', 'dialog2']) {
          if (!s[k]) continue
          if (s[k].status === 'draft') delete s[k]
          else strip(s[k])
        }
        strip(s)
      }
      return { code: JSON.stringify(p), map: null }
    }
  }
}

export default defineConfig({
  base: './',
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  plugins: [
    slimPacks(),
    react(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['logo.webp', 'migra-apple-touch-icon.png'],
      manifest: {
        name: 'Migra',
        short_name: 'Migra',
        description: 'Chet elda qonuniy ish sari ishonchli yoʻl',
        lang: 'uz',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#F1EFE8',
        theme_color: '#F1EFE8',
        icons: [
          { src: 'migra-icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'migra-icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'migra-icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,webp}'],
        // Soʻz rasmlari (~2500 ta, ~25 MB) oldindan yuklanmaydi: dars ochilganda olinadi va keshda qoladi.
        globIgnores: ['**/content/*/img/**'],
        runtimeCaching: [
          {
            urlPattern: ({ url }) => /\/content\/[^/]+\/img\//.test(url.pathname),
            handler: 'CacheFirst',
            options: { cacheName: 'soz-rasmlari-2', expiration: { maxEntries: 3000 } }
          }
        ],
        // Kontent paketlari alohida boʻlaklarda (0.23.0); chegara zaxira uchun 4 MiB qoldirildi.
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024
      }
    })
  ]
})
