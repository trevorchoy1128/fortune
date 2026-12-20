/* 問卜 · 紫微斗數模組。排盤用 iztro（MIT），解讀資料喺 js/ziwei-data.js。 */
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
const LUCKY = ['左輔','右弼','文昌','文曲','天魁','天鉞','祿存'];
const FLOWER = ['紅鸞','天喜','天姚','咸池'];
const LMON = ['','正','二','三','四','五','六','七','八','九','十','冬','臘'];
const esc = s => F.esc(s);
const pl = n => n.endsWith('宮') ? n : n + '宮';
const idxOfMin = mins => { const H = Math.floor(((mins % 1440) + 1440) % 1440 / 60); return H === 23 ? 12 : Math.floor((H + 1) / 2); };
const hm = mins => { mins = ((mins % 1440) + 1440) % 1440; return String(Math.floor(mins / 60)).padStart(2, '0') + ':' + String(mins % 60).padStart(2, '0'); };
const noHead = t => String(t || '').replace(/^[^，。]{2,3}入夫妻，/, '');
const firstSent = (t, n = 1) => { const m = String(t || '').match(/[^。]+。/g) || [String(t || '')]; return m.slice(0, n).join(''); };

let root = null, st = { ti: null, sel: null, chart: null, saved: new Set() };

/* ---------- 樣式 ---------- */
const CSS = `
#v-ziwei .zw-shi{display:flex;flex-wrap:wrap;gap:6px}
#v-ziwei .zw-shi .chip{min-height:38px;padding:4px 12px;font-size:15px;position:relative}
#v-ziwei .zw-shi .chip small{display:block;font-size:11px;margin:0;opacity:.65;line-height:1.1}
#v-ziwei .zw-shi .chip.me::after{content:'';position:absolute;top:4px;right:5px;width:6px;height:6px;border-radius:50%;background:var(--rose)}
#v-ziwei .zw-shi .chip.near{border-color:var(--rose)}
#v-ziwei .zw-warn{border-left:3px solid var(--rose);padding:10px 14px;background:#ff8fa812;border-radius:0 12px 12px 0;font-size:15px;margin:0}
#v-ziwei .zw-wrap{overflow-x:auto;margin-top:18px;-webkit-overflow-scrolling:touch}
#v-ziwei .zw-board{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-auto-rows:minmax(132px,auto);gap:4px;min-width:340px;
  background:linear-gradient(#3a2f5c,#2a2147);padding:4px;border-radius:18px;border:1px solid var(--line)}
#v-ziwei .zw-cell{position:relative;display:flex;flex-direction:column;gap:3px;text-align:left;background:var(--panel);border:1px solid transparent;border-radius:12px;padding:8px 8px 6px;cursor:pointer;color:var(--ink);font:inherit;transition:background .15s,border-color .15s}
#v-ziwei .zw-cell:hover{background:#221a3a}
#v-ziwei .zw-cell.sf{background:#272043;border:1px dashed #b8abd688}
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
#v-ziwei .zw-dt h4,#v-ziwei .zw-h4{font-family:var(--serif);font-size:19px;color:var(--gold);margin:0 0 6px;display:flex;flex-wrap:wrap;gap:6px;align-items:center}
#v-ziwei .zw-star{border-top:1px solid var(--line);padding-top:14px;margin-top:14px}
#v-ziwei .zw-star:first-of-type{border-top:0;margin-top:4px;padding-top:4px}
#v-ziwei .zw-dl{display:grid;gap:10px;margin:8px 0;grid-template-columns:repeat(auto-fit,minmax(240px,1fr))}
#v-ziwei .zw-dl div{background:var(--panel2);border-radius:12px;padding:10px 14px}
#v-ziwei .zw-dl b{display:block;font-size:14px;color:var(--rose);font-weight:500;margin-bottom:2px}
#v-ziwei .zw-sm{font-size:14px;color:var(--mute)}
#v-ziwei .zw-ul{margin:6px 0 0;padding-left:1.2em;display:grid;gap:4px}
#v-ziwei .zw-ul b{color:var(--ink)}
#v-ziwei .zw-borrow{background:#b8abd61a;border:1px dashed #b8abd6;border-radius:12px;padding:10px 14px;font-size:15px}
#v-ziwei .zw-combo{background:linear-gradient(135deg,#f2c8791a,#ff8fa812);border:1px solid #f2c87955;border-radius:14px;padding:12px 16px;margin:10px 0}
#v-ziwei .zw-combo .nm{font-family:var(--serif);font-size:18px;color:var(--gold);font-weight:700;margin-right:8px}
#v-ziwei .zw-nav{display:flex;flex-wrap:wrap;gap:6px;margin:14px 0 4px}
#v-ziwei .zw-nav .chip{min-height:34px;padding:4px 12px;font-size:14px}
#v-ziwei .zw-pats{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}
#v-ziwei .zw-pat{background:var(--panel2);border-radius:14px;padding:12px 14px;border-left:3px solid var(--mute)}
#v-ziwei .zw-pat.good{border-left-color:var(--teal);color:var(--ink)}#v-ziwei .zw-pat.bad{border-left-color:var(--red);color:var(--ink)}#v-ziwei .zw-pat.mix{border-left-color:var(--gold)}
#v-ziwei .zw-pat h4{font-family:var(--serif);font-size:18px;margin:0 0 4px;color:var(--ink);display:flex;gap:8px;align-items:center;flex-wrap:wrap}
#v-ziwei .zw-pat h4 small{font-family:var(--sans);font-size:12px;font-weight:400;padding:0 8px;border-radius:999px;line-height:20px}
#v-ziwei .zw-pat.good h4 small{background:#7fd6c22a;color:var(--teal)}#v-ziwei .zw-pat.bad h4 small{background:#ff7a7a2a;color:var(--red)}#v-ziwei .zw-pat.mix h4 small{background:#f2c8792a;color:var(--gold)}
#v-ziwei .zw-pat p{margin:.3em 0 0;font-size:15px}
#v-ziwei .zw-pat .lv{color:var(--rose)}
#v-ziwei .zw-sf{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));margin-top:10px}
#v-ziwei .zw-sf>div{background:var(--panel2);border-radius:14px;padding:12px 14px;position:relative}
#v-ziwei .zw-sf>div.me{box-shadow:inset 0 0 0 1px #ff8fa877}
#v-ziwei .zw-sf h4{font-family:var(--serif);font-size:17px;margin:0;color:var(--rose)}
#v-ziwei .zw-sf .role{font-size:12px;color:var(--mute);margin-left:6px;font-family:var(--sans);font-weight:400}
#v-ziwei .zw-sf .stars{font-size:14px;color:var(--gold);margin:2px 0 4px}
#v-ziwei .zw-sf p{margin:.3em 0 0;font-size:15px}
#v-ziwei .zw-meter{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0 4px}
#v-ziwei .zw-meter span{font-size:13px;padding:2px 10px;border-radius:999px;background:var(--panel2);color:var(--mute)}
#v-ziwei .zw-meter b{color:var(--ink);font-weight:500;margin-left:4px}
#v-ziwei .zw-meter .p b{color:var(--teal)}#v-ziwei .zw-meter .n b{color:var(--red)}#v-ziwei .zw-meter .l b{color:var(--rose)}
#v-ziwei .zw-dec{display:grid;gap:0;position:relative;margin-top:8px}
#v-ziwei .zw-dc{display:grid;grid-template-columns:5.6em 18px minmax(0,1fr);gap:0 12px;position:relative}
#v-ziwei .zw-dc .ag{font-family:var(--serif);font-weight:700;color:var(--gold);text-align:right;padding-top:12px;line-height:1.2}
#v-ziwei .zw-dc .ag small{display:block;font-family:var(--sans);font-weight:400;font-size:12px;color:var(--mute);margin-top:2px}
#v-ziwei .zw-dc .ln{position:relative}
#v-ziwei .zw-dc .ln::before{content:'';position:absolute;left:8px;top:0;bottom:0;width:2px;background:var(--line)}
#v-ziwei .zw-dc .ln::after{content:'';position:absolute;left:3px;top:16px;width:12px;height:12px;border-radius:50%;background:var(--panel);border:2px solid var(--mute)}
#v-ziwei .zw-dc.g .ln::after{border-color:var(--teal)}#v-ziwei .zw-dc.b .ln::after{border-color:var(--red)}
#v-ziwei .zw-dc.now .ln::after{background:var(--rose);border-color:var(--rose);box-shadow:0 0 0 5px #ff8fa833}
#v-ziwei .zw-dc .bx{padding:10px 14px;margin:4px 0;border-radius:14px}
#v-ziwei .zw-dc.now .bx{background:linear-gradient(90deg,#ff8fa822,#ff8fa808);box-shadow:inset 0 0 0 1px #ff8fa866}
#v-ziwei .zw-dc.past{opacity:.62}
#v-ziwei .zw-dc .t{display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-family:var(--serif);font-size:17px;color:var(--ink);font-weight:700}
#v-ziwei .zw-dc .t .lab{font-family:var(--sans);font-size:12px;font-weight:500;border-radius:999px;padding:0 9px;line-height:21px;background:var(--panel2);color:var(--mute)}
#v-ziwei .zw-dc.g .t .lab{color:var(--teal);background:#7fd6c21f}#v-ziwei .zw-dc.b .t .lab{color:var(--red);background:#ff7a7a1f}
#v-ziwei .zw-dc .t .nowt{font-family:var(--sans);font-size:12px;background:var(--rose);color:#1a1226;border-radius:999px;padding:0 9px;line-height:21px}
#v-ziwei .zw-dc p{margin:.3em 0 0;font-size:15px}
#v-ziwei .zw-tl{display:grid;gap:4px}
#v-ziwei .zw-yr{display:grid;grid-template-columns:5.2em minmax(0,1fr) 2.6em;gap:4px 12px;align-items:center;padding:10px 12px;border-radius:12px}
#v-ziwei .zw-yr.best{background:linear-gradient(90deg,#ff8fa81f,transparent);box-shadow:inset 3px 0 0 var(--rose)}
#v-ziwei .zw-yr.cur{box-shadow:inset 0 0 0 1px #f2c87966}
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
#v-ziwei .zw-mo .zw-yr{padding:7px 12px}
#v-ziwei .zw-rs{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}
#v-ziwei .zw-rs span{font-size:12px;padding:0 8px;border-radius:999px;border:1px solid var(--line);color:var(--mute);line-height:20px}
#v-ziwei .zw-rs span.p{color:var(--teal);border-color:#7fd6c255}#v-ziwei .zw-rs span.n{color:var(--red);border-color:#ff7a7a55}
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
  #v-ziwei .zw-dc{grid-template-columns:4.2em 18px minmax(0,1fr);gap:0 8px}
  #v-ziwei .zw-dc .bx{padding:8px 8px}
}`;

