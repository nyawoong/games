import { BattleAudio } from '../../audio/BattleAudio';
import Phaser from 'phaser';
import { battleLayout as L, battleTheme } from '../../config/battleLayout';
import { createBattleHud } from '../../ui/createBattleHud';
import { createBattleMap } from '../../ui/createBattleMap';
import { CharacterCardTray } from '../../ui/CharacterCardTray';
import { characters } from '../../data/characters';

import { Element, Evolution, elements, elementInfo, advantage, randomElement } from '../../data/evolution';

export type Spell = 'fire'|'fog'|'march'|'wall'|'arrows'|'lightning'|'rocks'|'heal';
const targeted=(s:Spell)=>s!=='march'&&s!=='wall';
export const spells: Record<Spell,{name:string;cost:number;cooldown:number;desc:string}> = {
 fire:{name:'화공',cost:4,cooldown:20000,desc:'화염 영역 6초'}, fog:{name:'안개',cost:3,cooldown:20000,desc:'원거리 보호 영역 10초'}, march:{name:'진군',cost:3,cooldown:20000,desc:'이동 +30% · 12초'}, wall:{name:'철벽',cost:3,cooldown:20000,desc:'피해 -30% · 12초'}, arrows:{name:'화살비',cost:3,cooldown:20000,desc:'화살비 3초'}, lightning:{name:'낙뢰',cost:4,cooldown:20000,desc:'피해 400'}, rocks:{name:'낙석',cost:4,cooldown:20000,desc:'낙석 영역 3초 · 기절 3초'}, heal:{name:'구호',cost:3,cooldown:20000,desc:'회복 영역 6초'}
};
type Point = { x: number; y: number };
type Unit = { body: Phaser.GameObjects.Container; art: Phaser.GameObjects.Graphics; bar: Phaser.GameObjects.Graphics; path: Point[]; speed: number; side: 'ally'|'enemy'; hp:number; maxHp:number; attack:number; range:number; interval:number; next:number; id:string; element?:Element; slowUntil:number; curseUntil?:number; stunUntil?:number; deepSlowUntil?:number; cost:number };
const stats: Record<string,number[]> = { bear:[900,65,22,1000], tiger:[550,120,24,850], rabbit:[260,85,125,900], fox:[300,140,105,1300], cat:[350,110,22,650], owl:[340,45,95,1000], boar:[1100,180,25,1200], deer:[320,55,100,1100] };
const speeds: Record<string, number> = { bear: 42, tiger: 66, rabbit: 78, fox: 54, cat: 90, owl: 54, boar: 48, deer: 54 };
// Role counters apply to units only, independently of elemental advantage.
const roleCounters: Record<string, readonly string[]> = {
  bear: ['cat'], tiger: ['bear'], rabbit: ['tiger'], fox: ['bear'],
  cat: ['rabbit', 'fox', 'owl', 'deer'], owl: [], boar: [], deer: [],
};
const radius = 12;
const bottom = L.field.y + L.field.height;
const bank = L.river.y + L.river.height;
const allySpawnEnd = L.buildings.ally.towers[0].y - L.buildings.towerSize.height / 2;
const enemySpawnStart = L.buildings.enemy.towers[0].y + L.buildings.towerSize.height / 2;
function inSpawnZone(p: Point, side: Unit['side']) {
  return side === 'ally' ? p.y <= allySpawnEnd - radius : p.y >= enemySpawnStart + radius;
}
type Building = ReturnType<typeof createBattleMap>[number];
function valid(p: Point, buildings: Building[], side: Unit['side'] = 'ally') {
  return p.x >= L.field.x + radius && p.x <= L.field.x + L.field.width - radius && p.y >= (side==='ally'?bank:L.field.y)+radius && p.y <= (side==='ally'?bottom:L.river.y)-radius && !buildings.some(b => b.side===side && b.hp>0 && Math.abs(p.x-b.x)<b.width/2+radius && Math.abs(p.y-b.y)<b.height/2+radius);
}
// Find a short collision-free route around expanded friendly building rectangles.
function route(start: Point, end: Point, buildings: Building[], side: Unit['side']): Point[] {
  const obstacles = buildings.filter(b=>b.side===side&&b.hp>0);
  const allowed = (p:Point)=>valid(p,buildings,side);
  const nodes = [start,end,...obstacles.flatMap(b => [-1,1].flatMap(x => [-1,1].map(y => ({x:b.x+x*(b.width/2+radius+2),y:b.y+y*(b.height/2+radius+2)})))).filter(allowed)];
  const clear = (a: Point,b: Point) => {
    const steps = Math.ceil(Math.hypot(a.x-b.x,a.y-b.y)/3);
    for(let i=0;i<=steps;i++){const t=steps?i/steps:0;if(!allowed({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t}))return false;}
    return true;
  };
  const dist=nodes.map(()=>Infinity), prev=nodes.map(()=>-1), seen=new Set<number>(); dist[0]=0;
  while(seen.size<nodes.length){let k=-1; for(let i=0;i<nodes.length;i++)if(!seen.has(i)&&(k<0||dist[i]<dist[k]))k=i;
    if(k<0||!Number.isFinite(dist[k]))break; if(k===1)break; seen.add(k);
    for(let i=0;i<nodes.length;i++){if(seen.has(i)||!clear(nodes[k],nodes[i]))continue; const d=dist[k]+Math.hypot(nodes[k].x-nodes[i].x,nodes[k].y-nodes[i].y);if(d<dist[i]){dist[i]=d;prev[i]=k;}}
  }
  const result: Point[]=[]; if(prev[1]<0)return []; for(let i=1;i>0;i=prev[i])result.unshift(nodes[i]); return result;
}
export class BattleScene extends Phaser.Scene {
  private ended = false;
  private audio = new BattleAudio();
  private activeFormations = new Set<string>();
  private zones: {spell:Spell;side:Unit['side'];p:Point;r:number;end:number;next:number;g:Phaser.GameObjects.Graphics;hit:Set<Unit>;fired?:boolean}[]=[];
  private protectedBy(u:Unit,spell:Spell):boolean {
    return this.zones.some(z=>z.spell===spell&&z.side===u.side&&z.end>this.elapsed&&(!targeted(spell)||Math.hypot(u.body.x-z.p.x,u.body.y-z.p.y)<=z.r));
  }
  private castSpell(spell:Spell,side:Unit['side'],p:Point):void {
    this.audio.play(spell);
    const r=spell==='lightning'?45:spell==='arrows'?95:spell==='rocks'?70:85;
    const durations:Record<Spell,number>={fire:6000,arrows:3000,lightning:1500,rocks:3000,heal:6000,fog:10000,march:12000,wall:12000};
    const colors:Record<Spell,number>={fire:0xff7040,arrows:0xe5d4a0,lightning:0x9cdcff,rocks:0xb59a80,heal:0x91e8a0,fog:0xb9d6e5,march:0xf3c34e,wall:0x91e8a0};
    const g=this.add.graphics().setDepth(2).setPosition(p.x,p.y);
    g.fillStyle(colors[spell],.22).fillCircle(0,0,r).lineStyle(3,colors[spell],.85).strokeCircle(0,0,r);
    this.zones.push({spell,side,p,r,end:this.elapsed+durations[spell],next:this.elapsed+(spell==='lightning'?1000:0),g,hit:new Set()});
  }
  private updateZones():void {
    for(const z of this.zones){
      if(this.elapsed>=z.end){z.g.destroy();continue;}
      const pulse=this.elapsed>=z.next;
      if(pulse)z.next+=1000;
      for(const u of this.units){
        if(u.hp<=0||Math.hypot(u.body.x-z.p.x,u.body.y-z.p.y)>z.r)continue;
        if(z.spell==='heal'&&u.side===z.side&&pulse){const n=Math.min(z.next>=z.end?30:34,u.maxHp-u.hp);if(n>0){u.hp+=n;this.floating(u,n);}}
        if(u.side===z.side)continue;
        if(z.spell==='rocks'&&!z.hit.has(u)){z.hit.add(u);this.hurt(u,150);u.stunUntil=Math.max(u.stunUntil??0,this.elapsed+3000);}
        if(z.spell==='fire'&&pulse)this.hurt(u,50);
        if(z.spell==='arrows'&&pulse)this.hurt(u,60);
        if(z.spell==='lightning'&&pulse&&!z.fired&&!z.hit.has(u)){z.hit.add(u);this.hurt(u,400);}
      }
      if(z.spell==='lightning'&&pulse)z.fired=true;
    }
    this.zones=this.zones.filter(z=>z.end>this.elapsed);
  }
  private formationLabels!: Record<Unit['side'], Phaser.GameObjects.Text>;
  private regenAt = 0;
  private burns = new Map<Unit, {amount:number; next:number; ticks:number}>();
  private formation(side:Unit['side'], element:Element):boolean {
    return new Set(this.units.filter(u=>u.hp>0&&u.side===side&&u.element===element).map(u=>u.id)).size>=3;
  }
  private boostedInterval(u:Unit):number {
    return u.interval/(this.elapsed<(u.curseUntil??0)?.8:1)/(u.element==='lightning'&&this.formation(u.side,'lightning')?1.3:1);
  }
  private updateFormations():void {
    const names:Record<Element,string>={fire:'화염진',water:'수류진',nature:'생명진',lightning:'뇌전진'};
    const current=new Set<string>();
    for(const side of ['ally','enemy'] as const){
      const active=elements.filter(e=>this.formation(side,e));
      for(const e of active){const key=side+e;current.add(key);if(!this.activeFormations.has(key))this.audio.play('formation');}
      this.formationLabels[side].setText(active.map(e=>names[e]).join(' · ')).setVisible(active.length>0);
    }
    this.activeFormations=current;
    for(const [u,b] of this.burns){
      if(u.hp<=0){this.burns.delete(u);continue;}
      if(this.elapsed>=b.next){this.hurt(u,b.amount);b.next+=1000;if(--b.ticks<=0)this.burns.delete(u);}
    }
    if(this.elapsed>=this.regenAt){
      this.regenAt=this.elapsed+1000;
      for(const u of this.units)if(u.hp>0&&u.element==='nature'&&this.formation(u.side,'nature')){
        const amount=Math.min(u.maxHp-u.hp,Math.round(u.maxHp*.05));
        if(amount>0){u.hp+=amount;this.floating(u,amount);}
      }
    }
  }
  private evolutions = {ally:new Map<string,Evolution>(),enemy:new Map<string,Evolution>()};
  private element(id:string,side:Unit['side']):Element|undefined {const e=this.evolutions[side].get(id);return e&&this.elapsed>=e.readyAt?e.element:undefined;}
  private evolutionUnlocked(side:Unit['side']){return this.buildings.some(b=>b.side===side&&b.kind==='tower'&&b.hp<=0);}
  private cost(c:typeof characters[number],side:Unit['side']='ally'){return c.cost+(this.element(c.id,side)?1:0);}
  private strike(u:Unit,target:Unit|Building,amount:number){
    if('body' in target){if((['rabbit','fox','deer'].includes(u.id))&&this.protectedBy(target,'fog'))return;if(roleCounters[u.id]?.includes(target.id))amount*=1.2;if(u.element&&target.element===advantage[u.element])amount*=1.1;if(u.element==='water'){target.slowUntil=this.elapsed+1500;if(this.formation(u.side,'water'))target.deepSlowUntil=this.elapsed+1500;}}
    this.hurt(target,Math.round(amount));
    if('body' in target&&target.hp>0&&u.id==='deer'){target.curseUntil=this.elapsed+2000;}
    if('body' in target&&target.hp>0&&u.element==='fire'&&this.formation(u.side,'fire')){
      const old=this.burns.get(target);this.burns.set(target,{amount:Math.max(old?.amount??0,Math.round(amount*.2)),next:old?.next??this.elapsed+1000,ticks:2});
    }
  }
  private overtime = false;
  private elapsed = 0;
  private practice=false;
  private matchStart=0;
  private overtimeTowers = 0;
  private reward: (u: Unit) => void = () => {};
  private finish: (result: string) => void = () => {};
  private units: Unit[] = [];
  private defenseNext = new Map<Building, number>();
  private buildings: ReturnType<typeof createBattleMap> = [];
  constructor() { super('BattleScene'); }
  create(data?: {spells?:Spell[];deck?:number[];level?:number;tutorial?:boolean}): void {
    this.audio=new BattleAudio();this.activeFormations.clear();
    const unlock=()=>this.audio.unlock();this.input.on('pointerdown',unlock);
    const mute=this.add.text(510,8,'♪',{fontSize:'20px',color:'#ffffff',backgroundColor:'#263b36',padding:{x:5,y:3}}).setOrigin(.5,0).setDepth(19).setInteractive({useHandCursor:true});
    mute.on('pointerup',()=>mute.setText(this.audio.toggle()?'×':'♪'));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>{this.input.off('pointerdown',unlock);this.audio.dispose();});
    const level=Math.max(1,Math.min(5,data?.level??3));
    const tutorial=!!data?.tutorial;this.practice=tutorial;this.matchStart=0;
    let lesson=0, summons=0, casts=0, kills=0;
    const chosenSpells=data?.spells?.length===2?data.spells:['fire','wall'] as Spell[];
    const deck=data?.deck?.length===6?data.deck:[0,1,2,3,4,5];
    const enemySpells=Phaser.Utils.Array.Shuffle(Object.keys(spells) as Spell[]).slice(0,2);
    const enemyDeck=Phaser.Utils.Array.Shuffle([...characters]).slice(0,6);
    let spell:Spell=chosenSpells[0];
    this.zones=[];
    let spellReady=0,enemySpellReady=0,aiming=false;
    this.units = []; this.burns.clear(); this.regenAt=0;
    this.evolutions.ally.clear();this.evolutions.enemy.clear();
    this.damageLabels.clear();
    this.ended = false; this.overtime = false; this.elapsed = 0; this.overtimeTowers = 0;
    this.defenseNext.clear();
    this.cameras.main.setBackgroundColor(battleTheme.background);
    this.buildings = createBattleMap(this);
    const hud = createBattleHud(this);
    this.formationLabels={ally:this.add.text(L.width/2,bank+18,'',{fontSize:'15px',color:'#ffe49a',stroke:'#17282d',strokeThickness:3}).setOrigin(.5).setDepth(7).setVisible(false),enemy:this.add.text(L.width/2,L.river.y-18,'',{fontSize:'15px',color:'#ffe49a',stroke:'#17282d',strokeThickness:3}).setOrigin(.5).setDepth(7).setVisible(false)};
    const ghost = this.add.graphics().setDepth(8).setVisible(false);
    let modal:Phaser.GameObjects.Container|undefined;
    let choiceTimer:Phaser.Time.TimerEvent|undefined;
    const closeModal=()=>{choiceTimer?.remove();choiceTimer=undefined;modal?.destroy();modal=undefined;tray.setLocked(false);};
    const openEvolution=(index:number)=>{
      aiming=false;const c=characters[index];if(this.ended||modal||!this.evolutionUnlocked('ally')||coins<3||this.evolutions.ally.has(c.id))return;
      coins-=3;sync();tray.setLocked(true);ghost.setVisible(false);
      modal=this.add.container(L.width/2,L.height/2).setDepth(15);
      modal.add(this.add.rectangle(0,0,L.width,L.height,0x101f25,.62).setInteractive());
      modal.add(this.add.rectangle(0,0,L.width*.6,310,0x263b36).setStrokeStyle(2,0xd7bb72));
      const title=this.add.text(0,-130,`${c.name} ${c.job} 전직`,{fontFamily:battleTheme.font,fontSize:'22px',color:'#ffffff'}).setOrigin(.5);modal.add(title);
      const timer=this.add.text(0,-99,'5초',{fontSize:'18px',color:'#f3ce55'}).setOrigin(.5);modal.add(timer);modal.add(this.add.text(0,143,'공통 공격력·체력 +20%',{fontSize:'13px',color:'#f3ce55'}).setOrigin(.5));
      const choose=(element:Element)=>{if(!modal||this.ended)return;this.evolutions.ally.set(c.id,{element,readyAt:this.elapsed+2000});this.audio.play('evolution');tray.setEvolution(index,element,2);closeModal();sync();};
      elements.forEach((e,i)=>{const info=elementInfo[e],x=(i%2?1:-1)*75,y=-37+Math.floor(i/2)*103;const rect=this.add.rectangle(x,y,140,91,0x344b43).setStrokeStyle(2,info.color).setInteractive({useHandCursor:true});modal!.add(rect);modal!.add(this.add.text(x,y-14,info.name,{fontSize:'23px',color:'#'+info.color.toString(16)}).setOrigin(.5));modal!.add(this.add.text(x,y+17,info.desc,{fontSize:'13px',color:'#ffffff'}).setOrigin(.5));rect.on('pointerdown',()=>choose(e));});
      let remaining=5;choiceTimer=this.time.addEvent({delay:1000,repeat:4,callback:()=>{remaining--;timer.setText(`${remaining}초`);if(!remaining)choose(randomElement());}});
    };
    const tray = new CharacterCardTray(this, {
      preview: (p,c)=>{ aiming=false;if(this.ended)return; const ok=valid(p,this.buildings)&&inSpawnZone(p,"ally")&&coins>=this.cost(c); ghost.clear().setVisible(true).setPosition(p.x,p.y); ghost.fillStyle(c.color,.45).fillCircle(0,0,18); ghost.lineStyle(2,ok?0x91e8a0:0xff7777).strokeCircle(0,0,21); },
      drop: (p,c)=>{ghost.setVisible(false); if(!this.ended && coins>=this.cost(c) && valid(p,this.buildings)&&inSpawnZone(p,"ally")&&this.spawn(c,{x:p.x,y:p.y})){coins-=this.cost(c);summons++;sync();}},
      cancel: ()=>ghost.setVisible(false),
      evolve:openEvolution,
      spell:(i,p)=>{spell=chosenSpells[i];if(p){if(inField(p))cast(p);return;}if(targeted(spell))aiming=true;else cast({x:L.width/2,y:bank+65});},
      spellPreview:(i,p)=>{ghost.clear().setVisible(true).setPosition(p.x,p.y);ghost.lineStyle(2,inField(p)?0xffd76a:0xff7777).strokeCircle(0,0,chosenSpells[i]==='lightning'?45:chosenSpells[i]==='arrows'?95:chosenSpells[i]==='rocks'?70:85);},
    },deck,chosenSpells.map(id=>({...spells[id],icon:({fire:'火',fog:'霧',march:'進',wall:'盾',arrows:'矢',lightning:'雷',rocks:'石',heal:'癒'})[id]})));
    tray.reveal();
    let coins = tutorial?10:5, enemyCoins = 5;
    const palace=L.buildings.ally.palace;
    const spellLabel=this.add.text(palace.x,palace.y+L.buildings.palaceSize.height/2+L.buildings.decoration.healthGap+L.buildings.decoration.healthHeight+10,'',{fontSize:'20px',color:'#ffffff',stroke:'#101f25',strokeThickness:3}).setOrigin(.5).setDepth(11);
    const inField=(p:Point)=>p.x>=L.field.x&&p.x<=L.field.x+L.field.width&&p.y>=L.field.y&&p.y<=bottom;
    const sync = () => { hud.setCoins(coins); tray.setCoins(Math.floor(coins)); };
    const cast=(p:Point)=>{if(this.ended||modal||coins<spells[spell].cost||this.elapsed<spellReady)return;coins-=spells[spell].cost;spellReady=this.elapsed+20000;aiming=false;tray.clearSelection();tray.setSpellBlocked(true);this.castSpell(spell,'ally',p);casts++;sync();};
    const updateSpell=()=>{const left=Math.max(0,Math.ceil((spellReady-this.elapsed)/1000));spellLabel.setText(left?String(left):'');tray.setSpellBlocked(left>0);if(tray.selectedSpell<0)aiming=false;};
    this.events.on('update',updateSpell);
    this.reward = (u) => { const cost = u.cost; if(u.side==='enemy') {kills++; coins=Math.min(10,coins+cost*0.2);} else enemyCoins=Math.min(10,enemyCoins+cost*0.2); sync(); };
    const zone = this.add.graphics().setDepth(1).setVisible(false);
    zone.lineStyle(1, 0x7dbdb4, 0.45).strokeRect(L.field.x+1, bank+1, L.field.width-2, allySpawnEnd-bank-2);
    const refreshZone = () => {tray.setEvolutionUnlocked(!this.ended&&this.evolutionUnlocked('ally'));zone.setVisible(!this.ended && !modal && !!tray.selection);if(!this.ended)characters.forEach((c,i)=>{const e=this.evolutions.ally.get(c.id);if(e)tray.setEvolution(i,e.element,Math.max(0,Math.ceil((e.readyAt-this.elapsed)/1000)));});};
    this.events.on('update', refreshZone);
    const recharge = this.time.addEvent({ delay: 50, loop: true, callback: () => { if(this.ended)return; enemyCoins = Math.min(10, enemyCoins + 50/1250*(this.elapsed-this.matchStart>=120000?2:1)); if (coins < 10) { coins = Math.min(10, coins + 50/1250*(this.elapsed-this.matchStart>=120000?2:1)); sync(); } } });
    sync();
    const ai = this.time.addEvent({delay: [3000,2400,1800,1400,1100][level-1], loop:true, callback:()=>{
      if (this.ended || (tutorial&&lesson<6)) return;
      if (!this.buildings.some(b=>b.side==='enemy'&&b.kind==='palace'&&b.hp>0) || !this.buildings.some(b=>b.side==='ally'&&b.kind==='palace'&&b.hp>0)) return;
      const threats = this.units.filter(u=>u.side==='ally'&&u.hp>0&&u.body.y<bank+100).sort((a,b)=>a.body.y-b.body.y);
      const threat=threats[0];
      const own=this.units.filter(u=>u.side==='enemy'&&u.hp>0);
      for(const enemySpell of (level>=4?enemySpells:[])){if(enemyCoins>=spells[enemySpell].cost&&this.elapsed>=enemySpellReady){
        const target=threats.find(u=>threats.filter(v=>Math.hypot(v.body.x-u.body.x,v.body.y-u.body.y)<=85).length>=2);
        const injured=own.filter(u=>u.maxHp-u.hp>=100).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];
        const aim=enemySpell==='fog'?own[0]:enemySpell==='heal'?injured:enemySpell==='lightning'?threat:target;
        if(targeted(enemySpell)?!!aim:own.length>=2&&(enemySpell==='march'||!!threat)){
          this.castSpell(enemySpell,'enemy',aim?{x:aim.body.x,y:aim.body.y}:{x:L.width/2,y:L.river.y-65});enemyCoins-=spells[enemySpell].cost;enemySpellReady=this.elapsed+20000;return;
        }
      }
      }
      const lanes=[...L.river.bridgeXs];
      const x=threat&&level>=2?lanes.reduce((a,b)=>Math.abs(a-threat.body.x)<=Math.abs(b-threat.body.x)?a:b):lanes[Math.floor(Math.random()*lanes.length)];
      const ready=enemyDeck.filter(c=>this.element(c.id,'enemy'));
      const preparing=Array.from(this.evolutions.enemy.values()).some(e=>e.readyAt>this.elapsed);
      const options=enemyDeck.filter(c=>!this.evolutions.enemy.has(c.id));
      // Prioritize the first evolution; reserve coins instead of spending them before reaching three.
      if(level>=4&&this.evolutionUnlocked('enemy')&&!preparing&&options.length&&(!ready.length||enemyCoins>=7)){
        if(enemyCoins<3)return;
        const c=options[Math.floor(Math.random()*options.length)];
        const chosen=Array.from(this.evolutions.enemy.values()).map(e=>e.element);
        const counts=elements.map(e=>({element:e,count:chosen.filter(v=>v===e).length}));
        const partial=counts.filter(e=>e.count>0&&e.count<3).sort((a,b)=>b.count-a.count)[0];
        const unused=counts.filter(e=>e.count===0);
        const element=level===5?(partial?.element??unused[Math.floor(Math.random()*unused.length)]?.element??randomElement()):randomElement();
        this.evolutions.enemy.set(c.id,{element,readyAt:this.elapsed+2000});
        enemyCoins-=3;return;
      }
      const evolvedAffordable=ready.filter(c=>this.cost(c,'enemy')<=enemyCoins);
      // Save enough to deploy an evolved unit rather than repeatedly buying cheaper base units.
      if(ready.length&&!evolvedAffordable.length)return;
      const affordable=evolvedAffordable.length?evolvedAffordable:enemyDeck.filter(c=>this.cost(c,'enemy')<=enemyCoins);
      if(!affordable.length)return;
      const counter=threat&&level>=3?affordable.filter(c=>roleCounters[c.id]?.includes(threat.id)):[];
      const preferred=counter.length?counter:threat&&level>=2?affordable.filter(c=>c.id==='bear'||c.id==='tiger'||c.id==='rabbit'):affordable;
      const missing=evolvedAffordable.filter(c=>!this.units.some(u=>u.side==='enemy'&&u.hp>0&&u.id===c.id&&u.element));
      const choices=level===5&&missing.length?missing:preferred.length?preferred:affordable;
      const c=choices[Math.floor(Math.random()*choices.length)];
      const p={x,y:L.river.y-65};
      if(!valid(p,this.buildings,'enemy') || !inSpawnZone(p,'enemy'))return;
      if(this.spawn(c,p,'enemy'))enemyCoins-=this.cost(c,'enemy');
    }});
    const guide=this.add.text(270,132,'',{fontSize:'17px',color:'#ffffff',backgroundColor:'#17282d',padding:{x:8,y:5},align:'center',wordWrap:{width:470}}).setOrigin(.5,0).setDepth(18).setVisible(tutorial);
    const exit=this.add.text(25,8,'나가기',{fontSize:'16px',color:'#ffffff',backgroundColor:'#263b36'}).setDepth(19).setVisible(tutorial);
    if(tutorial)exit.setInteractive({useHandCursor:true}).on('pointerup',()=>this.scene.start('StartScene'));
    let practiceSpawned=false;
    const tutorialUpdate=()=>{
      if(!tutorial||this.ended)return;
      const instructions=['카드 선택 후 아군 땅을 터치하거나 위로 드래그하세요.','엽전은 자동 충전됩니다. 캐릭터를 한 번 더 소환하세요.','자동 전투로 연습 상대를 처치하세요. 상성에 따라 피해가 증가합니다.','화공 카드 선택 후 전장에 사용하세요.','망루가 파괴되었습니다. 빛나는 카드에서 속성을 선택하세요.','같은 속성으로 서로 다른 3종을 전직시키고 동시에 소환하세요.','실전! 적 궁궐을 파괴하세요.'];
      if(lesson===0&&summons>=1)lesson++;
      if(lesson===1&&summons>=2)lesson++;
      if(lesson===2&&!practiceSpawned){practiceSpawned=true;const p={x:L.river.bridgeXs[0],y:L.river.y-65};this.spawn(characters[2],p,'enemy');}
      if(lesson===2&&kills>0){lesson++;casts=0;spellReady=0;}
      if(lesson===3&&casts>0){lesson++;const tower=this.buildings.find(b=>b.side==='ally'&&b.kind==='tower'&&b.hp>0);if(tower){tower.hp=0;tower.refresh();}}
      if(lesson===4&&this.evolutions.ally.size>0)lesson++;
      if(lesson===5&&elements.some(e=>this.formation('ally',e))){lesson++;this.practice=false;this.matchStart=this.elapsed;}
      if(lesson<6){coins=10;sync();for(const b of this.buildings)if(b.hp>0){b.hp=b.maxHp;b.refresh();}}
      guide.setText(`${lesson+1}/7  ${instructions[lesson]}`);
    };
    this.events.on('update',tutorialUpdate);
    let start: Point | undefined;
    const down = (p: Phaser.Input.Pointer) => { start = !modal && p.y >= L.field.y && p.y <= bottom && p.x >= L.field.x && p.x <= L.field.x+L.field.width ? { x:p.x, y:p.y } : undefined; };
    const up = (p: Phaser.Input.Pointer) => {
      const origin = start; start = undefined;
      const c = tray.selection;
      if (this.ended || modal || !origin || Math.hypot(p.x-origin.x,p.y-origin.y)>10) return;
      if(aiming&&tray.selectedSpell>=0){if(p.x>=L.field.x&&p.x<=L.field.x+L.field.width&&p.y>=L.field.y&&p.y<=bottom)cast(p);return;}
      if(!c)return;
      if (!valid(p,this.buildings) || !inSpawnZone(p,'ally')) {
        const mark=this.add.graphics().setDepth(6);
        mark.lineStyle(3,0xff7777,0.95).lineBetween(p.x-9,p.y-9,p.x+9,p.y+9).lineBetween(p.x-9,p.y+9,p.x+9,p.y-9);
        this.tweens.add({targets:mark,alpha:0,duration:450,onComplete:()=>mark.destroy()});
        return;
      }
      if(coins<this.cost(c))return;
      if(this.spawn(c, {x:p.x,y:p.y})){ coins -= this.cost(c); summons++; tray.clearSelection(); sync(); }
    };
    this.finish = (result) => {
      if(this.ended)return;
      if(tutorial&&lesson<6)return;
      this.audio.play(result==='승리'?'win':result==='패배'?'lose':'draw');
      this.ended=true; closeModal(); recharge.paused=true; ai.paused=true; tray.clearSelection(); zone.setVisible(false); ghost.setVisible(false);
      this.tweens.killAll();
      this.add.rectangle(L.width/2,L.height/2,L.width,L.height,0x101f25,0.82).setDepth(20).setInteractive();
      this.add.text(L.width/2,L.height/2-85,tutorial&&result==='승리'?'튜토리얼 완료':result,{fontFamily:battleTheme.font,fontSize:'48px',color:battleTheme.text}).setOrigin(0.5).setDepth(21);
      const retry=this.add.rectangle(L.width/2,L.height/2+35,240,64,0xd7bb72).setDepth(21).setInteractive({useHandCursor:true});
      this.add.text(L.width/2,L.height/2+35,'재대전',{fontFamily:battleTheme.font,fontSize:'26px',color:'#192f36'}).setOrigin(0.5).setDepth(22);
      retry.on('pointerup',()=>this.scene.start('StartScene'));
    };
    const clock = () => { const seconds=Math.max(0,Math.ceil(((this.overtime?240000:180000)-(this.elapsed-this.matchStart))/1000)); hud.setTime(this.practice?'연습':(this.overtime?'OT ':'')+`${Math.floor(seconds/60).toString().padStart(2,'0')}:${(seconds%60).toString().padStart(2,'0')}`); };
    this.events.on('update',clock);
    this.input.on('pointerdown', down); this.input.on('pointerup', up);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => { recharge.remove(); ai.remove(); this.events.off('update', refreshZone); this.events.off('update',clock); this.events.off('update',updateSpell);this.events.off('update',tutorialUpdate); this.input.off('pointerdown', down); this.input.off('pointerup', up); });
  }
  private spawn(c: typeof characters[number], p: Point, side: Unit['side'] = 'ally') {
    const bridge = L.river.bridgeXs.reduce((a,b) => Math.abs(a-p.x)<=Math.abs(b-p.x)?a:b);
    const opposite=side==='ally'?'enemy':'ally';
    const lane=L.buildings[opposite].towers[bridge===L.river.bridgeXs[0]?0:1];
    const alive=this.buildings.filter(b=>b.side===opposite&&b.hp>0);
    const target=alive.find(b=>b.x===lane.x&&b.y===lane.y)??alive.sort((a,b)=>Math.abs(a.x-bridge)-Math.abs(b.x-bridge))[0];
    if(!target)return false;
    const direction=side==='ally'?1:-1;
    const crossingX=bridge+(p.x<bridge?-19:19);
    const approach=route(p,{x:crossingX,y:side==='ally'?bank+radius:L.river.y-radius},this.buildings,side);
    if(!approach.length && Math.hypot(p.x-crossingX,p.y-(side==='ally'?bank+radius:L.river.y-radius))>0.1)return false;
    const path=[...approach,{x:crossingX,y:side==='ally'?L.river.y-radius:bank+radius},{x:target.x,y:target.y+direction*(target.height/2+radius+8)}];
    const body = this.add.container(p.x,p.y).setDepth(2);
    const g = this.add.graphics();
    g.fillStyle(0x17282d).fillEllipse(0,9,27,10);
    g.fillStyle(c.color).fillCircle(0,0,12).fillCircle(-9,-9,5).fillCircle(9,-9,5);
    g.lineStyle(2,battleTheme[side]).strokeCircle(0,0,12);
    g.fillStyle(0x203137).fillCircle(-4,-2,1.5).fillCircle(4,-2,1.5);
    body.add(g);
    let [hp,attack,range,interval] = stats[c.id];
    hp*=1.2; attack*=.8;
    const element=this.element(c.id,side);
    if(element){attack*=1.2;hp*=1.2;}
    if(element==='fire')attack*=1.15;
    if(element==='nature')hp*=1.2;
    attack=Math.round(attack);hp=Math.round(hp);
    if(element==='lightning')interval/=1.2;
    if(element){g.lineStyle(3,elementInfo[element].color).strokeCircle(0,0,16);body.add(this.add.text(0,15,elementInfo[element].name,{fontSize:'9px',color:'#'+elementInfo[element].color.toString(16),stroke:'#17282d',strokeThickness:2}).setOrigin(.5));}
    const bar = this.add.graphics(); body.add(bar);
    this.units.push({body,art:g,bar,path,speed:speeds[c.id],side,hp,maxHp:hp,attack,range,interval,next:0,id:c.id,element,slowUntil:0,cost:this.cost(c,side)});
    this.audio.play('spawn');
    body.setScale(0.2); this.tweens.add({targets:body,scale:1.5,duration:180});
    return true;
  }
  private damageLabels = new Map<Unit|Building, {text:Phaser.GameObjects.Text; amount:number; at:number}>();
  private floating(target:Unit|Building, amount:number):void {
    const pos='body' in target?target.body:target;
    const old=this.damageLabels.get(target);
    const total=old&&this.time.now-old.at<180&&Math.sign(old.amount)===Math.sign(amount)?old.amount+amount:amount;
    if(old){this.tweens.killTweensOf(old.text);old.text.destroy();}
    const text=this.add.text(pos.x,pos.y-35,`${total>0?'+':''}${total}`,{fontFamily:battleTheme.font,fontSize:'20px',fontStyle:'bold',color:total>0?'#91e8a0':'#ffffff',stroke:'#182825',strokeThickness:4}).setOrigin(.5).setDepth(12);
    this.damageLabels.set(target,{text,amount:total,at:this.time.now});
    this.tweens.add({targets:text,y:text.y-22,alpha:0,duration:850,onComplete:()=>{if(this.damageLabels.get(target)?.text===text)this.damageLabels.delete(target);text.destroy();}});
  }
  private hurt(target:Unit|Building, amount:number):void {
    if(this.practice&&('refresh' in target||target.side==='ally'))return;
    const actual=Math.min(target.hp,Math.round(amount*('refresh' in target?2:this.protectedBy(target,'wall') ? .7:1)));if(actual<=0)return;
    target.hp-=actual;this.floating(target,-actual);this.audio.play('refresh' in target&&target.hp<=0?'collapse':'hit');
    if('refresh' in target)target.refresh();else {target.art.setAlpha(.35);this.tweens.add({targets:target.art,alpha:1,duration:150});}
  }
  private effect(u:Unit,target:Unit|Building):void {
    this.audio.play(u.id);
    const pos='body' in target?target.body:target;
    const angle=Math.atan2(pos.y-u.body.y,pos.x-u.body.x);
    const g=this.add.graphics().setDepth(5);
    if(['rabbit','fox','deer'].includes(u.id)){
      g.setPosition(u.body.x,u.body.y).setRotation(angle);
      if(u.id==='rabbit'){g.lineStyle(4,0xc4e8ef).lineBetween(-18,0,8,0);g.fillStyle(0xc4e8ef).fillTriangle(14,0,4,-6,4,6);}
      else if(u.id==='deer'){g.fillStyle(0x9b83d9,.35).fillCircle(0,0,15);g.lineStyle(3,0xdac9ff).strokeCircle(0,0,9);}
      else {g.fillStyle(0xb88bea,.35).fillCircle(0,0,19);g.fillStyle(0xe1c3ff).fillCircle(0,0,10);}
      this.tweens.add({targets:g,x:pos.x,y:pos.y,duration:140,onComplete:()=>{g.destroy();if(this.ended)return;this.strike(u,target,u.attack);if(u.id==='fox'){const ring=this.add.graphics().setDepth(5).setPosition(pos.x,pos.y);ring.lineStyle(3,0xb88bea).strokeCircle(0,0,32);this.tweens.add({targets:ring,alpha:0,scale:1.5,duration:420,onComplete:()=>ring.destroy()});for(const v of this.units)if(v!==target&&v.side!==u.side&&v.hp>0&&Math.hypot(v.body.x-pos.x,v.body.y-pos.y)<=32)this.strike(u,v,u.attack*.5);}}});return;
    }
    g.setPosition(pos.x,pos.y).setRotation(angle);
    if(u.id==='bear'){g.fillStyle(0xe8d29a,.55).fillRoundedRect(-24,-20,19,40,5);g.lineStyle(5,0xffe8ac).lineBetween(0,-18,15,-28).lineBetween(5,0,27,0).lineBetween(0,18,15,28);}
    else if(u.id==='boar'){g.lineStyle(6,0xd9a36a).beginPath().arc(0,0,24,-1.4,1.4).strokePath();g.beginPath().arc(0,0,36,-1.2,1.2).strokePath();}
    else if(u.id==='cat'){g.lineStyle(6,0xc4ddeb).lineBetween(-24,-24,24,24).lineBetween(-24,24,24,-24);}
    else {g.lineStyle(10,0xffe2a0,.95).beginPath().arc(0,0,30,-1.35,1.35).strokePath();g.lineStyle(3,0xffffff).beginPath().arc(0,0,36,-1.35,1.35).strokePath();}
    this.strike(u,target,u.attack);this.tweens.add({targets:g,alpha:0,scale:1.25,duration:420,onComplete:()=>g.destroy()});
  }
  private defend(now: number): void {
    for (const b of this.buildings) {
      if (b.hp<=0 || now<(this.defenseNext.get(b)??0)) continue;
      const palace=b.kind==='palace';
      const range=palace?200:120;
      const distance=(u:Unit)=>Math.hypot(u.body.x-b.x,u.body.y-b.y);
      const supporting=(u:Unit)=>this.buildings.some(t=>t.side===b.side&&t.kind===(palace?'tower':'palace')&&t.hp>0&&Math.hypot(Math.max(0,Math.abs(t.x-u.body.x)-t.width/2),Math.max(0,Math.abs(t.y-u.body.y)-t.height/2))<=u.range+radius);
      const targets=this.units.filter(u=>u.hp>0&&u.side!==b.side&&(distance(u)<=range||supporting(u))).sort((a,c)=>(palace?Number(supporting(c))-Number(supporting(a)):Number(distance(c)<=range)-Number(distance(a)<=range))||distance(a)-distance(c));
      if(!targets.length)continue;
      this.defenseNext.set(b,now+1000);
      for(let i=0;i<(palace?2:1);i++){
        const target=targets[i]??targets[0];
        const x=b.x+(palace?(i===0?-10:10):0), y=b.y;
        const arrow=this.add.graphics().setDepth(5);
        arrow.lineStyle(2,(palace?0xf3c34e:0xffffff)).lineBetween(-12,0,4,0);
        arrow.fillStyle((palace?0xf3c34e:0xffffff)).fillTriangle(7,0,1,-3,1,3);
        arrow.setPosition(x,y).setRotation(Math.atan2(target.body.y-y,target.body.x-x));
        const duration=Math.max(90,distance(target)/500*1000);
        const progress={t:0};
        this.tweens.add({targets:progress,t:1,duration,onUpdate:()=>{
          if(target.hp<=0)return;
          const tx=target.body.x,ty=target.body.y;
          arrow.setPosition(x+(tx-x)*progress.t,y+(ty-y)*progress.t).setRotation(Math.atan2(ty-arrow.y,tx-arrow.x));
        },onComplete:()=>{
          arrow.destroy();
          if(target.hp<=0||this.protectedBy(target,'fog'))return;
          if(!this.ended){this.audio.play('tower');this.hurt(target,palace?64:80);}
        }});
      }
    }
  }
  update(_time: number, delta: number): void {
    if(this.ended)return;
    this.elapsed+=delta;
    this.updateZones();
    this.updateFormations();
    for (const u of this.units) {
      if(u.hp<=0) continue;
      if(this.elapsed<(u.stunUntil??0)){u.art.y=0;continue;}
      const distance=(p:Point)=>Math.hypot(p.x-u.body.x,p.y-u.body.y);
      const foes=this.units.filter(v=>v.side!==u.side&&v.hp>0).sort((a,b)=>distance(a.body)-distance(b.body));
      const enemy= u.id==='boar'?undefined:foes.find(v=>distance(v.body)<=u.range+24&&(!['rabbit','fox','deer'].includes(u.id)||!this.protectedBy(v,'fog')));
      const building=this.buildings.filter(b=>b.side!==u.side&&b.hp>0).find(b=>Math.hypot(Math.max(0,Math.abs(b.x-u.body.x)-b.width/2),Math.max(0,Math.abs(b.y-u.body.y)-b.height/2))<=u.range+radius);
      if(u.id==='owl'){
        const friend=this.units.filter(v=>v!==u&&v.side===u.side&&v.hp>0&&v.hp<v.maxHp&&distance(v.body)<=95).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];
        if(friend){if(_time>=u.next){u.next=_time+this.boostedInterval(u);const amount=Math.min(Math.round(80*(u.element?1.2:1)*(u.element==='fire'?1.15:1)),friend.maxHp-friend.hp);friend.hp+=amount;this.audio.play('owl');this.floating(friend,amount);const ring=this.add.graphics().setDepth(5).setPosition(friend.body.x,friend.body.y);ring.lineStyle(4,0x91e8a0).strokeCircle(0,0,22).lineBetween(-8,0,8,0).lineBetween(0,-8,0,8);this.tweens.add({targets:ring,scale:2,alpha:0,duration:500,onComplete:()=>ring.destroy()});}continue;}
      }
      const target=u.id==='owl'?undefined:enemy??building;
      if(!target && !u.path.length){
        const next=this.buildings.filter(b=>b.side!==u.side&&b.hp>0).sort((a,b)=>distance(a)-distance(b))[0];
        if(next)u.path.push({x:next.x,y:next.y+(u.side==='ally'?1:-1)*(next.height/2+radius+8)});
      }
      if(target){
        u.art.y=0;
        if(_time>=u.next){u.next=_time+this.boostedInterval(u);this.effect(u,target);}

        continue;
      }
      u.art.y=u.path.length?Math.sin(_time/85)*2:0;
      let remaining = u.speed*(this.protectedBy(u,'march')?1.3:1)*(this.elapsed < (u.deepSlowUntil??0) ? .65 : this.elapsed < u.slowUntil ? .8 : 1)*Math.min(delta,100)/1000;
      while (remaining>0 && u.path.length) {
        const p=u.path[0], dx=p.x-u.body.x, dy=p.y-u.body.y, d=Math.hypot(dx,dy);
        if (d<=remaining) { u.body.setPosition(p.x,p.y); u.path.shift(); remaining-=d; }
        else { u.body.setPosition(u.body.x+dx/d*remaining,u.body.y+dy/d*remaining); remaining=0; }
      }
    }
    // Soft separation on land and within bridge edges.
    const canShift=(x:number,y:number)=>{
      if(x<L.field.x+radius||x>L.field.x+L.field.width-radius||y<L.field.y+radius||y>bottom-radius)return false;
      if(y>L.river.y-radius&&y<bank+radius&&!L.river.bridgeXs.some(bx=>Math.abs(x-bx)<=L.river.bridgeWidth/2-18))return false;
      return !this.buildings.some(b=>b.hp>0&&Math.abs(x-b.x)<b.width/2+radius&&Math.abs(y-b.y)<b.height/2+radius);
    };
    for(let i=0;i<this.units.length;i++)for(let j=i+1;j<this.units.length;j++){
      const a=this.units[i],b=this.units[j];if(a.hp<=0||b.hp<=0||a.side!==b.side)continue;
      let dx=b.body.x-a.body.x,dy=b.body.y-a.body.y;const d=Math.hypot(dx,dy);if(d>=32)continue;
      if(d<.01){dx=1;dy=0;}else{dx/=d;dy/=d;}
      const push=Math.min((32-d)/2,Math.min(delta,50)*.045);
      for(const [u,sign] of [[a,-1],[b,1]] as const){const x=u.body.x+dx*push*sign,y=u.body.y+dy*push*sign;if(canShift(x,y))u.body.setPosition(x,y);}
    }
    this.defend(_time);
    for(const u of this.units){if(u.hp<=0){this.reward(u);u.body.destroy();continue;}u.bar.clear();if(u.element&&this.formation(u.side,u.element))u.bar.lineStyle(2,elementInfo[u.element].color,.85).strokeCircle(0,0,20);u.bar.fillStyle(0x17282d).fillRect(-13,-23,26,4).fillStyle(battleTheme[u.side]).fillRect(-13,-23,26*u.hp/u.maxHp,4);}
    this.units=this.units.filter(u=>u.hp>0);
    if(this.practice)return;
    const dead=(side:Unit['side'],kind:Building['kind'])=>this.buildings.filter(b=>b.side===side&&b.kind===kind&&b.hp<=0).length;
    const a=dead('ally','palace'), e=dead('enemy','palace');
    const at=dead('ally','tower'), et=dead('enemy','tower');
    const result=(diff:number)=>diff>0?'승리':diff<0?'패배':'무승부';
    if(a||e){this.finish(result(e-a));return;}
    if(this.overtime&&at+et>this.overtimeTowers&&at!==et){this.finish(result(et-at));return;}
    if(!this.overtime&&this.elapsed-this.matchStart>=180000){if(at!==et){this.finish(result(et-at));return;}this.overtime=true;this.overtimeTowers=at+et;}
    if(this.elapsed-this.matchStart>=240000){const hp=(side:Unit['side'])=>this.buildings.filter(b=>b.side===side).reduce((sum,b)=>sum+b.hp,0);this.finish(result(hp('ally')-hp('enemy')));}

  }
}
