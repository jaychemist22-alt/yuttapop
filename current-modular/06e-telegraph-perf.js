/* ยุทธภพพเนจร v6.7 (v3-modular) · 06e-telegraph-perf.js
 * หัวข้อ 8.1 (ร่างโดย Gemini, ประกอบและแก้โดย Claude 6.7) · โหลดต่อท้าย 08d-skill-card-wuxia.js
 * 1. Combat Telegraphing: แสงดาว 4 แฉก + วงแหวน + เสียง ก่อนศัตรูออกท่า
 *    ทอง #ffd85a 0.28–0.30 วิ = ท่าปกติ/วิชา 1–2 (ปัดป้องได้) · แดง #ff4258 0.36 วิ = ท่าหลอก/ท่าไม้ตาย
 * 2. ระดับกราฟิก สูง/กลาง/ประหยัด (คีย์ yuttapop-gfx-v1) จำกัดเพดาน fxQ; ประหยัดปิดการขยับฉากและ rig
 * 3. สำรอง/กู้คืนเซฟทั้งหมดเป็นรหัสเดียว YTP-SAVE-
 * [Claude 6.7] สิ่งที่แก้จากร่าง:
 *  - doCast(f,c,I) รับออบเจกต์ c ไม่ใช่ชื่อท่า จึงอ่าน c.k (ร่างเดิมเทียบ k==='feint' ซึ่งไม่เคยจริง)
 *  - เตือนเฉพาะศัตรูที่เป็นปฏิปักษ์กับผู้เล่นในระยะ 420 (ไม่เตือนพวกเดียวกันหรือบอทตีกันเอง) และเสียงไม่ถี่เกิน 1 ครั้ง/0.12 วิ
 *  - ไม่เตือนตอนพุ่งหลบ (dash) และไม่เตือนเมื่อท่าออกไม่ได้ (คูลดาวน์/ลมปราณไม่พอ)
 *  - fxQ ของเกมปรับเองทุกเฟรมตาม FPS จึงใช้เป็น "เพดาน" แทนการตั้งค่าครั้งเดียว
 *  - ระดับสูง/กลางไม่เปิด rig เอง (rig เป็นสวิตช์ทดสอบใน Dev) ปิดเฉพาะตอนเลือกประหยัด
 *  - รายชื่อคีย์เซฟตรงกับเกมจริง (world/zoom/jh67) และไม่รวมคีย์โหมดทดสอบ
 *  - ไม่ทำงานในโหมดเทสต์เก่า (ST_LEGACY)
 */
