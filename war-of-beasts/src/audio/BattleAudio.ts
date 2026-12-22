// Original synthesized prototype effects; no external assets or music.
type Voice = [number, number, number, OscillatorType, number];
const sounds: Record<string, Voice[]> = {
 bear:[[140,55,.14,'triangle',.8]], tiger:[[950,180,.12,'sawtooth',.35]], rabbit:[[1600,480,.09,'triangle',.6]], fox:[[440,880,.22,'sine',.8]], cat:[[1300,350,.08,'sawtooth',.3]], owl:[[520,780,.23,'sine',.7]], boar:[[95,38,.23,'triangle',1]], deer:[[330,660,.25,'sine',.7]],
 fire:[[130,65,.35,'sawtooth',.3]], arrows:[[1900,400,.25,'triangle',.6]], lightning:[[850,55,.32,'sawtooth',.4]], rocks:[[110,35,.4,'triangle',1]], fog:[[300,160,.35,'sine',.7]], march:[[220,440,.25,'triangle',.7]], wall:[[180,90,.3,'triangle',.8]], heal:[[440,880,.35,'sine',.8]],
 countdown:[[95,42,.35,'triangle',.8]], spawn:[[250,420,.12,'sine',.6]], hit:[[100,65,.055,'triangle',.45]], specialHit:[[210,68,.12,'triangle',.65],[880,330,.075,'sine',.35]], tower:[[1200,350,.09,'triangle',.5]], collapse:[[85,28,.65,'triangle',1]], evolution:[[330,990,.45,'sine',.8]], formation:[[392,784,.5,'triangle',.7]], win:[[392,784,.65,'sine',.9]], lose:[[440,110,.65,'triangle',.7]], draw:[[330,330,.35,'sine',.6]]
};
export class BattleAudio {
 private musicPaused=false; private musicTimer?: ReturnType<typeof setInterval>; private musicGain?:GainNode; private musicNext=0; private musicBeat=0;
 private ctx?: AudioContext; private master?: GainNode; private last=new Map<string,number>(); private voices=0; private muted=false; private resultPlayed=false;
 unlock(){try{if(!this.ctx){this.ctx=new AudioContext();this.master=this.ctx.createGain();this.master.gain.value=this.muted?0:.16;const limiter=this.ctx.createDynamicsCompressor();this.master.connect(limiter);limiter.connect(this.ctx.destination);}if(this.ctx.state==='suspended')void this.ctx.resume().then(()=>this.startMusic()).catch(()=>{});else this.startMusic();}catch{/* Audio unavailable: battle continues. */}}
 toggle(){this.muted=!this.muted;if(this.master&&this.ctx)this.master.gain.setTargetAtTime(this.muted?0:.16,this.ctx.currentTime,.025);return this.muted;}
 play(key:string){if(key==='win'||key==='lose'||key==='draw'){this.playResult(key);return;}if(this.resultPlayed)return;const c=this.ctx,m=this.master;if(!c||!m||c.state!=='running'||this.muted||this.voices>=10)return;const t=c.currentTime;if(t-(this.last.get(key)??-10)<(key==='hit'?.13:.09))return;this.last.set(key,t);for(const [a,b,d,type,vol] of sounds[key]??[]){const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(m);this.voices++;o.onended=()=>{o.disconnect();g.disconnect();this.voices--;};o.start(t);o.stop(t+d+.01);}}
 private startMusic(){
  const c=this.ctx,m=this.master;if(!c||!m||this.resultPlayed||this.musicPaused||this.musicTimer!==undefined||c.state!=='running')return;
  const bus=c.createGain();bus.gain.value=.75;bus.connect(m);this.musicGain=bus;this.musicNext=c.currentTime+.06;this.musicBeat=0;
  const note=(hz:number,t:number,d:number,vol:number,type:OscillatorType,end=hz)=>{const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+d);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(vol,t+Math.min(.09,d*.2));g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(bus);o.onended=()=>{o.disconnect();g.disconnect();};o.start(t);o.stop(t+d+.01);};
  const melody=[146.83,0,174.61,0,196,0,220,196,146.83,0,130.81,0,110,0,130.81,0];
  const tick=()=>{if(c.state!=='running'||this.resultPlayed)return;if(this.musicNext<c.currentTime)this.musicNext=c.currentTime+.03;while(this.musicNext<c.currentTime+.25){const i=this.musicBeat++%16,t=this.musicNext;if(i%4===0){note(73.42,t,.5,.45,'sine',42);note(i<8?73.42:65.41,t,2.4,.28,'triangle');}if(melody[i])note(melody[i]*2,t,.85,.32,'triangle');this.musicNext+=.65;}};
  tick();this.musicTimer=setInterval(tick,100);
 }
 pauseMusic(){this.musicPaused=true;this.stopMusic();}
 resumeMusic(){this.musicPaused=false;this.unlock();}
 private stopMusic(){if(this.musicTimer!==undefined)clearInterval(this.musicTimer);this.musicTimer=undefined;if(this.musicGain&&this.ctx){const bus=this.musicGain;bus.gain.setTargetAtTime(0,this.ctx.currentTime,.025);setTimeout(()=>bus.disconnect(),150);}this.musicGain=undefined;}
 private playResult(key:'win'|'lose'|'draw'){
  if(this.resultPlayed)return;this.resultPlayed=true;this.stopMusic();
  const c=this.ctx,m=this.master;if(!c||!m||this.muted)return;
  const notes=key==='win'?[392,494,587,784]:key==='lose'?[392,330,262,196]:[330,330];
  const schedule=()=>{if(this.ctx!==c||this.muted||c.state!=='running')return;
   notes.forEach((hz,i)=>{const t=c.currentTime+.03+i*.22,d=i===notes.length-1?.65:.28;
    const o=c.createOscillator(),g=c.createGain();o.type=key==='win'?'triangle':'sine';o.frequency.value=hz;
    g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.85,t+.035);g.gain.exponentialRampToValueAtTime(.001,t+d);
    o.connect(g);g.connect(m);o.onended=()=>{o.disconnect();g.disconnect();};o.start(t);o.stop(t+d+.01);
   });};
  if(c.state==='running')schedule();else void c.resume().then(schedule).catch(()=>{});
 }
 dispose(){this.stopMusic();if(this.ctx)void this.ctx.close().catch(()=>{});this.ctx=undefined;this.master=undefined;this.last.clear();}
}