/* ---------- 小工具 ---------- */
const bClass = b => ({廟:'b-hi',旺:'b-hi',不:'b-lo',陷:'b-lo'}[b] || '');
const muBadge = m => m ? `<i class="mu ${MU[m]}" title="化${m}">${m}</i>` : '';
const starTxt = s => `${s.name}${s.brightness ? '（' + s.brightness + '）' : ''}${s.mutagen ? '化' + s.mutagen : ''}`;
function mainStars(a, i) {
  const p = a.palaces[i];
  if (p.majorStars.length) return { stars: p.majorStars, borrowed: false, from: i };
  const o = (i + 6) % 12;
  return { stars: a.palaces[o].majorStars, borrowed: true, from: o };
}
const palT = k => (D.palaces[k] || {}).t || k;
function starRead(name, k) {
  const P = D.pal[name];
  if (P && P[k]) return P[k];
  const S = D.stars[name]; if (!S) return '';
  if (typeof S[k] === 'string') return S[k];
  return S.gen.replace('{p}', palT(k));
}
/* 亮度補充:廟旺用 hi;不、陷用 lo;平只喺文字明講「X平」先用 */
function brightNote(name, k, br) {
  const B = D.palB[name]; if (!B || !br) return '';
  if ((br === '廟' || br === '旺') && B.hi && B.hi[k]) return B.hi[k];
  if (B.lo && B.lo[k] && (br === '陷' || br === '不' || (br === '平' && B.lo[k].startsWith(name + '平')))) return B.lo[k];
  return '';
}
const muRead = (m, k) => { const M = D.mutagen[m]; if (!M) return ''; return M[k] || M.other.replace('呢方面', `「${palT(k)}」方面`); };
const fmtSc = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(Math.round(v * 10) / 10);
const lovePart = k => k === '夫妻';
function allStars(p) { return [...p.majorStars, ...p.minorStars, ...p.adjectiveStars]; }
const names = p => allStars(p).map(s => s.name);
function starIndex(a) { const m = {}; a.palaces.forEach((p, i) => [...p.majorStars, ...p.minorStars].forEach(s => { m[s.name] = i; })); return m; }
const findPal = (a, name) => a.palaces.findIndex(p => p.name === name);
const sfz = i => [i, (i + 6) % 12, (i + 4) % 12, (i + 8) % 12];
const COMBO = {};
for (const k in D.combo) COMBO[D.combo[k].s.slice().sort().join('')] = k;
function comboOf(stars) {
  if (!stars || stars.length !== 2) return null;
  const k = COMBO[stars.map(s => s.name).sort().join('')];
  return k ? Object.assign({ key: k }, D.combo[k]) : null;
}
const starNames = ms => ms.stars.map(s => s.name).join('、');
function comboBox(c, k, borrowed) {
  if (!c) return '';
  const t = c[k] || c.g;
  return `<div class="zw-combo"><span class="nm">${borrowed ? '借' : ''}${c.key}</span><span class="pill">雙星同宮</span><p style="margin:.4em 0 0">${c.g}</p>${c[k] ? `<p style="margin:.4em 0 0">${t}</p>` : ''}</div>`;
}

/* ---------- 格局偵測 ---------- */
function detectPatterns(a) {
  const out = [], seen = new Set();
  const add = (k, where) => { if (D.pattern[k] && !seen.has(k)) { seen.add(k); out.push({ k, where: where || '' }); } };
  const L = findPal(a, '命宮'), S = findPal(a, '夫妻'), Q = (L + 6) % 12;
  const P = i => a.palaces[i];
  const has = (i, n) => names(P(i)).includes(n);
  const maj = i => P(i).majorStars.map(s => s.name);
  const br = n => { for (const p of a.palaces) { const s = p.majorStars.find(x => x.name === n); if (s) return s.brightness; } return ''; };
  const where = n => a.palaces.findIndex(p => names(p).includes(n));
  const lm = mainStars(a, L).stars.map(s => s.name), lb = P(L).earthlyBranch;
  const sf = sfz(L), inSf = n => sf.includes(where(n));
  const flank = (i, x, y) => { const l = (i + 1) % 12, r = (i + 11) % 12; return (has(l, x) && has(r, y)) || (has(l, y) && has(r, x)); };
  const muAt = m => a.palaces.map((p, i) => [...p.majorStars, ...p.minorStars].some(s => s.mutagen === m) ? i : -1).filter(i => i >= 0);

  if (lm.some(n => ['七殺','破軍','貪狼'].includes(n))) add('殺破狼', `命宮${lm.filter(n => ['七殺','破軍','貪狼'].includes(n)).join('、')}${P(L).majorStars.length ? '' : '（借對宮）'}`);
  if (['天機','太陰','天同','天梁'].every(inSf)) add('機月同梁', '命宮三方四正齊見機、月、同、梁');
  if (maj(L).includes('紫微') && maj(L).includes('天府')) add('紫府同宮', '命宮');
  // 朝垣:兩星分別喺命宮嘅三方(財帛、官祿、遷移),唔喺命宮本身
  const chao = (x, y) => { const i = where(x), j = where(y); return i !== j && i !== L && j !== L && sf.includes(i) && sf.includes(j); };
  if (!maj(L).includes('紫微') && chao('紫微', '天府')) add('紫府朝垣', `紫微喺${pl(P(where('紫微')).name)}、天府喺${pl(P(where('天府')).name)}`);
  if (chao('天府', '天相') && where('天府') !== Q && where('天相') !== Q) add('府相朝垣', `天府喺${pl(P(where('天府')).name)}、天相喺${pl(P(where('天相')).name)}`);
  if (inSf('太陽') && inSf('太陰')) {
    const hi = b => b === '廟' || b === '旺', lo = b => b === '陷' || b === '不';
    if (hi(br('太陽')) && hi(br('太陰'))) add('日月並明', `太陽${br('太陽')}、太陰${br('太陰')}`);
    else if (lo(br('太陽')) && lo(br('太陰'))) add('日月反背', `太陽${br('太陽')}、太陰${br('太陰')}`);
  }
  const atB = (b, n) => { const i = a.palaces.findIndex(p => p.earthlyBranch === b); return i >= 0 && has(i, n); };
  if (lb === '未' && !maj(L).length && atB('卯', '太陽') && atB('亥', '太陰')) add('明珠出海', '命宮未宮無主星，卯日亥月照命');
  if (lb === '卯' && maj(L).includes('太陽')) add('日照雷門', '太陽卯宮坐命');
  if (lb === '亥' && maj(L).includes('太陰')) add('月朗天門', '太陰亥宮坐命');
  if (lb === '子' && maj(L).includes('天同') && maj(L).includes('太陰')) add('月生滄海', '同陰子宮坐命');
  if ((lb === '子' || lb === '午') && maj(L).includes('巨門')) add('石中隱玉', `巨門${lb}宮坐命`);
  sf.forEach(i => {
    if (has(i, '貪狼') && has(i, '火星')) add('火貪格', `${pl(P(i).name)}貪狼遇火星`);
    if (has(i, '貪狼') && has(i, '鈴星')) add('鈴貪格', `${pl(P(i).name)}貪狼遇鈴星`);
    if (has(i, '天馬') && (has(i, '祿存') || [...P(i).majorStars, ...P(i).minorStars].some(s => s.mutagen === '祿'))) add('祿馬交馳', `${pl(P(i).name)}祿馬同宮`);
  });
  muAt('忌').forEach(i => { if (flank(i, '擎羊', '陀羅')) add('羊陀夾忌', `${pl(P(i).name)}化忌被羊陀夾`); });
  if (has(L, '祿存')) add('羊陀夾命', '祿存坐命');
  if (flank(L, '地空', '地劫')) add('空劫夾命', '命宮兩鄰地空、地劫');
  if (flank(L, '文昌', '文曲')) add('昌曲夾命', '命宮兩鄰文昌、文曲');
  if (flank(L, '左輔', '右弼')) add('左右夾命', '命宮兩鄰左輔、右弼');
  if (flank(L, '天魁', '天鉞')) add('魁鉞夾命', '命宮兩鄰天魁、天鉞');
  if ((has(L, '天魁') && has(Q, '天鉞')) || (has(L, '天鉞') && has(Q, '天魁'))) add('坐貴向貴', '魁鉞分坐命宮同遷移宮');
  const luIdx = muAt('祿');
  if (inSf('太陽') && inSf('天梁') && inSf('文昌') && (inSf('祿存') || luIdx.some(i => sf.includes(i)))) add('陽梁昌祿', '太陽、天梁、文昌、祿星齊會命宮');
  if ((lb === '寅' || lb === '申') && maj(L).includes('廉貞')) add('雄宿朝垣', `廉貞${lb}宮坐命`);
  if (['寅','申','子','午'].includes(lb) && maj(L).length === 1 && maj(L)[0] === '七殺') add('七殺朝斗', `七殺${lb}宮獨坐`);
  if ((lb === '子' || lb === '午') && maj(L).includes('破軍')) add('英星入廟', `破軍${lb}宮坐命`);
  if (maj(L).includes('武曲') && maj(L).includes('貪狼')) add('貪武同行', `武貪${lb}宮坐命`);
  if (lb === '卯' && maj(L).includes('巨門') && maj(L).includes('天機')) add('巨機同臨', '機巨卯宮坐命');
  if (['祿','權','科'].every(m => muAt(m).some(i => sf.includes(i)))) add('三奇加會', '化祿、化權、化科齊會命宮');
  if (inSf('祿存') && luIdx.some(i => sf.includes(i))) add('雙祿交流', '祿存、化祿齊會命宮');
  if (!maj(L).length) add('命無正曜', `借遷移宮${maj(Q).join('、') || '（都係空宮）'}`);
  if (lb === '午' && has(L, '擎羊')) add('馬頭帶箭', '擎羊午宮坐命');
  if (has(L, '文昌') && has(L, '文曲')) add('文桂文華', '昌曲同坐命宮');
  if (lb === '寅' && maj(L).includes('貪狼') && has(L, '陀羅')) add('風流彩杖', '貪狼陀羅寅宮坐命');
  if (maj(L).includes('廉貞') && maj(L).includes('天相') && has(L, '擎羊')) add('刑囚夾印', '廉相遇擎羊坐命');
  // 感情:夾夫妻宮
  if (flank(S, '地空', '地劫')) add('空劫夾夫妻', '夫妻宮兩鄰地空、地劫');
  if (has(S, '祿存') || flank(S, '擎羊', '陀羅')) add('羊陀夾夫妻', '夫妻宮被擎羊、陀羅夾');
  if (flank(S, '文昌', '文曲')) add('昌曲夾夫妻', '夫妻宮兩鄰文昌、文曲');
  if (flank(S, '左輔', '右弼')) add('左右夾夫妻', '夫妻宮兩鄰左輔、右弼');
  if (flank(S, '天魁', '天鉞')) add('魁鉞夾夫妻', '夫妻宮兩鄰天魁、天鉞');
  if (has(S, '紅鸞') || has(S, '天喜')) add('鸞喜照夫妻', `夫妻宮${has(S, '紅鸞') ? '紅鸞' : '天喜'}坐守`);
  return out;
}

