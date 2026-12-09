import { supabase } from '../lib/supabase';
import type { FiltrosOfertas, LojaContagem, Oferta } from '../types/oferta';

const TABELA = 'ofertas_bot';
const COLUNAS_OFERTA = 'id, created_at, descricao, loja, link_final, imagem_url';

// A lista de lojas muda pouco: fica guardada no navegador para não consultar o banco a cada visita
const CACHE_LOJAS_CHAVE = 'vitrine:lojas';
const CACHE_LOJAS_MS = 10 * 60 * 1000;

/** Escapa os curingas do LIKE (% e _) para buscar o texto literalmente. */
function escaparLike(texto: string) {
  return texto.replace(/[\\%_]/g, (c) => `\\${c}`);
}

/** Busca uma página de ofertas ativas, das mais novas para as mais antigas. */
export async function buscarPaginaOfertas(
  inicio: number,
  filtros: FiltrosOfertas,
  tamanhoPagina: number
): Promise<Oferta[]> {
  let consulta = supabase.from(TABELA).select(COLUNAS_OFERTA).eq('ativo', true);

  if (filtros.busca) {
    consulta = consulta.ilike('descricao', `%${escaparLike(filtros.busca)}%`);
  }
  if (filtros.loja) {
    consulta = consulta.ilike('loja', escaparLike(filtros.loja));
  }

  const { data, error } = await consulta
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .range(inicio, inicio + tamanhoPagina - 1);

  if (error) throw new Error(error.message);
  return (data || []) as Oferta[];
}

/** Lojas que têm ofertas ativas, em ordem alfabética. Usa cache de 10 minutos. */
export async function buscarLojasAtivas({ ignorarCache = false } = {}): Promise<LojaContagem[]> {
  if (!ignorarCache) {
    try {
      const salvo = JSON.parse(sessionStorage.getItem(CACHE_LOJAS_CHAVE) || 'null');
      if (salvo && Date.now() - salvo.em < CACHE_LOJAS_MS) {
        return salvo.lojas as LojaContagem[];
      }
    } catch {
      // cache inválido: segue para o banco
    }
  }

  const { data, error } = await supabase
    .from(TABELA)
    .select('loja')
    .eq('ativo', true)
    .not('loja', 'is', null);

  if (error) throw new Error(error.message);

  // Agrupa ignorando maiúsculas/minúsculas e espaços nas pontas
  const contagem = new Map<string, LojaContagem>();
  (data || []).forEach(({ loja }: { loja: string | null }) => {
    const nome = (loja || '').trim();
    if (!nome) return;
    const chave = nome.toLowerCase();
    const atual = contagem.get(chave);
    if (atual) atual.total += 1;
    else contagem.set(chave, { nome, total: 1 });
  });

  const lojas = Array.from(contagem.values()).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));

  try {
    sessionStorage.setItem(CACHE_LOJAS_CHAVE, JSON.stringify({ em: Date.now(), lojas }));
  } catch {
    // sem espaço ou modo privado: segue sem cache
  }

  return lojas;
}
