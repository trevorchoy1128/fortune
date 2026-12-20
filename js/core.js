/* 問卜 · 核心:路由、個人資料、問題分析、歷史、共用工具。
   模組用 F.register({...}) 登記,詳見 README.md「模組規範」。 */
(function(){
'use strict';
const F = window.F = {};
const $ = F.$ = (s, r = document) => r.querySelector(s);
F.$$ = (s, r = document) => [...r.querySelectorAll(s)];
F.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
F.rnd = n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
F.shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = F.rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
F.pick = arr => arr[F.rnd(arr.length)];
F.sleep = ms => new Promise(r => setTimeout(r, ms));

/* 本機儲存(可能唔用得,全部包 try) */
F.store = {
  get(k, d) { try { const v = localStorage.getItem('fortune:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('fortune:' + k, JSON.stringify(v)); } catch (e) {} }
};

F.toast = msg => { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2200); };
F.copy = async text => {
  try { await navigator.clipboard.writeText(text); F.toast('已複製'); return true; }
  catch (e) {
    const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (_) {}
    ta.remove(); F.toast(ok ? '已複製' : '複製唔到,請手動選取'); return ok;
  }
};

/* 簡轉繁(只涵蓋命理常見字) */
const S2T = {'杀':'殺','伤':'傷','财':'財','劫':'劫','纳':'納','炉':'爐','剑':'劍','头':'頭','灯':'燈','涧':'澗','钏':'釧','杨':'楊','腊':'臘','长':'長','流':'流','霹':'霹','雳':'靂','壁':'壁','泽':'澤','钗':'釵','箔':'箔','细':'細','驿':'驛','栢':'柏','树':'樹','炉':'爐','顶':'頂','亥':'亥','阴':'陰','阳':'陽','养':'養','临':'臨','冲':'沖','刑':'刑','带':'帶','禄':'祿','帝':'帝','旺':'旺','绝':'絕','胎':'胎','墓':'墓','病':'病','衰':'衰','死':'死','岁':'歲','运':'運','财':'財','门':'門','开':'開','间':'間','历':'曆','时':'時','龙':'龍','马':'馬','鸡':'雞','猪':'豬','亏':'虧','余':'餘','钱':'錢','节':'節','气':'氣','红':'紅','鸾':'鸞','喜':'喜','华':'華','盖':'蓋','贵':'貴','乙':'乙','驿':'驛','劫':'劫','煞':'煞','将':'將','贵':'貴','学':'學','堂':'堂','词':'詞','馆':'館','国':'國','印':'印','桃':'桃','孤':'孤','辰':'辰','寡':'寡','宿':'宿','阳':'陽','刃':'刃','羊':'羊','魁':'魁','罡':'罡','金':'金','舆':'輿','禄':'祿','亡':'亡','神':'神','灾':'災','月':'月','德':'德','合':'合','空':'空','亡':'亡','丧':'喪','门':'門','吊':'弔','客':'客','勾':'勾','绞':'絞','钩':'鉤','岁':'歲','破':'破','白':'白','虎':'虎','天':'天','医':'醫','福':'福','星':'星'};
F.s2t = s => String(s ?? '').replace(/./g, c => S2T[c] || c);

/* 城市(經度、緯度、時區) */
F.CITIES = [
  ['香港',114.17,22.32,8],['澳門',113.54,22.2,8],['台北',121.56,25.04,8],['廣州',113.26,23.13,8],['深圳',114.06,22.54,8],
  ['上海',121.47,31.23,8],['北京',116.4,39.9,8],['新加坡',103.82,1.35,8],['吉隆坡',101.69,3.14,8],['東京',139.69,35.69,9],
  ['首爾',126.98,37.57,9],['曼谷',100.5,13.75,7],['悉尼',151.21,-33.87,10],['墨爾本',144.96,-37.81,10],['布里斯本',153.03,-27.47,10],
  ['奧克蘭',174.76,-36.85,12],['倫敦',-0.13,51.51,0],['溫哥華',-123.12,49.28,-8],['多倫多',-79.38,43.65,-5],['紐約',-74.0,40.71,-5],
  ['洛杉磯',-118.24,34.05,-8],['三藩市',-122.42,37.77,-8]
];
F.city = name => { const c = F.CITIES.find(x => x[0] === name) || F.CITIES[0]; return {name:c[0], lon:c[1], lat:c[2], tz:c[3]}; };

/* 個人資料 */
const EMPTY = {name:'', gender:'男', date:'', time:'', noTime:false, city:'香港', solar:false};
F.profile = (who = 'me') => ({...EMPTY, ...F.store.get('profile:' + who, {})});
F.hasProfile = (who = 'me') => !!F.profile(who).date;
const profCbs = [];
F.onProfile = cb => profCbs.push(cb);
F.saveProfile = (who, p) => { F.store.set('profile:' + who, p); profCbs.forEach(cb => { try { cb(who, p); } catch (e) { console.error(e); } }); };

/* 出生時間:回傳 Date(當地鐘錶時間)、真太陽時修正後嘅時分,同埋 iztro 時辰 index(0 早子 … 12 晚子) */
F.birth = (who = 'me') => {
  const p = F.profile(who);
  if (!p.date) return null;
  const [y, m, d] = p.date.split('-').map(Number);
  let [hh, mm] = (p.noTime || !p.time ? '12:00' : p.time).split(':').map(Number);
  const c = F.city(p.city);
  let mins = hh * 60 + mm, corr = 0;
  if (p.solar && !p.noTime) {
    const doy = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 0)) / 864e5);
    const B = 2 * Math.PI * (doy - 81) / 364;
    const eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
    corr = Math.round((c.lon - c.tz * 15) * 4 + eot);
    mins += corr;
  }
  const dt = new Date(y, m - 1, d, 0, mins);
  const H = dt.getHours(), M = dt.getMinutes();
  const idx = H === 23 ? 12 : Math.floor((H + 1) / 2);
  const ZHI = '子丑寅卯辰巳午未申酉戌亥子';
  return { p, y, m, d, hour: hh, minute: mm, solarDate: dt, adjHour: H, adjMinute: M, corr, timeIndex: idx,
    shichen: ZHI[idx] + '時', noTime: p.noTime || !p.time, gender: p.gender, city: c,
    dateStr: `${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}` };
};

/* 問題分析 */
const KW = {
  love:/感情|愛|拍拖|男朋友|女朋友|男友|女友|復合|曖昧|表白|結婚|婚|桃花|喜歡|鍾意|中意|分手|對象|伴侶|老公|老婆|前度|戀|約會|追|佢|他|她|暗戀|單身|脫單|另一半|緣分|人緣/,
  work:/工作|事業|返工|老闆|上司|同事|升職|轉工|辭職|面試|生意|創業|公司|職|加人工|offer|project|項目/i,
  money:/錢|財|投資|收入|人工|股票|買樓|樓|債|儲蓄|賺/,
  study:/考試|DSE|讀書|成績|學業|大學|功課|升學|進修|論文|學位/i,
  health:/健康|身體|病|瞓|睡|減肥|手術/
};
const INTENT = [
  ['when', /幾時|什麼時候|甚麼時候|何時|多久|幾耐|幾多年|哪一年/],
  ['feel', /點諗|怎麼想|點睇我|對我|心意|感覺|喜歡我|鍾意我|中意我|愛我|在乎/],
  ['choice', /定係|還是|抑或|或者.*定|A.*B|揀邊|選哪/],
  ['how', /點樣|怎樣|如何|點做|點算|怎麼辦|應該點|可以點/],
  ['yesno', /會唔會|會不會|應唔應該|應不應該|可唔可以|可不可以|能否|是否|有冇|有沒有|得唔得|係咪|是不是|嗎[?？]?$|咩[?？]?$|呢[?？]?$/]
];
F.TOPIC = {love:'感情', work:'事業', money:'財運', study:'學業', health:'健康', general:'整體'};
F.analyze = (q = '') => {
  q = String(q).trim();
  let topic = 'general';
  for (const k of ['love','work','money','study','health']) if (KW[k].test(q)) { topic = k; break; }
  let intent = 'general';
  for (const [k, re] of INTENT) if (re.test(q)) { intent = k; break; }
  const about = /佢|他|她|對方|對我/.test(q) ? 'other' : /我哋|我們|我同|兩個/.test(q) ? 'us' : 'me';
  const worry = /擔心|驚|怕|焦慮|迷惘|唔開心|難過|放棄|攰|累|痛|傷心|失戀|分手|唔知點/.test(q);
  const back = /復合|返轉頭|回頭|前度|舊情/.test(q);
  return { q, topic, intent, about, worry, back, empty: !q };
};

/* 「複製去問 AI」 */
F.aiPrompt = ({ method, question, context = '', body }) =>
`我用咗「${method}」占卜,想你幫我深入解讀,用廣東話答。
${question ? '我嘅問題:' + question + '\n' : ''}${context ? '背景:' + context + '\n' : ''}
${body}

請你:
1. 先用一兩句直接回答我嘅問題;
2. 解釋每個重點同我問題嘅關係;
3. 畀我具體可以做嘅建議;
4. 唔好斷言你無法知道嘅事實(例如對方有冇另一半),當呢個係幫我反思嘅工具。`;
F.aiButton = (getText, label = '複製去問 AI') => {
  const b = document.createElement('button');
  b.className = 'btn ghost'; b.type = 'button'; b.textContent = label;
  b.addEventListener('click', () => F.copy(getText()));
  return b;
};

/* 歷史 */
F.history = {
  list: () => F.store.get('history', []),
  add(e) { const h = F.history.list(); h.unshift({ t: Date.now(), ...e }); F.store.set('history', h.slice(0, 60)); },
  clear() { F.store.set('history', []); }
};

/* 模組登記同路由 */
const MODS = F.MODS = [];
F.register = m => { MODS.push(m); };
const fmtDate = t => { const d = new Date(t); return `${d.getFullYear()}年${d.getMonth()+1}月${d.getDate()}日 ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`; };

const ORDER = ['tarot','ziwei','bazi','match','iching','qian','number','astro','name'];
function sorted() { return MODS.slice().sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id)); }

