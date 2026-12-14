// Original synthesized prototype effects; no external assets or music.
type Voice = [number, number, number, OscillatorType, number];
const sounds: Record<string, Voice[]> = {
 bear:[[140,55,.14,'triangle',.8]], tiger:[[950,180,.12,'sawtooth',.35]], rabbit:[[1600,480,.09,'triangle',.6]], fox:[[440,880,.22,'sine',.8]], cat:[[1300,350,.08,'sawtooth',.3]], owl:[[520,780,.23,'sine',.7]], boar:[[95,38,.23,'triangle',1]], deer:[[330,660,.25,'sine',.7]],
 fire:[[130,65,.35,'sawtooth',.3]], arrows:[[1900,400,.25,'triangle',.6]], lightning:[[850,55,.32,'sawtooth',.4]], rocks:[[110,35,.4,'triangle',1]], fog:[[300,160,.35,'sine',.7]], march:[[220,440,.25,'triangle',.7]], wall:[[180,90,.3,'triangle',.8]], heal:[[440,880,.35,'sine',.8]],
 spawn:[[250,420,.12,'sine',.6]], hit:[[100,65,.055,'triangle',.45]], tower:[[1200,350,.09,'triangle',.5]], collapse:[[85,28,.65,'triangle',1]], evolution:[[330,990,.45,'sine',.8]], formation:[[392,784,.5,'triangle',.7]], win:[[392,784,.65,'sine',.9]], lose:[[440,110,.65,'triangle',.7]], draw:[[330,330,.35,'sine',.6]]
};
export class BattleAudio {
 private ctx?: AudioContext; private master?: GainNode; private last=new Map<string,number>(); private voices=0; private muted=false;
 unlock(){try{if(!this.ctx){this.ctx=new AudioContext();this.master=this.ctx.createGain();this.master.gain.value=this.muted?0:.16;const limiter=this.ctx.createDynamicsCompressor();this.master.connect(limiter);limiter.connect(this.ctx.destination);}if(this.ctx.state==='suspended')void this.ctx.resume().catch(()=>{});}catch{/* Audio unavailable: battle continues. */}}
 toggle(){this.muted=!this.muted;if(this.master&&this.ctx)this.master.gain.setTargetAtTime(this.muted?0:.16,this.ctx.currentTime,.025);return this.muted;}
 play(key:string){const c=this.ctx,m=this.master;if(!c||!m||c.state!=='running'||this.muted||this.voices>=10)return;const t=c.currentTime;if(t-(this.last.get(key)??-10)<(key==='hit'?.13:.09))return;this.last.set(key,t);for(const [a,b,d,type,vol] of sounds[key]??[]){const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(m);this.voices++;o.onended=()=>{o.disconnect();g.disconnect();this.voices--;};o.start(t);o.stop(t+d+.01);}}
 dispose(){if(this.ctx)void this.ctx.close().catch(()=>{});this.ctx=undefined;this.master=undefined;this.last.clear();}
}
