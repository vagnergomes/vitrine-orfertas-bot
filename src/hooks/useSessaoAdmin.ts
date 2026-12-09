import { useEffect, useRef, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { verificarAdmin } from '../services/admin';

export type EstadoSessao = 'carregando' | 'deslogado' | 'sem-permissao' | 'admin';

/** Acompanha o login do Supabase e verifica se o usuário logado é administrador. */
export function useSessaoAdmin() {
  const [sessao, setSessao] = useState<Session | null>(null);
  const [estado, setEstado] = useState<EstadoSessao>('carregando');
  /** Erro técnico ao verificar a permissão (ajuda a diagnosticar). */
  const [erro, setErro] = useState<string | null>(null);
  const ultimoUsuario = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    let ativo = true;

    async function avaliar(novaSessao: Session | null) {
      setSessao(novaSessao);
      if (!novaSessao) {
        setEstado('deslogado');
        return;
      }
      setEstado('carregando');
      setErro(null);
      try {
        const ehAdmin = await verificarAdmin();
        if (ativo) setEstado(ehAdmin ? 'admin' : 'sem-permissao');
      } catch (e) {
        if (!ativo) return;
        setErro((e as Error).message);
        setEstado('sem-permissao');
      }
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_evento, novaSessao) => {
      // Não chamar o Supabase dentro deste callback (pode travar): agenda para depois
      setTimeout(() => {
        if (!ativo) return;
        const usuario = novaSessao?.user.id ?? null;
        if (usuario !== ultimoUsuario.current) {
          ultimoUsuario.current = usuario;
          avaliar(novaSessao);
        } else {
          setSessao(novaSessao); // só renovação de token
        }
      }, 0);
    });

    return () => {
      ativo = false;
      subscription.unsubscribe();
    };
  }, []);

  return { sessao, estado, erro };
}