function buildNav() {
  const nav = $('#nav');
  nav.innerHTML = `<a href="#home">首頁</a>` + sorted().map(m => `<a href="#${m.id}">${F.esc(m.name)}</a>`).join('') + `<a href="#history">紀錄</a>`;
}
function buildHome() {
  $('#tiles').innerHTML = sorted().map(m => `<a class="tile" href="#${m.id}">${m.icon || ''}<b>${F.esc(m.name)}</b><span>${F.esc(m.desc || '')}</span></a>`).join('');
}
function renderHistory() {
  const h = F.history.list(), el = $('#hist-list');
  if (!h.length) { el.innerHTML = '<p class="note">未有紀錄。每次占卜完會自動儲存喺呢部裝置。</p>'; return; }
  el.innerHTML = h.map((e, i) => `<details class="item"><summary><span class="tag">${F.esc(e.method || '')}</span> ${F.esc(e.title || '')} <span class="note">· ${fmtDate(e.t)}</span></summary><p>${F.esc(e.summary || '').replace(/\n/g, '<br>')}</p></details>`).join('');
}
const inited = new Set();
function route() {
  let id = location.hash.slice(1) || 'home';
  if (!$('#v-' + id)) id = 'home';
  F.$$('.view').forEach(v => v.hidden = v.id !== 'v-' + id);
  F.$$('#nav a').forEach(a => { if (a.getAttribute('href') === '#' + id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  const cur = $('#nav a[aria-current]'); cur && cur.scrollIntoView({ block: 'nearest', inline: 'center' });
  if (id === 'history') renderHistory();
  const m = MODS.find(x => x.id === id);
  if (m && !inited.has(id)) {
    inited.add(id);
    try { m.render($('#v-' + id)); }
    catch (e) { console.error(e); $('#v-' + id).innerHTML = `<div class="panel">呢部分載入出錯:${F.esc(e.message)}</div>`; }
  }
  if (m && m.onShow) try { m.onShow(); } catch (e) { console.error(e); }
  window.scrollTo(0, 0);
}
F.go = id => { location.hash = id; };

/* 個人資料對話框 */
function cityOpts(sel) { return F.CITIES.map(c => `<option${c[0] === sel ? ' selected' : ''}>${c[0]}</option>`).join(''); }
F.openProfile = (who = 'me') => {
  const dlg = $('#prof');
  const fill = w => {
    const p = F.profile(w);
    $('#pf-who').textContent = w === 'me' ? '我嘅資料' : '對方資料';
    F.$$('#prof .tabs .chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.w === w));
    dlg.dataset.who = w;
    $('#pf-name').value = p.name; $('#pf-gender').value = p.gender; $('#pf-date').value = p.date;
    $('#pf-time').value = p.time; $('#pf-notime').checked = p.noTime; $('#pf-city').innerHTML = cityOpts(p.city); $('#pf-solar').checked = p.solar;
  };
  fill(who);
  dlg.onclick = e => { const c = e.target.closest('.chip[data-w]'); if (c) fill(c.dataset.w); };
  $('#pf-save').onclick = e => {
    e.preventDefault();
    const w = dlg.dataset.who;
    F.saveProfile(w, { name: $('#pf-name').value.trim(), gender: $('#pf-gender').value, date: $('#pf-date').value, time: $('#pf-time').value,
      noTime: $('#pf-notime').checked, city: $('#pf-city').value, solar: $('#pf-solar').checked });
    dlg.close(); F.toast('已儲存');
  };
  $('#pf-cancel').onclick = () => dlg.close();
  dlg.showModal();
};
/* 模組用:顯示「需要出生資料」提示 */
F.needProfile = (who = 'me', what = '呢個占卜') => `<div class="panel stack"><h3>${what}需要${who === 'me' ? '你' : '對方'}嘅出生資料</h3><p class="note">日期、時間同出生地點只會儲存喺呢部裝置。</p><div><button class="btn" type="button" onclick="F.openProfile('${who}')">填寫${who === 'me' ? '我' : '對方'}嘅資料</button></div></div>`;
F.profileLine = (who = 'me') => {
  const b = F.birth(who); if (!b) return '';
  const p = b.p;
  return `${p.name ? F.esc(p.name) + ' · ' : ''}${p.gender} · ${b.y}年${b.m}月${b.d}日 ${b.noTime ? '時間不詳' : p.time}${p.solar && !b.noTime ? `(真太陽時 ${String(b.adjHour).padStart(2,'0')}:${String(b.adjMinute).padStart(2,'0')})` : ''} · ${F.esc(p.city)}`;
};

/* ?demo:載入示範資料(測試同預覽用) */
if (/[?&]demo\b/.test(location.search)) {
  F.store.set('profile:me', { name: '示範', gender: '男', date: '2001-11-28', time: '11:00', noTime: false, city: '香港', solar: false });
  F.store.set('profile:partner', { name: '對方示範', gender: '女', date: '2002-05-14', time: '20:30', noTime: false, city: '香港', solar: false });
}

document.addEventListener('DOMContentLoaded', () => {
  buildNav(); buildHome();
  $('#btn-prof').onclick = () => F.openProfile('me');
  $('#home-go').onclick = () => {
    const q = $('#home-q').value.trim();
    F.store.set('pendingQ', q);
    const a = F.analyze(q);
    F.go(a.intent === 'general' && a.topic === 'general' && !q ? 'tarot' : 'tarot');
  };
  $('#hist-clear').onclick = () => { F.history.clear(); renderHistory(); };
  window.addEventListener('hashchange', route);
  route();
});
})();
