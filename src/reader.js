function reader(root,w){
 const feeds=['The Daily Dial-Up','Pixel Café','Luna’s Space Page'];
 // A fictional morning inbox. Every link opens another exhibit locally.
 const articles=[
 [0,'How to carry your desktop in a pencil case','I bought a 1 GB USB stick this morning. It now holds a portable browser, my bookmarks and every text file I have written since 2003. The cap was missing by lunch.','ie','Visit the web directory'],
 [1,'Draw a tiny buddy icon','Start with a black pencil, make two dots for eyes and give the rest of the face a single bright color. Hit Use in app to try your artwork on MSN.','paint','Make a picture'],
 [2,'The moon through a bedroom window','I held a borrowed camera up to my telescope last night. After forty photos of pure black, I finally got a sharp shot. Just in time for the battery to die.','ie','Open Luna’s page','stars.test'],
 [1,'Skin swap Friday','There are three rules in our Winamp skin club. Keep the buttons readable. Make the volume slider easy to grab. Never use fewer than two shades of purple.','amp','Try a skin'],
 [0,'When a nudge shakes the whole screen','I left my speakers on overnight and an old classmate found my screen name. At 2 a.m. I learned that apparently we have a reunion on Saturday.','msn','Send a nudge'],
 [2,'An address on the web','The best part of a homepage is the first visitor. Mine was my brother, in the next room. I put a counter on the page and watched him refresh it nine times.','geo','Make your own homepage'],
 [1,'Top eight emergency','Two friends have noticed that they are swapping places every week. I am considering arranging everyone alphabetically. Would that be worse?','space','Reorder your Top 8'],
 [0,'A computer for the spare room','Reinstalled Windows, got the scanner working, and wrote a to-do list in Notepad. The last item was to find the driver CD. It was still in the tray.','xp','Open Windows XP'],
 [2,'Postcards from the night bus','The city lights look like a second sky reflected in the lake. I drew four different versions on the ride home, one for each season.','display','Choose a wallpaper']
 ].map(([feed,title,body,id,action,url],i)=>({feed,title,body,id,action,url,i,star:false,read:false}));
 const pane=el('div','reader');
 pane.innerHTML='<header><b><span>G</span><span>o</span><span>o</span><span>g</span><span>l</span><span>e</span> Reader</b><input type="search" aria-label="Search articles" placeholder="Search articles"></header><div class="feedpage"><nav></nav><section><div class="feedhead"></div><div class="articles"></div></section></div><footer>J / K · Next / previous &nbsp; S · Star &nbsp; M · Read / unread</footer>';
 root.append(pane);
 const nav=$('nav',pane),feed=$('.articles',pane),search=$('input',pane),head=$('.feedhead',pane);
 let scope='All items',current=null,unread=false;
 function matches(){
 const q=search.value.toLowerCase().trim();
 return articles.filter(p=>(!unread||!p.read||p===current)&&(scope==='All items'||(scope==='Starred items'?p.star:scope===feeds[p.feed]))&&
 (p.title+' '+p.body+' '+feeds[p.feed]).toLowerCase().includes(q))
 }
 function toggleStar(p){p.star=!p.star;if(!p.star&&scope==='Starred items')current=null;render()}
 function select(p){current=p;p.read=true;render(true)}
 function render(scroll=false){
 const list=matches();
 const focused=document.activeElement,scopeIndex=[...nav.children].indexOf(focused);
 const article=focused.closest('.article')?.entry;
 const focusClass=focused.classList.contains('star')?'.star':'.story';
 const control=[...head.children].indexOf(focused);
 nav.replaceChildren();
 for(const label of ['All items','Starred items',...feeds]){
 const n=articles.filter(p=>label==='Starred items'?p.star:!p.read&&(label==='All items'||feeds[p.feed]===label)).length;
 const b=button('<span>'+label+'</span><b>'+n+'</b>',()=>{scope=label;current=null;feed.scrollTop=0;render()},'sub');
 b.setAttribute('aria-pressed',String(label===scope));nav.append(b)
 }
 const only=button(unread?'Show all':'Unread only',()=>{unread=!unread;current=null;render()},'feedbtn');
 const mark=button('Mark all as read',()=>{list.forEach(p=>p.read=true);current=null;render()},'feedbtn');
 mark.disabled=!list.some(p=>!p.read);
 head.replaceChildren(el('b','',list.length+' items'),only,mark);
 const top=feed.scrollTop;
 feed.replaceChildren();
 if(!list.length)feed.append(el('p','noitems',search.value?'No hits. Try a shorter search.':unread?'You’re all caught up.':'Star an article to save it here.'));
 for(const p of list){
 const item=el('article','article'+(p.read?' read':'')+(current===p?' selected':''));
 item.entry=p;
 const row=el('div','headline'),star=button(p.star?'★':'☆',()=>toggleStar(p),'star');
 star.setAttribute('aria-pressed',String(p.star));tooltip(star,p.star?'Unstar article':'Star article');
 const title=button('<span>'+p.title+'</span><small>'+feeds[p.feed]+' · Jun '+(14-Math.floor(p.i/2))+'</small>',()=>{if(current===p){current=null;render()}else select(p)},'story');
 title.setAttribute('aria-expanded',String(p===current));row.append(star,title);item.append(row);
 if(p===current){
 const detail=el('div','entry','<p>'+p.body+'</p>');
 detail.append(button(p.action,()=>{const target=launch(p.id);if(p.url)target.go?.(p.url)},'entrylink'),
 button(p.read?'Mark unread':'Mark read',()=>{p.read=!p.read;render()},'feedbtn'));
 item.append(detail)
 }
 feed.append(item)
 }
 feed.scrollTop=top;
 const target=$('.selected',feed);
 if(scroll&&target)target.scrollIntoView({block:'nearest'});
 const focus=scroll?target?.querySelector('.story'):scopeIndex>=0?nav.children[scopeIndex]:
 control>=0?head.children[control]:article?[...feed.children].find(n=>n.entry===article)?.querySelector(focusClass):null;
 if(focus&&!focus.disabled)focus.focus({preventScroll:true});
 else if(article||control>=0)only.focus({preventScroll:true})
 }
 search.oninput=w.guard(()=>{current=null;render()});
 function keyboard(e){
 if(active!==w||menuAnchor||root.hidden||e.target===search||(!w.node.contains(e.target)&&e.target!==document.body)||e.altKey||e.ctrlKey||e.metaKey)return;
 const key=e.key.toLowerCase(),list=matches();
 if(!list.length||!'jksm'.includes(key)||key.length!==1)return;
 e.preventDefault();const i=list.indexOf(current);
 if(key==='s'&&i>=0)toggleStar(current);
 else if(key==='m'&&i>=0){current.read=!current.read;render()}
 else if(key==='j'||key==='k')select(list[i<0?0:bound(i+(key==='j'?1:-1),list.length-1)])
 }
 const onKey=w.guard(keyboard);document.addEventListener('keydown',onKey);w.cleanup=()=>document.removeEventListener('keydown',onKey);
 render()
}
