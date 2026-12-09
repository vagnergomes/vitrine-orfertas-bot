import { useState } from 'react';
import { apagarOferta, type OfertaAdmin } from '../../services/admin';
import { interpretarDescricao } from '../../utils/descricao';
import { classesBotao } from '../ui/botoes';
import { Modal } from '../ui/Modal';

interface ModalApagarOfertaProps {
  oferta: OfertaAdmin;
  onFechar: () => void;
  onApagada: (oferta: OfertaAdmin) => void;
}

export function ModalApagarOferta({ oferta, onFechar, onApagada }: ModalApagarOfertaProps) {
  const [apagando, setApagando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const titulo = interpretarDescricao(oferta.descricao).titulo || 'esta oferta';

  async function confirmar() {
    setApagando(true);
    setErro(null);
    try {
      await apagarOferta(oferta);
      onApagada(oferta);
    } catch (e) {
      setErro((e as Error).message);
      setApagando(false);
    }
  }

  return (
    <Modal
      aberto
      titulo="Apagar oferta?"
      onFechar={onFechar}
      rodape={
        <>
          <button type="button" onClick={onFechar} className={classesBotao.secundario}>
            Cancelar
          </button>
          <button type="button" onClick={confirmar} disabled={apagando} className={classesBotao.perigo}>
            {apagando ? 'Apagando...' : 'Apagar'}
          </button>
        </>
      }
    >
      <p className="text-sm text-slate-600">
        <strong className="font-semibold text-slate-800">{titulo}</strong> será apagada do banco junto
        com a imagem. Isso não pode ser desfeito.
      </p>
      <p className="mt-2 text-sm text-slate-500">
        Se quiser apenas esconder da vitrine, use a chave <strong>Ativa/Inativa</strong>.
      </p>
      {erro && <p className="mt-3 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{erro}</p>}
    </Modal>
  );
}
