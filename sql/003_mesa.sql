-- Todas as operações passam por uma API autenticada. As tabelas ficam no schema privado.
create table fenda_private.mesa_rooms (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references auth.users(id) on delete cascade,
 campaign_id text not null check (length(campaign_id) between 1 and 64),
 title text not null check (length(title) between 1 and 100),
 invite uuid not null unique default gen_random_uuid(),
 combat jsonb not null default '{"order":[],"round":1,"turn":0}',
 unique (owner_id,campaign_id)
);
create table fenda_private.mesa_members (
 room_id uuid not null references fenda_private.mesa_rooms(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 snapshot jsonb not null default '{}',
 primary key (room_id,user_id)
);
create table fenda_private.mesa_events (
 id bigint generated always as identity primary key,
 room_id uuid not null references fenda_private.mesa_rooms(id) on delete cascade,
 author_id uuid not null references auth.users(id) on delete cascade,
 created_at timestamptz not null default clock_timestamp(),
 payload jsonb not null
);
create index mesa_members_user_idx on fenda_private.mesa_members(user_id);
create index mesa_events_room_idx on fenda_private.mesa_events(room_id,id desc);
create index mesa_events_author_idx on fenda_private.mesa_events(author_id);
alter table fenda_private.mesa_rooms enable row level security;
alter table fenda_private.mesa_members enable row level security;
alter table fenda_private.mesa_events enable row level security;
revoke all on fenda_private.mesa_rooms,fenda_private.mesa_members,fenda_private.mesa_events from public,anon,authenticated;

create function fenda_private.mesa_action(op text, data jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 actor uuid := auth.uid();
 room fenda_private.mesa_rooms;
 own boolean;
 rid uuid;
 change jsonb;
 target uuid;
begin
 if actor is null then raise exception 'Entre na sua conta.' using errcode='42501'; end if;
 if jsonb_typeof(data) is distinct from 'object' or octet_length(data::text)>300000 then raise exception 'Dados inválidos.'; end if;

 if op='list' then
   return coalesce((select jsonb_agg(jsonb_build_object('id',r.id,'title',r.title,'host',r.owner_id=actor))
     from fenda_private.mesa_rooms r where r.owner_id=actor or exists
       (select 1 from fenda_private.mesa_members m where m.room_id=r.id and m.user_id=actor)), '[]');
 end if;

 if op='open' then
   insert into fenda_private.mesa_rooms(owner_id,campaign_id,title)
   values(actor,data->>'campaign',left(data->>'title',100))
   on conflict(owner_id,campaign_id) do update set title=excluded.title
   returning * into room;
   return jsonb_build_object('id',room.id);
 end if;

 if op in ('invite','join') then
   select * into room from fenda_private.mesa_rooms where invite=(data->>'invite')::uuid for update;
   if not found then raise exception 'Convite inválido ou revogado.' using errcode='42501'; end if;
   if op='join' and room.owner_id<>actor then
     if (select count(*) from fenda_private.mesa_members where room_id=room.id)>=12
        and not exists(select 1 from fenda_private.mesa_members where room_id=room.id and user_id=actor)
        then raise exception 'A mesa está cheia.'; end if;
     insert into fenda_private.mesa_members(room_id,user_id) values(room.id,actor) on conflict do nothing;
   end if;
   return jsonb_build_object('id',room.id,'title',room.title,'host',room.owner_id=actor);
 end if;

 rid := (data->>'room')::uuid;
 select * into room from fenda_private.mesa_rooms where id=rid for update;
 if not found then raise exception 'Mesa indisponível.' using errcode='42501'; end if;
 own:=room.owner_id=actor;
 if not own and not exists(select 1 from fenda_private.mesa_members where room_id=rid and user_id=actor)
   then raise exception 'Acesso restrito aos participantes.' using errcode='42501'; end if;

 case op
 when 'read' then
   return jsonb_build_object('id',rid,'title',room.title,'host',own,
     'invite',case when own then room.invite end,'combat',room.combat,
     'members',coalesce((select jsonb_agg(jsonb_build_object('id',m.user_id,'mine',m.user_id=actor,'snapshot',m.snapshot))
       from fenda_private.mesa_members m where m.room_id=rid),'[]'),
     'events',coalesce((select jsonb_agg(jsonb_build_object('id',e.id,'at',e.created_at,'payload',e.payload) order by e.id)
       from (select id,created_at,payload from fenda_private.mesa_events where room_id=rid order by id desc limit 60) e),'[]'));
 when 'snapshot' then
   change:=data->'snapshot';
   if jsonb_typeof(change) is distinct from 'object' or (change - array['sheet','portrait']) <> '{}'::jsonb then raise exception 'Ficha inválida.'; end if;
   insert into fenda_private.mesa_members(room_id,user_id,snapshot) values(rid,actor,change)
   on conflict(room_id,user_id) do update set snapshot=excluded.snapshot where mesa_members.snapshot is distinct from excluded.snapshot;
 when 'event' then
   change:=data->'payload';
   if jsonb_typeof(change) is distinct from 'object' or octet_length(change::text)>4500
      or change->>'kind' is null or change->>'kind' not in ('chat','roll') then raise exception 'Evento inválido.'; end if;
   insert into fenda_private.mesa_events(room_id,author_id,payload)
   values(rid,actor,change || jsonb_build_object('seat',actor,
      'name',coalesce((select nullif(left(snapshot->'sheet'->>'name',80),'') from fenda_private.mesa_members where room_id=rid and user_id=actor),
      case when own then 'Mestre' else 'Jogador' end)));
   delete from fenda_private.mesa_events where room_id=rid and id < coalesce((select id from fenda_private.mesa_events where room_id=rid order by id desc offset 199 limit 1),0);
 when 'combat' then
   if not own then raise exception 'Somente o mestre controla a iniciativa.' using errcode='42501'; end if;
   change:=data->'combat';
   if jsonb_typeof(change->'order') is distinct from 'array' or octet_length(change::text)>12000 then raise exception 'Iniciativa inválida.'; end if;
   if room.combat is distinct from data->'expected' then raise exception 'A iniciativa mudou. Atualize e tente novamente.'; end if;
   update fenda_private.mesa_rooms set combat=change where id=rid;
 when 'rotate' then
   if not own then raise exception 'Somente o mestre renova o convite.' using errcode='42501'; end if;
   update fenda_private.mesa_rooms set invite=gen_random_uuid() where id=rid;
 when 'kick' then
   if not own then raise exception 'Somente o mestre remove jogadores.' using errcode='42501'; end if;
   target:=(data->>'member')::uuid;
   if target=actor then raise exception 'O mestre não pode se remover.'; end if;
   delete from fenda_private.mesa_members where room_id=rid and user_id=target;
   update fenda_private.mesa_rooms set invite=gen_random_uuid() where id=rid;
 when 'leave' then
   delete from fenda_private.mesa_members where room_id=rid and user_id=actor;
 when 'close' then
   if not own then raise exception 'Somente o mestre encerra a mesa.' using errcode='42501'; end if;
   delete from fenda_private.mesa_rooms where id=rid;
 else raise exception 'Ação desconhecida.';
 end case;
 return jsonb_build_object('ok',true);
end $$;
revoke all on function fenda_private.mesa_action(text,jsonb) from public,anon,authenticated;
grant usage on schema fenda_private to authenticated;
grant execute on function fenda_private.mesa_action(text,jsonb) to authenticated;

create function public.fenda_mesa(op text,data jsonb default '{}')
returns jsonb language sql security invoker set search_path='' as $$
 select fenda_private.mesa_action(op,data)
$$;
revoke all on function public.fenda_mesa(text,jsonb) from public,anon,authenticated;
grant execute on function public.fenda_mesa(text,jsonb) to authenticated;
