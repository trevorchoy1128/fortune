/* 問卜 · 西洋星盤(本命盤)
   用 astronomy-engine 計行星黃經，自己計上升同天頂，整宮制(Whole Sign)。解讀內容喺 astro-data.js。 */
(function(){
'use strict';
const D = window.ASTRO_DATA;
const D2R = Math.PI / 180, EPS = 23.4393;
const norm = x => ((x % 360) + 360) % 360;
const EL_COL = { '火':'#ff7a7a', '土':'#f2c879', '風':'#b8abd6', '水':'#7fd6c2' };
const P_CHAR = { sun:'日', moon:'月', mercury:'水', venus:'金', mars:'火', jupiter:'木', saturn:'土', uranus:'天', neptune:'海', pluto:'冥' };
const P_COL = { sun:'#f2c879', moon:'#e8e2ff', mercury:'#b8abd6', venus:'#ff8fa8', mars:'#ff7a7a', jupiter:'#f2c879', saturn:'#c9b98f', uranus:'#7fd6c2', neptune:'#8fb8ff', pluto:'#d38fff' };
const LOVE_SHORT = ['一見鍾情、愛得直接熱烈','慢熱長情、重實際同感官','要傾得埋先有感覺、需要新鮮感','要有安全感先投入、愛得好照顧','愛得轟烈大方、需要被欣賞','用細心同照顧去愛、對愛要求高','重浪漫同平等、怕衝突','要就全部、愛得深又專一','要自由、要一齊冒險','慢熱認真、為將來打算','先做朋友、需要空間同心靈共鳴','浪漫理想化、願意為愛付出'];
const EL_TIP = {
  '火':'你嘅愛需要熱度：主動表達好好，但記得俾對方時間回應，唔好因為一時冷咗就放棄。',
  '土':'你嘅愛需要時間：慢慢嚟冇問題，但要偶然講出口，唔好淨係用行動等對方自己明。',
  '風':'你嘅愛需要交流：將感受講出嚟，唔好淨係傾道理；揀一個可以同你傾到天光嘅人。',
  '水':'你嘅愛需要深度：先照顧好自己嘅情緒，唔好將對方理想化，亦唔好用沉默試探。'
};
const MARS_TIP = {
  '火':'吵交時你會即刻爆，講完就算；提醒自己：對方未必咁快消化。',
  '土':'吵交時你會收埋、硬頸；嘗試早啲講出不滿，唔好儲到爆煲。',
  '風':'吵交時你會講道理、講到贏；記得對方要嘅可能係被理解，唔係被說服。',
  '水':'吵交時你會冷戰或者翻舊賬；嘗試講「我覺得⋯⋯」而唔係「你成日⋯⋯」。'
};

/* ---------- 計算 ---------- */
function ascMc(date, lon, lat) {
  const gst = Astronomy.SiderealTime(date);
  const ramc = norm(gst * 15 + lon) * D2R, e = EPS * D2R, phi = lat * D2R;
  const asc = norm(Math.atan2(Math.cos(ramc), -(Math.sin(ramc) * Math.cos(e) + Math.tan(phi) * Math.sin(e))) / D2R);
  const mc = norm(Math.atan2(Math.sin(ramc), Math.cos(ramc) * Math.cos(e)) / D2R);
  return { asc, mc };
}
function lonOf(id, body, date) {
  if (id === 'moon') return norm(Astronomy.EclipticGeoMoon(date).lon);
  return norm(Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body[body], date, true)).elon);
}
function compute(b) {
  const noTime = b.noTime;
  const hh = noTime ? 12 : b.hour, mm = noTime ? 0 : b.minute;
  const date = new Date(Date.UTC(b.y, b.m - 1, b.d, hh, mm) - b.city.tz * 3600e3);
  const next = new Date(date.getTime() + 864e5);
  const pl = D.PLANETS.map(P => {
    const lon = lonOf(P.id, P.body, date);
    const lon2 = lonOf(P.id, P.body, next);
    let dl = lon2 - lon; if (dl > 180) dl -= 360; if (dl < -180) dl += 360;
    return { ...P, lon, sign: Math.floor(lon / 30), deg: lon % 30, retro: dl < 0 };
  });
  let am = null;
  if (!noTime) am = ascMc(date, b.city.lon, b.city.lat);
  const ascSign = am ? Math.floor(am.asc / 30) : null;
  pl.forEach(p => { p.house = am ? ((p.sign - ascSign + 12) % 12) + 1 : null; });
  const asp = [];
  for (let i = 0; i < pl.length; i++) for (let j = i + 1; j < pl.length; j++) {
    const A = pl[i], B = pl[j];
    if (noTime && (A.id === 'moon' || B.id === 'moon')) continue;
    if (A.gen && B.gen) continue;
    let d = Math.abs(A.lon - B.lon); if (d > 180) d = 360 - d;
    const orb = (A.id === 'sun' || A.id === 'moon' || B.id === 'sun' || B.id === 'moon') ? 8 : 6;
    for (const T of D.ASPECTS) if (Math.abs(d - T.a) <= orb) { asp.push({ A, B, T, orb: Math.abs(d - T.a) }); break; }
  }
  asp.sort((x, y) => x.orb - y.orb);
  return { date, noTime, pl, am, ascSign, asp };
}
const fmtDeg = d => `${Math.floor(d)}°${String(Math.floor((d % 1) * 60)).padStart(2, '0')}′`;
const S = i => D.SIGNS[i];
const P = (c, id) => c.pl.find(p => p.id === id);

