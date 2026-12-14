/* ============================================================================
 * 06s-sect-cultivation.js  ·  ยุทธภพพเนจร v8.6  ·  [Claude 8.6]
 * ระบบฝึกปราณ 3 ขั้น (Lv.1–15) และวิชา Lv.1–6 แบบวิถียุทธ  (window.CULT86)
 * Spec: Drive 01 โค้ดเกม/SPEC-v8.6.1 (ระบบฝึกปราณสำนัก) (Section 0–6)
 * Load LAST (after 08d, 09b, 06r). Every behaviour change is off under ST_LEGACY
 * (and when CULT86.setEnabled(false) is used by old test suites).
 *
 * Design notes (choices where the spec leaves room):
 *  - Only the WORN neigong tier gives its passive. T1 Lv.1–14 passive = the old
 *    hard-coded school passive in 04 (always on, as before); 06s adds T1 Lv.15,
 *    and T2/T3 passives (+ their Lv.15 upgrades) on top of it.
 *  - P.L = highest "equivalent level" over the tiers you have learned (gear,
 *    dungeons, gates). Combat numbers (HP/Qi/damage) come from the worn tier only.
 *  - XP from kills/meditation goes to a cultivation pool (×poolMul); training
 *    spends the pool at full speed, or runs at speed×freeFloor when it is empty.
 *  - Old saves: levels are mapped so the new equivalent level ≥ old P.L, skill
 *    levels are copied into every open set, and sets that were open stay open.
 * ==========================================================================*/
