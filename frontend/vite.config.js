import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // ยิง /api จากหน้าเว็บแล้ว vite ส่งต่อไป backend ให้เอง
    // จึงไม่ต้องตั้ง base url และไม่เจอปัญหา CORS ตอน dev
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true
      }
    }
  }
});
