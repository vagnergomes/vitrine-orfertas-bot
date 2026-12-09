import { fileURLToPath } from 'node:url';
import { defineConfig, type Connect, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/** Pasta (e endereço) do painel de administração. Para trocar, renomeie a pasta também. */
const PASTA_PAINEL = 'painel-devaadmin';

/**
 * Sem a barra no fim (/painel-devaadmin) o Vite devolveria a vitrine.
 * Redireciona para /painel-devaadmin/ no `npm run dev` e no `npm run preview`.
 */
function barraNoFimDoPainel(): Plugin {
  const redirecionar: Connect.NextHandleFunction = (req, res, next) => {
    const [caminho, consulta] = (req.url ?? '').split('?');
    if (caminho === `/${PASTA_PAINEL}`) {
      res.statusCode = 301;
      res.setHeader('Location', `/${PASTA_PAINEL}/${consulta ? `?${consulta}` : ''}`);
      res.end();
      return;
    }
    next();
  };

  return {
    name: 'barra-no-fim-do-painel',
    configureServer: (servidor) => {
      servidor.middlewares.use(redirecionar);
    },
    configurePreviewServer: (servidor) => {
      servidor.middlewares.use(redirecionar);
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), barraNoFimDoPainel()],
  build: {
    rolldownOptions: {
      // Duas páginas: a vitrine (/) e o painel de administração (/painel-devaadmin/)
      input: {
        vitrine: fileURLToPath(new URL('./index.html', import.meta.url)),
        painel: fileURLToPath(new URL(`./${PASTA_PAINEL}/index.html`, import.meta.url)),
      },
    },
  },
});
