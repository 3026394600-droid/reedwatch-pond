/* Run from any directory with Node.js 24. Writes a deterministic report next to this file. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const base=__dirname,file=s=>path.join(base,s),read=s=>fs.readFileSync(file(s),'utf8');
const M=require('./reference/rules.js'),L=require('./reference/level.js');
const spec=JSON.parse(read('examples.json')),plans=JSON.parse(read('traces.json')),results=[];
const ok=(s,c,a)=>assert.equal(M.command(s,c,a),'ok',[s.round+1,s.step,c,a].join(' '));
const launch=(s,row)=>{
 if(s.phase==='tally')ok(s,'next');
 assert.equal(s.phase,'build');assert.match(row,/^[bf-]{3}$/);
 [...row].forEach((t,i)=>{
  if(t==='-')return;
  const tool=t==='b'?'bell':'fan';
  if(s.tool!==tool)ok(s,'select',tool);
  ok(s,'pad',i)
 });
 ok(s,'launch')
};
function test(req,id,fn){
 let data={req,id};
 try {results.push({...data,pass:true,...fn()})}
 catch(e){results.push({...data,pass:false,error:e.message})}
}
function run(name){
 const s=M.initial(),checks=[],frames=[];
 for(const row of plans[name]){
  launch(s,row[0]);
  const p=M.preview(s),before=s.fish;
  let old=s.score,count=0;
  assert.equal(M.command(s,'pad',0),'locked');
  while(s.phase==='fly'){
   assert(s.step<500,'no result after 500 ticks');
   const e=M.step(s);
   if(s.step<p.cross){assert.equal(s.fish,before);assert.equal(s.score,old)}
   if(!e)continue;
   frames.push([s.round+1,s.clock,e.kind,e.n??0]);
   if(e.kind==='chime'){
    assert.equal(s.step,L.first+count*L.interval);
    assert.equal(e.n,Math.min(L.perRing,Math.max(0,p.count-count*L.perRing)));count++
   }else if(e.kind==='cross'||e.kind==='lost'){
    assert.equal(s.step,p.cross);assert.equal(s.fish,Math.max(0,before-p.leak));
    assert.equal(s.turned+s.lost,p.count);assert.equal(count,p.rings)
   }
  }
  const log=s.log.at(-1);
  const actual=[s.pads.map(t=>t?.[0]??'-').join(''),s.phase,s.fish,s.ring,s.turned,s.lost,s.score,s.step,s.clock,M.free(s)];
  assert.deepEqual(actual,row);
  assert.equal(log.leak,s.lost);assert.equal(s.log.length,s.round+1);checks.push(actual);
 }
 if(name!=='probe'){
  assert.equal(s.finishCount,1);
  const terminal=structuredClone(s);
  for(const c of ['pad','next','launch','undo','select','wind']){
   assert.equal(M.command(s,c,1),'finished');assert.equal(M.step(s),null)
  }
  assert.deepEqual(s,terminal);
  const reset=M.initial();
  assert.deepEqual([reset.round,reset.fish,reset.bank,reset.pads,reset.log,reset.commands,reset.clock,reset.finishCount,reset.score],
    [0,19,6,[null,null,null],[],[],0,0,0])
 }
 for(const command of s.commands)assert(Number.isSafeInteger(command.clock)&&command.wave>=1);
 return {checks,frames,commands:s.commands}
}
test('R1','hud-contract',()=>{
 const src=read('reference/index.html');
 const ids=['round','fish','reeds','chimes','goal','weather','message','readout','bell','fan','track','go','pause','undo','how','end','ledger','water'];
 for(const id of ids)assert.equal(src.split('id="'+id+'"').length,2,id);
 assert.equal((src.match(/data-pad=/g)||[]).length,3);
 return {anchors:ids.length,requiresVisualReview:true,guide:'PLAY.md'}
});
for(const id of ['win','loss','probe'])test('R2',id,()=>{
 const play=run(id);assert.deepEqual(play,run(id),'replay diverged');return play
});
test('R2','funds-and-replace',()=>{
 const s=M.initial();
 ok(s,'pad',0);assert.equal(M.free(s),2);
 const before=structuredClone(s);assert.equal(M.command(s,'pad',1),'insufficient');assert.deepEqual(s,before);
 ok(s,'select','fan');ok(s,'pad',0);assert.equal(M.free(s),4);
 ok(s,'pad',0);assert.equal(M.free(s),6);ok(s,'undo');assert.equal(M.free(s),4);
 assert.equal(M.preview(s).rings,0);assert.equal(M.preview(s).leak,16);
 ok(s,'undo');assert.equal(M.free(s),2);ok(s,'undo');assert.equal(M.free(s),6);
 assert.equal(M.command(s,'undo'),'empty');assert.equal(M.command(s,'pad',3),'invalid');
 ok(s,'launch');while(s.phase==='fly'&&s.step<500)M.step(s);ok(s,'next');
 assert.equal(M.free(s),9);assert.deepEqual(s.pads,[null,null,null]);
 return {nextReeds:M.free(s)}
});
test('R2','wind-window',()=>{
 const checks=[];
 for(const f of [53,54,57,89,90,91]){
  const s=M.initial();launch(s,'bf-');for(let i=0;i<f;i++)M.step(s);
  const a=M.command(s,'wind'),yes=f>=54&&f<90;
  assert.equal(a,yes?'ok':'unavailable');assert.equal(M.command(s,'wind'),'unavailable');
  while(s.phase==='fly'&&s.step<500)M.step(s);
  assert.deepEqual([s.ring,s.lost,s.fish],[yes?5:4,yes?1:4,yes?18:15]);checks.push([f,a,s.ring,s.lost])
 }
 return {checks}
});
test('R2','fixed-frame',()=>{
 const samples=[];
 for(const [hz,mult] of [[30,1],[60,1],[120,1],[60,2],[60,4],[43,4]]){
  const s=M.initial(),timer=new M.Clock();launch(s,'bf-');
  for(let i=0;i<1500&&s.phase==='fly';i++)timer.feed(1000/hz,mult,()=>{M.step(s);return s.phase==='fly'});
  assert.equal(s.step,172);assert.equal(s.fish,15);assert.equal(timer.residue,0);samples.push([hz,mult,s.step])
 }
 const t=new M.Clock();assert.equal(t.feed(9000,1,()=>{}),6);assert.throws(()=>t.feed(10,3,()=>{}));
 return {samples}
});
test('R3','fixtures',()=>{
 assert.deepEqual(spec.map(x=>x.id),['T1','T2','T3','T4']);
 assert.deepEqual(spec.map(x=>x.args),[[12,2,3,2],[15,2,3,1],[9,2,3,1],[16,2,3,0]]);
 return {count:spec.length}
});
for(const {id,args,expected} of spec)test('R3',id,()=>{
 const actual=M.escapeCount(...args);return {args,expected,actual,pass:actual===expected}
});
test('R3','domain',()=>{
 let checked=0;
 for(let x=0;x<=30;x++)for(let base=0;base<=6;base++)for(let per=0;per<=5;per++)for(let hold=0;hold<=5;hold++){
  let r=x;
  for(let n=0;n<base+hold;n++)r-=Math.min(r,per);
  assert.equal(M.escapeCount(x,base,per,hold),r);checked++
 }
 for(let bad of [-1,.3,NaN,Infinity,null,undefined,'2'])assert.throws(()=>M.escapeCount(5,bad,3,2),RangeError);
 return {checked}
});
test('R1,R2,R3','kit',()=>{
 const req=[...read('TASK.md').matchAll(/^## (R\d+)\b/gm)].map(m=>m[1]);
 const rubric=read('rubric.csv').replace(/^\uFEFF/,'').trim().split(/\r?\n/).slice(1).map(v=>v.split(',')[0]);
 assert.deepEqual(req,['R1','R2','R3']);assert.deepEqual(req,rubric);
 assert.deepEqual(req,[...new Set(results.map(x=>x.req))]);
 for(const dir of ['starter','reference']){
  const html=read(dir+'/index.html');
  for(const [,relative] of html.matchAll(/(?:src|href)="([^"]+)"/g)){
   if(relative.startsWith('data:'))continue;
   const child=path.resolve(base,dir,relative);
   assert([dir,'engine'].some(d=>child.startsWith(file(d)+path.sep)),'unexpected dependency '+relative);
   assert(fs.statSync(child).size>0)
  }
 }
 assert.equal(require('./starter/solution.js').escapeCount(12,2,3,2),null,'unmodified starter only');
 assert.equal(read('starter/level.js'),read('reference/level.js'));
 return {requirements:req}
});
const data={pass:results.every(r=>r.pass),scope:'Executable tests. Complete the visual and interaction checks in PLAY.md separately.',results};
const text=JSON.stringify(data,null,2)+'\n';fs.writeFileSync(file('report.json'),text);process.stdout.write(text);
if(!data.pass)process.exitCode=1;