/* ---------- 星盤圖 ---------- */
function wheel(c, W) {
  W = Math.max(280, Math.min(640, W));
  const cx = W / 2, cy = W / 2, R0 = W / 2 - 6, R1 = R0 * 0.82, R2 = R0 * 0.73, RP = R0 * 0.6, R3 = R0 * 0.44;
  const base = c.am ? c.am.asc : 0;
  const ang = lon => (norm(lon - base) + 180) * D2R;
  const pt = (lon, r) => [cx + r * Math.cos(ang(lon)), cy - r * Math.sin(ang(lon))];
  const f = n => n.toFixed(1);
  let s = `<svg viewBox="0 0 ${W} ${W}" width="${W}" height="${W}" role="img" aria-label="本命星盤圖" font-family="Noto Sans TC,sans-serif">
  <defs><radialGradient id="as-bg" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#241b3d"/><stop offset="1" stop-color="#140f22"/></radialGradient></defs>
  <circle cx="${cx}" cy="${cy}" r="${R0}" fill="url(#as-bg)" stroke="#f2c879" stroke-width="1.5"/>
  <circle cx="${cx}" cy="${cy}" r="${R1}" fill="none" stroke="#f2c879" stroke-opacity=".6"/>
  <circle cx="${cx}" cy="${cy}" r="${R2}" fill="none" stroke="#3a2f5c"/>
  <circle cx="${cx}" cy="${cy}" r="${R3}" fill="#120e1c" stroke="#3a2f5c"/>`;
  const fs = Math.max(10, W / 34);
  for (let i = 0; i < 12; i++) {
    const a0 = i * 30, sg = S(i), col = EL_COL[sg.el];
    const [x0, y0] = pt(a0, R1), [x1, y1] = pt(a0, R0);
    s += `<line x1="${f(x0)}" y1="${f(y0)}" x2="${f(x1)}" y2="${f(y1)}" stroke="#f2c879" stroke-opacity=".5"/>`;
    // 扇形底色
    const [p1x, p1y] = pt(a0, R0), [p2x, p2y] = pt(a0 + 30, R0), [p3x, p3y] = pt(a0 + 30, R1), [p4x, p4y] = pt(a0, R1);
    s += `<path d="M${f(p1x)} ${f(p1y)} A${R0} ${R0} 0 0 0 ${f(p2x)} ${f(p2y)} L${f(p3x)} ${f(p3y)} A${R1} ${R1} 0 0 1 ${f(p4x)} ${f(p4y)}Z" fill="${col}" fill-opacity="${i % 2 ? .07 : .13}"/>`;
    const [gx, gy] = pt(a0 + 15, (R0 + R1) / 2);
    s += `<text x="${f(gx)}" y="${f(gy)}" text-anchor="middle" dominant-baseline="central" font-family="Noto Serif TC,serif" font-size="${f(fs)}" fill="${col}">${sg.s}</text>`;
    for (let k = 5; k < 30; k += 5) { const [tx0, ty0] = pt(a0 + k, R1), [tx1, ty1] = pt(a0 + k, R1 + (k % 10 ? 3 : 5)); s += `<line x1="${f(tx0)}" y1="${f(ty0)}" x2="${f(tx1)}" y2="${f(ty1)}" stroke="#f2c879" stroke-opacity=".4"/>`; }
  }
  // 宮位(整宮制)
  if (c.am) {
    for (let h = 0; h < 12; h++) {
      const a0 = (c.ascSign + h) * 30;
      const [x0, y0] = pt(a0, R3), [x1, y1] = pt(a0, R1);
      s += `<line x1="${f(x0)}" y1="${f(y0)}" x2="${f(x1)}" y2="${f(y1)}" stroke="#3a2f5c"/>`;
      const [nx, ny] = pt(a0 + 15, (R1 + R2) / 2);
      s += `<text x="${f(nx)}" y="${f(ny)}" text-anchor="middle" dominant-baseline="central" font-size="${f(fs * 0.72)}" fill="${h === 6 ? '#ff8fa8' : '#7f72a3'}">${h + 1}</text>`;
    }
    const axis = (lon, lab, col) => {
      const [x0, y0] = pt(lon, R3), [x1, y1] = pt(lon, R0 + 2), [x2, y2] = pt(lon + 180, R3), [x3, y3] = pt(lon + 180, R1);
      const [lx, ly] = pt(lon, R3 - fs * 1.4);
      return `<line x1="${f(x0)}" y1="${f(y0)}" x2="${f(x1)}" y2="${f(y1)}" stroke="${col}" stroke-width="2"/><line x1="${f(x2)}" y1="${f(y2)}" x2="${f(x3)}" y2="${f(y3)}" stroke="${col}" stroke-width="1" stroke-dasharray="3 3"/>
      <g transform="translate(${f(lx)} ${f(ly)})"><rect x="${f(-fs * 1.1)}" y="${f(-fs * 0.65)}" width="${f(fs * 2.2)}" height="${f(fs * 1.3)}" rx="4" fill="#120e1c" stroke="${col}"/><text text-anchor="middle" dominant-baseline="central" font-size="${f(fs * 0.8)}" fill="${col}">${lab}</text></g>`;
    };
    s += axis(c.am.mc, '天頂', '#7fd6c2') + axis(c.am.asc, '上升', '#ff8fa8');
  }
  // 相位線
  c.asp.forEach(a => {
    const [x0, y0] = pt(a.A.lon, R3), [x1, y1] = pt(a.B.lon, R3);
    if (a.T.a === 0) return;
    s += `<line x1="${f(x0)}" y1="${f(y0)}" x2="${f(x1)}" y2="${f(y1)}" stroke="${a.T.col}" stroke-opacity="${Math.max(.35, 1 - a.orb / 8).toFixed(2)}" stroke-width="${a.A.id === 'venus' || a.B.id === 'venus' ? 2 : 1.2}"${a.T.k === 't' ? ' stroke-dasharray="5 3"' : ''}/>`;
  });
  // 行星：避免重疊
  const items = c.pl.map(p => ({ p, a: norm(p.lon - base) }));
  items.sort((x, y) => x.a - y.a);
  const gsz = fs * 1.25, minSep = (gsz * 1.15 / RP) / D2R;
  items.forEach(it => it.d = it.a);
  for (let iter = 0; iter < 80; iter++) {
    let moved = false;
    for (let i = 0; i < items.length; i++) {
      const A = items[i], B = items[(i + 1) % items.length];
      let gap = norm(B.d - A.d); if (items.length === 1) break;
      if (gap < minSep) { const push = (minSep - gap) / 2 + 0.01; A.d -= push; B.d += push; moved = true; }
    }
    if (!moved) break;
  }
  items.forEach(it => {
    const p = it.p, lonD = it.d + base;
    const [tx0, ty0] = pt(p.lon, R2), [tx1, ty1] = pt(p.lon, R2 - 6);
    const [gx, gy] = pt(lonD, RP);
    const [lx0, ly0] = pt(p.lon, R2 - 6), [lx1, ly1] = pt(lonD, RP + gsz * 0.62);
    const [dx, dy] = pt(p.lon, R3);
    s += `<line x1="${f(tx0)}" y1="${f(ty0)}" x2="${f(tx1)}" y2="${f(ty1)}" stroke="${P_COL[p.id]}" stroke-width="2"/>
    <line x1="${f(lx0)}" y1="${f(ly0)}" x2="${f(lx1)}" y2="${f(ly1)}" stroke="${P_COL[p.id]}" stroke-opacity=".35"/>
    <circle cx="${f(dx)}" cy="${f(dy)}" r="2.2" fill="${P_COL[p.id]}"/>
    <g transform="translate(${f(gx)} ${f(gy)})"><circle r="${f(gsz * 0.62)}" fill="#1c1630" stroke="${P_COL[p.id]}" stroke-opacity=".8"${p.id === 'venus' ? ' stroke-width="2"' : ''}/><text text-anchor="middle" dominant-baseline="central" font-family="Noto Serif TC,serif" font-size="${f(fs * 0.95)}" fill="${P_COL[p.id]}">${P_CHAR[p.id]}</text></g>`;
  });
  s += `<text x="${cx}" y="${cy - fs * 0.4}" text-anchor="middle" font-family="Noto Serif TC,serif" font-size="${f(fs * 1.1)}" fill="#f2c879">本命盤</text>
  <text x="${cx}" y="${cy + fs * 0.9}" text-anchor="middle" font-size="${f(fs * 0.7)}" fill="#7f72a3">${c.am ? '整宮制' : '時間不詳 · 冇宮位'}</text></svg>`;
  return s;
}

