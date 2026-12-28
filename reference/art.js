/* Reedwatch. Original brushes and geometry used to generate the local Phaser texture atlas. */
(function(scope){
'use strict';
const PI=Math.PI,T=PI*2;
const lerp=(a,b,k)=>a+(b-a)*k;
function rand(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
function circle(c,x,y,w,h,color,angle=0){
 c.beginPath();c.ellipse(x,y,Math.abs(w),Math.abs(h),angle,0,T);c.fillStyle=color;c.fill()
}
function paint(c,path,color,stroke,width=1){
 const p=typeof path==='string'?new Path2D(path):path;
 if(color){c.fillStyle=color;c.fill(p)}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
}
function blend(c,x,y,x2,y2,cols){
 const g=c.createLinearGradient(x,y,x2,y2);
 cols.forEach((color,i)=>g.addColorStop(i/(cols.length-1),color));return g
}
function glow(c,x,y,r,inside,out){
 const g=c.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,inside);g.addColorStop(1,out);return g
}
function path(c,d,col,w=1){paint(c,d,null,col,w)}
function group(c,x,y,angle,scale,draw){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);draw();c.restore()
}
function arc(c,x,y,w,h,r0,r1,col,th=1){
 c.beginPath();c.ellipse(x,y,w,h,0,r0,r1);c.strokeStyle=col;c.lineWidth=th;c.stroke()
}
function poly(c,a,col,stroke,width=1){
 c.beginPath();a.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
 if(col){c.fillStyle=col;c.fill()}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
function seedpod(c,x,y,size,angle){
 group(c,x,y,angle,size,()=>{
  circle(c,1,3,28,20,'#23484347');
  c.beginPath();c.ellipse(0,0,28,20,0,.29,T-.15);c.lineTo(2,0);c.closePath();
  c.fillStyle=blend(c,-8,-21,7,15,['#e2e684','#7fb867','#4c8b5f']);c.fill();
  c.strokeStyle='#416b4a';c.lineWidth=1;c.stroke();
  for(let i=1;i<=9;i++){
   const a=i*T/10;path(c,'M1 0 Q'+(Math.cos(a-.19)*12)+' '+(Math.sin(a-.19)*8)+' '+(Math.cos(a)*25)+' '+(Math.sin(a)*17),'#efffbb6a',.95)
  }
  arc(c,0,0,27,19,3.48,5.66,'#ffffb5c0',1.55);circle(c,-4,-5,2.1,1.65,'#e1f7cfce')
 })
}
function lotus(c,x,y,s){
 group(c,x,y,0,s,()=>{
  circle(c,1,6,17,4,'#20584638');
  for(let i=0;i<8;i++)group(c,0,2,(i-3.5)*.56,1,()=>{
   c.scale(1,.89);paint(c,'M0 0Q-12 -7 -2 -22Q10 -8 0 0Z',blend(c,0,0,0,-23,['#fb9768','#ffc8a5','#fffed8']),'#ca705c',.6)
  });
  for(let i=-1;i<=1;i++)group(c,0,2,i*.62,.82,()=>paint(c,'M0 0Q-10 -6 0 -19Q10 -6 0 0Z',blend(c,0,0,0,-19,['#fb826c','#fff9c9']),'#da776a',.65));
  circle(c,0,2,5,2.6,'#ffc149')
 })
}
function tuft(c,x,y,s,r,back=false){
 group(c,x,y,r()*.24-.12,s,()=>{
  const cl=back?['#326958','#22574a','#578356','#46724b']:['#8ba74f','#aec556','#547d39','#4d8651','#dcd76a'];
  for(let j=0;j<10;j++){
   let sx=(r()-.5)*30,dx=sx+(r()-.44)*49,dy=-12-r()*43;
   paint(c,'M'+sx+' 3 Q'+(sx-5)+' '+(dy*.56)+' '+dx+' '+dy+' Q'+(sx+3)+' '+(dy*.55)+' '+(sx+4)+' 3Z',cl[Math.floor(r()*cl.length)])
  }
  if(!back&&r()>.36)for(let n=0;n<3;n++){
   const a=(r()-.5)*31,h=-42-r()*28;
   path(c,'M0 1 Q-1 -26 '+a+' '+h,'#8b8b42',1.75);
   circle(c,a,h,3.1,9,'#8b5435',a/60);circle(c,a-1,h-1,1.1,6,'#d69951',a/60)
  }
 })
}
function stone(c,x,y,s,r){
 group(c,x,y,r()*.5-.25,s,()=>{
  circle(c,2,5,18,9,'#0f493d59');
  poly(c,[[-17,2],[-12,-7],[1,-10],[13,-6],[17,2],[13,8],[1,10],[-13,7]],'#447368');
  poly(c,[[-17,2],[-12,-7],[1,-10],[13,-6],[8,0],[-4,3]],'#94a388');
  poly(c,[[-17,2],[-12,-7],[1,-10],[5,-8],[-10,-4]],'#c3c19c');
  if(r()>.4)circle(c,6,-3,4,2,'#b3c773')
 })
}
function pond(c,W,H,isTall){
 const r=rand(isTall?771:815),sx=W/1280,sy=H/492,X=x=>x*sx,Y=y=>y*sy;
 c.fillStyle=blend(c,W*.18,-30,W*.73,H+30,['#327d78','#6eb5a0','#63afa2','#28847f','#206967']);c.fillRect(0,0,W,H);
 circle(c,X(432),Y(111),420,380,glow(c,X(432),Y(111),366,'#b4e4ac94','#bbfce000'));
 circle(c,X(1140),Y(218),260,244,glow(c,X(1140),Y(218),251,'#99e6b788','#acf9ff00'));
 // Wavering, connected shoals in the water.
 for(let i=0;i<29;i++){
  const x=r()*W,y=r()*H,w=42+r()*99,h=15+r()*58;
  c.save();c.translate(x,y);c.rotate((r()-.5)*.85);c.scale(w,h);
  paint(c,'M-1 0C-.2 -.24 -.62 -1 .15 -.95S.54 -.18 1 -.08Q.6 .76 .21 .64T-1 0Z',r()<.5?'#116a7230':'#ceffc215');c.restore()
 }
 for(let j=0;j<73;j++){
  const y=H*r(),x=r()*W;
  for(let k=0;k<7;k++){
   const p=x+(r()-.5)*119,q=y+r()*21,w=4+r()*38;
   path(c,'M'+p+' '+q+'q'+(w*.42)+' -2 '+w+' 0',k%3===0?'#16605736':'#deffdd54',.8+r()*1.8)
  }
 }
 function shore(axis,flip){
  const vertices=Array.from({length:Math.ceil(W/7)+2},(_,i)=>[i*7-3,axis((i*7-3)/W)+(r()-.5)*7]);
  const fill=(dist,color)=>{
   c.beginPath();c.moveTo(-8,-125);for(let [x,y] of vertices)c.lineTo(x,y+dist);
   c.lineTo(W+15,-120);c.closePath();c.fillStyle=color;c.fill()
  };
  c.save();if(flip){c.translate(0,H);c.scale(1,-1)}
  fill(27,'#1969653b');fill(14,'#164e4a56');fill(7,'#d9f09a76');
  fill(4,'#426955');fill(-3,'#b68a56');fill(-10,'#ead392');fill(-16,'#8daf57');fill(-24,'#5d9652');fill(-42,'#37715a');
  c.restore();
  for(let i=0;i<W/13;i++){
   const x=r()*W,sh=axis(x/W)-4;
   if(sh<3)continue;
   const y=flip?H-sh:sh;
   if(r()<.47)stone(c,x,y,(.52+r()*.83),r);
   else tuft(c,x,y+(flip?23:-5),.38+r()*.66,r,r()<.48)
  }
 }
 const edge=(v,d,a)=>v*Math.exp(-a*a/d);
 shore(t=>-5+edge(160,.014,t)+edge(68,.015,t-.48)+edge(109,.01,t-1)+14*Math.sin(t*14.5),false);
 shore(t=>9+edge(110,.02,t)+edge(67,.007,t-.32)+edge(50,.012,t-.69)+edge(92,.006,t-1)+9*Math.sin(t*19),true);
 // Shaded islands of arrowhead leaves with sunlit banks.
 for(const [cx,cy,n]of [[40,29,10],[177,60,5],[1229,28,12],[22,456,16],[395,468,6],[890,465,8],[1251,455,13],[584,11,5]]){
  for(let i=0;i<n;i++){
   const x=X(cx)+(r()-.5)*132,y=Y(cy)+(r()-.5)*64,s=.5+r()*.67;
   circle(c,x,y+9,26*s,18*s,'#204e4070');
   for(let j=0;j<11;j++){
    const a=r()*T,l=(5+r()*21)*s;
    circle(c,x+l*Math.cos(a),y+l*.75*Math.sin(a)-3,14*s,10*s,j<6?'#225f4d':j<9?'#4e8954':'#9fbb57',a)
   }
   if(r()>.55)tuft(c,x,y,s,r)
  }
 }
 for(const [x0,y0,n]of [[96,126,11],[372,52,8],[528,75,7],[1002,70,9],[1194,103,7],[151,413,11],[460,415,6],[761,432,8],[1008,402,8],[1221,367,5]]){
  const x=X(x0),y=Y(y0),scale=isTall?.8:1;
  for(let j=0;j<n;j++)seedpod(c,x+(r()-.5)*123*scale,y+(r()-.5)*62*scale,(.39+r()*.66)*scale,r()*.92-.46);
  lotus(c,x+14,y-16,.96*scale);if(n>8)lotus(c,x-22,y+8,.69*scale)
 }
 for(let i=0;i<W/10;i++){
  const x=r()*W,y=H-r()*20;
  if(x<W*.17||x>W*.84||r()>.8)tuft(c,x,y+12,r()*.84+.38,r,false)
 }
 // The fish nursery, marked by two bamboo booms and a curved fence.
 const ox=X(1150),oy=Y(245),rx=isTall?66:99,ry=isTall?121:91;
 for(let j=0;j<5;j++)arc(c,ox,oy,rx-7-j*7,ry-11-j*6,.3,T-.65,j===0?'#c3edba94':'#afe7bb30',j===0?2.2:1.4);
 for(let i=-2;i<=2;i++)arc(c,ox,oy,rx+12+i,ry+5+i,-2.57,2.42,i===0?'#edbf74':'#66482d',2.2);
 for(let j=0;j<21;j++){
  let a=-2.61+j*5.03/20,x=ox+(rx+12)*Math.cos(a),y=oy+(ry+5)*Math.sin(a);
  circle(c,x,y+3,8.7,5,'#26432c61');
  c.fillStyle=blend(c,x-5,y,x+5,y,['#744321','#cb9957','#e1c479','#583d2d']);c.fillRect(x-6,y-17,12,19);
  circle(c,x,y,6,3,'#c59c51');circle(c,x,y-16,6.2,4.2,'#f5d78b');circle(c,x,y-16,3.6,2.2,'#855d30');
  c.fillStyle='#865030';c.fillRect(x-6,y-9,12,2)
 }
 // Cut-paper grain is generated once and shared by the entire map.
 for(let j=0;j<W*H/34;j++){c.fillStyle=r()<.5?'#fffad515':'#153d3b11';c.fillRect(r()*W,r()*H,r()*2+.3,1)}
}
function deck(c){
 c.translate(91,96);
 circle(c,0,15,76,50,'#153c365c');circle(c,0,8,68,48,'#3f4131');
 for(let i=0;i<13;i++){
  const a=i*2.39996,x=Math.cos(a)*61,y=Math.sin(a)*38;
  circle(c,x,y+4,10,9,'#59412c');circle(c,x,y-2,10,9,'#ac8147');circle(c,x,y-6,9,6,'#ecc67b')
 }
 circle(c,0,-6,70,49,'#573e2d');
 c.save();c.beginPath();c.ellipse(0,-10,65,45,0,0,T);c.clip();c.rotate(-.09);
 for(let i=-3;i<=3;i++){
  const y=i*15-9;c.fillStyle=['#dbaf66','#bc854a','#d39b4d','#e1ad64','#d89b54','#c8914e','#c58844'][i+3];
  c.fillRect(-86,y-6.8,172,13.6);c.fillStyle='#ffdb8c';c.fillRect(-77,y-6.6,154,1.8);
  path(c,'M-68 '+(y+.2)+' q20 -4 43 0t42 0t43 0','#8b573e83',1.2)
 }
 c.restore();
 arc(c,0,-10,65,45,0,T,'#e4b865',3);
 for(let angle of [.3,2.84,3.81,5.61]){
  let x=54*Math.cos(angle),y=37*Math.sin(angle)-7;
  circle(c,x,y,3,2.6,'#684c31');circle(c,x-.7,y-1,1,1,'#fedda2')
 }
}
function bell(c){
 c.translate(71,103);
 circle(c,0,6,44,11,'#623e2f6b');
 for(let i of [-1,1]){
  group(c,i*31,-32,i*.085,1,()=>{
   c.fillStyle=blend(c,-5,0,6,0,['#5b3828','#c48a42','#f4ce72','#795238']);c.fillRect(-6,-34,12,69);
   arc(c,0,32,7,2,0,T,'#563728',3);
   for(let j=0;j<3;j++)arc(c,0,-26+j*3,7,2,0,T,'#be4427',2.8)
  })
 }
 paint(c,'M-49 -78 Q0 -65 49 -78 L44 -65 Q2 -56 -44 -65Z','#3a4034','#462d25',2);
 path(c,'M-46 -75Q0 -62 46 -75','#e9be68',3.8);
 path(c,'M0 -65v14','#5c412c',6);circle(c,0,-7,6,7,'#802f24');
 paint(c,'M-25 -14Q-19 -22 -17 -40Q-16 -52 0 -54Q16 -52 17 -40Q19 -22 25 -14Z',blend(c,-22,0,23,0,['#9d4f27','#f6b13e','#ffe998','#d2812c','#94422a']),'#793721',2.7);
 arc(c,0,-14,25,6,0,T,'#ab4c24',6);arc(c,0,-16,26,5,0,PI,'#ffdb68',3);
 path(c,'M-17 -35Q0 -29 17 -35M-18 -26Q0 -20 18 -26','#ad5523',2.7);
 circle(c,-8,-41,3.5,5,'#fff4b1');circle(c,-2,-30,4,4,'#a23322');
 paint(c,'M26 -69l13 4 -4 26 -7 -6 -7 4Z','#df522e','#9c382b',1.2)
}
function fan(c){
 c.translate(65,69);
 paint(c,'M-3 3L-8 -41Q-7 -55 8 -52C38 -49 48 -12 0 3Z',blend(c,0,-48,0,4,['#e1eea3','#92c764','#429b77']),'#325c42',2.2);
 for(let n=1;n<=4;n++){
  path(c,'M0 1 Q'+(n*9-15)+' -22 '+(n*7-9)+' -43','#effac291',1.5)
 }
 path(c,'M-1 1Q9 -32 8 -51','#f2dd92',3.5)
}
function egret(c){
 c.translate(61,48);
 // Streamlined white body, black trailing legs, folded neck and a long amber bill.
 path(c,'M-13 2l-32 9 -9 0 M-11 4l-29 12 -10 1','#263e3c',1.9);
 paint(c,'M-32 2Q-19 0 -13 -5Q5 -10 17 -5Q23 1 13 6Q-5 13 -32 2Z',blend(c,0,-5,1,10,['#fffdf0','#e5f2e9','#92b8b2']),'#38605b',.8);
 path(c,'M9 1C39 4 13 -12 30 -15','#477375',9);
 path(c,'M9 -1C37 2 14 -13 31 -16','#fffdf1',7);
 circle(c,32,-16,8.4,5,'#fffdf1');poly(c,[[38,-17],[59,-14],[38,-13]],'#ecab38','#826229',.55);
 circle(c,34,-16,1.7,1.7,'#214337');path(c,'M29 -20Q20 -21 15 -17','#fffcec',1.3)
}
function wing(c){
 c.translate(45,64);
 paint(c,'M11 0Q17 -19 -2 -30Q-16 -38 -34 -54L-24 -36L-36 -43L-29 -27L-36 -33Q-31 -12 -17 -4L-20 -1L-8 1Z',blend(c,0,-52,-5,3,['#fffbdf','#fffef4','#c3dfd7']),'#568783',.9);
 for(let i=0;i<3;i++)path(c,'M-12 -11 Q-21 -16 '+(-29+i*3)+' '+(-26-i*7),'#97bebb',1.35)
}
function fish(c){
 c.translate(32,18);
 paint(c,'M-6 0 Q-19 -10 -29 -11Q-21 -2 -19 0Q-22 4 -28 10Q-18 9 -6 0Z','#ffce81');
 poly(c,[[-4,0],[3,-13],[10,-2],[11,1],[4,11],[-3,1]],'#ffe4a8');
 paint(c,'M-17 0Q1 -14 17 -6Q27 0 17 6Q0 14 -17 0Z','#fff2d9','#bd843e',.7);
 circle(c,12,0,8,6,'#f07331');circle(c,-5,-1,5,4,'#ec5626');circle(c,17,-3,1.4,1.4,'#402f2a');circle(c,17,3,1.4,1.4,'#402f2a')
}
function make(scene,key,w,h,draw){
 if(scene.textures.exists(key))return;
 let t=scene.textures.createCanvas(key,w,h);let c=t.getContext();
 c.lineCap='round';c.lineJoin='round';draw(c);t.refresh()
}
function setup(scene,tall){
 const width=tall?760:1280,height=tall?720:492;
 make(scene,tall?'pond-t':'pond-w',width,height,c=>pond(c,width,height,tall));
 make(scene,'deck',182,172,deck);make(scene,'bell',142,128,bell);make(scene,'fan',130,118,fan);
 make(scene,'egret',123,93,egret);make(scene,'wing',90,70,wing);make(scene,'fish',64,36,fish);
 make(scene,'spot',48,32,c=>circle(c,24,16,23,14,'#154c4a54'));
 make(scene,'petal',14,8,c=>circle(c,7,4,6.5,3.4,'#ffd6a4'));
 make(scene,'leaf',20,11,c=>circle(c,10,5,9,4,'#bedf6c',-.17));
}
scope.ReedArt={setup,bell,fan,egret,wing,fish,rand,pond};
})(globalThis);
