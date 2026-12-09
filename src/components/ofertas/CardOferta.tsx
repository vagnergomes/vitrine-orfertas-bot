import { Clock, ExternalLink } from 'lucide-react';
import { ehLojaDesconhecida } from '../../config/lojas';
import type { Oferta } from '../../types/oferta';
import { formatarData, minutosDesde, tempoRelativo } from '../../utils/datas';
import { formatarPreco, interpretarDescricao } from '../../utils/descricao';
import { BotaoCupom } from './BotaoCupom';
import { CardOfertaImagem } from './CardOfertaImagem';

export function CardOferta({ oferta }: { oferta: Oferta }) {
  const nova = minutosDesde(oferta.created_at) < 60;
  const info = interpretarDescricao(oferta.descricao);
  const titulo = info.titulo || 'Oferta disponível';
  const desconto =
    info.precoAntigo && info.precoAtual
      ? Math.round((1 - info.precoAtual / info.precoAntigo) * 100)
      : 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-lg hover:shadow-slate-300/40">
      <CardOfertaImagem
        key={oferta.imagem_url || ''}
        imagemUrl={oferta.imagem_url}
        alt={titulo}
        // Loja não reconhecida fica sem selo
        loja={ehLojaDesconhecida(oferta.loja) ? null : oferta.loja}
        nova={nova}
      />

      <div className="flex flex-1 flex-col p-3">
        <h2
          title={titulo}
          className="line-clamp-2 text-[13px] leading-snug font-medium text-slate-800 sm:text-sm"
        >
          {titulo}
        </h2>

        {(info.precoAtual !== null || info.precoAntigo !== null) && (
          <div className="mt-2">
            {info.precoAntigo !== null && (
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-slate-400 line-through">
                  {formatarPreco(info.precoAntigo)}
                </span>
                {desconto >= 1 && (
                  <span className="rounded bg-green-50 px-1 py-px text-[10px] font-bold text-green-700">
                    -{desconto}%
                  </span>
                )}
              </div>
            )}
            {info.precoAtual !== null && (
              <p className="text-lg leading-tight font-bold tracking-tight text-slate-900 sm:text-xl">
                {formatarPreco(info.precoAtual)}
              </p>
            )}
          </div>
        )}

        {info.parcelamento && (
          <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-500">{info.parcelamento}</p>
        )}

        {info.cupom && <BotaoCupom codigo={info.cupom} />}

        <div className="mt-auto pt-3">
          <span
            className="inline-flex items-center gap-1 text-[11px] text-slate-400"
            title={formatarData(oferta.created_at)}
          >
            <Clock className="h-3 w-3 shrink-0" />
            {tempoRelativo(oferta.created_at)}
          </span>

          {oferta.link_final ? (
            <a
              href={oferta.link_final}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-3 py-2 text-xs font-bold text-white shadow-sm shadow-brand-600/25 transition hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 active:scale-[0.98] sm:text-sm"
            >
              <span>Ver oferta</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0 transition group-hover:translate-x-0.5" />
            </a>
          ) : (
            <span className="mt-2 flex min-h-10 w-full items-center justify-center rounded-xl bg-slate-100 px-3 py-2 text-xs font-medium text-slate-400">
              Link indisponível
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
