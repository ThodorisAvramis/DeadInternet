import fs from 'node:fs';
const read = file=>fs.readFileSync('src/'+file,'utf8').replace(/\r\n/g,'\n');
const scripts=['art','icons','shell','museum','chat','xp','browser','social','studio','winamp','pages','reader','main'].map(n=>read(n+'.js')).join('\n');
const css=['desktop','exhibits','expansion','amp','pages','reader'].map(n=>read(n+'.css')).join('\n');
const data=JSON.parse(read('collection.json'));
new Function('const exhibits='+JSON.stringify(data)+';\n'+scripts);
fs.mkdirSync('dist',{recursive:true});
fs.writeFileSync('dist/index.html',read('index.html').replace('/*styles*/',()=>css).replace('/*scripts*/',()=> 'const exhibits='+JSON.stringify(data)+';\n'+scripts));
console.log('Built dist/index.html');
