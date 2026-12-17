import Phaser from 'phaser';
import { battleLayout as layout } from '../config/battleLayout';
import { battlePreview } from '../data/battlePreview';
import { label } from './battlePrimitives';

export const worldDepth = (footY: number) => 0.1 + footY / 1000;

export function createBattleMap(scene: Phaser.Scene) {
  const { field, buildings } = layout;
  // Extend the scenery behind the lower overlay without stretching the playable map.
  scene.add.image(0,0,'palace-field').setOrigin(0).setDisplaySize(layout.width,layout.height).setDepth(-3).setTint(0x555555);
  scene.add.rectangle(layout.width/2,layout.cards.y+layout.cards.height/2-20,layout.width,layout.cards.height+48,0x101c2c,.68).setDepth(-2);
  scene.add.image(field.x, field.y, 'palace-field').setOrigin(0).setDisplaySize(field.width, field.height).setDepth(-1);
  const targets = [];
  for (const side of ['enemy', 'ally'] as const) {
    const color = side === 'ally' ? 0x3475b5 : 0xb63c39;
    const positions = buildings[side];
    for (const building of [{ ...positions.palace, kind: 'palace' as const }, ...positions.towers.map(p => ({ ...p, kind: 'tower' as const }))]) {
      const art = scene.add.graphics();
      const { x, y, kind } = building;
      const size = kind === 'palace' ? buildings.palaceSize : buildings.towerSize;
      const hp: number = battlePreview.buildingHealth[kind];
      const d = buildings.decoration;
      const right = kind === 'tower' && x > layout.width / 2;
      const artWidth = kind === 'palace' ? (side === 'enemy' ? 360 : 267) : (side === 'enemy' ? 98 : 94);
      const artHeight = kind === 'palace' ? (side === 'enemy' ? 150 : 137) : 115;
      const key = `${side}-${kind}${right ? '-right' : ''}`;
      const footY = y + size.height / 2;
      const image = scene.add.image(x, footY, kind === 'tower' ? `${key}-empty` : key).setOrigin(.5,1);
      const archer = kind === 'tower' ? scene.add.image(x, footY-artHeight, `${key}-archer`).setOrigin(.5,0).setDisplaySize(artWidth,artHeight).setDepth(worldDepth(footY)+.0001) : undefined;
      const archerScale = archer?.scaleX ?? 1;
      const archerScaleY = archer?.scaleY ?? 1;
      const archerY = footY-artHeight;
      const aim = (tx:number) => {
        if (!archer) return {x:x+(tx<x?-artWidth*.23:artWidth*.23),y:footY-artHeight*.48};
        const left=tx<x;
        archer.setFlipX(left !== right).setPosition(x,archerY).setScale(archerScale,archerScaleY);
        scene.tweens.killTweensOf(archer);
        scene.tweens.add({targets:archer,x:x+(left?2:-2),duration:110,yoyo:true,onComplete:()=>{archer.setX(x);}});
        return {x:x+(left?-artWidth*.23:artWidth*.23),y:archerY+artHeight*.23};
      };
      image.setDisplaySize(artWidth, artHeight).setDepth(worldDepth(footY));
      art.fillStyle(0x0b171b, .22).fillEllipse(x, y + size.height / 2, size.width, 9).setDepth(-.5);
      const barY = y + size.height / 2 + d.healthGap;
      const barWidth = kind === 'palace' ? 160 : 84;
      const barX = x - barWidth / 2;
      const bar = scene.add.graphics().setDepth(2);
      const hpText = label(scene, x, barY + d.healthHeight / 2, `${hp}`, 14, '#ffffff')
        .setFontStyle('bold').setDepth(3);
      const damage = scene.add.graphics().setDepth(1);
      let destroyed = false;
      let hitAt = -1000, hitColor = 0xffffff;
      const flash = scene.add.image(x, footY, image.texture.key).setOrigin(.5,1).setDisplaySize(artWidth,artHeight).setDepth(worldDepth(footY)+.00005).setAlpha(0);
      const archerFlash = archer ? scene.add.image(x, archerY, archer.texture.key).setOrigin(.5,0).setDisplaySize(artWidth,artHeight).setDepth(worldDepth(footY)+.00015).setAlpha(0) : undefined;
      const target = { x, y, side, kind, hp, maxHp: hp, width: size.width, height: size.height, aim, hitFlash(now:number, color:number) { hitAt=now; hitColor=color; }, updateFlash(now:number) {
        const age=now-hitAt;
        const hit=age>=0&&age<200;
        const alpha=this.hp<=0?0:hit?.48*(1-age/200):this.hp<=hp*.3?.12*(1+Math.sin(now/220))/2:0;
        const tint=hit?hitColor:0xff4949;
        flash.setTint(tint).setTintMode(Phaser.TintModes.FILL).setAlpha(alpha);
        if(archer&&archerFlash)archerFlash.setPosition(archer.x,archer.y).setFlipX(archer.flipX).setTint(tint).setTintMode(Phaser.TintModes.FILL).setAlpha(alpha);
      }, refresh() {
        bar.clear();
        if (this.hp <= 0) {
          if(destroyed)return; destroyed=true;
          flash.setAlpha(0); archerFlash?.setAlpha(0); art.setVisible(false); image.setVisible(false); if(archer){scene.tweens.killTweensOf(archer);archer.setVisible(false);} hpText.setVisible(false); damage.clear();
          const w=size.width, h=size.height;
          damage.fillStyle(0x17282d,0.6).fillEllipse(x,y+h/3,w+12,h/2);
          damage.fillStyle(0x75675b).fillPoints([{x:x-w/2,y:y+h/2},{x:x-w/2,y:y-h/8},{x:x-w/4,y:y+h/12},{x:x-w/8,y:y-h/3},{x:x+w/8,y:y+h/10},{x:x+w/3,y:y-h/10},{x:x+w/2,y:y+h/2}].map(p=>new Phaser.Math.Vector2(p.x,p.y)),true);
          damage.fillStyle(color,0.45).fillRect(x-w/3,y+h/5,w/2,6);
          for(let i=0;i<5;i++){const dx=(i-2)*w/5;damage.fillStyle(i%2?0xa18b74:0x51483f).fillTriangle(x+dx-7,y+h/2+4,x+dx,y+h/4-3,x+dx+8,y+h/2+4);}
          const dust=scene.add.graphics().setDepth(3);dust.fillStyle(0xc6b69a,0.65).fillEllipse(x,y,w+20,h+15);
          scene.tweens.add({targets:dust,alpha:0,duration:350,onComplete:()=>dust.destroy()});
          return;
        }
        damage.clear(); image.clearTint(); archer?.clearTint();
        if(this.hp<=hp/2){

          
          damage.lineStyle(2,0x302923,0.9).beginPath().moveTo(x+size.width/4,y-size.height/2).lineTo(x+size.width/10,y-4).lineTo(x+size.width/4,y+4).lineTo(x+size.width/8,y+size.height/2).strokePath();
        }
        bar.fillStyle(0x101f25).fillRoundedRect(barX, barY, barWidth, d.healthHeight, d.healthHeight / 2);
        const fillWidth = (barWidth - 4) * Phaser.Math.Clamp(this.hp / hp, 0, 1);
        if (fillWidth > 0) bar.fillStyle(color).fillRoundedRect(barX + 2, barY + 2, fillWidth, d.healthHeight - 4, Math.min(fillWidth / 2, (d.healthHeight - 4) / 2));
        hpText.setText(String(Math.ceil(this.hp)));
      }};
      target.refresh();
      targets.push(target);
    }
  }
  return targets;
}
