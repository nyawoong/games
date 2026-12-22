import {normalizeFeedbackMode,type FeedbackMode} from '../data/combatFeedback';
const key='wob-combat-feedback';
export function readFeedbackMode():FeedbackMode {try{return normalizeFeedbackMode(localStorage.getItem(key));}catch{return 'key';}}
export function saveFeedbackMode(mode:FeedbackMode){try{localStorage.setItem(key,mode);}catch{/* session mode continues */}}
