import { useState } from 'react';
import { ExternalLink, ImageOff, Pencil, Trash2 } from 'lucide-react';
import { obterConfigLoja } from '../../config/lojas';
import { resolverUrlImagem } from '../../lib/supabase';
import type { OfertaAdmin } from '../../services/admin';
import { formatarData } from '../../utils/datas';
import { formatarPreco, interpretarDescricao } from '../../utils/descricao';
import { classesBotao } from '../ui/botoes';
import { Interruptor } from '../ui/Interruptor';

interface LinhaOfertaAdminProps {
  oferta: OfertaAdmin;
  onAlternarAtivo: (oferta: OfertaAdmin) => Promise<void>;
  onEditar: (oferta: OfertaAdmin) => void;
  onApagar: (oferta: OfertaAdmin) => void;
}

export function LinhaOfertaAdmin({ oferta, onAlternarAtivo, onEditar, onApagar }: LinhaOfertaAdminProps) {
  const [salvando, setSalvando] = useState(false);
  const [erroImagem, setErroImagem] = useState(false);

  const info = interpretarDescricao(oferta.descricao);
  const titulo = info.titulo || 'Sem título';
  const ativa = oferta.ativo === true;

  async function alternar() {
    setSalvando(true);
    try {
      await onAlternarAtivo(oferta);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <li
      className={`flex gap-3 rounded-xl border bg-white p-3 transition ${
        ativa ? 'border-slate-200' : 'border-slate-200 bg-slate-50/80'
      }`}
    >
      <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-100 bg-white">
        {oferta.imagem_url && !erroImagem ? (
          <img
            src={resolverUrlImagem(oferta.imagem_url)}
            alt=""
            loading="lazy"
            decoding="async"
            onError={() => setErroImagem(true)}
            className={`h-full w-full object-contain ${ativa ? '' : 'opacity-50 grayscale'}`}
          />
        ) : (
          <ImageOff className="h-5 w-5 text-slate-300" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p
          title={titulo}
          className={`line-clamp-2 text-sm leading-snug font-medium ${ativa ? 'text-slate-800' : 'text-slate-500'}`}
        >
          {titulo}
        </p>
        <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500">
          <span className="font-medium text-slate-600">{obterConfigLoja(oferta.loja).nomeExibicao}</span>
          <span aria-hidden>·</span>
          <span>{formatarData(oferta.created_at)}</span>
          {info.precoAtual !== null && (
            <>
              <span aria-hidden>·</span>
              <span className="font-semibold text-slate-700">{formatarPreco(info.precoAtual)}</span>
            </>
          )}
        </p>

        <div className="mt-2 flex items-center gap-2">
          <label className="inline-flex items-center gap-2 text-xs text-slate-600">
            <Interruptor
              ligado={ativa}
              onChange={alternar}
              rotulo={ativa ? 'Desativar oferta' : 'Ativar oferta'}
              desabilitado={salvando}
            />
            <span className={ativa ? 'font-medium text-green-700' : 'text-slate-500'}>
              {ativa ? 'Ativa' : 'Inativa'}
            </span>
          </label>

          <div className="ml-auto flex items-center gap-1.5">
            {oferta.link_final && (
              <a
                href={oferta.link_final}
                target="_blank"
                rel="noopener noreferrer"
                className={classesBotao.icone}
                title="Abrir link da oferta"
                aria-label="Abrir link da oferta"
              >
                <ExternalLink className="h-4 w-4" />
              </a>
            )}
            <button
              type="button"
              onClick={() => onEditar(oferta)}
              className={classesBotao.icone}
              title="Editar"
              aria-label="Editar oferta"
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onApagar(oferta)}
              className={`${classesBotao.icone} hover:bg-rose-50 hover:text-rose-600 hover:ring-rose-200`}
              title="Apagar"
              aria-label="Apagar oferta"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </li>
  );
}