/* ---------- 夫妻宮三方四正 ---------- */
function sanfang(a) {
  const S = findPal(a, '夫妻');
  const idx = { 夫妻: S, 官祿: (S + 6) % 12, 福德: (S + 4) % 12, 遷移: (S + 8) % 12 };
  const tally = { good: [], bad: [], love: [], lu: [], ji: [], quan: [], ke: [] };
  const W = { 夫妻: 1, 官祿: 0.8, 遷移: 0.6, 福德: 0.6 };
  let sc = 0;
  for (const k in idx) {
    const p = a.palaces[idx[k]], w = W[k];
    allStars(p).forEach(s => {
      const tag = `${s.name}（${k === '夫妻' ? '本宮' : pl(k)}）`;
      if (LUCKY.includes(s.name)) { tally.good.push(tag); sc += 0.5 * w; }
      if (TOUGH.includes(s.name)) { tally.bad.push(tag); sc -= 0.7 * w; }
      if (FLOWER.includes(s.name)) { tally.love.push(tag); sc += 0.5 * w; }
      if (s.mutagen) {
        tally[{祿:'lu',權:'quan',科:'ke',忌:'ji'}[s.mutagen]].push(`${s.name}化${s.mutagen}（${k === '夫妻' ? '本宮' : pl(k)}）`);
        sc += ({祿: 1.5, 權: 0.5, 科: 0.8, 忌: -1.5})[s.mutagen] * w;
      }
    });
  }
  return { idx, tally, sc };
}

/* ---------- 每年感情分(流年夫妻宮) ---------- */
const LOVE_W = { 紅鸞: 2, 天喜: 2, 天姚: 1, 咸池: 1, 貪狼: 1, 廉貞: 1 };
const LOVE_BAD = ['擎羊','陀羅','火星','鈴星','地空','地劫','孤辰','寡宿','天刑'];
function loveYear(a, y, sIdx) {
  const h = a.horoscope(`${y}-7-1`), Y = h.yearly, Dc = h.decadal;
  const sp = Y.palaceNames.indexOf('夫妻'), life = Y.palaceNames.indexOf('命宮');
  const P = a.palaces[sp];
  let sc = 0; const why = [];
  const add = (v, t) => { sc += v; why.push({ v, t }); };
  const ns = names(P);
  for (const n in LOVE_W) if (ns.includes(n)) add(LOVE_W[n], `${n}坐守`);
  for (const n of LOVE_BAD) if (ns.includes(n)) add(-0.5, n);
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
  if (sc >= 4) return '桃花同緣份都旺，感情有大進展嘅年';
  if (sc >= 2) return '有好機會，值得主動';
  if (sc >= 0.5) return '平穩向好，用心經營就得';
  if (sc > -1) return '平淡，重點喺維繫';
  if (sc > -2.5) return '有考驗，多啲溝通、少啲猜疑';
  return '感情壓力較大，唔好衝動做重大決定';
}

/* ---------- 大限感情 ---------- */
function decades(ctx) {
  const { a, b, h, sIdx } = ctx;
  const list = a.palaces.map((p, i) => ({ i, r: p.decadal.range })).filter(x => x.r[0] <= 86 && x.r[1] > 15).sort((p, q) => p.r[0] - q.r[0]);
  return list.map(x => {
    const y = b.y + x.r[0] + 3; // 虛歲 r0+4 嗰年,穩陣喺大限入面
    const hh = a.horoscope(`${y}-6-15`), Dc = hh.decadal;
    const dsp = Dc.palaceNames.indexOf('夫妻'), dLife = Dc.index, dGl = (dsp + 6) % 12;
    const ms = mainStars(a, dsp), combo = comboOf(ms.stars);
    const why = []; let sc = 0;
    const add = (v, t) => { sc += v; why.push({ v, t }); };
    const lines = [];
    Dc.mutagen.forEach((star, j) => {
      const m = MU_ORDER[j], at = sIdx[star];
      if (at === dsp) { add({祿: 2, 權: 1, 科: 1, 忌: -2}[m], `大限${star}化${m}入夫妻`); lines.push(D.decMu[m + '入夫']); }
      else if (at === dLife && (m === '祿' || m === '忌')) { add(m === '祿' ? 1 : -1, `大限${star}化${m}入命`); lines.push(D.decMu[m + '入命']); }
      else if (at === dGl && m === '忌') { add(-1, `大限${star}化忌沖夫妻`); lines.push(D.decMu.忌沖夫); }
    });
    (Dc.stars[dsp] || []).forEach(s => { if (s.type === 'flower') add(1, s.name + '入大限夫妻'); });
    const P = a.palaces[dsp];
    names(P).forEach(n => { if (FLOWER.includes(n)) add(0.5, n); else if (TOUGH.includes(n)) add(-0.5, n); });
    const lab = sc >= 2.5 ? '感情豐收期' : sc >= 1 ? '好緣份' : sc >= -0.5 ? '平穩經營' : sc >= -2 ? '考驗期' : '波折期';
    const theme = ms.stars.map(s => D.dec[s.name]).filter(Boolean);
    return { i: x.i, r: x.r, years: [b.y + x.r[0] - 1, b.y + x.r[1] - 1], gz: Dc.heavenlyStem + Dc.earthlyBranch, mu: Dc.mutagen,
      dsp, ms, combo, sc, why, lab, lines, theme, at: D.spAt[P.name] || '', now: x.i === h.decadal.index, past: x.r[1] < h.age.nominalAge };
  });
}

