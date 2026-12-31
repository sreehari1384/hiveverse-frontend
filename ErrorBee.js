// Sixteen studio-rendered views of the original Blender honeybee mesh.
// No additional 3D runtime, WebGL context, or idle animation is needed.
const beeSprite = new URL('./bee-360.webp', import.meta.url).href;
const FRAMES=16, COLS=4, W=360, H=296;
const wrap=i=>((i%FRAMES)+FRAMES)%FRAMES;
class HiveErrorBee extends HTMLElement{
 connectedCallback(){
  if(this.shadowRoot)return;
  const shadow=this.attachShadow({mode:'open'});
  shadow.innerHTML='<style>:host{display:block;width:min(340px,100%);margin:auto}button{display:block;width:100%;border:0;background:transparent;padding:0;cursor:grab;border-radius:12px;touch-action:pan-y;color:inherit}button:active{cursor:grabbing}button:focus-visible{outline:2px solid #7360c3;outline-offset:3px}canvas{display:block;width:100%;height:auto;aspect-ratio:'+W+'/'+H+'}small{display:block;text-align:center;font:500 12px/1.4 system-ui,sans-serif;color:#756b86;margin-top:0}.fallback{display:grid;min-height:180px;place-items:center;color:#756b86;font:500 13px system-ui}</style><button type="button" aria-label="Interactive purple honeybee. Drag, tap or use arrow keys to rotate."><canvas width="'+W+'" height="'+H+'" aria-hidden="true"></canvas></button><small>Drag or tap to rotate the bee</small>';
  const button=shadow.querySelector('button'),canvas=shadow.querySelector('canvas'),ctx=canvas.getContext('2d');
  const sprite=new Image();sprite.decoding='async';
  let ready=false,frame=0,anchor=0,press=null,dragged=false,disposed=false;
  const draw=(i)=>{
    frame=wrap(i);
    if(!ready||disposed||!ctx)return;
    ctx.clearRect(0,0,W,H);
    ctx.drawImage(sprite,(frame%COLS)*W,Math.floor(frame/COLS)*H,W,H,0,0,W,H);
  };
  const fallback=()=>{if(!disposed)shadow.innerHTML='<style>.fallback{min-height:180px;display:grid;place-items:center;color:#695c82;font:500 13px system-ui}</style><div class="fallback">Bee preview unavailable. You can still continue below.</div>'};
  sprite.onload=()=>{if(sprite.naturalWidth!==W*COLS||sprite.naturalHeight!==H*(FRAMES/COLS)||!ctx){fallback();return}ready=true;draw(frame);button.dataset.ready='true'};
  sprite.onerror=fallback;
  sprite.src=beeSprite;
  button.addEventListener('pointerdown',e=>{press={x:e.clientX,frame:anchor};dragged=false;button.setPointerCapture(e.pointerId)});
  button.addEventListener('pointermove',e=>{
    if(press){
      const delta=e.clientX-press.x;
      if(Math.abs(delta)>8)dragged=true;
      if(dragged){anchor=wrap(press.frame+Math.round(delta/18));draw(anchor)}
    }else if(e.pointerType==='mouse'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      const b=button.getBoundingClientRect();draw(anchor+Math.round((e.clientX-b.left-b.width/2)/b.width*5));
    }
  });
  const finish=()=>{press=null;draw(anchor)};
  button.addEventListener('pointerup',finish);
  button.addEventListener('pointercancel',finish);
  button.addEventListener('pointerleave',()=>{if(!press)draw(anchor)});
  button.addEventListener('click',()=>{if(dragged){dragged=false;return}anchor=wrap(anchor+2);draw(anchor)});
  button.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();anchor=wrap(anchor+(e.key==='ArrowRight'?1:-1));draw(anchor)}});
  this.dispose=()=>{disposed=true;sprite.onload=sprite.onerror=null};
 }
 disconnectedCallback(){this.dispose?.()}
}
if(!customElements.get('hive-error-bee'))customElements.define('hive-error-bee',HiveErrorBee);
