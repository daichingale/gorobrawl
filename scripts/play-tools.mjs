import {variants} from './variants.mjs';
import {withFilm} from './film.mjs';
import {withGallery} from './gallery.mjs';
function installPlayTools(){
 if(!document.querySelector || !$('padDesigner')?.querySelector)return;
 $('queueTrain').onclick=()=>{if(benchIndex()>=0&&!roomPractice)startRoomPractice()};
 $('quickReady').onclick=()=>{
  if(onlineSeat<0||roomState?.running)return;
  returnOnline(false);
  if(!$('onlineStart').disabled&&!roomState.seats[onlineSeat]?.ready)$('onlineStart').click()
 };
}
const styles=`
#quickReady[hidden],#queueTrain[hidden]{display:none!important}
`;
export function playTools(h,file){
 if(file.includes('/ness/'))return h;
 const patch=(s,v)=>{if(!h.includes(s))throw Error('Play tools hook missing '+s);h=h.replace(s,()=>v)};
 patch('</head>','<style>'+styles+'</style></head>');
 patch('<button id="battleQueue"','<button id="padEdit">タッチ配置</button><button id="battleQueue"');
 patch('<button id="joinQueue"','<button id="queueTrain" hidden>順番を保って練習</button><button id="joinQueue"');
 patch('<button id="rematch"','<button id="quickReady" hidden>次戦の準備</button><button id="rematch"');
 patch("roomPractice||myZone()!=='practice'","roomPractice||(myZone()!=='practice'&&benchIndex()<0)");
 patch("function resetResult(){","function resetResult(){$('quickReady').hidden=true;");
 patch('finishCamera.play(match)','finishCamera.play(match);if(mode==="online")renderQuickReady()');
 patch("function renderRoom(){if(!roomState)return;",`function renderQuickReady(){
 const seats=roomState?.seats||[],me=seats[onlineSeat],b=$('quickReady');
 b.hidden=!(scene==='game'&&mode==='online'&&match?.over&&!roomState?.running&&me&&!me.ready&&(!roomState.team||new Set(seats.filter(Boolean).map(p=>roomState.sides[p.seat])).size===2)&&seats.filter(Boolean).length>=(roomState.multi?3:2));
 b.textContent=['fixed','random'].includes(roomState?.draw)?'次戦の準備':'次の選出へ'
}
function renderRoom(){if(!roomState)return;renderQuickReady();
 $('queueTrain').hidden=benchIndex()<0;
 if(roomPractice&&onlineSeat>=0){$('padDesigner').close?.();returnOnline(false);$('onlineStatus').textContent='出番です。準備ができたら対戦開始を押してください';return}
 if(roomPractice&&benchIndex()>=0)$('arenaName').textContent='対戦待ち '+(benchIndex()+1)+'番目 ・ 練習中';
 `);
 patch("textContent='個人練習室 / '+match.stage.name","textContent=benchIndex()>=0?'対戦待ち '+(benchIndex()+1)+'番目 ・ 練習中':'個人練習室 / '+match.stage.name");
 return variants(withFilm(withGallery(h.replace('</script>',()=>';('+installPlayTools.toString()+')();</script>'))))
}
