import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // Cho phép mạng ngoài truy cập vào
    allowedHosts: true, // Mở khóa cho các tên miền như loca.lt
    cors: true
  }
})