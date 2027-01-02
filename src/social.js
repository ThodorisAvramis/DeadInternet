function social(root,w){
 const pane=el('div','gplus');root.append(pane);
 const nav=el('nav','','<b>Google<span>+</span></b>'),stream=el('div','stream');pane.append(nav,stream);
 const users=['Guest','Maya R.','Theo K.','Oliver P.'];
 const bios=['Visiting the museum','Weekend photographer','Learning Linux','Collecting old computers'];
 const circles=[{name:'Friends',members:[1,3]},{name:'Classmates',members:[2]}];
 const posts=[
 {user:1,msg:'Stayed up all night for this view. Worth it!',photo:1,n:18},
 {user:2,msg:'Just installed Linux on the old family laptop. It lives again!',n:6},
 {user:3,msg:'Anyone else still using a CRT monitor?',n:3}
 ];
 let filter=-1;
 function avatar(i){return '<span class="avatar a'+i+'">'+users[i][0]+'</span>'}
 function page(label){
 [...nav.querySelectorAll('button')].forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===label)));
 stream.replaceChildren();stream.scrollTop=0
 }
 function card(p){
 const box=el('article','post');
 const name=button(avatar(p.user)+users[p.user],()=>profile(p.user),'person');
 box.append(name,el('small','',esc(p.to??'Public')),el('p','',esc(p.msg)));
 if(p.photo!==undefined){const c=el('canvas');landscape(c,p.photo);box.append(c)}
 const plus=button('',()=>{p.liked=!p.liked;update()},'like');
 function update(){plus.textContent='+1  ·  '+(p.n+Number(!!p.liked));plus.setAttribute('aria-pressed',String(!!p.liked))}
 update();box.append(plus);stream.append(box)
 }
 function options(first){return '<option value="-1">'+first+'</option>'+circles.map((c,i)=>'<option value="'+i+'">'+esc(c.name)+'</option>').join('')}
 function home(){
 page('Home');
 const form=el('form','post','<textarea aria-label="New post" required maxlength="480" placeholder="Share what’s new…"></textarea><div><select aria-label="Share with">'+options('Public')+'</select><button class="share">Share</button></div>');
 const pick=el('select');pick.setAttribute('aria-label','Filter stream');pick.innerHTML=options('All circles');pick.value=String(filter);
 pick.onchange=w.guard(()=>{filter=Number(pick.value);home();$('select',stream).focus()});
 form.onsubmit=w.guard(event=>{
 event.preventDefault();const msg=$('textarea',form).value.trim();
 if(!msg)return notify('Give your circles something to read.');
 const target=Number($('select',form).value);
 posts.unshift({user:0,msg,to:circles[target]?.name??'Public',target,n:0});filter=-1;home();$('textarea',stream).focus()
 });
 stream.append(pick,form);
 const shown=posts.filter(p=>filter===-1||circles[filter].members.includes(p.user)||p.target===filter);
 if(!shown.length)stream.append(el('p','','Quiet in this circle. Add a friend or share the first post.'));
 shown.forEach(card)
 }
 function membership(box,i){
 for(const c of circles){
 const label=el('label','check','<input type="checkbox"> '+esc(c.name));
 const input=$('input',label);input.checked=c.members.includes(i);
 input.onchange=w.guard(()=>{if(input.checked)c.members.push(i);else c.members=c.members.filter(v=>v!==i)});
 box.append(label)
 }
 }
 function edit(){
 page('Circles');
 const form=el('form','circleform','<input maxlength="24" required aria-label="Circle name" placeholder="New circle"><button class="share">Create</button>');
 form.onsubmit=w.guard(event=>{
 event.preventDefault();const name=$('input',form).value.trim();if(!name)return;
 if(circles.some(c=>c.name.toLowerCase()===name.toLowerCase()))return notify('This circle already exists.');
 circles.push({name,members:[]});edit();$('.circleform input',stream).focus();notify('Circle created.')
 });
 stream.append(form,el('p','','Choose who belongs in each circle.'));
 for(let i=1;i<users.length;i++){
 const box=el('div','post memberships');box.append(button(avatar(i)+users[i],()=>profile(i),'person'));membership(box,i);stream.append(box)
 }
 }
 function profile(i){
 page('Profile');
 const box=el('div','post memberships');box.append(el('h3','',avatar(i)+users[i]),el('p','',bios[i]));
 if(i)membership(box,i);
 stream.append(box);const list=posts.filter(p=>p.user===i);
 if(!list.length)stream.append(el('p','','Your shared posts will appear here.'));
 list.forEach(card)
 }
 for(let [label,fn] of [['Home',()=>{filter=-1;home()}],['Circles',edit],['Profile',()=>profile(0)]])nav.append(button(label,fn,'gbutton'));
 home()
}
