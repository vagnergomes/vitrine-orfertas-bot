import { useEffect, useRef } from 'react';

/**
 * Chama `aoChegarNoFim` quando o elemento marcado com a ref retornada entra na tela.
 * Coloque esse elemento logo depois do último item da lista.
 */
export function useRolagemInfinita<T extends Element>(
  aoChegarNoFim: () => void,
  ativo: boolean,
  margem = '150px'
) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const elemento = ref.current;
    if (!elemento || !ativo) return;

    const observador = new IntersectionObserver(
      (entradas) => {
        if (entradas[0].isIntersecting) aoChegarNoFim();
      },
      { rootMargin: margem }
    );
    observador.observe(elemento);
    return () => observador.disconnect();
  }, [aoChegarNoFim, ativo, margem]);

  return ref;
}
