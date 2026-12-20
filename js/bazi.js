/* 八字模組:排盤(lunar-javascript)、五行強弱、喜用神、感情、大運、流年感情。
   計算函數放喺 window.BAZI_CALC,合盤共用。 */
(function(){
'use strict';
const D = window.BAZI_DATA;
if (!D || !window.F) return;
const F = window.F;
const {GAN, ZHI, WX, GAN_WX, ZHI_WX, HIDE, HIDE_W} = D;
const WXC = ['#6fd3a0','#ff8a8a','#d9b26a','#f4ead2','#7fb8ff'];
const SS_ORDER = ['比肩','劫財','食神','傷官','偏財','正財','七殺','正官','偏印','正印'];

/* ---------- 計算 ---------- */
const C = window.BAZI_CALC = {};
C.ss = (dm, g) => { // 十神:日主 dm 對天干 g
  const a = GAN_WX[dm], b = GAN_WX[g], same = (dm % 2) === (g % 2);
  const rel = (b - a + 5) % 5; // 0 同,1 我生,2 我剋,3 剋我,4 生我
  return SS_ORDER[rel * 2 + (same ? 0 : 1)];
};
C.stage = (g, z) => { const s = D.STAGE_START[g]; const i = g % 2 === 0 ? (z - s + 12) % 12 : (s - z + 12) % 12; return D.STAGES[i]; };
C.nayin = (g, z) => D.NAYIN[Math.floor((((6 * g - 5 * z) % 60) + 60) % 60 / 2)];
C.gz = s => ({ g: GAN.indexOf(s[0]), z: ZHI.indexOf(s[1]), s });
C.yearGz = y => ({ g: ((y - 4) % 10 + 10) % 10, z: ((y - 4) % 12 + 12) % 12, get s() { return GAN[this.g] + ZHI[this.z]; } });
const pairIn = (list, a, b) => list.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
C.isHe = (a, b) => pairIn(D.LIUHE, a, b);
C.isChong = (a, b) => (a - b + 12) % 12 === 6;
C.isHai = (a, b) => pairIn(D.LIUHAI, a, b);
C.isSanhe = (a, b) => a !== b && D.SANHE.some(s => s.z.includes(a) && s.z.includes(b));
C.isXing = (a, b) => (a === b && D.ZIXING.includes(a)) || (a !== b && D.SANXING.some(s => s.z.includes(a) && s.z.includes(b)));
C.ganHe = (a, b) => D.WUHE.find(([x, y]) => (x === a && y === b) || (x === b && y === a));
C.zhiRel = (a, b) => C.isHe(a, b) ? 'he' : C.isChong(a, b) ? 'chong' : C.isSanhe(a, b) ? 'sanhe' : C.isXing(a, b) ? 'xing' : C.isHai(a, b) ? 'hai' : '';
C.taohua = z => [9, 3, 6, 0][[0, 2, 1, 3].find(i => D.SANHE[i].z.includes(z))]; // 申子辰→酉 寅午戌→卯 巳酉丑→午 亥卯未→子
C.hongluan = yz => ((3 - yz) % 12 + 12) % 12;
C.tianxi = yz => (C.hongluan(yz) + 6) % 12;

C.chart = b => {
  const sd = b.solarDate;
  const H = b.noTime ? 12 : sd.getHours(), Mi = b.noTime ? 0 : sd.getMinutes();
  const lunar = Solar.fromYmdHms(sd.getFullYear(), sd.getMonth() + 1, sd.getDate(), H, Mi, 0).getLunar();
  const ec = lunar.getEightChar();
  const raw = [ec.getYear(), ec.getMonth(), ec.getDay(), ec.getTime()];
  const dm = GAN.indexOf(raw[2][0]), dmWx = GAN_WX[dm];
  const pillars = raw.map((s, i) => {
    if (i === 3 && b.noTime) return null;
    const {g, z} = C.gz(s);
    return { i, s, g, z, ss: i === 2 ? '日主' : C.ss(dm, g),
      hide: HIDE[z].map((h, k) => ({ g: h, ss: C.ss(dm, h), w: HIDE_W[k] })),
      zss: C.ss(dm, HIDE[z][0]), nayin: C.nayin(g, z), stage: C.stage(dm, z) };
  });
  const P = pillars.filter(Boolean);
  // 五行加權
  const wx = [0, 0, 0, 0, 0];
  const ssW = {}; SS_ORDER.forEach(k => ssW[k] = 0);
  P.forEach(p => {
    wx[GAN_WX[p.g]] += 1;
    if (p.i !== 2) ssW[p.ss] += 1;
    const mul = p.i === 1 ? 2.5 : 1;
    p.hide.forEach(h => { wx[GAN_WX[h.g]] += h.w * mul; ssW[h.ss] += h.w * mul; });
  });
  const total = wx.reduce((a, c) => a + c, 0);
  const same = dmWx, res = (dmWx + 4) % 5, out = (dmWx + 1) % 5, cai = (dmWx + 2) % 5, off = (dmWx + 3) % 5;
  const support = wx[same] + wx[res];
  const monthMain = ZHI_WX[P[1].z];
  const deLing = monthMain === same || monthMain === res;
  const score = Math.round(support / total * 100 + (deLing ? 10 : 0));
  const strength = score >= 55 ? 'strong' : score < 42 ? 'weak' : 'balanced';
  let xi, ji;
  if (strength === 'strong') {
    if (wx[res] > wx[same]) { xi = [cai, out]; ji = [res, same]; }
    else { xi = [off, out]; ji = [same, res]; }
    if (wx[xi[0]] > total * 0.3) xi.reverse();
  } else if (strength === 'weak') {
    const drains = [out, cai, off].sort((a, c) => wx[c] - wx[a]);
    xi = drains[0] === cai ? [same, res] : [res, same];
    ji = [drains[0]];
  } else {
    const ord = [0, 1, 2, 3, 4].sort((a, c) => wx[a] - wx[c]);
    xi = [ord[0], ord[1]]; ji = [ord[4]];
  }
  const mz = P[1].z;
  const tiaohou = [11, 0, 1].includes(mz) ? 1 : [5, 6, 7].includes(mz) ? 4 : -1;
  // 大運
  const male = b.gender !== '女';
  const yun = ec.getYun(male ? 1 : 0);
  const dayun = yun.getDaYun().filter(d => d.getGanZhi()).map(d => {
    const {g, z, s} = C.gz(d.getGanZhi());
    return { s, g, z, start: d.getStartYear(), end: d.getEndYear(), age: d.getStartAge(), ss: C.ss(dm, g), zss: C.ss(dm, HIDE[z][0]) };
  });
  const spouseStars = male ? ['正財', '偏財'] : ['正官', '七殺'];
  const spouseWx = male ? cai : off;
  return { b, male, raw, pillars, P, dm, dmWx, wx, ssW, total, score, deLing, strength, xi, ji, tiaohou,
    rel: { same, res, out, cai, off }, dayun, yunStart: { y: yun.getStartYear(), m: yun.getStartMonth(), d: yun.getStartDay() },
    spouseStars, spouseWx, yearZ: P[0].z, dayZ: P[2].z, sx: D.SX[P[0].z], lunarStr: F.s2t(lunar.toString()) };
};

/* 流年感情分 */
C.loveYear = (c, y) => {
  const t = C.yearGz(y), dm = c.dm, dz = c.dayZ;
  let sc = 50; const pos = [], neg = [];
  const gs = C.ss(dm, t.g), zs = C.ss(dm, HIDE[t.z][0]);
  if (c.spouseStars.includes(gs)) { sc += gs === c.spouseStars[0] ? 14 : 10; pos.push(`天干透出${c.male ? '妻' : '夫'}星「${gs}」`); }
  if (c.spouseStars.includes(zs)) { sc += 8; pos.push(`地支藏${c.male ? '妻' : '夫'}星「${zs}」`); }
  const th = new Set([C.taohua(c.yearZ), C.taohua(dz)]);
  if (th.has(t.z)) { sc += 10; pos.push('桃花年,異性緣旺'); }
  if (t.z === C.hongluan(c.yearZ)) { sc += 12; pos.push('紅鸞星動,主戀愛婚嫁'); }
  if (t.z === C.tianxi(c.yearZ)) { sc += 8; pos.push('天喜到,有喜事'); }
  if (C.isHe(t.z, dz)) { sc += 12; pos.push('流年合夫妻宮,感情易有進展'); }
  else if (C.isSanhe(t.z, dz)) { sc += 5; pos.push('流年半合夫妻宮'); }
  if (C.isChong(t.z, dz)) { sc -= 12; neg.push('流年沖夫妻宮:單身可能突然有新對象,有伴就易有爭拗或者生活變動'); }
  if (C.isHai(t.z, dz)) { sc -= 6; neg.push('害夫妻宮,小心誤會'); }
  if (C.isXing(t.z, dz)) { sc -= 6; neg.push('刑夫妻宮,易互相挑剔'); }
  if (C.ganHe(t.g, dm)) { sc += 8; pos.push('天干合日主,有人主動靠近'); }
  if (t.g === dm && t.z === dz) { sc -= 8; neg.push('伏吟:舊問題重現,小心重複舊模式'); }
  if (c.male && D.SS_GROUP[gs] === '比劫') { sc -= 6; neg.push('比劫年,小心競爭者或者為錢爭拗'); }
  if (!c.male && gs === '傷官') { sc -= 8; neg.push('傷官見官,講嘢易傷伴侶'); }
  const dy = c.dayun.find(d => y >= d.start && y <= d.end);
  if (dy && (c.spouseStars.includes(dy.ss) || c.spouseStars.includes(dy.zss))) { sc += 5; pos.push('大運都有夫妻星撐住'); }
  sc = Math.max(8, Math.min(98, sc));
  return { y, s: t.s, sc, pos, neg, gs };
};

/* ---------- 介面工具 ---------- */
const col = w => WXC[w];
const ch = (c, w, cls = '') => `<span class="${cls}" style="color:${col(w)}">${c}</span>`;
const gch = (g, cls) => ch(GAN[g], GAN_WX[g], cls);
const zch = (z, cls) => ch(ZHI[z], ZHI_WX[z], cls);
const wxTag = w => `<span class="bz-wx" style="--c:${col(w)}">${WX[w]}</span>`;
const pct = (v, t) => Math.round(v / t * 100);
const gl = (c, ss) => (D.GENDER_LOVE[c.male ? 'm' : 'f'] || {})[ss] || '';

const CSS = `
#v-bazi .bz-chart{position:relative;overflow:hidden}
#v-bazi .bz-chart:before{content:"";position:absolute;inset:-40% -10% auto auto;width:340px;height:340px;background:radial-gradient(circle,#f2c87922,transparent 70%);pointer-events:none}
#v-bazi .bz-pillars{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(6px,1.6vw,14px)}
#v-bazi .bz-col{background:linear-gradient(180deg,var(--panel2),#1a1430);border:1px solid var(--line);border-radius:14px;padding:12px 4px 14px;display:grid;gap:6px;justify-items:center;text-align:center}
#v-bazi .bz-col.dm{border-color:var(--gold);box-shadow:0 0 0 1px var(--gold) inset,0 0 28px #f2c87933}
#v-bazi .bz-col.empty{opacity:.5;align-content:center}
#v-bazi .bz-lab{font-family:var(--serif);color:var(--gold);font-size:15px}
#v-bazi .bz-pal{font-size:11px;color:var(--mute);line-height:1.3;min-height:2.6em;padding:0 2px}
#v-bazi .bz-ss{height:22px;line-height:22px;font-size:13px;color:var(--rose);font-weight:500}
#v-bazi .bz-col.dm .bz-ss{color:var(--bg);background:var(--gold);border-radius:999px;padding:0 8px}
#v-bazi .bz-big{font-family:var(--serif);font-weight:700;font-size:clamp(38px,8vw,66px);line-height:1;text-shadow:0 0 18px currentColor}
#v-bazi .bz-hide{display:grid;gap:2px;font-size:12px;color:var(--mute);line-height:1.35;border-top:1px dashed var(--line);padding-top:6px;width:90%}
#v-bazi .bz-hide b{font-family:var(--serif);font-size:14px;margin-inline-end:3px}
#v-bazi .bz-meta{font-size:12px;color:var(--mute);line-height:1.4}
#v-bazi .bz-meta em{font-style:normal;color:var(--ink)}
#v-bazi .bz-wx{display:inline-block;padding:0 8px;border-radius:999px;border:1px solid var(--c);color:var(--c);font-size:13px;line-height:1.6}
#v-bazi .bz-legend{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px;align-items:center}
#v-bazi .bz-wxbar{display:grid;grid-template-columns:2.2em minmax(0,1fr) 3.6em;gap:10px;align-items:center;font-size:14px}
#v-bazi .bz-wxbar b{font-family:var(--serif);font-size:20px}
#v-bazi .bz-wxbar .tr{height:14px;background:var(--panel2);border-radius:7px;overflow:hidden}
#v-bazi .bz-wxbar .tr i{display:block;height:100%;border-radius:7px}
#v-bazi .bz-gauge{position:relative;height:14px;border-radius:7px;background:linear-gradient(90deg,#7fb8ff55,#7fd6c288 45%,#f2c87988 55%,#ff8fa8aa);margin:22px 0 8px}
#v-bazi .bz-gauge i{position:absolute;top:-6px;width:4px;height:26px;border-radius:2px;background:var(--ink);box-shadow:0 0 10px #fff}
#v-bazi .bz-gauge span{position:absolute;top:-24px;transform:translateX(-50%);font-size:13px;color:var(--gold);white-space:nowrap}
#v-bazi .bz-gl{display:flex;justify-content:space-between;font-size:12px;color:var(--mute)}
#v-bazi .bz-xi{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr))}
#v-bazi .bz-xi .item{border-color:var(--c);background:linear-gradient(160deg,color-mix(in srgb,var(--c) 14%,var(--panel)),var(--panel))}
#v-bazi .bz-xi h3{color:var(--c)}
#v-bazi dl.bz-dl{display:grid;grid-template-columns:4.5em minmax(0,1fr);gap:4px 10px;margin:8px 0 0;font-size:14px}
#v-bazi dl.bz-dl dt{color:var(--mute)}#v-bazi dl.bz-dl dd{margin:0}
#v-bazi .bz-dy{display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(min(100%,150px),1fr))}
#v-bazi .bz-dyc{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:12px;display:grid;gap:4px}
#v-bazi .bz-dyc.now{border-color:var(--gold);box-shadow:0 0 22px #f2c87933;background:linear-gradient(160deg,#f2c8791a,var(--panel))}
#v-bazi .bz-dyc .gz{font-family:var(--serif);font-size:30px;line-height:1.1}
#v-bazi .bz-dyc small{color:var(--mute);font-size:12px}
#v-bazi .bz-dyc p{font-size:13px;line-height:1.5;margin:0}
#v-bazi .bz-ln{display:grid;gap:4px;padding:10px 0;border-bottom:1px dashed var(--line)}
#v-bazi .bz-ln .lt{display:grid;grid-template-columns:6.4em minmax(0,1fr) 2.4em;gap:10px;align-items:center}
#v-bazi .bz-ln .lt b{font-family:var(--serif)}
#v-bazi .bz-ln .tr{height:12px;background:var(--panel2);border-radius:6px;overflow:hidden}
#v-bazi .bz-ln .tr i{display:block;height:100%;border-radius:6px;background:linear-gradient(90deg,#ff8fa866,var(--rose))}
#v-bazi .bz-ln.best .tr i{background:linear-gradient(90deg,var(--gold),var(--rose))}
#v-bazi .bz-ln.low .tr i{background:linear-gradient(90deg,#ff7a7a55,var(--red))}
#v-bazi .bz-ln p{font-size:13px;margin:0;color:var(--mute)}
#v-bazi .bz-ln.now{background:linear-gradient(90deg,#f2c87914,transparent);border-radius:8px;padding-inline:8px}
#v-bazi .bz-love{border-color:#ff8fa877;background:linear-gradient(160deg,#ff8fa814,var(--panel))}
#v-bazi .bz-love h3{color:var(--rose)}
#v-bazi ul.bz-ul{margin:6px 0 0;padding-inline-start:1.2em;display:grid;gap:6px}
#v-bazi .bz-star{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}
@media(max-width:520px){#v-bazi .bz-pal{display:none}#v-bazi .bz-hide{font-size:11px}#v-bazi .bz-hide b{font-size:13px}}
`;

/* ---------- 文字組裝 ---------- */
function spouseInfo(c) {
  const stars = c.spouseStars, out = { vis: [], hid: [], count: 0, weight: 0 };
  c.P.forEach(p => {
    if (p.i !== 2 && stars.includes(p.ss)) out.vis.push({ p: p.i, ss: p.ss });
    p.hide.forEach((h, k) => { if (stars.includes(h.ss)) out.hid.push({ p: p.i, ss: h.ss, main: k === 0 }); });
  });
  out.count = out.vis.length + out.hid.filter(h => h.main).length;
  out.weight = c.wx[c.spouseWx];
  out.kinds = new Set([...out.vis, ...out.hid].map(x => x.ss));
  return out;
}

function loveSection(c) {
  const si = spouseInfo(c), star = c.male ? '妻星(財星)' : '夫星(官殺)';
  const dz = c.dayZ, dp = c.P[2], blocks = [];
  // 夫妻星
  let t = `你係${c.male ? '男' : '女'}命,${star}係<b>${c.spouseStars.join('、')}</b>,五行屬 ${wxTag(c.spouseWx)},喺你命盤佔 ${pct(si.weight, c.total)}%。`;
  if (si.vis.length) t += `<br>天干透出:${si.vis.map(v => `${D.PILLAR[v.p].name}「${v.ss}」`).join('、')}——夫妻星透干,代表你對感情有清晰意識,緣分亦較明顯,唔使等太耐。`;
  else t += '<br>夫妻星冇透出天干,代表感情較含蓄、慢熱,緣分多數要靠時機(大運流年)引動。';
  if (si.hid.length) t += `<br>藏喺地支:${si.hid.map(v => `${D.PILLAR[v.p].name}${v.main ? '主氣' : '餘氣'}「${v.ss}」`).join('、')}。`;
  const posSet = [...new Set([...si.vis, ...si.hid.filter(h => h.main)].map(x => x.p))];
  const posTxt = posSet.map(p => `<li><b>${D.PILLAR[p].name}</b>:${D.PILLAR[p].love}。</li>`).join('');
  let notes = [];
  if (!si.count) notes.push(D.LOVE_ADVICE.none);
  if (si.count >= 3) notes.push(D.LOVE_ADVICE.many);
  if (si.kinds.size === 2 && si.count >= 2) notes.push(c.male ? D.LOVE_ADVICE.mixedM : D.LOVE_ADVICE.mixedF);
  const bj = c.ssW['比肩'] + c.ssW['劫財'], sg = c.ssW['傷官'];
  if (c.male && bj >= 3) notes.push(D.LOVE_ADVICE.robM);
  if (!c.male && sg >= 2) notes.push(D.LOVE_ADVICE.hurtF);
  notes.push(c.strength === 'weak' ? D.LOVE_ADVICE.weakDM : c.strength === 'strong' ? D.LOVE_ADVICE.strongDM : '日主中和,同夫妻星關係平衡,感情裏面你識得進退。');
  blocks.push(`<div class="item bz-love"><span class="tag">夫妻星</span><h3>${c.male ? '你嘅另一半喺命盤點樣出現' : '你嘅另一半喺命盤點樣出現'}</h3><p>${t}</p>${posTxt ? `<p>夫妻星出現嘅位置:</p><ul class="bz-ul">${posTxt}</ul>` : ''}<ul class="bz-ul">${notes.map(n => `<li>${n}</li>`).join('')}</ul></div>`);
  // 夫妻宮
  const rels = c.P.filter(p => p.i !== 2).map(p => ({ p, r: C.zhiRel(p.z, dz) })).filter(x => x.r);
  const relTxt = rels.map(x => {
    const k = x.r, nm = { he: '六合', chong: '六沖', sanhe: '半合', xing: '相刑', hai: '相害' }[k];
    const extra = k === 'chong' ? (D.CHONG_PAIR[[x.p.i, 2].sort().join('-')] || '') : '';
    return `<li class="${k === 'he' || k === 'sanhe' ? 'good' : 'bad'}">日支${ZHI[dz]}同${D.PILLAR[x.p.i].name}${ZHI[x.p.z]}${nm}:<span style="color:var(--ink)">${D.REL_TEXT[k]}${extra}</span></li>`;
  }).join('');
  blocks.push(`<div class="item bz-love"><span class="tag">夫妻宮(日支)</span><h3>日支 ${zch(dz)}:${dp.zss}・${dp.stage}</h3><p>${D.SPOUSE_PALACE[dp.zss]}</p><p>${D.SPOUSE_WX[WX[ZHI_WX[dz]]]}</p><p>日主坐「${dp.stage}」:${D.STAGE_NOTE[dp.stage]}。</p>${relTxt ? `<ul class="bz-ul">${relTxt}</ul>` : '<p class="note">日支同其他地支冇明顯合沖,夫妻宮比較安定。</p>'}</div>`);
  // 桃花紅鸞
  const thY = C.taohua(c.yearZ), thD = C.taohua(dz), hl = C.hongluan(c.yearZ), tx = C.tianxi(c.yearZ);
  const thHit = c.P.filter(p => p.z === thY || p.z === thD);
  const hlHit = c.P.filter(p => p.z === hl || p.z === tx);
  let th = `<p>${D.TAOHUA_NOTE}你嘅桃花位係 <b class="hl">${ZHI[thY]}</b>${thD !== thY ? `、<b class="hl">${ZHI[thD]}</b>` : ''}(由年支同日支起)。紅鸞喺 <b class="hl">${ZHI[hl]}</b>,天喜喺 <b class="hl">${ZHI[tx]}</b>。</p>`;
  th += thHit.length ? `<ul class="bz-ul">${thHit.map(p => `<li>${D.TAOHUA_POS[p.i]}</li>`).join('')}</ul>` : '<p>命盤原局冇桃花:你唔係靠外表「放電」嗰種,而係慢慢相處先令人鍾意;遇到桃花流年(見下面)就係你異性緣最旺嘅時候。</p>';
  th += hlHit.length ? `<p>原局見${hlHit.map(p => `${D.PILLAR[p.i].name}${ZHI[p.z]}(${p.z === hl ? '紅鸞' : '天喜'})`).join('、')}:${D.HONGLUAN_NOTE}</p>` : `<p class="note">${D.HONGLUAN_NOTE}遇到${ZHI[hl]}年、${ZHI[tx]}年要把握。</p>`;
  blocks.push(`<div class="item bz-love"><span class="tag">桃花・紅鸞・天喜</span><h3>你嘅異性緣</h3>${th}</div>`);
  // 建議
  const dmd = D.DAYMASTER[GAN[c.dm]];
  const adv = [
    `你鍾意嘅類型:${dmd.ideal}`,
    dmd.warn,
    `多接觸屬「${WX[c.xi[0]]}」嘅人和事:${D.WUXING[WX[c.xi[0]]].habits.split(';')[0]};喜用神方向(${D.WUXING[WX[c.xi[0]]].dir})嘅活動同場合,都較易遇到合適嘅人。`,
    si.vis.length ? '夫妻星透干,遇到心動對象可以主動啲,唔使太多試探。' : '夫妻星唔透,宜經朋友介紹或者長期相處嘅圈子(興趣班、工作)發展,慢慢嚟。'
  ];
  blocks.push(`<div class="item bz-love"><span class="tag">感情建議</span><h3>點樣令感情更順</h3><ul class="bz-ul">${adv.map(a => `<li>${a}</li>`).join('')}</ul></div>`);
  return { html: blocks.join(''), si };
}

function careerSection(c) {
  const g = {}; Object.entries(c.ssW).forEach(([k, v]) => { const gg = D.SS_GROUP[k]; g[gg] = (g[gg] || 0) + v; });
  const top = Object.entries(g).sort((a, b) => b[1] - a[1])[0][0];
  const CAR = {
    '比劫':'命中比劫最重:你適合自主、創業或者合夥,唔鍾意被人管;要小心同人合作時嘅錢銀同權責。',
    '食傷':'命中食傷最重:你靠才華同表達搵食,適合創作、教學、技術、需要點子嘅工作;做自己鍾意嘅嘢先有動力。',
    '財':'命中財星最重:你對錢同機會好敏感,適合生意、銷售、投資、管理資源嘅工作。',
    '官殺':'命中官殺最重:你適合有制度、有晉升階梯嘅環境,例如大機構、公營、管理職,責任感強。',
    '印':'命中印星最重:你適合學術、教育、顧問、專業資格類工作,靠知識同貴人上位。'
  };
  const caiW = c.wx[c.rel.cai];
  let money = c.strength === 'strong' ? (caiW >= c.total * .15 ? '身強財有力:擔得起財,有能力賺大錢,適合主動出擊。' : '身強但財星唔多:賺錢要靠技術同努力累積,唔好坐等。')
    : c.strength === 'weak' ? (caiW >= c.total * .25 ? '財多身弱:機會多但未必擔得起,唔好貪大,穩健理財、搵人合作更好。' : '身弱財輕:收入以穩定為主,先投資自己(進修、健康)。')
    : '強弱平衡:收入穩步上升,量入為出就唔使擔心。';
  const xw = D.WUXING[WX[c.xi[0]]];
  return `<div class="grid2"><div class="item"><span class="tag">事業</span><h3>適合你嘅路</h3><p>${CAR[top]}</p><p>按喜用神「${WX[c.xi[0]]}」,有利行業:${xw.jobs}。</p></div><div class="item"><span class="tag">財運</span><h3>你同錢嘅關係</h3><p>${money}</p><p>財星五行屬 ${wxTag(c.rel.cai)},佔命盤 ${pct(caiW, c.total)}%。</p></div></div>`;
}

function aiText(c, lines, ln) {
  const pl = c.pillars.map((p, i) => p ? `${D.PILLAR[i].name} ${p.s}(天干${p.ss},地支藏${p.hide.map(h => GAN[h.g] + h.ss).join('/')},納音${p.nayin},${p.stage})` : `${D.PILLAR[i].name} 不詳`).join('\n');
  return F.aiPrompt({ method: '八字', question: '', context: `${c.male ? '男' : '女'}命,${c.b.dateStr} ${c.b.noTime ? '時間不詳' : String(c.b.adjHour).padStart(2, '0') + ':' + String(c.b.adjMinute).padStart(2, '0')},${c.b.city.name}`,
    body: `四柱:\n${pl}\n日主:${GAN[c.dm]}${WX[c.dmWx]},${D.STRENGTH[c.strength].label}(支持度 ${c.score})\n五行:${WX.map((w, i) => w + c.wx[i].toFixed(1)).join(' ')}\n喜用神:${c.xi.map(x => WX[x]).join('、')};忌:${c.ji.map(x => WX[x]).join('、')}\n大運:${c.dayun.map(d => `${d.start}(${d.age}歲)${d.s}`).join(' → ')}\n流年感情分:${ln.map(x => `${x.y}${x.s} ${x.sc}`).join(';')}\n重點:${lines.join(';')}\n請特別詳細分析我嘅感情同婚姻。` });
}

/* ---------- 畫面 ---------- */
let root;
function render(el) {
  root = el || root;
  if (!document.getElementById('bz-style')) { const s = document.createElement('style'); s.id = 'bz-style'; s.textContent = CSS; document.head.appendChild(s); }
  const head = `<div class="head"><h2>八字</h2><p>用你嘅出生年月日時排出四柱,睇五行強弱、性格、感情同未來十年嘅流年感情運。</p></div>`;
  const b = F.birth('me');
  if (!b) { root.innerHTML = head + F.needProfile('me', '八字排盤'); return; }
  let c;
  try { c = C.chart(b); } catch (e) { console.error(e); root.innerHTML = head + `<div class="panel">排盤出錯:${F.esc(e.message)}</div>`; return; }
  const dmG = GAN[c.dm], dmd = D.DAYMASTER[dmG], st = D.STRENGTH[c.strength];
  const now = new Date().getFullYear();
  const ln = Array.from({ length: 10 }, (_, i) => C.loveYear(c, now + i));
  const best = ln.slice().sort((a, b) => b.sc - a.sc)[0];
  const love = loveSection(c);
  const curDy = c.dayun.find(d => now >= d.start && now <= d.end);

  // 一句答案
  const loveWord = love.si.vis.length ? '夫妻星透干,緣分清晰' : love.si.count ? '夫妻星藏而不露,感情慢熱但長情' : '夫妻星要等時機引動';
  const lead = `你係${dmG}${WX[c.dmWx]}日主(${dmd.img})、${st.label};${loveWord},未來十年感情最旺係 ${best.y} 年。`;

  // 四柱
  const cols = c.pillars.map((p, i) => {
    const P = D.PILLAR[i];
    if (!p) return `<div class="bz-col empty"><div class="bz-lab">${P.name}</div><div class="bz-big" style="color:var(--line)">?</div><div class="bz-big" style="color:var(--line)">?</div><div class="bz-meta">時間不詳</div></div>`;
    return `<div class="bz-col${i === 2 ? ' dm' : ''}"><div class="bz-lab">${P.name}</div><div class="bz-pal">${P.palace}</div>
      <div class="bz-ss">${p.ss}</div>${gch(p.g, 'bz-big')}${zch(p.z, 'bz-big')}
      <div class="bz-hide">${p.hide.map(h => `<div>${gch(h.g, '').replace('<span', '<b').replace('</span>', '</b>')}${h.ss}</div>`).join('')}</div>
      <div class="bz-meta"><em>${p.nayin}</em><br>${p.stage}</div></div>`;
  }).join('');
  const chartHtml = `<div class="panel bz-chart"><div class="row" style="justify-content:space-between;margin-bottom:14px"><h3 style="color:var(--gold)">命盤</h3><span class="note">${F.profileLine('me')}</span></div>
    <div class="bz-pillars">${cols}</div>
    <div class="bz-legend">${WX.map((w, i) => wxTag(i)).join('')}<span class="note">農曆 ${c.lunarStr} · 生肖${c.sx} · 上面紅字係十神,下面係藏干同納音、十二長生</span></div>
    ${b.noTime ? '<p class="note" style="margin-top:10px">你未填出生時間,所以只排咗年、月、日三柱;時柱影響子女、晚年同內心,以下解讀會少咗呢部分。</p>' : ''}</div>`;

  // 性格
  const groups = {}; Object.entries(c.ssW).forEach(([k, v]) => { groups[k] = v; });
  const topSS = Object.entries(groups).sort((a, b) => b[1] - a[1]).slice(0, 2).filter(x => x[1] > 0);
  const persona = `<h3 class="sec-t">性格:${dmG}${WX[c.dmWx]}・${dmd.img}</h3>
    <div class="item"><p>${dmd.core}</p><p>${D.WUXING[WX[c.dmWx]].trait}</p></div>
    <div class="grid2">${topSS.map(([k]) => `<div class="item"><span class="tag">命中最強十神</span><h3>${k}<span class="note"> · ${D.SHISHEN[k].short}</span></h3><p>${D.SHISHEN[k].general}</p></div>`).join('')}</div>`;

  // 五行
  const maxW = Math.max(...c.wx);
  const pos = Math.max(3, Math.min(97, c.score));
  const wxHtml = `<h3 class="sec-t">五行強弱同喜用神</h3><div class="panel stack">
    <div class="stack" style="gap:10px">${c.wx.map((v, i) => `<div class="bz-wxbar"><b style="color:${col(i)}">${WX[i]}</b><div class="tr"><i style="width:${Math.max(2, v / maxW * 100)}%;background:${col(i)}"></i></div><span class="note">${pct(v, c.total)}%</span></div>`).join('')}</div>
    <p class="note">計法:天干每個 1 分,地支藏干主氣 1、中氣 0.5、餘氣 0.3,月支(月令)再加 1.5 倍,因為出生月份嘅氣場最強。</p>
    <div><div class="bz-gauge"><i style="left:calc(${pos}% - 2px)"></i><span style="left:${pos}%">${st.label} ${c.score}</span></div><div class="bz-gl"><span>身弱</span><span>中和</span><span>身強</span></div></div>
    <p>你嘅日主屬 ${wxTag(c.dmWx)},同類(${WX[c.rel.same]})加生我(${WX[c.rel.res]})合共佔 ${pct(c.wx[c.rel.same] + c.wx[c.rel.res], c.total)}%${c.deLing ? `,而且生喺${ZHI[c.P[1].z]}月「得令」(月令幫你),再加 10 分` : `,出生月${ZHI[c.P[1].z]}唔係幫你嘅五行(失令)`},所以判斷為<b class="hl">${st.label}</b>。</p>
    <p>${st.text}</p>
    ${c.tiaohou >= 0 ? `<p>另外你生喺${[11, 0, 1].includes(c.P[1].z) ? '冬天,命局偏寒,需要「火」去暖' : '夏天,命局偏燥,需要「水」去潤'}(調候)${c.xi.includes(c.tiaohou) ? ',啱啱同你嘅喜用神一致,更加重要。' : `,所以「${WX[c.tiaohou]}」都係你嘅輔助喜神。`}</p>` : ''}
    </div>
    <div class="bz-xi">${c.xi.map((x, k) => { const w = D.WUXING[WX[x]]; return `<div class="item" style="--c:${col(x)}"><span class="tag">${k ? '喜神' : '用神'}</span><h3>${WX[x]}:${w.nature}</h3><dl class="bz-dl"><dt>顏色</dt><dd>${w.colors}</dd><dt>方位</dt><dd>${w.dir}</dd><dt>數字</dt><dd>${w.num}</dd><dt>行業</dt><dd>${w.jobs}</dd><dt>習慣</dt><dd>${w.habits}</dd></dl></div>`; }).join('')}
    <div class="item" style="--c:var(--red)"><span class="tag" style="color:var(--red)">忌神</span><h3>${c.ji.map(x => WX[x]).join('、')}</h3><p>${c.ji.map(x => D.WUXING[WX[x]].excess).join('<br>')}</p><p class="note">忌神唔係壞,只係唔好再「加碼」:少用呢啲顏色做主調,亦唔好過份投入佢代表嘅行為模式。</p></div></div>`;

  // 大運
  const dyHtml = `<h3 class="sec-t">大運(每十年一步)</h3><p class="note">你 ${c.yunStart.y} 歲 ${c.yunStart.m} 個月起運。金框係而家行緊嘅運;紅字標示嗰步運有夫妻星,感情較多故事。</p>
    <div class="bz-dy">${c.dayun.map(d => { const isNow = d === curDy; const loveOn = c.spouseStars.includes(d.ss) || c.spouseStars.includes(d.zss); const good = c.xi.includes(GAN_WX[d.g]) + c.xi.includes(ZHI_WX[d.z]); const bad = c.ji.includes(GAN_WX[d.g]) + c.ji.includes(ZHI_WX[d.z]); const r = C.zhiRel(d.z, c.dayZ);
      return `<div class="bz-dyc${isNow ? ' now' : ''}"><small>${d.age}–${d.age + 9} 歲 · ${d.start}–${d.end}</small><div class="gz">${gch(d.g)}${zch(d.z)}</div><div class="row" style="gap:4px"><span class="pill">${d.ss}</span><span class="pill">${d.zss}</span>${isNow ? '<span class="tag">而家</span>' : ''}</div><p>${D.DAYUN_THEME[d.ss]}${gl(c, d.ss) ? ' ' + gl(c, d.ss) : ''}</p><p class="${good > bad ? 'good' : bad > good ? 'bad' : 'note'}">${good > bad ? '行喜用神運,較順' : bad > good ? '忌神當旺,宜守' : '喜忌參半,平穩'}${loveOn ? ' · <span class="hl">夫妻星到</span>' : ''}${r === 'he' ? ' · <span class="hl">合夫妻宮</span>' : r === 'chong' ? ' · <span class="bad">沖夫妻宮</span>' : ''}</p></div>`; }).join('')}</div>`;

  // 流年感情
  const lnHtml = `<h3 class="sec-t">未來十年流年感情</h3><div class="panel"><p class="note" style="margin-bottom:6px">分數由流年天干地支同你命盤嘅關係計出:夫妻星、桃花、紅鸞天喜、合夫妻宮會加分;沖、刑、害、伏吟會扣分。扣分唔一定係壞事,沖亦可以係「變」——單身嘅人反而易遇新人。</p>
    ${ln.map(x => { const t = C.yearGz(x.y); const lines = [...x.pos.map(p => `<span class="good">＋${p}</span>`), ...x.neg.map(n => `<span class="bad">－${n}</span>`)]; return `<div class="bz-ln${x === best ? ' best' : ''}${x.sc < 45 ? ' low' : ''}${x.y === now ? ' now' : ''}"><div class="lt"><b>${x.y} ${gch(t.g)}${zch(t.z)}</b><div class="tr"><i style="width:${x.sc}%"></i></div><span>${x.sc}</span></div><p>${x.sc >= 75 ? '<b class="hl">感情旺年</b>' : x.sc >= 60 ? '<b style="color:var(--gold)">有機會</b>' : x.sc >= 45 ? '<b style="color:var(--ink)">平穩</b>' : '<b class="bad">要用心經營</b>'} · 流年天干係你嘅「${x.gs}」(${(gl(c, x.gs) || D.SHISHEN[x.gs].ln).replace(/。$/, '')})${lines.length ? '<br>' + lines.join(';') : ''}</p></div>`; }).join('')}</div>`;

  // 重點同建議
  const keys = [
    `日主 ${dmG}${WX[c.dmWx]}、${st.label},喜用神「${c.xi.map(x => WX[x]).join('、')}」。`,
    `夫妻宮坐${ZHI[c.dayZ]}(${c.P[2].zss}),${D.SPOUSE_WX[WX[ZHI_WX[c.dayZ]]].replace(/^夫妻宮五行屬.:/, '')}`,
    curDy ? `而家行緊 ${curDy.s} 大運(${curDy.start}–${curDy.end}):${D.DAYUN_THEME[curDy.ss]}` : `${c.dayun[0] ? c.dayun[0].start : ''} 年先開始行大運。`,
    `未來十年感情分最高:${ln.slice().sort((a, b) => b.sc - a.sc).slice(0, 3).map(x => `${x.y}(${x.sc})`).join('、')}。`
  ];
  const lowY = ln.filter(x => x.sc < 45).map(x => x.y);
  const advice = [
    `把握 ${best.y} 年:${best.pos[0] || '整體感情氣場好'}。單身就多出去識人,有伴可以考慮推進關係(見家長、同居、結婚)。`,
    lowY.length ? `${lowY.join('、')} 年分數較低,唔代表會分手,而係要多啲溝通、避免衝動決定。` : '未來十年冇特別低迷嘅年份,保持而家嘅溝通就得。',
    curDy ? `而家行緊 ${curDy.s} 運:${gl(c, curDy.ss) || D.DAYUN_THEME[curDy.ss]}` : '',
    `日常多用「${WX[c.xi[0]]}」元素:${D.WUXING[WX[c.xi[0]]].colors}色系衣著或者小飾物,可以幫你提升氣場同自信。`
  ];
  const summaryLines = [lead, ...keys];

  root.innerHTML = head + `<div class="out">
    <div class="answer"><div class="lead">${lead}</div><p>${dmd.love}</p></div>
    ${chartHtml}
    ${persona}
    ${wxHtml}
    <h3 class="sec-t">感情深入分析</h3><div class="stack">${love.html}</div>
    <h3 class="sec-t">事業同財運</h3>${careerSection(c)}
    ${dyHtml}
    ${lnHtml}
    <h3 class="sec-t">關鍵重點</h3><div class="item"><ul class="bz-ul">${keys.map(k => `<li>${k}</li>`).join('')}</ul></div>
    <h3 class="sec-t">建議</h3><div class="item"><ul class="bz-ul">${advice.filter(Boolean).map(k => `<li>${k}</li>`).join('')}</ul></div>
    <div class="row" id="bz-act"><button class="btn ghost small" type="button" onclick="F.openProfile('me')">修改出生資料</button></div>
    <p class="note">八字係傳統文化同自我反思嘅參考,唔係宿命;強弱同喜用神用簡化規則計算,同專業命理師嘅判斷可能有出入。</p>
  </div>`;
  const ab = F.aiButton(() => aiText(c, keys, ln)); ab.classList.add('small'); F.$('#bz-act', root).prepend(ab);
  const key = c.raw.join('') + b.gender;
  if (F.store.get('bazi:last') !== key) {
    F.store.set('bazi:last', key);
    F.history.add({ method: '八字', title: `${c.raw.slice(0, b.noTime ? 3 : 4).join(' ')}(${dmG}${WX[c.dmWx]}・${st.label})`, summary: summaryLines.join('\n') });
  }
}

F.register({
  id: 'bazi', name: '八字',
  desc: '四柱排盤、五行喜用、感情夫妻宮同十年流年',
  icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="5" y="6" width="38" height="5" rx="2" fill="#f2c879"/><rect x="5" y="38" width="38" height="4" rx="2" fill="#f2c879"/><g fill="#251d3e" stroke="#b8abd6" stroke-width="1.6"><rect x="8" y="13" width="6" height="23" rx="2"/><rect x="17" y="13" width="6" height="23" rx="2"/><rect x="34" y="13" width="6" height="23" rx="2"/></g><rect x="25.5" y="13" width="6" height="23" rx="2" fill="#ff8fa8"/><circle cx="28.5" cy="20" r="1.6" fill="#251d3e"/><circle cx="28.5" cy="29" r="1.6" fill="#251d3e"/></svg>',
  render(el) { render(el); }
});
F.onProfile(who => { if (who === 'me' && root) render(); });
})();
