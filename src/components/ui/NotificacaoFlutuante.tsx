import { CircleCheck, TriangleAlert } from 'lucide-react';
import type { Notificacao } from '../../hooks/useNotificacao';

/** Mensagem fixa na parte de baixo da tela (ex.: "Oferta salva"). */
export function NotificacaoFlutuante({ notificacao }: { notificacao: Notificacao | null }) {
  if (!notificacao) return null;
  const erro = notificacao.tipo === 'erro';

  return (
    <div
      key={notificacao.id}
      role="status"
      className={`fixed bottom-4 left-1/2 z-[60] flex max-w-[calc(100%-2rem)] -translate-x-1/2 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-white shadow-lg ${
        erro ? 'bg-rose-600' : 'bg-slate-900'
      }`}
    >
      {erro ? (
        <TriangleAlert className="h-4 w-4 shrink-0" />
      ) : (
        <CircleCheck className="h-4 w-4 shrink-0 text-green-400" />
      )}
      <span>{notificacao.texto}</span>
    </div>
  );
}
