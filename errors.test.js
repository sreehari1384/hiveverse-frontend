import test from 'node:test';
import assert from 'node:assert/strict';
import {errors,errorKind} from './error-copy.js';
test('error screen messages and startup failure classification',()=>{
 assert.equal(errorKind({connection:true}),'offline');
 for(const status of [502,503,504])assert.equal(errorKind({status}),503);
 assert.equal(errorKind({status:500}),500);
 for(const code of [403,404,500,503,'offline'])assert.ok(errors[code].title&&errors[code].description);
});
