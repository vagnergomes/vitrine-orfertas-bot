import { supabase } from '../lib/supabase';
import type { ConfigVitrine } from '../types/config';

/** Valores usados se a tabela de configuração não existir ou falhar. */
export const CONFIG_PADRAO: ConfigVitrine = {
  itens_por_pagina: 12,
  subtitulo: 'As promoções ativas mais recentes',
};

// Última configuração lida, guardada no navegador para a vitrine abrir sem esperar o banco
const CACHE_CONFIG_CHAVE = 'vitrine:config';

export function limparCacheConfig() {
  try {
    localStorage.removeItem(CACHE_CONFIG_CHAVE);
  } catch {
    // ignora
  }
}

/** Última configuração guardada neste navegador (ou null se não houver). */
export function lerConfigDoCache(): ConfigVitrine | null {
  try {
    const salvo = JSON.parse(localStorage.getItem(CACHE_CONFIG_CHAVE) || 'null');
    return salvo ? { ...CONFIG_PADRAO, ...salvo } : null;
  } catch {
    return null;
  }
}

/** Lê a configuração atual no banco. Nunca falha: em caso de erro devolve CONFIG_PADRAO. */
export async function buscarConfigVitrine(): Promise<ConfigVitrine> {
  try {
    const { data, error } = await supabase
      .from('config_vitrine')
      .select('itens_por_pagina, subtitulo')
      .eq('id', 1)
      .maybeSingle();

    if (error || !data) {
      if (error) console.warn('Configuração da vitrine indisponível:', error.message);
      return CONFIG_PADRAO;
    }

    const config: ConfigVitrine = { ...CONFIG_PADRAO, ...data };
    try {
      localStorage.setItem(CACHE_CONFIG_CHAVE, JSON.stringify(config));
    } catch {
      // sem espaço ou modo privado: segue sem cache
    }
    return config;
  } catch {
    return CONFIG_PADRAO;
  }
}
