import test from 'node:test';
import assert from 'node:assert/strict';
import {routeInfo,validRoute,pageTitle,routeTitles,authRoutes} from './routes.js';
import {storyRoutes,clubs,events} from './data.js';
test('all 42 story destinations resolve to real routes',()=>{for(const route of Object.values(storyRoutes))assert.ok(validRoute(route),route)});
test('all known page names have specific browser titles',()=>{for(const route of Object.keys(routeTitles)){assert.ok(validRoute(route));assert.match(pageTitle(route),/ \| HiveVerse$/)};assert.equal(new Set(Object.values(routeTitles)).size,Object.keys(routeTitles).length)});
test('deep links and malformed paths resolve correctly',()=>{for(const c of clubs)assert.equal(routeInfo('club/'+c.id).title,c.name);for(const e of events)assert.equal(routeInfo('event/'+e.id).title,e.title);for(const route of ['bad','event/missing','club/tech/extra','dashboard/','__proto__','event','login/unused'])assert.equal(validRoute(route),false,route);assert.equal(pageTitle('not-found'),'Page not found | HiveVerse');assert.ok(authRoutes.every(validRoute))});
