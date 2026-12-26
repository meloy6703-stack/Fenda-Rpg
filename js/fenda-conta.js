/* FENDA RPG: contas (Supabase Auth), fichas na nuvem e imagens.
   Carregado antes do script principal; usa os globais do site só depois que ele existe.
   Sem sessão, o site continua salvando neste navegador, como antes. */
window.criarFendaConta=site=>{
'use strict';
const {h,link,btn,go,toast,modal,closeModal,render,save,flush,setPicture,avatar,select,ranks,statusLine,fresh,download,importFile,getStore,local}=site;
const cfg=window.FENDA_CONFIG, lib=window.supabase;
const hash0=location.hash, BUCKET='fenda-imagens', REMEMBER='fenda-lembrar';
const IMAGE_KEYS=['photo','photoOriginal22','fullPhoto','profilePhoto','banner10','cover','normalPhoto','hurtPhoto','dyingPhoto','insanePhoto','framePhoto','backgroundPhoto'];
const KEY=/^[a-f0-9-]{36}$/;
const urls=new Map();
let sb=null,user=null,profile=null,booting=null,channel=null,offlineCopy=false,asked=false,flash=null,providers=null,recovering=false,lastSigned=0;

const read=k=>{try{return localStorage.getItem(k)}catch{return null}};
const write=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
// "Permanecer conectado": localStorage; desmarcado: só enquanto a aba existir.
const authStore={
 getItem(k){try{return sessionStorage.getItem(k)??localStorage.getItem(k)}catch{return null}},
 setItem(k,v){try{const keep=localStorage.getItem(REMEMBER)!=='0';(keep?localStorage:sessionStorage).setItem(k,v);(keep?sessionStorage:localStorage).removeItem(k)}catch{}},
 removeItem(k){try{localStorage.removeItem(k);sessionStorage.removeItem(k)}catch{}}
};
const web=/^https?:$/.test(location.protocol);
const base=()=>location.origin+location.pathname;

const MESSAGES=[
 [/invalid login credentials/i,'E-mail ou senha incorretos.'],
 [/email not confirmed/i,'Confirme seu e-mail antes de entrar. Procure a mensagem na caixa de entrada e no spam.'],
 [/already registered|already been registered|user_already_exists/i,'Este e-mail já tem uma conta. Entre ou recupere a senha.'],
 [/rate limit|too many|for security purposes|over_email_send/i,'Muitas tentativas. Aguarde alguns minutos e tente de novo.'],
 [/different from the old|same_password/i,'A nova senha precisa ser diferente da atual.'],
 [/password.*(at least|short|weak)|weak_password/i,'Senha fraca. Use pelo menos 8 caracteres, misturando letras e números.'],
 [/pwned|leaked/i,'Esta senha apareceu em vazamentos. Escolha outra.'],
 [/invalid.*email|email.*invalid/i,'Este e-mail não foi aceito. Confira o endereço.'],
 [/expired|otp_expired|invalid.*(link|token)/i,'O link expirou ou já foi usado. Peça um novo.'],
 [/signups? not allowed|signup_disabled/i,'Novos cadastros estão desativados no Supabase.'],
 [/provider is not enabled/i,'O login com Google não está ativado neste projeto.'],
 [/failed to fetch|networkerror|load failed|fetch/i,'Sem conexão com o servidor. Verifique a internet. Se o projeto Supabase estiver pausado, reative-o no painel.'],
];
const message=e=>{const t=String(e?.code||'')+' '+String(e?.message||e||'');return MESSAGES.find(([r])=>r.test(t))?.[1]||'Não foi possível concluir. Tente novamente.'};
const ok=r=>{if(r.error)throw r.error;return r.data};

/* ---------- cópia de segurança local por conta ---------- */
async function idb(key,value){
 const store=await getStore();
 return new Promise((res,rej)=>{const t=store.transaction('archive',value===undefined?'readonly':'readwrite'),s=t.objectStore('archive'),r=value===undefined?s.get(key):s.put(value,key);t.oncomplete=()=>res(r.result);t.onabort=()=>rej(t.error)})
}
const cacheKey=()=>'cloud:'+user.id;

/* ---------- imagens ---------- */
function imageKeys(node,found=new Set()){
 if(node&&typeof node==='object')for(const [k,v] of Object.entries(node)){
  if(typeof v==='string'){if(IMAGE_KEYS.includes(k)&&KEY.test(v))found.add(v)}else imageKeys(v,found)
 }
 return found
}
async function sign(keys){
 const list=[...keys];
 for(let i=0;i<list.length;i+=100){
  const r=await sb.storage.from(BUCKET).createSignedUrls(list.slice(i,i+100).map(k=>user.id+'/'+k+'.webp'),604800);
  if(r.error)continue;
  for(const x of r.data)if(x.signedUrl)urls.set(x.path.split('/')[1].replace('.webp',''),x.signedUrl);
 }
 lastSigned=Date.now()
}
async function upload(blob){
 const key=crypto.randomUUID();
 const r=await sb.storage.from(BUCKET).upload(user.id+'/'+key+'.webp',blob,{contentType:blob.type||'image/webp',cacheControl:'31536000',upsert:false});
 if(r.error)throw Error('Não foi possível guardar a imagem. '+message(r.error));
 urls.set(key,URL.createObjectURL(blob));return key
}

/* ---------- arquivo de fichas ---------- */
async function remoteRow(){return ok(await sb.from('fenda_archives').select('revision,data').eq('user_id',user.id).maybeSingle())}
async function push(baseRevision,data){
 if(!baseRevision){
  const r=await sb.from('fenda_archives').insert({user_id:user.id,revision:1,data}).select('revision').single();
  if(r.error){if(r.error.code==='23505')throw conflictError();throw r.error}
  return 1
 }
 const r=await sb.from('fenda_archives').update({revision:baseRevision+1,data,updated_at:new Date().toISOString()}).eq('user_id',user.id).eq('revision',baseRevision).select('revision');
 if(r.error)throw r.error;
 if(!r.data.length)throw conflictError();
 return r.data[0].revision
}
const conflictError=()=>Object.assign(Error('As fichas mudaram em outro dispositivo. Abra Perfil e recarregue.'),{conflict:true});

async function load(){
 const cached=await idb(cacheKey()).catch(()=>null);
 let row;
 try{row=await remoteRow()}
 catch(e){
  // Nunca tratar falha de rede como conta vazia.
  if(!cached)throw e;
  offlineCopy=true;return {revision:cached.base,data:cached.data,pending:cached.pending}
 }
 offlineCopy=false;
 if(cached?.pending){
  if((row?.revision||0)===cached.base)return {revision:cached.base,data:cached.data,pending:true};
  await idb('conflito:'+user.id+':'+Date.now(),cached.data);
  flash='Havia alterações não enviadas, e a conta mudou em outro dispositivo. Uma cópia foi guardada: veja em Minha conta.';
 }
 const latest=row?{revision:row.revision,data:row.data}:{revision:0,data:null};
 await idb(cacheKey(),{base:latest.revision,data:latest.data||fresh(),pending:false}).catch(()=>{});
 return latest
}

/* ---------- inicialização ---------- */
async function init(){
 if(!cfg||!lib)return;
 sb=lib.createClient(cfg.supabaseUrl,cfg.supabaseKey,{auth:{flowType:'implicit',detectSessionInUrl:true,persistSession:true,autoRefreshToken:true,storage:authStore,storageKey:'fenda-auth'}});
 const params=new URLSearchParams(hash0.slice(1));
 recovering=params.get('type')==='recovery';
 const {data}=await sb.auth.getSession();
 user=data.session?.user||null;
 if(params.get('access_token')||params.get('error')){
  if(params.get('error'))flash=message({code:params.get('error_code'),message:params.get('error_description')});
  else if(params.get('type')==='signup')flash='E-mail confirmado. Sua conta está ativa.';
  history.replaceState(null,'',base()+'#'+(params.get('error')?'entrar':recovering?'redefinir':'agents'));
 }
 sb.auth.onAuthStateChange((event,session)=>{
  if(event==='PASSWORD_RECOVERY'){recovering=true;setTimeout(()=>go('redefinir'))}
  // Troca de conta em outra aba: recarregar para nunca misturar dados.
  if((event==='SIGNED_OUT'&&user)||(event==='SIGNED_IN'&&session?.user&&session.user.id!==user?.id))setTimeout(()=>location.reload());
 });
}
const boot=()=>booting||=init().catch(e=>{console.warn('FENDA conta:',e);user=null});

/** Chamado por start(): devolve o arquivo da conta, ou null para usar o armazenamento do navegador. */
async function open(){
 await boot();
 if(!user)return null;
 const result=await load();
 profile=(await sb.from('fenda_profiles').select('username,avatar_path,preferences').eq('id',user.id).maybeSingle()).data
  ||{username:user.user_metadata?.username||'Jogador',avatar_path:null,preferences:{}};
 const data=result.data||fresh();
 if(!result.data)data.profile=profile.username;
 await sign(imageKeys(data)).catch(()=>{});
 subscribe();
 setTimeout(()=>{
  if(flash){toast(flash);flash=null}
  if(offlineCopy)toast('Sem conexão: mostrando a última cópia deste aparelho.');
  if(result.pending){save(true)}
  if(!result.revision)offerLocal();
 },300);
 return {revision:result.revision,data}
}

/** Chamado por flush(): grava e devolve a nova revisão. */
async function store(revision,data){
 const snapshot=JSON.parse(JSON.stringify(data));
 await idb(cacheKey(),{base:revision,data:snapshot,pending:true}).catch(()=>{});
 const next=await push(revision,snapshot);
 offlineCopy=false;
 await idb(cacheKey(),{base:next,data:snapshot,pending:false}).catch(()=>{});
 return next
}

/* ---------- sincronização entre dispositivos ---------- */
let checking=false;
async function refresh(){
 if(!user||!site.ready||checking||site.saving||site.dirty||site.conflict||document.querySelector('dialog[open]'))return;
 checking=true;
 try{
  if(Date.now()-lastSigned>86400000)await sign(imageKeys(site.db));
  const head=ok(await sb.from('fenda_archives').select('revision').eq('user_id',user.id).maybeSingle());
  if(!head||head.revision<=site.rev)return;
  const row=await remoteRow();
  await sign([...imageKeys(row.data)].filter(k=>!urls.has(k)));
  if(site.saving||site.dirty||row.revision<=site.rev)return;
  // Não redesenhar enquanto a pessoa está digitando.
  if(/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)||document.activeElement?.isContentEditable){setTimeout(refresh,4000);return}
  site.db=row.data;site.rev=row.revision;await idb(cacheKey(),{base:site.rev,data:site.db,pending:false}).catch(()=>{});
  render();window.FendaMesa10?.schedule();window.FendaPortraitEditor09?.schedule();toast('Fichas atualizadas por outro dispositivo.')
 }catch{}finally{checking=false}
}
function subscribe(){
 if(channel)return;
 channel=sb.channel('arquivo:'+user.id).on('postgres_changes',{event:'*',schema:'public',table:'fenda_archives',filter:'user_id=eq.'+user.id},()=>setTimeout(refresh,600)).subscribe();
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
setInterval(()=>{if(!document.hidden)refresh()},12000);

/* ---------- fichas antigas deste navegador ---------- */
async function localContent(){
 const d=(await local())?.data;
 return d&&['agents','threats','campaigns','brew'].some(k=>d[k]?.length)?d:null
}
async function copyLocal(){
 const d=await localContent();
 if(!d){toast('Não há fichas salvas apenas neste navegador.');return}
 await importFile(new File([JSON.stringify({cris:1,data:d})],'navegador.json',{type:'application/json'}))
}
async function offerLocal(){
 if(asked||read('fenda-oferta:'+user.id)||!(await localContent()))return;
 asked=true;write('fenda-oferta:'+user.id,'1');
 modal('Fichas deste navegador','<p>Encontramos fichas salvas neste aparelho, fora da conta. Quer copiá-las para a sua conta? Os originais continuam no navegador.</p>',()=>{setTimeout(()=>copyLocal().catch(e=>toast(e.message)),50)},'Copiar para a conta')
}

/* ---------- telas ---------- */
const ROUTES=['entrar','cadastro','recuperar','redefinir','conta'];
const input=(name,label,type,auto,value='',more='')=>`<label class="fc-field"><span>${label}</span><span class="fc-box"><input name="${name}" type="${type}" autocomplete="${auto}" value="${h(value)}" ${more}>${type==='password'?'<button type="button" class="fc-eye" data-fc="eye" aria-pressed="false">Mostrar</button>':''}</span></label>`;
const meter='<div class="fc-meter" aria-live="polite"><i></i><i></i><i></i><i></i><small>Use 8 caracteres ou mais, com letras e números.</small></div>';
const form=(id,body,submit)=>`<form class="fc-form" data-form="${id}" novalidate>${body}<p class="fc-error" role="alert"></p><button class="btn fc-submit" type="submit">${submit}</button></form>`;
const card=(title,lead,body)=>`<main class="container fc-screen"><section class="fc-card"><h1>${title}</h1><p class="muted">${lead}</p>${body}</section></main>`;
const google=()=>`<div class="fc-google" hidden><span>ou</span><button type="button" class="btn outline" data-fc="google">Entrar com Google</button></div>`;
const linkWarning=web?'':'<p class="fc-note">Você abriu o site direto do arquivo. Entrar funciona, mas os links de confirmação e de recuperação enviados por e-mail exigem o site servido por um endereço http (veja INSTRUCOES_CONTAS.md).</p>';

function screen(page){
 if(!ROUTES.includes(page))return null;
 if(!sb)return card('Contas indisponíveis','Os arquivos da pasta js/ não foram carregados. Mantenha index.html junto das pastas do pacote.',link('home','Voltar ao início','text'));
 if(page==='redefinir')return user
  ?card('Nova senha','Escolha a senha que você vai usar daqui em diante.',form('reset',input('password','Nova senha','password','new-password')+meter+input('confirm','Confirme a senha','password','new-password'),'Salvar senha'))
  :card('Redefinir senha','Abra esta tela pelo link enviado ao seu e-mail.',link('recuperar','Pedir um novo link','btn'));
 if(user)return page==='conta'?account():card('Você já entrou',h(user.email),link('conta','Minha conta','btn'));
 if(page==='cadastro')return card('Criar conta','Suas fichas ficam guardadas na nuvem e abrem em qualquer dispositivo.',linkWarning+form('signup',
  input('username','Nome de usuário','text','nickname','','maxlength="24"')+input('email','E-mail','email','email')+input('password','Senha','password','new-password')+meter+input('confirm','Confirmação da senha','password','new-password'),'Criar conta')+google()+`<p>Já tem conta? ${link('entrar','Entrar','fc-link')}</p>`);
 if(page==='recuperar')return card('Recuperar senha','Enviaremos um link para você criar outra senha.',linkWarning+form('recover',input('email','E-mail','email','email'),'Enviar link')+`<p>${link('entrar','Voltar para entrar','fc-link')}</p>`);
 return card('Entrar','Acesse suas fichas e campanhas.',(flash?`<p class="fc-note">${h(flash)}</p>`:'')+form('login',
  input('email','E-mail','email','username')+input('password','Senha','password','current-password')+`<label class="check"><input type="checkbox" name="remember" ${read(REMEMBER)==='0'?'':'checked'}> Permanecer conectado</label>`,'Entrar')
  +`<p>${link('recuperar','Esqueci minha senha','fc-link')}</p>`+google()+`<p>Novo por aqui? ${link('cadastro','Criar conta','fc-link')}</p>`)
}
function account(){
 if(!profile)return card('Minha conta','Carregando…','');
 const list=(items,path,empty)=>items.length?`<ul class="fc-list">${items.map(a=>`<li>${link(path+'/'+a.id,avatar(a)+'<span>'+h(a.name)+'</span>')}</li>`).join('')}</ul>`:`<p class="muted">${empty}</p>`;
 const photo=site.db.profilePhoto||'';
 return `<main class="container fc-account"><h1>Minha conta</h1><p class="muted">${h(user.email)} · ${statusLine()}</p>
 <div class="fc-grid">
 <section class="fc-card"><h2>Perfil</h2><div class="fc-photo">${avatar({photo})}<label class="btn outline">Alterar foto<input type="file" data-fc="photo" accept="image/png,image/jpeg,image/webp" hidden></label></div>
  ${form('profile',input('username','Nome de usuário','text','nickname',profile.username,'maxlength="24"'),'Salvar nome')}</section>
 <section class="fc-card"><h2>Preferências</h2>${form('prefs',select('patent','Patente padrão das fichas',site.db.patent,ranks)+`<label class="check"><input type="checkbox" name="sound" ${site.db.soundOff?'':'checked'}> Som das rolagens</label>`,'Salvar preferências')}</section>
 <section class="fc-card"><h2>Alterar senha</h2>${form('password',input('current','Senha atual','password','current-password')+input('password','Nova senha','password','new-password')+meter+input('confirm','Confirme a nova senha','password','new-password'),'Alterar senha')}</section>
 <section class="fc-card"><h2>Meus agentes</h2>${list(site.db.agents,'agents','Nenhum agente nesta conta.')}<h2>Minhas campanhas</h2>${list(site.db.campaigns,'campaigns','Nenhuma campanha nesta conta.')}</section>
 <section class="fc-card"><h2>Dados</h2><div class="fc-actions"><button type="button" class="btn outline" data-fc="copylocal">Copiar fichas deste navegador</button><button type="button" class="btn outline" data-fc="conflicts">Baixar cópias de conflito</button>${btn('profile','Backup e importação','outline')}</div></section>
 <section class="fc-card"><h2>Sessão</h2><div class="fc-actions"><button type="button" class="btn" data-fc="logout">Sair da conta</button></div></section>
 </div></main>`
}

/* ---------- ações ---------- */
function strength(v){let s=0;if(v.length>=8)s++;if(/[a-zà-ú]/i.test(v)&&/\d/.test(v))s++;if(v.length>=12)s++;if(/[^\p{L}\d]/u.test(v)||/[a-z]/.test(v)&&/[A-Z]/.test(v))s++;return v.length<8?Math.min(s,1):s}
const validName=v=>/^[\p{L}\d _.-]{3,24}$/u.test(v);
const validMail=v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
function checkPassword(d){
 if(d.password.length<8||strength(d.password)<2)throw {friendly:'Use pelo menos 8 caracteres, misturando letras e números.'};
 if(d.password!==d.confirm)throw {friendly:'A confirmação não é igual à senha.'}
}
const need=(cond,text)=>{if(!cond)throw {friendly:text}};
const done=(f,title,text,extra='')=>{f.closest('.fc-card').innerHTML=`<h1>${title}</h1><p>${h(text)}</p>${extra}`};

const submits={
 async login(d,f){
  need(validMail(d.email),'Informe um e-mail válido.');need(d.password,'Informe a senha.');
  write(REMEMBER,f.elements.remember.checked?'1':'0');
  const r=ok(await sb.auth.signInWithPassword({email:d.email,password:d.password}));
  user=r.user;location.hash=mesaReturn();location.reload()
 },
 async signup(d,f){
  need(validName(d.username),'O nome de usuário precisa de 3 a 24 caracteres: letras, números, espaço, ponto, hífen ou _.');
  need(validMail(d.email),'Informe um e-mail válido.');checkPassword(d);
  const r=ok(await sb.auth.signUp({email:d.email,password:d.password,options:{data:{username:d.username},...(web?{emailRedirectTo:base()}:{})}}));
  if(r.session){user=r.session.user;location.hash=mesaReturn();location.reload();return}
  need(r.user?.identities?.length,'Este e-mail já tem uma conta. Entre ou recupere a senha.');
  done(f,'Cadastro realizado','Enviamos um link de confirmação para '+d.email+'. Abra o e-mail e confirme para ativar a conta.',link('entrar','Ir para o login','btn'))
 },
 async recover(d,f){
  need(validMail(d.email),'Informe um e-mail válido.');
  ok(await sb.auth.resetPasswordForEmail(d.email,web?{redirectTo:base()}:{}));
  done(f,'Confira seu e-mail','Se existir uma conta para '+d.email+', o link de redefinição chegará em instantes.',link('entrar','Voltar','btn'))
 },
 async reset(d){
  checkPassword(d);ok(await sb.auth.updateUser({password:d.password}));recovering=false;
  go('agents');toast('Senha atualizada.')
 },
 async password(d,f){
  need(d.current,'Informe a senha atual.');checkPassword(d);
  const r=await sb.auth.signInWithPassword({email:user.email,password:d.current});
  need(!r.error,/invalid login/i.test(r.error?.message)?'A senha atual está incorreta.':message(r.error));
  ok(await sb.auth.updateUser({password:d.password}));f.reset();toast('Senha alterada.')
 },
 async profile(d){
  need(validName(d.username),'Use de 3 a 24 caracteres: letras, números, espaço, ponto, hífen ou _.');
  ok(await sb.from('fenda_profiles').update({username:d.username,updated_at:new Date().toISOString()}).eq('id',user.id));
  profile.username=d.username;site.db.profile=d.username;save(true);render();toast('Nome atualizado.')
 },
 async prefs(d,f){
  site.db.patent=d.patent;site.db.soundOff=!f.elements.sound.checked;save(true);toast('Preferências salvas.')
 }
};
async function photoChange(file){
 const key=await upload(await setPicture(file));
 ok(await sb.from('fenda_profiles').update({avatar_path:user.id+'/'+key+'.webp',updated_at:new Date().toISOString()}).eq('id',user.id));
 site.db.profilePhoto=key;save(true);render()
}
async function logout(){
 await flush();
 for(let i=0;i<60&&(site.saving||site.dirty)&&!site.failed;i++)await new Promise(r=>setTimeout(r,100));
 if((site.saving||site.dirty||site.failed)&&!confirm('Há alterações que ainda não chegaram à nuvem. Elas ficam guardadas neste aparelho. Sair mesmo assim?'))return;
 site.dirty=false;site.saving=false;
 const r=await sb.auth.signOut({scope:'local'});
 if(r.error){toast(message(r.error));return}
 location.hash='entrar';location.reload()
}
async function downloadConflicts(){
 const s=await getStore();
 const keys=await new Promise((res,rej)=>{const r=s.transaction('archive').objectStore('archive').getAllKeys();r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
 const mine=keys.filter(k=>String(k).startsWith('conflito:'+user.id+':'));
 if(!mine.length){toast('Nenhuma cópia de conflito neste aparelho.');return}
 for(const k of mine)download('fenda_conflito_'+String(k).split(':')[2]+'.json',JSON.stringify({cris:1,data:await idb(k)}))
}

document.addEventListener('submit',async e=>{
 const f=e.target.closest('form[data-form]');if(!f)return;
 e.preventDefault();
 const b=f.querySelector('.fc-submit'),err=f.querySelector('.fc-error');if(b.disabled)return;
 const d=Object.fromEntries(new FormData(f));
 for(const k of ['email','username'])if(d[k]!==undefined)d[k]=d[k].trim();
 const label=b.textContent;b.disabled=true;b.textContent='Aguarde…';b.classList.add('fc-loading');err.textContent='';
 try{await submits[f.dataset.form](d,f)}
 catch(x){err.textContent=x.friendly||message(x)}
 finally{b.disabled=false;b.textContent=label;b.classList.remove('fc-loading')}
});
document.addEventListener('click',async e=>{
 const t=e.target.closest('button[data-fc]');if(!t)return;
 try{
  if(t.dataset.fc==='eye'){const i=t.previousElementSibling,show=i.type==='password';i.type=show?'text':'password';t.textContent=show?'Ocultar':'Mostrar';t.setAttribute('aria-pressed',String(show))}
  if(t.dataset.fc==='google'){write(REMEMBER,'1');ok(await sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:base()}}))}
  if(t.dataset.fc==='logout')await logout();
  if(t.dataset.fc==='copylocal')await copyLocal();
  if(t.dataset.fc==='conflicts')await downloadConflicts();
 }catch(x){toast(x.friendly||message(x))}
});
document.addEventListener('input',e=>{
 if(e.target.name!=='password')return;
 const m=e.target.closest('form[data-form]')?.querySelector('.fc-meter');if(!m)return;
 const s=strength(e.target.value);m.dataset.level=s;
 m.querySelector('small').textContent=!e.target.value?'Use 8 caracteres ou mais, com letras e números.':'Segurança: '+['muito fraca','fraca','razoável','boa','forte'][s]
});
document.addEventListener('change',async e=>{
 if(e.target.dataset?.fc!=='photo'||!e.target.files[0])return;
 try{await photoChange(e.target.files[0])}catch(x){toast(x.message||message(x))}
});

