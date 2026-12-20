/* 易經 · 三錢法起卦、本卦/變卦/互卦、動爻解讀（朱熹《易學啟蒙》取爻法）
   解讀文字見 js/iching-data.js（本 app 自寫白話理解，卦辭爻辭原文待補）。 */
(function(){
'use strict';
const D = window.ICHING_DATA;
if (!window.F || !D) return;
const { TRIGRAMS: T, POS, HEX } = D;
const esc = F.esc;

/* ---------- 卦表 ---------- */
const BY_BITS = {};
HEX.forEach(h => { BY_BITS[[...T[h.lo].lines, ...T[h.up].lines].join('')] = h; });
const hexOf = bits => BY_BITS[bits.join('')];
const fullName = h => h.up === h.lo ? `${h.name}為${T[h.up].img}` : `${T[h.up].img}${T[h.lo].img}${h.name}`;
const NUM = ['初', '二', '三', '四', '五', '上'];
const lineName = (i, yang) => i === 0 ? `初${yang ? '九' : '六'}` : i === 5 ? `上${yang ? '九' : '六'}` : `${yang ? '九' : '六'}${NUM[i]}`;
const VAL = { 6: '老陰', 7: '少陽', 8: '少陰', 9: '老陽' };
/* 各方面嘅標籤同排序 */
const FL = { love: '感情', feel: '對方心意', back: '問復合', single: '單身桃花', work: '事業', money: '財運', study: '學業', health: '健康', travel: '出行', legal: '官非 / 是非', time: '時機' };
const ALL_F = ['love', 'feel', 'back', 'single', 'work', 'money', 'study', 'health', 'travel', 'legal', 'time'];
const RX = {
  single: /單身|脫單|桃花|識到|識人|遇到|暗戀|表白|曖昧|有冇人|新對象|追求|追佢|追到/,
  travel: /旅行|旅遊|出行|出國|去旅|行程|出差|公幹|飛去|搬屋|搬家|移民|交流團/,
  legal: /官非|官司|訴訟|告人|被告|律師|是非|小人|糾紛|被人講|投訴|爭拗|爭執|合約糾紛/
};
/* 問題 → 先睇邊幾方面 */
function focusKeys(a) {
  const q = a.q || '';
  let k;
  if (a.topic === 'love') {
    if (a.back) k = ['back', 'feel', 'love'];
    else if (a.intent === 'feel' || a.about === 'other') k = ['feel', 'love'];
    else if (RX.single.test(q)) k = ['single', 'love'];
    else k = ['love', 'feel'];
  } else if (a.topic === 'work') k = ['work'];
  else if (a.topic === 'study') k = ['study'];
  else if (a.topic === 'money') k = ['money'];
  else if (a.topic === 'health') k = ['health'];
  else if (RX.travel.test(q)) k = ['travel'];
  else if (RX.legal.test(q)) k = ['legal'];
  else k = [];
  if (a.topic !== 'love' && RX.travel.test(q) && !k.includes('travel')) k.push('travel');
  if (RX.legal.test(q) && !k.includes('legal')) k.unshift('legal');
  if (a.intent === 'when') k.unshift('time');
  return k;
}
const first = s => { const m = String(s).match(/^[^。！？]*[。！？]/); return m ? m[0] : String(s); };

/* ---------- 樣式 ---------- */
const CSS = `
#v-iching .ic-cast{display:grid;gap:22px;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:center}
@media(max-width:760px){#v-iching .ic-cast{grid-template-columns:1fr}}
#v-iching .ic-table{display:grid;gap:18px;justify-items:center;padding:18px 10px;border-radius:14px;
  background:radial-gradient(ellipse at 50% 40%,#2c2350 0%,#1c1630 70%);border:1px solid var(--line)}
#v-iching .ic-coins{display:flex;gap:clamp(12px,4vw,26px);justify-content:center;perspective:700px;min-height:110px;align-items:center}
#v-iching .ic-coin{width:clamp(70px,20vw,92px);aspect-ratio:1;position:relative;transform-style:preserve-3d;transition:transform .95s cubic-bezier(.2,.7,.2,1)}
#v-iching .ic-coin svg{position:absolute;inset:0;width:100%;height:100%;backface-visibility:hidden;-webkit-backface-visibility:hidden;filter:drop-shadow(0 6px 10px #0008)}
#v-iching .ic-coin .bk{transform:rotateY(180deg)}
#v-iching .ic-toss{animation:icToss .95s cubic-bezier(.3,.6,.3,1)}
@keyframes icToss{0%{transform:translateY(0)}40%{transform:translateY(-46px)}75%{transform:translateY(4px)}100%{transform:translateY(0)}}
#v-iching .ic-res{font-family:var(--serif);font-size:20px;color:var(--gold);min-height:1.6em;text-align:center}
#v-iching .ic-res small{color:var(--mute);font-family:var(--sans);font-size:14px;margin-inline-start:8px}
#v-iching .ic-build{display:grid;gap:10px;justify-items:center}
#v-iching .ic-build svg{width:100%;max-width:340px}
#v-iching .ic-btns{justify-content:center}
#v-iching .ic-hexes{display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr))}
#v-iching .ic-hex{display:grid;gap:8px;justify-items:center;text-align:center;background:var(--panel);border:1px solid var(--line);border-radius:var(--r);padding:18px 16px}
#v-iching .ic-hex.main{border-color:var(--gold);box-shadow:0 0 0 1px #f2c87933,0 10px 30px #0006}
#v-iching .ic-hex svg{width:150px}
#v-iching .ic-hex .nm{font-family:var(--serif);font-size:26px;color:var(--ink)}
#v-iching .ic-hex .nm small{display:block;font-size:14px;color:var(--mute);font-family:var(--sans);margin-top:4px}
#v-iching .ic-hex .role{font-size:13px;letter-spacing:.2em;color:var(--gold)}
#v-iching .ic-tri{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
#v-iching .ic-line{border-left:3px solid var(--line);padding-left:14px}
#v-iching .ic-line.focus{border-left-color:var(--rose)}
#v-iching .ic-line h4{font-family:var(--serif);font-size:18px;margin:0 0 4px}
#v-iching details.item>summary{cursor:pointer;font-weight:500}
#v-iching details.item[open]>summary{margin-bottom:6px}
#v-iching .ic-facet b{color:var(--rose);font-weight:500}
#v-iching .ic-legend{display:flex;gap:14px;flex-wrap:wrap;justify-content:center;font-size:13px;color:var(--mute)}
#v-iching .ic-xiang{margin:0;color:var(--mute);font-size:15px;line-height:1.75}
#v-iching .ic-fgrid{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr));margin-top:10px}
#v-iching .ic-f{background:#ffffff08;border:1px solid var(--line);border-radius:12px;padding:12px 14px}
#v-iching .ic-f h5{margin:0 0 4px;font-size:13px;letter-spacing:.12em;color:var(--gold);font-weight:500}
#v-iching .ic-f p{margin:0;line-height:1.75}
#v-iching .ic-f.key{border-color:#ff8fa866;background:#ff8fa80d}
#v-iching .ic-f.key h5{color:var(--rose)}
#v-iching .ic-lov{margin:.5em 0 0}
#v-iching .ic-lov b{color:var(--rose);font-weight:500}
#v-iching .ic-more{margin-top:8px}
#v-iching .ic-more summary{font-size:13px;color:var(--mute)}
#v-iching .item .ic-more.item{background:transparent;border:0;box-shadow:none;padding:4px 0 0;margin-top:12px}
#v-iching .ic-alt{grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr))}
#v-iching .ic-alt .ic-hex svg{width:110px}
#v-iching .ic-alt .ic-hex .nm{font-size:22px}
#v-iching .ic-legend i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-inline-end:5px;vertical-align:middle}
`;

/* ---------- 銅錢 SVG ---------- */
const coinFace = () => `<svg viewBox="0 0 100 100" class="fr" aria-hidden="true"><defs><radialGradient id="icg1" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fbe3a6"/><stop offset=".55" stop-color="#e1b25b"/><stop offset="1" stop-color="#9c7230"/></radialGradient></defs>
<circle cx="50" cy="50" r="47" fill="url(#icg1)" stroke="#7a5622" stroke-width="2"/><circle cx="50" cy="50" r="39" fill="none" stroke="#7a5622" stroke-width="1.5" opacity=".7"/>
<rect x="40" y="40" width="20" height="20" fill="#1c1630" stroke="#7a5622" stroke-width="2"/>
<g font-family="Noto Serif TC,serif" font-size="15" font-weight="700" fill="#5a3d14" text-anchor="middle"><text x="50" y="31">問</text><text x="50" y="81">卜</text><text x="74" y="56">寶</text><text x="26" y="56">通</text></g></svg>`;
const coinBack = () => `<svg viewBox="0 0 100 100" class="bk" aria-hidden="true"><defs><radialGradient id="icg2" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#f6d58f"/><stop offset=".55" stop-color="#cf9d48"/><stop offset="1" stop-color="#8a6128"/></radialGradient></defs>
<circle cx="50" cy="50" r="47" fill="url(#icg2)" stroke="#7a5622" stroke-width="2"/><circle cx="50" cy="50" r="39" fill="none" stroke="#7a5622" stroke-width="1.5" opacity=".7"/>
<rect x="40" y="40" width="20" height="20" fill="#1c1630" stroke="#7a5622" stroke-width="2"/>
<g fill="none" stroke="#6b4a1b" stroke-width="2.2" stroke-linecap="round"><path d="M50 18q6 6 0 12q-6 6 0 0"/><path d="M50 70q6 6 0 12"/><path d="M18 50q6-6 12 0"/><path d="M70 50q6-6 12 0"/>
<path d="M28 28q8 2 8 10"/><path d="M72 28q-8 2-8 10"/><path d="M28 72q8-2 8-10"/><path d="M72 72q-8-2-8-10"/></g></svg>`;

/* ---------- 卦圖 SVG ---------- */
/* bits: 0/1 ×6（下→上）；opt: moving[], changed[], focus[], w, ph（仲未擲嘅爻） */
function hexSVG(bits, opt = {}) {
  const W = opt.w || 150, H = 16, G = 12, n = 6;
  const tot = n * H + (n - 1) * G;
  const mv = opt.moving || [], ch = opt.changed || [], fo = opt.focus || [];
  let s = `<svg viewBox="-6 -6 ${W + 34} ${tot + 12}" role="img" aria-label="${esc(opt.label || '卦象')}">`;
  for (let i = 0; i < n; i++) {
    const y = (n - 1 - i) * (H + G);
    if (fo.includes(i)) s += `<rect x="-5" y="${y - 4}" width="${W + 10}" height="${H + 8}" rx="6" fill="#ff8fa822" stroke="#ff8fa8" stroke-opacity=".5"/>`;
    const b = bits[i];
    if (b == null) { s += `<rect x="0" y="${y}" width="${W}" height="${H}" rx="3" fill="none" stroke="#3a2f5c" stroke-dasharray="4 4"/>`; continue; }
    const col = mv.includes(i) ? '#ff8fa8' : ch.includes(i) ? '#b8abd6' : '#f2c879';
    if (b) s += `<rect x="0" y="${y}" width="${W}" height="${H}" rx="3" fill="${col}"/>`;
    else s += `<rect x="0" y="${y}" width="${W * .43}" height="${H}" rx="3" fill="${col}"/><rect x="${W * .57}" y="${y}" width="${W * .43}" height="${H}" rx="3" fill="${col}"/>`;
    if (mv.includes(i)) {
      const cx = W + 16, cy = y + H / 2;
      s += b ? `<circle cx="${cx}" cy="${cy}" r="6" fill="none" stroke="#ff8fa8" stroke-width="2.2"/>`
             : `<path d="M${cx - 5} ${cy - 5}l10 10M${cx + 5} ${cy - 5}l-10 10" stroke="#ff8fa8" stroke-width="2.4" stroke-linecap="round"/>`;
    }
  }
  return s + '</svg>';
}

/* 起卦過程圖：左邊爻位、右邊數值 */
function buildSVG(vals) {
  const W = 300, H = 18, G = 14, X = 70, LW = 150;
  let s = `<svg viewBox="0 0 ${W} ${6 * H + 5 * G + 4}" role="img" aria-label="已擲 ${vals.length} 爻">`;
  for (let i = 0; i < 6; i++) {
    const y = (5 - i) * (H + G) + 2, v = vals[i];
    s += `<text x="0" y="${y + 14}" fill="#b8abd6" font-size="14" font-family="Noto Sans TC,sans-serif">${NUM[i]}爻</text>`;
    if (v == null) { s += `<rect x="${X}" y="${y}" width="${LW}" height="${H}" rx="3" fill="none" stroke="#3a2f5c" stroke-dasharray="4 4"/>`; continue; }
    const yang = v % 2 === 1, mv = v === 6 || v === 9, col = mv ? '#ff8fa8' : '#f2c879';
    s += yang ? `<rect x="${X}" y="${y}" width="${LW}" height="${H}" rx="3" fill="${col}"/>`
              : `<rect x="${X}" y="${y}" width="${LW * .43}" height="${H}" rx="3" fill="${col}"/><rect x="${X + LW * .57}" y="${y}" width="${LW * .43}" height="${H}" rx="3" fill="${col}"/>`;
    s += `<text x="${X + LW + 12}" y="${y + 14}" fill="${mv ? '#ff8fa8' : '#f4eefc'}" font-size="14" font-family="Noto Sans TC,sans-serif">${v} ${VAL[v]}${mv ? ' 動' : ''}</text>`;
  }
  return s + '</svg>';
}

/* ---------- 爻嘅解讀（按位置、陰陽、當位、得中、有應、動靜同卦意生成） ---------- */
function lineInfo(bits, i) {
  const yang = !!bits[i];
  const proper = (i % 2 === 0) === yang;
  const central = i === 1 || i === 4;
  const j = i < 3 ? i + 3 : i - 3;
  const resp = bits[i] !== bits[j];
  let score = 0;
  if (proper) score += .4; else score -= .2;
  if (central) score += .7;
  if (resp) score += .3;
  if (i === 2) score -= .4;
  if (i === 5) score -= .3;
  return { yang, proper, central, resp, j, score };
}
const CTX = {
  pos: [
    ['好勢頭啱啱開始，唔好心急，先穩住根基', '先觀察、先準備，唔好一開始就落重注', '問題喺開頭已經見到苗頭，及早處理，損失最細'],
    ['喺自己範圍內做好本份，自然有人賞識', '守住中道，唔偏唔倚就冇大錯', '環境雖然唔好，但你喺位置上守得住，問題未算大'],
    ['順境入面最容易因自滿而過頭，要小心', '進退兩難嘅位，停一停先決定', '全卦最兇險嘅轉折位，唔好冒進'],
    ['接近成功，要謙虛、配合有權嗰個人', '靠近關鍵，但要識看人眉頭', '開始有轉機，但仲要謹慎行事'],
    ['全卦最好嘅位置，事情核心正向發展', '核心位置穩定，拿捏好分寸就得', '核心仲守得住，有能力帶領大家行出困局'],
    ['好嘢去到盡頭，要防樂極生悲，見好就收', '事情去到尾聲，唔好再加碼', '困局去到最尾，物極必反，最難嘅位置差唔多過咗']
  ]
};
function lineRead(h, bits, i, moving, topic) {
  const L = lineInfo(bits, i), P = POS[i];
  const nm = lineName(i, L.yang);
  const v = h.v > 0 ? 0 : h.v === 0 ? 1 : 2;
  const where = topic === 'love' ? P.love : (topic === 'work' || topic === 'study') ? P.work : P.role;
  /* 結構分析（陰陽、當位、得中、有應） */
  const parts = [];
  parts.push(`呢一爻係${P.name}爻，屬於${P.stage}：${where}。`);
  parts.push(L.yang ? '佢係陽爻，代表喺呢個位置用主動、直接、出力嘅方式去面對。' : '佢係陰爻，代表喺呢個位置以柔軟、等待、配合同接受為主。');
  parts.push(L.proper ? `${L.yang ? '陽爻居陽位' : '陰爻居陰位'}，做法同位置配合，名正言順。`
                      : `${L.yang ? '陽爻居陰位' : '陰爻居陽位'}，做法同處境有啲錯配——${L.yang ? '可能太硬、太急' : '可能太軟、太被動'}，要調整。`);
  if (L.central) parts.push('而且得中，分寸拿捏得好，係一個卦入面比較穩陣嘅位置。');
  parts.push(L.resp ? `同${NUM[L.j]}爻有應（一陰一陽互相呼應），代表${topic === 'love' ? '對方或者身邊人會有回應' : '有外援、有人呼應'}。`
                    : `同${NUM[L.j]}爻無應（同陰或同陽），代表呢段時間${topic === 'love' ? '回應唔多，要靠自己穩住' : '外援唔多，要靠自己'}。`);
  if (moving) parts.push(L.yang ? '呢個係動爻（老陽）：陽去到極點開始轉陰——目前嘅衝勁、硬撐就快要轉變，宜由進轉守、由硬轉柔。'
                                 : '呢個係動爻（老陰）：陰去到極點開始轉陽——忍咗咁耐、等咗咁耐，轉機出現，開始需要行動。');
  parts.push(`放喺「${h.name}・${h.key}」嘅大背景入面：${CTX.pos[i][v]}。`);
  const own = h.lines && h.lines[i];
  return { name: nm, gen: own ? own[0] : parts.join(''), love: own ? own[1] : '', anal: own ? parts.join('') : '', tip: P.tip, score: L.score };
}

/* ---------- 朱熹取爻法 ---------- */
function decide(vals) {
  const bits = vals.map(v => v % 2);
  const mv = vals.map((v, i) => (v === 6 || v === 9) ? i : -1).filter(i => i >= 0);
  const bian = bits.map((b, i) => mv.includes(i) ? 1 - b : b);
  const hu = [bits[1], bits[2], bits[3], bits[2], bits[3], bits[4]];
  const H = { ben: hexOf(bits), bian: hexOf(bian), hu: hexOf(hu), bits, bianBits: bian, huBits: hu, mv };
  const k = mv.length, still = [0,1,2,3,4,5].filter(i => !mv.includes(i));
  let r;
  if (k === 0) r = { main: 'ben', lines: [], rule: '冇動爻：以本卦嘅整體意思為主。事情暫時唔會有大變化，重點係睇清楚而家嘅局面。' };
  else if (k === 1) r = { main: 'ben', lines: [{ hex: 'ben', i: mv[0], moving: true }], rule: `一個動爻：以本卦呢個動爻（${lineName(mv[0], bits[mv[0]])}）為主，佢就係整件事嘅關鍵。` };
  else if (k === 2) r = { main: 'ben', lines: [{ hex: 'ben', i: mv[1], moving: true }, { hex: 'ben', i: mv[0], moving: true, minor: true }], rule: `兩個動爻：以上面嗰個（${lineName(mv[1], bits[mv[1]])}）為主，下面嗰個（${lineName(mv[0], bits[mv[0]])}）作參考。` };
  else if (k === 3) r = { main: 'both', lines: mv.map(i => ({ hex: 'ben', i, moving: true, minor: true })), rule: '三個動爻：本卦同變卦一齊睇——本卦係而家，變卦係去向，兩者同樣重要；三個動爻只作參考。' };
  else if (k === 4) r = { main: 'bian', lines: [{ hex: 'bian', i: still[0], moving: false }, { hex: 'bian', i: still[1], moving: false, minor: true }], rule: `四個動爻：改睇變卦入面兩個冇變嘅爻，以下面嗰個（${lineName(still[0], bian[still[0]])}）為主。` };
  else if (k === 5) r = { main: 'bian', lines: [{ hex: 'bian', i: still[0], moving: false }], rule: `五個動爻：改睇變卦入面唯一冇變嘅爻（${lineName(still[0], bian[still[0]])}）。` };
  else {
    const n = H.ben.n;
    if (n === 1) r = { main: 'yong', lines: [], rule: '六爻全動，而且係乾卦：睇「用九」——陽剛去到盡頭，識得唔爭做頭先吉。', yong: H.ben.yong };
    else if (n === 2) r = { main: 'yong', lines: [], rule: '六爻全動，而且係坤卦：睇「用六」——柔順去到盡頭，要守得長久、守得正。', yong: H.ben.yong };
    else r = { main: 'bian', lines: [], rule: '六爻全動：局面全面翻轉，以變卦為主，本卦已經係過去式。' };
  }
  return Object.assign(H, r);
}

/* ---------- 一句答案 ---------- */
function tierOf(s) { return s >= 1.3 ? 4 : s >= .5 ? 3 : s > -.5 ? 2 : s > -1.3 ? 1 : 0; }
function score(R) {
  const vb = R.ben.v, vc = R.bian.v;
  let s;
  if (R.main === 'ben') s = R.mv.length ? vb * .6 + vc * .4 : vb;
  else if (R.main === 'both') s = (vb + vc) / 2;
  else if (R.main === 'yong') s = 1.2;
  else s = vb * .3 + vc * .7;
  const f = R.lines.find(l => !l.minor);
  if (f) s += lineInfo(f.hex === 'ben' ? R.bits : R.bianBits, f.i).score * .6;
  return s;
}
function timing(R) {
  const f = R.lines.find(l => !l.minor);
  if (!R.mv.length) return '近排局面變化唔大，會維持一段時間';
  if (R.mv.length === 6) return '變化又急又大，短期內就會有轉變';
  const i = f ? f.i : R.mv[R.mv.length - 1];
  return ['時機仲早，要先打好基礎，唔會即刻發生', '時機仲早，要先打好基礎，唔會即刻發生', '就嚟到轉捩點，近期會有動靜', '就嚟到轉捩點，近期會有動靜', '時機差唔多成熟，把握眼前', '已經去到一個階段嘅尾聲，要快啲決定'][i];
}
const LEAD = {
  yesno: [
    ['而家機會好低，建議先停一停，唔好硬推。', '卦象話你知：今次唔係時候，勉強只會更攰。', '條件差得遠，先放低，照顧好自己再講。'],
    ['暫時偏向「未得」，條件未齊。', '有阻滯，未到成事嘅時候，要先拆走卡住嗰樣嘢。', '唔係完全冇可能，但而家推唔郁，等一等先。'],
    ['一半一半，結果好睇你接落嚟點做。', '未有定數，關鍵喺你下一步揀點行。', '可成可不成，要靠你補返欠缺嘅條件。'],
    ['有機會，偏向正面，但要你行動配合。', '傾向「會」，不過要你主動行多一步。', '形勢向好，用心推一推就有結果。'],
    ['機會好大，方向係「會」。', '卦象好正面，答案偏向「得」，放膽去。', '時機同勢頭都喺你嗰邊，把握住就成。']
  ],
  feel: [
    ['對方而家好難投入，唔好將期望全放喺佢身上。', '對方心思唔喺呢度，或者自身難保，冇心力回應。', '而家佢俾唔到你想要嘅回應，先保護好自己。'],
    ['對方有距離感，仲未打開心扉。', '對方有顧慮、有防備，好感未夠蓋過擔心。', '佢對你唔係冇感覺，但而家傾向保持距離。'],
    ['對方心情複雜，有好感亦有顧慮。', '對方未決定，有啲在乎你，亦有啲猶豫。', '佢嘅心意一半一半，睇你點樣令佢安心。'],
    ['對方有感覺，只係仲有少少保留。', '對方對你有好感，只係表達得含蓄。', '佢在乎你，等緊一個令佢放心嘅訊號。'],
    ['對方對你有好感，心意偏向正面。', '對方心入面有你，而且感覺幾強烈。', '佢同你有感應，你感受到嘅唔係錯覺。']
  ],
  back: [
    ['而家復合機會低，先照顧好自己。', '對方未準備好，而家追只會推得更遠。', '舊傷未癒，暫時放手對雙方都好。'],
    ['復合有難度，舊問題未解決。', '有阻礙，要先處理當初分開嘅原因。', '唔係冇可能，但而家條件未齊，唔好急。'],
    ['復合有一半機會，要先處理返當初嘅問題。', '有空間，但要雙方都肯改，唔係單靠你。', '仲有感情，但要用新方式相處先有將來。'],
    ['有復合嘅空間，但要慢慢重建。', '對方有回頭嘅念頭，一步一步嚟會有機會。', '機會唔細，先由朋友式嘅聯絡開始。'],
    ['復合機會幾大，雙方都有心。', '緣分未斷，主動行一步會有好回應。', '雙方都掛住對方，坦誠講清楚就有機會。']
  ],
  gen: [
    ['{t}上而家係低潮，先守住自己。', '{t}正喺難關，宜守不宜攻。', '{t}暫時唔順，退一步、保存實力最重要。'],
    ['{t}有阻滯，要小心處理。', '{t}有啲卡住，先搵出問題根源。', '{t}未算差，但而家要慢、要穩。'],
    ['{t}平穩中有變數，睇你點把握。', '{t}唔好唔壞，關鍵在於你點做。', '{t}處於過渡期，有機會亦有風險。'],
    ['{t}向好，順住勢頭行。', '{t}有進展，繼續努力會見到成果。', '{t}嘅勢頭幾好，可以主動啲。'],
    ['{t}大吉，好時機要把握。', '{t}運勢強，係出手嘅好時候。', '{t}順風順水，放膽向前。']
  ],
  choice: [
    ['卦象傾向穩陣、守住現有嗰邊，唔宜冒險。', '兩邊都唔理想，暫時唔揀可能好過揀錯。'],
    ['卦象傾向穩陣、揀有把握嗰邊。', '揀風險細啲、可以回頭嗰個選擇。'],
    ['兩邊都未算明朗，建議每個選擇各起一卦比較。', '未有明顯答案，揀你自己更心安嗰邊。'],
    ['卦象傾向向前、揀有發展嗰邊。', '揀令你成長嗰個，就算辛苦啲都值得。'],
    ['卦象好正面，揀你心入面真正想要嗰邊。', '大膽揀向前嗰個，時機喺你手。']
  ]
};
function answer(a, R, tier) {
  const fk = focusKeys(a).filter(k => k !== 'time');
  const t = a.topic === 'general' && fk.length ? FL[fk[0]] : (F.TOPIC[a.topic] || '整體');
  const love = a.topic === 'love';
  const seed = R.ben.n * 7 + (R.bian ? R.bian.n : 0) + R.mv.length;
  const pk = arr => arr[seed % arr.length];
  if (a.back && love) return pk(LEAD.back[tier]);
  const intent = a.intent === 'how' && /(點樣|如何|怎樣)[?？]?$/.test(a.q) && !/我(應該|可以|要)/.test(a.q) ? 'general' : a.intent;
  switch (intent) {
    case 'yesno': return pk(LEAD.yesno[tier]);
    case 'feel': return pk(LEAD.feel[tier]);
    case 'when': return (tier >= 3 ? '會嚟；' : tier <= 1 ? '唔好心急；' : '') + timing(R) + '。';
    case 'how': return '最好嘅做法：' + (R.main === 'bian' ? R.bian : R.ben).advice;
    case 'choice': return pk(LEAD.choice[tier]);
    default: return pk(LEAD.gen[tier]).replace('{t}', t);
  }
}

/* ---------- 介面 ---------- */
let root, state = { vals: [], busy: false, coinTurns: [0, 0, 0] };

function render(r) {
  root = r;
  if (!document.getElementById('ic-style')) { const st = document.createElement('style'); st.id = 'ic-style'; st.textContent = CSS; document.head.appendChild(st); }
  root.innerHTML = `
  <div class="head"><h2>易經</h2><p>用三個銅錢擲六次，由下而上起一個卦。睇本卦（而家）、變卦（去向）、互卦（隱藏因素），再按朱熹嘅取爻法搵出關鍵一爻。</p></div>
  <div class="panel stack">
    <label class="field"><span>你想問咩？（一次問一件事，越具體越好）</span><textarea id="ic-q" placeholder="例如：我同佢接落嚟三個月會唔會有進展？"></textarea></label>
    <label class="field"><span>背景（可選）</span><textarea id="ic-ctx" placeholder="例如：識咗半年，佢最近覆訊息慢咗"></textarea></label>
    <p class="note">擲之前靜一靜，心入面默念你嘅問題。花面（冇字）= 3，字面 = 2；三個加埋：6 老陰（動）、7 少陽、8 少陰、9 老陽（動）。</p>
  </div>
  <div class="panel">
    <div class="ic-cast">
      <div class="ic-table">
        <div class="ic-coins">${[0,1,2].map(i => `<div class="ic-wrap"><div class="ic-coin" data-i="${i}">${coinFace()}${coinBack()}</div></div>`).join('')}</div>
        <div class="ic-res" id="ic-res" aria-live="polite">準備好就擲第一爻</div>
      </div>
      <div class="ic-build">
        <div id="ic-build">${buildSVG([])}</div>
        <div class="row ic-btns">
          <button class="btn" id="ic-throw" type="button">擲（1 / 6）</button>
          <button class="btn ghost" id="ic-auto" type="button">自動擲</button>
          <button class="btn ghost small" id="ic-reset" type="button" hidden>重新起卦</button>
        </div>
      </div>
    </div>
  </div>
  <div class="out" id="ic-out" hidden></div>`;
  F.$('#ic-throw', root).onclick = () => throwOnce();
  F.$('#ic-auto', root).onclick = async () => { while (state.vals.length < 6) await throwOnce(true); };
  F.$('#ic-reset', root).onclick = reset;
  prefill();
}
function prefill() {
  const q = F.store.get('pendingQ', '');
  const ta = root && F.$('#ic-q', root);
  if (ta && q && !ta.value) ta.value = q;
}
function reset() {
  state.vals = [];
  F.$('#ic-build', root).innerHTML = buildSVG([]);
  F.$('#ic-res', root).textContent = '準備好就擲第一爻';
  F.$('#ic-out', root).hidden = true; F.$('#ic-out', root).innerHTML = '';
  F.$('#ic-reset', root).hidden = true;
  setBtns(false);
}
function setBtns(busy) {
  const n = state.vals.length;
  const t = F.$('#ic-throw', root), a = F.$('#ic-auto', root);
  t.disabled = a.disabled = busy || n >= 6;
  t.textContent = n >= 6 ? '已完成' : `擲（${n + 1} / 6）`;
}
async function throwOnce(fast) {
  if (state.busy || state.vals.length >= 6) return;
  state.busy = true; setBtns(true);
  const sides = [F.rnd(2), F.rnd(2), F.rnd(2)]; // 1 = 花面（3),0 = 字面（2)
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  F.$$('.ic-coin', root).forEach((c, k) => {
    state.coinTurns[k] += 3 + k;
    const deg = state.coinTurns[k] * 360 + (sides[k] ? 180 : 0);
    c.style.transitionDuration = fast ? '.6s' : '.95s';
    c.style.transform = `rotateY(${deg}deg) rotateX(${(F.rnd(20) - 10)}deg)`;
    const w = c.parentNode; w.classList.remove('ic-toss'); void w.offsetWidth; w.style.animationDuration = fast ? '.6s' : '.95s'; w.classList.add('ic-toss');
  });
  F.$('#ic-res', root).textContent = '⋯';
  await F.sleep(reduce ? 50 : fast ? 650 : 1000);
  const v = sides.reduce((s, x) => s + (x ? 3 : 2), 0);
  state.vals.push(v);
  const n = state.vals.length;
  F.$('#ic-res', root).innerHTML = `${NUM[n - 1]}爻：${sides.map(x => x ? '花' : '字').join('')} = ${v} ${VAL[v]}${v === 6 || v === 9 ? '<small>動爻</small>' : ''}`;
  F.$('#ic-build', root).innerHTML = buildSVG(state.vals);
  state.busy = false; setBtns(false);
  if (n === 6) { F.$('#ic-reset', root).hidden = false; await F.sleep(fast ? 300 : 400); showResult(); }
}

/* 各方面：keys 係今次重點（顯示喺上面），其餘收埋 */
function facetBlock(h, keys, opts = {}) {
  const fc = (k, key) => `<div class="ic-f${key ? ' key' : ''}"><h5>${FL[k]}</h5><p>${esc(h[k])}</p></div>`;
  const main = keys.filter(k => h[k]);
  if (opts.short) {
    const k = main[0] || 'love';
    return `<div class="ic-fgrid">${fc(k, true)}</div>`;
  }
  const rest = ALL_F.filter(k => !main.includes(k) && h[k]);
  let s = main.length ? `<div class="ic-fgrid">${main.map(k => fc(k, true)).join('')}</div>` : '';
  if (rest.length) s += `<details class="item ic-more"${main.length ? '' : ' open'}><summary>${main.length ? '其他方面' : '各方面'}（${rest.length}）</summary><div class="ic-fgrid">${rest.map(k => fc(k)).join('')}</div></details>`;
  return s;
}
function triLine(h) {
  const u = T[h.up], l = T[h.lo];
  return `<div class="ic-tri"><span class="pill">上卦 ${h.up}・${u.img}・${u.nature}</span><span class="pill">下卦 ${h.lo}・${l.img}・${l.nature}</span></div>`;
}

function showResult() {
  const q = F.$('#ic-q', root).value.trim(), ctx = F.$('#ic-ctx', root).value.trim();
  const a = F.analyze(q);
  const R = decide(state.vals);
  const S = score(R), tier = tierOf(S);
  const lead = answer(a, R, tier);
  const topic = a.topic;
  const keys = focusKeys(a);
  const mainHex = R.main === 'bian' ? R.bian : R.ben;
  const focusBen = R.lines.filter(l => l.hex === 'ben').map(l => l.i);
  const focusBian = R.lines.filter(l => l.hex === 'bian').map(l => l.i);
  const lineReads = R.lines.map(l => {
    const h = l.hex === 'ben' ? R.ben : R.bian, b = l.hex === 'ben' ? R.bits : R.bianBits;
    return Object.assign(lineRead(h, b, l.i, l.moving, topic), { minor: l.minor, hexName: h.name, where: l.hex });
  });
  /* 所有動爻（唔係主爻嘅都列出參考） */
  const extraMv = R.mv.filter(i => !R.lines.some(l => l.hex === 'ben' && l.i === i)).map(i => Object.assign(lineRead(R.ben, R.bits, i, true, topic), { minor: true, hexName: R.ben.name, where: 'ben' }));
  /* 錯卦（陰陽全反）、綜卦（上下倒轉） */
  const cuoBits = R.bits.map(b => 1 - b), zongBits = R.bits.slice().reverse();
  const cuo = hexOf(cuoBits), zong = hexOf(zongBits);

  const why = R.mv.length
    ? `本卦《${fullName(R.ben)}》講「${R.ben.key}」，${R.mv.length} 個動爻令佢變成《${fullName(R.bian)}》（${R.bian.key}）${R.main === 'bian' ? '，今次以變卦為主' : ''}。`
    : `得出《${fullName(R.ben)}》（${R.ben.key}），冇動爻，局面相對穩定。`;
  const worry = a.worry ? '<p class="note">你個問題帶住啲擔心。卦象只係反映而家嘅勢頭，唔係判決；睇完之後，揀一件你做得到嘅小事開始就夠。</p>' : '';

  const hexCard = (role, h, bits, opt) => `<div class="ic-hex${opt.main ? ' main' : ''}"><span class="role">${role}</span>${hexSVG(bits, Object.assign({ label: fullName(h) }, opt))}<div class="nm">${h.name}<small>第 ${h.n} 卦 · ${fullName(h)}</small></div>${opt.noTri ? '' : triLine(h)}<p class="note" style="margin:0">${esc(opt.sub)}</p></div>`;
  let html = `<div class="answer"><div class="lead">${esc(lead)}</div><p>${esc(why)}</p>${worry}</div>`;
  html += `<div class="ic-hexes">
    ${hexCard('本卦 · 而家', R.ben, R.bits, { moving: R.mv, focus: focusBen, main: R.main !== 'bian', sub: '事情目前嘅狀態' })}
    ${R.mv.length ? hexCard('變卦 · 去向', R.bian, R.bianBits, { changed: R.mv, focus: focusBian, main: R.main === 'bian' || R.main === 'both', sub: '動爻變化之後，事情嘅走向' }) : ''}
    ${hexCard('互卦 · 隱藏因素', R.hu, R.huBits, { sub: '由二至五爻組成，睇過程同暗湧' })}
  </div>
  <div class="ic-legend"><span><i style="background:#f2c879"></i>靜爻</span><span><i style="background:#ff8fa8"></i>動爻（○ 老陽 · × 老陰）</span><span><i style="background:#b8abd6"></i>變咗嘅爻</span><span><i style="background:#ff8fa822;border:1px solid #ff8fa8"></i>今次重點</span></div>`;

  html += `<div class="item"><span class="tag">今次點睇</span><p>${esc(R.rule)}</p><p class="note">取爻法參考朱熹《易學啟蒙》。卦辭、爻辭原文未收錄；以下全部係本 app 嘅現代白話解讀。</p></div>`;

  html += `<h3 class="sec-t">本卦 · 《${esc(fullName(R.ben))}》</h3>
  <div class="item"><p class="ic-xiang">${esc(R.ben.xiang || R.ben.img)}</p><p>${esc(R.ben.gist)}</p>${facetBlock(R.ben, keys.length ? keys : [])}</div>`;
  if (R.mv.length) html += `<h3 class="sec-t">變卦 · 《${esc(fullName(R.bian))}》</h3>
  <div class="item"><p class="ic-xiang">${esc(R.bian.xiang || R.bian.img)}</p><p>${esc(R.bian.gist)}</p>${facetBlock(R.bian, keys.length ? keys : ['love', 'work'])}</div>`;
  html += `<h3 class="sec-t">互卦 · 《${esc(fullName(R.hu))}》</h3>
  <div class="item"><p>表面之下，呢件事入面仲有「${esc(R.hu.key)}」嘅因素喺度運作：${esc(R.hu.gist)}</p>${facetBlock(R.hu, keys.filter(k => k !== 'time').length ? keys.filter(k => k !== 'time') : ['love'], { short: true })}</div>`;

  if (R.yong) html += `<h3 class="sec-t">${R.ben.n === 1 ? '用九' : '用六'}</h3><div class="item"><p>${esc(R.yong)}</p></div>`;
  const allLines = [...lineReads, ...extraMv];
  const loveFirst = topic === 'love';
  if (allLines.length) {
    html += `<h3 class="sec-t">${R.mv.length >= 4 ? '關鍵爻' : '動爻'}</h3><div class="stack">` + allLines.map(L => {
      const gen = `<p>${esc(L.gen)}</p>`, lov = L.love ? `<p class="ic-lov"><b>感情：</b>${esc(L.love)}</p>` : '';
      return `<div class="item ic-line${L.minor ? '' : ' focus'}"><h4>${L.minor ? '' : '<span class="tag">重點</span> '}${esc(L.hexName)}卦 ${esc(L.name)}${L.where === 'bian' ? '（變卦・靜爻）' : ''}</h4>${loveFirst && L.love ? `<p>${esc(L.love)}</p><p class="ic-lov"><b>整體：</b>${esc(L.gen)}</p>` : gen + lov}${L.anal ? `<details class="ic-more"><summary>爻位分析</summary><p class="note">${esc(L.anal)}</p></details>` : ''}</div>`;
    }).join('') + '</div>';
  }

  /* 錯卦、綜卦 */
  const altLove = topic === 'love';
  const cuoTxt = `錯卦係將六爻陰陽全部反轉，代表同一件事嘅「另一面」——你而家未必睇到、但同樣存在嘅力量。《${fullName(cuo)}》（${cuo.key}）提你：${first(altLove ? cuo.love : cuo.gist)}`;
  const zongTxt = zong.n === R.ben.n
    ? `綜卦係將成個卦上下倒轉，即係由對方或者另一個位置睇同一件事。《${fullName(R.ben)}》倒轉之後仍然係自己：無論由邊個角度睇，局面都一樣，大家其實面對緊同一樣嘢。`
    : `綜卦係將成個卦上下倒轉，即係由對方或者另一個位置睇同一件事。換咗角度，就變成《${fullName(zong)}》（${zong.key}）：${first(altLove ? zong.feel : zong.gist)}`;
  html += `<h3 class="sec-t">錯卦 · 綜卦（換個角度睇）</h3>
  <div class="ic-hexes ic-alt">
    ${hexCard('錯卦 · 另一面', cuo, cuoBits, { sub: '陰陽全反', noTri: true })}
    ${hexCard('綜卦 · 對方角度', zong, zongBits, { sub: '上下倒轉', noTri: true })}
  </div>
  <div class="item"><p>${esc(cuoTxt)}</p><p>${esc(zongTxt)}</p></div>`;

  const fl = lineReads.find(l => !l.minor);
  const advice = [mainHex.advice, fl ? `關鍵爻提你：${fl.tip}。` : '', R.mv.length && R.main !== 'bian' ? `方向上，事情會由「${R.ben.key}」走向「${R.bian.key}」：${R.bian.advice}` : '', R.hu.n !== mainHex.n ? `留意暗湧（互卦）：${R.hu.advice}` : ''].filter(Boolean);
  html += `<h3 class="sec-t">建議</h3><div class="item"><ul style="margin:0;padding-inline-start:1.2em">${advice.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
  html += `<div class="row" id="ic-ai"></div><p class="note">易經係幫你整理思緒嘅工具，唔係預言；同一個問題短時間內重複起卦，意義唔大。</p>`;

  const out = F.$('#ic-out', root);
  out.innerHTML = html; out.hidden = false;
  const linesTxt = state.vals.map((v, i) => `${lineName(i, v % 2)}=${v}（${VAL[v]}${v === 6 || v === 9 ? '，動' : ''}）`).join('；');
  const fk = keys.filter(k => mainHex[k]);
  const body = `起卦方法：三錢法
六爻（由下而上）：${linesTxt}
本卦：第${R.ben.n}卦《${fullName(R.ben)}》（上${R.ben.up}下${R.ben.lo}）
${R.mv.length ? `變卦：第${R.bian.n}卦《${fullName(R.bian)}》（上${R.bian.up}下${R.bian.lo}）\n` : ''}互卦：第${R.hu.n}卦《${fullName(R.hu)}》
錯卦：《${fullName(cuo)}》；綜卦：《${fullName(zong)}》
動爻：${R.mv.length ? R.mv.map(i => lineName(i, R.bits[i])).join('、') : '無'}
取爻（朱熹法）：${R.rule}
${fl ? `關鍵爻（App 解讀）：${fl.gen}${fl.love ? ' 感情：' + fl.love : ''}\n` : ''}${fk.length ? fk.map(k => `${FL[k]}（App 解讀）：${mainHex[k]}`).join('\n') + '\n' : ''}App 初步判斷：${lead}`;
  F.$('#ic-ai', root).appendChild(F.aiButton(() => F.aiPrompt({ method: '易經（三錢法）', question: q, context: ctx, body })));
  F.history.add({ method: '易經', title: q || '（冇寫問題）', summary: `${fullName(R.ben)}${R.mv.length ? ' → ' + fullName(R.bian) : ''}（動爻：${R.mv.length ? R.mv.map(i => lineName(i, R.bits[i])).join('、') : '無'}）\n${lead}` });
  out.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

const ICON = `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="#251d3e" stroke="#3a2f5c"/>
<g fill="#f2c879"><rect x="12" y="11" width="24" height="3.4" rx="1"/><rect x="12" y="17" width="10" height="3.4" rx="1"/><rect x="26" y="17" width="10" height="3.4" rx="1"/><rect x="12" y="23" width="24" height="3.4" rx="1"/></g>
<g fill="#ff8fa8"><rect x="12" y="29" width="10" height="3.4" rx="1"/><rect x="26" y="29" width="10" height="3.4" rx="1"/></g>
<rect x="12" y="35" width="24" height="3.4" rx="1" fill="#b8abd6"/></svg>`;

F.register({ id: 'iching', name: '易經', desc: '三個銅錢擲六次起卦，睇本卦、變卦同關鍵動爻。', icon: ICON, render, onShow: prefill });

/* 測試用 */
F._iching = { decide, hexOf, fullName, lineRead, score, tierOf, answer, BY_BITS };
})();
