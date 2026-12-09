import { useEffect, useState } from 'react';
import { buscarConfigVitrine, CONFIG_PADRAO, lerConfigDoCache } from '../services/config';
import type { ConfigVitrine } from '../types/config';

function mesmaConfig(a: ConfigVitrine | null, b: ConfigVitrine) {
  return a?.itens_por_pagina === b.itens_por_pagina && a?.subtitulo === b.subtitulo;
}

/**
 * Configuração da vitrine. Abre na hora com a última versão guardada no navegador
 * e confere o banco em seguida; se mudou, atualiza.
 * `carregada` fica true assim que há uma configuração (do cache ou do banco).
 */
export function useConfigVitrine() {
  const [config, setConfig] = useState<ConfigVitrine | null>(() => lerConfigDoCache());

  useEffect(() => {
    let ativo = true;
    buscarConfigVitrine().then((atual) => {
      if (ativo) setConfig((anterior) => (mesmaConfig(anterior, atual) ? anterior : atual));
    });
    return () => {
      ativo = false;
    };
  }, []);

  return { config: config ?? CONFIG_PADRAO, carregada: config !== null };
}
