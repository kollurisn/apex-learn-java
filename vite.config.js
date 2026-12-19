import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

// The web address folder. GitHub builds with BASE_PATH = /<repo name>/ automatically.
const base = process.env.BASE_PATH || '/apex-learn-java/';

// Every build gets a version stamp (Michigan time). The app shows it at the bottom of the Home screen.
const parts = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Detroit', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
}).formatToParts(new Date()).map((p) => [p.type, p.value]));
const BUILD = `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute}`;

export default defineConfig({
  base,
  define: { __BUILD__: JSON.stringify(BUILD) },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',     // new lessons arrive by themselves the next time the app opens with internet
      includeAssets: ['apex-logo.png', 'apple-touch-icon.png'],
      manifest: {
        name: 'Apex Learn Java',
        short_name: 'Learn Java',
        description: 'Apex Warriors 30451: learn Java for FTC, one short lesson at a time. Works offline.',
        theme_color: '#1E2328',
        background_color: '#EEF0EF',
        display: 'standalone',
        start_url: base,
        scope: base,
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,png,svg,woff,woff2,webmanifest,pdf}'],   // pdf = the Help guide (offline)
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        globIgnores: ['**/index.html'],
        navigateFallback: null,
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          // The page itself: newest from the internet first; the saved copy only when there is no signal.
          { urlPattern: ({ request }) => request.mode === 'navigate', handler: 'NetworkFirst', options: { cacheName: 'pages', networkTimeoutSeconds: 4 } }
        ]
      }
    })
  ]
});
