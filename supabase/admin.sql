-- =====================================================================
-- Painel de administração da vitrine
-- Rode este arquivo inteiro no Supabase: Dashboard > SQL Editor > New query.
-- Pode rodar mais de uma vez sem problema.
--
-- O bot usa a chave service_role, que ignora estas regras: ele continua
-- inserindo ofertas normalmente.
-- =====================================================================


-- 1. Quem é administrador -----------------------------------------------

create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  criado_em timestamptz not null default now()
);

alter table public.admins enable row level security;

drop policy if exists "admin consulta o próprio registro" on public.admins;
create policy "admin consulta o próprio registro" on public.admins
  for select to authenticated
  using (user_id = auth.uid());

-- Diz se o usuário logado é administrador (usada nas regras abaixo)
create or replace function public.eh_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;


-- 2. Configurações da vitrine (uma única linha) -------------------------

create table if not exists public.config_vitrine (
  id int primary key default 1 check (id = 1),
  itens_por_pagina int not null default 12 check (itens_por_pagina between 4 and 48),
  subtitulo text not null default 'As promoções ativas mais recentes',
  atualizado_em timestamptz not null default now()
);

insert into public.config_vitrine (id) values (1) on conflict (id) do nothing;

alter table public.config_vitrine enable row level security;

drop policy if exists "todos leem a configuração" on public.config_vitrine;
create policy "todos leem a configuração" on public.config_vitrine
  for select to anon, authenticated
  using (true);

drop policy if exists "admin altera a configuração" on public.config_vitrine;
create policy "admin altera a configuração" on public.config_vitrine
  for update to authenticated
  using (public.eh_admin())
  with check (public.eh_admin());


-- 3. Ofertas -------------------------------------------------------------
-- Visitante só enxerga ofertas ativas; só admin edita e apaga.
-- ATENÇÃO: se já existir alguma regra antiga liberando escrita para "anon"
-- ou "public" nesta tabela, apague-a em Authentication > Policies.
-- As regras se somam, então uma regra antiga aberta anula a proteção.

alter table public.ofertas_bot enable row level security;

drop policy if exists "visitante vê ofertas ativas" on public.ofertas_bot;
create policy "visitante vê ofertas ativas" on public.ofertas_bot
  for select to anon, authenticated
  using (ativo = true or public.eh_admin());

drop policy if exists "admin edita ofertas" on public.ofertas_bot;
create policy "admin edita ofertas" on public.ofertas_bot
  for update to authenticated
  using (public.eh_admin())
  with check (public.eh_admin());

drop policy if exists "admin apaga ofertas" on public.ofertas_bot;
create policy "admin apaga ofertas" on public.ofertas_bot
  for delete to authenticated
  using (public.eh_admin());


-- 4. Imagens: admin pode apagar a imagem junto com a oferta -------------

drop policy if exists "admin apaga imagens das ofertas" on storage.objects;
create policy "admin apaga imagens das ofertas" on storage.objects
  for delete to authenticated
  using (bucket_id = 'imagens-ofertas-bot' and public.eh_admin());


-- 4b. Permissões de acesso pelo site ------------------------------------
-- Em alguns projetos, tabelas criadas pelo SQL Editor não ficam liberadas
-- para o site automaticamente. Estas permissões não abrem nada além do que
-- as regras acima (RLS) já permitem.

grant execute on function public.eh_admin() to anon, authenticated;
grant select on public.admins to authenticated;
grant select on public.config_vitrine to anon, authenticated;
grant update on public.config_vitrine to authenticated;
grant select on public.ofertas_bot to anon, authenticated;
grant update, delete on public.ofertas_bot to authenticated;


-- 5. Cadastrar você como admin -------------------------------------------
-- Antes: crie seu usuário em Authentication > Users > Add user
-- (e-mail + senha, marque "Auto Confirm User").
-- Depois troque o e-mail abaixo, descomente e rode:
--
-- insert into public.admins (user_id)
-- select id from auth.users where email = 'SEU-EMAIL-AQUI'
-- on conflict do nothing;
