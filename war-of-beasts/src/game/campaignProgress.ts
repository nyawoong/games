import {difficultyProfile,type DifficultyLevel} from '../data/difficulty.ts';
// STEP 22 provisional scoring and pacing; no combat stat multipliers.
export const campaignRules={winPoints:1000,killPoints:10,towerPoints:100,extraStageStepMs:50,minDecisionMs:800} as const;
export type Checkpoint={stage:number;score:number};
export type CampaignRecord={stage:number;score:number;cleared:number};
export type CampaignState={version:1;active:Checkpoint|null;best:CampaignRecord|null;last:CampaignRecord|null};
const validInt=(x:unknown,min=0):x is number=>typeof x==='number'&&Number.isSafeInteger(x)&&x>=min;
export const emptyCampaign=():CampaignState=>({version:1,active:null,best:null,last:null});
export const stageLabel=(stage:number)=>`STAGE ${String(stage).padStart(2,'0')}`;
export const stageLevel=(stage:number):DifficultyLevel=>Math.min(5,Math.max(2,stage+1)) as DifficultyLevel;
export const stageDecisionMs=(stage:number)=>Math.max(campaignRules.minDecisionMs,difficultyProfile(stageLevel(stage)).decisionMs-Math.max(0,stage-4)*campaignRules.extraStageStepMs);
const checkpoint=(raw:unknown):Checkpoint|null=>{
 if(!raw||typeof raw!=='object')return null;
 const p=raw as Partial<Checkpoint>;
 return validInt(p.stage,1)&&validInt(p.score)?{stage:p.stage,score:p.score}:null;
};
const record=(raw:unknown):CampaignRecord|null=>{
 const p=checkpoint(raw),r=raw as Partial<CampaignRecord>|null;
 return p&&validInt(r?.cleared)&&r.cleared<=p.stage?{...p,cleared:r.cleared}:null;
};
export function normalizeCampaign(raw:unknown):CampaignState{
 if(!raw||typeof raw!=='object'||(raw as CampaignState).version!==1)return emptyCampaign();
 const p=raw as CampaignState;return {version:1,active:checkpoint(p.active),best:record(p.best),last:record(p.last)};
}
export function startCampaign(state:CampaignState):CampaignState{return {...normalizeCampaign(state),active:{stage:1,score:0}};}
const better=(a:CampaignRecord,b:CampaignRecord|null)=>!b||a.score>b.score||a.score===b.score&&a.cleared>b.cleared;
export function finishStage(state:CampaignState,current:Checkpoint,result:'승리'|'패배'|'무승부',kills:number,towers:number):CampaignState{
 const p=normalizeCampaign(state);
 if(!p.active||p.active.stage!==current.stage||p.active.score!==current.score)return p;
 if(result==='승리'){
  const points=campaignRules.winPoints+campaignRules.killPoints*Math.max(0,Math.floor(kills))+campaignRules.towerPoints*Math.min(2,Math.max(0,Math.floor(towers)));
  const score=Math.min(Number.MAX_SAFE_INTEGER,current.score+points);
  const finished={stage:current.stage,cleared:current.stage,score};
  return {...p,active:{stage:current.stage+1,score},best:better(finished,p.best)?finished:p.best};
 }
 const finished={stage:current.stage,cleared:current.stage-1,score:current.score};
 return {...p,active:null,last:finished,best:better(finished,p.best)?finished:p.best};
}
export function validDeck(deck:readonly number[]):boolean{
 return deck.length===8&&new Set(deck).size===8&&deck.every(i=>Number.isInteger(i)&&i>=0&&i<16)&&deck.filter(i=>i<8).length===6;
}
