import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {webcrypto} from 'node:crypto';
const source=readFileSync(new URL('./demo.js',import.meta.url),'utf8');
function boot(storage=new Map()){
 const window={fetch:async()=>new Response('external',{status:200})};
 runInNewContext(source,{window,Response,TextEncoder,crypto:webcrypto,sessionStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}});
 const call=async(path,method='GET',body)=>{const r=await window.fetch('/api/'+path,{method,body:body?JSON.stringify(body):undefined});return {status:r.status,...await r.json()}};
 return {call,storage};
}
test('demo handles invalid input, role isolation, state persistence and password changes',async()=>{
 const {call,storage}=boot();
 assert.equal((await call('login','POST',{email:'student@example.test',password:'wrong'})).status,401);
 assert.equal((await call('register','POST',{name:'',email:'bad',password:'bad'})).status,400);
 let result=await call('register','POST',{name:'Test',email:'qa@example.test',password:'TestPass123!',role:'admin'});
 assert.equal(result.status,200);assert.equal(result.user.role,'student');assert.equal(result.user.testHash,undefined);
 assert.equal((await call('admin/users')).status,403);
 assert.equal((await call('state','PUT',{joined:['tech']})).status,200);
 const reloaded=boot(storage).call;assert.equal((await reloaded('session')).user.email,'qa@example.test');assert.deepEqual((await reloaded('state')).state.joined,['tech']);
 assert.equal((await reloaded('password','POST',{current:'wrong',next:'NextPass123!'})).status,400);
 assert.equal((await reloaded('password','POST',{current:'TestPass123!',next:'NextPass123!'})).status,200);
 assert.equal([...storage.values()].join('').includes('NextPass123!'),false);
 assert.equal((await reloaded('logout','POST')).status,200);assert.equal((await reloaded('state')).status,401);
 assert.equal((await reloaded('login','POST',{email:'qa@example.test',password:'TestPass123!'})).status,401);
 assert.equal((await reloaded('login','POST',{email:'qa@example.test',password:'NextPass123!'})).status,200);
 assert.equal((await reloaded('login','POST',{email:'admin@example.test',password:'AdminDemo123!'})).user.role,'admin');
 assert.equal((await reloaded('admin/users')).users.length,3);
});
