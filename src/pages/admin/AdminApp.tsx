import { LoaderCircle, ShieldX } from 'lucide-react';
import { classesBotao } from '../../components/ui/botoes';
import { useSessaoAdmin } from '../../hooks/useSessaoAdmin';
import { sair } from '../../services/admin';
import { LoginAdmin } from './LoginAdmin';
import { PainelAdmin } from './PainelAdmin';

/** Decide o que mostrar: carregando, login, sem permissão ou o painel. */
export function AdminApp() {
  const { sessao, estado, erro } = useSessaoAdmin();

  if (estado === 'carregando') {
    return (
      <div className="flex min-h-screen items-center justify-center text-slate-400">
        <LoaderCircle className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  if (estado === 'deslogado') return <LoginAdmin />;

  if (estado === 'sem-permissao') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-500">
            <ShieldX className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-bold text-slate-800">Acesso não autorizado</h1>
          <p className="mt-1 text-sm text-slate-500">
            Este usuário ({sessao?.user.email}) não é administrador.
          </p>
          {erro && (
            <p className="mt-3 rounded-lg bg-rose-50 p-3 text-left font-mono text-xs break-words text-rose-700">
              Erro ao verificar: {erro}
            </p>
          )}
          <p className="mt-3 text-[11px] break-all text-slate-400">ID do usuário: {sessao?.user.id}</p>
          <button type="button" onClick={sair} className={`${classesBotao.secundario} mt-5`}>
            Sair
          </button>
        </div>
      </div>
    );
  }

  return <PainelAdmin email={sessao?.user.email} />;
}
