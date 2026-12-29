// Original 32px sprites. Integer geometry keeps the silhouettes crisp at desktop sizes.
const sprites={};
function sprite(name){
 if(sprites[name])return sprites[name];
 const c=document.createElement('canvas');c.width=c.height=32;
 const g=c.getContext('2d'), ink='#241c45',white='#fffdf9',blue='#2183e9',pink='#ff86ad',lilac='#b5a2ee';
 function rect(x,y,w,h,col=ink){g.fillStyle=col;g.fillRect(x,y,w,h)}
 function oval(x,y,a,b,col){
 for(let i=-b;i<=b;i++){let dx=Math.round(a*Math.sqrt(1-i*i/(b+.22)**2));rect(x-dx,y+i,2*dx+1,1,col)}
 }
 function rounded(x,y,w,h,r,col){rect(x+r,y,w-2*r,h,col);rect(x,y+r,w,h-2*r,col);if(r>1)rect(x+1,y+1,w-2,h-2,col)}
 function path(rows,col){for(let [x,y,w,h] of rows)rect(x,y,w,h||1,col)}
 function line(x,y,a,b,col=ink,s=1){let l=Math.max(Math.abs(x-a),Math.abs(y-b));for(let i=0;i<=l;i++)rect(Math.round(x+(a-x)*i/l),Math.round(y+(b-y)*i/l),s,s,col)}
 function plus(x,y,r,col){rect(x-r,y,r*2+1,1,col);rect(x,y-r,1,2*r+1,col)}
 function buddy(x,y,lo,mid,hi){
 oval(x,y+9,7,6,ink);oval(x,y+9,6,5,lo);oval(x-1,y+8,5,4,mid);oval(x-3,y+8,2,2,hi);
 oval(x,y,5,6,ink);oval(x,y,4,5,lo);oval(x-1,y-1,3,4,mid);oval(x-2,y-2,2,2,hi);rect(x-3,y-3,2,2,white)
 }
 switch(name){
 case 'amp':
 rounded(2,7,28,20,2,ink);rect(3,8,26,17,'#807c97');rect(4,9,24,15,'#403d5e');
 rect(5,11,22,10,ink);
 for(let i=0;i<10;i++){let h=2+Math.round(4*Math.abs(Math.sin(i*1.6)));rect(6+2*i,20-h,1,h,'#76ed52')}
 for(let j=0;j<2;j++)for(let y=0;y<29;y++){
 let x=y<12?17-Math.floor(y*.84):y<16?7:15-Math.floor((y-16)*.69);
 let z=y<12?28-Math.floor(y*1.16):y<16?24:24-Math.floor((y-16)*1.36);
 if(!j)rect(x-1,y+1,z-x+3,3);else rect(x,y+2,z-x+1,1,y<12?'#ffb300':'#ff8515')
 }
 line(17,3,8,13,'#fff78c');rect(10,14,12,1,'#ffec72');break;
 case 'paint':
 oval(13,17,12,12,ink);oval(13,17,11,11,'#cc813d');oval(13,16,11,10,'#ffcf84');oval(15,22,3,3,ink);oval(15,22,2,2,white);
 for(const [x,y,col] of [[6,17,'#ff4959'],[9,11,'#fcdf24'],[16,10,'#62d83a'],[8,23,blue]]){oval(x,y,2,2,ink);rect(x-1,y-1,3,3,col);rect(x-1,y-1,1,1,white)}
 line(18,19,26,2,ink,5);line(19,20,27,3,'#e55838',3);line(19,19,27,3,'#ffb65c');
 line(17,21,20,15,ink,5);line(18,22,21,16,'#a4def2',3);oval(18,25,3,4,ink);oval(18,24,2,3,'#644283');rect(16,25,3,3,'#5171fa');line(16,27,14,29);break;
 case 'geo':
 oval(14,15,13,13,ink);oval(14,15,12,12,'#275fbd');oval(13,14,11,11,'#55bcff');
 path([[5,8,10,3],[8,7,7],[4,10,8,3],[7,13,5,3],[10,15,4,3],[11,17,7,3],[12,20,4,4],[12,23,2,2],[20,6,2,6],[18,10,6,5]],'#71d846');
 line(7,7,11,5,'#c7fcff',2);rect(15,18,14,12);rect(16,19,12,10,'#fff1c1');rect(18,22,4,7);rect(19,23,2,6,'#a56b44');rect(24,22,3,4,blue);rect(25,12,3,6);
 for(let y=0;y<9;y++){rect(21-y,10+y,3+2*y,3);if(y>0)rect(22-y,11+y,1+2*y,1,y<5?'#ff9251':'#fb5040')}
 break;
 case 'space':
 rounded(1,3,30,26,3,ink);rounded(2,4,28,24,2,'#0c3d95');rounded(2,4,28,21,2,'#1c65cd');rect(4,4,24,1,'#70aeef');
 for(let i=0;i<3;i++){let x=6+i*9;rounded(x-3,17-i,7+i,6+i,2,white);oval(x,13-i,2+i*.5,2+i*.5,white)}
 break;
 case 'reader':
 rounded(6,2,23,26,2,ink);rect(7,3,21,24,'#7eb0ec');rect(7,3,21,3,'#447bd8');
 rounded(3,5,23,25,2,ink);rect(4,6,21,23,white);rect(4,6,21,4,'#3a8bfa');rect(6,7,2,2,white);
 for(let j=0;j<4;j++)rect(7,13+4*j,15,2,'#96afd3');
 rounded(11,12,19,18,2,ink);rounded(12,13,17,16,1,'#fb8412');oval(16,25,1,1,white);
 for(let r of [5,10])for(let a=0;a<1.6;a+=.04)rect(15+Math.round(r*Math.sin(a)),24-Math.round(r*Math.cos(a)),2,2,white);
 break;
 case 'ghost':
 for(let [color,s] of [[ink,0],['#ab97e5',2],[white,3]]){
 let t=s===3?2:s;
 oval(15,14,12-s,12-t,color);
 rect(3+s,14,25-2*s,11-(s===3?3:s),color);
 for(let [x,y] of [[3,24],[12,24],[21,24]])rounded(x+s,y-(s===3?4:s),7-s*2,5,1,color);
 }
 rect(5,14,15,10,white);rect(6,23,3,3,white);rect(13,23,4,2,white);rect(21,22,4,2,white);
 rect(9,13,3,5);rect(19,13,3,5);rect(7,18,4,2,pink);rect(20,18,4,2,pink);rect(14,18,3,1);rect(13,17,1,1);rect(17,17,1,1);break;
 case 'museum':
 rounded(1,6,13,8,2,ink);rounded(2,7,11,8,1,'#ffb03d');rounded(1,9,28,18,2,ink);rect(2,10,26,15,'#ed9230');rect(3,10,23,2,'#ffcf52');
 rect(5,8,20,14);rect(6,9,18,12,white);rect(8,11,12,1,lilac);
 for(let j=0;j<14;j++){let off=Math.floor((13-j)/4);rect(1+off,14+j,28,1);if(j&&j<13)rect(2+off,14+j,26,1,j===1?'#fffbb0':j>10?'#faa73f':'#ffdb5c')}
 rect(4,16,2,3,'#fffbab');rect(3,19,2,4,'#fffbab');break;
 case 'timeline':
 oval(15,16,13,13,ink);oval(15,16,12,12,'#7057c8');oval(14,15,11,11,'#afa4ff');oval(15,16,10,10,ink);oval(15,16,9,9,'#fff6ed');
 for(let i=0;i<12;i++)rect(15+Math.round(8*Math.sin(i*Math.PI/6)),16+Math.round(8*Math.cos(i*Math.PI/6)),1,1);
 rect(14,9,2,8);line(15,16,21,19,ink,2);rect(14,15,3,3,'#f4517e');plus(26,5,3,'#fff49b');plus(5,26,2,white);break;
 case 'display':case 'computer':
 rect(11,23,10,5);rect(12,23,8,4,'#b3a5db');rounded(6,26,20,4,1,ink);rect(7,27,18,2,'#efeaff');
 rounded(1,3,30,22,2,ink);rounded(2,4,28,20,1,'#b4a1dd');rect(2,4,26,18,'#f8f2ff');rect(4,6,24,15);rect(5,7,22,13,'#6350c8');
 rect(5,12,22,8,'#ff9bb5');oval(19,14,3,3,'#ffdf97');
 for(let i=0;i<22;i++){let height=Math.round(4+3*Math.sin(i*.39));rect(5+i,20-height,1,height,'#593d9c')}
 rect(23,22,3,1,'#2aba7e');break;
 case 'readme':
 rect(5,2,18,28);rect(5,8,23,22);rect(6,3,16,25,white);rect(6,9,20,19,white);rect(26,10,1,19,lilac);line(22,2,27,7);
 for(let j=0;j<5;j++)rect(22,4+j,j+1,1,lilac);
 rect(9,7,9,2,blue);for(let j of [12,15,18,21,24])rect(9,j,j===24?9:14,1,'#62558b');
 break;
 case 'bin':
 for(let j=0;j<21;j++){let a=Math.floor(j/7);rect(5+a,8+j,22-2*a,1);if(j<20)rect(6+a,8+j,20-2*a,1,'#ddedff')}
 for(let x of [11,15,19])rect(x,12,2,13,'#9891c8');
 rect(12,2,8,5);rect(13,3,6,3,white);rounded(3,5,26,6,1,ink);rect(4,6,24,3,white);rect(4,8,24,2,'#b5b6dd');break;
 case 'msn':
 buddy(20,9,'#2a5da9','#4eaaff','#a3eaff');
 buddy(11,14,'#399525','#74d932','#d7ff6a');break;
 case 'xp':
 for(let i=0;i<2;i++)for(let j=0;j<2;j++)for(let x=0;x<13;x++){
 let xx=4+i*14+x,yy=Math.round(4+Math.sin((i*14+x)*.235-2.85)*2)+j*12;
 let colors=[['#ff4a18','#ffab59','#bb2409'],['#80c621','#c7ed44','#408811'],['#1b91f0','#7dd9ff','#1854af'],['#ffbd06','#fff051','#e89006']][i+j*2];
 for(let y=0;y<12;y++)rect(xx-Math.floor((j*12+y)/5),yy+y,1,1,!x||x===12||!y||y===11?ink:y<3?colors[1]:x>9||y>8?colors[2]:colors[0]);
 }break;
 case 'ie':
 function orbit(front){for(let j=0;j<3;j++)for(let a=0;a<6.29;a+=.02){
 let x=15+Math.cos(a)*(18-j)*.76-Math.sin(a)*5,y=16-Math.cos(a)*(18-j)*.65-Math.sin(a)*6;
 if(front?Math.sin(a)<-.45&&x<15:true)rect(Math.floor(x),Math.floor(y),2,2,[ink,'#ffb011','#ffe966'][j])
 }}
 orbit(false);oval(16,16,12,13,ink);oval(16,16,11,12,'#1359af');oval(16,15,10,11,blue);oval(16,14,9,9,'#38bdff');oval(16,17,6,8,ink);oval(16,17,5,7,'#f9f8ff');
 rect(16,17,13,4,'#f9f8ff');rect(20,20,8,1);rect(9,13,19,6);rect(9,13,18,5,blue);rect(9,13,18,1,'#80eaff');rect(7,12,2,8,blue);line(10,8,14,6,'#a9eeff',2);orbit(true);break;
 case 'plus':
 rounded(2,2,28,28,3,ink);rounded(3,3,26,26,2,'#b22a21');rounded(3,3,26,24,2,'#df473a');rect(5,3,22,1,'#ff9b7a');rect(4,5,24,6,'#eb5644');
 oval(11,12,5,5,white);oval(11,12,2,4,'#df473a');rect(12,7,6,1,white);line(11,16,15,20,white,2);oval(11,22,6,3,white);oval(11,22,4,2,'#df473a');rect(19,13,8,2,white);rect(22,10,2,8,white);break;
 case 'skype':
 for(let j=0;j<3;j++){let col=[ink,'#0084c7','#04b9f1'][j];oval(15,15,13-j,13-j,col);oval(10,10,9-j,9-j,col);oval(22,22,8-j,8-j,col)}
 line(5,8,8,5,'#85efff',2);
 path([[11,7,9,3],[9,9,4,6],[18,9,4,3],[11,13,5,3],[14,14,5,3],[17,15,4,3],[19,16,4,6],[10,21,11,3],[8,19,4,3]],white);break;
 case 'audio':case 'silent':
 rect(2,12,9,9);for(let i=0;i<8;i++)rect(8+i,12-i,1,9+i*2);
 if(name==='audio'){for(let i=0;i<2;i++)for(let y=-6-i*3;y<=6+i*3;y++)rect(21+i*6-Math.round(y*y/(10+i*7)),16+y,2,2)}
 else{line(20,12,28,20,ink,2);line(20,20,28,12,ink,2)}break;
 case 'full':
 for(let x of [4,18])for(let y of [4,18]){rect(x,y===4?4:25,10,3);rect(x===4?4:25,y,3,10)}break;
 }
 return sprites[name]=c.toDataURL()
}
function icon(name,size=24){return '<img alt="" draggable="false" width="'+size+'" height="'+size+'" src="'+sprite(name)+'">'}
function logo(){
 const font={
 D:['111110','110011','110011','110011','110011','110011','111110'],
 e:['00000','00000','01110','11011','11111','11000','01111'],
 a:['00000','00000','01110','00011','01111','11011','01111'],
 d:['00011','00011','01111','11011','11011','11011','01111'],
 I:['1111','0110','0110','0110','0110','0110','1111'],
 n:['00000','00000','11110','11011','11011','11011','11011'],
 t:['0000','0110','1111','0110','0110','0110','0011'],
 r:['00000','00000','11011','11100','11000','11000','11000']
 };
 let x=0,body='';
 for(let ch of 'DeadInternet'){
 let glyph=font[ch];
 glyph.forEach((row,y)=>[...row].forEach((v,i)=>{if(v==='1')body+='<rect x="'+(x+i)+'" y="'+y+'" width="1" height="1"/>'}));
 x+=glyph[0].length+1
 }
 return '<svg viewBox="0 0 '+(x-1)+' 7" shape-rendering="crispEdges" aria-label="DeadInternet" role="img" fill="currentColor">'+body+'</svg>'
}
