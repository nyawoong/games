import {paintCard,cardContents} from './characterCardArt';
import Phaser from 'phaser';
import { readHand } from './handPreference';
import { battleLayout, battleTheme as theme } from '../config/battleLayout';
import { characters } from '../data/characters';
import { Element, elementInfo } from '../data/evolution';
import { label } from './battlePrimitives';

/** 카드 선택만 관리하는 UI. 소환이나 게임 자원에는 영향을 주지 않습니다. */
export class CharacterCardTray {

  private locked = false;
  private evolutionUnlocked = false;
  private canEvolve(i:number){return this.evolutionUnlocked && !this.evolved.has(i) && this.coins>=3;}
  setEvolutionUnlocked(value:boolean){if(this.evolutionUnlocked===value)return;this.evolutionUnlocked=value;this.cancel();this.clearSelection();}
  private costs: number[] = characters.map(c=>c.cost);
  private evolutionLabels: Phaser.GameObjects.Text[] = [];
  private costLabels: Phaser.GameObjects.Text[] = [];
  private evolved = new Set<number>();
  setLocked(value:boolean){this.locked=value;this.cancel();this.clearSelection();}
  setEvolution(index:number, element:Element, remaining:number){
    this.evolved.add(index);
    this.evolutionLabels[index].setText(remaining>0?`${remaining}초`:elementInfo[element].name).setColor('#'+elementInfo[element].color.toString(16));
    this.costs[index]=characters[index].cost;
    this.costLabels[index].setText(String(this.costs[index]));if(this.selected===index&&this.costs[index]>this.coins)this.selected=-1;this.refresh();
  }
  private nextPreview?: Phaser.GameObjects.Container;
  private nextIndex = -2;
  private selected = -1;
  private gesture?: { id: number; x: number; y: number; mode: "pending" | "ignored" | "deploy"; index: number };
  private readonly content: Phaser.GameObjects.Container;
  private readonly groups: Phaser.GameObjects.GameObject[][] = [];
  private coins = 5;
  private readonly frames: Phaser.GameObjects.Graphics[] = [];
  private readonly area = battleLayout.cards;
  private readonly cardWidth = (this.area.width - this.area.gap * (this.area.visible - 1)) / this.area.visible;
  private spellGroups: Phaser.GameObjects.Container[] = [];
  private revealed=false;
  private spellIndex=-1;
  private spellBlocked=false;
  private rings: Phaser.GameObjects.Graphics[] = [];
  private cooldown = 0;
  private spellArt: Phaser.GameObjects.Graphics[] = [];
  private spellTimers: Phaser.GameObjects.Text[] = [];
  get tutorialSpellX(){return this.spellGroups[0]?.x??488;}
  get selectedSpell(){return this.spellIndex;}
  private indexAt(slot:number){return this.deck[slot]??-1;}
  reveal(){this.revealed=true;this.spellGroups.forEach(g=>g.setVisible(true));}
  rotate(index:number){const at=this.deck.indexOf(index);if(at<0)return;this.deck.splice(at,1);this.deck.push(index);this.clearSelection();this.layoutCards();this.updateNextPreview();}
  private layoutCards(){this.groups.forEach((group,i)=>{const slot=this.deck.indexOf(i);const x=Math.max(0,slot)*(this.cardWidth+this.area.gap);const delta=x-this.frames[i].x;group.forEach(o=>{const v=o as Phaser.GameObjects.Rectangle;v.x+=delta;v.setVisible(slot>=0&&slot<this.area.visible);});});}
  private updateNextPreview(){
    const index=this.indexAt(this.area.visible);
    if(index===this.nextIndex)return;
    this.nextIndex=index;
    this.nextPreview?.destroy(true);
    this.nextPreview=undefined;
    if(index<0)return;
    const scene=this.content.scene;
    const scale=38/this.area.height;
    const right=this.area.x+this.area.width;
    const y=this.area.y-39;
    const group=scene.add.container(right-this.cardWidth*scale,y).setDepth(19);
    const frame=scene.add.graphics();
    paintCard(frame,this.cardWidth,this.area.height,false);
    const contents=cardContents(scene,this.cardWidth,this.area.height,index);
    group.add([frame,...contents.objects]);
    group.setScale(scale);
    this.nextPreview=group;
  }
  setSpellBlocked(v:boolean){this.spellBlocked=v;if(v)this.spellIndex=-1;this.refresh();}
  setCooldown(f:number){this.cooldown=Phaser.Math.Clamp(f,0,1);this.setSpellBlocked(f>0);}
  spellHit(p:Phaser.Input.Pointer){return this.revealed?this.spellGroups.findIndex(g=>Math.hypot(p.x-g.x,p.y-g.y)<=32):-1;}

