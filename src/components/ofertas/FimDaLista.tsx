import type { Ref } from 'react';
import { LoaderCircle, RefreshCw } from 'lucide-react';

interface FimDaListaProps {
  /** Ref do marcador que dispara a rolagem infinita. */
  sentinelaRef: Ref<HTMLDivElement>;
  temMais: boolean;
  carregandoMais: boolean;
  erroMais: boolean;
  /** Mostra "Você chegou ao fim" (só faz sentido depois de rolar além da primeira página). */
  mostrarFim: boolean;
  onTentarNovamente: () => void;
}

/** Rodapé da lista: carregando mais, erro ao carregar mais ou aviso de fim. */
export function FimDaLista({
  sentinelaRef,
  temMais,
  carregandoMais,
  erroMais,
  mostrarFim,
  onTentarNovamente,
}: FimDaListaProps) {
  if (erroMais) {
    return (
      <div className="flex flex-col items-center gap-3 py-8 text-sm text-slate-500">
        Não foi possível carregar mais ofertas.
        <button
          type="button"
          onClick={onTentarNovamente}
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 font-semibold text-brand-700 ring-1 ring-brand-200 transition ring-inset hover:bg-brand-50"
        >
          <RefreshCw className="h-4 w-4" />
          Tentar novamente
        </button>
      </div>
    );
  }

  if (temMais) {
    return (
      <div ref={sentinelaRef} className="flex justify-center py-8">
        {carregandoMais && (
          <span className="inline-flex items-center gap-2 text-sm text-slate-500">
            <LoaderCircle className="h-4 w-4 animate-spin text-brand-500" />
            Carregando mais ofertas...
          </span>
        )}
      </div>
    );
  }

  if (mostrarFim) {
    return <p className="py-8 text-center text-xs text-slate-400">Você chegou ao fim das ofertas.</p>;
  }

  return null;
}