(function(){
'use strict';

var GFX_KEY = 'yuttapop-gfx-v1';
var gfxPreset = 'high'; // 'high' | 'med' | 'low'
var GFX_CAP = { high: 1, med: 0.55, low: 0.25 };
var GFX_N = { high: 'สูง', med: 'กลาง', low: 'ประหยัดเครื่อง' };
var SAVE_KEYS = [
  'yuttapop-save-v1', 'yuttapop-world-v1', 'yuttapop-gear-v1', 'yuttapop-craft-v1',
  'yuttapop-p6-v1', 'yuttapop-ui-v1', 'yuttapop-keys-v1', 'yuttapop-zoom-v1',
  'yuttapop-gfx-v1', 'yuttapop-jh67-v1',
  /* [Claude 8.7] all other keys the game writes (were added at run time by 06o/06r/06s/08f) */
  'yuttapop-hud70-v1', 'yuttapop-hud70-v1-tip', 'yuttapop-eq71-v1', 'yuttapop-model-v2', 'yuttapop-theme-inkjade-v1',
  'yuttapop-p84-v1', 'yuttapop-p85-v1', 'yuttapop-cult86-v1', 'yuttapop-warvis86-v1', 'yuttapop-mile86-v1', 'yuttapop-pubip86-v1',
  /* [Claude 9.0] qinggong tiers */ 'yuttapop-qg90-v1'
];
function legacy() { return typeof ST_LEGACY !== 'undefined' && ST_LEGACY; }

/* ---- 1. Graphics Preset ---- */
function capFx() { if (!legacy() && typeof fxQ === 'number') { var c = GFX_CAP[gfxPreset] || 1; if (fxQ > c) fxQ = c; } }
function applyGfxPreset(mode, quiet) {
  if (!GFX_CAP[mode]) mode = 'high';
  gfxPreset = mode;
  try { localStorage.setItem(GFX_KEY, mode); } catch (e) {}
  capFx();
  if (mode === 'low') {
    if (typeof WORLD6D === 'object' && WORLD6D && WORLD6D.setOn) WORLD6D.setOn(false);
    if (typeof RIG6 === 'object' && RIG6 && RIG6.setOn && RIG6.isOn()) RIG6.setOn(false);
  } else if (typeof WORLD6D === 'object' && WORLD6D && WORLD6D.setOn && !quiet) {
    WORLD6D.setOn(true);
  }
  return gfxPreset;
}
function loadGfxPreset() {
  try { var s = localStorage.getItem(GFX_KEY); if (s && GFX_CAP[s]) applyGfxPreset(s, true); } catch (e) {}
}

/* ---- 2. Full Save Export / Import ---- */
/* UTF-8 base64 without btoa/unescape (works the same in every browser and in the node test kit) */
var B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function utf8Bytes(str) {
  var out = [];
  for (var i = 0; i < str.length; i++) {
    var c = str.charCodeAt(i);
    if (c >= 0xd800 && c < 0xdc00 && i + 1 < str.length) { var d = str.charCodeAt(i + 1); if (d >= 0xdc00 && d < 0xe000) { c = 0x10000 + ((c - 0xd800) << 10) + (d - 0xdc00); i++; } }
    if (c < 0x80) out.push(c);
    else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63));
    else if (c < 0x10000) out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    else out.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
  }
  return out;
}
function b64enc(str) {
  var b = utf8Bytes(str), o = '';
  for (var i = 0; i < b.length; i += 3) {
    var n = (b[i] << 16) | ((b[i + 1] || 0) << 8) | (b[i + 2] || 0);
    o += B64[(n >> 18) & 63] + B64[(n >> 12) & 63] + (i + 1 < b.length ? B64[(n >> 6) & 63] : '=') + (i + 2 < b.length ? B64[n & 63] : '=');
  }
  return o;
}
function b64dec(s) {
  s = s.replace(/[^A-Za-z0-9+/]/g, '');
  var b = [], buf = 0, bits = 0;
  for (var i = 0; i < s.length; i++) { buf = (buf << 6) | B64.indexOf(s[i]); bits += 6; if (bits >= 8) { bits -= 8; b.push((buf >> bits) & 255); } }
  var o = '';
  for (var j = 0; j < b.length;) {
    var c = b[j++];
    if (c < 0x80) o += String.fromCharCode(c);
    else if (c < 0xe0) o += String.fromCharCode(((c & 31) << 6) | (b[j++] & 63));
    else if (c < 0xf0) o += String.fromCharCode(((c & 15) << 12) | ((b[j++] & 63) << 6) | (b[j++] & 63));
    else { var cp = ((c & 7) << 18) | ((b[j++] & 63) << 12) | ((b[j++] & 63) << 6) | (b[j++] & 63); cp -= 0x10000; o += String.fromCharCode(0xd800 + (cp >> 10), 0xdc00 + (cp & 1023)); }
  }
  return o;
}
function exportAllSaves() {
  var bundle = { v: 67, ts: Date.now(), data: {} };
  try {
    try { if (typeof save === 'function') save(); } catch (e) {}
    try { if (typeof wSave === 'function') wSave(); } catch (e) {}
    try { if (typeof gSave === 'function') gSave(); } catch (e) {}
    try { if (typeof crSave === 'function') crSave(); } catch (e) {}
    try { if (typeof s6Save === 'function') s6Save(); } catch (e) {}
    for (var i = 0; i < SAVE_KEYS.length; i++) {
      var v = localStorage.getItem(SAVE_KEYS[i]);
      if (v !== null) bundle.data[SAVE_KEYS[i]] = v;
    }
    return 'YTP-SAVE-' + b64enc(JSON.stringify(bundle));
  } catch (e) { return ''; }
}
/* after an import the page reloads; stop the running game from writing its old data over the imported keys meanwhile */
var frozen = null;
function freezeSaves(keys) {
  frozen = keys;
  try {
    var own = Object.prototype.hasOwnProperty.call(localStorage, 'setItem');
    var host = own ? localStorage : Object.getPrototypeOf(localStorage);
    if (!host || host === Object.prototype) return;
    var orig = host.setItem;
    if (typeof orig === 'function' && !orig.__ytp67) {
      var wrapped = function(k, v) { if (frozen && this === localStorage && SAVE_KEYS.indexOf(k) >= 0) return; return orig.apply(this, arguments); };
      wrapped.__ytp67 = true; host.setItem = wrapped;
    }
  } catch (e) {}
}
function importAllSaves(code) {
  code = typeof code === 'string' ? code.replace(/\s+/g, '') : '';
  if (code.indexOf('YTP-SAVE-') !== 0) return { ok: false, msg: 'รูปแบบรหัสเซฟไม่ถูกต้อง (ต้องขึ้นต้นด้วย YTP-SAVE-)' };
  try {
    var bundle = JSON.parse(b64dec(code.slice(9)));
    if (!bundle || typeof bundle.data !== 'object' || !bundle.data) return { ok: false, msg: 'ข้อมูลเซฟเสียหาย' };
    var ok = {}, n = 0;
    for (var k in bundle.data) {
      if (SAVE_KEYS.indexOf(k) < 0 || typeof bundle.data[k] !== 'string') continue;
      /* [Claude 8.7] the gfx and model settings are plain text, not JSON; v8.6.16 dropped the model setting on import */
      try { JSON.parse(bundle.data[k]); } catch (e) { if (k !== GFX_KEY && k !== 'yuttapop-model-v2') continue; if (bundle.data[k].length > 40) continue; }
      ok[k] = bundle.data[k]; n++;
    }
    if (!n) return { ok: false, msg: 'ไม่พบข้อมูลเซฟในรหัสนี้' };
    for (var j in ok) localStorage.setItem(j, ok[j]);
    freezeSaves(ok);
    return { ok: true, count: n, msg: 'กู้คืนข้อมูลเซฟ ' + n + ' ส่วนแล้ว กำลังโหลดเกมใหม่' };
  } catch (e) { return { ok: false, msg: 'ถอดรหัสเซฟไม่สำเร็จ' }; }
}

