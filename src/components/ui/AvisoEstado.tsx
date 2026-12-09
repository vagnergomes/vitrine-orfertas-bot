import type { ReactNode } from 'react';

interface AvisoEstadoProps {
  icone: ReactNode;
  titulo: string;
  descricao: string;
  /** Botão de ação (ex.: "Tentar novamente", "Limpar filtros"). */
  acao?: ReactNode;
  tom?: 'neutro' | 'erro';
}

/** Caixa centralizada para estados como lista vazia ou erro de carregamento. */
export function AvisoEstado({ icone, titulo, descricao, acao, tom = 'neutro' }: AvisoEstadoProps) {
  const estilos =
    tom === 'erro'
      ? { caixa: 'border-rose-200 shadow-xs', icone: 'bg-rose-50 text-rose-500' }
      : { caixa: 'border-dashed border-slate-300', icone: 'bg-slate-100 text-slate-400' };

  return (
    <div
      className={`mx-auto flex max-w-md flex-col items-center rounded-2xl border bg-white px-6 py-12 text-center ${estilos.caixa}`}
    >
      <div className={`flex h-12 w-12 items-center justify-center rounded-full ${estilos.icone}`}>
        {icone}
      </div>
      <h2 className="mt-4 font-bold text-slate-800">{titulo}</h2>
      <p className="mt-1 text-sm text-slate-500">{descricao}</p>
      {acao && <div className="mt-5">{acao}</div>}
    </div>
  );
}
