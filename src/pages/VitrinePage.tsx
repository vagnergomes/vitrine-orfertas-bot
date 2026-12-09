import { useState } from 'react';
import { RefreshCw, SearchX, TriangleAlert } from 'lucide-react';
import { LayoutPrincipal } from '../components/layout/LayoutPrincipal';
import { AvisoEstado } from '../components/ui/AvisoEstado';
import { CampoBusca } from '../components/ofertas/CampoBusca';
import { CardOferta } from '../components/ofertas/CardOferta';
import { CardOfertaEsqueleto } from '../components/ofertas/CardOfertaEsqueleto';
import { FiltroLojas } from '../components/ofertas/FiltroLojas';
import { FimDaLista } from '../components/ofertas/FimDaLista';
import { GradeOfertas } from '../components/ofertas/GradeOfertas';
import { MINIMO_LETRAS_BUSCA, useBusca } from '../hooks/useBusca';
import { useConfigVitrine } from '../hooks/useConfigVitrine';
import { useLojas } from '../hooks/useLojas';
import { useOfertas } from '../hooks/useOfertas';
import { useRolagemInfinita } from '../hooks/useRolagemInfinita';

/** Página principal: lista de ofertas ativas com busca, filtro por loja e rolagem infinita. */
export function VitrinePage() {
  const { config, carregada: configCarregada } = useConfigVitrine();
  const busca = useBusca();
  const [lojaSelecionada, setLojaSelecionada] = useState<string | null>(null);
  const { lojas, recarregar: recarregarLojas } = useLojas();
  const {
    ofertas,
    temMais,
    carregando,
    carregandoMais,
    erro,
    erroMais,
    carregarMais,
    recarregar: recarregarOfertas,
  } = useOfertas({
    busca: busca.termoAplicado,
    loja: lojaSelecionada,
    tamanhoPagina: config.itens_por_pagina,
    habilitado: configCarregada,
  });

  const sentinelaRef = useRolagemInfinita<HTMLDivElement>(carregarMais, temMais && !erroMais);

  const filtrosAtivos = busca.termoAplicado !== '' || lojaSelecionada !== null;

  function limparFiltros() {
    busca.limpar();
    setLojaSelecionada(null);
  }

  function recarregarTudo() {
    recarregarOfertas();
    recarregarLojas();
  }

  /*
   * Horário da última atualização + botão de atualizar (desativado).
   * Para reativar: pegue `atualizadoEm` do useOfertas acima e passe
   * acoesCabecalho={acoesCabecalho} para o LayoutPrincipal.
   *
  const acoesCabecalho = (
    <>
      {atualizadoEm && (
        <span className="hidden items-center gap-1.5 text-xs text-slate-500 sm:inline-flex">
          <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
          Atualizado às{' '}
          {atualizadoEm.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
        </span>
      )}
      <button
        type="button"
        onClick={recarregarTudo}
        disabled={carregando}
        aria-label="Atualizar ofertas"
        title="Atualizar ofertas"
        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-500 ring-1 ring-slate-200 transition ring-inset hover:bg-brand-50 hover:text-brand-600 hover:ring-brand-200 disabled:cursor-default disabled:opacity-60"
      >
        <RefreshCw className={`h-4 w-4 ${carregando ? 'animate-spin' : ''}`} />
      </button>
    </>
  );
  */

  return (
    <LayoutPrincipal
      subtitulo={configCarregada ? config.subtitulo : undefined}
      barraFerramentas={
        <>
          <CampoBusca
            valor={busca.texto}
            onChange={busca.setTexto}
            minimoLetras={MINIMO_LETRAS_BUSCA}
          />
          <FiltroLojas
            lojas={lojas}
            selecionada={lojaSelecionada}
            onSelecionar={setLojaSelecionada}
          />
        </>
      }
    >
      {carregando ? (
        <GradeOfertas>
          {Array.from({ length: 8 }).map((_, i) => (
            <CardOfertaEsqueleto key={i} />
          ))}
        </GradeOfertas>
      ) : erro ? (
        <AvisoEstado
          tom="erro"
          icone={<TriangleAlert className="h-6 w-6" />}
          titulo="Não foi possível carregar as ofertas"
          descricao="Verifique sua conexão e tente novamente."
          acao={
            <button
              type="button"
              onClick={recarregarTudo}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              <RefreshCw className="h-4 w-4" />
              Tentar novamente
            </button>
          }
        />
      ) : ofertas.length === 0 ? (
        <AvisoEstado
          icone={<SearchX className="h-6 w-6" />}
          titulo="Nenhuma oferta encontrada"
          descricao={
            filtrosAtivos
              ? 'Tente outro termo de busca ou selecione outra loja.'
              : 'Ainda não há ofertas ativas. Volte daqui a pouco!'
          }
          acao={
            filtrosAtivos && (
              <button
                type="button"
                onClick={limparFiltros}
                className="cursor-pointer rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700"
              >
                Limpar filtros
              </button>
            )
          }
        />
      ) : (
        <>
          {filtrosAtivos && (
            <div className="mb-3 flex items-center justify-between gap-3 text-xs text-slate-500">
              <span className="truncate">
                {busca.termoAplicado && (
                  <>
                    Resultados para{' '}
                    <strong className="font-semibold text-slate-700">“{busca.termoAplicado}”</strong>
                  </>
                )}
              </span>
              <button
                type="button"
                onClick={limparFiltros}
                className="shrink-0 cursor-pointer font-semibold text-brand-700 hover:underline"
              >
                Limpar filtros
              </button>
            </div>
          )}

          <GradeOfertas>
            {ofertas.map((oferta) => (
              <CardOferta key={oferta.id} oferta={oferta} />
            ))}
          </GradeOfertas>

          <FimDaLista
            sentinelaRef={sentinelaRef}
            temMais={temMais}
            carregandoMais={carregandoMais}
            erroMais={erroMais}
            mostrarFim={ofertas.length > config.itens_por_pagina}
            onTentarNovamente={carregarMais}
          />
        </>
      )}
    </LayoutPrincipal>
  );
}
