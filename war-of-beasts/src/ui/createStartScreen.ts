import Phaser from 'phaser';
import {pattern,menuButton,menuFont,navy} from './menuTheme';

// 메인 일러스트 위치 조정 (540×960 기준, x/y는 이미지 중심)
export const MAIN_HERO_ART = { x: 270, y: 210, width: 520 };
export const MAIN_TITLE = { x: 270, y: 390, width: 430 };

// 임시 시작 화면의 표현만 담당하며 게임 규칙이나 상태는 포함하지 않습니다.
export function createStartScreen(scene: Phaser.Scene, onStart: () => void): void {
  const { width, height } = scene.scale;
  const centerX = width / 2;
  scene.add.rectangle(centerX,height/2,width,height,navy);
  pattern(scene,0,0,width,height);
  const ink = scene.add.graphics();
  ink.lineStyle(2, 0xb5a477, 0.65);
  ink.lineStyle(1, 0xb5a477, 0.25);



  const fontFamily = '"Malgun Gothic", "Apple SD Gothic Neo", sans-serif';
  const art = scene.add.image(MAIN_HERO_ART.x, MAIN_HERO_ART.y, 'main-heroes');
  art.setScale(MAIN_HERO_ART.width / art.width);
  const title = scene.add.image(MAIN_TITLE.x, MAIN_TITLE.y, 'title-final');
  title.setScale(MAIN_TITLE.width / title.width);
  // Animate only the existing flame edges; keep all lettering fixed.
  const fire = scene.add.graphics();
  const left = title.x - title.displayWidth / 2;
  const top = title.y - title.displayHeight / 2;
  const w = title.displayWidth, h = title.displayHeight;
  const anchors = [[.18,.69],[.26,.61],[.34,.54],[.64,.23],[.73,.19],[.82,.13],[.91,.09],[.92,.44]];
  const sparks = Array.from({length: 22}, (_, i) => ({
    anchor: anchors[i % anchors.length], phase: Math.random(),
    speed: .35 + Math.random() * .55, drift: (Math.random()-.5)*22,
    size: .7 + Math.random()*1.5
  }));
  const drawFire = (time: number) => {
    fire.clear();
    // Menus are opaque overlays; avoid drawing effects while they are open.
    if (scene.children.list.some(o => o.active && (o as Phaser.GameObjects.Container).visible && (o as Phaser.GameObjects.Container).depth >= 49)) return;
    const t = time / 1000;
    const surge = .65 + .35 * Math.sin(t*1.4 + Math.sin(t*.7));
    anchors.forEach(([ax,ay],i) => {
      const x=left+ax*w, y=top+ay*h;
      const wave=Math.sin(t*5+i*2.1), rise=5+surge*8+wave*3;
      fire.fillStyle(0xff5915,.08+surge*.07).fillCircle(x,y,7+surge*4);
      fire.fillStyle(0xff791c,.24+surge*.14);
      fire.fillPoints([new Phaser.Math.Vector2(x-3,y+2),new Phaser.Math.Vector2(x-4+wave*2,y-rise*.45),new Phaser.Math.Vector2(x+wave*5,y-rise),new Phaser.Math.Vector2(x+4,y-rise*.35),new Phaser.Math.Vector2(x+3,y+2)],true);
      fire.fillStyle(0xffd36a,.35+surge*.18).fillEllipse(x,y-2,3,7+wave*2);
    });
    sparks.forEach(p => {
      const age=(t*p.speed+p.phase)%1;
      const x=left+p.anchor[0]*w+p.drift*age+Math.sin(t*3+p.phase*20)*3;
      const y=top+p.anchor[1]*h-age*35;
      const alpha=Math.sin(age*Math.PI)*.75;
      fire.fillStyle(0xff6819,alpha*.22).fillCircle(x,y,p.size*2.5);
      fire.fillStyle(0xffc45b,alpha).fillCircle(x,y,p.size);
    });
  };
  scene.events.on(Phaser.Scenes.Events.UPDATE, drawFire);
  fire.once('destroy', () => scene.events.off(Phaser.Scenes.Events.UPDATE, drawFire));
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off(Phaser.Scenes.Events.UPDATE, drawFire));
  const b = { x: centerX, y: 530, width: 300, height: 66 };
  menuButton(scene,b.x,b.y,b.width,b.height,onStart,true);
  scene.add.text(b.x,b.y,'게임 시작',{...menuFont,color:'#302719'}).setOrigin(.5);
  scene.add.text(centerX, height - 55, 'NYAWOONG STUDIO', {
    fontFamily,
    fontSize: '9.5px',
    color: '#a4b7b5',
    letterSpacing: 2,
  }).setOrigin(0.5);
}
