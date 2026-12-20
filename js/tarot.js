/* 塔羅模組：問題分析 → 推薦牌陣 → 洗牌、揀牌、翻牌 → 「零件 + 規則」組合解讀。
   解讀內容喺 js/tarot-data.js（window.TAROT_DATA）。 */
(function(){
'use strict';
const F = window.F, D = window.TAROT_DATA;
if (!F || !D) return;
const esc = F.esc;
const reduced = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const r1 = x => Math.round(x * 10) / 10;

/* ================= 牌陣 ================= */
const WD = '日一二三四五六';
function weekPos() {
  const t = new Date(); t.setHours(12, 0, 0, 0);
  return [0,1,2,3,4,5,6].map(i => { const d = new Date(t.getTime() + i * 864e5); return [`${i === 0 ? '今日 · ' : ''}${d.getMonth() + 1}月${d.getDate()}日（${WD[d.getDay()]}）`, 'day', undefined, i === 0 ? '今日' : `星期${WD[d.getDay()]}`]; });
}
function yearOf() { const t = new Date(); return t.getMonth() >= 10 ? t.getFullYear() + 1 : t.getFullYear(); }
function yearPos() { return [['全年主題','theme'], ...[1,2,3,4,5,6,7,8,9,10,11,12].map(m => [`${m}月`, 'month'])]; }
const SP = {
  single:   { name:'單張指引', d:'一張牌，睇清而家最需要知道嘅訊息。', pos:[['指引','main']] },
  yesno:    { name:'是非題', d:'一張牌，直接睇「會定唔會」嘅傾向。', pos:[['答案','out']] },
  ppf:      { name:'過去・現在・未來', d:'睇件事點樣一路發展落去。', pos:[['過去','past'],['現在','now'],['未來','fut']] },
  feel:     { name:'佢對我嘅感覺', d:'對方點睇你、可能嘅真實感受、會唔會行動。牌面反映嘅係能量同傾向，唔係事實判斷。', pos:[['佢眼中嘅你','view'],['佢嘅真實感受','other'],['佢會唔會行動','act']] },
  ambig:    { name:'曖昧進展', d:'曖昧緊？睇吓而家嘅溫度、雙方投入同再行前一步會點。', pos:[['而家嘅溫度','now'],['你嘅心','self'],['佢嘅投入','other'],['再行前一步會點','out']] },
  theirview:{ name:'佢點睇呢段關係', d:'睇對方對你、對你哋、對將來可能有嘅心態。牌面反映嘅係能量同傾向，唔係事實判斷。', pos:[['佢眼中嘅你','view'],['佢點睇你哋嘅關係','rel'],['佢對將來嘅想像','ofut']] },
  confess:  { name:'我應唔應該表白', d:'你準備好未、時機啱唔啱、開口之後嘅走向。', pos:[['你準備好未','self'],['而家嘅時機','moment'],['開口之後','out']] },
  potential:{ name:'發展空間', d:'你、佢、關係基礎、阻礙同發展方向。', pos:[['你','self'],['佢','other'],['你哋嘅基礎','bond'],['阻礙','obs'],['發展方向','out']] },
  reunion:  { name:'復合機會', d:'分開原因、雙方現況、阻礙同結果。', pos:[['分開嘅原因','cause'],['你而家','self'],['佢而家','other'],['復合阻礙','obs'],['結果','out']] },
  next:     { name:'下一段感情', d:'單身或者想脫單時，睇下一個人同時機。', pos:[['而家嘅你','self','g'],['要放低嘅嘢','release'],['下一個人嘅特質','person'],['點樣遇到','meet'],['時機','time']] },
  choice:   { name:'二擇一', d:'兩條路各自會點，同埋牌嘅建議。', pos:[['現況','now'],['選擇一','choiceA'],['選擇二','choiceB'],['建議','adv']] },
  career:   { name:'工作事業', d:'現況、挑戰、優勢、建議同結果。', pos:[['現況','now'],['挑戰','obs'],['優勢','strength'],['建議','adv'],['結果','out']] },
  week:     { name:'本週運勢', d:'由今日起七日，每日一張，睇吓邊日順、邊日要小心。', pos: weekPos },
  year:     { name:'年度運勢', d:'一張全年主題，加十二個月每月一張。', pos: yearPos },
  heal:     { name:'自我療癒', d:'傷口喺邊、要放低咩、乜嘢可以滋養你、療癒之後嘅你。', pos:[['傷口喺邊','wound'],['要放低嘅','release'],['滋養你嘅力量','heal','g'],['療癒之後嘅你','growth','g']] },
  celtic:   { name:'凱爾特十字', d:'十張牌，全面拆解一件複雜嘅事。', pos:[['現況','now'],['阻礙','obs'],['根源','root'],['過去','past'],['目標','goal'],['近未來','fut'],['你嘅態度','self'],['環境','env'],['希望與恐懼','hope'],['最終結果','out']] }
};
const posOf = k => typeof SP[k].pos === 'function' ? SP[k].pos() : SP[k].pos;
const GROUPS = [['感情', ['feel','ambig','theirview','confess','potential','reunion','next']], ['通用', ['single','yesno','ppf','choice','celtic']], ['運程・事業', ['week','year','career']], ['照顧自己', ['heal']]];
const WT = { main:2, out:2, fut:1.5, now:1, self:1, bond:1, other:1, act:1, view:.7, obs:.7, goal:.7, strength:.7,
  past:.5, cause:.5, hid:.5, root:.5, env:.5, person:.5, choiceA:.5, choiceB:.5, hope:.3, time:.3, release:0, meet:0, adv:0,
  rel:1, ofut:1.5, moment:1.5, day:.8, month:.8, theme:2, wound:.4, heal:1, growth:1.5 };
const INTENT_N = { yesno:'是非題', when:'問時間', feel:'問心意', choice:'二擇一', how:'問做法', general:'整體運勢' };
const ORI = rv => rv ? '逆位' : '正位';
const RE_SINGLE = /單身|桃花|遇到|下一段|新對象|正緣|姻緣|脫單|識到|識人/;
const RE_COUPLE = /拍拖|另一半|男朋友|女朋友|男友|女友|老公|老婆|伴侶|我哋|我們|結婚|同居|未婚夫|未婚妻|段關係/;

function recommend(a) {
  if (a.empty) return 'single';
  const q = a.q;
  if (/本週|今個星期|呢個星期|這週|這星期|一週|呢週|下個星期|下星期|未來七日|今個禮拜|呢個禮拜|下個禮拜/.test(q)) return 'week';
  if (/今年|明年|年度|全年|\d{4}\s*年|新一年|流年/.test(q)) return 'year';
  if (a.intent === 'choice') return 'choice';
  if (a.back) return 'reunion';
  if (/療癒|療傷|放唔低|走出|失戀|好難過|好傷心|心痛|點樣放低|點放低|自愛|愛自己|好攰|唔開心/.test(q)) return 'heal';
  if (q.length > 24 && /工作|事業|返工/.test(q) && /感情|拍拖|愛情/.test(q)) return 'celtic';
  if (a.topic === 'love') {
    if (/表白|告白|講出口|示愛|講明|開口/.test(q)) return 'confess';
    if (/點睇(我哋|我們|呢段|段|我同佢)|怎麼看(我們|這段)|對(我哋|我們|呢段)關係/.test(q)) return 'theirview';
    if (/曖昧/.test(q)) return 'ambig';
    if (a.intent === 'feel') return 'feel';
    if (RE_SINGLE.test(q) && a.about !== 'other') return 'next';
    if (a.intent === 'yesno' && a.about === 'me' && q.length <= 12) return 'yesno';
    return 'potential';
  }
  if (a.intent === 'yesno') return 'yesno';
  if (['work','money','study'].includes(a.topic)) return 'career';
  if (q.length > 40) return 'celtic';
  return 'ppf';
}
function loveMode(a, key) {
  if (a.topic !== 'love') return null;
  if (key === 'reunion' || a.back) return 'back';
  if (['ambig','confess','feel','theirview'].includes(key) || /曖昧|暗戀|表白|告白/.test(a.q)) return null;
  if (key === 'next' || RE_SINGLE.test(a.q)) return 'single';
  if (RE_COUPLE.test(a.q)) return 'couple';
  return null;
}
const MODE_N = { single:'單身桃花', couple:'有伴・關係走向', back:'復合・前度' };


/* ================= SVG 牌面 ================= */
const C = { ink:'#3b2a4d', gold:'#c9973f', rose:'#c8576f', blue:'#4a6fa5', sun:'#e9b949', white:'#fffaf0', green:'#5f8f55', steel:'#8c97a8' };
const ray = (cx, cy, a1, a2, n, col, w, off = 0) => { let s = ''; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + off; s += `<line x1="${r1(cx + Math.cos(a) * a1)}" y1="${r1(cy + Math.sin(a) * a1)}" x2="${r1(cx + Math.cos(a) * a2)}" y2="${r1(cy + Math.sin(a) * a2)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`; } return s; };
const star = (cx, cy, R, r, n, fill, rot = -90, extra = '') => { const p = []; for (let i = 0; i < n * 2; i++) { const rr = i % 2 ? r : R, a = (rot + i * 180 / n) * Math.PI / 180; p.push(r1(cx + Math.cos(a) * rr) + ',' + r1(cy + Math.sin(a) * rr)); } return `<polygon points="${p.join(' ')}" fill="${fill}" ${extra}/>`; };
const heart = (x, y, s, fill, extra = '') => `<path d="M${x} ${r1(y + s * .9)}C${r1(x - s * 1.3)} ${r1(y + s * .1)} ${r1(x - s * .9)} ${r1(y - s * .9)} ${x} ${r1(y - s * .3)}C${r1(x + s * .9)} ${r1(y - s * .9)} ${r1(x + s * 1.3)} ${r1(y + s * .1)} ${x} ${r1(y + s * .9)}Z" fill="${fill}" ${extra}/>`;
const inf = (cx, cy, s, col, w) => `<path d="M${cx} ${cy}c${-s*.4} ${-s*.5} ${-s} ${-s*.5} ${-s} 0s${s*.6} ${s*.5} ${s} 0s${s} ${-s*.5} ${s} 0s${-s*.6} ${s*.5} ${-s} 0z" fill="none" stroke="${col}" stroke-width="${w}"/>`;
const sym = (s, x, y, w, h) => `<use href="#tz-${s}" x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}"/>`;

const EMB = [
  /* 0 愚者:太陽、懸崖、行囊、踏出一步嘅虛線 */
  () => `${ray(86,58,13,19,12,C.sun,2)}<circle cx="86" cy="58" r="10" fill="${C.sun}"/><path d="M14 156V124q22-8 42 0l10 32z" fill="${C.ink}"/><path d="M60 122q18-22 40-6" fill="none" stroke="${C.ink}" stroke-width="1.4" stroke-dasharray="3 3"/><line x1="36" y1="122" x2="66" y2="82" stroke="${C.ink}" stroke-width="3" stroke-linecap="round"/><circle cx="68" cy="80" r="8" fill="${C.rose}"/><circle cx="30" cy="106" r="5" fill="${C.white}" stroke="${C.ink}"/><circle cx="30" cy="106" r="1.6" fill="${C.gold}"/>`,
  /* 1 魔術師:無限符號、權杖、四元素 */
  () => `${inf(60,54,14,C.gold,3)}<rect x="57" y="72" width="6" height="48" rx="3" fill="${C.ink}"/><circle cx="60" cy="70" r="5" fill="${C.gold}"/><rect x="20" y="132" width="80" height="5" rx="2" fill="${C.ink}"/>${sym('wands',25,110,7,21)}${sym('cups',40,114,13,17)}${sym('swords',69,110,7,21)}${sym('pents',80,115,15,15)}`,
  /* 2 女祭司:黑白雙柱、新月、卷軸 */
  () => `<rect x="22" y="50" width="16" height="104" fill="${C.ink}"/><rect x="82" y="50" width="16" height="104" fill="${C.white}" stroke="${C.ink}" stroke-width="1.5"/><rect x="19" y="46" width="22" height="6" fill="${C.ink}"/><rect x="79" y="46" width="22" height="6" fill="${C.ink}"/><circle cx="60" cy="74" r="15" fill="${C.blue}"/><circle cx="66" cy="70" r="13" fill="#f6ecdf"/><rect x="47" y="104" width="26" height="36" rx="3" fill="${C.white}" stroke="${C.rose}" stroke-width="2"/><line x1="52" y1="114" x2="68" y2="114" stroke="${C.rose}"/><line x1="52" y1="121" x2="68" y2="121" stroke="${C.rose}"/><line x1="52" y1="128" x2="64" y2="128" stroke="${C.rose}"/>`,
  /* 3 皇后:金星符號、星冠、麥穗 */
  () => `${[0,1,2,3,4,5,6].map(i => { const a = Math.PI * (1.15 + i * .7 / 6); return star(r1(60 + Math.cos(a) * 34), r1(78 + Math.sin(a) * 34), 4, 1.8, 5, C.gold); }).join('')}<circle cx="60" cy="88" r="17" fill="none" stroke="${C.rose}" stroke-width="5"/><line x1="60" y1="105" x2="60" y2="142" stroke="${C.rose}" stroke-width="5"/><line x1="46" y1="126" x2="74" y2="126" stroke="${C.rose}" stroke-width="5"/>${[0,1,2,3].map(i => `<ellipse cx="28" cy="${118 + i * 9}" rx="3" ry="5" fill="${C.gold}"/><ellipse cx="92" cy="${118 + i * 9}" rx="3" ry="5" fill="${C.gold}"/>`).join('')}<line x1="28" y1="112" x2="28" y2="156" stroke="${C.green}" stroke-width="1.5"/><line x1="92" y1="112" x2="92" y2="156" stroke="${C.green}" stroke-width="1.5"/>`,
  /* 4 皇帝:寶座、羊角、權球 */
  () => `<rect x="34" y="92" width="52" height="58" rx="4" fill="${C.ink}"/><rect x="42" y="100" width="36" height="20" rx="2" fill="none" stroke="${C.gold}" stroke-width="1.5"/><path d="M36 92c-14-2-16-22-2-22c9 0 9 11 1 11" fill="none" stroke="${C.gold}" stroke-width="3.5" stroke-linecap="round"/><path d="M84 92c14-2 16-22 2-22c-9 0-9 11-1 11" fill="none" stroke="${C.gold}" stroke-width="3.5" stroke-linecap="round"/><circle cx="60" cy="72" r="11" fill="${C.gold}"/><path d="M60 50v12M55 55h10" stroke="${C.gold}" stroke-width="3"/><line x1="40" y1="134" x2="80" y2="134" stroke="${C.rose}" stroke-width="3"/>`,
  /* 5 教皇:三重十字、交叉鎖匙 */
  () => `<line x1="60" y1="44" x2="60" y2="112" stroke="${C.gold}" stroke-width="5"/><line x1="48" y1="58" x2="72" y2="58" stroke="${C.gold}" stroke-width="5"/><line x1="43" y1="72" x2="77" y2="72" stroke="${C.gold}" stroke-width="5"/><line x1="38" y1="86" x2="82" y2="86" stroke="${C.gold}" stroke-width="5"/><g transform="rotate(-35 60 132)"><circle cx="60" cy="108" r="7" fill="none" stroke="${C.ink}" stroke-width="3"/><line x1="60" y1="115" x2="60" y2="152" stroke="${C.ink}" stroke-width="3.5"/><path d="M60 146h8M60 140h6" stroke="${C.ink}" stroke-width="3"/></g><g transform="rotate(35 60 132)"><circle cx="60" cy="108" r="7" fill="none" stroke="${C.rose}" stroke-width="3"/><line x1="60" y1="115" x2="60" y2="152" stroke="${C.rose}" stroke-width="3.5"/><path d="M60 146h-8M60 140h-6" stroke="${C.rose}" stroke-width="3"/></g>`,
  /* 6 戀人:兩顆心、上方光芒 */
  () => `${ray(60,60,14,24,14,C.sun,2)}<circle cx="60" cy="60" r="11" fill="${C.sun}"/>${heart(48,112,20,C.rose)}${heart(72,112,20,'#e98aa0','fill-opacity=".9"')}<path d="M60 96v40" stroke="${C.white}" stroke-width="1.2" stroke-dasharray="2 3"/>`,
  /* 7 戰車:車輪、星幕、速度線 */
  () => `<path d="M26 62q34-18 68 0" fill="none" stroke="${C.blue}" stroke-width="4"/>${star(40,58,5,2,5,C.gold)}${star(60,52,5,2,5,C.gold)}${star(80,58,5,2,5,C.gold)}<circle cx="64" cy="112" r="28" fill="none" stroke="${C.ink}" stroke-width="4"/>${ray(64,112,6,27,8,C.ink,2.5)}<circle cx="64" cy="112" r="6" fill="${C.gold}"/><path d="M14 100h16M10 112h18M14 124h16" stroke="${C.rose}" stroke-width="3" stroke-linecap="round"/>`,
  /* 8 力量:無限符號、獅子 */
  () => `${inf(60,52,12,C.gold,3)}${[...Array(14)].map((_, i) => { const a = i / 14 * Math.PI * 2; return `<circle cx="${r1(60 + Math.cos(a) * 24)}" cy="${r1(108 + Math.sin(a) * 24)}" r="10" fill="${C.gold}"/>`; }).join('')}<circle cx="60" cy="108" r="21" fill="${C.sun}"/><circle cx="52" cy="102" r="2.6" fill="${C.ink}"/><circle cx="68" cy="102" r="2.6" fill="${C.ink}"/><path d="M56 112h8l-4 5z" fill="${C.rose}"/><path d="M53 121q7 5 14 0" fill="none" stroke="${C.ink}" stroke-width="2" stroke-linecap="round"/>`,
  /* 9 隱者:燈籠、六芒星、手杖、山 */
  () => `<path d="M10 156l30-30 18 14 22-26 30 42z" fill="${C.ink}" opacity=".2"/><line x1="36" y1="52" x2="36" y2="156" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/><path d="M36 60q14-8 28 4" fill="none" stroke="${C.ink}" stroke-width="2"/><rect x="52" y="66" width="26" height="40" rx="5" fill="${C.ink}"/><rect x="56" y="72" width="18" height="28" rx="3" fill="${C.sun}"/>${star(65,86,9,5.2,6,C.white)}${ray(65,86,24,31,12,C.sun,1.6)}<path d="M50 66h30M54 106h22" stroke="${C.gold}" stroke-width="3"/>`,
  /* 10 命運之輪 */
  () => `<circle cx="60" cy="100" r="38" fill="none" stroke="${C.gold}" stroke-width="5"/><circle cx="60" cy="100" r="27" fill="none" stroke="${C.ink}" stroke-width="2"/>${ray(60,100,7,37,8,C.ink,2.4)}<circle cx="60" cy="100" r="7" fill="${C.rose}"/>${[0,1,2,3].map(i => { const a = i * Math.PI / 2 - Math.PI / 2; return `<circle cx="${r1(60 + Math.cos(a) * 38)}" cy="${r1(100 + Math.sin(a) * 38)}" r="5" fill="${C.blue}" stroke="#f6ecdf" stroke-width="2"/>`; }).join('')}${star(60,100,15,10,8,'none',-90,`stroke="${C.gold}" stroke-width="1.4"`)}`,
  /* 11 正義:劍、天秤 */
  () => `<path d="M60 44l5 10v78h-10V54z" fill="${C.steel}" stroke="${C.ink}" stroke-width="1.2"/><rect x="44" y="132" width="32" height="5" rx="2" fill="${C.gold}"/><rect x="57" y="137" width="6" height="14" fill="${C.ink}"/><circle cx="60" cy="154" r="3.5" fill="${C.gold}"/><line x1="24" y1="80" x2="96" y2="80" stroke="${C.gold}" stroke-width="3.5" stroke-linecap="round"/><path d="M28 80l-8 24M28 80l8 24M92 80l-8 24M92 80l8 24" stroke="${C.ink}" stroke-width="1.2"/><path d="M16 104q12 12 24 0z" fill="${C.rose}"/><path d="M80 104q12 12 24 0z" fill="${C.rose}"/>`,
  /* 12 吊人:T 形架、倒吊、光環 */
  () => `<rect x="22" y="46" width="76" height="7" rx="2" fill="${C.ink}"/><rect x="24" y="46" width="7" height="108" fill="${C.ink}"/><rect x="89" y="46" width="7" height="108" fill="${C.ink}"/><line x1="60" y1="53" x2="60" y2="70" stroke="${C.ink}" stroke-width="2"/><path d="M60 70l-10 10h20z" fill="${C.blue}"/><rect x="54" y="80" width="12" height="32" rx="5" fill="${C.blue}"/><path d="M54 92l-10 14M66 92l10 14" stroke="${C.rose}" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="124" r="15" fill="none" stroke="${C.sun}" stroke-width="3"/><circle cx="60" cy="122" r="8" fill="${C.white}" stroke="${C.ink}" stroke-width="1.5"/>`,
  /* 13 死神:白玫瑰、落日、雙塔 */
  () => `${[0,1,2,3,4].map(i => { const a = i / 5 * Math.PI * 2 - Math.PI / 2; return `<circle cx="${r1(60 + Math.cos(a) * 12)}" cy="${r1(76 + Math.sin(a) * 12)}" r="11" fill="${C.white}" stroke="${C.ink}" stroke-width="1.5"/>`; }).join('')}<circle cx="60" cy="76" r="7" fill="${C.gold}"/><line x1="60" y1="96" x2="60" y2="112" stroke="${C.green}" stroke-width="3"/><path d="M38 136a22 22 0 0 1 44 0z" fill="${C.sun}"/>${ray(60,136,26,32,9,C.sun,1.6,Math.PI)}<rect x="20" y="108" width="12" height="28" fill="${C.ink}"/><rect x="88" y="108" width="12" height="28" fill="${C.ink}"/><path d="M20 108l6-7 6 7M88 108l6-7 6 7" fill="${C.ink}"/><rect x="14" y="136" width="92" height="3" fill="${C.ink}"/><path d="M18 146q10-4 20 0t20 0 20 0 20 0" fill="none" stroke="${C.blue}" stroke-width="2"/>`,
  /* 14 節制:兩個杯、流水、三角入方 */
  () => `<rect x="50" y="46" width="20" height="20" fill="none" stroke="${C.ink}" stroke-width="2"/><path d="M60 50l8 13H52z" fill="${C.gold}"/>${sym('cups',24,108,26,34)}${sym('cups',70,76,26,34)}<path d="M80 84Q60 60 38 112" fill="none" stroke="${C.blue}" stroke-width="3" stroke-dasharray="4 3" stroke-linecap="round"/><path d="M18 152q10-4 20 0t20 0 20 0 20 0" fill="none" stroke="${C.blue}" stroke-width="2"/>${star(92,140,4,1.8,5,C.gold)}`,
  /* 15 惡魔:倒五芒星、鎖鏈 */
  () => `<circle cx="60" cy="82" r="28" fill="${C.ink}"/>${star(60,84,24,9.5,5,C.rose,90)}<circle cx="60" cy="82" r="28" fill="none" stroke="${C.gold}" stroke-width="2"/><ellipse cx="44" cy="132" rx="9" ry="6" fill="none" stroke="${C.ink}" stroke-width="3.5"/><ellipse cx="60" cy="132" rx="9" ry="6" fill="none" stroke="${C.steel}" stroke-width="3.5"/><ellipse cx="76" cy="132" rx="9" ry="6" fill="none" stroke="${C.ink}" stroke-width="3.5"/><path d="M30 60q-6-14 6-20M90 60q6-14-6-20" fill="none" stroke="${C.ink}" stroke-width="3" stroke-linecap="round"/>`,
  /* 16 高塔:塔、閃電、跌落嘅冠 */
  () => `<path d="M44 154l6-86h20l6 86z" fill="${C.ink}"/><rect x="56" y="88" width="8" height="12" rx="4" fill="${C.sun}"/><rect x="56" y="114" width="8" height="12" rx="4" fill="${C.sun}"/><path d="M48 68l-2-8h28l-2 8z" fill="${C.ink}"/><g transform="rotate(-28 34 56)"><path d="M22 62l2-14 6 7 5-10 5 10 6-7 2 14z" fill="${C.gold}"/></g><path d="M98 40L76 74h12L70 104l30-38H86z" fill="${C.sun}" stroke="${C.ink}" stroke-width="1"/><path d="M84 112l6 4-4 5zM30 96l5 2-3 5zM92 132l5 3-4 4z" fill="${C.rose}"/>`,
  /* 17 星星:八芒大星、七粒細星、水 */
  () => `${star(60,78,26,10,8,C.sun)}${star(60,78,12,5,8,C.white)}${[[26,52],[94,52],[22,92],[98,92],[34,118],[86,118],[60,124]].map(([x, y]) => star(x, y, 6, 2, 4, C.gold)).join('')}<path d="M14 140q12-6 23 0t23 0 23 0 23 0M14 150q12-6 23 0t23 0 23 0 23 0" fill="none" stroke="${C.blue}" stroke-width="2.5"/>`,
  /* 18 月亮:新月、雙塔、露滴、水 */
  () => `<circle cx="60" cy="72" r="24" fill="${C.sun}"/><circle cx="70" cy="66" r="21" fill="#f6ecdf"/>${[[44,104],[60,100],[76,104]].map(([x, y]) => `<path d="M${x} ${y}q4 6 0 9q-4-3 0-9z" fill="${C.gold}"/>`).join('')}<rect x="18" y="112" width="13" height="30" fill="${C.ink}"/><rect x="89" y="112" width="13" height="30" fill="${C.ink}"/><path d="M18 112l6.5-8 6.5 8M89 112l6.5-8 6.5 8" fill="${C.ink}"/><path d="M60 156q-10-8 0-14t0-14" fill="none" stroke="${C.ink}" stroke-width="1.6" stroke-dasharray="3 2"/><path d="M14 150q12-6 23 0M83 150q12-6 23 0" fill="none" stroke="${C.blue}" stroke-width="2.5"/>`,
  /* 19 太陽:太陽、直波光芒、向日葵 */
  () => `${ray(60,90,28,42,12,C.sun,4)}${ray(60,90,28,38,12,C.rose,2,Math.PI/12)}<circle cx="60" cy="90" r="24" fill="${C.sun}"/><circle cx="60" cy="90" r="17" fill="none" stroke="${C.gold}" stroke-width="1.5"/>${[30,90].map(x => `${[0,1,2,3,4,5,6,7].map(i => { const a = i / 8 * Math.PI * 2; return `<ellipse cx="${r1(x + Math.cos(a) * 6)}" cy="${r1(146 + Math.sin(a) * 6)}" rx="3" ry="3" fill="${C.gold}"/>`; }).join('')}<circle cx="${x}" cy="146" r="4" fill="${C.ink}"/>`).join('')}`,
  /* 20 審判:號角、十字旗、雲 */
  () => `<circle cx="34" cy="54" r="11" fill="${C.white}" stroke="${C.steel}"/><circle cx="50" cy="50" r="13" fill="${C.white}" stroke="${C.steel}"/><circle cx="68" cy="54" r="10" fill="${C.white}" stroke="${C.steel}"/><path d="M38 70l42 30l6-10q-4 18 4 30l-14-8z" fill="${C.gold}" stroke="${C.ink}" stroke-width="1"/><line x1="56" y1="82" x2="56" y2="132" stroke="${C.ink}" stroke-width="2"/><rect x="56" y="104" width="26" height="20" fill="${C.white}" stroke="${C.ink}" stroke-width="1"/><path d="M69 106v16M58 114h22" stroke="${C.rose}" stroke-width="3"/><path d="M92 82q8 10 0 20M98 76q12 16 0 32" fill="none" stroke="${C.gold}" stroke-width="2" stroke-linecap="round"/><path d="M24 150a10 10 0 0 1 20 0M50 150a10 10 0 0 1 20 0M76 150a10 10 0 0 1 20 0" fill="${C.blue}" opacity=".6"/>`,
  /* 21 世界:月桂環、四元素 */
  () => `<ellipse cx="60" cy="100" rx="27" ry="40" fill="none" stroke="${C.green}" stroke-width="8" stroke-dasharray="5 3"/><ellipse cx="60" cy="100" rx="27" ry="40" fill="none" stroke="${C.green}" stroke-width="1.5"/><path d="M52 58l8 6 8-6M52 142l8-6 8 6" fill="none" stroke="${C.rose}" stroke-width="3"/>${star(60,100,13,5.5,5,C.gold)}<circle cx="24" cy="52" r="7" fill="${C.blue}"/><circle cx="96" cy="52" r="7" fill="${C.rose}"/><circle cx="24" cy="148" r="7" fill="${C.green}"/><circle cx="96" cy="148" r="7" fill="${C.gold}"/>`
];

const PIP = {
  1:[[60,100]], 2:[[60,70],[60,130]], 3:[[60,62],[60,100],[60,138]],
  4:[[40,70],[80,70],[40,130],[80,130]], 5:[[40,64],[80,64],[60,100],[40,136],[80,136]],
  6:[[40,62],[80,62],[40,100],[80,100],[40,138],[80,138]],
  7:[[40,60],[80,60],[60,80],[40,102],[80,102],[40,140],[80,140]],
  8:[[40,58],[80,58],[60,78],[40,100],[80,100],[60,122],[40,142],[80,142]],
  9:[[32,60],[60,60],[88,60],[32,100],[60,100],[88,100],[32,140],[60,140],[88,140]],
  10:[[38,54],[82,54],[60,72],[38,90],[82,90],[38,112],[82,112],[60,130],[38,148],[82,148]]
};
const PIP_TALL = { 2:[[44,100],[76,100]], 3:[[34,100],[60,100],[86,100]], 6:[[32,76],[60,76],[88,76],[32,126],[60,126],[88,126]] };
function symSize(s, n) {
  const k = n === 1 ? 2.1 : n <= 3 ? 1.3 : n <= 6 ? 1 : n <= 8 ? .82 : n === 9 ? .72 : .6;
  if (s === 'wands' || s === 'swords') return n === 2 || n === 3 ? [20, 60] : [14 * k, 42 * k];
  if (s === 'cups') return [22 * k, 29 * k];
  return [26 * k, 26 * k];
}
const HEAD = {
  11: `<path d="M38 66q22-26 44 0z" fill="${C.rose}"/><ellipse cx="60" cy="66" rx="24" ry="5" fill="${C.ink}"/><path d="M76 52q12-14 16-2" fill="none" stroke="${C.gold}" stroke-width="2.5" stroke-linecap="round"/>`,
  12: `<path d="M44 74V58a16 16 0 0 1 32 0v16z" fill="${C.steel}" stroke="${C.ink}" stroke-width="1.5"/><rect x="47" y="60" width="26" height="4" fill="${C.ink}"/><path d="M60 42q18-12 22 8q-10-6-22-2z" fill="${C.rose}"/>`,
  13: `<path d="M38 72l3-18 10 9 9-15 9 15 10-9 3 18z" fill="${C.gold}"/><circle cx="41" cy="52" r="3" fill="${C.rose}"/><circle cx="60" cy="46" r="3.4" fill="${C.rose}"/><circle cx="79" cy="52" r="3" fill="${C.rose}"/><rect x="38" y="70" width="44" height="5" rx="2" fill="${C.ink}"/>`,
  14: `<path d="M36 74V50l11 11 7-17 6 12 6-12 7 17 11-11v24z" fill="${C.gold}" stroke="${C.ink}" stroke-width="1"/><path d="M58.5 35h3v4h4v3h-4v5h-3v-5h-4v-3h4z" fill="${C.gold}"/><rect x="36" y="70" width="48" height="5" fill="${C.ink}"/>`
};

const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
<radialGradient id="tz-cream" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="#fbf4ea"/><stop offset="1" stop-color="#efe0c8"/></radialGradient>
<radialGradient id="tz-wine" cx="50%" cy="50%" r="70%"><stop offset="0" stop-color="#76243f"/><stop offset="1" stop-color="#4a1428"/></radialGradient>
<pattern id="tz-lat" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M6 0L12 6L6 12L0 6Z" fill="none" stroke="#f2c879" stroke-opacity=".22" stroke-width=".7"/><circle cx="6" cy="6" r=".9" fill="#f2c879" fill-opacity=".4"/></pattern>
<symbol id="tz-wands" viewBox="0 0 20 60"><rect x="8" y="5" width="4.5" height="52" rx="2.2" fill="#8a5a2b"/><circle cx="10.2" cy="5" r="3.2" fill="#c9973f"/><path d="M12.5 16q7-5 7 2q-4 1-7-2zM8 28q-7-5-7 2q4 1 7-2zM12.5 40q7-5 7 2q-4 1-7-2z" fill="#5f8f55"/></symbol>
<symbol id="tz-cups" viewBox="0 0 24 32"><path d="M2 3h20q0 13-10 15Q2 16 2 3z" fill="#c9973f" stroke="#7a5418" stroke-width="1"/><path d="M4 5h16" stroke="#fff3" stroke-width="1.4"/><rect x="10.5" y="17.5" width="3" height="8" fill="#a87a2a"/><path d="M5 30q7-6 14 0z" fill="#c9973f" stroke="#7a5418" stroke-width="1"/><path d="M8 7q1 6 4 8" stroke="#c8576f" stroke-width="1.4" fill="none"/></symbol>
<symbol id="tz-swords" viewBox="0 0 20 60"><path d="M10 1l3.5 6v33h-7V7z" fill="#a9b6c9" stroke="#3b2a4d" stroke-width=".8"/><line x1="10" y1="7" x2="10" y2="39" stroke="#fff" stroke-opacity=".6" stroke-width=".8"/><rect x="2" y="40" width="16" height="3.4" rx="1.6" fill="#c9973f"/><rect x="8.5" y="43.4" width="3" height="10" fill="#5a3b2a"/><circle cx="10" cy="56" r="2.6" fill="#c9973f"/></symbol>
<symbol id="tz-pents" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#e2b85a" stroke="#8a6020" stroke-width="2"/><circle cx="20" cy="20" r="13.5" fill="none" stroke="#8a6020" stroke-width="1"/>${star(20, 20.6, 12.5, 4.8, 5, 'none', -90, 'stroke="#6b4512" stroke-width="1.5" stroke-linejoin="round"')}</symbol>
<symbol id="tz-back" viewBox="0 0 120 200"><rect width="120" height="200" rx="9" fill="url(#tz-wine)"/><rect x="5" y="5" width="110" height="190" rx="6" fill="url(#tz-lat)" stroke="#f2c879" stroke-width="1.4"/><rect x="10" y="10" width="100" height="180" rx="4" fill="none" stroke="#f2c879" stroke-opacity=".5" stroke-width=".7"/><circle cx="60" cy="100" r="34" fill="#4a1428" stroke="#f2c879" stroke-width="1.2"/><circle cx="60" cy="100" r="27" fill="none" stroke="#f2c879" stroke-opacity=".6" stroke-dasharray="2 3"/>${star(60, 100, 24, 9, 8, '#f2c879')}${star(60, 100, 10, 4.5, 8, '#5c1a33')}<circle cx="60" cy="100" r="3" fill="#ff8fa8"/><path d="M60 22a9 9 0 1 0 0 18a7 7 0 1 1 0-18z" fill="#f2c879"/><path d="M60 178a9 9 0 1 1 0-18a7 7 0 1 0 0 18z" fill="#f2c879"/>${star(22, 26, 4, 1.6, 4, '#f2c879')}${star(98, 26, 4, 1.6, 4, '#f2c879')}${star(22, 174, 4, 1.6, 4, '#f2c879')}${star(98, 174, 4, 1.6, 4, '#f2c879')}</symbol>
</defs></svg>`;

const svgCache = {};
function frontSVG(c) {
  if (svgCache[c.id]) return svgCache[c.id];
  let art = '', top;
  if (c.suit === 'major') { art = EMB[c.num](); top = D.roman[c.num]; }
  else if (c.court) {
    const [w, h] = symSize(c.suit, 1);
    art = HEAD[c.num] + sym(c.suit, 60 - w * .8 / 2, 84 + (140 - 84 - h * .8) / 2 + 6, w * .8, h * .8);
    top = D.court[c.num].role;
  } else {
    const [w, h] = symSize(c.suit, c.num);
    if (c.num === 1) art = ray(60, 100, 30, 44, 16, C.sun, 2) + `<circle cx="60" cy="100" r="30" fill="${C.sun}" fill-opacity=".18"/>`;
    art += (((c.suit === 'wands' || c.suit === 'swords') && PIP_TALL[c.num]) || PIP[c.num]).map(([x, y]) => sym(c.suit, x - w / 2, y - h / 2, w, h)).join('');
    top = D.roman[c.num];
  }
  const s = `<svg viewBox="0 0 120 200" class="tz-svg" aria-hidden="true"><rect width="120" height="200" rx="9" fill="url(#tz-cream)"/><rect x="5" y="5" width="110" height="190" rx="6" fill="none" stroke="#c9973f" stroke-width="1.6"/><rect x="8.5" y="8.5" width="103" height="183" rx="4" fill="none" stroke="#c9973f" stroke-width=".6"/>${[[11,11],[109,11],[11,189],[109,189]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="#c9973f"/>`).join('')}<text x="60" y="29" class="tz-num">${top}</text>${art}<rect x="16" y="166" width="88" height="22" rx="3" fill="#f6ecdf" stroke="#c9973f" stroke-width=".9"/><text x="60" y="181.5" class="tz-nm">${esc(c.n)}</text></svg>`;
  return (svgCache[c.id] = s);
}
const BACK = '<svg viewBox="0 0 120 200" class="tz-svg" aria-hidden="true"><use href="#tz-back" width="120" height="200"/></svg>';

/* ================= 樣式(只限 #v-tarot) ================= */
const CSS = `
#v-tarot{--cw:clamp(84px,26vw,118px)}
#v-tarot .tz-svg{display:block;width:100%;height:100%}
#v-tarot .tz-num{font:700 13px var(--serif);fill:#3b2a4d;text-anchor:middle;letter-spacing:.5px}
#v-tarot .tz-nm{font:700 12.5px var(--serif);fill:#3b2a4d;text-anchor:middle;letter-spacing:1px}
#v-tarot .tz-an{display:flex;flex-wrap:wrap;gap:6px;align-items:center;min-height:28px}
#v-tarot .tz-an .pill b{color:var(--ink);font-weight:500}
#v-tarot .tz-sp .chip{display:inline-flex;align-items:center;gap:4px}
#v-tarot .tz-sp .chip .rec{color:var(--rose);font-size:12px}
#v-tarot .tz-sp .chip[aria-pressed=true] .rec{color:#7a1d3a}
#v-tarot .tz-spd{color:var(--mute);font-size:14px;margin:0}
#v-tarot .tz-pos{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
#v-tarot details.tz-bg summary{cursor:pointer;color:var(--mute);font-size:14px;min-height:44px;display:flex;align-items:center}
#v-tarot .tz-stage{margin-top:18px;display:grid;gap:16px}
#v-tarot .tz-stage:empty{display:none}
#v-tarot .tz-hint{text-align:center;color:var(--mute);font-size:15px;margin:0}
#v-tarot .tz-hint b{color:var(--gold);font-weight:500}
#v-tarot .tz-shuf{position:relative;height:190px;display:grid;place-items:center}
#v-tarot .tz-shuf .tz-sc{position:absolute;width:96px;aspect-ratio:120/200;border-radius:9px;box-shadow:0 8px 20px #0008;animation:tzRif 1.25s ease-in-out both}
#v-tarot .tz-shuf .tz-sc:nth-child(odd){--dx:-74px;--rt:-14deg}
#v-tarot .tz-shuf .tz-sc:nth-child(even){--dx:74px;--rt:14deg}
@keyframes tzRif{0%{transform:translate(0,0)}35%{transform:translateX(var(--dx)) rotate(var(--rt))}65%{transform:translateX(calc(var(--dx)*-.25)) rotate(calc(var(--rt)*-.3))}100%{transform:translate(0,calc(var(--k)*-1.5px))}}
#v-tarot .tz-fanw{position:relative}
#v-tarot .tz-fan{display:flex;overflow-x:auto;overflow-y:hidden;padding:30px 12px 26px;justify-content:safe center;scrollbar-width:thin;scrollbar-color:var(--line) transparent;-webkit-overflow-scrolling:touch}
#v-tarot .tz-fc{flex:none;width:64px;height:107px;margin-left:-20px;padding:0;border:0;background:none;border-radius:8px;cursor:pointer;transform:translateY(var(--y)) rotate(var(--r));transition:transform .2s,opacity .25s;box-shadow:0 6px 14px #0009}
#v-tarot .tz-fc:first-child{margin-left:0}
#v-tarot .tz-fc:hover,#v-tarot .tz-fc:focus-visible{transform:translateY(calc(var(--y) - 16px)) rotate(var(--r))}
#v-tarot .tz-fc.gone{opacity:0;pointer-events:none}
#v-tarot .tz-fly{position:fixed;z-index:40;pointer-events:none;border-radius:8px;box-shadow:0 12px 30px #000a;transform-origin:0 0}
#v-tarot .tz-slots{display:flex;flex-wrap:wrap;justify-content:center;gap:18px 14px;padding:4px 0}
#v-tarot .tz-slot{display:grid;justify-items:center;align-content:start;gap:6px;width:var(--cw)}
#v-tarot .tz-lab{font-size:13px;color:var(--mute);text-align:center;line-height:1.3;min-height:2.6em;display:flex;align-items:flex-end}
#v-tarot .tz-lab b{color:var(--gold);font-weight:500;margin-inline-end:4px}
#v-tarot .tz-card{position:relative;width:var(--cw);aspect-ratio:120/200;perspective:900px;border:0;padding:0;background:none;border-radius:10px;cursor:pointer}
#v-tarot .tz-card[disabled]{cursor:default}
#v-tarot .tz-card.empty{outline:1.5px dashed var(--line);outline-offset:-1px;background:#ffffff06}
#v-tarot .tz-card.empty .tz-in{opacity:0}
#v-tarot .tz-card.empty::after{content:attr(data-n);position:absolute;inset:0;display:grid;place-items:center;font:700 26px var(--serif);color:var(--line)}
#v-tarot .tz-in{position:absolute;inset:0;transform-style:preserve-3d;transition:transform .75s cubic-bezier(.3,.7,.2,1)}
#v-tarot .tz-card.flip .tz-in{transform:rotateY(180deg)}
#v-tarot .tz-face{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:10px;overflow:hidden;box-shadow:0 8px 22px #0008}
#v-tarot .tz-front{transform:rotateY(180deg)}
#v-tarot .tz-rot{display:block;width:100%;height:100%}
#v-tarot .tz-rev .tz-rot{transform:rotate(180deg)}
#v-tarot .tz-card:not(.flip):not(.empty):not([disabled]):hover .tz-in{transform:translateY(-4px)}
#v-tarot .tz-card.flip.glow .tz-face{box-shadow:0 0 0 2px var(--gold),0 10px 28px #f2c87944}
#v-tarot .tz-cap{font-size:13px;text-align:center;line-height:1.35;min-height:2.7em;color:var(--ink)}
#v-tarot .tz-cap small{display:block;color:var(--mute)}
#v-tarot .tz-cap .rv{color:var(--rose)}
@media(min-width:760px){
  #v-tarot .tz-slots.celtic{display:grid;grid-template-columns:repeat(4,var(--cw)) 24px var(--cw);grid-template-areas:". c5 c5 . . c10" "c4 c1 c2 c6 . c9" ". c3 c3 . . c8" ". . . . . c7";justify-content:center;--cw:100px}
  #v-tarot .tz-slots.celtic .tz-slot:nth-child(1){grid-area:c1}#v-tarot .tz-slots.celtic .tz-slot:nth-child(2){grid-area:c2}
  #v-tarot .tz-slots.celtic .tz-slot:nth-child(3){grid-area:c3;justify-self:center}#v-tarot .tz-slots.celtic .tz-slot:nth-child(4){grid-area:c4}
  #v-tarot .tz-slots.celtic .tz-slot:nth-child(5){grid-area:c5;justify-self:center}#v-tarot .tz-slots.celtic .tz-slot:nth-child(6){grid-area:c6}
  #v-tarot .tz-slots.celtic .tz-slot:nth-child(7){grid-area:c7}#v-tarot .tz-slots.celtic .tz-slot:nth-child(8){grid-area:c8}
  #v-tarot .tz-slots.celtic .tz-slot:nth-child(9){grid-area:c9}#v-tarot .tz-slots.celtic .tz-slot:nth-child(10){grid-area:c10}
}
#v-tarot .tz-meter{display:grid;gap:6px;margin:14px 0 4px;max-width:420px}
#v-tarot .tz-meter .tr{position:relative;height:8px;border-radius:4px;background:linear-gradient(90deg,var(--red),#6b5a8e 50%,var(--teal))}
#v-tarot .tz-meter .mk{position:absolute;top:50%;width:16px;height:16px;border-radius:50%;background:var(--gold);border:3px solid var(--bg);transform:translate(-50%,-50%);box-shadow:0 0 0 1px var(--gold)}
#v-tarot .tz-meter .lb{display:flex;justify-content:space-between;font-size:12px;color:var(--mute)}
#v-tarot .tz-it{display:grid;grid-template-columns:64px minmax(0,1fr);gap:14px;align-items:start}
#v-tarot .tz-th{width:64px;aspect-ratio:120/200;border-radius:6px;overflow:hidden;box-shadow:0 4px 12px #0007}
#v-tarot .tz-th.tz-rev .tz-svg{transform:rotate(180deg)}
#v-tarot .tz-kw{color:var(--mute);font-size:14px;margin:.2em 0 0}
#v-tarot .tz-warn{font-size:15px;color:#ffb3b3}
#v-tarot .tz-warn b{color:var(--red);font-weight:500}
#v-tarot .tz-items{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(min(100%,440px),1fr));align-items:start}
#v-tarot .tz-ul{margin:0;padding-inline-start:1.2em;display:grid;gap:6px}
#v-tarot .tz-key{border-color:var(--rose)}
#v-tarot .tz-key h3{color:var(--rose)}
#v-tarot .tz-fu{display:grid;gap:12px}
#v-tarot .tz-fu .item{border-style:dashed}
#v-tarot .tz-q{font-family:var(--serif);color:var(--mute);font-size:15px;margin:0 0 6px}
@media(max-width:480px){#v-tarot .tz-it{grid-template-columns:52px minmax(0,1fr);gap:12px}#v-tarot .tz-th{width:52px}}
`;

const CSS2 = `
#v-tarot .tz-sp{display:grid;gap:12px}
#v-tarot .tz-grp{display:grid;gap:6px}
#v-tarot .tz-grp>span{font-size:12px;color:var(--mute);letter-spacing:2px}
#v-tarot .tz-slots.many{--cw:clamp(68px,20vw,96px);gap:14px 10px}
#v-tarot .tz-slots.many .tz-lab{font-size:12px}
#v-tarot .tz-ov{line-height:1.85;margin:0}
#v-tarot .tz-combo{display:grid;gap:8px;margin:0;padding:0;list-style:none}
#v-tarot .tz-combo li{padding:10px 14px;border-radius:12px;background:var(--panel2);border-left:3px solid var(--rose);font-size:15px}
#v-tarot .tz-ppl{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr))}
#v-tarot .tz-ppl p{margin:.35em 0 0;font-size:15px}
#v-tarot .tz-ppl p b{color:var(--rose);font-weight:500;margin-inline-end:6px}
#v-tarot .tz-day{display:inline-block;margin-inline-start:6px;padding:1px 9px;border-radius:999px;font-size:12px;border:1px solid currentColor}
#v-tarot .tz-day.up{color:var(--teal)}#v-tarot .tz-day.mid{color:var(--mute)}#v-tarot .tz-day.dn{color:var(--red)}
#v-tarot .tz-tip{font-size:15px;color:var(--mute)}
#v-tarot .tz-tip b{color:var(--gold);font-weight:500}
#v-tarot .tz-advp{margin:0 0 8px}
#v-tarot .tz-close{font-family:var(--serif);color:var(--mute);margin:10px 0 0}
#v-tarot .tz-mode b{color:var(--rose)}
`;

/* ================= 解讀規則 ================= */
const TOPIC_F = { love:'l', work:'w', money:'m', study:'s' };
const kw2 = o => o.k.split('、').slice(0, 2).join('、');
const first = s => String(s).split(/[。；！？]/)[0];
const O = d => d.card[d.rv ? 'r' : 'u'];
const mult = c => 1 + (c.st - 1) * .25;
const cname = d => `${d.card.n}（${ORI(d.rv)}）`;
/* 有兩個版本嘅面向(g、l)按 d.vi 揀;其他冇就退返 w → g */
const V = (o, k, d) => ((k === 'g' || k === 'l') && d && d.vi && o[k + '2']) ? o[k + '2'] : (o[k] || o.w || o.g);
const MODE_T = ['out','fut','main','now','bond','obs','goal','rel','ofut','theme','moment','hope','month'];
function fac(d, ctx, type) {
  const o = O(d), t = type || d.type;
  if (d.fk) return V(o, d.fk, d);
  if (t === 'rel') return o.f;
  if (t === 'ofut') return o.couple;
  const k = TOPIC_F[ctx.topic] || 'g';
  if (k === 'l' && ctx.mode && MODE_T.includes(t) && o[ctx.mode]) return o[ctx.mode];
  return V(o, k, d);
}
/* 輪流揀句式,同一個位置類型喺同一次解讀入面唔會連續重複 */
function pickT(ctx, key, arr) {
  ctx.tc = ctx.tc || {};
  const n = ctx.tc[key] = (ctx.tc[key] == null ? F.rnd(arr.length) : ctx.tc[key] + 1);
  return arr[n % arr.length];
}
const pickR = arr => F.pick(arr);

function timingText(d) {
  const c = d.card, s = D.suits[c.suit];
  let t = c.suit === 'major'
    ? `${c.n}係大牌，時間由較大嘅形勢推動，估計${D.speed[c.sp]}會見到變化。`
    : `${s.name}牌一般代表「${s.time}」嘅節奏，而${c.n}本身嘅節奏係「${D.speed[c.sp]}」。`;
  if (d.rv) t += '逆位通常代表會有延誤，或者要你先處理好某啲事，實際可能要再耐啲。';
  return t;
}
function timingLead(d) {
  const sp = D.speed[d.card.sp], rv = d.rv ? '，但逆位代表可能有延誤' : '';
  return pickR([`時間上，估計${sp}會見到進展${rv}。`, `節奏嚟講，大約${sp}會有動靜${rv}。`, `如果要估時間，${sp}係比較可能嘅窗口${rv}。`]);
}
const ACTIVE = ['M0','M1','M7','M10','M16','M19','M20'], PASSIVE = ['M2','M9','M12','S2','S4','P4','P7','C4','C7','M18'];
function actScore(d) {
  const c = d.card; let s = O(d).v;
  if (c.suit === 'wands') s += .8;
  if (c.num === 12 && c.court) s += 1; else if (c.num === 11 && c.court) s += .4;
  if (ACTIVE.includes(c.id)) s += 1;
  if (PASSIVE.includes(c.id)) s -= 1;
  if (d.rv) s -= .5;
  return s;
}
function actLead(d) {
  const s = actScore(d);
  if (s >= 1.6) return pickR(['牌面帶住主動、向前嘅能量，佢有機會喺短期內行動，或者主動搵你。', '呢張牌好有推進力，佢唔似會一直企喺原地，有機會好快有動作。']);
  if (s >= .4) return pickR(['佢有意思，但會先觀望一下，未必第一時間行動；你畀少少訊號會有幫助。', '佢唔係冇心，只係想睇清楚先郁；一個輕鬆嘅邀請可能就係佢等緊嘅台階。']);
  if (s >= -.6) return pickR(['佢暫時偏向被動，心入面有顧慮，要等時機或者由你推一推。', '短期內佢未必會主動，牌面見到佢有啲猶豫，未搵到行動嘅理由。']);
  return pickR(['暫時唔太似會主動，佢有自己嘅顧慮或者未準備好，唔好將希望全部押喺佢身上。', '牌面見唔到明顯嘅行動力，與其等佢，不如將注意力放返自己身上。']);
}

/* 每種位置 2–3 個句式。k 關鍵字、x 面向內容 */
const TPL = {
  past: [(k, x) => `過去嘅「${k}」仲影響緊而家。${x}`, (k, x) => `回望過去，「${k}」係呢件事嘅底色。${x}`, (k, x) => `之前經歷過嘅「${k}」，到而家都仲有餘波。${x}`],
  cause: [(k, x) => `當時分開，核心原因同「${k}」有關。${x}`, (k, x) => `分開嘅種子，早喺「${k}」嗰度埋咗。${x}`],
  now: [(k, x) => `而家你處於「${k}」嘅狀態。${x}`, (k, x) => `眼前嘅形勢係「${k}」。${x}`, (k, x) => `呢一刻嘅能量係「${k}」。${x}`],
  fut: [(k, x) => `接落嚟嘅發展會帶住「${k}」嘅色彩。${x}`, (k, x) => `短期內，「${k}」會越嚟越明顯。${x}`, (k, x) => `再行落去，你會遇到「${k}」。${x}`],
  out: [(k, x) => `如果維持而家嘅方向，最可能嘅走向係「${k}」。${x}`, (k, x) => `照而家咁發展，結果會傾向「${k}」。${x}`, (k, x) => `呢條路行到尾，見到嘅係「${k}」。${x}`],
  self: [(k, x) => `你喺呢件事入面嘅狀態係「${k}」。${x}`, (k, x) => `你自己帶住「${k}」嘅能量。${x}`, (k, x) => `講返你自己：「${k}」係你而家嘅寫照。${x}`],
  bond: [(k, x) => `你哋之間嘅基礎係「${k}」。${x}`, (k, x) => `連住你哋嘅，係「${k}」。${x}`],
  root: [(k, x) => `件事嘅深層根源係「${k}」，表面未必睇得到。${x}`, (k, x) => `追溯返最底，問題嘅根喺「${k}」。${x}`],
  hid: [(k, x) => `表面睇唔到嘅因素係「${k}」。${x}`, (k, x) => `暗湧入面，藏住「${k}」。${x}`],
  goal: [(k, x) => `你意識上追求嘅係「${k}」。${x}`, (k, x) => `你心目中想去到嘅位置，係「${k}」。${x}`],
  env: [(k, x) => `身邊嘅人同環境帶住「${k}」嘅能量。${x}`, (k, x) => `外在環境嘅氣氛係「${k}」。${x}`],
  ofut: [(k, x) => `講到將來，佢嘅想像可能帶住「${k}」嘅色彩。${x}`, (k, x) => `牌面反映佢對你哋將來嘅期望，同「${k}」有關。${x}`],
  wound: [(k, x) => `你嘅傷口同「${k}」有關。${x}`, (k, x) => `令你痛嘅地方，係「${k}」。${x}`],
  day: [(k, x) => `呢日嘅關鍵字係「${k}」。${x}`, (k, x) => `呢日帶住「${k}」嘅能量。${x}`, (k, x) => `「${k}」會係呢日嘅主調。${x}`, (k, x) => `呢日特別留意「${k}」。${x}`],
  month: [(k, x) => `呢個月嘅主調係「${k}」。${x}`, (k, x) => `呢個月會遇到「${k}」嘅能量。${x}`, (k, x) => `「${k}」係呢個月嘅關鍵字。${x}`, (k, x) => `呢個月嘅氣氛偏向「${k}」。${x}`]
};

function framed(d, ctx) {
  const o = O(d), t = d.type, k = kw2(o), c = d.card, x = fac(d, ctx);
  if (TPL[t]) return pickT(ctx, t, TPL[t])(k, x);
  switch (t) {
    case 'main': {
      const tk = TOPIC_F[ctx.topic] || 'g';
      const extra = tk === 'l' && ctx.mode ? V(o, 'l', d) : tk !== 'g' ? V(o, 'g', d) : '';
      return pickT(ctx, t, [`呢張牌就係你而家最需要聽嘅訊息：「${k}」。`, `牌面畀你嘅關鍵字係「${k}」。`, `抽到呢張，重點落喺「${k}」。`]) + x + extra;
    }
    case 'other': return pickT(ctx, t, [`牌面反映佢心入面係「${k}」嘅狀態。`, `佢嗰邊嘅能量係「${k}」。`, `從牌面睇，佢可能處於「${k}」。`]) + o.f;
    case 'view': return pickT(ctx, t, [`喺佢眼中，你帶住「${k}」嘅氣質；`, `佢望你嘅時候，見到嘅可能係「${k}」；`]) + (o.v >= .5 ? '呢個印象整體係正面、吸引嘅。' : o.v <= -.5 ? '呢個印象有啲複雜，佢未必睇得清真正嘅你。' : '佢對你嘅印象仲喺度形成緊。') + o.f;
    case 'act': return `${actLead(d)}${o.f}`;
    case 'rel': return pickT(ctx, t, [`牌面反映佢對你哋關係嘅感覺帶住「${k}」。`, `喺佢心入面，呢段關係可能似「${k}」。`]) + x;
    case 'obs': return (o.v > 0 ? pickT(ctx, 'obsP', [`正面牌落喺阻礙位，意思係「${k}」呢方面用得太盡，或者被你忽略咗，反而變成卡位。`, `「${k}」本身係好嘢，但而家佢可能變成你嘅盲點。`]) : pickT(ctx, 'obsN', [`呢度就係卡住你嘅地方：「${k}」。`, `最大嘅阻力嚟自「${k}」。`])) + x;
    case 'adv': return o.v >= 0 ? pickT(ctx, t, [`${o.a}呢張牌嘅能量係「${k}」，試下將佢帶入你嘅行動入面。`, `牌面嘅建議好具體：${o.a}`, `「${k}」就係你而家可以用嘅力量。${o.a}`]) : pickT(ctx, 'advN', [`呢張牌提醒你留意「${k}」嘅陷阱。${o.a}`, `牌面嘅建議係先避開「${k}」：${o.a}`]);
    case 'hope': return pickT(ctx, t, [`你心底嘅期望（或者擔心）同「${k}」有關；`, `你最想見到、亦最怕見到嘅，都圍繞住「${k}」；`]) + (o.v >= 0 ? '呢份期望係健康嘅，可以成為動力。' : '呢份可能更多係恐懼，未必會真係發生。') + V(o, 'g', d);
    case 'strength': return o.v >= 0 ? pickT(ctx, t, [`你可以倚靠嘅係「${k}」。`, `你手上最好用嘅牌，係「${k}」。`]) + x : `呢張牌落喺優勢位但能量偏弱，代表你嘅優勢要喺克服「${k}」嘅過程入面練出嚟。${o.a}`;
    case 'release': return pickT(ctx, t, [`你要放低嘅，同「${k}」有關。`, `要清走嘅舊嘢，係「${k}」。`]) + (o.v > .5 ? '即使係正面嘅牌，落喺呢度都代表你可能太依賴呢種狀態，要學識放手。' : V(o, 'g', d)) + `具體嚟講，要放低嘅係：${o.warn}`;
    case 'heal': return o.v >= 0 ? pickT(ctx, t, [`可以滋養你嘅，係「${k}」嘅力量。`, `你嘅藥，就喺「${k}」入面。`]) + `${o.a}${x}` : `呢張牌落喺滋養位但能量偏弱，提醒你而家用緊嘅自我安慰方式未必真係幫到你：${o.warn}${o.a}`;
    case 'growth': return O(d).v >= 0 ? pickT(ctx, t, [`療癒之後，你會帶住「${k}」嘅狀態行落去。`, `行過呢段路，你會擁有「${k}」嘅力量。`]) + x : pickT(ctx, 'growthN', [`呢張牌提醒你，療癒之後要小心唔好跌返入「${k}」嘅模式。`, `下一段路要留意「${k}」，佢係你要過嘅最後一關。`]) + x;
    case 'moment': return pickT(ctx, t, [`而家嘅時機帶住「${k}」嘅能量；`, `呢一刻嘅氣氛係「${k}」；`]) + (o.v >= .5 ? '氣氛有利開口。' : o.v <= -.5 ? '時機仲未完全成熟。' : '時機一般，要靠你營造。') + x;
    case 'theme': return pickT(ctx, t, [`全年嘅主題係「${k}」。`, `呢一年貫穿始終嘅課題係「${k}」。`]) + `${V(o, 'g', d)}${ctx.topic !== 'general' ? x : ''}`;
    case 'person': {
      const p = c.person;
      const lead = p ? `下一個人可能係${p.who}${p.look}`
        : c.suit === 'major' ? `下一個人身上有「${k}」嘅特質，佢嘅出現可能同你人生一個轉折有關。`
        : `下一個人身上有「${k}」嘅特質，佢比較重視${D.suits[c.suit].domain.split('、').slice(0, 2).join('同')}。`;
      return lead + (p ? p.love : o.single);
    }
    case 'meet': return `${D.meet[c.suit]}${o.single}`;
    case 'time': return timingText(d);
    case 'choiceA': case 'choiceB': return pickT(ctx, 'choice', [`揀「${ctx.names[t === 'choiceA' ? 0 : 1]}」嘅話，會遇到「${k}」嘅能量。`, `「${ctx.names[t === 'choiceA' ? 0 : 1]}」呢條路嘅關鍵字係「${k}」。`]) + x;
    default: return x;
  }
}
const SHOW_WARN = ['obs','out','fut','main','now','choiceA','choiceB','cause','moment','wound'];

function score(draws, types) {
  let s = 0, w = 0;
  draws.forEach(d => { if (types && !types.includes(d.type)) return; const ww = (WT[d.type] ?? .5) * mult(d.card); s += ww * O(d).v; w += ww; });
  return w ? s / w : 0;
}
const level = s => s >= .9 ? 2 : s >= .3 ? 1 : s > -.3 ? 0 : s > -.9 ? -1 : -2;
function drivers(draws, types) {
  return draws.filter(d => (!types || types.includes(d.type)) && (WT[d.type] ?? .5) > 0)
    .map(d => ({ d, x: Math.abs(O(d).v) * mult(d.card) * ((WT[d.type] ?? .5) + .3) }))
    .sort((a, b) => b.x - a.x).slice(0, 2).map(x => x.d);
}
const YN = [[/會唔會|會不會/,'會','唔會'],[/應唔應該|應不應該/,'應該','唔應該'],[/可唔可以|可不可以|能否|得唔得|能不能/,'可以','未必可以'],[/有冇|有沒有/,'有','暫時冇'],[/係咪|是不是|是否/,'係','唔係'],[/值唔值得/,'值得','未必值得'],[/成唔成功|順唔順利/,'順利','未必順利']];
const dayV = d => O(d).v * mult(d.card);
const dayTag = d => { const v = dayV(d); return v >= .8 ? ['up','順'] : v <= -.8 ? ['dn','留神'] : ['mid','平穩']; };

function leadAnswer(ctx, draws) {
  const a = ctx.a, tp = a.topic === 'general' ? '件事' : `${F.TOPIC[a.topic]}方面`;
  const sAll = score(draws), L = level(sAll);
  const because = ds => ds.length ? pickR(['主要睇', '關鍵在於', '判斷主要嚟自']) + `${ds.map(d => `「${d.pos}」嘅${cname(d)}`).join('同')}。` : '';
  let lead = '', sub = '', drv = drivers(draws);
  const key = ctx.key, intent = a.intent;
  if (key === 'week' || key === 'year') {
    const list = key === 'year' ? draws.slice(1) : draws;
    const sorted = list.slice().sort((x, y) => dayV(y) - dayV(x));
    const best = sorted.slice(0, key === 'year' ? 2 : 1), worst = sorted[sorted.length - 1];
    const adj = { 2:'幾順', 1:'偏順', 0:'有起有落', '-1':'有少少阻力', '-2':'比較辛苦' }[L];
    const nm = d => d.short || d.pos;
    const bestS = best.map(nm).join('同');
    const worstS = dayV(worst) < -.3 ? `；要留神嘅係${nm(worst)}` : '，冇特別難行嘅日子';
    if (key === 'week') lead = pickR([`呢七日整體${adj}，最順嘅係${bestS}${worstS}。`, `未來一週${adj}：${bestS}最有利${worstS}。`]);
    else { const th = draws[0]; lead = pickR([`${ctx.year} 年嘅主題係「${kw2(O(th))}」，整體${adj}；最旺嘅係${bestS}${worstS}。`, `${ctx.year} 年圍繞「${kw2(O(th))}」展開，${adj}；${bestS}最值得把握${worstS}。`]); drv = [th]; }
    sub = key === 'week' ? `標住「順」嘅日子適合推進重要嘅事，「留神」嗰日就慢少少、穩陣啲。` : `${because([draws[0]])}每個月嘅牌可以當成嗰個月嘅提示，到時翻返出嚟睇。`;
    if (key === 'week') drv = best.concat(worst);
    return { lead, sub, s: sAll, drv };
  }
  if (key === 'confess') {
    const s = score(draws, ['self','moment','out']);
    lead = pickR({ 2:['牌面支持你開口：你準備好咗，時機亦唔錯。','可以講！呢個係一個幾適合表白嘅時刻。'], 1:['可以考慮講，但先鋪排好氣氛同時機，唔好太急。','傾向可以開口，揀一個輕鬆、私人嘅場合會更好。'], 0:['而家講或者唔講都未見明顯優勢，先拉近距離再決定。','未到最佳時機，可以先多啲相處，留意對方嘅反應。'], '-1':['暫時唔建議急住表白，先處理好心入面嘅顧慮，或者等時機成熟。','而家開口阻力較大，可以先做朋友、建立信任。'], '-2':['牌面唔支持而家表白，先照顧好自己，等形勢清楚啲。','而家開口好容易令你受傷，暫時放慢腳步。'] }[level(s)]);
    drv = drivers(draws, ['moment','out']); sub = because(drv) + '牌面講嘅係時機同能量，對方點回應始終係佢嘅選擇。';
    return { lead, sub, s, drv };
  }
  if (key === 'heal') {
    lead = pickR({ 2:['你嘅療癒已經上咗軌道，傷口會慢慢變成你嘅力量。','你比你想像中更有復原力，最難嘅部分已經行過。'], 1:['你正喺度好轉，雖然仲有痛，但方向係啱嘅。','療癒開始見效，繼續對自己好啲。'], 0:['療癒需要時間，你而家行緊中間嗰段路。','傷口唔會一夜好返，你而家需要嘅係耐性同溫柔。'], '-1':['傷口仲好新鮮，而家最重要係對自己溫柔，唔使逼自己好返。','你仲喺好痛嘅階段，先容許自己難過。'], '-2':['你而家承受緊好多，先照顧好最基本嘅自己：瞓覺、食飯、有人陪。','呢段時間好難捱，唔使一個人頂，搵信任嘅人傾。'] }[L]);
    const g = draws.find(d => d.type === 'heal'); drv = g ? [g] : drv; sub = because(drv);
    return { lead, sub, s: sAll, drv };
  }
  if (key === 'ambig') {
    const s = score(draws, ['now','other','out']);
    lead = pickR({ 2:['曖昧有好大機會升溫，你哋之間嘅火花似係雙向嘅。','呢段曖昧好有潛力，再行前一步，好可能會有好結果。'], 1:['曖昧有進展嘅空間，但需要有人主動多少少。','你哋之間有溫度，慢慢加柴，火會燒得起。'], 0:['曖昧停喺原地，未見明顯升溫或者降溫，關鍵在下一步點行。','而家係半冷半熱，要靠互動先睇得清。'], '-1':['曖昧暫時有阻力，可能有一方未準備好，唔好太快投入晒。','溫度有啲回落，先觀察多陣，唔好一個人加速。'], '-2':['牌面見到曖昧有冷卻嘅跡象，先保護好自己嘅心。','呢段曖昧而家唔太順，與其等，不如將注意力放返自己身上。'] }[level(s)]);
    drv = drivers(draws, ['now','other','out']); sub = because(drv);
    return { lead, sub, s, drv };
  }
  if (intent === 'feel' || key === 'feel' || key === 'theirview') {
    const T = ['other','view','act','rel','ofut'], has = draws.some(d => T.includes(d.type));
    const s = has ? score(draws, T) : sAll; drv = drivers(draws, has ? T : null);
    lead = pickR({ 2:['佢對你係有好感嘅，而且感覺幾強烈。','牌面反映佢對你嘅心意好明顯，係正面而溫暖嘅。'], 1:['佢對你有好感，但仲有啲保留，未必完全表露出嚟。','佢心入面有你，只係表達得比較含蓄。'], 0:['佢對你嘅感覺仲未定型：有興趣，但都有顧慮。','佢嘅心意企喺中間，好感同猶豫都有。'], '-1':['佢而家對你嘅感覺偏冷淡，或者心入面有結未解。','牌面見到佢有距離感，可能有顧慮未放低。'], '-2':['佢而家對你嘅心思唔多，或者有好大嘅心結，暫時唔好期望太高。','牌面反映佢暫時未有空間畀呢段關係，先照顧好你自己。'] }[level(s)]);
    const od = draws.find(d => d.type === 'other' || d.type === 'rel') || drv[0];
    sub = od ? `${because([od])}${first(O(od).f)}。` : '';
    sub += '（牌面反映嘅係能量同傾向，佢真正點諗，始終要靠溝通先知。）';
    return { lead, sub, s, drv };
  }
  if (intent === 'yesno') {
    const p = YN.find(x => x[0].test(a.q)) || [null,'係','唔係'], y = p[1], n = p[2];
    lead = pickR({ 2:[`答案傾向「${y}」，而且訊號幾清楚。`, `牌面清楚咁講「${y}」。`, `傾向係「${y}」，而且能量好足。`], 1:[`答案傾向「${y}」，但要你配合先會成事。`, `大方向係「${y}」，不過仲有變數，要你出手。`, `偏向「${y}」，但唔係坐定定就會發生。`], 0:['答案未定：而家係一半一半，關鍵在於你接落嚟點做。', '牌面企喺中間，會唔會成事，取決於之後嘅選擇。'], '-1':[`答案傾向「${n}」，至少以目前嘅狀態嚟講未係時候。`, `暫時偏向「${n}」，時機同條件都未到。`, `牌面偏向「${n}」，唔係永遠唔得，而係而家未啱。`], '-2':[`答案傾向「${n}」，牌面提醒你要有心理準備。`, `答案比較清楚係「${n}」，與其硬推，不如保護好自己。`] }[L]);
    sub = because(drv);
  } else if (intent === 'when') {
    const td = draws.find(d => d.type === 'time') || draws.find(d => d.type === 'out') || draws.find(d => d.type === 'fut') || draws.find(d => d.type === 'main') || draws[draws.length - 1];
    lead = timingLead(td); drv = [td];
    sub = because([td]) + (sAll < -.3 ? '不過整體牌面偏弱，要先處理好阻礙，唔係時間到就會自然發生。' : '');
  } else if (intent === 'choice') {
    const A = draws.find(d => d.type === 'choiceA'), B = draws.find(d => d.type === 'choiceB');
    if (A && B) {
      const sa = O(A).v * mult(A.card), sb = O(B).v * mult(B.card), [na, nb] = ctx.names;
      drv = [A, B];
      if (Math.abs(sa - sb) < .5) lead = sa < 0 && sb < 0 ? `兩個選擇都有難度，分別唔大：「${na}」偏向「${kw2(O(A))}」，「${nb}」偏向「${kw2(O(B))}」。` : `兩個選擇差唔多，分別在於：「${na}」偏向「${kw2(O(A))}」，「${nb}」偏向「${kw2(O(B))}」，睇你重視邊樣。`;
      else { const [w, l, wd, ld] = sa > sb ? [na, nb, A, B] : [nb, na, B, A]; lead = sa < 0 && sb < 0 ? `兩個選擇都唔易行，相對嚟講「${w}」嘅代價細啲。` : pickR([`「${w}」比較順，牌面喺嗰邊帶住「${kw2(O(wd))}」嘅能量；「${l}」就偏向「${kw2(O(ld))}」。`, `相比之下，「${w}」嘅能量好啲（${kw2(O(wd))}），「${l}」就要面對「${kw2(O(ld))}」。`]); }
      sub = because([A, B]);
    } else {
      lead = { 2:'整體好正面，你心入面傾向嗰邊值得放膽去試。', 1:'整體偏正面，不過要比較兩個選擇，最好用「二擇一」牌陣再抽一次。', 0:'而家未見明顯傾向，建議用「二擇一」牌陣分開睇兩條路。', '-1':'整體有阻力，揀之前要諗清楚代價；可以用「二擇一」牌陣再比較。', '-2':'整體牌面偏辛苦，兩邊都要小心，先唔好急住決定。' }[L];
      sub = because(drv);
    }
  } else if (intent === 'how') {
    const ad = draws.find(d => d.type === 'adv') || draws.find(d => d.type === 'heal') || draws.find(d => d.type === 'out') || draws.find(d => d.type === 'main') || draws[draws.length - 1];
    const f1 = first(O(ad).a);
    lead = pickR([`牌面建議你：${f1}。`, `最好嘅做法係：${f1}。`, `第一步可以係：${f1}。`]); drv = [ad]; sub = because([ad]);
  } else {
    lead = pickR({ 2:[`整體好正面：${tp}順勢向好，值得積極去做。`, `牌面相當光，${tp}有好強嘅順風，放膽去推。`, `好消息：${tp}嘅能量好順，你踏出去會有回應。`], 1:[`整體偏向正面，${tp}會慢慢好轉，但要你主動推一推。`, `${tp}有好嘅苗頭，只要你肯郁，會越行越順。`, `方向係啱嘅，${tp}需要少少耐性同主動。`], 0:[`整體有好有壞，${tp}而家處於轉折位，走向取決於你嘅選擇。`, `${tp}未定型，好壞參半，關鍵係你接落嚟點做。`, `牌面企喺中間，${tp}可以向好亦可以向差，主動權喺你手。`], '-1':[`整體有阻力，${tp}暫時唔算順，需要調整策略同耐性。`, `${tp}而家有啲逆風，唔係唔得，而係要換個方法。`, `牌面偏緊，${tp}要慢少少、穩陣啲。`], '-2':[`整體牌面偏辛苦，${tp}正經歷考驗，先穩住自己最重要。`, `${tp}而家係一段難行嘅路，先照顧好自己，再諗下一步。`] }[L]);
    sub = because(drv);
  }
  return { lead, sub, s: sAll, drv };
}

function overall(draws, ctx) {
  const n = draws.length, love = ctx.topic === 'love';
  const para = [], notes = [], people = [];
  const maj = draws.filter(d => d.card.suit === 'major').length;
  const cnt = { major: maj }; D.suitOrder.forEach(s => cnt[s] = draws.filter(d => d.card.suit === s).length);
  if (n >= 3) {
    if (maj === 0) para.push('牌陣入面冇大牌，件事主要喺你日常控制範圍之內，靠你嘅選擇同行動就改變得到。');
    else if (maj / n >= .5) para.push(`大牌佔咗 ${maj} 張，呢件事牽涉人生較大嘅課題，有啲發展唔完全由你控制，要順勢而行。`);
    else para.push(`牌陣有 ${maj} 張大牌，代表有重要嘅轉折，但大部分細節仍然由你決定。`);
  } else if (maj) para.push('抽到大牌，呢件事唔係小事，背後牽涉你人生某個階段嘅方向。');
  if (n <= 2) draws.forEach(d => { if (d.card.suit !== 'major') { const s = D.suits[d.card.suit]; para.push(`${d.card.n}屬於${s.name}（${s.el}元素），主${s.domain}，答案同呢方面最有關。`); } });
  if (n === 1) para.push(draws[0].rv ? '佢係逆位，能量受阻、延遲或者向內，要先處理內在嘅卡位，事情先會流動。' : '佢係正位，能量直接、順暢咁表現出嚟，牌面講嘅嘢會比較快見到。');
  const ms = D.suitOrder.map(s => [s, cnt[s]]).sort((a, b) => b[1] - a[1]);
  const top = ms[0];
  if (top[1] >= 3 && top[1] > ms[1][1] && (n <= 7 || top[1] / n >= .35)) para.push(D.suitMany[top[0]][love ? 'l' : 't'].replace(/^(.+?)特別多：/, `$1特別多（${top[1]} 張），`));
  else if (top[1] >= 2 && top[1] > ms[1][1]) { const s = D.suits[top[0]]; para.push(`${s.name}牌最多（${top[1]} 張，${s.el}元素），件事嘅重心喺${s.domain}。${s.advice}`); }
  else if (n >= 4) { const miss = D.suitOrder.filter(s => !cnt[s]).map(s => D.suits[s].name); if (miss.length === 1) para.push(`牌陣冇${miss[0]}牌，${{ 權杖:'行動同熱情未夠，可能要主動啲。', 聖杯:'感受層面講得少，可能忽略咗心入面真正嘅需要。', 寶劍:'少咗理性分析同溝通，決定前要諗清楚。', 錢幣:'實際層面（錢、時間、安排）未有着落。' }[miss[0]]}`); }
  const rv = draws.filter(d => d.rv).length;
  if (n >= 2) {
    if (!rv) para.push('全部都係正位，能量流動順暢，事情比較直接，唔使諗太多彎彎曲曲。');
    else if (rv / n >= .6) para.push(`逆位有 ${rv} 張，超過一半，好多能量受阻或者向內，事情可能有延誤，亦提示你先處理內在嘅卡位。`);
    else para.push(`有 ${rv} 張逆位，部分範疇有阻滯，可以留意下面標住「逆位」嘅位置。`);
  }
  const nums = {}, courts = {};
  draws.forEach(d => { if (d.card.suit === 'major') return; if (d.card.court) courts[d.card.num] = (courts[d.card.num] || 0) + 1; else nums[d.card.num] = (nums[d.card.num] || 0) + 1; });
  Object.keys(nums).forEach(k => { if (nums[k] >= 2) para.push((love ? D.numL : D.num)[k].replace('：', `（${nums[k]} 張），`)); });
  Object.keys(courts).forEach(k => { if (courts[k] >= 2) para.push(D.courtRep[k].replace('：', `（${courts[k]} 張），`)); });
  const pairs = { friend: [], oppose: [] };
  for (let i = 0; i < n - 1; i++) {
    const a = draws[i], b = draws[i + 1], rel = D.elRel(a.card.el, b.card.el);
    if (pairs[rel]) pairs[rel].push(`「${a.pos}」（${a.card.el}）同「${b.pos}」（${b.card.el}）`);
  }
  if (n <= 10 && ctx.key !== 'week') ['friend', 'oppose'].forEach(rel => { const ps = pairs[rel]; if (ps.length) para.push(rel === 'friend' ? `${ps.slice(0, 2).join('、')}元素相生，彼此嘅好處更容易發揮。` : `${ps.slice(0, 2).join('、')}元素相沖，呢幾方面之間有拉扯，要刻意平衡。`); });
  /* 連接詞,令段落讀落順啲 */
  const CON = ['另外，', '同時，', '再睇細啲，', '值得一提嘅係，'];
  const text = para.map((s, i) => i === 0 ? s : (i === para.length - 1 && para.length >= 3 ? '最後，' : CON[(i - 1) % CON.length]) + s).join('');
  const ids = new Set(draws.map(d => d.card.id));
  D.combos.forEach(cb => {
    if (!cb.ids.every(id => ids.has(id))) return;
    const anyR = draws.some(d => cb.ids.includes(d.card.id) && d.rv);
    notes.push((love && cb.l ? cb.l : cb.t) + (anyR ? '（其中有逆位，效果會打折扣或者遲啲先出現。）' : ''));
  });
  draws.filter(d => d.card.court && d.card.person).slice(0, 4).forEach(d => people.push(d));
  return { text, notes, people, cnt };
}

function keyCard(draws) {
  return draws.slice().sort((a, b) => (Math.abs(O(b).v) * b.card.st + (WT[b.type] ?? .5) * .1) - (Math.abs(O(a).v) * a.card.st + (WT[a.type] ?? .5) * .1))[0];
}
const CLOSE = ['牌面講嘅係而家嘅能量，唔係定死嘅命運；你每一個選擇，都會令走向再變。', '塔羅係一面鏡，照出你而家嘅狀態；點樣行落去，始終由你話事。', '將今日嘅提示記低，過一排再返嚟睇，你會發現自己已經行咗好遠。', '無論答案係咩，記得你值得被好好對待，包括被你自己。'];


/* ================= 介面 ================= */
let root, st = null, userPicked = false;
const S = { spread:'single', a:F.analyze(''), q:'', ctx:'' };

function render(r) {
  root = r;
  if (!document.getElementById('tz-style')) { const s = document.createElement('style'); s.id = 'tz-style'; s.textContent = CSS + CSS2; document.head.appendChild(s); }
  r.innerHTML = `${DEFS}
  <div class="head"><h2>塔羅占卜</h2><p>寫低你想問嘅嘢，系統會分析問題、推薦牌陣。洗牌之後憑感覺揀牌，逐張翻開，再由每張牌嘅位置同組合砌出答案。</p></div>
  <div class="panel stack">
    <label class="field"><span>你想問咩？</span><textarea id="tz-q" placeholder="例如：我同佢有冇發展空間？/ 我應唔應該表白？/ 今個星期運勢點？" maxlength="300"></textarea></label>
    <div class="tz-an" id="tz-an" aria-live="polite"></div>
    <details class="tz-bg"><summary>加少少背景（可選，會放入「複製去問 AI」）</summary><label class="field"><span>背景</span><textarea id="tz-ctx" placeholder="例如：我哋識咗半年，上個月開始少咗傾偈" maxlength="500"></textarea></label></details>
    <div class="stack" style="gap:8px"><span class="note">牌陣</span><div class="tz-sp" id="tz-sp" role="group" aria-label="牌陣"></div><p class="tz-spd" id="tz-spd"></p><div class="tz-pos" id="tz-pos"></div></div>
    <div class="grid" id="tz-names" hidden>
      <label class="field"><span>選擇一係？</span><input type="text" id="tz-n1" placeholder="例如：留低" maxlength="20"></label>
      <label class="field"><span>選擇二係？</span><input type="text" id="tz-n2" placeholder="例如：轉工" maxlength="20"></label>
    </div>
    <div class="row"><button class="btn rose" id="tz-go" type="button">洗牌</button><span class="note">心入面默念你嘅問題，準備好就開始。</span></div>
  </div>
  <div class="tz-stage" id="tz-stage"></div>
  <div class="out" id="tz-out" hidden></div>`;
  const q = F.$('#tz-q', r);
  let tm; q.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(analyze, 250); });
  F.$('#tz-sp', r).addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; userPicked = true; setSpread(b.dataset.sp); });
  F.$('#tz-go', r).addEventListener('click', start);
  ['#tz-n1','#tz-n2'].forEach(s => { const el = F.$(s, r); el.addEventListener('input', () => { el.dataset.touched = 1; }); });
  analyze();
}

