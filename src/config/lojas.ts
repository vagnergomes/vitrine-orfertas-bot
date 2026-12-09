interface LojaConhecida {
  rotulo: string;
  dominio: string;
  corBadge: string;
}

const MERCADO_LIVRE: LojaConhecida = {
  rotulo: 'Mercado Livre',
  dominio: 'mercadolivre.com.br',
  corBadge: 'bg-amber-400 text-slate-950',
};
const AMAZON: LojaConhecida = {
  rotulo: 'Amazon',
  dominio: 'amazon.com.br',
  corBadge: 'bg-slate-900 text-amber-300',
};
const MAGALU: LojaConhecida = {
  rotulo: 'Magazine Luiza',
  dominio: 'magazineluiza.com.br',
  corBadge: 'bg-sky-600 text-white',
};
const SHOPEE: LojaConhecida = {
  rotulo: 'Shopee',
  dominio: 'shopee.com.br',
  corBadge: 'bg-orange-600 text-white',
};
const KABUM: LojaConhecida = {
  rotulo: 'KaBuM!',
  dominio: 'kabum.com.br',
  corBadge: 'bg-orange-500 text-white',
};

/** Nomes de loja (em minúsculas) como podem vir do banco, apontando para a loja conhecida. */
const LOJAS_CONHECIDAS: Record<string, LojaConhecida> = {
  ml: MERCADO_LIVRE,
  mercadolivre: MERCADO_LIVRE,
  'mercado livre': MERCADO_LIVRE,
  amazon: AMAZON,
  magalu: MAGALU,
  magazine: MAGALU,
  'magazine luiza': MAGALU,
  shopee: SHOPEE,
  kabum: KABUM,
  'kabum!': KABUM,
};

const COR_BADGE_PADRAO = 'bg-slate-900/85 text-white';

function urlFavicon(dominio: string) {
  return `https://www.google.com/s2/favicons?domain=${dominio}&sz=64`;
}

/** Lojas que o bot não reconheceu (gravadas como "DESCONHECIDA") aparecem como "Outras". */
export function ehLojaDesconhecida(loja?: string | null) {
  return (loja || '').trim().toLowerCase() === 'desconhecida';
}

/** Nome para exibir, favicon e cor do selo de uma loja. */
export function obterConfigLoja(loja?: string | null) {
  const original = (loja || '').trim();
  const chave = original.toLowerCase();

  if (ehLojaDesconhecida(original)) {
    return { nomeExibicao: 'Outras', faviconUrl: null, corBadge: COR_BADGE_PADRAO };
  }

  const conhecida = LOJAS_CONHECIDAS[chave];
  if (conhecida) {
    return {
      nomeExibicao: conhecida.rotulo,
      faviconUrl: urlFavicon(conhecida.dominio),
      corBadge: conhecida.corBadge,
    };
  }

  // Se vier um domínio no campo loja (ex: aliexpress.com), tenta buscar o favicon dele
  const dominioLimpo = chave.replace(/^https?:\/\//, '').split('/')[0];
  const pareceDominio = dominioLimpo.includes('.');

  return {
    nomeExibicao: original || 'Loja',
    faviconUrl: pareceDominio ? urlFavicon(dominioLimpo) : null,
    corBadge: COR_BADGE_PADRAO,
  };
}
