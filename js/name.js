/* 問卜 · 姓名學(五格剖象法)
   天格、人格、地格、外格、總格 + 三才五行 + 81 數理。筆劃用康熙字典筆劃，內置常用字表，用家可以自己改。 */
(function(){
'use strict';

/* ---------- 常用字康熙筆劃(部首按原字計) ---------- */
const STROKE_SRC = {
  1:'一乙',
  2:'二人丁力乃又',
  3:'三大小山千子士也久川女上下夕工弓于凡',
  4:'四王文方天元中心月日木水火仁允公少尤牛丹云今午友太夫孔尹毛化介卞戈斗井巴',
  5:'五正永玉田白石立由甲申民世弘冬左右平古司史用包丘加功可本生甘以令仙代台兄半巧玄必冉召',
  6:'六安宇光吉名同守存年先好如字竹米羊羽西朱伊任仲全共再印向旭帆早有百圭合后舟至色伍朴匡衣亦多列臣妃',
  7:'七李吳何宋杜呂余伯伸佑作克利君均孝宏希廷志忍成杏材村束步秀谷貝赤辰里良見言角足車身江池汐汝初判妙妤吟告吾呈岑延彤孜甫',
  8:'八林周金明東青雨昌欣宜宗定尚岳幸庚忠念承昊昇旺朋杰松枝武玖典卓受和坤奇孟季宛岩佳依佩來侑兩其秉知社沈汪沙汶沐沛沁長屈易房昆杭炎牧空采姍冼昕官',
  9:'九俊信保冠南品奕姿威宣帥彥思春昭星映柏柔泉亮軍建飛香虹盈紅紀貞美姚施侯柯姜招泓勇玥炫宥拓泳波怡芊秋皇狐',
  10:'十馬唐袁容翁祝洪凌家軒恩玲珊珍珈芝芷芯花芳芬祖神桐桂栩城峰峻宸庭晉娟娥真素倩夏展洋高徐殷秦原恆徒孫',
  11:'張梁許崔胡麥區符曹康偉浩健強國敏朗彬啟堅望基培堂得御崇常晨晞晟悅婉婕婧紫彩曼悠梓梅雪紹翊羚若英苗苡甜振海胤祥珮尉',
  12:'黃曾程彭邱邵傅喬單植馮傑雄智斌晴森深清淳淑淇惠情婷媚媛雅雯雲晶景朝期能勝堯善喜順凱博登策貴越富嵐斐然童翔結絲棠超皓迪茜茵焯詠鈞理',
  13:'楊莫雷湯游阿郁楷楓煒照聖資鼎傳慈敬暖新楚業義琳琪琦琛莉荷詩頌靖愛意愉揚微羨筱祺裕鈺渝煜廉暉傲',
  14:'溫熊廖甄翟裴嘉豪華榮銘誠瑜瑞瑋福禎維綸鳴寧碩誌賓齊源滔溢溪菁菲綺綠翠語碧精綾爾榕銀暢彰愷銓鳳嫣端睿通',
  15:'劉郭葉歐黎樊練談萬葛慕德輝樂毅賢廣慶緯逸進慧瑩瑤萱葆漢滿嬌儀影徵衛誼賜熠磊蝶緣鋒寬霆',
  16:'陳盧潘賴霍鮑陸陶駱諸錢樹橋儒穎靜霖興潤澄潔叡錦曉燁樺翰諾璇瑾璋臻澐霏都學達道運勳錫默蓉蓓龍憲橙燕凝',
  17:'謝蔡鍾韓鄒鄔蔣陽隆鴻聰澤謙鍵駿璟禧蔚遠遙憶燦霞黛蓮',
  18:'蕭魏簡聶濤禮璐環蕙翹鎮豐騏曜謹顏璧濱',
  19:'鄭鄧譚關龐薛麗薇蕾鵬麒韻遲',
  20:'羅嚴耀騰瀚馨覺齡曦寶藍',
  21:'顧露鶴藝瓏鶯',
  22:'蘇龔鄺驍權懿',
  23:'蘭麟',
  24:'靈鑫靄',
  25:'灝'
};
const STROKES = {};
for (const [n, s] of Object.entries(STROKE_SRC)) for (const ch of s) STROKES[ch] = +n;
const COMPOUND = ['歐陽','司徒','上官','諸葛','司馬','尉遲','端木','皇甫','公孫','令狐','東方','夏侯','慕容','西門','長孫','宇文','軒轅','呼延','万俟'];

/* ---------- 81 數理 ---------- */
const L81 = [null,
  ['吉','太極之數','萬物開泰嘅開始數，頭腦清晰、有始有終，容易得到名譽同財富。不過 1 好少單獨出現喺五格，多數係虛數。'],
  ['凶','兩儀之數','混沌未定、容易分離。意志易動搖，做事進退兩難，要靠身邊人扶持先穩定到。'],
  ['吉','三才之數','天地人和，名利雙收。聰明有才、積極進取，容易得到賞識，性格開朗。'],
  ['凶','四象之數','萬物待發，容易遇到挫折，努力好易被埋沒；要注意身體同情緒低落。'],
  ['吉','五行俱權','陰陽調和、福祿長壽。身心健康、家庭和睦，做人圓融，容易得人信任。'],
  ['吉','六爻之數','安穩餘慶、天德地祥。家運興隆，一生較平穩富足，有福氣。'],
  ['吉','七政之數','精悍獨立、有權威。意志堅強、行動力高，但過剛易折，要防同人硬碰。'],
  ['吉','八卦之數','意志剛健、努力發達。勤奮踏實，靠毅力克服困難，先苦後甜。'],
  ['凶','大成之數','利去功空。有才華但容易懷才不遇，人生大起大落，要防孤獨同財困。'],
  ['凶','終結之數','萬事終局、充滿損耗。容易做咗好多但收成少，要防空虛感同意外。'],
  ['吉','旱苗逢雨','萬物更新、穩健發展。好似乾旱遇到雨水，有貴人幫手，可以重建家運、穩步上揚。'],
  ['凶','掘井無泉','意志薄弱、外祥內苦。容易好高騖遠、孤立無援，做事要量力而為。'],
  ['吉','春日牡丹','才藝多能、智謀奇略。聰明有學識，處世圓滑，好容易出人頭地。'],
  ['凶','破兆之數','家庭緣薄、容易孤獨。人際同家庭緣分較淡，做事易受挫，要主動經營關係。'],
  ['吉','福壽之數','福壽圓滿、富貴榮譽。性格溫和有人緣，得上級提攜，家庭幸福。'],
  ['吉','厚重之數','貴人得助、德望兼備。有領導力、得眾望，可以成就大業，人緣好。'],
  ['吉','剛強之數','權威剛強、突破萬難。意志堅定、有主見，但要防太固執唔聽人講。'],
  ['吉','鐵鏡重磨','權威顯達、博得名利。有毅力、目標清晰，容易達成目標；要學識包容。'],
  ['凶','多難之數','風雲蔽日、辛苦重來。有才智但多波折，容易遇到阻滯同人事困擾。'],
  ['凶','屋下藏金','非業破運、進退兩難。運勢唔穩定，計劃容易落空，要穩陣行事。'],
  ['吉','明月中天','光風霽月、萬物確立。獨立有領導力，可以白手興家；女性用則嫌太強，感情上要學識放軟。'],
  ['凶','秋草逢霜','困難疾弱、有志難伸。做事容易半途而廢，要防健康同意志力不足。'],
  ['吉','壯麗之數','旭日東升、名顯四方。有威勢，事業蒸蒸日上；女性用則嫌太強，容易壓過伴侶。'],
  ['吉','掘藏得金','家門餘慶、金錢豐盈。白手成家，財運好，愈老愈好。'],
  ['吉','英俊之數','資性英敏、才能奇特。聰明有個性，但講嘢太直容易得罪人，要修飾言辭。'],
  ['凶','變怪之數','變怪奇異、波瀾重疊。有英雄氣質但人生多起伏，感情同家庭容易有變數。'],
  ['半吉','增長之數','慾望無止、自我強烈。前半生有成就，但要防被人批評同中年波折。'],
  ['凶','闊水浮萍','遭難之數。一生多變動，好似浮萍，家緣較薄，容易離鄉別井。'],
  ['吉','智謀之數','財力歸集、名聞海內。有智慧有財運，但慾望大，要知足先常樂。'],
  ['半吉','非運之數','沉浮不定、吉凶難分。好似賭局，成敗難料，要穩健行事唔好投機。'],
  ['吉','春日花開','智勇得志、博得名利。有智有勇，得人擁戴，事業穩步發展，家庭和樂。'],
  ['吉','寶馬金鞍','僥倖多望、貴人得助。機會多、貴人運強，容易因為人緣同運氣而成功。'],
  ['吉','旭日升天','鸞鳳相會、名聞天下。有才有權、家門隆昌；女性用則嫌太強。'],
  ['凶','破家之數','見識短小、辛苦遭逢。容易遇到突然變故，要防家庭不和同財困。'],
  ['吉','高樓望月','溫和平靜、智達通暢。性格溫和，適合文藝學術，一生平穩。'],
  ['凶','波瀾重疊','沉浮萬狀、俠肝義膽。講義氣但多勞碌，容易為人犧牲而損己。'],
  ['吉','猛虎出林','權威顯達、熱誠忠信。忠實可靠、有權威，得人信任，事業有成。'],
  ['半吉','磨鐵成針','意志略弱、刻意經營。有藝術技藝才華，宜從事技術文藝，唔宜掌大權。'],
  ['吉','富貴榮華','財帛豐盈、暗藏險象。富貴有權，但盛極必衰，要居安思危。'],
  ['凶','退安之數','智謀膽力、冒險投機。有膽識但好投機，得失起伏大，宜退守。'],
  ['吉','有德之數','純陽獨秀、德高望重。德才兼備、有領導力，前途光明，好受人尊重。'],
  ['凶','寒蟬在柳','博識多能、難以專一。多才多藝但樣樣識少少，容易事倍功半。'],
  ['凶','散財之數','外祥內苦、雨夜之花。表面風光內裡辛苦，要防錢財流失同感情虛浮。'],
  ['凶','煩悶之數','暗藏慘淡。容易遇到困難同煩惱，心力交瘁，要多照顧心理健康。'],
  ['吉','順風之數','新生泰和、一帆風順。有智慧有遠見，做事順利，可成大業。'],
  ['凶','浪裡淘金','載寶沉舟。要經歷好多困難先成功，勞多功少，要堅持。'],
  ['吉','點石成金','花開之象、萬事如意。同人合作容易成功，福祿綿長，家庭美滿。'],
  ['吉','古松立鶴','智謀兼備、德量榮達。有智慧有德行，好適合做顧問或者軍師角色。'],
  ['半吉','轉變之數','吉臨則吉、凶來則凶。運勢隨環境轉變好大，要謹慎揀環境同朋友。'],
  ['半吉','小舟入海','一成一敗、吉凶參半。先得後失，要提防晚運，早作準備。'],
  ['半吉','沉浮之數','盛衰交加、波瀾重疊。一生有起有跌，宜守成唔好冒進。'],
  ['吉','達眼之數','卓識達眼、先見之明。有眼光，識得把握時機，能夠成功。'],
  ['半吉','曲卷難星','外祥內患。前半生好後半生差或者相反，要居安思危。'],
  ['凶','石上栽花','雖用心計、事難遂願。辛苦多收成少，要調整方法。'],
  ['半吉','善惡之數','外美內苦、和順不足。外表風光內有隱憂，要堅持先有好結果。'],
  ['凶','浪裡行舟','歷盡艱辛、四周障礙。欠缺實行力，容易錯過機會。'],
  ['吉','日照春松','寒雪青松、堅忍不拔。經歷困難之後有成就，愈磨愈強。'],
  ['半吉','晚行遇月','沉浮多端、先苦後甜。早年辛苦，晚年幸福。'],
  ['凶','寒蟬悲風','意志衰退、缺乏忍耐。欠缺毅力，難以成事，要培養恆心。'],
  ['凶','無謀之數','漂泊不定、黑暗無光。方向唔清，容易迷失，要搵定目標。'],
  ['吉','牡丹芙蓉','花開富貴、名利雙收。運勢好，但要修身養性，防驕傲。'],
  ['凶','衰敗之數','內外不和、志望難達。基礎不穩，容易內憂外患。'],
  ['吉','舟出平海','富貴榮華、身心安泰。萬事順利，家庭幸福。'],
  ['凶','非命之數','骨肉分離、孤獨悲愁。運勢多阻滯，要防家庭變故。'],
  ['吉','巨流歸海','天長地久、家運隆昌。福壽綿長，事事順遂。'],
  ['凶','岩頭步馬','進退維谷、艱難不堪。內外不和，要防信用受損。'],
  ['吉','順風通達','天賜良機、萬事如意。事業順利，家道興隆。'],
  ['吉','順風吹帆','智慮周密、集眾信達。有發明創造才能，得人信任。'],
  ['凶','非業之數','坐立不安、處世多難。容易不安定，要注意身體。'],
  ['凶','殘菊逢霜','寂寞無常、慘淡憂愁。容易覺得空虛，要主動建立支援網絡。'],
  ['半吉','石上金花','內心勞苦。有貴人運，但欠缺實行力，要將諗法落實。'],
  ['凶','勞苦之數','外表吉祥、內實辛苦。先甜後苦，要為晚年打算。'],
  ['半吉','無勇之數','志高力微。志氣高但能力未追上，宜踏實一步步嚟。'],
  ['凶','殘菊經霜','秋葉寂寞。容易徒勞，要防虛度光陰。'],
  ['半吉','退守之數','發跡甚遲、守成則吉。宜守不宜進，穩健為上。'],
  ['凶','離散之數','傾覆離散。家緣淡薄，做事要防失敗，宜保守。'],
  ['半吉','半吉之數','家庭有悅、半吉半凶。前半生好運，後半生要小心。'],
  ['凶','晚苦之數','禍福參半。中年前發達，晚年較辛苦，要早作準備。'],
  ['凶','雲頭望月','身疲力盡、窮迫不伸。欠缺精神力，難以施展抱負。'],
  ['凶','遁吉之數','辛苦不絕。一生多勞，宜修身養性、知足常樂。'],
  ['吉','萬物回春','還本歸元、吉祥重疊。81 返到 1 嘅好運，有成功發達之象。']
];
const luck = n => { let k = n; while (k > 81) k -= 80; return { k, j: L81[k][0], t: L81[k][1], d: L81[k][2] }; };
const STRONG_F = [21, 23, 33, 39];

/* ---------- 五行 ---------- */
const elOf = n => ['水','木','木','火','火','土','土','金','金','水'][n % 10];
const SHENG = { '木':'火', '火':'土', '土':'金', '金':'水', '水':'木' };
const KE = { '木':'土', '土':'水', '水':'火', '火':'金', '金':'木' };
function rel(a, b) { // a 對 b
  if (a === b) return 'same';
  if (SHENG[a] === b) return 'aShengB';
  if (SHENG[b] === a) return 'bShengA';
  if (KE[a] === b) return 'aKeB';
  return 'bKeA';
}
const EL_COL = { '木':'#7fd6c2', '火':'#ff7a7a', '土':'#f2c879', '金':'#e8e2ff', '水':'#8fb8ff' };
const EL_TXT = {
  '木':{ p:'仁慈、上進、有理想，好似樹木咁慢慢成長；為人正直，但有時固執。', love:'愛得溫和長情，重視一齊成長；需要伴侶支持你嘅理想，唔鍾意被壓迫。' },
  '火':{ p:'熱情、急性子、表現慾強，行動力高，感染力強；但脾氣嚟得快。', love:'愛得熱烈主動，鍾意浪漫同表白；要小心衝動同熱度來去太快。' },
  '土':{ p:'穩重、誠實、重信用，做事踏實，包容力強；但有時太保守。', love:'愛得實際可靠，重承諾同家庭；唔擅長浪漫，但係好好嘅長期伴侶。' },
  '金':{ p:'果斷、有原則、重義氣，做事俐落；但講嘢可能太硬。', love:'愛得有原則，重忠誠，要求清楚；要學識柔軟啲表達關心。' },
  '水':{ p:'聰明、靈活、感受力強，適應力好；但容易思慮過多、情緒多變。', love:'愛得細膩有情趣，好識體貼；要小心猶豫不決同情緒化。' }
};
// 天→人(成功運)、人→地(基礎運、感情家庭)
const SUCCESS = {
  aShengB:'天格生人格：得到長輩、上司同家族嘅提攜，成功路比較順，容易遇到貴人。',
  bShengA:'人格生天格：你好孝順、肯為上級同家族付出，成功要靠自己努力，辛苦但有成果。',
  same:'天人比和：同上級長輩相處融洽，成功平穩，冇咩大阻力。',
  aKeB:'天格剋人格：容易受上級、環境壓力，成功要比人付出多啲努力，亦要注意壓力引起嘅身體問題。',
  bKeA:'人格剋天格：有主見、唔易服人，偏向自己闖；同上級容易有意見分歧。'
};
const BASE = {
  aShengB:'人格生地格：你喺關係入面係付出嗰個，照顧伴侶、家人同下屬，佢哋好受惠；但要小心付出太多覺得攰同委屈。',
  bShengA:'地格生人格：你得到伴侶、家人同下屬支持，感情有依靠，家庭係你嘅力量來源——對感情好有利。',
  same:'人地比和：你同伴侶、家人價值觀相近，相處和諧；要小心太相似而缺少火花。',
  aKeB:'人格剋地格：你喺關係入面比較強勢，容易想管住或者改變對方；學識尊重同放手，感情會更好。',
  bKeA:'地格剋人格：容易覺得被伴侶、家庭或者環境壓住，感情壓力大；要建立界線，有咩唔開心要講出嚟。'
};
function sancaiScore(t, r, d) {
  const s1 = { aShengB:2, same:1, bShengA:0, aKeB:-2, bKeA:-1 }[rel(t, r)];
  const s2 = { bShengA:2, same:1, aShengB:0, bKeA:-2, aKeB:-1 }[rel(r, d)];
  const s = s1 + s2;
  return s >= 3 ? ['大吉','good'] : s >= 1 ? ['吉','good'] : s === 0 ? ['中平',''] : s >= -2 ? ['凶','bad'] : ['大凶','bad'];
}

/* ---------- 五格計算 ---------- */
function grids(sur, giv) {
  const S = sur.reduce((a, b) => a + b, 0), G = giv.reduce((a, b) => a + b, 0);
  const tian = sur.length === 1 ? S + 1 : S;
  const ren = sur[sur.length - 1] + giv[0];
  const di = giv.length === 1 ? G + 1 : G;
  const zong = S + G;
  const wai = Math.max(2, tian + di - ren);
  return { tian, ren, di, wai, zong };
}

/* ---------- 介面 ---------- */
const CSS = `
#v-name .nm-in{display:grid;gap:14px;grid-template-columns:minmax(0,1fr) minmax(0,2fr)}
@media(max-width:520px){#v-name .nm-in{grid-template-columns:1fr}}
#v-name .strokes{display:flex;flex-wrap:wrap;gap:12px}
#v-name .sk{display:grid;gap:6px;justify-items:center;background:var(--bg);border:1px solid var(--line);border-radius:14px;padding:10px 12px;width:92px}
#v-name .sk .ch{font-family:var(--serif);font-size:34px;line-height:1.1}
#v-name .sk.sur .ch{color:var(--gold)}
#v-name .sk.giv .ch{color:var(--rose)}
#v-name .sk input{text-align:center;min-height:40px;padding:6px}
#v-name .sk.miss{border-color:var(--red)}
#v-name .sk small{font-size:12px;color:var(--mute)}
#v-name .diag{display:grid;place-items:center}
#v-name .diag svg{width:100%;max-width:460px;height:auto}
#v-name .gcards{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr))}
#v-name .gc{background:var(--panel);border:1px solid var(--line);border-radius:var(--r);padding:16px;display:grid;gap:6px}
#v-name .gc .n{display:flex;align-items:baseline;gap:10px}
#v-name .gc .n b{font-family:var(--serif);font-size:36px;line-height:1}
#v-name .gc.main{border-color:var(--gold)}
#v-name .jx{display:inline-block;padding:1px 10px;border-radius:999px;font-size:13px;font-weight:500}
#v-name .jx.g{background:#7fd6c222;color:var(--teal)}#v-name .jx.b{background:#ff7a7a22;color:var(--red)}#v-name .jx.m{background:#f2c87922;color:var(--gold)}
#v-name .sc{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-family:var(--serif);font-size:22px}
#v-name .sc span.e{display:inline-grid;place-items:center;width:46px;height:46px;border-radius:50%;border:2px solid}
#v-name .sc i{font-style:normal;font-size:14px;color:var(--mute);font-family:var(--sans)}
#v-name details summary{cursor:pointer;color:var(--gold)}
`;

let root;
function render(r) {
  root = r;
  if (!document.getElementById('nmx-css')) { const st = document.createElement('style'); st.id = 'nmx-css'; st.textContent = CSS; document.head.appendChild(st); }
  const last = F.store.get('name:last', { sur:'', giv:'', ov:{} });
  root.innerHTML = `<div class="head"><span class="tag">五格剖象法</span><h2>姓名學</h2><p>輸入中文姓名，計天格、人格、地格、外格、總格同三才五行，睇個名對性格、運勢同感情嘅影響。</p></div>
  <div class="panel stack">
    <div class="nm-in">
      <label class="field"><span>姓(複姓如歐陽、司徒照打)</span><input type="text" id="nx-sur" maxlength="2" value="${F.esc(last.sur)}" placeholder="陳" autocomplete="off"></label>
      <label class="field"><span>名</span><input type="text" id="nx-giv" maxlength="3" value="${F.esc(last.giv)}" placeholder="大文" autocomplete="off"></label>
    </div>
    <div id="nx-sk"></div>
    <details class="note"><summary>康熙筆劃點計？</summary>
      <p style="margin-top:8px">姓名學用《康熙字典》筆劃，部首要用返原本嘅字計：氵= 水 4 劃、扌= 手 4、忄= 心 4、艹= 艸 6、左邊阝= 阜 8、右邊阝= 邑 7、王字旁 = 玉 5、礻= 示 5、衤= 衣 6、月(肉)= 肉 6、辶= 辵 7、犭= 犬 4。數字字按數值計：一 1、二 2、三 3、四 4、五 5、六 6、七 7、八 8、九 9、十 10。</p>
      <p>例如：泓 = 水 4 + 弘 5 = 9;蔡 = 艸 6 + 祭 11 = 17。內置字表只有常用字，唔喺字表或者你想改，直接改數字就得。</p></details>
    <div class="row"><button class="btn rose" type="button" id="nx-go">分析個名</button></div>
  </div>
  <div id="nx-out"></div>`;
  const ov = last.ov || {};
  const sync = () => buildStrokes(ov);
  F.$('#nx-sur', root).addEventListener('input', sync);
  F.$('#nx-giv', root).addEventListener('input', sync);
  F.$('#nx-go', root).onclick = () => analyse(ov, true);
  buildStrokes(ov);
  if (last.sur && last.giv) analyse(ov, false);
}

const cjk = s => [...String(s).replace(/\s/g, '')].filter(c => /\p{Script=Han}/u.test(c));
function buildStrokes(ov) {
  const sur = cjk(F.$('#nx-sur', root).value), giv = cjk(F.$('#nx-giv', root).value);
  const box = F.$('#nx-sk', root);
  if (!sur.length && !giv.length) { box.innerHTML = '<p class="note">打咗姓名之後，呢度會顯示每個字嘅康熙筆劃。</p>'; return; }
  const cell = (ch, i, kind) => {
    const v = ov[ch] ?? STROKES[ch] ?? '';
    return `<label class="sk ${kind}${v === '' ? ' miss' : ''}"><span class="ch">${F.esc(ch)}</span><input type="number" min="1" max="64" inputmode="numeric" data-ch="${F.esc(ch)}" value="${v}" aria-label="${F.esc(ch)} 嘅康熙筆劃"><small>${ov[ch] != null ? '你改咗' : STROKES[ch] ? '字表' : '請填'}</small></label>`;
  };
  box.innerHTML = `<div class="strokes">${sur.map((c, i) => cell(c, i, 'sur')).join('')}${giv.map((c, i) => cell(c, i, 'giv')).join('')}</div>`;
  F.$$('input', box).forEach(inp => inp.addEventListener('input', () => {
    const ch = inp.dataset.ch, v = parseInt(inp.value, 10);
    if (v > 0) { if (v === STROKES[ch]) delete ov[ch]; else ov[ch] = v; } else delete ov[ch];
    inp.closest('.sk').classList.toggle('miss', !(v > 0));
    inp.nextElementSibling.textContent = ov[ch] != null ? '你改咗' : STROKES[ch] ? '字表' : '請填';
  }));
}

function diagram(sur, giv, sv, gv, g) {
  const chars = [];
  if (sur.length === 1) chars.push({ c:'', v:1, virt:true });
  sur.forEach((c, i) => chars.push({ c, v: sv[i], k:'sur' }));
  giv.forEach((c, i) => chars.push({ c, v: gv[i], k:'giv' }));
  if (giv.length === 1) chars.push({ c:'', v:1, virt:true });
  const n = chars.length, rowH = 62, top = 20, W = 520, H = top + n * rowH + 70, cx = 250;
  const yMid = i => top + i * rowH + rowH / 2;
  let s = `<svg viewBox="95 0 370 ${H}" role="img" aria-label="五格圖" font-family="Noto Sans TC,sans-serif">`;
  chars.forEach((ch, i) => {
    const y = yMid(i);
    s += ch.virt
      ? `<rect x="${cx - 26}" y="${y - 24}" width="52" height="48" rx="10" fill="none" stroke="#3a2f5c" stroke-dasharray="4 4"/><text x="${cx}" y="${y + 6}" text-anchor="middle" font-size="15" fill="#7f72a3">虛 1</text>`
      : `<rect x="${cx - 26}" y="${y - 24}" width="52" height="48" rx="10" fill="#251d3e" stroke="${ch.k === 'sur' ? '#f2c879' : '#ff8fa8'}"/><text x="${cx}" y="${y + 11}" text-anchor="middle" font-family="Noto Serif TC,serif" font-size="30" fill="${ch.k === 'sur' ? '#f2c879' : '#ff8fa8'}">${F.esc(ch.c)}</text><text x="${cx + 40}" y="${y + 6}" font-size="15" fill="#b8abd6">${ch.v}</text>`;
  });
  const lastSur = (sur.length === 1 ? 1 : 0) + sur.length - 1, firstGiv = lastSur + 1;
  const br = (i0, i1, x, lab, val, col, side) => {
    const y0 = yMid(i0) - 16, y1 = yMid(i1) + 16, ym = (y0 + y1) / 2, d = side === 'r' ? 12 : -12;
    const j = luck(val);
    const jc = j.j === '吉' ? '#7fd6c2' : j.j === '凶' ? '#ff7a7a' : '#f2c879';
    const tx = side === 'r' ? x + d + 10 : x + d - 10, anc = side === 'r' ? 'start' : 'end';
    return `<path d="M${x} ${y0}h${d}V${y1}h${-d}" fill="none" stroke="${col}" stroke-width="1.6"/>
    <text x="${tx}" y="${ym - 4}" text-anchor="${anc}" font-size="15" fill="${col}">${lab}</text>
    <text x="${tx}" y="${ym + 20}" text-anchor="${anc}" font-family="Noto Serif TC,serif" font-size="22" font-weight="700" fill="#f4eefc">${val}<tspan font-size="13" font-family="Noto Sans TC,sans-serif" fill="${jc}" dx="6">${j.j}</tspan></text>`;
  };
  s += br(0, lastSur, 320, '天格', g.tian, '#b8abd6', 'r');
  s += br(lastSur, firstGiv, 380, '人格', g.ren, '#f2c879', 'r');
  s += br(firstGiv, n - 1, 320, '地格', g.di, '#ff8fa8', 'r');
  s += br(0, n - 1, 180, '外格', g.wai, '#7fd6c2', 'l');
  const yb = top + n * rowH + 30, j = luck(g.zong), jc = j.j === '吉' ? '#7fd6c2' : j.j === '凶' ? '#ff7a7a' : '#f2c879';
  s += `<path d="M${cx - 70} ${yb - 18}q70 18 140 0" fill="none" stroke="#f2c879" stroke-opacity=".7"/>
  <text x="${cx}" y="${yb + 12}" text-anchor="middle" font-size="15" fill="#f2c879">總格 <tspan font-family="Noto Serif TC,serif" font-size="22" font-weight="700" fill="#f4eefc">${g.zong}</tspan><tspan font-size="13" fill="${jc}" dx="6">${j.j}</tspan></text></svg>`;
  return s;
}

function analyse(ov, save) {
  const out = F.$('#nx-out', root);
  const sur = cjk(F.$('#nx-sur', root).value), giv = cjk(F.$('#nx-giv', root).value);
  if (!sur.length || !giv.length) { out.innerHTML = '<div class="panel" style="margin-top:18px"><p class="bad" style="margin:0">請輸入姓同名。</p></div>'; return; }
  if (sur.length > 2) { out.innerHTML = '<div class="panel" style="margin-top:18px"><p class="bad" style="margin:0">姓最多兩個字(複姓)。</p></div>'; return; }
  const get = ch => ov[ch] ?? STROKES[ch];
  const sv = sur.map(get), gv = giv.map(get);
  const missing = [...sur, ...giv].filter(ch => !(get(ch) > 0));
  if (missing.length) { out.innerHTML = `<div class="panel" style="margin-top:18px"><p class="bad" style="margin:0">「${F.esc([...new Set(missing)].join('、'))}」唔喺內置字表，請喺上面填返康熙筆劃。</p></div>`; return; }
  const full = sur.join('') + giv.join('');
  const g = grids(sv, gv);
  const L = { tian: luck(g.tian), ren: luck(g.ren), di: luck(g.di), wai: luck(g.wai), zong: luck(g.zong) };
  const E = { tian: elOf(g.tian), ren: elOf(g.ren), di: elOf(g.di) };
  const r1 = rel(E.tian, E.ren), r2 = rel(E.ren, E.di);
  const [sc, scCls] = sancaiScore(E.tian, E.ren, E.di);
  const female = F.hasProfile('me') && F.profile('me').gender === '女';
  const jcls = j => j === '吉' ? 'g' : j === '凶' ? 'b' : 'm';
  const loveShort = { aShengB:'你係付出照顧嗰個', bShengA:'得到伴侶同家人支持', same:'同伴侶價值觀相近', aKeB:'你喺關係入面比較強勢', bKeA:'容易覺得被感情壓住' }[r2];
  const goodCount = ['ren','di','zong','wai'].filter(k => L[k].j === '吉').length;
  const lead = `「${full}」人格 ${g.ren}(${L.ren.j})、三才${E.tian}${E.ren}${E.di}屬${sc}；感情上${loveShort}。`;

  const GRID = [
    ['ren','人格','主運 · 最重要','代表你嘅核心性格同一生主要運勢，亦係同人相處嘅核心。', true],
    ['di','地格','前運 · 感情家庭','代表 36 歲前嘅運勢、青少年時期，亦代表伴侶、子女同下屬——睇感情要睇佢。'],
    ['zong','總格','後運 · 中晚年','代表 36 歲後嘅運勢同人生總結果。'],
    ['wai','外格','副運 · 社交','代表外在環境、朋友同社交關係，亦係「外緣」。'],
    ['tian','天格','祖運 · 先天','由姓氏決定，代表祖先同父母，本身唔論吉凶，主要用嚟配三才。']
  ];
  out.innerHTML = `<div class="out">
    <div class="answer"><p class="lead">${F.esc(lead)}</p><p>五格入面人格、地格、總格、外格有 ${goodCount} 個係吉數。${L.ren.t}：${L.ren.d}</p></div>
    <div class="panel diag">${diagram(sur, giv, sv, gv, g)}</div>
    <p class="note">計法：天格 = 姓筆劃${sur.length === 1 ? ' + 1' : '(複姓兩字相加)'}；人格 = 姓最尾一字 + 名第一字；地格 = 名筆劃${giv.length === 1 ? ' + 1' : ''}；總格 = 全名筆劃；外格 = 天格 + 地格 − 人格(最少 2)。超過 81 就減 80。</p>

    <h3 class="sec-t">五格逐格睇</h3>
    <div class="gcards">${GRID.map(([k, n, sub, why, main]) => {
      const x = L[k]; const strong = female && STRONG_F.includes(x.k) && k !== 'tian';
      return `<div class="gc${main ? ' main' : ''}"><div class="n"><b>${g[k]}</b><span><b style="font-family:var(--serif);font-size:18px">${n}</b> <span class="note">${sub}</span></span></div>
      <div><span class="jx ${jcls(x.j)}">${k === 'tian' ? '不論吉凶' : x.j}</span> <span class="tag">${x.t}</span> <span class="pill">${elOf(g[k])}</span></div>
      <p class="note" style="margin:0">${why}</p><p style="margin:0">${x.d}</p>${strong ? '<p class="hl" style="margin:0">女性用呢個數會偏強，感情上容易話事、壓過伴侶，要記得溫柔。</p>' : ''}</div>`; }).join('')}</div>

    <h3 class="sec-t">三才五行</h3>
    <div class="panel stack">
      <div class="sc">${['tian','ren','di'].map((k, i) => `${i ? '<i>→</i>' : ''}<span class="e" style="border-color:${EL_COL[E[k]]};color:${EL_COL[E[k]]}">${E[k]}</span>`).join('')}<i>天 · 人 · 地</i><span class="${scCls}" style="margin-inline-start:auto">${sc}</span></div>
      <p class="note" style="margin:0">五行按數字尾數：1、2 木；3、4 火；5、6 土；7、8 金；9、0 水。</p>
      <p><b>成功運(天→人)：</b>${SUCCESS[r1]}</p>
      <p><b>基礎運(人→地)：</b>${BASE[r2]}</p>
    </div>

    <h3 class="sec-t">感情角度</h3>
    <div class="grid2">
      <div class="item"><h3 class="hl">人格${E.ren}：你嘅性格同愛情</h3><p>${EL_TXT[E.ren].p}</p><p>${EL_TXT[E.ren].love}</p></div>
      <div class="item"><h3 class="hl">人格 × 地格：你同伴侶嘅關係</h3><p>${BASE[r2]}</p><p>地格 ${g.di}(${L.di.j}，${L.di.t})：${L.di.d}</p></div>
    </div>

    <h3 class="sec-t">關鍵重點</h3>
    <div class="item"><p>人格 ${g.ren}「${L.ren.t}」係你個名嘅核心；${L.ren.j === '吉' ? '主運係吉數，性格同運勢有好嘅底子。' : L.ren.j === '凶' ? '主運係凶數，唔代表命差，而係提醒你要喺呢方面多啲意識同努力。' : '主運半吉，好壞睇你點運用。'}感情就睇人格同地格：${loveShort}。</p></div>

    <h3 class="sec-t">建議</h3>
    <div class="item"><ul style="margin:0;padding-inline-start:1.2em">
      <li>${{ aShengB:'你習慣付出，記得都要講出自己嘅需要，揀一個識得回應你嘅人。', bShengA:'好好珍惜身邊支持你嘅人，感情上可以放心依靠，但都要主動回饋。', same:'關係和諧之餘，刻意製造新鮮感同驚喜。', aKeB:'吵交時先聽完對方講，唔好急住糾正；俾對方有自己嘅空間。', bKeA:'感到壓力時要講出嚟，建立清楚界線，唔好一味忍。' }[r2]}</li>
      <li>${L.zong.j === '吉' ? '總格係吉數，中晚年運勢有好基礎，穩步經營就得。' : '總格唔算理想，做事宜穩健，早啲為將來打算。'}</li>
      <li>名字只係影響因素之一，性格同選擇先係關鍵；唔建議單憑姓名學就改名。</li>
    </ul></div>
    <div class="row" id="nx-ai"></div>
    <p class="note">五格剖象法源自日本熊崎健翁，唔同流派計法略有出入；筆劃用康熙字典，內置字表可能有錯，以你查到嘅為準。</p>
  </div>`;

  const body = `姓名：${full}(${[...sur, ...giv].map((c, i) => c + [...sv, ...gv][i]).join('、')}，康熙筆劃)
天格 ${g.tian}、人格 ${g.ren}(${L.ren.j}，${L.ren.t})、地格 ${g.di}(${L.di.j})、外格 ${g.wai}(${L.wai.j})、總格 ${g.zong}(${L.zong.j})
三才：${E.tian}${E.ren}${E.di}(${sc})；人格對地格：${loveShort}`;
  F.$('#nx-ai', out).appendChild(F.aiButton(() => F.aiPrompt({ method: '姓名學(五格剖象法)', question: '我個名對我性格、運勢同感情有咩影響？', body })));
  F.store.set('name:last', { sur: sur.join(''), giv: giv.join(''), ov });
  if (save) {
    F.history.add({ method: '姓名學', title: `${full} · 人格 ${g.ren} 總格 ${g.zong}`, summary: `${lead}\n天${g.tian} 人${g.ren} 地${g.di} 外${g.wai} 總${g.zong}` });
    out.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

F.register({
  id: 'name', name: '姓名學',
  desc: '五格剖象：用康熙筆劃計五格同三才，睇個名點影響性格同感情。',
  icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="5" y="5" width="38" height="38" rx="8" fill="#251d3e" stroke="#f2c879" stroke-width="2"/><path d="M24 5v38M5 24h38" stroke="#b8abd6" stroke-dasharray="2 3"/><path d="M5 5l38 38M43 5L5 43" stroke="#b8abd6" stroke-opacity=".35" stroke-dasharray="2 3"/><path d="M15 16c6-2 13-2 18 0M24 12v24M17 26c4 3 10 3 14 0" stroke="#f2c879" stroke-width="2.6" stroke-linecap="round" fill="none"/><path d="M33 33l6 6" stroke="#ff8fa8" stroke-width="3" stroke-linecap="round"/></svg>',
  render
});
})();
