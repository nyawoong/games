import Phaser from 'phaser';
// Separate camera keeps modal text sharp while the live background is blurred.
export function blurBehindModal(scene: Phaser.Scene, foreground:()=>Phaser.GameObjects.GameObject[], owner?:Phaser.GameObjects.GameObject){
  if(scene.renderer.type!==Phaser.WEBGL)return ()=>{};
  const main=scene.cameras.main;
  const overlay=scene.cameras.add(main.x,main.y,main.width,main.height,false,'modal-overlay');
  const blur=main.filters.internal.addBlur(0,2,2,1,0xffffff,3);
  const sync=()=>{const front=new Set(foreground());for(const obj of scene.children.list){if(front.has(obj)){main.ignore(obj);obj.cameraFilter &= ~overlay.id;}else{overlay.ignore(obj);}}};
  scene.events.on(Phaser.Scenes.Events.PRE_RENDER,sync);sync();
  let closed=false;
  const close=()=>{if(closed)return;closed=true;scene.events.off(Phaser.Scenes.Events.PRE_RENDER,sync);scene.events.off(Phaser.Scenes.Events.SHUTDOWN,close);for(const obj of scene.children.list){obj.cameraFilter &= ~overlay.id;if(foreground().includes(obj))obj.cameraFilter &= ~main.id;}main.filters.internal.remove(blur);scene.cameras.remove(overlay);};
  owner?.once('destroy',close);scene.events.once(Phaser.Scenes.Events.SHUTDOWN,close);return close;
}
export function blurPausedScene(scene:Phaser.Scene){if(scene.renderer.type!==Phaser.WEBGL)return ()=>{};const filters=scene.cameras.main.filters.internal;const blur=filters.addBlur(0,2,2,1,0xffffff,3);let closed=false;return ()=>{if(!closed){closed=true;filters.remove(blur);}};}
