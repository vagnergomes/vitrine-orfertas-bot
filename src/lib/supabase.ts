import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const BUCKET_NAME = 'imagens-ofertas-bot';

export function resolverUrlImagem(caminhoOuUrl?: string | null): string {
  if (!caminhoOuUrl) {
    return 'https://placehold.co/400x400?text=Sem+Imagem';
  }

  const limpo = caminhoOuUrl.trim();
  if (!limpo) {
    return 'https://placehold.co/400x400?text=Sem+Imagem';
  }

  if (/^https?:\/\//i.test(limpo)) {
    // Corrige eventual divergência de caixa no nome do bucket dentro de URLs do Storage
    return limpo.replace(
      /\/storage\/v1\/object\/public\/imagens-ofertas-bot\//i,
      `/storage/v1/object/public/${BUCKET_NAME}/`
    );
  }

  const pathNormalizado = limpo
    .replace(/^\/+/, '')
    .replace(new RegExp(`^${BUCKET_NAME}/`, 'i'), '');

  const { data } = supabase.storage
    .from(BUCKET_NAME)
    .getPublicUrl(pathNormalizado);

  return data.publicUrl;
}