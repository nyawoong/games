// STEP 19-0: 표현 전용 설정. 데미지 계산·이동·AI와 독립한다.
export const feedbackModes=['minimal','key','detailed'] as const;
export type FeedbackMode=typeof feedbackModes[number];
export type FeedbackKind='normal'|'special'|'spell'|'dot'|'spellDot'|'heal'|'regen'|'shield';
export function normalizeFeedbackMode(value:unknown):FeedbackMode {
  return feedbackModes.includes(value as FeedbackMode)?value as FeedbackMode:'key';
}
export function shouldShowDamage(mode:FeedbackMode,kind:FeedbackKind):boolean {
  if(kind==='shield'||mode==='minimal')return false;
  return mode==='detailed'||kind==='special'||kind==='spell'||kind==='heal';
}
// 강화 타격은 확률이 아니라 이미 존재하는 발동 조건으로만 분류한다.
export function attackFeedback(id:string,ambush:boolean,firstBuildingHit:boolean,streakBefore:number,streakAfter:number):FeedbackKind{
  return id==='cat'&&ambush||id==='boar'&&firstBuildingHit||id==='tiger'&&streakBefore<3&&streakAfter>=3?'special':'normal';
}
export const impactSettings={
  maxEffects:20,maxLabels:14,normalThrottle:125,cueThrottle:450,labelMergeMs:180,
  normalDuration:180,specialDuration:280,normalRecoil:3.5,specialRecoil:6,
  labelDuration:650,normalLabelSize:16,specialLabelSize:23,healLabelSize:18,
} as const;
export function recoilOffset(elapsed:number,start:number,angle:number,strong:boolean){
  const p=(elapsed-start)/(strong?impactSettings.specialDuration:impactSettings.normalDuration);
  if(p<0||p>=1)return {x:0,y:0};
  const length=(strong?impactSettings.specialRecoil:impactSettings.normalRecoil)*Math.sin(Math.PI*p)*(1-p);
  return {x:Math.cos(angle)*length,y:Math.sin(angle)*length};
}
