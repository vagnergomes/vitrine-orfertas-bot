/** Configurações da vitrine, editáveis pelo painel (tabela `config_vitrine`). */
export interface ConfigVitrine {
  /** Quantas ofertas vêm por consulta (primeira tela e a cada rolagem). */
  itens_por_pagina: number;
  /** Texto abaixo do nome da marca no cabeçalho. */
  subtitulo: string;
}

export const LIMITES_ITENS_POR_PAGINA = { minimo: 4, maximo: 48 } as const;