  constructor(scene: Phaser.Scene, private readonly deploy?: { preview: (p: Phaser.Input.Pointer, c: typeof characters[number]) => void; drop: (p: Phaser.Input.Pointer, c: typeof characters[number]) => void; cancel: () => void; evolve: (index:number)=>void; spell: (index:number,p?:Phaser.Input.Pointer)=>void; spellPreview:(index:number,p:Phaser.Input.Pointer)=>void }, private readonly deck:number[]=characters.map((_,i)=>i), private readonly spellCards:{name:string;cost:number;icon:string}[]=[]) {
    const a = this.area;
    this.content = scene.add.container(a.x, a.y).setDepth(15);
    const shimmer=()=>this.refresh(scene.time.now);
    scene.events.on(Phaser.Scenes.Events.UPDATE,shimmer);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>scene.events.off(Phaser.Scenes.Events.UPDATE,shimmer));
    characters.forEach((_character, index) => {
      const slot=this.deck.indexOf(index);
      const x = Math.max(0,slot) * (this.cardWidth + a.gap);
      const frame=scene.add.graphics().setPosition(x,0);paintCard(frame,this.cardWidth,a.height,false);this.frames.push(frame);
      const contents=cardContents(scene,this.cardWidth,a.height,index);
      const evolution=label(scene,17,15,'',12,'#f3ce55');
      this.evolutionLabels.push(evolution);this.costLabels.push(contents.cost);
      const group=[frame,...contents.objects,evolution];
      group.slice(1).forEach(o=>{o.x+=x;});
      this.groups.push(group);
      this.content.add(group);
      if(slot<0||slot>=a.visible)group.forEach(o=>o.setVisible(false));
    });
    label(scene,a.x+a.width-48,a.y-20,'다음',15).setOrigin(1,.5).setDepth(19);
    this.updateNextPreview();
    this.spellCards.forEach((spell,i)=>{const x=readHand()==='left'?52:488;const group=scene.add.container(x,550+i*82).setDepth(12);group.add(scene.add.circle(0,0,30,0x263b36).setStrokeStyle(2,theme.gold));const art=scene.add.graphics().setPosition(0,-5);drawSpellIcon(art,spell.icon);group.add(art);this.spellArt.push(art);group.add(label(scene,0,18,String(spell.cost),13,'#d7bb72'));const ring=scene.add.graphics();group.add(ring);this.rings.push(ring);const timer=label(scene,0,18,'',13,'#ffffff');group.add(timer);this.spellTimers.push(timer);group.setVisible(false);this.spellGroups.push(group);});
    scene.input.on('pointerdown', this.down, this);
    scene.input.on('pointermove', this.move, this);
    scene.input.on('pointerup', this.up, this);
    scene.input.on('pointerupoutside', this.cancel, this);
    scene.game.events.on(Phaser.Core.Events.BLUR, this.cancel, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      scene.input.off('pointerdown', this.down, this);
      scene.input.off('pointermove', this.move, this);
      scene.input.off('pointerup', this.up, this);
      scene.input.off('pointerupoutside', this.cancel, this);
      scene.game.events.off(Phaser.Core.Events.BLUR, this.cancel, this);
    });
  }

  get selection() { return characters[this.selected]; }
  clearSelection(): void { this.selected = -1; this.spellIndex=-1; this.refresh(); }
  setCoins(value: number): void {
    this.coins = value;
    if (this.selection && (this.costs[this.selected] > value || this.canEvolve(this.selected))) this.selected = -1;
    this.refresh();
  }
  private refresh(now=this.content.scene.time.now): void {
    this.spellGroups.forEach((g,i)=>{g.setVisible(this.revealed).setAlpha(1);this.spellArt[i].setAlpha(this.locked||this.spellBlocked||this.coins<this.spellCards[i].cost?.5:1);(g.list[0] as Phaser.GameObjects.Arc).setStrokeStyle(this.spellIndex===i?4:2,theme.gold);(g.list[2] as Phaser.GameObjects.Text).setVisible(this.cooldown===0);this.spellTimers[i].setText(this.cooldown>0?`${Math.ceil(this.cooldown*20)}s`:'');const r=this.rings[i];r.clear();r.lineStyle(4,0x53605b).strokeCircle(0,0,34);r.lineStyle(4,0xf5d77b);r.beginPath();r.arc(0,0,34,-Math.PI/2,-Math.PI/2+Math.PI*2*(1-this.cooldown));r.strokePath();});
    this.frames.forEach((frame,i)=>{const ready=this.canEvolve(i);paintCard(frame,this.cardWidth,this.area.height,!ready&&i===this.selected);if(ready){frame.clear();frame.fillStyle(0x25374c).fillRoundedRect(0,0,this.cardWidth,this.area.height,9);drawEnergy(frame,this.cardWidth,this.area.height,now);}else if(i===this.selected)drawSweep(frame,this.cardWidth,this.area.height,now);});
    this.groups.forEach((group, i) => group.forEach(obj => {
      (obj as Phaser.GameObjects.Rectangle | Phaser.GameObjects.Graphics | Phaser.GameObjects.Text).setAlpha(this.canEvolve(i) || this.costs[i] <= this.coins ? 1 : 0.5);
    }));
  }
  private inside(p: Phaser.Input.Pointer): boolean {
    const a = this.area;
    return p.x >= a.x && p.x <= a.x + a.width && p.y >= a.y && p.y <= a.y + a.height;
  }

  private down(p: Phaser.Input.Pointer): void {
    if(this.locked||this.gesture||!p.leftButtonDown())return;
    const si=this.spellHit(p);
    if(si>=0){this.clearSelection();if(!this.spellBlocked&&this.coins>=this.spellCards[si].cost){this.spellIndex=si;this.deploy?.spell(si);this.refresh();}return;}
    if(!this.inside(p))return;
    const local=p.x-this.area.x,slot=Math.floor(local/(this.cardWidth+this.area.gap));
    const index=local%(this.cardWidth+this.area.gap)<=this.cardWidth?this.indexAt(slot):-1;
    this.gesture={id:p.id,x:p.x,y:p.y,mode:'pending',index};
  }
  private move(p: Phaser.Input.Pointer): void {
    const g=this.gesture;if(!g||p.id!==g.id)return;if(!p.isDown){this.cancel();return;}
    const dx=p.x-g.x,dy=p.y-g.y,c=characters[g.index];
    if(g.mode==='pending'&&Math.hypot(dx,dy)>this.area.dragThreshold){
      if(dy<0&&-dy>Math.abs(dx)&&c&&this.canEvolve(g.index)){this.cancel();this.clearSelection();this.deploy?.evolve(g.index);return;}
      if(dy<0&&-dy>Math.abs(dx)&&c&&this.costs[g.index]<=this.coins){g.mode='deploy';this.spellIndex=-1;this.selected=g.index;this.refresh();}else g.mode='ignored';
    }
    if(g.mode==='deploy')this.deploy?.preview(p,c);
  }
  private up(p: Phaser.Input.Pointer): void {
    const g=this.gesture;if(!g||p.id!==g.id)return;
    if(g.mode==='deploy'){this.deploy?.drop(p,characters[g.index]);this.clearSelection();this.cancel();return;}
    if(g.mode==='pending'&&this.inside(p)&&Math.hypot(p.x-g.x,p.y-g.y)<=this.area.dragThreshold&&g.index>=0){
      if(this.canEvolve(g.index)){this.cancel();this.clearSelection();this.deploy?.evolve(g.index);return;}
      if(this.costs[g.index]<=this.coins){this.spellIndex=-1;this.selected=this.selected===g.index?-1:g.index;this.refresh();}
    }this.cancel();
  }

  private cancel(): void { if(this.gesture?.mode==="deploy"){this.deploy?.cancel();this.clearSelection();} this.gesture = undefined; }
}

