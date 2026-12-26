-- Painel adicional para mesas existentes. Os dados ficam no schema privado.
create table fenda_private.mesa_boards (
 room_id uuid primary key references fenda_private.mesa_rooms(id) on delete cascade,
 revision integer not null default 1,
 public_notes text not null default '' check (char_length(public_notes)<=8000),
 master_notes text not null default '' check (char_length(master_notes)<=8000),
 threats jsonb not null default '[]'::jsonb check (jsonb_typeof(threats)='array' and jsonb_array_length(threats)<=40)
);
alter table fenda_private.mesa_boards enable row level security;
revoke all on fenda_private.mesa_boards from public,anon,authenticated;

create function fenda_private.mesa_board(op text, data jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 actor uuid := auth.uid();
 rid uuid;
 owner uuid;
 board fenda_private.mesa_boards;
 threats_in jsonb;
 threat jsonb;
 public_in text;
 master_in text;
 is_host boolean;
begin
 if actor is null then raise exception 'Entre na sua conta.' using errcode='42501'; end if;
 if jsonb_typeof(data) is distinct from 'object' or octet_length(data::text)>90000 then raise exception 'Dados do painel inválidos.'; end if;
 rid := (data->>'room')::uuid;
 select r.owner_id into owner from fenda_private.mesa_rooms r where r.id=rid for share;
 if not found then raise exception 'Mesa indisponível.' using errcode='42501'; end if;
 is_host := owner=actor;
 if not is_host and not exists(select 1 from fenda_private.mesa_members m where m.room_id=rid and m.user_id=actor)
  then raise exception 'Acesso restrito aos participantes.' using errcode='42501'; end if;

 if op='read' then
  select * into board from fenda_private.mesa_boards b where b.room_id=rid;
  return jsonb_build_object('revision',coalesce(board.revision,0),
    'publicNotes',coalesce(board.public_notes,''),
    'masterNotes',case when is_host then coalesce(board.master_notes,'') end,
    'threats',coalesce(
      case when is_host then board.threats else
        (select jsonb_agg(x.value order by x.ordinality)
           from jsonb_array_elements(board.threats) with ordinality as x(value,ordinality)
          where x.value->'visible'='true'::jsonb)
      end,'[]'::jsonb
    )
  );
 end if;
 if op<>'write' then raise exception 'Ação desconhecida.'; end if;
 if not is_host then raise exception 'Somente o mestre pode editar o painel.' using errcode='42501'; end if;
 -- Serializa a primeira gravação e as revisões seguintes, inclusive em duas abas.
 perform 1 from fenda_private.mesa_boards b where b.room_id=rid for update;
 select * into board from fenda_private.mesa_boards b where b.room_id=rid;
 if coalesce(board.revision,0) is distinct from (data->>'expected')::integer
  then raise exception 'O painel mudou em outra aba. Abra o editor novamente.' using errcode='40001'; end if;

 public_in := data->>'publicNotes';
 master_in := data->>'masterNotes';
 threats_in := data->'threats';
 if public_in is null or master_in is null or char_length(public_in)>8000 or char_length(master_in)>8000
    or jsonb_typeof(threats_in) is distinct from 'array' then raise exception 'Dados do painel inválidos.'; end if;
 if jsonb_array_length(threats_in)>40 then raise exception 'Limite de 40 ameaças no painel.'; end if;
 for threat in select jsonb_array_elements(threats_in) loop
  if jsonb_typeof(threat) is distinct from 'object'
   or (threat-array['id','name','hp','hpMax','visible','initiative']) <> '{}'::jsonb
   or coalesce(threat->>'id','') !~ '^threat-[0-9a-f-]{36}$'
   or char_length(trim(coalesce(threat->>'name',''))) not between 1 and 80
   or jsonb_typeof(threat->'visible') is distinct from 'boolean'
   or coalesce(threat->>'hp','') !~ '^[0-9]{1,5}$'
   or coalesce(threat->>'hpMax','') !~ '^[0-9]{1,5}$'
   or coalesce(threat->>'initiative','') !~ '^-?[0-9]{1,3}$'
   then raise exception 'Ameaça inválida.'; end if;
  if (threat->>'hp')::integer > (threat->>'hpMax')::integer then raise exception 'PV atual acima do máximo.'; end if;
 end loop;
 if (select count(distinct x->>'id') from jsonb_array_elements(threats_in) as x)<>jsonb_array_length(threats_in)
  then raise exception 'Ameaça duplicada.'; end if;

 if board.room_id is null then
  insert into fenda_private.mesa_boards(room_id,public_notes,master_notes,threats) values(rid,public_in,master_in,threats_in)
  on conflict(room_id) do nothing;
  if not found then raise exception 'O painel mudou em outra aba. Abra o editor novamente.' using errcode='40001'; end if;
 else
  update fenda_private.mesa_boards set revision=revision+1,public_notes=public_in,master_notes=master_in,threats=threats_in where room_id=rid;
 end if;
 return jsonb_build_object('revision',coalesce(board.revision,0)+1);
end $$;
revoke all on function fenda_private.mesa_board(text,jsonb) from public,anon,authenticated;
grant execute on function fenda_private.mesa_board(text,jsonb) to authenticated;

create function public.fenda_mesa_board(op text, data jsonb)
returns jsonb language sql security invoker set search_path='' as $$
 select fenda_private.mesa_board(op,data)
$$;
revoke all on function public.fenda_mesa_board(text,jsonb) from public,anon,authenticated;
grant execute on function public.fenda_mesa_board(text,jsonb) to authenticated;
