import {blurPausedScene} from '../../ui/modalBlur';
import Phaser from 'phaser';
import {saveFeedbackMode} from '../../ui/combatFeedbackPreference';
import type {FeedbackMode} from '../../data/combatFeedback';
import type {BattleScene} from './BattleScene';
export class PauseScene extends Phaser.Scene {
  constructor(){super('PauseScene');}
  create(){
    const battle=this.scene.get('BattleScene') as BattleScene;
    const clearBlur=blurPausedScene(battle);this.events.once(Phaser.Scenes.Events.SHUTDOWN,clearBlur);
    const w=this.scale.gameSize.width,h=this.scale.gameSize.height;
    this.add.rectangle(w/2,h/2,w,h,0x101f25,.72).setInteractive();
    this.add.rectangle(w/2,h/2,376,390,0xeee7d7).setStrokeStyle(3,0xc5aa70);
    this.add.text(w/2,h/2-150,'일시정지',{fontSize:'32px',color:'#263b36'}).setOrigin(.5);
    this.add.text(w/2,h/2-90,'전투 데미지 표시',{fontSize:'22px',color:'#263b36'}).setOrigin(.5);
    let mode=battle.getFeedbackMode(),closing=false;
    const choiceLabels:Record<FeedbackMode,string>={minimal:'간결',key:'기본',detailed:'상세'};
    const descriptions:Record<FeedbackMode,string>={minimal:'모션과 효과만 표시',key:'특수 공격·병법·회복 표시',detailed:'모든 피해·회복 수치 표시'};
    const desc=this.add.text(w/2,h/2-14,descriptions[mode],{fontSize:'17px',color:'#42594d'}).setOrigin(.5);
    const choices=(['minimal','key','detailed'] as const).map((v,i)=>{
      const x=w/2+(i-1)*104,y=h/2-51;
      const b=this.add.rectangle(x,y,100,48,0xd7cbb5).setInteractive({useHandCursor:true});
      const t=this.add.text(x,y,choiceLabels[v],{fontSize:'21px',color:'#263b36'}).setOrigin(.5);
      b.on('pointerup',()=>{if(closing)return;mode=v;saveFeedbackMode(mode);battle.setFeedbackMode(mode);refresh();});
      return {v,b,t};
    });
    const refresh=()=>{for(const {v,b,t} of choices){b.setFillStyle(mode===v?0x42694d:0xd7cbb5);t.setColor(mode===v?'#ffffff':'#263b36');}desc.setText(descriptions[mode]);};
    refresh();
    const button=(y:number,label:string,color:number,textColor:string,action:()=>void)=>{
      const b=this.add.rectangle(w/2,y,260,58,color).setInteractive({useHandCursor:true});
      this.add.text(w/2,y,label,{fontSize:'25px',color:textColor}).setOrigin(.5);
      b.on('pointerup',()=>{if(closing)return;closing=true;action();});
    };
    button(h/2+45,'계속하기',0x42694d,'#ffffff',()=>{clearBlur();this.scene.resume('BattleScene');this.scene.stop();});
    button(h/2+118,'홈으로',0xd7cbb5,'#263b36',()=>{clearBlur();this.scene.stop('BattleScene');this.scene.start('StartScene');});
    if((battle.sys.settings.data as {campaign?:unknown}|undefined)?.campaign)this.add.text(w/2,h/2+165,'이어하기 시 현재 단계부터 다시 시작',{fontSize:'15px',color:'#42594d'}).setOrigin(.5);
  }
}
