// STEP 21: 임시 전략 정책. 게임 능력치/자원은 난이도별로 바뀌지 않는다.
export const difficulties = [
 {level:1,name:'입문',description:'기본 소환 · 자동 전투',decisionMs:3000,randomness:8,counters:false,advancedSpells:false,elementPlanning:false,formationPlanning:false},
 {level:2,name:'초급',description:'위험한 경로 방어 · 병법',decisionMs:2400,randomness:3,counters:false,advancedSpells:false,elementPlanning:false,formationPlanning:false},
 {level:3,name:'중급',description:'장수 상성 · 병법 조합',decisionMs:1800,randomness:1,counters:true,advancedSpells:true,elementPlanning:false,formationPlanning:false},
 {level:4,name:'상급',description:'속성 상성 · 전직 기회 관리',decisionMs:1400,randomness:.5,counters:true,advancedSpells:true,elementPlanning:true,formationPlanning:false},
 {level:5,name:'고수',description:'동일 속성 전직 · 진법 운용',decisionMs:1100,randomness:.2,counters:true,advancedSpells:true,elementPlanning:true,formationPlanning:true},
] as const;
export type DifficultyLevel=typeof difficulties[number]['level'];
export function normalizeDifficulty(value:unknown):DifficultyLevel{
 return typeof value==='number'&&Number.isFinite(value)?Math.min(5,Math.max(1,Math.round(value))) as DifficultyLevel:3;
}
export const difficultyProfile=(level:number)=>difficulties[normalizeDifficulty(level)-1];