/* ---- 3. Combat Telegraphing ---- */
var telegraphs = [];
var sfxT = -9;
function playTelegraphSfx(kind) {
  if (typeof AC === 'undefined' || !AC || (typeof muted !== 'undefined' && muted)) return;
  var now = typeof gt === 'number' ? gt : 0;
  if (now - sfxT < 0.12) return; sfxT = now;
  try {
    var t0 = AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
    o.type = kind === 'danger' ? 'sawtooth' : 'triangle';
    o.frequency.setValueAtTime(kind === 'danger' ? 880 : 1320, t0);
    o.frequency.exponentialRampToValueAtTime(kind === 'danger' ? 420 : 1980, t0 + 0.14);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.08, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16);
    o.connect(g); g.connect(typeof sfxBus6 === 'function' ? sfxBus6() : AC.destination);
    o.start(t0); o.stop(t0 + 0.18);
  } catch (e) {}
}
function threat(f) {
  if (legacy() || !f || f.isP || f.dead || f.dummy || typeof P !== 'object' || !P || P.dead) return false;
  if ((f.x - P.x) * (f.x - P.x) + (f.y - P.y) * (f.y - P.y) > 420 * 420) return false;
  try { return typeof hostile === 'function' ? !!hostile(f, P) : true; } catch (e) { return false; }
}
function addTelegraph(f, kind, dur) {
  if (!f || f.dead) return;
  telegraphs.push({ f: f, kind: kind || 'overt', t: dur || 0.3, max: dur || 0.3 });
  if (telegraphs.length > 24) telegraphs.shift();
  playTelegraphSfx(kind);
}
if (typeof startSwing === 'function') {
  var _ss = startSwing;
  startSwing = function(f) {
    if (threat(f)) addTelegraph(f, 'overt', 0.28);
    return _ss.apply(this, arguments);
  };
}
if (typeof doCast === 'function') {
  var _dc = doCast;
  doCast = function(f, c, I) {
    var k = c && c.k, watch = (k === 's1' || k === 's2' || k === 's3' || k === 'ult' || k === 'feint') && threat(f);
    var cd0 = watch && f.cd ? f.cd[k] : 0, q0 = watch ? f.qi : 0;
    var r = _dc.apply(this, arguments);
    if (watch && f.cd && (f.cd[k] > cd0 || f.qi < q0)) {
      var danger = (k === 'feint' || isUlt90(f, k));/* [Claude 9.0] */
      addTelegraph(f, danger ? 'danger' : 'overt', danger ? 0.36 : 0.30);
    }
    return r;
  };
}
if (typeof update === 'function') {
  var _up = update;
  update = function(dt) {
    capFx();
    var r = _up.apply(this, arguments);
    capFx();
    for (var i = telegraphs.length - 1; i >= 0; i--) {
      telegraphs[i].t -= dt || 0;
      if (telegraphs[i].t <= 0 || !telegraphs[i].f || telegraphs[i].f.dead) telegraphs.splice(i, 1);
    }
    return r;
  };
}
if (typeof drawFx === 'function') {
  var _df = drawFx;
  drawFx = function() {
    var r = _df.apply(this, arguments);
    if (!telegraphs.length || typeof ctx !== 'object' || !ctx) return r;
    for (var i = 0; i < telegraphs.length; i++) {
      var tg = telegraphs[i], f = tg.f;
      if(f&&!inView91(f))continue;
      if (!f || f.dead) continue;
      var p = Math.max(0, Math.min(1, tg.t / tg.max));
      var col = tg.kind === 'danger' ? '#ff4258' : '#ffd85a';
      var wx = f.x + Math.cos(f.fa || 0) * 18, wy = f.y - (f.jz || 0) - 34 + Math.sin(f.fa || 0) * 8;
      var rad = 10 + (1 - p) * 18;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.sin(p * Math.PI) * 0.92;
      ctx.strokeStyle = col;
      ctx.lineWidth = tg.kind === 'danger' ? 3 : 2.2;
      ctx.beginPath();
      ctx.moveTo(wx - rad, wy); ctx.lineTo(wx + rad, wy);
      ctx.moveTo(wx, wy - rad); ctx.lineTo(wx, wy + rad);
      ctx.stroke();
      ctx.beginPath(); ctx.arc(wx, wy, rad * 0.55, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    return r;
  };
}

/* ---- 4. UI: tab "ภาพและเซฟ" in the hub (เมนู > ตั้งค่าภาพ · สำรองเซฟ) ---- */
function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
function btn(p, t, fn, cls) { var b = el('button', cls || 'ivb', t); b.type = 'button'; b.addEventListener('click', function(e) { e.preventDefault(); e.stopPropagation(); fn(); }); p.appendChild(b); return b; }
var taKeep = '';
function renderGfx(body) {
  body.appendChild(el('h3', null, 'ระดับกราฟิก'));
  body.appendChild(el('p', 'note', 'สูง = เอฟเฟกต์เต็ม · กลาง = ลดอนุภาคลงเกือบครึ่ง · ประหยัดเครื่อง = อนุภาคน้อยสุด ปิดการไหวของฉาก เหมาะกับมือถือรุ่นเก่า'));
  var r = el('div', 'ivRow');
  ['high', 'med', 'low'].forEach(function(m) { btn(r, GFX_N[m], function() { applyGfxPreset(m); if (typeof toast === 'function') toast('ระดับกราฟิก', GFX_N[m]); if (typeof hubRender6 === 'function') hubRender6(); }, 'ivb' + (gfxPreset === m ? ' on' : '')); });
  body.appendChild(r);
  body.appendChild(el('h3', null, 'สำรองและกู้คืนเซฟ'));
  body.appendChild(el('p', 'note', 'กด "สร้างรหัสเซฟ" แล้วคัดลอกรหัสทั้งหมดเก็บไว้ ใช้กู้คืนบนเครื่องอื่นหรือหลังล้างข้อมูลเบราว์เซอร์ได้ การกู้คืนจะเขียนทับเซฟบนเครื่องนี้'));
  var ta = el('textarea', 'jh67Code'); ta.value = taKeep; ta.addEventListener('input', function() { taKeep = ta.value; }); ta.addEventListener('keydown', function(e) { e.stopPropagation(); }); ta.rows = 4; ta.style.width = '100%'; ta.style.boxSizing = 'border-box'; ta.style.fontSize = '11px'; ta.placeholder = 'YTP-SAVE-...';
  var r2 = el('div', 'ivRow');
  btn(r2, 'สร้างรหัสเซฟ', function() {
    ta.value = taKeep = exportAllSaves(); try { ta.focus(); ta.select(); } catch (e) {}
    try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ta.value).then(function() { if (typeof toast === 'function') toast('คัดลอกรหัสเซฟแล้ว', 'เก็บรหัสไว้ในที่ปลอดภัย'); }, function() {}); } catch (e) {}
  });
  var arm = false;
  var ib = btn(r2, 'กู้คืนจากรหัสนี้', function() {
    if (!arm) { arm = true; ib.textContent = 'แตะอีกครั้งเพื่อยืนยันการกู้คืน'; return; }
    var res = importAllSaves(ta.value);
    if (typeof toast === 'function') toast(res.ok ? 'กู้คืนเซฟ' : 'กู้คืนไม่สำเร็จ', res.msg);
    arm = false; ib.textContent = 'กู้คืนจากรหัสนี้';
    if (res.ok) setTimeout(function() { try { location.reload(); } catch (e) {} }, 900);
  }, 'ivb del');
  body.appendChild(ta); body.appendChild(r2);
}
if (typeof HUBT6 !== 'undefined' && Array.isArray(HUBT6)) HUBT6.push(['gfx', 'ภาพและเซฟ']);
if (typeof hubRender6 === 'function') {
  var _hr = hubRender6;
  hubRender6 = function() {
    var r = _hr.apply(this, arguments);
    if (typeof hubTab6 !== 'undefined' && hubTab6 === 'gfx') { var b = document.getElementById('hub6Body'); if (b) { b.innerHTML = ''; renderGfx(b); } }
    return r;
  };
}
(function addMenuBtn() {
  try {
    var dev = document.getElementById('mDev'); if (!dev || document.getElementById('mGfx67')) return;
    var b = document.createElement('button'); b.className = 'go alt'; b.id = 'mGfx67'; b.textContent = 'ระดับกราฟิก · สำรองเซฟ';
    b.addEventListener('click', function() { if (typeof hubOpen6 === 'function') hubOpen6('gfx'); });
    dev.parentNode.insertBefore(b, dev);
  } catch (e) {}
})();

