import Phaser from 'phaser';
import { battleLayout, battleTheme as theme } from '../config/battleLayout';
import { characters } from '../data/characters';
import { Element, elementInfo } from '../data/evolution';
import { label } from './battlePrimitives';

/** 카드 선택만 관리하는 UI. 소환이나 게임 자원에는 영향을 주지 않습니다. */
export class CharacterCardTray {
  private offset = 0;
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
    this.costs[index]=characters[index].cost+(remaining<=0?1:0);
    this.costLabels[index].setText(`${this.costs[index]}엽전`);if(this.selected===index&&this.costs[index]>this.coins)this.selected=-1;this.refresh();
  }
  private selected = -1;
  private gesture?: { id: number; x: number; y: number; offset: number; mode: "pending" | "scroll" | "deploy"; index: number };
  private readonly content: Phaser.GameObjects.Container;
  private readonly groups: Phaser.GameObjects.GameObject[][] = [];
  private coins = 5;
  private readonly frames: Phaser.GameObjects.Rectangle[] = [];
  private readonly area = battleLayout.cards;
  private readonly cardWidth = (this.area.width - this.area.gap * (this.area.visible - 1)) / this.area.visible;
  private spellGroups: Phaser.GameObjects.Container[] = [];
  private revealed=false;
  private spellIndex=-1;
  private spellBlocked=false;
  private get maxOffset(){return Math.max(1,(this.deck.length+(this.revealed?2:0))*(this.cardWidth+this.area.gap)-this.area.gap-this.area.width);}
  get selectedSpell(){return this.spellIndex;}
  private indexAt(slot:number){return this.deck[slot-(this.revealed?2:0)]??-1;}
  reveal(){if(this.revealed)return;this.cancel();this.clearSelection();this.revealed=true;this.offset=0;this.content.x=this.area.x;this.groups.forEach(g=>g.forEach(o=>{const v=o as Phaser.GameObjects.Rectangle;v.x+=2*(this.cardWidth+this.area.gap);}));this.spellGroups.forEach(g=>g.setVisible(true));this.updateThumb();}
  private updateThumb(){this.thumb.width=this.area.width*this.area.width/(this.area.width+this.maxOffset);this.thumb.x=this.area.x+this.offset/this.maxOffset*(this.area.width-this.thumb.width);}
  setSpellBlocked(v:boolean){this.spellBlocked=v;if(v)this.spellIndex=-1;this.refresh();}
  private spellAt(slot:number){return this.revealed&&slot>=0&&slot<2?slot:-1;}

  private readonly thumb: Phaser.GameObjects.Rectangle;

  constructor(scene: Phaser.Scene, private readonly deploy?: { preview: (p: Phaser.Input.Pointer, c: typeof characters[number]) => void; drop: (p: Phaser.Input.Pointer, c: typeof characters[number]) => void; cancel: () => void; evolve: (index:number)=>void; spell: (index:number,p?:Phaser.Input.Pointer)=>void; spellPreview:(index:number,p:Phaser.Input.Pointer)=>void }, private readonly deck:number[]=characters.map((_,i)=>i), private readonly spellCards:{name:string;cost:number;icon:string}[]=[]) {
    const a = this.area;
    this.content = scene.add.container(a.x, a.y);
    const shimmer=()=>this.refresh(scene.time.now);
    scene.events.on(Phaser.Scenes.Events.UPDATE,shimmer);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>scene.events.off(Phaser.Scenes.Events.UPDATE,shimmer));
    characters.forEach((character, index) => {
      const slot=this.deck.indexOf(index);
      const x = Math.max(0,slot) * (this.cardWidth + a.gap);
      const frame = scene.add.rectangle(x, 0, this.cardWidth, a.height, theme.panel).setOrigin(0).setStrokeStyle(1, 0x4b6265);
      this.frames.push(frame);
      const figure = scene.add.graphics();
      figure.fillStyle(character.color).fillRoundedRect(x + this.cardWidth / 2 - 18, 38, 36, 26, 8);
      figure.fillCircle(x + this.cardWidth / 2, 30, 19);
      if (character.id === 'rabbit') {
        figure.fillEllipse(x + this.cardWidth / 2 - 9, 10, 10, 23);
        figure.fillEllipse(x + this.cardWidth / 2 + 9, 10, 10, 23);
      } else {
        figure.fillCircle(x + this.cardWidth / 2 - 15, 16, 8);
        figure.fillCircle(x + this.cardWidth / 2 + 15, 16, 8);
      }
      figure.fillStyle(0x203137).fillCircle(x + this.cardWidth / 2 - 6, 30, 2).fillCircle(x + this.cardWidth / 2 + 6, 30, 2);
      const evolution=label(scene,x+this.cardWidth-23,12,'',14,'#f3ce55');
      const cost=label(scene,x+this.cardWidth/2,124,`${character.cost}엽전`,16,'#d7bb72');
      this.evolutionLabels.push(evolution);this.costLabels.push(cost);
      const group = [frame, figure,evolution,
        label(scene, x + this.cardWidth / 2, 76, character.name, 14, '#a4b7b5'),
        label(scene, x + this.cardWidth / 2, 99, character.job, 20),
        cost];
      this.groups.push(group);
      this.content.add(group);
      if(slot<0)group.forEach(o=>(o as Phaser.GameObjects.Rectangle).setVisible(false));
    });
    this.spellCards.forEach((spell,i)=>{const x=i*(this.cardWidth+a.gap);const group=scene.add.container(x,0);group.add(scene.add.rectangle(0,0,this.cardWidth,a.height,0x62472e).setOrigin(0).setStrokeStyle(2,theme.gold));group.add(label(scene,this.cardWidth/2,40,spell.icon,34));group.add(label(scene,this.cardWidth/2,82,spell.name,20));group.add(label(scene,this.cardWidth/2,124,`${spell.cost}엽전`,16,'#d7bb72'));this.content.add(group);group.setVisible(false);this.spellGroups.push(group);});
    // Phaser 렌더러별 Container 마스크 차이를 피하도록 양끝을 불투명 패널로 가립니다.
    // 카드 입력도 inside()에서 같은 표시 영역으로 제한합니다.
    scene.add.rectangle(0, a.y - 3, a.x, a.height + 6, theme.background).setOrigin(0);
    scene.add.rectangle(a.x + a.width, a.y - 3, battleLayout.width - a.x - a.width, a.height + 6, theme.background).setOrigin(0);
    const thumbWidth = a.width * a.width / (a.width + this.maxOffset);
    scene.add.rectangle(a.x, a.scrollbarY, a.width, 3, 0x31464a).setOrigin(0, 0.5);
    this.thumb = scene.add.rectangle(a.x, a.scrollbarY, thumbWidth, 3, theme.gold).setOrigin(0, 0.5);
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
  private refresh(now=0): void {
    this.spellGroups.forEach((g,i)=>{g.setAlpha(this.spellBlocked||this.coins<this.spellCards[i].cost?.4:1);(g.list[0] as Phaser.GameObjects.Rectangle).setStrokeStyle(this.spellIndex===i?4:2,theme.gold);});
    this.frames.forEach((frame, i) => {const ready=this.canEvolve(i);frame.setStrokeStyle(ready?3:i===this.selected?3:1,ready?0xffd76a:i===this.selected?theme.gold:0x4b6265,ready?.65+.35*Math.sin(now/150):1);frame.setFillStyle(ready?0x66532f:theme.panel);});
    this.groups.forEach((group, i) => group.forEach(obj => {
      (obj as Phaser.GameObjects.Rectangle | Phaser.GameObjects.Graphics | Phaser.GameObjects.Text).setAlpha(this.canEvolve(i) || this.costs[i] <= this.coins ? 1 : 0.4);
    }));
  }
  private inside(p: Phaser.Input.Pointer): boolean {
    const a = this.area;
    return p.x >= a.x && p.x <= a.x + a.width && p.y >= a.y && p.y <= a.y + a.height;
  }

  private down(p: Phaser.Input.Pointer): void {
    if (this.locked || !this.inside(p) || this.gesture || !p.leftButtonDown()) return;
    const local = p.x - this.area.x + this.offset;
    const index = local % (this.cardWidth + this.area.gap) <= this.cardWidth ? Math.floor(local / (this.cardWidth + this.area.gap)) : -1;
    this.gesture = { id: p.id, x: p.x, y: p.y, offset: this.offset, mode: "pending", index };
  }

  private move(p: Phaser.Input.Pointer): void {
    const g = this.gesture;
    if (!g || p.id !== g.id) return;
    if (!p.isDown) { this.cancel(); return; }
    const dx=p.x-g.x, dy=p.y-g.y;
    if (g.mode === "pending" && Math.hypot(dx,dy)>this.area.dragThreshold) {
      const si=this.spellAt(g.index);const idx=this.indexAt(g.index);const c=characters[idx];
      if(dy<0&&-dy>Math.abs(dx)&&si>=0&&!this.spellBlocked&&this.coins>=this.spellCards[si].cost){g.mode="deploy";this.selected=-1;this.spellIndex=si;this.refresh();}else {
      if(dy<0 && -dy>Math.abs(dx) && c && this.canEvolve(idx)){this.cancel();this.clearSelection();this.deploy?.evolve(idx);return;}
      if(dy<0 && -dy>Math.abs(dx) && c && this.costs[idx]<=this.coins && this.deploy){g.mode="deploy";this.selected=idx;this.refresh();}
      else g.mode="scroll";}
    }
    if(g.mode==="deploy"){const si=this.spellAt(g.index);if(si>=0)this.deploy?.spellPreview(si,p);else this.deploy?.preview(p,characters[this.indexAt(g.index)]);return;}
    if (g.mode === "scroll") {
      this.offset = Phaser.Math.Clamp(g.offset - (p.x - g.x), 0, this.maxOffset);
      this.content.x = this.area.x - this.offset;
      this.thumb.x = this.area.x + this.offset / this.maxOffset * (this.area.width - this.thumb.width);
    }
  }

  private up(p: Phaser.Input.Pointer): void {
    const g = this.gesture;
    if (!g || p.id !== g.id) return;
    if(g.mode==="deploy"){const si=this.spellAt(g.index);if(si>=0)this.deploy?.spell(si,p);else this.deploy?.drop(p,characters[this.indexAt(g.index)]);this.clearSelection();this.cancel();return;}
    if (g.mode === "pending" && Math.hypot(p.x - g.x, p.y - g.y) <= this.area.dragThreshold && this.inside(p)) {
      const localX = p.x - this.area.x + this.offset;
      const slot = Math.floor(localX / (this.cardWidth + this.area.gap));
      if(localX % (this.cardWidth + this.area.gap)>this.cardWidth){this.cancel();return;}
      const si=this.spellAt(slot);if(si>=0){if(!this.spellBlocked&&this.coins>=this.spellCards[si].cost){this.selected=-1;this.spellIndex=si;this.deploy?.spell(si);this.refresh();}this.cancel();return;}
      const index=this.indexAt(slot);
      if (localX % (this.cardWidth + this.area.gap) <= this.cardWidth && index >=0 && index < characters.length) {
        if (this.canEvolve(index)) {this.cancel();this.clearSelection();this.deploy?.evolve(index);return;}
        if (this.costs[index] <= this.coins) {
          this.spellIndex=-1;this.selected = this.selected === index ? -1 : index;
          this.refresh();
        }
      }
    }
    this.cancel();
  }

  private cancel(): void { if(this.gesture?.mode==="deploy"){this.deploy?.cancel();this.clearSelection();} this.gesture = undefined; }
}
