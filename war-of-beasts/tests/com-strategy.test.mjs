import test from 'node:test';
import assert from 'node:assert/strict';
import {laneSituation,pickDeployment,pickSpell,comDecisionMs} from '../src/game/ai/comStrategy.ts';
import {spellRadius,stats,speeds} from '../src/data/combatBalance.ts';
const unit=(id,x,y,hp=400,maxHp=400,evolved=false)=>({id,x,y,hp,maxHp,evolved,cost:3});
const card=(id,available=true,evolved=false)=>({id,cost:3,available,evolved});
const field=(own=[],foes=[],towers=[true,true])=>({own,foes,towers,lanes:[115,424],river:395,bank:426});
const fixed=()=>.5;
test('most dangerous undefended lane and role counter win at intermediate difficulty',()=>{
 const f=field([unit('bear',115,300)], [unit('tiger',115,440),unit('tiger',424,320),unit('bear',424,310)]);
 assert(laneSituation(f)[1].need>laneSituation(f)[0].need);
 const [p]=pickDeployment(f,[card('rabbit'),card('boar')],3,fixed);
 assert.equal(p.x,424);assert.equal(p.id,'rabbit');
});
test('no unaffordable card or unsupported healer; healer follows wounded ally',()=>{
 assert.deepEqual(pickDeployment(field(),[card('owl'),card('bear',false)],3,fixed),[]);
 const f=field([unit('bear',424,300,120,600)]);
 const [p]=pickDeployment(f,[card('owl')],3,fixed);
 assert.equal(p.x,424);assert(p.anchor<300);
 assert.deepEqual(pickDeployment(field([unit('bear',424,300,600,600)]),[card('owl')],3,fixed),[]);
});
test('attack spells use actual radii and seek grouped targets, not one lone unit',()=>{
 assert.equal(pickSpell(field([], [unit('bear',115,400)]),['fire'],3),undefined);
 const p=pickSpell(field([], [unit('bear',100,400),unit('tiger',275,400)]),['fire','rocks'],3);
 assert.equal(p.spell,'fire');assert(Math.abs(p.p.x-100)<=spellRadius.fire&&Math.abs(p.p.x-275)<=spellRadius.fire);
 assert.equal(pickSpell(field([], [unit('bear',100,400),unit('tiger',210,400)]),['lightning'],3),undefined);
});
test('healing targets injured allies and active spells are not duplicated',()=>{
 const f=field([unit('bear',100,300,200,800),unit('rabbit',220,300,100,400)],[unit('tiger',450,450)]);
 const p=pickSpell(f,['heal'],3);assert.equal(p.spell,'heal');assert(Math.abs(p.p.x-100)<=85&&Math.abs(p.p.x-220)<=85);
 assert.equal(pickSpell(f,['heal'],3,['heal']),undefined);
 assert.equal(pickSpell(field([unit('bear',100,300,800,800)]),['heal'],3),undefined);
});
test('support abilities require meaningful combat; preserve difficulty and base values',()=>{
 assert.equal(pickSpell(field([unit('bear',100,200),unit('tiger',110,210)]),['march','fog','wall'],5),undefined);
 assert.equal(pickSpell(field([unit('bear',100,300),unit('tiger',110,310)],[unit('tiger',120,330)]),['march'],5).spell,'march');
 assert.deepEqual(comDecisionMs,[3000,2400,1800,1400,1100]);
 assert.deepEqual(stats.bear,[800,65,22,1000]);assert.equal(speeds.boar,48);
});
