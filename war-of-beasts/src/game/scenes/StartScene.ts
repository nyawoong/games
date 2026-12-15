import bearPortrait from '../../assets/bear-portrait.png';
import Phaser from 'phaser';
import {readHand,saveHand,Hand} from '../../ui/handPreference';
import { createStartScreen } from '../../ui/createStartScreen';
import { characters } from '../../data/characters';
import { spells, Spell, stats, speeds, roleCounters } from './BattleScene';
import { elements, elementInfo, evolutionSkills } from '../../data/evolution';
const animals=['🐻','🐯','🐰','🦊','🐱','🦉','🐗','🦌'];
const spellIcons:Record<Spell,string>={fire:'🔥',fog:'🌫️',march:'🐎',wall:'🛡️',arrows:'🏹',lightning:'⚡',rocks:'🪨',heal:'💚'};
const traits=['정면 피해 감소','연속 공격 강화','이동 둔화','범위 피해','은신 및 기습','부상 아군 치유','건물 우선 공격','공격속도 감소'];
export class StartScene extends Phaser.Scene {
  constructor(){super('StartScene');}
  preload():void {this.load.image("bear-portrait",bearPortrait);}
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
      difficulty.add(this.add.rectangle(270,480,540,960,0x101f25).setInteractive());
      difficulty.add(this.add.text(270,130,"난이도 선택",{fontSize:"32px",color:"#f1e8cf"}).setOrigin(.5));
      ["입문","초급","중급","상급","고수"].forEach((name,i)=>{const y=240+i*110;const b=this.add.rectangle(270,y,340,76,0x344b43).setStrokeStyle(2,0xd7bb72).setInteractive({useHandCursor:true});difficulty.add(b);difficulty.add(this.add.text(270,y,`LV.${i+1}  ${name}`,{fontSize:"26px",color:"#ffffff"}).setOrigin(.5));b.on("pointerup",()=>{difficulty.destroy();openDeck(i+1);});});

    };
    createStartScreen(this,openDifficulty);
    const menuButton=(y:number,label:string,action:()=>void)=>{const b=this.add.rectangle(270,y,300,66,0x344b43).setStrokeStyle(1,0xd7bb72).setInteractive({useHandCursor:true});this.add.text(270,y,label,{fontSize:'22px',color:'#ffffff'}).setOrigin(.5);b.on('pointerup',action);};
    menuButton(536,'튜토리얼',()=>this.scene.start('BattleScene',{tutorial:true,level:1}));
    menuButton(622,'캐릭터 도감',()=>openCodex(false));
    menuButton(708,'병법 도감',()=>openCodex(true));
    let hand:Hand=readHand()??'right';
    const pill=this.add.graphics();pill.fillStyle(0x263b36).fillRoundedRect(150,782,240,54,27).lineStyle(1,0xd7bb72).strokeRoundedRect(150,782,240,54,27);
    const thumb=this.add.graphics();const labels=[this.add.text(210,809,'왼손',{fontSize:'22px'}).setOrigin(.5),this.add.text(330,809,'오른손',{fontSize:'22px'}).setOrigin(.5)];
    const refreshHand=()=>{thumb.clear().fillStyle(0xd7bb72).fillRoundedRect(hand==='left'?154:270,786,116,46,23);labels.forEach((l,i)=>l.setColor((i===0)===(hand==='left')?'#142c31':'#ffffff'));labels.forEach(l=>this.children.bringToTop(l));};
    (['left','right'] as Hand[]).forEach((v,i)=>{this.add.rectangle(210+i*120,809,120,54,0,0).setInteractive({useHandCursor:true}).on('pointerup',()=>{hand=v;saveHand(v);refreshHand();sound('tap');});});refreshHand();
    const openCodex=(isSpell:boolean)=>{
      const panel=this.add.container(0,0).setDepth(60);
      panel.add(this.add.rectangle(270,480,540,960,0x101f25).setInteractive());
      const text=(x:number,y:number,t:string,size=20)=>{const obj=this.add.text(x,y,t,{fontSize:`${size}px`,color:'#f1e8cf',wordWrap:{width:470},lineSpacing:8}).setOrigin(.5,0);panel.add(obj);return obj;};
      text(270,40,isSpell?'병법 도감':'캐릭터 도감',32);
      const back=this.add.rectangle(270,885,300,66,0x344b43).setStrokeStyle(1,0xd7bb72).setInteractive({useHandCursor:true});panel.add(back);text(270,869,'홈으로',26);back.on('pointerup',()=>panel.destroy());
      const ids=Object.keys(spells) as Spell[];
      const detail=text(270,340,'',22);
      const show=(i:number)=>{if(isSpell){const id=ids[i],v=spells[id];detail.setText(`${v.name} · ${v.cost}엽전\n\n${v.desc}\n공유 쿨타임 ${v.cooldown/1000}초\n적용 대상: ${['fire','arrows','lightning','rocks'].includes(id)?'적군':'아군'}`);}else{const c=characters[i],v=stats[c.id];detail.setText(`${c.name} · ${c.job} · ${c.cost}엽전\n${traits[i]}\n기초 체력 ${v[0]} / ${c.id==='owl'?'치유형':`공격 ${v[1]}`}\n사거리 ${v[2]} / 간격 ${v[3]/1000}초 / 이동 ${speeds[c.id]}\n유리: ${roleCounters[c.id].map(id=>characters.find(a=>a.id===id)?.name).join(', ')||'없음'}\n불리: ${characters.filter(a=>roleCounters[a.id].includes(c.id)).map(a=>a.name).join(', ')||'없음'}\n\n${elements.map(e=>`${elementInfo[e].name}: ${evolutionSkills[c.id][e]}`).join('\n')}\n\n속성 상성: 물 → 불 → 자연 → 번개 → 물\n진법: 동일 속성의 서로 다른 3종 생존 시 발동`);}};
      for(let i=0;i<8;i++){const x=75+i%4*130,y=150+Math.floor(i/4)*95;const b=this.add.rectangle(x,y,118,88,0x344b43).setInteractive({useHandCursor:true});panel.add(b);if(!isSpell&&i===0)panel.add(this.add.image(x,y-15,"bear-portrait").setDisplaySize(46,48));else text(x,y-40,isSpell?spellIcons[ids[i]]:animals[i],32);text(x,y+5,isSpell?spells[ids[i]].name:characters[i].name,19);b.on('pointerup',()=>{show(i);sound('tap');});}show(0);
    };
    const openDeck=(level:number)=>{
      chosen.length=0;
      const ids=Object.keys(spells) as Spell[];
      const render=(isSpell:boolean)=>{
        const panel=this.add.container(0,0).setDepth(50);
        panel.add(this.add.rectangle(270,480,540,960,0x101f25).setInteractive());
        const txt=(x:number,y:number,t:string,size=20,color='#f1e8cf')=>{const o=this.add.text(x,y,t,{fontSize:`${size}px`,color,align:'center',wordWrap:{width:470}}).setOrigin(.5);panel.add(o);return o;};
        txt(270,45,isSpell?'병법 구성':'캐릭터 구성',32);txt(270,88,isSpell?'STEP 2 / 2':'STEP 1 / 2',16);
        const count=txt(270,120,'',22,'#d7bb72');
        let focus=-1,locked=false;
        const frames:Phaser.GameObjects.Rectangle[]=[],checks:Phaser.GameObjects.Text[]=[],icons:(Phaser.GameObjects.Text|Phaser.GameObjects.Image)[]=[];
        const has=(i:number)=>isSpell?chosen.includes(ids[i]):deck.includes(i);
        const full=()=>isSpell?chosen.length===2:deck.length===6;
        for(let i=0;i<8;i++){
          const x=75+i%4*130,y=205+Math.floor(i/4)*142,c=characters[i],sp=spells[ids[i]];
          const b=this.add.rectangle(x,y,118,132,0x263b36).setInteractive({useHandCursor:true});panel.add(b);frames.push(b);
          if(!isSpell&&i===0){const pic=this.add.image(x,y-20,"bear-portrait").setDisplaySize(65,69);panel.add(pic);icons.push(pic);}else icons.push(txt(x,y-20,isSpell?spellIcons[ids[i]]:animals[i],40));txt(x,y+25,isSpell?sp.name:c.name,20);txt(x,y+49,`${isSpell?sp.cost:c.cost}엽전`,15);
          checks.push(txt(x+43,y-49,'✓',20,'#f3ce55'));
          b.on('pointerup',()=>{if(locked)return;focus=i;toggle(i);});
        }
        panel.add(this.add.rectangle(270,687,508,504,0x203632).setStrokeStyle(1,0x6d8075));
        const detail=this.add.text(34,464,'카드를 선택하면 능력치가 표시됩니다.',{fontSize:'23px',color:'#f1e8cf',wordWrap:{width:472},lineSpacing:16});panel.add(detail);
        const refresh=()=>{count.setText(isSpell?`${chosen.length} / 2`:`${deck.length} / 6`);frames.forEach((b,i)=>{b.setFillStyle(has(i)?0x405749:0x263b36).setStrokeStyle(focus===i?3:1,focus===i||has(i)?0xd7bb72:0x6d8075);checks[i].setVisible(has(i));});
          if(focus<0)return;
          if(isSpell){const id=ids[focus],v=spells[id];detail.setText([`${spellIcons[id]} ${v.name}`,`소환 비용: ${v.cost}엽전`,`공유 쿨타임: ${v.cooldown/1000}초`,`적용 대상: ${['fire','arrows','lightning','rocks'].includes(id)?'적군':'아군'}`,`효과: ${v.desc}`]);}
          else{const c=characters[focus],v=stats[c.id];detail.setText([`${animals[focus]} ${c.name} · ${c.job}`,`소환 비용: ${c.cost}엽전`,`체력: ${Math.round(v[0]*1.2)}`,c.id==='owl'?'공격력: 치유형':`공격력: ${Math.round(v[1]*.8)}`,`공격 간격: ${v[3]/1000}초`,`이동속도: ${speeds[c.id]}`,`사거리: ${v[2]}`,`고유 특성: ${traits[focus]}`,`유리: ${roleCounters[c.id].map(id=>characters.find(a=>a.id===id)?.name).join(', ')||'없음'}`]);}
        };
        const complete=()=>{locked=true;this.time.delayedCall(160,()=>sound('ready'));this.time.delayedCall(300,()=>{if(!panel.active)return;if(!isSpell){panel.destroy();render(true);return;}const modal=this.add.container(270,480).setDepth(60);modal.add(this.add.rectangle(0,0,540,960,0x101f25,.62).setInteractive());modal.add(this.add.rectangle(0,0,324,310,0x263b36).setStrokeStyle(2,0xd7bb72));modal.add(this.add.text(0,-110,'전투 준비 완료',{fontSize:'26px',color:'#ffffff'}).setOrigin(.5));
          const button=(y:number,t:string,primary:boolean,action:()=>void)=>{const b=this.add.rectangle(0,y,270,66,primary?0xd7bb72:0x344b43).setStrokeStyle(2,0xd7bb72).setInteractive({useHandCursor:true});modal.add(b);modal.add(this.add.text(0,y,t,{fontSize:'26px',color:primary?'#142c31':'#ffffff'}).setOrigin(.5));b.once('pointerup',action);};
          button(-22,'시작하기',true,()=>{modal.list.slice(3).forEach(o=>{if(o instanceof Phaser.GameObjects.Rectangle)o.disableInteractive();});sound('start');this.time.delayedCall(420,()=>this.scene.start('BattleScene',{deck:[...deck],spells:[...chosen],level}));});button(64,'이전으로',false,()=>{modal.destroy();panel.destroy();chosen.length=0;render(false);});});};
        const toggle=(i:number)=>{const removing=has(i);if(removing){if(isSpell)chosen.splice(chosen.indexOf(ids[i]),1);else deck.splice(deck.indexOf(i),1);}else if(!full()){if(isSpell)chosen.push(ids[i]);else deck.push(i);}else{sound('tap');refresh();return;}
          sound(removing?'remove':'add');refresh();
          this.tweens.killTweensOf(icons[i]);const icon=icons[i],sx=icon.scaleX,sy=icon.scaleY;icon.setScale(sx*1.05,sy*1.05);this.tweens.add({targets:icon,scaleX:sx,scaleY:sy,duration:130});this.tweens.killTweensOf(detail);detail.setAlpha(.65);this.tweens.add({targets:detail,alpha:1,duration:140});
          if(!removing){checks[i].setScale(1.4);this.tweens.add({targets:checks[i],scale:1,duration:180});if(full())complete();}};
        refresh();if(isSpell&&full())complete();
      };render(false);
    };
  }
}
