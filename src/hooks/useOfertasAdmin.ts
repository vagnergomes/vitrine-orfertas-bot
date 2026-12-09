import { useCallback, useEffect, useRef, useState } from 'react';
import {
  listarOfertasAdmin,
  TAMANHO_PAGINA_ADMIN,
  type FiltroStatus,
  type OfertaAdmin,
} from '../services/admin';

/** Lista de ofertas do painel, com "carregar mais" por botão (economiza consultas). */
export function useOfertasAdmin(filtros: { busca: string; status: FiltroStatus }) {
  const { busca, status } = filtros;
  const [ofertas, setOfertas] = useState<OfertaAdmin[]>([]);
  const [temMais, setTemMais] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [carregandoMais, setCarregandoMais] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [tentativa, setTentativa] = useState(0);
  const consultaAtual = useRef(0);

  useEffect(() => {
    const idConsulta = ++consultaAtual.current;

    async function carregar() {
      setCarregando(true);
      setErro(null);
      try {
        const lista = await listarOfertasAdmin(0, { busca, status });
        if (idConsulta !== consultaAtual.current) return;
        setOfertas(lista);
        setTemMais(lista.length === TAMANHO_PAGINA_ADMIN);
      } catch (e) {
        if (idConsulta !== consultaAtual.current) return;
        setOfertas([]);
        setTemMais(false);
        setErro((e as Error).message);
      }
      setCarregando(false);
    }

    carregar();
  }, [busca, status, tentativa]);

  const carregarMais = useCallback(async () => {
    if (carregando || carregandoMais || !temMais) return;
    const idConsulta = consultaAtual.current;
    setCarregandoMais(true);
    try {
      const novas = await listarOfertasAdmin(ofertas.length, { busca, status });
      if (idConsulta !== consultaAtual.current) return;
      setOfertas((anteriores) => {
        const ids = new Set(anteriores.map((o) => o.id));
        return [...anteriores, ...novas.filter((o) => !ids.has(o.id))];
      });
      setTemMais(novas.length === TAMANHO_PAGINA_ADMIN);
    } catch (e) {
      if (idConsulta === consultaAtual.current) setErro((e as Error).message);
    } finally {
      setCarregandoMais(false);
    }
  }, [busca, status, carregando, carregandoMais, temMais, ofertas.length]);

  /** Atualiza uma oferta na lista depois de editar (sem consultar o banco de novo). */
  const substituir = useCallback((atualizada: OfertaAdmin) => {
    setOfertas((lista) => lista.map((o) => (o.id === atualizada.id ? atualizada : o)));
  }, []);

  /** Tira uma oferta da lista depois de apagar. */
  const remover = useCallback((id: OfertaAdmin['id']) => {
    setOfertas((lista) => lista.filter((o) => o.id !== id));
  }, []);

  const recarregar = useCallback(() => setTentativa((t) => t + 1), []);

  return {
    ofertas,
    temMais,
    carregando,
    carregandoMais,
    erro,
    carregarMais,
    substituir,
    remover,
    recarregar,
  };
}
