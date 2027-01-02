const aliases={
 HAM:'疾風',TEM:'火乃',TKH:'玄武',KEV:'晶',TNK:'金剛',AOB:'浮月',YOD:'獣牙',AMA:'光莉',MNM:'紫苑',KZ:'蒼羽',
 OKD:'灯狐',IKS:'三雲',INM:'飛燕',GNI:'響',KRS:'烈拳',MMN:'風凪',YOM:'影丸',CHA:'紅蓮',
 GMD:'双葉',MKG:'双葉',NMD:'焔',BHI:'焔',YMR:'遺月',OSG:'遺月',OMA:'月刃',KKK:'月刃',
 CYO:'轟',NKY:'轟',AOS:'誓',OMY:'誓',OSY:'鉱太',ASI:'鉱太'
};

// GOROBRAWL display names. Edit only the value on the right. Numeric saves,
// gameplay roles, achievements and the public Arena edition are independent.
export const goroNames=Object.freeze({
 疾風:'HAM',火乃:'TEM',玄武:'TKH',晶:'KEV',金剛:'TNK',浮月:'AOB',獣牙:'YOD',光莉:'AMA',紫苑:'MNM',蒼羽:'KZ',
 灯狐:'OKD',三雲:'IKS',飛燕:'INM',響:'GNI',烈拳:'KRS',風凪:'MMN',影丸:'YOM',紅蓮:'CHA',
 双葉:'MKG',焔:'BHI',遺月:'OSG',月刃:'KKK',轟:'NKY',誓:'OMY',鉱太:'ASI',
 夜鈴:'NTW',羽音:'TST',虎珀:'MWK',熊守:'DUH',長鼻:'HNZ',眠樹:'KTN',疾鼬:'IKG',小麦:'YKB',歯車:'TSR',翠助:'AYY',燐:'IPK',
 蒼嵐:'蒼嵐',ヴァルガ:'ヴァルガ',リュシアン:'リュシアン',鴉葬:'鴉葬',レオナ:'レオナ',グレン:'グレン',シルヴァ:'シルヴァ',ミレイア:'ミレイア',緋雨:'緋雨',白澪:'白澪'
});

const current=Object.fromEntries(Object.entries(goroNames).filter(([name,id])=>name!==id).map(([name,id])=>[id,name]));
export const names=Object.freeze(aliases);
const translations={...names,...current};
// Only apply to game-authored strings. Player names and chat are free text.
const terms=new RegExp('(?<![A-Za-z0-9_])('+Object.keys(translations).join('|')+')(?![A-Za-z0-9_])','g');
export function arenaText(value){
 return value.replace(terms,key=>translations[key]).replaceAll('語録','伝承').replace(/(?:ガニメデ|やめろお前|チャオスよ)由来。/g,'')
}