(function () {
  'use strict';
  /* needs the core files (01/04/07/08); a partial page (static test slices) just skips the module */
  if (typeof pw !== 'function' || typeof hurt !== 'function' || typeof applyStats !== 'function' || typeof renderSkills !== 'function') return;
  var KEY86 = 'yuttapop-cult86-v1';
  var ACT = ['atk', 's1', 's2', 's3'];       // per-set moves
  var SH = ['dash', 'feint'];                // shared per school
  var ALL = ['atk', 'dash', 's1', 's2', 's3', 'feint'];
  /* [Claude 9.0] the rage finisher moved to 'ult'; s3 is a Qi skill. Lists are read at run time (ST_LEGACY can change after load). */
  function actL() { return leg90() ? ACT : ['atk', 's1', 's2', 's3', 'ult']; }
  function allL() { return leg90() ? ALL : ['atk', 'dash', 's1', 's2', 's3', 'feint', 'ult']; }
  function mig90(r) { if (leg90() || !r || r.v90 || !Array.isArray(r.sets)) return; r.sets.forEach(function (s) { if (!s || !s.sl || s.sl.ult != null) return; s.cap = s.cap || {}; s.xp = s.xp || {}; s.sl.ult = s.sl.s3 != null ? s.sl.s3 : 1; s.cap.ult = s.cap.s3 != null ? s.cap.s3 : 3; s.xp.ult = +s.xp.s3 || 0; s.sl.s3 = 1; s.cap.s3 = 3; s.xp.s3 = 0; }); if (r.tr && r.tr.t === 'sk' && r.tr.k === 's3' && r.tr.set >= 0) r.tr.k = 'ult'; r.v90 = 1; }
  var PACE_PROFILES = {
    TEST_FAST: { n: 'ทดสอบไวมาก (ปัจจุบัน)', pass: 25.0, medOut: 120.0, medSect: 220.0, medGrp: 300.0, poolMul: 8.0, freeFloor: 0.5 },
    SOLO_STD: { n: 'เล่นเดี่ยวสมดุล', pass: 1.0, medOut: 2.5, medSect: 4.0, medGrp: 5.0, poolMul: 1.5, freeFloor: 0.25 },
    MMO_LONG: { n: 'เซิร์ฟจริงคนเยอะ (MMO)', pass: 0.12, medOut: 0.30, medSect: 0.50, medGrp: 0.65, poolMul: 1.0, freeFloor: 0.0 }
  };
  var TIER_N = ['', 'ปราณขั้นต้น', 'ปราณขั้นกลาง', 'ปราณขั้นสูง'];

  /* ---------------- formulas (spec 2–3) ---------------- */
  function neigongPower(tier, lv) {
    lv = Math.max(1, Math.min(15, lv | 0));
    if (tier === 1) return 100 + (Math.min(lv, 10) - 1) * 6.0 + Math.max(0, lv - 10) * 9.0;
    if (tier === 2) return 158 + (Math.min(lv, 10) - 1) * 5.5 + Math.max(0, lv - 10) * 9.5;
    return 212 + (Math.min(lv, 10) - 1) * 6.0 + Math.max(0, lv - 10) * 10.0;
  }
  function equivLevel(tier, lv) { var p = neigongPower(tier, lv); return Math.max(1, Math.min(15, Math.round(1 + (p - 100) / (316 - 100) * 14))); }
  function effLOf(tier, lv) { return 1 + (neigongPower(tier, lv) - 100) / 216 * 14; }
  function ngCost(tier, lv) { var mul = tier === 1 ? 1.0 : tier === 2 ? 2.2 : 4.5; var base = 60 * Math.pow(1.28, lv - 1); if (lv >= 10) base *= 1.35; return Math.round(base * mul / 10) * 10; }
  function skCost(setTier, lv) { var mul = setTier === 1 ? 1.0 : setTier === 2 ? 1.4 : 2.0; var base = [0, 120, 260, 520, 1100, 2200][lv] || 2200; return Math.round(base * mul / 10) * 10; }

  /* ---------------- state ---------------- */
  var ST = { v: 1, mode: 'TEST_FAST', pool: 0, by: {}, bossKills: 0 };
  var enabled = true;
  function legacy() { return typeof ST_LEGACY !== 'undefined' && !!ST_LEGACY; }
  function isOn() { return enabled && !legacy(); }
  function onFor(f) { return isOn() && !!f && !!f.isP && !!f.sc && !f.lfPlay && !f.lfGM && !f.lfSet; }
  function pace() { return PACE_PROFILES[ST.mode] || PACE_PROFILES.TEST_FAST; }
  function newRec() {
    var r = { ng: [null], act: 1, sets: [], sh: { sl: { dash: 1, feint: 1 }, cap: { dash: 3, feint: 3 }, xp: { dash: 0, feint: 0 } }, tr: { t: 'ng', tier: 1 } };
    for (var t = 1; t <= 3; t++) r.ng.push({ lv: 1, xp: 0, cap: 10, unl: t === 1 });
    for (var i = 0; i < 3; i++) r.sets.push({ unl: i === 0, sl: { atk: 1, s1: 1, s2: 1, s3: 1 }, cap: { atk: 3, s1: 3, s2: 3, s3: 3 }, xp: { atk: 0, s1: 0, s2: 0, s3: 0 } });
    if (!leg90()) { r.v90 = 1; r.sets.forEach(function (s) { s.sl.ult = 1; s.cap.ult = 3; s.xp.ult = 0; }); }/* [Claude 9.0] a new record is already in the 5-slot layout */
    return r;
  }
  function fixRec(r) {
    var d = newRec(); if (!r || typeof r !== 'object') return d;
    if (!Array.isArray(r.ng) || r.ng.length < 4) r.ng = d.ng;
    for (var t = 1; t <= 3; t++) { var n = r.ng[t] || d.ng[t]; n.lv = Math.max(1, Math.min(15, n.lv | 0)); n.cap = Math.max(10, Math.min(15, n.cap | 0)); n.xp = Math.max(0, +n.xp || 0); n.unl = t === 1 || !!n.unl; r.ng[t] = n; }
    if (!Array.isArray(r.sets) || r.sets.length < 3) r.sets = d.sets;
    mig90(r);/* [Claude 9.0] old s3 level becomes the ult level */
    r.sets.forEach(function (s, i) { s.unl = i === 0 || !!s.unl; s.sl = s.sl || {}; s.cap = s.cap || {}; s.xp = s.xp || {}; actL().forEach(function (k) { s.cap[k] = Math.max(3, Math.min(6, s.cap[k] | 0)); s.sl[k] = Math.max(1, Math.min(s.cap[k], s.sl[k] | 0 || 1)); s.xp[k] = Math.max(0, +s.xp[k] || 0); }); });
    r.sh = r.sh || d.sh; SH.forEach(function (k) { r.sh.cap[k] = Math.max(3, Math.min(6, r.sh.cap[k] | 0)); r.sh.sl[k] = Math.max(1, Math.min(r.sh.cap[k], r.sh.sl[k] | 0 || 1)); r.sh.xp[k] = Math.max(0, +r.sh.xp[k] || 0); });
    r.act = [1, 2, 3].indexOf(r.act | 0) >= 0 && r.ng[r.act | 0].unl ? r.act | 0 : 1;
    if (!r.tr || (r.tr.t !== 'ng' && r.tr.t !== 'sk')) r.tr = { t: 'ng', tier: 1 };
    return r;
  }
  function rec(f) { f = f || P; if (!f || !f.sc) return null; if (!ST.by[f.sc]) ST.by[f.sc] = newRec(); return ST.by[f.sc]; }
  function saveSt() { if (legacy()) return; try { localStorage.setItem(KEY86, JSON.stringify(ST)); } catch (e) {} }
  function loadSt() {
    var o = null; try { o = JSON.parse(localStorage.getItem(KEY86) || 'null'); } catch (e) { o = null; }
    ST = { v: 1, mode: 'TEST_FAST', pool: 0, by: {}, bossKills: 0 };
    if (o && typeof o === 'object') {
      if (PACE_PROFILES[o.mode]) ST.mode = o.mode;
      ST.pool = Math.max(0, +o.pool || 0); ST.bossKills = o.bossKills | 0;
      if (o.by) for (var k in o.by) if (typeof SCH === 'object' && SCH[k]) ST.by[k] = fixRec(o.by[k]);
    }
    return !!o;
  }
  function maxEquiv(r) { var m = 1; for (var t = 1; t <= 3; t++) if (r.ng[t].unl) m = Math.max(m, equivLevel(t, r.ng[t].lv)); return m; }
  function effL(f) { var r = rec(f); if (!r) return f.L; var n = r.ng[r.act]; return effLOf(r.act, n.lv); }

  /* project the record into the fighter (P.L, P.sl) */
  function project(f) {
    var r = rec(f); if (!r) return;
    f.L = maxEquiv(r);
    var s = r.sets[f.set | 0] || r.sets[0];
    f.sl = f.sl || {};
    actL().forEach(function (k) { f.sl[k] = s.unl ? s.sl[k] : 0; });
    SH.forEach(function (k) { f.sl[k] = r.sh.sl[k]; });
  }

  /* map an old level L (and old skill levels) into a record, no loss */
  function fromL(L, sl, r) {
    r = r || newRec(); L = Math.max(1, Math.min(15, L | 0));
    var plan = [];
    for (var a = 1; a <= 10; a++) plan.push([a, 0, 0]);
    for (var b = 1; b <= 10; b++) plan.push([10, b, 0]);
    for (var c = 1; c <= 15; c++) plan.push([10, 10, c]);
    var pick = plan[plan.length - 1];
    for (var i = 0; i < plan.length; i++) { var p = plan[i], m = 1; for (var t = 0; t < 3; t++) if (p[t]) m = Math.max(m, equivLevel(t + 1, p[t])); if (m >= L) { pick = p; break; } }
    for (var t2 = 1; t2 <= 3; t2++) { var n = r.ng[t2], lv = pick[t2 - 1]; n.unl = t2 === 1 || lv > 0; n.lv = Math.max(1, lv || 1); n.cap = Math.max(10, n.lv); n.xp = 0; }
    r.act = r.ng[3].unl ? 3 : r.ng[2].unl ? 2 : 1;
    r.sets[1].unl = r.ng[2].unl || L >= SETUNLOCK[1];
    r.sets[2].unl = r.ng[3].unl || L >= SETUNLOCK[2];
    if (sl) {
      r.sets.forEach(function (s) { if (!s.unl) return; actL().forEach(function (k) { var v = Math.max(1, Math.min(6, sl[k] | 0)); s.sl[k] = Math.max(s.sl[k], v); s.cap[k] = Math.max(3, s.cap[k], v); }); });
      SH.forEach(function (k) { var v = Math.max(1, Math.min(6, sl[k] | 0)); r.sh.sl[k] = Math.max(r.sh.sl[k], v); r.sh.cap[k] = Math.max(3, r.sh.cap[k], v); });
    }
    r.tr = { t: 'ng', tier: r.act };
    return r;
  }

  /* ---------------- training ---------------- */
  function trInfo(r) {
    var tr = r.tr; if (!tr) return null;
    if (tr.t === 'ng') { var n = r.ng[tr.tier]; if (!n || !n.unl) return null; return { name: TIER_N[tr.tier] + ' Lv.' + n.lv, lv: n.lv, cap: n.cap, xp: n.xp, cost: ngCost(tr.tier, n.lv), o: n, key: 'xp' }; }
    var holder = tr.set < 0 ? r.sh : r.sets[tr.set]; if (!holder || (tr.set >= 0 && !holder.unl)) return null;
    var k = tr.k; var lv = holder.sl[k];
    return { name: skName(tr.k, tr.set) + ' Lv.' + lv, lv: lv, cap: holder.cap[k], xp: holder.xp[k], cost: skCost(tr.set < 0 ? 1 : tr.set + 1, lv), o: holder, k: k };
  }
  function skName(k, set) {
    try { var f = { sc: P.sc, set: set < 0 ? (P.set | 0) : set, wep: P.wep }; if (k === 'atk') return 'โจมตีปกติ'; var S = k === 'dash' ? sc(f).dash : k === 'feint' ? skOf(f, 'feint') : sk90Of(sc(f).sets[set])[k];/* [Claude 9.0] */ return (S && S.n) || k; } catch (e) { return k; }
  }
  function rateNow(f) {
    var p = pace(); if (!f.med) return p.pass;
    if (f.grpMed) return p.medGrp;
    if (typeof Z === 'object' && Z && Z.sect === f.sc) return p.medSect;
    return p.medOut;
  }
  function tick(f, dt) {
    var r = rec(f); if (!r || !(dt > 0)) return;
    var I = trInfo(r); if (!I || I.lv >= I.cap) return;
    var want = rateNow(f) * dt, got;
    if (ST.pool > 0) { got = Math.min(want, ST.pool); ST.pool -= got; got += (want - got) * pace().freeFloor; }
    else got = want * pace().freeFloor;
    if (!(got > 0)) return;
    addPts(f, r, got);
  }
  function addPts(f, r, pts) {
    var guard = 0;
    while (pts > 0 && guard++ < 40) {
      var I = trInfo(r); if (!I || I.lv >= I.cap) return;
      var need = I.cost - I.xp, use = Math.min(need, pts); pts -= use;
      if (r.tr.t === 'ng') I.o.xp += use; else I.o.xp[I.k] += use;
      if (use >= need - 1e-9) levelUp(f, r);
    }
  }
  function levelUp(f, r) {
    var tr = r.tr;
    if (tr.t === 'ng') {
      var n = r.ng[tr.tier]; n.xp = 0; n.lv++;
      if (f.isP) { toast(TIER_N[tr.tier] + ' Lv.' + n.lv, 'ระดับเทียบเท่า ' + maxEquiv(r)); try { sfx('lvl'); } catch (e) {} }
      if (n.lv >= 10 && tr.tier < 3 && !r.ng[tr.tier + 1].unl) unlockTier(f, r, tr.tier + 1);
      afterChange(f);
    } else {
      var h = tr.set < 0 ? r.sh : r.sets[tr.set]; h.xp[tr.k] = 0; h.sl[tr.k]++;
      if (f.isP) toast(skName(tr.k, tr.set) + ' Lv.' + h.sl[tr.k], h.sl[tr.k] >= 6 ? 'ขั้นสูงสุด ได้โบนัสพิเศษ' : '');
      project(f);
    }
    saveSt();
  }
  function unlockTier(f, r, t) {
    r.ng[t].unl = true; r.ng[t].lv = Math.max(1, r.ng[t].lv); r.sets[t - 1].unl = true;
    var old = r.act; r.act = t;
    if (r.tr && r.tr.t === 'ng' && r.tr.tier === old) r.tr = { t: 'ng', tier: t };
    if (f.isP) toast('ปลด' + TIER_N[t] + ' และชุดวิชาที่ ' + t, 'สวมปราณขั้นใหม่ให้แล้ว สลับกลับได้ที่หน้า วิชา');
    try {
      var w = SCH[f.sc].sets[t - 1].wep;
      if (w && w !== 'fist' && typeof WEAPON67 === 'object' && WEAPON67 && WEAPON67.grantMissing) WEAPON67.grantMissing('ปลดชุดวิชาใหม่', [w]);
    } catch (e) {}
  }
  function afterChange(f) {
    var r0 = f.mhp ? f.hp / f.mhp : 1, q0 = f.mqi ? f.qi / f.mqi : 1;
    project(f); applyStats(f);
    f.hp = Math.min(f.mhp, Math.max(1, Math.round(f.mhp * r0))); f.qi = Math.min(f.mqi, f.mqi * q0);
    if (f.isP) { try { applySchoolUi(); } catch (e) {} try { save(); } catch (e) {} }
  }

  /* ---------------- public actions ---------------- */
  function wear(t) {
    var r = rec(P); if (!r || !r.ng[t] || !r.ng[t].unl) return false;
    if (P.lastCombat && typeof gt === 'number' && gt - P.lastCombat < 3 && !P.devNoCd) { toast('ยังอยู่ในการต่อสู้', 'รอ 3 วิ แล้วค่อยเปลี่ยนปราณ'); return false; }
    r.act = t; afterChange(P); saveSt(); return true;
  }
  function train(tr) {
    var r = rec(P); if (!r) return false;
    var old = r.tr; r.tr = tr; var I = trInfo(r);
    if (!I) { r.tr = old; return false; }
    saveSt(); return true;
  }
  function silver() { return (typeof S6 === 'object' && S6) ? (S6.silver | 0) : 0; }
  function paySilver(n) { if (silver() < n) return false; S6.silver -= n; try { s6Save(); } catch (e) {} return true; }
  function st6(k) { return (typeof S6 === 'object' && S6 && S6.st) ? (S6.st[k] | 0) : 0; }
  var NGU = [ // conditions for Lv.11..15 (spec 5.1); [label, test(tier), silver]
    ['สอดแนมสำนักอื่นสำเร็จ 1 ครั้ง', function () { return st6('spy') >= 1; }, 400],
    ['ชนะประลองตัวต่อตัว 3 ครั้ง', function () { return st6('duel') >= 3; }, 700],
    ['ผ่านดันเจี้ยน 1 ครั้ง', function () { return st6('dgClear') >= 1; }, 1100],
    ['ปีนหอคอยได้ชั้น ', function (t) { return ((typeof S6 === 'object' && S6.tw && S6.tw.best) | 0) >= [0, 3, 6, 10][t]; }, 1600],
    ['เศษคัมภีร์ ', function (t) { return ((typeof W3 === 'object' && W3.frag) | 0) >= t || ST.bossKills >= 1; }, 0]
  ];
  function ngUnlockInfo(t) {
    var r = rec(P); if (!r) return null; var n = r.ng[t]; if (!n.unl || n.cap >= 15) return null;
    var i = n.cap - 10, U = NGU[i];
    var label = i === 3 ? U[0] + [0, 3, 6, 10][t] : i === 4 ? U[0] + t + ' ชิ้น หรือ ล้มบอสโลก/เจ้าสำนัก 1 ครั้ง' : U[0];
    return { next: n.cap + 1, label: label, met: !!U[1](t), silver: U[2], needLv: n.lv >= n.cap };
  }
  function unlockNg(t, how) {
    var r = rec(P), u = ngUnlockInfo(t); if (!u) return false;
    if (!P.devAll && !P.devNoCd) {
      if (how === 'silver') { if (!u.silver || !paySilver(u.silver)) { toast('เงินไม่พอ', 'ต้องใช้ ' + u.silver + ' ตำลึง'); return false; } }
      else if (!u.met) { toast('ยังไม่ผ่านเงื่อนไข', u.label); return false; }
    }
    r.ng[t].cap++; saveSt(); toast(TIER_N[t] + ' ฝึกต่อได้ถึง Lv.' + r.ng[t].cap, ''); return true;
  }
  function skUnlockInfo(set, k) {
    var r = rec(P); if (!r) return null; var h = set < 0 ? r.sh : r.sets[set]; if (!h || h.cap[k] >= 6) return null;
    var nx = h.cap[k] + 1; return { next: nx, silver: [0, 0, 0, 0, 250, 500, 900][nx], frag: nx === 6 };
  }
  function unlockSk(set, k, how) {
    var r = rec(P), u = skUnlockInfo(set, k); if (!u) return false; var h = set < 0 ? r.sh : r.sets[set];
    if (!P.devAll && !P.devNoCd) {
      if (how === 'frag' && u.frag) { if (!(typeof W3 === 'object' && W3.frag >= 1)) { toast('ไม่มีเศษคัมภีร์', ''); return false; } W3.frag--; try { wSave(); } catch (e) {} }
      else if (!paySilver(u.silver)) { toast('เงินไม่พอ', 'ต้องใช้ ' + u.silver + ' ตำลึง'); return false; }
    }
    h.cap[k] = u.next; saveSt(); toast(skName(k, set) + ' ฝึกต่อได้ถึง Lv.' + u.next, ''); return true;
  }
  function setMode(m) { if (!PACE_PROFILES[m]) return false; ST.mode = m; saveSt(); return true; }

  /* ---------------- Lv.6 skill bonuses (spec 3.3) ---------------- */
  function sl6(f, k) { return isOn() && f && f.sl && (f.sl[k] | 0) >= 6; }
  {
    var _pw = pw; pw = function (f, k) { var v = _pw(f, k); if (!isOn() || !f || !f.sl) return v; if ((f.sl[k] | 0) >= 6) v *= 2.05 / 2.0; if (k === 'atk' && sl6(f, 'atk') && f.swing === 2) v *= 1.2; if (isUlt90(f, k) && sl6(f, k)) v *= 1.18;/* [Claude 9.0] */ return v; };
    var _cd = cdOf; cdOf = function (f, k) { var v = _cd(f, k); if (sl6(f, k)) v *= k === 'dash' ? 0.82 : k === 's1' ? 0.85 : k === 's2' ? 0.88 : 1; return v; };
    var _rg = rngOf; rngOf = function (f, k) { var v = _rg(f, k); return sl6(f, k) && k === 's1' ? v * 1.15 : v; };
    var _ao = aoeOf; aoeOf = function (f, k) { var v = _ao(f, k); return sl6(f, k) && k === 's1' ? v * 1.15 : v; };
    if (typeof pgMul6 === 'function') { var _pg = pgMul6; pgMul6 = function (a) { var v = _pg.apply(this, arguments); return (sl6(a, 'atk') && a.swing === 2) ? v * 1.25 : v; }; }
    if (typeof stgMul6 === 'function') { var _sg = stgMul6; stgMul6 = function (a) { var v = _sg.apply(this, arguments); return (sl6(a, ultK90(a)) && a._c86s3T > 0) ? v * 1.35 : v; }; }
    var _b25 = buff25; buff25 = function (f, B, k, lv) { if (k === 's2' && (lv | 0) >= 6 && isOn() && B && B.dur) B = Object.assign({}, B, { dur: B.dur * 1.25 }); return _b25.call(this, f, B, k, lv); };
    var _cc = applyCC; applyCC = function (a, g, C) {
      if (C && isOn()) {
        if (a && a._c86s2T > 0) { C = Object.assign({}, C); ['kd', 'kup', 'root', 'sil'].forEach(function (x) { if (C[x]) C[x] *= 1.25; }); }
        if (g && g._c86ccR) { var t = g._c86ccR; if ((C.kd || C.kup || (t === 2 && (C.root || C.sil))) && !(g._c86ccT > 0)) { C = Object.assign({}, C, { kd: 0, kup: 0 }); if (t === 2) { C.root = 0; C.sil = 0; } g._c86ccT = t === 2 ? 10 : 15; prTxt(g, 'ภูผาไม่สะเทือน', '#e8c48a'); } }
      }
      return _cc.call(this, a, g, C);
    };
  }

  /* ---------------- passives (spec 4) ---------------- */
  function wornT(f) { if (!onFor(f)) return 0; var r = rec(f); return r ? r.act : 0; }
  function wornLv(f) { var r = rec(f); return r ? r.ng[r.act].lv : 1; }
  function pas(f) { var t = wornT(f); if (!t) return null; return { sc: f.sc, t: t, l15: wornLv(f) >= 15 }; }
  function foesIn(f, R, x, y) { var out = [], cx = x == null ? f.x : x, cy = y == null ? f.y : y; for (var i = 0; i < fighters.length; i++) { var g = fighters[i]; if (g === f || g.dead || g.dummy) continue; if (typeof isAlly === 'function' && isAlly(f, g)) continue; if (typeof inSafe === 'function' && inSafe(g.x, g.y)) continue; if (Math.hypot(g.x - cx, g.y - cy) <= R) out.push(g); } return out; }
  function zap(a, g, v, why) { if (!g || g.dead || !(v > 0)) return; hurt(a, g, Math.round(v), 0, Math.atan2(g.y - a.y, g.x - a.x), 0, { c86: why || 1 }); }
  function shield(f, amt, dur) { f.bar = Math.max(f.bar || 0, Math.round(amt)); f.barT = Math.max(f.barT || 0, dur); }
  function haste(f, amt, dur) { f.hasteF = Math.max(f.hasteT > 0 ? (f.hasteF || 0) : 0, amt); f.hasteT = Math.max(f.hasteT || 0, dur); }
  function statPas(f) { // after applyStats
    var p = pas(f); if (!p) return;
    var K = p.sc + p.t;
    if (K === 'iron3') f.mhp = Math.round(f.mhp * 1.14);
    if (K === 'moon1' && p.l15) f.gCrit = (f.gCrit || 0) + 0.07;
    if (K === 'moon3') { f.speed *= 1.10; f.gCritD = (f.gCritD || 0) + (p.l15 ? 0.40 : 0.25); }
    if (K === 'jade1' && p.l15) f.qiRM = (f.qiRM || 1) * 1.15;
    if (K === 'phoenix1' && p.l15) f.speed *= 1.0;
    if (K === 'wind3') f.mParryE = (f.mParryE || 100) + 20;
    f._c86ccR = K === 'iron3' ? (p.l15 ? 2 : 1) : 0;
  }
  function outMul(a, g, o) {
    var p = pas(a), m = 1; if (!p || o.dot || o.c86) return 1;
    var K = p.sc + p.t, d = Math.hypot(g.x - a.x, g.y - a.y);
    if (a._c86nxT > 0 && !o.melee) { m *= 1 + (a._c86nxF || 0); a._c86nxT = 0; }
    if (K === 'moon1' && p.l15 && typeof angDiff === 'function' && Math.abs(angDiff(g.fa || 0, Math.atan2(g.y - a.y, g.x - a.x))) < 1.0) m *= 1.15;
    if (K === 'moon2' && (a.stealthT > 0 || a._c86blT > 0)) { m *= 1.35; a._c86blT = 0; }
    if (K === 'jade2' && p.l15 && (g.slowT > 0 || g.frzT > 0)) m *= 1.18;
    if (K === 'fire2') m *= 1 + Math.floor((1 - a.hp / Math.max(1, a.mhp)) * 10) * (p.l15 ? 0.05 : 0.035);
    if (K === 'fire3') m *= 1 + 0.04 * (a._c86st || 0);
    if (K === 'phoenix3' && d > 120) m *= p.l15 ? 1.22 : 1.14;
    if (K === 'venom1' && p.l15 && g.dotT > 0 && g.poisStack > 0) m *= 1.14;
    if (K === 'venom2') m *= 1.10;
    if (K === 'iron3' && g._c86armT > 0) m *= 1.15;
    if (g._c86armT > 0 && K !== 'iron3') m *= 1.15;
    return m;
  }
  function inMul(g, a, o) {
    var p = pas(g); if (!p) return 1; var K = p.sc + p.t;
    if (K === 'iron1' && p.l15) return 0.96;
    if (K === 'venom3' && o.dot && g.dotC !== '#ffb070') return 0.5;
    return 1;
  }
  function afterHit(a, g, o, dealt, info) {
    if (!(dealt > 0) || g.dummy) return;
    var pa = pas(a), pg = pas(g), Ka = pa && (pa.sc + pa.t), Kg = pg && (pg.sc + pg.t);
    if (pa && !o.c86) {
      if (Ka === 'cloud1' && pa.l15 && o.melee && a.swing === 2) { a.qi = Math.min(a.mqi, a.qi + 8); ['s1', 's2'].forEach(function (k) { if (a.cd && a.cd[k] > 0) a.cd[k] = Math.max(0, a.cd[k] - 0.4); }); if (!(a._c86shT > 0)) { shield(a, a.mhp * 0.08, 4); a._c86shT = 12; } }
      if (Ka === 'jade2' && !o.dot && Math.random() < 0.2) { g.slowF = Math.max(g.slowT > 0 ? g.slowF : 0, 0.25); g.slowT = Math.max(g.slowT || 0, 2); }
      if (Ka === 'fire1' && pa.l15 && !o.dot) { g.antiHealF = Math.max(g.antiHealT > 0 ? g.antiHealF : 0, 0.2); g.antiHealT = Math.max(g.antiHealT || 0, 3); if (g.dotT > 0 && g.dotBy === a && g.dotC === '#ffb070' && !g._c86bb) { g.dotD *= 1.4; g._c86bb = 1; } }
      if (Ka === 'fire2' && pa.l15 && a.hp < a.mhp * 0.4) healTo(a, dealt * 0.12);
      if (Ka === 'venom2' && !o.dot && info.ps0 > 0 && g.dotBy === a && g.poisStack < 4 && g.poisStack >= info.ps0) { g.poisStack++; }
      if (Ka === 'venom2' && pa.l15 && g.poisStack > 2) { g.slowF = Math.max(g.slowT > 0 ? g.slowF : 0, 0.25); g.slowT = Math.max(g.slowT || 0, 1); }
      if (Ka === 'venom3' && o.dot) healTo(a, dealt * 0.25);
      if (Ka === 'wind2' && pa.l15 && info.kb > 0 && typeof blocked === 'function') { var an = Math.atan2(g.y - a.y, g.x - a.x); if (blocked(g.x + Math.cos(an) * 26, g.y + Math.sin(an) * 26)) g.stun = Math.max(g.stun || 0, 0.6); }
    }
    if (pg && !o.dot) {
      if (Kg === 'iron1' && pg.l15 && g.hp < g.mhp * 0.4 && !(g._c86stT > 0)) { g.drF = Math.max(g.drT > 0 ? g.drF : 0, 0.5); g.drT = Math.max(g.drT || 0, 2.5); g._c86stT = 15; prTxt(g, 'กายศิลา', '#e8c48a'); }
      if (Kg === 'iron2') { if (info.rage0 != null && g.rage > info.rage0) addRage(g, (g.rage - info.rage0) * 0.25); if (o.melee && a && !a.dead) zap(g, a, dealt * (pg.l15 ? 0.14 : 0.08), 'refl'); }
      if (Kg === 'jade3' && Math.random() < 0.18 && !(g._c86shT > 0)) { shield(g, g.mhp * 0.12, 4); g._c86shT = 10; if (pg.l15) { g.dotT = 0; g.dotD = 0; } }
      if (Kg === 'phoenix2' && o.melee && a && !a.dead && Math.random() < (pg.l15 ? 0.55 : 0.18)) { zap(g, a, dealt * 0.4, 'refl'); var an2 = Math.atan2(a.y - g.y, a.x - g.x); a.kx = (a.kx || 0) + Math.cos(an2) * 160; a.ky = (a.ky || 0) + Math.sin(an2) * 160; if (pg.l15) { a.slowF = Math.max(a.slowT > 0 ? a.slowF : 0, 0.3); a.slowT = Math.max(a.slowT || 0, 2); } }
      if (Kg === 'wind1' && pg.l15 && info.stun > 0) { g.qi = Math.min(g.mqi, g.qi + 10); if (g.cd && g.cd.dash > 0) g.cd.dash = Math.max(0, g.cd.dash - 1); }
      if (Kg === 'venom3' && g.antiHealT > 0) g.antiHealF *= 0.5;
    }
    if (a && a._c86s2T > 0 && o.dotSet && g.dotT > 0 && !g._c86dx) { g.dotT *= 1.25; g._c86dx = 1; }
    if (a && a._c86s2T > 0 && o.slow && g.slowT > 0) g.slowT *= 1.25;
  }
  {
    var _hurt = hurt;
    var hurt06s = function (a, g, amt, kb, ang, stun, o) {
      if (!isOn() || !a || !g || g.dummy || g.dead) return _hurt.apply(this, arguments);
      o = o || {};
      if (!(onFor(a) || onFor(g)) && !(a._c86s2T > 0) && !(g._c86armT > 0)) return _hurt.call(this, a, g, amt, kb, ang, stun, o);
      var m = outMul(a, g, o) * inMul(g, a, o);
      var pa = pas(a); if (pa && pa.sc === 'wind' && pa.t === 2 && kb) kb *= 1.2;
      var hp0 = g.hp, bar0 = g.bar || 0, info = { rage0: g.rage, stun: stun || 0, kb: kb || 0, ps0: g.poisStack | 0 };
      if (g._c86dx && !(g.dotT > 0)) g._c86dx = 0; if (g._c86bb && !(g.dotT > 0)) g._c86bb = 0;
      var r = _hurt.call(this, a, g, amt * m, kb, ang, stun, o);
      try { var dealt = Math.max(0, hp0 - g.hp) + Math.max(0, bar0 - (g.bar || 0)); afterHit(a, g, o, dealt, info); } catch (e) {}
      return r;
    };
    /* [Claude 8.7] 08f's combat rules ([B2] [B3] [B6] [B8] [B11] [B19]) run in this same layer (was a 2nd wrapper in 08f) */
    hurt = m87site_hurt(hurt06s);
    var _kill = kill;
    kill = function (a, g) {
      if (onFor(g) && !g.dead) { var p = pas(g); if (p && p.sc === 'phoenix' && p.t === 3 && p.l15 && !(g._c86rvT > 0)) { g.hp = Math.round(g.mhp * 0.25); g._c86rvT = 90; prTxt(g, 'หงส์คืนชีพ', '#ffb3d9'); return; } }
      var poisoned = g && g.dotT > 0 && g.poisStack > 0, gx = g && g.x, gy = g && g.y;
      var r = _kill.apply(this, arguments);
      try {
        if (isOn() && a && a.isP && g && !g.isP && (g.rank === 'master' || (typeof isBoss6 === 'function' && isBoss6(g)))) { ST.bossKills++; saveSt(); }
        var p2 = pas(a);
        if (p2 && p2.sc === 'moon' && p2.t === 2 && p2.l15) { a.stealthT = Math.max(a.stealthT || 0, 2); a.qi = Math.min(a.mqi, a.qi + 25); }
        if (p2 && p2.sc === 'venom' && p2.t === 3 && p2.l15 && poisoned) foesIn(a, 130, gx, gy).forEach(function (h) { if (h !== a) { zap(a, h, 10 * pw(a, 'atk'), 'burst'); h.dotT = Math.max(h.dotT || 0, 3); h.dotD = Math.max(h.dotD || 0, 6); h.dotBy = a; h.poisStack = Math.max(1, h.poisStack | 0); } });
      } catch (e) {}
      return r;
    };
    if (typeof onPerfParry6 === 'function') { var _opp = onPerfParry6; onPerfParry6 = function (g, a) { var r = _opp.apply(this, arguments); var p = pas(g); if (p && p.sc === 'cloud' && p.t === 2) { g.qi = Math.min(g.mqi, g.qi + 12); g._c86nxT = 4; g._c86nxF = 0.12; if (p.l15 && a && !a.dead) zap(g, a, 12 * pw(g, 'atk'), 'wave'); } return r; }; }
    if (typeof perfectDodge6 === 'function') { var _pd = perfectDodge6; perfectDodge6 = function (g) { var r = _pd.apply(this, arguments); var p = pas(g); if (p && p.sc === 'phoenix' && p.t === 1 && p.l15) { g.qi = Math.min(g.mqi, g.qi + 20); g._c86nxT = 4; g._c86nxF = 0.2; } return r; }; }
    var _sw = switchSet;
    switchSet = function (f, i, force) {
      var s0 = f && f.set; var r = _sw.apply(this, arguments);
      if (onFor(f)) { project(f); var p = pas(f); if (p && p.sc === 'cloud' && p.t === 3 && f.set !== s0) { haste(f, 0.2, 3); f._c86qrT = 3; if (p.l15) { if (f.cd && f.cd.s1 > 0) f.cd.s1 = Math.max(0, f.cd.s1 - 2); f.critBufF = Math.max(f.critBufT > 0 ? f.critBufF : 0, 0.1); f.critBufT = Math.max(f.critBufT || 0, 3); } } }
      return r;
    };
    var _dc = doCast;
    doCast = function (f, c, I) {
      var k = c && c.k, on = onFor(f) || (isOn() && f && f.sl && (f.sl[k] | 0) >= 6), cd0 = (on && f.cd) ? f.cd[k] || 0 : 0;
      var r = _dc.apply(this, arguments);
      if (!on) return r;
      var cast = f.cd && f.cd[k] > cd0 + 0.05; if (!cast) return r;
      if (k === 'dash' && sl6(f, 'dash')) haste(f, 0.15, 1.5);
      if (k === 's2' && sl6(f, 's2')) f._c86s2T = 3;
      if (isUlt90(f, k) && sl6(f, k)) f._c86s3T = 3;
      var p = pas(f); if (!p) return r; var K = p.sc + p.t;
      if (k === 'dash') { f._c86blT = 1.5; if (K === 'wind3' && p.l15) { f._c86qgT = 2; foesIn(f, 90).forEach(function (g) { zap(f, g, 6 * pw(f, 'atk'), 'wind'); }); } }
      if (k !== 'dash' && k !== 'atk' && k !== 'feint') {
        if (K === 'jade1' && p.l15) healTo(f, f.mhp * 0.03);
        if (K === 'fire3') { f._c86st = Math.min(5, (f._c86st || 0) + 1); f._c86stT2 = 6; }
        if (K === 'iron3' && p.l15 && isUlt90(f, k)) foesIn(f, 150).forEach(function (g) { g._c86armT = 4; });
      }
      return r;
    };
    var _sf = stepF;
    var stepF06s = function (f, dt, I) {
      var r = _sf.apply(this, arguments);
      if (!f || !(dt > 0)) return r;
      ['_c86s2T', '_c86s3T', '_c86nxT', '_c86blT', '_c86shT', '_c86stT', '_c86ccT', '_c86rvT', '_c86armT', '_c86qrT', '_c86qgT', '_c86stT2', '_c86ringT'].forEach(function (x) { if (f[x] > 0) f[x] -= dt; });
      if (f._c86st && !(f._c86stT2 > 0)) f._c86st = 0;
      if (!onFor(f) || f.dead) return r;
      if (f._c86qrT > 0) f.qi = Math.min(f.mqi, f.qi + 3 * dt);
      var p = pas(f);
      if (p) {
        var K = p.sc + p.t;
        if (K === 'wind3') { if (f._c86qgT > 0) f.qg = f.mQg; else if (!f.qgRun && f.qg < f.mQg) f.qg = Math.min(f.mQg, f.qg + QG.regen * 0.4 * dt); }
        if (K === 'fire3' && p.l15 && f._c86st >= 5 && !(f._c86ringT > 0)) { f._c86ringT = 6; foesIn(f, 120).forEach(function (g) { zap(f, g, 10 * pw(f, 'atk'), 'ring'); }); try { fxs.push({ k: 'ring', x: f.x, y: f.y, life: .5, max: .5, c: '#ff9a5a', r: 120 }); } catch (e) {} }
      }
      if (f.isP && typeof state !== 'undefined' && state === 'play') tick(f, dt);
      return r;
    };
    /* [Claude 8.7] 08f's guard-cancel (F2) and F3 tick rules run in this same layer (was a 2nd wrapper in 08f) */
    stepF = m87site_stepF(stepF06s);
  }

  /* ---------------- stats / level / xp hooks (Section 0.7–0.9) ---------------- */
  {
    var _as = applyStats;
    applyStats = function (f) {
      if (!onFor(f)) return _as.apply(this, arguments);
      var L0 = f.L; f.L = effL(f);
      try { _as.apply(this, arguments); } finally { f.L = L0; }
      try { statPas(f); } catch (e) {}
    };
    var _gx = gainXp;
    gainXp = function (f, v) {
      if (!onFor(f)) return _gx.apply(this, arguments);
      v = +v || 0; if (!(v > 0)) return;
      if (typeof Z === 'object' && Z && Z.bonus === 'xp') v *= 1.2; else if (typeof ownsBonus === 'function' && ownsBonus(f, 'xp')) v *= 1.2;
      ST.pool += v * pace().poolMul;
    };
    var _so = setOpen;
    setOpen = function (f, i) { if (!onFor(f)) return _so.apply(this, arguments); var r = rec(f); return !!f.devAll || !!(r && r.sets[i] && r.sets[i].unl); };
    var _ss = setSchool;
    setSchool = function (f, key) {
      if (!isOn() || !f || !f.isP || f.lfPlay || f.lfGM || f.lfSet) return _ss.apply(this, arguments);
      var k = SCH[key] ? key : 'cloud'; if (!ST.by[k]) ST.by[k] = newRec();
      var r = ST.by[k]; f.L = maxEquiv(r);
      var out = _ss.apply(this, arguments);
      project(f); applyStats(f); if (f.hp > f.mhp) f.hp = f.mhp;
      return out;
    };
    if (typeof pickSchool === 'function') {
      var _pk = pickSchool;
      pickSchool = function (key) {
        if (!isOn() || !P) return _pk.apply(this, arguments);
        if (P.sc && P.sc !== key && !ST.by[P.sc]) ST.by[P.sc] = newRec();
        var out = _pk.apply(this, arguments);
        if (P.sc) { rec(P); project(P); applyStats(P); P.hp = Math.min(P.hp, P.mhp); saveSt(); try { applySchoolUi(); } catch (e) {} }
        return out;
      };
    }
    var _ld = load;
    load = function () {
      var out = _ld.apply(this, arguments);
      if (!isOn() || !P) return out;
      var had = loadSt();
      if (P.sc && !ST.by[P.sc]) {
        ST.by[P.sc] = (P.L > 1 || (P.sl && allL().some(function (k) { return (P.sl[k] | 0) > 1; }))) ? fromL(P.L, P.sl) : newRec();
        if (P.L >= SETUNLOCK[1] || P.L >= SETUNLOCK[2]) { /* sets kept open by fromL */ }
        saveSt();
      }
      if (P.sc) { project(P); }
      return out;
    };
    var _sv = save;
    save = function () { var out = _sv.apply(this, arguments); if (isOn() && P && P.sc) saveSt(); return out; };
    var _wr = wReset;
    wReset = function () { var out = _wr.apply(this, arguments); try { localStorage.removeItem(KEY86); } catch (e) {} ST = { v: 1, mode: ST.mode, pool: 0, by: {}, bossKills: 0 }; return out; };
    if (typeof devLv === 'function') {
      var _dl = devLv;
      devLv = function (d) {
        if (!onFor(P)) return _dl.apply(this, arguments);
        var L = d === MAXL ? MAXL : Math.max(1, Math.min(MAXL, P.L + d));
        ST.by[P.sc] = fromL(L, P.sl); if (!setOpen(P, P.set | 0)) switchSet(P, 0, true);
        afterChange(P); P.hp = P.mhp; P.qi = P.mqi; saveSt();
      };
    }
    if (typeof parseBuild6 === 'function') {
      var _pb = parseBuild6;
      parseBuild6 = function (code) {
        var r = _pb.apply(this, arguments);
        if (!isOn() || !r || !r.b) return r;
        try { var m = /^YTP6-([A-Za-z0-9_-]+)-/.exec(String(code || '').trim().replace(/\s+/g, '')); var o = JSON.parse(b64d6(m[1])); r.b.sl = String(o.sl || '').replace(/[^0-6]/g, '').padEnd(5, '1').slice(0, 5); } catch (e) {}
        return r;
      };
    }
    if (typeof shadowMake6 === 'function') {
      var _sm = shadowMake6;
      shadowMake6 = function (b) { var m = _sm.apply(this, arguments); if (isOn() && m && b && b.sl) { var ch = false; SLOTS.forEach(function (k, i) { if ((+b.sl[i]) === 6) { m.sl[k] = 6; ch = true; } }); } return m; };
    }
  }

  /* ---------------- HUD (Section 0.10) ---------------- */
  {
    var _uh = updHud, hudK = '';
    updHud = function () {
      var out = _uh.apply(this, arguments);
      if (!onFor(P)) return out;
      try {
        var r = rec(P), I = trInfo(r);
        if (hud.xpb) hud.xpb.style.width = (I ? (I.lv >= I.cap ? 100 : Math.min(100, I.xp / I.cost * 100)) : 100) + '%';
        var s = TIER_N[r.act] + ' Lv.' + r.ng[r.act].lv + ' · ระดับ ' + P.L + (I ? ' · ฝึก ' + I.name + (I.lv >= I.cap ? ' (เต็ม)' : '') : '');
        if (s !== hudK && hud.realm) { hudK = s; hud.realm.textContent = s; }
      } catch (e) {}
      return out;
    };
  }

  /* ---------------- skills page (Section 0.10) ---------------- */
  function btn(t, fn, dis, cls) { var b = document.createElement('button'); b.type = 'button'; b.textContent = t; if (cls) b.className = cls; b.disabled = !!dis; b.addEventListener('click', function (e) { e.stopPropagation(); if (fn() !== false) { try { sfx('pick'); } catch (x) {} } renderSkills(); }); return b; }
  function el(tag, cls, txt) { var d = document.createElement(tag); if (cls) d.className = cls; if (txt != null) d.textContent = txt; return d; }
  var PAS_TXT = {
    cloud: [['เมฆาแรกก่อ', 'ท่าที่ 3 ของโจมตีปกติคืนปราณ ลดคูลดาวน์', '+ลดคูลดาวน์มากขึ้น และโล่เมฆ 8% HP ทุก 12 วิ'], ['เมฆาหมุนเวียน', 'ปัดป้องสำเร็จได้ปราณ +12 ท่าถัดไป +12%', '+ปัดป้องสมบูรณ์ปล่อยคลื่นสวนกลับ'], ['เมฆาสวรรค์ไร้รูป', 'สลับชุดวิชา: เร็วขึ้น 20% 3 วิ และฟื้นปราณ', '+ลดคูลดาวน์ท่าที่ 1 สองวิ และคริ +10%']],
    iron: [['กายศิลาแรกแข็ง', 'รับความเสียหายลดลง (ระบบเดิม)', '+ลดเพิ่ม และ HP<40% เกราะหิน 2.5 วิ'], ['ปราณภูผาตระหง่าน', 'โดนตีได้โทสะ +25% และสะท้อนระยะประชิด 8%', '+สะท้อน 14%'], ['ภูผาอมตะค้ำฟ้า', 'HP สูงสุด +14% ต้านล้ม 1 ครั้ง/15 วิ', '+ต้านควบคุมทุก 10 วิ ท่าไม้ตายลดเกราะศัตรู 15%']],
    moon: [['เงาจันทร์สลัว', 'คริติคอลสูง (ระบบเดิม)', '+คริ +7% และแทงหลัง +15%'], ['จันทร์เสี้ยวซ่อนคม', 'ตีแรกจากการซ่อนตัวหรือพุ่ง +35%', '+สังหารแล้วซ่อนตัว 2 วิ ปราณ +25'], ['เงาไร้ร่องรอย', 'เร็ว +10% ความแรงคริ +25%', '+ความแรงคริ +40%']],
    jade: [['สายธารแรกไหล', 'ฟื้นปราณเร็ว (ระบบเดิม)', '+ฟื้นปราณเพิ่ม และทุกสกิลฟื้น HP 3%'], ['ทะเลสาบหยกใส', 'ตีโดน 20% ทำให้ช้าลง 25%', '+แรงขึ้น 18% กับเป้าที่ช้าหรือแข็ง'], ['มหาสมุทรสงบ', 'โดนตี 18% ได้โล่ 12% HP (ทุก 10 วิ)', '+โล่ล้างพิษและไฟ']],
    fire: [['ประกายเพลิงพยัคฆ์', 'ติดไฟเมื่อตี (ระบบเดิม)', '+ไฟแรงขึ้น 40% ศัตรูฟื้น HP ลดลง 20%'], ['เพลิงโหมโทสะ', 'HP หายทุก 10% แรงขึ้น 3.5%', '+5% ต่อ 10% และดูดเลือด 12% เมื่อ HP<40%'], ['เพลิงพยัคฆ์ไร้ดับ', 'ใช้สกิลได้ +4% ซ้อนได้ 5', '+ครบ 5 ชั้นปล่อยวงไฟทุก 6 วิ']],
    phoenix: [['ปีกหงส์ร่อนลม', 'คล่องตัว (ระบบเดิม)', '+หลบสมบูรณ์ได้ปราณ +20 ท่าถัดไป +20%'], ['หงส์ชาดสะท้อน', 'โดนตีประชิด 18% สะท้อน 40% และผลัก', '+โอกาส 55% และทำให้ช้า 2 วิ'], ['หงส์อมตะทะยานฟ้า', 'เป้าไกลกว่า 120 แรงขึ้น 14%', '+22% และคืนชีพ 25% HP (ทุก 90 วิ)']],
    wind: [['ลมเอื่อยพัดผ่าน', 'โดนมึนแล้ววิ่งเร็ว (ระบบเดิม)', '+ได้ปราณ +10 ลดคูลดาวน์พุ่ง 1 วิ'], ['วายุหมุนทลายแนว', 'แรงผลักดึง +20%', '+ผลักชนกำแพงมึน 0.6 วิ'], ['วายุไร้พรมแดน', 'ฟื้นวิชาตัวเบา +40% พลังปัดป้อง +20', '+พุ่งแล้วตัวเบาฟรี 2 วิ และคลื่นลม']],
    venom: [['หยดพิษซึมผิว', 'ติดพิษเมื่อตี (ระบบเดิม)', '+แรงขึ้น 14% กับเป้าที่ติดพิษ'], ['พิษกัดกระดูก', 'พิษซ้อนเพิ่ม 1 ชั้น ศัตรูป้องกันลด 10%', '+พิษเกิน 2 ชั้นทำให้ช้า 25%'], ['ร้อยพิษไม่ระคาย', 'ดูดเลือด 25% จากพิษ ต้านพิษ 50%', '+สังหารเป้าติดพิษ พิษระเบิด 130']]
  };
  function ngCards(host) {
    var r = rec(P); if (!r || !host) return;
    var old = host.querySelector('.c86ng'); if (old) old.remove();
    var box = el('div', 'c86ng'); box.style.cssText = 'display:grid;gap:8px;margin:0 0 10px';
    var tr = trInfo(r);
    box.append(el('div', 'c86pool', 'พลังฝึก ' + Math.floor(ST.pool) + ' · โหมด ' + pace().n + ' · ระดับเทียบเท่า ' + P.L + (tr ? ' · กำลังฝึก ' + tr.name : '')));
    for (var t = 1; t <= 3; t++) (function (t) {
      var n = r.ng[t], c = el('div', 'c86card'); c.style.cssText = 'border:1px solid var(--line,#466);border-radius:10px;padding:8px;' + (r.act === t ? 'box-shadow:0 0 0 2px var(--gold,#dfbe78) inset' : '');
      var T = (PAS_TXT[P.sc] || PAS_TXT.cloud)[t - 1];
      c.append(el('b', null, TIER_N[t] + ' · ' + T[0] + (n.unl ? ' Lv.' + n.lv + '/' + n.cap : ' (ยังไม่ปลด)')));
      c.append(el('div', 'c86d', n.unl ? 'พลัง ' + neigongPower(t, n.lv).toFixed(1) + ' · เทียบระดับ ' + equivLevel(t, n.lv) + ' · แต้ม ' + Math.floor(n.xp) + '/' + ngCost(t, n.lv) : (t === 2 ? 'ฝึกปราณขั้นต้นถึง Lv.10 เพื่อปลด' : 'ฝึกปราณขั้นกลางถึง Lv.10 เพื่อปลด')));
      c.append(el('div', 'c86d', 'ติดตัว: ' + T[1])); c.append(el('div', 'c86d', 'Lv.15: ' + T[2]));
      if (n.unl) {
        var row = el('div'); row.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;margin-top:4px';
        row.append(btn(r.act === t ? 'สวมอยู่' : 'สวมปราณนี้', function () { return wear(t); }, r.act === t));
        var isTr = r.tr && r.tr.t === 'ng' && r.tr.tier === t;
        row.append(btn(isTr ? 'กำลังฝึก' : 'เลือกฝึก (1 ช่อง)', function () { return train({ t: 'ng', tier: t }); }, isTr || n.lv >= n.cap));
        var u = ngUnlockInfo(t);
        if (u) {
          row.append(btn('ปลด Lv.' + u.next + ': ' + u.label, function () { return unlockNg(t, 'cond'); }, !u.met && !P.devNoCd));
          if (u.silver) row.append(btn('หรือจ่าย ' + u.silver + ' ตำลึง', function () { return unlockNg(t, 'silver'); }, silver() < u.silver && !P.devNoCd));
        }
        c.append(row);
      }
      box.append(c);
    })(t);
    host.prepend(box);
  }
  function skRows(root) {
    var r = rec(P); if (!r || !root) return;
    allL().forEach(function (k) {
      var row = root.querySelector('[data-sk72="slot-' + k + '"]') || (k === 'feint' ? root.querySelector('[data-sk72="feint"]') : null);
      if (!row) return;
      row.querySelectorAll('button.up').forEach(function (b) { b.style.display = 'none'; });
      var o = row.querySelector('.c86sk'); if (o) o.remove();
      var set = SH.indexOf(k) >= 0 ? -1 : (P.set | 0), h = set < 0 ? r.sh : r.sets[set]; if (!h || (set >= 0 && !h.unl)) return;
      var box = el('div', 'c86sk'); box.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:4px';
      var lv = h.sl[k], cap = h.cap[k];
      box.append(el('span', 'c86d', 'Lv.' + lv + '/' + cap + ' · แต้ม ' + Math.floor(h.xp[k]) + '/' + skCost(set < 0 ? 1 : set + 1, lv) + (lv >= 6 ? ' · โบนัส Lv.6' : '')));
      var isTr = r.tr && r.tr.t === 'sk' && r.tr.k === k && r.tr.set === set;
      box.append(btn(isTr ? 'กำลังฝึก' : 'เลือกฝึกท่านี้', function () { return train({ t: 'sk', set: set, k: k }); }, isTr || lv >= cap));
      var u = skUnlockInfo(set, k);
      if (u) {
        box.append(btn('ปลดขั้น ' + u.next + ' (' + u.silver + ' ตำลึง)', function () { return unlockSk(set, k, 'silver'); }, silver() < u.silver && !P.devNoCd));
        if (u.frag) box.append(btn('ใช้เศษคัมภีร์ 1', function () { return unlockSk(set, k, 'frag'); }, !(typeof W3 === 'object' && W3.frag >= 1) && !P.devNoCd));
      }
      row.append(box);
    });
  }
  {
    var _rs = renderSkills;
    renderSkills = function () {
      var out = _rs.apply(this, arguments);
      if (!onFor(P)) return out;
      try {
        var p2 = document.getElementById('skpPane2'), p1 = document.getElementById('skpPane1'), skl = document.getElementById('skl');
        ngCards(p2 || skl); skRows(p1 || skl);
        var r = rec(P), I = trInfo(r), e1 = document.getElementById('skPts'), e2 = document.getElementById('skRealm'), e3 = document.getElementById('skXp');
        if (e1) e1.textContent = 'พลังฝึก ' + Math.floor(ST.pool);
        if (e2) e2.textContent = TIER_N[r.act] + ' Lv.' + r.ng[r.act].lv + ' · ระดับ ' + P.L;
        if (e3) e3.style.width = (I ? (I.lv >= I.cap ? 100 : Math.min(100, I.xp / I.cost * 100)) : 100) + '%';
      } catch (e) {}
      return out;
    };
  }

  /* ---------------- Dev panel (spec 6.1) ---------------- */
  {
    var _rd = renderDev;
    renderDev = function () {
      var out = _rd.apply(this, arguments);
      if (!isOn() || !P || !P.sc) return out;
      try {
        var body = document.getElementById('devBody'); if (!body) return out;
        var g = dvSec(body, 'ระบบฝึกปราณ & วิชาสำนัก (v8.6)', 'ความเร็วฝึก: ' + pace().n + ' · พลังฝึก ' + Math.floor(ST.pool));
        Object.keys(PACE_PROFILES).forEach(function (m) { dvBt(g, PACE_PROFILES[m].n, ST.mode === m, function () { setMode(m); }); });
        dvBt(g, 'พลังฝึก +50,000', false, function () { ST.pool += 50000; saveSt(); });
        dvBt(g, 'ปลดเพดานปราณ 15 / วิชา 6', false, function () { devCaps(); });
        dvBt(g, 'ข้ามไปปราณขั้นกลาง Lv.1', false, function () { devTier(2); });
        dvBt(g, 'ข้ามไปปราณขั้นสูง Lv.1', false, function () { devTier(3); });
        dvBt(g, 'ปราณทุกขั้น Lv.15 วิชา Lv.6', false, function () { devMax(); });
      } catch (e) {}
      return out;
    };
  }
  function devCaps() { var r = rec(P); for (var t = 1; t <= 3; t++) r.ng[t].cap = 15; r.sets.forEach(function (s) { actL().forEach(function (k) { s.cap[k] = 6; }); }); SH.forEach(function (k) { r.sh.cap[k] = 6; }); saveSt(); }
  function devTier(t) { var r = rec(P); for (var i = 1; i < t; i++) { r.ng[i].lv = Math.max(10, r.ng[i].lv); r.ng[i].xp = 0; } if (!r.ng[t].unl) unlockTier(P, r, t); r.act = t; afterChange(P); saveSt(); }
  function devMax() { var r = rec(P); devCaps(); for (var t = 1; t <= 3; t++) { r.ng[t].unl = true; r.ng[t].lv = 15; r.ng[t].xp = 0; r.sets[t - 1].unl = true; } r.sets.forEach(function (s) { actL().forEach(function (k) { s.sl[k] = 6; }); }); SH.forEach(function (k) { r.sh.sl[k] = 6; }); r.act = 3; afterChange(P); saveSt(); }

  /* ---------------- save key registration ---------------- */
  try { if (typeof P66_CORE === 'object' && P66_CORE && Array.isArray(P66_CORE.saveKeys) && P66_CORE.saveKeys.indexOf(KEY86) < 0) P66_CORE.saveKeys.push(KEY86); } catch (e) {}

  window.CULT86 = {
    KEY: KEY86, PACE_PROFILES: PACE_PROFILES,
    isOn: isOn, setEnabled: function (v) { enabled = !!v; }, onFor: onFor,
    neigongPower: neigongPower, equivLevel: equivLevel, effL: effL, effLOf: effLOf, ngCost: ngCost, skCost: skCost,
    state: function () { return ST; }, rec: rec, project: project, fromL: fromL,
    mode: function () { return ST.mode; }, setMode: setMode, pace: pace, rate: function () { return P ? rateNow(P) : 0; },
    tick: tick, addPts: function (n) { var r = rec(P); if (r) addPts(P, r, n); }, train: train, trInfo: function () { return trInfo(rec(P)); },
    wear: wear, unlockNg: unlockNg, unlockSk: unlockSk, ngUnlockInfo: ngUnlockInfo, skUnlockInfo: skUnlockInfo,
    save: saveSt, load: loadSt, pas: pas, devCaps: devCaps, devTier: devTier, devMax: devMax
  };
})();

