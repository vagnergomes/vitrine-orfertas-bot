import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      // Duas páginas: a vitrine (/) e o painel de administração (/painel-pajfakkn/)
      input: {
        vitrine: fileURLToPath(new URL('./index.html', import.meta.url)),
        painel: fileURLToPath(new URL('./painel-pajfakkn/index.html', import.meta.url)),
      },
    },
  },
});
