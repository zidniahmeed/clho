import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // Uncomment jika ingin proxy ke json-server langsung dari dev server
      // '/api': { target: 'http://localhost:3001', rewrite: (path) => path.replace(/^\/api/, '') }
    }
  }
})
