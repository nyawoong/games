import marchCard from '../../assets/march-card.webp';
import wallCard from '../../assets/wall-card.webp';
import arrowsCard from '../../assets/arrows-card.webp';
import lightningCard from '../../assets/lightning-card.webp';
import rocksCard from '../../assets/rocks-card.webp';
import healCard from '../../assets/heal-card.webp';
import fogCard from '../../assets/fog-card.webp';
import fireCard from '../../assets/fire-card.webp';
import { fullscreenActive, toggleFullscreen } from '../../ui/fullscreen';
import deerWalk from '../../assets/deer-walk.png';
import deerAttack from '../../assets/deer-attack.png';
import deerIdle from '../../assets/deer-idle.png';
import deerHit from '../../assets/deer-hit.png';
import boarWalk from '../../assets/boar-walk.png';
import boarHit from '../../assets/boar-hit.png';
import boarAttack from '../../assets/boar-attack.png';
import boarIdle from '../../assets/boar-idle.png';
import owlWalk from '../../assets/owl-walk.png';
import owlAttack from '../../assets/owl-attack.png';
import owlHit from '../../assets/owl-hit.png';
import owlIdle from '../../assets/owl-idle.png';
import catWalk from '../../assets/cat-walk.png';
import catAttack from '../../assets/cat-attack.png';
import catHit from '../../assets/cat-hit.png';
import catIdle from '../../assets/cat-idle.png';
import rabbitWalk from '../../assets/rabbit-walk.png';
import rabbitAttack from '../../assets/rabbit-attack.png';
import rabbitHit from '../../assets/rabbit-hit.png';
import rabbitIdle from '../../assets/rabbit-idle.png';
import foxWalk from '../../assets/fox-walk.png';
import foxIdle from '../../assets/fox-idle.png';
import foxAttack from '../../assets/fox-attack.png';
import foxHit from '../../assets/fox-hit.png';
import tigerWalk from '../../assets/tiger-walk.png';
import tigerAttack from '../../assets/tiger-attack.png';
import tigerHit from '../../assets/tiger-hit.png';
import tigerIdle from '../../assets/tiger-idle.png';
import {blurBehindModal} from '../../ui/modalBlur';
import {loadCardPortraits} from '../../ui/characterCardArt';
import archAsset00 from "../../assets/ally-tower-empty.png";
import archAsset01 from "../../assets/ally-tower-archer.png";
import archAsset10 from "../../assets/ally-tower-right-empty.png";
import archAsset11 from "../../assets/ally-tower-right-archer.png";
import archAsset20 from "../../assets/enemy-tower-empty.png";
import archAsset21 from "../../assets/enemy-tower-archer.png";
import archAsset30 from "../../assets/enemy-tower-right-empty.png";
import archAsset31 from "../../assets/enemy-tower-right-archer.png";
import enemyTowerRight from "../../assets/enemy-tower-right.png";
import allyTowerRight from "../../assets/ally-tower-right.png";
import building0 from "../../assets/enemy-palace.png";
import building1 from "../../assets/ally-palace.png";
import building2 from "../../assets/enemy-tower.png";
import building3 from "../../assets/ally-tower.png";
import palaceField from '../../assets/palace-field.png';
import bearIdle from '../../assets/bear-idle.png';
import bearGuard from '../../assets/bear-guard.png';
import bearAttack from '../../assets/bear-attack.png';
import bearHit from '../../assets/bear-hit.png';
import bearWalk from '../../assets/bear-walk.png';
import bearPortrait from '../../assets/bear-portrait.png';
import { BattleAudio } from '../../audio/BattleAudio';
import { CombatImpact, type ImpactKind } from '../../ui/CombatImpact';
import { readFeedbackMode } from '../../ui/combatFeedbackPreference';
import { attackFeedback, shouldShowDamage, impactSettings as I, recoilOffset, type FeedbackMode, type FeedbackKind } from '../../data/combatFeedback';
import Phaser from 'phaser';
import { battleLayout as L, battleTheme } from '../../config/battleLayout';
import { createBattleHud } from '../../ui/createBattleHud';
import { createBattleMap, worldDepth } from '../../ui/createBattleMap';
import { CharacterCardTray } from '../../ui/CharacterCardTray';
import { characters } from '../../data/characters';

import { Element, Evolution, elements, elementInfo, advantage, randomElement, evolutionSkills, evolutionCost, earnedEvolutionChances, evolutionBalance as EB } from '../../data/evolution';

