export const elements = ['fire','water','nature','lightning'] as const;
export type Element = typeof elements[number];
export const elementInfo = {fire:{name:'화염',color:0xef6848,desc:'장수별 화염 스킬'},water:{name:'수류',color:0x62b8ed,desc:'장수별 수류 스킬'},nature:{name:'자연',color:0x78ce85,desc:'장수별 자연 스킬'},lightning:{name:'뇌전',color:0xf3ce55,desc:'장수별 뇌전 스킬'}};
export const advantage:Record<Element,Element>={water:'fire',fire:'nature',nature:'lightning',lightning:'water'};
export type Evolution = {element:Element; readyAt:number};
export const randomElement=()=>elements[Math.floor(Math.random()*elements.length)];

export const evolutionSkills:Record<string,Record<Element,string>>={
 bear:{fire:'화염 반격',water:'보호막',nature:'체력 재생',lightning:'공격자 기절'},
 tiger:{fire:'화염 참격',water:'방어력 감소',nature:'체력 흡수',lightning:'연속 참격'},
 rabbit:{fire:'화염 화살',water:'빙결 화살',nature:'독화살',lightning:'관통 화살'},
 fox:{fire:'화염 확산',water:'광역 둔화',nature:'덩굴 속박',lightning:'연쇄 번개'},
 cat:{fire:'폭발 기습',water:'은신 강화',nature:'체력 흡수',lightning:'순간 이동 기습'},
 owl:{fire:'공격력 강화',water:'상태 이상 해제',nature:'집중 치유',lightning:'치유속도 증가'},
 boar:{fire:'폭발 충격',water:'건물 공격 둔화',nature:'피해 흡수',lightning:'고속 돌진'},
 deer:{fire:'공격력 감소',water:'이동속도 감소',nature:'치유 방해',lightning:'광역 공격 둔화'}
};

// 확정 전직 규칙: 팀 전체 처치 누적, 첫 3회·다음 4회·이후 5회마다.
export const evolutionCost = 3;
export const earnedEvolutionChances = (kills:number):number =>
  kills < 3 ? 0 : kills < 7 ? 1 : 2 + Math.floor((kills - 7) / 5);

// STEP 18 임시 밸런스. 기존 수치 유지, 약손 자연의 집중 치유와 비월 자연의 독 지속시간만 신규 테스트 값.
export const evolutionBalance = {
  commonBoost:1.2, bear:{reflect:.2,reflectCooldown:1500,shield:.2,regen:.025,stun:500,stunCooldown:3000},
  tiger:{burn:.2,armor:2500,drain:.2,attackRate:1.2},
  rabbit:{burn:.2,poison:.15,poisonTicks:3,root:700,rootCooldown:2500,pierceRange:65,pierceWidth:22,pierceDamage:.4},
  fox:{burn:.2,splashBurn:.1,area:45,slow:2000,root:1000,rootCooldown:3000,chainRange:85,chainDamage:.4},
  cat:{splash:.4,area:45,reveal:3000,waterReveal:1500,drain:.2,blinkRange:90,blinkMin:35,blinkOffset:30,blinkCooldown:4000},
  owl:{baseHeal:80,fireHeal:1.15,buff:3000,natureHeal:1.2,attackRate:1.25,criticalHp:.3,criticalHeal:1.5},
  boar:{splash:.2,area:65,buildingSlow:3000,shield:.15,moveRate:1.35},
  deer:{weaken:2000,slow:2000,healBlock:3000,curse:2000,area:55},
  dotInterval:1000,dotTicks:2,
} as const;
export const evolutionDetails:Record<string,Record<Element,string>>={
 bear:{fire:'피격 피해 20% 반사 · 1.5초 대기',water:'최대 체력 20% 보호막',nature:'초당 최대 체력 2.5% 회복',lightning:'공격자 0.5초 기절 · 3초 대기'},
 tiger:{fire:'피해 20% 화상 × 2회',water:'2.5초간 받는 피해 15% 증가',nature:'준 피해 20% 회복',lightning:'공격 빈도 20% 증가'},
 rabbit:{fire:'피해 20% 화상 × 2회',water:'0.7초 속박 · 2.5초 대기',nature:'피해 15% 독 × 3회',lightning:'뒤쪽 적 1명 추가 피해 40%'},
 fox:{fire:'대상 20%·주변 10% 화상 × 2회',water:'주변 적 이동 35% 둔화 2초',nature:'1초 속박 · 3초 대기',lightning:'인접 적 1명 추가 피해 40%'},
 cat:{fire:'기습 시 주변 적 추가 피해 40%',water:'전투 노출 3초 → 1.5초',nature:'준 피해 20% 회복',lightning:'같은 육지 적에게 순간이동 · 4초 대기'},
 owl:{fire:'치유 +15% · 대상 공격력 +15% 3초',water:'치유 시 대상의 해로운 상태 해제',nature:'단일 대상 치유량 20% 추가',lightning:'치유 빈도 25% 증가'},
 boar:{fire:'건물 공격 시 주변 적 피해 20%',water:'3초간 건물 공격 간격 1.5배',nature:'최대 체력 15% 보호막',lightning:'이동속도 35% 증가'},
 deer:{fire:'적 공격력 20% 감소 2초',water:'적 이동속도 35% 감소 2초',nature:'적 받는 치유량 50% 감소 3초',lightning:'주변 적 공격 빈도 20% 감소 2초'}
};
