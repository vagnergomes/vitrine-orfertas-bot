import type { ReactNode } from 'react';
import { Cabecalho } from './Cabecalho';
import { Rodape } from './Rodape';

interface LayoutPrincipalProps {
  subtitulo?: string;
  acoesCabecalho?: ReactNode;
  barraFerramentas?: ReactNode;
  /** Mostra o rodapé com o aviso de preços (padrão: sim). */
  mostrarRodape?: boolean;
  children: ReactNode;
}

/** Moldura comum a todas as páginas: fundo, cabeçalho, área de conteúdo e rodapé. */
export function LayoutPrincipal({
  subtitulo,
  acoesCabecalho,
  barraFerramentas,
  mostrarRodape = true,
  children,
}: LayoutPrincipalProps) {
  return (
    <div className="flex min-h-screen flex-col bg-linear-to-b from-brand-50/60 via-slate-50 to-slate-50 text-slate-900">
      <Cabecalho subtitulo={subtitulo} acoes={acoesCabecalho} barraFerramentas={barraFerramentas} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-3 py-4 sm:px-6 sm:py-6">{children}</main>

      {mostrarRodape && <Rodape />}
    </div>
  );
}
