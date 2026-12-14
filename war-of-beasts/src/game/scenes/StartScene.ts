import Phaser from 'phaser';
import { createStartScreen } from '../../ui/createStartScreen';
import { characters } from '../../data/characters';
import { spells, Spell } from './BattleScene';
export class StartScene extends Phaser.Scene {
  constructor(){super('StartScene');}
  create():void {
    const deck:number[]=[];const chosen:Spell[]=[];
    const openDifficulty=()=>{
      const difficulty=this.add.container(0,0).setDepth(49);
      difficulty.add(this.add.rectangle(270,480,540,960,0x101f25).setInteractive());
      difficulty.add(this.add.text(270,130,"난이도 선택",{fontSize:"32px",color:"#f1e8cf"}).setOrigin(.5));
      ["입문","초급","중급","상급","고수"].forEach((name,i)=>{const y=240+i*110;const b=this.add.rectangle(270,y,340,76,0x344b43).setStrokeStyle(2,0xd7bb72).setInteractive({useHandCursor:true});difficulty.add(b);difficulty.add(this.add.text(270,y,`LV.${i+1}  ${name}`,{fontSize:"26px",color:"#ffffff"}).setOrigin(.5));b.on("pointerup",()=>{difficulty.destroy();openDeck(i+1);});});
      const back=this.add.text(32,55,"←",{fontSize:"36px",color:"#f1e8cf"}).setInteractive({useHandCursor:true});difficulty.add(back);back.on("pointerup",()=>difficulty.destroy());
    };
    createStartScreen(this,openDifficulty);
    const tutorial=this.add.rectangle(270,750,260,60,0x344b43).setStrokeStyle(2,0xd7bb72).setInteractive({useHandCursor:true});
    this.add.text(270,750,"튜토리얼",{fontSize:"25px",color:"#ffffff"}).setOrigin(.5);
    tutorial.on("pointerup",()=>this.scene.start("BattleScene",{tutorial:true,level:1}));
    const openDeck=(level:number)=>{
      const panel=this.add.container(0,0).setDepth(50);
      panel.add(this.add.rectangle(270,480,540,960,0x101f25,.98).setInteractive());

      const txt=(x:number,y:number,t:string,size=20)=>this.add.text(x,y,t,{fontSize:`${size}px`,color:'#f1e8cf',align:'center'}).setOrigin(.5);
      const title=txt(270,55,'전투 덱 구성',32);panel.add(title);
      const unitCount=txt(270,105,'캐릭터 0/6');panel.add(unitCount);
      const spellCount=txt(270,435,'병법 0/2');panel.add(spellCount);
      const start=this.add.rectangle(270,795,300,66,0x344b43).setInteractive({useHandCursor:true});panel.add(start);panel.add(txt(270,795,'전투 시작',26));
      const home=this.add.rectangle(270,875,300,66,0x344b43).setInteractive({useHandCursor:true});panel.add(home);panel.add(txt(270,875,'홈으로',26));home.on('pointerup',()=>panel.destroy());
      const refresh=()=>{unitCount.setText(`캐릭터 ${deck.length}/6`);spellCount.setText(`병법 ${chosen.length}/2`);start.setFillStyle(deck.length===6&&chosen.length===2?0x94733d:0x344b43);};
      characters.forEach((c,i)=>{const x=75+(i%4)*130,y=185+Math.floor(i/4)*130;const b=this.add.rectangle(x,y,118,112,0x344b43).setStrokeStyle(deck.includes(i)?3:1,deck.includes(i)?0xffd76a:0x6d8075).setInteractive({useHandCursor:true});panel.add(b);panel.add(txt(x,y-24,c.name,18));panel.add(txt(x,y,c.job,20));panel.add(txt(x,y+30,`${c.cost}엽전`,16));b.on('pointerup',()=>{const at=deck.indexOf(i);if(at>=0)deck.splice(at,1);else if(deck.length<6)deck.push(i);b.setStrokeStyle(deck.includes(i)?3:1,deck.includes(i)?0xffd76a:0x6d8075);refresh();});});
      (Object.keys(spells) as Spell[]).forEach((id,i)=>{const c=spells[id],x=75+(i%4)*130,y=515+Math.floor(i/4)*130;const b=this.add.rectangle(x,y,118,112,0x55432f).setStrokeStyle(chosen.includes(id)?3:1,chosen.includes(id)?0xffd76a:0x8a7653).setInteractive({useHandCursor:true});panel.add(b);panel.add(txt(x,y-24,c.name,22));panel.add(txt(x,y+3,`${c.cost}엽전`,16));panel.add(txt(x,y+30,c.desc,11));b.on('pointerup',()=>{const at=chosen.indexOf(id);if(at>=0)chosen.splice(at,1);else if(chosen.length<2)chosen.push(id);b.setStrokeStyle(chosen.includes(id)?3:1,chosen.includes(id)?0xffd76a:0x8a7653);refresh();});});
      refresh();
      start.on('pointerup',()=>{if(deck.length===6&&chosen.length===2)this.scene.start('BattleScene',{deck:[...deck],spells:[...chosen],level});});
    };
  }
}