loadGfxPreset();

window.P66_CORE = {
  setGfx: applyGfxPreset,
  getGfx: function() { return gfxPreset; },
  exportSave: exportAllSaves,
  importSave: importAllSaves,
  addTelegraph: addTelegraph,
  telegraphs: telegraphs,
  saveKeys: SAVE_KEYS
};
})();

/* ==== [Claude 8.7] BEGIN 08f-merge (code that lived in 08f up to v8.6.16; installed by 08f in the old order) ==== */
/* [B7] คีย์เซฟครบ + บันทึกก่อนส่งออก · was 08f lines 1997–2026 */
function m87_saveKeys(K) {
 'use strict';
 var EXTRA_SAVE_KEYS, _origEx;
 return function () {
 /* [B7] Exact 16-Key Save Export/Import Sync (verified exact key names from 06o, 06r, 08e, 09d, 09e!) */
 EXTRA_SAVE_KEYS = [
 'yuttapop-hud70-v1',
 'yuttapop-eq71-v1',
 'yuttapop-model-v2',
 'yuttapop-theme-inkjade-v1',
 'yuttapop-p84-v1',
 'yuttapop-p85-v1',
 'yuttapop-cult86-v1',
 'yuttapop-warvis86-v1',
 'yuttapop-mile86-v1',
 'yuttapop-pubip86-v1'
 ];
 try {
 if (typeof P66_CORE === 'object' && P66_CORE && Array.isArray(P66_CORE.saveKeys)) {
 EXTRA_SAVE_KEYS.forEach(function (k) {
 if (P66_CORE.saveKeys.indexOf(k) < 0) P66_CORE.saveKeys.push(k);
 });
 if (typeof P66_CORE.exportSave === 'function' && !P66_CORE._ex86) {
 _origEx = P66_CORE.exportSave;
 P66_CORE._ex86 = true;
 P66_CORE.exportSave = function () {
 try { if (typeof PK84 === 'object' && PK84 && PK84.save) PK84.save(); } catch (e) {}
 try { if (typeof EQ71 === 'object' && EQ71 && EQ71.save) EQ71.save(); } catch (e) {}
 try { if (typeof JIANGHU66 === 'object' && JIANGHU66 && JIANGHU66.save) JIANGHU66.save(); } catch (e) {}
 try { if (typeof CULT86 === 'object' && CULT86 && CULT86.save) CULT86.save(); } catch (e) {}
 return _origEx.apply(this, arguments);
 };
 }
 }
 } catch (e) {}
 };
}
/* ==== [Claude 8.7] END 08f-merge ==== */
