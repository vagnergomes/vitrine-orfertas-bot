import { Search, X } from 'lucide-react';

interface CampoBuscaProps {
  valor: string;
  onChange: (valor: string) => void;
  /** Quantas letras são necessárias para a busca valer (mostra uma dica abaixo do campo). */
  minimoLetras: number;
}

export function CampoBusca({ valor, onChange, minimoLetras }: CampoBuscaProps) {
  const tamanho = valor.trim().length;

  return (
    <div className="lg:w-80 lg:shrink-0">
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={valor}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Buscar produto..."
          aria-label="Buscar ofertas"
          className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pr-10 pl-10 text-sm transition outline-none placeholder:text-slate-400 focus:border-brand-400 focus:bg-white focus:ring-4 focus:ring-brand-500/10 [&::-webkit-search-cancel-button]:hidden"
        />
        {valor && (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="Limpar busca"
            className="absolute top-1/2 right-2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
      {tamanho > 0 && tamanho < minimoLetras && (
        <p className="mt-1 pl-1 text-[11px] text-slate-400">
          Digite pelo menos {minimoLetras} letras
        </p>
      )}
    </div>
  );
}
