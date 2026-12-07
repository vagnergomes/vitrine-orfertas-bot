import { useEffect, useMemo, useState } from 'react';
import { Search, ExternalLink, Clock, Store, ImageOff } from 'lucide-react';
import { supabase, resolverUrlImagem } from './lib/supabase';

interface Oferta {
  id: number | string;
  descricao?: string | null;
  grupo_id?: string | number | null;
  loja?: string | null;
  link_final?: string | null;
  status?: string | boolean | null;
  ativo?: boolean | null;
  imagem_url?: string | null;
  created_at: string;
}

const LIMITE_OFERTAS = 24;

const DOMINIOS_LOJAS: Record<string, { rotulo: string; dominio: string; corBadge: string }> = {
  ml: {
    rotulo: 'Mercado Livre',
    dominio: 'mercadolivre.com.br',
    corBadge: 'bg-amber-400 text-slate-950',
  },
  mercadolivre: {
    rotulo: 'Mercado Livre',
    dominio: 'mercadolivre.com.br',
    corBadge: 'bg-amber-400 text-slate-950',
  },
  'mercado livre': {
    rotulo: 'Mercado Livre',
    dominio: 'mercadolivre.com.br',
    corBadge: 'bg-amber-400 text-slate-950',
  },
  amazon: {
    rotulo: 'Amazon',
    dominio: 'amazon.com.br',
    corBadge: 'bg-slate-900 text-amber-300',
  },
  magalu: {
    rotulo: 'Magazine Luiza',
    dominio: 'magazineluiza.com.br',
    corBadge: 'bg-sky-600 text-white',
  },
  magazine: {
    rotulo: 'Magazine Luiza',
    dominio: 'magazineluiza.com.br',
    corBadge: 'bg-sky-600 text-white',
  },
  'magazine luiza': {
    rotulo: 'Magazine Luiza',
    dominio: 'magazineluiza.com.br',
    corBadge: 'bg-sky-600 text-white',
  },
  shopee: {
    rotulo: 'Shopee',
    dominio: 'shopee.com.br',
    corBadge: 'bg-orange-600 text-white',
  },
  kabum: {
    rotulo: 'KaBuM!',
    dominio: 'kabum.com.br',
    corBadge: 'bg-orange-500 text-white',
  },
  'kabum!': {
    rotulo: 'KaBuM!',
    dominio: 'kabum.com.br',
    corBadge: 'bg-orange-500 text-white',
  },
};

