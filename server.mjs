import http from 'node:http';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { readFileSync, mkdirSync, writeFileSync, renameSync, existsSync, statSync, createReadStream } from 'node:fs';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const root=fileURLToPath(new URL('.',import.meta.url));
const dataDir=process.env.HIVE_DATA_DIR||resolve(root,'.data');
mkdirSync(dataDir,{recursive:true});
const dbPath=resolve(dataDir,'store.json');
const db=existsSync(dbPath)?JSON.parse(readFileSync(dbPath,'utf8')):{users:[],sessions:{}};
function save(){const tmp=dbPath+'.tmp';writeFileSync(tmp,JSON.stringify(db),{mode:0o600});renameSync(tmp,dbPath)}
const hash=(password,salt)=>scryptSync(password,salt,64).toString('hex');
const publicUser=u=>({name:u.name,email:u.email,role:u.role,id:u.id});
function addUser(name,email,password,role='student'){const salt=randomBytes(16).toString('hex');const user={id:randomBytes(16).toString('hex'),name,email,salt,hash:hash(password,salt),role,state:{}};db.users.push(user);save();return user}
if(process.env.HIVE_ADMIN_EMAIL&&process.env.HIVE_ADMIN_PASSWORD?.length>=8&&!db.users.some(u=>u.email===process.env.HIVE_ADMIN_EMAIL.toLowerCase()))addUser('Campus administrator',process.env.HIVE_ADMIN_EMAIL.toLowerCase(),process.env.HIVE_ADMIN_PASSWORD,'admin');
const dev=process.argv.includes('--dev');
const vite=dev?(await import('vite')).createServer({server:{middlewareMode:true},appType:'spa'}):null;
const viteServer=await vite;
const json=(res,status,body,headers={})=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store',...headers});res.end(JSON.stringify(body))};
function session(req){const token=req.headers.cookie?.split(';').map(c=>c.trim()).find(c=>c.startsWith('hive_session='))?.slice(13);const s=db.sessions[token];return s&&s.until>Date.now()?{token,user:db.users.find(x=>x.id===s.uid)}:null}
function logIn(res,u){const token=randomBytes(32).toString('hex');db.sessions[token]={uid:u.id,until:Date.now()+86400000};save();return json(res,200,{user:publicUser(u)}, {'Set-Cookie':'hive_session='+token+'; Path=/; HttpOnly; SameSite=Strict; Max-Age=86400'})}
async function body(req){let buf='';for await(const chunk of req){buf+=chunk;if(buf.length>120000)throw Error('Request too large')}return JSON.parse(buf||'{}')}
const attempts=new Map();
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.json':'application/json'};
export const server=http.createServer(async(req,res)=>{
 try{
 const url=new URL(req.url,'http://localhost'); const p=url.pathname; const method=req.method;
 if(p.startsWith('/api/')){
  if(method!=='GET'&&req.headers.origin&&new URL(req.headers.origin).host!==req.headers.host)return json(res,403,{error:'Cross-origin request denied.'});
  const auth=session(req);
  if(p==='/api/session'&&method==='GET')return json(res,200,{user:auth?.user?publicUser(auth.user):null});
  if(p==='/api/register'&&method==='POST'){
   const b=await body(req);const name=String(b.name||'').trim().slice(0,80),email=String(b.email||'').trim().toLowerCase(),password=String(b.password||'');
   if(!name||!/^\S+@\S+\.\S+$/.test(email)||email.length>160||password.length<8||password.length>128)return json(res,400,{error:'Enter a name, valid email and password of 8–128 characters.'});
   if(db.users.some(u=>u.email===email))return json(res,409,{error:'An account with this email already exists.'});
   return logIn(res,addUser(name,email,password));
  }
  if(p==='/api/login'&&method==='POST'){
   const b=await body(req);const email=String(b.email||'').trim().toLowerCase(),password=String(b.password||'');
   const key=req.socket.remoteAddress+':'+email;const a=attempts.get(key)||{count:0,until:Date.now()+60000};
   if(a.until<Date.now()){a.count=0;a.until=Date.now()+60000}
   if(a.count>=8)return json(res,429,{error:'Too many attempts. Try again in one minute.'});a.count++;attempts.set(key,a);
   const u=db.users.find(x=>x.email===email);const h=hash(password.slice(0,128),u?.salt||'00000000000000000000000000000000');const valid= u&&password.length<=128&&timingSafeEqual(Buffer.from(h,'hex'),Buffer.from(u.hash,'hex'));
   if(!valid)return json(res,401,{error:'Incorrect email or password.'});attempts.delete(key);return logIn(res,u);
  }
  if(p==='/api/logout'&&method==='POST'){if(auth){delete db.sessions[auth.token];save()}return json(res,200,{ok:true},{'Set-Cookie':'hive_session=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0'})}
  if(!auth?.user)return json(res,401,{error:'Please sign in.'});
  const u=auth.user;
  if(p==='/api/state'&&method==='GET')return json(res,200,{state:u.state});
  if(p==='/api/state'&&method==='PUT'){const s=await body(req);if(!s||typeof s!=='object'||Array.isArray(s))return json(res,400,{error:'Invalid state'});u.state=s;save();return json(res,200,{ok:true})}
  if(p==='/api/profile'&&method==='PUT'){const b=await body(req),name=String(b.name||'').trim().slice(0,80);if(!name)return json(res,400,{error:'Name is required.'});u.name=name;save();return json(res,200,{user:publicUser(u)})}
  if(p==='/api/password'&&method==='POST'){const b=await body(req);if(typeof b.current!=='string'||typeof b.next!=='string'||b.next.length<8||b.next.length>128||!timingSafeEqual(Buffer.from(hash(b.current.slice(0,128),u.salt),'hex'),Buffer.from(u.hash,'hex')))return json(res,400,{error:'Enter the correct current password and a new password of 8–128 characters.'});u.salt=randomBytes(16).toString('hex');u.hash=hash(b.next,u.salt);for(const [token,s] of Object.entries(db.sessions))if(s.uid===u.id&&token!==auth.token)delete db.sessions[token];save();return json(res,200,{ok:true})}
  if(p==='/api/admin/users'&&method==='GET'){if(u.role!=='admin')return json(res,403,{error:'Administrator access required.'});return json(res,200,{users:db.users.map(publicUser)})}
  return json(res,404,{error:'Not found'});
 }
 if(viteServer)return viteServer.middlewares(req,res);
 const dist=resolve(root,'dist');let f=resolve(dist,'.'+decodeURIComponent(p));
 if(!f.startsWith(dist+sep)||!existsSync(f)||!statSync(f).isFile())f=resolve(dist,'index.html');
 if(!existsSync(f)){res.writeHead(503);return res.end('Run npm run build first.')}
 res.writeHead(200,{'Content-Type':mime[extname(f)]||'application/octet-stream'});createReadStream(f).pipe(res);
 }catch(e){console.error(e.message);if(!res.headersSent)json(res,400,{error:'Unable to process request.'});else res.end()}
});
server.listen(Number(process.env.PORT||5173),'127.0.0.1',()=>console.log('HiveVerse running at http://127.0.0.1:'+server.address().port));