/* ---------- 流月(以農曆月計) ---------- */
function months(ctx) {
  const { a, sIdx, now } = ctx;
  if (typeof LunarYear === 'undefined' || typeof Solar === 'undefined') return [];
  const L = Solar.fromDate(now).getLunar();
  const seen = new Map();
  [...LunarYear.fromYear(L.getYear()).getMonths(), ...LunarYear.fromYear(L.getYear() + 1).getMonths()].forEach(m => seen.set(m.getFirstJulianDay(), m));
  const all = [...seen.values()].sort((p, q) => p.getFirstJulianDay() - q.getFirstJulianDay());
  let k = all.findIndex(m => m.getYear() === L.getYear() && m.getMonth() === L.getMonth());
  if (k < 0) return [];
  const spN = findPal(a, '夫妻');
  return all.slice(k, k + 12).map(m => {
    const s0 = Solar.fromJulianDay(m.getFirstJulianDay());
    const mid = Solar.fromJulianDay(m.getFirstJulianDay() + 12);
    const hh = a.horoscope(`${mid.getYear()}-${mid.getMonth()}-${mid.getDay()}`);
    const M = hh.monthly, Y = hh.yearly;
    const sp = M.palaceNames.indexOf('夫妻'), life = M.index;
    let sc = 0; const why = [];
    const add = (v, t) => { sc += v; why.push({ v, t }); };
    const P = a.palaces[sp], ns = names(P);
    if (ns.includes('紅鸞') || ns.includes('天喜')) add(1, `${ns.includes('紅鸞') ? '紅鸞' : '天喜'}坐守`);
    if (ns.includes('天姚') || ns.includes('咸池')) add(0.5, `${ns.includes('天姚') ? '天姚' : '咸池'}桃花`);
    const bad = ns.filter(n => TOUGH.includes(n)); if (bad.length) add(-Math.min(1.5, bad.length * 0.5), bad.join('、'));
    (M.stars[sp] || []).forEach(s => { if (s.type === 'flower') add(1, s.name); else if (s.name === '月羊' || s.name === '月陀') add(-1, s.name); });
    (Y.stars[sp] || []).forEach(s => { if (s.type === 'flower') add(1, s.name); });
    M.mutagen.forEach((star, j) => {
      const mm = MU_ORDER[j], at = sIdx[star];
      if (at === sp) add({祿: 2, 權: 1, 科: 1, 忌: -2}[mm], `${star}化${mm}入夫妻`);
      else if (at === life && (mm === '祿' || mm === '忌')) add(mm === '祿' ? 1 : -1, `${star}化${mm}入命`);
    });
    if (life === spN) add(0.5, '流月命宮踏本命夫妻');
    const nm = (m.getMonth() < 0 ? '閏' : '') + LMON[Math.abs(m.getMonth())] + '月';
    return { nm, start: `${s0.getMonth()}/${s0.getDay()}`, gz: M.heavenlyStem + M.earthlyBranch, sc, why, ms: mainStars(a, sp), P, cur: m === all[k] };
  });
}
function monthLine(m) {
  const sc = m.sc;
  const head = sc >= 3 ? '桃花旺，值得主動' : sc >= 1.5 ? '有好機會' : sc >= 0.5 ? '平穩偏好' : sc > -0.5 ? '平淡，維繫為主' : sc > -1.5 ? '易有小摩擦' : '感情低氣壓，少啲衝動';
  const st = starNames(m.ms) || '空宮';
  const rs = m.why.slice().sort((p, q) => Math.abs(q.v) - Math.abs(p.v)).slice(0, 4).map(w => `<span class="${w.v > 0 ? 'p' : 'n'}">${w.t} ${fmtSc(w.v)}</span>`).join('');
  return `${head}。流月夫妻宮喺本命${pl(m.P.name)}（${m.ms.borrowed ? '借' : ''}${st}）${m.why.length ? '' : '，冇特別訊號'}。${rs ? `<div class="zw-rs">${rs}</div>` : ''}`;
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
  let ctx;
  try { ctx = makeCtx(b, ti, new Date()); }
  catch (e) { console.error(e); root.innerHTML = head() + `<div class="panel">排盤出錯：${esc(e.message)}</div>`; return; }
  const { a, spouse, life } = ctx;
  if (st.sel == null || st.chart !== b.dateStr + ti) st.sel = spouse;
  st.chart = b.dateStr + ti;
  root.innerHTML = head() + controls(ctx) +
    `<div class="zw-wrap"><div class="zw-board" role="group" aria-label="紫微斗數命盤">${cells(ctx)}${center(ctx)}</div></div>` +
    `<div class="zw-legend"><span><span class="sw" style="border-color:var(--gold)"></span>命宮</span><span><span class="sw" style="border-color:var(--rose)"></span>夫妻宮</span><span><span class="sw" style="border:1px dashed #b8abd6;background:#272043"></span>所選宮位嘅三方四正</span>` +
    `<span>${muBadge('祿')} 化祿 ${muBadge('權')} 化權 ${muBadge('科')} 化科 ${muBadge('忌')} 化忌</span><span>撳任何一宮睇詳細解讀</span></div>` +
    `<div class="panel zw-dt" id="zw-dt"></div>` +
    `<div class="out" id="zw-out">${ctx.html}</div>`;
  afterDraw(ctx, b, ti);
}
function makeCtx(b, ti, now) {
  const a = iztro.astro.bySolar(b.dateStr, ti, b.gender === '女' ? '女' : '男', true, 'zh-TW');
  const h = a.horoscope(now);
  const spouse = findPal(a, '夫妻'), life = findPal(a, '命宮');
  const ctx = { a, b, ti, comp: b.timeIndex, h, spouse, life, now };
  ctx.sIdx = starIndex(a);
  ctx.body = a.palaces.findIndex(p => p.isBodyPalace);
  const Y0 = now.getFullYear();
  const startY = a.horoscope(`${Y0}-7-1`).yearly.earthlyBranch === h.yearly.earthlyBranch ? Y0 : Y0 - 1;
  ctx.years = [];
  for (let y = startY; y < startY + 10; y++) ctx.years.push(loveYear(a, y, ctx.sIdx));
  ctx.pats = detectPatterns(a);
  ctx.sf = sanfang(a);
  ctx.decs = decades(ctx);
  try { ctx.mons = months(ctx); } catch (e) { console.error(e); ctx.mons = []; }
  ctx.html = reading(ctx);
  return ctx;
}
function afterDraw(ctx, b, ti) {
  const { a, spouse, life } = ctx;
  st.ctx = ctx;
  detail();
  F.$$('.zw-cell', root).forEach(c => c.addEventListener('click', () => { st.sel = +c.dataset.i; detail(); F.$('#zw-dt', root).scrollIntoView({ behavior: 'smooth', block: 'start' }); }));
  F.$$('.zw-shi .chip', root).forEach(c => c.addEventListener('click', () => { st.ti = +c.dataset.t; draw(); }));
  F.$$('.zw-nav .chip', root).forEach(c => c.addEventListener('click', () => { const t = F.$('#' + c.dataset.go, root); t && t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }));
  const ed = F.$('#zw-edit', root); ed && ed.addEventListener('click', () => F.openProfile('me'));
  const out = F.$('#zw-out', root);
  F.$('#zw-ai', out).appendChild(F.aiButton(() => aiText(ctx)));
  const key = b.dateStr + '|' + ti + '|' + b.gender;
  if (!st.saved.has(key)) {
    st.saved.add(key);
    const sp = a.palaces[spouse], ms = mainStars(a, spouse), c = comboOf(ms.stars);
    F.history.add({ method: '紫微斗數', title: `${b.p.name ? b.p.name + ' · ' : ''}${SHI[ti]}時命盤`,
      summary: `命宮：${a.palaces[life].majorStars.map(starTxt).join('、') || '空宮'}\n夫妻宮：${sp.majorStars.map(starTxt).join('、') || '空宮（借' + starNames(ms) + '）'}${c ? '（' + c.key + '）' : ''}\n${ctx.loveLead}\n格局：${ctx.pats.map(p => p.k).join('、') || '—'}\n感情好年：${ctx.bestYears.join('、') || '—'}` });
  }
}

function head() {
  return `<div class="head"><h2>紫微斗數</h2><p>用出生年月日時排出十二宮命盤，睇你嘅性格、感情模式、格局，同每個十年、每一年、每個月嘅感情起伏。紫微好重時辰，時辰唔同，成個盤都會變。</p></div>`;
}

