import {emptyCampaign,normalizeCampaign,type CampaignState} from '../game/campaignProgress';
const key='wob-campaign-v1';
let session=emptyCampaign(),sessionOnly=false;
export function readCampaign():CampaignState{
 try{const raw=sessionOnly?null:localStorage.getItem(key);if(raw!==null)session=normalizeCampaign(JSON.parse(raw));}catch{/* unavailable storage */}
 return normalizeCampaign(session);
}
export function saveCampaign(state:CampaignState):boolean{
 session=normalizeCampaign(state);
 try{localStorage.setItem(key,JSON.stringify(session));sessionOnly=false;return true;}catch{sessionOnly=true;return false;}
}