function analyze() {
  S.q = F.$('#tz-q', root).value.trim();
  S.a = F.analyze(S.q);
  if (S.a.topic === 'general' && /脫單|單身|桃花|正緣|姻緣|另一半|表白|曖昧|告白/.test(S.q)) S.a.topic = 'love';
  const rec = recommend(S.a);
  if (!userPicked) S.spread = rec;
  S.rec = rec;
  const a = S.a, mode = loveMode(a, S.spread);
  F.$('#tz-an', root).innerHTML = a.empty ? '<span class="note">未有問題都可以抽，會用「單張指引」。</span>'
    : `<span class="pill">主題 <b>${esc(F.TOPIC[a.topic])}</b></span><span class="pill">問法 <b>${esc(INTENT_N[a.intent])}</b></span>${mode ? `<span class="pill tz-mode">焦點 <b>${esc(MODE_N[mode])}</b></span>` : ''}<span class="pill">推薦 <b>${esc(SP[rec].name)}</b></span>${a.worry ? '<span class="pill">慢慢嚟，唔使驚</span>' : ''}`;
  if (a.intent === 'choice') {
    const m = S.q.replace(/[?？]$/, '').match(/(?:應該|應唔應該)?(.+?)(?:定係|還是|抑或)(.+)$/);
    if (m) { const n1 = F.$('#tz-n1', root), n2 = F.$('#tz-n2', root); if (!n1.dataset.touched) n1.value = m[1].replace(/^(我應唔應該|我應不應該|我應該|應唔應該|應該|我)/, '').slice(-12); if (!n2.dataset.touched) n2.value = m[2].replace(/(好|呢|啊|好呢)$/, '').slice(0, 12); }
  }
  drawChips();
}
function drawChips() {
  F.$('#tz-sp', root).innerHTML = GROUPS.map(([g, ks]) => `<div class="tz-grp"><span>${esc(g)}</span><div class="chips">${ks.map(k => `<button class="chip" type="button" data-sp="${k}" aria-pressed="${k === S.spread}">${esc(SP[k].name)}<small>${posOf(k).length}</small>${k === S.rec ? '<span class="rec" title="推薦">★</span>' : ''}</button>`).join('')}</div></div>`).join('');
  const sp = SP[S.spread], pos = posOf(S.spread);
  F.$('#tz-spd', root).textContent = S.spread === 'year' ? `${yearOf()} 年 · ${sp.d}` : sp.d;
  F.$('#tz-pos', root).innerHTML = pos.length > 8 ? `<span class="pill">${esc(pos[0][0])}</span><span class="pill">1月 至 12月，每月一張</span>` : pos.map((p, i) => `<span class="pill">${i + 1}. ${esc(p[0])}</span>`).join('');
  F.$('#tz-names', root).hidden = S.spread !== 'choice';
}
function setSpread(k) {
  S.spread = k; analyze();
  if (st) { F.$('#tz-stage', root).innerHTML = ''; F.$('#tz-out', root).hidden = true; st = null; }
}

