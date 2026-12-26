begin;
insert into auth.users(id,email) values
('ea000000-0000-4000-8000-000000000251','fenda-checkpoint25-mestre@example.invalid'),
('ea000000-0000-4000-8000-000000000252','fenda-checkpoint25-player1@example.invalid'),
('ea000000-0000-4000-8000-000000000253','fenda-checkpoint25-player2@example.invalid');
insert into public.fenda_archives(user_id,revision,data) values
('ea000000-0000-4000-8000-000000000252',1,'{"agents":[{"id":"a1","name":"Ficha 1","hp":20,"hpMax":20,"san":10,"sanMax":10,"pe":3,"peMax":3,"skills":{},"items":[{"id":"i1","name":"Item","desc":"Texto","qty":1}],"notes":"privado"},{"id":"a2","name":"Outra ficha"}],"history":[{"private":true}]}');
insert into fenda_private.mesa_rooms(id,owner_id,campaign_id,title) values ('ea000000-0000-4000-8000-000000000250','ea000000-0000-4000-8000-000000000251','test25','Teste');
insert into fenda_private.mesa_members(room_id,user_id,snapshot) values
('ea000000-0000-4000-8000-000000000250','ea000000-0000-4000-8000-000000000252','{"sheet":{"id":"a1","name":"Ficha 1","hp":20,"roster":[{"id":"a1","name":"Ficha 1","hp":20}]},"portrait":{"id":"a1","name":"Ficha 1","hp":20,"settings":{"priority":["dying","insane","hurt"]},"rolls":[]}}'),
('ea000000-0000-4000-8000-000000000250','ea000000-0000-4000-8000-000000000253','{}');
set local role authenticated;
do $$
declare room jsonb:='{"room":"ea000000-0000-4000-8000-000000000250"}'; target jsonb:='{"member":"ea000000-0000-4000-8000-000000000252","agent":"a1"}'; result jsonb;
begin
 perform set_config('request.jwt.claim.sub','ea000000-0000-4000-8000-000000000251',true);
 begin perform public.fenda_mesa('sheet-read',room||target); raise exception 'read without consent'; exception when insufficient_privilege then null; end;
 perform set_config('request.jwt.claim.sub','ea000000-0000-4000-8000-000000000252',true);
 perform public.fenda_mesa('sheet-consent',room||'{"agent":"a1","allow":true}');
 perform set_config('request.jwt.claim.sub','ea000000-0000-4000-8000-000000000253',true);
 result:=public.fenda_mesa('read', room);
 if exists(select 1 from jsonb_array_elements(result->'members') m where m->'snapshot'?'sheet') then raise exception 'player sheet leak'; end if;
 begin perform public.fenda_mesa('sheet-read',room||target);raise exception 'player can read';exception when insufficient_privilege then null;end;
 begin perform public.fenda_mesa('sheet-write',room||target||'{"expected":1,"patch":{"hp":1}}');raise exception 'player can write';exception when insufficient_privilege then null;end;
 if exists(select 1 from public.fenda_archives where user_id='ea000000-0000-4000-8000-000000000252') then raise exception 'archive leaked';end if;
 perform set_config('request.jwt.claim.sub','ea000000-0000-4000-8000-000000000251',true);
 result:=public.fenda_mesa('sheet-read',room||target);
 if result->'agent'->>'notes' is distinct from 'privado' or result?'history' then raise exception 'wrong sheet result';end if;
 begin perform public.fenda_mesa('sheet-read',room||target||'{"agent":"a2"}');raise exception 'unlinked sheet read';exception when insufficient_privilege then null;end;
 perform public.fenda_mesa('sheet-write',room||target||'{"expected":1,"patch":{"hp":5,"skills":{"Luta":{"at":"FOR","train":5,"other":2}},"itemEdits":[{"id":"i1","qty":2}]}}');
 result:=public.fenda_mesa('read', room);
 if not exists(select 1 from jsonb_array_elements(result->'members') m where m->'snapshot'->'portrait'->>'hp'='5' and m->'snapshot'->'portrait'->>'state'='hurt') then raise exception 'portrait not synced';end if;
 begin perform public.fenda_mesa('sheet-write',room||target||'{"expected":1,"patch":{"hp":0}}');raise exception 'stale update';exception when serialization_failure then null;end;
 begin perform public.fenda_mesa('sheet-write',room||target||'{"expected":2,"patch":{"id":"a2"}}');raise exception 'ID changed';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claim.sub','ea000000-0000-4000-8000-000000000252',true);
 if not exists(select 1 from public.fenda_archives where revision=2 and data->'agents'->0->>'hp'='5' and data->'agents'->0->'items'->0->>'qty'='2' and data->'agents'->0->'skills'->'Luta'->>'train'='5' and data->'agents'->1->>'name'='Outra ficha' and data->'history'->0->>'private'='true') then raise exception 'owner archive invalid';end if;
 result:=public.fenda_mesa('snapshot',room||'{"archiveRevision":1,"snapshot":{"sheet":{"id":"a1","hp":20}}}');
 if result->>'stale' is distinct from 'true' then raise exception 'stale snapshot';end if;
 perform public.fenda_mesa('sheet-consent',room||'{"allow":false}');
 perform set_config('request.jwt.claim.sub','ea000000-0000-4000-8000-000000000251',true);
 begin perform public.fenda_mesa('sheet-read',room||target);raise exception 'revocation failed';exception when insufficient_privilege then null;end;
end $$;
reset role;
rollback;
select 'checkpoint25: authorization, privacy, archive edit, portrait, concurrency, revocation passed; rollback' as status;
