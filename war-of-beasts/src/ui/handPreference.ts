export type Hand = 'left'|'right';
export function readHand():Hand|null {try{const v=localStorage.getItem('wob-hand');return v==='left'||v==='right'?v:null;}catch{return null;}}
export function saveHand(v:Hand){try{localStorage.setItem('wob-hand',v);}catch{/* storage unavailable */}}