async function start() {
  analyze();
  S.ctx = F.$('#tz-ctx', root).value.trim();
  const sp = SP[S.spread], pos = posOf(S.spread);
  const n1 = F.$('#tz-n1', root).value.trim() || '選擇一', n2 = F.$('#tz-n2', root).value.trim() || '選擇二';
  const deck = F.shuffle(D.cards).map(card => ({ card, rv: F.rnd(10) < 4, vi: F.rnd(2) }));
  st = { sp, pos, key:S.spread, deck, fan: deck.slice(0, 22), picks: [], flipped: 0, names:[n1, n2], used:new Set(), fu:0, saved:false, year: yearOf() };
  const stage = F.$('#tz-stage', root), out = F.$('#tz-out', root);
  out.hidden = true; out.innerHTML = '';
  F.$('#tz-go', root).textContent = '重新洗牌';
  stage.innerHTML = `<div class="panel"><p class="tz-hint">洗緊牌⋯⋯</p><div class="tz-shuf">${[0,1,2,3,4,5].map(i => `<div class="tz-sc" style="--k:${i};animation-delay:${i * 60}ms">${BACK}</div>`).join('')}</div></div>`;
  stage.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
  await F.sleep(reduced() ? 50 : 1400);
  if (!st || st.deck !== deck) return;
  buildPick();
}

