function winamp(root,w){
 const pane=el('div','winamp');
 pane.innerHTML='<div class="deck"><div class="module"><div class="stripe">WINAMP</div><div class="lcd"><div><output>00:00</output><canvas aria-label="Spectrum" width="128" height="32"></canvas></div><div class="trackinfo"><div class="song">NO FILES LOADED</div><div class="transport">STOPPED</div><label>VOL <input type="range" min="0" max="100" value="65" aria-label="Volume"></label></div></div><input class="seek" type="range" aria-label="Seek" value="0" min="0" max="1000" disabled><div class="keys"></div></div><div class="module eq"><div class="stripe">EQUALIZER</div><div class="bands"></div></div><div class="module queue"><div class="stripe">PLAYLIST</div><div class="tracks"></div><div class="filebar"></div></div></div>';
 root.append(pane);
 const audio=new Audio(),chooser=el('input'),tracks=$('.tracks',pane),song=$('.song',pane),state=$('.transport',pane),seek=$('.seek',pane);
 chooser.type='file';chooser.multiple=true;chooser.accept='audio/*';chooser.hidden=true;pane.append(chooser);
 const ctx=$('canvas',pane).getContext('2d'),files=[],filters=[],controls=[];
 let ac,analyser,anim,repeat=false,shuffle=false,index=-1,skin=0,dead=false;
 const volume=$('.trackinfo input',pane);volume.oninput=w.guard(()=>audio.volume=+volume.value/100);volume.oninput();
 const time=t=>[Math.floor(t/60),Math.floor(t%60)].map(v=>String(v).padStart(2,'0')).join(':');
 function status(msg){state.textContent=msg}
 function spectrum(){
 const buffer=new Uint8Array(128);
 if(analyser)analyser.getByteFrequencyData(buffer);
 ctx.clearRect(0,0,128,32);
 for(let i=0;i<32;i++){
 const h=analyser?Math.floor(buffer[Math.floor(i**1.4)]/16):Math.floor(6+3*Math.sin(i*.65)+3*Math.sin(i*1.53));
 for(let j=0;j<h;j++){ctx.fillStyle=j>12?'#ff5429':j>8?'#ffd900':['#62f964','#28eaff','#fc89fa'][skin];ctx.fillRect(i*4,31-j*2,3,1)}
 }
 if(!dead&&!reduced.matches&&!audio.paused&&!audio.ended)anim=requestAnimationFrame(w.guard(spectrum))
 }
 function graph(){
 if(!window.AudioContext)return;
 if(!ac){
 ac=new AudioContext();analyser=ac.createAnalyser();analyser.fftSize=256;
 let node=ac.createMediaElementSource(audio);
 for(const slider of controls){
 const f=ac.createBiquadFilter();f.type='peaking';f.frequency.value=+slider.dataset.hz;f.gain.value=+slider.value;f.Q.value=1;
 node.connect(f);node=f;filters.push(f)
 }
 node.connect(analyser);analyser.connect(ac.destination)
 }
 if(ac.state==='suspended')ac.resume().catch(()=>status('PRESS PLAY TO RESUME'))
 }
 function paintQueue(){
 tracks.replaceChildren();
 if(!files.length){tracks.append(el('div','empty','Your playlist is waiting. Add a local track and press Play.<br>Files stay on this device.'));return}
 files.forEach((f,i)=>{
 const b=button('',()=>load(i,!audio.paused),'track');b.textContent=(i+1)+'. '+f.name;b.setAttribute('aria-pressed',String(i===index));tracks.append(b)
 })
 if(index>=0){const b=tracks.children[index];if(b.offsetTop<tracks.scrollTop||b.offsetTop+b.offsetHeight>tracks.scrollTop+tracks.clientHeight)tracks.scrollTop=b.offsetTop}
 }
 function load(i,autoplay){
 if(!files.length)return;
 index=(i+files.length)%files.length;const file=files[index];audio.src=file.url;
 song.textContent=file.name;song.title=file.name;seek.disabled=true;seek.value=0;$('output',pane).textContent='00:00';
 status('READY');paintQueue();if(autoplay)play()
 }
 async function play(){
 if(!files.length){chooser.click();return}
 try{graph();await audio.play()}catch(err){if(!dead&&err.name!=='AbortError')status('CANNOT PLAY · TRY ANOTHER FILE')}
 }
 function add(list){
 const input=Array.from(list).filter(f=>f.type.startsWith('audio/')||/\.(mp3|wav|flac|ogg|m4a|aac|opus)$/i.test(f.name));
 if(!input.length)return notify('Choose an audio file.');
 for(const f of input)files.push({name:f.name,url:URL.createObjectURL(f)});
 if(index<0)load(0,false);else paintQueue()
 }
 function clear(){
 audio.pause();audio.removeAttribute('src');audio.load();
 files.forEach(f=>URL.revokeObjectURL(f.url));files.length=0;index=-1;seek.disabled=true;seek.value=0;
 song.textContent='NO FILES LOADED';song.title='';$('output',pane).textContent='00:00';status('STOPPED');paintQueue()
 }
 function next(playing=!audio.paused){load(index+1+(shuffle&&files.length>1?Math.floor(Math.random()*(files.length-1)):0),playing)}
 audio.onplaying=w.guard(()=>{status('PLAYING');cancelAnimationFrame(anim);spectrum()});
 audio.onpause=w.guard(()=>{cancelAnimationFrame(anim);if(index>=0&&!audio.ended&&audio.currentTime>0)status('PAUSED')});
 audio.onended=w.guard(()=>{if(repeat){audio.currentTime=0;play()}else if(index<files.length-1||shuffle)next(true);else status('FINISHED')});
 audio.onerror=w.guard(()=>{if(index>=0)status('UNSUPPORTED AUDIO')});
 audio.onloadedmetadata=w.guard(()=>{seek.disabled=!Number.isFinite(audio.duration)});
 audio.ontimeupdate=w.guard(()=>{if(index<0)return;$('output',pane).textContent=time(audio.currentTime);if(audio.duration)seek.value=audio.currentTime/audio.duration*1000});
 seek.oninput=w.guard(()=>{if(Number.isFinite(audio.duration))audio.currentTime=+seek.value/1000*audio.duration});
 chooser.onchange=w.guard(()=>{add(chooser.files);chooser.value=''});
 pane.ondragover=w.guard(e=>e.preventDefault());pane.ondrop=w.guard(e=>{e.preventDefault();add(e.dataTransfer.files)});
 const keys=$('.keys',pane);
 for(const [name,label,fn] of [
 ['Previous','|◀',()=>load(index-1,!audio.paused)],['Play','▶',play],['Pause','Ⅱ',()=>audio.pause()],
 ['Stop','■',()=>{audio.pause();audio.currentTime=0;status('STOPPED')}],['Next','▶|',next],
 ['Shuffle','SHUF',()=>shuffle=!shuffle],['Repeat','REP',()=>repeat=!repeat]
 ]){
 const b=button(label,()=>{const result=fn();if(typeof result==='boolean')b.setAttribute('aria-pressed',String(result))},'metal');tooltip(b,name);keys.append(b)
 }
 const bands=$('.bands',pane);
 for(const hz of [60,170,310,600,1000,3000,6000,12000]){
 const label=el('label','', '<input type="range" min="-12" max="12" value="0">'+(hz>=1000?hz/1000+'K':hz));
 const s=$('input',label);s.dataset.hz=hz;tooltip(s,hz+' Hz gain');const i=controls.push(s)-1;
 s.oninput=w.guard(()=>{if(filters[i])filters[i].gain.value=+s.value;s.setAttribute('aria-valuetext',s.value+' dB')});bands.append(label)
 }
 const actions=el('div','amp-actions');
 actions.append(button('Flat',()=>controls.forEach(s=>{s.value=0;s.oninput()}),'metal'),
 button('Skin',()=>{skin=(skin+1)%3;pane.dataset.skin=skin;if(audio.paused)spectrum()},'metal'));bands.append(actions);
 const mute=button('Mute',()=>{
 audio.muted=!audio.muted;mute.textContent=audio.muted?'Unmute':'Mute';
 mute.setAttribute('aria-pressed',String(audio.muted))
 },'metal');
 mute.setAttribute('aria-pressed','false');
 $('.filebar',pane).append(button('+ Add audio',()=>chooser.click(),'metal'),mute,button('Clear list',clear,'metal'));
 const motion=w.guard(()=>{cancelAnimationFrame(anim);spectrum()});
 reduced.addEventListener('change',motion);
 paintQueue();spectrum();
 w.cleanup=()=>{dead=true;reduced.removeEventListener('change',motion);cancelAnimationFrame(anim);clear();if(ac)ac.close()}
}
