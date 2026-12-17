import mainHeroes from '../../assets/main-heroes.webp';
import {drawSweep} from '../../ui/CharacterCardTray';
import {blurBehindModal} from '../../ui/modalBlur';
import detailScroll from '../../assets/detail-scroll.png';
import finalTitle from '../../assets/title-final.png';
import {pattern,menuButton as themedButton,menuFont,navy,panelNavy} from '../../ui/menuTheme';
import {loadCardPortraits,cardContents,cardOverlay} from '../../ui/characterCardArt';
import bearPortrait from '../../assets/bear-portrait.png';
import Phaser from 'phaser';
import {readHand,saveHand,Hand} from '../../ui/handPreference';
import { createStartScreen } from '../../ui/createStartScreen';
import { characters } from '../../data/characters';
import { spells, Spell, stats, speeds, roleCounters } from './BattleScene';
import { elements, elementInfo, evolutionSkills } from '../../data/evolution';
const animals=['🐻','🐯','🐰','🦊','🐱','🦉','🐗','🦌'];
const spellIcons:Record<Spell,string>={fire:'🔥',fog:'🌫️',march:'🐎',wall:'🛡️',arrows:'🏹',lightning:'⚡',rocks:'🪨',heal:'💚'};
const traits=['정면 피해 감소','연속 공격 강화','이동 둔화','범위 피해','은신 및 기습','부상 아군 치유','건물 전용 공격 · 강물 도약','공격속도 감소'];
export class StartScene extends Phaser.Scene {
  constructor(){super('StartScene');}
  preload():void {this.load.image("main-heroes",mainHeroes);this.load.image("detail-scroll",detailScroll);this.load.image("title-final",finalTitle);this.load.image("bear-portrait",bearPortrait);loadCardPortraits(this);}
  create():void {
    const deck:number[]=[];const chosen:Spell[]=[];
    let audio:AudioContext|undefined;let lastSound=-1;
    const sound=(kind:'tap'|'add'|'remove'|'ready'|'start')=>{try{
      audio??=new AudioContext();const c=audio;const play=()=>{if(c.state!=='running'||c.currentTime-lastSound<.045)return;lastSound=c.currentTime;
      const notes={tap:[650],add:[880,1320],remove:[330],ready:[180,280,440],start:[95,130,180]}[kind];
      notes.forEach((hz,i)=>{const t=c.currentTime+i*.075,d=kind==='start'?.23:.11,o=c.createOscillator(),g=c.createGain();o.type=kind==='start'||kind==='ready'?'triangle':'sine';o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(hz*.72,t+d);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.10,t+.008);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(c.destination);o.onended=()=>{o.disconnect();g.disconnect();};o.start(t);o.stop(t+d);});};if(c.state==='suspended')void c.resume().then(play).catch(()=>{});else play();}catch{/* optional audio */}};
    this.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>{if(audio)void audio.close().catch(()=>{});});
    const openDifficulty=()=>{
      const difficulty=this.add.container(0,0).setDepth(49);
      difficulty.add(this.add.rectangle(270,480,540,960,navy).setInteractive());
      difficulty.add(pattern(this,0,0,540,960));
      difficulty.add(this.add.text(270,130,"난이도 선택",{fontFamily:'궁서, Gungsuh, serif',fontSize:'34px',color:'#f1e8cf',padding:{top:8,bottom:8},resolution:2}).setOrigin(.5));
      ["입문","초급","중급","상급","고수"].forEach((name,i)=>{const y=240+i*110;const {g,hit}=themedButton(this,270,y,340,76,()=>{difficulty.destroy();openDeck(i+1);});difficulty.add([g,hit]);difficulty.add(this.add.text(270,y,`LV.${i+1}  ${name}`,{fontSize:"26px",color:"#ffffff"}).setOrigin(.5));});

    };
    createStartScreen(this,openDifficulty);
    const menuButton=(y:number,label:string,action:()=>void)=>{themedButton(this,270,y,300,66,action);this.add.text(270,y,label,{...menuFont,color:'#ede3cf'}).setOrigin(.5);};
    menuButton(616,'튜토리얼',()=>this.scene.start('BattleScene',{tutorial:true,level:1}));
    menuButton(702,'백수도감',()=>openCodex(false));
    let hand:Hand=readHand()??'right';
    const pill=this.add.graphics();pill.fillStyle(panelNavy).fillRoundedRect(125,804,290,64,32).lineStyle(1,0xd7bb72).strokeRoundedRect(125,804,290,64,32);
    const thumb=this.add.graphics();const labels=[this.add.text(197.5,836,'왼손',{...menuFont,fontSize:'18.4px'}).setOrigin(.5),this.add.text(342.5,836,'오른손',{...menuFont,fontSize:'18.4px'}).setOrigin(.5)];
    const refreshHand=()=>{thumb.clear().fillStyle(0xd7bb72).fillRoundedRect(hand==='left'?129:270,808,141,56,28);labels.forEach((l,i)=>l.setColor((i===0)===(hand==='left')?'#142c31':'#ffffff'));labels.forEach(l=>this.children.bringToTop(l));};
    (['left','right'] as Hand[]).forEach((v,i)=>{this.add.rectangle(197.5+i*145,836,145,64,0,0).setInteractive({useHandCursor:true}).on('pointerup',()=>{hand=v;saveHand(v);refreshHand();sound('tap');});});refreshHand();
    const openCodex=(isSpell:boolean)=>{
      const panel=this.add.container(0,0).setDepth(60);
      panel.add(this.add.rectangle(270,480,540,960,navy).setInteractive());panel.add(pattern(this,0,0,540,960));
      const text=(x:number,y:number,t:string,size=20)=>{const obj=this.add.text(x,y,t,{fontSize:`${size}px`,color:'#f1e8cf',wordWrap:{width:470},lineSpacing:8}).setOrigin(.5,0);panel.add(obj);return obj;};
      text(270,28,'백수도감',32);
      [false,true].forEach((spell,i)=>{const x=145+i*250;const active=spell===isSpell;const tab=this.add.rectangle(x,105,220,48,active?0xd7bb72:0x25374c).setStrokeStyle(1,0xd7bb72).setInteractive({useHandCursor:true});panel.add(tab);panel.add(this.add.text(x,105,spell?'병법':'장수',{...menuFont,fontSize:'22px',color:active?'#302719':'#ede3cf'}).setOrigin(.5));tab.on('pointerup',()=>{if(!active){panel.destroy();openCodex(spell);sound('tap');}});});
      const back=this.add.rectangle(270,885,300,66,0x25374c).setStrokeStyle(1,0xd7bb72).setInteractive({useHandCursor:true});panel.add(back);text(270,869,'홈으로',26);back.on('pointerup',()=>panel.destroy());
      const ids=Object.keys(spells) as Spell[];
      const detail=text(270,365,'',22);
      const show=(i:number)=>{if(isSpell){const id=ids[i],v=spells[id];detail.setText(`${v.name} · ${v.cost}엽전\n\n${v.desc}\n공유 쿨타임 ${v.cooldown/1000}초\n적용 대상: ${['fire','arrows','lightning','rocks'].includes(id)?'적군':'아군'}`);}else{const c=characters[i],v=stats[c.id];detail.setText(`${c.name} · ${c.job} · ${c.cost}엽전\n${traits[i]}\n체력 ${Math.round(v[0]*(c.id==='boar'?1:1.2))} / ${c.id==='owl'?'치유형':`공격 ${Math.round(v[1]*.8)}`}\n사거리 ${v[2]} / 간격 ${v[3]/1000}초 / 이동 ${speeds[c.id]}\n유리: ${roleCounters[c.id].map(id=>characters.find(a=>a.id===id)?.name).join(', ')||'없음'}\n불리: ${characters.filter(a=>roleCounters[a.id].includes(c.id)).map(a=>a.name).join(', ')||'없음'}\n\n${elements.map(e=>`${elementInfo[e].name}: ${evolutionSkills[c.id][e]}`).join('\n')}\n\n속성 상성: 물 → 불 → 자연 → 번개 → 물\n진법: 동일 속성의 서로 다른 3종 생존 시 발동`);}};
      for(let i=0;i<8;i++){const x=75+i%4*130,y=205+Math.floor(i/4)*95;const b=this.add.rectangle(x,y,118,88,0x25374c).setInteractive({useHandCursor:true});panel.add(b);if(!isSpell){const key=characters[i].id+"-card";if(this.textures.exists(key)){const art=this.add.image(x,y-10,key);art.setScale(Math.min(100/art.width,65/art.height));panel.add(art);}else text(x,y-40,animals[i],32);}else text(x,y-40,spellIcons[ids[i]],32);text(x,y+20,isSpell?spells[ids[i]].name:characters[i].name,17);b.on('pointerup',()=>{show(i);sound('tap');});}show(0);
    };
    const paintDeckCard=(g:Phaser.GameObjects.Graphics,selected:boolean)=>{g.clear();if(selected)g.fillStyle(0xa68b53).fillRoundedRect(2,2,114,166,9);g.lineStyle(selected?3:2,selected?0xd4b578:0xb9bec8).strokeRoundedRect(2,2,114,166,9);};
    const openDeck=(level:number)=>{
      chosen.length=0;
      const ids=Object.keys(spells) as Spell[];
      const render=(isSpell:boolean)=>{
        const panel=this.add.container(0,0).setDepth(50);
        panel.add(this.add.rectangle(270,480,540,960,navy).setInteractive());panel.add(pattern(this,0,0,540,960));
        panel.add(this.add.text(270,48,isSpell?'병법 선택':'장수 선택',{fontFamily:'궁서, Gungsuh, serif',fontSize:'34px',color:'#f1e8cf',padding:{top:8,bottom:8},resolution:2}).setOrigin(.5));
        const progress=this.add.graphics();panel.add(progress);
        let focus=-1,locked=false;
        const cardFrames:Phaser.GameObjects.Graphics[]=[];const frames:Phaser.GameObjects.Rectangle[]=[],icons:(Phaser.GameObjects.Text|Phaser.GameObjects.Image)[]=[];
        const baseScales:{x:number,y:number}[]=[];const visualStates:boolean[]=[];
        const has=(i:number)=>isSpell?chosen.includes(ids[i]):deck.includes(i);
        const full=()=>isSpell?chosen.length===2:deck.length===6;
        for(let i=0;i<8;i++){
          const x=75+i%4*130,y=208+Math.floor(i/4)*180,sp=spells[ids[i]];
          const b=this.add.rectangle(x,y,118,170,0,0).setInteractive({useHandCursor:true});panel.add(b);frames.push(b);
          const g=this.add.graphics().setPosition(x-59,y-85);panel.add(g);cardFrames.push(g);paintDeckCard(g,false);const parts=isSpell?cardOverlay(this,118,170,this.add.text(59,81,spellIcons[ids[i]],{fontSize:'82px',padding:{top:5,bottom:5},resolution:2}).setOrigin(.5),sp.name,sp.cost):cardContents(this,118,170,i);parts.objects.forEach(o=>{o.x+=x-59;o.y+=y-85;panel.add(o);});icons.push(parts.art);
          const art=parts.art;const maskShape=this.make.graphics({x:0,y:0},false);maskShape.fillStyle(0xffffff).fillRoundedRect(x-56,y-82,112,164,8);if(this.renderer.type===Phaser.WEBGL){art.enableFilters();const mask=art.filters!.external.addMask(maskShape);mask.autoUpdate=false;}else{const mask=maskShape.createGeometryMask();art.setMask(mask);art.once('destroy',()=>mask.destroy());}art.once('destroy',()=>maskShape.destroy());
          if(art instanceof Phaser.GameObjects.Image){art.setOrigin(.5,.35);art.y=y-12;}
          const factor=isSpell?1.08:1.2;art.setScale(art.scaleX*factor,art.scaleY*factor);baseScales.push({x:art.scaleX,y:art.scaleY});visualStates.push(false);
          b.on('pointerup',()=>{if(locked)return;focus=i;toggle(i);});
        }
        panel.add(this.add.image(270,709,'detail-scroll').setDisplaySize(512,462));
        const detail=this.add.container(0,0);panel.add(detail);
        const readable={fontFamily:'Malgun Gothic, 맑은 고딕, Arial, sans-serif',padding:{top:5,bottom:5,left:2,right:2},resolution:2,lineSpacing:4};
        const heading=(name:string)=>{detail.add(this.add.text(78,550,name,{resolution:2,fontFamily:'궁서, Gungsuh, serif',fontSize:'22px',fontStyle:'bold',color:'#35281e',padding:{top:8,bottom:8}}));detail.add(this.add.rectangle(270,588,384,1,0x8e7950));};
        const row=(label:string,value:string,y:number,highlight=false)=>{detail.add(this.add.text(78,y,label,{...readable,fontSize:'16px',color:'#66523b'}).setOrigin(0,.5));detail.add(this.add.text(462,y,value,{...readable,fontSize:'16px',color:highlight?'#986119':'#35281e',fontStyle:highlight?'bold':'normal'}).setOrigin(1,.5));};
        detail.add(this.add.text(270,709,'카드를 선택하면 능력치가 표시됩니다.',{...readable,fontSize:'18px',color:'#35281e'}).setOrigin(.5));
        const animateCards=()=>{cardFrames.forEach((g,i)=>{paintDeckCard(g,has(i));if(has(i))drawSweep(g,118,170,this.time.now);});};this.events.on(Phaser.Scenes.Events.UPDATE,animateCards);panel.once('destroy',()=>this.events.off(Phaser.Scenes.Events.UPDATE,animateCards));
        const refresh=()=>{progress.clear();const total=isSpell?2:6,filled=isSpell?chosen.length:deck.length;for(let j=0;j<total;j++){const x=270+(j-(total-1)/2)*24;const pts=[new Phaser.Math.Vector2(x,76),new Phaser.Math.Vector2(x+8,84),new Phaser.Math.Vector2(x,92),new Phaser.Math.Vector2(x-8,84)];progress.fillStyle(j<filled?0xd5b56b:0x25374c).fillPoints(pts,true);progress.lineStyle(1,0xb99a5d).strokePoints(pts,true);}frames.forEach((b,i)=>{b.setFillStyle(0,0).setStrokeStyle(0);const selected=has(i);paintDeckCard(cardFrames[i],selected);if(visualStates[i]!==selected){visualStates[i]=selected;const art=icons[i],base=baseScales[i],factor=selected?(isSpell?1.18:4/3):1;this.tweens.killTweensOf(art);this.tweens.add({targets:art,scaleX:base.x*factor,scaleY:base.y*factor,duration:200,ease:'Sine.Out'});}});
          if(focus<0)return;
          detail.removeAll(true);
          if(isSpell){const id=ids[focus],v=spells[id];heading(v.name);row('소환 비용',`${v.cost} 엽전`,614);row('공유 쿨타임',`${v.cooldown/1000}초`,638);row('적용 대상',['fire','arrows','lightning','rocks'].includes(id)?'적군':'아군',674);detail.add(this.add.text(78,710,v.desc,{...readable,fontSize:'17px',color:'#35281e',wordWrap:{width:384}}));}
          else{const c=characters[focus],v=stats[c.id];heading(c.name);const strong:Record<string,number>={bear:1,tiger:2,rabbit:5,fox:2,cat:4,owl:2,boar:1,deer:5};const values=[`${c.cost} 엽전`,Math.round(v[0]*(c.id==='boar'?1:1.2)).toLocaleString('ko-KR'),c.id==='owl'?'치유형':`${Math.round(v[1]*.8)}`,`${v[3]/1000}초`,`${speeds[c.id]}`,`${v[2]}`];['소환 비용','체력','공격력','공격 간격','이동속도','사거리'].forEach((label,i)=>row(label,values[i],614+i*28,strong[c.id]===i));detail.add(this.add.rectangle(270,781,384,1,0x8e7950));detail.add(this.add.text(78,793,'고유 특성',{...readable,fontSize:'15px',color:'#986119'}));detail.add(this.add.text(78,818,traits[focus],{...readable,fontSize:'17px',color:'#35281e',wordWrap:{width:384}}));row('상성 우위',roleCounters[c.id].map(id=>characters.find(a=>a.id===id)?.name).join(', ')||'없음',873);}

        };
        const complete=()=>{locked=true;this.time.delayedCall(160,()=>sound('ready'));this.time.delayedCall(300,()=>{if(!panel.active)return;if(!isSpell){panel.destroy();render(true);return;}const modal=this.add.container(270,480).setDepth(60);blurBehindModal(this,()=>[modal],modal);modal.add(this.add.rectangle(0,0,540,960,navy,.62).setInteractive());modal.add(this.add.image(0,0,'detail-scroll').setDisplaySize(460,350));modal.add(this.add.text(0,-105,'준비 완료',{fontFamily:'궁서, Gungsuh, serif',fontSize:'34px',color:'#35281e',padding:{top:8,bottom:8},resolution:2}).setOrigin(.5));
          let committed=false;
          const button=(y:number,t:string,action:()=>void)=>{const {g,hit}=themedButton(this,0,y,310,66,()=>{if(committed)return;committed=true;action();});modal.add([g,hit]);modal.add(this.add.text(0,y,t,{fontSize:'22px',color:'#ede3cf',padding:{top:4,bottom:4},resolution:2}).setOrigin(.5));};
          button(-18,'시작하기',()=>{sound('start');this.time.delayedCall(420,()=>this.scene.start('BattleScene',{deck:[...deck],spells:[...chosen],level}));});button(68,'이전으로',()=>{modal.destroy();panel.destroy();chosen.length=0;render(false);});});};
        const toggle=(i:number)=>{const removing=has(i);if(removing){if(isSpell)chosen.splice(chosen.indexOf(ids[i]),1);else deck.splice(deck.indexOf(i),1);}else if(!full()){if(isSpell)chosen.push(ids[i]);else deck.push(i);}else{sound('tap');refresh();return;}
          sound(removing?'remove':'add');refresh();
          this.tweens.killTweensOf(detail);detail.setAlpha(.65);this.tweens.add({targets:detail,alpha:1,duration:140});
          if(!removing){if(full())complete();}};
        refresh();if(isSpell&&full())complete();
      };render(false);
    };
  }
}
