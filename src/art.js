// Low-resolution, deterministic landscape. Each palette shares the same terrain.
const palettes=[
 ['Afterglow','#302565','#6847ac','#bc78cf','#ff989f','#ffdb9a','#9754a0','#663d96','#412b76','#241d53','#140f35','#ffb194'],
 ['Moon lake','#080f37','#14255b','#304c8e','#5873b7','#78cacc','#465b9a','#314584','#1b2c65','#121945','#090e2b','#94cafc'],
 ['Daydream','#3376ba','#52b2e4','#95dafe','#ffded9','#fff0ba','#699dba','#43859b','#295979','#1e415b','#12243c','#fff7db'],
 ['Rosewood','#351947','#903669','#ec6e83','#ffad7e','#ffe796','#bf647f','#973e6c','#642556','#381b42','#200f30','#ffcf81']
];
function landscape(canvas,theme=0,banner=false){
 const p=palettes[theme],ctx=canvas.getContext('2d');
 const h=canvas.height=banner?78:Math.max(300,Math.round(innerHeight/2.5));
 const w=canvas.width=banner?400:Math.round(innerWidth*h/innerHeight);
 let seed=327;
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 function box(x,y,a,b,c,alpha=1){ctx.globalAlpha=alpha;ctx.fillStyle=c;ctx.fillRect(Math.floor(x),Math.floor(y),Math.ceil(a),Math.ceil(b))}
 function grad(top,end,cols){let g=ctx.createLinearGradient(0,top,0,end);cols.forEach((c,i)=>g.addColorStop(i/(cols.length-1),c));box(0,top,w,end-top,g)}
 const horizon=Math.floor(h*.72);
 grad(0,banner?h:horizon+1,banner?['#c4b8ff','#e1d4ff','#ffdfeb']:p.slice(1,6));
 function star(x,y,r,c){box(x,y-r,1,2*r+1,c);box(x-r,y,r*2+1,1,c);if(r>1)box(x-1,y-1,3,3,c,.45)}
 for(let i=0;i<w*(banner?.12:.56);i++) {
 let x=rand()*w,y=rand()*(banner?h*.86:h*.46);
 if(rand()<.09)star(x,y,rand()<.4?2:1,'#fffada');else box(x,y,1,1,'#fff',rand()*.65+.25);
 }
 if(!banner){
 const r=Math.round(h*.041),cx=w*.855,cy=h*.146;
 for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){
 let d=x*x+y*y;
 if(d<=r*r&&(theme===2||(x-r*.44)**2+(y+r*.28)**2>r*r*.87))box(cx+x,cy+y,1,1,'#fff4c9')
 }
 star(cx-r*1.7,cy-r*.68,2,'#fffad4');star(cx+r*1.2,cy+r*.7,1,'#fffad4');
 }
 // Stepped cloud banks, edged with light.
 function cloud(x,y,size,a){
 let width=Math.round(size*4.4), prev=0;
 for(let j=0;j<width;j+=2){
 let f=j/width,top=Math.max(1,Math.floor(size*(Math.sin(f*Math.PI)*(.62+.23*Math.cos(f*17)+.13*Math.sin(f*31))+rand()*.09)));
 prev=Math.round(prev*.45+top*.55);
 box(x+j,y-prev,2,prev,banner?'#fff5ff':p[11],a);
 box(x+j,y-prev,2,Math.min(2,prev),banner?'#fff':p[11],Math.min(a+.24,1))
 }
 for(let j=0;j<7;j++)box(x+width*rand()*.9-width*.15,y+rand()*size*.34,width*(.12+rand()*.54),1,p[11],a*.9)
 }
 if(banner){cloud(-15,69,26,.64);cloud(319,65,25,.75);cloud(287,77,13,.83);cloud(357,81,18,.9);star(352,21,3,'white');star(31,23,2,'white');return}
 for(let i=0;i<32;i++)cloud(w*rand()-55,h*(.235+rand()*.41),h*(.009+.052*rand()),.09+.26*rand());
 cloud(-h*.055,h*.38,h*.077,.39);cloud(w-h*.29,h*.35,h*.062,.34);
 grad(horizon,h,[p[11],p[6],p[7],p[9]]);
 // Multiple ridgelines with clusters of bright facets on their sunward slopes.
 for(let layer=0;layer<4;layer++){
 let heights=[],rough=0,base=horizon+Math.round(h*layer*.024);
 for(let x=0;x<w;x++){
 let edge=Math.abs(x/w-.5)*2;
 rough=rough*.93+rand()*2.2-1.1;
 let crags=Math.abs(Math.sin(x*.034+layer*7))*.036+Math.abs(Math.sin(x*.073+layer))*.012;
 let y=h*(.55+layer*.072+crags-edge**2*(.15+layer*.016)+Math.sin(x*.019+layer*5)*.045)+rough;
 heights.push(Math.floor(Math.min(base,y)));
 }
 for(let x=0;x<w;x++){
 let top=heights[x],d=base-top;
 box(x,top,1,d,p[6+layer]);
 if(layer<3){
 let lit=heights[Math.max(0,Math.min(w-1,x+(x<w/2?5:-5)))]-top;
 if(lit>0)box(x,top,1,Math.min(d,lit*(.7+rand())),p[11],.19)
 }
 if(d>0)box(x,base,1,Math.max(0,Math.floor(d*.52+rand()*3-1)),p[6+layer],.68);
 if(layer===1&&rand()>.78&&d>3)box(x,base-rand()*3,1,1,'#ffdea3',.9);
 }
 }
 for(let i=0;i<w*1.6;i++){
 let x=w*rand(),y=rand(),distance=Math.abs(x/w-.5);
 box(x,horizon+y*(h-horizon),1+rand()*w*.043,1,rand()<.46?p[11]:p[8],(.33-y*.16)*(1-distance))
 }
 function pine(x,y,size,c){
 box(x,y-size,1,size,c);
 for(let j=3;j<size*.92;j++){
 let radius=Math.floor((j%Math.max(4,Math.floor(size*.12))*.055+j*.115)*(.52+rand()*.63));
 box(x-radius,y-size+j,radius*2+1,2,c)
 }
 }
 for(let l=0;l<2;l++)for(let x=0;x<w;x++){
 let edge=Math.abs(x/w-.5)*2;
 let y=Math.floor(h*(1.053+l*.045-.27*edge**3+.018*Math.sin(x*.047+l)));
 box(x,y,1,h,p[9+l]);
 if(rand()<.29)pine(x,y+3,h*(.025+rand()*.12)*edge**2,p[9+l])
 }
 for(let [x,s] of [[.018,.33],[.069,.23],[.102,.15],[.922,.21],[.958,.33],[.99,.26]])pine(x*w,h*.94,s*h,p[10]);
 ctx.globalAlpha=1
}