function slotHTML(p, i) {
  return `<div class="tz-slot"><div class="tz-lab"><span><b>${i + 1}</b>${esc(p[0])}</span></div><button class="tz-card empty" type="button" data-n="${i + 1}" data-i="${i}" disabled aria-label="${esc(p[0])}：未揀牌"><span class="tz-in"><span class="tz-face tz-back">${BACK}</span><span class="tz-face tz-front"></span></span></button><div class="tz-cap"></div></div>`;
}
function buildPick() {
  const stage = F.$('#tz-stage', root), n = st.pos.length;
  const mid = (st.fan.length - 1) / 2;
  stage.innerHTML = `<div class="panel stack" style="padding-inline:0">
    <p class="tz-hint" id="tz-ph">憑感覺揀 <b>${n}</b> 張牌<span class="note">（已揀 <span id="tz-cnt">0</span>/${n}）</span></p>
    <div class="tz-fanw"><div class="tz-fan" id="tz-fan" role="group" aria-label="牌堆">${st.fan.map((_, i) => `<button class="tz-fc" type="button" data-i="${i}" aria-label="第 ${i + 1} 張牌" style="--r:${r1((i - mid) * 1.6)}deg;--y:${r1(Math.pow(Math.abs(i - mid), 2) * .16)}px">${BACK}</button>`).join('')}</div></div>
    <div class="row" style="justify-content:center"><button class="btn ghost small" id="tz-auto" type="button">幫我隨機揀</button></div>
  </div>
  <div class="panel stack" id="tz-table">
    <div class="tz-slots${st.key === 'celtic' ? ' celtic' : ''}${n >= 7 ? ' many' : ''}" id="tz-slots">${st.pos.map(slotHTML).join('')}</div>
    <div class="row" style="justify-content:center" id="tz-flipbar" hidden><button class="btn" id="tz-all" type="button">全部翻開</button><span class="note">或者撳牌逐張翻</span></div>
  </div>`;
  const fan = F.$('#tz-fan', stage);
  if (fan.scrollWidth > fan.clientWidth) fan.scrollLeft = (fan.scrollWidth - fan.clientWidth) / 2;
  fan.addEventListener('click', e => { const b = e.target.closest('.tz-fc'); if (b && !b.classList.contains('gone')) pick(+b.dataset.i, b); });
  F.$('#tz-auto', stage).addEventListener('click', async () => {
    const left = F.shuffle(F.$$('.tz-fc:not(.gone)', stage));
    for (const b of left) { if (!st || st.picks.length >= n) break; pick(+b.dataset.i, b); await F.sleep(reduced() ? 0 : (n > 7 ? 90 : 160)); }
  });
  F.$('#tz-slots', stage).addEventListener('click', e => { const b = e.target.closest('.tz-card'); if (b && !b.disabled && !b.classList.contains('flip')) flip(+b.dataset.i); });
  F.$('#tz-all', stage).addEventListener('click', async () => { for (let i = 0; i < st.picks.length; i++) { if (!st.picks[i].shown) { flip(i); await F.sleep(reduced() ? 0 : (st.picks.length > 7 ? 110 : 200)); } } });
}

