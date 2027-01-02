// Run from the project root after building. Needs Playwright and a browser.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
 const options = process.env.BROWSER_PATH
   ? {executablePath: process.env.BROWSER_PATH}
   : process.env.BROWSER_CHANNEL ? {channel: process.env.BROWSER_CHANNEL} : {};
 const browser=await chromium.launch({ ...options,headless:true });
 const errors=[];
 try{
 for(const [width,height] of [[1280,800],[390,844],[320,568]]){
 const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
 p.setDefaultTimeout(6000);
 p.on('pageerror',err=>errors.push(err.message));
 p.on('request',req=>{if(/^http/.test(req.url()))errors.push('Network: '+req.url())});
 const click=s=>p.locator(s).first().click(),clickText=(s,t)=>p.locator(s).getByText(t,{exact:true}).first().click();
 const pane='.win.current ',close=()=>click(pane+'.title .close');
 const open=async id=>{
 await click('[data-app="'+id+'"]');
 assert(await p.locator('.win.current.'+id).isVisible());
 await clickText(pane+' .tabs','History');
 assert(await p.locator(pane+'.history a').count()>=2);
 await clickText(pane+' .tabs','Experience');
 const unlabeled=p.locator('.win.current').getByRole('button',{name:'',exact:true});
 assert.equal(await unlabeled.count(),0,id+' has an unnamed button');
 const spills=await p.locator(pane+'.experience').evaluate(n=>[n,...n.querySelectorAll('div,nav,form,aside')].filter(e=>!e.matches('.feedpage nav')&&e.clientWidth>0&&e.scrollWidth>e.clientWidth+3).map(e=>[e.className,e.scrollWidth,e.clientWidth]));
 assert.deepEqual(spills,[],id+': '+JSON.stringify(spills));
 };
 await p.goto(pathToFileURL(path.resolve('dist/index.html')).href);
 assert(await p.locator('#welcome').isVisible());
 assert.equal(await p.locator('#welcome .title img').count(),1);
 if(width===390)await p.keyboard.press('Escape');
 else await click('#welcome button');
 await p.waitForFunction(()=>JSON.parse(localStorage.getItem('di.prefs.v1')).welcomed);
 assert(await p.locator('.tile').count()===10);
 assert(await p.locator('.current[role=dialog]').isVisible());
 if(width===1280&&process.env.UPDATE_SCREENSHOT){
 await p.mouse.move(1,1);
 await p.locator('.shelf-head h2').click();
 await p.screenshot({path:'docs/museum.jpg',quality:94})
 }
 await p.locator('#year').focus();await p.keyboard.press('Enter');
 assert(await p.locator('.machine input:focus').count());
 assert.equal(await p.innerText('.machine output'),'2005');
 await p.keyboard.press('ArrowRight');assert.equal(await p.innerText('#year'),'2006');
 if(width<=650){
 assert.equal(await p.locator('.win:visible').count(),1);
 assert(await p.locator('.current .close span').isVisible());
 assert(await p.locator('.current .expand').isHidden());
 assert(await p.locator('.current .grip').isHidden());
 await p.locator('.current .title strong').dblclick();
 assert.equal(await p.locator('.win.max').count(),0)
 }
 await p.keyboard.press('Escape');
 assert(await p.locator('.win.museum.current').isVisible());
 await click('#year');await close();
 assert.equal(await p.locator('.win:visible').count(),1);
 if(width>650){
 const win=p.locator('.win.museum'),r=await win.boundingBox();
 const drag=async(x,y,dx,dy)=>{await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y+dy,{steps:4});await p.mouse.up()};
 await drag(r.x+60,r.y+20,-56,30);let moved=await win.boundingBox();
 assert.equal(moved.x,r.x-56);
 await drag(moved.x+moved.width-6,moved.y+moved.height-6,32,28);
 assert.equal((await win.boundingBox()).width,r.width+32);
 await click('.expand');assert.equal((await win.boundingBox()).width,width);
 await click('.restore')
 }
 await click('[title="List view"]');await click('[title="Icon view"]');
 await open('msn');await p.selectOption('.mycard select',{label:'Busy'});
 await p.fill('.compose input','<img src=bad>');await click('.send');await clickText('.tools','Nudge');
 assert.match(await p.innerText('.log'),/You sent a nudge/);assert.equal(await p.locator('.log img').count(),0);
 await clickText('.people','Nico');await clickText('.people','Alex :)');
 await click(pane+'.min');await click('[title="MSN Messenger"].task');assert.match(await p.innerText('.log'),/img src/);await close();
 await open('xp');await click('.luna-start');await clickText('.xpstart','My Documents');await clickText('.xpview','To do.txt');await p.fill('.xpview textarea','Hi');
 await click('.xpcap button:last-child');await click('.luna-start');await clickText('.xpstart','Notepad');assert.equal(await p.inputValue('.xpview textarea'),'Hi');
 await click('.luna-start');await clickText('.xpstart','Internet Explorer');
 await clickText('.web','Luna’s Space Page');await clickText('.web','Sign my guestbook');await p.fill('.web input','Hello!');await click('.web form button');assert.match(await p.innerText('.web'),/Guest: Hello!/);
 await clickText('.browser nav','Back');await clickText('.browser nav','Forward');assert.match(await p.innerText('.web'),/Guest: Hello!/);await close();await close();
 await open('ie');await p.fill('.browser>form input','https://outside.invalid');await click('.browser>form button');assert.match(await p.innerText('.web'),/cannot be displayed/);await clickText('.browser nav','Home');await close();
 await open('skype');await click('.peer .phone');await click('.call .phone');
 if(width===1280)await p.waitForSelector('.call p:text("Connected")',{timeout:5000});
 await click('.hang');await close();
 await open('plus');await click('.like');assert.match(await p.locator('.like').first().innerText(),/19/);
 await clickText('.gplus nav','Circles');await p.fill('.circleform input','Friends from Linux Club');await click('.circleform button');
 await p.locator('.memberships').first().locator('input').last().check();
 await clickText('.gplus nav','Home');await p.fill('.gplus textarea','My first post');await p.selectOption('.post select','2');await click('.share');
 await p.selectOption('.stream>select','2');assert.match(await p.innerText('.stream'),/My first post/);await clickText('.gplus nav','Profile');assert.match(await p.innerText('.stream'),/My first post/);await close();
 assert.match(await p.innerText('.progress'),/5 of 10/);
 await open('paint');
 const canvas=p.locator('.board canvas'),r=await canvas.boundingBox();
 await canvas.focus();await p.keyboard.press('Space');await p.keyboard.press('ArrowRight');await p.keyboard.press('Space');
 assert.equal(await canvas.evaluate(c=>c.getContext('2d').getImageData(180,120,1,1).data[0]),18);
 await clickText('.paintmenu','Undo');
 await click('[title="Rectangle"]');
 await p.mouse.move(r.x+r.width*.2,r.y+r.height*.2);await p.mouse.down();
 await p.mouse.move(r.x+r.width*.8,r.y+r.height*.8);await p.mouse.up();
 await click('[title="#ed152b"]');await click('[title="Fill"]');await canvas.click();
 const pixel=()=>canvas.evaluate(c=>c.getContext('2d').getImageData(180,120,1,1).data[0]);
 assert.equal(await pixel(),237);
 await clickText('.paintmenu','Undo');assert.equal(await pixel(),255);
 await clickText('.paintmenu','Redo');assert.equal(await pixel(),237);
 const [download]=await Promise.all([p.waitForEvent('download'),clickText('.paintmenu','Save PNG')]);
 assert.equal(download.suggestedFilename(),'my-picture.png');await download.delete();
 await clickText('.paintmenu','Use in app');
 assert((await p.getAttribute('.mycard img','src')).length>1000);
 await click('.editmsn');await p.fill('.msnedit input:first-of-type >> nth=0','A <Teo>');await clickText('.msnactions','Save');
 assert.equal(await p.innerText('.mycard b'),'A <Teo>');await p.fill('.compose input','draft');await clickText('.people','Nico');await clickText('.people','Alex :)');assert.equal(await p.inputValue('.compose input'),'draft');
 await close();await p.selectOption('.paintmenu select','geo');await clickText('.paintmenu','Use in app');
 assert(await p.locator('.myart').isVisible());await close();await close();
 await open('geo');await p.fill('[aria-label="Page title"]','<My page>');await p.selectOption('[aria-label="Theme"]','candy');
 await clickText('.geohead','Visit in IE');assert.match(await p.innerText('.web'),/<My page>/);assert.equal(await p.innerText('.web code'),'000001');
 await clickText('.browser nav','Refresh');assert.equal(await p.innerText('.web code'),'000002');await close();await close();
 await open('space');await clickText('.spacehead','Edit profile');await p.fill('.editspace input[name=name]','Pixel');await p.selectOption('.editspace select','scene');await click('.editspace button');
 assert.equal(await p.innerText('.bio h2'),'Pixel');await click('.friend');await p.locator('.friend').nth(3).click();assert.match(await p.locator('.friend').first().innerText(),/Nico/);
 await p.fill('.blurbs input','love this layout!');await click('.blurbs form button');assert.match(await p.innerText('.comments'),/love this layout!/);await close();
 await open('reader');await click('.story');await p.keyboard.press('j');await p.keyboard.press('s');await click('.sub:nth-child(2)');
 assert.equal(await p.locator('.story').count(),1);await click('.story');await click('.entrylink');assert(await p.locator('.win.current.paint').isVisible());await close();
 await click('.sub');await clickText('.feedhead','Mark all as read');await clickText('.feedhead','Unread only');assert(await p.locator('.noitems').isVisible());await close();
 await open('amp');await clickText('.bands','Skin');assert.equal(await p.getAttribute('.winamp','data-skin'),'1');
 // Silent PCM test fixture for local playback, seeking and queue controls.
 const wav=Buffer.alloc(80044);wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);wav.writeUInt32LE(8000,24);wav.writeUInt32LE(16000,28);wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(wav.length-44,40);
 await p.setInputFiles('.winamp input[type=file]',['A.wav','B.wav'].map(name=>({name,mimeType:'audio/wav',buffer:wav})));
 assert.equal(await p.innerText('.transport'),'READY');
 await clickText('.filebar','Mute');assert(await p.locator('.filebar [aria-pressed=true]').isVisible());
 await clickText('.filebar','Unmute');
 await click('.keys [title=Play]');await p.waitForSelector('.transport:text("PLAYING")');
 await click('.keys [title=Pause]');await click('.keys [title=Next]');assert.equal(await p.innerText('.song'),'B.wav');assert.equal(await p.innerText('.transport'),'READY');await click('.seek');await click('.keys [title=Stop]');await clickText('.filebar','Clear list');assert.equal(await p.locator('.track').count(),0);await close();
 assert.match(await p.innerText('.progress'),/10 of 10/);
 await click('#start');await clickText('#popup','Wallpapers');await clickText('.swatches','Moon lake');await close();
 await click('#start');await clickText('#popup','Time Machine');
 await p.locator('.dial input').focus();await p.keyboard.press('Home');
 assert.equal(await p.locator('.period .event').count(),1);assert.match(await p.innerText('.period'),/GeoCities/);
 await p.keyboard.press('End');assert.match(await p.innerText('.period'),/Google\+/);
 await clickText('.dial','All years');assert.equal(await p.locator('.period .event').count(),10);await click('.event');assert(await p.locator('.current .history').isVisible());
 await p.reload();assert.match(await p.innerText('.progress'),/10 of 10/);
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('di.prefs.v1')).theme),1);
 assert(await p.locator('#welcome').isHidden());
 assert.equal(await p.locator('.tile.seen').count(),10);
 await p.locator('#start').focus();await p.keyboard.press('Enter');
 await p.keyboard.press('ArrowDown');await p.keyboard.press('Tab');
 assert.equal(await p.innerText('#popup :focus'),'About / Reset museum');
 await p.keyboard.press('Enter');
 await click('.about-museum button');await clickText('#confirm-reset','Cancel');
 assert.equal(await p.locator('.tile.seen').count(),10);
 await click('.about-museum button');
 await Promise.all([p.waitForEvent('load'),click('#confirm-reset .danger')]);
 assert(await p.locator('#welcome').isVisible());
 assert.equal(await p.locator('.tile.seen').count(),0);
 await p.close();console.log(width+'x'+height+' passed')
 }
 // Exercise disabled storage, a failed mount and an exception in a running exhibit.
 const p=await browser.newPage();
 p.setDefaultTimeout(5000);
 p.on('pageerror',err=>errors.push(err.message));
 const html=require('node:fs').readFileSync('dist/index.html','utf8')
 .replace('function chat(root,w,e){',`function chat(root,w,e){
 if(!window.tried){window.tried=true;throw Error('test mount')}
 `)
 .replace("add(selected,'','You sent a nudge!');","throw Error('test click');");
 await p.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('disabled')}}));
 await p.goto('about:blank');
 await p.setContent(html);
 await p.click('#welcome button');await p.click('[data-app=msn]');
 await p.getByText('Try again').click();await p.getByText('Nudge',{exact:true}).click();
 await p.getByText('Back to Museum').click();await p.click('[data-app=xp]');
 assert(await p.locator('.current .luna').isVisible());
 await p.close();console.log('Storage fallback and exhibit recovery passed');
 }finally{await browser.close();if(errors.length)console.error(errors)}
 assert.deepEqual(errors,[]);
})().catch(err=>{console.error(err);process.exitCode=1});
