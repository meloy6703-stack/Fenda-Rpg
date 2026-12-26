// Iniciador sem dependências npm. Compatível com Node 18+.
const {createServer}=require('node:http');
const {readFile}=require('node:fs/promises');
const {join}=require('node:path');
const {createHash,randomBytes}=require('node:crypto');
const {spawn}=require('node:child_process');

const port=3000;
const url='http://localhost:'+port+'/?obs=local';
const validHosts=new Set(['localhost:'+port,'127.0.0.1:'+port]);
const asset=/^\/(css|js|portrait-skins)\/[a-zA-Z0-9_.-]+\.(css|js|webp|png|ttf)$/;
const types={html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8',webp:'image/webp',png:'image/png',ttf:'font/ttf'};
const sources=new Map();
const limit=18_000_000;

function json(res,status,value){
 const body=JSON.stringify(value);
 res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
 res.end(body);
}

async function transfer(req,res){
 if(req.method!=='POST')return json(res,405,null);
 if((req.headers.origin&&req.headers.origin!=='http://'+req.headers.host)||req.headers['sec-fetch-site']==='cross-site')return json(res,403,null);
 if(req.headers['content-type']?.split(';')[0]!=='application/json')return json(res,415,null);
 const chunks=[];let size=0;
 for await(const chunk of req){
  size+=chunk.length;
  if(size>limit)return json(res,413,null);
  chunks.push(chunk);
 }
 let value;
 try{value=JSON.parse(Buffer.concat(chunks).toString('utf8'))}catch{return json(res,400,null)}
 if(typeof value?.token!=='string'||!/^[a-f0-9]{64}$/.test(value.token))return json(res,400,null);
 const key=createHash('sha256').update(value.token).digest('hex'),row=sources.get(key);
 switch(value.action){
 case 'read':
  return json(res,200,row&&row.revision===value.revision?{revision:row.revision,content:null}:row??null);
 case 'revoke':
  sources.delete(key);
  return json(res,200,{ok:true});
 case 'publish':{
  const c=value.content;
  if(!c||!Array.isArray(c.characters)||c.characters.length>10||Object.keys(c).some(k=>k!=='characters'&&k!=='layout'))return json(res,400,null);
  if(!row&&sources.size>=24)return json(res,409,null);
  if(!row||JSON.stringify(row.content)!==JSON.stringify(c))sources.set(key,{revision:randomBytes(12).toString('hex'),content:c});
  return json(res,200,{ok:true});
 }
 default:return json(res,400,null);
 }
}

const server=createServer(async(req,res)=>{
 if(!validHosts.has(req.headers.host))return json(res,404,null);
 const path=req.url.split('?')[0];
 if(path==='/__fenda_portrait'){
  try{await transfer(req,res)}catch{if(!res.headersSent)json(res,400,null)}
  return;
 }
 const file=path==='/'?'/index.html':path;
 if(!['GET','HEAD'].includes(req.method)||(!['/index.html','/portrait.html'].includes(file)&&!asset.test(file)))return json(res,404,null);
 try{
  const body=await readFile(join(__dirname,file.slice(1)));
  res.writeHead(200,{'Content-Type':types[file.split('.').at(-1)],'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Length':body.length});
  res.end(req.method==='HEAD'?undefined:body);
 }catch{json(res,404,null)}
});
server.on('error',error=>{
 console.error('Não foi possível abrir o FENDA na porta '+port+'. Confira se ele já está aberto.',error.message);
 process.exitCode=1;
});
server.listen(port,'127.0.0.1',()=>{
 console.log('FENDA RPG: '+url+'\nDeixe esta janela aberta durante a sessão.');
 if(process.argv.includes('--sem-abrir'))return;
 const args=process.platform==='win32'?['rundll32.exe','url.dll,FileProtocolHandler',url]:process.platform==='darwin'?['open',url]:['xdg-open',url];
 const browser=spawn(args[0],args.slice(1),{stdio:'ignore',detached:true});
 browser.on('error',()=>{});browser.unref();
});
