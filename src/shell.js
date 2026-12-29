const $=(selector,root=document)=>root.querySelector(selector);
const desk=$('#desk'),tasks=$('#tasks'),popup=$('#popup');
const windows=new Map();
let topZ=5,active=null,menuAnchor=null,noticeTimer,context;
function el(tag,cls='',html=''){
 const e=document.createElement(tag);e.className=cls;e.innerHTML=html;return e
}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
const settings={theme:0,sound:false,scan:false,visited:[]};
try{Object.assign(settings,JSON.parse(localStorage.getItem('di.prefs.v1')))}catch{}
if(!palettes[settings.theme])settings.theme=0;
settings.visited=exhibits.filter(e=>Array.isArray(settings.visited)&&settings.visited.includes(e.id)).map(e=>e.id);
function save(){try{localStorage.setItem('di.prefs.v1',JSON.stringify(settings))}catch{notify('Changes last for this session only.')}}
function notify(msg){const n=$('#notice');n.textContent=msg;n.classList.add('show');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>n.classList.remove('show'),2500)}
function tone(hz=560,duration=.08){
 if(!settings.sound||!window.AudioContext)return;
 context??=new AudioContext();if(context.state==='suspended')context.resume();
 const o=context.createOscillator(),v=context.createGain();
 o.type='triangle';o.frequency.value=hz;o.connect(v);v.connect(context.destination);
 v.gain.setValueAtTime(.055,context.currentTime);v.gain.exponentialRampToValueAtTime(.0001,context.currentTime+duration);
 o.start();o.stop(context.currentTime+duration)
}
function tooltip(b,t){b.title=t;b.setAttribute('aria-label',t)}
function button(text,run,cls='up'){const b=el('button',cls,text);b.onclick=run;return b}
function dismiss(){popup.hidden=true;menuAnchor?.setAttribute('aria-expanded','false');menuAnchor=null}
function menu(anchor,items,start=false){
 if(menuAnchor===anchor)return dismiss();
 dismiss();menuAnchor=anchor;anchor.setAttribute('aria-expanded','true');popup.className=start?'start-menu':'';
 popup.replaceChildren();popup.hidden=false;
 if(start)popup.append(el('strong','brand',icon('ghost',32)+' DeadInternet OS'));
 for(const item of items){
 if(!item){popup.append(el('hr'));continue}
 const [name,fn,id]=item;
 const b=button((id?icon(id,26):'')+name,()=>{dismiss();fn()},'option');popup.append(b)
 }
 const r=anchor.getBoundingClientRect();
 popup.style.left=Math.max(2,Math.min(innerWidth-popup.offsetWidth-3,r.x))+'px';
 popup.style.top=(start?r.top-popup.offsetHeight-3:Math.max(1,Math.min(r.bottom,innerHeight-popup.offsetHeight-3)))+'px';
 $('button',popup)?.focus()
}
document.addEventListener('pointerdown',e=>{if(!popup.contains(e.target)&&!menuAnchor?.contains(e.target))dismiss()},true);
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
 if(menuAnchor){menuAnchor.focus();dismiss()}
 else if(active){let task=active.task;minimize(active);task.focus({preventScroll:true})}
 }
 if(menuAnchor&&['ArrowDown','ArrowUp'].includes(e.key)){
 const list=[...popup.querySelectorAll('button')];list[(list.indexOf(document.activeElement)+(e.key==='ArrowDown'?1:-1)+list.length)%list.length].focus();e.preventDefault()
 }
 if(menuAnchor&&e.key==='Tab')dismiss()
});
function bound(n,hi){return Math.max(0,Math.min(hi,n))}
function layout(w){
 const W=desk.clientWidth,H=desk.clientHeight;
 const width=Math.min(W,w.width),height=Math.min(H,w.height);
 w.x=bound(w.x,W-width);w.y=bound(w.y,H-height);
 Object.assign(w.node.style,{left:w.x+'px',top:w.y+'px',width:width+'px',height:height+'px'});
}
function focusWin(w){
 if(active&&active!==w){active.node.classList.remove('current');active.task.setAttribute('aria-pressed','false')}
 w.node.hidden=false;active=w;w.node.classList.add('current');w.node.style.zIndex=++topZ;w.task.setAttribute('aria-pressed','true');
 if(w.task.offsetLeft+w.task.offsetWidth>tasks.scrollLeft+tasks.clientWidth||w.task.offsetLeft<tasks.scrollLeft)w.task.scrollIntoView({block:'nearest',inline:'nearest'})
}
function deactivate(w){
 if(active!==w)return;
 active=null;w.task.setAttribute('aria-pressed','false');
 w.node.classList.remove('current');const next=[...windows.values()].filter(i=>!i.node.hidden&&i!==w).sort((a,b)=>b.node.style.zIndex-a.node.style.zIndex)[0];
 if(next)focusWin(next)
}
function minimize(w){w.node.hidden=true;deactivate(w)}
function closeWin(w){
 w.cleanup?.();w.node.remove();w.task.remove();windows.delete(w.id);deactivate(w);tone(300)
}
function maximize(w){
 const on=w.node.classList.toggle('max');tooltip(w.max,on?'Restore':'Maximize');w.max.classList.toggle('restore',on);layout(w)
}
function move(w,handle,resize=false){
 handle.onpointerdown=e=>{
 if(e.button!==0||e.target.closest('button')||w.node.classList.contains('max')||matchMedia('(max-width: 650px)').matches)return;
 e.preventDefault();handle.setPointerCapture(e.pointerId);
 const x=e.clientX,y=e.clientY,x0=w.x,y0=w.y,W=w.node.offsetWidth,H=w.node.offsetHeight;
 handle.onpointermove=m=>{
 if(!handle.hasPointerCapture(m.pointerId))return;
 let dx=m.clientX-x,dy=m.clientY-y;
 if(resize){w.width=Math.min(desk.clientWidth-x0,Math.max(w.id==='museum'?380:330,W+dx));w.height=Math.min(desk.clientHeight-y0,Math.max(280,H+dy))}
 else{w.x=x0+dx;w.y=y0+dy}
 layout(w)
 };
 handle.onlostpointercapture=()=>handle.onpointermove=null
 }
}
function createWindow(id,title,width,height){
 const offset=desk.clientWidth-width>160&&desk.clientHeight-height>130?(windows.size%4)*22:0;
 const node=el('section','win '+id);
 node.tabIndex=-1;node.setAttribute('aria-label',title);
 const head=el('header','title',icon(id,24)+'<strong>'+title+'</strong>');
 const task=button(icon(id,24)+'<span>'+title+'</span>',()=>active===w?minimize(w):focusWin(w),'up task');
 tooltip(task,title);tasks.append(task);
 const body=el('div','body');
 const w={id,title,node,task,body,width,height,x:(desk.clientWidth-width)/2+offset,y:(desk.clientHeight-height)/2+offset};
 for(let [label,cls,fn] of [['Minimize','min',minimize],['Maximize','expand',maximize],['Close','close',closeWin]]){
 const b=button('<i></i>',()=>fn(w),'up '+cls);tooltip(b,label);head.append(b);if(cls==='expand')w.max=b
 }
 head.ondblclick=e=>{if(!e.target.closest('button'))maximize(w)};
 const grip=el('div','grip');node.append(head,body,grip);
 node.addEventListener('pointerdown',()=>{if(active!==w)focusWin(w)},true);
 node.onfocusin=()=>{if(active!==w)focusWin(w)};
 $('#windows').append(node);windows.set(id,w);layout(w);focusWin(w);move(w,head);move(w,grip,true);
 return w
}
function launch(id,mode='experience'){
 dismiss();
 let w=windows.get(id);const exhibit=exhibits.find(e=>e.id===id);
 if(w){focusWin(w);if(exhibit)w.switch(mode);w.node.focus({preventScroll:true});return w}
 tone();
 if(exhibit){
 w=createWindow(id,exhibit.name,exhibit.width,exhibit.height);
 exhibitWindow(w,exhibit,mode)
 }else{
 const [name,width,height,draw]=utilities[id];
 w=createWindow(id,name,width,height);draw(w)
 }
 w.node.focus({preventScroll:true});return w
}
function paint(){
 landscape($('#sky'),settings.theme);document.body.classList.toggle('scan',settings.scan)
}
function tray(){
 let s=$('#sound'),f=$('#full');s.innerHTML=icon(settings.sound?'audio':'silent');
 tooltip(s,settings.sound?'Mute sound effects':'Enable sound effects');s.setAttribute('aria-pressed',String(settings.sound));
 f.innerHTML=icon('full');tooltip(f,document.fullscreenElement?'Exit full screen':'Full screen');f.hidden=!document.fullscreenEnabled
}
function clock(){
 let now=new Date();$('#clock').textContent=now.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});$('#clock').title=now.toLocaleDateString(undefined,{dateStyle:'full'})
}
function surprise(){
 const fresh=exhibits.filter(e=>!settings.visited.includes(e.id));
 const pool=fresh.length?fresh:exhibits;
 launch(pool[Math.floor(Math.random()*pool.length)].id)
}
function setupDesktop(){
 for(let [id,label] of [['museum','Museum'],['timeline','Time Machine'],['display','Wallpapers'],['readme','Read Me'],['bin','Recycle Bin']]){
 const b=button(icon(id,48)+'<span>'+label+'</span>',()=>launch(id),'shortcut '+id);
 $('#shortcuts').append(b)
 }
 const start=$('#start');start.innerHTML=icon('ghost',30)+' Start';
 start.onclick=()=>menu(start,[
 ['Museum Explorer',()=>launch('museum'),'museum'],['Time Machine',()=>launch('timeline'),'timeline'],['Surprise me',surprise,'ghost'],null,
 ...exhibits.map(e=>[e.name,()=>launch(e.id),e.id]),null,
 ['Wallpapers',()=>launch('display'),'display'],['Read Me',()=>launch('readme'),'readme'],['Recycle Bin',()=>launch('bin'),'bin'],
 ['Show desktop',()=>{for(const w of windows.values())minimize(w)},'computer']
 ],true);
 $('#sound').onclick=()=>{settings.sound=!settings.sound;save();tray();tone();notify(settings.sound?'Sound effects on':'Sound effects muted')};
 $('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{notify('Full screen is unavailable here.')}};
 document.addEventListener('fullscreenchange',tray);
 window.addEventListener('resize',()=>{dismiss();paint();for(const w of windows.values())layout(w)});
 clock();setInterval(clock,1000);tray();paint();launch('museum')
}
