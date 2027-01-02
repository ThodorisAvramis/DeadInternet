// The editor and the local IE directory share one homepage until the tab closes.
const homepage={
 name:'The Midnight Modem',zone:'SiliconValley',theme:'night',
 intro:'Welcome to my very first homepage! I love building PCs, collecting desktop themes and staying up late to watch the stars.',
 fan:'Best viewed at 800 × 600',pic:'',visits:0,construction:true
};
function pageHTML(){
 const h=homepage;
 return '<div class="homestead '+h.theme+'"><small>GeoCities / '+esc(h.zone)+' / 4281</small><h2>★ '+esc(h.name.trim()||'My first homepage')+' ★</h2><hr>'+
 (h.pic?'<img class="myart" alt="My Paint artwork" src="'+h.pic+'">':icon('computer',76))+
 '<p>'+esc(h.intro.trim()||'Still building this little corner of the web.')+'</p>'+(h.construction?'<b class="works">UNDER CONSTRUCTION</b>':'')+
 '<p>'+esc(h.fan.trim()||'Thanks for visiting!')+'</p><div class="counter">Visitor <code>'+String(h.visits).padStart(6,'0')+'</code></div></div>'
}
function geoCities(root,w){
 const pane=el('div','geocities');root.append(pane);
 const bar=el('div','geohead',icon('geo',32)+'<b>GeoCities</b> PageBuilder');
 const editor=el('div','geoedit'),preview=el('div','geopreview');
 pane.append(bar,editor,preview);
 function update(){preview.innerHTML=pageHTML()}
 function field(label,key,type,values){
 const row=el('label','',label);
 const input=el(type);
 input.setAttribute('aria-label',label);
 if(values)for(let [value,text] of values)input.add(new Option(text,value));
 input.maxLength=type==='textarea'?250:44;input.value=homepage[key];
 input.oninput=w.guard(()=>{homepage[key]=input.value;update()});
 row.append(input);editor.append(row)
 }
 field('Page title','name','input');
 field('Neighborhood','zone','select',['SiliconValley','Hollywood','Area51','Athens','SunsetStrip','Tokyo'].map(s=>[s,s]));
 field('Welcome message','intro','textarea');field('Footer','fan','input');
 field('Theme','theme','select',[['night','Starfield'],['candy','Candy stripes'],['sea','Aqua tiles'],['paper','Notebook']]);
 const check=el('label','check','<input type="checkbox"> Under construction');editor.append(check);
 const toggle=$('input',check);toggle.checked=homepage.construction;toggle.onchange=w.guard(()=>{homepage.construction=toggle.checked;update()});
 const tools=el('div','geotools');editor.append(tools);
 function actions(){
 tools.replaceChildren(button('Draw in Paint',()=>launch('paint').target?.('geo')));
 if(homepage.pic)tools.append(button('Remove picture',()=>{homepage.pic='';update();actions()}))
 }
 w.receive=w.guard(url=>{homepage.pic=url;update();actions()});
 actions();bar.append(button('Visit in IE',()=>launch('ie').go?.('geocities.test')));
 editor.append(el('small','','Changes stay in this tab. Visit in IE to see your page.'));update()
}
function myspace(root,w){
 const pane=el('div','myspace');
 root.append(pane);
 const head=el('div','spacehead','<b>myspace.com</b><span>a place for friends</span>');
 const layout=el('div','profile'),side=el('div','bio'),main=el('div','blurbs');
 pane.append(head,layout);layout.append(side,main);
 const me={name:'pixel_kid',mood:'online & avoiding homework',about:'I make mixtapes, change my profile every weekend and take photos of clouds from the bus.',likes:'Skateboarding, bad horror movies and loud guitars.',theme:'blue',pic:''};
 const friends=['Luna','Alex','Maya','Nico','Sam','Eli','Theo','Iris'];
 const messages=[['Luna','Your new layout is so good!! See you on Friday?'],['Alex','I made the Top 8!']];
 let first=-1;
 const edit=button('Edit profile',settingsPage);
 head.append(edit);
 function settingsPage(){
 if(edit.textContent==='Back to profile'){show();return}
 edit.textContent='Back to profile';layout.hidden=true;
 const form=el('form','editspace','<h3>Edit your profile</h3>');
 for(let [key,label] of [['name','Display name'],['mood','Mood'],['about','About me'],['likes','Interests'],['theme','Layout']]){
 const row=el('label','',label);
 const field=el(key==='theme'?'select':['about','likes'].includes(key)?'textarea':'input');
 if(key==='theme')for(const [id,title] of [['blue','Classic blue'],['scene','Neon hearts'],['skies','Midnight sky']])field.add(new Option(title,id));
 field.value=me[key];field.name=key;field.setAttribute('aria-label',label);field.maxLength=key==='name'?25:200;row.append(field);form.append(row)
 }
 form.append(el('button','','Save profile'));
 form.onsubmit=w.guard(e=>{e.preventDefault();for(const [key,value] of new FormData(form))me[key]=value.trim();me.name||='Guest';show()});
 pane.append(form);$('input',form).focus()
 }
 function show(){
 $('.editspace',pane)?.remove();edit.textContent='Edit profile';layout.hidden=false;
 pane.dataset.theme=me.theme;side.innerHTML='<h2>'+esc(me.name)+'</h2><div class="portrait">'+(me.pic?'<img src="'+me.pic+'" alt="Profile artwork">':icon('ghost',92))+'</div><p>“'+esc(me.mood||'BRB')+'”</p><b class="online">● Online Now!</b><div class="paintlink"></div><h3>Interests</h3><p>'+esc(me.likes||'Ask me on MSN!')+'</p>';
 $('.paintlink',side).append(button('Draw profile picture',()=>launch('paint').target?.('space')));
 main.innerHTML='<section><h3>Blurbs</h3><strong>About me</strong><p>'+esc(me.about||'Still working on my blurb. Check out my Top 8!')+'</p><h3>Top 8 friends</h3><p class="swapnote"></p><div class="top8"></div><h3>Friends Comments</h3><form><input aria-label="Profile comment" maxlength="160" placeholder="Leave a comment" required><button>Post</button></form><div class="comments"></div></section>';
 function top8(){
 const grid=$('.top8',main);grid.replaceChildren();
 $('.swapnote',main).textContent=first<0?'Pick two friends to swap their places.':'Swap '+friends[first]+' with another friend.';
 friends.forEach((name,i)=>{
 const b=button(name+'<span class="avatar a'+(name.charCodeAt(1)%4)+'">'+name[0]+'</span>',()=>{
 if(first<0)first=i;else{[friends[first],friends[i]]=[friends[i],friends[first]];first=-1}
 top8();grid.children[i].focus({preventScroll:true})
 },'friend');b.setAttribute('aria-pressed',String(first===i));grid.append(b)
 })
 }
 const comments=$('.comments',main);
 function list(){comments.replaceChildren(...messages.map(([name,t])=>el('p','','<b>'+esc(name)+'</b> '+esc(t))))}
 $('form',main).onsubmit=w.guard(e=>{e.preventDefault();const input=$('input',main);if(input.value.trim())messages.unshift([me.name,input.value.trim()]);input.value='';list();comments.firstElementChild?.scrollIntoView({block:'nearest'})});
 top8();list()
 }
 w.receive=w.guard(url=>{me.pic=url;if(!layout.hidden)show();else notify('Save your profile to view the new picture.')});
 show()
}
