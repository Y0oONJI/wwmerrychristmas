(() => {
const $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>[...p.querySelectorAll(s)];
const story=$('#story'),last=$('#last');
const node=id=>$('[data-node-id="244:'+id+'"]');
const make=(tag,cl,sty)=>{const el=document.createElement(tag);el.className=cl||'';if(sty)Object.assign(el.style,sty);return el};
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const viewport=window.visualViewport;
// Older in-app WebViews may not implement svh. Keep their viewport height
// stable when address bars move, and refresh it on orientation/width changes.
const supportsSmallViewport=window.CSS && CSS.supports('height','100svh');
let layoutWidth=0;
function setLegacyViewport(){
 if(supportsSmallViewport)return;
 const width=document.documentElement.clientWidth;
 if(width!==layoutWidth){
  layoutWidth=width;
  document.documentElement.style.setProperty('--legacy-vh',Math.round(viewport && viewport.scale===1?viewport.height:innerHeight)+'px');
 }
}
setLegacyViewport();
const delay=(fn,ms)=>setTimeout(fn,reduce?Math.min(60,ms):ms);
const keys=['1','2','2-1','3','3-1','4','5','6'];
const pages=Object.fromEntries($$('.viewport[data-page]').map(v=>[v.dataset.page,v]));
const scenes=Object.fromEntries($$('.scene[data-scene]').map(s=>[s.dataset.scene,s]));
const s1=scenes['1'],s2=scenes['2'],s21=scenes['2-1'],s3=scenes['3'],s31=scenes['3-1'],s4=scenes['4'],s5=scenes['5'];
let state='1', transition=null, autoTimer=0, scrollFrame=0, enteredAt=performance.now(), queued=0, navigatingUntil=0, lastWheel=0, wheelUsed=false, suppressClickUntil=0;
const entered=new Set(['1']);
const treeTitle=node(15092);
treeTitle.setAttribute('alt','Your tree is complete!');
const titleReveal=treeTitle.parentElement;titleReveal.addEventListener('animationend',e=>{if(e.animationName==='title-reveal-padded')titleReveal.classList.add('title-complete')});
function resize(){
 setLegacyViewport();
 for(const v of Object.values(pages)){
  const box=v.getBoundingClientRect();
  const portrait=box.width/box.height<.92;
  const scale=Math.min(box.width/(portrait&&v!==last?790:1440),box.height/900);
  v.style.setProperty('--scale',scale);
  v.style.setProperty('--visible-half',(box.width/scale/2)+'px');
  v.classList.toggle('portrait',portrait&&v!==last);
  // Full-bleed forest: preserve the raster aspect ratio and the Figma crop
  // at 1440 x 900, but extend the projected image to cover wider displays.
  if(v===pages['4']){
   const w=Math.ceil(Math.max(1702*scale,box.width+168*scale,box.height*683/1024));
   const h=w*1024/683;
   const x=(box.width-w)/2-84*scale;
   const y=(box.height-h)*.6281;
   v.style.setProperty('--forest-w',w+'px');
   v.style.setProperty('--forest-x',x+'px');
   v.style.setProperty('--forest-y',y+'px');
  }

 }
}
function clearAuto(){clearTimeout(autoTimer);autoTimer=0}
function scheduleAuto(key,fn,ms){clearAuto();autoTimer=delay(()=>{if(state===key&&!transition)fn()},ms)}
function hit(parent,rect,label,fn){
 const b=make('button','hit',{left:rect[0]+'px',top:rect[1]+'px',width:rect[2]+'px',height:rect[3]+'px'});
 b.type='button';b.setAttribute('aria-label',label);b.addEventListener('click',fn);parent.append(b);return b;
}
function guide(parent,x,y,fx,fy){
 const g=make('div','guide',{left:x+'px',top:y+'px'});
 g.style.setProperty('--fromX',fx+'px');g.style.setProperty('--fromY',fy+'px');
 g.innerHTML='<svg viewBox="0 0 54 65" aria-hidden="true"><path d="M5 4L7 47Q7 51 11 48L19 38L30 58Q32 62 37 59L42 56Q45 54 42 49L31 30L46 29Q51 29 48 25L10 3Q5 0 5 4Z" fill="#fffdf6" stroke="#d9d4ce" stroke-width="2" stroke-linejoin="round"/></svg>';
 parent.append(g);return g;
}
// Each artboard is a real full-height section. Native scrolling never removes
// another section, and clicking can still play the original in-place morph.
function maybeStartTree(){
 if(s5.classList.contains('tree-visited')||transition?.source==='4')return;
 const view=pages['5'].getBoundingClientRect(),title=treeTitle.getBoundingClientRect();
 const vh=window.innerHeight;
 const visible=Math.max(0,Math.min(vh,view.bottom)-Math.max(0,view.top));
 if(visible>=view.height*.58&&title.top>=-8&&title.bottom<=vh+8){
  s5.classList.add('tree-visited');
  // The scarf photo has already settled. Keep the original five empty
  // polaroids in place, then reveal only the panda GIFs, in reading order.
  for(let step=0;step<5;step++){
   const reveal=()=>$$('[data-tree-step="'+step+'"]',s5).forEach(img=>img.classList.add('tree-panda-shown'));
   if(reduce)reveal();
   else setTimeout(reveal,220+step*580);
  }
 }
}
function activate(key,viaClick=false){
 if(!pages[key])return;
 clearAuto();clearTimeout(queued);queued=0;state=key;enteredAt=performance.now();
 document.documentElement.classList.toggle('story-ending',key==='5'||key==='6');
 const cur=scenes[key],first=!entered.has(key);
 if(cur&&first){
  entered.add(key);
  if(key==='3-1'||key==='4')cur.classList.add('enter');
 }
 if(key==='2'){
  const g=$('.guide',s2);g.style.opacity='';
  if(!g.classList.contains('run')){void g.offsetWidth;g.classList.add('run')}
 }
 if(key==='3-1'&&first){
  const g=$('.guide',s31);g.classList.add('run');
 }
 if(key==='4'&&first){
  const img=$('img[src^="assets/gif3.gif"]',s4);if(img)img.src='assets/gif3.gif?play=scene4';
 }
 if(key==='5')maybeStartTree();
 // Retain the automatic beats during the original click-led story, but a
 // visitor who is simply scrolling is never pulled away against their will.
 if(viaClick&&key==='3')scheduleAuto('3',()=>highlightSnowman(true),1300);
 if(viaClick&&key==='4')scheduleAuto('4',returnToTree,4200);
}
let snapTimer=0;
function scrollToPage(page,smooth=false){
 // Safari can defer scrollIntoView when a cloned stage is being composited.
 // Scroll the document to its exact section position, without snap interference.
 clearTimeout(snapTimer);
 document.documentElement.classList.add('story-controlled');
 const y=Math.round(page.getBoundingClientRect().top+window.scrollY);
 if(smooth&&!reduce)window.scrollTo({top:y,left:0,behavior:'smooth'});
 else window.scrollTo(0,y);
 snapTimer=setTimeout(()=>document.documentElement.classList.remove('story-controlled'),smooth?780:260);
}
function go(key,viaClick=true){
 clearAuto();
 navigatingUntil=performance.now()+140;
 scrollToPage(pages[key]);
 activate(key,viaClick);
}
function cancelTransition(){
 if(!transition)return;
 const tr=transition;transition=null;
 tr.timers.forEach(clearTimeout);
 tr.cleanup?.();
}
function begin(source,cleanup,viaClick=true){
 if(transition)return null;
 if(state!==source){scrollToPage(pages[source]);activate(source,false)}
 clearAuto();const tr={source,timers:[],cleanup,viaClick};transition=tr;return tr;
}
function later(tr,fn,ms){
 tr.timers.push(delay(()=>{if(transition===tr)fn()},ms));
}
function finish(tr,key){
 if(transition!==tr)return;
 transition=null;
 go(key,tr.viaClick);
 if(tr.source==='4'&&key==='5'){
  // Hold the completed, full-bleed green crossfade until the next view paints.
  // This avoids a one-frame forest flash on asynchronous mobile scrolling.
  requestAnimationFrame(()=>requestAnimationFrame(()=>tr.cleanup?.()));
 }else tr.cleanup?.();
}
function scrollCheck(){
 scrollFrame=0;
 const mid=(viewport&&viewport.scale===1?viewport.height:innerHeight)/2;
 let best=state,score=Infinity;
 for(const k of keys){
  const box=pages[k].getBoundingClientRect();
  const d=Math.abs((box.top+box.bottom)/2-mid);
  if(d<score){best=k;score=d}
 }
 if(best!==state&&!transition&&performance.now()>navigatingUntil){activate(best,false)}
 maybeStartTree();
}
function onScroll(){if(!scrollFrame)scrollFrame=requestAnimationFrame(scrollCheck)}
// Wheel, swipe and keyboard advances share the original click transitions.
function advance(viaClick=false){
 if(transition||queued||performance.now()<navigatingUntil)return;
 const key=state;
 clearAuto();
 const action={
  '1':()=>openDoor(viaClick),
  '2':()=>extractLetter(viaClick),
  '2-1':()=>readLetter(viaClick),
  '3':()=>highlightSnowman(viaClick),
  '3-1':()=>openPhoto(viaClick),
  '4':()=>returnToTree(viaClick),
  '5':()=>{ // A normal smooth scroll, not a new scene or a fade.
   navigatingUntil=performance.now()+(reduce?80:750);
   scrollToPage(pages['6'],true);
   activate('6',false);
  }
 }[key];
 if(!action)return;
 // Allow the typing and the scarf animation to complete their first play.
 const wait=viaClick?0:Math.max(0,({'3-1':3350,'4':3000}[key]||0)-(performance.now()-enteredAt));
 if(wait>30){queued=delay(()=>{queued=0;if(state===key&&!transition)action()},wait)}
 else action();
}
function retreat(){
 if(transition||performance.now()<navigatingUntil)return;
 clearAuto();clearTimeout(queued);queued=0;
 const previous=keys[keys.indexOf(state)-1];
 if(!previous)return;
 navigatingUntil=performance.now()+(reduce?80:750);
 scrollToPage(pages[previous],true);
 activate(previous,false);
}
const interactive=()=>keys.indexOf(state)<keys.length-1;
const atEnding=()=>state==='6';
addEventListener('scroll',onScroll,{passive:true});
addEventListener('wheel',e=>{
 if(e.ctrlKey||Math.abs(e.deltaY)<Math.abs(e.deltaX)||Math.abs(e.deltaY)<1)return;
 const now=performance.now();
 if(now-lastWheel>210)wheelUsed=false;
 lastWheel=now;
 if(transition||queued||now<navigatingUntil){e.preventDefault();wheelUsed=true;return}
 if(!interactive()&&!(atEnding()&&e.deltaY<0))return;
 e.preventDefault();
 if(wheelUsed)return;
 wheelUsed=true;
 if(e.deltaY>0)advance(false);else retreat();
},{passive:false});
let gesture=null;
addEventListener('touchstart',e=>{
 if(e.touches.length!==1){gesture=null;return}
 const t=e.touches[0];
 gesture={x:t.clientX,y:t.clientY,dy:0,dx:0,controlled:interactive()||!!transition||!!queued||atEnding()};
},{passive:true});
addEventListener('touchmove',e=>{
 if(!gesture||e.touches.length!==1)return;
 const t=e.touches[0];gesture.dy=gesture.y-t.clientY;gesture.dx=gesture.x-t.clientX;
 if(gesture.controlled&&(interactive()||transition||queued||gesture.dy<0)&&Math.abs(gesture.dy)>Math.abs(gesture.dx)&&Math.abs(gesture.dy)>8){if(e.cancelable)e.preventDefault()}
},{passive:false});
addEventListener('touchend',e=>{
 if(!gesture)return;const g=gesture;gesture=null;
 if(!g.controlled||Math.abs(g.dy)<35||Math.abs(g.dy)<Math.abs(g.dx))return;
 if(!interactive()&&!transition&&!queued&&g.dy>0)return;
 suppressClickUntil=performance.now()+500;
 if(e.cancelable)e.preventDefault();
 if(g.dy>0)advance(false);else retreat();
},{passive:false});
addEventListener('touchcancel',()=>{gesture=null},{passive:true});
addEventListener('click',e=>{if(performance.now()<suppressClickUntil){e.preventDefault();e.stopImmediatePropagation()}},true);
addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.target?.matches('input,textarea,select')||e.key===' '&&e.target?.tagName==='BUTTON')return;
 const down=['ArrowDown','PageDown',' '].includes(e.key)&&!e.shiftKey;
 const up=['ArrowUp','PageUp'].includes(e.key)||e.key===' '&&e.shiftKey;
 if((down||up)&&(interactive()||transition||queued||atEnding()&&up)){
  e.preventDefault();if(!e.repeat){if(down)advance(false);else retreat()}
 }
});
addEventListener('resize',()=>{resize();onScroll()},{passive:true});
viewport?.addEventListener('resize',()=>{resize();onScroll()},{passive:true});

