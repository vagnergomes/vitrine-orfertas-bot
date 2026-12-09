/** Classes padrão de botão, para manter o visual igual em todas as telas. */
const base =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60';

export const classesBotao = {
  primario: `${base} bg-brand-600 text-white hover:bg-brand-700 focus-visible:outline-brand-600`,
  secundario: `${base} bg-white text-slate-700 ring-1 ring-slate-200 ring-inset hover:bg-slate-50 focus-visible:outline-brand-600`,
  perigo: `${base} bg-rose-600 text-white hover:bg-rose-700 focus-visible:outline-rose-600`,
  /** Botão pequeno só com ícone (ações em listas). */
  icone:
    'inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 ring-1 ring-slate-200 transition ring-inset hover:bg-slate-50 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-50',
};