/* ---------- 解讀 ---------- */
const LOVE3 = ['venus', 'mars', 'moon'];
const MODE_SIGNS = { '基本':'白羊、巨蟹、天秤、摩羯', '固定':'金牛、獅子、天蠍、水瓶', '變動':'雙子、處女、射手、雙魚' };
function signText(p, short) {
  const sg = S(p.sign), spec = D.IN_SIGN[p.id] && D.IN_SIGN[p.id][p.sign];
  if (spec && !(short && LOVE3.includes(p.id))) return spec;
  return p.gen ? `${p.pre}：${sg.n}嘅「${sg.kw}」。` : `${p.pre}：${sg[p.f].replace(/^需要/, '')}`;
}
function planetNotes(p, c) {
  let t = '';
  if (p.retro && !['sun', 'moon'].includes(p.id)) t += `出生時逆行：${p.n}嘅能量比較內化，要經過反思同重複先會成熟。`;
  if (c.noTime && p.id === 'moon') t += '出生時間不詳，月亮位置係用中午計嘅估算，前後可以差大約 6°，如果接近星座交界就未必準。';
  return t;
}
const houseText = p => p.house ? D.IN_HOUSE[p.id][p.house - 1] : '';
const AK = { 0:'c', 60:'s', 90:'q', 120:'t', 180:'o' };
function aspText(a) {
  const key = [a.A.id, a.B.id].join('-'), rk = [a.B.id, a.A.id].join('-');
  const love = [a.A.id, a.B.id].some(x => x === 'venus' || x === 'moon') || key === 'mars-pluto';
  const p2 = D.ASP2[key] || D.ASP2[rk];
  if (p2 && p2[AK[a.T.a]]) return { title: p2.n, txt: p2[AK[a.T.a]], love };
  const pr = D.PAIRS[key] || D.PAIRS[rk];
  const kind = a.T.k === 'c' ? 'c' : a.T.k === 'h' ? 'h' : 'x';
  return pr ? { title: pr.t, txt: pr[kind], love } : { title: `${a.A.n}${a.B.n}`, txt: `${a.A.dom.split('、')[0]}同${a.B.dom.split('、')[0]}之間：${a.T.d}`, love };
}

