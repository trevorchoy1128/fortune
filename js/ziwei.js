/* 問卜 · 紫微斗數模組。排盤用 iztro(MIT),解讀資料喺 js/ziwei-data.js。 */
(function(){
'use strict';
const D = window.ZIWEI_DATA;
const SHI = ['早子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥','晚子'];
const SHI_T = ['00–01','01–03','03–05','05–07','07–09','09–11','11–13','13–15','15–17','17–19','19–21','21–23','23–24'];
const POS = {寅:[4,1],卯:[3,1],辰:[2,1],巳:[1,1],午:[1,2],未:[1,3],申:[1,4],酉:[2,4],戌:[3,4],亥:[4,4],子:[4,3],丑:[4,2]};
const MU = {祿:'lu', 權:'quan', 科:'ke', 忌:'ji'};
const MU_ORDER = ['祿','權','科','忌'];
const SHOW_ADJ = ['紅鸞','天喜','天姚','咸池','孤辰','寡宿','天刑','華蓋'];
const TOUGH = ['擎羊','陀羅','火星','鈴星','地空','地劫'];
const esc = s => F.esc(s);
const pl = n => n.endsWith('宮') ? n : n + '宮';
const idxOfMin = mins => { const H = Math.floor(((mins % 1440) + 1440) % 1440 / 60); return H === 23 ? 12 : Math.floor((H + 1) / 2); };
const hm = mins => { mins = ((mins % 1440) + 1440) % 1440; return String(Math.floor(mins / 60)).padStart(2, '0') + ':' + String(mins % 60).padStart(2, '0'); };

let root = null, st = { ti: null, sel: null, chart: null, saved: new Set() };

/* ---------- 樣式 ---------- */
const CSS = `
#v-ziwei .zw-shi{display:flex;flex-wrap:wrap;gap:6px}
#v-ziwei .zw-shi .chip{min-height:38px;padding:4px 12px;font-size:15px;position:relative}
#v-ziwei .zw-shi .chip small{display:block;font-size:11px;margin:0;opacity:.65;line-height:1.1}
#v-ziwei .zw-shi .chip.me::after{content:'';position:absolute;top:4px;right:5px;width:6px;height:6px;border-radius:50%;background:var(--rose)}
#v-ziwei .zw-shi .chip.near{border-color:var(--rose)}
#v-ziwei .zw-warn{border-left:3px solid var(--rose);padding:10px 14px;background:#ff8fa812;border-radius:0 12px 12px 0;font-size:15px}
#v-ziwei .zw-wrap{overflow-x:auto;margin-top:18px;-webkit-overflow-scrolling:touch}
#v-ziwei .zw-board{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-auto-rows:minmax(132px,auto);gap:4px;min-width:340px;
  background:linear-gradient(#3a2f5c,#2a2147);padding:4px;border-radius:18px;border:1px solid var(--line)}
#v-ziwei .zw-cell{position:relative;display:flex;flex-direction:column;gap:3px;text-align:left;background:var(--panel);border:1px solid transparent;border-radius:12px;padding:8px 8px 6px;cursor:pointer;color:var(--ink);font:inherit;transition:background .15s,border-color .15s}
#v-ziwei .zw-cell:hover{background:#221a3a}
#v-ziwei .zw-cell.life{border-color:var(--gold);box-shadow:inset 0 0 0 1px #f2c87955}
#v-ziwei .zw-cell.spouse{border-color:var(--rose);box-shadow:inset 0 0 0 1px #ff8fa855}
#v-ziwei .zw-cell.sel{background:var(--panel2);outline:2px solid var(--gold);outline-offset:1px}
#v-ziwei .zw-cell.sel.spouse{outline-color:var(--rose)}
#v-ziwei .zw-ms{display:flex;flex-wrap:wrap;gap:2px 8px}
#v-ziwei .zw-ms span{font-family:var(--serif);font-size:17px;font-weight:700;color:var(--gold);white-space:nowrap;line-height:1.3}
#v-ziwei .zw-ms span.borrow{color:#8a7db0;font-weight:500;font-size:14px}
#v-ziwei .zw-ms small{font-family:var(--sans);font-size:11px;font-weight:400;color:var(--mute);margin-left:1px}
#v-ziwei .zw-ms small.b-hi{color:#ffe1a6}#v-ziwei .zw-ms small.b-lo{color:#d98a9a}
#v-ziwei .mu{display:inline-block;font-style:normal;font-family:var(--sans);font-size:11px;font-weight:500;line-height:16px;min-width:16px;text-align:center;border-radius:4px;margin-left:2px;color:#1a1226;vertical-align:2px}
#v-ziwei .mu.lu{background:#7fd6c2}#v-ziwei .mu.quan{background:#f2c879}#v-ziwei .mu.ke{background:#8fb8ff}#v-ziwei .mu.ji{background:#ff7a7a}
#v-ziwei .zw-mi{font-size:12px;line-height:1.45;color:var(--mute);display:flex;flex-wrap:wrap;gap:0 6px}
#v-ziwei .zw-mi .love{color:var(--rose)}#v-ziwei .zw-mi .bad{color:#c98c9b}#v-ziwei .zw-mi .good{color:#cfc4ec}
#v-ziwei .zw-foot{margin-top:auto;display:flex;align-items:flex-end;justify-content:space-between;gap:4px;padding-top:4px;border-top:1px dashed #3a2f5c}
#v-ziwei .zw-pn{font-family:var(--serif);font-weight:700;font-size:15px;color:var(--ink);white-space:nowrap}
#v-ziwei .zw-cell.life .zw-pn{color:var(--gold)}#v-ziwei .zw-cell.spouse .zw-pn{color:var(--rose)}
#v-ziwei .zw-gz{font-size:11px;color:var(--mute);text-align:right;line-height:1.25;white-space:nowrap}
#v-ziwei .zw-tags{position:absolute;top:5px;right:5px;display:flex;gap:2px;flex-direction:column;align-items:flex-end}
#v-ziwei .zw-tags i{font-style:normal;font-size:10px;line-height:15px;padding:0 4px;border-radius:4px;background:#ffffff14;color:var(--mute)}
#v-ziwei .zw-tags i.body{background:#b8abd6;color:#1a1226}
#v-ziwei .zw-tags i.dec{background:#3d3166;color:#ffe1a6}
#v-ziwei .zw-tags i.yr{background:#5c2a44;color:#ffc2cf}
#v-ziwei .zw-center{grid-row:2/4;grid-column:2/4;background:radial-gradient(circle at 50% 35%,#2b2150,#18122a 70%);border-radius:12px;padding:14px;display:flex;flex-direction:column;justify-content:center;gap:6px;text-align:center;position:relative;overflow:hidden}
#v-ziwei .zw-center::before{content:'';position:absolute;inset:10px;border:1px solid #f2c87933;border-radius:50%;pointer-events:none}
#v-ziwei .zw-center h3{color:var(--gold);font-size:22px}
#v-ziwei .zw-center .ln{font-size:13px;color:var(--mute);line-height:1.5}
#v-ziwei .zw-center .ln b{color:var(--ink);font-weight:500}
#v-ziwei .zw-center .big{font-family:var(--serif);font-size:15px;color:var(--ink)}
#v-ziwei .zw-legend{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:13px;color:var(--mute);margin-top:10px;align-items:center}
#v-ziwei .zw-legend .sw{display:inline-block;width:12px;height:12px;border-radius:3px;border:2px solid;vertical-align:-1px;margin-right:4px}
#v-ziwei .zw-dt{margin-top:18px;border-color:#f2c87966;scroll-margin-top:130px}
#v-ziwei .zw-dt.spouse{border-color:#ff8fa877}
#v-ziwei .zw-dt h4{font-family:var(--serif);font-size:19px;color:var(--gold);margin:0 0 6px;display:flex;flex-wrap:wrap;gap:6px;align-items:center}
#v-ziwei .zw-star{border-top:1px solid var(--line);padding-top:14px;margin-top:14px}
#v-ziwei .zw-star:first-of-type{border-top:0;margin-top:4px;padding-top:4px}
#v-ziwei .zw-dl{display:grid;gap:10px;margin:8px 0}
#v-ziwei .zw-dl div{background:var(--panel2);border-radius:12px;padding:10px 14px}
#v-ziwei .zw-dl b{display:block;font-size:14px;color:var(--rose);font-weight:500;margin-bottom:2px}
#v-ziwei .zw-sm{font-size:14px;color:var(--mute)}
#v-ziwei .zw-ul{margin:6px 0 0;padding-left:1.2em;display:grid;gap:4px}
#v-ziwei .zw-ul b{color:var(--ink)}
#v-ziwei .zw-borrow{background:#b8abd61a;border:1px dashed #b8abd6;border-radius:12px;padding:10px 14px;font-size:15px}
#v-ziwei .zw-tl{display:grid;gap:4px}
#v-ziwei .zw-yr{display:grid;grid-template-columns:5.2em minmax(0,1fr) 2.6em;gap:4px 12px;align-items:center;padding:10px 12px;border-radius:12px}
#v-ziwei .zw-yr.best{background:linear-gradient(90deg,#ff8fa81f,transparent);box-shadow:inset 3px 0 0 var(--rose)}
#v-ziwei .zw-yr .y{font-family:var(--serif);font-weight:700;color:var(--gold);line-height:1.2}
#v-ziwei .zw-yr .y small{display:block;font-family:var(--sans);font-weight:400;font-size:12px;color:var(--mute)}
#v-ziwei .zw-yr .tr{height:12px;background:var(--panel2);border-radius:6px;position:relative;overflow:hidden}
#v-ziwei .zw-yr .tr::after{content:'';position:absolute;left:50%;top:0;bottom:0;width:1px;background:#ffffff30}
#v-ziwei .zw-yr .tr i{display:block;height:100%;border-radius:6px;background:linear-gradient(90deg,#b8abd6,#f2c879)}
#v-ziwei .zw-yr.best .tr i{background:linear-gradient(90deg,#f2c879,#ff8fa8)}
#v-ziwei .zw-yr.low .tr i{background:linear-gradient(90deg,#6c5d93,#ff7a7a)}
#v-ziwei .zw-yr .sc{font-size:14px;text-align:right;color:var(--mute);font-variant-numeric:tabular-nums}
#v-ziwei .zw-yr .ex{grid-column:2/4;font-size:14px;color:var(--ink);line-height:1.55}
#v-ziwei .zw-yr .ex .st{color:var(--rose);font-weight:500}
#v-ziwei .zw-rs{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}
#v-ziwei .zw-rs span{font-size:12px;padding:0 8px;border-radius:999px;border:1px solid var(--line);color:var(--mute);line-height:20px}
#v-ziwei .zw-rs span.p{color:var(--teal);border-color:#7fd6c255}#v-ziwei .zw-rs span.n{color:var(--red);border-color:#ff7a7a55}
#v-ziwei .zw-kv{display:grid;grid-template-columns:auto minmax(0,1fr);gap:6px 12px;font-size:15px;margin:8px 0}
#v-ziwei .zw-kv dt{color:var(--mute)}#v-ziwei .zw-kv dd{margin:0}
@media(max-width:600px){
  #v-ziwei .zw-board{grid-auto-rows:minmax(118px,auto);gap:3px;padding:3px;border-radius:14px}
  #v-ziwei .zw-cell{padding:6px 5px 4px;border-radius:9px}
  #v-ziwei .zw-ms{gap:0 4px}
  #v-ziwei .zw-ms span{font-size:14.5px}
  #v-ziwei .zw-ms span.borrow{font-size:12px}
  #v-ziwei .zw-ms small{font-size:10px}
  #v-ziwei .mu{font-size:10px;line-height:14px;min-width:14px;margin-left:1px}
  #v-ziwei .zw-mi{font-size:10.5px;gap:0 4px;line-height:1.35}
  #v-ziwei .zw-pn{font-size:13px}
  #v-ziwei .zw-gz{font-size:10px}
  #v-ziwei .zw-tags{top:3px;right:3px}
  #v-ziwei .zw-tags i{font-size:9px;line-height:13px;padding:0 3px}
  #v-ziwei .zw-center{padding:10px 8px;gap:3px}
  #v-ziwei .zw-center h3{font-size:18px}
  #v-ziwei .zw-center .ln{font-size:11.5px;line-height:1.4}
  #v-ziwei .zw-center .big{font-size:13px}
  #v-ziwei .zw-yr{grid-template-columns:4.4em minmax(0,1fr) 2.2em;padding:10px 6px}
}`;

/* ---------- 小工具 ---------- */
const bClass = b => ({廟:'b-hi',旺:'b-hi',不:'b-lo',陷:'b-lo'}[b] || '');
const muBadge = m => m ? `<i class="mu ${MU[m]}" title="化${m}">${m}</i>` : '';
const starTxt = s => `${s.name}${s.brightness ? '(' + s.brightness + ')' : ''}${s.mutagen ? '化' + s.mutagen : ''}`;
function mainStars(a, i) {
  const p = a.palaces[i];
  if (p.majorStars.length) return { stars: p.majorStars, borrowed: false, from: i };
  const o = (i + 6) % 12;
  return { stars: a.palaces[o].majorStars, borrowed: true, from: o };
}
function starRead(name, k) {
  const S = D.stars[name]; if (!S) return '';
  if (typeof S[k] === 'string') return S[k];
  return S.gen.replace('{p}', (D.palaces[k] || {}).t || k);
}
const muRead = (m, k) => { const M = D.mutagen[m]; if (!M) return ''; return M[k] || M.other.replace('呢方面', `「${(D.palaces[k] || {}).t || k}」方面`); };
const fmtSc = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v);
const lovePart = (k) => k === '夫妻';
function allStars(p) { return [...p.majorStars, ...p.minorStars, ...p.adjectiveStars]; }
function starIndex(a) { const m = {}; a.palaces.forEach((p, i) => [...p.majorStars, ...p.minorStars].forEach(s => { m[s.name] = i; })); return m; }
const findPal = (a, name) => a.palaces.findIndex(p => p.name === name);

/* ---------- 感情時間線 ---------- */
const LOVE_W = { 紅鸞: 2, 天喜: 2, 天姚: 1, 咸池: 1, 貪狼: 1, 廉貞: 1 };
const LOVE_BAD = ['擎羊','陀羅','火星','鈴星','地空','地劫','孤辰','寡宿','天刑'];
function loveYear(a, y, sIdx) {
  const h = a.horoscope(`${y}-7-1`), Y = h.yearly, Dc = h.decadal;
  const sp = Y.palaceNames.indexOf('夫妻'), life = Y.palaceNames.indexOf('命宮');
  const P = a.palaces[sp];
  let sc = 0; const why = [];
  const add = (v, t) => { sc += v; why.push({ v, t }); };
  const names = allStars(P).map(s => s.name);
  for (const n in LOVE_W) if (names.includes(n)) add(LOVE_W[n], `${n}坐守`);
  for (const n of LOVE_BAD) if (names.includes(n)) add(-0.5, n);
  [...P.majorStars, ...P.minorStars].filter(s => s.mutagen === '忌').forEach(s => add(-1, `本命${s.name}忌`));
  (Y.stars[sp] || []).forEach(s => { if (s.type === 'flower') add(2, s.name); else if (s.name === '流羊' || s.name === '流陀') add(-1, s.name); });
  (Y.stars[life] || []).forEach(s => { if (s.type === 'flower') add(1, s.name + '入命'); });
  const VAL = { 祿: 2, 權: 1, 科: 1, 忌: -2 };
  Y.mutagen.forEach((star, j) => {
    const m = MU_ORDER[j], at = sIdx[star];
    if (at === sp) add(VAL[m], `流年${star}化${m}入夫妻`);
    else if (at === life) add(VAL[m], `流年${star}化${m}入命`);
  });
  if (Dc.palaceNames[sp] === '夫妻') add(1, '大限夫妻重疊');
  Dc.mutagen.forEach((star, j) => {
    const m = MU_ORDER[j];
    if (sIdx[star] === sp && (m === '祿' || m === '忌')) add(m === '祿' ? 1 : -1, `大限${star}化${m}入夫妻`);
  });
  (Dc.stars[sp] || []).forEach(s => { if (s.type === 'flower') add(1, s.name); });
  const ms = mainStars(a, sp);
  return { y, gz: Y.heavenlyStem + Y.earthlyBranch, age: h.age.nominalAge, sp, P, ms, sc, why };
}
function mood(sc) {
  if (sc >= 4) return '桃花同緣份都旺,感情有大進展嘅年';
  if (sc >= 2) return '有好機會,值得主動';
  if (sc >= 0.5) return '平穩向好,用心經營就得';
  if (sc > -1) return '平淡,重點喺維繫';
  if (sc > -2.5) return '有考驗,多啲溝通、少啲猜疑';
  return '感情壓力較大,唔好衝動做重大決定';
}

/* ---------- 主畫面 ---------- */
function draw() {
  if (!root) return;
  const b = F.birth('me');
  if (!b) {
    root.innerHTML = head() + F.needProfile('me', '紫微斗數');
    return;
  }
  const comp = b.timeIndex;
  const ti = st.ti == null ? comp : st.ti;
  let a;
  try { a = iztro.astro.bySolar(b.dateStr, ti, b.gender === '女' ? '女' : '男', true, 'zh-TW'); }
  catch (e) { console.error(e); root.innerHTML = head() + `<div class="panel">排盤出錯:${esc(e.message)}</div>`; return; }
  const now = new Date();
  const h = a.horoscope(now);
  const spouse = findPal(a, '夫妻'), life = findPal(a, '命宮');
  if (st.sel == null || st.chart !== b.dateStr + ti) st.sel = spouse;
  st.chart = b.dateStr + ti;
  const ctx = { a, b, ti, comp, h, spouse, life, now };
  ctx.sIdx = starIndex(a);
  ctx.body = a.palaces.findIndex(p => p.isBodyPalace);
  // 時間線起點:今個流年
  const Y0 = now.getFullYear();
  const startY = a.horoscope(`${Y0}-7-1`).yearly.earthlyBranch === h.yearly.earthlyBranch ? Y0 : Y0 - 1;
  ctx.years = [];
  for (let y = startY; y < startY + 10; y++) ctx.years.push(loveYear(a, y, ctx.sIdx));

  root.innerHTML = head() + controls(ctx) +
    `<div class="zw-wrap"><div class="zw-board" role="group" aria-label="紫微斗數命盤">${cells(ctx)}${center(ctx)}</div></div>` +
    `<div class="zw-legend"><span><span class="sw" style="border-color:var(--gold)"></span>命宮</span><span><span class="sw" style="border-color:var(--rose)"></span>夫妻宮</span>` +
    `<span>${muBadge('祿')} 化祿 ${muBadge('權')} 化權 ${muBadge('科')} 化科 ${muBadge('忌')} 化忌</span><span>撳任何一宮睇詳細解讀</span></div>` +
    `<div class="panel zw-dt" id="zw-dt"></div>` +
    `<div class="out" id="zw-out">${reading(ctx)}</div>`;
  st.ctx = ctx;
  detail();
  F.$$('.zw-cell', root).forEach(c => c.addEventListener('click', () => { st.sel = +c.dataset.i; detail(); F.$('#zw-dt', root).scrollIntoView({ behavior: 'smooth', block: 'start' }); }));
  F.$$('.zw-shi .chip', root).forEach(c => c.addEventListener('click', () => { st.ti = +c.dataset.t; draw(); }));
  const ed = F.$('#zw-edit', root); ed && ed.addEventListener('click', () => F.openProfile('me'));
  const out = F.$('#zw-out', root);
  const ai = F.aiButton(() => aiText(ctx));
  F.$('#zw-ai', out).appendChild(ai);
  // 紀錄(每個盤每次開頁存一次)
  const key = b.dateStr + '|' + ti + '|' + b.gender;
  if (!st.saved.has(key)) {
    st.saved.add(key);
    const sp = a.palaces[spouse], ms = mainStars(a, spouse);
    F.history.add({ method: '紫微斗數', title: `${b.p.name ? b.p.name + ' · ' : ''}${SHI[ti]}時命盤`,
      summary: `命宮:${a.palaces[life].majorStars.map(starTxt).join('、') || '空宮'}\n夫妻宮:${sp.majorStars.map(starTxt).join('、') || '空宮(借' + ms.stars.map(s => s.name).join('、') + ')'}\n${ctx.loveLead}\n感情好年:${ctx.bestYears.join('、') || '—'}` });
  }
}

function head() {
  return `<div class="head"><h2>紫微斗數</h2><p>用出生年月日時排出十二宮命盤,睇你嘅性格、感情模式同未來十年嘅感情起伏。紫微好重時辰,時辰唔同,成個盤都會變。</p></div>`;
}

function controls(ctx) {
  const { b, ti, comp } = ctx;
  let warn = '';
  const p = b.p;
  if (b.noTime) {
    warn = `<p class="zw-warn"><b>你未填出生時間。</b>紫微斗數極之依賴時辰:時辰唔同,命宮、夫妻宮甚至成個盤都會變。而家暫時用<b>${SHI[comp]}時</b>排盤,你可以喺下面逐個時辰撳嚟睇,揀「命宮性格」最似你嘅一個;或者問屋企人、睇出世紙確認時間。</p>`;
  } else {
    const mins = b.adjHour * 60 + b.adjMinute;
    let best = null;
    for (let hB = 1; hB < 24; hB += 2) {
      let d = Math.abs(mins - hB * 60); d = Math.min(d, 1440 - d);
      if (!best || d < best.d) best = { d, hB };
    }
    let solarNote = '';
    if (!p.solar) {
      const doy = Math.round((Date.UTC(b.y, b.m - 1, b.d) - Date.UTC(b.y, 0, 0)) / 864e5);
      const B = 2 * Math.PI * (doy - 81) / 364;
      const eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
      const corr = Math.round((b.city.lon - b.city.tz * 15) * 4 + eot);
      const sm = b.hour * 60 + b.minute + corr, si = idxOfMin(sm);
      solarNote = ` 另外,按${esc(b.city.name)}經度計,真太陽時大約係 <b>${hm(sm)}</b>(${corr >= 0 ? '+' : ''}${corr} 分鐘),即係<b>${SHI[si]}時</b>${si !== comp ? ',同鐘錶時間嘅時辰唔同' : ''}。想用真太陽時,可以喺「我的資料」剔選。`;
    }
    if (best && best.d <= 15) {
      const before = idxOfMin(best.hB * 60 - 1), after = idxOfMin(best.hB * 60);
      warn = `<p class="zw-warn"><b>你嘅出生時間 ${b.corr ? hm(mins) + '(真太陽時)' : esc(p.time)} ${best.d === 0 ? '正正喺時辰交界上' : '好近時辰交界'}</b>——${SHI[before]}時同${SHI[after]}時喺 ${String(best.hB).padStart(2, '0')}:00 交界${best.d ? ',你只差 ' + best.d + ' 分鐘' : ''}。醫院報時、鐘錶誤差都可能令時辰唔同,所以兩個盤都值得睇:撳下面粉紅框嘅時辰對比,睇邊個嘅命宮性格同感情模式更似你。${solarNote}</p>`;
      ctx.near = [before, after];
    } else if (solarNote && idxOfMin(b.hour * 60 + b.minute) !== comp) {
      warn = `<p class="zw-warn">${solarNote}</p>`;
    }
  }
  const chips = SHI.map((s, i) => `<button class="chip${i === comp ? ' me' : ''}${(ctx.near || []).includes(i) ? ' near' : ''}" type="button" data-t="${i}" aria-pressed="${i === ti}" title="${SHI_T[i]}">${s}時<small>${SHI_T[i]}</small></button>`).join('');
  return `<div class="panel stack">
    <div class="row" style="justify-content:space-between"><div><span class="tag">命主資料</span><div>${F.profileLine('me')}</div></div><button class="btn ghost small" id="zw-edit" type="button">修改資料</button></div>
    ${warn}
    <div class="field"><span>時辰(預設 = 按你出生時間計出嘅${SHI[comp]}時,紅點標示;可以撳其他時辰比較)</span><div class="zw-shi">${chips}</div></div>
    ${ti !== comp ? `<p class="note">而家睇緊 <b class="hl">${SHI[ti]}時</b> 嘅盤(唔係你資料計出嘅${SHI[comp]}時)。</p>` : ''}
  </div>`;
}

function cells(ctx) {
  const { a, h, spouse, life } = ctx;
  return a.palaces.map((p, i) => {
    const [r, c] = POS[p.earthlyBranch];
    const ms = mainStars(a, i);
    const major = ms.borrowed
      ? ms.stars.map(s => `<span class="borrow" title="借對宮">(${s.name})</span>`).join('')
      : ms.stars.map(s => `<span>${s.name}${s.brightness ? `<small class="${bClass(s.brightness)}">${s.brightness}</small>` : ''}${muBadge(s.mutagen)}</span>`).join('');
    const mi = p.minorStars.map(s => `<span class="${(D.minor[s.name] || {}).k === 'bad' ? 'bad' : 'good'}">${s.name}${muBadge(s.mutagen)}</span>`)
      .concat(p.adjectiveStars.filter(s => SHOW_ADJ.includes(s.name)).map(s => `<span class="${(D.minor[s.name] || {}).k === 'love' ? 'love' : 'bad'}">${s.name}</span>`)).join('');
    const tags = [p.isBodyPalace ? '<i class="body">身</i>' : '', i === h.decadal.index ? '<i class="dec">大限</i>' : '', i === h.yearly.index ? '<i class="yr">流年</i>' : ''].join('');
    const cls = ['zw-cell', i === life ? 'life' : '', i === spouse ? 'spouse' : '', i === st.sel ? 'sel' : ''].join(' ');
    return `<button type="button" class="${cls}" data-i="${i}" style="grid-row:${r};grid-column:${c}" aria-label="${pl(p.name)} ${p.heavenlyStem}${p.earthlyBranch}">
      <div class="zw-tags">${tags}</div>
      <div class="zw-ms">${major || '<span class="borrow">空宮</span>'}</div>
      <div class="zw-mi">${mi}</div>
      <div class="zw-foot"><span class="zw-pn">${pl(p.name)}</span><span class="zw-gz">${p.heavenlyStem}${p.earthlyBranch}<br>${p.decadal.range[0]}–${p.decadal.range[1]}</span></div>
    </button>`;
  }).join('');
}

function center(ctx) {
  const { a, b, ti, h } = ctx;
  const dp = a.palaces[h.decadal.index], yp = a.palaces[h.yearly.index];
  return `<div class="zw-center">
    <h3>${b.p.name ? esc(b.p.name) : '我嘅命盤'}</h3>
    <div class="ln">${a.gender === '女' ? '女' : '男'} · 屬${esc(a.zodiac)} · ${esc(a.sign)}</div>
    <div class="ln">陽曆 <b>${esc(a.solarDate)}</b> ${SHI[ti]}時</div>
    <div class="ln">農曆 <b>${esc(a.lunarDate)}</b></div>
    <div class="ln">${esc(a.chineseDate)}</div>
    <div class="big">${esc(a.fiveElementsClass)}</div>
    <div class="ln">命主 <b>${esc(a.soul)}</b> · 身主 <b>${esc(a.body)}</b></div>
    <div class="ln">今年虛歲 <b>${h.age.nominalAge}</b></div>
    <div class="ln">大限 <b>${dp.decadal.range.join('–')}</b> 歲(${pl(dp.name)})</div>
    <div class="ln">流年 <b>${h.yearly.heavenlyStem}${h.yearly.earthlyBranch}</b>(行${pl(yp.name)})</div>
  </div>`;
}

/* ---------- 宮位詳細 ---------- */
function starBlock(s, k, borrowed) {
  const S = D.stars[s.name]; if (!S) return '';
  let h = `<div class="zw-star"><h4>${borrowed ? '借' : ''}${s.name}${s.brightness ? `<span class="pill">${s.brightness}</span>` : ''}${!borrowed && s.mutagen ? muBadge(s.mutagen) : ''}<span class="pill">${S.kw}</span></h4>`;
  if (lovePart(k)) {
    h += `<div class="zw-dl"><div><b>你會吸引嘅對象</b>${S.夫妻.partner}</div><div><b>你點樣愛人</b>${S.夫妻.love}</div><div><b>要小心嘅位</b>${S.夫妻.pit}</div><div><b>建議</b>${S.夫妻.advice}</div></div>`;
  } else {
    h += `<p>${starRead(s.name, k)}</p>`;
  }
  if (s.brightness && D.bright[s.brightness]) h += `<p class="zw-sm">亮度・${D.bright[s.brightness].t}</p>`;
  if (!borrowed && s.mutagen) h += `<p class="zw-sm">${muBadge(s.mutagen)} ${D.mutagen[s.mutagen].d}${muRead(s.mutagen, k) ? ' 喺呢宮:' + muRead(s.mutagen, k) : ''}</p>`;
  return h + '</div>';
}
function minorList(p, k) {
  const list = [...p.minorStars, ...p.adjectiveStars].filter(s => D.minor[s.name]);
  if (!list.length) return '';
  const love = lovePart(k);
  return `<h4 style="margin-top:14px">輔星同雜曜</h4><ul class="zw-ul">` + list.map(s => {
    const M = D.minor[s.name];
    const txt = love && M.love ? M.love : M.d;
    const mu = s.mutagen ? ` ${muBadge(s.mutagen)} <span class="zw-sm">${muRead(s.mutagen, k)}</span>` : '';
    return `<li><b>${s.name}</b>:${txt}${mu}</li>`;
  }).join('') + '</ul>';
}
function detail() {
  const ctx = st.ctx; if (!ctx) return;
  const { a, h } = ctx, i = st.sel, p = a.palaces[i], k = p.name;
  const ms = mainStars(a, i);
  const el = F.$('#zw-dt', root);
  el.classList.toggle('spouse', k === '夫妻');
  let x = `<div class="row" style="justify-content:space-between;align-items:baseline"><h3 style="color:${k === '夫妻' ? 'var(--rose)' : 'var(--gold)'}">${pl(k)} <span class="note">${p.heavenlyStem}${p.earthlyBranch}宮 · 大限 ${p.decadal.range.join('–')} 歲</span></h3>`;
  x += `<div class="row" style="gap:6px">${p.isBodyPalace ? '<span class="pill">身宮</span>' : ''}${i === h.decadal.index ? '<span class="pill">而家行緊嘅大限</span>' : ''}${i === h.yearly.index ? '<span class="pill">今年流年命宮</span>' : ''}</div></div>`;
  x += `<p class="note">${D.palaces[k].d}</p>`;
  if (p.isBodyPalace) x += `<p class="zw-sm">身宮落喺呢度:身宮代表後天努力同中年之後嘅重心,所以「${D.palaces[k].t}」會係你人生越嚟越重視嘅範疇。</p>`;
  if (ms.borrowed) x += `<p class="zw-borrow">${D.empty.replace('{opp}', pl(a.palaces[ms.from].name) + '(' + (ms.stars.map(s => s.name).join('、') || '都係空宮') + ')')}</p>`;
  if (!ms.stars.length) x += `<p>本宮同對宮都冇主星,主要睇輔星同四化。</p>`;
  x += ms.stars.map(s => starBlock(s, k, ms.borrowed)).join('');
  x += minorList(p, k);
  el.innerHTML = x;
  F.$$('.zw-cell', root).forEach(c => c.classList.toggle('sel', +c.dataset.i === i));
}

/* ---------- 解讀 ---------- */
function reading(ctx) {
  const { a, h, spouse, life } = ctx;
  const sp = a.palaces[spouse], lp = a.palaces[life];
  const sms = mainStars(a, spouse), lms = mainStars(a, life);
  // 一句答案
  const first = sms.stars[0];
  let lead = first && D.stars[first.name] ? D.stars[first.name].loveLine : '你嘅夫妻宮主星唔明顯,感情模式要睇輔星同四化,通常要靠後天經營先定型。';
  const extra = [];
  if (sms.borrowed) extra.push(`你嘅夫妻宮係空宮,借對宮${pl(a.palaces[sms.from].name)}嘅${sms.stars.map(s => s.name).join('、')}嚟睇,感情模式比較受環境同對象影響,可塑性大。`);
  if (sms.stars[1] && D.stars[sms.stars[1].name]) extra.push(`同宮仲有${sms.stars[1].name}:${D.stars[sms.stars[1].name].loveLine}`);
  const spMu = [...sp.majorStars, ...sp.minorStars].filter(s => s.mutagen);
  spMu.forEach(s => extra.push(`${s.name}化${s.mutagen}入夫妻宮:${D.mutagen[s.mutagen].夫妻}`));
  const flower = allStars(sp).filter(s => D.minor[s.name] && D.minor[s.name].k === 'love').map(s => s.name);
  if (flower.length) extra.push(`夫妻宮有${flower.join('、')},桃花星直接坐守,異性緣同感情機會都多。`);
  const cold = allStars(sp).filter(s => ['孤辰','寡宿','天刑','地空','地劫'].includes(s.name)).map(s => s.name);
  if (cold.length) extra.push(`同時有${cold.join('、')},感情上容易有孤單感或者落差,要主動經營。`);
  ctx.loveLead = lead;
  const best = ctx.years.filter(y => y.sc >= 1).sort((p, q) => q.sc - p.sc || p.y - q.y).slice(0, 3).sort((p, q) => p.y - q.y);
  ctx.bestYears = best.map(y => y.y + '年');
  if (best.length) extra.push(`未來十年感情最旺嘅年份:<b class="hl">${ctx.bestYears.join('、')}</b>(詳見下面時間線)。`);

  let o = `<div class="answer"><p class="lead">${lead}</p>${extra.map(t => `<p>${t}</p>`).join('')}</div>`;

  // 命宮
  o += `<h3 class="sec-t">命宮・你係個點嘅人</h3><div class="item">`;
  if (lms.borrowed) o += `<p class="zw-borrow">${D.empty.replace('{opp}', pl(a.palaces[lms.from].name) + '(' + lms.stars.map(s => s.name).join('、') + ')')}</p>`;
  lms.stars.forEach(s => {
    const S = D.stars[s.name]; if (!S) return;
    o += `<h4 style="font-family:var(--serif);color:var(--gold);font-size:19px;margin:10px 0 4px">${lms.borrowed ? '借' : ''}${s.name}${s.brightness ? '・' + s.brightness : ''}${!lms.borrowed ? muBadge(s.mutagen) : ''} <span class="pill">${S.kw}</span></h4><p>${S.core}</p><p>${S.命宮}</p>`;
    if (s.brightness && D.bright[s.brightness]) o += `<p class="zw-sm">亮度・${D.bright[s.brightness].t}</p>`;
    if (!lms.borrowed && s.mutagen) o += `<p class="zw-sm">${muBadge(s.mutagen)} ${D.mutagen[s.mutagen].命宮}</p>`;
  });
  const lmi = [...lp.minorStars, ...lp.adjectiveStars].filter(s => D.minor[s.name] && (D.minor[s.name].k !== 'mid' || ['華蓋'].includes(s.name)));
  if (lmi.length) o += `<p class="zw-sm">命宮輔星:${lmi.map(s => `<b>${s.name}</b>${s.mutagen ? '化' + s.mutagen : ''}(${D.minor[s.name].d.replace(/。$/, '')})`).join(';')}。</p>`;
  const bp = a.palaces[ctx.body];
  o += `<p class="zw-sm">身宮喺<b>${pl(bp.name)}</b>${bp.name === '命宮' ? '(命身同宮:先天性格同後天發展一致,好專注、亦好固執)' : `:中年之後你會越嚟越重視「${D.palaces[bp.name].t}」`}。命主${esc(a.soul)}、身主${esc(a.body)}。</p></div>`;

  // 夫妻宮
  o += `<h3 class="sec-t" style="color:var(--rose)">夫妻宮・感情深入分析</h3><div class="item" style="border-color:#ff8fa866">`;
  o += `<p class="note">夫妻宮喺${sp.heavenlyStem}${sp.earthlyBranch}宮,${sp.majorStars.length ? '主星 ' + sp.majorStars.map(starTxt).join('、') : '冇主星'}${sp.minorStars.length ? ';輔星 ' + sp.minorStars.map(s => s.name + (s.mutagen ? '化' + s.mutagen : '')).join('、') : ''}。</p>`;
  if (sms.borrowed) o += `<p class="zw-borrow">${D.empty.replace('{opp}', pl(a.palaces[sms.from].name) + '(' + sms.stars.map(s => s.name).join('、') + ')')}</p>`;
  sms.stars.forEach(s => { o += starBlock(s, '夫妻', sms.borrowed); });
  o += minorList(sp, '夫妻');
  // 福德(感情心態)+ 對宮官祿
  const fd = findPal(a, '福德'), fms = mainStars(a, fd);
  if (fms.stars[0]) o += `<p class="zw-sm" style="margin-top:12px"><b>感情心態(福德宮 ${fms.stars.map(s => s.name).join('、')}${fms.borrowed ? ',借對宮' : ''}):</b>${starRead(fms.stars[0].name, '福德')}</p>`;
  const gl = findPal(a, '官祿');
  o += `<p class="zw-sm"><b>夫妻宮嘅對宮係官祿宮</b>:事業同感情係一條蹺蹺板,${mainStars(a, gl).stars.map(s => s.name).join('、') || '空宮'}喺官祿,代表工作節奏會直接影響你嘅感情狀態——太忙嘅年份,記得留返時間畀另一半。</p></div>`;

  // 官祿、財帛
  const cb = findPal(a, '財帛');
  const short = (idx, k) => { const m = mainStars(a, idx); return m.stars.map(s => `<p><b>${m.borrowed ? '借' : ''}${s.name}${s.brightness ? '・' + s.brightness : ''}</b>${!m.borrowed ? muBadge(s.mutagen) : ''}:${starRead(s.name, k)}${!m.borrowed && s.mutagen ? ' ' + D.mutagen[s.mutagen][k] : ''}</p>`).join('') || '<p>空宮,睇輔星。</p>'; };
  o += `<h3 class="sec-t">事業同錢財</h3><div class="grid2"><div class="item"><h3>官祿宮</h3>${short(gl, '官祿')}</div><div class="item"><h3>財帛宮</h3>${short(cb, '財帛')}</div></div>`;

  // 大限、流年
  o += `<h3 class="sec-t">而家行緊嘅運</h3><div class="grid2">${decadalBox(ctx)}${yearlyBox(ctx)}</div>`;

  // 時間線
  o += `<h3 class="sec-t" style="color:var(--rose)">未來十年感情時間線</h3><div class="item"><p class="note">每年睇「流年夫妻宮」:有冇桃花星(紅鸞、天喜、天姚、咸池、貪狼、廉貞、流年鸞喜)、流年四化落點(化祿 +2、化權/化科 +1、化忌 −2,落流年夫妻或者流年命宮先計)、本命化忌、煞星,同埋大限有冇引動。分數越高,代表嗰年感情事越多、機會越大。</p><div class="zw-tl">`;
  const top = new Set(best.map(y => y.y));
  ctx.years.forEach(y => {
    const pct = Math.max(6, Math.min(100, 50 + y.sc * 8));
    const rs = y.why.slice().sort((p, q) => Math.abs(q.v) - Math.abs(p.v)).slice(0, 5).map(w => `<span class="${w.v > 0 ? 'p' : 'n'}">${w.t} ${w.v > 0 ? '+' : '−'}${Math.abs(w.v)}</span>`).join('');
    const stars = y.ms.stars.map(s => s.name).join('、') || '空宮';
    o += `<div class="zw-yr${top.has(y.y) ? ' best' : ''}${y.sc <= -2 ? ' low' : ''}"><div class="y">${y.y}<small>${y.gz}・${y.age}歲</small></div><div class="tr" role="img" aria-label="感情分 ${y.sc}"><i style="width:${pct}%"></i></div><div class="sc">${fmtSc(y.sc)}</div>
      <div class="ex">${top.has(y.y) ? '<span class="st">★ 好年:</span>' : ''}${mood(y.sc)}。流年夫妻宮行到本命${pl(y.P.name)}(${y.ms.borrowed ? '借' : ''}${stars})。<div class="zw-rs">${rs}</div></div></div>`;
  });
  o += `</div><p class="note" style="margin-top:10px">誠實講:呢個係簡化咗嘅計分規則,只睇幾個傳統上同感情最有關嘅訊號,真正嘅紫微推算仲會睇三方四正、宮干自化、小限、流月等等。當佢係「邊幾年值得多啲留意感情」嘅參考,唔好當預言。</p></div>`;

  o += `<div class="item stack"><h3>想再深入?</h3><p class="note">撳下面個掣,會複製晒成個命盤(十二宮所有星曜、大限、流年同感情時間線),你可以貼去任何 AI 問更具體嘅問題,例如「我同而家呢個對象啱唔啱」。</p><div class="row" id="zw-ai"></div></div>`;
  return o;
}

function decadalBox(ctx) {
  const { a, h, sIdx } = ctx;
  const Dc = h.decadal, dp = a.palaces[Dc.index], ms = mainStars(a, Dc.index);
  let o = `<div class="item"><h3>大限 ${dp.decadal.range.join('–')} 歲</h3><p>呢十年嘅大限命宮行到本命<b>${pl(dp.name)}</b>(${dp.heavenlyStem}${dp.earthlyBranch}),重心偏向「${D.palaces[dp.name].t}」。`;
  if (ms.stars.length) o += `主星${ms.borrowed ? '(借對宮)' : ''}係${ms.stars.map(s => s.name).join('、')},你會更加活出${ms.stars.map(s => `「${D.stars[s.name] ? D.stars[s.name].kw : s.name}」`).join('同')}嘅一面。`;
  o += `</p><ul class="zw-ul">`;
  Dc.mutagen.forEach((star, j) => {
    const m = MU_ORDER[j], at = sIdx[star];
    if (at == null) return;
    const k = a.palaces[at].name;
    o += `<li>${muBadge(m)} 大限${star}化${m}入<b>${pl(k)}</b>:${muRead(m, k)}</li>`;
  });
  o += '</ul>';
  const dsp = Dc.palaceNames.indexOf('夫妻'), dms = mainStars(a, dsp);
  if (dms.stars[0] && D.stars[dms.stars[0].name]) o += `<p style="margin-top:8px"><b class="hl">呢十年嘅感情:</b>大限夫妻宮喺本命${pl(a.palaces[dsp].name)}(${dms.borrowed ? '借' : ''}${dms.stars.map(s => s.name).join('、')})。${D.stars[dms.stars[0].name].loveLine}</p>`;
  return o + '</div>';
}
function yearlyBox(ctx) {
  const { a, h, sIdx } = ctx;
  const Y = h.yearly, yp = a.palaces[Y.index], ms = mainStars(a, Y.index);
  let o = `<div class="item"><h3>流年 ${Y.heavenlyStem}${Y.earthlyBranch}年</h3><p>今年流年命宮行到本命<b>${pl(yp.name)}</b>,今年特別多「${D.palaces[yp.name].t}」嘅事。`;
  if (ms.stars.length) o += `主星${ms.borrowed ? '(借對宮)' : ''}${ms.stars.map(s => s.name).join('、')}:${starRead(ms.stars[0].name, yp.name)}`;
  o += `</p><ul class="zw-ul">`;
  Y.mutagen.forEach((star, j) => {
    const m = MU_ORDER[j], at = sIdx[star];
    if (at == null) return;
    const k = a.palaces[at].name, role = Y.palaceNames[at];
    o += `<li>${muBadge(m)} 流年${star}化${m}入本命<b>${pl(k)}</b>(流年${pl(role)}):${muRead(m, role)}</li>`;
  });
  o += '</ul>';
  const ly = ctx.years[0];
  if (ly) {
    const ysp = a.palaces[ly.sp];
    const fl = (Y.stars[ly.sp] || []).filter(s => s.type === 'flower').map(s => s.name);
    o += `<p style="margin-top:8px"><b class="hl">今年感情:</b>流年夫妻宮喺本命${pl(ysp.name)}(${ly.ms.borrowed ? '借' : ''}${ly.ms.stars.map(s => s.name).join('、') || '空宮'})${fl.length ? ',有' + fl.join('、') + '飛入' : ''}。感情分 ${fmtSc(ly.sc)}:${mood(ly.sc)}。</p>`;
  }
  return o + '</div>';
}

/* ---------- 複製去問 AI ---------- */
function aiText(ctx) {
  const { a, b, ti, h } = ctx;
  const lines = [];
  lines.push(`性別:${a.gender};陽曆:${a.solarDate} ${SHI[ti]}時(${SHI_T[ti]});農曆:${a.lunarDate};八字:${a.chineseDate}`);
  lines.push(`五行局:${a.fiveElementsClass};命主:${a.soul};身主:${a.body};生肖:${a.zodiac}`);
  if (b.noTime) lines.push('注意:出生時間不詳,呢個時辰係假設。');
  lines.push('', '【十二宮】');
  a.palaces.forEach(p => {
    const mi = p.minorStars.map(s => s.name + (s.mutagen ? '化' + s.mutagen : '')).join('、');
    const adj = p.adjectiveStars.map(s => s.name).join('、');
    lines.push(`${pl(p.name)}(${p.heavenlyStem}${p.earthlyBranch}${p.isBodyPalace ? ',身宮' : ''},大限${p.decadal.range.join('-')}):主星 ${p.majorStars.map(starTxt).join('、') || '空宮'};輔星 ${mi || '無'};雜曜 ${adj || '無'}`);
  });
  const Dc = h.decadal, Y = h.yearly;
  lines.push('', `【而家】虛歲${h.age.nominalAge};大限命宮喺本命${pl(a.palaces[Dc.index].name)}(${a.palaces[Dc.index].decadal.range.join('-')}歲),大限四化:${Dc.mutagen.map((s, j) => s + '化' + MU_ORDER[j]).join('、')}`);
  lines.push(`流年${Y.heavenlyStem}${Y.earthlyBranch}:流年命宮喺本命${pl(a.palaces[Y.index].name)},流年四化:${Y.mutagen.map((s, j) => s + '化' + MU_ORDER[j]).join('、')}`);
  lines.push('', '【簡化感情分(每年流年夫妻宮)】');
  ctx.years.forEach(y => lines.push(`${y.y}(${y.gz},${y.age}歲):${y.sc > 0 ? '+' : ''}${y.sc}|流年夫妻喺本命${pl(y.P.name)}|${y.why.map(w => w.t).join('、') || '無特別訊號'}`));
  return F.aiPrompt({ method: '紫微斗數', question: '', context: '重點想了解感情:我會吸引咩類型嘅人、我喺感情入面嘅模式同盲點、未來幾年邊段時間感情機會最好。',
    body: lines.join('\n') });
}

/* ---------- 登記 ---------- */
F.register({
  id: 'ziwei',
  name: '紫微斗數',
  desc: '十二宮命盤:性格、夫妻宮、十年感情時間線',
  icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="4" y="4" width="40" height="40" rx="6" fill="#1c1630" stroke="#b8abd6" stroke-width="1.5"/><path d="M14 4v40M24 4v10M24 34v10M34 4v40M4 14h40M4 34h40M4 24h10M34 24h10" stroke="#b8abd6" stroke-opacity=".55" stroke-width="1.2"/><rect x="14" y="14" width="20" height="20" fill="#251d3e"/><path d="M24 15.5l2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6-4.5-4.2 6.1-.7z" fill="#f2c879"/><circle cx="9" cy="9" r="2" fill="#ff8fa8"/><circle cx="39" cy="39" r="1.6" fill="#f2c879"/></svg>',
  render(el) {
    root = el;
    if (!document.getElementById('zw-css')) { const s = document.createElement('style'); s.id = 'zw-css'; s.textContent = CSS; document.head.appendChild(s); }
    draw();
  }
});
F.onProfile(who => { if (who === 'me' && root) { st.ti = null; st.sel = null; draw(); } });
})();
