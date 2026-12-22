import {roleCounters, spellRadius, spellRules, estimatedSpellDamage} from '../../data/combatBalance.ts';
import type {Spell} from '../../data/combatBalance.ts';

import {difficultyProfile,difficulties} from '../../data/difficulty.ts';
import {elements,advantage,type Element} from '../../data/evolution.ts';

type Point={x:number;y:number};
export type TacticalUnit=Point & {id:string;hp:number;maxHp:number;cost:number;evolved:boolean;element?:Element;shield?:number;damageFactor?:number;healingFactor?:number};
export type TacticalCard={id:string;cost:number;evolved:boolean;available:boolean;element?:Element};
export type TacticalField={own:TacticalUnit[];foes:TacticalUnit[];lanes:readonly number[];river:number;bank:number;towers:readonly boolean[]};
// 임시 테스트 정책. 레벨별 자원/능력치 보정은 없고 판단 주기 및 전략만 다르다.
export const comDecisionMs=difficulties.map(d=>d.decisionMs);
const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y);
const laneAt=(x:number,lanes:readonly number[])=>Math.abs(x-lanes[0])<=Math.abs(x-lanes[1])?0:1;
const live=(u:TacticalUnit)=>u.hp>0;
const weight=(u:TacticalUnit)=>u.cost*(.5+.5*u.hp/u.maxHp)+(u.evolved?1:0);
export function laneSituation(field:TacticalField){
  return field.lanes.map((x,i)=>{
    const own=field.own.filter(u=>live(u)&&laneAt(u.x,field.lanes)===i);
    const threats=field.foes.filter(u=>live(u)&&u.y<=field.bank+100&&laneAt(u.x,field.lanes)===i);
    const pressure=threats.reduce((s,u)=>s+weight(u)*(u.y<field.river?1.8:1),0);
    const defense=own.filter(u=>u.y<field.bank+60&&u.id!=='owl').reduce((s,u)=>s+weight(u),0);
    return {x,own,threats,pressure,defense,need:pressure-defense*.75};
  });
}
export function pickDeployment(field:TacticalField,cards:TacticalCard[],level:number,random=Math.random){
  const policy=difficultyProfile(level);
  const lanes=laneSituation(field);
  const candidates=cards.filter(c=>c.available&&(c.id!=='owl'||field.own.some(u=>live(u)&&u.id!=='owl'&&u.y<=field.bank+85&&u.hp<u.maxHp*.92)));
  if(!candidates.length)return [];
  const emergency=lanes.some(l=>l.threats.some(u=>u.y<field.river-30)&&l.need>1);
  const ranked=lanes.flatMap((lane,i)=>candidates.flatMap(c=>{
    const combat=lane.own.filter(u=>u.id!=='owl'&&u.y<=field.bank+85);
    const wounded=combat.filter(u=>u.hp<u.maxHp*.92);
    if(c.id==='owl'&&(!wounded.length||lane.own.some(u=>u.id==='owl')))return [];
    const counter=lane.threats.some(u=>roleCounters[c.id]?.includes(u.id));
    let score=random()*policy.randomness;
    if(level>=2){
      score+=Math.max(-3,lane.need)*1.2;
      if(!emergency&&lane.pressure===0){score+=combat.length>0?1:0;score+=field.towers[i]?0:2;score-=Math.max(0,combat.length-2);}
      if(c.id==='owl')score+=2+wounded.length*.6;
      if(c.id==='bear'&&!combat.some(u=>u.id==='bear'||u.id==='tiger'))score+=1.5;
      if(c.id==='boar'&&lane.need>1)score-=3;
      if(c.id==='boar'&&lane.pressure===0)score+=2;
      if(policy.counters&&counter)score+=3;
      if(policy.elementPlanning&&c.element){
        score+=lane.threats.reduce((n,u)=>n+(u.element===advantage[c.element!]?2:u.element&&advantage[u.element]===c.element?-1:0),0);
      }
      if(level>=4&&lane.own.some(u=>u.id===c.id))score-=1.5;
    }
    if(c.evolved)score+=level>=2?2:1;
    if(policy.formationPlanning&&c.element&&!emergency){
      const same=field.own.filter(u=>live(u)&&u.element===c.element);
      const kinds=new Set(same.map(u=>u.id));
      if(!kinds.has(c.id)){score+=2+Math.min(2,kinds.size)*2;score+=lane.own.some(u=>u.element===c.element)?5:0;}
      else if(kinds.size<3)score-=2;
    }
    const anchor=c.id==='owl'?Math.min(field.river-65,Math.min(...wounded.map(u=>u.y))-35):undefined;
    return [{id:c.id,x:lane.x,score,anchor}];
  }));
  return ranked.sort((a,b)=>b.score-a.score);
}
export function pickSpell(field:TacticalField,spells:Spell[],level:number,active:Spell[]=[]){
  const policy=difficultyProfile(level);
  const own=field.own.filter(live),foes=field.foes.filter(live);
  const near=(u:TacticalUnit)=>foes.some(v=>distance(u,v)<150);
  const targets=[...own,...foes];
  const pairs=targets.flatMap((u,i)=>targets.slice(i+1).filter(v=>distance(u,v)<=230).map(v=>({x:(u.x+v.x)/2,y:(u.y+v.y)/2})));
  const points=policy.counters?[...targets,...pairs]:targets;
  const plans=spells.filter(s=>!active.includes(s))
    .filter(s=>level!==1||['fire','arrows','lightning','rocks'].includes(s))
    .filter(s=>policy.advancedSpells||!['fog','wall'].includes(s)).flatMap(spell=>{
    const r=spellRadius[spell];
    return points.flatMap(p=>{
      const friends=own.filter(u=>distance(u,p)<=r);
      const enemies=foes.filter(u=>distance(u,p)<=r);
      const engaging=friends.filter(near);
      let score=0;
      if(spell==='heal'){
        const healing=friends.reduce((sum,u)=>sum+Math.min(u.maxHp-u.hp,u.maxHp*spellRules.heal.totalFraction*(u.healingFactor??1)),0);
        if(healing>=(level>=4?125:180))score=healing/100;
      }else if(spell==='march'){
        if(engaging.length>=2)score=engaging.length*2.5*(1-spellRules.march.damageFactor);
      }else if(spell==='fog'){
        // 운무는 피아 모두의 전투를 막으므로 열세일 때만 사용.
        if(engaging.length&&enemies.length>friends.length)score=2+enemies.length-friends.length;
      }else if(spell==='wall'){
        const rushing=enemies.filter(u=>u.y<field.bank+65);
        if(rushing.length>=2&&friends.length===0)score=rushing.length*1.5;
      }else if(spell==='lightning'){
        const damage=enemies.map(u=>({u,n:estimatedSpellDamage(spellRules.lightning.unitDamage,u.hp,u.shield,u.damageFactor)}));
        const total=damage.reduce((sum,d)=>sum+d.n,0);
        // 500 고정 피해를 기준으로 판단. 저체력 단독 장수/보호 대상에 낭비하지 않는다.
        if(damage.length>=2&&total>=300||level>=3&&damage.some(d=>d.n>=350&&(d.u.evolved||d.u.y<field.river-35))){
          score=damage.reduce((sum,d)=>sum+d.n/170+(d.n>=d.u.hp?d.u.cost*.25:0),0);
        }
      }else{
        if(enemies.length>=2)score=enemies.length*1.5+enemies.reduce((sum,u)=>sum+(u.evolved?.5:0),0);
      }
      if(score<=0)return [];
      return [{spell,p:{x:p.x,y:p.y},score}];
    });
  });
  return plans.sort((a,b)=>b.score-a.score)[0];
}

