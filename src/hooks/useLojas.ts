import { useCallback, useEffect, useMemo, useState } from 'react';
import { ehLojaDesconhecida } from '../config/lojas';
import { buscarLojasAtivas } from '../services/ofertas';
import type { LojaContagem } from '../types/oferta';

/** Lojas para os filtros. "Outras" (loja não reconhecida) fica sempre por último. */
export function useLojas() {
  const [lojas, setLojas] = useState<LojaContagem[]>([]);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let ativo = true;

    // Ao recarregar de propósito, ignora o cache
    buscarLojasAtivas({ ignorarCache: tentativa > 0 })
      .then((lista) => {
        if (ativo) setLojas(lista);
      })
      .catch((erro: Error) => console.error('Erro ao buscar lojas:', erro.message));

    return () => {
      ativo = false;
    };
  }, [tentativa]);

  const lojasOrdenadas = useMemo(
    () =>
      [...lojas].sort(
        (a, b) => Number(ehLojaDesconhecida(a.nome)) - Number(ehLojaDesconhecida(b.nome))
      ),
    [lojas]
  );

  const recarregar = useCallback(() => setTentativa((t) => t + 1), []);

  return { lojas: lojasOrdenadas, recarregar };
}
