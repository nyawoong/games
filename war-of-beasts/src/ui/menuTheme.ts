import Phaser from 'phaser';
export const navy=0x101c2c, panelNavy=0x1c2c40, antiqueGold=0xb99a5d;
// Original repeating decorated hexagon motif, inspired by Korean gwigapmun.
export function pattern(scene:Phaser.Scene,x:number,y:number,w:number,h:number){
 const g=scene.add.graphics(); const r=24, dx=Math.sqrt(3)*r;
 g.lineStyle(1.2,antiqueGold,.08);
 for(let row=0;row*36+48<=h;row++)for(let col=0;col*dx+dx+(row%2)*dx/2<=w;col++){
  const cx=x+dx/2+col*dx+(row%2)*dx/2,cy=y+r+row*36;
  for(const radius of [r,r*.78]){const pts=Array.from({length:6},(_,i)=>new Phaser.Math.Vector2(cx+Math.cos(Math.PI/3*i-Math.PI/2)*radius,cy+Math.sin(Math.PI/3*i-Math.PI/2)*radius));g.strokePoints(pts,true);}
  for(let i=0;i<4;i++){const a=i*Math.PI/2;g.strokeCircle(cx+Math.cos(a)*4,cy+Math.sin(a)*4,4);}g.strokeCircle(cx,cy,2);
 }return g;
}
export const menuFont={fontFamily:'"Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif',fontSize:'25px',fontStyle:'bold',padding:{top:8,bottom:8,left:4,right:4},resolution:2};
export function menuButton(scene:Phaser.Scene,x:number,y:number,w:number,h:number,action:()=>void,gold=false){
 const g=scene.add.graphics();const draw=(hover:boolean)=>{g.clear();g.fillStyle(gold?(hover?0xf3d68e:0xd7b66d):(hover?0x344b64:0x25374c)).fillRoundedRect(x-w/2,y-h/2,w,h,9);if(gold){g.fillStyle(0x8b632c,.35).fillRoundedRect(x-w/2+3,y+8,w-6,h/2-11,5);}g.lineStyle(2,gold?0xf8dfa0:antiqueGold).strokeRoundedRect(x-w/2,y-h/2,w,h,9);g.lineStyle(1,gold?0x76501f:antiqueGold,.65).strokeRoundedRect(x-w/2+5,y-h/2+5,w-10,h-10,5);for(const s of [-1,1]){const a=x+s*(w/2-13),b=y-13;g.lineStyle(1.5,gold?0x76501f:antiqueGold,.9);g.beginPath();g.moveTo(a,b+26);g.lineTo(a,b);g.lineTo(a-s*19,b);g.lineTo(a-s*19,b+19);g.lineTo(a-s*6,b+19);g.lineTo(a-s*6,b+6);g.lineTo(a-s*13,b+6);g.strokePath();}};draw(false);
 const hit=scene.add.rectangle(x,y,w,h,0,0).setInteractive({useHandCursor:true});hit.on('pointerover',()=>draw(true));hit.on('pointerout',()=>draw(false));hit.on('pointerup',action);return {g,hit};
}
