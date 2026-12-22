import Phaser from 'phaser';
import {impactSettings as S} from '../data/combatFeedback';
type Point={x:number;y:number};
export type ImpactKind='normal'|'special'|'spell'|'shield'|'status';
/** Short, bounded effects in world space. Never moves a physics/combat container. */
export class CombatImpact {
  private active=new Set<Phaser.GameObjects.Graphics>();
  constructor(private scene:Phaser.Scene){}
  play(p:Point,kind:ImpactKind,angle=0,color?:number){
    if(this.active.size>=S.maxEffects)return;
    const strong=kind!=='normal';
    const g=this.scene.add.graphics().setPosition(p.x,p.y).setDepth(10);
    this.active.add(g);
    const tint=color??(kind==='shield'?0x8ad8ff:kind==='normal'?0xffebcf:0xffcf6a);
    if(kind==='shield'){
      g.lineStyle(2,tint,.9).strokeCircle(0,0,16);
      g.lineStyle(3,0xe3f8ff,.9).beginPath().arc(0,0,19,angle+1,angle+5.2).strokePath();
    }else if(kind==='status'){
      g.lineStyle(2,tint,.9).strokeCircle(0,0,13);
      for(let i=0;i<3;i++){const a=i*2.094;g.fillStyle(tint,.9).fillCircle(Math.cos(a)*17,Math.sin(a)*17,2.5);}
    }else{
      const n=strong?6:3,r=strong?20:10;
      if(strong)g.lineStyle(2,tint,.75).strokeCircle(0,0,r*.7);
      for(let i=0;i<n;i++){
        const a=angle+(i-(n-1)/2)*(strong?.9:.55);
        const x=Math.cos(a),y=Math.sin(a);
        g.lineStyle(strong?3:2,tint,.95).lineBetween(x*5,y*5,x*r,y*r);
        if(strong)g.lineStyle(1,0xfff4d9,.9).lineBetween(x*7,y*7,x*(r+4),y*(r+4));
      }
      g.fillStyle(0xfff7db,strong?.8:.55).fillCircle(0,0,strong?4:2.5);
    }
    this.scene.tweens.add({targets:g,alpha:0,scale:strong?1.45:1.2,duration:strong?S.specialDuration:S.normalDuration,onComplete:()=>{this.active.delete(g);g.destroy();}});
  }
  clear(){for(const g of this.active){this.scene.tweens.killTweensOf(g);g.destroy();}this.active.clear();}
}
