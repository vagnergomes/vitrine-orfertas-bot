import { useState } from 'react';
import { Flame, ImageOff } from 'lucide-react';
import { obterConfigLoja } from '../../config/lojas';
import { resolverUrlImagem } from '../../lib/supabase';
import { IconeLoja } from './IconeLoja';

interface CardOfertaImagemProps {
  imagemUrl?: string | null;
  alt: string;
  /** Loja para o selo no canto; sem loja, o selo não aparece. */
  loja?: string | null;
  /** Mostra o selo "Novo". */
  nova?: boolean;
}

export function CardOfertaImagem({ imagemUrl, alt, loja, nova }: CardOfertaImagemProps) {
  const [erroImagem, setErroImagem] = useState(false);

  const src = resolverUrlImagem(imagemUrl);
  const mostrarFallback = erroImagem || !imagemUrl;
  const { nomeExibicao, corBadge } = obterConfigLoja(loja);

  return (
    <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden border-b border-slate-100 bg-white p-4">
      {loja && (
        <span
          className={`absolute top-2 left-2 z-10 inline-flex max-w-[75%] items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase shadow-sm ${corBadge}`}
        >
          <IconeLoja key={loja} loja={loja} tamanho="sm" />
          <span className="truncate">{nomeExibicao}</span>
        </span>
      )}

      {nova && (
        <span className="absolute top-2 right-2 z-10 inline-flex items-center gap-0.5 rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-bold tracking-wide text-white uppercase shadow-sm">
          <Flame className="h-3 w-3" />
          Novo
        </span>
      )}

      {mostrarFallback ? (
        <div className="flex flex-col items-center justify-center gap-1.5 text-slate-300">
          <ImageOff className="h-8 w-8" />
          <span className="text-[11px] font-medium text-slate-400">Sem imagem</span>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          onError={() => setErroImagem(true)}
          className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
        />
      )}
    </div>
  );
}