/* ==== [Claude 8.7] BEGIN 08f-merge (code that lived in 08f up to v8.6.16; installed by 08f in the old order) ==== */
/* [F2]+[F3] stepF: guard-cancel and neigong tick — was a separate wrapper in 08f; now installed once here (no extra layer). */
function m87site_stepF(inner) {
 'use strict';
 var K = U86K;
 var isOn = K.isOn;
 var activeNgPas86 = K.lazy('activeNgPas86'), canCastOutOfGuard86 = K.lazy('canCastOutOfGuard86'), runWithoutAutoTierUnlock86 = K.lazy('runWithoutAutoTierUnlock86');
 var _sf86m = inner;
 return function (f, dt, I) {
 if (isOn() && f && f.isP && I) {
 var self = this;
 var prevAtkT = f.atkT || 0;
 var wantParry = !!I.parry;
 var canActNow = !f.dead && (f.stun || 0) <= 0 && (f.kdT || 0) <= 0 && (f.airCcT || 0) <= 0 &&
 (f.vaultT || 0) <= 0 && (f.airT || 0) <= 0 && (f.dashT || 0) <= 0 &&
 (f.atkT || 0) <= 0 && (f.spinT || 0) <= 0 && (f.castT || 0) <= 0 && !f.pend;
 var wantCastOut = !!(wantParry && canActNow && I.cast && canCastOutOfGuard86(f, I.cast));
 var wantAtkOut = !!(wantParry && canActNow && !wantCastOut && I.atk);

 if (!wantParry) f._gcDrop86 = false;

 var origParry = I.parry, origQg = I.qg;
 var wasParryBefore = !!f.parry;
 if (wantAtkOut || wantCastOut) {
 I.parry = false;
 I.qg = false;
 f._gcDrop86 = true;
 if (I.pdir != null) f.fa = I.pdir;
 }

 var res;
 try {
 res = runWithoutAutoTierUnlock86(function () { return _sf86m.call(self, f, dt, I); }, false);
 } finally {
 I.parry = origParry;
 I.qg = origQg;
 }

 /* Only consume the fast-tap buffer once a NEW swing/cast actually started (preserves buffering mid-swing!) */
 if (K.gcAtkTap86 && ((f.atkT > 0 && prevAtkT <= 0) || wantAtkOut || wantCastOut || f.dead)) {
 K.gcAtkTap86 = false;
 }
 /* Auto-resumed guard after guard-cancel attack: keep normal 75% guard & parryProc without free Perfect Parry spam */
 if (wantParry && !wantAtkOut && !wantCastOut && f._gcDrop86 && f.parry && !wasParryBefore) {
 if (typeof gt === 'number') f.parryStartT = Math.min(f.parryStartT || gt, gt - 0.25);
 f._gcDrop86 = false;
 }

 /* [F3] Neutralize 04 legacy cooldown passives & apply exact worn-tier tick effects */
 try {
 var pNg = activeNgPas86(f);
 if (pNg && !f.dead && dt > 0) {
 var nowG = (typeof gt === 'number') ? gt : 0;
 if ((f.prCd || 0) < nowG + 30) f.prCd = nowG + 60;
 if ((f.prCd2 || 0) < nowG + 30) f.prCd2 = nowG + 60;
 if (f._ng86WindNextT > 0) f._ng86WindNextT -= dt;
 if (f._ng86CloudQrT > 0) {
 f._ng86CloudQrT -= dt;
 f.qi = Math.min(f.mqi, f.qi + 2 * dt);
 }
 if (pNg.sc === 'jade') {
 var safeNow = (typeof inSafe === 'function' && inSafe(f.x, f.y));
 var baseR = (f.qiRM || 1) * (f.med ? 16 : safeNow ? 12 : 5) * ((typeof ngOf === 'function' && ngOf(f) === 'taiji') ? 1.25 : 1);
 var t04 = (typeof tier === 'function') ? tier(f.L || 1) : 0;
 var mult04 = 1.4 + t04 * 0.1;
 var wantMult = (pNg.t === 1) ? (pNg.l15 ? (1.75 / 1.15) : 1.50) : 1.0;
 var diffQi = baseR * (wantMult - mult04) * dt;
 if (Math.abs(diffQi) > 1e-5) f.qi = Math.max(0, Math.min(f.mqi, f.qi + diffQi));
 }
 if (pNg.sc === 'wind' && pNg.t === 3 && !f.qgRun && f.qg < (f.mQg || 100) && typeof QG === 'object' && QG) {
 f.qg = Math.min(f.mQg || 100, f.qg + QG.regen * 0.05 * dt); // +0.40 from 06s -> total +45%
 }
 }
 } catch (e) {}
 return res;
 }
 return _sf86m.apply(this, arguments);
 };
}

