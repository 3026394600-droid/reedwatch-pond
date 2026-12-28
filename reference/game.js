/* Reedwatch · Phaser scenes, procedural sprites and input. */
(function () {
'use strict';
const M=ReedModel,L=ReedLevel,A=ReedArt,D=document;
const by=id=>D.getElementById(id),all=q=>[...D.querySelectorAll(q)];
const set=(id,x)=>{const e=by(id);if(e.textContent!==String(x))e.textContent=x};
const portrait=matchMedia('(max-aspect-ratio:9/10)');
const box=()=>portrait.matches?[760,720]:[1280,492];
const padnum=x=>String(x).padStart(2,'0');
const clamp=x=>Math.min(1,Math.max(0,x));
const lerp=(a,b,t)=>a+(b-a)*t;
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
const PI=Math.PI,TAU=2*PI;
let state=M.initial(),speed=1,sound=true,modal='',live=null,expanded=false,waiting=false;
let audio=null;
function tap(kind){
 if(!sound||!(window.AudioContext||window.webkitAudioContext))return;
 try{
  audio??=new (window.AudioContext||window.webkitAudioContext)();
  if(audio.state==='suspended')audio.resume().catch(()=>{});
  // A single impact with inharmonic partials, no recorded samples or melody.
  const t=audio.currentTime,chime=kind==='ring';
  const list=chime?[[729,.052,.35],[1711,.024,.26],[3258,.012,.18]]:kind==='loss'?[[119,.072,.21],[236,.036,.11]]:[[344,.032,.069],[702,.017,.044]];
  for(let [hz,vol,length] of list){
   const o=audio.createOscillator(),g=audio.createGain();
   o.frequency.value=hz;g.gain.setValueAtTime(.0001,t);
   g.gain.exponentialRampToValueAtTime(vol,t+.004);
   g.gain.exponentialRampToValueAtTime(.0001,t+length);
   o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+length+.004)
  }
 }catch(_){sound=false;by('audio').setAttribute('aria-pressed','false')}
}
function paintTools(){
 function layer(c,x,y,a,k,fn,ox,oy){
  c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);c.translate(-ox,-oy);fn(c);c.restore()
 }
 for(let pair of [['emblem',by('emblem')],['bell',by('bell').querySelector('canvas')],['fan',by('fan').querySelector('canvas')]]){
  const [tool,img]=pair,c=img.getContext('2d');c.lineCap='round';c.lineJoin='round';
  if(tool==='emblem'){
   c.fillStyle='#f3b955';c.beginPath();c.arc(44,41,35,0,TAU);c.fill();
   layer(c,47,51,-.23,.803,A.egret,61,48);layer(c,46,50,.18,.83,A.wing,45,64)
  }else if(tool==='bell')layer(c,72,113,0,1.04,A.bell,71,103);
  else{
   c.fillStyle='#a46632';c.fillRect(66,63,12,58);
   c.fillStyle='#ffce6d';c.fillRect(67,65,5,55);
   for(let i=0;i<3;i++)layer(c,72,62,i*TAU/3-.3,1.04,A.fan,65,69);
   c.fillStyle='#824225';c.beginPath();c.arc(72,62,11,0,TAU);c.fill();
   c.fillStyle='#ffcf6e';c.beginPath();c.arc(72,61,7,0,TAU);c.fill()
  }
 }
}
paintTools();
function show(id){
 modal=id;
 by('overlay').hidden=!id;
 for(const name of ['how','break','end'])by(name).hidden=name!==id;
 for(const root of ['header','#board','footer'])D.querySelector(root).inert=!!id;
 if(id){
  by(id).scrollTop=0;
  by(id).querySelector('button').focus({preventScroll:true})
 }else if(D.activeElement?.closest('#overlay'))D.activeElement.blur();
}
const joined=(s,k)=>s.pads.includes(k);
function ledger(){
 const s=state;
 set('detail',expanded?'收起记录':'逐波记录');
 by('ledger').classList.toggle('expanded',expanded);
 by('ledger').replaceChildren(...s.log.map(w=>{
  const row=D.createElement('span'),wave=D.createElement('i');wave.textContent='第'+w.wave+'波';
  row.className=w.leak?'bad':'ok';row.append(wave,expanded?
    '　来 '+w.spawn+' · 退 '+w.turned+' · 漏 '+w.leak+' · 余 '+w.fish:
    w.leak?'漏 '+w.leak:'全守');
  return row
 }))
}
function finish(){
 const s=state,win=s.phase==='won';
 expanded=false;
 set('verdict','REEDWATCH　/　'+(win?'八汀无恙':'重整苇阵'));
 set('finish',win?'守住了 '+s.fish+' 尾鱼苗':'鱼苗告罄');
 set('record','第 '+(s.round+1)+' 波 · 惊退 '+s.secured+' 只 · 漏过 '+s.lossTotal+' 只 · '+s.score+' 分');
 set('tips',win?'守完八波。试试每波都借风，留下更多鱼苗。':'先放铜铃，再到橙色窄口摆扇。金针入区时借风，多退三只鹭。');
 ledger();show('end')
}
function track(){
 const s=state;
 const label=D.createElement('em');label.textContent='漏鹭';
 by('track').replaceChildren(label,...L.waves.map((w,i)=>{
  const a=D.createElement('span'),r=s.log[i];
  a.className=r?(r.leak?'missed':'cleared'):i===s.round?'active':'';
  a.textContent=r?r.leak:i===s.round?'◆':padnum(i+1);
  a.title='第'+(i+1)+'波　'+w.name+(r?'　漏鹭 '+r.leak:'　来鹭 '+w.count);
  a.setAttribute('aria-label',a.title);return a
 }))
}
function hud(){
 const s=state,w=M.wave(s),p=M.preview(s),build=s.phase==='build',fly=s.phase==='fly',tally=s.phase==='tally';
 const hasFan=joined(s,'fan'),hasBell=joined(s,'bell'),wind=M.canWind(s);
 const windowOpen=fly&&hasFan&&hasBell&&!s.wind&&s.step<L.wind.to;
 const hasResult=s.log.length>s.round;
 set('round',padnum(s.round+1));set('fish',s.fish);set('reeds',M.free(s));set('chimes',s.ring);set('goal','/ '+p.rings);
 by('fish').classList.toggle('warn',s.fish<=5);set('speed',speed+'×');
 by('audio').setAttribute('aria-pressed',String(sound));
 for(const tool of ['bell','fan']){
  by(tool).setAttribute('aria-pressed',String(build&&s.tool===tool));by(tool).disabled=!build
 }
 by('undo').disabled=!build||!s.history.length;
 all('[data-pad]').forEach((e,i)=>{
  const t=s.pads[i];e.disabled=!build;
  e.setAttribute('aria-label',L.pads[i].name+(i===w.narrow?'窄口':'')+(t==='bell'?' 铜铃':t==='fan'?' 蒲扇架':' 空位'))
 });
 set('message',w.name+'　'+w.count+' 只白鹭'+(build?'将至':hasResult?'已过':'入阵'));
 set('weather',build?'守完八波，至少留下 1 尾鱼苗':hasResult?'惊退 '+s.turned+' 只 · 漏过 '+s.lost+' 只':'已惊退 '+s.turned+' 只 · 阵中 '+(w.count-s.turned)+' 只');
 set('atRisk',hasResult?(s.lost?'失去 '+Math.min(s.lost,s.log.length>1?s.log.at(-2).fish:L.fish)+' 尾':'完整守住'):'剩余 '+s.fish+' 尾');
 by('progress').hidden=!windowOpen;
 if(windowOpen)by('progress').querySelector('i').style.left=(s.step/L.wind.to*100)+'%';
 const go=by('go');
 go.disabled=!(build||tally||wind);go.classList.toggle('hit',wind);
 if(build){
  set('go','开始第 '+(s.round+1)+' 波');
  set('readout',!s.pads.some(Boolean)?'选好设施，点浅滩搭建':!hasBell?'还缺一座铜铃':p.rings+' 响　预计惊退 '+p.repel+' · 漏 '+p.leak);
  set('subline',!hasBell&&hasFan?'蒲扇只挡不赶。铜铃每响惊退 3 只。':!hasFan?'橙色窄口放扇挡 2 拍，每响惊退 3 只。':p.base+' 响基础 + '+p.hold+' 拍挡留。开波后可再借风。')
 }else if(hasResult){
  set('go',tally?'下一波　→':'守塘结算');
  set('readout','本波惊退 '+s.turned+' · 漏 '+s.lost+' · 余苗 '+s.fish);
  set('subline',tally?'带走 '+Math.min(M.free(s),L.reserve)+' 捆余苇，下波补给 '+L.waves[s.round+1].reeds+' 捆。':'得分 '+s.score+'　·　已守 '+s.log.length+' 波')
 }else{
  set('go',wind?'借风　+1 响':windowOpen?'等待入区':s.wind?'已借风':'守塘中…');
  set('readout',wind?'现在借风，多赶三只！':'已响 '+s.ring+' / '+p.rings+'　预计漏 '+p.leak+' 只');
  set('subline',windowOpen?'指针进入金色区时点借风，或按 F。':s.wind?'顺风多得 1 响，本波已生效。':!hasBell?'本波没有铜铃，白鹭会直达育苗塘。':'每响赶走 3 只，漏过一只少一尾。')
 }
 const mark=[s.phase,s.round,s.log.length].join('/');
 if(by('track').dataset.stamp!==mark){track();by('track').dataset.stamp=mark}
}
function report(note=''){
 set('notice',note);by('subline').hidden=!!note;
 if(live)live.noteTime=note?1.65:0
}
function reset(scene){
 if(waiting)return;
 waiting=true;state=M.initial();speed=1;show('');report();hud();scene.scene.start('Pond')
}
function input(scene,cmd,arg){
 if(waiting||scene!==live)return;
 if(cmd==='reset'){reset(scene);return}
 if(modal){
  if(modal==='end'){if(cmd==='detail'){expanded=!expanded;ledger()}return}
  if(['resume','pause','help'].includes(cmd))show('');
  return
 }
 if(M.terminal(state))return;
 if(cmd==='pause'||cmd==='help'){show(cmd==='pause'?'break':'how');return}
 if(cmd==='speed'){speed=speed===4?1:speed*2;hud();return}
 if(cmd==='audio'){sound=!sound;hud();tap('click');return}
 if(cmd==='go')cmd=state.phase==='tally'?'next':state.phase==='build'?'launch':'wind';
 if(cmd==='select'&&arg==='fan'&&state.phase==='fly')cmd='wind';
 const result=M.command(state,cmd,arg);
 if(result==='insufficient'){report('芦苇不够　·　点同类设施可拆回');return}
 if(result!=='ok'){
  if(cmd==='wind'&&state.phase==='fly'&&!state.wind&&state.step<L.wind.from)report('再等等，指针还没到金色区');
  return
 }
 report();tap('click');
 if(cmd==='wind')report('已借风　+1 响');
 if(cmd==='launch'||cmd==='next')scene.timer.reset();
 hud();scene.refresh()
}
function listen(scene){
 const cleanup=[];
 function on(el,ev,fn){el.addEventListener(ev,fn);cleanup.push(()=>el.removeEventListener(ev,fn))}
 function bind(el,cmd,arg){on(el,'click',e=>{if(e.detail>0)el.blur();input(scene,cmd,arg)})}
 for(let k of ['speed','pause','audio','help','go','undo','detail'])bind(by(k),k);
 for(let k of ['bell','fan'])bind(by(k),'select',k);
 for(let k of ['resume','reset'])all('.'+k).forEach(el=>bind(el,k));
 all('[data-pad]').forEach((el,i)=>bind(el,'pad',i));
 on(window,'keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
  const key=e.key.toLowerCase();
  const spec={'1':['pad',0],'2':['pad',1],'3':['pad',2],b:['select','bell'],f:['select','fan'],
   ' ':['go'],p:['pause'],x:['speed'],h:['help'],escape:['pause'],z:['undo'],r:['reset']}[key];
  if(!spec)return;
  if(key===' '&&e.target.matches?.('button:focus-visible'))return;
  e.preventDefault();if(!e.repeat)input(scene,...spec)
 });
 on(D,'visibilitychange',()=>{if(D.hidden&&state.phase==='fly'&&!modal)show('break')});
 scene.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>{cleanup.forEach(f=>f());if(live===scene)live=null})
}

