import { VitrinePage } from './pages/VitrinePage';

/**
 * Ponto de entrada das páginas.
 * Hoje só existe a vitrine; quando houver outras páginas, é aqui que entra o roteador
 * (ex.: react-router), apontando cada endereço para um componente de `pages/`.
 */
export function App() {
  return <VitrinePage />;
}

export default App;
