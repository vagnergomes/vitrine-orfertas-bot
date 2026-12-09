import { useState } from 'react';
import { Check, Copy, Ticket } from 'lucide-react';

/** Selo com o código do cupom; ao tocar, copia o código. */
export function BotaoCupom({ codigo }: { codigo: string }) {
  const [copiado, setCopiado] = useState(false);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(codigo);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      // navegador sem permissão de área de transferência: o código continua visível
    }
  }

  return (
    <button
      type="button"
      onClick={copiar}
      title="Copiar cupom"
      className="mt-2 inline-flex max-w-full cursor-pointer items-center gap-1.5 self-start rounded-md border border-dashed border-brand-300 bg-brand-50 px-2 py-1 text-[11px] text-brand-700 transition hover:border-brand-400 hover:bg-brand-100"
    >
      <Ticket className="h-3.5 w-3.5 shrink-0" />
      <span className="truncate">
        Cupom <strong className="font-bold tracking-wide">{codigo}</strong>
      </span>
      {copiado ? (
        <Check className="h-3.5 w-3.5 shrink-0 text-green-600" />
      ) : (
        <Copy className="h-3 w-3 shrink-0 opacity-60" />
      )}
    </button>
  );
}
