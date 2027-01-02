// The only shared image is a snapshot from this canvas. It lives in this page's memory.
let artwork='';
function studio(root,w){
 const pane=el('div','studio');
 pane.innerHTML='<div class="paintmenu"></div><div class="pad"><div class="toolsXP"></div><div class="board"><canvas width="360" height="240" aria-label="Drawing area" tabindex="0"></canvas></div></div><div class="colors"><div class="inkwell"></div><div></div></div><div class="tip" role="status"></div>';
 root.append(pane);
 const canvas=$('canvas',pane),ctx=canvas.getContext('2d',{willReadFrequently:true}),W=canvas.width,H=canvas.height;
 const tools=$('.toolsXP',pane),well=$('.inkwell',pane),tip=$('.tip',pane),menu=$('.paintmenu',pane);
 let color='#121224',mode='Pencil',before,start,last;
 const past=[],future=[];
 const frame=()=>ctx.getImageData(0,0,W,H),restore=pic=>ctx.putImageData(pic,0,0);
 function checkpoint(pic){if(past.length===24)past.shift();past.push(pic);future.length=0;update()}
 function update(){undo.disabled=!past.length;redo.disabled=!future.length}
 function swap(a,b){if(!a.length||start)return;b.push(frame());restore(a.pop());update()}
 function blank(){ctx.fillStyle='#ffffff';ctx.fillRect(0,0,W,H);tip.textContent='A clean slate. Pick a color and draw!'}
 function use(){
 artwork=canvas.toDataURL();const target=dest.value,other=launch(target);
 if(!other.receive)return;
 other.receive(artwork);
 notify('Picture added to '+other.title+'.')
 }
 const undo=button('Undo',()=>swap(past,future)),redo=button('Redo',()=>swap(future,past));
 const dest=el('select');dest.setAttribute('aria-label','Use picture in');
 dest.innerHTML='<option value="msn">MSN</option><option value="geo">GeoCities</option><option value="space">MySpace</option><option value="xp">XP desktop</option>';
 w.target=w.guard(id=>{dest.value=id});
 menu.append(undo,redo,button('Clear',()=>{checkpoint(frame());blank()}),button('Save PNG',()=>{
 const a=document.createElement('a');a.download='my-picture.png';a.href=canvas.toDataURL();a.click()
 }),el('span'),dest,button('Use in app',use,'up'));
 blank();update();
 const size=el('select');size.innerHTML=[1,3,6,12,24].map(n=>'<option>'+n+'</option>').join('');
 size.value='3';size.setAttribute('aria-label','Brush width in pixels');
 function select(tool){
 mode=tool;
 tools.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.title===tool)));
 tip.textContent=tool+'  ·  360 × 240 px  ·  '+color.toUpperCase()
 }
 const shapes={
 Pencil:'M4 17L17 4L20 7L7 20L3 21Z M14 7L17 10',
 Eraser:'M3 15L13 5L20 12L12 20H8Z M8 10L15 17 M11 20H22',
 Line:'M4 20L20 4',
 Fill:'M3 13L12 4L21 13L12 22Z M4 13H20 M6 2L13 10 M21 16L20 19L22 19Z',
 Rectangle:'M3 5H21V19H3Z',
 Ellipse:'M21 12A9 7 0 1 1 3 12A9 7 0 1 1 21 12',
 Picker:'M3 21L5 16L14 7L17 10L8 19Z M11 5L19 13 M15 7L19 3L21 5L17 9',
 Spray:'M3 11H10V21H3Z M6 7H9V10 M13 6H14 M16 3H17 M20 6H21 M13 10H14 M17 12H18 M20 10H21'
 };
 for(let [name,path] of Object.entries(shapes)){
 const b=button('<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="'+path+'"/></svg>',()=>select(name),'up');tooltip(b,name);tools.append(b)
 }
 tools.append(size);
 function ink(c){color=c;well.style.background=c;select(mode==='Picker'||mode==='Eraser'?'Pencil':mode)}
 for(let col of ['121224','7b7b7b','7b0027','807600','087320','057677','152783','773588','5d349f','824921','ab4935','ff5599','ffffff','c6c6d1','ed152b','ffe931','3af03c','31ecfe','1451ff','ff54ff','b6a1fc','ffd48d','ff7f00','ffbad8']){
 const b=button('',()=>ink('#'+col),'swatch');b.style.background='#'+col;tooltip(b,'#'+col);well.nextElementSibling.append(b)
 }
 ink(color);tip.textContent='A clean slate. Pick a color and draw!';
 function flood([x,y]){
 const pic=frame(),u=new Uint32Array(pic.data.buffer),pos=x+y*W,old=u[pos];
 ctx.fillStyle=color;ctx.fillRect(x,y,1,1);
 const replacement=new Uint32Array(ctx.getImageData(x,y,1,1).data.buffer)[0];
 if(old===replacement)return;
 const stack=[pos];u[pos]=replacement;
 function add(i){if(u[i]===old){u[i]=replacement;stack.push(i)}}
 while(stack.length){let i=stack.pop();if(i%W)add(i-1);if(i%W<W-1)add(i+1);add(i-W);add(i+W)}
 restore(pic)
 }
 function point(e){
 const r=canvas.getBoundingClientRect();return [Math.floor(bound((e.clientX-r.left)*W/r.width,W-1)),Math.floor(bound((e.clientY-r.top)*H/r.height,H-1))]
 }
 function draw(pt){
 const [x,y]=pt,[a,b]=start,d=+size.value;
 ctx.fillStyle=ctx.strokeStyle=mode==='Eraser'?'#ffffff':color;
 ctx.lineWidth=d;ctx.lineCap='round';
 if(mode==='Pencil'||mode==='Eraser'){
 const [px,py]=last,n=Math.max(1,Math.abs(x-px),Math.abs(y-py)),k=Math.floor(d/2);
 for(let i=0;i<=n;i++)ctx.fillRect(Math.round(px+(x-px)*i/n)-k,Math.round(py+(y-py)*i/n)-k,d,d)
 }else if(mode==='Spray'){
 for(let j=0;j<20;j++){const r=Math.random()*(d+5),a=Math.random()*2*Math.PI;ctx.fillRect(Math.round(x+r*Math.cos(a)),Math.round(y+r*Math.sin(a)),1,1)}
 }else{
 restore(before);ctx.beginPath();
 if(mode==='Rectangle')ctx.rect(a,b,x-a,y-b);
 if(mode==='Ellipse')ctx.ellipse((a+x)/2,(b+y)/2,Math.abs(x-a)/2,Math.abs(y-b)/2,0,0,Math.PI*2);
 if(mode==='Line'){ctx.moveTo(a,b);ctx.lineTo(x,y)}
 ctx.stroke()
 }
 last=pt
 }
 function begin(pt){
 if(start)return;
 if(mode==='Picker'){ink('#'+Array.from(ctx.getImageData(...pt,1,1).data.slice(0,3),v=>v.toString(16).padStart(2,'0')).join(''));return}
 before=frame();
 if(mode==='Fill'){flood(pt);checkpoint(before);return}
 start=last=pt;draw(pt)
 }
 // The keyboard cursor is separate from the bitmap, including exported PNGs.
 const cursor=el('span','paint-cursor');cursor.setAttribute('aria-hidden','true');
 const board=$('.board',pane);board.append(cursor);
 let pos=[W/2,H/2],drawing=false;
 canvas.setAttribute('aria-description','Arrows move. Shift moves ten pixels. Space starts or finishes a stroke.');
 function position(){
 const rect=canvas.getBoundingClientRect(),box=board.getBoundingClientRect();
 cursor.style.left=(rect.left-box.left-board.clientLeft+(pos[0]+.5)*rect.width/W)+'px';
 cursor.style.top=(rect.top-box.top-board.clientTop+(pos[1]+.5)*rect.height/H)+'px';
 tip.textContent=mode+' · '+pos.join(', ')+' · Space to '+(drawing?'finish':'draw')
 }
 canvas.onfocus=w.guard(()=>{cursor.hidden=false;position()});
 canvas.onblur=w.guard(()=>{cursor.hidden=true;if(drawing){checkpoint(before);start=null;drawing=false}select(mode)});
 cursor.hidden=true;
 const observer=new ResizeObserver(w.guard(()=>{if(!cursor.hidden)position()}));
 observer.observe(canvas);w.cleanup=()=>observer.disconnect();
 canvas.onkeydown=w.guard(e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||start&&!drawing)return;
 const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
 if(!delta&&e.key!==' ')return;
 e.preventDefault();cursor.hidden=false;
 if(delta){
 pos=pos.map((v,i)=>bound(v+delta[i]*(e.shiftKey?10:1),(i?H:W)-1));
 if(drawing)draw(pos)
 }else if(!e.repeat){
 if(drawing){checkpoint(before);start=null}else begin(pos);
 drawing=!!start
 }
 position()
 });
 canvas.onpointerdown=w.guard(e=>{
 if(start||e.button!==0)return;
 canvas.focus({preventScroll:true});cursor.hidden=true;select(mode);
 begin(point(e));if(start)canvas.setPointerCapture(e.pointerId)
 });
 canvas.onpointermove=w.guard(e=>{if(start&&canvas.hasPointerCapture(e.pointerId))draw(point(e))});
 canvas.onpointerup=w.guard(e=>{if(start&&canvas.hasPointerCapture(e.pointerId)){draw(point(e));checkpoint(before);start=null}});
 canvas.onlostpointercapture=w.guard(()=>{if(start){restore(before);start=null}});
 root.addEventListener('keydown',w.guard(e=>{if(!root.hidden&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();(e.shiftKey?redo:undo).click()}}))
}
