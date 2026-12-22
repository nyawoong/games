import test from 'node:test';
import assert from 'node:assert/strict';
import {emptyCampaign,startCampaign,finishStage,normalizeCampaign,stageLevel,stageDecisionMs,validDeck} from '../src/game/campaignProgress.ts';
test('standard game starts at beginner, difficulty rises without combat stats boosts',()=>{
 assert.deepEqual([1,2,3,4,5,100].map(stageLevel),[2,3,4,5,5,5]);
 assert.deepEqual([1,2,3,4,5,100].map(stageDecisionMs),[2400,1800,1400,1100,1050,800]);
});
test('stage victory automatically checkpoints next stage and counts score once',()=>{
 const p=startCampaign(emptyCampaign()),current=p.active;
 assert.deepEqual(current,{stage:1,score:0});
 const win=finishStage(p,current,'승리',5,2);
 assert.deepEqual(win.active,{stage:2,score:1250});
 assert.deepEqual(win.best,{stage:1,score:1250,cleared:1});
 assert.deepEqual(finishStage(win,current,'승리',5,2),win);
 assert.deepEqual(normalizeCampaign(JSON.parse(JSON.stringify(win))).active,win.active);
});
test('interrupt keeps checkpoint; defeated stage yields no points and closes run',()=>{
 const p=finishStage(startCampaign(emptyCampaign()),{stage:1,score:0},'승리',4,1);
 const resumed=normalizeCampaign(JSON.parse(JSON.stringify(p)));
 assert.deepEqual(resumed.active,{stage:2,score:1140});
 const lose=finishStage(resumed,resumed.active,'패배',1000,2);
 assert.equal(lose.active,null);
 assert.deepEqual(lose.last,{stage:2,score:1140,cleared:1});
 assert.equal(lose.best.score,1140);
 const next=startCampaign(lose);assert.deepEqual(next.active,{stage:1,score:0});assert.equal(next.best.score,1140);
});
test('draw ends challenge, invalid storage rejected, any eight unique cards',()=>{
 const p=startCampaign(emptyCampaign());
 assert.equal(finishStage(p,p.active,'무승부',10,0).active,null);
 assert.equal(normalizeCampaign({version:2,active:{stage:99,score:999}}).active,null);
 assert.equal(normalizeCampaign({version:1,active:{stage:0,score:-1}}).active,null);
 assert.ok(validDeck([0,1,2,3,4,5,8,9]));
 for(let units=0;units<=8;units++){
  const deck=[...Array.from({length:units},(_,i)=>i),...Array.from({length:8-units},(_,i)=>i+8)];
  assert.ok(validDeck(deck),`units=${units}`);
 }
 assert.equal(validDeck([0,1,2,3,4,5,6]),false);
 assert.equal(validDeck([0,1,2,3,4,5,6,16]),false);
 assert.equal(validDeck([0,1,2,3,4,5,8,8]),false);
});
