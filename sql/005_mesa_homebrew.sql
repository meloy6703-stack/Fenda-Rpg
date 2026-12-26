create table fenda_private.mesa_homebrew (
 room_id uuid not null references fenda_private.mesa_rooms(id) on delete cascade,
 item_id uuid not null,
 entry jsonb not null,
 primary key (room_id,item_id)
);
alter table fenda_private.mesa_homebrew enable row level security;
revoke all on fenda_private.mesa_homebrew from public,anon,authenticated;

create function fenda_private.mesa_homebrew_action(op text, data jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 actor uuid := auth.uid();
 rid uuid;
 owner uuid;
 iid uuid;
 entry_value jsonb;
begin
 if actor is null then raise exception 'Entre na sua conta.' using errcode='42501'; end if;
 if jsonb_typeof(data) is distinct from 'object' or octet_length(data::text)>44000 then raise exception 'Dados de Homebrew inválidos.'; end if;
 rid:=(data->>'room')::uuid;
 select r.owner_id into owner from fenda_private.mesa_rooms r where r.id=rid for share;
 if not found then raise exception 'Mesa indisponível.' using errcode='42501'; end if;
 if actor<>owner and not exists(select 1 from fenda_private.mesa_members m where m.room_id=rid and m.user_id=actor)
  then raise exception 'Acesso restrito aos participantes.' using errcode='42501'; end if;
 if op='read' then
  return coalesce((select jsonb_agg(jsonb_build_object('id',i.item_id,'entry',i.entry) order by i.entry->>'name',i.item_id)
     from fenda_private.mesa_homebrew i where i.room_id=rid),'[]'::jsonb);
 end if;
 if actor<>owner then raise exception 'Somente o mestre publica Homebrew.' using errcode='42501'; end if;
 perform pg_advisory_xact_lock(hashtextextended(rid::text,18));
 iid:=(data->>'id')::uuid;
 if iid is null then raise exception 'Identificador inválido.'; end if;
 if op='remove' then
  delete from fenda_private.mesa_homebrew where room_id=rid and item_id=iid;
 elsif op='share' then
  entry_value:=data->'entry';
  if jsonb_typeof(entry_value) is distinct from 'object' or octet_length(entry_value::text)>36000
   or (entry_value-array['name','type','desc','element','circle','cost','damage','crit','mult','range','category','weight','qty','group','disc','trueDesc','discDamage','trueDamage'])<>'{}'::jsonb
   or char_length(trim(coalesce(entry_value->>'name',''))) not between 1 and 100
   or coalesce(entry_value->>'type','') not in ('Habilidade','Ritual','Item','Arma')
   or char_length(coalesce(entry_value->>'desc',''))>12000
   then raise exception 'Homebrew inválido.'; end if;
  if (select count(*) from fenda_private.mesa_homebrew where room_id=rid)>=40
     and not exists(select 1 from fenda_private.mesa_homebrew where room_id=rid and item_id=iid)
    then raise exception 'Limite de 40 entradas compartilhadas.'; end if;
  insert into fenda_private.mesa_homebrew(room_id,item_id,entry) values(rid,iid,entry_value)
  on conflict(room_id,item_id) do update set entry=excluded.entry;
 else raise exception 'Ação desconhecida.';
 end if;
 return jsonb_build_object('ok',true);
end $$;
revoke all on function fenda_private.mesa_homebrew_action(text,jsonb) from public,anon,authenticated;
grant execute on function fenda_private.mesa_homebrew_action(text,jsonb) to authenticated;

create function public.fenda_mesa_homebrew(op text, data jsonb)
returns jsonb language sql security invoker set search_path='' as $$
 select fenda_private.mesa_homebrew_action(op,data)
$$;
revoke all on function public.fenda_mesa_homebrew(text,jsonb) from public,anon,authenticated;
grant execute on function public.fenda_mesa_homebrew(text,jsonb) to authenticated;
