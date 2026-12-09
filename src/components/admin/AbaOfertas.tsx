import { useMemo, useState } from 'react';
import { LoaderCircle, RefreshCw, SearchX } from 'lucide-react';
import { MINIMO_LETRAS_BUSCA, useBusca } from '../../hooks/useBusca';
import type { Notificacao } from '../../hooks/useNotificacao';
import { useOfertasAdmin } from '../../hooks/useOfertasAdmin';
import { atualizarOferta, type FiltroStatus, type OfertaAdmin } from '../../services/admin';
import { CampoBusca } from '../ofertas/CampoBusca';
import { AvisoEstado } from '../ui/AvisoEstado';
import { classesBotao } from '../ui/botoes';
import { LinhaOfertaAdmin } from './LinhaOfertaAdmin';
import { ModalApagarOferta } from './ModalApagarOferta';
import { ModalEditarOferta } from './ModalEditarOferta';

const OPCOES_STATUS: { valor: FiltroStatus; rotulo: string }[] = [
  { valor: 'todas', rotulo: 'Todas' },
  { valor: 'ativas', rotulo: 'Ativas' },
  { valor: 'inativas', rotulo: 'Inativas' },
];

const LOJAS_SUGERIDAS = ['AMAZON', 'MAGAZINE LUIZA', 'MERCADO LIVRE', 'KABUM', 'SHOPEE', 'DESCONHECIDA'];

interface AbaOfertasProps {
  notificar: (texto: string, tipo?: Notificacao['tipo']) => void;
}

export function AbaOfertas({ notificar }: AbaOfertasProps) {
  const busca = useBusca();
  const [status, setStatus] = useState<FiltroStatus>('todas');
  const [editando, setEditando] = useState<OfertaAdmin | null>(null);
  const [apagando, setApagando] = useState<OfertaAdmin | null>(null);

  const { ofertas, temMais, carregando, carregandoMais, erro, carregarMais, substituir, remover, recarregar } =
    useOfertasAdmin({ busca: busca.termoAplicado, status });

  const sugestoesLoja = useMemo(() => {
    const nomes = new Set(LOJAS_SUGERIDAS);
    ofertas.forEach((o) => o.loja?.trim() && nomes.add(o.loja.trim()));
    return Array.from(nomes).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }, [ofertas]);

  async function alternarAtivo(oferta: OfertaAdmin) {
    try {
      const atualizada = await atualizarOferta(oferta.id, { ativo: !(oferta.ativo === true) });
      substituir(atualizada);
      notificar(atualizada.ativo ? 'Oferta ativada' : 'Oferta desativada');
    } catch (e) {
      notificar((e as Error).message, 'erro');
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <CampoBusca valor={busca.texto} onChange={busca.setTexto} minimoLetras={MINIMO_LETRAS_BUSCA} />

        <div className="flex items-center gap-2 sm:ml-auto">
          <div className="inline-flex rounded-lg bg-white p-0.5 ring-1 ring-slate-200 ring-inset">
            {OPCOES_STATUS.map(({ valor, rotulo }) => (
              <button
                key={valor}
                type="button"
                onClick={() => setStatus(valor)}
                aria-pressed={status === valor}
                className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition ${
                  status === valor ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                {rotulo}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={recarregar}
            disabled={carregando}
            className={classesBotao.icone}
            title="Recarregar lista"
            aria-label="Recarregar lista"
          >
            <RefreshCw className={`h-4 w-4 ${carregando ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {carregando ? (
        <div className="flex justify-center py-16 text-slate-400">
          <LoaderCircle className="h-6 w-6 animate-spin" />
        </div>
      ) : erro && ofertas.length === 0 ? (
        <AvisoEstado
          tom="erro"
          icone={<SearchX className="h-6 w-6" />}
          titulo="Não foi possível carregar as ofertas"
          descricao={erro}
          acao={
            <button type="button" onClick={recarregar} className={classesBotao.primario}>
              Tentar novamente
            </button>
          }
        />
      ) : ofertas.length === 0 ? (
        <AvisoEstado
          icone={<SearchX className="h-6 w-6" />}
          titulo="Nenhuma oferta encontrada"
          descricao="Mude a busca ou o filtro de status."
        />
      ) : (
        <>
          <ul className="space-y-2">
            {ofertas.map((oferta) => (
              <LinhaOfertaAdmin
                key={oferta.id}
                oferta={oferta}
                onAlternarAtivo={alternarAtivo}
                onEditar={setEditando}
                onApagar={setApagando}
              />
            ))}
          </ul>

          {temMais && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={carregarMais}
                disabled={carregandoMais}
                className={classesBotao.secundario}
              >
                {carregandoMais ? 'Carregando...' : 'Carregar mais'}
              </button>
            </div>
          )}
        </>
      )}

      {editando && (
        <ModalEditarOferta
          key={editando.id}
          oferta={editando}
          sugestoesLoja={sugestoesLoja}
          onFechar={() => setEditando(null)}
          onSalva={(atualizada) => {
            substituir(atualizada);
            setEditando(null);
            notificar('Oferta salva');
          }}
        />
      )}

      {apagando && (
        <ModalApagarOferta
          key={apagando.id}
          oferta={apagando}
          onFechar={() => setApagando(null)}
          onApagada={(oferta) => {
            remover(oferta.id);
            setApagando(null);
            notificar('Oferta apagada');
          }}
        />
      )}
    </div>
  );
}
