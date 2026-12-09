import { useState, type FormEvent } from 'react';
import { atualizarOferta, type OfertaAdmin } from '../../services/admin';
import { formatarPreco, interpretarDescricao } from '../../utils/descricao';
import { classesBotao } from '../ui/botoes';
import { Interruptor } from '../ui/Interruptor';
import { Modal } from '../ui/Modal';

interface ModalEditarOfertaProps {
  oferta: OfertaAdmin;
  /** Nomes de loja já usados, para sugerir no campo. */
  sugestoesLoja: string[];
  onFechar: () => void;
  onSalva: (atualizada: OfertaAdmin) => void;
}

const classeCampo =
  'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-500/10';
const classeRotulo = 'mb-1 block text-xs font-semibold text-slate-600';

/**
 * Edição de uma oferta. Monte com `key={oferta.id}` para os campos começarem
 * sempre com os valores da oferta aberta.
 */
export function ModalEditarOferta({ oferta, sugestoesLoja, onFechar, onSalva }: ModalEditarOfertaProps) {
  const [descricao, setDescricao] = useState(oferta.descricao ?? '');
  const [loja, setLoja] = useState(oferta.loja ?? '');
  const [link, setLink] = useState(oferta.link_final ?? '');
  const [ativo, setAtivo] = useState(oferta.ativo === true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  // Prévia de como o card vai mostrar o texto
  const previa = interpretarDescricao(descricao);

  async function salvar(e: FormEvent) {
    e.preventDefault();
    setSalvando(true);
    setErro(null);
    try {
      const atualizada = await atualizarOferta(oferta.id, {
        descricao,
        loja: loja.trim() || null,
        link_final: link.trim() || null,
        ativo,
      });
      onSalva(atualizada);
    } catch (e) {
      setErro((e as Error).message);
      setSalvando(false);
    }
  }

  return (
    <Modal
      aberto
      titulo="Editar oferta"
      onFechar={onFechar}
      rodape={
        <>
          <button type="button" onClick={onFechar} className={classesBotao.secundario}>
            Cancelar
          </button>
          <button type="submit" form="form-editar-oferta" disabled={salvando} className={classesBotao.primario}>
            {salvando ? 'Salvando...' : 'Salvar'}
          </button>
        </>
      }
    >
      <form id="form-editar-oferta" onSubmit={salvar} className="space-y-4">
        <div className="flex items-center gap-2">
          <Interruptor ligado={ativo} onChange={setAtivo} rotulo="Oferta ativa" />
          <span className="text-sm text-slate-700">
            {ativo ? 'Ativa (aparece na vitrine)' : 'Inativa (escondida da vitrine)'}
          </span>
        </div>

        <div>
          <label htmlFor="campo-descricao" className={classeRotulo}>
            Descrição (texto da mensagem)
          </label>
          <textarea
            id="campo-descricao"
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            rows={8}
            className={`${classeCampo} font-mono text-xs leading-relaxed`}
          />
        </div>

        <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600 ring-1 ring-slate-100 ring-inset">
          <p className="mb-1 font-semibold text-slate-500">Como aparece no card</p>
          <p className="font-medium text-slate-800">{previa.titulo || 'Oferta disponível'}</p>
          <p className="mt-1">
            {previa.precoAntigo !== null && (
              <span className="mr-2 text-slate-400 line-through">{formatarPreco(previa.precoAntigo)}</span>
            )}
            {previa.precoAtual !== null ? (
              <span className="font-bold text-slate-900">{formatarPreco(previa.precoAtual)}</span>
            ) : (
              <span className="text-slate-400">sem preço reconhecido</span>
            )}
          </p>
          {previa.parcelamento && <p className="mt-0.5">{previa.parcelamento}</p>}
          {previa.cupom && <p className="mt-0.5">Cupom: {previa.cupom}</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="campo-loja" className={classeRotulo}>
              Loja
            </label>
            <input
              id="campo-loja"
              value={loja}
              onChange={(e) => setLoja(e.target.value)}
              list="sugestoes-loja"
              className={classeCampo}
            />
            <datalist id="sugestoes-loja">
              {sugestoesLoja.map((nome) => (
                <option key={nome} value={nome} />
              ))}
            </datalist>
          </div>
          <div>
            <label htmlFor="campo-link" className={classeRotulo}>
              Link da oferta
            </label>
            <input
              id="campo-link"
              type="url"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              placeholder="https://"
              className={classeCampo}
            />
          </div>
        </div>

        {erro && <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{erro}</p>}
      </form>
    </Modal>
  );
}
