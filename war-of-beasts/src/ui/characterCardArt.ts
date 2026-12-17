import Phaser from 'phaser';
import deer from '../assets/deer-card.png';
import boar from '../assets/boar-card.png';
import owl from '../assets/owl-card.png';
import cat from '../assets/cat-card.png';
import bear from '../assets/bear-card.png';
import tiger from '../assets/tiger-card.png';
import rabbit from '../assets/rabbit-card.png';
import fox from '../assets/fox-card.png';
import { characters } from '../data/characters';
export function loadCardPortraits(scene:Phaser.Scene){for(const [key,url] of [['bear-card',bear],['tiger-card',tiger],['fox-card',fox],['rabbit-card',rabbit],['cat-card',cat],['owl-card',owl],['boar-card',boar],['deer-card',deer]])if(!scene.textures.exists(key))scene.load.image(key,url);}
export function paintCard(g:Phaser.GameObjects.Graphics,w:number,h:number,selected:boolean,alpha=1){g.clear();g.fillStyle(0x17191e).fillRoundedRect(0,0,w,h,10);g.fillStyle(0x25374c).fillRoundedRect(5,5,w-10,h-10,7);g.lineStyle(3,selected?0xffd45b:0xb9bec8,alpha).strokeRoundedRect(2,2,w-4,h-4,9);g.lineStyle(1,selected?0xfff0ad:0x626a76,alpha).strokeRoundedRect(6,6,w-12,h-12,6);}
export function cardContents(scene:Phaser.Scene,w:number,h:number,index:number){const c=characters[index],key=c.id+'-card';let art:Phaser.GameObjects.Image|Phaser.GameObjects.Text;if(scene.textures.exists(key)){art=scene.add.image(w/2,h/2,key);const scale=Math.min((w-14)/art.width,(h-12)/art.height);art.setScale(scale);if(c.id==='fox')art.x-=w*.10;}else art=scene.add.text(w/2,h/2,['🐻','🐯','🐰','🦊','🐱','🦉','🐗','🦌'][index],{fontSize:'65px'}).setOrigin(.5);return cardOverlay(scene,w,h,art,c.name,c.cost);}
export function cardOverlay(scene:Phaser.Scene,w:number,h:number,art:Phaser.GameObjects.Image|Phaser.GameObjects.Text,label:string,price:number){const coin=scene.add.graphics();coin.fillStyle(0x513311).fillCircle(w-18,18,15);coin.fillStyle(0xe9b746).fillCircle(w-18,18,13);coin.lineStyle(2,0xffe99b).strokeCircle(w-18,18,11);const cost=scene.add.text(w-18,18,String(price),{fontSize:'19px',fontStyle:'bold',color:'#49300f'}).setOrigin(.5);const nameBox=scene.add.graphics();nameBox.fillStyle(0x17191e,.82).fillRoundedRect(w*.19,h-33,w*.62,27,8);const name=scene.add.text(w/2,h-19,label,{fontFamily:'Malgun Gothic, 맑은 고딕, Arial, sans-serif',fontSize:'15.2px',fontStyle:'bold',color:'#ffffff',padding:{top:4,bottom:4},resolution:2}).setOrigin(.5);return {art,cost,objects:[art,nameBox,coin,cost,name]};}
