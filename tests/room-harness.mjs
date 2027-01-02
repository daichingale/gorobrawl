const RealResponse=globalThis.Response;
globalThis.Response=class extends RealResponse{constructor(body,init){if(init?.status===101){super(null,{status:200});Object.defineProperty(this,'status',{value:101});this.webSocket=init.webSocket}else super(body,init)}};
class WS{constructor(){this.readyState=1;this.messages=[];this.bufferedAmount=0}send(msg){this.peer.messages.push(JSON.parse(msg))}serializeAttachment(a){this.attachment=structuredClone(a)}deserializeAttachment(){return structuredClone(this.attachment)}close(){this.readyState=3;this.peer.readyState=3}}
globalThis.WebSocketPair=class{constructor(){let a=new WS(),b=new WS();a.peer=b;b.peer=a;return {0:a,1:b}}};
class Storage{constructor(){this.m=new Map();this.q=Promise.resolve()}async get(k){return structuredClone(this.m.get(k))}async put(k,v){this.m.set(k,structuredClone(v))}async delete(k){return this.m.delete(k)}transaction(f){let p=this.q.then(()=>f(this));this.q=p.catch(()=>{});return p}}
class CTX{constructor(){this.storage=new Storage();this.sockets=[];this.ready=Promise.resolve()}blockConcurrencyWhile(f){this.ready=f()}getWebSockets(){return this.sockets.filter(s=>s.readyState===1)}acceptWebSocket(s){this.sockets.push(s)}}
function NS(Cls,env){const objects=new Map();return {objects,idFromName:n=>n,get(n){if(!objects.has(n)){let ctx=new CTX();objects.set(n,{ctx,instance:new Cls(ctx,env)})}return {fetch:async(url,init)=>{let {ctx,instance}=objects.get(n);await ctx.ready;return instance.fetch(url instanceof Request?url:new Request(url,init))}}}}}
export {NS,CTX,Storage,WS};
