
begin;
-- FENDA Portrait: recurso opt-in, separado das fichas e da versão antiga.
create schema if not exists fenda_private;
create table public.fenda_portrait_sources (
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  source_kind text not null check (source_kind in ('agent','campaign')),
  source_id text not null check (char_length(source_id) between 1 and 64),
  token_hash text not null unique check (token_hash ~ '^[0-9a-f]{64}$'),
  content jsonb not null check (jsonb_typeof(content)='object' and octet_length(content::text)<=500000
    and (content - array['characters','layout'])='{}'::jsonb and jsonb_typeof(content->'characters')='array'
    and jsonb_array_length(content->'characters')<=10),
  revision timestamptz not null default clock_timestamp(),
  primary key(owner_id,source_kind,source_id)
);
alter table public.fenda_portrait_sources enable row level security;
revoke all on public.fenda_portrait_sources from public,anon,authenticated;
grant select,insert,update,delete on public.fenda_portrait_sources to authenticated;
create policy fenda_portrait_owner on public.fenda_portrait_sources for all to authenticated
using (owner_id=(select auth.uid())) with check (owner_id=(select auth.uid()));

-- O token aleatório é a autorização da fonte anônima. Nenhuma ficha é consultada.
-- O hash impede que uma listagem de tokens no banco revele os links.
create function fenda_private.portrait_read(p_token text,p_revision text)
returns jsonb language sql stable security definer set search_path='' as $$
  select jsonb_build_object('revision',s.revision::text,
    'content',case when s.revision::text=p_revision then null else s.content end)
  from public.fenda_portrait_sources s
  where p_token ~ '^[0-9a-f]{64}$'
    and s.token_hash=pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(p_token,'UTF8')),'hex')
$$;
revoke all on function fenda_private.portrait_read(text,text) from public,anon,authenticated;
grant usage on schema fenda_private to anon,authenticated;
grant execute on function fenda_private.portrait_read(text,text) to anon,authenticated;
create function public.fenda_portrait_get(p_token text,p_revision text default '')
returns jsonb language sql stable security invoker set search_path='' as $$
  select fenda_private.portrait_read(p_token,p_revision)
$$;
revoke all on function public.fenda_portrait_get(text,text) from public,anon,authenticated;
grant execute on function public.fenda_portrait_get(text,text) to anon,authenticated;

insert into auth.users (id,email) values ('ea000000-0000-4000-8000-000000000091','fenda-test-portrait-1@example.invalid'),('ea000000-0000-4000-8000-000000000092','fenda-test-portrait-2@example.invalid');
set local role authenticated;
select set_config('request.jwt.claim.sub','ea000000-0000-4000-8000-000000000091',true);
insert into public.fenda_portrait_sources(source_kind,source_id,token_hash,content)
values ('agent','test-a',pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(repeat('a',64),'UTF8')),'hex'),'{"characters":[{"name":"Teste","hp":2}]}');
do $$ begin
 if (select count(*) from public.fenda_portrait_sources where source_id='test-a')<>1 then raise exception 'owner cannot read'; end if;
end $$;
select set_config('request.jwt.claim.sub','ea000000-0000-4000-8000-000000000092',true);
do $$ begin
 if exists(select 1 from public.fenda_portrait_sources where source_id='test-a') then raise exception 'other user can read'; end if;
 update public.fenda_portrait_sources set content='{"characters":[]}' where source_id='test-a';
 if found then raise exception 'other user can write'; end if;
end $$;
reset role;
set local role anon;
do $$ declare a jsonb; begin
 a:=public.fenda_portrait_get(repeat('a',64),'');
 if a->'content'->'characters'->0->>'name' is distinct from 'Teste' then raise exception 'token read failed'; end if;
 if public.fenda_portrait_get(repeat('b',64),'') is not null then raise exception 'invalid token read'; end if;
 if public.fenda_portrait_get(repeat('a',64),a->>'revision')->'content' is distinct from 'null'::jsonb then raise exception 'revision cache failed'; end if;
 begin perform count(*) from public.fenda_portrait_sources; raise exception 'anon direct read permitted'; exception when insufficient_privilege then null; end;
end $$;
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub','ea000000-0000-4000-8000-000000000091',true);
delete from public.fenda_portrait_sources where source_id='test-a';
reset role;
set local role anon;
do $$ begin if public.fenda_portrait_get(repeat('a',64),'') is not null then raise exception 'revocation failed'; end if; end $$;
reset role;
rollback;
select 'portrait database checks passed; rollback complete' as status;
