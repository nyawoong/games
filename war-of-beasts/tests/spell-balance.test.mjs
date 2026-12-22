import test from 'node:test';
import assert from 'node:assert/strict';
import {spellRules as S,spells,spellIds,spellRadius,spellDuration,spellPulseMs,healingPulseAmount,estimatedSpellDamage} from '../src/data/combatBalance.ts';
import {pickSpell} from '../src/game/ai/comStrategy.ts';
test('agreed balance: unchanged spell ordering, costs, radius, and four revised effects',()=>{
 assert.deepEqual(spellIds,['fire','fog','march','wall','arrows','lightning','rocks','heal']);
 assert.deepEqual(spellIds.map(s=>spells[s].cost),[4,3,3,3,4,5,4,4]);
 assert.deepEqual(spellIds.map(s=>spellRadius[s]),[115,85,85,38,95,45,70,85]);
 assert.deepEqual(spellIds.map(s=>spellDuration[s]),[5000,5000,2000,3000,1500,1500,3000,2500]);
 assert.equal(S.march.damageFactor,.4);assert.equal(S.lightning.unitDamage,500);assert.equal(S.rocks.unitDamage,120);assert.equal(S.rocks.stunMs,2000);assert.equal(S.heal.totalFraction,.4);
});
test('unchanged building damage, fire total and arrows displacement',()=>{
 assert.equal(S.lightning.buildingHpFraction,.15);assert.equal(S.rocks.buildingDamage,20);assert.equal(S.arrows.buildingDamage,60);
 assert.equal(S.fire.unitTickDamage*S.fire.duration/spellPulseMs,400);assert.equal(S.fire.buildingTickDamage*S.fire.duration/spellPulseMs,100);
 assert.equal(S.arrows.unitDamage,240);assert.equal(S.arrows.knockback,30);
});
test('heal never exceeds rounded 40% for all maxHP values, exactly five 500ms pulses',()=>{
 for(const hp of [1,99,240,319,480,576,768,960,1152]){
  const n=S.heal.duration/spellPulseMs;assert.equal(n,5);
  const total=Array.from({length:n},(_,i)=>healingPulseAmount(hp,i)).reduce((a,b)=>a+b,0);
  assert.equal(total,Math.round(hp*.4));assert.equal(healingPulseAmount(hp,n),0);
 }
});
test('descriptions share actual spell rules',()=>{
 assert.match(spells.lightning.desc,/500/);assert(!spells.lightning.desc.includes('즉사'));
 assert.match(spells.march.desc,/60%/);assert.match(spells.rocks.desc,/120.*2초/);assert.match(spells.heal.desc,/40%/);
});
test('estimated damage respects remaining hp, shield and march',()=>{
 assert.equal(estimatedSpellDamage(S.lightning.unitDamage,960),500);
 assert.equal(estimatedSpellDamage(S.lightning.unitDamage,240),240);
 assert.equal(estimatedSpellDamage(S.lightning.unitDamage,960,100,S.march.damageFactor),160);
});
const unit=(hp,maxHp=hp,evolved=false,extras={})=>({id:'bear',x:115,y:300,hp,maxHp,evolved,cost:3,...extras});
const field=(own=[],foes=[])=>({own,foes,lanes:[115,424],river:395,bank:426,towers:[true,true]});
test('COM avoids wasting lightning on a lone weak or protected enemy, but accepts valuable threats',()=>{
 assert.equal(pickSpell(field([], [unit(80,960,true)]),['lightning'],5),undefined);
 assert.equal(pickSpell(field([], [unit(960,960,true,{shield:100,damageFactor:.4})]),['lightning'],5),undefined);
 assert.equal(pickSpell(field([], [unit(960,960,true)]),['lightning'],3).spell,'lightning');
 assert.equal(pickSpell(field([], [unit(300),{...unit(400),x:160}]),['lightning'],3).spell,'lightning');
});
test('COM healing considers new cap and healing debuff',()=>{
 const f=field([unit(10,400)]);
 assert.equal(pickSpell(f,['heal'],3),undefined); // 160 < 180 threshold (old max 200)
 assert.equal(pickSpell(f,['heal'],4).spell,'heal');
 assert.equal(pickSpell(field([unit(10,400,false,{healingFactor:.5})]),['heal'],4),undefined);
});
