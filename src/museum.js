function progress(){
 const n=settings.visited.length,total=exhibits.length;
 document.querySelectorAll('.progress').forEach(p=>{p.innerHTML='<span>'+n+' of '+total+' explored</span><i>'+exhibits.map((e,i)=>'<b class="'+(i<n?'filled':'')+'"></b>').join('')+'</i>'});
 document.querySelectorAll('[data-app]').forEach(b=>{
 const seen=settings.visited.includes(b.dataset.app);
 b.classList.toggle('seen',seen);
 b.setAttribute('aria-description',seen?'Visited':'Not yet visited')
 })
}
function museum(w){
 const m=w.body;
 const bar=el('div','menubar');m.append(bar);
 const panel=el('div','inset catalogue');
 panel.innerHTML='<div class="banner"><canvas aria-hidden="true"></canvas><div class="hero">'+icon('ghost',96)+'<div><h1>'+logo()+'</h1><p>An interactive museum of the early internet.</p></div></div></div><div class="shelf"><div class="shelf-head"><h2>Exhibits</h2><i></i><div class="views"></div></div><div class="collection"></div></div>';
 m.append(panel,el('footer','status','<span>'+exhibits.length+' exhibits</span><div class="progress"></div>'));
 landscape($('canvas',panel),0,true);
 const collection=$('.collection',m);
 function view(list,persist=true){
 collection.classList.toggle('list',list);
 [...$('.views',m).children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===Number(list))));
 if(persist){settings.list=list;save()}
 }
 for(let list of [false,true]){
 const b=button('<i class="'+(list?'rows':'tiles')+'"></i>',()=>view(list));
 tooltip(b,list?'List view':'Icon view');$('.views',m).append(b)
 }
 const items=[
 ['File',[['Surprise me',surprise],['Time machine',()=>launch('timeline')],['Minimize',()=>minimize(w)],['Close',()=>closeWin(w)]]],
 ['View',[['Large icons',()=>view(false)],['List',()=>view(true)],null,['Wallpapers',()=>launch('display')]]],
 ['Help',[['Read Me',()=>launch('readme')],['About DeadInternet',()=>launch('about')]]]
 ];
 for(let [name,opts] of items){
 const b=button(name,()=>menu(b,opts),'menuitem');b.setAttribute('aria-expanded','false');bar.append(b)
 }
 for(let e of exhibits){
 const b=button(icon(e.id,72)+'<span>'+e.name+'</span><small>'+e.years+'</small>',()=>launch(e.id),'tile');
 b.dataset.app=e.id;tooltip(b,'Open '+e.name);collection.append(b)
 }
 view(settings.list??(innerWidth<=500),false);progress()
}
// Scope failures and cleanup to the exhibit that owns the callback.
function mountExhibit(w,e,mode){
 const token={};w.instance=token;
 function fail(error){
 if(w.instance!==token||!w.node.isConnected)return;
 w.instance=null;console.error(e.name,error);dispose(w);
 w.guard=null;w.receive=w.target=w.go=null;
 const page=el('div','paper failure','<h2 role="alert">This window stopped responding.</h2><p>The rest of the museum is still open. Try starting '+esc(e.name)+' again.</p>');
 const retry=button('Try again',()=>{w.body.replaceChildren();mountExhibit(w,e,'experience');if(w.instance)w.node.focus()});
 page.append(retry,button('Back to Museum',()=>{closeWin(w);launch('museum')}));
 w.body.replaceChildren(page);w.switch=()=>{};
 if(w===active)retry.focus()
 }
 w.guard=fn=>(...args)=>{
 if(w.instance!==token)return;
 try{
 const result=fn(...args);
 return result?.then?Promise.resolve(result).catch(fail):result
 }catch(error){fail(error)}
 };
 w.guard(exhibitWindow)(w,e,mode)
}
function exhibitWindow(w,e,mode){
 const tabs=el('div','tabs');
 const exp=el('div','experience'),history=el('article','history');
 history.innerHTML='<div class="intro">'+icon(e.id,60)+'<div><h2>'+e.name+'</h2>'+e.maker+' · '+e.years+'</div></div><h3>'+e.tag+'</h3><p>'+e.story+'</p><p>'+e.detail+'</p><h3>What happened?</h3><p>'+e.end+'</p><h3>Further reading</h3>'+e.links.map(([t,url])=>'<p><a rel="noopener noreferrer" href="'+url+'" target="_blank">'+t+'</a></p>').join('');
 const a=button('Experience',()=>w.switch('experience'),'tab'),b=button('History',()=>w.switch('history'),'tab');
 tabs.append(a,b,el('span','stamp',e.era+' · Simulation'));
 w.body.append(tabs,exp,history);
 w.switch=w.guard(which=>{
 let hist=which==='history';exp.hidden=hist;history.hidden=!hist;
 a.setAttribute('aria-pressed',String(!hist));b.setAttribute('aria-pressed',String(hist));
 if(!hist&&!exp.hasChildNodes())experiences[e.id](exp,w,e);
 if(!w.instance)return;
 if(!settings.visited.includes(e.id)){settings.visited.push(e.id);save();progress()}
 });
 w.switch(mode);
}
function timeline(w){
 const doc=el('div','paper');
 doc.classList.add('machine');
 doc.innerHTML='<div class="dial"><div><h2>Time machine</h2><button class="up">All years</button></div><div><output>2005</output><input type="range" min="1994" max="2019" value="2005" aria-label="Explore a year"></div><p aria-live="polite"></p></div><div class="period"></div>';
 const slider=$('input',doc),reset=$('button',doc),year=$('output',doc),list=$('.period',doc);
 const sorted=exhibits.slice().sort((a,b)=>parseInt(a.years)-parseInt(b.years));
 function render(all){
 const now=+slider.value;
 selectedYear=now;yearButton();
 year.textContent=all?'All':String(now);
 reset.setAttribute('aria-pressed',String(all));
 const hits=sorted.filter(e=>all||(parseInt(e.years)<=now&&now<=Number(e.years.slice(-4))));
 $('p',doc).textContent=all?'Move the slider to explore one year. Select any exhibit for its history.':hits.length+' featured '+(hits.length===1?'era overlaps ':'eras overlap ')+now+'. Open an entry to see the version on display.';
 list.replaceChildren();
 for(const e of hits){
 const b=button(icon(e.id,38)+'<span>'+e.name+'</span><small>'+e.years+'</small>',()=>launch(e.id,'history'),'event');
 list.append(b)
 }
 doc.scrollTop=0
 }
 reset.onclick=()=>render(true);slider.oninput=()=>render(false);
 slider.onclick=()=>{if(reset.getAttribute('aria-pressed')==='true')render(false)};
 slider.value=selectedYear;
 w.jump=()=>{render(false);slider.focus()};
 render(true);w.body.append(doc)
}
function display(w){
 const doc=el('div','paper');
 doc.innerHTML='<h2>Wallpapers</h2><p>Choose a landscape for your desktop.</p><div class="swatches"></div>';
 palettes.forEach(([name],i)=>{
 const b=button('<canvas></canvas>'+name,()=>{
 settings.theme=i;paint();save();mark()
 });$('.swatches',doc).append(b);landscape($('canvas',b),i)
 });
 function mark(){[...$('.swatches',doc).children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===settings.theme)))}
 mark();const scan=el('label','check','<input type="checkbox"> CRT scanlines');
 $('input',scan).checked=settings.scan;$('input',scan).onchange=e=>{settings.scan=e.target.checked;paint();save()};doc.append(scan);w.body.append(doc);w.mark=mark
}
function readme(w){
 const doc=el('div','paper');
 doc.innerHTML='<h2>Welcome to DeadInternet</h2><p>Open an exhibit with a single click or tap. Try the controls in Experience, or choose History to see how each product came and went.</p><h3>Take a tour</h3><p>Click the taskbar year or open Time Machine from Start and move the slider from 1994 to 2019. Dates in the museum refer to the era or product described in each History tab.</p><p>Draw something in Paint Classic and use it in MSN. Create a GeoCities page and visit it in Internet Explorer. Play your own audio in Winamp while you read the morning feeds in Google Reader.</p><h3>Desktop shortcuts</h3><p>Drag a title bar to move a window. Drag the striped corner to resize it. Double-click the title bar to maximize. Press Esc to minimize. Use Start to reopen anything.</p><p>On small screens, windows fill the desktop. Use the taskbar to switch between them. In Paint, focus the canvas and use the arrows to move. Shift moves ten pixels. Space starts or finishes a stroke.</p><h3 id="about">About the museum</h3><p>DeadInternet OS 1.2 is an independent, unofficial museum. These illustrated simulations capture selected features. All contacts, profiles and messages are fictional. Calls use no microphone or camera.</p><p>Your preferences and explored exhibits stay in this browser. Chats and posts disappear when their exhibit closes. Shared artwork and your GeoCities page stay in memory until you reload. Your Winamp files never leave your device. The history links open external sources. Product names and marks belong to their owners.</p>';
 doc.append(button('Reset exploration progress',()=>{settings.visited=[];save();progress();notify('Exploration progress cleared.')}));
 w.body.append(doc);w.about=()=>{doc.scrollTop=$('#about',doc).offsetTop}
}
function about(w){
 const doc=el('div','paper about-museum');
 doc.innerHTML='<h2>About DeadInternet</h2><p><strong>The internet you remember is still here.</strong></p><p>We built this museum for the little things you remember doing. Send a nudge, change your desktop or draw a picture with the mouse. Each exhibit is an unofficial simulation with fictional people.</p><h3>What stays here?</h3><p>This browser remembers your settings, welcome tip and visited exhibits when storage is available. Chats and posts vanish when you close their windows. Shared drawings and your GeoCities page last until reload.</p><p>No accounts, analytics or tracking. Audio files stay on your device. Calls use no camera or microphone. History links open external websites.</p>';
 doc.append(button('Reset museum',confirmReset,'up danger'));
 w.body.append(doc)
}
function bin(w){
 const doc=el('div','paper');doc.innerHTML='<h2>Recycle Bin</h2><p>1 forgotten file</p>';
 doc.append(button(icon('readme',36)+' away-message.txt',()=>{doc.innerHTML='<h2>away-message.txt</h2><p>brb, mum needs the phone line</p><p>— Last seen online in 2004</p>';tone(840)},'event'));
 w.body.append(doc)
}
const utilities={
 about:['About / Reset museum',525,510,about],
 museum:['Museum Explorer',824,580,museum],
 timeline:['Time Machine',502,538,timeline],
 display:['Wallpapers',480,480,display],
 readme:['Read Me',530,490,readme],
 bin:['Recycle Bin',380,280,bin]
};