// 현재 노출 카드와 COM이 실제 볼 수 있는 적만 판단에 사용.
export function pickEvolution(field:TacticalField,options:readonly string[],evolved:ReadonlyMap<string,{element:Element}>,level:number,random=Math.random){
  if(!options.length)return undefined;
  const policy=difficultyProfile(level);
  if(!policy.elementPlanning)return {id:options[Math.min(options.length-1,Math.floor(random()*options.length))],element:elements[Math.min(elements.length-1,Math.floor(random()*elements.length))]};
  const current=Array.from(evolved.values());
  const counts=elements.map(element=>({element,count:current.filter(e=>e.element===element).length}));
  const partial=counts.filter(e=>e.count>0&&e.count<3).sort((a,b)=>b.count-a.count)[0];
  const choices=options.flatMap(id=>(policy.formationPlanning&&partial?[partial.element]:elements).map(element=>{
    let score=random()*policy.randomness;
    for(const foe of field.foes.filter(live)){
      const risk=foe.y<field.river?1.5:1;
      if(foe.element===advantage[element])score+=2*risk;
      else if(foe.element&&advantage[foe.element]===element)score-=risk;
      if(roleCounters[id]?.includes(foe.id))score+=risk;
    }
    if(id==='owl')score-=2;
    if(policy.formationPlanning&&!partial&&counts.find(e=>e.element===element)?.count===3)score-=10;
    return {id,element,score};
  }));
  return choices.sort((a,b)=>b.score-a.score)[0];
}
