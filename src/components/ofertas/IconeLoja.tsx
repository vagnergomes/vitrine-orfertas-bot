import { useState } from 'react';
import { Store } from 'lucide-react';
import { obterConfigLoja } from '../../config/lojas';

interface IconeLojaProps {
  loja?: string | null;
  tamanho?: 'sm' | 'md';
}

/** Favicon da loja; se não houver ou falhar, mostra um ícone genérico de loja. */
export function IconeLoja({ loja, tamanho = 'sm' }: IconeLojaProps) {
  const [erroIcone, setErroIcone] = useState(false);
  const { nomeExibicao, faviconUrl } = obterConfigLoja(loja);

  const classeDimensao = tamanho === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5';

  if (!faviconUrl || erroIcone) {
    return <Store className={`${classeDimensao} shrink-0`} />;
  }

  return (
    <img
      src={faviconUrl}
      alt={nomeExibicao}
      loading="lazy"
      decoding="async"
      onError={() => setErroIcone(true)}
      className={`${classeDimensao} shrink-0 rounded-xs bg-white object-contain p-0.5`}
    />
  );
}