/* [B2][B3][B6][B8][B11][B19] hurt: PK/guard/Luofeng damage rules — was a separate wrapper in 08f; now installed once here (no extra layer). */
function m87site_hurt(inner) {
 'use strict';
 var K = U86K;
 var isOn = K.isOn, isWarNow = K.isWarNow;
 var activeNgPas86 = K.lazy('activeNgPas86'), isCaravanFoe = K.lazy('isCaravanFoe'), isLfPlayer = K.lazy('isLfPlayer'), shouldBypassSectNoFF = K.lazy('shouldBypassSectNoFF');
 var withSectNoFFOff = K.lazy('withSectNoFFOff');
 var _hu86 = inner;
 return function (a, g, amt, kb, ang, stun, o) {
 if (!isOn()) return _hu86.call(this, a, g, amt, kb, ang, stun, o);
 o = o || {};

 /* [B3] Never allow Free PK to turn player Pink when hitting own Party/Ally! */
 if (a && a.isP && g && g !== a && (g.party || g.dgAlly) && !isWarNow()) return;

 /* [B8] Block false Imperial Palace guard aggro when hit is cancelled by Peace Mode or Ally protection */
 if (a && a.isP && g && g !== a && !g.dummy && typeof ZID === 'string' && ZID === 'imperial_palace') {
 var pkMode = (typeof PK84 === 'object' && PK84 && PK84.state) ? PK84.state.pkMode : 'sect';
 if (!isWarNow() && !g.pkOutlaw && !isCaravanFoe(g)) {
 var alreadyHostile = (typeof hostile === 'function' && hostile(g, a));
 if (pkMode === 'peace' && !alreadyHostile) return;
 if (pkMode !== 'free' && typeof isAlly === 'function' && isAlly(a, g)) return;
 }
 }

 /* [B6] Fix 06n strict-mode `arguments` detachment: actually apply Luo Feng GM Cosmic Law dmg/DR/CC-immunity! */
 if (typeof LUOFENG83 === 'object' && LUOFENG83 && LUOFENG83.isOn && LUOFENG83.isOn() && typeof LUOFENG83.lawOf === 'function') {
 if (isLfPlayer(a) && g && g !== a && !o.dot && !o.lf86Done) {
 var lwA = LUOFENG83.lawOf(a);
 if (lwA) amt *= (1.35 + (lwA.armorPen || 0.2));
 o = Object.assign({}, o, { lf86Done: 1 });
 }
 if (isLfPlayer(g) && a && a !== g && !o.lf86Def) {
 var lwG = LUOFENG83.lawOf(g);
 if (lwG) {
 amt *= Math.max(0.15, 1 - (lwG.dr || 0.35));
 if (lwG.ccImmune || lwG.permGold) { stun = 0; kb = 0; }
 }
 o = Object.assign({}, o, { lf86Def: 1 });
 }
 }

 /* [F3] Unified 24-Neigong Combat Rules (Neutralize 04 legacy + apply exact worn-tier effects) */
 var pa86 = activeNgPas86(a);
 var pg86 = activeNgPas86(g);
 var moonCritOff = 0;
 var dotT0 = (g && !g.dummy) ? (g.dotT || 0) : 0;
 var dotC0 = (g && !g.dummy) ? g.dotC : null;
 var bar0 = (g && !g.dummy) ? (g.bar || 0) : 0;
 var hp0_86 = (g && !g.dummy) ? g.hp : 0;
 var rage0_86 = (g && !g.dummy) ? (g.rage || 0) : 0;
 var gQi0_86 = (g && !g.dummy) ? (g.qi || 0) : 0;
 var gDash0_86 = (g && !g.dummy && g.cd) ? (g.cd.dash || 0) : 0;
 var gAhF0_86 = (g && !g.dummy) ? (g.antiHealF || 0) : 0;
 var gAhT0_86 = (g && !g.dummy) ? (g.antiHealT || 0) : 0;
 var aRage0_86 = (a && !a.dummy) ? (a.rage || 0) : 0;
 var ta86 = (a && typeof tier === 'function') ? tier(a.L || 1) : 0;
 var tg86 = (g && typeof tier === 'function') ? tier(g.L || 1) : 0;

 if (pa86 && g && g !== a && !g.dummy && !o.c86) {
 /* Cancel 04 legacy multipliers on player */
 if (pa86.sc === 'fire' && !o.dot) {
 var missA = Math.floor((1 - a.hp / Math.max(1, a.mhp)) * 10);
 var f04 = 1 + missA * (0.03 + ta86 * 0.005);
 if (f04 > 0) amt /= f04;
 }
 if (pa86.sc === 'venom' && g.dotT > 0 && !o.dot) {
 amt /= (1.1 + ta86 * 0.02);
 }
 if (pa86.sc === 'moon' && !o.dot) {
 moonCritOff = 0.10 + ta86 * 0.03;
 a.gCrit = (a.gCrit || 0) - moonCritOff;
 }

 /* Apply worn-tier attacker bonuses (calibrated cleanly with 06s) */
 if (!o.dot) {
 var Ka = pa86.sc + pa86.t;
 if (Ka === 'moon1' && typeof angDiff === 'function' && Math.abs(angDiff(g.fa || 0, Math.atan2(g.y - a.y, g.x - a.x))) < 1.0) {
 amt *= pa86.l15 ? (1.24 / 1.15) : 1.14;
 if (pa86.l15) { g.slowF = Math.max(g.slowT > 0 ? g.slowF : 0, 0.20); g.slowT = Math.max(g.slowT || 0, 1.5); }
 } else if (Ka === 'moon2' && (a.stealthT > 0 || a._c86blT > 0 || a.amb > 0)) {
 /* [B47] 04 unstealth() clears stealthT->0 and sets a.amb=1 before hurt() runs; handle both cases cleanly */
 var s06Trig = (a.stealthT > 0 || a._c86blT > 0);
 if (pa86.l15) {
 a.critT = Math.max(a.critT || 0, 0.2);
 amt *= s06Trig ? (1.45 / 1.35) : 1.45;
 } else if (!s06Trig) {
 amt *= 1.35;
 }
 } else if (Ka === 'moon3' && g.mhp > 0 && g.hp < g.mhp * 0.40) {
 amt *= 1.15;
 } else if (Ka === 'jade2' && (g.slowT > 0 || g.frzT > 0)) {
 amt *= pa86.l15 ? (1.22 / 1.18) : 1.12;
 } else if (Ka === 'fire2') {
 var m10 = Math.floor((1 - a.hp / Math.max(1, a.mhp)) * 10);
 var curM = 1 + m10 * (pa86.l15 ? 0.05 : 0.035);
 var wantM = 1 + m10 * (pa86.l15 ? 0.055 : 0.04);
 if (curM > 0) amt *= (wantM / curM);
 } else if (Ka === 'fire3' && (a._c86st || 0) > 0) {
 var stF = a._c86st || 0;
 amt *= (1 + 0.05 * stF) / (1 + 0.04 * stF);
 } else if (Ka === 'phoenix3') {
 var distP = Math.hypot(g.x - a.x, g.y - a.y);
 if (distP > 110 && distP <= 120) amt *= pa86.l15 ? 1.25 : 1.16;
 else if (distP > 120) amt *= pa86.l15 ? (1.25 / 1.22) : (1.16 / 1.14);
 } else if (Ka === 'wind1' && pa86.l15 && a._ng86WindNextT > 0) {
 amt *= 1.12; a._ng86WindNextT = 0;
 } else if (Ka === 'wind2' && kb > 0) {
 kb *= pa86.l15 ? (1.35 / 1.20) : (1.25 / 1.20);
 } else if (Ka === 'venom1' && g.dotT > 0) {
 /* [B48] 06s venom1 Lv.15 only applies 1.14 when poisStack > 0 */
 var v1Has06 = pa86.l15 && (g.poisStack | 0) > 0;
 amt *= pa86.l15 ? (v1Has06 ? (1.22 / 1.14) : 1.22) : 1.14;
 } else if (Ka === 'venom2') {
 /* [B48] 06s venom2 applies 1.10 unconditionally; cancel on unpoisoned foes so bonus only hits poisoned targets (+12%) */
 amt *= (g.dotT > 0) ? (1.12 / 1.10) : (1 / 1.10);
 }
 }
 }

 if (pg86 && a && a !== g && !g.dummy) {
 /* Cancel 04 legacy Iron DR on all Iron tiers, then apply exact Iron Tier 1 DR */
 if (pg86.sc === 'iron') {
 var iron04 = Math.max(0.25, 1 - (0.10 + tg86 * 0.03));
 amt /= iron04;
 if (pg86.t === 1) amt *= pg86.l15 ? (0.80 / 0.96) : 0.86;
 }
 if (pg86.sc === 'jade' && pg86.t === 3 && kb > 0) kb *= 0.75;
 }

 var self = this;
 var runHurt = function () {
 if (a && a.isP && isCaravanFoe(g) && !g.raider) {
 g.raider = true;
 try { return _hu86.call(self, a, g, amt, kb, ang, stun, o); }
 finally { g.raider = false; }
 }
 return _hu86.call(self, a, g, amt, kb, ang, stun, o);
 };

 var hRes;
 try {
 /* [B19] Bypass SECT_NOFF for Outlaws, Hostile Law Guards & Free PK same-sect combat! */
 if (shouldBypassSectNoFF(a, g)) hRes = withSectNoFFOff(runHurt);
 else hRes = runHurt();
 } finally {
 if (moonCritOff && a) a.gCrit = (a.gCrit || 0) + moonCritOff;
 }

 /* Post-hit [F3] worn-tier procs & legacy dot revert */
 try {
 if (g && !g.dummy && a && a !== g && !o.c86) {
 var dealt86 = Math.max(0, hp0_86 - g.hp) + Math.max(0, bar0 - (g.bar || 0));
 var nowG2 = (typeof gt === 'number') ? gt : 0;

 if (pa86) {
 /* Revert 04 random burn/poison when wearing Tier 2 or Tier 3 */
 if (pa86.sc === 'fire' && pa86.t !== 1 && !o.dotSet && dotT0 <= 0 && g.dotT > 0 && g.dotC === '#ffb070' && g.dotBy === a) {
 g.dotT = 0; g.dotD = 0; g.dotC = dotC0;
 }
 if (pa86.sc === 'venom' && pa86.t !== 1 && !o.dotSet && dotT0 <= 0 && g.dotT > 0 && !g.dotC && g.dotBy === a) {
 g.dotT = 0; g.dotD = 0;
 }

 if (dealt86 > 0 && !g.dead) {
 var Ka2 = pa86.sc + pa86.t;
 if (Ka2 === 'fire1' && o.melee && !o.dot) {
 if (Math.random() < (pa86.l15 ? 0.42 : 0.28)) {
 g.dotT = Math.max(g.dotT || 0, 3);
 g.dotD = Math.max(g.dotD || 0, (6 + ta86 * 1.5) * (pa86.l15 ? 1.45 : 1));
 g.dotBy = a; g.dotC = '#ffb070';
 if (pa86.l15) g._c86bb = 1; /* [B32] prevent 06s double-multiplying dotD *= 1.4 */
 }
 if (g.dotT > 0 && g.dotC === '#ffb070') {
 g.antiHealF = Math.max(g.antiHealT > 0 ? g.antiHealF : 0, pa86.l15 ? 0.35 : 0.25);
 g.antiHealT = Math.max(g.antiHealT || 0, 3);
 }
 } else if (Ka2 === 'fire2' && !o.dot) {
 if (a.rage > aRage0_86 && typeof addRage === 'function') addRage(a, (a.rage - aRage0_86) * 0.20);
 if (pa86.l15 && a.hp < a.mhp * 0.45 && typeof healTo === 'function') {
 var extraLs = a.hp < a.mhp * 0.40 ? 0.02 : 0.14;
 healTo(a, dealt86 * extraLs, false);
 }
 } else if (Ka2 === 'jade2' && !o.dot) {
 if (Math.random() < (pa86.l15 ? 0.19 : 0.06)) {
 g.slowF = Math.max(g.slowT > 0 ? g.slowF : 0, 0.28);
 g.slowT = Math.max(g.slowT || 0, 2);
 }
 if (pa86.l15 && (g.slowT > 0 || g.frzT > 0)) g.qi = Math.max(0, (g.qi || 0) - 6);
 } else if (Ka2 === 'moon3' && pa86.l15 && !o.dot && dealt86 > amt * 1.35) {
 a.qi = Math.min(a.mqi, a.qi + 8);
 a.hasteF = Math.max(a.hasteT > 0 ? (a.hasteF || 0) : 0, 0.12);
 a.hasteT = Math.max(a.hasteT || 0, 1.5);
 } else if (Ka2 === 'wind1' && ((stun || 0) > 0 || (o.cc && o.cc.kd)) && nowG2 > (a._ng86Cd1 || 0)) {
 a._ng86Cd1 = nowG2 + 2.5;
 a.hasteF = Math.max(a.hasteT > 0 ? (a.hasteF || 0) : 0, 0.25);
 a.hasteT = Math.max(a.hasteT || 0, 2.5);
 a.qi = Math.min(a.mqi, a.qi + (pa86.l15 ? 14 : 8));
 if (pa86.l15) {
 if (a.cd && a.cd.dash > 0) a.cd.dash = Math.max(0, a.cd.dash - 1.2);
 a._ng86WindNextT = 4;
 }
 if (typeof prTxt === 'function') prTxt(a, 'วายุพัดผ่าน', '#e9d36b');
 } else if (Ka2 === 'wind2' && kb > 0 && !o.dot) {
 g.slowF = Math.max(g.slowT > 0 ? g.slowF : 0, 0.20);
 g.slowT = Math.max(g.slowT || 0, 1.5);
 if (pa86.l15 && typeof blocked === 'function') {
 var anW = Math.atan2(g.y - a.y, g.x - a.x);
 if (blocked(g.x + Math.cos(anW) * 26, g.y + Math.sin(anW) * 26, 14)) {
 g.stun = Math.max(g.stun || 0, 0.8);
 hurt(a, g, Math.round(amt * 0.25), 0, anW, 0, { c86: 'wall' });
 }
 }
 } else if (Ka2 === 'venom1' && !o.dot) {
 if (Math.random() < (pa86.l15 ? 0.42 : 0.28)) {
 g.dotT = Math.max(g.dotT || 0, pa86.l15 ? 4 : 3);
 g.dotD = Math.max(g.dotD || 0, 5 + ta86 * 1.2);
 g.dotBy = a; g.dotC = null;
 g.poisStack = Math.max(1, g.poisStack | 0);
 }
 } else if (Ka2 === 'venom2' && pa86.l15 && (g.poisStack | 0) >= 2) {
 g.slowF = Math.max(g.slowT > 0 ? g.slowF : 0, 0.28);
 g.slowT = Math.max(g.slowT || 0, 1.5);
 g.antiHealF = Math.max(g.antiHealT > 0 ? g.antiHealF : 0, 0.25);
 g.antiHealT = Math.max(g.antiHealT || 0, 2);
 } else if (Ka2 === 'venom3' && o.dot && typeof healTo === 'function') {
 healTo(a, dealt86 * (pa86.l15 ? 0.15 : 0.03), false); // +25% from 06s -> total 28% / 40%
 }
 }
 }

 if (pg86 && !o.dot && dealt86 > 0 && !g.dead) {
 var Kg2 = pg86.sc + pg86.t;
 if (Kg2 === 'iron1') {
 if (pg86.l15) g._c86stT = Math.max(g._c86stT || 0, 16); /* [B32] prevent 06s duplicate drF proc */
 if (g.hp < g.mhp * (pg86.l15 ? 0.42 : 0.35) && nowG2 > (g._ng86Cd1 || 0)) {
 g._ng86Cd1 = nowG2 + (pg86.l15 ? 15 : 22);
 g.guardT = Math.max(g.guardT || 0, pg86.l15 ? 3.5 : 2.5);
 if (typeof prTxt === 'function') prTxt(g, 'กายศิลาเหล็ก!', '#e8c48a');
 }
 } else if (Kg2 === 'iron2') {
 if (g.rage > rage0_86 && typeof addRage === 'function') addRage(g, (g.rage - rage0_86) * 0.05);
 if (o.melee && a && !a.dead && !o.refl) {
 var exRef = pg86.l15 ? 0.06 : 0.04; // +8%/14% from 06s -> total 12% / 20%
 hurt(g, a, Math.max(1, Math.round(dealt86 * exRef)), 0, Math.atan2(a.y - g.y, a.x - g.x), 0, { c86: 'refl', refl: 1 });
 if (pg86.l15 && nowG2 > (g._ng86Cd1 || 0) && typeof healTo === 'function') {
 g._ng86Cd1 = nowG2 + 1;
 healTo(g, dealt86 * 0.03, false);
 }
 }
 } else if (Kg2 === 'jade1' && nowG2 > (g._ng86Cd1 || 0) && Math.random() < 0.18 && typeof healTo === 'function') {
 g._ng86Cd1 = nowG2 + 5;
 healTo(g, g.mhp * 0.06);
 if (typeof prTxt === 'function') prTxt(g, 'สายธารฟื้นฟู', '#7fe0c0');
 } else if (Kg2 === 'jade3' && (g.bar || 0) > bar0) {
 g.bar = Math.max(g.bar, Math.round(g.mhp * (pg86.l15 ? 0.18 : 0.14)));
 if (pg86.l15 && typeof fighters !== 'undefined') {
 for (var ji = 0; ji < fighters.length; ji++) {
 var jf = fighters[ji];
 if (!jf || jf === g || jf.dead || jf.dummy || (typeof isAlly === 'function' && isAlly(g, jf))) continue;
 if (Math.hypot(jf.x - g.x, jf.y - g.y) <= 130) {
 jf.slowF = Math.max(jf.slowT > 0 ? jf.slowF : 0, 0.30);
 jf.slowT = Math.max(jf.slowT || 0, 2);
 }
 }
 }
 } else if (Kg2 === 'wind1' && pg86.l15 && (stun || 0) > 0) {
 /* [B48] Revert 06s unintended defender-stun Wind T1 proc (Wind T1 triggers when INFLICTING stun, not receiving it) */
 g.qi = Math.min(g.qi, gQi0_86);
 if (g.cd && gDash0_86 > 0 && g.cd.dash < gDash0_86) g.cd.dash = gDash0_86;
 } else if (Kg2 === 'venom3' && g.antiHealT > 0) {
 /* [B48] Prevent 06s `g.antiHealF *= 0.5` from compounding on every subsequent hit */
 var incomingAh = (o.cc && o.cc.ah && o.cc.ah[0]) ? o.cc.ah[0] : 0;
 if (gAhT0_86 > 0 && incomingAh <= 0 && gAhF0_86 > 0 && g.antiHealF < gAhF0_86) {
 g.antiHealF = gAhF0_86;
 } else if (incomingAh > 0) {
 g.antiHealF = Math.max(gAhF0_86, incomingAh * 0.5);
 }
 } /* [B32] Phoenix T2 melee reflect handled solely by 06s afterHit (18% / 55% Lv.15, 40% dmg + knockback + Lv.15 slow 30% 2s) — zero double-roll */
 }
 }
 } catch (e) {}
 return hRes;
 };
}

