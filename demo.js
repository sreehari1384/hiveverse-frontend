// Browser-tab demonstration only. This is not institutional authentication.
// Test accounts and their data remain in this tab; no real password should be used.
(()=>{
 const original=window.fetch.bind(window);
 const key='hiveverse-preview-v2';
 const defaults=[{name:'Demo Student',email:'student@example.test',id:'demo-student',role:'student'},{name:'Demo Admin',email:'admin@example.test',id:'demo-admin',role:'admin'}];
 let store={accounts:defaults,states:{},active:null};
 try{const saved=JSON.parse(sessionStorage.getItem(key));if(saved&&Array.isArray(saved.accounts)&&saved.states)store=saved}catch{}
 const persist=()=>{try{sessionStorage.setItem(key,JSON.stringify(store))}catch{}};
 const safe=a=>a?({name:a.name,email:a.email,id:a.id,role:a.role}):null;
 const user=()=>store.accounts.find(a=>a.id===store.active);
 const digest=async(password,salt)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(salt+'|'+password)))).map(n=>n.toString(16).padStart(2,'0')).join('');
 const setPassword=async(a,password)=>{const salt=crypto.randomUUID();a.testSalt=salt;a.testHash=await digest(password,salt)};
 const matches=async(a,password)=>a.testHash?await digest(password,a.testSalt)===a.testHash:password===(a.role==='admin'?'AdminDemo123!':'DemoPass123!');
 const reply=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json'}});
 window.fetch=async(p,opt={})=>{
  if(typeof p!=='string'||!p.startsWith('/api/'))return original(p,opt);
  const path=p.slice(5);let b;try{b=JSON.parse(opt.body||'{}')}catch{return reply({error:'Invalid request.'},400)}
  try{
   if(path==='session')return reply({user:safe(user())});
   if(path==='login'){
    const account=store.accounts.find(a=>a.email===String(b.email||'').trim().toLowerCase());
    if(!account||!await matches(account,String(b.password||'')))return reply({error:'Incorrect test email or password.'},401);
    store.active=account.id;persist();return reply({user:safe(account)})
   }
   if(path==='register'){
    const name=String(b.name||'').trim().slice(0,80),email=String(b.email||'').trim().toLowerCase(),password=String(b.password||'');
    if(!name||!/^\S+@\S+\.\S+$/.test(email)||password.length<8||password.length>128)return reply({error:'Enter a name, valid test email and password of 8–128 characters.'},400);
    if(store.accounts.some(a=>a.email===email))return reply({error:'A test account with this email already exists.'},409);
    const a={name,email,id:crypto.randomUUID(),role:'student'};await setPassword(a,password);store.accounts.push(a);store.active=a.id;persist();return reply({user:safe(a)})
   }
   if(path==='logout'){store.active=null;persist();return reply({ok:true})}
   const a=user();if(!a)return reply({error:'Please sign in.'},401);
   if(path==='state'){if(opt.method==='PUT'){store.states[a.id]=b;persist();return reply({ok:true})}return reply({state:store.states[a.id]||{}})}
   if(path==='admin/users')return a.role==='admin'?reply({users:store.accounts.map(safe)}):reply({error:'Administrator access required.'},403);
   if(path==='profile'){const name=String(b.name||'').trim().slice(0,80);if(!name)return reply({error:'Name is required.'},400);a.name=name;persist();return reply({user:safe(a)})}
   if(path==='password'){if(!await matches(a,String(b.current||'')))return reply({error:'Current test password is incorrect.'},400);if(typeof b.next!=='string'||b.next.length<8||b.next.length>128)return reply({error:'Use a new test password of 8–128 characters.'},400);await setPassword(a,b.next);persist();return reply({ok:true})}
   return reply({error:'Not available in public preview.'},404)
  }catch{return reply({error:'The preview could not complete this action. Please try again.'},500)}
 };
})();
