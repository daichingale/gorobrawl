export const names=Object.freeze({
 HAM:'疾風',TEM:'火乃',TKH:'玄武',KEV:'晶',TNK:'金剛',AOB:'浮月',YOD:'獣牙',AMA:'光莉',MNM:'紫苑',KZ:'蒼羽',
 OKD:'灯狐',IKS:'三雲',INM:'飛燕',GNI:'響',KRS:'烈拳',MMN:'風凪',YOM:'影丸',CHA:'紅蓮',
 GMD:'双葉',MKG:'双葉',NMD:'焔',BHI:'焔',YMR:'遺月',OSG:'遺月',OMA:'月刃',KKK:'月刃',
 CYO:'轟',NKY:'轟',AOS:'誓',OMY:'誓',OSY:'鉱太',ASI:'鉱太'
});

// Only apply to game-authored strings. Player names and chat are free text.
const terms=new RegExp('\\b('+Object.keys(names).join('|')+')\\b','g');
export function arenaText(value){
 return value.replace(terms,key=>names[key]).replaceAll('語録','伝承').replace(/(?:ガニメデ|やめろお前|チャオスよ)由来。/g,'')
}
