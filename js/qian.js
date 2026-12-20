/* 求籤 · 搖籤筒 → 擲聖杯確認 → 解籤
   籤文係本 app 自己創作（js/qian-data.js），唔係任何廟宇嘅靈籤。 */
(function(){
'use strict';
const D = window.QIAN_DATA;
if (!window.F || !D) return;
const esc = F.esc;
const MAX_DRAW = 3;

const CN = '〇一二三四五六七八九';
const cn = n => n <= 10 ? (n === 10 ? '十' : CN[n]) : n < 20 ? '十' + (n % 10 ? CN[n % 10] : '') : CN[Math.floor(n / 10)] + '十' + (n % 10 ? CN[n % 10] : '');
const FIELD = { single: '單身', partner: '有伴', back: '復合', work: '事業', money: '財運', study: '學業', health: '健康', home: '家宅', travel: '出行', lost: '尋物', dispute: '是非' };
const ALL_F = Object.keys(FIELD);
const RX = {
  single: /單身|脫單|桃花|識到|識人|遇到|暗戀|表白|曖昧|有冇人|新對象|追求|追佢|追到/,
  partner: /男朋友|女朋友|男友|女友|老公|老婆|另一半|伴侶|拍拖|結婚|求婚|同居|婚姻|我哋/,
  lost: /唔見|遺失|失物|搵返|搵唔到|跌咗|丟咗|不見|搵唔番|搵番/,
  dispute: /是非|小人|官非|官司|訴訟|糾紛|被人講|投訴|爭拗|爭執|告/,
  home: /屋企|家宅|家人|裝修|搬屋|搬家|風水|買樓|租屋/,
  travel: /旅行|旅遊|出行|出國|行程|出差|公幹|飛去|移民|交流團/
};
/* 問題 → 先睇邊幾方面 */
function focusKeys(a) {
  const q = a.q || '';
  let k = [];
  if (RX.lost.test(q)) k.push('lost');
  if (RX.dispute.test(q)) k.push('dispute');
  if (a.topic === 'love') {
    const lv = a.back ? ['back', 'partner', 'single'] : RX.single.test(q) && !RX.partner.test(q) ? ['single', 'partner', 'back'] : RX.partner.test(q) ? ['partner', 'back', 'single'] : ['single', 'partner', 'back'];
    k.push(...lv);
  } else if (a.topic !== 'general') k.push(a.topic);
  if (RX.home.test(q) && !k.includes('home')) k.push('home');
  if (RX.travel.test(q) && !k.includes('travel')) k.push('travel');
  return k;
}
const GRADE_COL = { '上上': '#f2c879', '上吉': '#f2c879', '中吉': '#7fd6c2', '中平': '#b8abd6', '下': '#ff7a7a' };

const CSS = `
#v-qian .qn-stage{display:grid;grid-template-columns:minmax(0,260px) minmax(0,1fr);gap:26px;align-items:center}
@media(max-width:720px){#v-qian .qn-stage{grid-template-columns:1fr;justify-items:center;text-align:center}}
#v-qian .qn-tube{width:100%;max-width:240px;overflow:visible}
#v-qian .qn-tube .tb{transform-origin:100px 290px;transform-box:view-box}
#v-qian .qn-tube.shake .tb{animation:qnShake .22s ease-in-out infinite alternate}
@keyframes qnShake{0%{transform:rotate(-9deg) translateX(-4px)}100%{transform:rotate(9deg) translateX(4px)}}
#v-qian .qn-tube.shake .st{animation:qnRattle .11s linear infinite alternate}
@keyframes qnRattle{from{transform:translateY(0)}to{transform:translateY(-5px)}}
#v-qian .qn-tube .pick{transition:transform .9s cubic-bezier(.2,.8,.2,1.15),opacity .3s}
#v-qian .qn-tube .pick.up{transform:translateY(-80px)}
#v-qian .qn-side{display:grid;gap:14px}
#v-qian .qn-status{font-family:var(--serif);font-size:clamp(20px,3vw,26px);color:var(--gold);min-height:1.4em}
#v-qian .qn-sub{color:var(--mute);font-size:15px;min-height:1.5em}
#v-qian .qn-btns{gap:10px}
@media(max-width:720px){#v-qian .qn-btns{justify-content:center}}
#v-qian .qn-cups{display:flex;gap:18px;align-items:flex-end;min-height:84px}
@media(max-width:720px){#v-qian .qn-cups{justify-content:center}}
#v-qian .qn-cup{width:86px;height:70px}
#v-qian .qn-cup.toss{animation:qnToss .9s cubic-bezier(.3,.6,.3,1)}
#v-qian .qn-cup.toss:nth-child(2){animation-delay:.07s}
@keyframes qnToss{0%{transform:translateY(0) rotate(0)}45%{transform:translateY(-70px) rotate(300deg)}80%{transform:translateY(4px) rotate(700deg)}100%{transform:translateY(0) rotate(720deg)}}
#v-qian .qn-dots{display:flex;gap:6px}
#v-qian .qn-dots i{width:10px;height:10px;border-radius:50%;border:1px solid var(--line);display:block}
#v-qian .qn-dots i.on{background:var(--rose);border-color:var(--rose)}
#v-qian .qn-dots i.ok{background:var(--teal);border-color:var(--teal)}
#v-qian .qn-slip{position:relative;border-radius:18px;padding:clamp(20px,4vw,36px);
  background:radial-gradient(ellipse at 50% 0%,#4a1a2e 0%,#2a1222 60%,#1c1630 100%);
  border:1px solid #f2c87966;box-shadow:inset 0 0 0 6px #1c163066,inset 0 0 0 7px #f2c87944,0 14px 40px #0007}
#v-qian .qn-slip-h{display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;justify-content:space-between;margin-bottom:18px}
#v-qian .qn-no{font-family:var(--serif);font-size:clamp(22px,3vw,28px);color:var(--gold)}
#v-qian .qn-no small{display:block;font-family:var(--sans);font-size:13px;color:var(--mute);letter-spacing:.1em}
#v-qian .qn-seal{width:64px;height:64px;border-radius:12px;display:grid;place-items:center;font-family:var(--serif);font-weight:700;font-size:20px;line-height:1.05;text-align:center;border:2px solid currentColor;transform:rotate(-6deg)}
#v-qian .qn-poem{font-family:var(--serif);color:#fff4dc;margin:6px auto 10px;display:flex;justify-content:center}
#v-qian .qn-poem div{writing-mode:vertical-rl;text-orientation:upright;font-size:clamp(24px,2.6vw,30px);letter-spacing:.32em;line-height:2.1;display:flex;flex-direction:column;gap:4px}
#v-qian .qn-poem span{display:block;white-space:nowrap;padding:0 6px;border-left:1px dashed #f2c87933}
#v-qian .qn-poem span:last-child{border-left:0}
@media(max-width:720px){
  #v-qian .qn-poem div{writing-mode:horizontal-tb;flex-direction:column;gap:6px;text-align:center;font-size:22px;letter-spacing:.18em;line-height:1.7}
  #v-qian .qn-poem span{border:0;padding:0}
}
#v-qian .qn-title{text-align:center;color:var(--rose);font-family:var(--serif);font-size:18px;letter-spacing:.3em}
#v-qian .qn-story{text-align:center;color:var(--mute);font-size:15px;max-width:46ch;margin:10px auto 0}
#v-qian .qn-facet b{color:var(--rose);font-weight:500}
#v-qian .qn-mean{display:grid;gap:10px;margin:0;padding:0;list-style:none}
#v-qian .qn-mean li{display:grid;grid-template-columns:minmax(0,9.5em) minmax(0,1fr);gap:14px;align-items:baseline;padding:8px 0;border-bottom:1px dashed var(--line)}
#v-qian .qn-mean li:last-child{border-bottom:0}
#v-qian .qn-mean .pl{font-family:var(--serif);color:var(--gold);font-size:17px;letter-spacing:.08em}
@media(max-width:560px){#v-qian .qn-mean li{grid-template-columns:1fr;gap:2px}}
#v-qian .qn-tale{position:relative;font-family:var(--serif);line-height:1.95;font-size:16px;padding-inline-start:18px;border-inline-start:2px solid #f2c87955;margin:0}
#v-qian .qn-fgrid{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));margin-top:6px}
#v-qian .qn-f{background:#ffffff08;border:1px solid var(--line);border-radius:12px;padding:12px 14px}
#v-qian .qn-f h5{margin:0 0 4px;font-size:13px;letter-spacing:.12em;color:var(--gold);font-weight:500}
#v-qian .qn-f p{margin:0;line-height:1.75}
#v-qian .qn-f.key{border-color:#ff8fa866;background:#ff8fa80d}
#v-qian .qn-f.key h5{color:var(--rose)}
#v-qian details.item>summary{cursor:pointer;font-weight:500}
#v-qian details.item[open]>summary{margin-bottom:6px}
`;

/* ---------- SVG ---------- */
function tubeSVG() {
  const sticks = [];
  const xs = [62, 70, 78, 86, 94, 102, 110, 118, 126, 134, 74, 90, 106, 122, 98, 82];
  xs.forEach((x, i) => {
    const top = 52 + ((i * 37) % 44);
    sticks.push(`<g class="st" style="animation-delay:${(i % 5) * .03}s"><rect x="${x}" y="${top}" width="6" height="${220 - top}" rx="2" fill="${i % 3 ? '#e6cc94' : '#d9b978'}" stroke="#8a6128" stroke-width=".6"/><rect x="${x}" y="${top}" width="6" height="9" rx="2" fill="#c0392b" opacity=".85"/></g>`);
  });
  return `<svg class="qn-tube" viewBox="0 -20 200 320" role="img" aria-label="籤筒">
  <defs>
    <linearGradient id="qnT" x1="0" x2="1"><stop offset="0" stop-color="#5c1a26"/><stop offset=".35" stop-color="#9b2c3a"/><stop offset=".6" stop-color="#7d2030"/><stop offset="1" stop-color="#43121c"/></linearGradient>
    <linearGradient id="qnB" x1="0" x2="1"><stop offset="0" stop-color="#9c7230"/><stop offset=".4" stop-color="#f6d58f"/><stop offset="1" stop-color="#8a6128"/></linearGradient>
  </defs>
  <ellipse cx="100" cy="292" rx="70" ry="9" fill="#000" opacity=".35"/>
  <g class="tb">
    ${sticks.join('')}
    <g class="pick" id="qn-pick"><rect x="93.5" y="60" width="14" height="170" rx="3" fill="#f3dca6" stroke="#8a6128" stroke-width=".8"/><rect x="93.5" y="60" width="14" height="12" rx="3" fill="#ff8fa8"/><text id="qn-pick-n" x="100.5" y="88" font-size="11" fill="#5a3d14" text-anchor="middle" font-family="Noto Serif TC,serif" font-weight="700"></text></g>
    <path d="M52 140 L148 140 L142 282 Q100 292 58 282 Z" fill="url(#qnT)"/>
    <ellipse cx="100" cy="140" rx="48" ry="9" fill="#2a0d14" stroke="url(#qnB)" stroke-width="3"/>
    <rect x="53" y="156" width="94" height="6" fill="url(#qnB)"/>
    <rect x="57" y="262" width="86" height="6" fill="url(#qnB)"/>
    <circle cx="100" cy="210" r="27" fill="none" stroke="#f2c879" stroke-width="1.6" opacity=".9"/>
    <text x="100" y="221" font-size="30" fill="#f2c879" text-anchor="middle" font-family="Noto Serif TC,serif" font-weight="700">籤</text>
    <path d="M62 170 Q60 220 66 270" stroke="#fff" stroke-opacity=".12" stroke-width="6" fill="none"/>
  </g>
</svg>`;
}
/* 筊杯：flat = 平面向上（陽），否則凸面向上（陰） */
function cupSVG(flat, flip) {
  const tr = flip ? 'transform="translate(86 0) scale(-1 1)"' : '';
  const body = flat
    ? `<path d="M8 50 Q10 12 52 8 Q80 8 80 22 Q60 22 50 34 Q40 48 42 62 Q20 62 8 50Z" fill="#e8b27a" stroke="#7a3b1c" stroke-width="2"/>
       <path d="M18 48 Q22 22 52 16" stroke="#b7774a" stroke-width="2" fill="none" opacity=".7"/>`
    : `<path d="M8 50 Q10 12 52 8 Q80 8 80 22 Q60 22 50 34 Q40 48 42 62 Q20 62 8 50Z" fill="#b3202e" stroke="#5c0f17" stroke-width="2"/>
       <path d="M16 44 Q18 20 48 14" stroke="#fff" stroke-opacity=".35" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  return `<svg class="qn-cup" viewBox="0 0 86 70" aria-hidden="true"><g ${tr}>${body}</g></svg>`;
}

/* ---------- 文字 ---------- */
const LEAD = {
  yesno: [
    ['好大機會「會」，而且結果理想。', '籤意好正面：會成，放膽去。', '答案偏向「得」，天時地利都喺你嗰邊。'],
    ['機會幾大，方向正面。', '傾向「會」，順住勢行就得。', '有好機會，唔好猶豫太耐。'],
    ['有機會，但要你出力配合。', '會成，但唔係自己發生，要你行多一步。', '可以，不過要耐性同努力。'],
    ['未有定數，睇你接落嚟點做。', '一半一半，關鍵喺你點揀。', '暫時睇唔清，等多啲資訊先決定。'],
    ['暫時唔會順，唔好硬推。', '而家唔係時候，退一步好過撞板。', '籤意勸你停一停，條件未齊。']
  ],
  feel: [
    ['對方對你好有好感，心意正面。', '佢心入面有你，而且好明顯。', '對方同你有感應，你冇諗多。'],
    ['對方對你有好感，只係表達得含蓄。', '佢在乎你，但需要你俾多啲安全感。', '對方有意思，等緊一個合適時機。'],
    ['對方有感覺，但仲有顧慮。', '佢對你有好感，亦有啲現實上嘅擔心。', '對方心意未定，好感同猶豫並存。'],
    ['對方心情矛盾，未決定。', '佢自己都未清楚，唔好過度解讀。', '對方而家諗緊其他事，心未放喺感情度。'],
    ['對方而家心唔喺呢度，唔好期望太多。', '佢暫時俾唔到你想要嘅回應。', '對方有距離，先照顧好自己。']
  ],
  back: [
    ['復合機會好大，雙方都有心。', '緣分未斷，主動聯絡會有好回應。', '舊情仲喺度，坦誠講清楚就有機會。'],
    ['有復合嘅機會，但要慢慢重建。', '對方有回頭嘅念頭，唔好心急。', '機會唔細，先由朋友式嘅聯絡開始。'],
    ['有一半機會，要先處理返當初嘅問題。', '有空間，但要雙方都肯改。', '可以試，但唔可以用返舊模式相處。'],
    ['未有定數，舊問題未解決之前唔好急。', '對方未準備好，你都未必諗清楚。', '暫時睇唔清，先做好自己。'],
    ['而家復合機會低，先照顧好自己。', '對方已經向前行，放低先係對自己好。', '而家追只會推得更遠，先停一停。']
  ],
  when: [
    ['好快，就喺近期。', '時機已到，一兩個月內會見到。', '就嚟，準備好迎接。'],
    ['唔使等好耐，時機漸熟。', '大約一季之內會有動靜。', '快嚟，但仲要少少耐性。'],
    ['要等一段時間，唔好心急。', '要等條件齊，大約半年內慢慢成形。', '唔係即刻，但會嚟。'],
    ['仲未到時候，先做好準備。', '時機未成熟，等多一陣先。', '暫時未見，唔好計日子。'],
    ['短期內未見，宜先放低。', '而家唔係時候，遲啲再問。', '近期唔會有，專注其他事先。']
  ],
  gen: [
    ['{t}：大吉，好事臨門。', '{t}：上上之兆，把握機會。', '{t}：運勢極好，放膽向前。'],
    ['{t}：吉，順勢可成。', '{t}：好運幫你，順住行就得。', '{t}：形勢向好，可以主動啲。'],
    ['{t}：小吉，要配合努力。', '{t}：有運但要出力。', '{t}：穩中向好，一步步嚟。'],
    ['{t}：平，好壞睇你點做。', '{t}：唔好唔壞，關鍵在你。', '{t}：平穩中有變數，小心處理。'],
    ['{t}：有阻滯，宜守宜退。', '{t}：暫時唔順，保存實力。', '{t}：而家要慢，唔好硬推。']
  ],
  choice: [
    ['揀向前、主動嗰邊。', '揀你心入面最想要嗰個，籤意支持你。'],
    ['揀向前、主動嗰邊。', '揀有發展、令你成長嗰個。'],
    ['揀穩陣、有把握嗰邊。', '揀你準備得最好嗰個。'],
    ['揀穩陣、有把握嗰邊。', '兩邊都未明朗，揀可以回頭嗰個。'],
    ['暫時兩邊都唔好急住揀。', '而家揀容易錯，等一等先。']
  ]
};
function lead(a, q) {
  const idx = { '上上': 0, '上吉': 1, '中吉': 2, '中平': 3, '下': 4 }[q.g];
  const fk = focusKeys(a);
  const t = a.topic === 'general' && fk.length ? FIELD[fk[0]] : (F.TOPIC[a.topic] || '整體');
  const pk = arr => arr[(q.n * 7 + idx) % arr.length];
  if (a.back && a.topic === 'love') return pk(LEAD.back[idx]);
  const intent = a.intent === 'how' && /(點樣|如何|怎樣)[?？]?$/.test(a.q) && !/我(應該|可以|要)/.test(a.q) ? 'general' : a.intent;
  switch (intent) {
    case 'yesno': return pk(LEAD.yesno[idx]);
    case 'feel': return pk(LEAD.feel[idx]);
    case 'when': return pk(LEAD.when[idx]);
    case 'how': return '籤文建議：' + q.advice;
    case 'choice': return pk(LEAD.choice[idx]);
    default: return pk(LEAD.gen[idx]).replace('{t}', t);
  }
}

/* ---------- 介面 ---------- */
let root, st = { draw: 0, cur: null, busy: false, phase: 'idle' };

function render(r) {
  root = r;
  if (!document.getElementById('qn-style')) { const s = document.createElement('style'); s.id = 'qn-style'; s.textContent = CSS; document.head.appendChild(s); }
  root.innerHTML = `
  <div class="head"><h2>求籤</h2><p>心入面默念問題，搖籤筒搖出一支籤，再擲筊杯問「係咪呢支」。一平一凸係聖杯，先算確認；唔係就重新搖，最多三次。</p></div>
  <div class="panel stack">
    <label class="field"><span>你想問咩？</span><textarea id="qn-q" placeholder="例如：我同佢今年有冇機會一齊？"></textarea></label>
    <label class="field"><span>背景（可選）</span><textarea id="qn-ctx" placeholder="例如：我哋係舊同學，最近再聯絡返"></textarea></label>
  </div>
  <div class="panel">
    <div class="qn-stage">
      <div>${tubeSVG()}</div>
      <div class="qn-side">
        <div class="qn-dots" aria-label="搖籤次數">${Array.from({ length: MAX_DRAW }, () => '<i></i>').join('')}</div>
        <div class="qn-status" id="qn-status" aria-live="polite">誠心默念，準備搖籤</div>
        <div class="qn-sub" id="qn-sub">講清楚自己個名、想問嘅事，然後撳「搖籤」。</div>
        <div class="qn-cups" id="qn-cups" hidden></div>
        <div class="row qn-btns">
          <button class="btn rose" id="qn-shake" type="button">搖籤</button>
          <button class="btn" id="qn-cup" type="button" hidden>擲杯</button>
          <button class="btn ghost small" id="qn-reset" type="button" hidden>重新求籤</button>
        </div>
        <p class="note" style="margin:0">本 app 嘅 60 支籤文係原創，唔係觀音靈籤或者任何廟宇嘅籤。</p>
      </div>
    </div>
  </div>
  <div class="out" id="qn-out" hidden></div>`;
  F.$('#qn-shake', root).onclick = shake;
  F.$('#qn-cup', root).onclick = throwCups;
  F.$('#qn-reset', root).onclick = reset;
  prefill();
}
function prefill() {
  const q = F.store.get('pendingQ', '');
  const ta = root && F.$('#qn-q', root);
  if (ta && q && !ta.value) ta.value = q;
}
const $ = s => F.$(s, root);
function dots() { F.$$('.qn-dots i', root).forEach((d, i) => { d.className = i < st.draw ? (i === st.draw - 1 && st.phase === 'done' && st.ok ? 'ok' : 'on') : ''; }); }
function reset() {
  st = { draw: 0, cur: null, busy: false, phase: 'idle' };
  $('#qn-pick').classList.remove('up'); $('#qn-pick-n').textContent = '';
  $('#qn-status').textContent = '誠心默念，準備搖籤';
  $('#qn-sub').textContent = '講清楚自己個名、想問嘅事，然後撳「搖籤」。';
  $('#qn-cups').hidden = true; $('#qn-cups').innerHTML = '';
  $('#qn-shake').hidden = false; $('#qn-shake').disabled = false; $('#qn-shake').textContent = '搖籤';
  $('#qn-cup').hidden = true; $('#qn-reset').hidden = true;
  $('#qn-out').hidden = true; $('#qn-out').innerHTML = '';
  dots();
}
async function shake() {
  if (st.busy || st.draw >= MAX_DRAW) return;
  st.busy = true; $('#qn-shake').disabled = true;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pick = $('#qn-pick'); pick.classList.remove('up'); $('#qn-pick-n').textContent = '';
  $('#qn-cups').hidden = true;
  $('#qn-status').textContent = '搖緊⋯⋯'; $('#qn-sub').textContent = '沙沙沙⋯⋯';
  const tube = F.$('.qn-tube', root); tube.classList.add('shake');
  await F.sleep(reduce ? 60 : 1700);
  tube.classList.remove('shake');
  st.cur = D.Q[F.rnd(D.Q.length)];
  st.draw++; st.phase = 'drawn';
  $('#qn-pick-n').innerHTML = [...cn(st.cur.n)].map((c, i) => `<tspan x="100.5" dy="${i ? 12 : 0}">${c}</tspan>`).join('');
  pick.classList.add('up');
  await F.sleep(reduce ? 30 : 700);
  $('#qn-status').textContent = `跌咗第${cn(st.cur.n)}籤出嚟`;
  $('#qn-sub').textContent = '擲筊杯問一問：係咪呢一支？';
  $('#qn-shake').hidden = true; $('#qn-cup').hidden = false; $('#qn-cup').disabled = false;
  dots(); st.busy = false;
}
async function throwCups() {
  if (st.busy || st.phase !== 'drawn') return;
  st.busy = true; $('#qn-cup').disabled = true;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const a = F.rnd(2), b = F.rnd(2); // 1 = 平面向上
  const cups = $('#qn-cups'); cups.hidden = false;
  cups.innerHTML = cupSVG(F.rnd(2), false) + cupSVG(F.rnd(2), true);
  F.$$('.qn-cup', cups).forEach(c => c.classList.add('toss'));
  $('#qn-status').textContent = '擲杯⋯⋯'; $('#qn-sub').textContent = '';
  await F.sleep(reduce ? 60 : 1000);
  cups.innerHTML = cupSVG(a, false) + cupSVG(b, true);
  const holy = a !== b;
  if (holy) {
    st.phase = 'done'; st.ok = true; dots();
    $('#qn-status').textContent = '聖杯！一平一凸，確認係呢支籤';
    $('#qn-sub').textContent = '下面係籤文同解讀。';
    $('#qn-cup').hidden = true; $('#qn-reset').hidden = false;
    st.busy = false; await F.sleep(reduce ? 0 : 500); show(true);
    return;
  }
  const kind = a ? '笑杯（兩個平面向上）' : '陰杯（兩個凸面向上）';
  const why = a ? '傳統講法係「笑而不答」：可能問題未問清楚，或者答案你心中有數。' : '傳統講法係「唔係呢支」：時機或者籤唔啱。';
  if (st.draw >= MAX_DRAW) {
    st.phase = 'done'; st.ok = false; dots();
    $('#qn-status').textContent = `${kind}，三次都未得聖杯`;
    $('#qn-sub').textContent = '傳統上會建議改日再問，或者將問題問得具體啲。以下照第三支籤作參考。';
    $('#qn-cup').hidden = true; $('#qn-reset').hidden = false;
    st.busy = false; await F.sleep(reduce ? 0 : 500); show(false);
    return;
  }
  st.phase = 'retry';
  $('#qn-status').textContent = kind;
  $('#qn-sub').textContent = `${why}請重新搖籤（第 ${st.draw + 1} / ${MAX_DRAW} 次）。`;
  $('#qn-cup').hidden = true; $('#qn-shake').hidden = false; $('#qn-shake').disabled = false; $('#qn-shake').textContent = '重新搖籤';
  st.busy = false;
}

function show(confirmed) {
  const q = st.cur, qs = $('#qn-q').value.trim(), ctx = $('#qn-ctx').value.trim();
  const a = F.analyze(qs);
  const L = lead(a, q);
  const keys = focusKeys(a).filter(k => q[k]);
  const gcol = GRADE_COL[q.g];
  const worry = a.worry ? '<p class="note">你好似有啲擔心。籤文係提醒同方向，唔係判決；揀一件今日做得到嘅小事開始就好。</p>' : '';
  const note = confirmed ? '' : '<p class="note">今次三次都未得聖杯，呢支籤只作參考。</p>';
  const fc = (k, key) => `<div class="qn-f${key ? ' key' : ''}"><h5>${FIELD[k]}</h5><p>${esc(q[k])}</p></div>`;

  let html = `<div class="answer"><div class="lead">${esc(L)}</div><p>第${cn(q.n)}籤 · ${q.g} · 〈${esc(q.title)}〉——${esc(q.jie)}</p>${note}${worry}</div>`;
  html += `<div class="qn-slip">
    <div class="qn-slip-h"><div class="qn-no">第${cn(q.n)}籤<small>問卜原創籤 · 共六十首</small></div><div class="qn-seal" style="color:${gcol}">${q.g.length === 1 ? q.g : q.g[0] + '<br>' + q.g[1]}</div></div>
    <div class="qn-title">〈${esc(q.title)}〉</div>
    <div class="qn-poem" lang="zh-HK"><div>${q.poem.map(l => `<span>${esc(l)}</span>`).join('')}</div></div>
    <p class="qn-story">籤中意象：${esc(q.story)}</p>
  </div>`;
  if (q.meaning) html += `<h3 class="sec-t">籤意 · 逐句講</h3><div class="item"><ol class="qn-mean">${q.poem.map((l, i) => `<li><span class="pl">${esc(l)}</span><span>${esc(q.meaning[i])}</span></li>`).join('')}</ol></div>`;
  if (q.tale) html += `<h3 class="sec-t">典故</h3><div class="item"><p class="qn-tale">${esc(q.tale)}</p><p class="note" style="margin-bottom:0">典故為本 app 原創寓言，用嚟幫你代入籤意。</p></div>`;
  html += `<div class="item"><span class="tag">解曰</span><p>${esc(q.jie)}</p>${a.topic === 'love' || !keys.length ? `<p class="qn-facet"><b>感情總論：</b>${esc(q.love)}</p>` : ''}</div>`;
  const rest = ALL_F.filter(k => !keys.includes(k) && q[k]);
  if (keys.length) {
    html += `<h3 class="sec-t">你問嘅方面</h3><div class="qn-fgrid">${keys.map(k => fc(k, true)).join('')}</div>`;
    html += `<details class="item"><summary>其他方面（${rest.length}）</summary><div class="qn-fgrid">${rest.map(k => fc(k)).join('')}</div></details>`;
  } else {
    html += `<h3 class="sec-t">各方面</h3><div class="qn-fgrid">${rest.map(k => fc(k)).join('')}</div>`;
  }
  html += `<h3 class="sec-t">建議</h3><div class="item"><p>${esc(q.advice)}</p><p class="note">籤品：${q.g}（${esc(D.GRADES[q.g].desc)}）。${q.g === '下' || q.g === '中平' ? '下籤、平籤唔代表壞事一定發生，而係提你而家要小心、要調整。' : '好籤都要靠行動先會成真。'}</p></div>`;
  html += `<div class="row" id="qn-ai"></div><p class="note">求籤係幫你整理思緒同反思嘅工具，唔係預言。</p>`;
  const out = $('#qn-out'); out.innerHTML = html; out.hidden = false;
  const body = `求籤方法：搖籤筒，擲筊杯${confirmed ? '得聖杯確認' : '三次未得聖杯（只作參考）'}
籤號：第${q.n}籤（${q.g}）〈${q.title}〉
籤詩：${q.poem.join('，')}。
${q.meaning ? '籤意：' + q.meaning.join('') + '\n' : ''}典故：${q.tale || q.story}
解曰：${q.jie}
${(keys.length ? keys : ALL_F).filter(k => q[k]).map(k => `${FIELD[k]}：${q[k]}`).join('\n')}
建議：${q.advice}
（註：呢支係「問卜」app 原創籤文，唔係廟宇靈籤。）`;
  $('#qn-ai').appendChild(F.aiButton(() => F.aiPrompt({ method: '求籤', question: qs, context: ctx, body })));
  F.history.add({ method: '求籤', title: qs || '（冇寫問題）', summary: `第${q.n}籤 ${q.g}〈${q.title}〉${confirmed ? '' : '（未得聖杯）'}\n${L}` });
  out.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

const ICON = `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="#251d3e" stroke="#3a2f5c"/>
<g stroke="#8a6128" stroke-width=".5"><rect x="17" y="8" width="2.6" height="18" rx="1" fill="#f2c879"/><rect x="21" y="5" width="2.6" height="21" rx="1" fill="#f2c879"/><rect x="25" y="9" width="2.6" height="17" rx="1" fill="#f2c879"/><rect x="29" y="11" width="2.6" height="15" rx="1" fill="#f2c879"/></g>
<rect x="21" y="5" width="2.6" height="4" rx="1" fill="#ff8fa8"/>
<path d="M14 21h20l-2 19q-8 3-16 0z" fill="#ff8fa8"/><ellipse cx="24" cy="21" rx="10" ry="2.4" fill="#b8abd6"/>
<rect x="14.6" y="25" width="18.8" height="1.6" fill="#f2c879"/></svg>`;

F.register({ id: 'qian', name: '求籤', desc: '搖籤筒、擲聖杯，六十首原創籤詩解你心中事。', icon: ICON, render, onShow: prefill });
F._qian = { lead, cn, focusKeys };
})();
