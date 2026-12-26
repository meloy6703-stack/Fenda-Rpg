-- FENDA RPG · 001: contas, fichas na nuvem e imagens.
-- Aditiva: não altera nem remove as tabelas cris_* que já existiam.

create table if not exists public.fenda_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null default 'Jogador' check (char_length(username) between 1 and 44),
  avatar_path text check (avatar_path is null or avatar_path like id::text || '/%'),
  preferences jsonb not null default '{}'::jsonb check (octet_length(preferences::text) <= 20000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.fenda_archives (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  revision bigint not null default 1 check (revision > 0),
  data jsonb not null check (jsonb_typeof(data) = 'object' and octet_length(data::text) <= 8000000),
  updated_at timestamptz not null default now()
);

alter table public.fenda_profiles enable row level security;
alter table public.fenda_archives enable row level security;

revoke all on public.fenda_profiles, public.fenda_archives from anon, authenticated;
grant select, insert, update on public.fenda_profiles, public.fenda_archives to authenticated;

create policy fenda_profiles_select on public.fenda_profiles for select to authenticated using (id = (select auth.uid()));
create policy fenda_profiles_insert on public.fenda_profiles for insert to authenticated with check (id = (select auth.uid()));
create policy fenda_profiles_update on public.fenda_profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy fenda_archives_select on public.fenda_archives for select to authenticated using (user_id = (select auth.uid()));
create policy fenda_archives_insert on public.fenda_archives for insert to authenticated with check (user_id = (select auth.uid()));
create policy fenda_archives_update on public.fenda_archives for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Perfil criado junto com a conta.
create or replace function public.fenda_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.fenda_profiles (id, username)
  values (new.id, left(coalesce(nullif(btrim(new.raw_user_meta_data->>'username'), ''),
                                nullif(btrim(new.raw_user_meta_data->>'full_name'), ''), 'Jogador'), 44))
  on conflict (id) do nothing;
  return new;
end $$;
revoke all on function public.fenda_new_user() from public, anon, authenticated;
create trigger fenda_on_auth_user_created after insert on auth.users
  for each row execute function public.fenda_new_user();

-- Imagens: bucket privado, cada conta só enxerga a própria pasta.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fenda-imagens', 'fenda-imagens', false, 5242880, array['image/webp','image/png','image/jpeg'])
on conflict (id) do nothing;

create policy fenda_img_select on storage.objects for select to authenticated
  using (bucket_id = 'fenda-imagens' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy fenda_img_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'fenda-imagens' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy fenda_img_update on storage.objects for update to authenticated
  using (bucket_id = 'fenda-imagens' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'fenda-imagens' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy fenda_img_delete on storage.objects for delete to authenticated
  using (bucket_id = 'fenda-imagens' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- Atualização entre dispositivos (Realtime respeita a RLS acima).
alter publication supabase_realtime add table public.fenda_archives;