/* ---------- 行運：今日嘅金星、火星、木星、土星對你本命太陽、月亮、金星 ---------- */
const TR_IDS = ['venus', 'mars', 'jupiter', 'saturn'];
const TR_SCORE = { venus:{ c:2, h:2, t:0 }, mars:{ c:1, h:1, t:-1 }, jupiter:{ c:2, h:2, t:0 }, saturn:{ c:-1, h:1, t:-2 } };
function transits(c) {
  const now = new Date(), next = new Date(now.getTime() + 864e5);
  const T = TR_IDS.map(id => {
    const P0 = D.PLANETS.find(x => x.id === id);
    const lon = lonOf(id, P0.body, now), lon2 = lonOf(id, P0.body, next);
    let dl = lon2 - lon; if (dl > 180) dl -= 360; if (dl < -180) dl += 360;
    const sign = Math.floor(lon / 30);
    return { id, n: P0.n, lon, sign, deg: lon % 30, retro: dl < 0, house: c.am ? ((sign - c.ascSign + 12) % 12) + 1 : null };
  });
  const hits = [];
  T.forEach(t => ['sun', 'moon', 'venus'].forEach(nid => {
    if (c.noTime && nid === 'moon') return;
    const np = P(c, nid);
    let d = Math.abs(t.lon - np.lon); if (d > 180) d = 360 - d;
    const orb = t.id === 'venus' || t.id === 'mars' ? 4 : 3;
    for (const A of D.ASPECTS) if (Math.abs(d - A.a) <= orb) {
      const kind = A.a === 0 ? 'c' : A.k === 'h' ? 'h' : 't';
      hits.push({ t, np, A, kind, orb: Math.abs(d - A.a), txt: D.TRANSIT[t.id][nid][kind] });
      break;
    }
  }));
  hits.sort((x, y) => x.orb - y.orb);
  const score = hits.reduce((a, h) => a + TR_SCORE[h.t.id][h.kind], 0);
  return { now, T, hits, score };
}

const CSS = `
#v-astro .wheel{display:grid;place-items:center;width:100%}
#v-astro .wheel svg{width:100%;height:auto;max-width:640px;display:block}
#v-astro .big3{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr))}
#v-astro .b3{background:var(--panel2);border:1px solid var(--line);border-radius:var(--r);padding:14px 16px;display:grid;gap:2px}
#v-astro .b3 b{font-family:var(--serif);font-size:24px}
#v-astro table{border-collapse:collapse;width:100%;min-width:460px;font-size:15px}
#v-astro th,#v-astro td{padding:8px 10px;border-bottom:1px solid var(--line);text-align:start;white-space:nowrap}
#v-astro th{color:var(--mute);font-weight:500;font-size:13px}
#v-astro td .pc{display:inline-grid;place-items:center;width:26px;height:26px;border-radius:50%;border:1px solid currentColor;font-family:var(--serif);margin-inline-end:6px}
#v-astro .legend{display:flex;flex-wrap:wrap;gap:12px;font-size:13px;color:var(--mute);justify-content:center}
#v-astro .legend i{display:inline-block;width:18px;height:0;border-top:2px solid;vertical-align:middle;margin-inline-end:4px}
#v-astro .asp{display:grid;gap:10px}
#v-astro .asp .item h3{font-size:17px}
#v-astro .pl .hs{border-top:1px dashed var(--line);padding-top:8px;margin-top:8px}
#v-astro .pl .hs b{color:var(--gold);font-weight:500}
#v-astro .tr4{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr))}
#v-astro .tr4 .b3 b{font-size:20px}
#v-astro .trh{display:grid;gap:8px}
#v-astro .trh p{margin:0;padding:8px 12px;border-radius:10px;background:var(--bg);border:1px solid var(--line)}
#v-astro .trh .k-h{border-color:#7fd6c255}#v-astro .trh .k-t{border-color:#ff7a7a55}#v-astro .trh .k-c{border-color:#f2c87966}
#v-astro .mode{display:flex;flex-wrap:wrap;gap:8px}
`;

let root;
function render(r) {
  root = r;
  if (!document.getElementById('as-css')) { const st = document.createElement('style'); st.id = 'as-css'; st.textContent = CSS; document.head.appendChild(st); }
  root.innerHTML = `<div class="head"><span class="tag">西洋占星 · 本命盤</span><h2>星盤</h2><p>按你出生嗰一刻嘅天空，計出太陽、月亮同各行星嘅星座同宮位，重點睇你嘅愛情模式。</p></div><div id="as-body"></div>`;
  draw();
}

