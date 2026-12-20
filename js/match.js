/* 合盤模組:生肖、日柱、五行互補、夫妻星、紫微夫妻宮、星座,計出 0–100 分。
   用 BAZI_DATA / BAZI_CALC;有 ZIWEI_DATA 會攞多啲星曜文字,冇都照用得。 */
(function(){
'use strict';
const F = window.F, D = window.BAZI_DATA;
if (!F || !D) return;
const {GAN, ZHI, WX, GAN_WX, ZHI_WX} = D;
const WXC = ['#6fd3a0','#ff8a8a','#d9b26a','#f4ead2','#7fb8ff'];
const clamp = (v, a = 8, b = 98) => Math.max(a, Math.min(b, Math.round(v)));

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
#v-match .mt-vs{display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-family:var(--serif);font-size:20px}
#v-match .mt-vs i{font-style:normal;color:var(--mute);font-size:14px;font-family:var(--sans)}
#v-match ul.mt-ul{margin:6px 0 0;padding-inline-start:1.2em;display:grid;gap:8px}
#v-match .mt-good{border-color:#7fd6c277;background:linear-gradient(160deg,#7fd6c214,var(--panel))}
#v-match .mt-bad{border-color:#ff7a7a66;background:linear-gradient(160deg,#ff7a7a12,var(--panel))}
#v-match .mt-good h3{color:var(--teal)}#v-match .mt-bad h3{color:var(--red)}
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
function zwFit(a, b) { // a = 我夫妻宮星,b = 對方命宮星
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
    parts.push({ id: 'sx', name: '生肖', w: 15, sc, vs: `${D.SX[a]}(${ZHI[a]}) <i>×</i> ${D.SX[b]}(${ZHI[b]})`, text: D.MATCH_TEXT.sx[r],
      fix: { chong: '沖嘅組合最重要係接受「唔同」:定期講清楚大家嘅節奏同期望,將差異變成互補。', hai: '有唔開心即刻講,唔好收埋等累積。', xing: '少啲批評對方嘅做法,多問「你點睇」。' }[r] });
  }
  // 2 日柱
  {
    const ga = A.dm, gb = B.dm, za = A.dayZ, zb = B.dayZ;
    let sc = 58; const t = [], bad = [];
    const he = C.ganHe(ga, gb);
    if (he) { sc += 25; t.push(D.MATCH_TEXT.day.wuhe + `(${GAN[ga]}${GAN[gb]}合化${he[2]})`); }
    else {
      const wa = GAN_WX[ga], wb = GAN_WX[gb], d = (wb - wa + 5) % 5;
      if (d === 0) { sc += 6; t.push(D.MATCH_TEXT.day.same); }
      else if (d === 1 || d === 4) { sc += 10; t.push(D.MATCH_TEXT.day.sheng + `(${d === 1 ? `${nA}嘅${WX[wa]}生${nB}嘅${WX[wb]},你付出多啲` : `${nB}嘅${WX[wb]}生${nA}嘅${WX[wa]},對方照顧你多啲`})`); }
      else { sc -= 8; bad.push(D.MATCH_TEXT.day.ke + `(${d === 2 ? `${nA}嘅${WX[wa]}剋${nB}嘅${WX[wb]},你易管住對方` : `${nB}嘅${WX[wb]}剋${nA}嘅${WX[wa]},對方易管住你`})`); t.push(bad[bad.length - 1]); }
    }
    const r = C.zhiRel(za, zb);
    const map = { he: ['zhiHe', 18], sanhe: ['zhiSanhe', 8], chong: ['zhiChong', -20], hai: ['zhiHai', -10], xing: ['zhiXing', -10] };
    if (za === zb && !D.ZIXING.includes(za)) { sc += 4; t.push('日支相同:生活習慣相近,易融入對方日常。'); }
    else if (r) { sc += map[r][1]; t.push(D.MATCH_TEXT.day[map[r][0]]); }
    parts.push({ id: 'day', name: '日柱', w: 25, sc: clamp(sc), vs: `${GAN[ga]}${ZHI[za]} <i>×</i> ${GAN[gb]}${ZHI[zb]}`, text: t.join('<br>'),
      fix: (r === 'chong' ? '夫妻宮相沖:同住前傾清楚作息、家務、用錢習慣;各自保留少少私人空間。' : r === 'hai' || r === 'xing' ? '生活細節多體諒,唔好為小事翻舊賬。' : '') + (bad.length ? '日干相剋:決定事情時輪流話事,強嘅一方要記得問對方意見。' : '') });
  }
  // 3 五行互補
  {
    const share = (c, w) => c.wx[w] / c.total * 100;
    const weakA = A.wx.indexOf(Math.min(...A.wx)), weakB = B.wx.indexOf(Math.min(...B.wx));
    let sc = 50; const t = [];
    const s1 = share(B, A.xi[0]), s2 = share(A, B.xi[0]);
    sc += (s1 - 20) * 0.9 + (s2 - 20) * 0.9;
    const w1 = share(B, weakA), w2 = share(A, weakB);
    if (w1 >= 20) { sc += 8; t.push(`${nA}最缺「${WX[weakA]}」,${nB}命中有 ${Math.round(w1)}%,啱啱補到你。`); }
    else t.push(`${nA}最缺「${WX[weakA]}」,${nB}都唔多(${Math.round(w1)}%),呢方面要靠自己補。`);
    if (w2 >= 20) { sc += 8; t.push(`${nB}最缺「${WX[weakB]}」,${nA}命中有 ${Math.round(w2)}%,你係對方嘅補給。`); }
    else t.push(`${nB}最缺「${WX[weakB]}」,${nA}都唔多(${Math.round(w2)}%)。`);
    t.push(`${nA}嘅用神「${WX[A.xi[0]]}」喺${nB}命中佔 ${Math.round(s1)}%;${nB}嘅用神「${WX[B.xi[0]]}」喺${nA}命中佔 ${Math.round(s2)}%。${s1 > 22 && s2 > 22 ? '雙方都帶住對方需要嘅能量,相處會覺得「同佢一齊特別舒服」。' : s1 > 22 || s2 > 22 ? '其中一方較多咁滋養另一方,關係有少少不對等,要互相留意。' : '雙方唔太補到對方,要靠共同興趣同努力去平衡。'}`);
    parts.push({ id: 'wx', name: '五行互補', w: 20, sc: clamp(sc), vs: `<span style="color:${WXC[A.xi[0]]}">${WX[A.xi[0]]}</span> <i>需要 ⇄ 需要</i> <span style="color:${WXC[B.xi[0]]}">${WX[B.xi[0]]}</span>`, text: t.join('<br>'),
      fix: `一齊做啲補五行嘅活動:${D.WUXING[WX[A.xi[0]]].habits.split(';')[0]};${D.WUXING[WX[B.xi[0]]].habits.split(';')[0]}。` });
  }
  // 4 夫妻星
  {
    const aHit = A.spouseWx === B.dmWx, bHit = B.spouseWx === A.dmWx;
    const sc = aHit && bHit ? 92 : aHit || bHit ? 72 : 45;
    const t = [
      `${nA}嘅${A.male ? '妻星(財)' : '夫星(官殺)'}屬「${WX[A.spouseWx]}」,${nB}日主係${GAN[B.dm]}${WX[B.dmWx]}:${aHit ? '<span class="good">正正係你命中嘅另一半形象</span>,你會覺得對方「就係我要搵嘅人」。' : '同你命中嘅另一半形象唔同,吸引你嘅可能係其他方面。'}`,
      `${nB}嘅${B.male ? '妻星(財)' : '夫星(官殺)'}屬「${WX[B.spouseWx]}」,${nA}日主係${GAN[A.dm]}${WX[A.dmWx]}:${bHit ? '<span class="good">你正正係對方命中嘅另一半</span>,對方會好自然咁被你吸引。' : '你唔係對方命中典型嘅另一半形象,要靠相處令佢發現你嘅好。'}`
    ];
    parts.push({ id: 'star', name: '夫妻星', w: 15, sc, vs: `${WX[A.spouseWx]}→${WX[B.dmWx]} <i>/</i> ${WX[B.spouseWx]}→${WX[A.dmWx]}`, text: t.join('<br>'),
      fix: sc < 60 ? '夫妻星唔對位唔代表唔啱,只係「第一眼心動」少啲;多啲共同經歷,感情會慢慢加深。' : '' });
  }
  // 5 紫微
  {
    let p = null;
    try {
      const aSp = zwStars(bA, '夫妻'), bMing = zwStars(bB, '命宮'), bSp = zwStars(bB, '夫妻'), aMing = zwStars(bA, '命宮');
      if (aSp && bMing && bSp && aMing) {
        const f1 = zwFit(aSp.stars, bMing.stars), f2 = zwFit(bSp.stars, aMing.stars);
        const sc = clamp((f1.sc + f2.sc) / 2);
        const desc = (s, borrowed) => s.map(n => `${n}${starKw(n) ? `(${starKw(n)})` : ''}`).join('、') + (borrowed ? '〔空宮,借對宮〕' : '');
        const t = [
          `${nA}嘅夫妻宮:${desc(aSp.stars, aSp.borrowed)};${nB}嘅命宮:${desc(bMing.stars, bMing.borrowed)}。${f1.same.length ? `<span class="good">有同一粒主星「${f1.same.join('、')}」,對方幾乎就係你理想伴侶嘅樣!</span>` : `你心目中嘅伴侶屬「${D.ZW_GROUP[(D.ZW_STAR[aSp.stars[0]] || {}).g] || '—'}」,對方本性係「${D.ZW_GROUP[(D.ZW_STAR[bMing.stars[0]] || {}).g] || '—'}」。`}`,
          `${nB}嘅夫妻宮:${desc(bSp.stars, bSp.borrowed)};${nA}嘅命宮:${desc(aMing.stars, aMing.borrowed)}。${f2.same.length ? `<span class="good">你正正有對方夫妻宮嘅主星「${f2.same.join('、')}」!</span>` : `對方心目中嘅伴侶屬「${D.ZW_GROUP[(D.ZW_STAR[bSp.stars[0]] || {}).g] || '—'}」,你本性係「${D.ZW_GROUP[(D.ZW_STAR[aMing.stars[0]] || {}).g] || '—'}」。`}`
        ];
        p = { id: 'zw', name: '紫微', w: 15, sc, vs: `${aSp.stars.join('')} <i>⇄</i> ${bMing.stars.join('')}`, text: t.join('<br>'),
          fix: sc < 65 ? '紫微上大家理想形象唔同,唔好要求對方變成你想像中嘅人,欣賞佢本來嘅樣。' : '' };
      }
    } catch (e) { console.error(e); }
    parts.push(p || { id: 'zw', name: '紫微', w: 15, sc: null, vs: '—', text: '其中一方未有出生時間,紫微斗數排唔到命宮同夫妻宮,呢項唔計分。' });
  }
  // 6 星座
  {
    const sa = sign(bA.m, bA.d), sb = sign(bB.m, bB.d);
    const ea = D.SIGNS[sa].e, eb = D.SIGNS[sb].e;
    const dist = Math.min(Math.abs(zpos(sa) - zpos(sb)), 12 - Math.abs(zpos(sa) - zpos(sb)));
    const sc = { 0: 80, 1: 55, 2: 80, 3: 40, 4: 88, 5: 55, 6: 65 }[dist];
    const pairOk = (ea === eb) || [ea, eb].sort().join() === ['火', '風'].sort().join() || [ea, eb].sort().join() === ['土', '水'].sort().join();
    const DT = { 0: '同一星座:好似照鏡,好易明白對方,但缺點都一樣。', 1: '相鄰星座:性格好唔同,需要時間理解。', 2: '六分相:元素相容,做朋友做情人都舒服,溝通順暢。',
      3: '四分相:節奏同價值觀有衝突,火花大但易爭拗,要學識讓步。', 4: '三分相(同元素):天生合拍,有講唔出嘅默契。', 5: '梅花相:好似講緊兩種語言,要多啲耐性。', 6: '對宮:強烈吸引,互補又互相拉扯,好似蹺蹺板。' };
    parts.push({ id: 'sign', name: '星座', w: 10, sc, vs: `${D.SIGNS[sa].n}座(${ea}) <i>×</i> ${D.SIGNS[sb].n}座(${eb})`, text: `${DT[dist]}${pairOk ? '元素上互相支持(同元素、火風、土水都屬相容)。' : ''}`,
      fix: dist === 3 ? '四分相:吵交時先停一停,約定「冷靜十分鐘」再傾。' : dist === 6 ? '對宮:將對方當成學習對象,佢有你冇嘅嘢。' : '' });
  }
  const avail = parts.filter(p => p.sc != null);
  const total = Math.round(avail.reduce((a, p) => a + p.sc * p.w, 0) / avail.reduce((a, p) => a + p.w, 0));
  return { parts, total, nA, nB };
}

function verdict(s) {
  return s >= 85 ? ['天作之合', '你哋喺多個系統都顯示好強嘅緣分同默契。'] : s >= 72 ? ['好有緣分', '整體好合,有少少要磨合嘅地方,用心經營會好穩定。']
    : s >= 60 ? ['可以發展', '有合有唔合,關係質素好視乎你哋點溝通。'] : s >= 48 ? ['需要磨合', '差異唔少,但差異都可以係互補,關鍵係肯唔肯互相理解。']
    : ['挑戰較大', '命理上磨擦點多,但真實關係靠嘅係兩個人嘅選擇同努力。'];
}
const barCol = s => s == null ? 'var(--line)' : s >= 70 ? 'linear-gradient(90deg,#7fd6c288,var(--teal))' : s >= 50 ? 'linear-gradient(90deg,#f2c87988,var(--gold))' : 'linear-gradient(90deg,#ff7a7a88,var(--red))';

let root;
function render(el) {
  root = el || root;
  if (!document.getElementById('mt-style')) { const s = document.createElement('style'); s.id = 'mt-style'; s.textContent = CSS; document.head.appendChild(s); }
  const head = `<div class="head"><h2>合盤</h2><p>用你同對方嘅八字、紫微斗數同星座,睇你哋喺邊方面合、邊方面要磨合。</p></div>`;
  const bA = F.birth('me'), bB = F.birth('partner');
  if (!bA || !bB) {
    root.innerHTML = head + (bA ? '' : F.needProfile('me', '合盤')) + (bB ? '' : F.needProfile('partner', '合盤'));
    return;
  }
  if (!window.BAZI_CALC || !window.Solar) { root.innerHTML = head + '<div class="panel">排盤工具未載入,請重新整理頁面。</div>'; return; }
  let A, B, R;
  try { A = BAZI_CALC.chart(bA); B = BAZI_CALC.chart(bB); R = compute(A, B, bA, bB); }
  catch (e) { console.error(e); root.innerHTML = head + `<div class="panel">計算出錯:${F.esc(e.message)}</div>`; return; }
  const [vt, vd] = verdict(R.total);
  const sorted = R.parts.filter(p => p.sc != null).slice().sort((a, b) => b.sc - a.sc);
  const goods = sorted.filter(p => p.sc >= 68), bads = sorted.filter(p => p.sc < 55).reverse();
  const lead = `${R.nB === '對方' ? '你同對方' : '你同' + R.nB}合盤 ${R.total} 分:${vt}。`;
  const C2 = 2 * Math.PI * 84;
  const ring = `<div class="mt-ring"><svg viewBox="0 0 200 200" aria-hidden="true"><defs><linearGradient id="mt-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f2c879"/><stop offset="1" stop-color="#ff8fa8"/></linearGradient></defs>
    <circle cx="100" cy="100" r="84" fill="none" stroke="#251d3e" stroke-width="16"/>
    <circle class="v" cx="100" cy="100" r="84" fill="none" stroke="url(#mt-g)" stroke-width="16" stroke-linecap="round" stroke-dasharray="${C2.toFixed(1)}" stroke-dashoffset="${(C2 * (1 - R.total / 100)).toFixed(1)}"/></svg>
    <div class="c"><b>${R.total}</b><span>${vt}</span></div></div>`;
  const bars = `<div class="bars" style="gap:12px">${R.parts.map(p => `<div class="mt-bar${p.sc == null ? ' na' : ''}"><span>${p.name}</span><div class="tr"><i style="width:${p.sc == null ? 0 : p.sc}%;background:${barCol(p.sc)}"></i></div><b>${p.sc == null ? '—' : p.sc}</b></div>`).join('')}<p class="note" style="margin:0">權重:日柱 25、五行 20、生肖 15、夫妻星 15、紫微 15、星座 10${R.parts.find(p => p.id === 'zw').sc == null ? '(紫微冇計,其餘按比例)' : ''}</p></div>`;
  const who = (c, b, cls, label) => `<div class="mt-p ${cls}"><span class="tag" style="${cls === 'pt' ? 'color:var(--rose)' : ''}">${label}</span><div class="gz">${c.pillars.map(p => p ? `<span style="color:${WXC[GAN_WX[p.g]]}">${GAN[p.g]}</span><span style="color:${WXC[ZHI_WX[p.z]]}">${ZHI[p.z]}</span>` : '<span class="note">??</span>').join(' ')}</div><span class="note">${F.profileLine(b === 'me' ? 'me' : 'partner')}</span><span class="note">日主 ${GAN[c.dm]}${WX[c.dmWx]}・${D.STRENGTH[c.strength].label}・用神${WX[c.xi[0]]}・屬${c.sx}</span></div>`;

  const partsHtml = R.parts.map(p => `<div class="item mt-part"><h3><span class="tag">${p.name}</span><span style="color:${p.sc == null ? 'var(--mute)' : p.sc >= 70 ? 'var(--teal)' : p.sc >= 50 ? 'var(--gold)' : 'var(--red)'}">${p.sc == null ? '未計' : p.sc + ' 分'}</span></h3><div class="mt-vs">${p.vs}</div><p>${p.text}</p></div>`).join('');

  const advice = [
    `${R.nA}(${GAN[A.dm]}${WX[A.dmWx]}):${D.DAYMASTER[GAN[A.dm]].warn}`,
    `${R.nB}(${GAN[B.dm]}${WX[B.dmWx]})嘅感情需要:${(D.DAYMASTER[GAN[B.dm]].love.split('。')[1] || D.DAYMASTER[GAN[B.dm]].love).replace(/你/g, '佢')}。了解呢點,你會知點樣對佢好。`,
    A.strength === 'strong' && B.strength === 'strong' ? '兩個都身強,都係有主見嘅人:大事前先約定點樣做決定,避免權力拉扯。' :
      A.strength === 'weak' && B.strength === 'weak' ? '兩個都身弱,都需要被支持:記得互相打氣,唔好一齊陷入低落。' :
      '一強一弱,天然有分工:強嗰個多啲帶領,弱嗰個多啲支援,但要記得角色可以輪換。',
    `一齊嘅幸運色:${D.WUXING[WX[A.xi[0]]].colors.split('、')[0]}同${D.WUXING[WX[B.xi[0]]].colors.split('、')[0]};約會可以揀${D.WUXING[WX[A.xi[0]]].dir === D.WUXING[WX[B.xi[0]]].dir ? D.WUXING[WX[A.xi[0]]].dir : D.WUXING[WX[A.xi[0]]].dir + '或者' + D.WUXING[WX[B.xi[0]]].dir}方向嘅地方。`,
    R.total >= 72 ? '基礎好好,最大嘅敵人係「覺得理所當然」:定期講多句多謝同欣賞。' : '分數唔高唔代表唔得,好多長久嘅情侶都係「唔夾但肯傾」。每月揀一晚認真傾下大家嘅感受。'
  ];

  const aiTxt = () => F.aiPrompt({ method: '八字・紫微・星座合盤', question: '我哋兩個合唔合?要注意啲咩?',
    context: `我:${A.male ? '男' : '女'},${bA.dateStr};對方:${B.male ? '男' : '女'},${bB.dateStr}`,
    body: `我四柱:${A.raw.slice(0, bA.noTime ? 3 : 4).join(' ')},日主${GAN[A.dm]}${WX[A.dmWx]}${D.STRENGTH[A.strength].label},喜用${A.xi.map(x => WX[x]).join('')}\n對方四柱:${B.raw.slice(0, bB.noTime ? 3 : 4).join(' ')},日主${GAN[B.dm]}${WX[B.dmWx]}${D.STRENGTH[B.strength].label},喜用${B.xi.map(x => WX[x]).join('')}\n總分:${R.total}\n${R.parts.map(p => `${p.name}(${p.sc == null ? '未計' : p.sc}):${p.vs.replace(/<[^>]+>/g, '')}。${p.text.replace(/<[^>]+>/g, '')}`).join('\n')}` });

  root.innerHTML = head + `<div class="out">
    <div class="answer"><div class="lead">${lead}</div><p>${vd}</p></div>
    <div class="mt-who">${who(A, 'me', 'me', '你')}${who(B, 'partner', 'pt', R.nB)}</div>
    <div class="panel"><div class="mt-top">${ring}${bars}</div></div>
    <h3 class="sec-t">逐項分析</h3><div class="grid2">${partsHtml}</div>
    <h3 class="sec-t">你哋嘅優勢</h3><div class="item mt-good"><h3>合拍嘅地方</h3>${goods.length ? `<ul class="mt-ul">${goods.map(p => `<li><b>${p.name}(${p.sc})</b>:${p.text.split('<br>')[0]}</li>`).join('')}</ul>` : '<p>冇一項特別高分,但都冇大問題;你哋嘅關係會係慢慢建立出嚟嘅。</p>'}</div>
    <h3 class="sec-t">磨擦點同處理方法</h3><div class="item mt-bad"><h3>要留意</h3>${bads.length ? `<ul class="mt-ul">${bads.map(p => `<li><b>${p.name}(${p.sc})</b>:${p.text.split('<br>').find(x => /剋|沖|刑|害|唔|衝突|拉扯/.test(x)) || p.text.split('<br>')[0]}<br><span class="good">點處理:</span>${p.fix || '多溝通、多體諒,唔好將差異當成問題。'}</li>`).join('')}</ul>` : '<p>冇明顯嘅命理磨擦點。不過再夾都會有日常小爭拗,記得及時處理。</p>'}</div>
    <h3 class="sec-t">畀你哋嘅建議</h3><div class="item"><ul class="mt-ul">${advice.map(a => `<li>${a}</li>`).join('')}</ul></div>
    <div class="row" id="mt-act"><button class="btn ghost small" type="button" onclick="F.openProfile('partner')">修改對方資料</button><button class="btn ghost small" type="button" onclick="F.openProfile('me')">修改我嘅資料</button></div>
    <p class="note">合盤只係參考,唔係判決。分數高唔保證一定幸福,分數低亦唔代表注定唔得;真正決定關係嘅,係你哋點樣對待對方。</p>
  </div>`;
  const ab = F.aiButton(aiTxt); ab.classList.add('small'); F.$('#mt-act', root).prepend(ab);
  const key = A.raw.join('') + B.raw.join('');
  if (F.store.get('match:last') !== key) {
    F.store.set('match:last', key);
    F.history.add({ method: '合盤', title: `${R.nB === '對方' ? '同對方' : '同' + R.nB} ${R.total} 分・${vt}`, summary: [lead, ...R.parts.map(p => `${p.name} ${p.sc == null ? '未計' : p.sc}:${p.vs.replace(/<[^>]+>/g, '')}`)].join('\n') });
  }
}

F.register({
  id: 'match', name: '合盤',
  desc: '你同對方嘅八字、紫微、星座配對分數',
  icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="18" cy="24" r="11" fill="none" stroke="#f2c879" stroke-width="3.2"/><circle cx="30" cy="24" r="11" fill="none" stroke="#ff8fa8" stroke-width="3.2"/><path d="M24 14.8a11 11 0 0 1 0 18.4" fill="none" stroke="#f2c879" stroke-width="3.2"/><circle cx="24" cy="8" r="1.6" fill="#b8abd6"/><circle cx="24" cy="40" r="1.6" fill="#b8abd6"/></svg>',
  render(el) { render(el); }
});
F.onProfile(() => { if (root) render(); });
})();
