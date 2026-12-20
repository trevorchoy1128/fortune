/* 合盤模組：生肖、日柱、五行互補、夫妻星、紫微夫妻宮、星座，計出 0–100 分；
   再用日柱、溝通方式、衝突場景、流年同步度寫出完整嘅關係解讀。
   用 BAZI_DATA / BAZI_CALC；有 ZIWEI_DATA 會攞多啲星曜文字，冇都照用得。 */
(function(){
'use strict';
const F = window.F, D = window.BAZI_DATA;
if (!F || !D) return;
const {GAN, ZHI, WX, GAN_WX, ZHI_WX} = D;
const WXC = ['#6fd3a0','#ff8a8a','#d9b26a','#f4ead2','#7fb8ff'];
const clamp = (v, a = 8, b = 98) => Math.max(a, Math.min(b, Math.round(v)));
const firstPart = s => String(s).split(/[；；]/)[0];
const third = s => String(s).replace(/你哋/g, '佢哋').replace(/你/g, '佢');
const swap = s => String(s).replace(/佢/g, '\u0001').replace(/你/g, '佢').replace(/\u0001/g, '你');

const CSS = `
#v-match .mt-top{display:grid;gap:22px;grid-template-columns:minmax(0,220px) minmax(0,1fr);align-items:center}
@media(max-width:640px){#v-match .mt-top{grid-template-columns:1fr;justify-items:center}#v-match .mt-top .bars{width:100%}}
#v-match .mt-ring{position:relative;width:200px;height:200px}
#v-match .mt-ring svg{width:200px;height:200px;transform:rotate(-90deg)}
#v-match .mt-ring .c{position:absolute;inset:0;display:grid;place-content:center;text-align:center}
#v-match .mt-ring .c b{font-family:var(--serif);font-size:58px;line-height:1;color:var(--gold)}
#v-match .mt-ring .c span{font-size:14px;color:var(--rose)}
#v-match .mt-ring circle.v{transition:stroke-dashoffset 1.2s ease}
#v-match .mt-bar{display:grid;grid-template-columns:5.2em minmax(0,1fr) 2.6em;gap:10px;align-items:center;font-size:14px}
#v-match .mt-bar .tr{height:12px;background:var(--panel2);border-radius:6px;overflow:hidden}
#v-match .mt-bar .tr i{display:block;height:100%;border-radius:6px}
#v-match .mt-bar.na{opacity:.45}
#v-match .mt-who{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))}
#v-match .mt-p{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:14px 16px;display:grid;gap:4px}
#v-match .mt-p.me{border-color:#f2c87966}#v-match .mt-p.pt{border-color:#ff8fa866}
#v-match .mt-p .gz{font-family:var(--serif);font-size:26px;letter-spacing:.08em}
#v-match .mt-part{display:grid;gap:6px;align-content:start}
#v-match .mt-part h3{display:flex;justify-content:space-between;gap:10px;align-items:baseline}
#v-match .mt-part h3 span{font-family:var(--sans);font-size:15px}
#v-match .mt-part p{margin:0}
#v-match .mt-vs{display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-family:var(--serif);font-size:20px}
#v-match .mt-vs i{font-style:normal;color:var(--mute);font-size:14px;font-family:var(--sans)}
#v-match ul.mt-ul{margin:6px 0 0;padding-inline-start:1.2em;display:grid;gap:8px}
#v-match .mt-good{border-color:#7fd6c277;background:linear-gradient(160deg,#7fd6c214,var(--panel))}
#v-match .mt-bad{border-color:#ff7a7a66;background:linear-gradient(160deg,#ff7a7a12,var(--panel))}
#v-match .mt-good h3{color:var(--teal)}#v-match .mt-bad h3{color:var(--red)}
#v-match .mt-two{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr))}
#v-match .mt-card{display:grid;gap:8px;align-content:start}
#v-match .mt-card p{margin:0}
#v-match .mt-card.me{border-top:3px solid var(--gold)}#v-match .mt-card.pt{border-top:3px solid var(--rose)}
#v-match .mt-card h3{display:flex;gap:10px;align-items:baseline;flex-wrap:wrap}
#v-match .mt-card h3 .rz{font-family:var(--serif);font-size:30px;line-height:1}
#v-match .mt-card h3 small{font-family:var(--sans);font-size:13px;color:var(--mute);font-weight:400}
#v-match .mt-k{display:inline-block;font-size:12px;line-height:1.7;padding:0 7px;border-radius:6px;background:var(--panel2);color:var(--gold);margin-inline-end:6px;vertical-align:1px}
#v-match .mt-card.pt .mt-k{color:var(--rose)}
#v-match .mt-cmp{display:grid;grid-template-columns:5.5em minmax(0,1fr) minmax(0,1fr);border:1px solid var(--line);border-radius:14px;overflow:hidden;font-size:15px}
#v-match .mt-cmp>div{padding:10px 12px;border-top:1px solid var(--line)}
#v-match .mt-cmp>div:nth-child(-n+3){border-top:0;background:var(--panel2);font-family:var(--serif);font-size:17px}
#v-match .mt-cmp>div:nth-child(3n+1){color:var(--mute);font-size:14px;background:var(--panel2)}
#v-match .mt-cmp .a{color:var(--gold)}#v-match .mt-cmp .b{color:var(--rose)}
@media(max-width:560px){#v-match .mt-cmp{grid-template-columns:1fr 1fr}#v-match .mt-cmp>div:nth-child(3n+1){grid-column:1/-1;padding:6px 12px}#v-match .mt-cmp>div:first-child{display:none}}
#v-match .mt-scene{display:grid;gap:6px;padding:14px 16px;border-radius:14px;background:var(--panel);border:1px solid var(--line);border-inline-start:3px solid var(--red)}
#v-match .mt-scene p{margin:0}
#v-match .mt-scene .tip{color:var(--teal)}
#v-match .mt-yrs{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,92px),1fr));gap:8px}
#v-match .mt-yr{border:1px solid var(--line);border-radius:12px;padding:8px 6px;text-align:center;background:var(--panel);display:grid;gap:2px}
#v-match .mt-yr b{font-family:var(--serif);font-size:18px}
#v-match .mt-yr small{font-size:12px;color:var(--mute)}
#v-match .mt-yr .s{display:flex;justify-content:center;gap:6px;font-size:13px}
#v-match .mt-yr.both{border-color:var(--gold);background:linear-gradient(160deg,#f2c8791f,var(--panel))}
#v-match .mt-yr.low{border-color:#ff7a7a66}
`;

/* 星座 */
function sign(m, d) {
  let idx = 0;
  D.SIGN_START.forEach(([mm, dd, s]) => { if (m > mm || (m === mm && d >= dd)) idx = s; });
  return idx;
}
const zpos = i => (i + 9) % 12; // 轉做白羊 = 0

/* 紫微 */
function zwStars(b, palaceName) {
  if (!window.iztro || b.noTime) return null;
  const a = iztro.astro.bySolar(b.dateStr, b.timeIndex, b.gender === '女' ? '女' : '男', true, 'zh-TW');
  const i = a.palaces.findIndex(p => p.name === palaceName || p.name === palaceName + '宮');
  if (i < 0) return null;
  let stars = a.palaces[i].majorStars.map(s => s.name), borrowed = false;
  if (!stars.length) { stars = a.palaces[(i + 6) % 12].majorStars.map(s => s.name); borrowed = true; }
  return { stars, borrowed };
}
function starKw(n) {
  const z = window.ZIWEI_DATA;
  try {
    const s = z && z.stars && z.stars[n];
    if (s) { const t = s.love || s.short || s.kw || s.keywords; if (typeof t === 'string' && t.length < 60) return t; }
  } catch (e) {}
  return (D.ZW_STAR[n] || {}).kw || '';
}
function zwFit(a, b) { // a = 我夫妻宮星，b = 對方命宮星
  const same = a.filter(s => b.includes(s));
  if (same.length) return { sc: 95, same };
  let best = 0;
  a.forEach(x => b.forEach(y => {
    const ga = (D.ZW_STAR[x] || {}).g, gb = (D.ZW_STAR[y] || {}).g;
    if (!ga || !gb) return;
    const v = D.ZW_GROUP_FIT[ga + '-' + gb] || D.ZW_GROUP_FIT[gb + '-' + ga] || 60;
    best = Math.max(best, ga === gb ? v + 10 : v);
  }));
  return { sc: best || 60, same };
}
const ganKey = (a, b) => a <= b ? GAN[a] + GAN[b] : GAN[b] + GAN[a];
const sxKey = (a, b) => a <= b ? D.SX[a] + D.SX[b] : D.SX[b] + D.SX[a];
const wxKey = (a, b) => a <= b ? WX[a] + WX[b] : WX[b] + WX[a];

/* 主計算 */
function compute(A, B, bA, bB) {
  const C = window.BAZI_CALC;
  const nA = '你', nB = bB.p.name ? F.esc(bB.p.name) : '對方';
  const parts = [];

  // 1 生肖
  {
    const a = A.yearZ, b = B.yearZ;
    const r = a === b ? 'same' : C.isHe(a, b) ? 'he' : C.isSanhe(a, b) ? 'sanhe' : C.isChong(a, b) ? 'chong' : C.isHai(a, b) ? 'hai' : C.isXing(a, b) ? 'xing' : 'none';
    const sc = { he: 92, sanhe: 85, same: 70, none: 62, hai: 40, xing: 38, chong: 32 }[r];
    parts.push({ id: 'sx', name: '生肖', w: 15, sc, r, vs: `${D.SX[a]}（${ZHI[a]}） <i>×</i> ${D.SX[b]}（${ZHI[b]}）`, text: `${D.SX_PAIR[sxKey(a, b)] || ''}<br><span class="note">${D.MATCH_TEXT.sx[r]}</span>`,
      fix: { chong: '沖嘅組合最重要係接受「唔同」：定期講清楚大家嘅節奏同期望，將差異變成互補。', hai: '有唔開心即刻講，唔好收埋等累積。', xing: '少啲批評對方嘅做法，多問「你點睇」。' }[r] });
  }
  // 2 日柱
  {
    const ga = A.dm, gb = B.dm, za = A.dayZ, zb = B.dayZ;
    let sc = 58; const t = [], bad = [];
    t.push(D.GAN_PAIR[ganKey(ga, gb)]);
    const he = C.ganHe(ga, gb);
    let ganRel = 'he';
    if (he) { sc += 25; t.push(D.MATCH_TEXT.day.wuhe + `（${GAN[ga]}${GAN[gb]}合化${he[2]}）`); }
    else {
      const wa = GAN_WX[ga], wb = GAN_WX[gb], d = (wb - wa + 5) % 5;
      if (d === 0) { sc += 6; ganRel = 'same'; }
      else if (d === 1 || d === 4) { sc += 10; ganRel = 'sheng'; t.push(`${D.MATCH_TEXT.day.sheng}（${d === 1 ? `${nA}嘅${WX[wa]}生${nB}嘅${WX[wb]}，你付出多啲` : `${nB}嘅${WX[wb]}生${nA}嘅${WX[wa]}，對方照顧你多啲`}）`); }
      else { sc -= 8; ganRel = d === 2 ? 'keThem' : 'keMe'; bad.push(`${D.MATCH_TEXT.day.ke}（${d === 2 ? `${nA}嘅${WX[wa]}剋${nB}嘅${WX[wb]}，你易管住對方` : `${nB}嘅${WX[wb]}剋${nA}嘅${WX[wa]}，對方易管住你`}）`); t.push(bad[bad.length - 1]); }
    }
    const r = C.zhiRel(za, zb);
    const map = { he: ['zhiHe', 18], sanhe: ['zhiSanhe', 8], chong: ['zhiChong', -20], hai: ['zhiHai', -10], xing: ['zhiXing', -10] };
    if (za === zb && !D.ZIXING.includes(za)) { sc += 4; t.push('日支相同：生活習慣相近，易融入對方日常。'); }
    else if (r) { sc += map[r][1]; t.push(D.MATCH_TEXT.day[map[r][0]]); }
    t.push(`<span class="note">生活習慣：${nA}${D.ZHI_LIFE[za]}${nB}${D.ZHI_LIFE[zb]}</span>`);
    parts.push({ id: 'day', name: '日柱', w: 25, sc: clamp(sc), ganRel, zr: za === zb && !D.ZIXING.includes(za) ? 'same' : r, vs: `${GAN[ga]}${ZHI[za]} <i>×</i> ${GAN[gb]}${ZHI[zb]}`, text: t.join('<br>'),
      fix: (r === 'chong' ? '夫妻宮相沖：同住前傾清楚作息、家務、用錢習慣；各自保留少少私人空間。' : r === 'hai' || r === 'xing' ? '生活細節多體諒，唔好為小事翻舊賬。' : '') + (bad.length ? '日干相剋：決定事情時輪流話事，強嘅一方要記得問對方意見。' : '') });
  }
  // 3 五行互補
  {
    const share = (c, w) => c.wx[w] / c.total * 100;
    const weakA = A.wx.indexOf(Math.min(...A.wx)), weakB = B.wx.indexOf(Math.min(...B.wx));
    let sc = 50; const t = [];
    const s1 = share(B, A.xi[0]), s2 = share(A, B.xi[0]);
    sc += (s1 - 20) * 0.9 + (s2 - 20) * 0.9;
    const w1 = share(B, weakA), w2 = share(A, weakB);
    if (w1 >= 20) { sc += 8; t.push(`${nA}最缺「${WX[weakA]}」，${nB}命中有 ${Math.round(w1)}%，啱啱補到你。`); }
    else t.push(`${nA}最缺「${WX[weakA]}」，${nB}都唔多（${Math.round(w1)}%），呢方面要靠自己補。`);
    if (w2 >= 20) { sc += 8; t.push(`${nB}最缺「${WX[weakB]}」，${nA}命中有 ${Math.round(w2)}%，你係對方嘅補給。`); }
    else t.push(`${nB}最缺「${WX[weakB]}」，${nA}都唔多（${Math.round(w2)}%）。`);
    t.push(`${nA}嘅用神「${WX[A.xi[0]]}」喺${nB}命中佔 ${Math.round(s1)}%；${nB}嘅用神「${WX[B.xi[0]]}」喺${nA}命中佔 ${Math.round(s2)}%。${s1 > 22 && s2 > 22 ? '雙方都帶住對方需要嘅能量，相處會覺得「同佢一齊特別舒服」。' : s1 > 22 || s2 > 22 ? '其中一方較多咁滋養另一方，關係有少少不對等，要互相留意。' : '雙方唔太補到對方，要靠共同興趣同努力去平衡。'}`);
    t.push(D.WX_PAIR[wxKey(A.dmWx, B.dmWx)]);
    parts.push({ id: 'wx', name: '五行互補', w: 20, sc: clamp(sc), vs: `<span style="color:${WXC[A.xi[0]]}">${WX[A.xi[0]]}</span> <i>需要 ⇄ 需要</i> <span style="color:${WXC[B.xi[0]]}">${WX[B.xi[0]]}</span>`, text: t.join('<br>'),
      fix: `一齊做啲補五行嘅活動：${firstPart(D.WUXING[WX[A.xi[0]]].habits)}；${firstPart(D.WUXING[WX[B.xi[0]]].habits)}。` });
  }
  // 4 夫妻星
  {
    const aHit = A.spouseWx === B.dmWx, bHit = B.spouseWx === A.dmWx;
    const sc = aHit && bHit ? 92 : aHit || bHit ? 72 : 45;
    const t = [
      `${nA}嘅${A.male ? '妻星（財）' : '夫星（官殺）'}屬「${WX[A.spouseWx]}」，${nB}日主係${GAN[B.dm]}${WX[B.dmWx]}：${aHit ? '<span class="good">正正係你命中嘅另一半形象</span>，你會覺得對方「就係我要搵嘅人」。' : '同你命中嘅另一半形象唔同，吸引你嘅可能係其他方面。'}`,
      `${nB}嘅${B.male ? '妻星（財）' : '夫星（官殺）'}屬「${WX[B.spouseWx]}」，${nA}日主係${GAN[A.dm]}${WX[A.dmWx]}：${bHit ? '<span class="good">你正正係對方命中嘅另一半</span>，對方會好自然咁被你吸引。' : '你唔係對方命中典型嘅另一半形象，要靠相處令佢發現你嘅好。'}`
    ];
    parts.push({ id: 'star', name: '夫妻星', w: 15, sc, vs: `${WX[A.spouseWx]}→${WX[B.dmWx]} <i>/</i> ${WX[B.spouseWx]}→${WX[A.dmWx]}`, text: t.join('<br>'),
      fix: sc < 60 ? '夫妻星唔對位唔代表唔啱，只係「第一眼心動」少啲；多啲共同經歷，感情會慢慢加深。' : '' });
  }
  // 5 紫微
  {
    let p = null;
    try {
      const aSp = zwStars(bA, '夫妻'), bMing = zwStars(bB, '命宮'), bSp = zwStars(bB, '夫妻'), aMing = zwStars(bA, '命宮');
      if (aSp && bMing && bSp && aMing) {
        const f1 = zwFit(aSp.stars, bMing.stars), f2 = zwFit(bSp.stars, aMing.stars);
        const sc = clamp((f1.sc + f2.sc) / 2);
        const desc = (s, borrowed) => s.map(n => `${n}${starKw(n) ? `（${starKw(n)}）` : ''}`).join('、') + (borrowed ? '〔空宮，借對宮〕' : '');
        const t = [
          `${nA}嘅夫妻宮：${desc(aSp.stars, aSp.borrowed)}；${nB}嘅命宮：${desc(bMing.stars, bMing.borrowed)}。${f1.same.length ? `<span class="good">有同一粒主星「${f1.same.join('、')}」，對方幾乎就係你理想伴侶嘅樣！</span>` : `你心目中嘅伴侶屬「${D.ZW_GROUP[(D.ZW_STAR[aSp.stars[0]] || {}).g] || '—'}」，對方本性係「${D.ZW_GROUP[(D.ZW_STAR[bMing.stars[0]] || {}).g] || '—'}」。`}`,
          `${nB}嘅夫妻宮：${desc(bSp.stars, bSp.borrowed)}；${nA}嘅命宮：${desc(aMing.stars, aMing.borrowed)}。${f2.same.length ? `<span class="good">你正正有對方夫妻宮嘅主星「${f2.same.join('、')}」！</span>` : `對方心目中嘅伴侶屬「${D.ZW_GROUP[(D.ZW_STAR[bSp.stars[0]] || {}).g] || '—'}」，你本性係「${D.ZW_GROUP[(D.ZW_STAR[aMing.stars[0]] || {}).g] || '—'}」。`}`
        ];
        p = { id: 'zw', name: '紫微', w: 15, sc, vs: `${aSp.stars.join('')} <i>⇄</i> ${bMing.stars.join('')}`, text: t.join('<br>'),
          fix: sc < 65 ? '紫微上大家理想形象唔同，唔好要求對方變成你想像中嘅人，欣賞佢本來嘅樣。' : '' };
      }
    } catch (e) { console.error(e); }
    parts.push(p || { id: 'zw', name: '紫微', w: 15, sc: null, vs: '—', text: '其中一方未有出生時間，紫微斗數排唔到命宮同夫妻宮，呢項唔計分。' });
  }
  // 6 星座
  {
    const sa = sign(bA.m, bA.d), sb = sign(bB.m, bB.d);
    const ea = D.SIGNS[sa].e, eb = D.SIGNS[sb].e;
    const dist = Math.min(Math.abs(zpos(sa) - zpos(sb)), 12 - Math.abs(zpos(sa) - zpos(sb)));
    const sc = { 0: 80, 1: 55, 2: 80, 3: 40, 4: 88, 5: 55, 6: 65 }[dist];
    const pairOk = (ea === eb) || [ea, eb].sort().join() === ['火', '風'].sort().join() || [ea, eb].sort().join() === ['土', '水'].sort().join();
    const DT = { 0: '同一星座：好似照鏡，好易明白對方，但缺點都一樣。', 1: '相鄰星座：性格好唔同，需要時間理解。', 2: '六分相：元素相容，做朋友做情人都舒服，溝通順暢。',
      3: '四分相：節奏同價值觀有衝突，火花大但易爭拗，要學識讓步。', 4: '三分相（同元素）：天生合拍，有講唔出嘅默契。', 5: '梅花相：好似講緊兩種語言，要多啲耐性。', 6: '對宮：強烈吸引，互補又互相拉扯，好似蹺蹺板。' };
    parts.push({ id: 'sign', name: '星座', w: 10, sc, vs: `${D.SIGNS[sa].n}座（${ea}） <i>×</i> ${D.SIGNS[sb].n}座（${eb}）`, text: `${DT[dist]}${pairOk ? '元素上互相支持（同元素、火風、土水都屬相容）。' : ''}`,
      fix: dist === 3 ? '四分相：吵交時先停一停，約定「冷靜十分鐘」再傾。' : dist === 6 ? '對宮：將對方當成學習對象，佢有你冇嘅嘢。' : '' });
  }
  const avail = parts.filter(p => p.sc != null);
  const total = Math.round(avail.reduce((a, p) => a + p.sc * p.w, 0) / avail.reduce((a, p) => a + p.w, 0));
  return { parts, total, nA, nB };
}

function verdict(s) {
  return s >= 85 ? ['天作之合', '你哋喺多個系統都顯示好強嘅緣分同默契。'] : s >= 72 ? ['好有緣分', '整體好合，有少少要磨合嘅地方，用心經營會好穩定。']
    : s >= 60 ? ['可以發展', '有合有唔合，關係質素好視乎你哋點溝通。'] : s >= 48 ? ['需要磨合', '差異唔少，但差異都可以係互補，關鍵係肯唔肯互相理解。']
    : ['挑戰較大', '命理上磨擦點多，但真實關係靠嘅係兩個人嘅選擇同努力。'];
}
const barCol = s => s == null ? 'var(--line)' : s >= 70 ? 'linear-gradient(90deg,#7fd6c288,var(--teal))' : s >= 50 ? 'linear-gradient(90deg,#f2c87988,var(--gold))' : 'linear-gradient(90deg,#ff7a7a88,var(--red))';

/* 深入解讀 */
function deep(A, B, R) {
  const C = window.BAZI_CALC, nB = R.nB;
  const rzA = D.RIZHU[A.rizhu] || {}, rzB = D.RIZHU[B.rizhu] || {};
  const gA = GAN[A.dm], gB = GAN[B.dm];
  const ssBforA = C.ss(A.dm, B.dm), ssAforB = C.ss(B.dm, A.dm);
  const day = R.parts.find(p => p.id === 'day'), sx = R.parts.find(p => p.id === 'sx');

  // 點樣愛
  const G = (t, c) => C.gtext(t, c.male);
  const loveCard = (c, rz, who, cls, name) => `<div class="item mt-card ${cls}"><h3><span class="rz">${c.rizhu}</span>${name}點樣愛<small>${GAN[c.dm]}${WX[c.dmWx]}・${D.DAYMASTER[GAN[c.dm]].img}</small></h3>
    <p>${who === 'me' ? G(rz.l, c) : third(G(rz.l, c))}</p><p>${who === 'me' ? D.DAYMASTER[GAN[c.dm]].love : third(D.DAYMASTER[GAN[c.dm]].love)}</p></div>`;
  const howLove = `<div class="mt-two">${loveCard(A, rzA, 'me', 'me', '你')}${loveCard(B, rzB, 'pt', 'pt', nB)}</div>`;

  // 需要咩
  const needCard = (cls, title, ss, comm, ideal) => `<div class="item mt-card ${cls}"><h3>${title}</h3><p><span class="mt-k">十神</span>${ss}</p><p><span class="mt-k">最需要</span>${comm.need}</p><p><span class="mt-k">理想型</span>${ideal}</p></div>`;
  const psA = G(D.PARTNER_SS[ssBforA], A).replace('對方喺你命入面', `${nB}喺你命入面`);
  const psB = third(G(D.PARTNER_SS[ssAforB], B)).replace(/對方/g, '你').replace('你喺佢命入面', `你喺${nB}命入面`);
  const needs = `<div class="mt-two">${needCard('me', `你需要${nB}畀你嘅嘢`, psA, { need: swap(D.COMM[gA].need) }, D.DAYMASTER[gA].ideal)}
    ${needCard('pt', `${nB}需要你畀佢嘅嘢`, psB, D.COMM[gB], third(D.DAYMASTER[gB].ideal))}</div>`;

  // 溝通
  const cA = D.COMM[gA], cB = D.COMM[gB];
  const comm = `<div class="mt-cmp"><div></div><div class="a">你（${gA}${WX[A.dmWx]}）</div><div class="b">${nB}（${gB}${WX[B.dmWx]}）</div>
    <div>講嘢方式</div><div>${cA.talk}</div><div>${cB.talk}</div>
    <div>嬲嘅時候</div><div>${swap(cA.angry)}</div><div>${cB.angry}</div>
    <div>最需要</div><div>${swap(cA.need)}</div><div>${cB.need}</div></div>
    <div class="item"><p>${D.WX_PAIR[wxKey(A.dmWx, B.dmWx)]}</p><p class="note">簡單講：同${nB}傾嘢時，記住佢「${cB.need.split('，')[0]}」；${nB}對你就要記住「${cA.need.split('，')[0].replace(/佢/g, '你')}」。</p></div>`;

  // 衝突場景
  const sc = [];
  if (day.ganRel === 'keMe') sc.push(D.CONFLICT.ganKeMe);
  if (day.ganRel === 'keThem') sc.push(D.CONFLICT.ganKeThem);
  if (day.zr === 'chong') sc.push(D.CONFLICT.zhiChong);
  if (day.zr === 'xing') sc.push(D.CONFLICT.zhiXing);
  if (day.zr === 'hai') sc.push(D.CONFLICT.zhiHai);
  if (sx.r === 'chong') sc.push(D.CONFLICT.sxChong);
  if (A.strength === 'strong' && B.strength === 'strong') sc.push(D.CONFLICT.bothStrong);
  if (A.strength === 'weak' && B.strength === 'weak') sc.push(D.CONFLICT.bothWeak);
  if (A.dmWx === B.dmWx) sc.push(D.CONFLICT.sameWx);
  const fill = (x, m) => ({ scene: x.scene.replace(/\{(\w+)\}/g, (_, k) => m[k] ?? ''), tip: x.tip.replace(/\{(\w+)\}/g, (_, k) => m[k] ?? '') });
  if (day.ganRel === 'sheng') { const giver = (GAN_WX[B.dm] - GAN_WX[A.dm] + 5) % 5 === 1 ? '你' : nB; sc.push(fill(D.CONFLICT.shengGive, { X: giver })); }
  const rank = { strong: 2, balanced: 1, weak: 0 };
  if (Math.abs(rank[A.strength] - rank[B.strength]) === 2) { const aS = rank[A.strength] > rank[B.strength]; sc.push(fill(D.CONFLICT.strongWeak, { S: aS ? '你' : nB, W: aS ? nB : '你' })); }
  const who2 = f => [f(A) ? '你' : '', f(B) ? nB : ''].filter(Boolean).join('同');
  const mWho = who2(c => c.combos.includes('bijieDuoCai') || ['偏財格', '月刃格'].includes(c.geju.name));
  if (mWho) sc.push(fill(D.CONFLICT.money, { X: mWho }));
  const jWho = who2(c => c.sha.list.some(s => s.k === 'hongyan') || c.P.some(p => p.z === C.taohua(c.yearZ) || p.z === C.taohua(c.dayZ)));
  if (jWho) sc.push(fill(D.CONFLICT.jealousy, { X: jWho }));
  const fWho = who2(c => c.combos.includes('yinDuo') || ['正印格', '偏印格'].includes(c.geju.name));
  if (fWho) sc.push(fill(D.CONFLICT.family, { X: fWho }));
  if (gA !== gB) sc.push(fill(D.CONFLICT.needs, { nA: swap(cA.need).split('，')[0], B: nB, nB: cB.need.split('，')[0] }));
  // 嬲嘅方式唔同都係一個場景
  sc.push({ scene: `嗌交嗰陣：你${swap(cA.angry).replace(/。$/, '')}；${nB}就${cB.angry.replace(/。$/, '')}。兩種反應撞埋，好易一個追住講、一個想避開，或者兩個都收埋。`, tip: `約定一個「暫停暗號」，任何一方講咗就停十五分鐘；之後由${['甲', '丙', '庚', '戊'].includes(gA) ? '你' : nB}先開口講感受，唔好由翻舊賬開始。` });
  const scenes = sc.slice(0, 7).map((x, i) => `<div class="mt-scene"><p><b>場景 ${i + 1}</b>　${x.scene}</p><p class="tip">點處理：${x.tip}</p></div>`).join('');

  // 長遠展望：流年同步
  const now = new Date().getFullYear();
  const yrs = Array.from({ length: 10 }, (_, i) => { const y = now + i, a = C.loveYear(A, y), b = C.loveYear(B, y); return { y, s: a.s, a: a.sc, b: b.sc }; });
  const both = yrs.filter(x => x.a >= 62 && x.b >= 62), lows = yrs.filter(x => x.a < 45 || x.b < 45);
  const curA = A.dayun.find(d => now >= d.start && now <= d.end), curB = B.dayun.find(d => now >= d.start && now <= d.end);
  const dyLove = (c, d, nm) => { if (!d) return ''; const on = c.spouseStars.includes(d.ss) || c.spouseStars.includes(d.zss); let t = (D.DY_LOVE[c.male ? 'm' : 'f'][d.ss] || '').replace(/^感情上[：：]/, '').split('，')[0].replace(/^[你佢]/, ''); return `${nm}而家行 ${d.s} 運${on ? `，${c.male ? '妻' : '夫'}星當令，對感情好認真、好想定落嚟` : `，感情主題係「${t}」`}。`; };
  const lt = R.total >= 72 ? D.LONG_TERM.high : R.total >= 55 ? D.LONG_TERM.mid : D.LONG_TERM.low;
  const yrGrid = `<div class="mt-yrs">${yrs.map(x => `<div class="mt-yr${x.a >= 62 && x.b >= 62 ? ' both' : ''}${x.a < 45 || x.b < 45 ? ' low' : ''}"><b>${x.y}</b><small>${x.s}</small><div class="s"><span style="color:var(--gold)">${x.a}</span><span style="color:var(--rose)">${x.b}</span></div></div>`).join('')}</div>`;
  const future = `<div class="item stack" style="gap:10px"><p>${lt}</p><p>${dyLove(A, curA, '你')}${dyLove(B, curB, nB)}</p>
    <p>${both.length ? `<b class="hl">${both.map(x => x.y).join('、')}</b> 年你哋兩個嘅感情分都高，係推進關係（同居、見家長、結婚）嘅最佳窗口。` : '未來十年冇一年兩個人感情分同時好高，關係推進唔使跟「好年份」，揀大家都準備好嘅時候就得。'}${lows.length ? `<br><span class="bad">${lows.map(x => x.y).join('、')}</span> 年其中一方感情分偏低，嗰年多啲體諒、少啲做重大決定。` : ''}</p>
    ${yrGrid}<p class="note">金色數字係你嘅流年感情分，粉紅係${nB}嘅；金框係兩個都旺嘅年份。</p></div>`;

  const sum = `你係${A.rizhu}日、${nB}係${B.rizhu}日：${nB}喺你命入面係「${ssBforA}」，你喺${nB}命入面係「${ssAforB}」。${both.length ? `${both[0].y} 年係你哋感情運同步向上嘅年份。` : ''}`;
  return { howLove, needs, comm, scenes, future, both, sum };
}

let root;
function render(el) {
  root = el || root;
  if (!document.getElementById('mt-style')) { const s = document.createElement('style'); s.id = 'mt-style'; s.textContent = CSS; document.head.appendChild(s); }
  const head = `<div class="head"><h2>合盤</h2><p>用你同對方嘅八字、紫微斗數同星座，睇你哋喺邊方面合、點樣愛、點樣嗌交，同埋未來十年嘅同步度。</p></div>`;
  const bA = F.birth('me'), bB = F.birth('partner');
  if (!bA || !bB) {
    root.innerHTML = head + (bA ? '' : F.needProfile('me', '合盤')) + (bB ? '' : F.needProfile('partner', '合盤'));
    return;
  }
  if (!window.BAZI_CALC || !window.Solar) { root.innerHTML = head + '<div class="panel">排盤工具未載入，請重新整理頁面。</div>'; return; }
  let A, B, R, X;
  try { A = BAZI_CALC.chart(bA); B = BAZI_CALC.chart(bB); R = compute(A, B, bA, bB); X = deep(A, B, R); }
  catch (e) { console.error(e); root.innerHTML = head + `<div class="panel">計算出錯：${F.esc(e.message)}</div>`; return; }
  const [vt, vd] = verdict(R.total);
  const sorted = R.parts.filter(p => p.sc != null).slice().sort((a, b) => b.sc - a.sc);
  const goods = sorted.filter(p => p.sc >= 68), bads = sorted.filter(p => p.sc < 55).reverse();
  const lead = `${R.nB === '對方' ? '你同對方' : '你同' + R.nB}合盤 ${R.total} 分：${vt}。`;
  const C2 = 2 * Math.PI * 84;
  const ring = `<div class="mt-ring"><svg viewBox="0 0 200 200" aria-hidden="true"><defs><linearGradient id="mt-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f2c879"/><stop offset="1" stop-color="#ff8fa8"/></linearGradient></defs>
    <circle cx="100" cy="100" r="84" fill="none" stroke="#251d3e" stroke-width="16"/>
    <circle class="v" cx="100" cy="100" r="84" fill="none" stroke="url(#mt-g)" stroke-width="16" stroke-linecap="round" stroke-dasharray="${C2.toFixed(1)}" stroke-dashoffset="${(C2 * (1 - R.total / 100)).toFixed(1)}"/></svg>
    <div class="c"><b>${R.total}</b><span>${vt}</span></div></div>`;
  const bars = `<div class="bars" style="gap:12px">${R.parts.map(p => `<div class="mt-bar${p.sc == null ? ' na' : ''}"><span>${p.name}</span><div class="tr"><i style="width:${p.sc == null ? 0 : p.sc}%;background:${barCol(p.sc)}"></i></div><b>${p.sc == null ? '—' : p.sc}</b></div>`).join('')}<p class="note" style="margin:0">權重：日柱 25、五行 20、生肖 15、夫妻星 15、紫微 15、星座 10${R.parts.find(p => p.id === 'zw').sc == null ? '（紫微冇計，其餘按比例）' : ''}</p></div>`;
  const who = (c, b, cls, label) => `<div class="mt-p ${cls}"><span class="tag" style="${cls === 'pt' ? 'color:var(--rose)' : ''}">${label}</span><div class="gz">${c.pillars.map(p => p ? `<span style="color:${WXC[GAN_WX[p.g]]}">${GAN[p.g]}</span><span style="color:${WXC[ZHI_WX[p.z]]}">${ZHI[p.z]}</span>` : '<span class="note">??</span>').join(' ')}</div><span class="note">${F.profileLine(b)}</span><span class="note">${c.rizhu}日・日主 ${GAN[c.dm]}${WX[c.dmWx]}・${D.STRENGTH[c.strength].label}・${c.geju.name}・用神${WX[c.xi[0]]}・屬${c.sx}</span></div>`;

  const partsHtml = R.parts.map(p => `<div class="item mt-part"><h3><span class="tag">${p.name}</span><span style="color:${p.sc == null ? 'var(--mute)' : p.sc >= 70 ? 'var(--teal)' : p.sc >= 50 ? 'var(--gold)' : 'var(--red)'}">${p.sc == null ? '未計' : p.sc + ' 分'}</span></h3><div class="mt-vs">${p.vs}</div><p>${p.text}</p></div>`).join('');

  const advice = [
    `${R.nA}（${GAN[A.dm]}${WX[A.dmWx]}）：${D.DAYMASTER[GAN[A.dm]].warn}`,
    `${R.nB}（${GAN[B.dm]}${WX[B.dmWx]}）：${third(D.DAYMASTER[GAN[B.dm]].warn)}`,
    A.strength === 'strong' && B.strength === 'strong' ? '兩個都身強，都係有主見嘅人：大事前先約定點樣做決定，避免權力拉扯。' :
      A.strength === 'weak' && B.strength === 'weak' ? '兩個都身弱，都需要被支持：記得互相打氣，唔好一齊陷入低落。' :
      '強弱唔同，天然有分工：強嗰個多啲帶領，另一個多啲支援，但要記得角色可以輪換。',
    `一齊嘅幸運色：${D.WUXING[WX[A.xi[0]]].colors.split('、')[0]}同${D.WUXING[WX[B.xi[0]]].colors.split('、')[0]}；約會可以揀${D.WUXING[WX[A.xi[0]]].dir === D.WUXING[WX[B.xi[0]]].dir ? D.WUXING[WX[A.xi[0]]].dir : D.WUXING[WX[A.xi[0]]].dir + '或者' + D.WUXING[WX[B.xi[0]]].dir}方向嘅地方。`,
    X.both.length ? `把握 ${X.both[0].y} 年：兩個人感情運同步向上，適合一齊做重要決定。` : '',
    R.total >= 72 ? '基礎好好，最大嘅敵人係「覺得理所當然」：定期講多句多謝同欣賞。' : '分數唔高唔代表唔得，好多長久嘅情侶都係「唔夾但肯傾」。每月揀一晚認真傾下大家嘅感受。'
  ].filter(Boolean);

  const aiTxt = () => F.aiPrompt({ method: '八字・紫微・星座合盤', question: '我哋兩個合唔合？要注意啲咩？',
    context: `我：${A.male ? '男' : '女'}，${bA.dateStr}；對方：${B.male ? '男' : '女'}，${bB.dateStr}`,
    body: `我四柱：${A.raw.slice(0, bA.noTime ? 3 : 4).join(' ')}，${A.rizhu}日，日主${GAN[A.dm]}${WX[A.dmWx]}${D.STRENGTH[A.strength].label}，${A.geju.name}，喜用${A.xi.map(x => WX[x]).join('')}\n對方四柱：${B.raw.slice(0, bB.noTime ? 3 : 4).join(' ')}，${B.rizhu}日，日主${GAN[B.dm]}${WX[B.dmWx]}${D.STRENGTH[B.strength].label}，${B.geju.name}，喜用${B.xi.map(x => WX[x]).join('')}\n總分：${R.total}\n${R.parts.map(p => `${p.name}（${p.sc == null ? '未計' : p.sc}）：${p.vs.replace(/<[^>]+>/g, '')}。${p.text.replace(/<[^>]+>/g, '')}`).join('\n')}` });

  root.innerHTML = head + `<div class="out">
    <div class="answer"><div class="lead">${lead}</div><p>${vd}</p><p>${X.sum}</p></div>
    <div class="mt-who">${who(A, 'me', 'me', '你')}${who(B, 'partner', 'pt', R.nB)}</div>
    <div class="panel"><div class="mt-top">${ring}${bars}</div></div>
    <h3 class="sec-t">逐項分析</h3><div class="grid2">${partsHtml}</div>
    <h3 class="sec-t">你哋各自點樣愛</h3>${X.howLove}
    <h3 class="sec-t">你哋需要對方畀啲咩</h3>${X.needs}
    <h3 class="sec-t">溝通方式比較</h3>${X.comm}
    <h3 class="sec-t">你哋嘅優勢</h3><div class="item mt-good"><h3>合拍嘅地方</h3>${goods.length ? `<ul class="mt-ul">${goods.map(p => `<li><b>${p.name}（${p.sc}）</b>：${p.text.split('<br>')[0]}</li>`).join('')}</ul>` : '<p>冇一項特別高分，但都冇大問題；你哋嘅關係會係慢慢建立出嚟嘅。</p>'}</div>
    <h3 class="sec-t">常見衝突場景同處理方法</h3><div class="stack" style="gap:10px">${X.scenes}</div>
    ${bads.length ? `<div class="item mt-bad"><h3>分數較低嘅項目</h3><ul class="mt-ul">${bads.map(p => `<li><b>${p.name}（${p.sc}）</b>：${p.text.split('<br>').find(x => /剋|沖|刑|害|唔|衝突|拉扯/.test(x)) || p.text.split('<br>')[0]}<br><span class="good">點處理：</span>${p.fix || '多溝通、多體諒，唔好將差異當成問題。'}</li>`).join('')}</ul></div>` : ''}
    <h3 class="sec-t">長遠展望同未來十年</h3>${X.future}
    <h3 class="sec-t">畀你哋嘅建議</h3><div class="item"><ul class="mt-ul">${advice.map(a => `<li>${a}</li>`).join('')}</ul></div>
    <div class="row" id="mt-act"><button class="btn ghost small" type="button" onclick="F.openProfile('partner')">修改對方資料</button><button class="btn ghost small" type="button" onclick="F.openProfile('me')">修改我嘅資料</button></div>
    <p class="note">合盤只係參考，唔係判決。分數高唔保證一定幸福，分數低亦唔代表注定唔得；真正決定關係嘅，係你哋點樣對待對方。</p>
  </div>`;
  const ab = F.aiButton(aiTxt); ab.classList.add('small'); F.$('#mt-act', root).prepend(ab);
  const key = A.raw.join('') + B.raw.join('');
  if (F.store.get('match:last') !== key) {
    F.store.set('match:last', key);
    F.history.add({ method: '合盤', title: `${R.nB === '對方' ? '同對方' : '同' + R.nB} ${R.total} 分・${vt}`, summary: [lead, ...R.parts.map(p => `${p.name} ${p.sc == null ? '未計' : p.sc}：${p.vs.replace(/<[^>]+>/g, '')}`)].join('\n') });
  }
}

F.register({
  id: 'match', name: '合盤',
  desc: '你同對方嘅八字、紫微、星座配對，點樣愛同點樣嗌交',
  icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="18" cy="24" r="11" fill="none" stroke="#f2c879" stroke-width="3.2"/><circle cx="30" cy="24" r="11" fill="none" stroke="#ff8fa8" stroke-width="3.2"/><path d="M24 14.8a11 11 0 0 1 0 18.4" fill="none" stroke="#f2c879" stroke-width="3.2"/><circle cx="24" cy="8" r="1.6" fill="#b8abd6"/><circle cx="24" cy="40" r="1.6" fill="#b8abd6"/></svg>',
  render(el) { render(el); }
});
F.onProfile(() => { if (root) render(); });
})();
