-- Checkpoint 25: autorização individual e edição restrita à ficha vinculada.
alter table fenda_private.mesa_members add column if not exists edit_agent_id text;

create or replace function fenda_private.mesa_action(op text, data jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 actor uuid := auth.uid();
 room fenda_private.mesa_rooms;
 own boolean;
 rid uuid;
 change jsonb;
 target uuid;
 member_row fenda_private.mesa_members;
 archive_row public.fenda_archives;
 agent_id text;
 agent_row jsonb;
 agent_index integer;
 patch jsonb;
 k text;
 v jsonb;
 item_edit jsonb;
 item_index integer;
 item_row jsonb;
 skill_row jsonb;
 stats jsonb;
 portrait_row jsonb;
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
     'members',coalesce((select jsonb_agg(jsonb_build_object('id',m.user_id,'mine',m.user_id=actor,'has_sheet',coalesce(m.snapshot->'sheet'->>'id','')<>'',
        'edit_allowed',(own or m.user_id=actor) and coalesce(m.edit_agent_id=m.snapshot->'sheet'->>'id',false),
        'snapshot',case when own or m.user_id=actor then m.snapshot
          else jsonb_build_object('portrait',jsonb_build_object('participantName',m.snapshot->'portrait'->>'participantName')) end))
       from fenda_private.mesa_members m where m.room_id=rid),'[]'),
     'events',coalesce((select jsonb_agg(jsonb_build_object('id',e.id,'at',e.created_at,'payload',e.payload) order by e.id)
       from (select id,created_at,payload from fenda_private.mesa_events where room_id=rid order by id desc limit 60) e),'[]'));
 when 'snapshot' then
   change:=data->'snapshot';
   if jsonb_typeof(change) is distinct from 'object' or (change - array['sheet','portrait']) <> '{}'::jsonb then raise exception 'Ficha inválida.'; end if;
   if not own and exists(select 1 from fenda_private.mesa_members where room_id=rid and user_id=actor and edit_agent_id is not null)
      and exists(select 1 from public.fenda_archives where user_id=actor and revision is distinct from (mesa_action.data->>'archiveRevision')::bigint)
      then return jsonb_build_object('ok',false,'stale',true); end if;
   insert into fenda_private.mesa_members(room_id,user_id,snapshot) values(rid,actor,change)
   on conflict(room_id,user_id) do update set snapshot=excluded.snapshot,
     edit_agent_id=case when mesa_members.edit_agent_id=excluded.snapshot->'sheet'->>'id' then mesa_members.edit_agent_id else null end
     where mesa_members.snapshot is distinct from excluded.snapshot;
 when 'sheet-consent' then
   -- Only the owner of the linked sheet can grant or revoke permission.
   if own then raise exception 'O mestre já controla as próprias fichas.' using errcode='42501'; end if;
   if data->'allow'='false'::jsonb then
     update fenda_private.mesa_members set edit_agent_id=null where room_id=rid and user_id=actor;
   elsif data->'allow'='true'::jsonb then
     agent_id:=data->>'agent';
     if not exists(select 1 from fenda_private.mesa_members where room_id=rid and user_id=actor and snapshot->'sheet'->>'id'=agent_id)
       or not exists(select 1 from public.fenda_archives a cross join lateral jsonb_array_elements(a.data->'agents') j where a.user_id=actor and j->>'id'=agent_id)
       then raise exception 'Vincule e salve sua ficha antes de autorizar.' using errcode='42501'; end if;
     update fenda_private.mesa_members set edit_agent_id=agent_id where room_id=rid and user_id=actor;
   else raise exception 'Autorização inválida.'; end if;
 when 'sheet-read', 'sheet-write' then
   if not own then raise exception 'Somente o mestre pode editar fichas de outros jogadores.' using errcode='42501'; end if;
   target:=(data->>'member')::uuid;
   agent_id:=data->>'agent';
   select * into member_row from fenda_private.mesa_members where room_id=rid and user_id=target;
   if not found or target=actor or agent_id is null or member_row.edit_agent_id is distinct from agent_id
      or member_row.snapshot->'sheet'->>'id' is distinct from agent_id
      then raise exception 'O jogador precisa autorizar o acesso à ficha vinculada.' using errcode='42501'; end if;
   select * into archive_row from public.fenda_archives where user_id=target for update;
   if not found then raise exception 'Ficha não encontrada.'; end if;
   select (j.ordinality-1)::integer,j.value into agent_index,agent_row
     from jsonb_array_elements(archive_row.data->'agents') with ordinality j where j.value->>'id'=agent_id;
   if not found then raise exception 'Ficha não encontrada.'; end if;
   if op='sheet-read' then
     -- Do not return the archive, history, account information or source tokens.
     return jsonb_build_object('revision',archive_row.revision,'agent',agent_row - array['portrait09','photo','photoOriginal22','fullPhoto']);
   end if;
   if archive_row.revision is distinct from (data->>'expected')::bigint then raise exception 'A ficha mudou. Feche e abra o editor novamente.' using errcode='40001'; end if;
   patch:=data->'patch';
   if jsonb_typeof(patch) is distinct from 'object' then raise exception 'Alterações inválidas.'; end if;
   for k,v in select key,value from jsonb_each(patch) loop
     if k=any(array['name','player','class','origin','path','rank','movement','protection','profs','resist','description','personality','historyText','goal','notes']) then
       if jsonb_typeof(v) is distinct from 'string' or length(v#>>'{}')>20000 or (k='name' and length(trim(v#>>'{}')) not between 1 and 100) then raise exception 'Texto inválido: %',k; end if;
       agent_row:=jsonb_set(agent_row,array[k],v,true);
     elsif k=any(array['nex','agi','for','int','pre','vig','armor','extra','penalty','dtBonus','limit','hp','hpMax','san','sanMax','pe','peMax']) then
       if jsonb_typeof(v) is distinct from 'number' or abs((v#>>'{}')::numeric)>100000 or (k in ('hp','hpMax','san','sanMax','pe','peMax','nex') and (v#>>'{}')::numeric<0) then raise exception 'Número inválido: %',k; end if;
       agent_row:=jsonb_set(agent_row,array[k],v,true);
     elsif k='auto' then
       if jsonb_typeof(v) is distinct from 'boolean' then raise exception 'Modo automático inválido.'; end if;
       agent_row:=jsonb_set(agent_row,array[k],v,true);
     elsif k='skills' then
       if jsonb_typeof(v) is distinct from 'object' then raise exception 'Perícias inválidas.'; end if;
       for k,skill_row in select key,value from jsonb_each(v) loop
         if k<>all(array['Acrobacia','Adestramento','Artes','Atletismo','Atualidades','Ciências','Crime','Diplomacia','Enganação','Fortitude','Furtividade','Iniciativa','Intimidação','Intuição','Investigação','Luta','Medicina','Ocultismo','Percepção','Pilotagem','Pontaria','Profissão','Reflexos','Religião','Sobrevivência','Tática','Tecnologia','Vontade'])
            or jsonb_typeof(skill_row) is distinct from 'object' or (skill_row-array['at','train','other'])<>'{}'::jsonb
            or coalesce(skill_row->>'at','') not in ('AGI','FOR','INT','PRE','VIG')
            or coalesce(skill_row->>'train','') not in ('0','5','10','15')
            or coalesce(skill_row->>'other','') !~ '^-?[0-9]{1,4}$'
            then raise exception 'Perícia inválida.'; end if;
         agent_row:=jsonb_set(agent_row,array['skills',k],coalesce(agent_row->'skills'->k,'{}')||skill_row,true);
       end loop;
     elsif k='itemEdits' then
       if jsonb_typeof(v) is distinct from 'array' or jsonb_array_length(v)>500 then raise exception 'Itens inválidos.'; end if;
       for item_edit in select jsonb_array_elements(v) loop
         if jsonb_typeof(item_edit) is distinct from 'object' or (item_edit-array['id','name','desc','qty','damage','remove'])<>'{}'::jsonb then raise exception 'Item inválido.'; end if;
         select (j.ordinality-1)::integer,j.value into item_index,item_row from jsonb_array_elements(agent_row->'items') with ordinality j where j.value->>'id'=item_edit->>'id';
         if not found then raise exception 'Item não encontrado.'; end if;
         if item_edit->'remove'='true'::jsonb then
           agent_row:=jsonb_set(agent_row,array['items'],(agent_row->'items')-item_index);
         else
           if exists(select 1 from jsonb_each(item_edit) e where e.key in ('name','desc','damage') and (jsonb_typeof(e.value)<>'string' or length(e.value#>>'{}')>20000))
              or (item_edit?'qty' and (jsonb_typeof(item_edit->'qty')<>'number' or coalesce(item_edit->>'qty','') !~ '^[0-9]{1,5}$')) then raise exception 'Dados do item inválidos.'; end if;
           agent_row:=jsonb_set(agent_row,array['items',item_index::text],item_row||(item_edit-array['id','remove']),false);
         end if;
       end loop;
     else raise exception 'Campo não autorizado: %',k using errcode='42501'; end if;
   end loop;
   if exists(select 1 from unnest(array['hp','san','pe']) r where (agent_row->>r)::numeric>(agent_row->>(r||'Max'))::numeric) then raise exception 'Recurso atual acima do máximo.'; end if;
   update public.fenda_archives set data=jsonb_set(archive_row.data,array['agents',agent_index::text],agent_row,false),
     revision=archive_row.revision+1,updated_at=clock_timestamp() where user_id=target;
   select jsonb_object_agg(key,value) into stats from jsonb_each(agent_row) where key=any(array['name','class','origin','nex','hp','hpMax','san','sanMax','pe','peMax']);
   portrait_row:=member_row.snapshot->'portrait';
   if jsonb_typeof(portrait_row)='object' then
     portrait_row:=portrait_row||(stats-array['class','origin','nex']);
     portrait_row:=jsonb_set(portrait_row,'{state}',to_jsonb(coalesce((select p.value from jsonb_array_elements_text(coalesce(portrait_row->'settings'->'priority','["dying","insane","hurt"]')) with ordinality p where
       (p.value='dying' and (agent_row->>'hp')::numeric<=0) or
       (p.value='insane' and not coalesce((portrait_row->>'noSan')::boolean,false) and (agent_row->>'san')::numeric<=0) or
       (p.value='hurt' and (agent_row->>'hpMax')::numeric>0 and (agent_row->>'hp')::numeric*2<=(agent_row->>'hpMax')::numeric)
       order by p.ordinality limit 1),'normal')));
     member_row.snapshot:=jsonb_set(member_row.snapshot,'{portrait}',portrait_row);
   end if;
   member_row.snapshot:=jsonb_set(member_row.snapshot,'{sheet}',(member_row.snapshot->'sheet')||stats);
   if jsonb_typeof(member_row.snapshot->'sheet'->'roster')='array' then
     member_row.snapshot:=jsonb_set(member_row.snapshot,'{sheet,roster}',(select jsonb_agg(case when j.value->>'id'=agent_id then j.value||stats else j.value end order by j.ordinality) from jsonb_array_elements(member_row.snapshot->'sheet'->'roster') with ordinality j));
   end if;
   update fenda_private.mesa_members set snapshot=member_row.snapshot where room_id=rid and user_id=target;
   return jsonb_build_object('revision',archive_row.revision+1);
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

