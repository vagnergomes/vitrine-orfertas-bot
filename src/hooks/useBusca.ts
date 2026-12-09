import { useCallback, useEffect, useState } from 'react';

export const MINIMO_LETRAS_BUSCA = 3;
const ATRASO_BUSCA_MS = 500;

/**
 * Controla o texto digitado na busca e o termo que de fato vai para o banco:
 * só aplica depois que o usuário para de digitar e com no mínimo 3 letras.
 */
export function useBusca() {
  const [texto, setTexto] = useState('');
  const [termoAplicado, setTermoAplicado] = useState('');

  useEffect(() => {
    const termo = texto.trim();
    const timer = setTimeout(
      () => setTermoAplicado(termo.length >= MINIMO_LETRAS_BUSCA ? termo : ''),
      ATRASO_BUSCA_MS
    );
    return () => clearTimeout(timer);
  }, [texto]);

  // Limpa na hora, sem esperar o atraso (evita uma consulta extra)
  const limpar = useCallback(() => {
    setTexto('');
    setTermoAplicado('');
  }, []);

  return { texto, setTexto, termoAplicado, limpar };
}