const frame=make('div','doorframe'),inner=make('div','door-inner'),preview=make('div','door-preview'),previewContent=make('div','door-preview-content'),leaf=make('div','doorleaf'),face=make('div','doorface');
node(15021).remove();
const clone=node(14998).cloneNode(true);
$$('[data-node-id]',clone).forEach(e=>e.removeAttribute('data-node-id'));clone.removeAttribute('data-node-id');
previewContent.append(clone);preview.append(previewContent);inner.append(preview);leaf.append(face,node(15025));frame.append(inner,leaf);s1.firstElementChild.prepend(frame);
// A true 26px-deep arch slab, projected to ordinary SVG paths in 2D.
// No preserve-3d, nested transform, rasterized rectangle or changing artwork.
// The stationary closed door (including its original knob) remains unmodified.
const NS='http://www.w3.org/2000/svg';
const sv=(name,attrs={})=>{const e=document.createElementNS(NS,name);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e};
const doorProject=sv('svg',{viewBox:'0 0 640 620',width:640,height:620,'aria-hidden':'true',class:'door-projection'});
const shell=sv('g'),surface=sv('path',{fill:'#1f0001'}),edge=sv('path',{fill:'none',stroke:'#4a1516','stroke-width':'.9','stroke-opacity':'.55'});
// A small solid brass mounting plate, neck and rounded knob rim. The actual
// front still uses the original Figma image, projected on the raised face.
const brass=sv('g',{'aria-hidden':'true'});
doorProject.append(shell,surface,edge,brass);
const handle=node(15025).cloneNode(true);handle.removeAttribute('data-node-id');handle.className='door-projected-knob';handle.setAttribute('aria-hidden','true');
frame.append(doorProject,handle);
const knobCenter=[99.4,357.0],knobSegments=24;
const knobProfile=[[0,21.3],[3.5,21.3],[5,19.9],[5.1,10.2],[12,9.6],[13.5,15.5],[19,21],[24,21.3],[25,20.8]];
const knobAngle=i=>i*2*Math.PI/knobSegments;
const knobRings=knobProfile.map(([z,r])=>Array.from({length:knobSegments},(_,i)=>[knobCenter[0]+Math.cos(knobAngle(i))*r,knobCenter[1]+Math.sin(knobAngle(i))*r,z]));
const knobFaces=Array.from({length:(knobProfile.length-1)*knobSegments},()=>sv('path',{'stroke-width':'.45','stroke-linejoin':'round'}));
knobFaces.forEach(p=>brass.append(p));
// Match CSS's constrained 500px radius: 320px radius on a 640px wide arch.
const outline=[[0,620],[0,320]];
for(let i=1;i<=40;i++){const a=Math.PI+i*Math.PI/40;outline.push([320+320*Math.cos(a),320+320*Math.sin(a)])}
outline.push([640,620]);
const faces=outline.map(()=>sv('path'));faces.forEach(p=>shell.append(p));
const pathFor=a=>'M'+a.map(p=>p[0].toFixed(2)+' '+p[1].toFixed(2)).join('L')+'Z';
let doorRaf=0;
function drawDoor(theta,alpha){
 const c=Math.cos(theta),si=Math.sin(theta),P=3900,depth=26;
 function project(x,y,z){
  const X=640+(x-640)*c+z*si,Z=-(x-640)*si+z*c;
  const k=P/(P-Z);return [320+(X-320)*k,310+(y-310)*k,Z];
 }
 const front=outline.map(([x,y])=>project(x,y,0)),back=outline.map(([x,y])=>project(x,y,-depth));
 // Draw the slab's sidewalls in depth order, with light on the curved bevel.
 const strips=outline.map((pt,i)=>{const j=(i+1)%outline.length;return {i,p:[front[i],front[j],back[j],back[i]],z:(front[i][2]+front[j][2]+back[j][2]+back[i][2])/4}});
 strips.sort((a,b)=>a.z-b.z);
 strips.forEach((strip,i)=>{
  const j=(strip.i+1)%outline.length;
  const dx=outline[j][0]-outline[strip.i][0],dy=outline[j][1]-outline[strip.i][1];
  const light=Math.max(0,Math.min(1,.55+.37*dy/(Math.hypot(dx,dy)||1)-.18*dx/(Math.hypot(dx,dy)||1)));
  const tone='rgb('+Math.round(45+52*light)+','+Math.round(5+18*light)+','+Math.round(6+15*light)+')';
  faces[i].setAttribute('d',pathFor(strip.p));faces[i].setAttribute('fill',tone);faces[i].setAttribute('stroke',tone);faces[i].setAttribute('stroke-width','1.15');faces[i].setAttribute('stroke-linejoin','round');
 });
 // The projected front changes orientation when it passes edge-on.
 let area=0;for(let i=0;i<front.length;i++){const a=front[i],b=front[(i+1)%front.length];area+=a[0]*b[1]-b[0]*a[1]}
 const showFront=area>=0;
 surface.setAttribute('d',pathFor(showFront?front:back));surface.setAttribute('fill',showFront?'#1f0001':'#310405');
 edge.setAttribute('d',pathFor(showFront?front:back));
 doorProject.style.opacity=alpha;
 // Render the knob as a lathed solid with perspective and depth-sorted
 // metal sidewalls, rather than flattening it to a thin turning image.
 const rings=knobRings.map(r=>r.map(p=>project(...p)));
 const metal=[];
 for(let k=0;k<rings.length-1;k++)for(let i=0;i<knobSegments;i++){
  const j=(i+1)%knobSegments,pts=[rings[k][i],rings[k][j],rings[k+1][j],rings[k+1][i]];
  const a=knobAngle(i+.5),light=.5+.5*Math.cos(a+theta+.65);
  const isStem=k===3||k===4,shine=Math.pow(light,4);
  const tone='rgb('+Math.round((isStem?77:91)+74*light+39*shine)+','+Math.round((isStem?46:56)+64*light+35*shine)+','+Math.round((isStem?19:23)+38*light+21*shine)+')';
  metal.push({pts,z:pts.reduce((v,p)=>v+p[2],0)/4,tone});
 }
 metal.sort((a,b)=>a.z-b.z);
 metal.forEach((m,i)=>{const f=knobFaces[i];f.setAttribute('d',pathFor(m.pts));f.setAttribute('fill',m.tone);f.setAttribute('stroke',m.tone)});
 // Occlude the brass behind the door at the last few degrees. Its side
 // remains visible near edge-on, but its photo face never turns backward.
 const metalAlpha=Math.min(1,Math.max(0,(1.68-theta)/.14));
 brass.setAttribute('opacity',metalAlpha);
 const a=project(58,322,25),b=project(141,322,25),d=project(58,392,25);
 handle.style.transform='matrix('+[(b[0]-a[0])/83,(b[1]-a[1])/83,(d[0]-a[0])/70,(d[1]-a[1])/70,a[0],a[1]].join(',')+')';
 handle.style.opacity=showFront?alpha*Math.min(1,Math.max(0,(Math.PI/2-theta)/.08)):0;
}
function startDoorProjection(){
 cancelAnimationFrame(doorRaf);drawDoor(0,1);
 frame.classList.add('projecting');
 const start=performance.now();
 function tick(now){
  const t=reduce?1:Math.min(1,(now-start)/2250);
  // Continuous acceleration/deceleration, no separate stops at edge-on.
  const eased=t*t*(3-2*t);
  const fade=Math.min(1,Math.max(0,(t-.73)/.27));
  drawDoor(eased*111*Math.PI/180,1-fade*fade*(3-2*fade));
  if(t<1&&frame.classList.contains('projecting'))doorRaf=requestAnimationFrame(tick);
 }
 doorRaf=requestAnimationFrame(tick);
}
function resetDoorProjection(){
 cancelAnimationFrame(doorRaf);frame.classList.remove('projecting');
}

