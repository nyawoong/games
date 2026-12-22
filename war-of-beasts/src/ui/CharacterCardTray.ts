import {paintCard,cardContents,cardOverlay} from './characterCardArt';
import Phaser from 'phaser';
import { battleLayout } from '../config/battleLayout';
import { characters } from '../data/characters';
import { Element, elementInfo, evolutionCost } from '../data/evolution';
import { label } from './battlePrimitives';

/** 카드 선택만 관리하는 UI. 소환이나 게임 자원에는 영향을 주지 않습니다. */
export class CharacterCardTray {

  private locked = false;
  private evolutionUnlocked = false;
  private evolutionReady(i:number){return i>=0 && i<8 && this.evolutionUnlocked && !this.evolved.has(i);}
  private canEvolve(i:number){return this.evolutionReady(i) && this.coins>=evolutionCost;}
  private evolutionButtons: Phaser.GameObjects.Container[]=[];
  private hitEvolution(p:Phaser.Input.Pointer,index:number){const slot=this.deck.indexOf(index);return this.evolutionReady(index)&&slot>=0&&slot<this.area.visible&&Math.hypot(p.x-(this.area.x+slot*(this.cardWidth+this.area.gap)+24),p.y-(this.area.y+24))<=22;}
  setEvolutionUnlocked(value:boolean){if(this.evolutionUnlocked===value)return;this.evolutionUnlocked=value;this.refresh();}
  private costs: number[] = characters.map(c=>c.cost);
  private evolutionLabels: Phaser.GameObjects.Text[] = [];
  private costLabels: Phaser.GameObjects.Text[] = [];
  private evolved = new Set<number>();
  private evolutionDisplay = new Map<number,string>();
  setLocked(value:boolean){this.locked=value;this.cancel();this.clearSelection();}
  setEvolution(index:number, element:Element, remaining:number){
    const display=remaining>0?`${remaining}초`:elementInfo[element].name;
    if(this.evolutionDisplay.get(index)===display)return;
    this.evolutionDisplay.set(index,display);
    this.evolved.add(index);
    this.evolutionLabels[index].setText(display).setColor('#'+elementInfo[element].color.toString(16));
    this.costs[index]=characters[index].cost;
    this.costLabels[index].setText(String(this.costs[index]));if(this.selected===index&&this.costs[index]>this.coins)this.selected=-1;this.refresh();
  }
  private nextPreview?: Phaser.GameObjects.Container;
  private nextIndex = -2;
  private selected = -1;
  private gesture?: { id: number; x: number; y: number; mode: "pending" | "ignored" | "deploy" | "evolve"; index: number };
  private readonly content: Phaser.GameObjects.Container;
  private readonly groups: Phaser.GameObjects.GameObject[][] = [];
  private coins = 5;
  private readonly frames: Phaser.GameObjects.Graphics[] = [];
  private readonly area = battleLayout.cards;
  private readonly cardWidth = (this.area.width - this.area.gap * (this.area.visible - 1)) / this.area.visible;
  private spellIndex=-1;
  private chargeArt: {gray:Phaser.GameObjects.Image;color:Phaser.GameObjects.Image;line:Phaser.GameObjects.Graphics;ratio:number;readyAt:number;ready:boolean}[]=[];
  get tutorialSpellX(){return 488;}
  get selectedSpell(){return this.spellIndex;}
  private indexAt(slot:number){return this.deck[slot]??-1;}
  reveal(){}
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
    const contents=this.contents(scene,index);
    group.add([frame,...contents.objects]);
    group.setScale(scale);
    this.nextPreview=group;
  }
  spellHit(_p:Phaser.Input.Pointer){return -1;}

  constructor(scene: Phaser.Scene, private readonly deploy?: { preview: (p: Phaser.Input.Pointer, c: typeof characters[number]) => void; drop: (p: Phaser.Input.Pointer, c: typeof characters[number]) => boolean; cancel: () => void; evolve: (index:number)=>void; spell: (index:number,p?:Phaser.Input.Pointer)=>void; spellPreview:(index:number,p:Phaser.Input.Pointer)=>void }, private readonly deck:number[]=characters.map((_,i)=>i), private readonly spellCards:{name:string;cost:number;icon:string}[]=[]) {
    const a = this.area;
    this.content = scene.add.container(a.x, a.y).setDepth(15);
    const shimmer=()=>this.refresh(scene.time.now);
    scene.events.on(Phaser.Scenes.Events.UPDATE,shimmer);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>scene.events.off(Phaser.Scenes.Events.UPDATE,shimmer));
    this.costs.push(...spellCards.map(s=>s.cost));
    Array.from({length:8+spellCards.length}).forEach((_, index) => {
      const slot=this.deck.indexOf(index);
      const x = Math.max(0,slot) * (this.cardWidth + a.gap);
      const frame=scene.add.graphics().setPosition(x,0);paintCard(frame,this.cardWidth,a.height,false);this.frames.push(frame);
      const contents=this.contents(scene,index);
      const evolution=label(scene,17,15,'',12,'#f3ce55');
      this.evolutionLabels.push(evolution);this.costLabels.push(contents.cost);
      const art=contents.art;
      const source=art instanceof Phaser.GameObjects.Text?art.canvas:art.texture.getSourceImage() as HTMLImageElement;
      const key=`charge-art-${index}`;
      const grayKey=`charge-gray-${index}`;
      for(const [k,gray] of [[key,false],[grayKey,true]] as const){
        if(!scene.textures.exists(k)){
          const tex=scene.textures.createCanvas(k,source.width,source.height)!;
          const ctx=tex.getContext();ctx.drawImage(source,0,0);
          if(gray){const pixels=ctx.getImageData(0,0,source.width,source.height);for(let j=0;j<pixels.data.length;j+=4){const v=Math.round(.299*pixels.data[j]+.587*pixels.data[j+1]+.114*pixels.data[j+2]);pixels.data[j]=pixels.data[j+1]=pixels.data[j+2]=v;}ctx.putImageData(pixels,0,0);}tex.refresh();
        }
      }
      const make=(k:string)=>scene.add.image(art.x,art.y,k).setOrigin(art.originX,art.originY).setDisplaySize(art.displayWidth,art.displayHeight);
      const gray=make(grayKey).setTint(0x8c8c8c),color=make(key);art.destroy();
      const line=scene.add.graphics();
      this.chargeArt.push({gray,color,line,ratio:Math.min(1,this.coins/this.costs[index]),readyAt:-1000,ready:this.coins>=this.costs[index]});
      const button=scene.add.container(24,24);
      const badge=scene.add.graphics();badge.fillStyle(0x352219).fillCircle(0,0,20).lineStyle(2,0xffd76a).strokeCircle(0,0,20);
      badge.fillStyle(0xffdf83).fillTriangle(-10,0,0,-12,10,0).fillRect(-4,0,8,11);
      button.add(badge);this.evolutionButtons.push(button);
      const group=[frame,gray,color,line,...contents.objects.slice(1),evolution,button];
      group.slice(1).forEach(o=>{o.x+=x;});
      this.groups.push(group);
      this.content.add(group);
      if(slot<0||slot>=a.visible)group.forEach(o=>o.setVisible(false));
      button.setVisible(false);
    });
    label(scene,a.x+a.width-48,a.y-20,'다음',15).setOrigin(1,.5).setDepth(19);
    this.updateNextPreview();
    scene.input.on('pointerdown', this.down, this);
    scene.input.on('pointermove', this.move, this);
    scene.input.on('pointerup', this.up, this);
    scene.input.on('pointerupoutside', this.cancel, this);
    scene.game.events.on(Phaser.Core.Events.BLUR, this.cancel, this);
    scene.events.on(Phaser.Scenes.Events.PAUSE, this.cancel, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      scene.input.off('pointerdown', this.down, this);
      scene.input.off('pointermove', this.move, this);
      scene.input.off('pointerup', this.up, this);
      scene.input.off('pointerupoutside', this.cancel, this);
      scene.game.events.off(Phaser.Core.Events.BLUR, this.cancel, this);
      scene.events.off(Phaser.Scenes.Events.PAUSE, this.cancel, this);
    });
  }

  private contents(scene:Phaser.Scene,index:number){
    if(index<8)return cardContents(scene,this.cardWidth,this.area.height,index);
    const sp=this.spellCards[index-8];const art=['fire','fog','march','wall','arrows','lightning','rocks','heal'].includes(sp.icon)?scene.add.image(this.cardWidth/2,this.area.height/2,sp.icon+'-card').setScale(Math.min((this.cardWidth-12)/scene.textures.get(sp.icon+'-card').getSourceImage().width,(this.area.height-12)/scene.textures.get(sp.icon+'-card').getSourceImage().height)):scene.add.text(this.cardWidth/2,this.area.height/2-8,({fire:'🔥',fog:'🌫️',march:'🐎',wall:'🛡️',arrows:'🏹',lightning:'⚡',rocks:'🪨',heal:'💚'} as Record<string,string>)[sp.icon],{fontSize:'54px'}).setOrigin(.5);
    return cardOverlay(scene,this.cardWidth,this.area.height,art,sp.name,sp.cost);
  }
  get selection() { return characters[this.selected]; }
  clearSelection(): void { this.selected = -1; this.spellIndex=-1; this.refresh(); }
  setCoins(value: number): void {
    this.coins = value;
    if (this.selection && (this.costs[this.selected] > value)) this.selected = -1;
    if(this.spellIndex>=0&&this.costs[this.spellIndex+8]>value)this.spellIndex=-1;
    this.refresh();
  }
  private refresh(now=this.content.scene.time.now): void {
    this.frames.forEach((frame,i)=>{
      const slot=this.deck.indexOf(i);if(slot<0||slot>=this.area.visible)return;
      const art=this.chargeArt[i],target=Math.min(1,this.coins/this.costs[i]),ready=target>=1;
      if(ready&&!art.ready)art.readyAt=now;art.ready=ready;
      art.ratio=Math.abs(target-art.ratio)<.002?target:art.ratio+(target-art.ratio)*.35;
      const selected=i===this.selected||this.spellIndex>=0&&i===this.spellIndex+8;
      const evolve=this.evolutionReady(i),w=this.cardWidth,h=this.area.height;
      this.evolutionButtons[i].setVisible(evolve&&!this.locked).setAlpha(this.canEvolve(i)?1:.5);
      paintCard(frame,w,h,ready||selected);
      if(art.ratio<1){frame.fillStyle(0x343638).fillRect(7,7,w-14,Math.max(0,(h-14)*(1-art.ratio)));}
      const cut=h*(1-art.ratio),top=art.color.y-art.color.displayHeight*art.color.originY;
      const fraction=Phaser.Math.Clamp((cut-top)/art.color.displayHeight,0,1);
      art.color.setCrop(0,Math.floor(art.color.height*fraction),art.color.width,Math.ceil(art.color.height*(1-fraction)));
      art.color.setAlpha(fraction>=1?0:1);
      art.line.clear();
      if(art.ratio>0&&art.ratio<1){const y=Phaser.Math.Clamp(cut,7,h-7);art.line.lineStyle(1,0xffffff,.5).lineBetween(7,y,w-7,y);}
      if(evolve)drawEnergy(frame,w,h,now);
      if(selected||ready&&now-art.readyAt<450)drawSweep(frame,w,h,now);
    });
  }

  private inside(p: Phaser.Input.Pointer): boolean {
    const a = this.area;
    return p.x >= a.x && p.x <= a.x + a.width && p.y >= a.y && p.y <= a.y + a.height;
  }

  private down(p: Phaser.Input.Pointer): void {
    if(this.locked||this.gesture||!p.leftButtonDown())return;
    if(!this.inside(p))return;
    const local=p.x-this.area.x,slot=Math.floor(local/(this.cardWidth+this.area.gap));
    const index=slot>=0&&slot<this.area.visible&&local%(this.cardWidth+this.area.gap)<=this.cardWidth?this.indexAt(slot):-1;
    if(index<0)return;
    this.gesture={id:p.id,x:p.x,y:p.y,mode:this.hitEvolution(p,index)?'evolve':'pending',index};
  }
  private move(p: Phaser.Input.Pointer): void {
    const g=this.gesture;if(!g||p.id!==g.id)return;if(!p.isDown){this.cancel();return;}
    const dx=p.x-g.x,dy=p.y-g.y,c=characters[g.index];
    if(g.mode==='evolve'&&Math.hypot(dx,dy)>24){g.mode='ignored';return;}
    if(g.mode==='pending'&&Math.hypot(dx,dy)>24){
      if(dy<0&&-dy>Math.abs(dx)&&c&&this.costs[g.index]<=this.coins){g.mode='deploy';this.spellIndex=-1;this.selected=g.index;this.refresh();}else g.mode='ignored';
    }
    if(g.mode==='deploy')this.deploy?.preview(p,c);
  }
  private up(p: Phaser.Input.Pointer): void {
    const g=this.gesture;if(!g||p.id!==g.id)return;
    if(g.mode==='evolve'){this.gesture=undefined;if(Math.hypot(p.x-g.x,p.y-g.y)<=24&&this.hitEvolution(p,g.index)&&this.canEvolve(g.index))this.deploy?.evolve(g.index);return;}
    if(g.mode==='deploy'){this.gesture=undefined;this.deploy?.drop(p,characters[g.index]);this.deploy?.cancel();return;}
    if(g.mode==='pending'&&this.inside(p)&&Math.hypot(p.x-g.x,p.y-g.y)<=24&&g.index>=0){
      if(g.index>=8){const i=g.index-8,was=this.spellIndex===i;this.clearSelection();if(!was&&this.coins>=this.costs[g.index]){this.spellIndex=i;this.deploy?.spell(i);this.refresh();}this.cancel();return;}
      if(this.costs[g.index]<=this.coins){this.spellIndex=-1;this.selected=this.selected===g.index?-1:g.index;this.refresh();}
    }this.cancel();
  }

  private cancel(): void { if(this.gesture?.mode==="deploy"){this.deploy?.cancel();this.clearSelection();} this.gesture = undefined; }
}

/** Compact vector pictograms, independent of device fonts. */
export function drawSpellIcon(g:Phaser.GameObjects.Graphics,id:string):void {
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
