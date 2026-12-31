// A dependency-free, on-demand WebGL viewer for the actual Blender honeybee mesh.
// Mouse/touch trackball rotates continuously around any axis. On devices without
// WebGL, the existing lightweight Blender turntable remains available.
const beeSprite = new URL('./bee-360.webp', import.meta.url).href;
const beeMesh = new URL('./bee-mesh.bin.gz', import.meta.url).href;
const W=360,H=296,FRAMES=16,COLS=4;
const wrap=i=>((i%FRAMES)+FRAMES)%FRAMES;
const norm=v=>{const r=Math.hypot(...v)||1;return v.map(x=>x/r)};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const multiply=(a,b)=>Array.from({length:9},(_,i)=>{const c=Math.floor(i/3)*3,r=i%3;return a[r]*b[c]+a[r+3]*b[c+1]+a[r+6]*b[c+2]});
function axisRotation(axis,angle){
 const [x,y,z]=norm(axis),c=Math.cos(angle),s=Math.sin(angle),t=1-c;
 return [t*x*x+c,t*x*y+s*z,t*x*z-s*y,t*x*y-s*z,t*y*y+c,t*y*z+s*x,t*x*z+s*y,t*y*z-s*x,t*z*z+c];
}
function initialRotation(){
 const a=40*Math.PI/180,back=norm([7*Math.sin(a),-7*Math.cos(a),4.72]);
 const right=norm(cross([0,0,1],back)),up=cross(back,right);
 return [right[0],up[0],back[0],right[1],up[1],back[1],right[2],up[2],back[2]];
}
function trackPoint(x,y,rect){
 const size=Math.min(rect.width,rect.height)*.5;
 let a=(x-(rect.left+rect.width/2))/size,b=((rect.top+rect.height/2)-y)/size;
 const d=a*a+b*b;
 if(d>1){const r=Math.sqrt(d);return [a/r,b/r,0]}
 return [a,b,Math.sqrt(1-d)];
}
function shader(gl,type,source){
 const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);
 if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){const log=gl.getShaderInfoLog(s);gl.deleteShader(s);throw Error(log)}
 return s;
}
async function createViewer(canvas,signal){
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false,preserveDrawingBuffer:true})||canvas.getContext('experimental-webgl');
 if(!gl||typeof DecompressionStream==='undefined')throw Error('WebGL or decompression unavailable');
 const response=await fetch(beeMesh,{signal});
 if(!response.ok)throw Error('Model unavailable');
 // .bin.gz is a self-contained gzip file, not HTTP content encoding.
 const raw=await response.arrayBuffer(),magic=new Uint8Array(raw,0,2);
 const data=magic[0]===31&&magic[1]===139?await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():raw;
 if(signal.aborted||gl.isContextLost())throw Error('Viewer closed');
 const size=new DataView(data).getUint32(0,true),parts=JSON.parse(new TextDecoder().decode(new Uint8Array(data,4,size))),offset=4+size;
 const vert=shader(gl,gl.VERTEX_SHADER,`
 attribute vec3 aP;attribute vec3 aN;uniform mat3 uRotation;uniform vec2 uScale;varying vec3 vNormal;varying vec3 vPosition;
 void main(){vec3 p=uRotation*(aP*.0001-vec3(0.,.23,.06));vNormal=normalize(uRotation*aN);vPosition=p;gl_Position=vec4(p.x*uScale.x,p.y*uScale.y,-p.z*.18,1.);}
 `);
 const frag=shader(gl,gl.FRAGMENT_SHADER,`
 precision mediump float;varying vec3 vNormal;varying vec3 vPosition;uniform vec4 uColor;uniform float uRough;uniform float uMetal;
 void main(){
  vec3 n=normalize(vNormal);if(!gl_FrontFacing)n=-n;
  vec3 key=normalize(vec3(-.50,.74,1.)),fill=normalize(vec3(.80,.22,.56)),rim=normalize(vec3(.2,.7,-1.));
  float diffuse=.29+.76*max(dot(n,key),0.)+.30*max(dot(n,fill),0.)+.18*max(dot(n,rim),0.);
  float power=mix(70.,8.,uRough);
  float spec=pow(max(dot(n,normalize(key+vec3(0.,0.,1.))),0.),power)*(.20+.35*uMetal);
  vec3 rgb=pow(clamp(uColor.rgb*diffuse+spec,0.,1.),vec3(1./2.2));
  gl_FragColor=vec4(rgb,uColor.a);
 }
 `);
 const program=gl.createProgram();gl.attachShader(program,vert);gl.attachShader(program,frag);gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 const p=gl.getAttribLocation(program,'aP'),n=gl.getAttribLocation(program,'aN');
 const r=gl.getUniformLocation(program,'uRotation'),scale=gl.getUniformLocation(program,'uScale'),color=gl.getUniformLocation(program,'uColor'),rough=gl.getUniformLocation(program,'uRough'),metal=gl.getUniformLocation(program,'uMetal');
 const meshes=parts.map(part=>{
   const vbo=gl.createBuffer(),ibo=gl.createBuffer();
   gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(data,offset+part.vertexOffset,part.vertexCount*10),gl.STATIC_DRAW);
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibo);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint8Array(data,offset+part.indexOffset,part.indexCount*2),gl.STATIC_DRAW);
   // The fine wing veins are opaque enough to write depth; membranes remain translucent.
   return {...part,vbo,ibo,translucent:part.rgba[3]<.6};
 });
 let rotation=initialRotation(),disposed=false,frame=0;
 const opaque=meshes.filter(m=>!m.translucent),transparent=meshes.filter(m=>m.translucent);
 const drawPart=m=>{
   gl.bindBuffer(gl.ARRAY_BUFFER,m.vbo);gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,3,gl.SHORT,false,10,0);
   gl.enableVertexAttribArray(n);gl.vertexAttribPointer(n,3,gl.BYTE,true,10,6);
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ibo);gl.uniform4fv(color,m.translucent?m.rgba:[...m.rgba.slice(0,3),1]);gl.uniform1f(rough,m.rough);gl.uniform1f(metal,m.metal);
   gl.drawElements(gl.TRIANGLES,m.indexCount,gl.UNSIGNED_SHORT,0);
 };
 function render(){
   frame=0;if(disposed||gl.isContextLost()||document.hidden)return;
   const dpr=Math.min(devicePixelRatio||1,1.8),width=Math.max(1,Math.round(canvas.clientWidth*dpr)),height=Math.max(1,Math.round(canvas.clientHeight*dpr));
   if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
   gl.viewport(0,0,width,height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.useProgram(program);gl.uniformMatrix3fv(r,false,rotation);gl.uniform2f(scale,(height/width)/2.2,1/2.2);
   gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);opaque.forEach(drawPart);
   gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
   const z=m=>rotation[2]*m.center[0]+rotation[5]*m.center[1]+rotation[8]*m.center[2];
   transparent.sort((a,b)=>z(a)-z(b)).forEach(drawPart);gl.depthMask(true);
 }
 const request=()=>{if(!frame&&!disposed)frame=requestAnimationFrame(render)};
 const resize=new ResizeObserver(request);resize.observe(canvas);document.addEventListener('visibilitychange',request);
 render();
 return{
   rotate(axis,angle){rotation=multiply(axisRotation(axis,angle),rotation);request()},
   reset(){rotation=initialRotation();request()},
   dispose(){disposed=true;cancelAnimationFrame(frame);resize.disconnect();document.removeEventListener('visibilitychange',request);for(const m of meshes){gl.deleteBuffer(m.vbo);gl.deleteBuffer(m.ibo)}gl.deleteProgram(program);gl.deleteShader(vert);gl.deleteShader(frag);gl.getExtension('WEBGL_lose_context')?.loseContext()}
 };
}
class HiveErrorBee extends HTMLElement{
 connectedCallback(){
  if(this.shadowRoot)return;
  const shadow=this.attachShadow({mode:'open'});
  shadow.innerHTML='<style>:host{display:block;width:min(370px,100%);margin:auto}button{display:block;width:100%;border:0;background:transparent;padding:0;cursor:grab;border-radius:12px;touch-action:none;color:inherit}button:active{cursor:grabbing}button:focus-visible{outline:2px solid #7360c3;outline-offset:3px}canvas{display:block;width:100%;height:auto;aspect-ratio:'+W+'/'+H+'}small{display:block;text-align:center;font:500 12px/1.4 system-ui,sans-serif;color:#756b86;margin-top:0}.fallback{display:grid;min-height:180px;place-items:center;color:#756b86;font:500 13px system-ui}.reset{width:auto;cursor:pointer;font:500 12px system-ui;color:#6654b8;margin:4px auto 0;padding:5px 12px}</style><button type="button" aria-label="Interactive purple honeybee. Drag in any direction or use arrow keys to rotate 360 degrees."><canvas width="'+W+'" height="'+H+'" aria-hidden="true"></canvas></button><small>Drag in any direction to rotate · 360°</small><button type="button" class="reset" aria-label="Reset bee rotation">Reset view</button>';
  const button=shadow.querySelector('button'),reset=shadow.querySelector('.reset'),hint=shadow.querySelector('small');
  let canvas=button.querySelector('canvas'),viewer=null,sprite=null,press=null,dragged=false,disposed=false,anchor=0;
  const controller=new AbortController();
  const fallback=()=>{
   if(disposed)return;viewer?.dispose();viewer=null;
   // A WebGL canvas cannot acquire a 2D context, so swap it for a fresh one.
   const next=document.createElement('canvas');next.width=W;next.height=H;next.setAttribute('aria-hidden','true');canvas.replaceWith(next);canvas=next;
   const ctx=canvas.getContext('2d');sprite=new Image();sprite.decoding='async';
   const turn=(step=0)=>{anchor=wrap(anchor+step);if(sprite.complete&&sprite.naturalWidth===W*COLS&&ctx)ctx.drawImage(sprite,(anchor%COLS)*W,Math.floor(anchor/COLS)*H,W,H,0,0,W,H)};
   const draw=(step=0)=>{ctx?.clearRect(0,0,W,H);turn(step)};
   sprite.onload=()=>{if(disposed)return;draw();button.dataset.ready='true';button.dataset.mode='turntable';hint.textContent='Drag left or right to rotate · 360°'};
   sprite.onerror=()=>{if(!disposed)hint.textContent='Bee preview unavailable. You can still continue below.'};
   sprite.src=beeSprite;
   return draw;
  };
  let drawFallback=null;
  createViewer(canvas,controller.signal).then(v=>{if(disposed){v.dispose();return}viewer=v;button.dataset.ready='true';button.dataset.mode='mesh';canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();drawFallback=fallback()},{once:true})}).catch(()=>{if(!disposed)drawFallback=fallback()});
  button.addEventListener('pointerdown',e=>{if(!button.dataset.ready)return;press={x:e.clientX,y:e.clientY,px:e.clientX,py:e.clientY,total:0};dragged=false;button.setPointerCapture(e.pointerId)});
  button.addEventListener('pointermove',e=>{
    if(!press)return;const dx=e.clientX-press.px,dy=e.clientY-press.py;press.total+=Math.hypot(dx,dy);
    if(press.total>4)dragged=true;
    if(dragged&&viewer){
      // Incremental trackball mapping allows unlimited rotation about every axis.
      const rect=button.getBoundingClientRect(),a=trackPoint(press.px,press.py,rect),b=trackPoint(e.clientX,e.clientY,rect),axis=cross(a,b),angle=Math.atan2(Math.hypot(...axis),dot(a,b));
      if(angle>.0001)viewer.rotate(axis,angle);
    }else if(dragged&&drawFallback){const step=Math.trunc((e.clientX-press.x)/18);if(step){drawFallback(step);press.x+=step*18}}
    press.px=e.clientX;press.py=e.clientY;
  });
  const finish=()=>{press=null};
  button.addEventListener('pointerup',finish);button.addEventListener('pointercancel',finish);
  button.addEventListener('click',()=>{if(dragged){dragged=false;return}if(viewer)viewer.rotate([0,1,0],Math.PI/4);else drawFallback?.(2)});
  button.addEventListener('keydown',e=>{
    const keys={ArrowLeft:[[0,1,0],-1],ArrowRight:[[0,1,0],1],ArrowUp:[[1,0,0],-1],ArrowDown:[[1,0,0],1]};
    if(!keys[e.key])return;e.preventDefault();const [axis,sign]=keys[e.key];if(viewer)viewer.rotate(axis,sign*Math.PI/12);else if(axis[1])drawFallback?.(sign);
  });
  reset.addEventListener('click',()=>{if(viewer)viewer.reset();else{anchor=0;drawFallback?.()}});
  this.dispose=()=>{disposed=true;controller.abort();viewer?.dispose();if(sprite)sprite.onload=sprite.onerror=null};
 }
 disconnectedCallback(){this.dispose?.()}
}
if(!customElements.get('hive-error-bee'))customElements.define('hive-error-bee',HiveErrorBee);