/* [B54] ปุ่มวิชา #bW ไม่โชว์ข้อความเก่าเมื่อมีระบบฝึกปราณ · was 08f lines 368–381 */
function m87_bwButton(K) {
 'use strict';
 var byId = K.byId, hasDom = K.hasDom, isOn = K.isOn;
 var bwBtn86;
 return function () {
 /* [B54] Fix `#bW` stale legacy "เปิดที่ระดับ 3" message when CULT86 is active */
 if (hasDom()) {
 bwBtn86 = byId('bW');
 if (bwBtn86 && bwBtn86.addEventListener) {
 bwBtn86.addEventListener('pointerdown', function (e) {
 if (!isOn() || typeof state !== 'string' || state !== 'play' || typeof P !== 'object' || !P || P.dead) return;
 if (typeof CULT86 === 'object' && CULT86 && CULT86.onFor && CULT86.onFor(P) && typeof nextSet === 'function' && nextSet(P) < 0) {
 e.preventDefault();
 e.stopImmediatePropagation();
 if (typeof txt === 'function') txt(P.x, P.y - 74, 'ปลดชุดวิชาที่ 2 ที่อาจารย์ถ่ายทอดวิชา (ต้องมีปราณ 2)', '#ffd98a', 13);
 if (typeof sfx === 'function') sfx('no');
 }
 }, true);
 }
 }
 };
}