function padSprite(scene,loc,i){
 const {sx,sy,tall}=scene,x=loc.x*sx,y=loc.y*sy;
 const group=scene.add.container(x,y).setDepth(11);
 const shade=scene.add.graphics(),rim=scene.add.graphics();
 const deck=scene.add.image(0,-8,'deck'),more=scene.add.graphics();
 const bell=scene.add.image(0,5,'bell').setOrigin(.5,103/128).setScale(.94);
 const stem=scene.add.graphics();
 stem.fillStyle(0x724326);stem.fillRoundedRect(-6,-39,12,49,4);
 stem.fillStyle(0xefa454);stem.fillRoundedRect(-4,-39,5,46,3);
 const leaves=[0,1,2].map(()=>scene.add.image(0,-38,'fan').setOrigin(.5,69/118).setScale(.91));
 const hub=scene.add.graphics();hub.fillStyle(0x854624);hub.fillCircle(0,-38,10);hub.fillStyle(0xffd67f);hub.fillCircle(0,-39,6);
 const plus=scene.add.graphics();
 plus.fillStyle(0x294b42,.84);plus.fillCircle(0,-6,28);
 plus.lineStyle(2,0xffedbc,.9);plus.strokeCircle(0,-6,27);
 plus.fillStyle(0xffffde);plus.fillRoundedRect(-14,-9,28,6,3);plus.fillRoundedRect(-3,-20,6,28,3);
 const txt=scene.add.text(0,tall?72:68,'',{fontFamily:'"PingFang SC","Microsoft YaHei",sans-serif',
    fontSize:tall?24:18,fontStyle:'bold',color:'#fff7d8',resolution:2}).setOrigin(.5);
 group.add([shade,rim,deck,plus,stem,...leaves,hub,bell,more,txt]);
 const anchor=new Phaser.Math.Vector2(x,y);
 const button=all('[data-pad]')[i];button.style.left=loc.x/12.8+'%';button.style.top=loc.y/4.92+'%';
 const k=tall?.95:1;group.setScale(k);
 let kind,narrow,visiblePlus;
 const hit=vec=>((vec.x-x)/(k*77))**2+((vec.y-y+6)/(k*66))**2<=1;
 function refresh(){
  kind=state.pads[i];narrow=M.wave(state).narrow===i;
  const isFan=kind==='fan';visiblePlus=!kind&&state.phase==='build';
  plus.visible=visiblePlus;bell.visible=kind==='bell';[stem,...leaves,hub].forEach(v=>v.visible=isFan);
  txt.setText(loc.key+' '+loc.name+(narrow?(isFan?' · 挡 2 拍':' · 窄口'):''));
  txt.setColor(narrow?'#512c15':'#fff7d8');
  const h=tall?42:32,w=txt.width+(tall?32:26);
  more.clear().fillStyle(narrow?0x713522:0x153a36,.68).fillRoundedRect(-w/2,txt.y-h/2+3,w,h,h/2)
   .fillStyle(narrow?0xffbe60:0x133e39,.98).fillRoundedRect(-w/2,txt.y-h/2,w,h,h/2)
   .lineStyle(1.8,narrow?0xffef9c:0xd6e6a3,.89).strokeRoundedRect(-w/2,txt.y-h/2,w,h,h/2);
  shade.clear();if(narrow){
   shade.fillStyle(0xffb543,.32).fillEllipse(0,0,172,130);
   shade.lineStyle(5,0xffb33d,.94).strokeEllipse(0,-1,162,120)
  }
 }
 function tick(t){
  const hover=scene.over===i&&state.phase==='build';
  if(visiblePlus)plus.setScale(hover?1.18:1+Math.sin(t*2.7+i)*.045);
  if(kind==='fan')leaves.forEach((im,j)=>im.rotation=j*TAU/3+t*(state.phase==='fly'?(state.wind?6:3.1):.76));
  let since=state.step-L.first-(state.ring-1)*L.interval;
  const ringing=kind==='bell'&&state.ring&&since>=0&&since<=12;
  rim.clear();
  if(hover)rim.lineStyle(4,0xfffad1,1).strokeEllipse(0,0,164,118);
  if(ringing){
   const a=since/12;
   rim.lineStyle(5-a*3,0xfff6a6,1-a).strokeEllipse(0,0,140+a*174,108+a*129);
   bell.rotation=Math.sin(a*TAU)*.14*(1-a)
  }else bell.rotation=0
 }
 return {group,hit,anchor,refresh,tick}
}
function bird(scene,i){
 const shadow=scene.add.image(0,0,'spot').setDepth(4);
 const holder=scene.add.container(0,0).setDepth(30+i*.001);
 const body=scene.add.image(0,0,'egret');
 const wings=[0,1].map(()=>scene.add.image(-2,0,'wing').setOrigin(.5,64/70));
 holder.add([wings[1],body,wings[0]]);
 const col=i%4,row=Math.floor(i/4),wiggle=i*1.891;
 function tick(t,p){
  const s=state,step=s.step,tall=scene.tall;
  let on=i<p.count&&s.phase!=='tally'&&!M.terminal(s);
  const preview=s.phase==='build',turned=i<s.turned;
  if(preview&&i>=(tall?4:6))on=false;
  const age=step-L.first-Math.floor(i/L.perRing)*L.interval;
  if(turned&&age>=29||!turned&&step>=p.cross)on=false;
  if(!on){holder.visible=shadow.visible=false;return}
  const float=Math.sin(t*2.9+wiggle);
  let x,y,facing=1,angle=0,scale=1,alpha=1;
  if(preview){
   x=tall?53+(i%2)*76:44+(i%3)*59;
   y=(tall?413:236)+Math.floor(i/(tall?2:3))*(tall?73:78)+(i%(tall?2:3))*(tall?27:16);
   y+=float*6;angle=.19+float*.07;scale=tall?.56:.59;
  }else{
   // Use the same route as the painted current. Spread birds at the choke point.
   const pace=clamp(step/L.first);
   const leaving=smooth((step-p.cross+L.transit)/L.transit);
   const progress=lerp(.004,.635,pace)+.365*leaving;
   const center=scene.route.getPoint(progress);
   const dx=(col-1.5)*(tall?46:59)+(row%2)*16,dy=(row-(Math.ceil(p.count/4)-1)*.5)*(tall?46:35)+(col%2)*14;
   x=center.x+dx*(1-.6*leaving)+Math.sin(t*2+wiggle)*6;
   y=center.y+dy*(1-.63*leaving)+float*6;
   scale=(tall?.4:.435)+.027*Math.sin(wiggle);
   angle=Math.sin(progress*PI*3+1)*.17;
   if(turned){
    let u=clamp(age/29);facing=-1;angle=.72-Math.sin(u*PI)*.28;
    x-=u*(325+(i%3)*44);y-=u*(255+col*38);
    scale*=1+u*.33;alpha=clamp((1-u)*3.7)
   }
  }
  holder.setVisible(true).setPosition(x,y).setScale(scale*facing,scale).setRotation(angle).setAlpha(alpha);
  const z=Math.sin(t*(turned?15:10)+wiggle);
  wings[0].setScale(1,.17+(.5+z*.5)*.88);
  wings[1].setScale(.88,-.14-(.5+z*.5)*.64);
  shadow.setVisible(true).setPosition(x+4,y+25).setScale(scale*1.54,scale*.81).setAlpha(.79*alpha)
 }
 return {tick}
}
function habitat(scene){
 const {sx,sy,tall}=scene;
 scene.add.image(0,0,tall?'pond-t':'pond-w').setOrigin(0);
 const points=L.route.map(([x,y])=>new Phaser.Math.Vector2(x*sx,y*sy));
 scene.route=new Phaser.Curves.Spline(points);
 const water=scene.add.graphics().setDepth(1);
 const current=scene.route.getSpacedPoints(99);
 for(let i=1;i<current.length-4;i++){
  const {x,y}=current[i];if(x<4)continue;
  if(i%15===10){
   const next=current[i+1],a=Math.atan2(next.y-y,next.x-x);
   const u=Math.cos(a),v=Math.sin(a);
   water.lineStyle(3.5,0xffeda3,.92).beginPath().moveTo(x-u*5-v*6,y-v*5+u*6).lineTo(x+u*5,y+v*5)
        .lineTo(x-u*5+v*6,y-v*5-u*6).strokePath()
  }else if(i%15!==9&&i%15!==11){
   water.fillStyle(0xd8f6c8,.72).fillCircle(x,y,tall?2.75:2.4)
  }
 }
 const width=1280*sx,height=492*sy;
 const leaves=Array.from({length:24},(_,i)=>scene.add.image(0,0,i%4?'leaf':'petal').setScale(.45+(i%7)*.07).setDepth(2));
 const fish=Array.from({length:L.fish},(_,i)=>scene.add.image(0,0,'fish').setScale(.57).setDepth(3));
 const waves=scene.add.graphics().setDepth(2);
 const glint=scene.add.graphics().setDepth(24);
 const ox=1150*sx,oy=245*sy;
 function tick(t,p){
  waves.clear();
  for(let i=0;i<26;i++){
   const x=((.15+42.163*i)*112.865+t*8)%width,y=height*(.221+(i*97%36)*.016);
   const l=14+9*Math.sin(i*7.68+t*2.04);
   waves.lineStyle(1.6,0xf4ffe8,.14+.1*Math.cos(t*2.04+i)).lineBetween(x-l*.5,y,x+l*.5,y)
  }
  leaves.forEach((leaf,i)=>{
   const q=i*51.17+t*.75;
   leaf.setPosition((i*301.6+9*t)%width,((i*87+136)%height)+Math.sin(q)*9).setRotation(i+Math.sin(q))
  });
  fish.forEach((e,i)=>{
   e.visible=i<state.fish;
   if(!e.visible)return;
   const a=t*(i<7?.51:.39)+(i<7?i/7:(i-7)/12)*TAU;
   const r=(i<7?.37:.81)+.037*Math.sin(i+t*1.7);
   const rx=(tall?51:89)*r,ry=(tall?113:77)*r;
   const dy=Math.cos(a)*ry,dx=-Math.sin(a)*rx;
   e.setPosition(ox+Math.cos(a)*rx,oy+Math.sin(a)*ry);
   e.setRotation(Math.atan2(dy,dx)+Math.sin(11*t+i)*.11).setScale((tall?.4:.49)+i%4*.039)
  });
  glint.clear();
  if(state.phase==='fly'&&state.step>=p.cross){
   const q=clamp((state.step-p.cross)/L.rest);
   glint.lineStyle(5,state.lost?0xff8350:0xd9ff93,1-q).strokeEllipse(ox,oy,(tall?121:189)+q*75,(tall?222:167)+q*68)
  }
 }
 return {tick}
}

