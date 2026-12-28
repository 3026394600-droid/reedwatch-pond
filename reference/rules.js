/* Headless deterministic model used by both Phaser scenes and verify.cjs. */
(function(scope) {
  'use strict';
  const L=typeof module!=='undefined' && module.exports ? require('./level.js') : scope.ReedLevel;
  const valid=n=>Number.isSafeInteger(n)&&n>=0;
  function escapeCount(arrivals,base,per,hold) {
    if (![arrivals,base,per,hold].every(valid)) throw new RangeError('Four non-negative integers required');
    return Math.max(0,arrivals-(base+hold)*per);
  }
  function initial() {
    return {phase:'build',round:0,step:0,clock:0,fish:L.fish,bank:L.waves[0].reeds,
      tool:'bell',pads:L.pads.map(()=>null),history:[],wind:false,ring:0,turned:0,
      lost:0,lossTotal:0,secured:0,log:[],commands:[],finishCount:0,score:0};
  }
  const wave=s=>L.waves[s.round];
  const free=s=>s.bank-s.pads.reduce((n,t)=>n+(t?L.cost[t]:0),0);
  function preview(s) {
    const w=wave(s);let base=0,delay=0;
    s.pads.forEach((t,i)=>{
      if(t==='bell')base+=L.bellRings;
      if(t==='fan')delay+=(i===w.narrow?L.narrowSteps:L.fanSteps);
    });
    // A fan alone can slow a bird but cannot ring a missing bell.
    const hold=base?delay+(s.wind?L.wind.bonus:0):0;
    const leak=escapeCount(w.count,base,L.perRing,hold);
    const rings=base+hold;
    const cross=L.first+Math.max(0,rings-1)*L.interval+L.transit;
    return {count:w.count,base,delay,hold,rings,leak,repel:w.count-leak,cross,end:cross+L.rest};
  }
  const terminal=s=>s.phase==='won'||s.phase==='lost';
  const canWind=s=>s.phase==='fly' && !s.wind && s.pads.includes('fan') && s.pads.includes('bell') &&
    s.step>=L.wind.from && s.step<L.wind.to;
  function mark(s,cmd,arg) {
    s.commands.push({clock:s.clock,wave:s.round+1,step:s.step,cmd,arg:arg??null});
  }
  function command(s,cmd,arg) {
    if(terminal(s))return 'finished';
    if(cmd==='wind') {
      if(!canWind(s))return 'unavailable';
      s.wind=true;mark(s,cmd);return 'ok';
    }
    if(cmd==='next'&&s.phase==='tally') {
      mark(s,cmd);
      const carry=Math.min(free(s),L.reserve);s.round++;
      s.bank=carry+wave(s).reeds;
      s.phase='build';s.wind=false;s.step=0;s.ring=0;s.turned=0;s.lost=0;
      s.tool='bell';s.pads.fill(null);s.history=[];return 'ok';
    }
    if(s.phase!=='build')return 'locked';
    if (cmd==='select') {
      if(arg!=='fan'&&arg!=='bell')return 'invalid';
      s.tool=arg;
    } else if(cmd==='pad') {
      if(!valid(arg)||arg>=s.pads.length)return 'invalid';
      const prev=s.pads[arg],next=prev===s.tool?null:s.tool;
      const charge=(next?L.cost[next]:0)-(prev?L.cost[prev]:0);
      if(charge>free(s))return 'insufficient';
      s.history.push(s.pads.slice());s.pads[arg]=next;
    } else if(cmd==='undo') {
      if(!s.history.length)return 'empty';
      s.pads=s.history.pop();
    } else if(cmd==='launch') {
      s.phase='fly';s.step=0;s.history=[];
    } else return 'invalid';
    mark(s,cmd,arg);return 'ok';
  }
  function step(s) {
    if(s.phase!=='fly')return null;
    s.clock++;s.step++;
    const p=preview(s);
    const offset=s.step-L.first;
    if(offset>=0&&offset%L.interval===0&&s.ring<p.rings) {
      const n=Math.min(L.perRing,p.count-s.turned);s.turned+=n;s.ring++;
      return {kind:'chime',n,ring:s.ring};
    }
    if(s.step===p.cross) {
      if(s.turned+s.lost>p.count||s.turned!==p.repel) throw Error('Flock and chime counts diverged');
      s.lost=p.leak;s.lossTotal+=p.leak;
      s.fish=Math.max(0,s.fish-p.leak);
      s.secured+=s.turned;
      s.score+=s.turned*10+(p.leak===0?40:0);
      s.log.push({wave:s.round+1,clock:s.clock,spawn:p.count,base:p.base,hold:p.hold,
        wind:s.wind,ring:s.ring,turned:s.turned,leak:s.lost,fish:s.fish,score:s.score,layout:s.pads.slice()});
      if(s.fish===0){s.phase='lost';s.finishCount++}
      return {kind:s.phase==='lost'?'lost':'cross',n:p.leak};
    }
    if(s.step===p.end) {
      if(s.round===L.waves.length-1){s.phase='won';s.finishCount++}
      else s.phase='tally';
      return {kind:s.phase};
    }
    return null;
  }
  // Convert elapsed time to whole simulation frames. Drop very long suspended gaps.
  class Clock {
    constructor(){this.residue=0}
    reset(){this.residue=0}
    feed(ms,speed,onTick){
      if(!(ms>=0&&Number.isFinite(ms))||![1,2,4].includes(speed))throw Error('clock input');
      this.residue+=Math.min(ms,200)*L.rate*speed;
      let n=0;
      while(this.residue>=1000-1e-7){
        this.residue-=1000;n++;
        if(onTick()===false){this.reset();break}
      }
      return n;
    }
  }
  const api={initial,wave,free,preview,terminal,command,step,canWind,escapeCount,Clock};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else scope.ReedModel=api;
})(globalThis);
