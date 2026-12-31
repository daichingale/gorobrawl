import {FIGHTERS,HIDDEN_FIGHTERS} from './engine.mjs';
import {recruits} from './ness.mjs';

export const storyMask=value=>Number.isInteger(value)&&value>=0&&value<64?value:0;
const slots=FIGHTERS.map((_,i)=>i);
const base=hidden=>slots.filter(i=>!FIGHTERS[i].regalia&&!hidden.some(row=>row.id===i));
const goroBase=base(HIDDEN_FIGHTERS),nessBase=base(recruits);

// Only combine server-verified account grants and the six device-local story
// flags. Never persist another player's grants on an account or socket.
export function roomRoster(members,ness=false){
 const ids=new Set(ness?nessBase:goroBase);
 let mask=0;
 for(const p of members){
  if(p.bot)continue;
  for(const i of p.unlocked??p.allowed??[])ids.add(i);
  mask|=storyMask(p.crowns)
 }
 return slots.filter(i=>{
  const form=FIGHTERS[i].regalia;
  return form?mask&(1<<(form-1)):ids.has(i)
 })
}
