import { useCallback, useEffect, useState } from 'react';

export interface Notificacao {
  id: number;
  texto: string;
  tipo: 'sucesso' | 'erro';
}

/** Mensagem rápida que some sozinha depois de alguns segundos. */
export function useNotificacao(duracaoMs = 3500) {
  const [notificacao, setNotificacao] = useState<Notificacao | null>(null);

  useEffect(() => {
    if (!notificacao) return;
    const timer = setTimeout(() => setNotificacao(null), duracaoMs);
    return () => clearTimeout(timer);
  }, [notificacao, duracaoMs]);

  const notificar = useCallback((texto: string, tipo: Notificacao['tipo'] = 'sucesso') => {
    setNotificacao({ id: Date.now(), texto, tipo });
  }, []);

  return { notificacao, notificar };
}
