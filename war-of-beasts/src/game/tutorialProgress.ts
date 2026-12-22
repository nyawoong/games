// STEP 20: 실전 규칙과 분리된 튜토리얼 전용 임시 진행값.
export const tutorialRules = {
  steps: 7, rechargeLessonCoins: 1, coachedRechargeMs: 500,
  targetHp: 80, formationWaveSize: 3, finalGuideMs: 5000,
} as const;
export type TutorialLesson = 0|1|2|3|4|5|6;
export type TutorialProgress = {
  summons: number; recharged: number; kills: number; casts: number;
  evolutions: number; formation: boolean;
};
export function nextTutorialLesson(lesson:TutorialLesson,p:TutorialProgress):TutorialLesson {
  switch(lesson){
    case 0:return p.summons>=1?1:0;
    case 1:return p.recharged>=tutorialRules.rechargeLessonCoins?2:1;
    case 2:return p.kills>=1?3:2;
    case 3:return p.casts>=1?4:3;
    case 4:return p.evolutions>=1?5:4;
    case 5:return p.formation?6:5;
    case 6:return 6;
  }
}
export function tutorialTargets(lesson:TutorialLesson,kills:number,unlocked:boolean,evolutions:number):number{
  if(lesson===2&&kills===0)return 1;
  if(lesson===4&&!unlocked)return Math.min(tutorialRules.formationWaveSize,Math.max(0,3-kills));
  if(lesson===5&&evolutions<3&&!unlocked)return tutorialRules.formationWaveSize;
  return 0;
}
