/** Card cinza piscando, mostrado enquanto as ofertas carregam. */
export function CardOfertaEsqueleto() {
  return (
    <div className="flex animate-pulse flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
      <div className="aspect-square w-full bg-slate-100" />
      <div className="space-y-2 p-3">
        <div className="h-3 w-full rounded bg-slate-100" />
        <div className="h-3 w-4/5 rounded bg-slate-100" />
        <div className="h-3 w-1/3 rounded bg-slate-100" />
        <div className="mt-3 h-10 w-full rounded-xl bg-slate-100" />
      </div>
    </div>
  );
}