/** Compact vector pictograms, independent of device fonts. */
function drawSpellIcon(g:Phaser.GameObjects.Graphics,id:string):void {
  switch(id){
    case 'fire': g.fillStyle(0xe65d36).fillTriangle(-15,8,2,-19,15,8).fillEllipse(0,6,30,22);g.fillStyle(0xffcf65).fillTriangle(-7,10,3,-5,8,10).fillEllipse(0,10,15,10);break;
    case 'fog': g.fillStyle(0xb8d4dd).fillCircle(-10,-3,8).fillCircle(0,-9,11).fillCircle(10,-3,8).fillRoundedRect(-18,-3,36,10,5);g.lineStyle(3,0x83aab7).lineBetween(-14,12,12,12);break;
    case 'march': g.lineStyle(5,0xe9ce83).lineBetween(-14,-7,5,-7).lineBetween(-14,8,5,8);g.fillStyle(0xe9ce83).fillTriangle(2,-17,17,-7,2,3).fillTriangle(2,-2,17,8,2,18);break;
    case 'wall': g.fillStyle(0xd6b77b).fillRoundedRect(-15,-16,30,22,5).fillTriangle(-15,3,15,3,0,19);g.lineStyle(3,0x746345).lineBetween(0,-11,0,10).lineBetween(-9,-2,9,-2);break;
    case 'arrows': for(const x of [-10,0,10]){g.lineStyle(2,0xe5c38b).lineBetween(x-5,-14,x+5,8);g.fillStyle(0xe5c38b).fillTriangle(x,5,x+10,2,x+7,15);}break;
    case 'lightning': g.fillStyle(0xffdf65).fillTriangle(-3,-19,13,-19,-7,5).fillTriangle(-7,0,11,0,-9,19);break;
    case 'rocks': g.fillStyle(0x999b9b).fillCircle(-7,5,11).fillCircle(8,-6,10);g.lineStyle(3,0xd1c8b5).lineBetween(-12,0,-4,-5).lineBetween(3,-10,10,-13);break;
    case 'heal': g.fillStyle(0xffdc63).fillRoundedRect(-5,-17,10,34,3).fillRoundedRect(-17,-5,34,10,3);break;
  }
}

