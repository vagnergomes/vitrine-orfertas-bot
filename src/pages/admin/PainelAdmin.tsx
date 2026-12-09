import { useState } from 'react';
import { ExternalLink, LogOut, Package, Settings } from 'lucide-react';
import { AbaConfiguracoes } from '../../components/admin/AbaConfiguracoes';
import { AbaOfertas } from '../../components/admin/AbaOfertas';
import { LayoutPrincipal } from '../../components/layout/LayoutPrincipal';
import { classesBotao } from '../../components/ui/botoes';
import { NotificacaoFlutuante } from '../../components/ui/NotificacaoFlutuante';
import { useNotificacao } from '../../hooks/useNotificacao';
import { sair } from '../../services/admin';

type Aba = 'ofertas' | 'configuracoes';

const ABAS: { id: Aba; rotulo: string; icone: typeof Package }[] = [
  { id: 'ofertas', rotulo: 'Ofertas', icone: Package },
  { id: 'configuracoes', rotulo: 'Configurações', icone: Settings },
];

export function PainelAdmin({ email }: { email?: string }) {
  const [aba, setAba] = useState<Aba>('ofertas');
  const { notificacao, notificar } = useNotificacao();

  return (
    <LayoutPrincipal
      subtitulo="Painel de administração"
      mostrarRodape={false}
      acoesCabecalho={
        <>
          {email && <span className="hidden text-xs text-slate-500 md:inline">{email}</span>}
          <a href="/" target="_blank" rel="noopener" className={classesBotao.icone} title="Ver vitrine">
            <ExternalLink className="h-4 w-4" />
          </a>
          <button
            type="button"
            onClick={sair}
            className={classesBotao.icone}
            title="Sair"
            aria-label="Sair"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </>
      }
      barraFerramentas={
        <nav className="flex gap-1" aria-label="Seções do painel">
          {ABAS.map(({ id, rotulo, icone: Icone }) => (
            <button
              key={id}
              type="button"
              onClick={() => setAba(id)}
              aria-current={aba === id ? 'page' : undefined}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition ${
                aba === id ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Icone className="h-4 w-4" />
              {rotulo}
            </button>
          ))}
        </nav>
      }
    >
      {aba === 'ofertas' ? (
        <AbaOfertas notificar={notificar} />
      ) : (
        <AbaConfiguracoes notificar={notificar} />
      )}

      <NotificacaoFlutuante notificacao={notificacao} />
    </LayoutPrincipal>
  );
}
