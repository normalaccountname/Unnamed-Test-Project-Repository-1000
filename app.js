(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const LS = { get: (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
             set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
const ACC = [['Teal', '#1F6F6B', '#6FC9C1'], ['Blue', '#2C5DC2', '#8AB4FF'], ['Purple', '#6B3FA0', '#B79CFF'],
             ['Rose', '#B83A72', '#F29BBE'], ['Orange', '#B24E19', '#F5A66B'], ['Graphite', '#3F4756', '#C5CCD8']];
let cfg = Object.assign({ theme: 'auto', accent: 0, front: 'simp', py: true, trad: false }, LS.get('cfg', {}));
let deck = LS.get('deck', {}), log = LS.get('log', {}), hdeck = LS.get('hdeck', {}), fcMode = 'mine', hLv = 1;   // hdeck: progress in the HSK sets, kept apart from the main deck
const CATS = [['News', '#1B3A8C', '#2C5DC2'], ['Technology', '#0B5C5A', '#0F7773'], ['Business & Economy', '#9A4210', '#B24E19'], ['Science & Health', '#5B2C8E', '#7D45B8'],
              ['Culture & Lifestyle', '#9C2557', '#B83A72'], ['Sports', '#1B6B3A', '#2A8250'], ['Travel', '#9B2F2A', '#B9433B'], ['My texts', '#3F4756', '#586174']];
const slug = n => n.toLowerCase().replace(/[^a-z]+/g, '-').replace(/-$/, '');
const SAMPLES = [
  ['n1', '新闻里常见的说法', 'News', '阅读中文新闻时，你会经常看到一些固定的说法。比如，“据报道”表示消息来自媒体的报道，“有关部门表示”说明信息来自政府机构，“专家指出”则常常用来引出专业人士的看法。\n新闻的第一句话通常最重要，它会告诉读者发生了什么事、什么时候发生、在哪里发生。后面的段落再补充原因、影响和各方的反应。\n学会这些常用说法，再加上每天坚持阅读，你就能越来越快地抓住新闻的重点。'],
  ['n2', '手机支付与日常生活', 'Technology', '在中国的许多城市，人们出门不用带钱包，只要有一部手机就能完成付款。无论是在超市、饭馆，还是在街边的小摊，扫一下二维码就可以了。\n手机支付让生活变得方便，也改变了商家的经营方式。商家可以更快地收款，还能通过数据了解顾客的消费习惯。\n不过，专家提醒大家，使用手机支付时要注意保护个人信息，不要随便点击来历不明的链接，以免造成损失。'],
  ['n3', '网络购物与快递行业', 'Business & Economy', '近年来，网络购物已经成为许多人日常生活的一部分。人们只要在手机上点几下，几天甚至当天就能收到商品。\n快递行业的发展为网络购物提供了重要支持。每天都有大量包裹从仓库出发，经过分拣和运输，最后送到消费者手中。\n但是，这个行业也面临一些挑战，比如成本上涨、竞争激烈，以及如何减少包装材料对环境的影响。企业需要在速度、价格和环保之间找到平衡。'],
  ['n4', '睡眠与健康', 'Science & Health', '充足的睡眠对身体健康非常重要。研究表明，成年人每天需要大约七到九个小时的睡眠。长期睡眠不足会影响注意力和记忆力，还可能增加生病的风险。\n想要睡得更好，可以从一些小习惯做起：每天在固定的时间上床和起床，睡前一小时少看手机，晚上避免喝含有咖啡因的饮料。\n如果长期失眠，最好去医院咨询医生，不要自己随便服用药物。'],
  ['n5', '中秋节', 'Culture & Lifestyle', '中秋节在农历八月十五，是中国的传统节日之一。这一天的月亮又大又圆，象征着家人团圆。\n中秋节的传统习俗有很多。人们会和家人一起吃月饼，一边赏月，一边聊天。月饼的口味很丰富，有传统的豆沙、莲蓉，也有新式的水果和冰皮口味。\n如今，即使亲人不能在一起，人们也会通过电话或视频互相问候，表达对远方家人的思念。'],
].map(([id, title, cat, text]) => ({ id, title, cat, text, added: 0, read: false, mine: false, sample: true }));
SAMPLES.push({ id: 'zq', title: '郑钦文：从湖北走向世界的网球选手', cat: 'Sports', mine: true, read: false, added: 1, text: '郑钦文是一名来自中国湖北的网球选手。她从小练习网球，后来参加国际比赛，一步一步走上更大的赛场。\n2024年巴黎奥运会，郑钦文获得网球女子单打金牌。这是中国网球选手第一次获得奥运会女子单打金牌。她也在2024年澳大利亚网球公开赛打进女子单打决赛，是第二位进入网球大满贯女子单打决赛的中国选手。2026年，郑钦文在中国网球公开赛获得女子单打冠军，成为中国网球公开赛创办以来首位赢得女子单打冠军的本地选手。\n网球比赛需要速度、力量和耐心。郑钦文的发球很有力量，在比赛中也表现出不怕困难、努力坚持的一面。她的成绩让更多人开始关注网球，也让不少年轻人想试着打网球。\n比赛有胜有负，运动员也会遇到伤病和压力。郑钦文仍在继续参加比赛，努力提高自己的水平。她的经历说明，只要有目标，并愿意花时间练习，就有机会走得更远。' });
let lib = LS.get('lib', null) || SAMPLES;
let tomb = LS.get('tomb', {}), st = LS.get('sync', {}), syncing = false, syncTimer;
const persist = () => { LS.set('cfg', cfg); LS.set('deck', deck); LS.set('log', log); LS.set('lib', lib); LS.set('tomb', tomb); LS.set('hdeck', hdeck); if (!syncing) sched(); };

{ // swap the old short samples / feed headlines for the new reading texts (deleted ones stay deleted)
  const gone = lib.filter(a => ['s1', 's2', 's3'].includes(a.id) || (a.id[0] === 'f' && a.url && a.text.split('\n').length <= 2));
  gone.forEach(a => { tomb['l:' + a.id] = Date.now(); });
  lib = lib.filter(a => !gone.includes(a));
  SAMPLES.forEach(x => { if (!lib.some(a => a.id === x.id) && !tomb['l:' + x.id]) lib.push(x); });
  LS.set('lib', lib); LS.set('tomb', tomb);
}
/* ---------- dictionary ---------- */
let S = {}, L = [], TR = {}, T1 = {}, RD = {};   // T1: traditional char -> simplified char, RD: how often each reading of a character occurs inside words
const zh = s => /[\u4e00-\u9fff]/.test(s);
const tl = p => p.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, '');
const ready = (async () => {
  const D = await (await fetch('data/dictionary.json').then(r => (r.ok ? r : fetch('dictionary.json')))).json();
  for (const s in D) for (const e of D[s]) {
    const o = { s, t: e[0] || s, p: e[1], d: e[2], h: e[3] || 0, f: e[5] || 0, k: tl(e[1]) };
    L.push(o); (S[s] = S[s] || []).push(o);
    if (o.t !== s && !TR[o.t]) TR[o.t] = s;
    const cs = [...s], sy = o.p.split(' ');
    if (cs.length === 1 && o.t.length === 1 && o.t !== s && !(o.t in T1)) T1[o.t] = s;
    if (cs.length > 1 && sy.length === cs.length) cs.forEach((c, i) => { const r = RD[c] || (RD[c] = {}), k = sy[i].toLowerCase(); r[k] = (r[k] || 0) + 1; });
  }
  for (const k in T1) if (S[k]) delete T1[k];   // a character that is also a valid simplified character stays as it is
})();
const TN = { a: 'āáǎà', e: 'ēéěè', i: 'īíǐì', o: 'ōóǒò', u: 'ūúǔù', 'ü': 'ǖǘǚǜ' };
const mark = (s, t) => { if (t >= 5) return s; let i = s.includes('a') ? s.indexOf('a') : s.includes('e') ? s.indexOf('e') : s.includes('ou') ? s.indexOf('o') : -1;
  if (i < 0) for (let k = s.length - 1; k >= 0; k--) if ('aeiouü'.includes(s[k])) { i = k; break; } return i < 0 ? s : s.slice(0, i) + TN[s[i]][t - 1] + s.slice(i + 1); };
const pyKey = q => { q = q.toLowerCase().replace(/u:|v/g, 'ü').replace(/[\s']/g, ''); const tonal = /[1-5āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/.test(q);
  return { tonal, key: /\d/.test(q) ? q.replace(/([a-zü]+)([1-5])/g, (m, s, t) => mark(s, +t)).replace(/\d/g, '') : q }; };
let SENTX = null;   // optional data/sentences.json built by tools/build_sentences.py (Tatoeba, CC BY 2.0 FR)
ready.then(() => fetch('data/sentences.json').then(r => (r.ok ? r : fetch('sentences.json'))).then(r => (r.ok ? r.json() : null)).catch(() => null)).then(j => { SENTX = j && typeof j === 'object' ? j : null; });
const BAD = /^(surname|variant of|old variant|archaic|abbr\. for|erhua variant|Japanese variant|see )/i;
const score = e => (e.h ? 0 : 100) + (BAD.test(e.d) ? 50 : 0) + (e.h ? e.f / 1e5 : 0);
const toSimp = t => [...t].map(c => T1[c] || c).join('');   // lets traditional or mixed text use the simplified dictionary
const best = w => {
  const a = S[w] || S[TR[w]]; if (!a) return;
  let b = a.reduce((m, e) => (score(e) < score(m) ? e : m));
  if (a.length > 1 && [...w].length === 1 && RD[w]) {      // pick the reading this character most often has in real words
    const pool = a.filter(e => !BAD.test(e.d)), p = pool.length ? pool : a, r = RD[w];
    b = p.reduce((m, e) => ((r[e.p.toLowerCase()] || 0) > (r[m.p.toLowerCase()] || 0) ? e : m));
  }
  return b;
};
const pyj = e => e.p.replace(/ /g, '');
const senses = e => e.d.split('/').filter(x => !/^CL:/.test(x));
const cl = e => (e.d.split('/').find(x => /^CL:/.test(x)) || '').slice(3);
const hsk = e => (e.h ? 'HSK ' + e.h + (e.h === 7 ? '+' : '') : '');

const SEG = new Intl.Segmenter('zh', { granularity: 'word' });
function seg(t) {
  const a = [...SEG.segment(toSimp(t))].map(x => x.segment), o = [];
  for (let i = 0; i < a.length;) {
    let n = 1;
    if (zh(a[i])) { let c = a[i]; for (let j = i + 1; j < a.length && j < i + 6 && zh(a[j]); j++) { c += a[j]; if (S[c]) n = j - i + 1; } }
    const w = a.slice(i, i + n).join(''); i += n;
    if (zh(w) && !S[w] && w.length > 1) {
      for (let k = 0; k < w.length;) { let m = 1; for (let l = Math.min(6, w.length - k); l > 1; l--) if (S[w.slice(k, k + l)]) { m = l; break; } o.push(w.slice(k, k + m)); k += m; }
    } else o.push(w);
  }
  return o;
}
const sents = t => (t.match(/[^。！？!?；;\n]+[。！？!?；;]*[”’」』）)]*/g) || []).map(s => s.trim()).filter(Boolean);
function rb(s, trad = cfg.trad) {
  return seg(s).map(w => {
    if (!zh(w)) return esc(w);
    const e = best(w);
    return `<ruby class="w${deck[w] ? ' sv' : ''}" data-w="${w}">${trad && e ? e.t : w}<rt>${e ? esc(pyj(e)) : ''}</rt></ruby>`;
  }).join('');
}
async function tr(s) {
  const k = 'tr2:' + s, c = LS.get(k); if (c) return c;
  if (s.length > 280) {
    const parts = []; let cur = '';
    for (const p of s.split(/(?<=[，、；：,;:])/)) { if (cur && (cur + p).length > 250) { parts.push(cur); cur = p; } else cur += p; }
    if (cur) parts.push(cur);
    const out = []; for (const p of parts) out.push(await tr(p)); const t = out.join(' '); LS.set(k, t); return t;
  }
  let t;
  try {
    const d = await (await fetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl=zh-CN&tl=en&dt=t&q=' + encodeURIComponent(s))).json();
    t = d[0].map(x => x[0]).join('');
  } catch (e) {
    try { const d = await (await fetch('https://api.mymemory.translated.net/get?langpair=zh-CN|en&q=' + encodeURIComponent(s))).json(); t = d.responseData.translatedText.replace(/<[^>]*>/g, ''); }
    catch (e2) { return '(translation unavailable)'; }
  }
  LS.set(k, t); return t;
}
let VOICES = [];
if (window.speechSynthesis) { const lv = () => { VOICES = speechSynthesis.getVoices() || []; }; lv(); speechSynthesis.onvoiceschanged = lv; }
const toast = m => { let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.append(t); } t.textContent = m; t.hidden = false; clearTimeout(t.h); t.h = setTimeout(() => { t.hidden = true; }, 5000); };
const aud = () => Object.assign({ mode: 'auto', rate: 0.9, auto: false, bad: false }, LS.get('aud', {}));   // audio settings are per device and not synced
const setAud = p => LS.set('aud', Object.assign(aud(), p));
const SILENT = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
let AU = null, curAudio = null;
const unlockAudio = () => { if (AU) return; AU = new Audio(); AU.src = SILENT; const p = AU.play(); if (p && p.catch) p.catch(() => {}); };   // a tap lets Safari play audio later
['click', 'touchend'].forEach(ev => document.addEventListener(ev, unlockAudio, { once: true, capture: true }));
const cutText = t => { const out = []; let cur = ''; for (const p of t.split(/(?<=[，。！？；、,.!?;])/)) { if (cur && (cur + p).length > 150) { out.push(cur); cur = p; } else cur += p; } if (cur) out.push(cur); return out.length ? out : [t]; };
const ttsUrls = c => ['https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=zh-CN&q=' + encodeURIComponent(c), 'https://fanyi.baidu.com/gettts?lan=zh&spd=5&source=web&text=' + encodeURIComponent(c)];
function playOnline(text, rate, done) {
  if (!AU) AU = new Audio();
  const chunks = cutText(text); let i = 0, dead = false;
  const next = () => { if (dead) return; if (i >= chunks.length) { done(false); return; } attempt(0); };
  const attempt = k => {
    const u = ttsUrls(chunks[i]); let used = false; if (k >= u.length) { toast('Online audio could not be loaded. Check your connection.'); done(true); return; }
    const fail = () => { if (used || dead) return; used = true; attempt(k + 1); };
    AU.onended = () => { if (dead) return; i++; next(); }; AU.onerror = fail; AU.src = u[k]; AU.playbackRate = rate;
    const p = AU.play(); if (p && p.catch) p.catch(fail);
  };
  next();
  return () => { dead = true; AU.onended = AU.onerror = null; AU.pause(); };
}
function playDevice(text, rate, done) {
  const ss = window.speechSynthesis; if (!ss || !window.SpeechSynthesisUtterance) return null;
  VOICES = ss.getVoices() || VOICES;
  const v = VOICES.find(x => /^zh[-_]CN/i.test(x.lang)) || VOICES.find(x => /^zh/i.test(x.lang));
  if (VOICES.length && !v) return null;
  const u = new SpeechSynthesisUtterance(text); u.lang = 'zh-CN'; u.rate = rate; if (v) u.voice = v;
  window._utt = u;                         // keep a reference: Safari can drop an utterance that gets garbage collected
  let started = false, ended = false;
  u.onstart = () => { started = true; };
  u.onend = () => { if (ended) return; ended = true; done(false); };
  u.onerror = () => { if (ended) return; ended = true; done(true); };
  if (ss.speaking || ss.pending) ss.cancel();
  ss.resume(); ss.speak(u);
  return { stop: () => { ended = true; try { ss.cancel(); } catch (e) {} }, started: () => started, ended: () => ended };
}
function stopAudio() {
  const c = curAudio; curAudio = null; if (c && c.stopFn) c.stopFn();
  if (window.speechSynthesis) { try { speechSynthesis.cancel(); } catch (e) {} }
  if (V && V.audioStopped) V.audioStopped();
}
function speak(text, o = {}) {
  stopAudio(); const A = aud(), rate = o.rate || A.rate, ctl = { stopFn: null }; curAudio = ctl;
  const finish = err => { if (curAudio === ctl) curAudio = null; if (o.onend) o.onend(err); };
  const online = () => { ctl.stopFn = playOnline(text, rate, finish); };
  if (A.mode === 'online' || (A.mode === 'auto' && A.bad)) { online(); return ctl; }
  const d = playDevice(text, rate, finish);
  if (!d) { if (A.mode === 'device') { toast('No Chinese voice found on this device. Try the Online voice in Settings.'); finish(true); } else online(); return ctl; }
  ctl.stopFn = d.stop;
  if (A.mode === 'auto') setTimeout(() => { if (curAudio === ctl && !d.started() && !d.ended()) { d.stop(); setAud({ bad: true }); toast('This device stayed silent, so audio now uses the online voice.'); online(); } }, 1800);
  return ctl;
}
const say = t => speak(t);
/* ---------- FSRS scheduling (FSRS-4.5 formulas with the published default weights) ---------- */
const FW = [0.4872, 1.4003, 3.7145, 13.8206, 5.1618, 1.2298, 0.8975, 0.031, 1.6474, 0.1367, 1.0461, 2.1072, 0.0793, 0.3246, 1.587, 0.2272, 2.8755];
const FK = 19 / 81, DAY = 864e5, STEP = 6e5;                    // STEP: learning step of 10 minutes
const fRet = (t, st) => Math.pow(1 + FK * t / st, -0.5);        // chance of remembering after t days with stability st
const fClamp = d => Math.min(10, Math.max(1, d));
const fD0 = g => fClamp(FW[4] - (g - 3) * FW[5]);
const fDif = (d, g) => fClamp(FW[7] * fD0(4) + (1 - FW[7]) * (d - FW[6] * (g - 3)));
const fSta = (d, st, r, g) => st * (1 + Math.exp(FW[8]) * (11 - d) * Math.pow(st, -FW[9]) * (Math.exp(FW[10] * (1 - r)) - 1) * (g === 2 ? FW[15] : 1) * (g === 4 ? FW[16] : 1));
const fLapse = (d, st, r) => Math.min(st, FW[11] * Math.pow(d, -FW[12]) * (Math.pow(st + 1, FW[13]) - 1) * Math.exp(FW[14] * (1 - r)));
const ivDays = st => Math.max(1, Math.min(36500, Math.round(st)));
const sentsOf = c => (c.sents && c.sents.length ? c.sents : c.sent ? [c.sent] : []);
function fsrsInit(c) {                                           // give older cards the FSRS fields (nothing is reset)
  if (!c.sents) c.sents = c.sent ? [c.sent] : [];
  if (c.state) return;
  c.lapses = 0;
  if (c.reps > 0) { c.state = 'review'; c.sta = Math.max(1, c.iv || 1); c.dif = 5.5; c.last = c.due - c.sta * DAY; c.first = c.first || c.added; }
  else if (c.mod - c.added > 2000) { c.state = 'learning'; c.sta = FW[0]; c.dif = fD0(1); c.last = c.mod; c.first = c.added; }
  else { c.state = 'new'; c.sta = 0; c.dif = 0; c.last = 0; }
}
function fsrsPlan(c, now = Date.now()) {                         // the 4 possible next states: Again, Hard, Good, Easy
  const out = [];
  for (let g = 1; g <= 4; g++) {
    const n = { state: c.state, sta: c.sta, dif: c.dif, lapses: c.lapses || 0, last: now };
    if (c.state === 'new') {
      n.sta = FW[g - 1]; n.dif = fD0(g);
      if (g === 1) { n.state = 'learning'; n.due = now + STEP; } else { n.state = 'review'; n.due = now + ivDays(n.sta) * DAY; }
    } else if (c.state === 'learning') {
      if (g <= 2) n.due = now + STEP; else { n.state = 'review'; n.sta = Math.max(c.sta || 1, g === 4 ? 4 : 1); n.due = now + ivDays(n.sta) * DAY; }
    } else {
      const r = fRet(Math.max(0, (now - (c.last || now)) / DAY), c.sta);
      if (g === 1) { n.sta = fLapse(c.dif, c.sta, r); n.dif = fDif(c.dif, 1); n.state = 'learning'; n.lapses++; n.due = now + STEP; }
      else { n.sta = fSta(c.dif, c.sta, r, g); n.dif = fDif(c.dif, g); n.due = now + ivDays(n.sta) * DAY; }
    }
    out.push(n);
  }
  if (out[1].state === 'review' && out[2].state === 'review' && out[3].state === 'review') {   // keep Hard < Good < Easy
    let prev = Math.round((out[1].due - now) / DAY);
    for (const k of [2, 3]) { let iv = Math.round((out[k].due - now) / DAY); if (iv <= prev) { iv = prev + 1; out[k].due = now + iv * DAY; out[k].sta = Math.max(out[k].sta, iv); } prev = iv; }
  }
  return out;
}
function applyGrade(c, g, now = Date.now()) {
  Object.assign(c, fsrsPlan(c, now)[g - 1], { reps: (c.reps || 0) + 1, mod: now }); if (!c.first) c.first = now;
  c.iv = c.state === 'review' ? Math.round((c.due - now) / DAY) : 0;
}
const ivLabel = ms => { const m = Math.round(ms / 6e4); if (m < 60) return Math.max(1, m) + ' min'; const h = Math.round(m / 60); if (h < 24) return h + ' h'; const d = Math.round(ms / DAY);
  if (d < 30) return d + (d === 1 ? ' day' : ' days'); if (d < 365) return Math.round(d / 30) + ' mo'; return (d / 365).toFixed(1) + ' y'; };
Object.values(deck).forEach(fsrsInit); LS.set('deck', deck);

function addSent(w, sent) {
  const c = deck[w]; if (!c || !sent) return; const ss = sentsOf(c); if (ss.includes(sent)) return;
  c.sents = [...ss, sent].slice(-6); c.sent = c.sents[0]; c.mod = Date.now(); persist();
}
function save(w, sent) {
  if (deck[w]) { delete deck[w]; tomb['d:' + w] = Date.now(); persist(); return false; }
  const e = best(w); if (!e) return false;
  deck[w] = { w, t: e.t, p: e.p, d: e.d, h: e.h, sent: sent || '', sents: sent ? [sent] : [], due: Date.now(), iv: 0, reps: 0, added: Date.now(), mod: Date.now(), state: 'new', sta: 0, dif: 0, last: 0, lapses: 0 };
  persist(); return true;
}


/* ---------- sync (private GitHub Gist, merged item by item) ---------- */
const GF = 'chinese-reader.json', API = 'https://api.github.com';
const gh = async (path, opt = {}) => {
  const r = await fetch(API + path, Object.assign({}, opt, { headers: { Authorization: 'token ' + st.token, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' } }));
  if (!r.ok) throw new Error(r.status === 401 ? 'GitHub rejected the token' : 'GitHub error ' + r.status);
  return r.json();
};
const setSS = t => { const el = $('#ss'); if (el) el.textContent = t; };
const sched = () => { if (!st.token) return; clearTimeout(syncTimer); syncTimer = setTimeout(syncNow, 8000); };
function mergeAll(R) {
  const T = Object.assign({}, R.tomb || {}); for (const k in tomb) T[k] = Math.max(T[k] || 0, tomb[k]);
  const m = (a, b, p) => {
    const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[k], y = b[k]; o[k] = !x ? y : !y ? x : ((y.mod || 0) > (x.mod || 0) ? y : x); }
    for (const k in o) if (T[p + k] && T[p + k] >= (o[k].mod || o[k].added || 0)) delete o[k];
    return o;
  };
  deck = m(deck, R.deck || {}, 'd:'); Object.values(deck).forEach(fsrsInit); hdeck = m(hdeck, R.hdeck || {}, 'h:');
  const li = {}, rl = {}; lib.forEach(a => { li[a.id] = a; }); (R.lib || []).forEach(a => { rl[a.id] = a; });
  lib = Object.values(m(li, rl, 'l:'));
  for (const k in R.log || {}) log[k] = Math.max(log[k] || 0, R.log[k]);
  if (R.cfg && (R.cfg.at || 0) > (cfg.at || 0)) { cfg = Object.assign({}, cfg, R.cfg); applyCfg(); }
  tomb = T; persist();
}
async function syncNow() {
  if (!st.token || syncing) return; syncing = true; setSS('Syncing…');
  try {
    if (!st.gist) { const g = (await gh('/gists?per_page=100')).find(x => x.files && x.files[GF]); if (g) st.gist = g.id; }
    let rem = null;
    if (st.gist) { const f = (await gh('/gists/' + st.gist)).files[GF]; if (f) { try { rem = JSON.parse(f.truncated ? await (await fetch(f.raw_url)).text() : f.content); } catch (e) {} } }
    if (rem) mergeAll(rem);
    const key = o => JSON.stringify([o.deck, o.lib, o.log, o.cfg, o.tomb, o.hdeck]), now = { v: 1, deck, lib, log, cfg, tomb, hdeck }, body = JSON.stringify(now);
    if (!st.gist) st.gist = (await gh('/gists', { method: 'POST', body: JSON.stringify({ description: 'Chinese Reader sync data', public: false, files: { [GF]: { content: body } } }) })).id;
    else if (!rem || key(rem) !== key(now)) await gh('/gists/' + st.gist, { method: 'PATCH', body: JSON.stringify({ files: { [GF]: { content: body } } }) });
    st.at = Date.now(); LS.set('sync', st); setSS('Synced at ' + new Date(st.at).toLocaleTimeString());
    if (tab === 'library' && $('.tiles')) vLib(); else if (tab === 'flashcards' && $('#start')) go('flashcards');
  } catch (e) { setSS('Sync failed: ' + e.message); }
  syncing = false;
}

/* ---------- Wikipedia passage + HSK badge ---------- */
async function wikiArticle() {
  for (let i = 0; i < 6; i++) {
    const d = await (await fetch('https://zh.wikipedia.org/w/api.php?action=query&format=json&origin=*&variant=zh-cn&generator=random&grnnamespace=0&grnlimit=1&prop=extracts&explaintext=1&exchars=1200&exlimit=1')).json();
    const p = Object.values(d.query.pages)[0], t = (p.extract || '').replace(/\n*=+[^=\n]+=+\n*/g, '\n').trim();
    if ((t.match(/[\u4e00-\u9fff]/g) || []).length < 250) continue;
    const id = 'w' + p.pageid; if (!lib.some(a => a.id === id)) lib.push({ id, title: p.title, cat: 'Culture & Lifestyle', text: t, added: Date.now(), mod: Date.now(), read: false, mine: false, url: 'https://zh.wikipedia.org/wiki/' + encodeURIComponent(p.title), src: 'Wikipedia', lic: 'CC BY-SA 4.0' });
    persist(); return id;
  }
  return null;
}
const COVER = 0.93;   // reading level = lowest HSK level that covers this share of the HSK-listed words
const LVN = ['Beginner', 'Intermediate', 'Upper-intermediate', 'Advanced'], LVC = new Map();
function levelOf(text) {
  const ws = seg(text).filter(zh); if (!ws.length) return null;
  const c = [0, 0, 0, 0, 0, 0, 0, 0];                 // index = HSK 3.0 level (7 = 7-9), index 0 = not in the HSK lists
  ws.forEach(w => { const e = best(w); c[e && e.h ? e.h : 0]++; });
  const n = ws.length, listed = n - c[0]; let est = 7, acc = 0;
  for (let L = 1; L <= 7; L++) { acc += c[L]; if (listed && acc / listed >= COVER) { est = L; break; } }
  const band = est <= 2 ? 0 : est <= 4 ? 1 : est <= 6 ? 2 : 3, pct = [c[1] + c[2], c[3] + c[4], c[5] + c[6], c[7], c[0]].map(v => Math.round(v / n * 100));
  return { n, c, est, band, pct, legend: `HSK 1–2: ${pct[0]}% · 3–4: ${pct[1]}% · 5–6: ${pct[2]}% · 7+: ${pct[3]}% · not in HSK lists: ${pct[4]}%` };
}
const lvOf = a => { const k = a.id + ':' + a.text.length; if (!LVC.has(k)) LVC.set(k, levelOf(a.text)); return LVC.get(k); };
const lvHTML = l => (l ? `<span class="lvc l${l.band}" title="About ${Math.round(COVER * 100)}% of the HSK-listed words are at HSK ${l.est}${l.est === 7 ? '+' : ''} or below">HSK ≈${l.est}${l.est === 7 ? '+' : ''}</span><span class="lvbar" title="${esc(l.legend)}">${l.pct.map((p, i) => `<i class="b${i}" style="width:${p}%"></i>`).join('')}</span>` : '');


/* ---------- settings / theme ---------- */
const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255).map(v => (v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
function applyCfg() {
  const dark = cfg.theme === 'dark' || (cfg.theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  const r = document.documentElement, a = ACC[cfg.accent] || ACC[0], c = dark ? a[2] : a[1];
  r.dataset.t = dark ? 'dark' : 'light'; r.style.setProperty('--ac', c); r.style.setProperty('--aci', lum(c) > .4 ? '#101418' : '#fff');
  document.body.classList.toggle('nopy', !cfg.py);
}

/* ---------- views ---------- */
const TABS = ['Library', 'Read', 'Dictionary', 'Flashcards', 'Translate', 'Settings'];
let tab = '', V = {};
function go(t) {
  t = TABS.map(x => x.toLowerCase()).includes(t) ? t : 'library';
  if (location.hash.slice(1) !== t) location.hash = t;
  stopAudio(); tab = t; V = {}; $('#app').onclick = null; $('#app').onchange = null; document.body.classList.remove('sheet');
  $$('#nav a').forEach(a => a.setAttribute('aria-current', a.dataset.t === t ? 'page' : 'false'));
  ({ library: vLib, read: vRead, dictionary: vDict, flashcards: vCards, translate: vTrans, settings: vSet })[t]();
}
const entryHTML = (e, sent) => {
  const ch = [...e.s].length > 1 ? [...e.s].map(c => { const x = best(c); return x ? `<button class="row" style="width:auto" data-look="${c}"><span class="zh">${c}</span><span>${esc(pyj(x))}<br><span class="mut">${esc(senses(x)[0] || '')}</span></span></button>` : ''; }).join('') : '';
  return `<div class="card"><button class="back" data-back>← Results</button><div style="display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 16px"><span class="zh" style="font-size:4rem;line-height:1.2">${e.s}</span>${e.t !== e.s ? `<span class="zh mut" style="font-size:1.8rem">${e.t}</span>` : ''}</div>
  <div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px"><span style="font-size:1.6rem">${esc(e.p)}</span><button aria-label="Play pronunciation" data-say="${e.s}">Play</button>${e.h ? `<span class="badge">${hsk(e)}</span>` : ''}<button class="${deck[e.s] ? 'p' : 't'}" data-save="${e.s}">${deck[e.s] ? 'In your deck' : 'Save word'}</button></div>
  <p class="lab" style="margin:16px 0 0">Meanings</p><ol class="m">${senses(e).map(x => `<li>${esc(x)}</li>`).join('')}</ol>${cl(e) ? `<p class="mut">Measure word: ${esc(cl(e))}</p>` : ''}
  ${ch ? `<p class="lab">Characters</p><div class="bar">${ch}</div>` : ''}${(SENTX && Array.isArray(SENTX[e.s]) ? SENTX[e.s] : []).filter(x => Array.isArray(x) && typeof x[0] === 'string').slice(0, 2).map((x, k) => (k ? '' : '<p class="lab">Examples</p>') + `<div class="art" style="font-size:1.15rem;line-height:2.4;margin:0">${rb(x[0], false)}</div><p class="mut" style="margin:0 0 8px">${esc(x[1] || '')}</p>`).join('')}</div>`;
};

function vRead() {
  const A = lib.find(x => x.id === LS.get('cur', null));
  if (!A) {
    const up = lib.filter(a => !a.read).sort((x, y) => y.added - x.added).slice(0, 6);
    $('#app').innerHTML = `<div class="card" style="max-width:720px;margin:12px auto"><h2 style="margin-top:0">Read</h2><p class="mut">Open a text from your library to read it here. Tap any word for its meaning and save it to your flashcards. To translate a passage you do not want to keep, use the Translate tab.</p><div class="bar"><button class="p" id="gl">Open library</button><button id="gt">Translate a passage</button></div></div>
    ${up.length ? `<p class="lab" style="max-width:720px;margin:16px auto 8px">Up next</p><div style="max-width:720px;margin:0 auto">${up.map(a => `<button class="row" data-open="${a.id}"><span style="flex:1"><span class="zh">${esc(a.zh || a.title)}</span><br><span class="mut">${esc(a.zh ? a.title : a.cat)}</span></span><span class="lvw" data-lvfor="${a.id}"></span></button>`).join('')}</div>` : ''}`;
    $('#gl').onclick = () => go('library'); $('#gt').onclick = () => go('translate');
    $('#app').onclick = e => { const b = e.target.closest('[data-open]'); if (b) openArticle(b.dataset.open); };
    ready.then(() => $$('[data-lvfor]').forEach(el => { el.innerHTML = lvHTML(lvOf(lib.find(x => x.id === el.dataset.lvfor))); })); return;
  }
  const mr = () => (A.read ? 'Read ✓ (tap to undo)' : 'Mark as read'); let SENT = [], cur = null;
  $('#app').innerHTML = `<div class="bar"><button id="bk">← Library</button><b>${esc(A.zh ? A.zh + ' · ' + A.title : A.title)}</b><span class="badge">${esc(A.cat)}</span>${A.url ? `<a href="${esc(A.url)}" target="_blank" rel="noopener">Original: ${esc(A.src || 'source')}</a>` : ''}${A.lic ? `<span class="mut">(${esc(A.lic)})</span>` : ''}<button class="t" id="et">${A.src ? 'Add full text' : 'Edit text'}</button></div>
  <div class="stick"><div class="bar tg"><button class="t" id="tp" aria-pressed="${cfg.py}">Pinyin <kbd>P</kbd></button><button class="t" id="tt" aria-pressed="${cfg.trad}">繁體 <kbd>T</kbd></button><button class="p" id="lp">▶ Listen <kbd>L</kbd></button><select id="lr" aria-label="Listening speed">${[[0.7, 'Slow'], [0.9, 'Normal'], [1.1, 'Fast']].map(([v, n]) => `<option value="${v}"${aud().rate === v ? ' selected' : ''}>${n}</option>`).join('')}</select><span class="mut" id="st"></span></div><div id="panels"></div></div>
  <div class="card" id="ed" hidden style="margin:8px 0"><p class="mut" style="margin-top:0">${A.url ? `Open <a href="${esc(A.url)}" target="_blank" rel="noopener">the original</a>, copy the article text, and paste it below the summary. ` : ''}Whatever you paste here is saved with this article.</p><textarea id="ex" rows="10" aria-label="Article text" spellcheck="false"></textarea><div class="bar"><button class="p" id="sx">Save text</button><button id="cx">Cancel</button></div></div>
  <div class="card" id="lvcard" hidden style="max-width:820px;margin:8px auto"></div>
  <article id="art" class="art"></article>
  <div class="card bar" style="max-width:820px;margin:12px auto;justify-content:space-between"><span class="mut">Words you save are added to your flashcards.</span><button id="mr" class="${A.read ? 't' : 'p'}">${mr()}</button></div>`;
  const mark = () => {
    $$('.sel').forEach(x => x.classList.remove('sel')); $$('.ss').forEach(x => x.classList.remove('ss')); if (!cur) return;
    $$(`#art ruby[data-w="${cur.w}"]`).forEach(x => { if (+x.closest('.s').dataset.i === cur.i) x.classList.add('sel'); });
    const se = $(`#art .s[data-i="${cur.i}"]`); if (se) se.classList.add('ss');
  };
  const draw = async keep => {
    const prev = keep === true ? cur : null;
    $('#st').textContent = 'Loading dictionary…'; await ready; $('#st').textContent = ''; SENT = []; cur = null; panels();
    const lv = lvOf(A), lc = $('#lvcard');
    if (lv) { lc.hidden = false; lc.innerHTML = `<div class="bar" style="margin:0"><b>Text level</b>${lvHTML(lv)}<span class="mut">${LVN[lv.band]}</span></div><p class="mut" style="margin:6px 0 0">${esc(lv.legend)}. Estimated from the HSK 3.0 word lists (level 7 means 7–9): the lowest level that covers about ${Math.round(COVER * 100)}% of the HSK-listed words.</p>`; }
    $('#art').innerHTML = A.text.split(/\n+/).map(p => { const ss = sents(p); return ss.length ? '<p>' + ss.map(x => { SENT.push(x); return `<span class="s" data-i="${SENT.length - 1}">${rb(x)}</span>`; }).join('') + '</p>' : ''; }).join('');
    if (prev) { cur = prev; panels(); mark(); }   // keep the selected word and sentence translation when only the script changes
  };
  function panels() {
    document.body.classList.toggle('sheet', !!cur);
    if (!cur) { $('#panels').innerHTML = ''; return; }
    const e = cur.e, s = SENT[cur.i];
    $('#panels').innerHTML = `<div class="pn"><span class="lab">Sentence</span><span id="sen" style="flex:1">${esc(cur.en || 'Translating…')}</span><button data-say="${esc(s)}" aria-label="Play sentence">Play</button></div>
    <div class="pn w"><span class="zh" style="font-size:2rem">${cfg.trad && e ? e.t : cur.w}</span><span style="font-size:1.2rem">${e ? esc(pyj(e)) : ''}</span>${e && e.h ? `<span class="badge">${hsk(e)}</span>` : ''}
    <span style="flex:1;min-width:200px">${e ? esc(senses(e).slice(0, 3).join('; ')) : 'No dictionary entry found'}</span>
    <button data-say="${cur.w}" aria-label="Play word">Play</button>${e ? `<button class="p" data-save="${cur.w}">${deck[cur.w] ? 'Saved ✓' : 'Save word'}</button>${deck[cur.w] && !sentsOf(deck[cur.w]).includes(s) ? `<button data-addsent="${cur.w}">Add this sentence</button>` : ''}<a href="#dictionary" data-look="${cur.w}">Full entry</a>` : ''}<button data-close aria-label="Close">✕</button></div>`;
  }
  async function pick(w, i) {
    cur = { w, i, e: best(w), en: '' }; panels(); mark();
    const en = await tr(SENT[i]); if (cur && cur.i === i) { cur.en = en; const el = $('#sen'); if (el) el.textContent = en; }
  }
  let pl = null; const lp = $('#lp');
  const label = on => { lp.innerHTML = on ? '⏸ Pause <kbd>L</kbd>' : '▶ Listen <kbd>L</kbd>'; };
  const clearRd = () => $$('.rd').forEach(x => x.classList.remove('rd'));
  V.audioStopped = () => { if (pl) pl.on = false; label(false); };
  const playFrom = i => {
    if (i >= SENT.length) { pl = null; clearRd(); label(false); return; }
    clearRd(); const el = $(`#art .s[data-i="${i}"]`); if (el) { el.classList.add('rd'); el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    speak(SENT[i], { onend: err => { if (!pl || !pl.on || pl.i !== i) return; if (err) { pl.on = false; label(false); return; } playFrom(i + 1); } });
    pl = { i, on: true }; label(true);
  };
  lp.onclick = () => { if (pl && pl.on) stopAudio(); else playFrom(pl ? pl.i : (cur ? cur.i : 0)); };
  $('#lr').onchange = e => { setAud({ rate: +e.target.value }); };
  $('#bk').onclick = () => go('library');
  $('#et').onclick = () => { const e = $('#ed'); e.hidden = !e.hidden; if (!e.hidden) { $('#ex').value = A.text; $('#ex').focus(); } };
  $('#cx').onclick = () => { $('#ed').hidden = true; };
  $('#sx').onclick = () => { const t = $('#ex').value.trim(); if (!t) return; A.text = t; A.mod = Date.now(); persist(); $('#ed').hidden = true; draw(); };
  $('#mr').onclick = () => { A.read = !A.read; A.readAt = A.mod = Date.now(); persist(); $('#mr').textContent = mr(); $('#mr').className = A.read ? 't' : 'p'; };
  $('#tp').onclick = () => { cfg.py = !cfg.py; cfg.at = Date.now(); persist(); applyCfg(); $('#tp').setAttribute('aria-pressed', cfg.py); };
  $('#tt').onclick = () => { cfg.trad = !cfg.trad; cfg.at = Date.now(); persist(); $('#tt').setAttribute('aria-pressed', cfg.trad); draw(true); };
  $('#art').onclick = e => { const r = e.target.closest('ruby.w'); if (r) pick(r.dataset.w, +r.closest('.s').dataset.i); };
  $('#panels').onclick = e => {
    const sv = e.target.closest('[data-save]'), cl_ = e.target.closest('[data-close]'), as = e.target.closest('[data-addsent]');
    if (as) { addSent(as.dataset.addsent, SENT[cur.i]); panels(); toast('Sentence added to the card.'); }
    if (sv) { save(sv.dataset.save, SENT[cur.i]); panels(); $$(`#art ruby[data-w="${sv.dataset.save}"]`).forEach(x => x.classList.toggle('sv', !!deck[sv.dataset.save])); }
    if (cl_) { cur = null; panels(); $$('.sel,.ss').forEach(x => x.classList.remove('sel', 'ss')); }
  };
  V.key = e => { if (e.key === 'p') $('#tp').click(); else if (e.key === 't') $('#tt').click(); else if (e.key === 'l') lp.click(); else if (e.key === 'Escape') $('[data-close]') && $('[data-close]').click(); };
  draw();
}

const openArticle = id => { const a = lib.find(x => x.id === id); LS.set('text', a.text); LS.set('cur', id); go('read'); };
const inCat = (a, n) => (n === 'My texts' ? a.mine : a.cat === n);
const pasteHTML = def => `<div class="card" id="pf" hidden style="margin:12px 0"><div class="bar"><input id="pt" class="inp" placeholder="Title (optional)" aria-label="Title"><select id="pc" aria-label="Category">${CATS.map(c => `<option${c[0] === def ? ' selected' : ''}>${esc(c[0])}</option>`).join('')}</select></div>
  <textarea id="px" rows="6" aria-label="Chinese text" placeholder="Paste Chinese text here" spellcheck="false"></textarea><div class="bar"><button class="p" id="ps">Save and open</button><button id="pcx">Cancel</button></div></div>`;
function bindPaste() {
  $('#np').onclick = () => { const f = $('#pf'); f.hidden = !f.hidden; if (!f.hidden) $('#px').focus(); };
  $('#pcx').onclick = () => { $('#pf').hidden = true; };
  $('#ps').onclick = () => {
    const t = $('#px').value.trim(); if (!t) { $('#px').focus(); return; }
    const id = 'u' + Date.now().toString(36); lib.push({ id, title: $('#pt').value.trim() || [...t].slice(0, 12).join(''), cat: $('#pc').value, text: t, added: Date.now(), mod: Date.now(), read: false, mine: true });
    persist(); openArticle(id);
  };
}
function vLib() {
  $('#app').innerHTML = `<div class="bar" style="justify-content:space-between"><h1 style="margin:0;font-size:1.8rem">Library</h1><span class="bar" style="margin:0"><button id="rw">Random Wikipedia article</button><button class="p" id="np">+ Paste a text</button></span></div><p class="mut" id="fs"></p>${pasteHTML('My texts')}
  <div class="tiles">${CATS.map(([n, a, b], i) => { const it = lib.filter(x => inCat(x, n)), r = it.filter(x => x.read).length;
    return `<button class="tile t${i}" data-cat="${esc(n)}" style="--a:${a};--b:${b};--img:url(img/${slug(n)}.jpg)"><span class="sheen"></span><span class="tc"><span class="tn">${esc(n)}</span><span>${it.length} article${it.length === 1 ? '' : 's'} · ${it.length - r} unread</span><span class="pb"><i style="width:${it.length ? r / it.length * 100 : 0}%"></i></span></span><span class="arr" aria-hidden="true">↗</span></button>`; }).join('')}</div>`;
  bindPaste(); $('.tiles').onclick = e => { const t = e.target.closest('.tile'); if (t) vList(t.dataset.cat); };
  $('#rw').onclick = async () => { $('#fs').textContent = 'Fetching a Wikipedia article…'; try { const id = await wikiArticle(); id ? openArticle(id) : ($('#fs').textContent = 'No suitable article found, try again.'); } catch (e) { $('#fs').textContent = 'Wikipedia request failed.'; } };
}
function vList(name) {
  let f = 'all', lf = 'all', so = 'new';
  const draw = async () => {
    await ready; const est = a => (lvOf(a) || { est: 0 }).est;
    const it = lib.filter(a => inCat(a, name) && (f === 'all' || (f === 'read') === a.read) && (lf === 'all' || (lvOf(a) || { band: -1 }).band === +lf))
      .sort((x, y) => (so === 'new' ? y.added - x.added : so === 'easy' ? est(x) - est(y) : est(y) - est(x)));
    $('#app').innerHTML = `<div class="bar"><button id="bk">← Library</button><h1 style="margin:0;font-size:1.6rem;flex:1">${esc(name)}</h1>${['all', 'unread', 'read'].map(k => `<button class="t" data-f="${k}" aria-pressed="${f === k}">${k[0].toUpperCase() + k.slice(1)}</button>`).join('')}<select id="lvs" aria-label="Filter by level"><option value="all">All levels</option>${LVN.map((n, i) => `<option value="${i}"${String(lf) === String(i) ? ' selected' : ''}>${['HSK 1–2', 'HSK 3–4', 'HSK 5–6', 'HSK 7+'][i]} · ${n}</option>`).join('')}</select><select id="srt" aria-label="Sort"><option value="new"${so === 'new' ? ' selected' : ''}>Newest first</option><option value="easy"${so === 'easy' ? ' selected' : ''}>Easiest first</option><option value="hard"${so === 'hard' ? ' selected' : ''}>Hardest first</option></select><button class="p" id="np">+ Paste a text</button></div>${pasteHTML(name)}
    ${it.length ? it.map(a => `<div class="card ar" data-id="${a.id}"><button class="ttl" data-open="${a.id}"><span class="zh">${esc(a.zh || a.title)}</span><span class="mut">${a.zh ? esc(a.title) : esc([...(a.text.startsWith(a.title) ? a.text.slice(a.title.length) : a.text).trim()].slice(0, 36).join('')) + '…'}</span></button><span class="lvw">${lvHTML(lvOf(a))}</span>
      ${a.src ? `<span class="badge">${esc(a.src)}</span>` : a.sample ? '<span class="badge">Sample</span>' : a.mine ? '<span class="badge">Yours</span>' : ''}<button class="${a.read ? 'p' : 't'}" data-rd="${a.id}">${a.read ? 'Read ✓' : 'Mark read'}</button>
      <select data-mv="${a.id}" aria-label="Move to category">${CATS.filter(c => c[0] !== 'My texts').map(c => `<option${c[0] === a.cat ? ' selected' : ''}>${esc(c[0])}</option>`).join('')}</select><button data-del="${a.id}" aria-label="Delete ${esc(a.title)}">✕</button></div>`).join('') : '<p class="mut">Nothing here yet. Paste a text to add one.</p>'}`;
    bindPaste(); $('#bk').onclick = vLib; $('#lvs').onchange = e => { lf = e.target.value; draw(); }; $('#srt').onchange = e => { so = e.target.value; draw(); };
  };
  $('#app').onclick = e => {
    const g = k => { const t = e.target.closest(`[data-${k}]`); return t && t.dataset[k]; };
    if (g('f')) { f = g('f'); draw(); } else if (g('open')) openArticle(g('open'));
    else if (g('rd')) { const a = lib.find(x => x.id === g('rd')); a.read = !a.read; a.readAt = a.mod = Date.now(); persist(); draw(); }
    else if (g('del') && confirm('Delete this text?')) { tomb['l:' + g('del')] = Date.now(); lib = lib.filter(x => x.id !== g('del')); persist(); draw(); }
  };
  $('#app').onchange = e => { const t = e.target.closest('[data-mv]'); if (t) { const a = lib.find(x => x.id === t.dataset.mv); a.cat = t.value; a.mod = Date.now(); persist(); draw(); } };
  draw();
}

function vDict(w0) {
  $('#app').innerHTML = `<input type="search" id="q" placeholder="Search characters, pinyin or English" aria-label="Search the dictionary" autocomplete="off" autocapitalize="off" spellcheck="false">
  <p class="mut" id="cnt"></p><div class="grid" data-m="list"><div id="list"></div><div id="ent"></div></div>`;
  let res = [];
  const show = (e, open) => { $('#ent').innerHTML = entryHTML(e); $$('#list .row').forEach(r => r.classList.toggle('on', r.dataset.k === e.s + '|' + e.p)); if (open) { $('.grid').dataset.m = 'entry'; window.scrollTo(0, 0); } };
  let tok = 0;
  const search = async (q, open) => {
    const my = ++tok; $('.grid').dataset.m = 'list'; q = q.trim(); if (!q) { res = []; $('#list').innerHTML = ''; $('#ent').innerHTML = ''; $('#cnt').textContent = ''; return; }
    await ready; let r;
    if (zh(q)) { const s = S[q] || S[TR[q]] || []; r = [...s, ...L.filter(e => (e.s.startsWith(q) || e.t.startsWith(q)) && !s.includes(e))].sort((x, y) => score(x) - score(y) || x.s.length - y.s.length); }
    else {
      const by = (x, y) => score(x) - score(y) || x.s.length - y.s.length, g = [[], [], []];
      const { tonal, key } = pyKey(q), f = e => e.p.toLowerCase().replace(/ /g, '');
      if (/^[a-zü:v0-9\s'āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]+$/i.test(q)) {
        if (tonal) { g[0] = L.filter(e => f(e) === key); g[2] = L.filter(e => f(e) !== key && f(e).startsWith(key)); }
        else { const k = tl(key); g[0] = L.filter(e => e.k === k); g[2] = L.filter(e => e.k !== k && e.k.startsWith(k)); }
      }
      if (!/\d/.test(q)) { const ql = q.toLowerCase(), ex = new RegExp('(^|/)(to )?' + ql.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(/|$| \\()', 'i');
        g[1] = L.filter(e => ex.test(e.d)).sort(by).concat(L.filter(e => !ex.test(e.d) && e.d.toLowerCase().includes(ql)).sort(by)); }
      r = [...new Set([...g[0].sort(by), ...g[1], ...g[2].sort(by)])];
    }
    if (my !== tok) return; res = r.slice(0, 40);
    $('#cnt').textContent = r.length ? `${r.length} result${r.length > 1 ? 's' : ''}` + (r.length > 40 ? ' (showing 40)' : '') : 'No results. Try characters, pinyin without tones, or an English word.';
    $('#list').innerHTML = res.map((e, i) => `<button class="row" data-i="${i}" data-k="${e.s}|${e.p}"><span style="flex:1"><span class="zh">${e.s}</span> <span class="mut">${esc(pyj(e))}</span><br><span class="mut">${esc(senses(e)[0] || '')}</span></span>${e.h ? `<span class="badge">${hsk(e)}</span>` : ''}${deck[e.s] ? '✓' : ''}</button>`).join('');
    if (res[0]) show(res[0], open); else $('#ent').innerHTML = '';
  };
  const q = $('#q'); q.oninput = () => search(q.value).catch(err => console.error('search', err));
  $('#list').onclick = e => { const b = e.target.closest('.row'); if (b) show(res[+b.dataset.i], true); };
  V.look = w => { q.value = w; search(w, true); };
  if (w0) V.look(w0); else q.focus();
  V.key = e => { if (e.key === '/') { e.preventDefault(); q.focus(); } };
}

/* ---------- HSK sets: word lists of about 22 words, grouped by level and topic ---------- */
const TOPICS = [
  ['Grammar & function words', /\b(particle|conjunction|preposition|auxiliary|pronoun|classifier|measure word|prefix|suffix|interjection|modal|used (?:in|after|before|to indicate|for)|indicates?)\b/g],
  ['Time & dates', /\b(day|week|month|year|hour|minute|morning|evening|night|noon|today|tomorrow|yesterday|now\b|time|date\b|season|spring|summer|autumn|winter|period|moment|always|often|sometimes|soon|early|late\b|ago\b|calendar|age\b|century|festival|holiday|birthday)/g],
  ['Numbers & measures', /\b(number|numeral|quantity|amount|hundred|thousand|million|half\b|measure|percent|dozen|pair\b|metre|meter|kilo|gram\b|litre|unit\b|total|multiple|times\b|several|many\b|few\b|more\b|less\b|most\b|count)/g],
  ['Food & drink', /\b(eat|food|meal|drink|rice|noodle|fruit|vegetable|meat|bread|cook|dish|restaurant|tea\b|coffee|milk|egg\b|eggs|sugar|salt\b|snack|soup|beef|pork|chicken|fish\b|wine|beer|flavo|taste|hungry|thirst|dessert|cake|cuisine|breakfast|lunch|dinner|bowl|chopstick|kitchen)/g],
  ['Travel & transport', /\b(travel|trip|journey|car\b|train|bus\b|airport|airplane|plane\b|flight|ticket|road|hotel|station|ship\b|boat|bike|bicycle|drive|driver|passenger|tour|visa|passport|luggage|traffic|subway|taxi|route|transport|vehicle|abroad|customs)/g],
  ['Body & health', /\b(body|health|doctor|hospital|sick|ill\b|illness|medicine|medical|head\b|hand\b|eye\b|eyes|disease|pain|treat|hurt|blood|heart\b|tooth|teeth|face\b|hair\b|ear\b|nose|mouth|leg\b|foot|feet|finger|skin|cold\b|fever|cough|nurse|exercise|fit\b|fat\b|thin\b|weight|sleep|tired)/g],
  ['School & study', /\b(study|school|student|teacher|class\b|classroom|exam|test\b|learn|book\b|read\b|write|education|university|college|homework|lesson|course|knowledge|subject|grade\b|degree|diploma|library|research|professor|textbook|dictionary|paper\b|essay|teach)/g],
  ['Work & business', /\b(work\b|company|job\b|business|money|price|buy|sell|bank|salary|manager|market|trade|economy|economic|profit|cost|pay\b|cash|customer|shop|store\b|factory|industry|boss|employ|office|meeting|contract|invest|tax|income|expens|insurance|brand|product)/g],
  ['People & family', /\b(family|mother|father|child|children|friend|man\b|woman|relative|wife|husband|people|baby|parent|son\b|daughter|brother|sister|grand|uncle|aunt|neighbou?r|guest|lady|gentleman|boy\b|girl\b|adult|youth|elder|colleague|couple|marry|marriage|person)/g],
  ['Feelings & character', /\b(happy|sad\b|angry|love\b|like\b|afraid|worr|kind\b|shy\b|feel|mood|emotion|glad|pleased|joy|fear|proud|lonely|brave|honest|polite|patient|lazy|diligent|nervous|excited|surpris|satisf|pity|regret|hate|miss\b|care\b|hope|wish|smart|clever|stupid|careful|character|personality)/g],
  ['Nature & weather', /\b(weather|rain|snow|wind\b|sun\b|sunny|tree|flower|mountain|river|sea\b|ocean|animal|bird|dog\b|cat\b|horse|cow\b|grass|plant|forest|lake|earth|moon\b|star\b|sky\b|cloud|temperature|climate|environment|nature|natural|fire\b|water\b|stone|insect|pig\b|sheep|tiger|dragon|island|desert|storm|ice\b)/g],
  ['Places & directions', /\b(place|city|country|left\b|right\b|north|south|east\b|west|near|far\b|room\b|house|street|direction|building|village|town|capital|province|park\b|square\b|floor\b|upstairs|downstairs|inside|outside|front\b|back\b|middle|side\b|corner|address|location|area\b|region|world|foreign|china|beijing|embassy)/g],
  ['Home & daily life', /\b(home|door\b|clothes|clothing|wear|wash|bed\b|daily|phone|television|furniture|window|table\b|chair|cup\b|bottle|bag\b|shirt|shoes?\b|hat\b|glasses|umbrella|key\b|clean|tidy|garbage|bathroom|toilet|towel|lamp|light\b|move house|rent|living|life\b|habit|hobby|game\b|toy|party|gift|shopping)/g],
  ['Communication & media', /\b(say|speak|tell|ask\b|answer|talk|language|word\b|call\b|message|write|letter\b|news|newspaper|magazine|computer|internet|online|video|film|movie|music|song|sing|software|website|email|photo|picture|television|broadcast|report|information|media|network|mobile|app\b|signal|notice|explain|introduce|discuss|chat|translate|voice)/g],
  ['Society & law', /\b(government|law\b|legal|society|social|public|politic|rule\b|regulation|policy|state\b|nation|army|military|war\b|police|court|crime|citizen|right\b|freedom|democracy|culture|cultural|history|tradition|religion|moral|ethic|justice|official|authority|committee|organization|institution|party\b|president|minister|election|diplomat|conflict|peace)/g],
];
const FUNC = /^(but|and|or|because|therefore|so|if|then|also|still|yet|already|very|not|no|just|only|even|all|each|every|too|again|both|never|ever|perhaps|maybe|really|quite|rather|more|most|else|except|as|than|with|for|from|to|in|at|on|by|about|towards?|until|while|when|after|before|since|although|however|otherwise|oneself|self|this|that|these|those|here|there|what|who|which|where|why|how|whether)$/;
const topicOf = e => {
  const ss = senses(e).slice(0, 3), t = ss.join('; ').toLowerCase(); let best_ = null, top = 0;
  if (FUNC.test((ss[0] || '').toLowerCase())) return 'Grammar & function words';
  for (const [n, re] of TOPICS) { re.lastIndex = 0; const m = (t.match(re) || []).length; if (m > top) { best_ = n; top = m; } }
  return best_ || (/^to /i.test(ss[0] || '') ? 'Actions & verbs' : 'Other words');
};
let HS = null;
function hskSets() {
  if (HS) return HS;
  const words = {}, by = {};
  for (const w in S) {
    const tag = S[w].filter(e => e.h); if (!tag.length || !zh(w)) continue;
    const e = best(w); if (!e) continue;
    const lv = Math.min(...tag.map(x => x.h)); words[w] = { lv, e }; const t = topicOf(e);
    ((by[lv] = by[lv] || {})[t] = by[lv][t] || []).push(w);
  }
  for (const lv in by) for (const t in by[lv]) if (by[lv][t].length < 10 && t !== 'Other words') { by[lv]['Other words'] = (by[lv]['Other words'] || []).concat(by[lv][t]); delete by[lv][t]; }   // tiny topics join Other words
  const levels = {}, byId = {};
  for (const lv in by) {
    levels[lv] = { total: 0, topics: [] };
    for (const t in by[lv]) {
      const ws = by[lv][t].sort((a, b) => (words[a].e.f || 1e9) - (words[b].e.f || 1e9) || a.length - b.length);
      const n = Math.max(1, Math.round(ws.length / 22)), size = Math.ceil(ws.length / n), lists = [];
      for (let k = 0; k < n; k++) { const part = ws.slice(k * size, (k + 1) * size); if (!part.length) continue; const id = `h${lv}-${slug(t)}-${k + 1}`; const L = { id, lv: +lv, title: n > 1 ? `${t} ${k + 1}` : t, topic: t, words: part }; lists.push(L); byId[id] = L; }
      levels[lv].topics.push({ name: t, lists, count: ws.length }); levels[lv].total += ws.length;
    }
    levels[lv].topics.sort((a, b) => (a.name === 'Other words') - (b.name === 'Other words') || b.count - a.count);
  }
  return (HS = { levels, byId, words });
}
const hcard = w => { const o = hskSets().words[w]; return hdeck[w] || (hdeck[w] = { w, t: o.e.t, p: o.e.p, d: o.e.d, h: o.lv, sents: [], due: Date.now(), iv: 0, reps: 0, added: Date.now(), mod: Date.now(), state: 'new', sta: 0, dif: 0, last: 0, lapses: 0 }); };
const hstat = ws => ({ learned: ws.filter(w => hdeck[w] && hdeck[w].state === 'review' && hdeck[w].sta >= 7).length, started: ws.filter(w => hdeck[w] && hdeck[w].state !== 'new').length });

/* ---------- practice questions: wrong answers, sentences for blanks, pinyin checking ---------- */
const shuffle = a => { for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; };
const gloss = c => senses(c).slice(0, 2).join('; ').slice(0, 90);
function distract(c, n) {                      // look-alike wrong answers: same HSK level, similar length, different meaning
  const H = hskSets(), me = H.words[c.w], lv = me ? me.lv : (c.h || 4), len = [...c.w].length, e0 = best(c.w) || c, first = (senses(e0)[0] || '').toLowerCase(), py = tl(c.p || e0.p || '');
  const cand = [];
  for (const w in H.words) {
    if (w === c.w || w.includes(c.w) || c.w.includes(w)) continue; const o = H.words[w], d = Math.abs(o.lv - lv); if (d > 1) continue;
    cand.push([d * 2 + Math.abs([...w].length - len) + Math.random() * 2.5, w]);
  }
  cand.sort((a, b) => a[0] - b[0]); const out = [], seen = new Set([first]);
  for (const [, w] of cand) { const e = H.words[w].e, g = (senses(e)[0] || '').toLowerCase(); if (seen.has(g) || tl(e.p) === py) continue; seen.add(g); out.push(w); if (out.length >= n) break; }
  return out;
}
let LSX = null, LSK = '';
function libSentIndex() {                      // a short sentence from your own texts for every word in them
  const k = lib.length + ':' + lib.reduce((n, a) => n + a.text.length, 0); if (LSX && LSK === k) return LSX; LSK = k; LSX = new Map();
  lib.forEach(a => sents(a.text).forEach(x => { if (x.length < 8 || x.length > 60) return; new Set(seg(x)).forEach(w => { if (zh(w) && (!LSX.has(w) || LSX.get(w).length > x.length)) LSX.set(w, x); }); }));
  return LSX;
}
const exampleFor = (w, k = 0) => {            // a Tatoeba example: [Chinese, English]
  const a = SENTX && SENTX[w]; if (!Array.isArray(a) || !a.length) return null;
  for (let j = 0; j < a.length; j++) { const x = a[(k + j) % a.length]; if (Array.isArray(x) && typeof x[0] === 'string' && typeof x[1] === 'string' && seg(x[0]).includes(w)) return x; }
  return null;
};
const clozeFor = c => {                       // own sentences first, then your texts, then Tatoeba
  const own = sentsOf(c).filter(x => seg(x).includes(c.w)); if (own.length) return { s: own[(c.reps || 0) % own.length], en: null };
  const lb = libSentIndex().get(c.w); if (lb) return { s: lb, en: null };
  const ex = exampleFor(c.w, c.reps || 0); return ex ? { s: ex[0], en: ex[1] } : null;
};
function rbx(s, w, show) {                     // sentence with pinyin above each word, the target word blanked out
  return seg(s).map(t => { if (!zh(t)) return esc(t); const e = best(t); if (t === w && !show) return '<span class="blank">＿＿＿</span>';
    return `<ruby class="w${t === w ? ' sel' : ''}">${cfg.trad && e ? e.t : t}<rt>${e ? esc(pyj(e)) : ''}</rt></ruby>`; }).join('');
}
function checkPinyin(input, target) {          // 3 = exact, 2 = right sounds but tones differ, 1 = wrong
  const { key } = pyKey(input.trim()), t = target.toLowerCase().replace(/[ ']/g, ''); if (!key) return 1;
  if (key === t) return 3; return tl(key) === tl(t) ? 2 : 1;
}
const MODEN = { flip: 'Flip card', listen: 'Listening', mc: 'Multiple choice', pinyin: 'Type the pinyin', cloze: 'Fill in the blank' };
const SCHED = ['flip', 'listen'], PRACT = ['mc', 'pinyin', 'cloze'];      // SCHED types set when a card is due; PRACT types never change the schedule
const PLANT = [0, 5, 15, 30, 60, 100, 160, 240, 350, 500, 700, 1000];     // My words reviews needed for each growth stage
const growth = () => Object.values(deck).reduce((n, c) => n + (c.reps || 0), 0);
const stageOf = n => PLANT.filter(t => n >= t).length - 1;
const flameSVG = n => {                      // the flame grows and glows with the streak; grey when the streak is 0
  const on = n > 0, sz = n >= 30 ? 38 : n >= 7 ? 34 : 30;
  return `<span class="flame${on ? ' on' : ''}" aria-hidden="true"><svg width="${sz}" height="${sz}" viewBox="0 0 24 24"><path d="M12.4 1.5c.5 3.4-1.4 5-3 7.2C7.6 11.2 6.5 13 6.5 15.4a5.5 5.5 0 0 0 11 0c0-2.4-1.1-4-2.3-5.6-.3 1.5-.9 2.4-1.9 3 .4-3.5-.1-7.4-1.0-11.3z" fill="${on ? '#F2711C' : '#B9B6AE'}"/><path d="M12 22.2a3.6 3.6 0 0 1-3.6-3.6c0-1.7 1-2.8 2-3.9.5-.6 1-1.3 1.1-2.2 1.9 1.3 4.1 3 4.1 6.1a3.6 3.6 0 0 1-3.6 3.6z" fill="${on ? '#FFC53D' : '#D6D3CB'}"/></svg></span>`;
};
function plantSVG(st) {
  const h = 6 + st * 13, top = 170 - h; let g = '';
  if (st === 0) g = '<ellipse cx="100" cy="168" rx="9" ry="5" fill="#8a6a4a"/><ellipse cx="100" cy="164" rx="3.5" ry="2.5" fill="#c9a96a"/>';
  else {
    g += `<path d="M100 172 C 98 ${170 - h / 2} 102 ${top + h / 3} 100 ${top}" stroke="#4c8c4a" stroke-width="${3 + st * 0.35}" fill="none" stroke-linecap="round"/>`;
    for (let k = 1; k <= Math.min(st, 10); k++) { const y = 172 - (k / (Math.min(st, 10) + 1)) * h, left = k % 2, sz = 7 + Math.min(k, 6) * 2.2;
      g += `<ellipse cx="${100 + (left ? -sz : sz)}" cy="${y}" rx="${sz}" ry="${sz / 2.2}" fill="${k % 3 ? '#6aae5c' : '#5a9c50'}" transform="rotate(${left ? -28 : 28} ${100 + (left ? -sz : sz)} ${y})"/>`; }
    if (st >= 8) g += `<g><circle cx="100" cy="${top}" r="${6 + (st - 8) * 2}" fill="#e88aa6"/><circle cx="100" cy="${top}" r="3.5" fill="#f6d36b"/></g>`;
    if (st >= 10) g += `<circle cx="${100 - 26}" cy="${top + 26}" r="6" fill="#f2a65a"/><circle cx="${100 + 24}" cy="${top + 38}" r="6" fill="#e88aa6"/>`;
  }
  return `<svg viewBox="0 0 200 215" width="150" height="161" role="img" aria-label="Your plant, growth stage ${st + 1} of ${PLANT.length}"><g class="sway">${g}</g><path d="M62 172 H138 L128 208 H72 Z" fill="#b8704a"/><rect x="58" y="166" width="84" height="10" rx="4" fill="#c98258"/></svg>`;
}

function vCards() {
  const day = t => { const x = new Date(t); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); }, today = day(Date.now());
  let co = 0;
  const cal = off => {
    const now = new Date(), m = new Date(now.getFullYear(), now.getMonth() + off, 1), nd = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
    let cells = '<i></i>'.repeat((m.getDay() + 6) % 7);
    for (let d = 1; d <= nd; d++) {
      const x = new Date(m.getFullYear(), m.getMonth(), d), k = day(x), n = log[k] || 0, lv = x > now ? 'f' : n === 0 ? 0 : n <= 10 ? 1 : n <= 20 ? 2 : 3;
      cells += `<div class="cd l${lv}${k === today ? ' td' : ''}" title="${n} cards reviewed">${d}</div>`;
    }
    return `<div class="card"><div class="bar" style="justify-content:space-between;margin-top:0"><b style="font-size:1.2rem">${m.toLocaleString('en', { month: 'long', year: 'numeric' })}</b><span><button aria-label="Previous month" data-cm="-1">‹</button> <button aria-label="Next month" data-cm="1">›</button></span></div>
      <div class="cg">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(w => `<span class="lab" style="text-align:center">${w}</span>`).join('')}${cells}</div>
      <div class="mut" style="display:flex;align-items:center;gap:6px;margin-top:12px">Fewer <span class="cd l0 sq"></span><span class="cd l1 sq"></span><span class="cd l2 sq"></span><span class="cd l3 sq"></span> More</div></div>`;
  };
  const forecast = () => {
    const v = [...Array(7)].map((_, i) => { const x = new Date(); x.setDate(x.getDate() + i); const k = day(x);
      return [i ? x.toLocaleString('en', { weekday: 'short' }) : 'Today', Object.values(deck).filter(c => c.state !== 'new' && (i ? day(c.due) === k : c.due <= Date.now() || day(c.due) === k)).length]; }), mx = Math.max(1, ...v.map(a => a[1]));
    return `<div class="card"><p class="lab">Due over the next 7 days</p><div style="display:flex;gap:8px;align-items:flex-end;height:150px">${v.map(([l, n], i) => `<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:4px"><b>${n}</b><div style="width:100%;max-width:64px;height:${Math.max(4, n / mx * 90)}px;border-radius:8px 8px 3px 3px;background:${i ? 'color-mix(in srgb,var(--ac) 45%,var(--card))' : 'var(--ac)'}"></div><span class="mut">${l}</span></div>`).join('')}</div></div>`;
  };
  const queue = () => {
    const now = Date.now(), all = Object.values(deck), limit = cfg.newPerDay == null ? 15 : cfg.newPerDay;   // 0 = no limit
    const dueC = all.filter(c => c.state !== 'new' && c.due <= now).sort((a, b) => a.due - b.due);
    const room = limit === 0 ? Infinity : Math.max(0, limit - all.filter(c => c.first && day(c.first) === today).length);
    return { dueC, news: all.filter(c => c.state === 'new').sort((a, b) => a.added - b.added).slice(0, room) };
  };
  const plantCard = () => { const n = growth(), st = stageOf(n), nx = PLANT[st + 1];
    return `<div class="card plant"><div class="terra">${plantSVG(st)}</div><div><p class="lab">Your plant</p><b style="font-size:1.3rem">Stage ${st + 1} of ${PLANT.length}</b><p class="mut" style="margin:4px 0 0">${n} My words reviews${nx ? ` · ${nx - n} more to grow` : ' · fully grown'}</p><div class="pb2" style="margin-top:8px"><i style="width:${nx ? Math.round((n - PLANT[st]) / (nx - PLANT[st]) * 100) : 100}%"></i></div></div></div>`; };
  const modeToggles = () => { const on = cfg.modes && cfg.modes.length ? cfg.modes : ['flip']; return `<p class="lab">Practice types</p><div class="bar">${Object.entries(MODEN).map(([k, n]) => `<button class="t" data-pm="${k}" aria-pressed="${on.includes(k)}">${n}</button>`).join('')}</div><p class="mut" style="margin-top:-6px">Flip card and Listening decide when a card is due. Multiple choice, Type the pinyin and Fill in the blank are practice only: they follow a card you have just answered and never change its schedule. New words always start with a flip card.</p>`; };
  const modeBar = m => `<div class="bar"><button class="t" data-fc="mine" aria-pressed="${m === 'mine'}">My words</button><button class="t" data-fc="sets" aria-pressed="${m === 'sets'}">HSK sets</button></div>`;
  const onTop = e => { const t = e.target.closest('[data-cm]'); if (t) { co += +t.dataset.cm; home(); return true; } const m = e.target.closest('[data-fc]'); if (m) { fcMode = m.dataset.fc; go('flashcards'); return true; }
    const pm = e.target.closest('[data-pm]'); if (pm) { let on = cfg.modes && cfg.modes.length ? [...cfg.modes] : ['flip']; on = on.includes(pm.dataset.pm) ? on.filter(x => x !== pm.dataset.pm) : [...on, pm.dataset.pm]; cfg.modes = on.length ? on : ['flip']; cfg.at = Date.now(); persist(); fcMode === 'sets' ? setsHome() : home(); return true; } };
  function home() {
    const all = Object.values(deck), { dueC, news } = queue(), n = dueC.length + news.length; let streak = 0, d = new Date();
    if (!log[day(d)]) d.setDate(d.getDate() - 1);
    while (log[day(d)]) { streak++; d.setDate(d.getDate() - 1); }
    $('#app').innerHTML = `${modeBar('mine')}<div class="card"><p class="lab">Ready to review</p><h2 style="margin:0">${dueC.length} due · ${news.length} new</h2><p class="mut">${all.length ? 'Cards you save from the reader or dictionary appear here.' : 'Your deck is empty. Save words from the Read or Dictionary tab.'}</p><div class="bar"><button class="p" id="start" ${n ? '' : 'disabled'}>Start review <kbd>Enter</kbd></button><button id="prac" ${all.length ? '' : 'disabled'}>Practice endlessly</button></div></div>${modeToggles()}
    <div class="dash" style="margin-top:12px">${cal(co)}<div>${plantCard()}<div class="stats" style="grid-template-columns:1fr 1fr"><div class="card"><span class="lab">Streak</span><b>${streak} day${streak === 1 ? '' : 's'}${flameSVG(streak)}</b></div><div class="card"><span class="lab">Words in deck</span><b>${all.length}</b></div><div class="card"><span class="lab">Learning</span><b>${all.filter(c => c.state !== 'review' || c.sta < 21).length}</b></div><div class="card"><span class="lab">Reviewed today</span><b>${log[today] || 0}</b></div></div></div></div><div style="margin-top:14px">${forecast()}</div>`;
    $('#app').onclick = onTop;
    const pr = $('#prac'); if (pr) pr.onclick = () => review({ store: deck, infinite: true, pool: Object.values(deck), end: home });
    const b = $('#start'); if (b) b.onclick = () => review().catch(err => console.error('review', err)); V.key = e => { if (e.key === 'Enter' && b && !b.disabled) review(); };
  }
  async function review(spec) {
    await ready; const inf = !!(spec && spec.infinite), store = spec ? spec.store : deck, g0 = stageOf(growth());
    const end = () => { if (!spec && stageOf(growth()) > g0) toast('Your plant grew to stage ' + (stageOf(growth()) + 1) + '!'); (spec ? spec.end : home)(); };
    let q; if (inf) q = []; else if (spec) q = spec.q; else { const { dueC, news } = queue(); q = [...dueC, ...news]; }
    let i = 0, flip = false, sT = false, sS = false, fb = null, hint = false, pStart = Infinity;
    const hist = [], cache = {}, pq = [], pset = new Set(), pw = {}, miss = {}, ses = { r: 0, w: 0, s: 0 };
    const hasPract = () => (cfg.modes || []).some(m => PRACT.includes(m)), isP = () => inf || i >= pStart;
    const auto = () => { if (flip && aud().auto && q[i]) say(q[i].w); };
    const pick = () => {                                       // endless mode: favour words you missed, never the same word twice in a row
      const P = spec.pool, prev = q[q.length - 1]; if (P.length < 2) return P[0];
      const ws = P.map(c => (c === prev ? 0 : 1 + 2 * (miss[c.w] || 0))); let r = Math.random() * ws.reduce((x, y) => x + y, 0);
      for (let k = 0; k < P.length; k++) { r -= ws[k]; if (r <= 0) return P[k]; } return P[P.length - 1];
    };
    const makeQ = (c, practice) => {
      const on = cfg.modes && cfg.modes.length ? cfg.modes : ['flip'];
      let pool = practice ? (inf ? on : on.filter(m => PRACT.includes(m))) : on.filter(m => SCHED.includes(m));
      if (!practice && c.state === 'new') pool = ['flip'];       // an unseen word is introduced, not tested
      pool = pool.filter(m => m !== 'cloze' || clozeFor(c)); const m = pool[Math.floor(Math.random() * pool.length)] || 'flip';
      if (m === 'mc' || m === 'listen' || m === 'cloze') { const o = distract(c, 3); if (o.length < 2) return { m: 'flip' }; const cz = m === 'cloze' ? clozeFor(c) : null; return { m, opts: shuffle([c.w, ...o]), sent: cz && cz.s, en: cz && cz.en }; }
      return { m };
    };
    const cur = () => (cache[i] = cache[i] || makeQ(q[i], isP()));
    const commit = g => {
      const c = q[i]; if (!c || !store[c.w]) return false; const now = Date.now(), before = JSON.parse(JSON.stringify(c)), back = fsrsPlan(c, now)[g - 1].due - now < 30 * 60e3;
      applyGrade(c, g, now); log[today] = (log[today] || 0) + 1; persist(); if (back) q.push(c);      // cards on a short step come round again in this session
      if (hasPract() && !pset.has(c.w)) { pset.add(c.w); pq.push(c); }                                 // then a practice question follows
      hist.push({ c, before, back, day: today, i }); return true;
    };
    const restore = h => {
      for (const k in h.c) if (!(k in h.before)) delete h.c[k];
      Object.assign(h.c, h.before); h.c.mod = Date.now(); log[h.day] = Math.max(0, (log[h.day] || 1) - 1); if (!log[h.day]) delete log[h.day]; if (h.back) q.pop(); persist();
    };
    const advance = () => { i++; flip = sT = sS = false; fb = null; hint = false; draw(); };
    const grade = g => { if (commit(g)) advance(); };
    const tally = (ok, w) => { if (ok) { ses.r++; ses.s++; } else { ses.w++; ses.s = 0; miss[w] = (miss[w] || 0) + 1; } };
    const pflip = ok => { tally(ok, q[i].w); advance(); };
    const undo = () => { if (inf || pStart !== Infinity) return; const h = hist.pop(); if (!h) return; restore(h); i = h.i; flip = sT = sS = false; fb = null; hint = false; draw(); };
    const answer = (ok, g, note) => {
      const c = q[i];
      if (isP()) { tally(ok, c.w); if (!ok && !inf && (pw[c.w] = (pw[c.w] || 0) + 1) <= 2) q.push(c); fb = { ok, g, note, pick: fb && fb.pick }; draw(); return; }
      if (commit(g)) { fb = { ok, g, note, pick: fb && fb.pick }; draw(); }
    };
    const easy = () => { const h = hist.pop(); if (!h) return; restore(h); commit(4); fb = Object.assign({}, fb, { g: 4 }); draw(); };
    const topBar = () => `<div class="bar"><button id="end" aria-label="End session">✕</button>${inf ? '' : `<button id="ud" ${hist.length && pStart === Infinity ? '' : 'disabled'}>↶ Undo <kbd>Z</kbd></button>`}<span class="mut">${inf ? `Correct ${ses.r} · Missed ${ses.w} · Streak ${ses.s}` : i >= pStart ? `Practice ${i - pStart + 1} of ${q.length - pStart}` : `Card ${i + 1} of ${Math.min(q.length, pStart)}`}</span></div>`;
    const tag = c => (isP() ? 'Practice' : c.state === 'new' ? 'New' : c.state === 'learning' ? 'Learning' : 'Review');
    const optHTML = (w, k, Q) => {
      const e = best(w), cls = fb ? (w === q[i].w ? ' ok' : fb.pick === k ? ' no' : '') : '';
      return Q.m === 'listen' ? `<button class="opt${cls}" data-o="${k}" ${fb ? 'disabled' : ''}>${esc((senses(e)[0] || '').slice(0, 70))}</button>`
        : `<button class="opt${cls}" data-o="${k}" ${fb ? 'disabled' : ''}><span class="zh">${cfg.front === 'trad' && e ? e.t : w}</span><small>${e ? esc(pyj(e)) : ''}</small></button>`;
    };
    const quiz = (c, Q) => {
      const shell = body => `${topBar()}<div class="card fc" id="card"><div style="width:100%;display:flex;justify-content:space-between">${c.h ? `<span class="badge">${hsk(c)}</span>` : '<span></span>'}<span class="mut">${isP() ? 'Practice · ' : ''}${MODEN[Q.m]}</span></div>${body}</div>`;
      const note = `<b class="zh">${c.w}</b> ${esc(c.p)} · ${esc(gloss(c))}`;
      const feedback = fb ? `<div class="fb ${fb.ok ? 'okb' : 'nob'}"><b>${fb.ok ? (fb.g === 2 ? 'Right sounds, check the tones' : 'Correct') : 'Not quite'}</b><br>${fb.note || note}<br><span class="mut">${isP() ? 'Practice only: your schedule is unchanged.' : 'Next review in ' + ivLabel(c.due - Date.now())}</span></div>
        <div class="bar" style="justify-content:center"><button class="p" id="nx">Next <kbd>Enter</kbd></button>${fb.ok && fb.g === 3 && !isP() ? '<button id="ez">Mark as easy</button>' : ''}</div>` : '';
      let body = '';
      if (Q.m === 'mc') body = `<p class="lab">Which word means</p><div class="big2">${esc(gloss(c))}</div><div class="opts">${Q.opts.map((w, k) => optHTML(w, k, Q)).join('')}</div>${feedback}`;
      else if (Q.m === 'listen') body = `<p class="lab">Listen, then pick the meaning</p><button class="p" data-say="${esc(c.w)}" style="min-height:64px;padding:0 36px;font-size:1.2rem">▶ Play</button><div class="opts one">${Q.opts.map((w, k) => optHTML(w, k, Q)).join('')}</div>${feedback}`;
      else if (Q.m === 'cloze') body = `<p class="lab">Fill in the blank</p><div class="art" style="font-size:1.4rem;line-height:2.6;text-align:left;margin:0">${rbx(Q.sent, c.w, !!fb)}</div>${Q.en ? `<p class="mut" style="margin:0;text-align:left">${esc(Q.en)}</p>` : ''}<div class="opts">${Q.opts.map((w, k) => optHTML(w, k, Q)).join('')}</div>${feedback}`;
      else body = `<p class="lab">Type the pinyin</p><div class="big2">${esc(gloss(c))}</div><div class="bar" style="justify-content:center"><button data-say="${esc(c.w)}">▶ Play</button>${hint || fb ? '' : '<button id="hn" class="t">Show character</button>'}</div>${hint || fb ? `<div class="zh big" style="font-size:3.4rem">${cfg.front === 'trad' ? c.t : c.w}</div>` : ''}
        ${fb ? '' : `<input id="pa" class="inp" style="width:100%;font-size:1.3rem;text-align:center" placeholder="e.g. xue2xi2 or xuéxí" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Pinyin"><button class="p" id="ck">Check</button>`}${feedback}`;
      $('#app').innerHTML = shell(body);
      $('#end').onclick = end; if ($('#ud')) $('#ud').onclick = undo;
      $$('[data-o]').forEach(b => b.onclick = () => { if (fb) return; const k = +b.dataset.o, ok = Q.opts[k] === c.w; fb = { pick: k }; answer(ok, ok ? 3 : 1, ''); });
      if ($('#nx')) $('#nx').onclick = advance; if ($('#ez')) $('#ez').onclick = easy; if ($('#hn')) $('#hn').onclick = () => { hint = true; draw(); };
      const sub = () => { const v = $('#pa').value; if (!v.trim()) return; const r = checkPinyin(v, c.p); answer(r > 1, r === 3 ? 3 : r === 2 ? 2 : 1, r === 1 ? `Your answer: ${esc(v)}<br>${note}` : ''); };
      if ($('#ck')) { $('#ck').onclick = sub; $('#pa').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); sub(); } }; }
      if (Q.m === 'listen' && !fb) say(c.w);
    };
    const draw = () => {
      if (inf && i >= q.length) q.push(pick());
      if (!inf && i >= q.length) { if (pq.length) { pStart = q.length; q.push(...shuffle(pq.splice(0))); } else { end(); return; } }
      const c = q[i], Q = cur(); if (Q.m !== 'flip') { quiz(c, Q); return; }
      const e = best(c.w) || { p: c.p, d: c.d, h: c.h, s: c.w, t: c.t }, front = cfg.front === 'trad' ? c.t : c.w, other = cfg.front === 'trad' ? c.w : c.t;
      const ss = sentsOf(c), ex = ss.length ? null : exampleFor(c.w, c.reps || 0), sen = ss.length ? ss[(c.reps || 0) % ss.length] : ex ? ex[0] : '', now = Date.now(), plan = fsrsPlan(c, now);
      const sentBox = `<div class="art" style="font-size:1.2rem;line-height:2.4;text-align:left">${rb(sen, false)}</div>${ex ? `<p class="mut" style="margin:0;text-align:left">${esc(ex[1])}</p>` : ''}<button data-say="${esc(sen)}" aria-label="Play sentence">Play sentence</button>`;
      $('#app').innerHTML = `${topBar()}
      <div class="card fc" id="card"><div style="width:100%;display:flex;justify-content:space-between">${c.h ? `<span class="badge">${hsk(c)}</span>` : '<span></span>'}<span class="mut">${tag(c)}</span></div>
      <div class="zh big">${front}</div><button data-say="${esc(c.w)}" aria-label="Play word">Play</button>
      ${flip ? `<div style="font-size:1.6rem">${esc(c.p)}</div><div style="width:100%;text-align:left"><ol class="m">${senses(c).map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>${other !== front ? `<div class="zh mut" style="font-size:1.6rem">${other}</div>` : ''}${sen ? sentBox : ''}${spec && !deck[c.w] ? `<button data-addmain="${esc(c.w)}">Add to my words</button>` : ''}`
        : `${sT ? `<div class="zh" style="font-size:2.2rem">${other}</div>` : '<button id="bt" class="t">Show ' + (cfg.front === 'trad' ? 'simplified' : 'traditional') + ' <kbd>T</kbd></button>'}${sen ? (sS ? sentBox : '<button id="bs" class="t">Show in a sentence <kbd>S</kbd></button>') : ''}<span class="mut" style="margin-top:auto">Space to flip</span>`}</div>
      ${flip ? (isP() ? `<div class="bar grades"><button class="bad" data-pf="0"><span>Missed</span><small>practice only</small><kbd>1</kbd></button><button class="p" data-pf="1"><span>Got it</span><small>practice only</small><kbd>2</kbd></button></div>`
        : `<div class="bar grades">${[['Again', 'bad', 1], ['Hard', 't', 2], ['Good', 'p', 3], ['Easy', 't', 4]].map(([n, cl, g]) => `<button class="${cl}" data-g="${g}"><span>${n}</span><small>${ivLabel(plan[g - 1].due - now)}</small><kbd>${g}</kbd></button>`).join('')}</div>`) : '<div class="bar" style="justify-content:center"><button id="fl" class="p">Flip card</button></div>'}`;
      $('#end').onclick = end; if ($('#ud')) $('#ud').onclick = undo; if ($('#bt')) $('#bt').onclick = () => { sT = true; draw(); }; if ($('#bs')) $('#bs').onclick = () => { sS = true; draw(); };
      if ($('#fl')) $('#fl').onclick = () => { flip = true; draw(); auto(); }; $('#card').onclick = e => { if (!e.target.closest('button')) { flip = !flip; draw(); auto(); } };
      $$('[data-g]').forEach(b => b.onclick = () => grade(+b.dataset.g)); $$('[data-pf]').forEach(b => b.onclick = () => pflip(b.dataset.pf === '1'));
    };
    V.key = e => {
      const Q = q[i] && cur(); if (e.key === 'z') { undo(); return; }
      if (Q && Q.m !== 'flip') {
        if (fb) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); advance(); } }
        else if (Q.opts && '1234'.includes(e.key) && e.key && Q.opts[+e.key - 1]) { const k = +e.key - 1, ok = Q.opts[k] === q[i].w; fb = { pick: k }; answer(ok, ok ? 3 : 1, ''); }
        return;
      }
      if (e.key === ' ') { e.preventDefault(); flip = !flip; draw(); auto(); }
      else if (flip && isP() && '12'.includes(e.key) && e.key) pflip(e.key === '2');
      else if (flip && !isP() && '1234'.includes(e.key) && e.key) grade(+e.key);
      else if (e.key === 't' && !flip) { sT = true; draw(); } else if (e.key === 's' && !flip) { sS = true; draw(); }
    };
    draw();
  }

  async function setsHome() {
    $('#app').innerHTML = `${modeBar('sets')}<p class="mut">Loading word lists…</p>`; await ready;
    const H = hskSets(), lvs = Object.keys(H.levels).map(Number).sort((a, b) => a - b); if (!H.levels[hLv]) hLv = lvs[0];
    const now = Date.now(), all = Object.values(hdeck), started = all.filter(c => c.state !== 'new'), dueC = started.filter(c => c.due <= now).sort((x, y) => x.due - y.due);
    const learned = all.filter(c => c.state === 'review' && c.sta >= 7).length, lname = lv => 'HSK ' + (lv === 7 ? '7–9' : lv);
    const bar = st => `<span class="pb2"><i style="width:${st.pa}%"></i><i class="b" style="width:${st.pb}%"></i></span>`;
    const stat = ws => { const st = hstat(ws); return Object.assign(st, { pa: Math.round(st.learned / ws.length * 100), pb: Math.round((st.started - st.learned) / ws.length * 100) }); };
    const lvCard = lv => { const ws = H.levels[lv].topics.flatMap(t => t.lists.flatMap(l => l.words)), st = stat(ws);
      return `<button class="card lvc2" data-lv="${lv}" aria-pressed="${hLv === lv}"><b>${lname(lv)}</b>${bar(st)}<small>${st.learned} of ${ws.length} learned</small></button>`; };
    const card = l => { const st = stat(l.words);
      return `<div class="card hl"><div><b>${esc(l.title)}</b> <span class="mut">${l.words.length} words</span></div><div class="zh mut" style="font-size:1.1rem">${l.words.slice(0, 4).join(' · ')} …</div>
        ${bar(st)}<div class="mut">${st.learned} learned · ${st.started - st.learned} in progress</div>
        <div class="bar" style="margin:6px 0 0"><button class="p" data-study="${l.id}">Study</button><button data-prac="${l.id}">Practice</button>${st.started ? `<button data-reset="${l.id}" aria-label="Reset ${esc(l.title)}">Reset</button>` : ''}</div></div>`; };
    $('#app').innerHTML = `${modeBar('sets')}
      <div class="card"><p class="lab">HSK sets</p><h2 style="margin:0">${dueC.length} due to review</h2><p class="mut">${learned} words learned · ${started.length} started. Progress here is kept separate from My words.</p>
        <div class="bar"><button class="p" id="rv" ${dueC.length ? '' : 'disabled'}>Review due words <kbd>Enter</kbd></button><button id="pa" ${started.length ? '' : 'disabled'}>Practice started words</button></div></div>
      ${modeToggles()}
      <p class="lab">Levels</p><div class="lvgrid">${lvs.map(lvCard).join('')}</div>
      <h2 style="margin:20px 0 4px">${lname(hLv)}</h2><p class="mut" style="margin-top:0">Lists of about 22 words, grouped by topic. Study teaches a list and schedules its words; Practice is endless and never changes a schedule.</p>
      ${H.levels[hLv].topics.map(t => `<details ${hLv <= 2 ? 'open' : ''}><summary><b>${esc(t.name)}</b> <span class="mut">${t.count} words · ${t.lists.length} list${t.lists.length > 1 ? 's' : ''}</span></summary><div class="hgrid">${t.lists.map(card).join('')}</div></details>`).join('')}`;
    $('#app').onclick = e => {
      if (onTop(e)) return; const lv = e.target.closest('[data-lv]'), st = e.target.closest('[data-study]'), pr = e.target.closest('[data-prac]'), rs = e.target.closest('[data-reset]');
      if (lv) { hLv = +lv.dataset.lv; setsHome(); }
      else if (e.target.closest('#rv')) { persist(); review({ store: hdeck, q: dueC, end: setsHome }); }
      else if (e.target.closest('#pa')) review({ store: hdeck, infinite: true, pool: started, end: setsHome });
      else if (st) { const L = H.byId[st.dataset.study], t = Date.now(), q = L.words.map(hcard).filter(c => c.state === 'new' || c.due <= t).sort((a, b) => (a.state === 'new') - (b.state === 'new') || a.due - b.due);
        if (!q.length) { toast('Nothing in this list is due right now. Try Practice, or another list.'); return; } persist(); review({ store: hdeck, q, end: setsHome }); }
      else if (pr) { const pool = H.byId[pr.dataset.prac].words.map(hcard); persist(); review({ store: hdeck, infinite: true, pool, end: setsHome }); }
      else if (rs && confirm('Reset progress for this list? Your My words deck is not affected.')) { H.byId[rs.dataset.reset].words.forEach(w => { if (hdeck[w]) { delete hdeck[w]; tomb['h:' + w] = Date.now(); } }); persist(); setsHome(); }
    };
    $('#app').onchange = null; V.key = e => { if (e.key === 'Enter' && dueC.length) $('#rv').click(); };
  }
  fcMode === 'sets' ? setsHome() : home();
}

function vTrans() {
  $('#app').innerHTML = `<textarea id="in" rows="5" aria-label="Chinese text" placeholder="Paste simplified Chinese here" spellcheck="false"></textarea>
  <div class="bar"><button class="p" id="go">Translate <kbd>Ctrl+Enter</kbd></button><span class="mut" id="st"></span></div>
  <div class="stick"><div class="bar tg"><button class="t" id="tp" aria-pressed="${cfg.py}">Pinyin <kbd>P</kbd></button><button class="t" id="tt" aria-pressed="${cfg.trad}">繁體 <kbd>T</kbd></button><button class="t" id="te" aria-pressed="${cfg.en !== false}">English <kbd>E</kbd></button></div></div><div id="out"></div>`;
  const inp = $('#in'); inp.value = LS.get('ttext', ''); let run = 0;
  const flags = () => { $('#out').classList.toggle('noen', cfg.en === false); $('#te').setAttribute('aria-pressed', cfg.en !== false); };
  const draw = async () => {
    const my = ++run; $('#st').textContent = 'Loading dictionary…'; await ready; const t = inp.value; LS.set('ttext', t);
    const ss = t.split(/\n+/).flatMap(sents);
    $('#out').innerHTML = ss.map((x, i) => `<div class="card sc"><div class="art" style="margin:0;font-size:1.5rem;line-height:2.5">${rb(x)}</div><button data-say="${esc(x)}" aria-label="Play sentence">Play</button><p class="en" data-i="${i}">Translating…</p></div>`).join(''); flags();
    for (let i = 0; i < ss.length; i++) {
      if (my !== run) return; $('#st').textContent = `Translating ${i + 1} of ${ss.length}…`;
      const en = await tr(ss[i]); const el = $(`#out .en[data-i="${i}"]`); if (el) el.textContent = en;
    }
    if (my === run) $('#st').textContent = ss.length ? 'Done' : '';
  };
  $('#go').onclick = draw;
  $('#tp').onclick = () => { cfg.py = !cfg.py; cfg.at = Date.now(); persist(); applyCfg(); $('#tp').setAttribute('aria-pressed', cfg.py); };
  $('#tt').onclick = () => { cfg.trad = !cfg.trad; cfg.at = Date.now(); persist(); $('#tt').setAttribute('aria-pressed', cfg.trad); draw(); };
  $('#te').onclick = () => { cfg.en = cfg.en === false; cfg.at = Date.now(); persist(); flags(); };
  inp.onkeydown = e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); draw(); } };
  V.key = e => { if (e.key === 'p') $('#tp').click(); else if (e.key === 't') $('#tt').click(); else if (e.key === 'e') $('#te').click(); };
  flags(); if (inp.value) draw();
}

function vSet() {
  const np = cfg.newPerDay == null ? 15 : cfg.newPerDay;
  const dl = (name, data) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' })); a.download = name; a.click(); };
  $('#app').innerHTML = `<div class="card" style="max-width:640px"><h2 style="margin-top:0">Settings</h2>
  <p class="lab">Theme</p><div class="bar">${['auto', 'light', 'dark'].map(t => `<button class="t" data-th="${t}" aria-pressed="${cfg.theme === t}">${t[0].toUpperCase() + t.slice(1)}</button>`).join('')}</div>
  <p class="lab">Accent colour</p><div class="bar">${ACC.map((a, i) => `<button class="sw" data-ac="${i}" aria-label="${a[0]}" aria-pressed="${cfg.accent === i}" style="background:${a[1]};border:3px solid ${cfg.accent === i ? 'var(--ink)' : 'transparent'}"></button>`).join('')}</div>
  <p class="lab">Flashcard front shows</p><div class="bar"><button class="t" data-fr="simp" aria-pressed="${cfg.front === 'simp'}">Simplified</button><button class="t" data-fr="trad" aria-pressed="${cfg.front === 'trad'}">Traditional</button></div>
  <p class="lab">New cards per day</p><div class="bar">${[5, 10, 15, 25, 0].map(n => `<button class="t" data-np="${n}" aria-pressed="${np === n}">${n || 'No limit'}</button>`).join('')}</div>
  <p class="lab">Audio</p><div class="bar">${[['auto', 'Auto'], ['device', 'Device voice'], ['online', 'Online voice']].map(([k, n]) => `<button class="t" data-au="${k}" aria-pressed="${aud().mode === k}">${n}</button>`).join('')}</div>
  <div class="bar">${[[0.7, 'Slow'], [0.9, 'Normal'], [1.1, 'Fast']].map(([v, n]) => `<button class="t" data-rate="${v}" aria-pressed="${aud().rate === v}">${n}</button>`).join('')}<button class="t" data-auto aria-pressed="${aud().auto}">Play word when a card is flipped</button><button id="ta">Test audio</button></div>
  <p class="mut">Auto uses your device's Chinese voice and switches to the online voice if the device stays silent (this happens on some iPhones). The online voice needs an internet connection. These choices apply to this device only.</p>
  <p class="lab">Backup</p><div class="bar"><button id="ex">Export deck</button><label class="mut">Import <input type="file" id="im" accept=".json"></label></div>
  <p class="mut">Your deck is stored in this browser. Export a backup now and then, and to move it to another device.</p>
  <p class="mut">Dictionary: CC-CEDICT (CC BY-SA 4.0). HSK levels: complete-hsk-vocabulary (MIT). Example sentences, when installed: Tatoeba (CC BY 2.0 FR).</p></div>
  <div class="card" style="max-width:640px;margin-top:16px"><h2 style="margin-top:0">Sync across devices</h2>
  <p class="mut">Free, using a private GitHub Gist. <a href="https://github.com/settings/tokens/new?scopes=gist&description=Chinese%20Reader" target="_blank" rel="noopener">Create a token</a>, tick only “gist”, and paste it here on each device. It stays in this browser only.</p>
  ${st.token ? '<p>Connected to GitHub.</p>' : '<div class="bar"><input id="tk" type="password" class="inp" placeholder="GitHub token (starts with ghp_)" autocomplete="off" aria-label="GitHub token"><button class="p" id="sv">Connect and sync</button></div>'}
  <div class="bar">${st.token ? '<button class="p" id="sn">Sync now</button><button id="dc">Disconnect</button>' : ''}<span class="mut" id="ss">${st.token ? (st.at ? 'Last sync ' + new Date(st.at).toLocaleString() : 'Not synced yet') : ''}</span></div></div>`;
  $('#app').onclick = e => {
    const npb = e.target.closest('[data-np]'); if (npb) { cfg.newPerDay = +npb.dataset.np; cfg.at = Date.now(); persist(); vSet(); return; }
    const au = e.target.closest('[data-au],[data-rate],[data-auto]');
    if (au) { if (au.dataset.au) setAud({ mode: au.dataset.au, bad: false }); if (au.dataset.rate) setAud({ rate: +au.dataset.rate }); if ('auto' in au.dataset) setAud({ auto: !aud().auto }); vSet(); return; }
    if (e.target.closest('#ta')) { speak('你好，欢迎使用中文阅读器。'); return; }
    const t = e.target.closest('[data-th],[data-ac],[data-fr]'); if (!t) return;
    if (t.dataset.th) cfg.theme = t.dataset.th; if (t.dataset.ac) cfg.accent = +t.dataset.ac; if (t.dataset.fr) cfg.front = t.dataset.fr;
    cfg.at = Date.now(); persist(); applyCfg(); vSet();
  };
  if ($('#sv')) $('#sv').onclick = () => { const t = $('#tk').value.trim(); if (!t) { $('#tk').focus(); return; } st = { token: t }; LS.set('sync', st); syncNow().then(() => { if (st.at) vSet(); }); };
  if ($('#sn')) $('#sn').onclick = syncNow;
  if ($('#dc')) $('#dc').onclick = () => { st = {}; LS.set('sync', st); vSet(); };
  $('#ex').onclick = () => dl('chinese-reader-backup.json', JSON.stringify({ deck, log, cfg, lib, hdeck }));
  $('#im').onchange = async e => { try { const d = JSON.parse(await e.target.files[0].text()); deck = Object.assign(deck, d.deck || {}); Object.values(deck).forEach(fsrsInit); hdeck = Object.assign(hdeck, d.hdeck || {}); log = Object.assign(log, d.log || {}); (d.lib || []).forEach(a => { const i = lib.findIndex(x => x.id === a.id); if (i < 0) lib.push(a); else if ((a.mod || 0) > (lib[i].mod || 0)) lib[i] = a; }); persist(); alert('Imported ' + Object.keys(d.deck || {}).length + ' words and ' + (d.lib || []).length + ' texts.'); } catch (x) { alert('That file could not be read.'); } };
}

/* ---------- boot ---------- */
document.addEventListener('click', e => {
  const sy = e.target.closest('[data-say]'); if (sy) { say(sy.dataset.say); return; }
  const am = e.target.closest('[data-addmain]'); if (am) { save(am.dataset.addmain, ''); am.textContent = 'Added to My words ✓'; am.disabled = true; return; }
  if (e.target.closest('[data-back]')) { const g = $('.grid'); if (g) { g.dataset.m = 'list'; window.scrollTo(0, 0); } return; }
  const sv = e.target.closest('[data-save]');
  if (sv && tab === 'dictionary') { save(sv.dataset.save); const b = $('#q'); const e2 = best(sv.dataset.save); $('#ent').innerHTML = entryHTML(e2); return; }
  const lk = e.target.closest('[data-look]');
  if (lk) { e.preventDefault(); if (tab !== 'dictionary') { go('dictionary'); } V.look ? V.look(lk.dataset.look) : vDict(lk.dataset.look); }
});
document.addEventListener('keydown', e => {
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
  if (V.key) V.key(e);
});
const NI = { library: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
  read: '<path d="M4 5h6a2 2 0 012 2v12a2 2 0 00-2-2H4z"/><path d="M20 5h-6a2 2 0 00-2 2v12a2 2 0 012-2h6z"/>', dictionary: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4-4"/>',
  flashcards: '<rect x="4" y="7" width="13" height="11" rx="2"/><path d="M8 4h12v11"/>', translate: '<path d="M4 6h10M9 4v2M6 6c1 4 4 7 8 8M12 6c-1 4-4 7-8 8"/><path d="M14 20l4-9 4 9M15.5 17h5"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>' };
$('#nav').innerHTML = TABS.map(n => { const k = n.toLowerCase(); return `<a href="#${k}" data-t="${k}"><svg class="ni" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${NI[k]}</svg><span>${n}</span></a>`; }).join('');
window.addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h !== tab) go(h); });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyCfg);
applyCfg(); go(location.hash.slice(1));
document.addEventListener('visibilitychange', () => { if (!document.hidden) syncNow(); });
if (st.token) syncNow();
window.CR = { ready, go, plantSVG, flameSVG, levelOf, distract, clozeFor, exampleFor, checkPinyin, toSimp, fsrsPlan, fsrsInit, applyGrade, addSent, hskSets, hdeck: () => hdeck, seg, best, rb, deck: () => deck, lib: () => lib, log: () => log, cfg: () => cfg, save, syncNow, persist, tomb: () => tomb,
              set: (k, v) => { cfg[k] = v; cfg.at = Date.now(); persist(); } };
})();
