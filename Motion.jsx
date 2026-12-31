import React,{useEffect,useRef} from 'react';
import {animate,motion,useReducedMotion,useScroll,useTransform} from 'framer-motion';
import {Button} from './button.jsx';

// Small WebGL scene: shaded, rotating hexagonal prisms. Canvas never intercepts controls.
export function HiveScene({className=''}) {
 const ref=useRef(null);
 const reduced=useReducedMotion();
 const {scrollYProgress}=useScroll();
 const parallax=useTransform(scrollYProgress,[0,1],[0,-18]);
 useEffect(()=>{
  const canvas=ref.current;
  if(!canvas)return;
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});
  if(!gl)return;
  const vert='attribute vec3 aPosition;attribute vec3 aNormal;uniform float uTime;uniform float uAspect;varying float vLight;void main(){float a=uTime*.25;float b=.32;mat3 ry=mat3(cos(a),0.,-sin(a),0.,1.,0.,sin(a),0.,cos(a));mat3 rx=mat3(1.,0.,0.,0.,cos(b),sin(b),0.,-sin(b),cos(b));vec3 p=rx*ry*aPosition;vec3 n=normalize(rx*ry*aNormal);vLight=.46+.54*max(dot(n,normalize(vec3(-.55,.8,1.))),0.);float z=4.5-p.z;gl_Position=vec4(p.x*4.0/uAspect,p.y*4.0,-p.z,z); }';
  const frag='precision mediump float;varying float vLight;uniform vec3 uColor;void main(){gl_FragColor=vec4(uColor*vLight+vec3(.08,.06,.13),.86);}';
  const shader=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){gl.deleteShader(s);return null}return s};
  const v=shader(gl.VERTEX_SHADER,vert),f=shader(gl.FRAGMENT_SHADER,frag);
  if(!v||!f)return;
  const p=gl.createProgram();gl.attachShader(p,v);gl.attachShader(p,f);gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS)){gl.deleteProgram(p);return}
  gl.useProgram(p);
  const verts=[],normals=[];
  const triangle=(a,b,c,n)=>{verts.push(...a,...b,...c);normals.push(...n,...n,...n)};
  function prism(cx,cy,cz,r,depth){
   const at=(i,z,rr=r)=>[cx+Math.cos(Math.PI/3*i)*rr,cy+Math.sin(Math.PI/3*i)*rr,cz+z];
   const front=depth/2,back=-front,inner=r*.72;
   for(let i=0;i<6;i++){
    let j=(i+1)%6,a=at(i,front),b=at(j,front),c=at(i,back),d=at(j,back),e=at(i,front,inner),g=at(j,front,inner),h=at(i,back,inner),k=at(j,back,inner);
    triangle(a,b,e,[0,0,1]);triangle(b,g,e,[0,0,1]);triangle(c,h,d,[0,0,-1]);triangle(d,h,k,[0,0,-1]);
    const ang=(i+.5)*Math.PI/3,n=[Math.cos(ang),Math.sin(ang),0];triangle(a,c,b,n);triangle(b,c,d,n);triangle(e,g,h,n.map(x=>-x));triangle(g,k,h,n.map(x=>-x));
   }
  }
  prism(0,0,0,.78,.26);prism(.94,.54,-.24,.43,.18);prism(-.94,-.54,.25,.43,.18);
  const buffers=[];
  for(const [name,arr] of [['aPosition',verts],['aNormal',normals]]){
   const b=gl.createBuffer();buffers.push(b);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.STATIC_DRAW);const a=gl.getAttribLocation(p,name);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,0,0);
  }
  const time=gl.getUniformLocation(p,'uTime'),aspect=gl.getUniformLocation(p,'uAspect'),color=gl.getUniformLocation(p,'uColor');
  gl.uniform3f(color,.72,.60,1);gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
  let frame=0,visible=true,disposed=false;
  const render=(t=0)=>{
   if(disposed)return;
   const ratio=Math.min(devicePixelRatio||1,1.6),w=Math.max(1,Math.round(canvas.clientWidth*ratio)),h=Math.max(1,Math.round(canvas.clientHeight*ratio));
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
   gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform1f(time,motion.matches?1.5:(t/1000));gl.uniform1f(aspect,w/h);gl.drawArrays(gl.TRIANGLES,0,verts.length/3);
   canvas.dataset.rendered='true';
   if(visible&&!motion.matches&&!document.hidden)frame=requestAnimationFrame(render);
  };
  const restart=()=>{cancelAnimationFrame(frame);if(visible&&!document.hidden)render(performance.now())};
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;restart()});observer.observe(canvas);
  const resize=new ResizeObserver(restart);resize.observe(canvas);motion.addEventListener('change',restart);document.addEventListener('visibilitychange',restart);render(performance.now());
  return()=>{disposed=true;cancelAnimationFrame(frame);observer.disconnect();resize.disconnect();motion.removeEventListener('change',restart);document.removeEventListener('visibilitychange',restart);buffers.forEach(b=>gl.deleteBuffer(b));gl.deleteProgram(p);gl.deleteShader(v);gl.deleteShader(f)}
 },[]);
 return <motion.div className={'hive-scene '+className} style={{y:reduced?0:parallax}} aria-hidden="true"><div className="scene-fallback"><span/><span/><span/></div><canvas ref={ref}/></motion.div>
}
export function NotFound({home='login'}) {
 return <section className="not-found" aria-labelledby="nf-title"><div className="error-visual" aria-hidden="true"><div className="error-orbit"/><div className="error-number">404</div><div className="error-cube"><span/><span/><span/></div></div><p className="eyebrow">OFF THE HIVE</p><h1 id="nf-title">Page not found.</h1><p className="muted">This page has moved or does not exist. Let’s get you back to HiveVerse.</p><Button asChild className="primary-link"><a href={'#'+home}>Return to {home==='login'?'sign in':'dashboard'} →</a></Button></section>
}
// Staggered Motion reveals: one run per element per route, reversible on cleanup.
export function useReveal(route,enabled=true) {
 const reduced=useReducedMotion();
 useEffect(()=>{
  if(!enabled||reduced||!('IntersectionObserver' in window))return;
  const root=document.querySelector('.campus-content')||document.querySelector('.login-page');
  if(!root)return;
  const elements=[...root.querySelectorAll('.intro,.hero,.stat,.feature-card,.panel,.section-title,.login-content,.art-copy')];
  const handles=new Map();
  const io=new IntersectionObserver(entries=>entries.forEach(entry=>{
   if(!entry.isIntersecting)return;
   const el=entry.target,i=elements.indexOf(el);
   handles.set(el,animate(el,{opacity:[0,1],y:[12,0]},{duration:.38,delay:Math.min(i%4,3)*.05,ease:[.22,1,.36,1]}));
   io.unobserve(el)
  }),{threshold:.05});
  elements.forEach(el=>io.observe(el));
  return()=>{io.disconnect();handles.forEach((control,el)=>{control.stop();el.style.removeProperty('opacity');el.style.removeProperty('transform')})}
 },[route,enabled,reduced]);
}
export function ScrollProgress(){
 const {scrollYProgress}=useScroll();
 return <div className="scroll-track" aria-hidden="true"><motion.i style={{scaleX:scrollYProgress,transformOrigin:'left center'}}/></div>
}