/* [B25][B28] ค่าสถานะไม่ซ้อนสะสม · was 08f lines 516–562 */
function m87_statFix(K) {
 'use strict';
 var isOn = K.isOn;
 var applyF3DirectStats = K.lazy('applyF3DirectStats'), undoF3DirectStats = K.lazy('undoF3DirectStats');
 var _as86fix, d0;
 /* [B25 & B28] Fix 06s cultivation module `statPas()` Infinite Stat Stacking on applyStats()/warpTo()/wear() */
 function c86StatDeltas(f) {
 if (typeof CULT86 !== 'object' || !CULT86 || typeof CULT86.pas !== 'function') return null;
 var p = CULT86.pas(f);
 if (!p) return { crit: 0, critD: 0, qiMul: 1, parryE: 0 };
 var K = p.sc + p.t;
 return {
 crit: (K === 'moon1' && p.l15) ? 0.07 : 0,
 critD: (K === 'moon3') ? (p.l15 ? 0.40 : 0.25) : 0,
 qiMul: (K === 'jade1' && p.l15) ? 1.15 : 1,
 parryE: (K === 'wind3') ? 20 : 0
 };
 }
 return function () {
 if (typeof applyStats === 'function') {
 _as86fix = applyStats;
 applyStats = function (f) {
 if (!isOn() || !f || !f.isP || typeof CULT86 !== 'object' || !CULT86) {
 return _as86fix.apply(this, arguments);
 }
 if (f._c86dParryE) { f.mParryE = Math.max(100, (f.mParryE || 100) - f._c86dParryE); f._c86dParryE = 0; }
 if (f._c86dCrit) { f.gCrit = Math.max(0, (f.gCrit || 0) - f._c86dCrit); f._c86dCrit = 0; }
 if (f._c86dCritD) { f.gCritD = Math.max(0, (f.gCritD || 0) - f._c86dCritD); f._c86dCritD = 0; }
 if (f._c86dQiMul && f._c86dQiMul !== 1) { f.qiRM = (f.qiRM || 1) / f._c86dQiMul; f._c86dQiMul = 1; }
 undoF3DirectStats(f);

 var r = _as86fix.apply(this, arguments);
 try {
 var d = c86StatDeltas(f);
 if (d) {
 f._c86dCrit = d.crit;
 f._c86dCritD = d.critD;
 f._c86dQiMul = d.qiMul;
 f._c86dParryE = d.parryE;
 }
 applyF3DirectStats(f);
 if (f.parryE > f.mParryE) f.parryE = f.mParryE;
 } catch (e) {}
 return r;
 };
 }
 try {
 if (isOn() && typeof P === 'object' && P && P.sc && typeof CULT86 === 'object' && CULT86) {
 d0 = c86StatDeltas(P);
 if (d0) {
 P._c86dCrit = d0.crit; P._c86dCritD = d0.critD; P._c86dQiMul = d0.qiMul; P._c86dParryE = d0.parryE;
 }
 }
 } catch (e) {}
 };
}

