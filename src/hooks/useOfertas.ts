import { useCallback, useEffect, useRef, useState } from 'react';
import { buscarPaginaOfertas } from '../services/ofertas';
import type { FiltrosOfertas, Oferta } from '../types/oferta';

interface OpcoesOfertas extends FiltrosOfertas {
  tamanhoPagina: number;
  /** Enquanto false, não consulta o banco (ex.: esperando a configuração carregar). */
  habilitado: boolean;
}

/**
 * Lista paginada de ofertas ativas. Recomeça da primeira página quando os filtros mudam
 * e expõe `carregarMais` para a rolagem infinita.
 */
export function useOfertas({ busca, loja, tamanhoPagina, habilitado }: OpcoesOfertas) {
  const [ofertas, setOfertas] = useState<Oferta[]>([]);
  const [temMais, setTemMais] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [carregandoMais, setCarregandoMais] = useState(false);
  const [erro, setErro] = useState(false);
  const [erroMais, setErroMais] = useState(false);
  const [atualizadoEm, setAtualizadoEm] = useState<Date | null>(null);
  const [tentativa, setTentativa] = useState(0);

  // Identifica a consulta mais recente, para descartar respostas atrasadas
  const consultaAtual = useRef(0);

  // Primeira página: recarrega quando muda busca, loja ou ao tentar de novo
  useEffect(() => {
    if (!habilitado) return;
    const idConsulta = ++consultaAtual.current;

    async function carregarPrimeiraPagina() {
      setCarregando(true);
      setErro(false);
      setErroMais(false);

      try {
        const lista = await buscarPaginaOfertas(0, { busca, loja }, tamanhoPagina);
        if (idConsulta !== consultaAtual.current) return;
        setOfertas(lista);
        setTemMais(lista.length === tamanhoPagina);
        setAtualizadoEm(new Date());
      } catch (e) {
        if (idConsulta !== consultaAtual.current) return;
        console.error('Erro ao buscar ofertas:', (e as Error).message);
        setOfertas([]);
        setTemMais(false);
        setErro(true);
      }

      setCarregando(false);
    }

    carregarPrimeiraPagina();
  }, [busca, loja, tamanhoPagina, habilitado, tentativa]);

  const carregarMais = useCallback(async () => {
    if (carregando || carregandoMais || !temMais) return;

    const idConsulta = consultaAtual.current;
    setCarregandoMais(true);
    setErroMais(false);

    try {
      const novas = await buscarPaginaOfertas(ofertas.length, { busca, loja }, tamanhoPagina);
      if (idConsulta !== consultaAtual.current) return;

      // Evita repetir uma oferta caso a lista tenha mudado entre uma página e outra
      setOfertas((anteriores) => {
        const ids = new Set(anteriores.map((o) => o.id));
        return [...anteriores, ...novas.filter((o) => !ids.has(o.id))];
      });
      setTemMais(novas.length === tamanhoPagina);
    } catch (e) {
      if (idConsulta !== consultaAtual.current) return;
      console.error('Erro ao buscar mais ofertas:', (e as Error).message);
      setErroMais(true);
    } finally {
      setCarregandoMais(false);
    }
  }, [busca, loja, tamanhoPagina, carregando, carregandoMais, temMais, ofertas.length]);

  const recarregar = useCallback(() => setTentativa((t) => t + 1), []);

  return {
    ofertas,
    temMais,
    carregando,
    carregandoMais,
    erro,
    erroMais,
    atualizadoEm,
    carregarMais,
    recarregar,
  };
}