let ro;
function draw() {
  const body = F.$('#as-body', root);
  const b = F.birth('me');
  if (!b) { body.innerHTML = F.needProfile('me', '星盤'); return; }
  if (!window.Astronomy) { body.innerHTML = '<div class="panel">載入唔到天文計算庫(vendor/astronomy.browser.min.js)。</div>'; return; }
  const c = compute(b);
  const sun = P(c, 'sun'), moon = P(c, 'moon'), ven = P(c, 'venus'), mars = P(c, 'mars');
  const asc = c.am ? S(c.ascSign) : null;
  const VS = S(ven.sign), MS = S(mars.sign), MoS = S(moon.sign);

  const lead = `太陽${S(sun.sign).s}、月亮${MoS.s}${asc ? '、上升' + asc.s : ''}——戀愛上你係金星${VS.s}：${LOVE_SHORT[ven.sign]}。`;

  // 元素分佈(個人行星 + 上升)
  const elc = { '火':0, '土':0, '風':0, '水':0 };
  c.pl.filter(p => !p.gen).forEach(p => elc[S(p.sign).el] += p.id === 'sun' || p.id === 'moon' ? 2 : 1);
  if (asc) elc[asc.el] += 2;
  const elTot = Object.values(elc).reduce((a, x) => a + x, 0);
  const elMax = Object.entries(elc).sort((a, b2) => b2[1] - a[1]);
  const elLack = Object.entries(elc).filter(([, v]) => v === 0).map(([k]) => k);
  const elWeak = elLack.length ? elLack : Object.entries(elc).filter(([, v]) => v <= 1).map(([k]) => k);
  const moc = { '基本':0, '固定':0, '變動':0 };
  c.pl.filter(p => !p.gen).forEach(p => moc[S(p.sign).mode] += p.id === 'sun' || p.id === 'moon' ? 2 : 1);
  if (asc) moc[asc.mode] += 2;
  const moTot = Object.values(moc).reduce((a, x) => a + x, 0);
  const moSort = Object.entries(moc).sort((a, b2) => b2[1] - a[1]);
  const tr = transits(c);
  const trLead = tr.score >= 3 ? '近排感情天空好晴朗，係主動同享受愛情嘅好時候。' : tr.score >= 1 ? '近排感情運平穩偏好，小小主動就有收穫。' : tr.score === 0 ? (tr.hits.length ? '近排感情有好有考驗，一加一減，順其自然就好。' : '近排行運冇緊密觸及你嘅太陽、月亮同金星，感情節奏平穩，適合按自己步伐經營。') : tr.score >= -2 ? '近排感情有少少壓力同磨擦，慢慢嚟、多啲耐性。' : '近排係感情嘅考驗期，唔好急住做大決定，先照顧好自己。';
  const tVen = tr.T[0];

  // 第七宮
  let seventh = '';
  let sevSign = null, ruler = null;
  if (c.am) {
    sevSign = (c.ascSign + 6) % 12; const ss = S(sevSign);
    ruler = P(c, ss.ruler);
    seventh = `<div class="item"><h3 class="hl">第七宮(夫妻宮)· ${ss.n}</h3>
      <p>第七宮代表你會吸引、亦需要嘅伴侶類型。${D.SEVENTH[sevSign]}</p>
      <p>${ss.n}伴侶喺感情入面嘅表現：${ss.love}</p>
      <p>第七宮主星係${ruler.n}，落${S(ruler.sign).n}${ruler.house ? '、第' + ruler.house + '宮(' + D.HOUSES[ruler.house - 1].t + ')' : ''}：你多數會喺「${ruler.house ? D.HOUSES[ruler.house - 1].area : S(ruler.sign).kw}」相關嘅場合遇到重要伴侶，或者伴侶會令你喺呢方面有改變。</p>
      ${c.pl.filter(p => p.house === 7).length ? `<p>第七宮入面有${c.pl.filter(p => p.house === 7).map(p => p.n).join('、')}：伴侶議題喺你人生入面份量特別重，${c.pl.filter(p => p.house === 7).map(p => `${p.n}代表${p.dom.split('、')[0]}`).join(';')}會透過關係去學習。</p>` : '<p>第七宮冇行星唔代表冇姻緣，只係感情課題會透過宮主星同金星去睇。</p>'}
    </div>`;
  } else {
    seventh = `<div class="item"><h3>第七宮(夫妻宮)</h3><p class="note">需要準確出生時間先計到上升同宮位。補返出生時間，就可以睇到夫妻宮同伴侶類型。</p></div>`;
  }
  const venAsp = c.asp.filter(a => a.A.id === 'venus' || a.B.id === 'venus');
  const loveAsp = c.asp.filter(a => aspText(a).love);
  const tense = loveAsp.filter(a => a.T.k === 't');
  const harm = loveAsp.filter(a => a.T.k === 'h');
  const key = tense[0] || loveAsp[0] || venAsp[0];

  body.innerHTML = `
  <div class="panel row" style="justify-content:space-between"><span class="note">${F.profileLine('me')}</span><button class="btn ghost small" type="button" onclick="F.openProfile('me')">修改資料</button></div>
  ${c.noTime ? '<div class="panel" style="margin-top:14px"><p class="note" style="margin:0"><b class="hl">出生時間不詳</b>：冇上升、天頂同宮位；月亮用當日中午估算，可能有誤差。其他行星一日內移動好少，星座基本準確。</p></div>' : ''}
  <div class="out">
    <div class="answer"><p class="lead">${F.esc(lead)}</p><p>${VS.love}</p></div>

    <div class="panel stack">
      <div class="wheel" id="as-wheel"></div>
      <div class="legend"><span><i style="border-color:#7fd6c2"></i>和諧相位</span><span><i style="border-color:#ff7a7a;border-top-style:dashed"></i>四分相</span><span><i style="border-color:#ff8fa8;border-top-style:dashed"></i>對分相</span>${c.am ? '<span><i style="border-color:#ff8fa8"></i>上升</span><span><i style="border-color:#7fd6c2"></i>天頂</span>' : ''}</div>
      <p class="note" style="text-align:center;margin:0">日 太陽 · 月 月亮 · 水 水星 · 金 金星 · 火 火星 · 木 木星 · 土 土星 · 天 天王星 · 海 海王星 · 冥 冥王星</p>
    </div>

    <div class="big3">
      <div class="b3"><span class="note">太陽(核心自我)</span><b style="color:#f2c879">${S(sun.sign).n}</b><span class="note">${fmtDeg(sun.deg)} · ${S(sun.sign).kw}</span></div>
      <div class="b3"><span class="note">月亮(內心需要)</span><b style="color:#e8e2ff">${MoS.n}</b><span class="note">${c.noTime ? '約 ' : ''}${fmtDeg(moon.deg)} · ${MoS.kw}</span></div>
      <div class="b3"><span class="note">上升(第一印象)</span><b style="color:#ff8fa8">${asc ? asc.n : '—'}</b><span class="note">${asc ? fmtDeg(c.am.asc % 30) + ' · ' + asc.kw : '需要出生時間'}</span></div>
      <div class="b3"><span class="note">金星(愛情)</span><b style="color:#ff8fa8">${VS.n}</b><span class="note">${fmtDeg(ven.deg)} · ${VS.kw}</span></div>
    </div>

    <div class="panel scroll">
      <table><thead><tr><th>行星</th><th>星座</th><th>度數</th><th>宮位</th><th>主管</th></tr></thead><tbody>
      ${c.pl.map(p => `<tr><td><span class="pc" style="color:${P_COL[p.id]}">${P_CHAR[p.id]}</span>${p.n}${p.retro ? ' <span class="bad" title="逆行">℞</span>' : ''}</td><td style="color:${EL_COL[S(p.sign).el]}">${S(p.sign).n}</td><td>${p.id === 'moon' && c.noTime ? '約 ' : ''}${fmtDeg(p.deg)}</td><td>${p.house ? '第 ' + p.house + ' 宮' : '—'}</td><td class="note">${p.dom}</td></tr>`).join('')}
      ${c.am ? `<tr><td><span class="pc" style="color:#ff8fa8">升</span>上升點</td><td>${asc.n}</td><td>${fmtDeg(c.am.asc % 30)}</td><td>第 1 宮</td><td class="note">外表、第一印象</td></tr><tr><td><span class="pc" style="color:#7fd6c2">頂</span>天頂</td><td>${S(Math.floor(c.am.mc / 30)).n}</td><td>${fmtDeg(c.am.mc % 30)}</td><td>—</td><td class="note">事業方向、社會形象</td></tr>` : ''}
      </tbody></table>
    </div>

    <h3 class="sec-t">愛情重點</h3>
    <div class="grid2">
      <div class="item"><h3 class="hl">金星${VS.n} · 你點樣愛</h3><p>${D.IN_SIGN.venus[ven.sign]}</p>${ven.house ? `<p>${houseText(ven)}</p>` : ''}<p class="note">金星屬${VS.el}象，你喺愛情入面重視${D.ELEMENTS[VS.el]}。</p></div>
      <div class="item"><h3 style="color:#ff7a7a">火星${MS.n} · 你點樣追同吵</h3><p>${D.IN_SIGN.mars[mars.sign]}</p>${mars.house ? `<p>${houseText(mars)}</p>` : ''}${VS.el === MS.el ? '<p class="good">金星同火星同一元素：你鍾意嘅人同你想追嘅人好一致，愛同慾協調。</p>' : ''}</div>
      <div class="item"><h3 style="color:#e8e2ff">月亮${MoS.n} · 你需要乜嘢安全感</h3><p>${D.IN_SIGN.moon[moon.sign]}</p>${moon.house ? `<p>${houseText(moon)}</p>` : ''}${c.noTime ? '<p class="note">月亮位置係估算。</p>' : ''}</div>
      ${seventh}
    </div>

    <h3 class="sec-t">愛情相位</h3>
    <div class="asp">${loveAsp.length ? loveAsp.map(a => { const t = aspText(a); return `<div class="item"><h3><span style="color:${a.T.col}">${a.T.g} ${a.T.n}</span> · ${t.title}</h3><p>${t.txt}</p><p class="note">${a.A.n}${S(a.A.sign).s} ${a.T.n} ${a.B.n}${S(a.B.sign).s}，容許度 ${a.orb.toFixed(1)}°</p></div>`; }).join('') : '<p class="note">冇明顯嘅愛情行星相位——感情模式主要睇金星、火星同月亮嘅星座。</p>'}</div>

    <h3 class="sec-t">各行星解讀</h3>
    <div class="grid2">${asc ? `<div class="item pl" style="border-color:var(--rose)"><h3><span class="hl">上升</span> ${asc.n} <span class="note">${fmtDeg(c.am.asc % 30)}</span></h3><p>${D.ASC[c.ascSign].imp}</p><p>${D.ASC[c.ascSign].love}</p><p class="note">上升代表你面對世界嘅方式：${asc.core}</p></div>` : ''}
    ${c.pl.map(p => { const notes = planetNotes(p, c); return `<div class="item pl"><h3><span style="color:${P_COL[p.id]}">${p.n}</span> 落${S(p.sign).n}${p.house ? ` · 第 ${p.house} 宮` : ''}${p.retro ? ' <span class="bad">℞</span>' : ''}</h3><p>${signText(p, true)}</p>${p.house ? `<p class="hs"><b>${D.HOUSES[p.house - 1].n}(${D.HOUSES[p.house - 1].t})</b>：${houseText(p).replace(/^[^：]*：/, '')}</p>` : ''}${notes ? `<p class="note">${notes}</p>` : ''}${p.love ? `<p class="note">感情角度：${p.love}${LOVE3.includes(p.id) ? '(詳見上面「愛情重點」)' : ''}。</p>` : ''}</div>`; }).join('')}</div>

    <h3 class="sec-t">其他相位</h3>
    <div class="asp">${c.asp.filter(a => !aspText(a).love).slice(0, 10).map(a => { const t = aspText(a); return `<div class="item"><h3><span style="color:${a.T.col}">${a.T.g} ${a.T.n}</span> · ${t.title}</h3><p>${t.txt}</p></div>`; }).join('') || '<p class="note">冇其他主要相位。</p>'}</div>

    <h3 class="sec-t">元素分佈</h3>
    <div class="panel stack"><div class="bars">${Object.entries(elc).map(([k, v]) => `<div class="bar"><span>${k}象</span><span class="tr"><i style="width:${(v / elTot * 100).toFixed(0)}%;background:${EL_COL[k]}"></i></span><span>${v}</span></div>`).join('')}</div>
    <p><b style="color:${EL_COL[elMax[0][0]]}">${elMax[0][0]}象最強</b>：${D.ELEM_BAL[elMax[0][0]].hi}</p>
    ${elWeak.filter(k => k !== elMax[0][0]).map(k => `<p><b style="color:${EL_COL[k]}">${elLack.includes(k) ? '缺' : '弱'}${k}象</b>：${D.ELEM_BAL[k].lo}</p>`).join('')}
    <h3 style="font-size:18px;margin-top:6px">三種模式</h3>
    <div class="bars">${moSort.map(([k, v]) => `<div class="bar"><span>${k}</span><span class="tr"><i style="width:${(v / moTot * 100).toFixed(0)}%"></i></span><span>${v}</span></div>`).join('')}</div>
    <p><b class="tag">${moSort[0][0]}星座最多</b>(${MODE_SIGNS[moSort[0][0]]})：${D.MODE_BAL[moSort[0][0]].hi}</p>
    ${moSort[2][1] <= 1 ? `<p><b class="tag">${moSort[2][0]}星座最少</b>(${MODE_SIGNS[moSort[2][0]]})：${D.MODE_BAL[moSort[2][0]].lo}</p>` : ''}
    <p class="note">計法：太陽、月亮、上升各 2 分，水金火木土各 1 分；天王、海王、冥王係世代星，唔計。</p></div>

    <h3 class="sec-t">近排感情天氣(行運)</h3>
    <div class="panel stack">
      <p class="note" style="margin:0">今日(${tr.now.getFullYear()}年${tr.now.getMonth() + 1}月${tr.now.getDate()}日)天空嘅金星、火星、木星、土星，同你本命嘅太陽、月亮、金星形成嘅相位。</p>
      <div class="tr4">${tr.T.map(t => `<div class="b3"><span class="note">行運${t.n}</span><b style="color:${P_COL[t.id]}">${S(t.sign).n}</b><span class="note">${fmtDeg(t.deg)}${t.retro ? ' · 逆行' : ''}${t.house ? ` · 你第 ${t.house} 宮` : ''}</span></div>`).join('')}</div>
      <p><b class="hl">${trLead}</b></p>
      ${tr.hits.length ? `<div class="trh">${tr.hits.map(h => `<p class="k-${h.kind}"><span style="color:${h.A.col}">${h.A.g} ${h.A.n}</span> · ${h.txt} <span class="note">(容許度 ${h.orb.toFixed(1)}°)</span></p>`).join('')}</div>` : ''}
      <p>${tVen.house ? `行運金星而家喺你第 ${tVen.house} 宮：${D.HOUSES[tVen.house - 1].love}方面最容易有甜蜜事。` : `行運金星而家喺${S(tVen.sign).n}：${S(tVen.sign).love.split('；')[0]}嘅氣氛最受歡迎。`}${tVen.retro ? '金星逆行中：前度、舊情容易浮面，唔適合衝動開始新關係或者大改造型。' : ''}${tr.T[1].retro ? '火星逆行中：行動同慾望容易受阻，吵交後要慢慢修補。' : ''}</p>
      <p class="note" style="margin:0">行運每日都喺變，金星、火星大約幾星期轉一次星座，木星一年、土星兩年半先轉。</p>
    </div>

    <h3 class="sec-t">關鍵重點</h3>
    <div class="item"><p>${key ? `你盤入面最影響感情嘅相位係<b class="hl">${aspText(key).title}${key.T.n}</b>：${aspText(key).txt}` : `你嘅感情主軸係金星${VS.n}(${VS.kw})配火星${MS.n}(${MS.kw})。`}</p>
    <p>金星${VS.s} + 月亮${MoS.s}：你被${LOVE_SHORT[ven.sign]}嘅方式吸引，但內心真正需要嘅係「${MoS.need.split(/[；，;,]/)[0].replace(/^需要/, '')}」。${VS.el !== MoS.el ? '兩者唔同元素——你鍾意嘅類型同令你安心嘅類型可能唔一樣，揀伴侶時兩樣都要睇。' : '兩者同元素，你鍾意嘅同你需要嘅好一致。'}</p></div>

    <h3 class="sec-t">建議</h3>
    <div class="item"><ul style="margin:0;padding-inline-start:1.2em">
      <li>近排：${trLead}</li>
      <li>${EL_TIP[VS.el]}</li>
      <li>${MARS_TIP[MS.el]}</li>
      <li>月亮${MoS.s}：${MoS.test}</li>
      ${tense.length ? `<li>${aspText(tense[0]).title}嘅張力係你嘅成長功課：留意自己會唔會重複同一種感情模式。</li>` : harm.length ? `<li>你有${aspText(harm[0]).title}嘅和諧相位，呢份天賦要主動用，唔好視為理所當然。</li>` : ''}
      ${sevSign !== null ? `<li>留意帶有${S(sevSign).n}特質(${S(sevSign).kw})嘅人，佢哋多數會成為你重要嘅伴侶或者合作夥伴。</li>` : '<li>補返出生時間，可以睇埋上升同夫妻宮。</li>'}
    </ul></div>
    <div class="row" id="as-ai"></div>
    <p class="note">星盤係自我了解嘅工具，唔係命定。計算用 astronomy-engine，宮位用整宮制，上升用平均黃赤交角計算，誤差一般少於 0.1°。</p>
  </div>`;

  const wEl = F.$('#as-wheel', body);
  let lastW = 0;
  const paint = () => { const w = Math.round(wEl.clientWidth); if (w && Math.abs(w - lastW) > 4) { lastW = w; wEl.innerHTML = wheel(c, w); } };
  paint();
  if (ro) ro.disconnect();
  if (window.ResizeObserver) { ro = new ResizeObserver(paint); ro.observe(wEl); }

  const aiBody = `出生：${b.dateStr} ${c.noTime ? '時間不詳' : b.p.time}(${b.p.city})
${c.pl.map(p => `${p.n}：${S(p.sign).n} ${fmtDeg(p.deg)}${p.house ? ' 第' + p.house + '宮' : ''}${p.retro ? ' 逆行' : ''}`).join('\n')}
${c.am ? `上升：${asc.n} ${fmtDeg(c.am.asc % 30)}；天頂：${S(Math.floor(c.am.mc / 30)).n}；第七宮：${S(sevSign).n}(宮主星${ruler.n}落${S(ruler.sign).n})` : '冇出生時間，冇宮位'}
主要相位：${c.asp.slice(0, 12).map(a => `${a.A.n}${a.T.n}${a.B.n}(${a.orb.toFixed(1)}°)`).join('、')}
今日行運：${tr.T.map(t => `${t.n}${S(t.sign).n}${fmtDeg(t.deg)}${t.retro ? '逆行' : ''}`).join('、')}${tr.hits.length ? '；觸及本命：' + tr.hits.map(h => `行運${h.t.n}${h.A.n}本命${h.np.n}`).join('、') : ''}`;
  F.$('#as-ai', body).appendChild(F.aiButton(() => F.aiPrompt({ method: '西洋星盤(整宮制)', question: '我嘅星盤顯示我係點樣嘅人？感情上我適合咩人、要留意乜？', context: F.profileLine('me').replace(/<[^>]+>/g, ''), body: aiBody })));

  const hk = `${b.dateStr}|${b.p.time}|${b.p.city}|${c.noTime}`;
  if (F.store.get('astro:last', '') !== hk) {
    F.store.set('astro:last', hk);
    F.history.add({ method: '星盤', title: `太陽${S(sun.sign).s} 月亮${MoS.s}${asc ? ' 上升' + asc.s : ''}`, summary: `${lead}\n火星${MS.n}；${c.am ? '第七宮' + S(sevSign).n : '冇出生時間'}。` });
  }
}

F.register({
  id: 'astro', name: '星盤',
  desc: '西洋本命盤：行星星座、宮位、相位，重點睇愛情。',
  icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21" fill="#251d3e" stroke="#f2c879" stroke-width="2"/><circle cx="24" cy="24" r="15" fill="none" stroke="#f2c879" stroke-opacity=".6"/><circle cx="24" cy="24" r="8" fill="none" stroke="#b8abd6"/><g stroke="#f2c879" stroke-opacity=".6"><path d="M24 3v6M24 39v6M3 24h6M39 24h6M9.2 9.2l4.2 4.2M34.6 34.6l4.2 4.2M38.8 9.2l-4.2 4.2M13.4 34.6l-4.2 4.2"/></g><path d="M18 27l12-6M18 21l8 9" stroke="#ff8fa8" stroke-width="1.5"/><circle cx="18" cy="27" r="2" fill="#ff8fa8"/><circle cx="30" cy="21" r="2" fill="#f2c879"/></svg>',
  render,
  onShow() { if (root) draw(); }
});
F.onProfile(who => { if (root && who === 'me') draw(); });
})();
