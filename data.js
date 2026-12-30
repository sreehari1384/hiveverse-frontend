export const clubs=[
{id:'tech',name:'Tech Collective',category:'Technology',mark:'⌘',color:'#e9e3fb',description:'Build, experiment and learn together through coding workshops and hackathons.',members:128},
{id:'arts',name:'Creative Arts Society',category:'Arts',mark:'✳',color:'#ffe9d1',description:'A space for design, painting, photography and creative expression.',members:76},
{id:'sports',name:'Campus Sports Club',category:'Sports',mark:'◉',color:'#dcefe7',description:'Meet teammates, join practice sessions and compete in friendly tournaments.',members:114},
{id:'green',name:'Eco Warriors',category:'Volunteering',mark:'⌗',color:'#dfeee9',description:'Student-led sustainability, clean-up drives and environmental outreach.',members:62},
{id:'literary',name:'Literary Circle',category:'Culture',mark:'Aa',color:'#f4e2ed',description:'Read, write, debate and discover new perspectives with fellow students.',members:53},
{id:'music',name:'Rhythm & Stage',category:'Culture',mark:'♫',color:'#e6e9fa',description:'Perform, rehearse and celebrate music and theatre across campus.',members:89}];
const shift=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.toISOString().slice(0,10)};
export const events=[
{id:'e1',title:'Build Night: Web Development',club:'tech',category:'Technology',date:shift(3),time:'16:00',venue:'Computer Lab 2',capacity:50,registered:31,description:'Bring your laptop and work with other students on a small web project.'},
{id:'e2',title:'Open Mic & Creative Showcase',club:'arts',category:'Arts',date:shift(6),time:'17:00',venue:'Main Auditorium',capacity:100,registered:68,description:'An evening of poetry, music, art and student-led performances.'},
{id:'e3',title:'Inter-club Futsal',club:'sports',category:'Sports',date:shift(9),time:'15:00',venue:'Sports Ground',capacity:40,registered:40,description:'A friendly campus tournament. Full seats are eligible for the waitlist.'},
{id:'e4',title:'Campus Clean-up Drive',club:'green',category:'Volunteering',date:shift(12),time:'09:00',venue:'Main Gate',capacity:80,registered:22,description:'Join fellow volunteers to make the campus greener.'},
{id:'e5',title:'Book Exchange & Discussion',club:'literary',category:'Culture',date:shift(-5),time:'16:00',venue:'Library',capacity:30,registered:24,description:'A relaxed book exchange with conversations and recommendations.'}
];
export const defaultState={joined:[],registrations:{},saved:[],feedback:{},read:[],prefs:{events:true,clubs:true,waitlist:true},announcements:[],profile:{department:'',year:'',bio:''},attendance:{}};
export const storyRoutes={
404:'login',403:'register',690:'clubs',708:'club/tech',709:'club/tech',710:'events',711:'event/e1',713:'event/e1',718:'tickets',712:'attendance',714:'notifications',715:'feedback',716:'profile',717:'registrations',719:'waitlist',720:'events',721:'events',722:'announcements',723:'memberships',724:'calendar',725:'certificates',726:'recommendations',727:'event/e1',728:'preferences',729:'register',730:'verification',731:'recovery',833:'login',834:'saved',835:'dashboard',836:'history',837:'calendar',838:'notifications',839:'registrations',840:'feedback',696:'login',693:'register',694:'login',695:'admin',697:'admin',842:'profile',845:'publish'};
export const dateLabel = d=>new Date(d+'T12:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
export const past=e=>e.date<shift(0);

const adminRoutes=new Set(['admin-dashboard','stories','admin','attendance','publish','admin-clubs','admin-events']);
export const canAccessRoute=(role,route)=>!adminRoutes.has(String(route).split('/')[0])||role==='admin';
export const homeForRole=role=>role==='admin'?'admin-dashboard':'dashboard';
