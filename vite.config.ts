import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// GitHub Pages project site: https://einkaktus64.github.io/Aura-Tab-Pro-2.0/
export default defineConfig({
  base: '/Aura-Tab-Pro-2.0/',
  plugins: [react(), tailwindcss()],
  build: {
    target: 'es2022',
    assetsInlineLimit: 0,
  },
});
