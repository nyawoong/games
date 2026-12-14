export const elements = ['fire','water','nature','lightning'] as const;
export type Element = typeof elements[number];
export const elementInfo = {fire:{name:'화염',color:0xef6848,desc:'공격력 +15%'},water:{name:'수류',color:0x62b8ed,desc:'이동 둔화 20%'},nature:{name:'자연',color:0x78ce85,desc:'최대 체력 +20%'},lightning:{name:'뇌전',color:0xf3ce55,desc:'공격속도 +20%'}};
export const advantage:Record<Element,Element>={water:'fire',fire:'nature',nature:'lightning',lightning:'water'};
export type Evolution = {element:Element; readyAt:number};
export const randomElement=()=>elements[Math.floor(Math.random()*elements.length)];
