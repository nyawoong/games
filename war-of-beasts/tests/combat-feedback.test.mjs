import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeFeedbackMode,shouldShowDamage,attackFeedback,recoilOffset,impactSettings} from '../src/data/combatFeedback.ts';
test('default visual clarity mode and explicit saved modes',()=>{
 for(const x of [null,undefined,'invalid',1])assert.equal(normalizeFeedbackMode(x),'key');
 for(const x of ['minimal','key','detailed'])assert.equal(normalizeFeedbackMode(x),x);
});
test('default hides ordinary attacks and repeat ticks; special damage and healing are visible',()=>{
 for(const x of ['normal','dot','spellDot','regen','shield'])assert(!shouldShowDamage('key',x));
 for(const x of ['special','spell','heal'])assert(shouldShowDamage('key',x));
 for(const x of ['normal','special','spell','dot','spellDot','heal','regen','shield'])assert(!shouldShowDamage('minimal',x));
 for(const x of ['normal','special','spell','dot','spellDot','heal','regen'])assert(shouldShowDamage('detailed',x));
 assert(!shouldShowDamage('detailed','shield'));
});
test('existing conditional abilities trigger emphasis, not random criticals or every evolved strike',()=>{
 assert.equal(attackFeedback('cat',true,false,0,0),'special');
 assert.equal(attackFeedback('cat',false,false,0,0),'normal');
 assert.equal(attackFeedback('boar',false,true,0,0),'special');
 assert.equal(attackFeedback('boar',false,false,0,0),'normal');
 assert.equal(attackFeedback('tiger',false,false,2,3),'special');
 assert.equal(attackFeedback('tiger',false,false,3,3),'normal');
 assert.equal(attackFeedback('tiger',false,false,0,1),'normal');
 assert.equal(attackFeedback('rabbit',false,false,0,0),'normal');
});
test('short recoil is directional and settles without changing world position',()=>{
 const start=1000;
 assert.deepEqual(recoilOffset(start-1,start,0,false),{x:0,y:0});
 assert.deepEqual(recoilOffset(start+impactSettings.normalDuration,start,0,false),{x:0,y:0});
 const normal=recoilOffset(start+60,start,0,false),special=recoilOffset(start+60,start,0,true);
 assert(normal.x>0&&normal.x<impactSettings.normalRecoil);assert(special.x>normal.x);
 assert(recoilOffset(start+60,start,Math.PI,false).x<0);
});
