import { BUCKET_NAME, supabase } from '../lib/supabase';
import type { ConfigVitrine } from '../types/config';
import type { Oferta } from '../types/oferta';
import { limparCacheConfig } from './config';

const TABELA = 'ofertas_bot';
const COLUNAS_ADMIN = 'id, created_at, descricao, loja, link_final, imagem_url, ativo';
const SEM_PERMISSAO =
  'O banco recusou a alteração. Confira se seu usuário está na tabela "admins" (veja supabase/admin.sql).';

export const TAMANHO_PAGINA_ADMIN = 20;

export interface OfertaAdmin extends Oferta {
  ativo: boolean | null;
}

export type FiltroStatus = 'todas' | 'ativas' | 'inativas';

export type CamposEditaveis = Pick<OfertaAdmin, 'descricao' | 'loja' | 'link_final' | 'ativo'>;

/** Traduz erros comuns do banco para uma mensagem que diz o que fazer. */
function erroDoBanco(mensagem: string) {
  const semGrant = mensagem.match(/permission denied for (?:table|function) (\w+)/i);
  if (semGrant) {
    return new Error(
      `O banco não liberou o acesso a "${semGrant[1]}" para usuários logados. ` +
        'Rode a seção 4b (grants) do supabase/admin.sql no SQL Editor.'
    );
  }
  return new Error(mensagem);
}

function escaparLike(texto: string) {
  return texto.replace(/[\\%_]/g, (c) => `\\${c}`);
}

/* ------------------------------ Acesso ------------------------------ */

export async function entrar(email: string, senha: string) {
  const { error } = await supabase.auth.signInWithPassword({ email, password: senha });
  if (error) {
    throw new Error(
      /invalid login credentials/i.test(error.message)
        ? 'E-mail ou senha incorretos.'
        : error.message
    );
  }
}

export async function sair() {
  await supabase.auth.signOut();
}

/**
 * True se o usuário logado está cadastrado na tabela `admins`.
 * Usa a função `eh_admin()` do banco, a mesma que as regras de segurança usam.
 */
export async function verificarAdmin(): Promise<boolean> {
  const { data, error } = await supabase.rpc('eh_admin');
  if (error) throw erroDoBanco(error.message);
  return data === true;
}

/* ------------------------------ Ofertas ------------------------------ */

/** Lista ofertas (ativas e inativas), das mais novas para as mais antigas. */
export async function listarOfertasAdmin(
  inicio: number,
  filtros: { busca: string; status: FiltroStatus }
): Promise<OfertaAdmin[]> {
  let consulta = supabase.from(TABELA).select(COLUNAS_ADMIN);

  if (filtros.busca) consulta = consulta.ilike('descricao', `%${escaparLike(filtros.busca)}%`);
  if (filtros.status === 'ativas') consulta = consulta.eq('ativo', true);
  if (filtros.status === 'inativas') consulta = consulta.or('ativo.is.null,ativo.eq.false');

  const { data, error } = await consulta
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .range(inicio, inicio + TAMANHO_PAGINA_ADMIN - 1);

  if (error) throw erroDoBanco(error.message);
  return (data || []) as OfertaAdmin[];
}

export async function atualizarOferta(
  id: OfertaAdmin['id'],
  campos: Partial<CamposEditaveis>
): Promise<OfertaAdmin> {
  const { data, error } = await supabase
    .from(TABELA)
    .update(campos)
    .eq('id', id)
    .select(COLUNAS_ADMIN);

  if (error) throw erroDoBanco(error.message);
  // Com RLS, uma alteração recusada não dá erro: só não devolve nenhuma linha
  if (!data || data.length === 0) throw new Error(SEM_PERMISSAO);
  return data[0] as OfertaAdmin;
}

/** Caminho do arquivo dentro do bucket, se a imagem for do nosso Storage. */
function caminhoNoBucket(imagemUrl?: string | null): string | null {
  const valor = (imagemUrl || '').trim();
  if (!valor) return null;

  if (/^https?:\/\//i.test(valor)) {
    const marcador = new RegExp(`/storage/v1/object/public/${BUCKET_NAME}/`, 'i');
    const partes = valor.split(marcador);
    return partes.length === 2 ? decodeURIComponent(partes[1].split('?')[0]) : null;
  }

  return valor.replace(/^\/+/, '').replace(new RegExp(`^${BUCKET_NAME}/`, 'i'), '');
}

/** Apaga a oferta e, se a imagem estiver no nosso Storage, apaga a imagem também. */
export async function apagarOferta(oferta: OfertaAdmin) {
  const { data, error } = await supabase.from(TABELA).delete().eq('id', oferta.id).select('id');
  if (error) throw erroDoBanco(error.message);
  if (!data || data.length === 0) throw new Error(SEM_PERMISSAO);

  const caminho = caminhoNoBucket(oferta.imagem_url);
  if (caminho) {
    const { error: erroImagem } = await supabase.storage.from(BUCKET_NAME).remove([caminho]);
    // A oferta já foi apagada; falha na imagem só deixa um arquivo sobrando no Storage
    if (erroImagem) console.warn('Oferta apagada, mas a imagem não:', erroImagem.message);
  }
}

/* --------------------------- Configurações --------------------------- */

export async function buscarConfigAdmin(): Promise<ConfigVitrine> {
  const { data, error } = await supabase
    .from('config_vitrine')
    .select('itens_por_pagina, subtitulo')
    .eq('id', 1)
    .maybeSingle();
  if (error) throw erroDoBanco(error.message);
  if (!data) throw new Error('Tabela "config_vitrine" vazia. Rode o supabase/admin.sql.');
  return data as ConfigVitrine;
}

export async function salvarConfig(config: ConfigVitrine): Promise<void> {
  const { data, error } = await supabase
    .from('config_vitrine')
    .update({ ...config, atualizado_em: new Date().toISOString() })
    .eq('id', 1)
    .select('id');
  if (error) throw erroDoBanco(error.message);
  if (!data || data.length === 0) throw new Error(SEM_PERMISSAO);
  limparCacheConfig();
}
