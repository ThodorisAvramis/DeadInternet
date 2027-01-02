function browser(root,w){
 const pane=el('div','browser');
 pane.innerHTML='<nav></nav><form><label>Address</label><input aria-label="Address" placeholder="Try home.test" autocomplete="off" spellcheck="false"><button>Go</button></form><div class="web"></div><div class="iefoot">Done · Local archive only</div>';root.append(pane);
 const web=$('.web',pane),field=$('input',pane);
 const sites={
 'home.test':['Portal','<h2>Web<span>Way</span>!</h2><p>Your directory to the World Wide Web</p><hr><h3>Featured sites</h3><a href="geocities.test">GeoCities · Your homepage</a><p>Visit your own corner of the web.</p><a href="stars.test">Luna’s Space Page</a><p>Astronomy, constellations &amp; a guestbook.</p><a href="pixel.test">Pixel Café</a><p>Desktop backgrounds for your home computer.</p><a href="blog.test">The Daily Dial-Up</a><p>A weblog from the summer of 2003.</p><hr><small>Best viewed in 800 × 600 · June 2003</small>'],
 'stars.test':['Space','<h2>★ Luna’s Space Page ★</h2><p>Welcome, fellow stargazer!</p><div class="moon">☽</div><p>I saw Jupiter through my neighbor’s telescope last night. Four tiny lights in a line next to one giant planet!</p><a href="guest.test">Sign my guestbook</a><p>Visitor No. <code>003127</code></p><a href="home.test">WebWay directory</a>'],
 'guest.test':['Space','<h2>Guestbook</h2><a href="stars.test">Back to Luna’s page</a><form><input maxlength="90" required aria-label="Guestbook entry" placeholder="Leave a note"><button>Sign</button></form><section></section>'],
 'pixel.test':['Cafe','<h2>Pixel Café</h2><p>Free wallpaper of the week</p><canvas></canvas><button class="up">Set museum wallpaper</button><p><a href="blog.test">Visit my friend’s blog</a></p>'],
 'blog.test':['Blog','<h2>The Daily Dial-Up</h2><hr><h3>June 14, 2003</h3><p>I made my first website today! If you can read this, the upload worked. I’ve got a whole 10 MB to play with.</p><h3>June 16, 2003</h3><p>My new wallpaper is up at <a href="pixel.test">Pixel Café</a>. It took all afternoon to get the colors right.</p><hr><a href="stars.test">Next site in the web ring</a>']
 };
 let entries=['Nico: Nice sky!!'],stack=[],at=-1;
 const back=button('Back',()=>go(stack[--at],false)),next=button('Forward',()=>go(stack[++at],false));
 $('nav',pane).append(back,next,button('Home',()=>go('home.test')),button('Refresh',()=>go(stack[at],false)));
 function go(address,push=true){
 const url=address.toLowerCase().trim().replace(/^https?:\/\//,'').replace(/^www\./,'').replace(/\/$/,'');
 if(!url){field.focus();return notify('Address missing. Try home.test or choose Home.')}
 if(push){stack.splice(++at);stack.push(url)}
 back.disabled=at<=0;next.disabled=at===stack.length-1;field.value='http://'+url;
 if(url==='geocities.test'){
 homepage.visits++;
 sites[url]=['Geo',pageHTML()+'<button class="up">Edit in GeoCities</button><p><a href="stars.test">Next site in the web ring</a></p>']
 }
 const [cls,content]=Object.hasOwn(sites,url)?sites[url]:['Error','<h3>The page cannot be displayed</h3><p>This browser only visits pages in the museum directory.</p><a href="home.test">Return to WebWay</a>'];
 web.className='web '+cls;web.innerHTML=content;web.scrollTop=0;
 for(let a of web.querySelectorAll('a')){const dest=a.getAttribute('href');a.href='#'+dest;a.onclick=w.guard(event=>{event.preventDefault();go(dest)});}
 if(cls==='Geo')$('button',web).onclick=w.guard(()=>launch('geo'));
 if(cls==='Cafe'){
 landscape($('canvas',web),3);$('button',web).onclick=w.guard(()=>{settings.theme=3;paint();windows.get('display')?.mark();save();notify('Rosewood wallpaper applied.')});
 }
 if(url==='guest.test'){
 function show(){$('section',web).replaceChildren(...entries.map(t=>el('p','',esc(t))))}
 show();$('form',web).onsubmit=w.guard(event=>{event.preventDefault();const input=$('input',web);if(input.value.trim())entries.unshift('Guest: '+input.value.trim());input.value='';show()});
 }
 }
 $('form',pane).onsubmit=w.guard(event=>{event.preventDefault();go(field.value)});field.onfocus=w.guard(()=>field.select());
 w.go=w.guard(go);go('home.test')
}
