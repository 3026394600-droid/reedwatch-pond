(function(){
'use strict';
const L=ReedLevel,$=id=>document.getElementById(id);
const fresh=()=>({index:0,tool:'bell',pads:L.pads.map(()=>null)});
let s=fresh();
const left=()=>L.waves[s.index].reeds-s.pads.reduce((v,k)=>v+(L.cost[k]||0),0);
const positions=L.pads.map(v=>new Phaser.Math.Vector2(v.x*960/1280,v.y*286/492));
class Workshop extends Phaser.Scene{
 create(){
  const g=this.add.graphics(),tags=positions.map(()=>this.add.text(0,0,'',{fontFamily:'system-ui',fontSize:18,resolution:2}).setOrigin(.5));
  const label=this.add.text(20,15,'',{fontFamily:'system-ui',fontSize:18,resolution:2});
  function draw(){
   const w=L.waves[s.index];
   g.clear().fillStyle(0x1b635f).fillRoundedRect(0,0,960,286,22);
   g.lineStyle(5,0xa5ddd3,.5).beginPath();
   L.route.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x*.75,y*286/492));g.strokePath();
   g.fillStyle(0xfabc61,.84).fillCircle(865,145,43);
   label.setText('来鹭 '+w.count+' 只　·　窄口在 '+L.pads[w.narrow].name+'　·　每响退 '+L.perRing+' 只');
   positions.forEach(({x,y},i)=>{
    g.fillStyle(0x113e3d).fillCircle(x,y,52).lineStyle(4,w.narrow===i?0xffb74e:0xdcefd3).strokeCircle(x,y,52);
    tags[i].setPosition(x,y).setText(L.pads[i].key+' '+L.pads[i].name+'\n'+(s.pads[i]==='bell'?'铜铃':s.pads[i]==='fan'?'蒲扇架':'空位'))
   });
   $('stats').textContent='预览第 '+(s.index+1)+' 波　初始鱼苗 '+L.fish+'　余苇 '+left();
   for(let k of ['fan','bell'])$(k).setAttribute('aria-pressed',String(s.tool===k))
  }
  function action(k){
   let message='已选择'+(k==='fan'?'蒲扇架':'铜铃');
   if(k==='reset'){s=fresh();message='已重置'}
   else if(k==='wave'){s={...fresh(),index:(s.index+1)%L.waves.length};message='预览波次，按本波基础补给重新布防'}
   else if(k==='bell'||k==='fan')s.tool=k;
   else if(Number.isInteger(k)&&positions[k]){
    const old=s.pads[k];s.pads[k]=old===s.tool?null:s.tool;
    message=L.pads[k].name+(s.pads[k]?'已放置':'已拆除');
    if(left()<0){s.pads[k]=old;message='芦苇不足'}
   }else if(k==='trial'){
    const w=L.waves[s.index];
    const base=s.pads.filter(a=>a==='bell').length*L.bellRings;
    const hold=base?s.pads.reduce((v,a,i)=>v+(a==='fan'?(i===w.narrow?L.narrowSteps:L.fanSteps):0),0):0;
    const args=[w.count,base,L.perRing,hold],value=escapeCount(...args);
    message='escapeCount('+args.join(', ')+') → '+(value===null?'待实现，请编辑 solution.js':'漏 '+value+' 只')
   }else return;
   $('echo').textContent=message;draw()
  }
  const buttons=['bell','fan','trial','wave','reset'];
  buttons.forEach(k=>$(k).onclick=()=>action(k));
  const key=e=>{
   if(e.altKey||e.metaKey||e.ctrlKey||e.repeat)return;
   const name={'1':0,'2':1,'3':2,b:'bell',f:'fan',' ':'trial',n:'wave',r:'reset'}[e.key.toLowerCase()];
   if(name!==undefined){e.preventDefault();action(name)}
  };
  const canvas=this.game.canvas;
  const click=e=>{
   const r=canvas.getBoundingClientRect();
   const pt=new Phaser.Math.Vector2((e.clientX-r.left)*960/r.width,(e.clientY-r.top)*286/r.height);
   if(e.isPrimary&&e.button===0)action(positions.findIndex(p=>pt.distance(p)<=52))
  };
  canvas.addEventListener('pointerdown',click);window.addEventListener('keydown',key);
  this.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>{
   canvas.removeEventListener('pointerdown',click);window.removeEventListener('keydown',key);
   buttons.forEach(k=>$(k).onclick=null)
  });draw()
 }
}
new Phaser.Game({parent:'stage',type:Phaser.CANVAS,width:960,height:286,banner:false,
 transparent:true,audio:{noAudio:true},input:{mouse:false,touch:false,keyboard:false},scene:Workshop});
})();
