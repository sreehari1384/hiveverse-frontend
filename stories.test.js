import test from 'node:test';
import assert from 'node:assert/strict';
import { stories, filterStories, countStories } from './stories.js';
test('preserves all 42 unique story entries',()=>{
 assert.equal(stories.length,42); assert.equal(new Set(stories.map(s=>s.id)).size,42);
 assert.equal(stories.find(s=>s.id===404).title,'Secure User Login');
});
test('searches title, issue and theme, ignoring case',()=>{
 assert.deepEqual(filterStories(stories,{query:'SECURE USER LOGIN'}).map(s=>s.id),[404]);
 assert.equal(filterStories(stories,{query:'  404 '})[0].id,404);
 assert.ok(filterStories(stories,{query:'club discovery'}).length>0);
});
test('status and release filters compose',()=>{
 const done=filterStories(stories,{status:'Done',release:'1'});assert.equal(done.length,3);assert.ok(done.every(s=>s.status==='Done'&&s.release===1));
 assert.equal(filterStories(stories,{query:'no such story'}).length,0);
 assert.ok(filterStories(stories,{release:'0'}).every(s=>s.release===0));
});
test('summary counts refer to snapshot data',()=>{
 assert.deepEqual(countStories(stories),{total:42,mvp:15,done:3,inProgress:4});
});
