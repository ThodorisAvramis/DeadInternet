function xpDesktop(root,w){
 const pane=el('div','luna');
 const screen=el('div','xpdesk'),bar=el('div','xpbar'),icons=el('div','xpic');
 const tray=el('div','xpstart'),child=el('div','child');
 screen.append(icons,child,tray);pane.append(screen,bar);root.append(pane);
 let note='To do:\n- Finish the science project\n- Pick a new desktop background\n- Meet Alex on MSN at 6';
 const start=button(icon('xp',25)+' start',()=>{tray.hidden=!tray.hidden;start.setAttribute('aria-expanded',String(!tray.hidden));if(!tray.hidden)$('button',tray).focus()},'luna-start');
 const task=button('',()=>{child.hidden=!child.hidden;task.setAttribute('aria-pressed',String(!child.hidden))},'lunatask');
 function update(){clockXP.textContent=$('#clock').textContent}
 const clockXP=el('span','xptime');update();let timer=setInterval(w.guard(update),5000);w.cleanup=()=>clearInterval(timer);
 bar.append(start,task,clockXP);tray.hidden=child.hidden=task.hidden=true;
 start.setAttribute('aria-expanded','false');
 child.setAttribute('role','dialog');child.tabIndex=-1;
 tray.onkeydown=w.guard(e=>{if(e.key==='Escape'){e.preventDefault();hideStart();start.focus()}});
 tray.innerHTML='<strong>'+icon('ghost',30)+' Guest</strong><div></div>';
 function hideStart(){tray.hidden=true;start.setAttribute('aria-expanded','false')}
 pane.addEventListener('pointerdown',e=>{if(!tray.contains(e.target)&&!start.contains(e.target))hideStart()});
 function close(){child.hidden=task.hidden=true;child.replaceChildren();if(active===w)start.focus()}
 function file(name,id,run){return button(icon(id,32)+name,run,'file')}
 function open(name){
 hideStart();child.hidden=task.hidden=false;task.textContent=name;task.setAttribute('aria-pressed','true');
 const cap=el('div','xpcap'),view=el('div','xpview');
 const min=button('−',()=>task.click()),exit=button('×',close);
 tooltip(min,'Minimize '+name);tooltip(exit,'Close '+name);
 cap.append(el('strong','',name),min,exit);child.replaceChildren(cap,view);child.setAttribute('aria-label',name);child.focus();
 if(name==='My Computer'){
 view.innerHTML='<b>Hard Disk Drives</b>';
 view.append(file('Local Disk (C:)','computer',()=>open('Local Disk (C:)')));
 }else if(name==='Local Disk (C:)'){
 view.innerHTML='<b>Files stored on this computer</b>';
 view.append(file('My Documents','museum',()=>open('My Documents')),file('Windows','museum',()=>open('Windows')))
 }else if(name==='Windows'){
 view.append(file('Back to C:','computer',()=>open('Local Disk (C:)')),file('Read Me.txt','readme',()=>open('Read Me.txt')))
 }else if(name==='Read Me.txt'){
 view.textContent='Welcome to the family computer! All folders in this exhibit are simulated. Try opening the note under My Documents.'
 }else if(name==='My Documents'){
 view.append(file('My Computer','computer',()=>open('My Computer')),file('To do.txt','readme',()=>open('Notepad')),file('My Pictures','museum',()=>open('My Pictures')))
 }else if(name==='Notepad'){
 const area=el('textarea');area.placeholder='A fresh sheet. What is on your to-do list?';area.value=note;area.setAttribute('aria-label','Note');area.oninput=w.guard(()=>note=area.value);
 view.append(area,el('small','','Changes last until you close Windows XP.'));area.focus()
 }else if(name==='My Pictures'){
 view.innerHTML='<b>Choose a desktop background</b>';
 for(let [i,label] of ['Green hills','Moon lake','Afterglow'].entries()){
 view.append(button(label,()=>{screen.style.backgroundImage=i?'url('+picture(i===1?1:0)+')':'';close()},'up'))
 }
 }else view.textContent='Nothing in here. Try My Documents.'
 }
 w.receive=w.guard(url=>{close();hideStart();screen.style.backgroundImage='url('+url+')'});
 const apps=[['My Computer','computer'],['My Documents','museum'],['Recycle Bin','bin'],['Internet Explorer','ie'],['Notepad','readme'],['MSN Messenger','msn'],['My Pictures','display'],['Paint','paint']];
 for(const [name,id] of apps){
 const run=()=>{hideStart();if(['msn','ie','paint'].includes(id))launch(id);else open(name)};
 if(['computer','museum','bin','ie'].includes(id))icons.append(button(icon(id,38)+name,run,'xpicon'));
 $('div',tray).append(file(name,id,run))
 }
}
function picture(i){const c=document.createElement('canvas');landscape(c,i);return c.toDataURL()}
