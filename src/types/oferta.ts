/** Oferta como vem da tabela `ofertas_bot` (apenas as colunas que a vitrine usa). */
export interface Oferta {
  id: number | string;
  created_at: string;
  descricao?: string | null;
  loja?: string | null;
  link_final?: string | null;
  imagem_url?: string | null;
}

/** Loja que aparece nos filtros, com a quantidade de ofertas ativas dela. */
export interface LojaContagem {
  nome: string;
  total: number;
}

/** Filtros aplicados na consulta de ofertas. `loja: null` significa todas as lojas. */
export interface FiltrosOfertas {
  busca: string;
  loja: string | null;
}