import { stats, speeds, roleCounters, spellRadius, spellRules as SB, spellPulseMs, spells, healingPulseAmount } from '../../data/combatBalance';
import type { Spell } from '../../data/combatBalance';
import {difficultyProfile,normalizeDifficulty} from '../../data/difficulty';
import {recordResult,recommendedDifficulty} from '../difficultyProgress';
import {finishStage,stageLabel,stageLevel,stageDecisionMs,validDeck,type Checkpoint} from '../campaignProgress';
import {readCampaign,saveCampaign} from '../../ui/campaignStorage';
import {readDifficultyProgress,saveDifficultyProgress} from '../../ui/difficultyProgressStorage';
import { nextTutorialLesson, tutorialTargets, tutorialRules, type TutorialLesson } from '../tutorialProgress';
import { comDecisionMs, pickDeployment, pickSpell, laneSituation, pickEvolution } from '../ai/comStrategy';
export { stats, speeds, roleCounters };
export type { Spell };
import {applyEvolutionHit,evolutionShield,evolutionAttackRate,evolutionMoveRate,assassinReveal,owlHealAmount,canReceiveOwlCare,cleanseOwlTarget,blinkDestination,mergeDamageOverTime} from '../evolutionCombat';
const targeted=(_s:Spell)=>true;
export { spells };
type Point = { x: number; y: number };
type Unit = { dotVisual?:Element;impactAt?:number;impactAngle?:number;impactStrong?:boolean;lastImpact?:number;lastCue?:number;spawnBridge:number; unsupportedSince?:number; retired?:boolean; jump?:{from:Point;to:Point;at:number}; jumpX?:number; sprite?:Phaser.GameObjects.Image; facing?:number; walkPhase?:number; attackUntil?:number; hitUntil?:number; guardUntil?:number; attackFacing?:number; body: Phaser.GameObjects.Container; art: Phaser.GameObjects.Graphics; bar: Phaser.GameObjects.Graphics; path: Point[]; speed: number; side: 'ally'|'enemy'; hp:number; maxHp:number; attack:number; range:number; interval:number; next:number; id:string; element?:Element; slowUntil:number; curseUntil?:number; stunUntil?:number; deepSlowUntil?:number; cost:number; lastTarget?:Unit|Building; streak?:number; charged?:boolean; revealUntil?:number; weakenUntil?:number; armorUntil?:number; healBlockUntil?:number; shield?:number; ambush?:boolean; skillReady?:number; rootUntil?:number; buffUntil?:number; idleAnchor?:Point; stalledMs?:number; bridgeX?:number; chase?:Unit; laneWait?:boolean; laneReason?:string; combatHold?:boolean; };
const radius = 12;
const bottom = L.field.y + L.field.height;
const bank = L.river.y + L.river.height;
const allySpawnEnd = bottom;
const enemySpawnStart = L.field.y;
function inSpawnZone(p: Point, side: Unit['side']) {
  const onBridge = L.river.bridgeXs.some(x => Math.abs(p.x-x) < L.river.bridgeWidth/2) && p.y >= L.river.y-L.river.bridgeOverhang && p.y <= bank+L.river.bridgeOverhang;
  return !onBridge && (side === 'ally' ? p.y >= bank + radius && p.y <= allySpawnEnd - radius : p.y >= enemySpawnStart + radius && p.y <= L.river.y - radius);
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
  private laneDebugAt=0;
  private audio = new BattleAudio();
  private feedbackMode:FeedbackMode='key';
  private impact!:CombatImpact;
  private activeFormations = new Set<string>();
  private zones: {spell:Spell;side:Unit['side'];p:Point;r:number;end:number;next:number;g:Phaser.GameObjects.Graphics;hit:Set<Unit>;buildingHit:Set<Building>;pulseIndex:number;fired?:boolean;fireStart?:number;fireOrigin?:Point;flight?:Phaser.GameObjects.Graphics}[]=[];
  private protectedBy(u:Unit,spell:Spell):boolean {
    return this.zones.some(z=>z.spell===spell&&(spell==='fog'||z.side===u.side)&&z.end>this.elapsed&&Math.hypot(u.body.x-z.p.x,u.body.y-z.p.y)<=z.r);
  }
  private fogged(p:Point):boolean {return this.zones.some(z=>z.spell==='fog'&&z.end>this.elapsed&&Math.hypot(p.x-z.p.x,p.y-z.p.y)<=z.r);}
  private castSpell(spell:Spell,side:Unit['side'],p:Point):void {
    this.audio.play(spell);
    const r=spellRadius[spell];
    const rule=SB[spell];
    const g=this.add.graphics().setDepth(2).setPosition(p.x,p.y);
    if(spell==='fire'){
      const palace=this.buildings.find(b=>b.side===side&&b.kind==='palace');
      const origin={x:palace?.x??p.x,y:(palace?.y??p.y)-20};
      const start=this.elapsed+SB.fire.flightMs;
      this.zones.push({spell,side,p,r,end:start+SB.fire.duration,next:start,g,hit:new Set(),buildingHit:new Set(),pulseIndex:0,fireStart:start,fireOrigin:origin,flight:this.add.graphics().setDepth(8)});
      return;
    }
    g.fillStyle(rule.color,spell==='wall'?.85:.22).fillCircle(0,0,r).lineStyle(3,rule.color,.85).strokeCircle(0,0,r);
    this.zones.push({spell,side,p,r,end:this.elapsed+rule.duration,next:this.elapsed+(spell==='arrows'?SB.arrows.delay:0),g,hit:new Set(),buildingHit:new Set(),pulseIndex:0});
  }
  private drawFire(z:typeof this.zones[number]):void {
    const t=this.elapsed-(z.fireStart??this.elapsed), g=z.g, flight=z.flight!;
    g.clear();flight.clear();
    const origin=z.fireOrigin!;
    for(let i=0;i<9;i++){
      const angle=i*2.39996, rr=z.r*(.24+.62*Math.sqrt(i/8));
      const x=Math.cos(angle)*rr,y=Math.sin(angle)*rr;
      const a=Math.max(0,Math.min(1,(t+800-i*23)/610));
      if(a>0&&a<1){
        const dx=z.p.x+x-origin.x,dy=z.p.y+y-origin.y;
        const px=origin.x+dx*a,py=origin.y+dy*a-100*Math.sin(Math.PI*a);
        const theta=Math.atan2(dy-100*Math.PI*Math.cos(Math.PI*a),dx);
        const ux=Math.cos(theta),uy=Math.sin(theta),vx=-uy,vy=ux;
        flight.lineStyle(5,0x762c16).lineBetween(px-ux*27,py-uy*27,px,py);
        flight.lineStyle(2,0xffcb68).lineBetween(px-ux*25,py-uy*25,px,py);
        flight.fillStyle(0xf16a22).fillTriangle(px+ux*9,py+uy*9,px-ux*9+vx*7,py-uy*9+vy*7,px-ux*9-vx*7,py-uy*9-vy*7);
        flight.fillStyle(0xffe494).fillTriangle(px+ux*7,py+uy*7,px-ux*4+vx*3,py-uy*4+vy*3,px-ux*4-vx*3,py-uy*4-vy*3);
      }
    }
    if(t<0)return;
    const fade=Math.min(1,Math.max(0,(5000-t)/300));
    g.fillStyle(0x762a16,.24*fade).fillCircle(0,0,z.r);
    g.lineStyle(2,0xe77632,.6*fade).strokeCircle(0,0,z.r);
    for(let i=0;i<25;i++){
      const angle=i*2.39996,rr=(z.r-15)*Math.sqrt((i+.5)/25),x=Math.cos(angle)*rr,y=Math.sin(angle)*rr;
      const h=(19+12*(.5+.5*Math.sin(t*.012+i*2.1)))*fade,w=9+3*Math.sin(i*3);
      const sway=5*Math.sin(t*.009+i);
      g.fillStyle(0x592519,.6*fade).fillEllipse(x,y+2,w*2.6,9);
      g.fillStyle(0x92311b,fade).fillTriangle(x-w-2,y,x+sway,y-h-3,x+w+2,y);
      g.fillStyle(0xf16a23,fade).fillTriangle(x-w,y,x+sway,y-h,x+w,y);
      g.fillStyle(0xffc34d,fade).fillTriangle(x-w*.55,y,x-sway*.4,y-h*.65,x+w*.55,y);
      g.fillStyle(0xffefaa,fade).fillTriangle(x-3,y,x+1,y-h*.32,x+4,y);
      const phase=((t+i*137)%650)/650;
      g.fillStyle(0xffc04b,(1-phase)*fade).fillCircle(x+Math.sin(i+t*.003)*7,y-h-phase*18,1.7);
    }
  }
  private updateZones():void {
    for(const z of this.zones){
      if(this.elapsed>=z.end){z.g.destroy();z.flight?.destroy();continue;}
      if(z.spell==='fire'){this.drawFire(z);if(this.elapsed<(z.fireStart??0))continue;}
      const pulse=this.elapsed>=z.next;
      const pulseIndex=z.pulseIndex;
      if(pulse){z.next+=spellPulseMs;z.pulseIndex++;}
      for(const u of this.units){
        if(u.hp<=0||Math.hypot(u.body.x-z.p.x,u.body.y-z.p.y)>z.r)continue;
        if(z.spell==='heal'&&u.side===z.side&&pulse){if(this.healUnit(u,healingPulseAmount(u.maxHp,pulseIndex),z.hit.has(u)?'regen':'heal')>0)z.hit.add(u);}
        if(u.side===z.side)continue;
        if(z.spell==='lightning'&&!z.hit.has(u)){z.hit.add(u);this.hurt(u,SB.lightning.unitDamage,'spell','spell',z.p,0xb4dfff);}
        if(z.spell==='rocks'&&!z.hit.has(u)){z.hit.add(u);this.hurt(u,SB.rocks.unitDamage,'spell','spell',z.p,0xd2b48c);u.stunUntil=Math.max(u.stunUntil??0,this.elapsed+SB.rocks.stunMs);}
        if(z.spell==='fire'&&pulse){if(this.hurt(u,SB.fire.unitTickDamage,'spell',z.hit.has(u)?'spellDot':'spell',z.p,0xff8545)>0)z.hit.add(u);}
        if(z.spell==='arrows'&&pulse&&!z.fired){this.hurt(u,SB.arrows.unitDamage,'spell','spell',z.p,0xffdd9b);const d=Math.hypot(u.body.x-z.p.x,u.body.y-z.p.y)||1;const q={x:u.body.x+(u.body.x-z.p.x)/d*SB.arrows.knockback,y:u.body.y+(u.body.y-z.p.y)/d*SB.arrows.knockback};if(valid(q,this.buildings,q.y< L.river.y?'enemy':'ally'))u.body.setPosition(q.x,q.y);}
      }
      for(const b of this.buildings){
        if(b.hp<=0||b.side===z.side||Math.hypot(Math.max(0,Math.abs(b.x-z.p.x)-b.width/2),Math.max(0,Math.abs(b.y-z.p.y)-b.height/2))>z.r)continue;
        if(z.spell==='fire'&&pulse){if(this.hurt(b,SB.fire.buildingTickDamage,'spell',z.buildingHit.has(b)?'spellDot':'spell',z.p,0xff8545)>0)z.buildingHit.add(b);}
        if(!z.buildingHit.has(b)&&(z.spell==='lightning'||z.spell==='rocks'||(z.spell==='arrows'&&pulse&&!z.fired))){z.buildingHit.add(b);this.hurt(b,z.spell==='lightning'?b.maxHp*SB.lightning.buildingHpFraction:z.spell==='rocks'?SB.rocks.buildingDamage:SB.arrows.buildingDamage,'spell','spell',z.p);}
      }
      if(z.spell==='arrows'&&pulse)z.fired=true;
    }
    this.zones=this.zones.filter(z=>z.end>this.elapsed);
  }
  private formationHud!: ReturnType<typeof createBattleHud>;
  private formationLabels!: Record<Unit['side'], Phaser.GameObjects.Text>;
  private regenAt = 0;
  private buildingSlow = new Map<Building,number>();
  private healUnit(u:Unit,n:number,feedback:FeedbackKind='heal'){const amount=Math.min(u.maxHp-u.hp,Math.round(n*(this.elapsed<(u.healBlockUntil??0)?.5:1)));if(u.hp>0&&amount>0){u.hp+=amount;this.floating(u,amount,feedback);return amount;}return 0;}

  private burn(u:Unit,n:number,ticks:number=EB.dotTicks,element:Element='fire'){if(u.hp<=0)return;const old=this.burns.get(u),next=mergeDamageOverTime(old,n,this.elapsed,ticks);if(!old||next.amount>old.amount||next!==old&&next.ticks>=old.ticks)u.dotVisual=element;this.burns.set(u,next);}

  private burns = new Map<Unit, {amount:number; next:number; ticks:number}>();
  private formation(side:Unit['side'], element:Element):boolean {
    return new Set(this.units.filter(u=>u.hp>0&&u.side===side&&u.element===element).map(u=>u.id)).size>=3;
  }
  private boostedInterval(u:Unit):number {
    return u.interval/evolutionAttackRate(u.id,u.element)/(this.elapsed<(u.curseUntil??0)?.8:1)/(u.element==='lightning'&&this.formation(u.side,'lightning')?1.3:1);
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
    this.formationHud.setFormations(elements.map(e=>new Set(this.units.filter(u=>u.hp>0&&u.side==='ally'&&u.element===e).map(u=>u.id)).size));
    for(const [u,b] of this.burns){
      if(u.hp<=0){this.burns.delete(u);continue;}
      if(this.elapsed>=b.next){this.hurt(u,b.amount,'normal','dot');b.next+=EB.dotInterval;if(--b.ticks<=0)this.burns.delete(u);}
    }
    if(this.elapsed>=this.regenAt){
      this.regenAt=this.elapsed+1000;
      for(const u of this.units)if(u.hp>0&&u.element==='nature'&&(this.formation(u.side,'nature')||u.id==='bear')){
        const amount=Math.min(u.maxHp-u.hp,Math.round(u.maxHp*((this.formation(u.side,'nature')?.05:0)+(u.id==='bear'?EB.bear.regen:0))));
        this.healUnit(u,amount,'regen');
      }
    }
  }
  private evolutions = {ally:new Map<string,Evolution>(),enemy:new Map<string,Evolution>()};
  private element(id:string,side:Unit['side']):Element|undefined {const e=this.evolutions[side].get(id);return e&&this.elapsed>=e.readyAt?e.element:undefined;}
  private evolutionKills={ally:0,enemy:0};
  private evolutionSpent={ally:0,enemy:0};
  private evolutionUnlocked(side:Unit['side']){return earnedEvolutionChances(this.evolutionKills[side])>this.evolutionSpent[side];}
  private cost(c:typeof characters[number],_side:Unit['side']='ally'){return c.cost;}
  private hidden(u:Unit){return u.id==='cat'&&this.elapsed>=(u.revealUntil??0);}
  private strike(u:Unit,target:Unit|Building,amount:number){
    if(target.hp<=0||target.side===u.side||this.fogged(u.body)||this.fogged('body' in target?target.body:target))return;
    amount*= (this.elapsed<(u.weakenUntil??0)?.8:1)*(this.elapsed<(u.buffUntil??0)?1.15:1);
    if('body' in target){if((['rabbit','fox','deer'].includes(u.id))&&this.protectedBy(target,'fog'))return;if(roleCounters[u.id]?.includes(target.id))amount*=1.2;if(u.element&&target.element===advantage[u.element])amount*=1.1;if(u.element==='water'&&this.formation(u.side,'water'))target.deepSlowUntil=this.elapsed+1500;}
    const streakBefore=u.lastTarget===target?(u.streak??0):0;
    const firstBuildingHit=u.id==='boar'&&'refresh' in target&&!u.charged;
    if(u.id==='tiger'){
      u.streak=u.lastTarget===target?Math.min(3,(u.streak??0)+1):0;
      u.lastTarget=target;amount*=1+u.streak*.1;
    }
    if(u.id==='boar'&&'refresh' in target&&!u.charged){u.charged=true;amount*=2;}
    if('body' in target&&target.id==='bear'&&(u.body.y-target.body.y)*(target.side==='ally'?-1:1)>0){amount*=.7;target.guardUntil=this.elapsed+220;}
    const before=target.hp;
    if('body' in target&&this.elapsed<(target.armorUntil??0))amount*=1.15;
    const feedback=attackFeedback(u.id,!!u.ambush,firstBuildingHit,streakBefore,u.streak??0);
    this.hurt(target,Math.round(amount),'normal',feedback,u.body,u.element?elementInfo[u.element].color:undefined);
    const dealt=before-target.hp;
    applyEvolutionHit<Unit,Building>(u,target,dealt,{now:this.elapsed,units:this.units,hurt:(v,n,source)=>this.hurt(v,n,'normal','special',source?.body,source?.element?elementInfo[source.element].color:undefined),cue:(v,e)=>this.playImpact(v,'status',undefined,elementInfo[e].color),heal:(v,n)=>this.healUnit(v,n),dot:(v,n,ticks,e)=>this.burn(v,n,ticks,e),slowBuilding:(b,until)=>this.buildingSlow.set(b,Math.max(this.buildingSlow.get(b)??0,until))});
    u.ambush=false;
    if('body' in target&&target.hp>0&&u.id==='rabbit')target.slowUntil=Math.max(target.slowUntil,this.elapsed+2000);
    if('body' in target&&target.hp>0&&u.id==='deer'){target.curseUntil=this.elapsed+2000;}
    if('body' in target&&target.hp>0&&u.element==='fire'&&this.formation(u.side,'fire')){
      this.burn(target,amount*.2);
    }
  }
  private elapsed = 0;
  private practice=false;
  private matchStart=0;
  private refund: (u: Unit) => void = () => {};
  private reward: (u: Unit) => void = () => {};
  private finish: (result: string) => void = () => {};
  private units: Unit[] = [];
  private defenseNext = new Map<Building, number>();
  private buildings: ReturnType<typeof createBattleMap> = [];
  constructor() { super('BattleScene'); }
  preload():void {if(!this.textures.exists("march-card"))this.load.image("march-card",marchCard);if(!this.textures.exists("wall-card"))this.load.image("wall-card",wallCard);if(!this.textures.exists("arrows-card"))this.load.image("arrows-card",arrowsCard);if(!this.textures.exists("lightning-card"))this.load.image("lightning-card",lightningCard);if(!this.textures.exists("rocks-card"))this.load.image("rocks-card",rocksCard);if(!this.textures.exists("heal-card"))this.load.image("heal-card",healCard);if(!this.textures.exists("fog-card"))this.load.image("fog-card",fogCard);if(!this.textures.exists("fire-card"))this.load.image("fire-card",fireCard);if(!this.textures.exists("deer-walk"))this.load.spritesheet("deer-walk",deerWalk,{frameWidth:256,frameHeight:256});if(!this.textures.exists("deer-attack"))this.load.spritesheet("deer-attack",deerAttack,{frameWidth:256,frameHeight:256});if(!this.textures.exists("deer-idle"))this.load.spritesheet("deer-idle",deerIdle,{frameWidth:256,frameHeight:256});if(!this.textures.exists("deer-hit"))this.load.spritesheet("deer-hit",deerHit,{frameWidth:256,frameHeight:256});if(!this.textures.exists("boar-walk"))this.load.spritesheet("boar-walk",boarWalk,{frameWidth:256,frameHeight:256});if(!this.textures.exists("boar-hit"))this.load.spritesheet("boar-hit",boarHit,{frameWidth:256,frameHeight:256});if(!this.textures.exists("boar-attack"))this.load.spritesheet("boar-attack",boarAttack,{frameWidth:256,frameHeight:256});if(!this.textures.exists("boar-idle"))this.load.spritesheet("boar-idle",boarIdle,{frameWidth:256,frameHeight:256});if(!this.textures.exists("owl-walk"))this.load.spritesheet("owl-walk",owlWalk,{frameWidth:256,frameHeight:256});if(!this.textures.exists("owl-attack"))this.load.spritesheet("owl-attack",owlAttack,{frameWidth:256,frameHeight:256});if(!this.textures.exists("owl-hit"))this.load.spritesheet("owl-hit",owlHit,{frameWidth:256,frameHeight:256});if(!this.textures.exists("owl-idle"))this.load.spritesheet("owl-idle",owlIdle,{frameWidth:256,frameHeight:256});if(!this.textures.exists("cat-walk"))this.load.spritesheet("cat-walk",catWalk,{frameWidth:256,frameHeight:256});if(!this.textures.exists("cat-attack"))this.load.spritesheet("cat-attack",catAttack,{frameWidth:256,frameHeight:256});if(!this.textures.exists("cat-hit"))this.load.spritesheet("cat-hit",catHit,{frameWidth:256,frameHeight:256});if(!this.textures.exists("cat-idle"))this.load.spritesheet("cat-idle",catIdle,{frameWidth:256,frameHeight:256});if(!this.textures.exists("rabbit-walk"))this.load.spritesheet("rabbit-walk",rabbitWalk,{frameWidth:256,frameHeight:256});if(!this.textures.exists("rabbit-attack"))this.load.spritesheet("rabbit-attack",rabbitAttack,{frameWidth:256,frameHeight:256});if(!this.textures.exists("rabbit-hit"))this.load.spritesheet("rabbit-hit",rabbitHit,{frameWidth:256,frameHeight:256});if(!this.textures.exists("rabbit-idle"))this.load.spritesheet("rabbit-idle",rabbitIdle,{frameWidth:256,frameHeight:256});if(!this.textures.exists("fox-walk"))this.load.spritesheet("fox-walk",foxWalk,{frameWidth:256,frameHeight:256});if(!this.textures.exists("fox-idle"))this.load.spritesheet("fox-idle",foxIdle,{frameWidth:256,frameHeight:256});if(!this.textures.exists("fox-attack"))this.load.spritesheet("fox-attack",foxAttack,{frameWidth:256,frameHeight:256});if(!this.textures.exists("fox-hit"))this.load.spritesheet("fox-hit",foxHit,{frameWidth:256,frameHeight:256});if(!this.textures.exists("tiger-walk"))this.load.spritesheet("tiger-walk",tigerWalk,{frameWidth:256,frameHeight:256});if(!this.textures.exists("tiger-attack"))this.load.spritesheet("tiger-attack",tigerAttack,{frameWidth:256,frameHeight:256});if(!this.textures.exists("tiger-hit"))this.load.spritesheet("tiger-hit",tigerHit,{frameWidth:256,frameHeight:256});if(!this.textures.exists("tiger-idle"))this.load.spritesheet("tiger-idle",tigerIdle,{frameWidth:256,frameHeight:256});if(!this.textures.exists("bear-idle"))this.load.spritesheet("bear-idle",bearIdle,{frameWidth:256,frameHeight:256});if(!this.textures.exists("bear-guard"))this.load.spritesheet("bear-guard",bearGuard,{frameWidth:256,frameHeight:256});if(!this.textures.exists("bear-attack"))this.load.spritesheet("bear-attack",bearAttack,{frameWidth:256,frameHeight:256});if(!this.textures.exists("bear-hit"))this.load.spritesheet("bear-hit",bearHit,{frameWidth:256,frameHeight:256});loadCardPortraits(this);if(!this.textures.exists("ally-tower-empty"))this.load.image("ally-tower-empty",archAsset00);if(!this.textures.exists("ally-tower-archer"))this.load.image("ally-tower-archer",archAsset01);if(!this.textures.exists("ally-tower-right-empty"))this.load.image("ally-tower-right-empty",archAsset10);if(!this.textures.exists("ally-tower-right-archer"))this.load.image("ally-tower-right-archer",archAsset11);if(!this.textures.exists("enemy-tower-empty"))this.load.image("enemy-tower-empty",archAsset20);if(!this.textures.exists("enemy-tower-archer"))this.load.image("enemy-tower-archer",archAsset21);if(!this.textures.exists("enemy-tower-right-empty"))this.load.image("enemy-tower-right-empty",archAsset30);if(!this.textures.exists("enemy-tower-right-archer"))this.load.image("enemy-tower-right-archer",archAsset31);if(!this.textures.exists("enemy-tower-right"))this.load.image("enemy-tower-right",enemyTowerRight);if(!this.textures.exists("ally-tower-right"))this.load.image("ally-tower-right",allyTowerRight);if(!this.textures.exists("enemy-palace"))this.load.image("enemy-palace",building0);if(!this.textures.exists("ally-palace"))this.load.image("ally-palace",building1);if(!this.textures.exists("enemy-tower"))this.load.image("enemy-tower",building2);if(!this.textures.exists("ally-tower"))this.load.image("ally-tower",building3);if(!this.textures.exists("palace-field"))this.load.image("palace-field",palaceField);if(!this.textures.exists("bear-portrait"))this.load.image("bear-portrait",bearPortrait);if(!this.textures.exists("bear-walk"))this.load.spritesheet("bear-walk",bearWalk,{frameWidth:256,frameHeight:256});}
  create(data?: {spells?:Spell[];deck?:number[];level?:number;tutorial?:boolean;tutorialBattle?:boolean;campaign?:Checkpoint}): void {
    this.audio=new BattleAudio();this.feedbackMode=readFeedbackMode();this.impact=new CombatImpact(this);this.activeFormations.clear();
    const unlock=()=>this.audio.unlock();this.input.on('pointerdown',unlock);
    const hudButton=(x:number,symbol:string,action:()=>void)=>{
      const bg=this.add.rectangle(x,25,34,34,0x101c2c,.6).setDepth(19).setInteractive({useHandCursor:true});
      const icon=this.add.text(x,25,symbol,{fontFamily:battleTheme.font,fontSize:'20px',color:'#ffffff'}).setOrigin(.5).setDepth(20);
      bg.on('pointerup',action);return icon;
    };
    const mute=hudButton(426,'♪',()=>{this.audio.unlock();mute.setText(this.audio.toggle()?'×':'♪');});
    hudButton(466,'Ⅱ',()=>{if(this.ended||this.scene.isActive('PauseScene'))return;this.audio.pauseMusic();this.scene.launch('PauseScene');this.scene.pause();});
    const fullIcon=hudButton(506,fullscreenActive()?'⊡':'⛶',()=>{void toggleFullscreen();});
    const syncFull=()=>fullIcon.setText(fullscreenActive()?'⊡':'⛶');
    document.addEventListener('fullscreenchange',syncFull);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>document.removeEventListener('fullscreenchange',syncFull));
    const resumeAudio=()=>this.audio.resumeMusic();this.events.on('resume',resumeAudio);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>{this.input.off('pointerdown',unlock);this.events.off('resume',resumeAudio);this.impact.clear();this.audio.dispose();});
    const campaign=data?.tutorial?undefined:data?.campaign;
    const level=campaign?stageLevel(campaign.stage):normalizeDifficulty(data?.level);
    const policy=difficultyProfile(level);
    const tutorial=!!data?.tutorial;const finalTraining=tutorial&&!!data?.tutorialBattle;this.practice=tutorial&&!finalTraining;this.matchStart=0;
    let lesson:TutorialLesson=finalTraining?6:0, summons=0, casts=0, kills=0, recharged=0;
    let trainingElement:Element|undefined;
    const chosenSpells=Object.keys(spells) as Spell[];
    const deck=!tutorial&&data?.deck&&validDeck(data.deck)?data.deck:[0,1,2,8,3,4,5,11];
    const enemyCards=Phaser.Utils.Array.Shuffle([...Phaser.Utils.Array.Shuffle(Array.from({length:8},(_,i)=>i)).slice(0,6),...Phaser.Utils.Array.Shuffle(Array.from({length:8},(_,i)=>i+8)).slice(0,2)]);
    const enemySpells=chosenSpells.filter((_,i)=>enemyCards.includes(i+8));
    const enemyDeck=characters.filter((_,i)=>enemyCards.includes(i));
    const rotateEnemy=(i:number)=>{const at=enemyCards.indexOf(i);if(at>=0){enemyCards.splice(at,1);enemyCards.push(i);}};
    let spell:Spell=chosenSpells[0];
    this.zones=[];
    let aiming=false;
    this.units = []; this.buildingSlow.clear(); this.burns.clear(); this.regenAt=0;
    this.evolutions.ally.clear();this.evolutions.enemy.clear();
    this.evolutionKills={ally:0,enemy:0};this.evolutionSpent={ally:0,enemy:0};
    this.damageLabels.clear();
    this.ended = false; this.elapsed = 0;
    this.defenseNext.clear();
    this.cameras.main.setBackgroundColor(battleTheme.background);
    this.buildings = createBattleMap(this);
    const hud = createBattleHud(this);this.formationHud=hud;
    if(campaign)this.add.text(270,25,stageLabel(campaign.stage),{fontFamily:battleTheme.font,fontSize:'18px',fontStyle:'bold',color:'#f6d477',backgroundColor:'#142421',padding:{x:7,y:3}}).setOrigin(.5).setDepth(18);
    this.formationLabels={ally:this.add.text(L.width/2,bank+18,'',{fontSize:'15px',color:'#ffe49a',stroke:'#17282d',strokeThickness:3}).setOrigin(.5).setDepth(7).setVisible(false),enemy:this.add.text(L.width/2,L.river.y-18,'',{fontSize:'15px',color:'#ffe49a',stroke:'#17282d',strokeThickness:3}).setOrigin(.5).setDepth(7).setVisible(false)};
    const ghost = this.add.graphics().setDepth(8).setVisible(false);
    let modal:Phaser.GameObjects.Container|undefined;
    let choiceTimer:Phaser.Time.TimerEvent|undefined;
    const closeModal=()=>{choiceTimer?.remove();choiceTimer=undefined;modal?.destroy();modal=undefined;tray.setLocked(false);};
    const openEvolution=(index:number)=>{
      const c=characters[index];if(!c||this.ended||modal||(tutorial&&lesson<4)||!this.evolutionUnlocked('ally')||coins<evolutionCost||this.evolutions.ally.has(c.id))return;
      aiming=false;coins-=evolutionCost;this.evolutionSpent.ally++;sync();tray.setLocked(true);ghost.setVisible(false);
      modal=this.add.container(L.width/2,L.height/2).setDepth(30);blurBehindModal(this,()=>modal?[modal]:[],modal);
      modal.add(this.add.rectangle(0,0,L.width,L.height,0x101f25,.62).setInteractive());
      modal.add(this.add.rectangle(0,0,L.width*.6,310,0x263b36).setStrokeStyle(2,0xd7bb72));
      const title=this.add.text(0,-130,`${c.name} ${c.job} 전직`,{fontFamily:battleTheme.font,fontSize:'22px',color:'#ffffff'}).setOrigin(.5);modal.add(title);
      const timer=this.add.text(0,-99,'5초',{fontSize:'18px',color:'#f3ce55'}).setOrigin(.5);modal.add(timer);modal.add(this.add.text(0,143,'공통 공격력·체력 +20%',{fontSize:'13px',color:'#f3ce55'}).setOrigin(.5));
      const coached=tutorial&&lesson===5?trainingElement:undefined;
      if(coached)title.setText('진법 연습 · 같은 속성 선택');
      const choose=(element:Element)=>{if(!modal||this.ended||(coached&&element!==coached))return;if(tutorial&&lesson===4)trainingElement=element;this.evolutions.ally.set(c.id,{element,readyAt:this.elapsed+2000});this.audio.play('evolution');tray.setEvolution(index,element,2);closeModal();sync();};
      elements.forEach((e,i)=>{const info=elementInfo[e],x=(i%2?1:-1)*75,y=-37+Math.floor(i/2)*103;const rect=this.add.rectangle(x,y,140,91,0x344b43).setStrokeStyle(2,info.color).setInteractive({useHandCursor:true});modal!.add(rect);modal!.add(this.add.text(x,y-14,info.name,{fontSize:'23px',color:'#'+info.color.toString(16)}).setOrigin(.5));modal!.add(this.add.text(x,y+17,evolutionSkills[c.id]?.[e]??info.desc,{fontSize:'13px',color:'#ffffff'}).setOrigin(.5));if(coached&&e!==coached){rect.disableInteractive();rect.setAlpha(.35);}else rect.on('pointerdown',()=>choose(e));});
      let remaining=5;choiceTimer=this.time.addEvent({delay:1000,repeat:4,callback:()=>{remaining--;timer.setText(`${remaining}초`);if(!remaining)choose(coached??randomElement());}});
    };
    const touchDebug=new URLSearchParams(window.location.search).get('touchdebug')==='1';
    const debugLabel=touchDebug?this.add.text(8,90,'TOUCH DEBUG',{fontSize:'13px',color:'#ffffff',backgroundColor:'#15202a',wordWrap:{width:510}}).setDepth(50):undefined;
    const report=(p:Point,reason:string,ok=false)=>{
      debugLabel?.setText(`${reason} | ${Math.round(p.x)},${Math.round(p.y)} | coin ${coins.toFixed(2)}`);
      if(ok&&!touchDebug)return;
      const mark=this.add.graphics().setDepth(20);
      if(ok)mark.lineStyle(2,0x80ff99).strokeCircle(p.x,p.y,10);
      else mark.lineStyle(3,0xff7777,.95).lineBetween(p.x-9,p.y-9,p.x+9,p.y+9).lineBetween(p.x-9,p.y+9,p.x+9,p.y-9);
      this.tweens.add({targets:mark,alpha:0,duration:450,onComplete:()=>mark.destroy()});
    };
    const spawnReason=(p:Point,c:typeof characters[number])=>{
      if(this.ended||modal)return 'BLOCKED';
      if(!valid(p,this.buildings)||!inSpawnZone(p,'ally'))return 'INVALID ZONE';
      if(coins<this.cost(c))return 'LOW COINS';
      if(this.units.some(u=>u.hp>0&&Math.hypot(u.body.x-p.x,u.body.y-p.y)<24))return 'UNIT OVERLAP';
      return '';
    };
    const deployAt=(p:Point,c:typeof characters[number])=>{
      const reason=spawnReason(p,c);
      if(reason){report(p,reason);return false;}
      if(!this.spawn(c,{x:p.x,y:p.y})){report(p,'NO ROUTE');return false;}
      coins-=this.cost(c);summons++;tray.rotate(characters.indexOf(c));sync();report(p,'SUMMON OK',true);return true;
    };
    const tray = new CharacterCardTray(this, {
      preview: (p,c)=>{ aiming=false;if(this.ended)return; const ok=!spawnReason(p,c); ghost.clear().setVisible(true).setPosition(p.x,p.y); ghost.fillStyle(c.color,.45).fillCircle(0,0,18); ghost.lineStyle(2,ok?0x91e8a0:0xff7777).strokeCircle(0,0,21); },
      drop: (p,c)=>{ghost.setVisible(false);return deployAt(p,c);},
      cancel: ()=>ghost.setVisible(false),
      evolve:openEvolution,
      spell:(i,p)=>{spell=chosenSpells[i];if(p){if(inField(p))cast(p);return;}if(targeted(spell))aiming=true;else cast({x:L.width/2,y:bank+65});},
      spellPreview:(i,p)=>{ghost.clear().setVisible(true).setPosition(p.x,p.y);ghost.lineStyle(2,inField(p)?0xffd76a:0xff7777).strokeCircle(0,0,spellRadius[chosenSpells[i]]);},
    },[...deck],chosenSpells.map(id=>({...spells[id],icon:id})));
    tray.reveal();
    let coins = this.practice?10:5, enemyCoins = 5;
    const inField=(p:Point)=>p.x>=L.field.x&&p.x<=L.field.x+L.field.width&&p.y>=L.field.y&&p.y<=bottom;
    const sync = () => { hud.setCoins(coins); tray.setCoins(coins); };
    const cast=(p:Point)=>{if(this.ended||modal||coins<spells[spell].cost)return;coins-=spells[spell].cost;aiming=false;tray.rotate(8+chosenSpells.indexOf(spell));this.castSpell(spell,'ally',p);if(!tutorial||lesson===3)casts++;sync();};
    const updateSpell=()=>{if(tray.selectedSpell<0)aiming=false;};
    this.events.on('update',updateSpell);
    this.refund = (u) => {if(u.side==='ally')coins=Math.min(10,coins+1);else enemyCoins=Math.min(10,enemyCoins+1);sync();};
    this.reward = (u) => { const cost = u.cost; this.evolutionKills[u.side==='enemy'?'ally':'enemy']++; if(u.side==='enemy') {kills++; coins=Math.min(10,coins+cost*0.2);} else enemyCoins=Math.min(10,enemyCoins+cost*0.2); sync(); };
    const zone = this.add.graphics().setDepth(1).setVisible(false);
    zone.fillStyle(0xc92b32,.23).fillRect(L.field.x,L.field.y,L.field.width,bank+radius-L.field.y);
    const refreshZone = () => {tray.setEvolutionUnlocked(!this.ended&&(!tutorial||lesson>=4)&&this.evolutionUnlocked('ally'));zone.setVisible(!this.ended&&!modal&&!!tray.selection&&tray.selectedSpell<0);if(!this.ended)characters.forEach((c,i)=>{const e=this.evolutions.ally.get(c.id);if(e)tray.setEvolution(i,e.element,Math.max(0,Math.ceil((e.readyAt-this.elapsed)/1000)));});};
    this.events.on('update', refreshZone);
    const recharge = this.time.addEvent({ delay: 50, loop: true, callback: () => { if(this.ended)return; enemyCoins = Math.min(10, enemyCoins + 50/(this.elapsed-this.matchStart>=120000&&!this.practice?1000:2500)); if (coins < 10) { const before=coins;coins = Math.min(10, coins + 50/(this.practice&&lesson>=2?tutorialRules.coachedRechargeMs:this.elapsed-this.matchStart>=120000&&!this.practice?1000:2500));if(tutorial&&lesson===1)recharged+=coins-before;sync(); } } });
    sync();
    const ai = this.time.addEvent({delay: campaign?stageDecisionMs(campaign.stage):comDecisionMs[level-1], loop:true, callback:()=>{
      if (this.ended || (tutorial&&lesson<6)) return;
      if (!this.buildings.some(b=>b.side==='enemy'&&b.kind==='palace'&&b.hp>0) || !this.buildings.some(b=>b.side==='ally'&&b.kind==='palace'&&b.hp>0)) return;
      const snapshot=(u:Unit)=>({id:u.id,x:u.body.x,y:u.body.y,hp:u.hp,maxHp:u.maxHp,cost:u.cost,evolved:!!u.element,element:u.element,shield:u.shield??0,damageFactor:this.protectedBy(u,'march')?SB.march.damageFactor:1,healingFactor:this.elapsed<(u.healBlockUntil??0)?.5:1});
      const own=this.units.filter(u=>u.side==='enemy'&&u.hp>0);
      const field={own:own.map(snapshot),foes:this.units.filter(u=>u.side==='ally'&&u.hp>0&&!this.hidden(u)).map(snapshot),
        lanes:L.river.bridgeXs,river:L.river.y,bank,
        towers:L.buildings.ally.towers.map(t=>this.buildings.some(b=>b.side==='ally'&&b.kind==='tower'&&b.x===t.x&&b.hp>0))};
      const urgent=laneSituation(field).some(l=>l.need>1&&l.threats.some(u=>u.y<L.river.y-30));
      const eligible=enemyDeck.filter(c=>enemyCards.slice(0,4).includes(characters.indexOf(c))&&(c.id!=='owl'||own.some(u=>u.id!=='owl')));
      const ready=eligible.filter(c=>this.element(c.id,'enemy')&&(!policy.formationPlanning||!own.some(u=>u.id===c.id&&u.element)));
      const preparing=Array.from(this.evolutions.enemy.values()).some(e=>e.readyAt>this.elapsed);
      const options=eligible.filter(c=>!this.evolutions.enemy.has(c.id));
      // Prioritize the first evolution; reserve coins instead of spending them before reaching three.
      if(!urgent&&this.evolutionUnlocked('enemy')&&!preparing&&options.length&&(!this.evolutions.enemy.size||policy.elementPlanning||enemyCoins>=7)){
        if(enemyCoins<evolutionCost)return;
        const choice=pickEvolution(field,options.map(c=>c.id),this.evolutions.enemy,level);
        if(!choice)return;
        this.evolutions.enemy.set(choice.id,{element:choice.element,readyAt:this.elapsed+2000});
        this.evolutionSpent.enemy++;enemyCoins-=evolutionCost;return;
      }
      const affordable=eligible.filter(c=>this.cost(c,'enemy')<=enemyCoins);
      const availableSpells=enemySpells.filter(s=>enemyCards.slice(0,4).includes(8+chosenSpells.indexOf(s))&&enemyCoins>=spells[s].cost);
      const plan=pickSpell(field,availableSpells,level,this.zones.filter(z=>z.side==='enemy'&&z.end>this.elapsed).map(z=>z.spell));
      // 전직 장수가 대기 중이면 첫 소환을 우선하되, 위급한 방어 병법은 허용한다.
      const evolvedReady=ready.some(c=>affordable.includes(c)&&c.id!=='owl');
      if(!urgent&&ready.some(c=>c.id!=='owl')&&!evolvedReady)return;
      if(plan&&(!evolvedReady||urgent&&['lightning','rocks','arrows','fire'].includes(plan.spell))){
        this.castSpell(plan.spell,'enemy',plan.p);enemyCoins-=spells[plan.spell].cost;
        rotateEnemy(8+chosenSpells.indexOf(plan.spell));return;
      }
      const deployable=!urgent&&evolvedReady?eligible.filter(c=>ready.includes(c)):eligible;
      const ordered=pickDeployment(field,deployable.map(c=>({id:c.id,cost:this.cost(c,'enemy'),evolved:!!this.element(c.id,'enemy'),element:this.element(c.id,'enemy'),available:affordable.includes(c)})),level);
      // 막힌 다리/소환 위치에서는 다음 후보를 시도한다. 성공한 경우에만 엽전 차감 및 카드 회전.
      for(const choice of ordered){
        const c=eligible.find(c=>c.id===choice.id)!;
        const ys=choice.anchor===undefined?[65,99,133].map(offset=>L.river.y-offset):[choice.anchor,choice.anchor-34,choice.anchor+34];
        const candidates=[choice.x,choice.x-34,choice.x+34,choice.x-68,choice.x+68].flatMap(px=>ys.map(y=>({x:px,y})));
        for(const p of candidates){
          if(!valid(p,this.buildings,'enemy')||!inSpawnZone(p,'enemy')||this.units.some(u=>u.hp>0&&Math.hypot(u.body.x-p.x,u.body.y-p.y)<32))continue;
          if(this.spawn(c,p,'enemy')){enemyCoins-=this.cost(c,'enemy');rotateEnemy(characters.indexOf(c));return;}
        }
      }
    }});
    const dim=this.add.graphics().setDepth(24).setVisible(false);
    const guideBox=this.add.graphics().setDepth(25).setVisible(false);
    const guide=this.add.text(L.width/2,L.height*.3,'',{fontFamily:battleTheme.font,fontSize:'19px',fontStyle:'bold',color:'#ffffff',padding:{x:20,y:16},align:'center',lineSpacing:11,wordWrap:{width:L.width-80}}).setOrigin(.5,0).setDepth(26).setVisible(false);
    // Navy/gold exit control, matching the 34px battle HUD controls.
    const exit=this.add.container(29,25).setDepth(27);
    const exitArt=this.add.graphics();
    const drawExit=(pressed=false)=>{
      exitArt.clear().fillStyle(pressed?0x243e54:0x172b3d,.95).fillRoundedRect(-17,-17,34,34,5);
      exitArt.lineStyle(1,0xbda16a,1).strokeRoundedRect(-16.5,-16.5,33,33,5);
      exitArt.lineStyle(2,0xe4d5b6,1);
      exitArt.beginPath().moveTo(1,-9).lineTo(10,-9).lineTo(10,9).lineTo(1,9).strokePath();
      exitArt.beginPath().moveTo(3,0).lineTo(-10,0).moveTo(-5,-5).lineTo(-10,0).lineTo(-5,5).strokePath();
    };
    drawExit();exit.add(exitArt).setSize(34,34).setInteractive({useHandCursor:true});
    exit.on('pointerdown',()=>drawExit(true)).on('pointerout',()=>drawExit()).on('pointerup',()=>{
      drawExit();if(this.ended||modal||this.scene.isActive('PauseScene'))return;
      if(tutorial){this.scene.start('StartScene');return;}
      this.audio.pauseMusic();this.scene.launch('PauseScene');this.scene.pause();
    });
    const tutorialUpdate=()=>{
      if(!tutorial)return;
      if(this.ended){dim.setVisible(false);guideBox.setVisible(false);guide.setVisible(false);exit.setVisible(false);return;}
      const next=nextTutorialLesson(lesson,{summons,recharged,kills,casts,evolutions:this.evolutions.ally.size,formation:!!trainingElement&&this.formation('ally',trainingElement)});
      if(next!==lesson){lesson=next;recharged=0;
        if(lesson===6&&!finalTraining){this.scene.restart({tutorial:true,tutorialBattle:true,level:1});return;}
      }
      // 약한 연습 상대만 생성. 실제 처치 보상 및 전직 기회 누적 규칙은 그대로.
      if(!this.units.some(u=>u.side==='enemy'&&u.hp>0)){
        const count=tutorialTargets(lesson,kills,this.evolutionUnlocked('ally'),this.evolutions.ally.size);
        const front=this.units.filter(u=>u.side==='ally'&&u.hp>0&&u.id!=='owl').sort((a,b)=>a.body.y-b.body.y)[0];
        const lane=front?.bridgeX??L.river.bridgeXs[0];
        for(let i=0;i<count;i++){
          const p={x:lane+(i%2?32:0),y:L.river.y-65-Math.floor(i/2)*34};
          if(this.spawn(characters[2],p,'enemy')){const target=this.units[this.units.length-1];target.hp=tutorialRules.targetHp;target.maxHp=tutorialRules.targetHp;}
        }
      }
      const selecting=!!tray.selection, spellSelected=tray.selectedSpell>=0;
      const cardFocus={x:L.cards.x-4,y:L.cards.y-4,w:L.cards.width+8,h:L.cards.height+8};
      const fieldFocus={x:L.field.x+3,y:bank+radius,w:L.field.width-6,h:allySpawnEnd-bank-radius-3};
      const unlocked=this.evolutionUnlocked('ally');
      const evolved=this.evolutions.ally.size;
      const formed=trainingElement?new Set(this.units.filter(u=>u.hp>0&&u.side==='ally'&&u.element===trainingElement).map(u=>u.id)).size:0;
      let message='', focus:{x:number;y:number;w:number;h:number}|undefined;
      switch(lesson){
        case 0:message=selecting?'소환 · 아군 땅을 터치하세요.':'장수 카드를 터치하거나 위로 드래그하세요.';focus=selecting?fieldFocus:cardFocus;break;
        case 1:message='엽전 충전 · 소환 비용만큼 엽전이 줄어요.\n엽전이 다시 차오르는 것을 확인하세요.';focus={x:10,y:L.regions.cards.y+2,w:520,h:36};break;
        case 2:message='자동 전투 · 장수가 적을 알아서 공격해요.\n연습 상대를 처치하세요.';focus={x:L.field.x+3,y:100,w:L.field.width-6,h:bottom-100};break;
        case 3:message=spellSelected?'병법 · 전장에서 발동 위치를 터치하세요.':'병법 카드를 선택하세요.\n보이지 않으면 장수를 소환해 카드를 순환하세요.';focus=spellSelected?undefined:cardFocus;break;
        case 4:message=unlocked?'전직 · 카드의 불꽃은 기회 알림이에요.\n별도 화살표 아이콘을 눌러 속성을 선택하세요.':`전직 기회 · 적 3명 처치 (${Math.min(kills,3)}/3)\n장수를 소환해 연습 상대를 처치하세요.`;if(unlocked)focus=cardFocus;break;
        case 5:message=evolved<3?(unlocked?`진법 · 전직 아이콘을 눌러 ${elementInfo[trainingElement!].name} 선택 (${evolved}/3)`:`진법 · 같은 속성 장수 3종이 필요해요.\n추가 처치로 전직 기회를 얻으세요. (${evolved}/3)`):`진법 · 전직 장수를 새로 소환하세요.\n같은 속성 장수 3종 동시 생존 (${formed}/3)`;if(unlocked||evolved>=3)focus=selecting?fieldFocus:cardFocus;break;
        case 6:message='입문 실전 · 배운 조작으로 승리하세요.\n적 궁궐을 파괴하세요!';break;
      }
      if(lesson<6&&!focus)focus={x:L.field.x+3,y:100,w:L.field.width-6,h:bottom-100};
      dim.clear().setVisible(!!focus&&!modal);
      if(focus&&!modal){const {x,y,w,h}=focus;dim.fillStyle(0x000000,.65);
        dim.fillRect(0,0,L.width,y);
        dim.fillRect(0,y,x,h);
        dim.fillRect(x+w,y,L.width-x-w,h);
        dim.fillRect(0,y+h,L.width,L.height-y-h);
        dim.lineStyle(3,0xffdb70,.75+.25*Math.sin(this.elapsed/180)).strokeRect(x,y,w,h);}
      const showGuide=!modal&&(lesson!==6||this.elapsed-this.matchStart<tutorialRules.finalGuideMs);
      guide.setVisible(showGuide).setText(`${lesson+1}/${tutorialRules.steps}  ${message}`);
      // 기본 위치는 화면 상단 30%. 좁은 조작 강조 영역과 겹치면 가까운 빈 공간으로 이동.
      const preferredY=L.height*.3;
      let guideY=preferredY;
      if(focus&&preferredY<focus.y+focus.h&&preferredY+guide.height>focus.y){
        const candidates=[focus.y-guide.height-12,focus.y+focus.h+12]
          .filter(y=>y>=100&&y+guide.height<=L.cards.y-12)
          .sort((a,b)=>Math.abs(a-preferredY)-Math.abs(b-preferredY));
        // 전장 전체가 강조되는 단계는 안내 위치를 유지한다.
        if(candidates.length)guideY=candidates[0];
      }
      guide.setY(guideY);
      guideBox.clear().setVisible(showGuide);
      if(showGuide)guideBox.fillStyle(0x000000,.9).fillRoundedRect(guide.x-guide.width/2,guideY,guide.width,guide.height,12);
    };
    this.events.on('update',tutorialUpdate);
    let start: (Point & {id:number; at:number; unit:typeof characters[number]|undefined; spellIndex:number}) | undefined;
    const resetTouch=()=>{start=undefined;};
    const down=(p:Phaser.Input.Pointer)=>{
      if(start||modal||this.ended||!p.leftButtonDown())return;
      if(p.y>=Math.max(68,L.field.y)&&p.y<L.cards.y&&inField(p)){
        start={x:p.x,y:p.y,id:p.id,at:performance.now(),unit:tray.selection,spellIndex:tray.selectedSpell};
        debugLabel?.setText(`DOWN ${Math.round(p.x)},${Math.round(p.y)} | ${tray.selection?.name??'NO UNIT'}`);
      }
    };
    const up=(p:Phaser.Input.Pointer)=>{
      if(!start||start.id!==p.id)return;
      const origin=start;resetTouch();
      if(this.ended||modal)return;
      if(Math.hypot(p.x-origin.x,p.y-origin.y)>24){if(touchDebug)report(p,'TOUCH MOVED');return;}
      if(origin.unit!==tray.selection||origin.spellIndex!==tray.selectedSpell){if(touchDebug)report(p,'SELECTION CHANGED');return;}
      if(aiming&&tray.selectedSpell>=0){if(inField(p))cast(p);else report(p,'INVALID SPELL ZONE');return;}
      const c=tray.selection;
      if(!c){if(touchDebug)report(p,'NO SELECTION');return;}
      if(deployAt(p,c)&&debugLabel)debugLabel.setText(debugLabel.text+` | ${Math.round(performance.now()-origin.at)}ms down-up`);
    };
    this.input.on('pointerupoutside',resetTouch);
    this.game.events.on(Phaser.Core.Events.BLUR,resetTouch);
    this.events.on(Phaser.Scenes.Events.PAUSE,resetTouch);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>{this.input.off('pointerupoutside',resetTouch);this.game.events.off(Phaser.Core.Events.BLUR,resetTouch);this.events.off(Phaser.Scenes.Events.PAUSE,resetTouch);});
    this.finish = (result) => {
      if(this.ended)return;
      if(tutorial&&lesson<6)return;
      this.audio.play(result==='승리'?'win':result==='패배'?'lose':'draw');
      this.ended=true; this.impact.clear();dim.setVisible(false);guideBox.setVisible(false);guide.setVisible(false);exit.setVisible(false); closeModal();tray.setLocked(true); recharge.paused=true; ai.paused=true; tray.clearSelection(); zone.setVisible(false); ghost.setVisible(false);
      this.tweens.killAll();
      this.add.rectangle(L.width/2,L.height/2,L.width,L.height,0x101f25,0.82).setDepth(20).setInteractive();
      blurBehindModal(this,()=>this.children.list.filter(o=>'depth' in o && Number(o.depth)>=20));
      const win=result==='승리',lose=result==='패배',training=tutorial&&win;
      const ink=win?0xc79b42:lose?0x8f332e:0x858b91;
      const splash=this.add.graphics().setDepth(21);splash.fillStyle(ink,.38);splash.fillPoints([{x:86,y:405},{x:448,y:383},{x:424,y:402},{x:458,y:416},{x:100,y:435},{x:118,y:419}].map(p=>new Phaser.Math.Vector2(p.x,p.y)),true);splash.setAlpha(0);
      const headline=this.add.text(L.width/2,L.height/2-100,training?'튜토리얼 완료':result,{fontFamily:'궁서, Gungsuh, serif',fontStyle:'bold',fontSize:training?'48px':'112px',color:win?'#f6d477':lose?'#e17c69':'#d4d8dc',stroke:win?'#79501e':lose?'#642822':'#555b62',strokeThickness:3,padding:{top:12,bottom:12}}).setOrigin(.5).setDepth(22).setAlpha(0);
      const fit=Math.min(1,L.width*.70/headline.width);headline.setScale(fit*(win?1.35:lose?1.12:1));this.tweens.add({targets:headline,alpha:1,scaleX:fit,scaleY:fit,duration:win?500:650,ease:win?'Cubic.Out':'Sine.Out'});this.tweens.add({targets:splash,alpha:1,duration:550});

      const progress=recordResult(readDifficultyProgress(),level,result,tutorial);
      const saved=win&&(tutorial||!campaign)?saveDifficultyProgress(progress):true;
      const recommended=recommendedDifficulty(progress);
      let campaignSaved=true, advanced:Checkpoint|null=null;
      let info=training?'모든 훈련을 마쳤습니다.':tutorial?'입문 실전에 다시 도전하세요.':`LV.${level} ${policy.name} · 누적 ${progress.wins[level]}승`;
      if(campaign){
        const towers=this.buildings.filter(b=>b.side==='enemy'&&b.kind==='tower'&&b.hp<=0).length;
        const updated=finishStage(readCampaign(),campaign,win?'승리':lose?'패배':'무승부',kills,towers);
        campaignSaved=saveCampaign(updated);advanced=updated.active;
        const score=win?advanced?.score??campaign.score:campaign.score;
        info=win?`${stageLabel(campaign.stage)} 돌파 · +${(score-campaign.score).toLocaleString('ko-KR')}점\n누적 ${score.toLocaleString('ko-KR')}점`:`${stageLabel(campaign.stage)} 도전 종료 · ${campaign.stage-1}단계 돌파\n최종 ${score.toLocaleString('ko-KR')}점 · 최고 ${(updated.best?.score??0).toLocaleString('ko-KR')}점`;
      }
      this.add.text(270,462,info+(saved&&campaignSaved?'':' · 세션 기록'),{fontFamily:battleTheme.font,fontSize:'18px',align:'center',color:'#f1e8cf'}).setOrigin(.5).setDepth(22);
      let navigating=false;
      const resultButton=(y:number,label:string,action:()=>void,gold=false)=>{
        const bg=this.add.rectangle(270,y,290,56,gold?0xd7bb72:0x25374c).setStrokeStyle(1,0xd7bb72).setDepth(21).setInteractive({useHandCursor:true});
        this.add.text(270,y,label,{fontFamily:battleTheme.font,fontSize:'21px',color:gold?'#192f36':'#ffffff'}).setOrigin(.5).setDepth(22);
        bg.once('pointerup',()=>{if(navigating)return;navigating=true;action();});
      };
      if(training){
        resultButton(535,'확인',()=>this.scene.start('StartScene',{campaign:true}),true);
        resultButton(601,'닫기',()=>this.scene.start('StartScene'));
      }else if(tutorial){
        resultButton(535,'다시 도전',()=>this.scene.restart({tutorial:true,tutorialBattle:true,level:1}),true);
        resultButton(601,'홈으로',()=>this.scene.start('StartScene'));
      }else if(campaign){
        if(win&&advanced){
          const next=advanced;
          resultButton(535,'다음 단계',()=>this.scene.restart({deck:[...deck],campaign:next,level:stageLevel(next.stage)}),true);
          resultButton(601,'홈으로',()=>this.scene.start('StartScene'));
        }else{
          resultButton(535,'다시 도전',()=>this.scene.start('StartScene',{campaign:true}),true);
          resultButton(601,'홈으로',()=>this.scene.start('StartScene'));
        }
      }else if(win&&recommended!==undefined&&recommended!==level){
        resultButton(520,`LV.${recommended} 도전`,()=>this.scene.restart({deck:[...deck],level:recommended}),true);
        resultButton(586,'재대전',()=>this.scene.restart({deck:[...deck],level}));
        resultButton(652,'난이도 선택',()=>this.scene.start('StartScene',{difficulty:true}));
      }else{
        resultButton(520,'재대전',()=>this.scene.restart({deck:[...deck],level}),true);
        resultButton(586,'홈으로',()=>this.scene.start('StartScene'));
      }

    };
    const announced=new Set<number>();
    const clock = () => { const seconds=Math.max(0,Math.ceil((180000-(this.elapsed-this.matchStart))/1000)); hud.setTime(this.practice?'연습':`${Math.floor(seconds/60).toString().padStart(2,'0')}:${(seconds%60).toString().padStart(2,'0')}`,!this.practice&&seconds<=30);
      if(this.practice||this.ended)return;
      for(const threshold of [60,30])if(seconds<=threshold&&!announced.has(threshold)){announced.add(threshold);if(seconds<threshold-2)continue;
        const gold=threshold===60;const notice=this.add.text(L.width/2,L.height/2-80,gold?'남은 시간 60초\n총력전\n엽전 생성 가속':'남은 시간 30초\n최후의 결전\n승부를 결정하라!',{fontFamily:'궁서, Gungsuh, serif',fontSize:'32px',fontStyle:'bold',align:'center',color:gold?'#ffe19a':'#ff9b86',stroke:'#101c2c',strokeThickness:6}).setOrigin(.5).setDepth(20).setAlpha(0);this.audio.play('countdown');this.tweens.add({targets:notice,alpha:1,duration:180,yoyo:true,hold:1100,onComplete:()=>notice.destroy()});}
    };
    this.events.on('update',clock);
    this.input.on('pointerdown', down); this.input.on('pointerup', up);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => { recharge.remove(); ai.remove(); this.events.off('update', refreshZone); this.events.off('update',clock); this.events.off('update',updateSpell);this.events.off('update',tutorialUpdate); this.input.off('pointerdown', down); this.input.off('pointerup', up); });
  }
  private spawn(c: typeof characters[number], p: Point, side: Unit['side'] = 'ally') {
    const bridge = this.chooseBridge(p,side);
    const opposite=side==='ally'?'enemy':'ally';
    const lane=L.buildings[opposite].towers[bridge===L.river.bridgeXs[0]?0:1];
    const alive=this.buildings.filter(b=>b.side===opposite&&b.hp>0);
    const target=alive.find(b=>b.x===lane.x&&b.y===lane.y)??(c.id==='boar'?alive.find(b=>b.kind==='palace'):alive.sort((a,b)=>Math.abs(a.x-bridge)-Math.abs(b.x-bridge))[0]);
    if(!target)return false;
    const direction=side==='ally'?1:-1;
    const crossingX=bridge;
    const approach=route(p,{x:crossingX,y:side==='ally'?bank+radius:L.river.y-radius},this.buildings,side);
    if(!approach.length && Math.hypot(p.x-crossingX,p.y-(side==='ally'?bank+radius:L.river.y-radius))>0.1)return false;
    const path=[...approach,{x:crossingX,y:side==='ally'?L.river.y-radius:bank+radius},{x:target.x,y:target.y+direction*(target.height/2+radius+8)}];
    const body = this.add.container(p.x,p.y).setDepth(worldDepth(p.y+12));
    const g = this.add.graphics();
    g.fillStyle(0x17282d).fillEllipse(0,9,27,10);
    g.fillStyle(c.color).fillCircle(0,0,12).fillCircle(-9,-9,5).fillCircle(9,-9,5);
    g.lineStyle(2,battleTheme[side]).strokeCircle(0,0,12);
    g.fillStyle(0x203137).fillCircle(-4,-2,1.5).fillCircle(4,-2,1.5);
    body.add(g);
    let [hp,attack,range,interval] = stats[c.id];
    hp=Math.round(hp*(c.id==='boar'?1:1.2)); attack*=.8;
    const element=this.element(c.id,side);
    if(element){attack*=EB.commonBoost;hp*=EB.commonBoost;}
    
    
    attack=Math.round(attack);hp=Math.round(hp);
    
    
    let sprite:Phaser.GameObjects.Image|undefined;
    if(c.id==='bear'||c.id==='tiger'||c.id==='fox'||c.id==='rabbit'||c.id==='cat'||c.id==='owl'||c.id==='boar'||c.id==='deer'){g.clear().fillStyle(0x17282d,.25).fillEllipse(0,8,30,12);sprite=this.add.image(0,-15,`${c.id}-walk`,side==='ally'?4:0).setDisplaySize(57,57);body.add(sprite);}
    const bar = this.add.graphics(); body.add(bar);
    this.units.push({body,art:g,bar,sprite,facing:side==='ally'?6:0,walkPhase:0,path,spawnBridge:bridge,bridgeX:bridge,speed:speeds[c.id]*.7*(c.id==='boar'?3.75:1)*evolutionMoveRate(c.id,element),shield:evolutionShield(c.id,element,hp),side,hp,maxHp:hp,attack,range,interval,next:0,id:c.id,element,slowUntil:0,cost:this.cost(c,side)});
    this.audio.play('spawn');
    body.setScale(0.2); this.tweens.add({targets:body,scale:1.5,duration:180});
    return true;
  }
  private drawElementMark(g:Phaser.GameObjects.Graphics,e:Element,x:number,y:number) {
    g.fillStyle(0x17282d).fillRoundedRect(x-5,y-5,10,10,2);
    g.fillStyle(elementInfo[e].color);
    if(e==='fire'){g.fillTriangle(x-3,y+3,x+1,y-4,x+4,y+3);g.fillCircle(x,y+2,3);}
    else if(e==='water'){g.fillTriangle(x-3,y+1,x,y-4,x+3,y+1);g.fillCircle(x,y+1,3);}
    else if(e==='nature'){g.fillEllipse(x,y,7,5);g.lineStyle(1,0x17282d).lineBetween(x-3,y+2,x+3,y-2);}
    else {g.fillTriangle(x-3,y,x+2,y-4,x+1,y+1);g.fillTriangle(x-1,y-1,x+3,y-1,x-2,y+4);}
  }
  private deathGhost(x:number,y:number) {
    const g=this.add.graphics().setPosition(x,y-8).setDepth(7).setAlpha(.55).setScale(1.43);
    g.fillStyle(0xcce9f3).fillCircle(0,-7,11).fillEllipse(0,1,19,17).fillTriangle(-7,5,8,5,12,15);
    g.fillStyle(0x547282).fillEllipse(-4,-8,3,5).fillEllipse(4,-8,3,5).fillCircle(0,-2,2);
    this.tweens.add({targets:g,y:y-48,alpha:0,duration:950,ease:'Sine.easeOut',onComplete:()=>g.destroy()});
  }
  private damageLabels = new Map<Unit|Building, {text:Phaser.GameObjects.Text; amount:number; at:number;kind:FeedbackKind}>();
  getFeedbackMode():FeedbackMode{return this.feedbackMode;}
  setFeedbackMode(mode:FeedbackMode):void{
    this.feedbackMode=mode;
    for(const [target,label] of this.damageLabels)if(!shouldShowDamage(mode,label.kind)){this.tweens.killTweensOf(label.text);label.text.destroy();this.damageLabels.delete(target);}
  }
  private feedbackVisible(target:Unit|Building){return !('body' in target&&target.side==='enemy'&&this.hidden(target));}
  private floating(target:Unit|Building, amount:number,kind:FeedbackKind='normal'):void {
    if(!shouldShowDamage(this.feedbackMode,kind)||!this.feedbackVisible(target)||!amount)return;
    const pos='body' in target?target.body:target,old=this.damageLabels.get(target);
    if(!old&&this.damageLabels.size>=I.maxLabels){
      if(kind!=='special'&&kind!=='spell'&&kind!=='heal')return;
      const low=[...this.damageLabels].find(([,v])=>v.kind==='normal'||v.kind==='dot'||v.kind==='spellDot'||v.kind==='regen');
      if(!low)return;
      this.tweens.killTweensOf(low[1].text);low[1].text.destroy();this.damageLabels.delete(low[0]);
    }
    const strong=kind==='special'||kind==='spell';
    const total=old&&old.kind===kind&&this.elapsed-old.at<I.labelMergeMs&&Math.sign(old.amount)===Math.sign(amount)?old.amount+amount:amount;
    if(old){this.tweens.killTweensOf(old.text);old.text.destroy();}
    const color=total>0?'#8ff3a6':strong?'#ffda77':'#fff0de';
    const size=total>0?I.healLabelSize:strong?I.specialLabelSize:I.normalLabelSize;
    const text=this.add.text(pos.x,pos.y-43,`${total>0?'+':''}${total}`,{fontFamily:battleTheme.font,fontSize:`${size}px`,fontStyle:'bold',color,stroke:'#182825',strokeThickness:3}).setOrigin(.5).setDepth(12);
    this.damageLabels.set(target,{text,amount:total,at:this.elapsed,kind});
    this.tweens.add({targets:text,y:text.y-(strong?24:17),alpha:0,duration:I.labelDuration,onComplete:()=>{if(this.damageLabels.get(target)?.text===text)this.damageLabels.delete(target);text.destroy();}});
  }
  private playImpact(target:Unit|Building,kind:ImpactKind,source?:Point,color?:number):void{
    if(!this.feedbackVisible(target))return;
    const p='body' in target?target.body:target;
    const angle=source?Math.atan2(p.y-source.y,p.x-source.x):0;
    if('body' in target){
      const strong=kind==='special'||kind==='spell';
      const cue=kind==='status';
      if(cue){if(this.elapsed-(target.lastCue??-Infinity)<I.cueThrottle)return;target.lastCue=this.elapsed;}
      else {
        if(kind==='normal'&&this.elapsed-(target.lastImpact??-Infinity)<I.normalThrottle)return;
        target.lastImpact=this.elapsed;
        // 이동 좌표가 아니라 스프라이트만 반동시킨다.
        if(kind!=='shield'&&(strong||!target.impactStrong||this.elapsed-(target.impactAt??-Infinity)>=I.specialDuration)){target.impactAt=this.elapsed;target.impactAngle=angle;target.impactStrong=strong;}
      }
    }
    this.impact.play({x:p.x,y:p.y-('body' in target?13:4)},kind,angle,color);
  }
  private hurt(target:Unit|Building, amount:number, hitKind: 'normal'|'spell' = 'normal',feedback:FeedbackKind=hitKind==='spell'?'spell':'normal',source?:Point,color?:number):number {
    if(this.practice&&('refresh' in target||target.side==='ally'))return 0;
    if('body' in target&&target.shield){const absorbed=Math.min(target.shield,amount);target.shield-=absorbed;amount-=absorbed;if(absorbed>0)this.playImpact(target,'shield',source);}
    const actual=Math.min(target.hp,Math.round(amount*('refresh' in target?(hitKind==='spell'?1:2):this.protectedBy(target,'march') ? SB.march.damageFactor:1)));if(actual<=0)return 0;
    target.hp-=actual;this.floating(target,-actual,feedback);
    const strong=feedback==='special'||feedback==='spell';
    const periodic=feedback==='dot'||feedback==='spellDot';
    if(!periodic){this.playImpact(target,feedback==='spell'?'spell':strong?'special':'normal',source,strong?color:undefined);this.audio.play('refresh' in target&&target.hp<=0?'collapse':strong?'specialHit':'hit');}
    else if('refresh' in target&&target.hp<=0)this.audio.play('collapse');
    if('refresh' in target){target.refresh();if(target.hp>0)target.hitFlash(this.elapsed,strong?0xffdf79:periodic?0xffa877:0xffffff);}
    else if(!periodic){if(target.sprite)target.hitUntil=Math.max(target.hitUntil??0,this.elapsed+220);target.art.setAlpha(.6);this.tweens.add({targets:target.art,alpha:1,duration:120});}
    return actual;
  }
  private spriteRecoil(u:Unit,x:number,y:number){
    const sprite=u.sprite;if(!sprite)return;
    const offset=recoilOffset(this.elapsed,u.impactAt??-Infinity,u.impactAngle??0,!!u.impactStrong);
    sprite.setPosition(x+offset.x,y+offset.y);
  }
  private effect(u:Unit,target:Unit|Building):void {
    this.audio.play(u.id);
    const pos='body' in target?target.body:target;
    const angle=Math.atan2(pos.y-u.body.y,pos.x-u.body.x);
    const g=this.add.graphics().setDepth(5);
    if(['rabbit','fox','deer'].includes(u.id)){
      g.setPosition(u.body.x,u.body.y).setRotation(angle);
      if(u.id==='rabbit'){g.lineStyle(4,0xc4e8ef).lineBetween(-18,0,8,0);g.fillStyle(0xc4e8ef).fillTriangle(14,0,4,-6,4,6);}
      else if(u.id==='deer'){g.fillStyle(0x65bd42,.35).fillCircle(0,0,15);g.lineStyle(3,0xbdfb80).strokeCircle(0,0,9);}
      else {g.fillStyle(0xb88bea,.35).fillCircle(0,0,19);g.fillStyle(0xe1c3ff).fillCircle(0,0,10);}
      this.tweens.add({targets:g,x:pos.x,y:pos.y,duration:140,onComplete:()=>{g.destroy();if(this.ended)return;this.strike(u,target,u.attack);if(u.id==='fox'){const ring=this.add.graphics().setDepth(5).setPosition(pos.x,pos.y);ring.lineStyle(3,0xb88bea).strokeCircle(0,0,32);this.tweens.add({targets:ring,alpha:0,scale:1.5,duration:420,onComplete:()=>ring.destroy()});for(const v of this.units)if(v!==target&&v.side!==u.side&&v.hp>0&&Math.hypot(v.body.x-pos.x,v.body.y-pos.y)<=32)this.strike(u,v,u.attack*.5);}}});return;
    }
    g.setPosition(pos.x,pos.y).setRotation(angle);
    if(u.id==='bear'){g.lineStyle(4,0xffe8ac).lineBetween(-20,0,10,0);g.fillStyle(0xffe8ac).fillTriangle(18,0,7,-5,7,5);}
    else if(u.id==='boar'){g.lineStyle(6,0xd9a36a).beginPath().arc(0,0,24,-1.4,1.4).strokePath();g.beginPath().arc(0,0,36,-1.2,1.2).strokePath();}
    else if(u.id==='cat'){
      g.destroy();
      for(let i=0;i<2;i++){
        const blade=this.add.graphics().setDepth(5);const offset=(i===0?-5:5);
        blade.fillStyle(0xc9b0ff,.45).fillTriangle(-19,0,-4,-4,-4,4);blade.fillStyle(0xe9edf5).fillTriangle(10,0,-5,-4,-5,4);blade.lineStyle(3,0x8e7045).lineBetween(-5,0,-10,0);
        blade.setPosition(u.body.x-Math.sin(angle)*offset,u.body.y+Math.cos(angle)*offset).setRotation(angle);
        this.tweens.add({targets:blade,x:pos.x-Math.sin(angle)*offset,y:pos.y+Math.cos(angle)*offset,delay:i*65,duration:110,onComplete:()=>blade.destroy()});
      }
      this.strike(u,target,u.attack);return;
    }
    else {g.lineStyle(10,0xffe2a0,.95).beginPath().arc(0,0,30,-1.35,1.35).strokePath();g.lineStyle(3,0xffffff).beginPath().arc(0,0,36,-1.35,1.35).strokePath();}
    this.strike(u,target,u.attack);this.tweens.add({targets:g,alpha:0,scale:1.25,duration:420,onComplete:()=>g.destroy()});
  }
  private defend(now: number): void {
    for (const b of this.buildings) {
      if (b.hp<=0 || this.fogged(b) || now<(this.defenseNext.get(b)??0)) continue;
      const palace=b.kind==='palace';
      const range=palace?200:120;
      const distance=(u:Unit)=>Math.hypot(u.body.x-b.x,u.body.y-b.y);
      const supporting=(u:Unit)=>this.buildings.some(t=>t.side===b.side&&t.kind===(palace?'tower':'palace')&&t.hp>0&&Math.hypot(Math.max(0,Math.abs(t.x-u.body.x)-t.width/2),Math.max(0,Math.abs(t.y-u.body.y)-t.height/2))<=u.range+radius);
      const targets=this.units.filter(u=>u.hp>0&&u.side!==b.side&&!this.hidden(u)&&!this.fogged(u.body)&&(distance(u)<=range||supporting(u))).sort((a,c)=>(palace?Number(supporting(c))-Number(supporting(a)):Number(distance(c)<=range)-Number(distance(a)<=range))||distance(a)-distance(c));
      if(!targets.length)continue;
      this.defenseNext.set(b,now+(this.elapsed<(this.buildingSlow.get(b)??0)?1500:1000));
      for(let i=0;i<(palace?2:1);i++){
        const target=targets[i]??targets[0];
        const origin=palace?{x:b.x+(i===0?-b.width*.25:b.width*.25),y:b.y-25}:b.aim(target.body.x);
        const {x,y}=origin;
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
          if(target.hp<=0||this.hidden(target)||this.fogged(target.body)||this.fogged(b))return;
          if(!this.ended){this.audio.play('tower');this.hurt(target,palace?64:80,'normal','normal',origin);}
        }});
      }
    }
  }
  private bearMotion(u:Unit, moving=false):void {
    const sprite=u.sprite;if(!sprite)return;
    const back=(u.facing??0)===6;
    if(u.id==='tiger'||u.id==='fox'||u.id==='rabbit'||u.id==='cat'||u.id==='owl'||u.id==='boar'||u.id==='deer'){
      let motion='idle',frame=Math.floor(this.elapsed/350)%4, rear=back;
      if(this.elapsed<(u.hitUntil??0)) {motion='hit';frame=Math.min(3,Math.max(0,Math.floor((220-((u.hitUntil??0)-this.elapsed))/55)));}
      else if(this.elapsed<(u.attackUntil??0)){motion='attack';rear=u.attackFacing===6;frame=Math.min(3,Math.max(0,Math.floor((360-((u.attackUntil??0)-this.elapsed))/90)));}
      else if(moving){motion='walk';frame=Math.floor((u.walkPhase??0)/6)%4;}
      sprite.setTexture(`${u.id}-${motion}`,(rear?4:0)+frame);
      sprite.setDisplaySize(57,57);this.spriteRecoil(u,0,-15);return;
    }
    let size=57, foot=246;
    if(this.elapsed<(u.attackUntil??0)){
      const t=360-((u.attackUntil??0)-this.elapsed);
      const frame=Math.min(5,Math.max(0,Math.floor(t/60)));
      sprite.setTexture('bear-attack',(u.attackFacing===6?6:0)+frame);
      size=66;foot=u.attackFacing===6?242:252;
    }else if(this.elapsed<(u.guardUntil??0)){
      const t=220-((u.guardUntil??0)-this.elapsed);
      sprite.setTexture('bear-guard',(back?4:0)+Math.min(3,Math.floor(t/55)));
      size=59;foot=240;
    }else if(this.elapsed<(u.hitUntil??0)){
      const t=220-((u.hitUntil??0)-this.elapsed);
      sprite.setTexture('bear-hit',(back?4:0)+(t<75?1:t<150?2:3));
      size=59;foot=240;
    }else if(moving) sprite.setTexture('bear-walk',(back?4:0)+Math.floor((u.walkPhase??0)/6)%4);
    else {sprite.setTexture('bear-idle',(back?4:0)+Math.floor(this.elapsed/350)%4);size=60;foot=240;}
    sprite.setDisplaySize(size,size);
    // Keep the ground contact aligned with the approved walk frames.
    this.spriteRecoil(u,0,-15+(246-128)*57/256-(foot-128)*size/256);
  }
  private chooseBridge(p:Point,_side:Unit['side'],exclude?:Unit):number {
    return exclude?.spawnBridge??L.river.bridgeXs[p.x<L.field.x+L.field.width/2?0:1];
  }
  private boarTarget(u:Unit):Building|undefined {
    const side=u.side==='ally'?'enemy':'ally';
    const lane=L.buildings[side].towers[u.spawnBridge===L.river.bridgeXs[0]?0:1];
    return this.buildings.find(b=>b.side===side&&b.hp>0&&b.kind==='tower'&&b.x===lane.x&&b.y===lane.y)??this.buildings.find(b=>b.side===side&&b.hp>0&&b.kind==='palace');
  }
  private boarCross(u:Unit):boolean {
    const dir=u.side==='ally'?-1:1, entry=u.side==='ally'?bank+radius:L.river.y-radius, exit=u.side==='ally'?L.river.y-radius:bank+radius;
    const here={x:u.body.x,y:u.body.y};
    if(u.jump){
      const j=u.jump,t=Math.min(1,(this.elapsed-j.at)/500);
      u.body.setPosition(j.from.x+(j.to.x-j.from.x)*t,j.from.y+(j.to.y-j.from.y)*t);
      u.facing=dir<0?6:0;this.bearMotion(u,true);if(u.sprite)u.sprite.y-=Math.sin(t*Math.PI)*30;
      if(t>=1){u.jump=undefined;u.jumpX=undefined;u.path=[];this.recoverRoute(u);const dust=this.add.graphics().setPosition(u.body.x,u.body.y).setDepth(6);dust.fillStyle(0xdac4a0,.65);for(let i=0;i<6;i++)dust.fillCircle(Math.cos(i*Math.PI/3)*12,Math.sin(i*Math.PI/3)*5,4);this.tweens.add({targets:dust,alpha:0,scale:1.8,duration:300,onComplete:()=>dust.destroy()});}
      return true;
    }
    if((here.y-exit)*dir>=-.05)return false;
    if(this.elapsed<(u.rootUntil??0))return true;
    const other=u.side==='ally'?'enemy':'ally';
    const free=(x:number)=>valid({x,y:entry},this.buildings,u.side)&&valid({x,y:exit},this.buildings,other)&&!this.units.some(v=>v!==u&&v.hp>0&&Math.hypot(v.body.x-x,v.body.y-exit)<29)&&!this.units.some(v=>v!==u&&v.jump&&Math.abs(v.jump.to.x-x)<29&&Math.abs(v.jump.to.y-exit)<29);
    if(u.jumpX===undefined||!free(u.jumpX)){
      const xs=Array.from({length:Math.floor((L.field.width-2*radius)/16)+1},(_,i)=>L.field.x+radius+i*16).filter(x=>L.river.bridgeXs.every(b=>Math.abs(x-b)>L.river.bridgeWidth/2+radius)&&this.chooseBridge({x,y:entry},u.side)===u.spawnBridge&&free(x)).sort((a,b)=>Math.abs(a-here.x)-Math.abs(b-here.x));
      u.jumpX=xs.find(x=>Math.hypot(x-here.x,entry-here.y)<2||route(here,{x,y:entry},this.buildings,u.side).length>0);
    }
    if(u.jumpX===undefined)return false;
    const x=u.jumpX,d=Math.hypot(x-here.x,entry-here.y);
    if(d<2){u.jump={from:here,to:{x,y:exit},at:this.elapsed};u.path=[];u.bridgeX=u.spawnBridge;return true;}
    u.path=route(here,{x,y:entry},this.buildings,u.side);u.bridgeX=u.spawnBridge;
    return false;
  }
  private recoverRoute(u:Unit):void {
    const here={x:u.body.x,y:u.body.y};
    const own=u.side==='ally'?bank+radius:L.river.y-radius;
    const far=u.side==='ally'?L.river.y-radius:bank+radius;
    const forward=u.side==='ally'?-1:1;
    const bx=(here.y-own)*forward>0?(u.bridgeX??L.river.bridgeXs.reduce((a,b)=>Math.abs(a-here.x)<=Math.abs(b-here.x)?a:b)):(u.bridgeX??this.chooseBridge(here,u.side,u));
    u.bridgeX=bx;
    const targets=this.buildings.filter(b=>b.side!==u.side&&b.hp>0).sort((a,b)=>Math.hypot(a.x-here.x,a.y-here.y)-Math.hypot(b.x-here.x,b.y-here.y));
    const target=u.id==='boar'?this.boarTarget(u):targets[0];if(!target)return;
    const end={x:target.x,y:target.y-forward*(target.height/2+radius+8)};
    const path:Point[]=[];
    if((here.y-far)*forward<0){
      if((here.y-own)*forward<=0){
        const approach=route(here,{x:bx,y:own},this.buildings,u.side);
        if(!approach.length&&Math.hypot(here.x-bx,here.y-own)>.1)return;
        path.push(...approach);
      }else path.push({x:bx,y:here.y});
      path.push({x:bx,y:far});
    }
    path.push(end);u.path=path;
  }
  update(_time: number, delta: number): void {
    if(this.ended)return;
    this.elapsed+=delta;
    _time=this.elapsed;
    this.updateZones();
    const beforeMove=new Map(this.units.map(u=>[u,{x:u.body.x,y:u.body.y}]));
    for(const b of this.buildings)b.updateFlash(this.elapsed);
    for(const u of this.units){
      if(u.id!=='owl'||u.hp<=0)continue;
      const supported=this.units.some(v=>v.side===u.side&&v.id!=='owl'&&v.hp>0&&Math.hypot(v.body.x-u.body.x,v.body.y-u.body.y)<=124);
      if(supported){u.unsupportedSince=undefined;continue;}
      u.unsupportedSince??=this.elapsed;
      if(this.elapsed-u.unsupportedSince>=20000){u.retired=true;u.hp=0;}
    }
    this.updateFormations();
    // Evaluate attack eligibility independently of bridge movement, for both teams.
    const ranged=(u:Unit)=>['rabbit','fox','deer'].includes(u.id);
    const attackable=(u:Unit)=>this.units.filter(v=>v.side!==u.side&&v.hp>0&&!this.hidden(v)&&!this.fogged(u.body)&&!this.fogged(v.body)&&Math.hypot(v.body.x-u.body.x,v.body.y-u.body.y)<=u.range+24).sort((a,b)=>Math.hypot(a.body.x-u.body.x,a.body.y-u.body.y)-Math.hypot(b.body.x-u.body.x,b.body.y-u.body.y));
    const reachableBuilding=(u:Unit)=>this.buildings.find(b=>b.side!==u.side&&b.hp>0&&!this.fogged(u.body)&&!this.fogged(b)&&(u.id!=='boar'||b===this.boarTarget(u))&&Math.hypot(Math.max(0,Math.abs(b.x-u.body.x)-b.width/2),Math.max(0,Math.abs(b.y-u.body.y)-b.height/2))<=u.range+radius);
    for(const u of this.units){
      u.combatHold=u.hp>0&&(u.id==='owl'?this.units.some(v=>canReceiveOwlCare(u,v,this.elapsed,this.burns.has(v))&&Math.hypot(v.body.x-u.body.x,v.body.y-u.body.y)<=u.range):((u.id!=='boar'&&attackable(u).length>0)||!!reachableBuilding(u)));
    }
    for (const u of this.units) {
      if(u.hp<=0) continue;
      u.laneWait=false;u.laneReason="move";
      if(this.elapsed<(u.stunUntil??0)){u.art.y=0;u.hitUntil=0;u.attackUntil=0;u.guardUntil=0;if(u.jump)u.jump.at+=delta;if(u.sprite)this.bearMotion(u);continue;}
      if(u.id==='boar'&&u.jump&&this.boarCross(u))continue;
      if(u.id==='boar'&&this.boarCross(u))continue;
      const distance=(p:Point)=>Math.hypot(p.x-u.body.x,p.y-u.body.y);
      const foes=this.units.filter(v=>v.side!==u.side&&v.hp>0&&!this.hidden(v)).sort((a,b)=>distance(a.body)-distance(b.body));
      if(u.id==='cat'&&u.element==='lightning'&&this.hidden(u)&&this.elapsed>=(u.skillReady??0)){
        for(const v of foes){
          if(this.fogged(u.body)||this.fogged(v.body))continue;
          const p=blinkDestination(u,v,L.river.y,bank,radius,(p,land)=>valid(p,this.buildings,land)&&!this.units.some(w=>w!==u&&w.hp>0&&Math.hypot(w.body.x-p.x,w.body.y-p.y)<25));
          if(p){u.body.setPosition(p.x,p.y);this.playImpact(u,'status',undefined,elementInfo.lightning.color);u.skillReady=this.elapsed+EB.cat.blinkCooldown;u.path=[];u.chase=undefined;this.recoverRoute(u);break;}
        }
      }
      const detectable=foes.filter(v=>distance(v.body)<=Math.max(v.id==='owl'?190:115,u.range+35)&&!this.fogged(u.body)&&!this.fogged(v.body));
      const pursuit=u.id==='boar'||u.id==='owl'?undefined:(u.id==='cat'?detectable.find(v=>['rabbit','fox','owl','deer'].includes(v.id))??detectable[0]:detectable[0]);
      const inReach=u.id==='boar'||u.id==='owl'?[]:attackable(u);
      const enemy=u.id==='cat'?(inReach.find(v=>['rabbit','fox','owl','deer'].includes(v.id))??inReach.at(0)):inReach.at(0);
      const building=this.buildings.filter(b=>b.side!==u.side&&b.hp>0&&!this.fogged(u.body)&&!this.fogged(b)&&(u.id!=='boar'||b===this.boarTarget(u))).find(b=>Math.hypot(Math.max(0,Math.abs(b.x-u.body.x)-b.width/2),Math.max(0,Math.abs(b.y-u.body.y)-b.height/2))<=u.range+radius);
      if(u.id==='owl'){
        const friend=this.units.filter(v=>canReceiveOwlCare(u,v,this.elapsed,this.burns.has(v))&&distance(v.body)<=u.range).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];
        if(friend){u.combatHold=true;u.laneReason="heal";u.idleAnchor=undefined;u.art.y=0;if(_time>=u.next){u.next=_time+this.boostedInterval(u);u.attackUntil=this.elapsed+360;u.facing=friend.body.y<u.body.y?6:0;u.attackFacing=u.facing;if(u.element==='water'){cleanseOwlTarget(friend);this.burns.delete(friend);}this.healUnit(friend,owlHealAmount(u,friend));if(u.element==='fire')friend.buffUntil=this.elapsed+EB.owl.buff;this.audio.play('owl');const ring=this.add.graphics().setDepth(5).setPosition(friend.body.x,friend.body.y);ring.lineStyle(4,0x85e85a).strokeCircle(0,0,22).lineBetween(-8,0,8,0).lineBetween(0,-8,0,8);this.tweens.add({targets:ring,scale:2,alpha:0,duration:500,onComplete:()=>ring.destroy()});}this.bearMotion(u);continue;}
        const allies=this.units.filter(v=>v!==u&&v.side===u.side&&v.hp>0&&v.id!=='owl').sort((a,b)=>distance(a.body)-distance(b.body));
        const support=allies.find(v=>canReceiveOwlCare(u,v,this.elapsed,this.burns.has(v)))??allies[0];
        const here={x:u.body.x,y:u.body.y};
        const threat=foes.find(v=>distance(v.body)<55);
        let goal:Point;let pace=1;
        if(threat){const d=Math.max(1,distance(threat.body));goal={x:here.x+(here.x-threat.body.x)*50/d,y:here.y+(here.y-threat.body.y)*50/d};u.idleAnchor=undefined;}
        else if(support){goal={x:support.body.x,y:support.body.y+(u.side==='ally'?1:-1)*34};u.idleAnchor=undefined;}
        else{u.idleAnchor??=here;const phase=this.elapsed/1800;goal={x:u.idleAnchor.x+Math.cos(phase)*24,y:u.idleAnchor.y+Math.sin(phase)*18};pace=.4;}
        const land=(p:Point)=>p.y>=bank+radius?'ally':p.y<=L.river.y-radius?'enemy':undefined;
        const from=land(here),to=land(goal);
        if(!support&&!threat&&!from){const bx=u.spawnBridge;goal={x:bx,y:u.side==='ally'?bank+radius:L.river.y-radius};u.idleAnchor=undefined;pace=1;}
        else if(!support&&!threat&&from!==to)goal={x:goal.x,y:from==='ally'?Math.max(goal.y,bank+radius):from==='enemy'?Math.min(goal.y,L.river.y-radius):here.y};
        else if(from!==to){const bx=u.spawnBridge;goal={x:bx,y:from?(from==='ally'?bank+radius:L.river.y-radius):(to==='ally'?bank+radius:L.river.y-radius)};if(from&&distance(goal)<3)goal.y=from==='ally'?L.river.y-radius:bank+radius;}
        const d=distance(goal),step=Math.min(d,u.speed*pace*(this.elapsed<(u.rootUntil??0)?0:1)*(this.elapsed<(u.deepSlowUntil??0)?.65:this.elapsed<u.slowUntil?.8:1)*Math.min(delta,100)/1000);
        const next=d>0?{x:here.x+(goal.x-here.x)*step/d,y:here.y+(goal.y-here.y)*step/d}:here;
        const safe=(p:Point)=>p.x>=L.field.x+radius&&p.x<=L.field.x+L.field.width-radius&&p.y>=L.field.y+radius&&p.y<=bottom-radius&&(land(p)!==undefined||L.river.bridgeXs.some(x=>Math.abs(p.x-x)<=12))&&!this.buildings.some(b=>b.hp>0&&Math.abs(p.x-b.x)<b.width/2+radius&&Math.abs(p.y-b.y)<b.height/2+radius);
        if(!from&&step>0){const bx=u.spawnBridge;if(Math.abs(here.x-bx)>.1)u.body.x+=Math.sign(bx-here.x)*Math.min(step,Math.abs(here.x-bx));else if(safe(next))u.body.setPosition(next.x,next.y);}
        else if(step>0&&safe(next))u.body.setPosition(next.x,next.y);
        else if(step>0&&from&&to===from){const path=route(here,goal,this.buildings,from);const p=path[0];if(p){const len=distance(p);if(len>0){const n={x:here.x+(p.x-here.x)*Math.min(step,len)/len,y:here.y+(p.y-here.y)*Math.min(step,len)/len};if(safe(n))u.body.setPosition(n.x,n.y);}}}
        u.art.y=0;const dx=u.body.x-here.x,dy=u.body.y-here.y,moved=Math.hypot(dx,dy);if(Math.abs(dy)>.01)u.facing=dy<0?6:0;u.walkPhase=(u.walkPhase??0)+moved;this.bearMotion(u,moved>.01);continue;
      }
      const target=enemy??(pursuit?undefined:building);
      if(pursuit&&!enemy){
        const here={x:u.body.x,y:u.body.y}, dest={x:pursuit.body.x,y:pursuit.body.y};
        const land=(p:Point)=>p.y<=L.river.y-radius?'enemy':p.y>=bank+radius?'ally':undefined;
        const from=land(here),to=land(dest);
        if(from&&from===to){const path=route(here,dest,this.buildings,from);u.path=path.length?path:[dest];}
        else {const bx=u.bridgeX??this.chooseBridge(here,u.side,u);u.bridgeX=bx;
          const entry=from==='ally'?bank+radius:L.river.y-radius;
          const exit=to==='ally'?bank+radius:to==='enemy'?L.river.y-radius:dest.y;
          u.path=from?[...route(here,{x:bx,y:entry},this.buildings,from),{x:bx,y:exit}]:[{x:bx,y:exit}];}
        u.chase=pursuit;
      }else if(!pursuit&&u.chase){u.chase=undefined;this.recoverRoute(u);}

      if(!target && !u.path.length){
        const next=u.id==='boar'?this.boarTarget(u):this.buildings.filter(b=>b.side!==u.side&&b.hp>0).sort((a,b)=>distance(a)-distance(b))[0];
        if(next){
          const end={x:next.x,y:next.y+(u.side==='ally'?1:-1)*(next.height/2+radius+8)};
          const ownBank=u.side==='ally'?bank+radius:L.river.y-radius;
          const farBank=u.side==='ally'?L.river.y-radius:bank+radius;
          const beforeCrossing=u.side==='ally'?u.body.y>farBank:u.body.y<farBank;
          if(beforeCrossing){
            const bx=u.bridgeX??this.chooseBridge(u.body,u.side,u);u.bridgeX=bx;
            const onOwnLand=u.side==='ally'?u.body.y>=ownBank:u.body.y<=ownBank;
            if(onOwnLand)u.path.push({x:bx,y:ownBank});
            u.path.push({x:bx,y:farBank});
          }
          if(distance(end)>.1)u.path.push(end);
        }
      }
      if(target){
        u.combatHold=true;u.laneReason="combat";
        u.stalledMs=0;
        u.art.y=0;
        if(u.sprite){const pos='body' in target?target.body:target;u.facing=pos.y<u.body.y?6:0;}
        if(_time>=u.next){u.next=_time+this.boostedInterval(u);if(u.id==='cat'){u.ambush=this.hidden(u);u.revealUntil=this.elapsed+assassinReveal(u.element);}if(u.sprite){u.attackUntil=this.elapsed+360;u.attackFacing=u.facing;}this.effect(u,target);}
        // A firing ranged unit on the bank yields the entrance sideways, never into the river.
        if(ranged(u)&&this.elapsed>=(u.rootUntil??0)){
          const entry=u.side==='ally'?bank+radius:L.river.y-radius;
          const dir=u.side==='ally'?-1:1;
          const bx=L.river.bridgeXs.reduce((a,b)=>Math.abs(a-u.body.x)<=Math.abs(b-u.body.x)?a:b);
          if((u.body.y-entry)*dir<=0&&Math.abs(u.body.y-entry)<45&&Math.abs(u.body.x-bx)<32&&this.units.some(v=>v!==u&&v.hp>0&&v.side===u.side&&!ranged(v)&&v.id!=='owl'&&v.bridgeX===bx&&(v.body.y-u.body.y)*dir<0&&Math.hypot(v.body.x-u.body.x,v.body.y-u.body.y)<100)){
            const step=Math.min(delta,100)*u.speed/1000;
            const offsets=u.body.x>=bx?[1,-1]:[-1,1];
            for(const sign of offsets){
              const x=u.body.x+sign*step,y=u.body.y;
              if(Math.abs(x-bx)<=Math.abs(u.body.x-bx)&&Math.abs(u.body.x-bx)>1)continue;
              if(x<L.field.x+radius||x>L.field.x+L.field.width-radius)continue;
              const reach='body' in target?Math.hypot(x-target.body.x,y-target.body.y)<=u.range+24:Math.hypot(Math.max(0,Math.abs(x-target.x)-target.width/2),Math.max(0,Math.abs(y-target.y)-target.height/2))<=u.range+radius;
              if(!reach||this.buildings.some(b=>b.hp>0&&Math.abs(x-b.x)<b.width/2+radius&&Math.abs(y-b.y)<b.height/2+radius)||this.units.some(v=>v!==u&&v.hp>0&&Math.hypot(x-v.body.x,y-v.body.y)<29&&Math.hypot(x-v.body.x,y-v.body.y)<distance(v.body)))continue;
              u.body.x=x;u.laneReason="combat-yield";break;
            }
          }
        }
        if(u.sprite)this.bearMotion(u);

        continue;
      }
      u.combatHold=false;
      u.art.y=u.sprite?0:u.path.length?Math.sin(_time/85)*2:0;
      const oldX=u.body.x,oldY=u.body.y;
      let remaining = (this.elapsed<(u.rootUntil??0)?0:u.speed)*(this.elapsed < (u.deepSlowUntil??0) ? .65 : this.elapsed < u.slowUntil ? .8 : 1)*Math.min(delta,100)/1000;
      // Stable approach queue: only the nearest waiting unit may enter a lane.
      const dir=u.side==='ally'?-1:1;
      const entry=u.side==='ally'?bank+radius:L.river.y-radius;
      const exit=u.side==='ally'?L.river.y-radius:bank+radius;
      const bx=u.bridgeX;
      const approaching=bx!==undefined&&(u.body.y-entry)*dir<=.05&&Math.hypot(u.body.x-bx,u.body.y-entry)<110&&u.path.some(p=>Math.abs(p.x-bx)<.1&&Math.abs(p.y-exit)<.1);
      if(approaching&&bx!==undefined){
        const rank=(v:Unit)=>Math.hypot(v.body.x-bx,v.body.y-entry);
        const queue=this.units.filter(v=>v.hp>0&&!v.combatHold&&v.id!=='owl'&&this.elapsed>=(v.stunUntil??0)&&this.elapsed>=(v.rootUntil??0)&&v.side===u.side&&v.bridgeX===bx&&(v.body.y-entry)*dir<=.05&&rank(v)<110&&v.path.some(p=>Math.abs(p.x-bx)<.1&&Math.abs(p.y-exit)<.1)).sort((a,b)=>rank(a)-rank(b)||this.units.indexOf(a)-this.units.indexOf(b));
        const leader=queue[0]===u;
        if(!leader){u.laneWait=true;u.laneReason="queue";}
        else u.laneReason="entry";
      }
      // Follow the lane without pushing through a stationary front line.
      while (remaining>0 && u.path.length) {
        const inLane=u.body.y>L.river.y-radius+.05&&u.body.y<bank+radius-.05;
        if(inLane){const bx=u.bridgeX??L.river.bridgeXs.reduce((a,b)=>Math.abs(a-u.body.x)<=Math.abs(b-u.body.x)?a:b);u.bridgeX=bx;
          if(Math.abs(u.body.x-bx)>.1){const shift=Math.min(remaining,Math.abs(u.body.x-bx));u.body.x+=Math.sign(bx-u.body.x)*shift;remaining-=shift;break;}}
        const p=u.path[0], dx=p.x-u.body.x, dy=p.y-u.body.y, d=Math.hypot(dx,dy);
        if(d<.01){u.path.shift();continue;}
        const step=Math.min(d,remaining);
        const x=u.body.x+dx/d*step,y=u.body.y+dy/d*step;
        const corridor=y>L.river.y-radius+.05&&y<bank+radius-.05;
        if(u.laneWait&&corridor)break;
        if(corridor&&!L.river.bridgeXs.some(bx=>Math.abs(x-bx)<=12)){
          // A displaced unit must be able to move back toward the lane centre.
          const bx=L.river.bridgeXs.reduce((a,b)=>Math.abs(a-u.body.x)<=Math.abs(b-u.body.x)?a:b);
          if(Math.abs(x-bx)>=Math.abs(u.body.x-bx)-.001)break;
        }
        const blocked=this.units.some(v=>v!==u&&v.hp>0&&!(approaching&&!u.laneWait&&v.side===u.side&&v.bridgeX===bx&&(v.body.y-entry)*dir<=.05&&Math.hypot(v.body.x-bx!,v.body.y-entry)>=Math.hypot(u.body.x-bx!,u.body.y-entry))&&!(corridor&&v.side===u.side&&(v.body.y-u.body.y)*(u.side==='ally'?-1:1)<=0&&(y-u.body.y)*(u.side==='ally'?-1:1)>0)&&Math.hypot(x-v.body.x,y-v.body.y)<(v.side===u.side?29:25)&&Math.hypot(x-v.body.x,y-v.body.y)<Math.hypot(u.body.x-v.body.x,u.body.y-v.body.y)-.001);
        if(blocked){
          u.laneReason="collision";
          // On land, approach the lane from an open angle rather than freezing behind a sideways queue.
          if(!corridor&&Math.abs(u.body.y-(u.side==='ally'?bank+radius:L.river.y-radius))>.05){
            const clear=(nx:number,ny:number)=>nx>=L.field.x+radius&&nx<=L.field.x+L.field.width-radius&&ny>=L.field.y+radius&&ny<=bottom-radius&&(ny<=L.river.y-radius+.05||ny>=bank+radius-.05)&&!this.buildings.some(b=>b.hp>0&&Math.abs(nx-b.x)<b.width/2+radius&&Math.abs(ny-b.y)<b.height/2+radius)&&!this.units.some(v=>v!==u&&v.hp>0&&Math.hypot(nx-v.body.x,ny-v.body.y)<(v.side===u.side?29:25)&&Math.hypot(nx-v.body.x,ny-v.body.y)<Math.hypot(u.body.x-v.body.x,u.body.y-v.body.y)-.001);
            for(const angle of [Math.PI/3,-Math.PI/3,Math.PI/2,-Math.PI/2]){
              const nx=u.body.x+(dx/d*Math.cos(angle)-dy/d*Math.sin(angle))*step;
              const ny=u.body.y+(dx/d*Math.sin(angle)+dy/d*Math.cos(angle))*step;
              if(clear(nx,ny)){u.body.setPosition(nx,ny);break;}
            }
          }
          break;
        }
        u.body.setPosition(x,y);remaining-=step;
        if(step>=d-.001)u.path.shift();else break;
      }
      const moved=Math.hypot(u.body.x-oldX,u.body.y-oldY);
      if(u.laneWait||this.elapsed<(u.rootUntil??0)||moved>.05)u.stalledMs=0;
      else if(u.path.length){u.stalledMs=(u.stalledMs??0)+delta;if(u.stalledMs>=1000){this.recoverRoute(u);u.stalledMs=0;}}
      if(u.sprite){const dx=u.body.x-oldX,dy=u.body.y-oldY,d=Math.hypot(dx,dy);if(Math.abs(dy)>.01)u.facing=dy<0?6:0;u.walkPhase=(u.walkPhase??0)+d;this.bearMotion(u,d>.01);}
    }
    // Soft separation on land and within bridge edges.
    const canShift=(x:number,y:number)=>{
      if(x<L.field.x+radius||x>L.field.x+L.field.width-radius||y<L.field.y+radius||y>bottom-radius)return false;
      if(y>L.river.y-radius+.05&&y<bank+radius-.05&&!L.river.bridgeXs.some(bx=>Math.abs(x-bx)<=12))return false;
      return !this.buildings.some(b=>b.hp>0&&Math.abs(x-b.x)<b.width/2+radius&&Math.abs(y-b.y)<b.height/2+radius);
    };
    // Separate both teams; keep enemy melee units within their attack reach.
    for(let pass=0;pass<2;pass++)for(let i=0;i<this.units.length;i++)for(let j=i+1;j<this.units.length;j++){
      const a=this.units[i],b=this.units[j];if(a.hp<=0||b.hp<=0||a.jump||b.jump)continue;
      const same=a.side===b.side;
      const min=same?29:25;
      let dx=b.body.x-a.body.x,dy=b.body.y-a.body.y;const d=Math.hypot(dx,dy);if(d>=min)continue;
      const onLane=(u:Unit)=>u.body.y>L.river.y-radius-.1&&u.body.y<bank+radius+.1;
      if(same&&(a.laneWait||b.laneWait)&&a.bridgeX===b.bridgeX&&onLane(a)&&onLane(b))continue;
      if(same&&onLane(a)&&onLane(b)&&Math.abs(a.body.x-b.body.x)<25){dx=0;dy=Math.abs(dy)>.01?Math.sign(dy):(a.side==='ally'?-1:1);}
      else if(d<.01){dx=0;dy=a.side==='ally'?-1:1;}else{dx/=d;dy/=d;}
      const push=Math.min((min-d)/2,Math.min(delta,50)*.07);
      if(!same&&d<=Math.min(a.range,b.range)+24&&d>=24)continue;
      for(const [u,sign] of [[a,-1],[b,1]] as const){
        if(this.elapsed<(u.stunUntil??0)||this.elapsed<(u.rootUntil??0))continue;
        const x=u.body.x+dx*push*sign,y=u.body.y+dy*push*sign;
        if(canShift(x,y))u.body.setPosition(x,y);
        else if(canShift(u.body.x,y))u.body.setPosition(u.body.x,y);
        else if(canShift(x,u.body.y))u.body.setPosition(x,u.body.y);
      }
    }
    if(new URLSearchParams(location.search).has('debugLanes')&&this.elapsed-this.laneDebugAt>=1000){
      this.laneDebugAt=this.elapsed;
      console.table(this.units.filter(u=>u.hp>0).map(u=>({id:u.id,side:u.side,x:Math.round(u.body.x),y:Math.round(u.body.y),lane:u.bridgeX,state:u.laneReason,nextX:u.path[0]?.x,nextY:u.path[0]?.y,stalled:u.stalledMs,target:u.chase?.id})));
    }
    for(const u of this.units){const old=beforeMove.get(u);if(!old||u.hp<=0||this.elapsed<(u.stunUntil??0))continue;
      for(const z of this.zones.filter(z=>z.spell==='wall')){const r=z.r+radius,d0=Math.hypot(old.x-z.p.x,old.y-z.p.y),d1=Math.hypot(u.body.x-z.p.x,u.body.y-z.p.y);if(d1>=r||d1>=d0)continue;
        const step=Math.hypot(u.body.x-old.x,u.body.y-old.y);u.body.setPosition(old.x,old.y);if(u.jump){u.jump.at+=delta;continue;}
        const a=Math.atan2(old.y-z.p.y,old.x-z.p.x);for(const sign of [1,-1]){const q={x:old.x+Math.cos(a+sign*Math.PI/2)*step,y:old.y+Math.sin(a+sign*Math.PI/2)*step};if(valid(q,this.buildings,q.y< L.river.y?'enemy':'ally')){u.body.setPosition(q.x,q.y);break;}}
      }
    }
    this.defend(_time);
    for(const u of this.units){if(u.hp<=0){if(u.retired){this.refund(u);const glow=this.add.graphics().setPosition(u.body.x,u.body.y).setDepth(6);glow.fillStyle(0x85e85a,.65).fillCircle(0,0,18);this.tweens.add({targets:glow,alpha:0,scale:2,duration:450,onComplete:()=>glow.destroy()});}else{this.reward(u);this.deathGhost(u.body.x,u.body.y);}u.body.destroy();continue;}u.body.setDepth(worldDepth(u.body.y+12));u.body.setAlpha(u.unsupportedSince!==undefined?Math.max(.15,Math.min(1,(20000-(this.elapsed-u.unsupportedSince))/5000)):this.hidden(u)?(u.side==='ally'?.35:0):1);u.bar.clear();if(u.element&&this.formation(u.side,u.element))u.bar.lineStyle(2,elementInfo[u.element].color,.85).strokeEllipse(0,8,34,15);const barY=u.sprite?-47:-23;u.bar.fillStyle(0x17282d).fillRoundedRect(-14,barY,28,5,2);u.bar.fillStyle(u.side==='ally'?0x3475b5:0xb63c39).fillRoundedRect(-13,barY+1,26*Math.max(0,u.hp/u.maxHp),3,Math.min(1.5,13*Math.max(0,u.hp/u.maxHp)));if(u.element)this.drawElementMark(u.bar,u.element,-20,barY+2);if(this.burns.has(u))this.drawElementMark(u.bar,u.dotVisual??'fire',20,barY+2);if(this.elapsed<(u.stunUntil??0)){for(let i=0;i<3;i++){const a=this.elapsed/180+i*Math.PI*2/3,x=Math.cos(a)*18,y=barY-10+Math.sin(a)*5;u.bar.fillStyle(0xffdf45);u.bar.fillPoints(Array.from({length:10},(_,j)=>new Phaser.Math.Vector2(x+Math.cos(j*Math.PI/5-Math.PI/2)*(j%2?2:5),y+Math.sin(j*Math.PI/5-Math.PI/2)*(j%2?2:5))),true);}}}
    this.units=this.units.filter(u=>u.hp>0);
    this.formationHud.setFormations(elements.map(e=>new Set(this.units.filter(u=>u.side==='ally'&&u.element===e).map(u=>u.id)).size));
    if(this.practice)return;
    const dead=(side:Unit['side'],kind:Building['kind'])=>this.buildings.filter(b=>b.side===side&&b.kind===kind&&b.hp<=0).length;
    const a=dead('ally','palace'), e=dead('enemy','palace');
    const result=(diff:number)=>diff>0?'승리':diff<0?'패배':'무승부';
    if(a||e){this.finish(result(e-a));return;}
    if(this.elapsed-this.matchStart>=180000){const hp=(side:Unit['side'])=>this.buildings.filter(b=>b.side===side).reduce((sum,b)=>sum+Math.max(0,b.hp),0);this.finish(result(hp('ally')-hp('enemy')));}

  }
}
