export const elements = ['fire','water','nature','lightning'] as const;
export type Element = typeof elements[number];
export const elementInfo = {fire:{name:'화염',color:0xef6848,desc:'공격력 +15%'},water:{name:'수류',color:0x62b8ed,desc:'이동 둔화 20%'},nature:{name:'자연',color:0x78ce85,desc:'최대 체력 +20%'},lightning:{name:'뇌전',color:0xf3ce55,desc:'공격속도 +20%'}};
export const advantage:Record<Element,Element>={water:'fire',fire:'nature',nature:'lightning',lightning:'water'};
export type Evolution = {element:Element; readyAt:number};
export const randomElement=()=>elements[Math.floor(Math.random()*elements.length)];

export const evolutionSkills:Record<string,Record<Element,string>>={
 bear:{fire:'화염 반격',water:'보호막',nature:'체력 재생',lightning:'공격자 기절'},
 tiger:{fire:'화염 참격',water:'방어력 감소',nature:'체력 흡수',lightning:'연속 참격'},
 rabbit:{fire:'화염 화살',water:'빙결 화살',nature:'독화살',lightning:'관통 화살'},
 fox:{fire:'화염 확산',water:'광역 둔화',nature:'덩굴 속박',lightning:'연쇄 번개'},
 cat:{fire:'폭발 기습',water:'은신 강화',nature:'체력 흡수',lightning:'순간 이동 기습'},
 owl:{fire:'공격력 강화',water:'상태 이상 해제',nature:'광역 치유',lightning:'치유속도 증가'},
 boar:{fire:'폭발 충격',water:'건물 공격 둔화',nature:'피해 흡수',lightning:'고속 돌진'},
 deer:{fire:'공격력 감소',water:'이동속도 감소',nature:'치유 방해',lightning:'광역 공격 둔화'}
};