function obterConfigLoja(loja?: string | null) {
  const original = (loja || '').trim();
  const chave = original.toLowerCase();
  const encontrada = DOMINIOS_LOJAS[chave];

  if (encontrada) {
    return {
      nomeExibicao: encontrada.rotulo,
      faviconUrl: `https://www.google.com/s2/favicons?domain=${encontrada.dominio}&sz=64`,
      corBadge: encontrada.corBadge,
    };
  }

  // Se vier um domínio no campo loja (ex: aliexpress.com), tenta buscar favicon dele também
  const dominioLimpo = chave.replace(/^https?:\/\//, '').split('/')[0];
  const pareceDominio = dominioLimpo.includes('.');

  return {
    nomeExibicao: original || 'Loja',
    faviconUrl: pareceDominio
      ? `https://www.google.com/s2/favicons?domain=${dominioLimpo}&sz=64`
      : null,
    corBadge: 'bg-slate-900/85 text-white',
  };
}

function IconeLoja({ loja, tamanho = 'sm' }: { loja?: string | null; tamanho?: 'sm' | 'md' }) {
  const [erroIcone, setErroIcone] = useState(false);
  const { nomeExibicao, faviconUrl } = obterConfigLoja(loja);

  useEffect(() => {
    setErroIcone(false);
  }, [loja]);

  const classeDimensao = tamanho === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5';

  if (!faviconUrl || erroIcone) {
    return <Store className={`${classeDimensao} shrink-0`} />;
  }

  return (
    <img
      src={faviconUrl}
      alt={nomeExibicao}
      loading="lazy"
      decoding="async"
      onError={() => setErroIcone(true)}
      className={`${classeDimensao} shrink-0 rounded-xs bg-white object-contain p-0.5`}
    />
  );
}

function CardImagem({
  imagemUrl,
  alt,
  loja,
}: {
  imagemUrl?: string | null;
  alt: string;
  loja?: string | null;
}) {
  const [erroImagem, setErroImagem] = useState(false);

  useEffect(() => {
    setErroImagem(false);
  }, [imagemUrl]);

  const src = resolverUrlImagem(imagemUrl);
  const mostrarFallback = erroImagem || !imagemUrl;
  const { nomeExibicao, corBadge } = obterConfigLoja(loja);

  return (
    <div className="relative flex h-36 w-full items-center justify-center overflow-hidden rounded-xl bg-slate-100 p-2 sm:h-40">
      {loja && (
        <span
          className={`absolute top-2 left-2 z-10 inline-flex max-w-[90%] items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase shadow-xs ${corBadge}`}
        >
          <IconeLoja loja={loja} tamanho="sm" />
          <span className="truncate">{nomeExibicao}</span>
        </span>
      )}

      {mostrarFallback ? (
        <div className="flex flex-col items-center justify-center gap-1 text-slate-400">
          <ImageOff className="h-6 w-6" />
          <span className="text-[11px]">Sem imagem</span>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          onError={() => setErroImagem(true)}
          className="h-full w-full object-contain"
        />
      )}
    </div>
  );
}

export function App() {
  const [ofertas, setOfertas] = useState<Oferta[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [busca, setBusca] = useState('');
  const [lojaSelecionada, setLojaSelecionada] = useState('todas');

  useEffect(() => {
    async function carregarOfertas() {
      setCarregando(true);

      const { data, error } = await supabase
        .from('ofertas_bot')
        .select('id, created_at, descricao, grupo_id, loja, link_final, status, ativo, imagem_url')
        .eq('ativo', true)
        .order('created_at', { ascending: false })
        .limit(LIMITE_OFERTAS);

      if (error) {
        console.error('Erro ao buscar ofertas:', error.message);
        setOfertas([]);
      } else {
        setOfertas(data || []);
      }

      setCarregando(false);
    }

    carregarOfertas();
  }, []);

  const lojasDisponiveis = useMemo(() => {
    const unicas = new Set<string>();
    ofertas.forEach((o) => {
      if (o.loja && o.loja.trim()) {
        unicas.add(o.loja.trim());
      }
    });
    return Array.from(unicas).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }, [ofertas]);

  const ofertasFiltradas = useMemo(() => {
    const termo = busca.toLowerCase().trim();

    return ofertas.filter((oferta) => {
      const bateBusca =
        !termo || (oferta.descricao && oferta.descricao.toLowerCase().includes(termo));

      const bateLoja =
        lojaSelecionada === 'todas' ||
        (oferta.loja && oferta.loja.trim().toLowerCase() === lojaSelecionada.toLowerCase());

      return bateBusca && bateLoja;
    });
  }, [ofertas, busca, lojaSelecionada]);

  function formatarData(dataIso: string) {
    if (!dataIso) return '';
    return new Date(dataIso).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Topo compacto e amigável para mobile */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-4xl px-3 py-3 sm:px-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">
                Devarejo Ofertas
              </h1>
              <p className="text-xs text-slate-500">
                Últimas {LIMITE_OFERTAS} promoções ativas em tempo real
              </p>
            </div>
          </div>

          {/* Busca por palavra-chave */}
          <div className="relative mt-3">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar oferta na descrição..."
              className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2 pr-3 pl-9 text-sm outline-none transition focus:border-emerald-600 focus:bg-white"
            />
          </div>

          {/* Filtro por loja com rolagem horizontal no celular */}
          <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setLojaSelecionada('todas')}
              className={`shrink-0 cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition ${
                lojaSelecionada === 'todas'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Todas ({ofertas.length})
            </button>

            {lojasDisponiveis.map((loja) => {
              const { nomeExibicao } = obterConfigLoja(loja);
              const ativa = lojaSelecionada === loja;

              return (
                <button
                  key={loja}
                  type="button"
                  onClick={() => setLojaSelecionada(loja)}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                    ativa
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <IconeLoja loja={loja} tamanho="sm" />
                  <span>{nomeExibicao}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Lista em grid simples: 2 colunas no mobile para caber mais na tela */}
      <main className="mx-auto max-w-4xl px-3 py-4 sm:px-4">
        {carregando ? (
          <div className="py-16 text-center text-sm text-slate-500">
            Carregando ofertas ativas...
          </div>
        ) : ofertasFiltradas.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-12 text-center text-sm text-slate-600">
            Nenhuma oferta ativa encontrada para esse filtro.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
            {ofertasFiltradas.map((oferta) => {
              const { nomeExibicao } = obterConfigLoja(oferta.loja);

              return (
                <article
                  key={oferta.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-2.5 shadow-xs sm:p-3"
                >
                  <div>
                    <CardImagem
                      imagemUrl={oferta.imagem_url}
                      alt={oferta.descricao || 'Oferta'}
                      loja={oferta.loja}
                    />

                    {/* Linha da loja + horário */}
                    <div className="mt-2 flex items-center justify-between gap-1.5 text-[11px] text-slate-500">
                      {oferta.loja ? (
                        <span className="inline-flex min-w-0 items-center gap-1 font-semibold text-slate-700">
                          <IconeLoja loja={oferta.loja} tamanho="md" />
                          <span className="truncate">{nomeExibicao}</span>
                        </span>
                      ) : (
                        <span />
                      )}

                      <span className="inline-flex shrink-0 items-center gap-0.5 text-[10px] text-slate-400">
                        <Clock className="h-3 w-3 shrink-0" />
                        <span>{formatarData(oferta.created_at)}</span>
                      </span>
                    </div>

                    <p className="mt-1.5 line-clamp-3 text-xs leading-snug font-medium text-slate-800 sm:text-sm">
                      {oferta.descricao || 'Oferta disponível'}
                    </p>
                  </div>

                  <div className="mt-3">
                    {oferta.link_final ? (
                      <a
                        href={oferta.link_final}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-emerald-700 active:scale-[0.99] sm:text-sm"
                      >
                        <span>Ver oferta</span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                      </a>
                    ) : (
                      <span className="flex min-h-10 w-full items-center justify-center rounded-xl bg-slate-100 px-3 py-2 text-xs font-medium text-slate-400">
                        Link indisponível
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;