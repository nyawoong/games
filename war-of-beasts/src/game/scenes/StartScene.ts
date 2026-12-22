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
import {loadCardPortraits,cardContents,cardOverlay,paintCard} from '../../ui/characterCardArt';
import bearPortrait from '../../assets/bear-portrait.png';
import Phaser from 'phaser';
import {readHand,saveHand,Hand} from '../../ui/handPreference';
import { createStartScreen } from '../../ui/createStartScreen';
import { characters } from '../../data/characters';
import { spells, Spell, stats, speeds, roleCounters } from './BattleScene';
import { spellRadius, spellDuration } from '../../data/combatBalance';
import {difficulties} from '../../data/difficulty';
import {stageLabel,stageLevel,startCampaign,validDeck,type Checkpoint} from '../campaignProgress';
import {readCampaign,saveCampaign} from '../../ui/campaignStorage';
import {recommendedDifficulty} from '../difficultyProgress';
import {readDifficultyProgress} from '../../ui/difficultyProgressStorage';
import { elements, elementInfo, evolutionDetails } from '../../data/evolution';
const animals=['🐻','🐯','🐰','🦊','🐱','🦉','🐗','🦌'];
const spellIcons:Record<Spell,string>={fire:'🔥',fog:'🌫️',march:'🐎',wall:'🛡️',arrows:'🏹',lightning:'⚡',rocks:'🪨',heal:'💚'};
const traits=['정면 피해 감소','연속 공격 강화','이동 둔화','범위 피해','은신 및 기습','근거리 아군 1명 치유','건물 전용 공격 · 강물 도약','공격속도 감소'];
export class StartScene extends Phaser.Scene {
  constructor(){super('StartScene');}
  preload():void {if(!this.textures.exists("march-card"))this.load.image("march-card",marchCard);if(!this.textures.exists("wall-card"))this.load.image("wall-card",wallCard);if(!this.textures.exists("arrows-card"))this.load.image("arrows-card",arrowsCard);if(!this.textures.exists("lightning-card"))this.load.image("lightning-card",lightningCard);if(!this.textures.exists("rocks-card"))this.load.image("rocks-card",rocksCard);if(!this.textures.exists("heal-card"))this.load.image("heal-card",healCard);if(!this.textures.exists("fog-card"))this.load.image("fog-card",fogCard);if(!this.textures.exists("fire-card"))this.load.image("fire-card",fireCard);this.load.image("main-heroes",mainHeroes);this.load.image("detail-scroll",detailScroll);this.load.image("title-final",finalTitle);this.load.image("title-flame-tip",titleFlameTip);this.load.spritesheet("title-flames",titleFlames,{frameWidth:886,frameHeight:443});this.load.image("bear-portrait",bearPortrait);loadCardPortraits(this);}
  create(data?:{difficulty?:boolean;campaign?:boolean}):void {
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
      const progress=readDifficultyProgress(), recommended=recommendedDifficulty(progress);
      difficulty.add(this.add.text(270,181,recommended?'추천: LV.'+recommended+' · 모든 난이도 선택 가능':'모든 난이도 승리 완료',{fontSize:'17px',color:'#d7bb72'}).setOrigin(.5));
      difficulties.forEach(d=>{
        const y=250+(d.level-1)*112;
        const {g,hit}=themedButton(this,270,y,408,88,()=>{difficulty.destroy();openDeck(d.level);});
        difficulty.add([g,hit]);
        difficulty.add(this.add.text(104,y-15,`LV.${d.level}  ${d.name}`,{fontSize:'23px',color:'#ffffff'}).setOrigin(0,.5));
        difficulty.add(this.add.text(435,y-15,progress.wins[d.level]?`${progress.wins[d.level]}승`:recommended===d.level?'추천':'미완료',{fontSize:'17px',color:'#f2d78e'}).setOrigin(1,.5));
        difficulty.add(this.add.text(104,y+17,d.description,{fontSize:'17px',color:'#d7d8d9'}).setOrigin(0,.5));
      });
      const back=themedButton(this,270,850,260,64,()=>difficulty.destroy());
      difficulty.add([back.g,back.hit,this.add.text(270,850,'홈으로',{...menuFont,color:'#ffffff'}).setOrigin(.5)]);


    };
    const newCampaign=()=>{const p=startCampaign(readCampaign());saveCampaign(p);openDeck(stageLevel(1),p.active!);};
    const openCampaign=()=>{
      const state=readCampaign();
      if(!state.active){newCampaign();return;}
      const active=state.active;
      const panel=this.add.container(0,0).setDepth(49);
      panel.add(this.add.rectangle(270,480,540,960,navy,.96).setInteractive());
      panel.add(this.add.image(270,480,'detail-scroll').setDisplaySize(470,480));
      const heading=this.add.text(270,315,'진행 중인 도전',{...menuFont,fontSize:'30px',color:'#35281e'}).setOrigin(.5);
      const info=this.add.text(270,370,`${stageLabel(active.stage)} · ${active.score.toLocaleString('ko-KR')}점\n전투 덱 구성부터 다시 시작합니다.`,{fontSize:'20px',align:'center',lineSpacing:9,color:'#35281e'}).setOrigin(.5);
      panel.add([heading,info]);
      const button=(y:number,label:string,action:()=>void,gold=false)=>{
        const {g,hit}=themedButton(this,270,y,300,56,action,gold);
        const t=this.add.text(270,y,label,{...menuFont,fontSize:'20px',color:gold?'#302719':'#ffffff'}).setOrigin(.5);
        panel.add([g,hit,t]);return {hit,t};
      };
      button(440,'이어하기',()=>{panel.destroy();openDeck(stageLevel(active.stage),active);},true);
      let confirm=false;
      const fresh=button(510,'새 게임',()=>{if(!confirm){confirm=true;heading.setText('새로 시작할까요?');info.setText('현재 도전 기록은 종료됩니다.\n최고 기록은 유지됩니다.');fresh.t.setText('새 게임 확인');return;}panel.destroy();newCampaign();});
      button(580,'닫기',()=>panel.destroy());
    };
    createStartScreen(this,openCampaign);
    const best=readCampaign().best;
    if(best)this.add.text(270,572,`최고 기록  ${best.score.toLocaleString('ko-KR')}점 · ${best.cleared}단계 돌파`,{fontSize:'15px',color:'#d7bb72'}).setOrigin(.5);
    const menuButton=(y:number,label:string,action:()=>void)=>{themedButton(this,270,y,360,66,action);this.add.text(270,y,label,{...menuFont,color:'#ede3cf'}).setOrigin(.5);};
    menuButton(616,readDifficultyProgress().tutorialCompleted?'튜토리얼 다시보기':'튜토리얼',()=>this.scene.start('BattleScene',{tutorial:true,level:1}));
    menuButton(702,'백수도감',()=>openCodex(false));
    let hand:Hand=readHand()??'right';
    // Center between the codex bottom (735) and studio label top (~896).
    const handY = 816;
    const pill=this.add.graphics();pill.fillStyle(panelNavy).fillRoundedRect(125,handY-32,290,64,32).lineStyle(1,0xd7bb72).strokeRoundedRect(125,handY-32,290,64,32);
    const thumb=this.add.graphics();const labels=[this.add.text(197.5,handY,'왼손',{...menuFont,fontSize:'22px'}).setOrigin(.5),this.add.text(342.5,handY,'오른손',{...menuFont,fontSize:'22px'}).setOrigin(.5)];
    const refreshHand=()=>{thumb.clear().fillStyle(0xd7bb72).fillRoundedRect(hand==='left'?129:270,handY-28,141,56,28);labels.forEach((l,i)=>l.setColor((i===0)===(hand==='left')?'#142c31':'#ffffff'));labels.forEach(l=>this.children.bringToTop(l));};
    (['left','right'] as Hand[]).forEach((v,i)=>{this.add.rectangle(197.5+i*145,handY,145,64,0,0).setInteractive({useHandCursor:true}).on('pointerup',()=>{hand=v;saveHand(v);refreshHand();sound('tap');});});refreshHand();
    const openCodex=(isSpell:boolean)=>{
      const panel=this.add.container(0,0).setDepth(60);
      panel.add(this.add.rectangle(270,480,540,960,navy).setInteractive());panel.add(pattern(this,0,0,540,960));
      panel.add(this.add.text(270,40,'백수도감',{fontFamily:'"Nanum Brush Script", "궁서", Gungsuh, "AppleMyungjo", serif',fontSize:'40px',color:'#e9d5a3',padding:{top:8,bottom:8},resolution:2}).setOrigin(.5));
      [false,true].forEach((spell,i)=>{const x=140+i*260;const active=spell===isSpell;const tab=this.add.rectangle(x,105,248,48,active?0xd7bb72:0x25374c).setStrokeStyle(1,0xd7bb72).setInteractive({useHandCursor:true});panel.add(tab);panel.add(this.add.text(x,105,spell?'병법':'장수',{...menuFont,fontSize:'22px',color:active?'#302719':'#ede3cf'}).setOrigin(.5));tab.on('pointerup',()=>{if(!active){panel.destroy();openCodex(spell);sound('tap');}});});
      const back=this.add.rectangle(270,900,248,48,0x25374c).setStrokeStyle(1,0xd7bb72).setInteractive({useHandCursor:true});panel.add(back);panel.add(this.add.text(270,900,'홈으로',{...menuFont,fontSize:'22px',color:'#f1e8cf'}).setOrigin(.5));back.on('pointerup',()=>panel.destroy());
      const ids=Object.keys(spells) as Spell[];
      panel.add(this.add.image(270,650,'detail-scroll').setDisplaySize(520,420));
      const detail=this.add.text(66,498,'',{fontFamily:menuFont.fontFamily,fontSize:'17px',color:'#35281e',align:'left',wordWrap:{width:382,useAdvancedWrap:true},lineSpacing:7,resolution:2}).setOrigin(0,0);
      panel.add(detail);
      const frames:Phaser.GameObjects.Graphics[]=[];
      const top=498, bottom=814, viewport=bottom-top, trackX=500;
      const clip=this.make.graphics({x:0,y:0},false);
      clip.fillStyle(0xffffff).fillRect(64,top,390,viewport);
      if(this.renderer.type===Phaser.WEBGL){detail.enableFilters();const mask=detail.filters!.external.addMask(clip);mask.autoUpdate=false;}
      else{const mask=clip.createGeometryMask();detail.setMask(mask);detail.once('destroy',()=>mask.destroy());}
      const track=this.add.rectangle(trackX,(top+bottom)/2,8,viewport,0x806747,.55);
      const thumb=this.add.rectangle(trackX,top,12,36,0x695032).setOrigin(.5,0);
      const bodyHit=this.add.rectangle(259,(top+bottom)/2,390,viewport,0,0).setInteractive();
      const barHit=this.add.rectangle(trackX,(top+bottom)/2,26,viewport,0,0).setInteractive({useHandCursor:true});
      panel.add([track,thumb,bodyHit,barHit]);
      let offset=0,maxOffset=0,thumbHeight=viewport;
      let drag:{id:number;y:number;offset:number;bar:boolean;grab:number}|undefined;
      const scrollTo=(value:number)=>{offset=Phaser.Math.Clamp(value,0,maxOffset);detail.y=top-offset;thumb.y=top+(maxOffset?offset/maxOffset*(viewport-thumbHeight):0);};
      const resetScroll=()=>{drag=undefined;maxOffset=detail.height>viewport?detail.height+8-viewport:0;thumbHeight=Math.max(32,viewport*viewport/Math.max(viewport,detail.height+8));thumb.setDisplaySize(12,thumbHeight);track.setVisible(maxOffset>0);thumb.setVisible(maxOffset>0);if(maxOffset>0)barHit.setInteractive({useHandCursor:true});else barHit.disableInteractive();scrollTo(0);};
      bodyHit.on('pointerdown',(p:Phaser.Input.Pointer)=>{drag={id:p.id,y:p.y,offset,bar:false,grab:0};});
      barHit.on('pointerdown',(p:Phaser.Input.Pointer)=>{if(!maxOffset)return;const grab=p.y>=thumb.y&&p.y<=thumb.y+thumbHeight?p.y-thumb.y:thumbHeight/2;drag={id:p.id,y:p.y,offset,bar:true,grab};scrollTo((p.y-top-grab)/(viewport-thumbHeight)*maxOffset);});
      const move=(p:Phaser.Input.Pointer)=>{if(!drag||drag.id!==p.id)return;if(!p.isDown){drag=undefined;return;}scrollTo(drag.bar?(p.y-top-drag.grab)/(viewport-thumbHeight)*maxOffset:drag.offset+drag.y-p.y);};
      const stop=(p:Phaser.Input.Pointer)=>{if(drag?.id===p.id)drag=undefined;};
      const wheel=(p:Phaser.Input.Pointer,_objects:unknown,_dx:number,dy:number)=>{if(p.x>=64&&p.x<=trackX+13&&p.y>=top&&p.y<=bottom)scrollTo(offset+dy);};
      this.input.on('pointermove',move);this.input.on('pointerup',stop);this.input.on('pointerupoutside',stop);this.input.on('wheel',wheel);
      panel.once('destroy',()=>{this.input.off('pointermove',move);this.input.off('pointerup',stop);this.input.off('pointerupoutside',stop);this.input.off('wheel',wheel);clip.destroy();});

      const show=(i:number)=>{if(isSpell){const id=ids[i],v=spells[id];detail.setText(`${v.name} · ${v.cost}엽전\n\n${v.desc}\n적용 대상: ${['fire','arrows','lightning','rocks'].includes(id)?'적군':['fog','wall'].includes(id)?'피아 모두':'아군'}`);}else{const c=characters[i],v=stats[c.id];detail.setText(`${c.name} · ${c.job} · ${c.cost}엽전\n${traits[i]}\n체력 ${Math.round(v[0]*(c.id==='boar'?1:1.2))} / ${c.id==='owl'?'치유형':`공격 ${Math.round(v[1]*.8)}`}\n사거리 ${v[2]} / 간격 ${v[3]/1000}초 / 이동 ${speeds[c.id]}\n유리: ${roleCounters[c.id].map(id=>characters.find(a=>a.id===id)?.name).join(', ')||'없음'}\n불리: ${characters.filter(a=>roleCounters[a.id].includes(c.id)).map(a=>a.name).join(', ')||'없음'}\n\n${elements.map(e=>`${elementInfo[e].name}: ${evolutionDetails[c.id][e]}`).join('\n')}\n\n전직 공통: 공격력·체력 +20%\n속성 상성: 수류 → 화염 → 자연 → 뇌전 → 수류\n진법: 동일 속성의 서로 다른 3종 생존 시 발동`);}};
      const select=(i:number)=>{frames.forEach((g,j)=>paintCard(g,118,137,i===j));show(i);resetScroll();};
      const w=118,h=137;
      for(let i=0;i<8;i++){
        const x=16+i%4*130,y=139+Math.floor(i/4)*143;
        const g=this.add.graphics().setPosition(x,y);panel.add(g);frames.push(g);
        const id=ids[i];
        let parts;
        if(!isSpell)parts=cardContents(this,w,h,i);
        else {const art=this.add.image(w/2,h/2,id+'-card');art.setScale(Math.min((w-12)/art.width,(h-12)/art.height));parts=cardOverlay(this,w,h,art,spells[id].name,spells[id].cost);}
        parts.objects.forEach(o=>{o.x+=x;o.y+=y;panel.add(o);});
        panel.add(this.add.rectangle(x+w/2,y+h/2,w,h,0,0).setInteractive({useHandCursor:true}).on('pointerup',()=>{select(i);sound('tap');}));
      }
      select(0);
    };
    const openDeck=(level:number,checkpoint?:Checkpoint)=>{
      const ids=Object.keys(spells) as Spell[];deck.length=0;
      const panel=this.add.container(0,0).setDepth(50);
      panel.add(this.add.rectangle(270,480,540,960,navy).setInteractive());panel.add(pattern(this,0,0,540,960));
      panel.add(this.add.text(270,40,checkpoint?stageLabel(checkpoint.stage)+' · 전투 준비':'전투 준비',{fontFamily:'궁서, Gungsuh, serif',fontSize:checkpoint?'25px':'34px',color:'#f1e8cf',padding:{top:8,bottom:8},resolution:2}).setOrigin(.5));
      const slots=this.add.container(0,0);panel.add(slots);
      const frames:Phaser.GameObjects.Graphics[]=[];const arts:(Phaser.GameObjects.Image|Phaser.GameObjects.Text)[]=[];const scales:number[]=[];
      let focus=-1,locked=false;
      const back=this.add.rectangle(57,40,70,40,0x25374c).setStrokeStyle(1,0xd7bb72).setInteractive({useHandCursor:true}).on('pointerup',()=>{if(!locked)panel.destroy();});
      panel.add([back,this.add.text(57,40,'홈',{fontSize:'17px',color:'#ede3cf'}).setOrigin(.5)]);
      const counts=this.add.text(270,120,'장수 0/6 · 병법 0/2',{fontSize:'14px',color:'#d7bb72'}).setOrigin(.5);panel.add(counts);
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
      const refresh=()=>{counts.setText(`장수 ${deck.filter(i=>i<8).length}/6 · 병법 ${deck.filter(i=>i>=8).length}/2`);slots.removeAll(true);for(let j=0;j<8;j++){const x=270+(j-3.5)*43;const i=deck[j];slots.add(this.add.rectangle(x,92,38,44,i===undefined?0x182737:0x25374c).setStrokeStyle(1,i===undefined?0x665d4e:0xd4b578));if(i!==undefined){if(i<8&&this.textures.exists(characters[i].id+'-card')){const art=this.add.image(x,92,characters[i].id+'-card');art.setScale(Math.min(34/art.width,40/art.height));slots.add(art);}else if(i>=8&&['fire','fog','march','wall','arrows','lightning','rocks','heal'].includes(ids[i-8])){const art=this.add.image(x,92,ids[i-8]+'-card');art.setScale(Math.min(34/art.width,40/art.height));slots.add(art);}else slots.add(this.add.text(x,92,i<8?animals[i]:spellIcons[ids[i-8]],{fontSize:'24px'}).setOrigin(.5));slots.add(this.add.rectangle(x,92,38,44,0,0).setInteractive({useHandCursor:true}).on('pointerup',()=>toggle(i)));}}
        arts.forEach((art,i)=>{const scale=scales[i]*(deck.includes(i)?1.18:1);this.tweens.killTweensOf(art);this.tweens.add({targets:art,scaleX:scale,scaleY:scale,duration:200});});paint();detail.removeAll(true);
        if(focus<0){detail.add(this.add.text(270,836,'카드를 선택하면 능력치가 표시됩니다.',style).setOrigin(.5));return;}
        if(focus<8){const c=characters[focus],v=stats[c.id];const values:Record<string,string>={'체력':Math.round(v[0]*(c.id==='boar'?1:1.2)).toLocaleString('ko-KR'),'공격력':String(Math.round(v[1]*.8)),'공격 간격':`${v[3]/1000}초`,'이동속도':String(Math.round(speeds[c.id]*.7*(c.id==='boar'?3.75:1))),'사거리':String(v[2]),'치료량':'80','치료 간격':`${v[3]/1000}초`};const keys=[['체력','공격력'],['공격력','공격 간격'],['공격력','사거리'],['공격력','사거리'],['공격력','이동속도'],['치료량','치료 간격'],['체력','이동속도'],['공격력','사거리']][focus];keys.forEach((k,j)=>row(k,values[k],782+j*25,j===(focus===2||focus===3||focus===4||focus===6||focus===7?1:0)));detail.add(this.add.rectangle(270,820,384,1,0x8e7950));detail.add(this.add.text(78,830,traits[focus],{...style,fontStyle:'bold',color:'#986119',wordWrap:{width:384}}));row('상성 우위',roleCounters[c.id].map(id=>characters.find(a=>a.id===id)?.name).join(', ')||'없음',884);}
        else{const id=ids[focus-8],v=spells[id];const duration=spellDuration[id]/1000,range=spellRadius[id];row('지속 시간',`${duration}초`,782,true);row('효과 범위',String(range),807);detail.add(this.add.rectangle(270,820,384,1,0x8e7950));detail.add(this.add.text(78,830,v.desc,{...style,fontStyle:'bold',color:'#986119',wordWrap:{width:384}}));row('적용 대상',['fire','arrows','lightning','rocks'].includes(id)?'적군':['fog','wall'].includes(id)?'피아 모두':'아군',884);}
      };
      const complete=()=>{locked=true;sound('ready');const modal=this.add.container(270,480).setDepth(60);blurBehindModal(this,()=>[modal],modal);modal.add(this.add.rectangle(0,0,540,960,navy,.62).setInteractive());modal.add(this.add.image(0,0,'detail-scroll').setDisplaySize(460,350));modal.add(this.add.text(0,-105,'준비 완료',{...menuFont,fontSize:'34px',color:'#35281e'}).setOrigin(.5));let committed=false;const button=(y:number,t:string,action:()=>void)=>{const {g,hit}=themedButton(this,0,y,310,66,()=>{if(committed)return;committed=true;action();});modal.add([g,hit,this.add.text(0,y,t,{fontSize:'22px',color:'#ede3cf'}).setOrigin(.5)]);};button(-18,'시작하기',()=>{sound('start');this.scene.start('BattleScene',{deck:[...deck],level,campaign:checkpoint});});button(68,'이전으로',()=>{modal.destroy();locked=false;});};
      const toggle=(i:number)=>{if(locked)return;focus=i;const at=deck.indexOf(i);if(at>=0){deck.splice(at,1);sound('remove');}else if(deck.length<8&&deck.filter(j=>(j<8)===(i<8)).length<(i<8?6:2)){deck.push(i);sound('add');}refresh();if(at<0&&validDeck(deck))complete();};refresh();
    };
    if(data?.difficulty||new URLSearchParams(location.search).get('devDifficulty')==='1'){if(data)data.difficulty=false;openDifficulty();}
    else if(data?.campaign){data.campaign=false;openCampaign();}
  }
}