/* [F3] ปราณสำนัก 1–3 ครบ 8 สำนัก (24 ปราณ) · was 08f lines 569–820 */
function m87_sectNeigong(K) {
 'use strict';
 var isOn = K.isOn;
 var _sh86ng, _opp86ng, _pd86ng, _sw86ng, _dc86ng;
 function ngMeta86(scKey, tier) {
 var arr = K.SECT_NG_DATA86[scKey] || K.SECT_NG_DATA86.cloud;
 return arr[(tier | 0) - 1] || arr[0];
 }
 function activeNgPas86(f) {
 if (!isOn() || !f || !f.isP || typeof CULT86 !== 'object' || !CULT86 || !CULT86.onFor || !CULT86.onFor(f)) return null;
 return CULT86.pas ? CULT86.pas(f) : null;
 }
 function ngF3StatDeltas(f) {
 var p = activeNgPas86(f);
 if (!p) return { crit: 0, critD: 0, qiMul: 1, skMul: 1, parryE: 0 };
 var K = p.sc + p.t;
 return {
 crit: (K === 'moon1') ? (p.l15 ? 0.17 : 0.16) : 0, // +0.07 from 06s at L15 -> total +0.16 / +0.24
 critD: (K === 'moon3') ? (p.l15 ? 0.15 : 0.10) : 0, // +0.25/+0.40 from 06s -> total +0.35 / +0.55
 qiMul: (K === 'phoenix3') ? 1.20 : 1,
 skMul: (K === 'cloud3') ? (p.l15 ? 1.14 : 1.08) : 1,
 parryE: (K === 'wind3') ? 5 : 0 // +20 from 06s -> total +25
 };
 }
 function applyF3DirectStats(f) {
 var p = activeNgPas86(f);
 if (!p) return;
 var K = p.sc + p.t;
 if (K === 'iron3') f.mhp = Math.round(f.mhp * (p.l15 ? (1.22 / 1.14) : (1.16 / 1.14)));
 if (K === 'moon3') f.speed *= (p.l15 ? (1.16 / 1.10) : (1.12 / 1.10));
 if (K === 'phoenix1') f.speed *= (p.l15 ? 1.12 : 1.08);
 if (K === 'fire3' && p.l15) f.speed *= 1.12;
 var d = ngF3StatDeltas(f);
 if (d.crit) f.gCrit = (f.gCrit || 0) + d.crit;
 if (d.critD) f.gCritD = (f.gCritD || 0) + d.critD;
 if (d.qiMul !== 1) f.qiRM = (f.qiRM || 1) * d.qiMul;
 if (d.skMul !== 1) f.gSk = (f.gSk || 1) * d.skMul;
 if (d.parryE) f.mParryE = (f.mParryE || 100) + d.parryE;
 f._ng86dCrit = d.crit;
 f._ng86dCritD = d.critD;
 f._ng86dQiMul = d.qiMul;
 f._ng86dSkMul = d.skMul;
 f._ng86dParryE = d.parryE;
 }
 function undoF3DirectStats(f) {
 if (!f) return;
 if (f._ng86dParryE) { f.mParryE = Math.max(100, (f.mParryE || 100) - f._ng86dParryE); f._ng86dParryE = 0; }
 if (f._ng86dCrit) { f.gCrit = Math.max(0, (f.gCrit || 0) - f._ng86dCrit); f._ng86dCrit = 0; }
 if (f._ng86dCritD) { f.gCritD = Math.max(0, (f.gCritD || 0) - f._ng86dCritD); f._ng86dCritD = 0; }
 if (f._ng86dQiMul && f._ng86dQiMul !== 1) { f.qiRM = (f.qiRM || 1) / f._ng86dQiMul; f._ng86dQiMul = 1; }
 if (f._ng86dSkMul && f._ng86dSkMul !== 1) { f.gSk = (f.gSk || 1) / f._ng86dSkMul; f._ng86dSkMul = 1; }
 }
 K.export({ ngMeta86: ngMeta86, activeNgPas86: activeNgPas86, applyF3DirectStats: applyF3DirectStats, undoF3DirectStats: undoF3DirectStats });
 return function () {
 /* ============================================================================
 * [F3] UNIFIED WUXIA SECT NEIGONG 1–3 CATALOG & COMBAT ENGINE (ALL 8 SECTS)
 * Removes redundant legacy "ลมปราณประจำสำนัก"; redistributes all effects into
 * Tier 1 / Tier 2 / Tier 3 with distinct sect identity & playstyle per tier.
 * ============================================================================ */
 K.SECT_NG_DATA86 = {
 cloud: [
 { n: 'เมฆาแรกก่อ', role: 'ฟันต่อเนื่อง · คืนปราณ',
 base: 'ฟันปกติจังหวะที่ 3 โดนเป้า คืนลมปราณ +10 และลดคูลดาวน์ท่า 1–3 ลง 0.8 วิ',
 l15: 'คืนลมปราณเพิ่มเป็น +16 · ลดคูลดาวน์ 1.2 วิ · รับโล่เมฆา 8% HP นาน 4 วิ (รอ 12 วิ)' },
 { n: 'เมฆาหมุนเวียน', role: 'ตั้งรับ · สวนกลับ',
 base: 'ปัดป้องสำเร็จคืนลมปราณ +12 · ลดคูลดาวน์ทุกท่า 0.5 วิ · ท่าถัดไปแรงขึ้น +14%',
 l15: 'ปัดสมบูรณ์ปล่อยคลื่นกระบี่เมฆาสวนกลับรอบตัว 130 px · ท่าถัดไปแรงขึ้น +22%' },
 { n: 'เมฆาสวรรค์ไร้รูป', role: 'สลับชุดวิชา · บุกรวดเร็ว',
 base: 'สลับชุดวิชาแล้ววิ่งเร็ว +20% และฟื้นปราณ +5/วิ นาน 3 วิ · พลังวิชา +8%',
 l15: 'สลับชุดวิชาลดคูลดาวน์ท่า 1 ลง 2 วิ · คริ +12% นาน 3.5 วิ · พลังวิชา +14%' }
 ],
 iron: [
 { n: 'กายศิลาแรกแข็ง', role: 'เกราะแกร่ง · เอาตัวรอด',
 base: 'ลดความเสียหายที่ได้รับ -14% · เมื่อ HP ต่ำกว่า 35% เกราะหินขึ้นเอง 2.5 วิ (ลดดาเมจเพิ่ม 50% กันมึน/ล้ม · รอ 22 วิ)',
 l15: 'ลดความเสียหายเพิ่มเป็น -20% · เกราะหินทำงานตั้งแต่ HP ต่ำกว่า 42% นาน 3.5 วิ (รอ 15 วิ)' },
 { n: 'ปราณภูผาตระหง่าน', role: 'โทสะ · สะท้อนประชิด',
 base: 'โดนตีได้โทสะเพิ่ม +30% และสะท้อนความเสียหายระยะประชิด 12% กลับใส่ผู้โจมตี',
 l15: 'สะท้อนประชิดเพิ่มเป็น 20% · ทุกครั้งที่สะท้อนช่วยฟื้น HP 3% ของดาเมจที่รับ (รอ 1 วิ)' },
 { n: 'ภูผาอมตะค้ำฟ้า', role: 'ชนแนวหน้า · ต้านควบคุม',
 base: 'HP สูงสุด +16% · ต้านทานสถานะล้ม/ลอยอัตโนมัติ 1 ครั้งทุก 14 วิ',
 l15: 'HP สูงสุด +22% · ต้านทานควบคุมทุกชนิดทุก 10 วิ · ท่าไม้ตายลดเกราะศัตรูในวง 150 px (โดนแรงขึ้น +18% 5 วิ)' }
 ],
 moon: [
 { n: 'เงาจันทร์สลัว', role: 'คริถี่ · แทงหลัง',
 base: 'โอกาสคริติคอล +16% · โจมตีด้านหลังเป้าหมายแรงขึ้น +14%',
 l15: 'โอกาสคริติคอล +24% · โจมตีด้านหลังแรงขึ้น +24% และทำให้ศัตรูช้าลง 20% นาน 1.5 วิ' },
 { n: 'จันทร์เสี้ยวซ่อนคม', role: 'เร้นกาย · ลอบสังหาร',
 base: 'ตีแรกหลังออกจากเร้นกายหรือหลังพุ่งแรงขึ้น +35% · สังหารศัตรูได้หายเข้าเงา 2 วิ และคืนลมปราณ +25',
 l15: 'ตีแรกจากเร้นกาย/พุ่งการันตีคริติคอล 100% แรงขึ้น +45% · สังหารรีเซ็ตคูลดาวน์ท่าพุ่งทันทีและเร้นกาย 2.5 วิ' },
 { n: 'เงาไร้ร่องรอย', role: 'ปิดชีพ · คริรุนแรง',
 base: 'ความเร็ว +12% · ความแรงคริติคอล +35% · เป้าที่ HP ต่ำกว่า 40% โดนแรงขึ้น +15%',
 l15: 'ความเร็ว +16% · ความแรงคริติคอล +55% · ติดคริติคอลคืนลมปราณ +8 และเร่งฝีเท้า +12% 1.5 วิ' }
 ],
 jade: [
 { n: 'สายธารแรกไหล', role: 'ลมปราณล้น · ฟื้นเลือด',
 base: 'ฟื้นลมปราณเร็วขึ้น +50% · ถูกโจมตีมีโอกาส 18% ฟื้น HP 6% (รอ 5 วิ)',
 l15: 'ฟื้นลมปราณเร็วขึ้น +75% · ทุกครั้งที่ใช้สกิล 1–3 ฟื้น HP 4% ทันที' },
 { n: 'ทะเลสาบหยกใส', role: 'คุมเชิง · แช่แข็ง',
 base: 'โจมตีโดนมีโอกาส 25% ทำให้ศัตรูช้าลง 28% นาน 2 วิ · ตีเป้าที่ช้าหรือแข็งแรงขึ้น +12%',
 l15: 'โอกาสแช่ช้าเพิ่มเป็น 35% · ตีเป้าที่ช้าหรือแข็งแรงขึ้น +22% และตัดลมปราณเป้าหมาย -6' },
 { n: 'มหาสมุทรสงบ', role: 'ตั้งรับ · โล่ล้างสถานะ',
 base: 'โดนตีมีโอกาส 22% สร้างโล่วารี 14% HP นาน 4 วิ (รอ 9 วิ) · ต้านทานแรงผลักกระเด็น 25%',
 l15: 'โล่วารีดูดซับ 18% HP + ล้างพิษและไฟไหม้ทันที + ปล่อยไอเย็น 130 px ทำให้ศัตรูช้าลง 30% 2 วิ' }
 ],
 fire: [
 { n: 'ประกายเพลิงพยัคฆ์', role: 'จุดไฟ · ตัดฮีล',
 base: 'โจมตีประชิดมีโอกาส 28% จุดไฟเผา 3 วิ · ศัตรูที่ติดไฟโดนตัดการฟื้นฟู -25%',
 l15: 'โอกาสจุดไฟเพิ่มเป็น 42% · ไฟเผาแรงขึ้น +45% และตัดการฟื้นฟู -35%' },
 { n: 'เพลิงโหมโทสะ', role: 'เลือดน้อยยิ่งแรง · แลกเลือด',
 base: 'HP หายทุก 10% ทำดาเมจแรงขึ้น +4% (สูงสุด +36%) · โจมตีโดนได้โทสะเพิ่ม +20%',
 l15: 'HP หายทุก 10% แรงขึ้น +5.5% (สูงสุด +50%) · เมื่อ HP ต่ำกว่า 45% ดูดเลือด 14% จากทุกการโจมตี' },
 { n: 'เพลิงพยัคฆ์ไร้ดับ', role: 'สกิลต่อเนื่อง · วงไฟระเบิด',
 base: 'ใช้สกิลสะสมชั้นเพลิง +5% ดาเมจ/ชั้น (ซ้อนสูงสุด 5 ชั้น = +25% · คงอยู่ 6 วิ)',
 l15: 'ครบ 5 ชั้นปล่อยวงเพลิงพยัคฆ์ 130 px เผาศัตรูรอบตัวทุก 5 วิ · ความเร็วเคลื่อนที่ +12%' }
 ],
 phoenix: [
 { n: 'ปีกหงส์ร่อนลม', role: 'พลิ้วหลบ · สวนกลับ',
 base: 'ความเร็วเคลื่อนที่ +8% · หลบพริบตาสำเร็จคืนลมปราณ +18 และท่าถัดไปแรงขึ้น +15%',
 l15: 'ความเร็ว +12% · หลบพริบตาคืนลมปราณ +28 · ลดคูลดาวน์ท่าพุ่ง 1.5 วิ · ท่าถัดไปแรงขึ้น +25%' },
 { n: 'หงส์ชาดสะท้อน', role: 'กันประชิด · สะท้อนผลัก',
 base: 'โดนตีประชิดมีโอกาส 18% สะท้อนดาเมจ 40% กลับและผลักกระเด็น',
 l15: 'โอกาสสะท้อนเพิ่มเป็น 55% พร้อมทำให้ผู้โจมตีช้าลง 30% นาน 2 วิ' },
 { n: 'หงส์อมตะทะยานฟ้า', role: 'ตีไกล · คืนชีพ',
 base: 'โจมตีเป้าหมายที่อยู่ไกลกว่า 110 px แรงขึ้น +16% · ฟื้นลมปราณเร็วขึ้น +20%',
 l15: 'ตีไกลกว่า 110 px แรงขึ้น +25% · หงส์คืนชีพด้วย 30% HP + ผลักศัตรูรอบตัว (รอ 80 วิ)' }
 ],
 wind: [
 { n: 'ลมเอื่อยพัดผ่าน', role: 'สตันเร่งลม · คืนปราณ',
 base: 'ทำให้ศัตรูมึนหรือล้ม ได้ความเร็ว +25% นาน 2.5 วิ และคืนลมปราณ +8 (รอ 2.5 วิ)',
 l15: 'คืนลมปราณเพิ่มเป็น +14 · ลดคูลดาวน์ท่าพุ่ง 1.2 วิ · ท่าถัดไปแรงขึ้น +12%' },
 { n: 'วายุหมุนทลายแนว', role: 'ผลักกระแทก · ชนกำแพงมึน',
 base: 'แรงผลักและดึงเพิ่มขึ้น +25% · ศัตรูที่โดนผลักติดช้าลง 20% นาน 1.5 วิ',
 l15: 'แรงผลัก/ดึง +35% · ผลักศัตรูชนกำแพงหรือสิ่งกีดขวางจะมึน 0.8 วิ และโดนดาเมจกระแทกเสริม' },
 { n: 'วายุไร้พรมแดน', role: 'ตัวเบา · กาดไร้พ่าย',
 base: 'ฟื้นแถบตัวเบาเร็วขึ้น +45% · เกจปัดป้องสูงสุด +25 · ปัดป้องสำเร็จคืนตัวเบา +10',
 l15: 'พุ่งตัวแล้วใช้ตัวเบาฟรี 2.5 วิ + ปล่อยคลื่นวายุรอบตัว 100 px ผลักศัตรูและทำดาเมจ' }
 ],
 venom: [
 { n: 'หยดพิษซึมผิว', role: 'ฝังพิษไว · ตีเป้าติดพิษแรง',
 base: 'ทุกการโจมตีมีโอกาส 28% ฝังพิษ 3 วิ · โจมตีเป้าหมายที่ติดพิษแรงขึ้น +14%',
 l15: 'โอกาสฝังพิษเพิ่มเป็น 42% · ตีเป้าหมายที่ติดพิษแรงขึ้น +22% และพิษอยู่นานขึ้น +1 วิ' },
 { n: 'พิษกัดกระดูก', role: 'พิษซ้อน 4 ชั้น · ลดเกราะ',
 base: 'พิษซ้อนเพิ่มสูงสุด 4 ชั้น · ศัตรูที่ติดพิษโดนลดพลังป้องกัน -12%',
 l15: 'ศัตรูที่ติดพิษตั้งแต่ 2 ชั้นขึ้นไปเดินช้าลง 28% และโดนลดการฟื้นฟู -25%' },
 { n: 'ร้อยพิษไม่ระคาย', role: 'ดูดเลือดพิษ · ระเบิดศพ',
 base: 'ดูดเลือด 28% จากดาเมจพิษทุกครั้ง · ต้านทานดาเมจพิษและลดฮีล -50%',
 l15: 'ดูดเลือดจากพิษเพิ่มเป็น 40% · สังหารศัตรูที่ติดพิษเกิดระเบิดพิษรัศมี 140 px แพร่พิษรอบข้าง' }
 ]
 };
 /* Hook swingHit: Neutralize 04 legacy Cloud 3rd-hit on Tier 2/3 & apply exact Cloud Tier 1 */
 if (typeof swingHit === 'function') {
 _sh86ng = swingHit;
 swingHit = function (f) {
 var p = activeNgPas86(f);
 if (!p || p.sc !== 'cloud' || f.swing !== 2 || f.lg || f.lfSet) return _sh86ng.apply(this, arguments);
 var qi0 = f.qi;
 var cd0 = f.cd ? { s1: f.cd.s1, s2: f.cd.s2, s3: f.cd.s3, ult: f.cd.ult } : null;
 var r = _sh86ng.apply(this, arguments);
 try {
 var hitC = (f.qi > qi0 + 0.01) || (cd0 && f.cd && f.cd.s1 < cd0.s1 - 0.01);
 if (hitC) {
 f.qi = qi0;
 if (cd0 && f.cd) { f.cd.s1 = cd0.s1; f.cd.s2 = cd0.s2; f.cd.s3 = cd0.s3; if (cd0.ult != null) f.cd.ult = cd0.ult; }
 if (p.t === 1) {
 /* [B32] 06s afterHit already grants +8 Qi and -0.4s s1/s2 CD at Lv.15; add only the exact delta */
 var qAdd = p.l15 ? 8 : 10;
 f.qi = Math.min(f.mqi, f.qi + qAdd);
 if (f.cd) {
 var r12 = p.l15 ? 0.8 : 0.8;
 var r3 = p.l15 ? 1.2 : 0.8;
 f.cd.s1 = Math.max(0, (f.cd.s1 || 0) - r12);
 f.cd.s2 = Math.max(0, (f.cd.s2 || 0) - r12);
 if (leg90()) f.cd.s3 = Math.max(0, (f.cd.s3 || 0) - r3); else { f.cd.s3 = Math.max(0, (f.cd.s3 || 0) - r12); f.cd.ult = Math.max(0, (f.cd.ult || 0) - r3); }/* [Claude 9.0] */
 }
 }
 }
 } catch (e) {}
 return r;
 };
 }
 /* Hook onPerfParry6: Cloud2 CD -0.5s + stronger next hit; Wind3 +10 Qinggong */
 if (typeof onPerfParry6 === 'function') {
 _opp86ng = onPerfParry6;
 onPerfParry6 = function (g, a) {
 var r = _opp86ng.apply(this, arguments);
 try {
 /* [B49] Perfect Parry at 100/100 guard bar keeps parryE unchanged (100===100), so advance Tutorial 1/3 explicitly */
 if (isOn() && g && g.isP && typeof JIANGHU66 === 'object' && JIANGHU66 && JIANGHU66.state && JIANGHU66.state.tutStep === 0 && typeof JIANGHU66.advanceTutorial === 'function') {
 JIANGHU66.advanceTutorial('parry');
 }
 var p = activeNgPas86(g);
 if (!p) return r;
 if (p.sc === 'cloud' && p.t === 2) {
 g._c86nxF = p.l15 ? 0.22 : 0.14;
 if (g.cd) { ['s1', 's2', 's3', 'ult', 'dash', 'feint'].forEach(function (k) { if (g.cd[k] > 0) g.cd[k] = Math.max(0, g.cd[k] - 0.5); }); }
 } else if (p.sc === 'wind' && p.t === 3) {
 g.qg = Math.min(g.mQg || 100, (g.qg || 0) + 10);
 }
 } catch (e) {}
 return r;
 };
 }
 /* Hook perfectDodge6: Phoenix1 Tier 1 base + Lv.15 upgrade */
 if (typeof perfectDodge6 === 'function') {
 _pd86ng = perfectDodge6;
 perfectDodge6 = function (g) {
 var r = _pd86ng.apply(this, arguments);
 try {
 var p = activeNgPas86(g);
 if (p && p.sc === 'phoenix' && p.t === 1) {
 if (!p.l15) {
 g.qi = Math.min(g.mqi, g.qi + 18);
 g._c86nxT = 4; g._c86nxF = 0.15;
 } else {
 g.qi = Math.min(g.mqi, g.qi + 8); // +20 from 06s -> total +28
 g._c86nxT = 4; g._c86nxF = 0.25;
 if (g.cd && g.cd.dash > 0) g.cd.dash = Math.max(0, g.cd.dash - 1.5);
 }
 }
 } catch (e) {}
 return r;
 };
 }
 /* Hook switchSet: Cloud3 Lv.15 crit +12% for 3.5s */
 if (typeof switchSet === 'function') {
 _sw86ng = switchSet;
 switchSet = function (f, i, force) {
 var s0 = f && f.set;
 var r = _sw86ng.apply(this, arguments);
 try {
 var p = activeNgPas86(f);
 if (p && p.sc === 'cloud' && p.t === 3 && f.set !== s0) {
 f._ng86CloudQrT = 3; // +2/s on top of 06s +3/s -> +5/s
 if (p.l15) { f.critBufF = Math.max(f.critBufF || 0, 0.12); f.critBufT = Math.max(f.critBufT || 0, 3.5); }
 }
 } catch (e) {}
 return r;
 };
 }
 /* Hook doCast: Jade1 Lv.15 +1% extra heal (total 4%) */
 if (typeof doCast === 'function') {
 _dc86ng = doCast;
 doCast = function (f, c, I) {
 var k = c && c.k;
 var cd0 = (f && f.cd && k) ? (f.cd[k] || 0) : 0;
 var r = _dc86ng.apply(this, arguments);
 try {
 var p = activeNgPas86(f);
 if (p && f.cd && f.cd[k] > cd0 + 0.05 && k !== 'dash' && k !== 'atk' && k !== 'feint') {
 if (p.sc === 'jade' && p.t === 1 && p.l15 && typeof healTo === 'function') healTo(f, f.mhp * 0.01, false);
 }
 } catch (e) {}
 return r;
 };
 }
 try { if (isOn() && typeof P === 'object' && P && P.sc && typeof applyStats === 'function') applyStats(P); } catch (e) {}
 };
}

