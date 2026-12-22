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
  // Original title stays fixed; animate only flame pixels sampled from its artwork.
  const title = scene.add.image(MAIN_TITLE.x, MAIN_TITLE.y, 'title-final');
  title.setScale(MAIN_TITLE.width / title.width);
  const fire = scene.add.sprite(MAIN_TITLE.x, MAIN_TITLE.y, 'title-flames', 0)
    .setDisplaySize(MAIN_TITLE.width, MAIN_TITLE.width * title.height / title.width);
  // Independent flame tongues, constrained to the existing title's flame regions.
  const anchors = [{x:135,y:424},{x:168,y:405},{x:335,y:332},{x:382,y:316},{x:452,y:375}];
  const tongues = anchors.map((anchor,i)=>({anchor, image:scene.add.image(anchor.x,anchor.y,'title-flame-tip').setOrigin(.5,1).setAlpha(0), start:-1, duration:900, delay: i*190, size:.2, drift:0}));
  let lastTime = 0;
  const animateFire = (time: number) => {
    const covered = scene.children.list.some(o => o.active && (o as Phaser.GameObjects.Container).visible && (o as Phaser.GameObjects.Container).depth >= 49);
    fire.setVisible(!covered);
    if (!covered) fire.setFrame(Math.floor(time / 65) % 32);
    if (covered) { tongues.forEach(t=>{t.image.setVisible(false);t.start=-1;t.delay=time+Phaser.Math.Between(100,700);}); return; }
    if (!lastTime) tongues.forEach(t=>t.delay+=time);
    lastTime=time;
    tongues.forEach(t=>{
      t.image.setVisible(true);
      if(t.start<0 && time>=t.delay){t.start=time;t.duration=Phaser.Math.Between(550,1150);t.size=Phaser.Math.FloatBetween(.13,.24);t.drift=Phaser.Math.FloatBetween(-5,5);}
      if(t.start<0){t.image.setAlpha(0);return;}
      const p=(time-t.start)/t.duration;
      if(p>=1){t.image.setAlpha(0);t.start=-1;t.delay=time+Phaser.Math.Between(100,650);return;}
      const envelope=Math.min(1,p*5)*Math.pow(1-p,.8);
      t.image.setPosition(t.anchor.x+t.drift*p+2*Math.sin(p*7),t.anchor.y-12*p)
        .setScale(t.size*(.7+.3*Math.sin(Math.PI*p)),t.size*(.65+.65*Math.sin(Math.PI*p)))
        .setRotation(.12*Math.sin(p*8)).setAlpha(.85*envelope);
    });
  };
  scene.events.on(Phaser.Scenes.Events.UPDATE, animateFire);
  fire.once('destroy', () => {scene.events.off(Phaser.Scenes.Events.UPDATE, animateFire); tongues.forEach(t=>{if(t.image.scene)t.image.destroy();});});
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off(Phaser.Scenes.Events.UPDATE, animateFire));
  const b = { x: centerX, y: 530, width: 360, height: 66 };
  menuButton(scene,b.x,b.y,b.width,b.height,onStart,true);
  scene.add.text(b.x,b.y,'게임 시작',{...menuFont,color:'#302719'}).setOrigin(.5);
  scene.add.text(centerX, height - 55, 'NYAWOONG STUDIO', {
    fontFamily,
    fontSize: '15px',
    color: '#a4b7b5',
    letterSpacing: 2,
  }).setOrigin(0.5);
}
