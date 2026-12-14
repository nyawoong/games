import Phaser from 'phaser';
import { battleLayout as layout, battleTheme as theme } from '../config/battleLayout';
import { battlePreview } from '../data/battlePreview';
import { label } from './battlePrimitives';

export function createBattleMap(scene: Phaser.Scene) {
  const { field, river, buildings } = layout;
  const g = scene.add.graphics();
  g.fillStyle(0x34413e).fillRoundedRect(field.x, field.y, field.width, field.height, 12);
  g.fillStyle(theme.enemy, 0.07).fillRect(field.x, field.y, field.width, river.y - field.y);
  g.fillStyle(theme.ally, 0.07).fillRect(field.x, river.y + river.height, field.width, field.y + field.height - river.y - river.height);
  g.fillStyle(0x31616e).fillRect(field.x, river.y, field.width, river.height);
  g.lineStyle(2, 0x68949a, 0.45);
  for (const offset of [13, 28, 43]) g.lineBetween(field.x, river.y + offset, field.x + field.width, river.y + offset);
  for (const x of river.bridgeXs) {
    g.fillStyle(0x9c8b6d).fillRect(x - river.bridgeWidth / 2, river.y - river.bridgeOverhang, river.bridgeWidth, river.height + river.bridgeOverhang * 2);
    g.lineStyle(3, 0xc6b68f);
    g.lineBetween(x - river.bridgeWidth / 2, river.y - river.bridgeOverhang, x - river.bridgeWidth / 2, river.y + river.height + river.bridgeOverhang);
    g.lineBetween(x + river.bridgeWidth / 2, river.y - river.bridgeOverhang, x + river.bridgeWidth / 2, river.y + river.height + river.bridgeOverhang);
    g.lineStyle(1, 0x665b49);
    for (let y = river.y; y < river.y + river.height + river.bridgeOverhang; y += 12) g.lineBetween(x - river.bridgeWidth / 2, y, x + river.bridgeWidth / 2, y);
  }
  const targets = [];
  for (const side of ['enemy', 'ally'] as const) {
    const color = theme[side];
    const positions = buildings[side];
    for (const building of [{ ...positions.palace, kind: 'palace' as const }, ...positions.towers.map(p => ({ ...p, kind: 'tower' as const }))]) {
      const art = scene.add.graphics();
      const { x, y, kind } = building;
      const size = kind === 'palace' ? buildings.palaceSize : buildings.towerSize;
      const hp: number = battlePreview.buildingHealth[kind];
      const d = buildings.decoration;
      const roofOverhang = size.width * d.roofOverhangRatio;
      art.fillStyle(0x0b171b, 0.3).fillEllipse(x, y + size.height / 2, size.width + roofOverhang * 2, d.shadowHeight);
      art.fillStyle(color).fillRoundedRect(x - size.width / 2, y - size.height / 2, size.width, size.height, 5);
      art.fillStyle(0x253a3d).fillTriangle(x - size.width / 2 - roofOverhang, y - size.height / 2 + size.height * d.roofBaseRatio, x, y - size.height / 2 - size.height * d.roofRiseRatio, x + size.width / 2 + roofOverhang, y - size.height / 2 + size.height * d.roofBaseRatio);
      const name = label(scene, x, y, kind === 'palace' ? '궁궐' : '망루', 18, '#15272c');
      const barY = y + size.height / 2 + d.healthGap;
      const barWidth = size.width + 4;
      const barX = x - barWidth / 2;
      const bar = scene.add.graphics().setDepth(2);
      const hpText = label(scene, x, barY + d.healthHeight / 2, `${hp}`, 14, '#ffffff')
        .setStroke('#15272c', 2).setFontStyle('bold').setDepth(3);
      const damage = scene.add.graphics();
      let destroyed = false;
      const target = { x, y, side, kind, hp, maxHp: hp, width: size.width, height: size.height, refresh() {
        bar.clear();
        if (this.hp <= 0) {
          if(destroyed)return; destroyed=true;
          art.setVisible(false); name.setVisible(false); hpText.setVisible(false); damage.clear();
          const w=size.width, h=size.height;
          damage.fillStyle(0x17282d,0.6).fillEllipse(x,y+h/3,w+12,h/2);
          damage.fillStyle(0x75675b).fillPoints([{x:x-w/2,y:y+h/2},{x:x-w/2,y:y-h/8},{x:x-w/4,y:y+h/12},{x:x-w/8,y:y-h/3},{x:x+w/8,y:y+h/10},{x:x+w/3,y:y-h/10},{x:x+w/2,y:y+h/2}].map(p=>new Phaser.Math.Vector2(p.x,p.y)),true);
          damage.fillStyle(color,0.45).fillRect(x-w/3,y+h/5,w/2,6);
          for(let i=0;i<5;i++){const dx=(i-2)*w/5;damage.fillStyle(i%2?0xa18b74:0x51483f).fillTriangle(x+dx-7,y+h/2+4,x+dx,y+h/4-3,x+dx+8,y+h/2+4);}
          const dust=scene.add.graphics().setDepth(3);dust.fillStyle(0xc6b69a,0.65).fillEllipse(x,y,w+20,h+15);
          scene.tweens.add({targets:dust,alpha:0,duration:350,onComplete:()=>dust.destroy()});
          return;
        }
        if(this.hp<=hp/2){
          damage.clear().fillStyle(0x101f25,0.27).fillRoundedRect(x-size.width/2,y-size.height/2,size.width,size.height,5);
          damage.lineStyle(2,0x302923,0.9).beginPath().moveTo(x+size.width/4,y-size.height/2).lineTo(x+size.width/10,y-4).lineTo(x+size.width/4,y+4).lineTo(x+size.width/8,y+size.height/2).strokePath();
        }
        bar.fillStyle(0x101f25).fillRoundedRect(barX, barY, barWidth, d.healthHeight, 3);
        const fillWidth = (barWidth - 4) * Phaser.Math.Clamp(this.hp / hp, 0, 1);
        if (fillWidth > 0) bar.fillStyle(color).fillRect(barX + 2, barY + 2, fillWidth, d.healthHeight - 4);
        hpText.setText(String(Math.ceil(this.hp)));
      }};
      target.refresh();
      targets.push(target);
    }
  }
  return targets;
}
