// 기존 전투 수치. STEP 17에서는 변경하지 않고 데이터만 분리한다.
export type Spell = 'fire'|'fog'|'march'|'wall'|'arrows'|'lightning'|'rocks'|'heal';
// STEP 19: 합의한 병법 4종 임시 조정. 기존 비용, 범위, 건물 피해 및 영역 유지 시간 유지.
export const spellRules={
 fire:{name:'화공',cost:4,radius:115,duration:5000,color:0xff7040,unitTickDamage:40,buildingTickDamage:10,flightMs:800},
 fog:{name:'운무',cost:3,radius:85,duration:5000,color:0xb7c5d6},
 march:{name:'진군',cost:3,radius:85,duration:2000,color:0xffdf45,damageFactor:0.4},
 wall:{name:'철벽',cost:3,radius:38,duration:3000,color:0x998d7b},
 arrows:{name:'천궁',cost:4,radius:95,duration:1500,color:0xe5d4a0,unitDamage:240,buildingDamage:60,knockback:30,delay:500},
 lightning:{name:'천벌',cost:5,radius:45,duration:1500,color:0x9cdcff,unitDamage:500,buildingHpFraction:0.15},
 rocks:{name:'낙석',cost:4,radius:70,duration:3000,color:0xb59a80,unitDamage:120,buildingDamage:20,stunMs:2000},
 heal:{name:'회복',cost:4,radius:85,duration:2500,color:0x85e85a,totalFraction:0.4},
} as const satisfies Record<Spell,{name:string;cost:number;radius:number;duration:number;color:number}&Record<string,string|number>>;
export const spellPulseMs=500;
export const spellIds=Object.keys(spellRules) as Spell[];
export const spellRadius=Object.fromEntries(spellIds.map(id=>[id,spellRules[id].radius])) as Record<Spell,number>;
export const spellDuration=Object.fromEntries(spellIds.map(id=>[id,spellRules[id].duration])) as Record<Spell,number>;
const seconds=(ms:number)=>ms/1000;
const percent=(fraction:number)=>Math.round(fraction*100);
const descriptions:Record<Spell,string>={
 fire:`${seconds(spellRules.fire.duration)}초간 최대 피해 ${spellRules.fire.unitTickDamage*spellRules.fire.duration/spellPulseMs}`,
 fog:`${seconds(spellRules.fog.duration)}초간 피아 전투 단절`,
 march:`${seconds(spellRules.march.duration)}초간 받는 피해 ${percent(1-spellRules.march.damageFactor)}% 감소`,
 wall:`${seconds(spellRules.wall.duration)}초간 돌벽으로 이동 차단`,
 arrows:`피해 ${spellRules.arrows.unitDamage} · 넉백`,
 lightning:`적군 1회 피해 ${spellRules.lightning.unitDamage} · 건물 최대 HP ${percent(spellRules.lightning.buildingHpFraction)}%`,
 rocks:`피해 ${spellRules.rocks.unitDamage} · 기절 ${seconds(spellRules.rocks.stunMs)}초`,
 heal:`${seconds(spellRules.heal.duration)}초간 최대 체력 ${percent(spellRules.heal.totalFraction)}% 회복`,
};
export const spells=Object.fromEntries(spellIds.map(id=>[id,{name:spellRules[id].name,cost:spellRules[id].cost,desc:descriptions[id]}])) as Record<Spell,{name:string;cost:number;desc:string}>;
// 한 대상이 회복 영역에 계속 있으면 반올림 후에도 전체 회복 상한은 정확히 40%.
export function healingPulseAmount(maxHp:number,pulseIndex:number):number{
 const count=spellRules.heal.duration/spellPulseMs;
 if(pulseIndex<0||pulseIndex>=count||!Number.isInteger(pulseIndex))return 0;
 return Math.round(maxHp*spellRules.heal.totalFraction*(pulseIndex+1)/count)-Math.round(maxHp*spellRules.heal.totalFraction*pulseIndex/count);
}
export function estimatedSpellDamage(raw:number,hp:number,shield=0,factor=1):number{
 return Math.min(Math.max(0,hp),Math.max(0,Math.round(Math.max(0,raw-shield)*factor)));
}
export const stats: Record<string,number[]> = { bear:[800,65,22,1000], tiger:[533.333333,120,24,850], rabbit:[400,85,125,900], fox:[400,140,105,1300], cat:[400,110,22,650], owl:[200,45,40,1000], boar:[560,180,25,1200], deer:[400,55,100,1100] };
export const speeds: Record<string, number> = { bear: 42, tiger: 66, rabbit: 78, fox: 54, cat: 90, owl: 54, boar: 48, deer: 54 };
export const roleCounters: Record<string, readonly string[]> = {
  bear: ['cat'], tiger: ['bear'], rabbit: ['tiger'], fox: ['bear'],
  cat: ['rabbit', 'fox', 'owl', 'deer'], owl: [], boar: [], deer: [],
};
