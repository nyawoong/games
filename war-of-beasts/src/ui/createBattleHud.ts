import Phaser from 'phaser';
import { battleLayout as layout } from '../config/battleLayout';
import { battlePreview as preview } from '../data/battlePreview';
import { label } from './battlePrimitives';

export function createBattleHud(scene: Phaser.Scene) {
  const {header}=layout, radius=12, gap=34, firstX=layout.cards.x+radius;
  scene.add.rectangle(54,8,118,34,0x101c2c,.6).setOrigin(0).setDepth(17);
  label(scene,60,25,'남은시간',13).setOrigin(0,.5).setDepth(18);
  const timer=label(scene,162,25,preview.timer,17).setOrigin(1,.5).setDepth(18);
  let x=14;
  for(const [value,color] of [['PLAYER','#9ed5ff'],[' vs ','#ede3cf'],['COM','#ff9c92']]){
    const t=label(scene,x,63,value,19,color).setOrigin(0,.5).setStroke('#101c2c',3).setFontStyle('bold').setDepth(18);x+=t.width;
  }
  const texture=(key:string,draw:(c:CanvasRenderingContext2D)=>void)=>{
    if(!scene.textures.exists(key)){const t=scene.textures.createCanvas(key,96,96);if(!t)throw new Error('HUD texture unavailable');draw(t.context);t.refresh();}return key;
  };
  const coin=texture('hud-brass-coin',c=>{
    const circle=(x:number,y:number,r:number,fill:string|CanvasGradient,stroke?:string,w=1)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke();}};
    circle(48,51,43,'#704719','#38291c',3);
    const g=c.createLinearGradient(15,8,75,85);g.addColorStop(0,'#fff2b5');g.addColorStop(.35,'#e6bc62');g.addColorStop(.7,'#bc8635');g.addColorStop(1,'#e8c26c');
    circle(48,45,42,g,'#63451e',3);circle(48,45,34,g,'#966625',3);c.beginPath();c.arc(48,45,38,Math.PI,Math.PI*1.8);c.strokeStyle='#fff2bc';c.lineWidth=3;c.stroke();
    c.fillStyle='#65431e';c.fillRect(33,30,30,30);c.clearRect(37,34,22,22);c.fillStyle='#95652b';for(let i=0;i<4;i++){c.save();c.translate(48,45);c.rotate(i*Math.PI/2);c.fillRect(-6,-28,12,3);c.fillRect(-2,-32,4,11);c.restore();}
  });
  const fills:Phaser.GameObjects.Image[]=[];
  for(let i=0;i<preview.coinCapacity;i++){const x=firstX+i*gap;scene.add.image(x,header.coinY,coin).setDisplaySize(radius*2,radius*2).setAlpha(.5).setDepth(15);fills.push(scene.add.image(x,header.coinY,coin).setDisplaySize(radius*2,radius*2).setDepth(16));}
  const symbols=['火','水','木','雷'], colors=['#f18a46','#6ac9ff','#9bd65c','#f3ce55'];
  const icons=symbols.map((_,i)=>{
    const make=(active:boolean)=>texture(`hud-formation-${i}-${active}`,c=>{c.beginPath();c.arc(48,48,43,0,Math.PI*2);c.fillStyle=active?'#243342':'#343a40';c.fill();c.lineWidth=4;c.strokeStyle=active?colors[i]:'#777d82';c.stroke();c.fillStyle=active?colors[i]:'#9b9fa3';const paths=['M48 15 C53 33 76 40 70 61 C64 83 30 82 25 61 C20 47 36 36 37 28 L43 48 Q54 34 48 15 Z','M48 17 C39 34 25 47 25 59 A23 23 0 0 0 71 59 C71 47 57 34 48 17 Z','M25 70 Q15 22 74 20 Q77 69 35 73 L61 34 L24 79 Z','M53 13 L23 53 H45 L37 83 L75 40 H53 L63 13 Z'];c.fill(new Path2D(paths[i]));});
    const y=65,x=404+i*34;scene.add.image(x,y,make(false)).setDisplaySize(30,30).setDepth(19);const fill=scene.add.image(x,y,make(true)).setDisplaySize(30,30).setDepth(20);const glow=scene.add.graphics().setDepth(21);return {fill,glow,x,y,last:-1};
  });
  let lastCoins=-1;
  return {setTime(value:string,urgent=false){timer.setText(value).setColor(urgent?'#ff7777':'#ede3cf');},setCoins(value:number){fills.forEach((g,i)=>{const f=Phaser.Math.Clamp(value-i,0,1);g.setVisible(f>0).setCrop(0,96*(1-f),96,96*f);if(lastCoins>=0&&value>=i+1&&lastCoins<i+1){scene.tweens.killTweensOf(g);g.setDisplaySize(24,24);scene.tweens.add({targets:g,displayWidth:31.2,displayHeight:31.2,duration:125,yoyo:true});}});lastCoins=value;},setFormations(counts:number[]){icons.forEach((v,i)=>{const n=Math.min(3,counts[i]??0);if(n===v.last)return;const previous=v.last;v.last=n;v.fill.setVisible(n>0).setCrop(0,96-32*n,96,32*n);v.glow.clear();if(n===3){v.glow.lineStyle(2,0xf5d780,.9).strokeCircle(v.x,v.y,16);if(previous>=0){scene.tweens.killTweensOf(v.fill);v.fill.setDisplaySize(30,30);scene.tweens.add({targets:v.fill,displayWidth:39,displayHeight:39,duration:125,yoyo:true});}}});}};
}
