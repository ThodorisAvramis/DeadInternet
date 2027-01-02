const $=(selector,root=document)=>root.querySelector(selector);
const desk=$('#desk'),tasks=$('#tasks'),popup=$('#popup');
const windows=new Map();
let topZ=5,active=null,menuAnchor=null,noticeTimer,context;
function el(tag,cls='',html=''){
 const e=document.createElement(tag);e.className=cls;e.innerHTML=html;return e
}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
const narrow=matchMedia('(max-width: 650px)'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const prefKey='di.prefs.v1',settings={theme:0,sound:false,scan:false,visited:[],welcomed:false};
let storageWarning=false,selectedYear=2005;
try{
 const prefs=JSON.parse(localStorage.getItem(prefKey))||{};
 for(const key of ['sound','scan','list','welcomed'])if(typeof prefs[key]==='boolean')settings[key]=prefs[key];
 if(Number.isInteger(prefs.theme)&&palettes[prefs.theme])settings.theme=prefs.theme;
 if(Array.isArray(prefs.visited))settings.visited=exhibits.filter(e=>prefs.visited.includes(e.id)).map(e=>e.id)
}catch{/* Storage may be disabled or contain a damaged preference record. */}
function save(){
 try{localStorage.setItem(prefKey,JSON.stringify(settings))}
 catch{if(!storageWarning)notify('Changes last for this session only.');storageWarning=true}
}
function welcome(){
 const card=$('#welcome');
 $('.title',card).insertAdjacentHTML('afterbegin',icon('ghost',26));
 const tips=card.querySelectorAll('#tips p');
 ['computer','museum','timeline'].forEach((id,i)=>tips[i].insertAdjacentHTML('afterbegin',icon(id,32)));
 card.onclose=()=>{settings.welcomed=true;save();$('.tile',active.node)?.focus({preventScroll:true})};
 if(!settings.welcomed)card.showModal()
}
function confirmReset(){
 const card=$('#confirm-reset');
 card.returnValue='';
 card.onclose=()=>{
 if(card.returnValue!=='reset')return;
 try{localStorage.removeItem(prefKey)}
 catch{
 // If reads also fail, this visit has no accessible persistent state.
 try{if(localStorage.getItem(prefKey))return notify('Cannot clear saved settings. Reset cancelled.')}catch{}
 }
 location.reload()
 };
 card.showModal()
}
function yearButton(){
 const b=$('#year');
 b.innerHTML=icon('timeline',24)+selectedYear;
 tooltip(b,'Time Machine · Explore '+selectedYear)
}
function notify(msg){const n=$('#notice');n.textContent=msg;n.classList.add('show');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>n.classList.remove('show'),2500)}
function tone(hz=560,duration=.08){
 if(!settings.sound||!window.AudioContext)return;
 try{
 context??=new AudioContext();if(context.state==='suspended')context.resume().catch(()=>{});
 const o=context.createOscillator(),v=context.createGain();
 o.type='triangle';o.frequency.value=hz;o.connect(v);v.connect(context.destination);
 v.gain.setValueAtTime(.055,context.currentTime);v.gain.exponentialRampToValueAtTime(.0001,context.currentTime+duration);
 o.start();o.stop(context.currentTime+duration)
 }catch{notify('Sound effects are unavailable.')}
}
function tooltip(b,t){b.title=t;b.setAttribute('aria-label',t)}
function button(text,run,cls='up'){
 const b=el('button',cls,text);
 b.onclick=event=>{
 const w=b.closest('.win')?.ownerWindow;
 return w?.guard?w.guard(run)(event):run(event)
 };
 return b
}
function dismiss(){popup.hidden=true;menuAnchor?.setAttribute('aria-expanded','false');menuAnchor=null}
function menu(anchor,items,start=false){
 if(menuAnchor===anchor)return dismiss();
 dismiss();menuAnchor=anchor;anchor.setAttribute('aria-expanded','true');popup.className=start?'start-menu':'';
 popup.replaceChildren();popup.hidden=false;
 if(start)popup.append(el('strong','brand',icon('ghost',32)+' DeadInternet OS'));
 for(const item of items){
 if(!item){popup.append(el('hr'));continue}
 const [name,fn,id]=item;
 const b=button((id?icon(id,26):'')+name,()=>{dismiss();anchor.focus({preventScroll:true});fn()},'option');popup.append(b)
 }
 const r=anchor.getBoundingClientRect();
 popup.style.left=Math.max(2,Math.min(innerWidth-popup.offsetWidth-3,r.x))+'px';
 popup.style.top=(start?r.top-popup.offsetHeight-3:Math.max(1,Math.min(r.bottom,innerHeight-popup.offsetHeight-3)))+'px';
 $('button',popup)?.focus()
}
document.addEventListener('pointerdown',e=>{if(!popup.contains(e.target)&&!menuAnchor?.contains(e.target))dismiss()},true);
document.addEventListener('keydown',e=>{
 if($('dialog[open]')||e.defaultPrevented)return;
 if(e.key==='Escape'){
 if(menuAnchor){menuAnchor.focus();dismiss()}
 else if(active){let task=active.task;minimize(active);task.focus({preventScroll:true})}
 }
 if(menuAnchor&&['ArrowDown','ArrowUp'].includes(e.key)){
 const list=[...popup.querySelectorAll('button')];list[(list.indexOf(document.activeElement)+(e.key==='ArrowDown'?1:-1)+list.length)%list.length].focus();e.preventDefault()
 }
 if(menuAnchor&&e.key==='Tab'){
 const items=popup.querySelectorAll('button');
 if(document.activeElement===(e.shiftKey?items[0]:items[items.length-1])){menuAnchor.focus();dismiss()}
 }
});
function bound(n,hi){return Math.max(0,Math.min(hi,n))}
function layout(w){
 const W=desk.clientWidth,H=desk.clientHeight;
 const width=Math.min(W,w.width),height=Math.min(H,w.height);
 w.x=bound(w.x,W-width);w.y=bound(w.y,H-height);
 Object.assign(w.node.style,{left:w.x+'px',top:w.y+'px',width:width+'px',height:height+'px'});
}
function singleApp(){
 $('#shortcuts').inert=narrow.matches&&!!active;
 for(const w of windows.values())w.node.inert=narrow.matches&&w!==active
}
function focusWin(w,focus=true){
 if(active&&active!==w){active.node.classList.remove('current');active.task.setAttribute('aria-pressed','false')}
 w.node.hidden=false;active=w;w.node.classList.add('current');w.node.style.zIndex=++topZ;w.task.setAttribute('aria-pressed','true');
 singleApp();if(focus)w.node.focus({preventScroll:true});
 if(w.task.offsetLeft+w.task.offsetWidth>tasks.scrollLeft+tasks.clientWidth||w.task.offsetLeft<tasks.scrollLeft)w.task.scrollIntoView({block:'nearest',inline:'nearest'})
}
function deactivate(w){
 if(active!==w)return;
 active=null;w.task.setAttribute('aria-pressed','false');
 w.node.classList.remove('current');const next=[...windows.values()].filter(i=>!i.node.hidden&&i!==w).sort((a,b)=>b.node.style.zIndex-a.node.style.zIndex)[0];
 if(next)focusWin(next);else singleApp();
 if(w.opener?.isConnected&&!w.opener.closest('[hidden],[inert]')&&(!next||next.node.contains(w.opener)))w.opener.focus({preventScroll:true});
 else if(!next)$('#start').focus()
}
function minimize(w){w.node.hidden=true;deactivate(w)}
function dispose(w){
 const cleanup=w.cleanup;w.cleanup=null;
 try{cleanup?.()}catch(error){console.error('Closing '+w.title,error)}
}
function closeWin(w){
 w.instance=null;dispose(w);w.node.remove();w.task.remove();windows.delete(w.id);deactivate(w);tone(300)
}
function maximize(w){
 if(narrow.matches)return;
 const on=w.node.classList.toggle('max');tooltip(w.max,on?'Restore':'Maximize');w.max.classList.toggle('restore',on);layout(w)
}
function move(w,handle,resize=false){
 handle.onpointerdown=e=>{
 if(e.button!==0||e.target.closest('button')||w.node.classList.contains('max')||narrow.matches)return;
 e.preventDefault();handle.setPointerCapture(e.pointerId);
 const x=e.clientX,y=e.clientY,x0=w.x,y0=w.y,W=w.node.offsetWidth,H=w.node.offsetHeight;
 handle.onpointermove=m=>{
 if(narrow.matches||!handle.hasPointerCapture(m.pointerId))return;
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
 node.tabIndex=-1;node.setAttribute('role','dialog');node.setAttribute('aria-label',title);
 const head=el('header','title',icon(id==='about'?'ghost':id,24)+'<strong>'+title+'</strong>');
 const task=button(icon(id==='about'?'ghost':id,24)+'<span>'+title+'</span>',()=>active===w?minimize(w):focusWin(w),'up task');
 tooltip(task,title);tasks.append(task);
 const body=el('div','body');
 const w={opener:document.activeElement,id,title,node,task,body,width,height,x:(desk.clientWidth-width)/2+offset,y:(desk.clientHeight-height)/2+offset};
 node.ownerWindow=w;
 for(let [label,cls,fn] of [['Minimize','min',minimize],['Maximize','expand',maximize],['Close','close',closeWin]]){
 const b=button('<i></i>'+(cls==='close'?'<span>Close</span>':''),()=>fn(w),'up '+cls);tooltip(b,label);head.append(b);if(cls==='expand')w.max=b
 }
 head.ondblclick=e=>{if(!e.target.closest('button'))maximize(w)};
 const grip=el('div','grip');node.append(head,body,grip);
 node.addEventListener('pointerdown',()=>{if(active!==w)focusWin(w)},true);
 node.onfocusin=()=>{if(active!==w)focusWin(w,false)};
 $('#windows').append(node);windows.set(id,w);layout(w);focusWin(w);move(w,head);move(w,grip,true);
 return w
}
function launch(id,mode='experience',silent=false){
 dismiss();
 let w=windows.get(id);const exhibit=exhibits.find(e=>e.id===id);
 if(w){focusWin(w);if(exhibit)w.switch(mode);w.node.focus({preventScroll:true});return w}
 if(!silent)tone();
 if(exhibit){
 w=createWindow(id,exhibit.name,exhibit.width,exhibit.height);
 mountExhibit(w,exhibit,mode)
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
 let s=$('#sound'),f=$('#full');s.innerHTML=icon(settings.sound?'audio':'silent')+'<span>'+(settings.sound?'Mute effects':'Effects off')+'</span>';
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
 yearButton();$('#year').onclick=()=>launch('timeline').jump();
 const start=$('#start');start.innerHTML=icon('ghost',30)+' Start';
 start.onclick=()=>menu(start,[
 ['Museum Explorer',()=>launch('museum'),'museum'],['Time Machine',()=>launch('timeline'),'timeline'],['About / Reset museum',()=>launch('about'),'ghost'],['Surprise me',surprise,'ghost'],null,
 ...exhibits.map(e=>[e.name,()=>launch(e.id),e.id]),null,
 ['Wallpapers',()=>launch('display'),'display'],['Read Me',()=>launch('readme'),'readme'],['Recycle Bin',()=>launch('bin'),'bin'],
 ['Show desktop',()=>{for(const w of windows.values())minimize(w)},'computer']
 ],true);
 $('#sound').onclick=()=>{settings.sound=!settings.sound;save();tray();tone();notify(settings.sound?'Sound effects on':'Sound effects muted')};
 $('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{notify('Full screen is unavailable here.')}};
 document.addEventListener('fullscreenchange',tray);
 window.addEventListener('resize',()=>{dismiss();singleApp();paint();for(const w of windows.values())layout(w)});
 clock();setInterval(clock,1000);tray();paint();launch('museum','experience',true);welcome()
}
