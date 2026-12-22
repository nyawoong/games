import test from 'node:test';
import assert from 'node:assert/strict';
import {characters} from '../src/data/characters.ts';
import {elements,evolutionSkills,evolutionDetails,evolutionBalance as B} from '../src/data/evolution.ts';
import {applyEvolutionHit,evolutionShield,evolutionAttackRate,evolutionMoveRate,assassinReveal,owlHealAmount,canReceiveOwlCare,cleanseOwlTarget,blinkDestination,piercingTarget,mergeDamageOverTime} from '../src/game/evolutionCombat.ts';
const unit=(id,element,side='ally',x=0,y=0)=>({id,element,side,body:{x,y},hp:400,maxHp:500,slowUntil:0});
function scenario(id,e, target=unit('tiger',undefined,'enemy',40,0),others=[]){
  const u=unit(id,e),hits=[],heals=[],dots=[],slows=[];
  const c={now:1000,units:[u,...('body'in target?[target]:[]),...others],hurt:(v,n)=>hits.push([v,n]),heal:(v,n)=>heals.push([v,n]),dot:(v,n,t=2)=>dots.push([v,n,t]),slowBuilding:(v,n)=>slows.push([v,n])};
  return {u,target,hits,heals,dots,slows,c,run(){applyEvolutionHit(u,target,100,c)}};
}
test('8 characters × 4 elements all have matching display names and descriptions',()=>{
 for(const char of characters)for(const e of elements){assert(evolutionSkills[char.id][e]);assert(evolutionDetails[char.id][e]);}
 assert.equal(Object.values(evolutionSkills).flatMap(Object.keys).length,32);
});
test('bear: fire and lightning retaliation against basic attackers, cooldown, shield, own regen',()=>{
 for(const [el,until] of [['fire',2500],['lightning',4000]]){
  const b=unit('bear',el,'enemy',40),s=scenario('tiger',undefined,b);
  s.run();assert.equal(b.skillReady,until);
  if(el==='fire'){assert.deepEqual(s.hits,[[s.u,20]]);s.run();assert.equal(s.hits.length,1);}
  else{assert.equal(s.u.stunUntil,1500);s.c.now=2000;s.run();assert.equal(s.u.stunUntil,1500);}
 }
 assert.equal(evolutionShield('bear','water',500),100);assert.equal(B.bear.regen,.025);
 const s=scenario('tiger',undefined,unit('bear','fire','enemy'));s.target.hp=0;s.run();assert.equal(s.hits.length,0);
});
test('tiger: burn, armor break, healing, faster attacks',()=>{
 let s=scenario('tiger','fire');s.run();assert.deepEqual(s.dots,[[s.target,20,2]]);
 s=scenario('tiger','water');s.run();assert.equal(s.target.armorUntil,3500);
 s=scenario('tiger','nature');s.run();assert.deepEqual(s.heals,[[s.u,20]]);
 assert.equal(evolutionAttackRate('tiger','lightning'),1.2);
});
test('rabbit: distinct poison, root cooldown, genuine piercing line and no friendly fire',()=>{
 let s=scenario('rabbit','fire');s.run();assert.deepEqual(s.dots,[[s.target,20,2]]);
 s=scenario('rabbit','nature');s.run();assert.deepEqual(s.dots,[[s.target,15,3]]);
 s=scenario('rabbit','water');s.run();assert.equal(s.target.rootUntil,1700);s.c.now=1500;s.run();assert.equal(s.target.rootUntil,1700);
 const far=unit('bear',undefined,'enemy',90,0),near=unit('bear',undefined,'enemy',60,0),off=unit('bear',undefined,'enemy',45,30),behind=unit('bear',undefined,'enemy',30,0),friend=unit('bear',undefined,'ally',50,0);
 s=scenario('rabbit','lightning',undefined,[far,off,behind,friend,near]);s.run();assert.deepEqual(s.hits,[[near,40]]);
 assert.equal(piercingTarget(s.u,s.target,[off,behind,friend]),undefined);
});
test('fox: splash burn / slow, roots, chain hits only nearest enemy',()=>{
 const close=unit('bear',undefined,'enemy',65,0),far=unit('bear',undefined,'enemy',120,0),friend=unit('bear',undefined,'ally',60,0);
 let s=scenario('fox','fire',undefined,[close,far,friend]);s.run();assert.deepEqual(s.dots,[[s.target,20,2],[close,10,2]]);
 s=scenario('fox','water',undefined,[close,far,friend]);s.run();assert.equal(s.target.deepSlowUntil,3000);assert.equal(close.deepSlowUntil,3000);assert.equal(friend.deepSlowUntil,undefined);
 s=scenario('fox','nature');s.run();assert.equal(s.target.rootUntil,2000);assert.equal(s.u.skillReady,4000);
 s=scenario('fox','lightning',undefined,[far,friend,close]);s.run();assert.deepEqual(s.hits,[[close,40]]);
});
test('cat: ambush area only, water reveal, nature drain and symmetric safe blink',()=>{
 const close=unit('bear',undefined,'enemy',60,0);let s=scenario('cat','fire',undefined,[close]);s.run();assert.equal(s.hits.length,0);s.u.ambush=true;s.run();assert.deepEqual(s.hits,[[close,40]]);
 assert.equal(assassinReveal('water'),1500);assert.equal(assassinReveal(undefined),3000);
 s=scenario('cat','nature');s.run();assert.deepEqual(s.heals,[[s.u,20]]);
 for(const [side,y,land] of [['ally',300,'enemy'],['enemy',500,'ally']]){
  const a=unit('cat','lightning',side,100,y),b=unit('tiger',undefined,side==='ally'?'enemy':'ally',160,y);
  assert.deepEqual(blinkDestination(a,b,395,426,12,(_,l)=>l===land),{x:130,y});
  assert.equal(blinkDestination(a,b,395,426,12,()=>false),undefined);
 }
 assert.equal(blinkDestination(unit('cat','lightning','ally',100,450),unit('tiger',undefined,'enemy',100,380),395,426,12,()=>true),undefined);
});
test('owl: healing modifiers, cleanse full-health debuffs, no enemy or dead heals',()=>{
 const friend=unit('tiger',undefined,'ally');friend.hp=200;
 const powers=elements.map(e=>owlHealAmount(unit('owl',e),friend));
 assert.deepEqual(powers,[110,96,115,96]);
 assert.equal(evolutionAttackRate('owl','lightning'),1.25);
 friend.hp=500;friend.stunUntil=2000;friend.healBlockUntil=3000;
 const owl=unit('owl','water');assert(canReceiveOwlCare(owl,friend,1000));
 assert(!canReceiveOwlCare(unit('owl','fire'),friend,1000));cleanseOwlTarget(friend);assert.equal(friend.stunUntil,0);assert.equal(friend.healBlockUntil,0);
 assert(!canReceiveOwlCare(owl,friend,1000));assert(canReceiveOwlCare(owl,friend,1000,true));
 assert(!canReceiveOwlCare(owl,unit('bear',undefined,'enemy'),1000));friend.hp=0;assert(!canReceiveOwlCare(owl,friend,1000));
});
test('boar: fire damages nearby enemy units, water slows buildings, shield and speed',()=>{
 const b={x:40,y:0,hp:500,side:'enemy'},close=unit('bear',undefined,'enemy',60),friend=unit('bear',undefined,'ally',60);
 let s=scenario('boar','fire',b,[close,friend]);s.run();assert.deepEqual(s.hits,[[close,20]]);
 s=scenario('boar','water',b);s.run();assert.deepEqual(s.slows,[[b,4000]]);
 assert.equal(evolutionShield('boar','nature',500),75);assert.equal(evolutionMoveRate('boar','lightning'),1.35);
});
test('deer: debuffs never shorten stronger durations; area curse affects enemies only',()=>{
 let s=scenario('deer','fire');s.target.weakenUntil=5000;s.run();assert.equal(s.target.weakenUntil,5000);
 s=scenario('deer','water');s.run();assert.equal(s.target.deepSlowUntil,3000);
 s=scenario('deer','nature');s.run();assert.equal(s.target.healBlockUntil,4000);
 const close=unit('bear',undefined,'enemy',70),friend=unit('bear',undefined,'ally',70);
 s=scenario('deer','lightning',undefined,[close,friend]);s.run();assert.equal(s.target.curseUntil,3000);assert.equal(close.curseUntil,3000);assert.equal(friend.curseUntil,undefined);
});
test('damage over time does not stack or mix stronger damage with longer weak poison duration',()=>{
 const fire=mergeDamageOverTime(undefined,20,1000,2);
 assert.deepEqual(fire,{amount:20,next:2000,ticks:2});
 assert.deepEqual(mergeDamageOverTime(fire,15,1200,3),fire);
 assert.deepEqual(mergeDamageOverTime(undefined,15,1000,3),{amount:15,next:2000,ticks:3});
});