// Animated hand-drawn energy tongues; no external game sprites.
function drawEnergy(g:Phaser.GameObjects.Graphics,w:number,h:number,t:number){
  // Layered, animated flame tongues replace the metallic border on all four edges.
  const phase=t/1000;
  const flame=(x:number,y:number,nx:number,ny:number,j:number)=>{
    const q=.5+.5*Math.sin(phase*15+j*2.37), r=.5+.5*Math.sin(phase*23+j*1.71);
    const reach=5+q*8, drift=3+r*5, tx=-ny,ty=nx;
    for(const [color,k] of [[0xc42c12,1],[0xff6514,.78],[0xffc62c,.49],[0xfff3b0,.22]]){
      const pt=(u:number,v:number)=>new Phaser.Math.Vector2(x+tx*u+nx*v,y+ty*u+ny*v);
      g.fillStyle(color,.96).fillPoints([pt(-5, -2),pt(-4,reach*k*.45),pt(drift-5,reach*k),pt(drift,reach*k*.48),pt(5,reach*k*.65),pt(6,-2)],true);
    }
  };
  for(let j=0;j<Math.ceil(w/8);j++){const x=4+j*(w-8)/Math.max(1,Math.ceil(w/8)-1);flame(x,3,0,-1,j);flame(x,h-3,0,1,j+40);}
  for(let j=0;j<Math.ceil(h/8);j++){const y=5+j*(h-10)/Math.max(1,Math.ceil(h/8)-1);flame(3,y,-1,0,j+80);flame(w-3,y,1,0,j+120);}
}
export function drawSweep(g:Phaser.GameObjects.Graphics,w:number,h:number,t:number){
  const a=4,b=w-4,c=h-4,p=2*(b-a+c-a);
  const point=(d:number)=>{d=(d+p)%p;if(d<b-a)return [a+d,a];d-=b-a;if(d<c-a)return [b,a+d];d-=c-a;if(d<b-a)return [b-d,c];return [a,c-(d-(b-a))];};
  for(let j=0;j<24;j++){const d=(t/1800%1)*p-j*2;const [x,y]=point(d),[xx,yy]=point(d-2);g.lineStyle(4,0xfff4c2,1-j/24).lineBetween(x,y,xx,yy);}
}
