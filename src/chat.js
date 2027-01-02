function chat(root,w,e){
 const skype=e.id==='skype';
 const people=skype?[
 ['Sam Rivera','Online','Hey! Is your headset working?','Ready when you are. Give me a call!'],
 ['Eleni K.','Online','The flight landed! Athens is beautiful.','I’ll send you some pictures after dinner.'],
 ['Mika','Away','Studying, be back at 8.','']
 ]:[
 ['Alex :)','Online','heyyy! just got home from school.','lol did u finish the homework yet?'],
 ['xX.star.Xx','Online','check out my new display name!!','brb, burning a CD for the bus ride'],
 ['Nico','Away','gone to get pizza :P','']
 ];
 let selected=0,callTimer=null,replyTimers=[];
 let alias='Guest';
 const drafts=['','',''];
 const logs=people.map(p=>[[p[0],p[2]]]);
 const pane=el('div','chat '+(skype?'blue':'live'));
 pane.innerHTML='<aside><div class="mycard">'+icon(e.id,42)+'<div><b>Guest</b><select aria-label="My status"><option>Online</option><option>Away</option><option>Busy</option><option>Invisible</option></select></div></div><b class="group">'+(skype?'Contacts':'Friends (2/3)')+'</b><div class="people"></div></aside><div class="talk"><div class="peer"></div><div class="log" role="log" aria-live="polite"></div><form><div class="tools"></div><div class="compose"><input aria-label="Message" maxlength="400" autocomplete="off" placeholder="Type a message"><button class="send">Send</button></div></form></div>';
 root.append(pane);
 const list=$('.people',pane),peer=$('.peer',pane),log=$('.log',pane),input=$('input',pane),tools=$('.tools',pane);
 if(!skype){
 const name=$('.mycard b',pane),card=$('.mycard',pane),image=$('img',card);
 const edit=button('Edit',()=>{
 if($('.msnedit',pane))return;
 const form=el('form','msnedit','<h3>My display settings</h3><label>Display name<input maxlength="30" aria-label="Display name"></label><label>Personal message<input maxlength="64" aria-label="Personal message" placeholder="What’s on your mind?"></label><div class="portraits"></div><div class="msnactions"><button class="up">Save</button></div>');
 const inputs=form.querySelectorAll('input');inputs[0].value=alias;inputs[1].value=tag.textContent;
 let next=image.src;
 for(let id of ['msn','ghost','geo','amp','paint']){
 const b=button(icon(id,32),()=>{next=sprite(id);mark()},'up');tooltip(b,'Picture: '+id);b.type='button';$('.portraits',form).append(b)
 }
 function mark(){form.querySelectorAll('.portraits button').forEach(b=>b.setAttribute('aria-pressed',String($('img',b).src===next)))}
 const cancel=button('Cancel',()=>{form.remove();edit.focus()});cancel.type='button';$('.msnactions',form).append(cancel);
 form.onsubmit=w.guard(event=>{event.preventDefault();alias=inputs[0].value.trim()||'Guest';name.textContent=alias;tag.textContent=inputs[1].value.trim();image.src=next;form.remove();render();edit.focus()});
 mark();pane.append(form);inputs[0].focus()
 },'editmsn');
 const tag=el('div','msntag');card.append(edit,tag);
 w.receive=w.guard(url=>{$('.msnedit',pane)?.remove();image.src=url});
 }
 function avatar(i){return '<span class="avatar a'+i+'">'+people[i][0][0]+'</span>'}
 function render(){
 log.replaceChildren();
 for(const [name,text] of logs[selected]){
 const row=el('div',name==='You'?'mine':'');
 if(name)row.append(el('b','',esc(name==='You'&&!skype?alias:name)+(skype?'':' says:')));
 row.append(el('div',name?'':'system',esc(text)));log.append(row)
 }
 log.scrollTop=log.scrollHeight
 }
 function add(i,name,msg){
 logs[i].push([name,msg]);if(i===selected)render();else list.children[i].classList.add('unread')
 }
 function choose(i){
 drafts[selected]=input.value;
 selected=i;
 [...list.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
 list.children[i].classList.remove('unread');
 peer.innerHTML=avatar(i)+'<div><strong>'+esc(people[i][0])+'</strong><small>'+people[i][1]+'</small></div>';
 if(skype)peer.append(button('Call',call,'phone'));
 input.value=drafts[i];input.placeholder=people[i][1]==='Away'?'Leave a message':skype?'Say hi or try a call':'Say hi or send a nudge';render()
 }
 people.forEach(([name,status],i)=>list.append(button('<i class="'+status+'"></i>'+esc(name),()=>choose(i),'contact')));
 function stop(){clearInterval(callTimer);$('.call',pane)?.remove();$('.talk',pane).inert=false;$('aside',pane).inert=false;if(active===w)$('.peer .phone',pane)?.focus()}
 function call(){
 const panel=el('div','call');
 let muted=false;
 function ring(...args){if(!muted)tone(...args)}
 const started=Date.now();
 panel.innerHTML=avatar(selected)+'<h2>'+esc(people[selected][0])+'</h2><p aria-live="polite">Calling…</p><small>Simulation only · No microphone access</small>';
 const end=button('End call',()=>{
 const seconds=Math.max(0,Math.floor((Date.now()-started)/1000)-3);
 stop();ring(290);add(selected,'',seconds?'Call ended · '+seconds+'s':'Call cancelled')
 },'hang');
 const mute=button('Mute',()=>{muted=!muted;mute.textContent=muted?'Unmute':'Mute';mute.setAttribute('aria-pressed',String(muted))},'phone');
 mute.setAttribute('aria-pressed','false');panel.append(el('div','actions'));$('.actions',panel).append(mute,end);
 $('.talk',pane).inert=true;$('aside',pane).inert=true;pane.append(panel);end.focus();ring(460,.34);
 callTimer=setInterval(w.guard(()=>{
 let t=Math.floor((Date.now()-started)/1000);
 if(t<3){ring(460,.34);return}
 if(people[selected][1]==='Away'){stop();add(selected,'','No answer. Please try again later.');return}
 if(t===3)ring(650);t-=3;
 $('p',panel).textContent='Connected · '+Math.floor(t/60)+':'+String(t%60).padStart(2,'0')
 }),1000)
 }
 if(!skype){
 const nudge=button('Nudge',()=>{
 add(selected,'','You sent a nudge!');tone(350,.14);
 const i=selected;
 if(i!==2)replyTimers.push(setTimeout(w.guard(()=>add(i,people[i][0],'hey! I’m right here :D')),650));
 if(!reduced.matches)
 w.node.animate([0,-6,6,-5,5,-4,4,0].map(x=>({transform:'translateX('+x+'px)'})),{duration:340})
 },'up');nudge.type='button';tools.append(nudge)
 }
 for(let face of [':)',':D','<3']){
 const b=button(face,()=>{if(input.value.length+face.length>input.maxLength)return;input.setRangeText(face,input.selectionStart,input.selectionEnd,'end');input.focus()},'face');
 b.type='button';tooltip(b,'Insert '+face);tools.append(b)
 }
 $('form',pane).onsubmit=w.guard(event=>{
 event.preventDefault();let msg=input.value.trim();if(!msg){input.focus();return notify(skype?'Type a message or try a call.':'Type something first, or send a nudge!')}
 const i=selected;add(i,'You',msg);input.value='';input.focus();tone(700);
 if(people[i][3]){
 const answer=logs[i].filter(r=>r[0]==='You').length===1?people[i][3]:[':)','haha','hang on a sec!'][logs[i].length%3];
 replyTimers.push(setTimeout(w.guard(()=>{add(i,people[i][0],answer);if(!w.node.hidden)tone(810)}),750))
 }
 });
 w.cleanup=()=>{clearInterval(callTimer);replyTimers.forEach(clearTimeout)};
 choose(0)
}