/* [B27][F3] หน้าวิชา/หน้าเลือกสำนักแสดงปราณ 1–3 · was 08f lines 1112–1337 */
function m87_skillsScreen(K) {
 'use strict';
 var byId = K.byId, el = K.el, hasDom = K.hasDom, isOn = K.isOn;
 var getCultRec86 = K.lazy('getCultRec86'), injectStyles = K.lazy('injectStyles'), ngMeta86 = K.lazy('ngMeta86'), sectFullName86 = K.lazy('sectFullName86');
 var _rs86, _os86ng;
 /* [B27 & F3] Polish Skills Screen (#skp):
 * - Completely removes legacy "ลมปราณประจำสำนัก" box & 6-tier table (ปราณ 1-3 IS the sect neigong!).
 * - Upgrades all 3 Neigong cards with sect-specific names, role tags, full passive descriptions (no "(ระบบเดิม)") & Lv.15 awakenings.
 * - Removes inline Lv.11-15 & Lv.4-6 buy buttons (directing players to Sect Neigong/Skill Masters).
 */
 function polishSkillsScreen86() {
 try {
 var skpRoot = byId('skp');
 var cultActive = !!(isOn() && hasDom() && typeof CULT86 === 'object' && CULT86 && typeof P === 'object' && P && CULT86.onFor && CULT86.onFor(P));
 if (skpRoot && skpRoot.classList) skpRoot.classList.toggle('c86-stack', cultActive);
 if (!cultActive) return;
 injectStyles();
 var pts = byId('skPts');
 if (pts && pts.parentNode) {
 var pSub = pts.parentNode;
 for (var i = 0; i < pSub.childNodes.length; i++) {
 var nd = pSub.childNodes[i];
 if (nd && nd.nodeType === 3 && nd.nodeValue && nd.nodeValue.indexOf('แต้มวิชา') >= 0) {
 nd.nodeValue = nd.nodeValue.replace('แต้มวิชา', '').replace(/\s+$/, ' ');
 }
 }
 }
 var skp = byId('skp');
 if (!skp) return;
 var note = skp.querySelector ? skp.querySelector('p.note') : null;
 if (note && note.textContent && note.textContent.indexOf('ทุกระดับได้แต้มวิชา 1 แต้ม') >= 0) {
 note.textContent = 'สะสมพลังฝึกจากการต่อสู้และนั่งสมาธิ · รับปราณขั้นใหม่/คัมภีร์ Lv.11–15 ที่ "อาจารย์ถ่ายทอดปราณ" และปลดชุดวิชา/ขั้นสูง Lv.4–6 ที่ "อาจารย์ถ่ายทอดวิชา" ในลานสำนัก';
 }

 /* [F3] Completely remove legacy "ลมปราณประจำสำนัก" group & 6-tier table from #skpPane2 */
 var p2 = byId('skpPane2') || byId('skl');
 if (p2) {
 var oldRealm = p2.querySelector('[data-sk72="realm"]');
 if (oldRealm) {
 var grp = oldRealm.closest ? oldRealm.closest('.skp72grp') : oldRealm.parentNode;
 if (grp && grp.parentNode) grp.parentNode.removeChild(grp);
 else if (oldRealm.parentNode) oldRealm.parentNode.removeChild(oldRealm);
 }
 var grps = p2.querySelectorAll('.skp72grp');
 for (var gi = 0; gi < grps.length; gi++) {
 var h = grps[gi].querySelector('b.sk72h');
 if (h && h.textContent && h.textContent.trim() === 'ลมปราณประจำสำนัก') {
 if (grps[gi].parentNode) grps[gi].parentNode.removeChild(grps[gi]);
 }
 }
 }

 var r86 = getCultRec86(P);
 if (!r86) return;

 /* [F3] Upgrade .c86ng section header & all 3 Neigong cards with rich sect-specific identity */
 var ngHost = skp.querySelector('.c86ng');
 if (ngHost) {
 var oldHdr = ngHost.querySelector('.c86sectHdr');
 if (oldHdr && oldHdr.parentNode) oldHdr.parentNode.removeChild(oldHdr);
 var hdr = el('div', 'c86sectHdr');
 hdr.appendChild(el('b', null, '☯ ปราณประจำ' + sectFullName86(P.sc) + ' (3 ขั้น)'));
 hdr.appendChild(el('small', null, 'ปราณ 1–3 คือลมปราณประจำสำนัก เลือกสวมได้ทีละ 1 ขั้นตามสไตล์การเล่น · ผลติดตัวทำงานเฉพาะขั้นที่สวมอยู่เท่านั้น'));
 ngHost.insertBefore(hdr, ngHost.firstChild);

 var ngCardsEl = ngHost.querySelectorAll('.c86card');
 var tierShort = ['', 'ปราณ 1 (ขั้นต้น)', 'ปราณ 2 (ขั้นกลาง)', 'ปราณ 3 (ขั้นสูง)'];
 for (var ci = 0; ci < ngCardsEl.length; ci++) {
 var tIdx = ci + 1;
 var nObj = r86.ng[tIdx];
 var cardEl = ngCardsEl[ci];
 var meta = ngMeta86(P.sc, tIdx);

 /* Update title with sect-specific role tag */
 var titleEl = cardEl.querySelector('b');
 if (titleEl) {
 titleEl.textContent = '';
 titleEl.appendChild(document.createTextNode(tierShort[tIdx] + ' · ' + meta.n + (nObj && nObj.unl ? (' Lv.' + nObj.lv + '/' + nObj.cap) : ' (ยังไม่ปลด)') + ' '));
 titleEl.appendChild(el('span', 'c86roleTag', meta.role));
 }

 /* Replace old 06s "(ระบบเดิม)" descriptions with crisp redistributed descriptions */
 var dEls = cardEl.querySelectorAll('.c86d:not(.c86npcHint)');
 if (dEls.length >= 3) {
 dEls[1].textContent = 'ติดตัว: ' + meta.base;
 dEls[1].className = 'c86d c86pasLine';
 dEls[2].textContent = 'ปลุกพลัง Lv.15: ' + meta.l15;
 dEls[2].className = 'c86d c86l15Line';
 }

 /* Remove inline Lv.11-15 buy buttons (players visit Sect Neigong Master) */
 var btnsC = cardEl.querySelectorAll('button');
 for (var bi = 0; bi < btnsC.length; bi++) {
 var btTxt = btnsC[bi].textContent || '';
 if (btTxt.indexOf('ปลด Lv.') === 0 || btTxt.indexOf('หรือจ่าย ') === 0) {
 if (btnsC[bi].parentNode) btnsC[bi].parentNode.removeChild(btnsC[bi]);
 }
 }

 var oldHint = cardEl.querySelector('.c86npcHint');
 if (oldHint && oldHint.parentNode) oldHint.parentNode.removeChild(oldHint);
 var hMsg = '';
 if (nObj && !nObj.unl) {
 var prevN = r86.ng[tIdx - 1];
 hMsg = (prevN && prevN.unl && prevN.lv >= 10)
 ? '✨ ปราณก่อนหน้าถึง Lv.10 แล้ว! ไปพบ "อาจารย์ถ่ายทอดปราณ" ที่ลานสำนักเพื่อรับปราณนี้ Lv.1'
 : ('ฝึก' + K.SECT_TIER_N[tIdx - 1] + ' ถึง Lv.10 แล้วไปพบ "อาจารย์ถ่ายทอดปราณ" ที่ลานสำนัก');
 } else if (nObj && nObj.unl && nObj.cap < 15) {
 hMsg = nObj.lv >= 10
 ? '📜 พร้อมแลก/ซื้อคัมภีร์ Lv.' + (nObj.cap + 1) + '–15 ที่ "อาจารย์ถ่ายทอดปราณ" ในลานสำนัก'
 : '🔒 ฝึกถึง Lv.10 เพื่อแลก/ซื้อคัมภีร์ Lv.11–15 ที่ "อาจารย์ถ่ายทอดปราณ"';
 }
 if (hMsg) cardEl.appendChild(el('div', 'c86d c86npcHint', hMsg));
 }
 }

 /* Replace inline Skill Lv.4-6 buttons with NPC guidance */
 var skBoxes = skp.querySelectorAll('.c86sk');
 for (var si = 0; si < skBoxes.length; si++) {
 var sb = skBoxes[si];
 var sBtns = sb.querySelectorAll('button');
 var removedAny = false;
 for (var sbi = 0; sbi < sBtns.length; sbi++) {
 var stx = sBtns[sbi].textContent || '';
 if (stx.indexOf('ปลดขั้น ') === 0 || stx.indexOf('ใช้เศษคัมภีร์') === 0) {
 if (sBtns[sbi].parentNode) sBtns[sbi].parentNode.removeChild(sBtns[sbi]);
 removedAny = true;
 }
 }
 if (removedAny) {
 var oldSH = sb.querySelector('.c86npcHint');
 if (!oldSH) sb.appendChild(el('span', 'c86npcHint', '📜 แลก/ซื้อคัมภีร์ขั้นสูง Lv.4–6 ที่ "อาจารย์ถ่ายทอดวิชา" ประจำสำนัก'));
 }
 }

 /* [B37] Fix misleading locked set button labels (`เปิดที่ระดับ 3/6`) to reflect real Sect Neigong/NPC progression */
 var setBtns = skp.querySelectorAll('.sets button');
 for (var biS = 1; biS < setBtns.length && biS < 3; biS++) {
 var stRec = r86.sets[biS];
 if (stRec && !stRec.unl) {
 var reqT = biS + 1;
 var readyNpc = !!(r86.ng[reqT] && r86.ng[reqT].unl);
 var newLbl = readyNpc ? '✨ ปลดฟรีที่อาจารย์วิชา' : ('ต้องมีปราณ ' + reqT + ' · ปลดที่อาจารย์วิชา');
 var smEl = setBtns[biS].querySelector('small');
 if (smEl) smEl.textContent = newLbl;
 }
 }

 /* [B35 & B38] Deduplicate & correct Lock-On vs Free-Aim chip + annotate Projectile Speed / Cast Delay */
 var p1Meta = byId('skpPane1') || byId('skl');
 if (p1Meta && typeof skOf === 'function') {
 ['s1', 's2', 's3', 'ult', 'feint'].forEach(function (skK) {
 var rowEl = p1Meta.querySelector('[data-sk72="slot-' + skK + '"]') || (skK === 'feint' ? p1Meta.querySelector('[data-sk72="feint"]') : null);
 if (!rowEl) return;
 var S = null; try { S = skOf(P, skK); } catch (e) {}
 if (!S) return;
 var oldB86 = rowEl.querySelectorAll('.sk86aimTag, .sk86spdNote');
 for (var oi = 0; oi < oldB86.length; oi++) if (oldB86[oi].parentNode) oldB86[oi].parentNode.removeChild(oldB86[oi]);
 var tagsEl = rowEl.querySelector('.sk72tags');
 if (tagsEl && skK !== 'feint') {
 var aimLbl = S.aim === 'lock' ? '[ล็อคเป้าเดี่ยว]' : S.aim === 'line' ? '[ไม่ล็อคเป้า·เล็งทิศ]' : S.aim === 'area' ? '[ไม่ล็อคเป้า·ลงพื้น]' : '[รอบตัว/ใส่ตัวเอง]';
 var aimCls = S.aim === 'lock' ? 'sk72t sp sk86aimTag' : 'sk72t sh sk86aimTag';
 var origSh = tagsEl.querySelector('.sk72t.sh');
 if (origSh) {
 origSh.textContent = aimLbl;
 origSh.className = aimCls;
 } else {
 tagsEl.appendChild(el('span', aimCls, aimLbl));
 }
 }
 var nEl = rowEl.querySelector('.sk72n');
 if (nEl) {
 var extraS = '';
 if (S.t === 'proj' && S.spd) {
 var spdTag = S.spd >= 660 ? 'เร็วมาก' : S.spd >= 480 ? 'ปานกลาง' : 'ช้า/หนัก';
 extraS = ' · ความเร็วสกิล ' + Math.round(S.spd) + ' px/วิ (' + spdTag + ')';
 } else if (S.t === 'slam' && S.delay) {
 extraS = ' · หน่วงลงพื้น ' + S.delay.toFixed(2) + ' วิ';
 } else if (S.t === 'leap') {
 extraS = ' · ลอยตัว ' + K.BALANCE86.leapAirD.toFixed(2) + ' วิ';
 }
 if (extraS) nEl.appendChild(el('span', 'sk86spdNote', extraS));
 }
 });
 }

 /* Show banner if Skill Set 2 or 3 is ready to claim at Sect Skill Master */
 var p1 = byId('skpPane1') || byId('skl');
 if (p1) {
 var oldB = p1.querySelector('.c86setBanner');
 if (oldB && oldB.parentNode) oldB.parentNode.removeChild(oldB);
 var bMsg = '';
 if (r86.ng[2].unl && !r86.sets[1].unl) bMsg = '✨ ท่านได้รับปราณขั้นกลางแล้ว! ไปพบ "อาจารย์ถ่ายทอดวิชา" ที่ลานสำนักเพื่อปลดชุดวิชาที่ 2';
 else if (r86.ng[3].unl && !r86.sets[2].unl) bMsg = '✨ ท่านได้รับปราณขั้นสูงแล้ว! ไปพบ "อาจารย์ถ่ายทอดวิชา" ที่ลานสำนักเพื่อปลดชุดวิชาที่ 3';
 if (bMsg) p1.insertBefore(el('div', 'c86pool c86setBanner', bMsg), p1.firstChild);
 }
 } catch (e) {}
 }
 K.export({ polishSkillsScreen86: polishSkillsScreen86 });
 return function () {
 if (typeof renderSkills === 'function') {
 _rs86 = renderSkills;
 renderSkills = function () {
 var r = _rs86.apply(this, arguments);
 polishSkillsScreen86();
 try { if (typeof setTimeout === 'function') setTimeout(polishSkillsScreen86, 0); } catch (e) {}
 return r;
 };
 }
 /* [F3] Also update School Selection Screen (#school) so it displays the 3 Sect Neigongs instead of legacy 6-tier pr */
 if (typeof openSchool === 'function') {
 _os86ng = openSchool;
 openSchool = function () {
 var r = _os86ng.apply(this, arguments);
 try {
 if (!isOn() || !hasDom() || typeof CULT86 !== 'object' || !CULT86 || !CULT86.isOn()) return r;
 var cards = document.querySelectorAll('#scl .sc');
 for (var i = 0; i < cards.length; i++) {
 var av = cards[i].querySelector('canvas.av');
 var scK = av && av.dataset ? av.dataset.k : null;
 if (!scK || !K.SECT_NG_DATA86[scK]) continue;
 var ps = cards[i].querySelectorAll('p');
 for (var j = 0; j < ps.length; j++) {
 var tx = ps[j].textContent || '';
 if (tx.indexOf('ปราณ:') === 0) {
 var arr = K.SECT_NG_DATA86[scK];
 ps[j].textContent = 'ปราณสำนัก 3 ขั้น: 1) ' + arr[0].n + ' (' + arr[0].role + ') · 2) ' + arr[1].n + ' (' + arr[1].role + ') · 3) ' + arr[2].n + ' (' + arr[2].role + ')';
 } else if (tx.indexOf('ทะลวงปราณ:') === 0) {
 ps[j].textContent = 'จุดเด่นปราณ 1: ' + K.SECT_NG_DATA86[scK][0].base;
 }
 }
 }
 } catch (e) {}
 return r;
 };
 }
 };
}

/* [B2][B3][B6][B8][B11][B19] กติกาต่อสู้ PK ผู้คุม หลัวเฟิง · was 08f lines 2072–2455 */
function m87_combatRules(K) {
 'use strict';
 var isOn = K.isOn, isWarNow = K.isWarNow;
 var activeNgPas86 = K.lazy('activeNgPas86');
 var _ns86, _cap86, _kl86;
 /* [B2, B3, B6, B8, B11, B19] Unified Combat, Free PK, Outlaw, Guard & Luo Feng Strict-Mode Integrity */
 function isCaravanFoe(g) { return !!(g && (g.bandit67 || g.guard67)); }
 function isLfPlayer(f) { return !!(f && f.isP && (f.lfPlay || f.lfGM)); }
 function isLawGuard(f) { return !!(f && (f.impGuard || f.cityGuard)); }
 function isFreePkPair(a, g) {
 if (!a || !g || a === g || g.dummy || isWarNow()) return false;
 var pkMode = (typeof PK84 === 'object' && PK84 && PK84.state) ? PK84.state.pkMode : 'sect';
 if (pkMode !== 'free') return false;
 if (a.isP && !g.party && !g.dgAlly) return true;
 return false;
 }
 function shouldBypassSectNoFF(a, g) {
 if (!a || !g || a === g || g.dummy || isWarNow()) return false;
 if (a.pkOutlaw || g.pkOutlaw) return true;
 if (isCaravanFoe(a) || isCaravanFoe(g)) return true;
 if ((isLawGuard(a) && !isLawGuard(g)) || (!isLawGuard(a) && isLawGuard(g))) return true;
 if (isFreePkPair(a, g)) return true;
 return false;
 }
 function withSectNoFFOff(fn) {
 if (typeof SECT_NOFF === 'undefined') return fn();
 var prev = SECT_NOFF;
 SECT_NOFF = false;
 try { return fn(); }
 finally { SECT_NOFF = prev; }
 }
 K.export({ isCaravanFoe: isCaravanFoe, isLfPlayer: isLfPlayer, shouldBypassSectNoFF: shouldBypassSectNoFF, withSectNoFFOff: withSectNoFFOff });
 return function () {
 if (typeof npcSkip === 'function') {
 _ns86 = npcSkip;
 npcSkip = function (f, g) {
 if (isOn() && f && f.isP && g && !g.dummy) {
 if (isCaravanFoe(g) || g.pkOutlaw) return false;
 if (isFreePkPair(f, g) && !(typeof inSafe === 'function' && inSafe(g.x, g.y))) return false;
 if (isLawGuard(g) && typeof hostile === 'function' && hostile(g, f)) return false;
 }
 return _ns86.apply(this, arguments);
 };
 }
 if (typeof capT === 'function') {
 _cap86 = capT;
 capT = function (list, x, y, R, cap, own) {
 if (isOn() && own && !isWarNow()) {
 var pkFree = own.isP && typeof PK84 === 'object' && PK84 && PK84.state && PK84.state.pkMode === 'free';
 var guardHostile = isLawGuard(own);
 if (pkFree || guardHostile || own.pkOutlaw) {
 var args = arguments, self = this;
 return withSectNoFFOff(function () { return _cap86.apply(self, args); });
 }
 }
 return _cap86.apply(this, arguments);
 };
 }
 if (typeof kill === 'function') {
 _kl86 = kill;
 kill = function (a, g) {
 if (!isOn() || !a || !g) return _kl86.apply(this, arguments);
 var maskRaider = !!(a.isP && isCaravanFoe(g) && !g.raider);
 /* [B11] Hunting wanted pkOutlaw / caravan foes must NEVER deduct -10 sect rep! */
 var maskRival = !!(a.isP && (g.pkOutlaw || isCaravanFoe(g)) && g.rival);
 var paKill = activeNgPas86(a);
 var mSt0 = (paKill && paKill.sc === 'moon') ? (a.stealthT || 0) : 0;
 var mQi0 = (paKill && paKill.sc === 'moon') ? (a.qi || 0) : 0;
 if (maskRaider) g.raider = true;
 if (maskRival) g.rival = false;
 var pgKill = activeNgPas86(g);
 var phxRvReady = !!(pgKill && pgKill.sc === 'phoenix' && pgKill.t === 3 && pgKill.l15 && !g.dead && !(g._c86rvT > 0));
 try {
 var kRes = _kl86.apply(this, arguments);
 /* [B41] Phoenix T3 Lv.15 revive: exact 30% HP, 80s CD & radial knockback */
 if (phxRvReady && g && !g.dead && g._c86rvT > 0) {
 g.hp = Math.max(g.hp, Math.round(g.mhp * 0.30));
 g._c86rvT = 80;
 if (typeof fighters !== 'undefined') {
 for (var pi = 0; pi < fighters.length; pi++) {
 var pf = fighters[pi];
 if (!pf || pf === g || pf.dead || pf.dummy || (typeof isAlly === 'function' && isAlly(g, pf))) continue;
 var pd = Math.hypot(pf.x - g.x, pf.y - g.y);
 if (pd <= 160) {
 var pAng = Math.atan2(pf.y - g.y, pf.x - g.x);
 pf.kx = (pf.kx || 0) + Math.cos(pAng) * 320;
 pf.ky = (pf.ky || 0) + Math.sin(pAng) * 320;
 }
 }
 }
 }
 if (paKill && paKill.sc === 'moon' && !a.dead) {
 if (paKill.t !== 2) {
 a.stealthT = mSt0;
 a.qi = mQi0;
 } else {
 a.stealthT = Math.max(mSt0, paKill.l15 ? 2.5 : 2.0);
 a.qi = Math.min(a.mqi, mQi0 + 25);
 if (paKill.l15 && a.cd) a.cd.dash = 0;
 }
 }
 return kRes;
 } finally {
 if (maskRaider) g.raider = false;
 if (maskRival) g.rival = true;
 }
 };
 }
 };
}
/* ==== [Claude 8.7] END 08f-merge ==== */
