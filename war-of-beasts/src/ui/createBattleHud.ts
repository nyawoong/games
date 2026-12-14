import Phaser from 'phaser';
import { battleLayout as layout, battleTheme as theme } from '../config/battleLayout';
import { battlePreview as preview } from '../data/battlePreview';
import { coin, label } from './battlePrimitives';

export function createBattleHud(scene: Phaser.Scene) {
  const { header, width } = layout;
  scene.add.rectangle(width / 2, header.height / 2, width, header.height, theme.panel);
  label(scene, 100, header.scoreY, preview.enemyName, 24, '#d9847d');
  const timer = label(scene, width / 2, header.scoreY, preview.timer, 38);
  label(scene, 440, header.scoreY, preview.allyName, 24, '#7dbdb4');
  const coins: Phaser.GameObjects.Graphics[] = [];
  for (let i = 0; i < preview.coinCapacity; i++) {
    coins.push(coin(scene, width / 2 + (i - (preview.coinCapacity - 1) / 2) * header.coinGap, header.coinY, i < preview.chargedCoins));
  }
  const fills = coins.map(() => scene.add.graphics());
  coins.forEach(g => g.setAlpha(0.5));
  return { setTime(value: string) { timer.setText(value); }, setCoins(value: number) { fills.forEach((g,i) => {
    const x = width / 2 + (i - (preview.coinCapacity - 1) / 2) * header.coinGap;
    const y = header.coinY, f = Phaser.Math.Clamp(value-i,0,1), edge = y+15-30*f;
    g.clear();
    for(let dy=-15;dy<15;dy+=1){const w=Math.sqrt(Math.max(0,225-(dy+0.5)**2));const alpha=Phaser.Math.Clamp((y+dy+1-edge)/3,0,1);if(alpha>0){g.fillStyle(theme.gold,alpha);g.fillRect(x-w,y+dy,w*2,1);}}
    if(f>0){g.fillStyle(theme.panel).fillRect(x-5,y-5,10,10);}
  }); } };
}
