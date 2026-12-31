// Central route metadata shared by navigation, title generation and 404 checks.
import {clubs,events} from './data.js';
export const routeTitles=Object.freeze({
 login:'Student sign in','admin-login':'Admin sign in',register:'Create account',
 recovery:'Password recovery',verification:'Email verification',
 dashboard:'Dashboard','admin-dashboard':'Admin dashboard',stories:'User stories',
 clubs:'Discover clubs',events:'Campus events',calendar:'Event calendar',
 recommendations:'Recommended clubs',announcements:'Club announcements',
 memberships:'My clubs',registrations:'My registrations',tickets:'My tickets',
 waitlist:'Event waitlist',saved:'Saved events',history:'Event history',
 feedback:'Feedback & ratings',certificates:'Participation certificates',
 notifications:'Notifications',preferences:'Notification preferences',profile:'My profile',
 'admin-clubs':'Club directory','admin-events':'Event directory',admin:'User management',
 attendance:'Event attendance',publish:'Publish announcement'
});
export const authRoutes=Object.freeze(['login','admin-login','register','recovery','verification']);
export function routeInfo(route){
 const [section,id,...extra]=String(route).split('/');
 if(extra.length)return null;
 if(section==='club'||section==='event'){
  const item=(section==='club'?clubs:events).find(x=>x.id===id);
  return item?{title:item.name||item.title,section}:null;
 }
 return id===undefined&&Object.hasOwn(routeTitles,section)?{title:routeTitles[section],section}:null;
}
export function validRoute(route){return !!routeInfo(route)}
export function pageTitle(route){return (routeInfo(route)?.title||'Page not found')+' | HiveVerse'}
