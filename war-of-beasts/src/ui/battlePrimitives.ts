import Phaser from 'phaser';
import { battleTheme as theme } from '../config/battleLayout';

export function label(scene: Phaser.Scene, x: number, y: number, value: string, size = 18, color = theme.text) {
  return scene.add.text(x, y, value, { fontFamily: theme.font, fontSize: `${size}px`, color }).setOrigin(0.5);
}

export function coin(scene: Phaser.Scene, x: number, y: number, charged: boolean) {
  const g = scene.add.graphics().setAlpha(charged ? 1 : 0.5);
  g.fillStyle(theme.gold).fillCircle(x, y, 15);
  g.lineStyle(2, 0xf5df9f).strokeCircle(x, y, 12);
  // 패널과 같은 색의 정사각형으로 엽전의 중앙 구멍 표현.
  g.fillStyle(theme.panel).fillRect(x - 5, y - 5, 10, 10);
  return g;
}
