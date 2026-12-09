import type { ReactNode } from 'react';
import { Tag } from 'lucide-react';

interface CabecalhoProps {
  /** Subtítulo abaixo do nome da marca. */
  subtitulo?: string;
  /** Botões ou informações no canto direito, ao lado da marca. */
  acoes?: ReactNode;
  /** Faixa abaixo da marca, para busca e filtros da página. */
  barraFerramentas?: ReactNode;
}

export function Cabecalho({ subtitulo, acoes, barraFerramentas }: CabecalhoProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur-md">
      <div className="h-0.5 w-full bg-linear-to-r from-brand-300 via-brand-500 to-brand-300" />

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Marca + ações */}
        <div className="flex items-center justify-between gap-4 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600 ring-1 ring-brand-100 ring-inset">
              <Tag className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-xl leading-none font-light tracking-tight text-slate-900 sm:text-2xl">
                Devarejo <span className="text-brand-500">Ofertas</span>
              </h1>
              {subtitulo && <p className="mt-1.5 truncate text-xs text-slate-500">{subtitulo}</p>}
            </div>
          </div>

          {acoes && <div className="flex shrink-0 items-center gap-3">{acoes}</div>}
        </div>

        {barraFerramentas && (
          <div className="flex flex-col gap-3 border-t border-slate-100 py-3 lg:flex-row lg:items-center lg:gap-4">
            {barraFerramentas}
          </div>
        )}
      </div>
    </header>
  );
}