function openDoor(viaClick=true){
 const tr=begin('1',()=>{resetDoorProjection();frame.classList.remove('latch','opening','exposing')},viaClick);if(!tr)return;
 frame.classList.add('latch');
 later(tr,()=>{
  frame.classList.remove('latch');frame.classList.add('opening');startDoorProjection();
  later(tr,()=>frame.classList.add('exposing'),1510);
  later(tr,()=>finish(tr,'2'),2530);
 },220);
}
hit(s1,[370,140,700,680],'우체통 문 열기',()=>openDoor(true));
guide(s2,762,491,690,393);
function cloneLayer(id){
 const copy=node(id).cloneNode(true);copy.removeAttribute('data-node-id');
 $$('[data-node-id]',copy).forEach(el=>el.removeAttribute('data-node-id'));return copy;
}
function extractLetter(viaClick=true){
 const guideEl=$('.guide',s2);let overlay;
 const tr=begin('2',()=>{
  overlay?.remove();s2.classList.remove('extracting');guideEl.style.opacity='';
 },viaClick);if(!tr)return;
 s2.classList.remove('scroll-enter');
 guideEl.classList.remove('run');guideEl.style.opacity='0';
 // Original paper/ribbon/text registration and hard clipping below the fold.
 overlay=make('div','letter-extraction');
 const paper=make('div','extraction-plane extraction-paper');
 paper.append(cloneLayer(15013));
 const message=cloneLayer(15019);message.classList.add('extraction-message');paper.append(message);
 const flap=make('div','extraction-front');flap.append(cloneLayer(14999));
 const decoration=make('div','extraction-plane extraction-decoration');
 for(const id of [15015,15016,15017,15018])decoration.append(cloneLayer(id));
 overlay.append(paper,flap,decoration);
 s2.firstElementChild.append(overlay);s2.classList.add('extracting');
 void overlay.offsetWidth;overlay.classList.add('pulling');
 later(tr,()=>finish(tr,'2-1'),2150);
}
hit(s2,[448,198,535,578],'초록색 카드 꺼내기',()=>extractLetter(true));
function readLetter(viaClick=true){
 let next;
 const tr=begin('2-1',()=>{s21.classList.remove('withdraw');next?.remove()},viaClick);if(!tr)return;
 s21.classList.remove('scroll-enter');s21.classList.add('withdraw');
 next=s3.cloneNode(true);next.removeAttribute('id');next.removeAttribute('data-scene');
 next.className='scene story-next-preview';next.setAttribute('aria-hidden','true');
 $$('button,.guide',next).forEach(el=>el.remove());
 s21.parentNode.append(next);
 later(tr,()=>finish(tr,'3'),870);
}
hit(s21,[452,125,541,680],'크리스마스 카드 읽기',()=>readLetter(true));
const spot=make('div','snowman-spot');
s31.firstElementChild.insertBefore(spot,s31.firstElementChild.firstElementChild);guide(s31,887,475,602,510);
function openPhoto(viaClick=true){
 if(transition)return;
 let previous=s31.cloneNode(true);previous.removeAttribute('id');previous.removeAttribute('data-scene');
 previous.className='scene photo-prior-preview';previous.setAttribute('aria-hidden','true');
 $$('button,.guide',previous).forEach(el=>el.remove());
 const tr=begin('3-1',()=>previous.remove(),viaClick);if(!tr)return;
 s4.parentNode.insertBefore(previous,s4);
 go('4',viaClick);
 s4.classList.add('enter');
 later(tr,()=>{transition=null;previous.remove();if(viaClick)scheduleAuto('4',()=>returnToTree(true),3000)},1120);
}
hit(s31,[734,305,204,250],'눈사람 폴라로이드 열기',()=>openPhoto(true));
function highlightSnowman(viaClick=true){
 if(transition)return;
 // Keep the previous, fully opaque artboard on the destination stage during
 // the scroll jump. The destination is already painted underneath it, so
 // WebKit never has to display an empty or flashing intermediate scene.
 if(reduce||entered.has('3-1')){go('3-1',viaClick);return}
 const previous=s3.cloneNode(true);
 previous.removeAttribute('id');previous.removeAttribute('data-scene');
 previous.className='scene highlight-prior-preview';previous.setAttribute('aria-hidden','true');
 $$('button,.guide',previous).forEach(el=>el.remove());
 const tr=begin('3',()=>previous.remove(),viaClick);if(!tr)return;
 s31.parentNode.append(previous);
 go('3-1',viaClick);
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  if(transition===tr)previous.classList.add('releasing');
 }));
 later(tr,()=>{transition=null;previous.remove()},470);
}
hit(s3,[734,305,204,250],'눈사람 사진 강조하기',()=>highlightSnowman(true));
const photo=make('div','photo-group');for(const id of [15047,15048,15049,15050])photo.append(node(id));s4.firstElementChild.append(photo);
function returnToTree(viaClick=true){
 if(transition)return;
 if(reduce){go('5',viaClick);return}
 // A single live photograph moves over the real destination. The forest
 // covers the scroll jump before motion starts, so landing needs no scroll,
 // cloned tree, or duplicated animated GIF assets.
 let overlay,forest,flight,glow,settleTimer,resizeFlight,land;
 const parent=photo.parentNode,initialStyle=photo.getAttribute('style');
 const cleanup=()=>{
  clearTimeout(settleTimer);
  if(land)photo.removeEventListener('transitionend',land);
  removeEventListener('resize',resizeFlight);
  viewport?.removeEventListener('resize',resizeFlight);
  photo.classList.remove('flight-moving','flight-docked');
  parent.append(photo);
  if(initialStyle===null)photo.removeAttribute('style');else photo.setAttribute('style',initialStyle);
  s5.classList.remove('receiving-photo');
  overlay?.remove();
 };
 const tr=begin('4',cleanup,viaClick);if(!tr)return;
 const sourcePage=pages['4'],destPage=pages['5'];
 const sourceBg=getComputedStyle(sourcePage);
 const sourceTransform=getComputedStyle(photo).transform;
 overlay=make('div','tree-flight-overlay');
 overlay.setAttribute('aria-hidden','true');
 forest=make('div','tree-flight-forest',{
  backgroundColor:sourceBg.backgroundColor,backgroundImage:sourceBg.backgroundImage,
  backgroundSize:sourceBg.backgroundSize,backgroundPosition:sourceBg.backgroundPosition,
  backgroundRepeat:sourceBg.backgroundRepeat
 });
 const forestStage=make('div','tree-flight-stage');
 glow=cloneLayer(15046);glow.style.opacity=getComputedStyle(node(15046)).opacity;
 forestStage.append(glow);forest.append(forestStage);
 flight=make('div','tree-flight-stage tree-flight-card');
 photo.style.animation='none';
 photo.style.transform=sourceTransform==='none'?'none':sourceTransform;
 photo.style.transformOrigin='720.02px 449.5px';
 photo.style.opacity='1';
 flight.append(photo);overlay.append(forest,flight);
 resizeFlight=()=>{
  const box=destPage.getBoundingClientRect();
  overlay.style.height=box.height+'px';
  overlay.style.setProperty('--flight-scale',destPage.style.getPropertyValue('--scale')||'1');
 };
 resizeFlight();
 document.body.append(overlay);
 s5.classList.add('receiving-photo');
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  if(transition!==tr)return;
  scrollToPage(destPage);
  resizeFlight();
  requestAnimationFrame(()=>{
   if(transition!==tr)return;
   overlay.classList.add('flying');
   photo.classList.add('flight-moving');
   photo.style.transform='translate(110.45px,-19.76px) rotate(-15.89deg) scale(.416)';
   let landed=false;
   land=e=>{
    if(e&&(e.target!==photo||e.propertyName!=='transform'&&e.propertyName!=='-webkit-transform'))return;
    if(landed||transition!==tr)return;
    landed=true;
    s5.classList.remove('receiving-photo');
    photo.classList.add('flight-docked');
    settleTimer=setTimeout(()=>{
     if(transition!==tr)return;
     cleanup();
     transition=null;
     navigatingUntil=performance.now()+140;
     activate('5',viaClick);
     maybeStartTree();
    },230);
   };
   photo.addEventListener('transitionend',land);
   // Fallback for older WebViews that omit transitionend.
   later(tr,()=>land(),1850);
  });
 }));
 addEventListener('resize',resizeFlight,{passive:true});
 viewport?.addEventListener('resize',resizeFlight,{passive:true});
}
hit(s4,[0,0,1440,900],'폴라로이드 사진을 트리에 놓기',()=>returnToTree(true));
resize();
onScroll();

