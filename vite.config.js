import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: '/habit-tracker/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon-192.png', 'icon-512.png'],
      manifest: {
        name: 'Habit Tracker',
        short_name: 'Habits',
        description: 'Mini・More・Maxの3段階で習慣を管理するアプリ',
        theme_color: '#FFB347',
        background_color: '#ffffff',
        display: 'standalone',
        orientation: 'portrait',
        scope: '/habit-tracker/',
        start_url: '/habit-tracker/',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }
        ]
      }
    })
  ]
})