/** Chamado depois de cada render(): mostra o botão do Google só se o provedor estiver ativo. */
async function after(){
 const box=document.querySelector('.fc-google');if(!box||!web)return;
 providers||=fetch(cfg.supabaseUrl+'/auth/v1/settings',{headers:{apikey:cfg.supabaseKey}}).then(r=>r.json()).catch(()=>null);
 if((await providers)?.external?.google)box.hidden=false
}

/* Retratos de transmissão: só o proprietário grava ou revoga. */
const portraitTable=()=>sb.from('fenda_portrait_sources');
const portraitImages=new Map();
async function portraitImage(key){
 if(!KEY.test(key)||!user)return '';
 const cacheId=user.id+'/'+key,cached=portraitImages.get(cacheId);if(cached&&Date.now()<cached.until)return cached.url;
 const result=await sb.storage.from(BUCKET).createSignedUrl(user.id+'/'+key+'.webp',3600);
 const url=ok(result).signedUrl;portraitImages.set(cacheId,{url,until:Date.now()+45*60000});return url
}
async function portraitRows(){
 if(!user)throw Error('Entre na sua conta primeiro.');
 return ok(await portraitTable().select('source_kind,source_id,token_hash,revision').eq('owner_id',user.id))
}
async function portraitCreate(kind,id,token_hash,content){
 if(!user)throw Error('Entre na sua conta primeiro.');
 return ok(await portraitTable().upsert({owner_id:user.id,source_kind:kind,source_id:id,token_hash,content,revision:new Date().toISOString()},{onConflict:'owner_id,source_kind,source_id'}))
}
function mergePortraitRolls(previous,content,now=Date.now()){
 const old=new Map((previous?.characters||[]).map(a=>[a.id,a]));
 return {...content,characters:(content.characters||[]).map(a=>{
  const rolls=new Map();
  for(const r of [...(old.get(a.id)?.rolls||[]),...(a.rolls||[])])
   if(r?.id&&Number.isFinite(Number(r.at))&&now-Number(r.at)<900000)rolls.set(r.id,r);
  return {...a,rolls:[...rolls.values()].sort((x,y)=>x.at-y.at).slice(-24)}
 })}
}
async function portraitUpdate(row,content){
 if(!user)return [];
 const query=()=>portraitTable().select('content,revision').eq('owner_id',user.id).eq('source_kind',row.source_kind).eq('source_id',row.source_id).eq('token_hash',row.token_hash);
 for(let attempt=0;attempt<3;attempt++){
  const existing=ok(await query().maybeSingle());if(!existing)return [];
  const merged=mergePortraitRolls(existing.content,content);
  if(JSON.stringify(existing.content)===JSON.stringify(merged))return [row];
  const result=ok(await portraitTable().update({content:merged,revision:new Date().toISOString()}).eq('owner_id',user.id).eq('source_kind',row.source_kind).eq('source_id',row.source_id).eq('token_hash',row.token_hash).eq('revision',existing.revision).select('source_id'));
  if(result.length)return result;
 }
 throw Error('A fonte foi atualizada em outra aba. Tentaremos novamente.');
}
async function portraitRevoke(kind,id){
 if(!user)throw Error('Entre na sua conta primeiro.');
 return ok(await portraitTable().delete().eq('owner_id',user.id).eq('source_kind',kind).eq('source_id',id))
}
async function mesa(op,data={}){
 await boot();
 if(!user)throw Error('Entre na sua conta do FENDA.');
 return ok(await sb.rpc('fenda_mesa',{op,data}))
}
const mesaReturn=()=>{
 try{
  const value=sessionStorage.getItem('fenda-mesa-return')||'';
  sessionStorage.removeItem('fenda-mesa-return');
  if(/^#(?:mesa-fenda|convite-fenda)\/[a-f0-9-]{36}$/i.test(value))return value;
 }catch{}
 return 'agents'
};
async function mesaBoard(op,data){
 await boot();
 if(!user)throw Error('Entre na sua conta do FENDA.');
 return ok(await sb.rpc('fenda_mesa_board',{op,data}));
}
async function mesaHomebrew(op,data){
 await boot();
 if(!user)throw Error('Entre na sua conta do FENDA.');
 return ok(await sb.rpc('fenda_mesa_homebrew',{op,data}));
}
boot();
return {mesa,mesaBoard,mesaHomebrew,portraitRows,portraitCreate,portraitUpdate,portraitRevoke,portraitImage,
 get userId(){return user?.id||''},
 open,store,upload,screen,after,boot,logout,
 url:k=>urls.get(k)||'',
 get active(){return !!user},
 headerHTML:()=>user?'':link('entrar','Entrar','btn small fc-enter')
};
};
