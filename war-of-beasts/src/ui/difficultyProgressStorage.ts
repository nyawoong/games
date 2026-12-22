import {emptyProgress,normalizeProgress,type DifficultyProgress} from '../game/difficultyProgress';
const key='wob-difficulty-progress-v1';
let session=emptyProgress();
let sessionOnly=false;
export function readDifficultyProgress():DifficultyProgress{
 try{const raw=sessionOnly?null:localStorage.getItem(key);if(raw!==null)session=normalizeProgress(JSON.parse(raw));}catch{/* 저장소 불가 시 세션 기록 유지 */}
 return normalizeProgress(session);
}
export function saveDifficultyProgress(progress:DifficultyProgress):boolean{
 session=normalizeProgress(progress);
 try{localStorage.setItem(key,JSON.stringify(session));sessionOnly=false;return true;}catch{sessionOnly=true;return false;}
}
