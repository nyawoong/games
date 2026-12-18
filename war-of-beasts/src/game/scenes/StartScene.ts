import marchCard from '../../assets/march-card.webp';
import wallCard from '../../assets/wall-card.webp';
import arrowsCard from '../../assets/arrows-card.webp';
import lightningCard from '../../assets/lightning-card.webp';
import rocksCard from '../../assets/rocks-card.webp';
import healCard from '../../assets/heal-card.webp';
import fogCard from '../../assets/fog-card.webp';
import fireCard from '../../assets/fire-card.webp';
import mainHeroes from '../../assets/main-heroes.webp';
import {drawSweep} from '../../ui/CharacterCardTray';
import {blurBehindModal} from '../../ui/modalBlur';
import detailScroll from '../../assets/detail-scroll.png';
import finalTitle from '../../assets/title-final.png';
import titleFlames from '../../assets/title-flames.png';
import titleFlameTip from '../../assets/title-flame-tip.png';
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
  preload():void {if(!this.textures.exists("march-card"))this.load.image("march-card",marchCard);if(!this.textures.exists("wall-card"))this.load.image("wall-card",wallCard);if(!this.textures.exists("arrows-card"))this.load.image("arrows-card",arrowsCard);if(!this.textures.exists("lightning-card"))this.load.image("lightning-card",lightningCard);if(!this.textures.exists("rocks-card"))this.load.image("rocks-card",rocksCard);if(!this.textures.exists("heal-card"))this.load.image("heal-card",healCard);if(!this.textures.exists("fog-card"))this.load.image("fog-card",fogCard);if(!this.textures.exists("fire-card"))this.load.image("fire-card",fireCard);this.load.image("main-heroes",mainHeroes);this.load.image("detail-scroll",detailScroll);this.load.image("title-final",finalTitle);this.load.image("title-flame-tip",titleFlameTip);this.load.spritesheet("title-flames",titleFlames,{frameWidth:886,frameHeight:443});this.load.image("bear-portrait",bearPortrait);loadCardPortraits(this);}
  create():void {
    const deck:number[]=[];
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
      const show=(i:number)=>{if(isSpell){const id=ids[i],v=spells[id];detail.setText(`${v.name} · ${v.cost}엽전\n\n${v.desc}\n적용 대상: ${['fire','arrows','lightning','rocks'].includes(id)?'적군':['fog','wall'].includes(id)?'피아 모두':'아군'}`);}else{const c=characters[i],v=stats[c.id];detail.setText(`${c.name} · ${c.job} · ${c.cost}엽전\n${traits[i]}\n체력 ${Math.round(v[0]*(c.id==='boar'?1:1.2))} / ${c.id==='owl'?'치유형':`공격 ${Math.round(v[1]*.8)}`}\n사거리 ${v[2]} / 간격 ${v[3]/1000}초 / 이동 ${speeds[c.id]}\n유리: ${roleCounters[c.id].map(id=>characters.find(a=>a.id===id)?.name).join(', ')||'없음'}\n불리: ${characters.filter(a=>roleCounters[a.id].includes(c.id)).map(a=>a.name).join(', ')||'없음'}\n\n${elements.map(e=>`${elementInfo[e].name}: ${evolutionSkills[c.id][e]}`).join('\n')}\n\n속성 상성: 물 → 불 → 자연 → 번개 → 물\n진법: 동일 속성의 서로 다른 3종 생존 시 발동`);}};
      for(let i=0;i<8;i++){const x=75+i%4*130,y=205+Math.floor(i/4)*95;const b=this.add.rectangle(x,y,118,88,0x25374c).setInteractive({useHandCursor:true});panel.add(b);if(!isSpell){const key=characters[i].id+"-card";if(this.textures.exists(key)){const art=this.add.image(x,y-10,key);art.setScale(Math.min(100/art.width,65/art.height));panel.add(art);}else text(x,y-40,animals[i],32);}else if(['fire','fog','march','wall','arrows','lightning','rocks','heal'].includes(ids[i])){const art=this.add.image(x,y-10,ids[i]+'-card');art.setScale(Math.min(100/art.width,65/art.height));panel.add(art);}else text(x,y-40,spellIcons[ids[i]],32);text(x,y+20,isSpell?spells[ids[i]].name:characters[i].name,17);b.on('pointerup',()=>{show(i);sound('tap');});}show(0);
    };
    const openDeck=(level:number)=>{
      const ids=Object.keys(spells) as Spell[];deck.length=0;
      const panel=this.add.container(0,0).setDepth(50);
      panel.add(this.add.rectangle(270,480,540,960,navy).setInteractive());panel.add(pattern(this,0,0,540,960));
      panel.add(this.add.text(270,40,'전투 준비',{fontFamily:'궁서, Gungsuh, serif',fontSize:'34px',color:'#f1e8cf',padding:{top:8,bottom:8},resolution:2}).setOrigin(.5));
      const slots=this.add.container(0,0);panel.add(slots);
      const frames:Phaser.GameObjects.Graphics[]=[];const arts:(Phaser.GameObjects.Image|Phaser.GameObjects.Text)[]=[];const scales:number[]=[];
      let focus=-1,locked=false;
      const w=118,h=137;
      for(let i=0;i<16;i++){
        const x=16+i%4*130,y=130+Math.floor(i/4)*143+(i>=8?12:0);
        const g=this.add.graphics().setPosition(x,y);panel.add(g);frames.push(g);
        const sp=spells[ids[i-8]];
        const parts=i<8?cardContents(this,w,h,i):cardOverlay(this,w,h,(['fire','fog','march','wall','arrows','lightning','rocks','heal'].includes(ids[i-8])?this.add.image(w/2,h/2,ids[i-8]+'-card').setScale(Math.max((w-6)/this.textures.get(ids[i-8]+'-card').getSourceImage().width,(h-6)/this.textures.get(ids[i-8]+'-card').getSourceImage().height)):this.add.text(w/2,h/2-9,spellIcons[ids[i-8]],{fontSize:'62px'}).setOrigin(.5)),sp.name,sp.cost);
        parts.objects.forEach(o=>{o.x+=x;o.y+=y;panel.add(o);});arts.push(parts.art);scales.push(parts.art.scaleX);
        const maskShape=this.make.graphics({x:0,y:0},false);maskShape.fillStyle(0xffffff).fillRoundedRect(x+3,y+3,w-6,h-6,8);if(this.renderer.type===Phaser.WEBGL){parts.art.enableFilters();const mask=parts.art.filters!.external.addMask(maskShape);mask.autoUpdate=false;}else{const mask=maskShape.createGeometryMask();parts.art.setMask(mask);parts.art.once('destroy',()=>mask.destroy());}parts.art.once('destroy',()=>maskShape.destroy());
        panel.add(this.add.rectangle(x+w/2,y+h/2,w,h,0,0).setInteractive({useHandCursor:true}).on('pointerup',()=>toggle(i)));
      }
      panel.add(this.add.rectangle(270,418,500,1,0x9b7944,.6));
      panel.add(this.add.image(270,836,'detail-scroll').setDisplaySize(512,222));
      const detail=this.add.container(0,0);panel.add(detail);
      const style={fontFamily:'Malgun Gothic, 맑은 고딕, Arial, sans-serif',fontSize:'17px',color:'#35281e',resolution:2};
      const row=(name:string,value:string,y:number,highlight=false)=>{detail.add(this.add.text(78,y,name,{...style,color:'#66523b'}).setOrigin(0,.5));detail.add(this.add.text(462,y,value,{...style,color:highlight?'#986119':'#35281e',fontStyle:highlight?'bold':'normal'}).setOrigin(1,.5));};
      const paint=()=>frames.forEach((g,i)=>{const selected=deck.includes(i);g.clear().fillStyle(selected?0xa68b53:i<8?0x25374c:0x3b3047).fillRoundedRect(2,2,w-4,h-4,9).lineStyle(selected?3:2,selected?0xd4b578:0xb9bec8).strokeRoundedRect(2,2,w-4,h-4,9);if(selected)drawSweep(g,w,h,this.time.now);});
      this.events.on(Phaser.Scenes.Events.UPDATE,paint);panel.once('destroy',()=>this.events.off(Phaser.Scenes.Events.UPDATE,paint));
      const refresh=()=>{slots.removeAll(true);for(let j=0;j<8;j++){const x=270+(j-3.5)*43;const i=deck[j];slots.add(this.add.rectangle(x,92,38,44,i===undefined?0x182737:0x25374c).setStrokeStyle(1,i===undefined?0x665d4e:0xd4b578));if(i!==undefined){if(i<8&&this.textures.exists(characters[i].id+'-card')){const art=this.add.image(x,92,characters[i].id+'-card');art.setScale(Math.min(34/art.width,40/art.height));slots.add(art);}else if(i>=8&&['fire','fog','march','wall','arrows','lightning','rocks','heal'].includes(ids[i-8])){const art=this.add.image(x,92,ids[i-8]+'-card');art.setScale(Math.min(34/art.width,40/art.height));slots.add(art);}else slots.add(this.add.text(x,92,i<8?animals[i]:spellIcons[ids[i-8]],{fontSize:'24px'}).setOrigin(.5));slots.add(this.add.rectangle(x,92,38,44,0,0).setInteractive({useHandCursor:true}).on('pointerup',()=>toggle(i)));}}
        arts.forEach((art,i)=>{const scale=scales[i]*(deck.includes(i)?1.18:1);this.tweens.killTweensOf(art);this.tweens.add({targets:art,scaleX:scale,scaleY:scale,duration:200});});paint();detail.removeAll(true);
        if(focus<0){detail.add(this.add.text(270,836,'카드를 선택하면 능력치가 표시됩니다.',style).setOrigin(.5));return;}
        if(focus<8){const c=characters[focus],v=stats[c.id];const values:Record<string,string>={'체력':Math.round(v[0]*(c.id==='boar'?1:1.2)).toLocaleString('ko-KR'),'공격력':String(Math.round(v[1]*.8)),'공격 간격':`${v[3]/1000}초`,'이동속도':String(Math.round(speeds[c.id]*.7*(c.id==='boar'?3.75:1))),'사거리':String(v[2]),'치료량':'80','치료 간격':`${v[3]/1000}초`};const keys=[['체력','공격력'],['공격력','공격 간격'],['공격력','사거리'],['공격력','사거리'],['공격력','이동속도'],['치료량','치료 간격'],['체력','이동속도'],['공격력','사거리']][focus];keys.forEach((k,j)=>row(k,values[k],782+j*25,j===(focus===2||focus===3||focus===4||focus===6||focus===7?1:0)));detail.add(this.add.rectangle(270,820,384,1,0x8e7950));detail.add(this.add.text(78,830,traits[focus],{...style,fontStyle:'bold',color:'#986119',wordWrap:{width:384}}));row('상성 우위',roleCounters[c.id].map(id=>characters.find(a=>a.id===id)?.name).join(', ')||'없음',884);}
        else{const id=ids[focus-8],v=spells[id];const duration=[5,5,2,3,1.5,1.5,3,2.5][focus-8],range=[85,85,85,38,95,45,70,85][focus-8];row('지속 시간',`${duration}초`,782,true);row('효과 범위',String(range),807);detail.add(this.add.rectangle(270,820,384,1,0x8e7950));detail.add(this.add.text(78,830,v.desc,{...style,fontStyle:'bold',color:'#986119',wordWrap:{width:384}}));row('적용 대상',['fire','arrows','lightning','rocks'].includes(id)?'적군':['fog','wall'].includes(id)?'피아 모두':'아군',884);}
      };
      const complete=()=>{locked=true;sound('ready');const modal=this.add.container(270,480).setDepth(60);blurBehindModal(this,()=>[modal],modal);modal.add(this.add.rectangle(0,0,540,960,navy,.62).setInteractive());modal.add(this.add.image(0,0,'detail-scroll').setDisplaySize(460,350));modal.add(this.add.text(0,-105,'준비 완료',{...menuFont,fontSize:'34px',color:'#35281e'}).setOrigin(.5));let committed=false;const button=(y:number,t:string,action:()=>void)=>{const {g,hit}=themedButton(this,0,y,310,66,()=>{if(committed)return;committed=true;action();});modal.add([g,hit,this.add.text(0,y,t,{fontSize:'22px',color:'#ede3cf'}).setOrigin(.5)]);};button(-18,'시작하기',()=>{sound('start');this.scene.start('BattleScene',{deck:[...deck],level});});button(68,'이전으로',()=>{modal.destroy();locked=false;});};
      const toggle=(i:number)=>{if(locked)return;focus=i;const at=deck.indexOf(i);if(at>=0){deck.splice(at,1);sound('remove');}else if(deck.length<8){deck.push(i);sound('add');}refresh();if(at<0&&deck.length===8)complete();};refresh();
    };
  }
}