function controls(ctx) {
  const { b, ti, comp } = ctx;
  let warn = '';
  const p = b.p;
  if (b.noTime) {
    warn = `<p class="zw-warn"><b>你未填出生時間。</b>紫微斗數極之依賴時辰：時辰唔同，命宮、夫妻宮甚至成個盤都會變。而家暫時用<b>${SHI[comp]}時</b>排盤，你可以喺下面逐個時辰撳嚟睇，揀「命宮性格」最似你嘅一個；或者問屋企人、睇出世紙確認時間。</p>`;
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
      solarNote = ` 另外，按${esc(b.city.name)}經度計，真太陽時大約係 <b>${hm(sm)}</b>（${corr >= 0 ? '+' : ''}${corr} 分鐘），即係<b>${SHI[si]}時</b>${si !== comp ? '，同鐘錶時間嘅時辰唔同' : ''}。想用真太陽時，可以喺「我的資料」剔選。`;
    }
    if (best && best.d <= 15) {
      const before = idxOfMin(best.hB * 60 - 1), after = idxOfMin(best.hB * 60);
      warn = `<p class="zw-warn"><b>你嘅出生時間 ${b.corr ? hm(mins) + '（真太陽時）' : esc(p.time)} ${best.d === 0 ? '正正喺時辰交界上' : '好近時辰交界'}</b>——${SHI[before]}時同${SHI[after]}時喺 ${String(best.hB).padStart(2, '0')}:00 交界${best.d ? '，你只差 ' + best.d + ' 分鐘' : ''}。醫院報時、鐘錶誤差都可能令時辰唔同，所以兩個盤都值得睇：撳下面粉紅框嘅時辰對比，睇邊個嘅命宮性格同感情模式更似你。${solarNote}</p>`;
      ctx.near = [before, after];
    } else if (solarNote && idxOfMin(b.hour * 60 + b.minute) !== comp) {
      warn = `<p class="zw-warn">${solarNote}</p>`;
    }
  }
  const chips = SHI.map((s, i) => `<button class="chip${i === comp ? ' me' : ''}${(ctx.near || []).includes(i) ? ' near' : ''}" type="button" data-t="${i}" aria-pressed="${i === ti}" title="${SHI_T[i]}">${s}時<small>${SHI_T[i]}</small></button>`).join('');
  return `<div class="panel stack">
    <div class="row" style="justify-content:space-between"><div><span class="tag">命主資料</span><div>${F.profileLine('me')}</div></div><button class="btn ghost small" id="zw-edit" type="button">修改資料</button></div>
    ${warn}
    <div class="field"><span>時辰（預設 = 按你出生時間計出嘅${SHI[comp]}時，紅點標示；可以撳其他時辰比較）</span><div class="zw-shi">${chips}</div></div>
    ${ti !== comp ? `<p class="note">而家睇緊 <b class="hl">${SHI[ti]}時</b> 嘅盤（唔係你資料計出嘅${SHI[comp]}時）。</p>` : ''}
  </div>`;
}

