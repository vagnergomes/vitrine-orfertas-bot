import { obterConfigLoja } from '../../config/lojas';
import type { LojaContagem } from '../../types/oferta';
import { IconeLoja } from './IconeLoja';

const classeBase =
  'inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600';
const classeAtivo = 'bg-brand-600 text-white';
const classeInativo =
  'bg-white text-slate-700 ring-1 ring-slate-200 ring-inset hover:bg-slate-50 hover:ring-slate-300';

interface FiltroLojasProps {
  lojas: LojaContagem[];
  /** Loja selecionada; `null` = todas. */
  selecionada: string | null;
  onSelecionar: (loja: string | null) => void;
}

/** Botões de loja. Quebram linha no celular e ficam em uma linha no desktop. */
export function FiltroLojas({ lojas, selecionada, onSelecionar }: FiltroLojasProps) {
  return (
    <div className="scrollbar-none flex min-w-0 flex-1 flex-wrap items-center gap-1.5 sm:gap-2 lg:flex-nowrap lg:overflow-x-auto">
      <button
        type="button"
        onClick={() => onSelecionar(null)}
        aria-pressed={selecionada === null}
        className={`${classeBase} ${selecionada === null ? classeAtivo : classeInativo}`}
      >
        Todas
      </button>

      {lojas.map(({ nome: loja }) => {
        const { nomeExibicao } = obterConfigLoja(loja);
        const ativa = selecionada === loja;

        return (
          <button
            key={loja}
            type="button"
            onClick={() => onSelecionar(loja)}
            aria-pressed={ativa}
            className={`${classeBase} ${ativa ? classeAtivo : classeInativo}`}
          >
            <IconeLoja key={loja} loja={loja} tamanho="sm" />
            <span>{nomeExibicao}</span>
          </button>
        );
      })}
    </div>
  );
}
