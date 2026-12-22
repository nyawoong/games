import {evolutionBalance as B} from '../data/evolution.ts';
import type {Element} from '../data/evolution.ts';

type Point={x:number;y:number};
export type SkillUnit = {
  id:string; side:'ally'|'enemy'; body:Point; hp:number; maxHp:number; element?:Element;
  skillReady?:number; ambush?:boolean; slowUntil:number; deepSlowUntil?:number; curseUntil?:number;
  stunUntil?:number; rootUntil?:number; healBlockUntil?:number; weakenUntil?:number; armorUntil?:number; buffUntil?:number;
};
type SkillBuilding=Point&{side:SkillUnit['side'];hp:number};
type SkillContext<U extends SkillUnit,T extends SkillBuilding>={
  now:number;units:U[];hurt:(u:U,amount:number,source?:U)=>void;cue?:(u:U,element:Element)=>void;heal:(u:U,amount:number)=>void;
  dot:(u:U,amount:number,ticks?:number,element?:Element)=>void;slowBuilding:(b:T,until:number)=>void;
};
const dist=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y);
const near=<U extends SkillUnit>(units:U[],target:U,r:number)=>units.filter(v=>v!==target&&v.hp>0&&v.side===target.side&&dist(v.body,target.body)<=r).sort((a,b)=>dist(a.body,target.body)-dist(b.body,target.body));
// 관통은 원래 목표 뒤쪽의 같은 사격선에 있는 적 한 명에게만 적용.
export function piercingTarget<U extends SkillUnit>(attacker:U,target:U,units:U[]):U|undefined{
  const dx=target.body.x-attacker.body.x,dy=target.body.y-attacker.body.y,d=Math.hypot(dx,dy);
  if(!d)return;
  return units.filter(v=>v!==target&&v.hp>0&&v.side===target.side).map(v=>{
    const x=v.body.x-target.body.x,y=v.body.y-target.body.y;
    return {v,forward:(x*dx+y*dy)/d,offset:Math.abs(x*dy-y*dx)/d};
  }).filter(v=>v.forward>0&&v.forward<=B.rabbit.pierceRange&&v.offset<=B.rabbit.pierceWidth)
    .sort((a,b)=>a.forward-b.forward)[0]?.v;
}
export function applyEvolutionHit<U extends SkillUnit,T extends SkillBuilding>(u:U,target:U|T,dealt:number,c:SkillContext<U,T>){
  const {now,units,hurt,heal,dot,slowBuilding}=c;
  if(dealt<=0||u.side===target.side)return;
  if('body' in target&&target.id==='bear'&&target.hp>0&&u.hp>0&&now>=(target.skillReady??0)){
    // 방어자 속성만 확인한다. 무속성 공격에도 반격/기절 가능.
    if(target.element==='fire'){hurt(u,dealt*B.bear.reflect,target);target.skillReady=now+B.bear.reflectCooldown;}
    if(target.element==='lightning'){u.stunUntil=Math.max(u.stunUntil??0,now+B.bear.stun);c.cue?.(u,target.element);target.skillReady=now+B.bear.stunCooldown;}
  }
  const e=u.element;
  if(!e)return;
  if((u.id==='cat'||u.id==='tiger')&&e==='nature'&&u.hp>0)heal(u,dealt*B[u.id].drain);
  if(!('body' in target)){
    if(u.id==='boar'&&e==='water')slowBuilding(target,now+B.boar.buildingSlow);
    if(u.id==='boar'&&e==='fire')for(const v of units)if(v.side!==u.side&&v.hp>0&&dist(v.body,target)<B.boar.area)hurt(v,dealt*B.boar.splash,u);
    return;
  }
  if(u.id==='tiger'){
    if(e==='fire')dot(target,dealt*B.tiger.burn);
    if(e==='water')target.armorUntil=Math.max(target.armorUntil??0,now+B.tiger.armor);
  }
  if(u.id==='rabbit'){
    if(e==='fire')dot(target,dealt*B.rabbit.burn);
    if(e==='nature')dot(target,dealt*B.rabbit.poison,B.rabbit.poisonTicks,'nature');
    if(e==='water'&&now>=(u.skillReady??0)){target.rootUntil=Math.max(target.rootUntil??0,now+B.rabbit.root);u.skillReady=now+B.rabbit.rootCooldown;c.cue?.(target,e);}
    if(e==='lightning'){const v=piercingTarget(u,target,units);if(v)hurt(v,dealt*B.rabbit.pierceDamage,u);}
  }
  if(u.id==='fox'){
    if(e==='fire'){dot(target,dealt*B.fox.burn);for(const v of near(units,target,B.fox.area))dot(v,dealt*B.fox.splashBurn);}
    if(e==='water')for(const v of [target,...near(units,target,B.fox.area)])v.deepSlowUntil=Math.max(v.deepSlowUntil??0,now+B.fox.slow);
    if(e==='nature'&&now>=(u.skillReady??0)){target.rootUntil=Math.max(target.rootUntil??0,now+B.fox.root);u.skillReady=now+B.fox.rootCooldown;c.cue?.(target,e);}
    if(e==='lightning'){const v=near(units,target,B.fox.chainRange)[0];if(v)hurt(v,dealt*B.fox.chainDamage,u);}
  }
  if(u.id==='cat'&&u.ambush&&e==='fire')for(const v of near(units,target,B.cat.area))hurt(v,dealt*B.cat.splash,u);
  if(u.id==='deer'){
    if(e==='fire')target.weakenUntil=Math.max(target.weakenUntil??0,now+B.deer.weaken);
    if(e==='water')target.deepSlowUntil=Math.max(target.deepSlowUntil??0,now+B.deer.slow);
    if(e==='nature')target.healBlockUntil=Math.max(target.healBlockUntil??0,now+B.deer.healBlock);
    if(e==='lightning')for(const v of [target,...near(units,target,B.deer.area)])v.curseUntil=Math.max(v.curseUntil??0,now+B.deer.curse);
  }
}
export function evolutionShield(id:string,e:Element|undefined,hp:number):number{
  return id==='bear'&&e==='water'?hp*B.bear.shield:id==='boar'&&e==='nature'?hp*B.boar.shield:0;
}
export function evolutionAttackRate(id:string,e:Element|undefined):number{
  return e==='lightning'?(id==='owl'?B.owl.attackRate:id==='tiger'?B.tiger.attackRate:1):1;
}
export function evolutionMoveRate(id:string,e:Element|undefined):number{return id==='boar'&&e==='lightning'?B.boar.moveRate:1;}
export function assassinReveal(e:Element|undefined):number{return e==='water'?B.cat.waterReveal:B.cat.reveal;}
export function owlHealAmount(owl:SkillUnit,friend:SkillUnit):number{
  return Math.min(friend.maxHp-friend.hp,Math.round(B.owl.baseHeal*(owl.element?B.commonBoost:1)*(owl.element==='fire'?B.owl.fireHeal:owl.element==='nature'?B.owl.natureHeal:1)*(friend.hp/friend.maxHp<=B.owl.criticalHp?B.owl.criticalHeal:1)));
}
const debuffs=['slowUntil','deepSlowUntil','curseUntil','stunUntil','rootUntil','healBlockUntil','weakenUntil','armorUntil'] as const;
export function hasDebuff(u:SkillUnit,now:number){return debuffs.some(k=>(u[k]??0)>now);}
export function canReceiveOwlCare(owl:SkillUnit,friend:SkillUnit,now:number,hasDot=false){
  return friend!==owl&&friend.side===owl.side&&friend.id!=='owl'&&friend.hp>0&&(friend.hp<friend.maxHp||owl.element==='water'&&(hasDebuff(friend,now)||hasDot));
}
export function cleanseOwlTarget(u:SkillUnit){for(const k of debuffs)u[k]=0;}
export function blinkDestination(assassin:SkillUnit,target:SkillUnit,river:number,bank:number,radius:number,valid:(p:Point,land:SkillUnit['side'])=>boolean):Point|undefined{
  const land=(p:Point)=>p.y<=river-radius?'enemy':p.y>=bank+radius?'ally':undefined;
  const a=assassin.body,b=target.body,side=land(a),d=dist(a,b);
  if(!side||side!==land(b)||target.side===assassin.side||d<=B.cat.blinkMin||d>B.cat.blinkRange)return;
  const p={x:b.x+(a.x-b.x)*B.cat.blinkOffset/d,y:b.y+(a.y-b.y)*B.cat.blinkOffset/d};
  if(land(p)===side&&valid(p,side))return p;
}
export type DamageOverTime={amount:number;next:number;ticks:number};
// 서로 다른 화상·독은 합산하지 않으며 더 강한 효과가 우선한다.
export function mergeDamageOverTime(old:DamageOverTime|undefined,damage:number,now:number,ticks:number=B.dotTicks):DamageOverTime{
  const amount=Math.round(damage);
  if(old&&old.amount>amount)return old;
  return {amount,next:old?.next??now+B.dotInterval,ticks:old&&old.amount===amount?Math.max(old.ticks,ticks):ticks};
}
