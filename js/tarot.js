/* 塔羅模組:問題分析 → 推薦牌陣 → 洗牌、揀牌、翻牌 → 「零件 + 規則」組合解讀。
   解讀內容喺 js/tarot-data.js(window.TAROT_DATA)。 */
(function(){
'use strict';
const F = window.F, D = window.TAROT_DATA;
if (!F || !D) return;
const esc = F.esc;
const reduced = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const r1 = x => Math.round(x * 10) / 10;

/* ================= 牌陣 ================= */
const SP = {
  single:   { name:'單張指引', d:'一張牌，睇清而家最需要知道嘅訊息。', pos:[['指引','main']] },
  yesno:    { name:'是非題', d:'一張牌，直接睇「會定唔會」嘅傾向。', pos:[['答案','out']] },
  ppf:      { name:'過去・現在・未來', d:'睇件事點樣一路發展落去。', pos:[['過去','past'],['現在','now'],['未來','fut']] },
  feel:     { name:'佢對我嘅感覺', d:'對方點睇你、真實感受、會唔會行動。', pos:[['佢眼中嘅你','view'],['佢嘅真實感受','other'],['佢會唔會行動','act']] },
  potential:{ name:'發展空間', d:'你、佢、關係基礎、阻礙同發展方向。', pos:[['你','self'],['佢','other'],['你哋嘅基礎','bond'],['阻礙','obs'],['發展方向','out']] },
  reunion:  { name:'復合機會', d:'分開原因、雙方現況、阻礙同結果。', pos:[['分開嘅原因','cause'],['你而家','self'],['佢而家','other'],['復合阻礙','obs'],['結果','out']] },
  next:     { name:'下一段感情', d:'單身或者想脫單時，睇下一個人同時機。', pos:[['而家嘅你','self','g'],['要放低嘅嘢','release'],['下一個人嘅特質','person'],['點樣遇到','meet'],['時機','time']] },
  choice:   { name:'二擇一', d:'兩條路各自會點，同埋牌嘅建議。', pos:[['現況','now'],['選擇一','choiceA'],['選擇二','choiceB'],['建議','adv']] },
  career:   { name:'工作事業', d:'現況、挑戰、優勢、建議同結果。', pos:[['現況','now'],['挑戰','obs'],['優勢','strength'],['建議','adv'],['結果','out']] },
  celtic:   { name:'凱爾特十字', d:'十張牌，全面拆解一件複雜嘅事。', pos:[['現況','now'],['阻礙','obs'],['根源','root'],['過去','past'],['目標','goal'],['近未來','fut'],['你嘅態度','self'],['環境','env'],['希望與恐懼','hope'],['最終結果','out']] }
};
const SP_ORDER = ['single','yesno','ppf','feel','potential','reunion','next','choice','career','celtic'];
const WT = { main:2, out:2, fut:1.5, now:1, self:1, bond:1, other:1, act:1, view:.7, obs:.7, goal:.7, strength:.7,
  past:.5, cause:.5, hid:.5, root:.5, env:.5, person:.5, choiceA:.5, choiceB:.5, hope:.3, time:.3, release:0, meet:0, adv:0 };
const INTENT_N = { yesno:'是非題', when:'問時間', feel:'問心意', choice:'二擇一', how:'問做法', general:'整體運勢' };
const ORI = rv => rv ? '逆位' : '正位';

function recommend(a) {
  if (a.empty) return 'single';
  if (a.intent === 'choice') return 'choice';
  if (a.back) return 'reunion';
  if (a.topic === 'love') {
    if (a.intent === 'feel') return 'feel';
    if (/單身|桃花|遇到|下一段|新對象|正緣|脫單|識到|識人/.test(a.q) && a.about !== 'other') return 'next';
    if (a.intent === 'yesno' && a.about === 'me' && a.q.length <= 12) return 'yesno';
    return 'potential';
  }
  if (a.intent === 'yesno') return 'yesno';
  if (['work','money','study'].includes(a.topic)) return 'career';
  if (a.q.length > 40) return 'celtic';
  return 'ppf';
}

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

/* ================= 解讀規則 ================= */
const facetKey = (topic) => topic === 'love' ? 'l' : (topic === 'work' || topic === 'money') ? 'w' : 'g';
const kw2 = o => o.k.split('、').slice(0, 2).join('、');
const first = s => String(s).split(/[。;]/)[0];
const O = d => d.card[d.rv ? 'r' : 'u'];
const mult = c => 1 + (c.st - 1) * .25;
const cname = d => `${d.card.n}（${ORI(d.rv)}）`;

function timingText(d) {
  const c = d.card, s = D.suits[c.suit];
  let t = c.suit === 'major'
    ? `${c.n}係大牌，時間由較大嘅形勢推動，估計${D.speed[c.sp]}會見到變化。`
    : `${s.name}牌一般代表「${s.time}」嘅節奏，而${c.n}本身嘅節奏係「${D.speed[c.sp]}」。`;
  if (d.rv) t += '逆位通常代表會有延誤，或者要你先處理好某啲事，實際可能要再耐啲。';
  return t;
}
function timingLead(d) {
  const c = d.card;
  return `時間上，估計${D.speed[c.sp]}會見到進展${d.rv ? '，但逆位代表可能有延誤' : ''}。`;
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
  if (s >= 1.6) return '牌面帶住主動、向前嘅能量，佢有機會喺短期內行動，或者主動搵你。';
  if (s >= .4) return '佢有意思，但會先觀望一下，未必第一時間行動；你畀少少訊號會有幫助。';
  if (s >= -.6) return '佢暫時偏向被動，心入面有顧慮，要等時機或者由你推一推。';
  return '暫時唔太似會主動，佢有自己嘅顧慮或者未準備好，唔好將希望全部押喺佢身上。';
}

function framed(d, ctx) {
  const o = O(d), t = d.type, fk = d.fk || facetKey(ctx.topic), fac = o[fk], k = kw2(o), c = d.card;
  switch (t) {
    case 'main': return `呢張牌就係你而家最需要聽嘅訊息：「${k}」。${fac}${fk !== 'g' ? o.g : ''}`;
    case 'past': return `過去嘅「${k}」仲影響緊而家。${fac}`;
    case 'cause': return `當時分開，核心原因同「${k}」有關。${fac}`;
    case 'now': return `而家你處於「${k}」嘅狀態。${fac}`;
    case 'fut': return `接落嚟嘅發展會帶住「${k}」嘅色彩。${fac}`;
    case 'out': return `如果維持而家嘅方向，最可能嘅走向係「${k}」。${fac}`;
    case 'self': return `你喺呢件事入面嘅狀態係「${k}」。${fac}`;
    case 'other': return `佢心入面係「${k}」嘅狀態。${o.f}`;
    case 'view': return `喺佢眼中，你帶住「${k}」嘅氣質；${o.v >= .5 ? '呢個印象整體係正面、吸引嘅。' : o.v <= -.5 ? '呢個印象有啲複雜，佢未必睇得清真正嘅你。' : '佢對你嘅印象仲喺度形成緊。'}${o.f}`;
    case 'act': return `${actLead(d)}${o.f}`;
    case 'bond': return `你哋之間嘅基礎係「${k}」。${fac}`;
    case 'obs': return (o.v > 0 ? `正面牌落喺阻礙位，意思係「${k}」呢方面用得太盡，或者被你忽略咗，反而變成卡位。` : `呢度就係卡住你嘅地方：「${k}」。`) + fac;
    case 'adv': return `${o.a}呢張牌嘅能量係「${k}」，試下將佢帶入你嘅行動入面。`;
    case 'root': return `件事嘅深層根源係「${k}」，表面未必睇得到。${o.g}`;
    case 'hid': return `表面睇唔到嘅因素係「${k}」。${o.g}`;
    case 'goal': return `你意識上追求嘅係「${k}」。${fac}`;
    case 'env': return `身邊嘅人同環境帶住「${k}」嘅能量。${fac}`;
    case 'hope': return `你心底嘅期望（或者擔心）同「${k}」有關；${o.v >= 0 ? '呢份期望係健康嘅，可以成為動力。' : '呢份可能更多係恐懼，未必會真係發生。'}${o.g}`;
    case 'strength': return o.v >= 0 ? `你可以倚靠嘅係「${k}」。${fac}` : `呢張牌落喺優勢位但能量偏弱，代表你嘅優勢要喺克服「${k}」嘅過程入面練出嚟。${o.a}`;
    case 'release': return `你要放低嘅，同「${k}」有關。${o.v > .5 ? '即使係正面嘅牌，落喺呢度都代表你可能太依賴呢種狀態，要學識放手。' : ''}${o.l}`;
    case 'person': {
      const lead = c.court ? `下一個人可能係${D.court[c.num].person}，性格${D.courtSuit[c.suit]}。`
        : c.suit === 'major' ? `下一個人身上有「${k}」嘅特質，佢嘅出現可能同你人生一個轉折有關。`
        : `下一個人身上有「${k}」嘅特質，佢比較重視${D.suits[c.suit].domain.split('、').slice(0, 2).join('同')}。`;
      return lead + o.l;
    }
    case 'meet': return `${D.meet[c.suit]}${o.a}`;
    case 'time': return timingText(d);
    case 'choiceA': case 'choiceB': return `揀「${ctx.names[t === 'choiceA' ? 0 : 1]}」嘅話，會遇到「${k}」嘅能量。${fac}`;
    default: return fac;
  }
}
const SHOW_WARN = ['obs','out','fut','main','now','choiceA','choiceB','release','cause'];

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

function leadAnswer(ctx, draws) {
  const a = ctx.a, tp = a.topic === 'general' ? '事情' : `${F.TOPIC[a.topic]}方面`;
  const sAll = score(draws), L = level(sAll);
  const because = ds => ds.length ? `主要睇${ds.map(d => `「${d.pos}」嘅${cname(d)}`).join('同')}。` : '';
  let lead = '', sub = '', drv = drivers(draws);
  const intent = a.intent;
  if (intent === 'yesno') {
    const p = YN.find(x => x[0].test(a.q)) || [null,'係','唔係'];
    lead = { 2:`答案傾向「${p[1]}」，而且訊號幾清楚。`, 1:`答案傾向「${p[1]}」，但要你配合先會成事。`, 0:'答案未定：而家係一半一半，關鍵在於你接落嚟點做。', '-1':`答案傾向「${p[2]}」，至少以目前嘅狀態嚟講未係時候。`, '-2':`答案傾向「${p[2]}」，牌面提醒你要有心理準備。` }[L];
    sub = because(drv);
  } else if (intent === 'feel') {
    const T = ['other','view','act'], has = draws.some(d => T.includes(d.type));
    const s = has ? score(draws, T) : sAll; drv = drivers(draws, has ? T : null);
    lead = { 2:'佢對你係有好感嘅，而且感覺幾強烈。', 1:'佢對你有好感，但仲有啲保留，未必完全表露出嚟。', 0:'佢對你嘅感覺仲未定型：有興趣，但都有顧慮。', '-1':'佢而家對你嘅感覺偏冷淡，或者心入面有結未解。', '-2':'佢而家對你嘅心思唔多，或者有好大嘅心結，暫時唔好期望太高。' }[level(s)];
    const od = draws.find(d => d.type === 'other') || drv[0];
    sub = od ? `${because([od])}${first(O(od).f)}。` : '';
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
      else { const [w, l, wd, ld] = sa > sb ? [na, nb, A, B] : [nb, na, B, A]; lead = sa < 0 && sb < 0 ? `兩個選擇都唔易行，相對嚟講「${w}」嘅代價細啲。` : `「${w}」比較順，牌面喺嗰邊帶住「${kw2(O(wd))}」嘅能量；「${l}」就偏向「${kw2(O(ld))}」。`; }
      sub = because([A, B]);
    } else {
      lead = { 2:'整體好正面，你心入面傾向嗰邊值得放膽去試。', 1:'整體偏正面，不過要比較兩個選擇，最好用「二擇一」牌陣再抽一次。', 0:'而家未見明顯傾向，建議用「二擇一」牌陣分開睇兩條路。', '-1':'整體有阻力，揀之前要諗清楚代價；可以用「二擇一」牌陣再比較。', '-2':'整體牌面偏辛苦，兩邊都要小心，先唔好急住決定。' }[L];
      sub = because(drv);
    }
  } else if (intent === 'how') {
    const ad = draws.find(d => d.type === 'adv') || draws.find(d => d.type === 'meet') || draws.find(d => d.type === 'out') || draws.find(d => d.type === 'main') || draws[draws.length - 1];
    lead = `牌面建議你：${first(O(ad).a)}。`; drv = [ad]; sub = because([ad]);
  } else {
    lead = { 2:`整體好正面：${tp}順勢向好，值得積極去做。`, 1:`整體偏向正面，${tp}會慢慢好轉，但要你主動推一推。`, 0:`整體有好有壞，${tp}而家處於轉折位，走向取決於你嘅選擇。`, '-1':`整體有阻力，${tp}暫時唔算順，需要調整策略同耐性。`, '-2':`整體牌面偏辛苦，${tp}正經歷考驗，先穩住自己最重要。` }[L];
    sub = because(drv);
  }
  return { lead, sub, s: sAll, drv };
}

function overall(draws) {
  const n = draws.length, out = [];
  const maj = draws.filter(d => d.card.suit === 'major').length;
  const cnt = { major: maj }; D.suitOrder.forEach(s => cnt[s] = draws.filter(d => d.card.suit === s).length);
  if (n >= 3) {
    if (maj === 0) out.push('冇大牌：件事主要喺你日常控制範圍之內，靠你嘅選擇同行動就改變得到。');
    else if (maj / n >= .5) out.push(`大牌佔咗 ${maj} 張：呢件事牽涉人生較大嘅課題，有啲發展唔完全由你控制，要順勢而行。`);
    else out.push(`有 ${maj} 張大牌：有重要嘅轉折，但大部分細節仍然由你決定。`);
  } else if (maj) out.push('抽到大牌：呢件事唔係小事，背後有較大嘅課題，牽涉你人生某個階段嘅方向。');
  if (n <= 2) draws.forEach(d => { if (d.card.suit !== 'major') { const s = D.suits[d.card.suit]; out.push(`${d.card.n}係${s.name}牌（${s.el}元素），主${s.domain}：答案同呢方面最有關。`); } });
  if (n === 1) out.push(draws[0].rv ? '逆位：能量受阻、延遲或者向內，要先處理內在嘅卡位，事情先會流動。' : '正位：能量直接、順暢咁表現出嚟，牌面講嘅嘢比較快應驗。');
  const ms = D.suitOrder.map(s => [s, cnt[s]]).sort((a, b) => b[1] - a[1]);
  if (ms[0][1] >= 2 && ms[0][1] > ms[1][1]) { const s = D.suits[ms[0][0]]; out.push(`${s.name}最多（${ms[0][1]} 張，${s.el}元素，主${s.domain}）：${s.advice}`); }
  else if (n >= 4) { const miss = D.suitOrder.filter(s => !cnt[s]).map(s => D.suits[s].name); if (miss.length === 1) out.push(`冇${miss[0]}牌：${{ 權杖:'行動同熱情未夠，可能要主動啲。', 聖杯:'感受層面講得少，可能忽略咗心入面真正嘅需要。', 寶劍:'少咗理性分析同溝通，決定前要諗清楚。', 錢幣:'實際層面（錢、時間、安排）未有着落。' }[miss[0]]}`); }
  const rv = draws.filter(d => d.rv).length;
  if (n >= 2) {
    if (!rv) out.push('全部正位：能量流動順暢，事情比較直接，唔使諗太多彎彎曲曲。');
    else if (rv / n >= .6) out.push(`逆位有 ${rv} 張（過半）：好多能量受阻或者向內，事情可能有延誤，亦提示你先處理內在嘅卡位。`);
    else out.push(`有 ${rv} 張逆位：部分範疇有阻滯，留意下面標住「逆位」嘅位置。`);
  }
  draws.filter(d => d.card.court).forEach(d => out.push(`「${d.pos}」出現${d.card.n}：可能代表${D.court[d.card.num].short}，性格${D.courtSuit[d.card.suit]}${d.rv ? '；逆位，呢個人嘅特質可能用得唔太健康' : ''}。`));
  const nums = {}; draws.forEach(d => { if (d.card.suit !== 'major' && !d.card.court) nums[d.card.num] = (nums[d.card.num] || 0) + 1; });
  Object.keys(nums).forEach(k => { if (nums[k] >= 2) out.push(D.num[k]); });
  const pairs = { friend: [], oppose: [] };
  for (let i = 0; i < n - 1; i++) {
    const a = draws[i], b = draws[i + 1], rel = D.elRel(a.card.el, b.card.el);
    if (pairs[rel]) pairs[rel].push(`「${a.pos}」${a.card.el}同「${b.pos}」${b.card.el}`);
  }
  ['friend', 'oppose'].forEach(rel => { const ps = pairs[rel]; if (ps.length) out.push(`${D.dignity[rel].t}：${ps.slice(0, 3).join('、')}。${rel === 'friend' ? '相鄰嘅牌元素互相支持，彼此嘅好處更容易發揮。' : '相鄰嘅牌元素對立，互相削弱，呢幾方面之間有拉扯，要刻意平衡。'}`); });
  const ids = draws.map(d => d.card.id);
  D.combos.forEach(cb => { if (ids.includes(cb.a) && ids.includes(cb.b)) { const anyR = draws.some(d => (d.card.id === cb.a || d.card.id === cb.b) && d.rv); out.push(`組合 · ${cb.t}${anyR ? '(其中有逆位，效果會打折扣或者遲啲先出現。）' : ''}`); } });
  return { out, cnt };
}

function keyCard(draws) {
  return draws.slice().sort((a, b) => (Math.abs(O(b).v) * b.card.st + (WT[b.type] ?? .5) * .1) - (Math.abs(O(a).v) * a.card.st + (WT[a.type] ?? .5) * .1))[0];
}

/* ================= 介面 ================= */
let root, st = null, userPicked = false;
const S = { spread:'single', a:F.analyze(''), q:'', ctx:'' };

function render(r) {
  root = r;
  if (!document.getElementById('tz-style')) { const s = document.createElement('style'); s.id = 'tz-style'; s.textContent = CSS; document.head.appendChild(s); }
  r.innerHTML = `${DEFS}
  <div class="head"><h2>塔羅占卜</h2><p>寫低你想問嘅嘢，系統會分析問題、推薦牌陣。洗牌之後憑感覺揀牌，逐張翻開，再由每張牌嘅位置同組合砌出答案。</p></div>
  <div class="panel stack">
    <label class="field"><span>你想問咩？</span><textarea id="tz-q" placeholder="例如：我同佢有冇發展空間？/ 我應唔應該轉工？" maxlength="300"></textarea></label>
    <div class="tz-an" id="tz-an" aria-live="polite"></div>
    <details class="tz-bg"><summary>加少少背景（可選，會放入「複製去問 AI」）</summary><label class="field"><span>背景</span><textarea id="tz-ctx" placeholder="例如：我哋識咗半年，上個月開始少咗傾偈" maxlength="500"></textarea></label></details>
    <div class="stack" style="gap:8px"><span class="note">牌陣</span><div class="chips tz-sp" id="tz-sp" role="group" aria-label="牌陣"></div><p class="tz-spd" id="tz-spd"></p><div class="tz-pos" id="tz-pos"></div></div>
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
  analyze();
}

function analyze() {
  S.q = F.$('#tz-q', root).value.trim();
  S.a = F.analyze(S.q);
  if (S.a.topic === 'general' && /脫單|單身|桃花|正緣|姻緣|另一半|表白|曖昧/.test(S.q)) S.a.topic = 'love';
  const rec = recommend(S.a);
  if (!userPicked) S.spread = rec;
  S.rec = rec;
  const a = S.a;
  F.$('#tz-an', root).innerHTML = a.empty ? '<span class="note">未有問題都可以抽，會用「單張指引」。</span>'
    : `<span class="pill">主題 <b>${esc(F.TOPIC[a.topic])}</b></span><span class="pill">問法 <b>${esc(INTENT_N[a.intent])}</b></span><span class="pill">推薦 <b>${esc(SP[rec].name)}</b></span>${a.worry ? '<span class="pill">慢慢嚟，唔使驚</span>' : ''}`;
  if (a.intent === 'choice') {
    const m = S.q.replace(/[?？]$/, '').match(/(?:應該|應唔應該)?(.+?)(?:定係|還是|抑或)(.+)$/);
    if (m) { const n1 = F.$('#tz-n1', root), n2 = F.$('#tz-n2', root); if (!n1.dataset.touched) n1.value = m[1].replace(/^(我|我應該|應該)/, '').slice(-12); if (!n2.dataset.touched) n2.value = m[2].replace(/(好|呢|啊|好呢)$/, '').slice(0, 12); }
  }
  drawChips();
}
function drawChips() {
  F.$('#tz-sp', root).innerHTML = SP_ORDER.map(k => `<button class="chip" type="button" data-sp="${k}" aria-pressed="${k === S.spread}">${esc(SP[k].name)}<small>${SP[k].pos.length}</small>${k === S.rec ? '<span class="rec" title="推薦">★</span>' : ''}</button>`).join('');
  const sp = SP[S.spread];
  F.$('#tz-spd', root).textContent = sp.d;
  F.$('#tz-pos', root).innerHTML = sp.pos.map((p, i) => `<span class="pill">${i + 1}. ${esc(p[0])}</span>`).join('');
  F.$('#tz-names', root).hidden = S.spread !== 'choice';
  ['#tz-n1','#tz-n2'].forEach(s => { const el = F.$(s, root); el.oninput = () => { el.dataset.touched = 1; }; });
}
function setSpread(k) {
  S.spread = k; drawChips();
  if (st) { F.$('#tz-stage', root).innerHTML = ''; F.$('#tz-out', root).hidden = true; st = null; }
}

async function start() {
  analyze();
  S.ctx = F.$('#tz-ctx', root).value.trim();
  const sp = SP[S.spread];
  const n1 = F.$('#tz-n1', root).value.trim() || '選擇一', n2 = F.$('#tz-n2', root).value.trim() || '選擇二';
  const deck = F.shuffle(D.cards).map(card => ({ card, rv: F.rnd(10) < 4 }));
  st = { sp, key:S.spread, deck, fan: deck.slice(0, 22), picks: [], flipped: 0, names:[n1, n2], used:new Set(), fu:0, saved:false };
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
  const stage = F.$('#tz-stage', root), sp = st.sp, n = sp.pos.length;
  const mid = (st.fan.length - 1) / 2;
  stage.innerHTML = `<div class="panel stack" style="padding-inline:0">
    <p class="tz-hint" id="tz-ph">憑感覺揀 <b>${n}</b> 張牌<span class="note">(已揀 <span id="tz-cnt">0</span>/${n})</span></p>
    <div class="tz-fanw"><div class="tz-fan" id="tz-fan" role="group" aria-label="牌堆">${st.fan.map((_, i) => `<button class="tz-fc" type="button" data-i="${i}" aria-label="第 ${i + 1} 張牌" style="--r:${r1((i - mid) * 1.6)}deg;--y:${r1(Math.pow(Math.abs(i - mid), 2) * .16)}px">${BACK}</button>`).join('')}</div></div>
    <div class="row" style="justify-content:center"><button class="btn ghost small" id="tz-auto" type="button">幫我隨機揀</button></div>
  </div>
  <div class="panel stack" id="tz-table">
    <div class="tz-slots${st.key === 'celtic' ? ' celtic' : ''}" id="tz-slots">${sp.pos.map(slotHTML).join('')}</div>
    <div class="row" style="justify-content:center" id="tz-flipbar" hidden><button class="btn" id="tz-all" type="button">全部翻開</button><span class="note">或者撳牌逐張翻</span></div>
  </div>`;
  const fan = F.$('#tz-fan', stage);
  if (fan.scrollWidth > fan.clientWidth) fan.scrollLeft = (fan.scrollWidth - fan.clientWidth) / 2;
  fan.addEventListener('click', e => { const b = e.target.closest('.tz-fc'); if (b && !b.classList.contains('gone')) pick(+b.dataset.i, b); });
  F.$('#tz-auto', stage).addEventListener('click', async () => {
    const left = F.shuffle(F.$$('.tz-fc:not(.gone)', stage));
    for (const b of left) { if (st.picks.length >= n) break; pick(+b.dataset.i, b); await F.sleep(reduced() ? 0 : 160); }
  });
  F.$('#tz-slots', stage).addEventListener('click', e => { const b = e.target.closest('.tz-card'); if (b && !b.disabled && !b.classList.contains('flip')) flip(+b.dataset.i); });
  F.$('#tz-all', stage).addEventListener('click', async () => { for (let i = 0; i < st.picks.length; i++) { if (!st.picks[i].shown) { flip(i); await F.sleep(reduced() ? 0 : 200); } } });
}

function pick(fi, btn) {
  const n = st.sp.pos.length;
  if (st.picks.length >= n) return;
  const k = st.picks.length, d = st.fan[fi], p = st.sp.pos[k];
  st.picks.push({ ...d, pos: p[0], type: p[1], fk: p[2], idx: k, shown: false });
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
    const anim = fly.animate([{ transform: 'translate(0,0) scale(1)' }, { transform: `translate(${b.left - a.left}px,${b.top - a.top - 40}px) scale(${b.width / a.width},${b.height / a.height}） rotate(-4deg)`, offset: .7 }, { transform: `translate(${b.left - a.left}px,${b.top - a.top}px) scale(${b.width / a.width},${b.height / a.height}）` }], { duration: 560, easing: 'cubic-bezier(.3,.7,.2,1)' });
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
  if (st.flipped === st.sp.pos.length) { F.$('#tz-flipbar', root).hidden = true; setTimeout(reading, reduced() ? 0 : 800); }
}

/* ================= 解讀輸出 ================= */
function itemHTML(d, ctx, extraTitle) {
  const o = O(d), showW = SHOW_WARN.includes(d.type) || o.v < 0;
  return `<div class="item"><div class="tz-it"><div class="tz-th${d.rv ? ' tz-rev' : ''}">${frontSVG(d.card)}</div><div>
    <span class="tag">${extraTitle || `${d.idx + 1}. ${esc(d.pos)}`}</span>
    <h3>${esc(d.card.n)} <span class="pill">${ORI(d.rv)}</span></h3>
    <p class="tz-kw">${esc(o.k)}</p>
    <p>${esc(framed(d, ctx))}</p>
    ${showW && !['adv','meet','time'].includes(d.type) ? `<p class="tz-warn"><b>留意：</b>${esc(o.warn)}</p>` : ''}
  </div></div></div>`;
}

function reading() {
  const draws = st.picks, a = S.a, ctx = { topic: a.topic, names: st.names, a };
  const L = leadAnswer(ctx, draws);
  const ov = overall(draws), key = keyCard(draws);
  const pct = Math.max(0, Math.min(100, (L.s + 2) / 4 * 100));
  F.$$('#tz-slots .tz-card', root).forEach((b, i) => b.classList.toggle('glow', draws[i] === key));
  const total = draws.length;
  const bars = [['major','大牌'], ...D.suitOrder.map(s => [s, D.suits[s].name])].map(([k, nm]) => `<div class="bar"><span>${nm}</span><span class="tr"><i style="width:${ov.cnt[k] / total * 100}%"></i></span><span>${ov.cnt[k]} 張</span></div>`).join('');
  const ko = O(key);
  const kwParts = [];
  if (key.card.suit === 'major') kwParts.push('佢係大牌，代表一個比日常更大嘅課題');
  else if (key.card.court) kwParts.push('佢係宮廷牌，好可能代表一個具體嘅人，或者你需要扮演嘅角色');
  kwParts.push(Math.abs(ko.v) >= 1.5 ? '能量喺今次嘅牌入面最強烈' : '喺今次嘅牌入面份量最重');
  const keyWhy = `${kwParts.join('，而且')}。${ko.g}${ko.v >= 0 ? '呢股力量係你可以借助嘅順風。' : '呢度係你最需要正視嘅位置。'}`;
  // 建議
  const adv = [], seen = new Set(), add = s => { if (s && !seen.has(s)) { seen.add(s); adv.push(s); } };
  const ad = draws.find(d => d.type === 'adv');
  add(ad ? O(ad).a : ko.a);
  const ob = draws.find(d => d.type === 'obs'); if (ob) add(`處理阻礙方面：${O(ob).a}`);
  const oc = draws.find(d => d.type === 'out' || d.type === 'fut' || d.type === 'main'); if (oc && oc !== ad && oc !== key) add(`想結果更好：${O(oc).a}`);
  draws.filter(d => d.type === 'choiceA' || d.type === 'choiceB').forEach(d => add(`如果揀「${st.names[d.type === 'choiceA' ? 0 : 1]}」：${O(d).a}`));
  const self = draws.find(d => d.type === 'self'); if (self && self !== key) add(`對自己：${O(self).a}`);
  if (total >= 3 && draws.filter(d => d.rv).length / total >= .6) add('逆位多，先處理內在卡住嘅地方（情緒、顧慮、舊習慣），再向外推進。');
  if (a.topic === 'love' && a.about !== 'me' && L.s < 0) add('感情嘅事唔係你一個人決定得到；照顧好自己嘅感受，同樣重要。');
  const worry = a.worry ? '<p>我知道你而家可能好擔心。牌唔係判決，佢只係反映而家嘅能量；你仲有好多可以做嘅嘢，下面嘅建議可以由細步開始。</p>' : '';
  const single = a.topic === 'love' && a.about === 'me' && !a.back && (st.key === 'next' || /單身|桃花|遇到|下一段|新對象|正緣|脫單|識到|識人/.test(a.q));
  const fuList = single ? [['幾時會遇到？','time'],['我要點準備？','adv'],['對方會係點樣嘅人？','person'],['要注意啲咩？','warn']]
    : a.topic === 'love'
    ? [['佢會唔會主動？','act'],['我應該點行第一步？','adv'],['阻礙點樣解決？','fix'],['幾時會有進展？','time']]
    : [['我應該點做？','adv'],['阻礙點解決？','fix'],['幾時會有結果？','time'],['要注意啲咩？','warn']];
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
  <div class="item stack"><ul class="tz-ul">${ov.out.map(x => `<li>${esc(x)}</li>`).join('')}</ul><div class="bars">${bars}</div></div>
  <h3 class="sec-t">逐張解讀 · ${esc(st.sp.name)}</h3>
  <div class="tz-items">${draws.map(d => itemHTML(d, ctx)).join('')}</div>
  ${total > 1 ? `  <h3 class="sec-t">關鍵牌</h3>
  <div class="item tz-key"><div class="tz-it"><div class="tz-th${key.rv ? ' tz-rev' : ''}">${frontSVG(key.card)}</div><div><span class="tag">${esc(key.pos)}</span><h3>${esc(key.card.n)} <span class="pill">${ORI(key.rv)}</span></h3><p>${esc(keyWhy)}</p></div></div></div>` : ''}
  <h3 class="sec-t">建議</h3>
  <div class="item"><ul class="tz-ul">${adv.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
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
  const ctx = { topic: S.a.topic, names: st.names, a: S.a };
  const o = O(d0);
  const type = { act:'act', adv:'adv', fix:'obs', time:'time', warn:'now', person:'person' }[k];
  const d = { ...d0, pos: q.replace(/[?？]$/, ''), type, idx: st.picks.length + st.fu };
  let lead;
  if (k === 'act') lead = actLead(d);
  else if (k === 'adv') lead = `第一步：${first(o.a)}。`;
  else if (k === 'fix') lead = o.v > 0 ? `阻礙唔算大，解決嘅關鍵在於「${kw2(o)}」：${first(o.a)}。` : `阻礙嘅核心係「${kw2(o)}」；${first(o.a)}。`;
  else if (k === 'time') lead = timingLead(d);
  else if (k === 'person') lead = d.card.court ? `對方可能係${D.court[d.card.num].short}，性格${D.courtSuit[d.card.suit]}。` : `對方身上會有「${kw2(o)}」嘅特質。`;
  else lead = `最需要留意：${first(o.warn)}。`;
  let body;
  if (k === 'act') body = o.f;
  else if (k === 'adv') { const rest = o.a.slice(first(o.a).length + 1); body = `${rest}${o[facetKey(ctx.topic)]}`; }
  else if (k === 'fix') body = `問題通常出喺：${o.warn}${o.a.slice(first(o.a).length + 1)}${o[facetKey(ctx.topic)]}`;
  else if (k === 'person') body = framed(d, ctx);
  else if (k === 'time') body = timingText(d);
  else body = `${o.g}${o.a}`;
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
  return F.aiPrompt({ method: '塔羅', question: S.q, context: S.ctx,
    body: `牌陣：${st.sp.name}${names}\n${lines.join('\n')}${fu.length ? '\n' + fu.join('\n') : ''}\n\n程式初步解讀：${st.lead || ''}` });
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
