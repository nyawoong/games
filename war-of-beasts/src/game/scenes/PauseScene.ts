import {blurPausedScene} from '../../ui/modalBlur';
import Phaser from 'phaser';
export class PauseScene extends Phaser.Scene {
  constructor(){super('PauseScene');}
  create(){
    const clearBlur=blurPausedScene(this.scene.get('BattleScene'));this.events.once(Phaser.Scenes.Events.SHUTDOWN,clearBlur);
    const w=this.scale.gameSize.width,h=this.scale.gameSize.height;
    this.add.rectangle(w/2,h/2,w,h,0x101f25,.72).setInteractive();
    this.add.rectangle(w/2,h/2,340,300,0xeee7d7).setStrokeStyle(3,0xc5aa70);
    this.add.text(w/2,h/2-108,'일시정지',{fontSize:'32px',color:'#263b36'}).setOrigin(.5);
    let closing=false;
    const button=(y:number,label:string,color:number,textColor:string,action:()=>void)=>{
      const b=this.add.rectangle(w/2,y,260,64,color).setInteractive({useHandCursor:true});
      this.add.text(w/2,y,label,{fontSize:'25px',color:textColor}).setOrigin(.5);
      b.on('pointerup',()=>{if(closing)return;closing=true;action();});
    };
    button(h/2-25,'계속하기',0x42694d,'#ffffff',()=>{clearBlur();this.scene.resume('BattleScene');this.scene.stop();});
    button(h/2+65,'홈으로',0xd7cbb5,'#263b36',()=>{clearBlur();this.scene.stop('BattleScene');this.scene.start('StartScene');});
  }
}
