interface InterruptorProps {
  ligado: boolean;
  onChange: (ligado: boolean) => void;
  /** Texto para leitores de tela (ex.: "Oferta ativa"). */
  rotulo: string;
  desabilitado?: boolean;
}

/** Chave liga/desliga. */
export function Interruptor({ ligado, onChange, rotulo, desabilitado }: InterruptorProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={ligado}
      aria-label={rotulo}
      title={rotulo}
      disabled={desabilitado}
      onClick={() => onChange(!ligado)}
      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 disabled:cursor-wait disabled:opacity-50 ${
        ligado ? 'bg-green-500' : 'bg-slate-300'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transition ${
          ligado ? 'translate-x-[1.125rem]' : 'translate-x-0.5'
        }`}
      />
    </button>
  );
}
