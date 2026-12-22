import Phaser from 'phaser';
export const fullscreenActive=()=>!!document.fullscreenElement;
const kakao=()=>/KAKAOTALK/i.test(navigator.userAgent);
export function installFullscreen(game:Phaser.Game){
  const refresh=()=>{game.scale.refresh();};
  document.addEventListener('fullscreenchange',refresh);window.addEventListener('resize',refresh);window.visualViewport?.addEventListener('resize',refresh);
  game.events.once('destroy',()=>{document.removeEventListener('fullscreenchange',refresh);window.removeEventListener('resize',refresh);window.visualViewport?.removeEventListener('resize',refresh);});
  let seen=false;try{seen=sessionStorage.getItem('wob-fullscreen-prompt')==='1';}catch{}
  if(!seen&&!fullscreenActive())showFullscreenPrompt();
}
function dialog(message:string,actions:[string,()=>void][]){
  document.getElementById('wob-screen-dialog')?.remove();
  const overlay=document.createElement('div');overlay.id='wob-screen-dialog';overlay.className='wob-screen-overlay';
  // DOM 안내의 조작이 뒤쪽 Phaser 게임 버튼으로 전달되지 않도록 한다.
  for(const name of ['pointerdown','pointerup','mousedown','mouseup','touchstart','touchend'])overlay.addEventListener(name,e=>e.stopPropagation());
  const panel=document.createElement('div');panel.className='wob-screen-panel';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');
  const text=document.createElement('p');text.textContent=message;panel.append(text);
  for(const [title,action] of actions){const b=document.createElement('button');b.textContent=title;b.onclick=()=>{overlay.remove();action();};panel.append(b);}
  overlay.append(panel);document.body.append(overlay);panel.querySelector('button')?.focus();
}
const noop=()=>{};
function externalGuide(){dialog('카카오톡 우측 상단 메뉴에서 다른 브라우저로 열기를 선택해 주세요. 메뉴 이름은 기기에 따라 다를 수 있습니다.',[['확인',noop]]);}
export function showFullscreenPrompt(){
  try{sessionStorage.setItem('wob-fullscreen-prompt','1');}catch{}
  if(kakao()){dialog('카카오톡 내부 브라우저에서는 전체 화면이 제한될 수 있습니다.',[['외부 브라우저로 열기 안내',externalGuide],['그냥 플레이하기',noop]]);return;}
  dialog('전체 화면으로 전투를 시작하시겠습니까?',[['전체 화면으로 시작',()=>{void toggleFullscreen();}],['현재 화면 유지',noop]]);
}
export async function toggleFullscreen(){
  try{if(fullscreenActive()){await document.exitFullscreen();return;}if(kakao()){externalGuide();return;}if(!document.fullscreenEnabled||!document.documentElement.requestFullscreen)throw new Error('unsupported');await document.documentElement.requestFullscreen();}
  catch{dialog('이 브라우저에서는 전체 화면을 실행할 수 없습니다. 외부 브라우저에서 다시 시도하거나 현재 화면으로 플레이해 주세요.',[['현재 화면 유지',noop]]);}
}