function cells(ctx) {
  const { a, h, spouse, life } = ctx;
  return a.palaces.map((p, i) => {
    const [r, c] = POS[p.earthlyBranch];
    const ms = mainStars(a, i);
    const major = ms.borrowed
      ? ms.stars.map(s => `<span class="borrow" title="借對宮">（${s.name}）</span>`).join('')
      : ms.stars.map(s => `<span>${s.name}${s.brightness ? `<small class="${bClass(s.brightness)}">${s.brightness}</small>` : ''}${muBadge(s.mutagen)}</span>`).join('');
    const mi = p.minorStars.map(s => `<span class="${(D.minor[s.name] || {}).k === 'bad' ? 'bad' : 'good'}">${s.name}${muBadge(s.mutagen)}</span>`)
      .concat(p.adjectiveStars.filter(s => SHOW_ADJ.includes(s.name)).map(s => `<span class="${(D.minor[s.name] || {}).k === 'love' ? 'love' : 'bad'}">${s.name}</span>`)).join('');
    const tags = [p.isBodyPalace ? '<i class="body">身</i>' : '', i === h.decadal.index ? '<i class="dec">大限</i>' : '', i === h.yearly.index ? '<i class="yr">流年</i>' : ''].join('');
    const cls = ['zw-cell', i === life ? 'life' : '', i === spouse ? 'spouse' : ''].join(' ');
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
    <div class="ln">大限 <b>${dp.decadal.range.join('–')}</b> 歲（${pl(dp.name)}）</div>
    <div class="ln">流年 <b>${h.yearly.heavenlyStem}${h.yearly.earthlyBranch}</b>（行${pl(yp.name)}）</div>
  </div>`;
}

/* ---------- 宮位詳細 ---------- */
function starBlock(s, k, borrowed) {
  const S = D.stars[s.name]; if (!S) return '';
  let h = `<div class="zw-star"><h4>${borrowed ? '借' : ''}${s.name}${s.brightness ? `<span class="pill">${s.brightness}</span>` : ''}${!borrowed && s.mutagen ? muBadge(s.mutagen) : ''}<span class="pill">${S.kw}</span></h4>`;
  h += `<p>${starRead(s.name, k)}</p>`;
  const bn = brightNote(s.name, k, s.brightness);
  if (lovePart(k)) {
    h += `<div class="zw-dl"><div><b>你會吸引嘅對象</b>${S.夫妻.partner}</div><div><b>你點樣愛人</b>${S.夫妻.love}</div><div><b>要小心嘅位</b>${S.夫妻.pit}</div><div><b>建議</b>${S.夫妻.advice}</div></div>`;
  }
  if (bn) h += `<p class="zw-sm"><b class="hl">亮度・${s.brightness}：</b>${bn}</p>`;
  else if (s.brightness && D.bright[s.brightness]) h += `<p class="zw-sm">亮度・${D.bright[s.brightness].t}</p>`;
  if (!borrowed && s.mutagen) h += `<p class="zw-sm">${muBadge(s.mutagen)} ${D.mutagen[s.mutagen].d}${muRead(s.mutagen, k) ? ' 喺呢宮：' + muRead(s.mutagen, k) : ''}</p>`;
  return h + '</div>';
}
function minorList(p, k) {
  const list = [...p.minorStars, ...p.adjectiveStars].filter(s => D.minor[s.name]);
  const cs = p.changsheng12 && D.minor[p.changsheng12] ? p.changsheng12 : '';
  if (!list.length && !cs) return '';
  const love = lovePart(k);
  const li = list.map(s => {
    const M = D.minor[s.name];
    const txt = love && M.love ? M.love : M.d;
    const mu = s.mutagen ? ` ${muBadge(s.mutagen)} <span class="zw-sm">${muRead(s.mutagen, k)}</span>` : '';
    return `<li><b class="${M.k === 'love' ? 'hl' : ''}">${s.name}</b>：${txt}${mu}</li>`;
  });
  if (cs) li.push(`<li><b>${cs}</b>（長生十二神）：${love ? D.minor[cs].love : D.minor[cs].d}</li>`);
  return `<h4 class="zw-h4" style="margin-top:14px">輔星同雜曜</h4><ul class="zw-ul">` + li.join('') + '</ul>';
}
function detail() {
  const ctx = st.ctx; if (!ctx) return;
  const { a, h } = ctx, i = st.sel, p = a.palaces[i], k = p.name;
  const ms = mainStars(a, i), combo = comboOf(ms.stars);
  const el = F.$('#zw-dt', root);
  el.classList.toggle('spouse', k === '夫妻');
  let x = `<div class="row" style="justify-content:space-between;align-items:baseline"><h3 style="color:${k === '夫妻' ? 'var(--rose)' : 'var(--gold)'}">${pl(k)} <span class="note">${p.heavenlyStem}${p.earthlyBranch}宮 · 大限 ${p.decadal.range.join('–')} 歲</span></h3>`;
  x += `<div class="row" style="gap:6px">${p.isBodyPalace ? '<span class="pill">身宮</span>' : ''}${i === h.decadal.index ? '<span class="pill">而家行緊嘅大限</span>' : ''}${i === h.yearly.index ? '<span class="pill">今年流年命宮</span>' : ''}</div></div>`;
  x += `<p class="note">${D.palaces[k].d}</p>`;
  if (p.isBodyPalace) x += `<p class="zw-sm">身宮落喺呢度：身宮代表後天努力同中年之後嘅重心，所以「${palT(k)}」會係你人生越嚟越重視嘅範疇。</p>`;
  if (ms.borrowed) x += `<p class="zw-borrow">${D.empty.replace('{opp}', pl(a.palaces[ms.from].name) + '（' + (starNames(ms) || '都係空宮') + '）')}</p>`;
  if (!ms.stars.length) x += `<p>本宮同對宮都冇主星，主要睇輔星同四化。</p>`;
  x += comboBox(combo, k, ms.borrowed);
  x += ms.stars.map(s => starBlock(s, k, ms.borrowed)).join('');
  if (k === '疾厄') x += `<p class="zw-sm">提提你：疾厄宮講嘅身體部位只係傳統取象，唔係醫學意見；身體有事一定要睇醫生。</p>`;
  x += minorList(p, k);
  const sf = sfz(i).slice(1).map(j => `${pl(a.palaces[j].name)}（${starNames(mainStars(a, j)) || '空'}）`);
  x += `<p class="zw-sm" style="margin-top:12px"><b>三方四正：</b>對宮${sf[0]}，三合${sf[1]}、${sf[2]}。呢三個宮嘅星會「照入」${pl(k)}，所以睇一個宮唔可以只睇本宮（命盤上用深色底標示咗）。</p>`;
  el.innerHTML = x;
  const set = new Set(sfz(i).slice(1));
  F.$$('.zw-cell', root).forEach(c => { c.classList.toggle('sel', +c.dataset.i === i); c.classList.toggle('sf', set.has(+c.dataset.i)); });
}

/* ---------- 解讀 ---------- */
function reading(ctx) {
  const { a, spouse, life } = ctx;
  const sp = a.palaces[spouse], lp = a.palaces[life];
  const sms = mainStars(a, spouse), lms = mainStars(a, life);
  const scombo = comboOf(sms.stars), lcombo = comboOf(lms.stars);
  // 一句答案
  const first = sms.stars[0];
  const lead = first && D.stars[first.name] ? D.stars[first.name].loveLine : '你嘅夫妻宮主星唔明顯，感情模式要睇輔星同四化，通常要靠後天經營先定型。';
  const extra = [];
  if (scombo) extra.push(`你嘅夫妻宮係<b class="hl">「${scombo.key}」</b>${sms.borrowed ? '（借對宮）' : ''}組合：${noHead(firstSent(scombo.夫妻, 2))}`);
  else if (sms.stars[1] && D.stars[sms.stars[1].name]) extra.push(`同宮仲有${sms.stars[1].name}：${D.stars[sms.stars[1].name].loveLine}`);
  if (sms.borrowed) extra.push(`夫妻宮係空宮，借對宮${pl(a.palaces[sms.from].name)}嘅${starNames(sms)}嚟睇，感情模式比較受環境同對象影響，可塑性大。`);
  [...sp.majorStars, ...sp.minorStars].filter(s => s.mutagen).forEach(s => extra.push(`${s.name}化${s.mutagen}入夫妻宮：${D.mutagen[s.mutagen].夫妻}`));
  const flower = allStars(sp).filter(s => D.minor[s.name] && D.minor[s.name].k === 'love').map(s => s.name);
  if (flower.length) extra.push(`夫妻宮有${flower.join('、')}，桃花星直接坐守，異性緣同感情機會都多。`);
  const cold = allStars(sp).filter(s => ['孤辰','寡宿','天刑','地空','地劫'].includes(s.name)).map(s => s.name);
  if (cold.length) extra.push(`同時有${cold.join('、')}，感情上容易有孤單感或者落差，要主動經營。`);
  ctx.loveLead = lead;
  const best = ctx.years.filter(y => y.sc >= 1).sort((p, q) => q.sc - p.sc || p.y - q.y).slice(0, 3).sort((p, q) => p.y - q.y);
  ctx.bestYears = best.map(y => y.y + '年');
  const nd = ctx.decs.find(d => d.now);
  if (nd) extra.push(`而家行緊 ${nd.r[0]}–${nd.r[1]} 歲大限，感情屬<b class="hl">「${nd.lab}」</b>。`);
  if (best.length) extra.push(`未來十年感情最旺嘅年份：<b class="hl">${ctx.bestYears.join('、')}</b>（詳見下面時間線）。`);

  const nav = [['zw-s-ming','命宮'],['zw-s-pat','格局'],['zw-s-love','夫妻宮'],['zw-s-sf','三方四正'],['zw-s-dec','大限感情'],['zw-s-yr','十年流年'],['zw-s-mon','流月'],['zw-s-work','事業錢財']];
  let o = `<div class="answer"><p class="lead">${lead}</p>${extra.map(t => `<p>${t}</p>`).join('')}</div>`;
  o += `<div class="zw-nav" role="navigation" aria-label="跳去">${nav.map(([id, t]) => `<button type="button" class="chip" data-go="${id}">${t}</button>`).join('')}</div>`;

  // 命宮
  o += `<h3 class="sec-t" id="zw-s-ming">命宮・你係個點嘅人</h3><div class="item">`;
  if (lms.borrowed) o += `<p class="zw-borrow">${D.empty.replace('{opp}', pl(a.palaces[lms.from].name) + '（' + starNames(lms) + '）')}</p>`;
  o += comboBox(lcombo, '命宮', lms.borrowed);
  lms.stars.forEach(s => {
    const S = D.stars[s.name]; if (!S) return;
    o += `<h4 class="zw-h4" style="margin-top:12px">${lms.borrowed ? '借' : ''}${s.name}${s.brightness ? '・' + s.brightness : ''}${!lms.borrowed ? muBadge(s.mutagen) : ''} <span class="pill">${S.kw}</span></h4><p>${S.core}</p><p>${starRead(s.name, '命宮')}</p>`;
    const bn = brightNote(s.name, '命宮', s.brightness);
    if (bn) o += `<p class="zw-sm"><b class="hl">亮度・${s.brightness}：</b>${bn}</p>`;
    else if (s.brightness && D.bright[s.brightness]) o += `<p class="zw-sm">亮度・${D.bright[s.brightness].t}</p>`;
    if (!lms.borrowed && s.mutagen) o += `<p class="zw-sm">${muBadge(s.mutagen)} ${D.mutagen[s.mutagen].命宮}</p>`;
  });
  const lmi = [...lp.minorStars, ...lp.adjectiveStars].filter(s => D.minor[s.name] && D.minor[s.name].k !== 'mid');
  if (lmi.length) o += `<p class="zw-sm">命宮輔星：${lmi.map(s => `<b>${s.name}</b>${s.mutagen ? '化' + s.mutagen : ''}（${D.minor[s.name].d.replace(/。$/, '')}）`).join('；')}。</p>`;
  const bp = a.palaces[ctx.body];
  o += `<p class="zw-sm">身宮喺<b>${pl(bp.name)}</b>${bp.name === '命宮' ? '（命身同宮：先天性格同後天發展一致，好專注、亦好固執）' : `：中年之後你會越嚟越重視「${palT(bp.name)}」`}。命主${esc(a.soul)}、身主${esc(a.body)}。</p></div>`;

  // 格局
  o += `<h3 class="sec-t" id="zw-s-pat">命盤格局</h3>`;
  if (ctx.pats.length) {
    o += `<p class="note">以下係按傳統格局規則喺你個盤搵到嘅組合（${ctx.pats.length} 個）。格局只係大方向，真正好壞仲要睇大限流年同你點樣用。</p><div class="zw-pats">`;
    o += ctx.pats.map(p => { const P = D.pattern[p.k]; return `<div class="zw-pat ${P.k}"><h4>${p.k}<small>${{good: '吉格', bad: '要留意', mix: '有好有唔好'}[P.k]}</small></h4><p class="zw-sm">${p.where}</p><p>${P.d}</p><p class="lv">感情：${P.love}</p></div>`; }).join('');
    o += `</div>`;
  } else o += `<div class="item"><p>你個盤冇明顯嘅經典格局。唔使擔心——大部分人都冇「特別格局」，命盤好壞主要睇主星組合同大限流年，平凡格局反而少大起大落。</p></div>`;

  // 夫妻宮
  o += `<h3 class="sec-t" id="zw-s-love" style="color:var(--rose)">夫妻宮・感情深入分析</h3><div class="item" style="border-color:#ff8fa866">`;
  o += `<p class="note">夫妻宮喺${sp.heavenlyStem}${sp.earthlyBranch}宮，${sp.majorStars.length ? '主星 ' + sp.majorStars.map(starTxt).join('、') : '冇主星'}${sp.minorStars.length ? '；輔星 ' + sp.minorStars.map(s => s.name + (s.mutagen ? '化' + s.mutagen : '')).join('、') : ''}${sp.changsheng12 ? '；長生十二神：' + sp.changsheng12 : ''}。</p>`;
  if (sms.borrowed) o += `<p class="zw-borrow">${D.empty.replace('{opp}', pl(a.palaces[sms.from].name) + '（' + starNames(sms) + '）')}</p>`;
  o += comboBox(scombo, '夫妻', sms.borrowed);
  sms.stars.forEach(s => { o += starBlock(s, '夫妻', sms.borrowed); });
  o += minorList(sp, '夫妻') + `</div>`;

  // 三方四正
  o += sanfangHtml(ctx);

  // 大限
  o += decHtml(ctx);

  // 十年流年
  o += `<h3 class="sec-t" id="zw-s-yr" style="color:var(--rose)">未來十年・流年感情</h3><div class="item"><p class="note">每年睇「流年夫妻宮」：有冇桃花星（紅鸞、天喜、天姚、咸池、貪狼、廉貞、流年鸞喜）、流年四化落點（化祿 +2、化權／化科 +1、化忌 −2，落流年夫妻或者流年命宮先計）、本命化忌、煞星，同埋大限有冇引動。分數越高，代表嗰年感情事越多、機會越大。</p><div class="zw-tl">`;
  const top = new Set(best.map(y => y.y));
  ctx.years.forEach((y, n) => {
    const pct = Math.max(6, Math.min(100, 50 + y.sc * 8));
    const rs = y.why.slice().sort((p, q) => Math.abs(q.v) - Math.abs(p.v)).slice(0, 5).map(w => `<span class="${w.v > 0 ? 'p' : 'n'}">${w.t} ${fmtSc(w.v)}</span>`).join('');
    o += `<div class="zw-yr${top.has(y.y) ? ' best' : ''}${y.sc <= -2 ? ' low' : ''}${n === 0 ? ' cur' : ''}"><div class="y">${y.y}<small>${y.gz}・${y.age}歲</small></div><div class="tr" role="img" aria-label="感情分 ${fmtSc(y.sc)}"><i style="width:${pct}%"></i></div><div class="sc">${fmtSc(y.sc)}</div>
      <div class="ex">${top.has(y.y) ? '<span class="st">★ 好年：</span>' : ''}${mood(y.sc)}。流年夫妻宮行到本命${pl(y.P.name)}（${y.ms.borrowed ? '借' : ''}${starNames(y.ms) || '空宮'}）。<div class="zw-rs">${rs}</div></div></div>`;
  });
  o += `</div></div>`;

  // 流月
  o += monHtml(ctx);

  // 事業錢財
  const gl = findPal(a, '官祿'), cb = findPal(a, '財帛');
  const short = (idx, k) => {
    const m = mainStars(a, idx), c = comboOf(m.stars);
    return (c ? `<p><b class="hl">${m.borrowed ? '借' : ''}${c.key}</b>：${firstSent(c.g)}</p>` : '') +
      (m.stars.map(s => `<p><b>${m.borrowed ? '借' : ''}${s.name}${s.brightness ? '・' + s.brightness : ''}</b>${!m.borrowed ? muBadge(s.mutagen) : ''}：${starRead(s.name, k)}${brightNote(s.name, k, s.brightness) ? ' ' + brightNote(s.name, k, s.brightness) : ''}${!m.borrowed && s.mutagen ? ' ' + D.mutagen[s.mutagen][k] : ''}</p>`).join('') || '<p>空宮，睇輔星。</p>');
  };
  o += `<h3 class="sec-t" id="zw-s-work">事業同錢財</h3><div class="grid2"><div class="item"><h3>官祿宮</h3>${short(gl, '官祿')}</div><div class="item"><h3>財帛宮</h3>${short(cb, '財帛')}</div></div>`;
  o += `<h3 class="sec-t">而家行緊嘅運</h3><div class="grid2">${decadalBox(ctx)}${yearlyBox(ctx)}</div>`;

  o += `<p class="note" style="margin-top:4px">誠實講：大限、流年、流月嘅感情分都係簡化咗嘅計分規則，只揀咗傳統上同感情最有關嘅幾個訊號（桃花星、四化落點、煞星、宮位重疊），未計宮干自化、飛星、小限等等。當佢係「邊段時間值得多啲留意感情」嘅參考，唔好當預言。</p>`;
  o += `<div class="item stack"><h3>想再深入？</h3><p class="note">撳下面個掣，會複製晒成個命盤（十二宮星曜、格局、大限同流年感情），你可以貼去任何 AI 問更具體嘅問題，例如「我同而家呢個對象啱唔啱」。</p><div class="row" id="zw-ai"></div></div>`;
  return o;
}

function sanfangHtml(ctx) {
  const { a } = ctx, { idx, tally, sc } = ctx.sf;
  let o = `<h3 class="sec-t" id="zw-s-sf" style="color:var(--rose)">夫妻宮三方四正</h3><div class="item">`;
  o += `<p class="note">紫微睇一個宮，要連埋「三方四正」一齊睇：本宮、對宮（正對面）、同埋兩個三合宮（相隔四格）。夫妻宮嘅三方四正就係<b>夫妻、官祿、遷移、福德</b>四個宮。</p>`;
  o += `<div class="zw-meter"><span class="p">吉星<b>${tally.good.length}</b></span><span class="l">桃花<b>${tally.love.length}</b></span><span class="n">煞星<b>${tally.bad.length}</b></span><span class="p">化祿<b>${tally.lu.length}</b></span><span>化權<b>${tally.quan.length}</b></span><span>化科<b>${tally.ke.length}</b></span><span class="n">化忌<b>${tally.ji.length}</b></span></div>`;
  const sum = [];
  if (sc >= 2) sum.push('整體嚟講，你感情嘅「外援」好強：吉星、祿星會照，就算夫妻宮本身有缺點，都有好多補救嘅力量。');
  else if (sc >= 0.5 && tally.bad.length >= 3) sum.push('整體嚟講，夫妻宮三方四正吉凶都有：有緣份、有助力，但煞星亦唔少，感情會係「好事多磨」，捱過磨合期就穩。');
  else if (sc >= 0.5) sum.push('整體嚟講，夫妻宮三方四正吉多過凶，感情底子唔差，用心經營就會順。');
  else if (sc > -1) sum.push('整體嚟講，夫妻宮三方四正吉凶參半，感情好壞好視乎你點樣處理，同埋揀咩人。');
  else sum.push('整體嚟講，夫妻宮三方四正煞忌較多，感情會有考驗；呢個唔係話你冇好姻緣，而係要更清醒去揀人、更願意溝通。');
  if (tally.love.length >= 2) sum.push(`桃花星會照（${tally.love.join('、')}），異性緣好，追求者唔少，揀人比搵人更重要。`);
  if (tally.ji.length) sum.push(`${tally.ji.join('、')}：化忌照入，代表喺呢方面你特別執著或者有虧欠感，係感情嘅功課。`);
  if (tally.lu.length) sum.push(`${tally.lu.join('、')}：化祿照入，感情有福氣、有緣份。`);
  if (tally.bad.length >= 3) sum.push(`煞星偏多（${tally.bad.join('、')}），容易有衝突、拖延或者落差，吵交時記得對事唔對人。`);
  o += sum.map(t => `<p>${t}</p>`).join('');
  o += `<div class="zw-sf">`;
  ['夫妻','官祿','遷移','福德'].forEach(k => {
    const i = idx[k], p = a.palaces[i], ms = mainStars(a, i);
    const role = k === '夫妻' ? '本宮' : k === '官祿' ? '對宮' : '三合';
    const st = ms.stars.map(s => s.name + (!ms.borrowed && s.mutagen ? '化' + s.mutagen : '')).join('、');
    const extra = allStars(p).filter(s => LUCKY.includes(s.name) || TOUGH.includes(s.name) || FLOWER.includes(s.name)).map(s => s.name).join('、');
    let t = '';
    const s0 = ms.stars[0];
    if (k === '夫妻') t = s0 ? `${D.stars[s0.name].loveLine}` : '本宮冇主星，感情模式要靠輔星同對宮。';
    else if (k === '官祿') t = s0 ? `${ms.stars.map(s => s.name).join('、')}從對宮照入，為你嘅感情加入「${D.stars[s0.name].kw}」嘅色彩。${D.work[s0.name]}` : '官祿宮空，事業對感情嘅牽動相對細。';
    else if (k === '遷移') t = s0 ? D.meet[s0.name] : '遷移宮空，識人靠機緣同朋友介紹。';
    else t = s0 ? starRead(s0.name, '福德') : '福德宮空，感情心態容易受伴侶影響。';
    o += `<div class="${k === '夫妻' ? 'me' : ''}"><h4>${pl(k)}<span class="role">${role} · ${p.heavenlyStem}${p.earthlyBranch}</span></h4><div class="stars">${ms.borrowed ? '借' : ''}${st || '空宮'}${extra ? ` <span class="zw-sm">｜${extra}</span>` : ''}</div><p class="zw-sm">${D.sanfang[k]}</p><p>${t}</p></div>`;
  });
  o += `</div>`;
  // 其他同感情有關嘅宮
  o += `<h4 class="zw-h4" style="margin-top:16px;color:var(--rose)">其他同感情有關嘅宮</h4><ul class="zw-ul">`;
  ['子女','兄弟'].forEach(k => {
    const i = findPal(a, k), ms = mainStars(a, i), p = a.palaces[i];
    const fl = allStars(p).filter(s => FLOWER.includes(s.name) || s.name === '天姚').map(s => s.name);
    const cs = p.changsheng12 === '沐浴' ? '，仲有沐浴（桃花地）' : '';
    const s0 = ms.stars[0];
    o += `<li><b>${pl(k)}（${ms.borrowed ? '借' : ''}${starNames(ms) || '空宮'}）</b>：${D.loveSide[k].replace(/^..宮：/, '')}${s0 ? ' ' + (k === '子女' ? starRead(s0.name, '子女') : firstSent(starRead(s0.name, '兄弟'), 2)) : ''}${fl.length ? ` 呢度有${fl.join('、')}${cs}，${k === '子女' ? '親密關係同桃花都較旺' : '朋友圈容易帶嚟桃花'}。` : cs ? ` 呢度${cs.slice(1)}，親密關係較浪漫。` : ''}</li>`;
  });
  o += `</ul></div>`;
  return o;
}

function decHtml(ctx) {
  const { a } = ctx;
  let o = `<h3 class="sec-t" id="zw-s-dec" style="color:var(--rose)">大限感情時間線・每十年</h3><div class="item"><p class="note">每十年（大限）會有一個「大限夫妻宮」，佢落喺本命邊一宮、有咩星、大限四化飛去邊度，就決定嗰十年嘅感情主題。粉紅色係你而家行緊嘅大限。</p><div class="zw-dec">`;
  ctx.decs.forEach(d => {
    const cls = ['zw-dc', d.sc >= 1 ? 'g' : d.sc < -0.5 ? 'b' : '', d.now ? 'now' : '', d.past ? 'past' : ''].join(' ');
    const st = starNames(d.ms) || '空宮';
    const theme = d.combo ? `「${d.combo.key}」組合：${noHead(firstSent(d.combo.夫妻))}` : d.theme.join('');
    const rs = d.why.slice().sort((p, q) => Math.abs(q.v) - Math.abs(p.v)).slice(0, 4).map(w => `<span class="${w.v > 0 ? 'p' : 'n'}">${w.t} ${fmtSc(w.v)}</span>`).join('');
    o += `<div class="${cls}"><div class="ag">${d.r[0]}–${d.r[1]}<small>${d.years[0]}–${d.years[1]}</small></div><div class="ln"></div><div class="bx">
      <div class="t">${pl(a.palaces[d.i].name)}大限 <span class="lab">${d.lab}</span>${d.now ? '<span class="nowt">而家</span>' : ''}</div>
      <p><b class="hl">大限夫妻：${d.ms.borrowed ? '借' : ''}${st}</b>　${theme}</p>
      <p class="zw-sm">${d.at}</p>
      ${d.lines.length ? `<p class="zw-sm">${d.lines.join(' ')}</p>` : ''}
      <p class="zw-sm">大限四化：${d.mu.map((s, j) => s + '化' + MU_ORDER[j]).join('、')}</p>
      ${rs ? `<div class="zw-rs">${rs}</div>` : ''}
    </div></div>`;
  });
  o += `</div></div>`;
  return o;
}

function monHtml(ctx) {
  const ms = ctx.mons;
  if (!ms || !ms.length) return '';
  let o = `<h3 class="sec-t" id="zw-s-mon" style="color:var(--rose)">流月・未來十二個月感情</h3><div class="item zw-mo"><p class="note">由今個農曆月開始計十二個月。每個月睇「流月夫妻宮」：有冇桃花星、月份四化落點、流年／流月鸞喜、羊陀煞星。呢個係最簡化嘅一層，當做「邊個月份適合主動、邊個月份宜低調」嘅提示就夠。</p><div class="zw-tl">`;
  ms.forEach(m => {
    const pct = Math.max(6, Math.min(100, 50 + m.sc * 9));
    o += `<div class="zw-yr${m.sc >= 2 ? ' best' : ''}${m.sc <= -1.5 ? ' low' : ''}${m.cur ? ' cur' : ''}"><div class="y">${m.nm}<small>${m.start} 起</small><small>${m.gz}月</small></div><div class="tr" role="img" aria-label="${m.nm}感情分 ${fmtSc(m.sc)}"><i style="width:${pct}%"></i></div><div class="sc">${fmtSc(m.sc)}</div><div class="ex">${m.cur ? '<span class="st">今個月：</span>' : ''}${monthLine(m)}</div></div>`;
  });
  return o + `</div></div>`;
}

function decadalBox(ctx) {
  const { a, h, sIdx } = ctx;
  const Dc = h.decadal, dp = a.palaces[Dc.index], ms = mainStars(a, Dc.index);
  let o = `<div class="item"><h3>大限 ${dp.decadal.range.join('–')} 歲</h3><p>呢十年嘅大限命宮行到本命<b>${pl(dp.name)}</b>（${dp.heavenlyStem}${dp.earthlyBranch}），重心偏向「${palT(dp.name)}」。`;
  if (ms.stars.length) o += `主星${ms.borrowed ? '（借對宮）' : ''}係${starNames(ms)}，你會更加活出${ms.stars.map(s => `「${D.stars[s.name] ? D.stars[s.name].kw : s.name}」`).join('同')}嘅一面。`;
  o += `</p><ul class="zw-ul">`;
  Dc.mutagen.forEach((star, j) => {
    const m = MU_ORDER[j], at = sIdx[star];
    if (at == null) return;
    const k = a.palaces[at].name;
    o += `<li>${muBadge(m)} 大限${star}化${m}入本命<b>${pl(k)}</b>：${muRead(m, k)}</li>`;
  });
  return o + '</ul></div>';
}
function yearlyBox(ctx) {
  const { a, h, sIdx } = ctx;
  const Y = h.yearly, yp = a.palaces[Y.index], ms = mainStars(a, Y.index);
  let o = `<div class="item"><h3>流年 ${Y.heavenlyStem}${Y.earthlyBranch}年</h3><p>今年流年命宮行到本命<b>${pl(yp.name)}</b>，今年特別多「${palT(yp.name)}」嘅事。`;
  if (ms.stars.length) o += `主星${ms.borrowed ? '（借對宮）' : ''}${starNames(ms)}：${firstSent(starRead(ms.stars[0].name, yp.name), 2)}`;
  o += `</p><ul class="zw-ul">`;
  Y.mutagen.forEach((star, j) => {
    const m = MU_ORDER[j], at = sIdx[star];
    if (at == null) return;
    const k = a.palaces[at].name, role = Y.palaceNames[at];
    o += `<li>${muBadge(m)} 流年${star}化${m}入本命<b>${pl(k)}</b>（流年${pl(role)}）：${muRead(m, role)}</li>`;
  });
  o += '</ul>';
  const ly = ctx.years[0];
  if (ly) {
    const ysp = a.palaces[ly.sp];
    const fl = (Y.stars[ly.sp] || []).filter(s => s.type === 'flower').map(s => s.name);
    o += `<p style="margin-top:8px"><b class="hl">今年感情：</b>流年夫妻宮喺本命${pl(ysp.name)}（${ly.ms.borrowed ? '借' : ''}${starNames(ly.ms) || '空宮'}）${fl.length ? '，有' + fl.join('、') + '飛入' : ''}。感情分 ${fmtSc(ly.sc)}：${mood(ly.sc)}。</p>`;
  }
  return o + '</div>';
}

/* ---------- 複製去問 AI ---------- */
function aiText(ctx) {
  const { a, b, ti, h } = ctx;
  const lines = [];
  lines.push(`性別：${a.gender}；陽曆：${a.solarDate} ${SHI[ti]}時（${SHI_T[ti]}）；農曆：${a.lunarDate}；八字：${a.chineseDate}`);
  lines.push(`五行局：${a.fiveElementsClass}；命主：${a.soul}；身主：${a.body}；生肖：${a.zodiac}`);
  if (b.noTime) lines.push('注意：出生時間不詳，呢個時辰係假設。');
  lines.push('', '【十二宮】');
  a.palaces.forEach(p => {
    const mi = p.minorStars.map(s => s.name + (s.mutagen ? '化' + s.mutagen : '')).join('、');
    const adj = p.adjectiveStars.map(s => s.name).join('、');
    lines.push(`${pl(p.name)}（${p.heavenlyStem}${p.earthlyBranch}${p.isBodyPalace ? '，身宮' : ''}，大限${p.decadal.range.join('-')}）：主星 ${p.majorStars.map(starTxt).join('、') || '空宮'}；輔星 ${mi || '無'}；雜曜 ${adj || '無'}；長生 ${p.changsheng12 || '—'}`);
  });
  lines.push('', '【格局】' + (ctx.pats.map(p => `${p.k}（${p.where}）`).join('；') || '無明顯格局'));
  const T = ctx.sf.tally;
  lines.push(`【夫妻宮三方四正（夫妻、官祿、遷移、福德）】吉星：${T.good.join('、') || '無'}；桃花：${T.love.join('、') || '無'}；煞星：${T.bad.join('、') || '無'}；四化：${[...T.lu, ...T.quan, ...T.ke, ...T.ji].join('、') || '無'}`);
  const Dc = h.decadal, Y = h.yearly;
  lines.push('', `【而家】虛歲${h.age.nominalAge}；大限命宮喺本命${pl(a.palaces[Dc.index].name)}（${a.palaces[Dc.index].decadal.range.join('-')}歲），大限四化：${Dc.mutagen.map((s, j) => s + '化' + MU_ORDER[j]).join('、')}`);
  lines.push(`流年${Y.heavenlyStem}${Y.earthlyBranch}：流年命宮喺本命${pl(a.palaces[Y.index].name)}，流年四化：${Y.mutagen.map((s, j) => s + '化' + MU_ORDER[j]).join('、')}`);
  lines.push('', '【每個大限嘅夫妻宮（簡化感情分）】');
  ctx.decs.forEach(d => lines.push(`${d.r[0]}-${d.r[1]}歲（${d.years[0]}-${d.years[1]}）${d.now ? '★而家' : ''}：大限夫妻喺本命${pl(a.palaces[d.dsp].name)}（${starNames(d.ms) || '空宮'}）｜${d.lab} ${fmtSc(d.sc)}｜${d.why.map(w => w.t).join('、') || '無特別訊號'}`));
  lines.push('', '【簡化感情分（每年流年夫妻宮）】');
  ctx.years.forEach(y => lines.push(`${y.y}（${y.gz}，${y.age}歲）：${fmtSc(y.sc)}｜流年夫妻喺本命${pl(y.P.name)}｜${y.why.map(w => w.t).join('、') || '無特別訊號'}`));
  if (ctx.mons.length) {
    lines.push('', '【流月（農曆）】');
    ctx.mons.forEach(m => lines.push(`${m.nm}（${m.start}起）：${fmtSc(m.sc)}｜流月夫妻喺本命${pl(m.P.name)}｜${m.why.map(w => w.t).join('、') || '無特別訊號'}`));
  }
  return F.aiPrompt({ method: '紫微斗數', question: '', context: '重點想了解感情：我會吸引咩類型嘅人、我喺感情入面嘅模式同盲點、未來幾年邊段時間感情機會最好。',
    body: lines.join('\n') });
}

/* ---------- 登記 ---------- */
F.register({
  id: 'ziwei',
  name: '紫微斗數',
  desc: '十二宮命盤：性格、格局、夫妻宮、每十年同每月嘅感情起伏',
  icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="4" y="4" width="40" height="40" rx="6" fill="#1c1630" stroke="#b8abd6" stroke-width="1.5"/><path d="M14 4v40M24 4v10M24 34v10M34 4v40M4 14h40M4 34h40M4 24h10M34 24h10" stroke="#b8abd6" stroke-opacity=".55" stroke-width="1.2"/><rect x="14" y="14" width="20" height="20" fill="#251d3e"/><path d="M24 15.5l2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6-4.5-4.2 6.1-.7z" fill="#f2c879"/><circle cx="9" cy="9" r="2" fill="#ff8fa8"/><circle cx="39" cy="39" r="1.6" fill="#f2c879"/></svg>',
  render(el) {
    root = el;
    if (!document.getElementById('zw-css')) { const s = document.createElement('style'); s.id = 'zw-css'; s.textContent = CSS; document.head.appendChild(s); }
    draw();
  }
});
F.onProfile(who => { if (who === 'me' && root) { st.ti = null; st.sel = null; draw(); } });
})();
