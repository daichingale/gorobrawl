// One hibernating queue per edition. No room codes, names, profiles or messages
// are exchanged by seekers. Only the two successful sockets receive a seat.
const read=ws=>ws.deserializeAttachment();
const put=(ws,row)=>ws.serializeAttachment(row);
const live=(row,now)=>row&&!row.busy&&row.expires>now;
const range=(row,now)=>row.fast?Infinity:Math.min(800,80+Math.floor((now-row.since)/10000)*80);
export function choosePeer(me,rows,now){
 return rows.filter(r=>live(r,now)&&r.client!==me.client&&Math.abs(me.score-r.score)<=Math.min(range(me,now),range(r,now)))
  .sort((a,b)=>me.fast?a.since-b.since:Math.abs(me.score-a.score)-Math.abs(me.score-b.score)||a.since-b.since)[0]
}
export function searchRoom(ctx,req){
 const params=new URL(req.url).searchParams,client=params.get('client');
 if(!/^[a-f0-9-]{36}$/.test(client||''))return new Response('Invalid request',{status:400});
 const sockets=ctx.getWebSockets(),now=Date.now();
 for(const ws of sockets){
  const row=read(ws);
  if(row?.expires<=now||row?.client===client)ws.close(1000,'Expired')
 }
 if(sockets.length>=128)return new Response('Busy',{status:429});
 const pair=new WebSocketPair(),[front,back]=Object.values(pair);
 ctx.acceptWebSocket(back);
 put(back,{client,arena:params.get('edition')==='arena',score:Math.max(600,Math.min(1400,parseInt(params.get('score'),10)||1000)),fast:params.get('speed')==='fast',since:now,expires:now+16000,last:0});
 return new Response(null,{status:101,webSocket:front})
}
export async function searchTick(ctx,env,ws,message){
 const me=read(ws),now=Date.now();
 if(message!=='find'||!me||me.expires<=now)return ws.close(1000,'Expired');
 if(me.busy||now-me.last<1500)return;
 me.expires=now+16000;me.last=now;put(ws,me);
 const pool=new Map();
 for(const s of ctx.getWebSockets()){
  const row=read(s);
  if(s!==ws&&s.readyState===1&&row?.arena===me.arena)pool.set(row,s)
 }
 const other=choosePeer(me,[...pool.keys()],now);
 if(!other)return;
 const peer=pool.get(other),pair=[peer,ws];
 put(ws,{...me,busy:true});put(peer,{...other,busy:true});
 const code=crypto.randomUUID().replaceAll('-','').slice(0,12).toUpperCase();
 const tickets=[crypto.randomUUID(),crypto.randomUUID()];
 try{
  const room=env.ROOMS.get(env.ROOMS.idFromName((me.arena?'arena:':'')+code));
  const res=await room.fetch('https://internal/init',{method:'POST',body:JSON.stringify({code,arena:true,goro:!me.arena,tickets})});
  if(!res.ok||pair.some(s=>s.readyState!==1))throw Error('cancelled');
  pair.forEach((s,i)=>s.send(JSON.stringify({code,ticket:tickets[i],opponent:i?other.score:me.score})))
 }finally{
  for(const s of pair)try{s.close(1000,'Search complete')}catch{}
 }
}
