import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  // 如果要部署到 GitHub Pages 的子路徑（如 user.github.io/joy-vocab/），
  // 把 base 改成 '/joy-vocab/'。部署到根網域或 Vercel/Netlify 用 './' 即可。
  base: './',
  plugins: [react()],
  server: {
    port: 3000,
    host: '0.0.0.0',
  },
  build: {
    outDir: 'dist',
  },
});