// Soft continuous snowfall, with deliberately sparse individual crystal flakes.
let canvas=$('#snow'),ctx=canvas.getContext('2d'),W,H,dpr,flakes=[],lastTime=0;
function makeFlake(randomY=true){return {x:Math.random()*W,y:randomY?Math.random()*H:-12,r:1.2+Math.random()*2.7,speed:9+Math.random()*15,drift:(Math.random()-.5)*5,phase:Math.random()*Math.PI*2,a:.27+Math.random()*.44,crystal:Math.random()<.16}}
function snowResize(){dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;canvas.width=W*dpr;canvas.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);flakes=Array.from({length:Math.max(23,Math.min(68,Math.round(W*H/24500)))},()=>makeFlake())}
function crystal(x,y,r){ctx.save();ctx.translate(x,y);ctx.lineWidth=.85;ctx.lineCap='round';for(let i=0;i<6;i++){ctx.rotate(Math.PI/3);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-r);ctx.moveTo(0,-r*.62);ctx.lineTo(-r*.27,-r*.84);ctx.moveTo(0,-r*.62);ctx.lineTo(r*.27,-r*.84);ctx.stroke()}ctx.restore()}
function snow(t){let dt=Math.min(.04,(t-lastTime)/1000||0);lastTime=t;ctx.clearRect(0,0,W,H);const lastBox=last.getBoundingClientRect();
 for(let f of flakes){f.y+=f.speed*dt;f.x+=(f.drift+Math.sin(t*.00035+f.phase)*4)*dt;if(f.y>H+15){Object.assign(f,makeFlake(false))}if(f.x<-15)f.x=W+15;if(f.x>W+15)f.x=-15;
  const white=f.y>=lastBox.top&&f.y<lastBox.bottom&&f.x>W/2;
  const shade=white?'211,227,239':'255,255,255';const opacity=white?(.18+f.a*.80):f.a;ctx.fillStyle='rgba('+shade+','+opacity+')';ctx.strokeStyle=ctx.fillStyle;if(f.crystal)crystal(f.x,f.y,f.r*1.8);else{ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,Math.PI*2);ctx.fill()}
 }if(!reduce)requestAnimationFrame(snow)}
addEventListener('resize',snowResize,{passive:true});if(reduce)addEventListener('scroll',()=>requestAnimationFrame(snow),{passive:true});snowResize();requestAnimationFrame(snow);
})();
