import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src')
    }
  },
  server: {
    port: 8000,
    proxy: {
      '/api': {
        // 生产
        target: 'http://192.168.137.129:31080',
        
        // 开发
        // target: 'http://192.168.137.129:9080',
        changeOrigin: true,
        secure: false
      }
    }
  }
})