function pick(fi, btn) {
  const n = st.pos.length;
  if (st.picks.length >= n) return;
  const k = st.picks.length, d = st.fan[fi], p = st.pos[k];
  st.picks.push({ ...d, pos: p[0], type: p[1], fk: p[2], short: p[3], idx: k, shown: false });
  st.used.add(d.card.id);
  btn.classList.add('gone'); btn.disabled = true;
  F.$('#tz-cnt', root).textContent = st.picks.length;
  const slot = F.$$('#tz-slots .tz-card', root)[k];
  const land = () => {
    slot.classList.remove('empty'); slot.disabled = false;
    slot.setAttribute('aria-label', `${p[0]}：撳一下翻開`);
    const fr = F.$('.tz-front', slot); fr.innerHTML = `<span class="tz-rot">${frontSVG(d.card)}</span>`;
    if (d.rv) slot.classList.add('tz-rev');
  };
  if (reduced() || !slot.animate) land();
  else {
    const a = btn.getBoundingClientRect(), b = slot.getBoundingClientRect();
    const fly = document.createElement('div'); fly.className = 'tz-fly'; fly.innerHTML = BACK;
    Object.assign(fly.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' });
    root.appendChild(fly);
    const dx = b.left - a.left, dy = b.top - a.top, sx = b.width / a.width, sy = b.height / a.height;
    const anim = fly.animate([{ transform: 'translate(0,0) scale(1)' }, { transform: `translate(${dx}px,${dy - 40}px) scale(${sx},${sy}) rotate(-4deg)`, offset: .7 }, { transform: `translate(${dx}px,${dy}px) scale(${sx},${sy})` }], { duration: 560, easing: 'cubic-bezier(.3,.7,.2,1)' });
    anim.onfinish = () => { fly.remove(); land(); };
  }
  if (st.picks.length >= n) {
    F.$('#tz-ph', root).innerHTML = '牌已經揀好，<b>撳牌翻開</b>';
    F.$('#tz-auto', root).disabled = true;
    F.$('#tz-flipbar', root).hidden = false;
    setTimeout(() => { const fw = F.$('.tz-fanw', root); if (fw) fw.hidden = true; F.$('#tz-auto', root)?.closest('.row')?.setAttribute('hidden', ''); }, reduced() ? 0 : 650);
  }
}

function flip(i) {
  const d = st.picks[i]; if (!d || d.shown) return;
  const slot = F.$$('#tz-slots .tz-card', root)[i];
  if (slot.classList.contains('empty')) return;
  d.shown = true; st.flipped++;
  slot.classList.add('flip'); slot.setAttribute('aria-label', `${d.pos}：${d.card.n} ${ORI(d.rv)}`);
  slot.parentElement.querySelector('.tz-cap').innerHTML = `${esc(d.card.n)}<small class="${d.rv ? 'rv' : ''}">${ORI(d.rv)}</small>`;
  if (st.flipped === st.pos.length) { F.$('#tz-flipbar', root).hidden = true; setTimeout(reading, reduced() ? 0 : 800); }
}

/* ================= 解讀輸出 ================= */
function itemHTML(d, ctx, extraTitle) {
  const o = O(d), showW = SHOW_WARN.includes(d.type) || o.v < 0;
  const isDay = d.type === 'day' || d.type === 'month';
  const tag = isDay ? (([c, t]) => `<span class="tz-day ${c}">${t}</span>`)(dayTag(d)) : '';
  return `<div class="item"><div class="tz-it"><div class="tz-th${d.rv ? ' tz-rev' : ''}">${frontSVG(d.card)}</div><div>
    <span class="tag">${extraTitle || `${d.idx + 1}. ${esc(d.pos)}`}</span>${tag}
    <h3>${esc(d.card.n)} <span class="pill">${ORI(d.rv)}</span></h3>
    <p class="tz-kw">${esc(o.k)}</p>
    <p>${esc(framed(d, ctx))}</p>
    ${isDay ? `<p class="tz-tip"><b>小貼士：</b>${esc(first(o.a))}。</p>` : ''}
    ${showW && !isDay && !['adv','meet','time','heal','release'].includes(d.type) ? `<p class="tz-warn"><b>留意：</b>${esc(o.warn)}</p>` : ''}
  </div></div></div>`;
}
function personHTML(d) {
  const p = d.card.person;
  return `<div class="item"><div class="tz-it"><div class="tz-th${d.rv ? ' tz-rev' : ''}">${frontSVG(d.card)}</div><div>
    <span class="tag">${esc(d.pos)}</span><h3>${esc(d.card.n)} <span class="pill">${ORI(d.rv)}</span></h3>
    <p><b>性格</b>${esc(p.who)}</p><p><b>氣質</b>${esc(p.look)}</p><p><b>點樣愛人</b>${esc(p.love)}</p>
    ${d.rv ? '<p class="note">逆位：呢啲特質可能用得唔太健康，例如過度、不足，或者暫時收埋咗。佢亦可能代表你自己身上需要調整嘅一面。</p>' : '<p class="note">宮廷牌可以係身邊一個具體嘅人，亦可以係你自己需要發揮嘅一面。</p>'}
  </div></div></div>`;
}

function reading() {
  const draws = st.picks, a = S.a;
  const ctx = { topic: a.topic, names: st.names, a, key: st.key, mode: loveMode(a, st.key), year: st.year, tc: {} };
  st.ctx = ctx;
  const L = leadAnswer(ctx, draws);
  const ov = overall(draws, ctx), key = keyCard(draws);
  const pct = Math.max(0, Math.min(100, (L.s + 2) / 4 * 100));
  F.$$('#tz-slots .tz-card', root).forEach((b, i) => b.classList.toggle('glow', draws[i] === key));
  const total = draws.length;
  const bars = [['major','大牌'], ...D.suitOrder.map(s => [s, D.suits[s].name])].map(([k, nm]) => `<div class="bar"><span>${nm}</span><span class="tr"><i style="width:${ov.cnt[k] / total * 100}%"></i></span><span>${ov.cnt[k]} 張</span></div>`).join('');
  const ko = O(key);
  const kwParts = [];
  if (key.card.suit === 'major') kwParts.push('佢係大牌，代表一個比日常更大嘅課題');
  else if (key.card.court) kwParts.push('佢係宮廷牌，好可能代表一個具體嘅人，或者你需要扮演嘅角色');
  kwParts.push(Math.abs(ko.v) >= 1.5 ? '能量喺今次嘅牌入面最強烈' : '喺今次嘅牌入面份量最重');
  const keyWhy = `${kwParts.join('，而且')}。${key.vi ? ko.g : (ko.g2 || ko.g)}${ko.v >= 0 ? '呢股力量係你可以借助嘅順風。' : '呢度係你最需要正視嘅位置。'}`;
  // 建議
  const adv = [], seen = new Set(), add = (lead, s) => { if (s && !seen.has(s)) { seen.add(s); adv.push([lead, s]); } };
  const ad = draws.find(d => d.type === 'adv') || draws.find(d => d.type === 'heal');
  add('最重要嘅一步', ad ? O(ad).a : ko.a);
  const ob = draws.find(d => d.type === 'obs'); if (ob) add('面對阻礙', O(ob).a);
  const oc = draws.find(d => ['out','fut','main','growth','ofut'].includes(d.type)); if (oc && oc !== ad && oc !== key) add('想結果更好', O(oc).a);
  draws.filter(d => d.type === 'choiceA' || d.type === 'choiceB').forEach(d => add(`如果揀「${st.names[d.type === 'choiceA' ? 0 : 1]}」`, O(d).a));
  const self = draws.find(d => d.type === 'self'); if (self && self !== key) add('對自己', O(self).a);
  if (st.key === 'week' || st.key === 'year') {
    const list = st.key === 'year' ? draws.slice(1) : draws;
    const bad = list.filter(d => dayV(d) <= -.8).slice(0, 3);
    if (bad.length) add('要留神嘅時段', `${bad.map(d => d.short || d.pos).join('、')}能量偏弱，重要決定可以避開，或者預多啲時間同耐性。`);
    const good = list.filter(d => dayV(d) >= 1.2).slice(0, 3);
    if (good.length) add('把握嘅時段', `${good.map(d => d.short || d.pos).join('、')}順風，適合約人、開始新計劃或者處理重要嘅事。`);
  }
  if (st.key === 'confess') add('表白小提示', '揀一個輕鬆、私人、唔趕時間嘅場合；講你嘅感受，而唔係要求對方即刻答覆。無論結果點，你嘅勇氣本身已經值得欣賞。');
  if (st.key === 'heal') add('照顧自己', '每日做一件細細嘅、令你舒服嘅事，例如散步、早啲瞓、同信任嘅人傾偈。如果情緒持續好低落，搵專業人士傾係勇敢嘅選擇。');
  if (total >= 3 && draws.filter(d => d.rv).length / total >= .6) add('先向內', '逆位多，先處理內在卡住嘅地方（情緒、顧慮、舊習慣），再向外推進。');
  if (a.topic === 'love' && a.about !== 'me' && L.s < 0) add('記住', '感情嘅事唔係你一個人決定得到；照顧好自己嘅感受，同樣重要。');
  const advIntro = pickR(['綜合成件事，牌面最想你做嘅有以下幾樣：', '將所有牌放埋一齊睇，可以由呢幾方面入手：', '如果想將今日嘅解讀變成行動，可以咁做：']);
  const worry = a.worry ? '<p>我知道你而家可能好擔心。牌唔係判決，佢只係反映而家嘅能量；你仲有好多可以做嘅嘢，下面嘅建議可以由細步開始。</p>' : '';
  const single = ctx.mode === 'single';
  const fuList = st.key === 'week' || st.key === 'year' ? [['點樣把握順嘅時候？','adv'],['要注意啲咩？','warn'],['最需要留意嘅阻礙？','fix']]
    : st.key === 'heal' ? [['我可以點照顧自己？','adv'],['幾時會好返？','time'],['要注意啲咩？','warn']]
    : single ? [['幾時會遇到？','time'],['我要點準備？','adv'],['對方會係點樣嘅人？','person'],['要注意啲咩？','warn']]
    : a.topic === 'love'
    ? [['佢會唔會主動？','act'],['我應該點行第一步？','adv'],['阻礙點樣解決？','fix'],['幾時會有進展？','time']]
    : [['我應該點做？','adv'],['阻礙點解決？','fix'],['幾時會有結果？','time'],['要注意啲咩？','warn']];
  const perT = st.key === 'week' ? '逐日解讀' : st.key === 'year' ? `逐月解讀 · ${st.year} 年` : `逐張解讀 · ${st.sp.name}`;
  const out = F.$('#tz-out', root);
  out.hidden = false;
  out.innerHTML = `
  <div class="answer">
    ${S.q ? `<p class="tz-q">「${esc(S.q)}」</p>` : ''}
    <p class="lead">${esc(L.lead)}</p>
    <p>${esc(L.sub)}</p>${worry}
    <div class="tz-meter" aria-label="整體能量"><div class="tr"><span class="mk" style="left:${pct}%"></span></div><div class="lb"><span>阻力大</span><span>中性</span><span>順利</span></div></div>
  </div>
  <h3 class="sec-t">整體能量</h3>
  <div class="item stack"><p class="tz-ov">${esc(ov.text)}</p>${ov.notes.length ? `<ul class="tz-combo">${ov.notes.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}<div class="bars">${bars}</div></div>
  <h3 class="sec-t">${esc(perT)}</h3>
  <div class="tz-items">${draws.map(d => itemHTML(d, ctx)).join('')}</div>
  ${ov.people.length ? `<h3 class="sec-t">人物牌</h3><div class="tz-ppl">${ov.people.map(personHTML).join('')}</div>` : ''}
  ${total > 1 ? `  <h3 class="sec-t">關鍵牌</h3>
  <div class="item tz-key"><div class="tz-it"><div class="tz-th${key.rv ? ' tz-rev' : ''}">${frontSVG(key.card)}</div><div><span class="tag">${esc(key.pos)}</span><h3>${esc(key.card.n)} <span class="pill">${ORI(key.rv)}</span></h3><p>${esc(keyWhy)}</p></div></div></div>` : ''}
  <h3 class="sec-t">建議</h3>
  <div class="item"><p class="tz-advp">${esc(advIntro)}</p><ul class="tz-ul">${adv.map(([l, s]) => `<li><b class="hl">${esc(l)}：</b>${esc(s)}</li>`).join('')}</ul><p class="tz-close">${esc(pickR(CLOSE))}</p></div>
  <h3 class="sec-t">想再問深啲？</h3>
  <p class="note" style="margin:0">每條追問會由剩低嘅牌再抽一張。</p>
  <div class="chips" id="tz-fub">${fuList.map(([t, k]) => `<button class="chip" type="button" data-k="${k}">${esc(t)}</button>`).join('')}</div>
  <div class="tz-fu" id="tz-fu"></div>
  <div class="row" id="tz-acts"></div>
  <p class="note">已自動儲存喺「紀錄」。占卜係幫你整理思緒嘅工具，重要決定請以你自己嘅判斷為準。</p>`;
  F.$('#tz-fub', out).addEventListener('click', e => { const b = e.target.closest('.chip'); if (b && !b.disabled) followUp(b); });
  const acts = F.$('#tz-acts', out);
  acts.appendChild(F.aiButton(() => aiText()));
  const again = document.createElement('button'); again.className = 'btn'; again.type = 'button'; again.textContent = '再抽一次';
  again.addEventListener('click', start); acts.appendChild(again);
  const top = document.createElement('button'); top.className = 'btn ghost'; top.type = 'button'; top.textContent = '換個問題';
  top.addEventListener('click', () => { F.$('#tz-q', root).focus(); root.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' }); }); acts.appendChild(top);
  st.lead = L.lead;
  if (!st.saved) {
    st.saved = true;
    F.history.add({ method: '塔羅', title: S.q || st.sp.name, summary: `${st.sp.name}\n${L.lead}\n` + draws.map(d => `${d.pos}：${d.card.n}（${ORI(d.rv)}）`).join('\n') });
  }
  out.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
}

function followUp(btn) {
  const k = btn.dataset.k, q = btn.textContent;
  const rest = st.deck.filter(d => !st.used.has(d.card.id));
  if (!rest.length) return;
  const d0 = rest[F.rnd(rest.length)];
  st.used.add(d0.card.id);
  btn.disabled = true; btn.setAttribute('aria-pressed', 'true');
  const ctx = st.ctx || { topic: S.a.topic, names: st.names, a: S.a, tc: {} };
  const o = O(d0);
  const type = { act:'act', adv:'adv', fix:'obs', time:'time', warn:'now', person:'person' }[k];
  const d = { ...d0, pos: q.replace(/[?？]$/, ''), type, idx: st.picks.length + st.fu };
  const rest1 = s => s.slice(first(s).length + 1);
  let lead, body;
  if (k === 'act') { lead = actLead(d); body = o.f; }
  else if (k === 'adv') { lead = `第一步：${first(o.a)}。`; body = `${rest1(o.a)}${fac(d, ctx, 'adv')}`; }
  else if (k === 'fix') { lead = o.v > 0 ? `阻礙唔算大，解決嘅關鍵在於「${kw2(o)}」：${first(o.a)}。` : `阻礙嘅核心係「${kw2(o)}」；${first(o.a)}。`; body = `問題通常出喺：${o.warn}${rest1(o.a)}${fac(d, ctx, 'obs')}`; }
  else if (k === 'time') { lead = timingLead(d); body = timingText(d); }
  else if (k === 'person') { const p = d.card.person; lead = p ? `對方可能係${p.who}` : `對方身上會有「${kw2(o)}」嘅特質。`; body = p ? `${p.look}${p.love}` : `${o.single}${o.l}`; }
  else { lead = `最需要留意：${first(o.warn)}。`; body = `${V(o, 'g', d)}${o.a}`; }
  st.fu++;
  (st.fuList = st.fuList || []).push({ q, d, lead });
  const el = document.createElement('div');
  el.className = 'item';
  el.innerHTML = `<div class="tz-it"><div class="tz-th${d.rv ? ' tz-rev' : ''}">${frontSVG(d.card)}</div><div><span class="tag">追問 · ${esc(q)}</span><h3>${esc(d.card.n)} <span class="pill">${ORI(d.rv)}</span></h3><p class="tz-kw">${esc(o.k)}</p><p><b class="hl">${esc(lead)}</b></p><p>${esc(body)}</p></div></div>`;
  F.$('#tz-fu', root).appendChild(el);
  el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'nearest' });
}

function aiText() {
  const lines = st.picks.map((d, i) => `${i + 1}. ${d.pos}：${d.card.n}（${ORI(d.rv)}）— ${O(d).k}`);
  const fu = (st.fuList || []).map(x => `追問「${x.q}」：${x.d.card.n}（${ORI(x.d.rv)}）— ${O(x.d).k}`);
  const names = st.key === 'choice' ? `\n選擇一：${st.names[0]}；選擇二：${st.names[1]}` : '';
  const yr = st.key === 'year' ? `（${st.year} 年）` : '';
  return F.aiPrompt({ method: '塔羅', question: S.q, context: S.ctx,
    body: `牌陣：${st.sp.name}${yr}${names}\n${lines.join('\n')}${fu.length ? '\n' + fu.join('\n') : ''}\n\n程式初步解讀：${st.lead || ''}` });
}

F.register({
  id: 'tarot', name: '塔羅', desc: '寫低問題，揀牌翻牌，逐張拆解，直接答你。',
  icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="7" y="9" width="20" height="32" rx="3" fill="#251d3e" stroke="#b8abd6" stroke-width="1.5" transform="rotate(-10 17 25)"/><rect x="19" y="6" width="21" height="34" rx="3" fill="#5c1a33" stroke="#f2c879" stroke-width="1.6"/><path d="M29.5 13l2.2 5.2 5.6.4-4.3 3.6 1.4 5.5-4.9-3-4.9 3 1.4-5.5-4.3-3.6 5.6-.4z" fill="#f2c879"/><circle cx="29.5" cy="33" r="2" fill="#ff8fa8"/></svg>',
  render,
  onShow() {
    const pq = F.store.get('pendingQ', '');
    if (pq) {
      F.store.set('pendingQ', '');
      const q = F.$('#tz-q', root); if (q) { q.value = pq; userPicked = false; analyze(); }
    }
  }
});
})();
