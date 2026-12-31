// Error-screen-only 3D artwork. Canvas projects small shaded ellipsoid meshes;
// no model download, WebGL context, external library or perpetual animation.
const TAU=Math.PI*2, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const norm=v=>{const n=Math.hypot(...v)||1;return v.map(x=>x/n)};
const light=norm([-.55,.8,1]);
const lavender=[161,115,240], plum=[100,57,179], dark=[57,34,96], pale=[224,209,255], white=[250,245,255];
function ellipsoid(center,radii,color,tilt=0,stripes=false){
 const vertices=[],faces=[],stacks=12,sectors=20,cs=Math.cos(tilt),sn=Math.sin(tilt);
 for(let i=0;i<=stacks;i++){
  const t=Math.PI*i/stacks;
  for(let j=0;j<=sectors;j++){
   const a=TAU*j/sectors,x=Math.sin(t)*Math.cos(a),y=Math.cos(t),z=Math.sin(t)*Math.sin(a);
   const p=[x*radii[0],y*radii[1],z*radii[2]],n=norm([x/radii[0],y/radii[1],z/radii[2]]);
   vertices.push({p:[center[0]+p[0]*cs-p[1]*sn,center[1]+p[0]*sn+p[1]*cs,center[2]+p[2]],n:[n[0]*cs-n[1]*sn,n[0]*sn+n[1]*cs,n[2]]});
  }
 }
 for(let i=0;i<stacks;i++)for(let j=0;j<sectors;j++){
  const a=i*(sectors+1)+j,b=a+sectors+1,c=b+1,d=a+1;
  const shade=stripes&&((i>=3&&i<=4)||(i>=7&&i<=8))?plum:color;
  faces.push({v:[vertices[a],vertices[b],vertices[c],vertices[d]],color:shade});
 }
 return faces;
}
function build(){
 const f=[];
 const add=(c,r,m,t=0,s=false)=>f.push(...ellipsoid(c,r,m,t,s));
 // Wings sit behind the body, with a pale violet edge and glassy lilac interior.
 for(const sign of [-1,1]){
  add([sign*.91,.30,-.32],[.37,.79,.12],pale,-sign*.70);
  add([sign*.67,-.32,-.38],[.27,.48,.10],[200,173,250],sign*.54);
  add([sign*.42,-.87,.04],[.13,.35,.13],plum,-sign*.36);
  add([sign*.45,-1.16,.19],[.22,.13,.22],dark);
 }
 add([0,-.53,0],[.65,.80,.57],lavender,0,true);
 add([0,-1.28,-.13],[.13,.22,.14],plum);
 add([0,.40,.02],[.70,.66,.61],lavender);
 for(const sign of [-1,1]){
  add([sign*.30,.99,.02],[.075,.32,.08],plum,-sign*.35);
  add([sign*.40,1.28,.02],[.13,.13,.13],lavender);
  add([sign*.245,.42,.52],[.20,.25,.13],white);
  add([sign*.25,.42,.63],[.108,.15,.065],dark);
  add([sign*.25-.035,.475,.69],[.04,.05,.025],white);
  add([sign*.39,.16,.49],[.115,.055,.035],[207,163,252]);
  add([sign*.64,-.17,.23],[.12,.27,.14],plum,sign*.66);
 }
 // A small curved smile on the front of the head.
 for(let i=0;i<=8;i++){
  const x=(i-4)*.036;
  add([x,.125+.095*(x/.15)**2,.58],[.027,.027,.025],dark);
 }
 return f;
}
class HiveErrorBee extends HTMLElement{
 connectedCallback(){
  if(this.shadowRoot)return;
  const shadow=this.attachShadow({mode:'open'});
  shadow.innerHTML='<style>:host{display:block;width:min(340px,100%);margin:auto}button{display:block;width:100%;border:0;background:transparent;padding:0;cursor:grab;border-radius:16px;touch-action:pan-y;color:inherit}button:active{cursor:grabbing}button:focus-visible{outline:2px solid #7360c3;outline-offset:3px}canvas{display:block;width:100%;height:auto;aspect-ratio:1.25}small{display:block;text-align:center;font:500 12px/1.4 system-ui,sans-serif;color:#756b86;margin-top:0}</style><button type="button" aria-label="Interactive purple bee. Click or press Enter to turn the bee."><canvas width="340" height="272" aria-hidden="true"></canvas></button><small>Move your pointer or tap the bee</small>';
  const button=shadow.querySelector('button'),canvas=shadow.querySelector('canvas'),ctx=canvas.getContext('2d');
  if(!ctx){shadow.innerHTML='<span role="img" aria-label="Bee" style="font-size:4rem">🐝</span>';return;}
  const mesh=build(), reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let yaw=-.22,pitch=.08,targetYaw=yaw,targetPitch=pitch,frame=0,turn=0,disposed=false;
  const project=(p,ay,ax)=>{
   const c=Math.cos(ay),s=Math.sin(ay),u=Math.cos(ax),v=Math.sin(ax);
   const x=p[0]*c+p[2]*s,z=p[2]*c-p[0]*s;
   return [x,p[1]*u-z*v,p[1]*v+z*u];
  };
  function render(){
   const w=canvas.clientWidth||340,h=w*.8,dpr=Math.min(devicePixelRatio||1,1.75);
   if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
   }
   ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
   const scale=Math.min(w/3.9,h/3.25),cy=h*.50;
   const faces=[];
   for(const face of mesh){
    const p=face.v.map(v=>project(v.p,yaw,pitch));
    const n=norm(face.v.map(v=>project(v.n,yaw,pitch)).reduce((a,b)=>a.map((x,i)=>x+b[i]),[0,0,0]));
    if(n[2]<-.025)continue;
    faces.push({p,z:p.reduce((a,b)=>a+b[2],0)/4,n,color:face.color});
   }
   faces.sort((a,b)=>a.z-b.z);
   for(const f of faces){
    const spec=Math.pow(Math.max(0,dot(f.n,norm([-.20,.48,1]))),14)*.32;
    const intensity=.52+.60*Math.max(0,dot(f.n,light));
    const color=f.color.map(c=>Math.round(clamp(c*intensity+255*spec,0,255)));
    const fill='rgb('+color.join(',')+')';
    ctx.beginPath();f.p.forEach(([x,y,z],i)=>{const perspective=5/(5-z);const px=w/2+x*scale*perspective,py=cy-y*scale*perspective;if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py)});
    ctx.closePath();ctx.fillStyle=fill;ctx.strokeStyle=fill;ctx.lineWidth=.65;ctx.fill();ctx.stroke();
   }
  }
  const tick=()=>{frame=0;if(disposed||document.hidden)return;const ease=reduced.matches?1:.22;yaw+=(targetYaw-yaw)*ease;pitch+=(targetPitch-pitch)*ease;render();if(Math.abs(yaw-targetYaw)+Math.abs(pitch-targetPitch)>.008)frame=requestAnimationFrame(tick)};
  const update=()=>{if(!frame)frame=requestAnimationFrame(tick)};
  const pointer=e=>{if(reduced.matches||e.pointerType==='touch')return;const b=button.getBoundingClientRect();targetYaw=clamp((e.clientX-b.left-b.width/2)/b.width*1.8,-.72,.72);targetPitch=clamp((e.clientY-b.top-b.height/2)/b.height*-.9,-.35,.35);update()};
  button.addEventListener('pointermove',pointer);
  button.addEventListener('pointerleave',()=>{targetYaw=-.22;targetPitch=.08;update()});
  button.addEventListener('click',()=>{turn++;targetYaw=turn%2?.74:-.65;targetPitch=turn%2?.19:-.12;update()});
  const resize=new ResizeObserver(update);resize.observe(canvas);
  document.addEventListener('visibilitychange',update);
  render();
  this.dispose=()=>{disposed=true;cancelAnimationFrame(frame);resize.disconnect();document.removeEventListener('visibilitychange',update)};
 }
 disconnectedCallback(){this.dispose?.()}
}
if(!customElements.get('hive-error-bee'))customElements.define('hive-error-bee',HiveErrorBee);
