import test from 'node:test';
import assert from 'node:assert/strict';
import {difficulties,normalizeDifficulty,difficultyProfile} from '../src/data/difficulty.ts';
import {emptyProgress,recordResult,normalizeProgress,recommendedDifficulty} from '../src/game/difficultyProgress.ts';
import {pickDeployment,pickEvolution,pickSpell} from '../src/game/ai/comStrategy.ts';
const u=(id,x,y,element,hp=500)=>({id,x,y,element,hp,maxHp:500,cost:3,evolved:!!element});
const f=(own=[],foes=[])=>({own,foes,lanes:[115,424],river:395,bank:426,towers:[true,true]});
const c=(id,element)=>({id,element,evolved:!!element,available:true,cost:3});
const rng=()=>.5;
test('five profiles keep original decision rates and introduce staged capabilities',()=>{
 assert.deepEqual(difficulties.map(d=>d.decisionMs),[3000,2400,1800,1400,1100]);
 assert.equal(normalizeDifficulty(NaN),3);assert.equal(normalizeDifficulty(5.8),5);assert.equal(normalizeDifficulty(-2),1);
 assert.equal(difficultyProfile(1).counters,false);assert.equal(difficultyProfile(3).counters,true);
 assert.equal(difficultyProfile(4).elementPlanning,true);assert.equal(difficultyProfile(5).formationPlanning,true);
});
test('only successful ordinary matches increment wins; tutorial is separate and no level is locked',()=>{
 let p=emptyProgress();assert.equal(recommendedDifficulty(p),1);
 p=recordResult(p,5,'승리',false);assert.equal(p.wins[5],1);assert.equal(recommendedDifficulty(p),1);
 p=recordResult(p,1,'패배',false);p=recordResult(p,1,'무승부',false);assert.equal(p.wins[1],0);
 p=recordResult(p,1,'승리',true);assert.equal(p.tutorialCompleted,true);assert.equal(p.wins[1],0);
 for(const level of [1,2,3,4])p=recordResult(p,level,'승리',false);
 assert.equal(recommendedDifficulty(p),undefined);assert.equal(p.wins[1],1);
});
test('invalid persisted progress is sanitized',()=>{
 const p=normalizeProgress({wins:{1:-2,2:3.6,3:'8',4:7,5:Infinity},tutorialCompleted:'true'});
 assert.deepEqual(p,{wins:{1:0,2:0,3:0,4:7,5:0},tutorialCompleted:false});
});
test('advanced COM chooses advantageous evolution, expert completes same-element set',()=>{
 const field=f([], [u('bear',115,320,'fire')]);
 assert.equal(pickEvolution(field,['tiger'],new Map(),4,rng).element,'water');
 const partial=new Map([['bear',{element:'nature'}],['rabbit',{element:'nature'}]]);
 assert.equal(pickEvolution(field,['tiger'],partial,5,rng).element,'nature');
 assert.equal(pickEvolution(field,['tiger'],partial,4,rng).element,'water');
 assert.equal(pickEvolution(field,[],partial,5,rng),undefined);
});
test('expert deploys missing third formation member rather than duplicates',()=>{
 const field=f([u('bear',115,310,'fire'),u('rabbit',115,320,'fire')]);
 const choice=pickDeployment(field,[c('bear','fire'),c('tiger','fire'),c('fox','water')],5,rng)[0];
 assert.equal(choice.id,'tiger');assert.equal(choice.x,115);
});
test('basic spell use is simple; intermediate understands midpoint and advanced support',()=>{
 const spread=f([],[u('bear',100,400),u('tiger',275,400)]);
 assert.equal(pickSpell(spread,['fire'],1),undefined);
 assert.equal(pickSpell(spread,['fire'],3).spell,'fire');
 const hurt=f([u('bear',115,300,undefined,100)]);
 assert.equal(pickSpell(hurt,['heal'],1),undefined);
 assert.equal(pickSpell(hurt,['heal'],2).spell,'heal');
});