function layout(scene){
 const [w,h]=box();
 scene.tall=portrait.matches;scene.sx=w/1280;scene.sy=h/492;
 if(scene.scale.width!==w||scene.scale.height!==h)scene.scale.resize(w,h);
 A.setup(scene,scene.tall);scene.lake=habitat(scene);
 scene.pads=L.pads.map((v,i)=>padSprite(scene,v,i));
 scene.pads.forEach(v=>v.refresh());
 scene.birds=Array.from({length:Math.max(...L.waves.map(w=>w.count))},(_,i)=>bird(scene,i));
 scene.age=0;scene.noteTime=0;scene.over=-1;
 scene.timer=new M.Clock();live=scene;waiting=false;
 listen(scene);hud();draw(scene)
}
function draw(scene){
 const p=M.preview(state),t=scene.age;
 scene.lake.tick(t,p);
 for(let v of scene.pads)v.tick(t);
 for(let v of scene.birds)v.tick(t,p)
}
function resizeIfNeeded(scene){
 if(scene.tall===portrait.matches)return false;
 waiting=true;scene.scene.restart();report();return true
}
class Pond extends Phaser.Scene {
 constructor(){super('Pond')}
 create(){
  layout(this);
  const canvas=this.game.canvas;
  const which=e=>{
   const r=canvas.getBoundingClientRect();
   const vec=new Phaser.Math.Vector2(e.clientX-r.left,e.clientY-r.top)
     .multiply(new Phaser.Math.Vector2(this.scale.width/r.width,this.scale.height/r.height));
   return this.pads.findIndex(p=>p.hit(vec))
  };
  const move=e=>{
   this.over=state.phase==='build'?which(e):-1;
   canvas.style.cursor=this.over<0?'default':'pointer'
  };
  const out=()=>{this.over=-1;canvas.style.cursor='default'};
  const place=e=>{
   if(e.button!==0||!e.isPrimary)return;
   const i=which(e);if(i!==-1)input(this,'pad',i)
  };
  canvas.addEventListener('pointerdown',place);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerleave',out);
  this.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>{
   canvas.removeEventListener('pointerdown',place);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerleave',out);out()
  })
 }
 refresh(){this.pads.forEach(p=>p.refresh());draw(this)}
 update(_,ms){
  if(waiting||resizeIfNeeded(this)||modal)return;
  this.age+=Math.min(ms,100)/1000;
  if(this.noteTime>0){this.noteTime-=ms/1000;if(this.noteTime<=0)report()}
  if(state.phase==='fly'){
   const n=this.timer.feed(ms,speed,()=>{
    const ev=M.step(state);
    if(ev?.kind==='chime'&&ev.n)tap('ring');
    if(ev?.kind==='cross'&&ev.n)tap('loss');
    if(ev?.kind==='lost')tap('loss');
    if(ev?.kind==='tally')this.pads.forEach(v=>v.refresh());
    return state.phase==='fly'
   });
   if(n)hud();
   if(M.terminal(state)){
    waiting=true;report();this.scene.start('End');return
   }
  }
  draw(this)
 }
}
class End extends Phaser.Scene {
 constructor(){super('End')}
 create(){layout(this);finish()}
 update(){if(!waiting)resizeIfNeeded(this)}
}
const [width,height]=box();
// A 2D scene needs no post-processing. Skip shader warm-up on integrated GPUs.
const type=new URLSearchParams(location.search).get('renderer')==='gl'?Phaser.AUTO:Phaser.CANVAS;
const game=new Phaser.Game({type,width,height,disablePreFX:true,disablePostFX:true,parent:'water',
  audio:{noAudio:true},backgroundColor:'#277c70',banner:false,
  scale:{mode:Phaser.Scale.NONE,autoCenter:Phaser.Scale.NO_CENTER},
  fps:{target:60,forceSetTimeOut:false},render:{maxTextures:8,antialias:true,roundPixels:false},
  input:{keyboard:false,mouse:false,touch:false,gamepad:false},
  scene:[Pond,End]});
window.ReedWatch=Object.freeze({
 inspect(){
  const p=M.preview(state);
  return JSON.parse(JSON.stringify({...state,speed,sound,modal,p,canWind:M.canWind(state),reeds:M.free(state),
   view:live?.tall?'tall':'wide',scene:live?.scene.key,ready:!!live&&!waiting,
   renderer:game.renderer?.gl?.getParameter(game.renderer.gl.VERSION)||'Canvas',
   version:Phaser.VERSION}))
 }
});
})();
