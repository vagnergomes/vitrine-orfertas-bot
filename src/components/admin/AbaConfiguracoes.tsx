import { useEffect, useState, type FormEvent } from 'react';
import { LoaderCircle } from 'lucide-react';
import type { Notificacao } from '../../hooks/useNotificacao';
import { buscarConfigAdmin, salvarConfig } from '../../services/admin';
import { LIMITES_ITENS_POR_PAGINA, type ConfigVitrine } from '../../types/config';
import { classesBotao } from '../ui/botoes';

const classeCampo =
  'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-500/10';

interface AbaConfiguracoesProps {
  notificar: (texto: string, tipo?: Notificacao['tipo']) => void;
}

export function AbaConfiguracoes({ notificar }: AbaConfiguracoesProps) {
  const [config, setConfig] = useState<ConfigVitrine | null>(null);
  const [erroCarregar, setErroCarregar] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    buscarConfigAdmin()
      .then(setConfig)
      .catch((e: Error) => setErroCarregar(e.message));
  }, []);

  async function salvar(e: FormEvent) {
    e.preventDefault();
    if (!config) return;
    setSalvando(true);
    try {
      await salvarConfig({ ...config, subtitulo: config.subtitulo.trim() });
      notificar('Configurações salvas');
    } catch (e) {
      notificar((e as Error).message, 'erro');
    } finally {
      setSalvando(false);
    }
  }

  if (erroCarregar) {
    return (
      <div className="rounded-xl border border-rose-200 bg-white p-5 text-sm text-rose-700">
        Não foi possível ler as configurações: {erroCarregar}
      </div>
    );
  }

  if (!config) {
    return (
      <div className="flex justify-center py-16 text-slate-400">
        <LoaderCircle className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  const { minimo, maximo } = LIMITES_ITENS_POR_PAGINA;

  return (
    <form
      onSubmit={salvar}
      className="max-w-xl space-y-5 rounded-xl border border-slate-200 bg-white p-5"
    >
      <div>
        <label htmlFor="campo-itens" className="mb-1 block text-sm font-semibold text-slate-700">
          Ofertas por carregamento
        </label>
        <p className="mb-2 text-xs text-slate-500">
          Quantas ofertas vêm em cada carregamento: ao abrir a vitrine e a cada rolagem até o
          fim. Se couber mais que isso na tela, a vitrine já busca o próximo lote para preencher.
          Menos ofertas por vez = menos consumo do Supabase.
        </p>
        <input
          id="campo-itens"
          type="number"
          min={minimo}
          max={maximo}
          required
          value={config.itens_por_pagina}
          onChange={(e) => setConfig({ ...config, itens_por_pagina: Number(e.target.value) })}
          className={`${classeCampo} max-w-32`}
        />
        <p className="mt-1 text-[11px] text-slate-400">
          Entre {minimo} e {maximo}. Múltiplos de 4 preenchem as linhas da grade por igual.
        </p>
      </div>

      <div>
        <label htmlFor="campo-subtitulo" className="mb-1 block text-sm font-semibold text-slate-700">
          Subtítulo do cabeçalho
        </label>
        <input
          id="campo-subtitulo"
          type="text"
          maxLength={120}
          required
          value={config.subtitulo}
          onChange={(e) => setConfig({ ...config, subtitulo: e.target.value })}
          className={classeCampo}
        />
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <p className="text-[11px] text-slate-400">
          A vitrine aplica a mudança na próxima vez que for aberta ou recarregada.
        </p>
        <button type="submit" disabled={salvando} className={classesBotao.primario}>
          {salvando ? 'Salvando...' : 'Salvar'}
        </button>
      </div>
    </form>
  );
}
