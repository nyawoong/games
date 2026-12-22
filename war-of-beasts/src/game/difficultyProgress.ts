import {difficulties,type DifficultyLevel} from '../data/difficulty.ts';
export type DifficultyProgress={wins:Record<DifficultyLevel,number>;tutorialCompleted:boolean};
export const emptyProgress=():DifficultyProgress=>({wins:{1:0,2:0,3:0,4:0,5:0},tutorialCompleted:false});
export function normalizeProgress(raw:unknown):DifficultyProgress{
 const p=emptyProgress();
 if(!raw||typeof raw!=='object')return p;
 const saved=raw as Partial<DifficultyProgress>;
 for(const {level} of difficulties){
  const value=saved.wins?.[level];
  if(typeof value==='number'&&Number.isSafeInteger(value)&&value>=0)p.wins[level]=value;
 }
 p.tutorialCompleted=saved.tutorialCompleted===true;
 return p;
}
export function recordResult(progress:DifficultyProgress,level:DifficultyLevel,result:string,tutorial:boolean):DifficultyProgress{
 const p=normalizeProgress(progress);
 if(result!=='승리')return p;
 if(tutorial)p.tutorialCompleted=true;
 else p.wins[level]=Math.min(Number.MAX_SAFE_INTEGER,p.wins[level]+1);
 return p;
}
export function recommendedDifficulty(p:DifficultyProgress):DifficultyLevel|undefined{
 return difficulties.find(d=>p.wins[d.level]===0)?.level;
}
