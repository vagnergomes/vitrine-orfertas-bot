import { useState, type FormEvent } from 'react';
import { LockKeyhole, Tag } from 'lucide-react';
import { classesBotao } from '../../components/ui/botoes';
import { entrar } from '../../services/admin';

const classeCampo =
  'w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-500/10';

export function LoginAdmin() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [entrando, setEntrando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setEntrando(true);
    setErro(null);
    try {
      await entrar(email.trim(), senha);
      // A troca de tela acontece sozinha quando o Supabase avisa que logou
    } catch (e) {
      setErro((e as Error).message);
      setEntrando(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-linear-to-b from-brand-50/60 via-slate-50 to-slate-50 px-4">
      <form
        onSubmit={enviar}
        className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600 ring-1 ring-brand-100 ring-inset">
            <Tag className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <div>
            <h1 className="font-display text-xl leading-none font-light tracking-tight text-slate-900">
              Devarejo <span className="text-brand-500">Ofertas</span>
            </h1>
            <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
              <LockKeyhole className="h-3 w-3" /> Painel de administração
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="login-email" className="mb-1 block text-xs font-semibold text-slate-600">
              E-mail
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={classeCampo}
            />
          </div>
          <div>
            <label htmlFor="login-senha" className="mb-1 block text-xs font-semibold text-slate-600">
              Senha
            </label>
            <input
              id="login-senha"
              type="password"
              autoComplete="current-password"
              required
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              className={classeCampo}
            />
          </div>

          {erro && <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{erro}</p>}

          <button type="submit" disabled={entrando} className={`${classesBotao.primario} w-full`}>
            {entrando ? 'Entrando...' : 'Entrar'}
          </button>
        </div>
      </form>
    </div>
  );
}
