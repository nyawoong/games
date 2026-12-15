import Phaser from 'phaser';
import { battleTheme } from '../config/battleLayout';

// 임시 시작 화면의 표현만 담당하며 게임 규칙이나 상태는 포함하지 않습니다.
export function createStartScreen(scene: Phaser.Scene, onStart: () => void): void {
  const { width, height } = scene.scale;
  const centerX = width / 2;
  const ink = scene.add.graphics();
  ink.lineStyle(2, 0xb5a477, 0.65);
  ink.strokeRect(24, 24, width - 48, height - 48);
  ink.lineStyle(1, 0xb5a477, 0.25);
  ink.strokeRect(32, 32, width - 64, height - 64);
  ink.lineBetween(centerX - 40, 175, centerX + 40, 175);
  ink.lineBetween(centerX - 40, 365, centerX + 40, 365);

  const fontFamily = '"Malgun Gothic", "Apple SD Gothic Neo", sans-serif';
  scene.add.text(centerX, 250, '백수의 전쟁', {
    fontFamily,
    fontSize: '62px',
    fontStyle: 'bold',
    color: '#f1e8cf',
  }).setOrigin(0.5);
  const b = { x: centerX, y: 450, width: 300, height: 66 };
  const button = scene.add.rectangle(b.x, b.y, b.width, b.height, battleTheme.gold)
    .setStrokeStyle(2, 0xf1e8cf).setInteractive({ useHandCursor: true });
  scene.add.text(b.x, b.y, '게임 시작', { fontFamily, fontSize: '25px', fontStyle: 'bold', color: '#142c31' }).setOrigin(0.5);
  button.on('pointerover', () => button.setFillStyle(0xebd39b));
  button.on('pointerout', () => button.setFillStyle(battleTheme.gold));
  button.on('pointerup', onStart);
  scene.add.text(centerX, 315, 'WAR OF BEASTS', {
    fontFamily,
    fontSize: '25px',
    color: '#c7b88f',
    letterSpacing: 3,
  }).setOrigin(0.5);
  scene.add.text(centerX, height - 55, 'NYAWOONG STUDIO', {
    fontFamily,
    fontSize: '19px',
    color: '#a4b7b5',
    letterSpacing: 2,
  }).setOrigin(0.5);
}
