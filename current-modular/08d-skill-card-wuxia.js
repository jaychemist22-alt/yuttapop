/* ยุทธภพพเนจร v6.5 (v3-modular) · 08d-skill-card-wuxia.js
 * การ์ดรายละเอียดสกิลวิถียุทธ (spec 6.13 / 7.2): สาย ภายนอก/ภายใน/ผสม + สเตตัสที่ใช้คิด + ดาเมจจริงตอนนี้ + กดค้าง/เมาส์ชี้ดูก่อนปล่อย
 * ต้นฉบับ Gemini · Claude ปรับให้เข้ากับโค้ดจริง (6.5):
 *  - สาย/สเตตัสอ่านจากข้อมูลใน 01 (S.dmgType/S.scaleStat, dtTag6) ผ่าน dtOf6 ใน 04 แทนการเดา (เดาแบบเดิมเหลือไว้เป็นทางสำรอง)
 *  - ดาเมจที่แสดง = สูตรเดียวกับที่เกมใช้จริง (pw ใน 01 ซึ่งรวม dtMul6 แล้ว × attrMul6 ที่ใส่ใน hurt) ไม่มีตัวคูณที่คิดขึ้นเอง
 *  - ชื่อ CC ตรงกับข้อมูลจริง (kd, kup, ah, air, root, sil, vac, pois, qiCut) และ S.stun / S.slow / S.dot / แรงดึง
 *  - ไม่มี window ในเทสต์ node: ใช้ globalThis แทน (ของเดิม window.X ตอน window ไม่มีจะพัง)
 *  - ปุ่มโจมตีปกติ (bA) ไม่มีการ์ด เพราะเป็นปุ่มกดค้าง
 *  - กดค้างนิ่งเกิน 0.8 วิ แล้วปล่อยโดยไม่ลากเล็ง = ไม่ปล่อยท่า (ตัวกันอยู่ใน 09a ที่ปุ่มสกิล ใช้ SKILLCARD_WUXIA.HOLD_MS)
 *  - โหมดคอม: แถบสกิลล่างกดไม่ได้ (pointer-events:none) จึงเปิดให้ชี้เมาส์ดูการ์ดได้ และกันการคลิกไม่ให้ไปปล่อยท่า
 * โหลดต่อท้าย 08c-status-inspect.js (classic global script)
 */
(function(){
'use strict';
var G=(typeof globalThis!=='undefined')?globalThis:this;

var STAT_NAME_TH={str:'พละกำลัง',agi:'ความคล่องตัว',nei:'กำลังภายใน',con:'ร่างกาย',spi:'จิตวิญญาณ'};
var DMGTYPE_META={
  external:{n:'ภายนอก',c:'#ff9e55',bg:'rgba(170,85,20,.38)'},
  internal:{n:'ภายใน',c:'#69dcf0',bg:'rgba(25,115,155,.4)'},
  hybrid:{n:'ผสมผสาน',c:'#d79eff',bg:'rgba(115,45,165,.42)'},
  none:{n:'ไม่มีดาเมจ',c:'#b9cbc3',bg:'rgba(40,52,48,.7)'}
};
var HOLD_MS=800;

function isLeg(){return typeof leg6==='function'?leg6():(typeof ST_LEGACY!=='undefined'&&!!ST_LEGACY)}
function deals(S,k){if(!S)return false;if(k==='feint')return true;if(k==='dash')return !!(S.hit&&S.hit.dmg);return S.t!=='buff'&&(S.dmg||0)>0}

/* Gemini's guess, used only when 04's dtOf6 is missing */
function guessType(f,S,k){
  if(f&&(f.lfSet||f.legend))return {t:'hybrid',s:'nei'};
  if(S.t==='proj'||S.t==='slam'||(f&&(f.sc==='jade'||f.sc==='phoenix'||f.sc==='venom')))return {t:'internal',s:'nei'};
  if(f&&(f.sc==='moon'||f.sc==='wind'))return {t:'external',s:'agi'};
  return {t:'external',s:'str'};
}

/* the hit's damage before the target's defence, exactly as 04 computes it */
function liveDmg(f,k){
  var S=skOf(f,k),v=0;
  if(k==='feint')v=6*WEP[f.wep].dmg*pw(f,'atk');
  else if(k==='dash')v=(S.hit&&S.hit.dmg||0)*pw(f,'dash');
  else v=(S.dmg||0)*pw(f,k);
  if(typeof attrMul6==='function')v*=attrMul6(f);
  return v;
}

function classifySkillWuxia(f,slotKey){
  if(!f||typeof skOf!=='function')return null;
  var S=null;try{S=skOf(f,slotKey)}catch(e){}
  if(!S)return null;
  var dmg=deals(S,slotKey),D=null;
  if(dmg){
    if(typeof dtOf6==='function'){try{D=dtOf6(f,slotKey)}catch(e){}}
    if(!D)D=S.dmgType?{t:S.dmgType,s:S.dmgType==='internal'?'nei':(S.scaleStat||'str')}:guessType(f,S,slotKey);
    if(slotKey==='feint')D={t:'external',s:D.s==='nei'?'str':D.s};
  }
  var dmgType=D?D.t:'none',scaleStat=D?D.s:null;
  /* stat factor from 04 (100% = the reference stats for this level) */
  var scalePct=100;
  if(D&&!isLeg()&&f.attr&&typeof dtStat6==='function'){
    var gi=f.gSk||1,ge=dtStat6(f,D.s==='nei'?'str':D.s);
    scalePct=Math.round((D.t==='internal'?gi:D.t==='external'?ge:(ge+gi)/2)*100);
  }
  var est=dmg?liveDmg(f,slotKey):0;
  var hits=(S.t==='proj'&&S.n3)?S.n3:(S.t==='spin'?0:1);
  var synPct=0;if(typeof attrMul6==='function'){try{synPct=Math.round((attrMul6(f)-1)*100)}catch(e){}}

  var moveTag=slotKey==='feint'?'ท่าหลอก · ทำลายเกราะ':isUlt90(f,slotKey)?'ท่าไม้ตาย · โทสะ':slotKey==='dash'?'วิชาตัวเบา · หลบหลีก':(S.t==='buff'?'เคล็ดเสริมปราณ':'ท่าจริง');
  var tg=S.tg||'';if(!tg&&typeof skTg==='function'){try{tg=skTg(S)||''}catch(e){}} /* [Claude 7.2] skTg takes the skill, not the fighter */

  var buffs=[],debuffs=[],specials=[];
  var K=S.kind;
  if(K==='bell')buffs.push('ระฆังทองคุ้มกาย '+(S.dur||0)+' วิ');
  if(K==='barrier')buffs.push('โล่ดูดซับ '+Math.round((S.amt||0)*100)+'% HP '+(S.dur||0)+' วิ');
  if(K==='barrierAoe')buffs.push('โล่หมู่ให้เพื่อนในวง '+(S.dur||0)+' วิ');
  if(K==='heal1')buffs.push('ฟื้นพลังชีวิต '+Math.round((S.heal||0)*100)+'% + ล้างพิษ');
  if(K==='healAoe'||K==='regen')buffs.push('ฟื้นพลังชีวิตต่อเนื่อง '+(S.dur||0)+' วิ');
  if(K==='dr')buffs.push('ลดความเสียหายที่ได้รับ '+Math.round((S.amt||.3)*100)+'%');
  if(K==='haste'||K==='hasteAoe')buffs.push('เร่งความเร็ว'+(K==='hasteAoe'?' (หมู่)':''));
  if(K==='crit')buffs.push('เพิ่มคริติคอล '+(S.dur||0)+' วิ');
  if(K==='stealth')buffs.push('เร้นกาย');
  if(K==='rage')buffs.push('เพิ่มโทสะ');
  if(K==='lifestealAoe')buffs.push('ดูดเลือดหมู่');
  if(K==='guard')buffs.push('ตั้งการ์ด');
  var C=S.cc||{};
  if(S.stun)debuffs.push('มึน '+S.stun+' วิ');
  if(C.kd)debuffs.push('ล้ม '+C.kd+' วิ');
  if(C.kup)debuffs.push('งัดลอย '+C.kup+' วิ');
  if(C.air)debuffs.push('ลอยกลางอากาศ');
  if(C.root)debuffs.push('ตรึงขา '+C.root+' วิ');
  if(C.sil)debuffs.push('ใบ้สกิล '+C.sil+' วิ');
  if(C.ah)debuffs.push('ลดการฟื้นฟู '+Math.round((C.ah[0]||0)*100)+'%'+(C.ah[1]?' '+C.ah[1]+' วิ':''));
  if(C.pois||S.dot)debuffs.push('พิษ/เผาต่อเนื่อง');
  if(C.qiCut)debuffs.push('ตัดลมปราณ '+C.qiCut);
  if(S.slow)debuffs.push('ช้าลง');
  if(slotKey==='feint')debuffs.push('ทำลายเกราะคนที่ปัดป้อง ล้ม 1.4 วิ');
  if(C.vac||(S.kb||0)<0)specials.push('ดึงศัตรูเข้าหา');
  if(C.brk)specials.push('ทำลายเกราะทอง');
  if(S.rockBreak)specials.push('ทำลายโขดหินได้');
  if(S.pierce)specials.push('ทะลุหลายเป้า');

  var cdReal=0,rngReal=0;
  try{cdReal=typeof cdOf==='function'?cdOf(f,slotKey):(S.cd||0)}catch(e){}
  try{rngReal=S.aim==='self'?0:(typeof rngOf==='function'?rngOf(f,slotKey):(S.rng||0))}catch(e){}
  try{if(slotKey==='atk'&&!isLeg()&&typeof reachOf6==='function')rngReal=reachOf6(f).rng}catch(e){} /* [Claude 6.9] normal attack shows the real reach of the weapon, set or form */
  var attr=(typeof attrOf6==='function')?attrOf6(f):null;
  var M=DMGTYPE_META[dmgType]||DMGTYPE_META.external;
  return {
    name:S.n||slotKey,
    lv:(f.sl&&f.sl[slotKey])||1,
    moveTag:moveTag,target:tg,
    dmgType:dmgType,dmgMeta:M,dmgTypeTh:M.n,
    scaleStat:scaleStat,scaleStatTh:scaleStat?(STAT_NAME_TH[scaleStat]||scaleStat):'',
    scalePct:scalePct,
    dmgRaw:est,estDmg:Math.round(est),hits:hits,spin:S.t==='spin',
    synPct:synPct,legacy:isLeg(),
    cost:isUlt90(f,slotKey)?'โทสะ 100':('ลมปราณ '+(S.cost||0)),
    cd:cdReal?cdReal.toFixed(1)+' วิ':'—',
    rng:rngReal?Math.round(rngReal)+' px':'รอบตัว',
    attr:attr,
    buffs:buffs,debuffs:debuffs,specials:specials,
    rawDesc:S.d||''
  };
}

/* ---- DOM ---- */
function hasDom(){return typeof document!=='undefined'&&!!document&&typeof document.createElement==='function'}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return c==='&'?'&amp;':c==='<'?'&lt;':c==='>'?'&gt;':'&quot;'})}

function injectStyles(){
  if(!hasDom()||G.__sc613css)return;G.__sc613css=true;
  var s=document.createElement('style');s.id='sc613-css';
  s.textContent=
    '#sc613Card{position:fixed;z-index:96;display:none;width:min(86vw,295px);background:rgba(12,18,16,.96);border:1.5px solid rgba(240,195,90,.7);border-radius:12px;padding:10px 12px;color:#f6f0e2;font:12px/1.4 Kanit,sans-serif;box-shadow:0 10px 28px rgba(0,0,0,.68);pointer-events:none}'+
    '#sc613Card.on{display:block}'+
    '#sc613Card .h{display:flex;justify-content:space-between;align-items:baseline;gap:6px;margin-bottom:4px}'+
    '#sc613Card .h b{font-size:14px;color:#f0c35a}#sc613Card .h em{font-style:normal;font-size:11px;color:#9cd8d0}'+
    '#sc613Card .tags{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:6px}'+
    '#sc613Card .tag{font-size:10.5px;padding:1px 6px;border-radius:6px;border:1px solid rgba(255,255,255,.18);background:rgba(30,44,38,.8)}'+
    '#sc613Card .dmg{background:rgba(255,255,255,.05);border-radius:8px;padding:5px 8px;margin-bottom:6px;font-size:11.5px}'+
    '#sc613Card .dmg strong{color:#ffd35a;font-size:13px}'+
    '#sc613Card .meta{display:flex;justify-content:space-between;gap:6px;font-size:11px;color:#b9cbc3;margin-bottom:6px}'+
    '#sc613Card .sec{margin-top:4px;font-size:11.5px}#sc613Card .sec.bf{color:#7ff0ae}#sc613Card .sec.db{color:#ff8f9e}#sc613Card .sec.sp{color:#ffd36e}'+
    '#sc613Card .ft{margin-top:6px;padding-top:5px;border-top:1px solid rgba(255,255,255,.12);font-size:10.5px;color:#9cb3aa;text-align:center}'+
    /* PC bar: hover only, a click never casts (keys do) */
    'body.pc:not(.uiedit) #pad .b[data-k]:not([data-k="atk"]){pointer-events:auto;cursor:help}'+
    '.dt9{display:inline-block;font-size:10.5px;padding:0 6px;margin-left:6px;border-radius:6px;border:1px solid currentColor;vertical-align:middle}';
  if(document.head&&document.head.appendChild)document.head.appendChild(s);
}

var cardEl=null;
function ensureCard(){if(cardEl)return cardEl;injectStyles();cardEl=document.createElement('div');cardEl.id='sc613Card';if(document.body&&document.body.appendChild)document.body.appendChild(cardEl);return cardEl}

function cardHtml(info,isHold){
  var M=info.dmgMeta,h='<div class="h"><b>'+esc(info.name)+'</b><em>Lv.'+info.lv+'</em></div><div class="tags"><span class="tag">'+esc(info.moveTag)+'</span>';
  if(info.target)h+='<span class="tag">'+(info.target==='group'?'เป้าหมู่':info.target==='single'?'เป้าเดี่ยว':'ใส่ตัวเอง')+'</span>';
  h+='<span class="tag" style="color:'+M.c+';background:'+M.bg+';border-color:'+M.c+'">'+M.n+'</span>';
  if(info.attr&&typeof ATTR6N!=='undefined'&&ATTR6N[info.attr])h+='<span class="tag" style="color:'+ATTR6N[info.attr].c+'">'+esc(ATTR6N[info.attr].ch+' '+ATTR6N[info.attr].n)+'</span>';
  h+='</div>';
  if(info.estDmg>0){
    h+='<div class="dmg">ดาเมจตอนนี้: <strong>'+info.estDmg+'</strong>'+(info.hits>1?' × '+info.hits+' สาย':info.spin?' ต่อจังหวะหมุน':'')+' ('+M.n+')<br>';
    h+=info.legacy?'โหมดทดสอบเก่า: ไม่ใช้สูตรภายนอก/ภายใน':'คิดจาก: '+esc(info.scaleStatTh)+(info.dmgType==='hybrid'?' + กำลังภายใน':'')+' '+info.scalePct+'%';
    if(info.synPct>0)h+=' · <span style="color:#8ef5b8">ธาตุชุดวิชา +'+info.synPct+'%</span>';
    h+='<br><span style="opacity:.75">ก่อนหักเกราะ'+(info.dmgType==='internal'?'ภายใน':info.dmgType==='external'?'ภายนอก':'ภายนอก/ภายใน')+'ของเป้าหมาย</span></div>';
  }
  h+='<div class="meta"><span>'+esc(info.cost)+'</span><span>CD '+esc(info.cd)+'</span><span>ระยะ '+esc(info.rng)+'</span></div>';
  if(info.buffs.length)h+='<div class="sec bf">▲ บัฟ: '+esc(info.buffs.join(' · '))+'</div>';
  if(info.debuffs.length)h+='<div class="sec db">▼ ดีบัฟ/ควบคุม: '+esc(info.debuffs.join(' · '))+'</div>';
  if(info.specials.length)h+='<div class="sec sp">★ พิเศษ: '+esc(info.specials.join(' · '))+'</div>';
  if(!info.buffs.length&&!info.debuffs.length&&info.rawDesc)h+='<div class="sec">'+esc(info.rawDesc)+'</div>';
  if(isHold)h+='<div class="ft">ลากเพื่อเล็งแล้วปล่อย · ค้างนิ่งเกิน 0.8 วิ แล้วปล่อย = ดูอย่างเดียว ไม่ปล่อยท่า</div>';
  return h;
}

function showSkillCard(slotKey,anchorX,anchorY,isHold){
  if(!hasDom()||typeof P!=='object'||!P)return;
  var info=classifySkillWuxia(P,slotKey);if(!info)return;
  var el=ensureCard();el.innerHTML=cardHtml(info,isHold);el.classList.add('on');
  var cw=el.offsetWidth||280,ch=el.offsetHeight||150,iw=G.innerWidth||800,ih=G.innerHeight||600;
  el.style.left=Math.max(8,Math.min(iw-cw-8,anchorX-cw*.5))+'px';
  el.style.top=Math.max(8,Math.min(ih-ch-8,anchorY-ch-18))+'px';
}
function hideSkillCard(){if(cardEl)cardEl.classList.remove('on')}

function isPcBar(){try{return document.body.classList.contains('pc')&&!document.body.classList.contains('uiedit')}catch(e){return false}}
function now(){return (typeof performance!=='undefined'&&performance.now)?performance.now():Date.now()}

function bindHoldAndHover(btn,slotKey){
  if(!btn||btn._sc613||!btn.addEventListener)return;
  if(!slotKey)slotKey=btn.dataset&&btn.dataset.k;
  if(!slotKey||slotKey==='atk')return;
  btn._sc613=true;
  var holdTimer=0,sx=0,sy=0,inspected=false;
  btn.addEventListener('pointerenter',function(e){
    if(e.pointerType==='mouse'&&state==='play'){var r=btn.getBoundingClientRect();showSkillCard(slotKey,r.left+r.width*.5,r.top,false)}
  });
  btn.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse')hideSkillCard()});
  btn.addEventListener('pointerdown',function(e){
    /* PC bar: the bar is for looking; a mouse click here must not cast or attack */
    if(e.pointerType==='mouse'&&isPcBar()){e.preventDefault();e.stopImmediatePropagation();return}
    if(state!=='play')return;
    sx=e.clientX;sy=e.clientY;inspected=false;btn._sc613T0=now();clearTimeout(holdTimer);
    holdTimer=setTimeout(function(){inspected=true;var r=btn.getBoundingClientRect();showSkillCard(slotKey,r.left+r.width*.5,r.top,true)},350);
  },true);
  btn.addEventListener('pointermove',function(e){if(holdTimer&&Math.hypot(e.clientX-sx,e.clientY-sy)>14){clearTimeout(holdTimer);holdTimer=0}},true);
  var endHold=function(){clearTimeout(holdTimer);holdTimer=0;if(inspected)hideSkillCard();inspected=false};
  btn.addEventListener('pointerup',endHold,true);
  btn.addEventListener('pointercancel',endHold,true);
}

/* 09a asks this on release: held still for HOLD_MS or more = look only */
function heldTooLong(t0,dragged){return !dragged&&t0>0&&(now()-t0)>=HOLD_MS}

function bindAll(){
  if(!hasDom())return;
  injectStyles();
  var ids=['b1','b2','b3','bR','bF','bD'];/* [Claude 9.0] */
  for(var i=0;i<ids.length;i++){var b=document.getElementById(ids[i]);if(b)bindHoldAndHover(b,b.dataset&&b.dataset.k)}
}

var API={inspect:classifySkillWuxia,liveDmg:liveDmg,show:showSkillCard,hide:hideSkillCard,bind:bindHoldAndHover,bindAll:bindAll,heldTooLong:heldTooLong,HOLD_MS:HOLD_MS,META:DMGTYPE_META,STAT_TH:STAT_NAME_TH};
G.SKILLCARD_WUXIA=API;
try{bindAll()}catch(e){}

/* ---- [Claude 7.2] skills page in 2 tabs: ชุดวิชายุทธ / ปราณในและลมปราณ ----
   Display only: every number comes from the game's own functions (pw, cdOf, rngOf, reachOf6, reachTxt6, attrLine6, ATTR6T, NGBEAT,
   QG, classifySkillWuxia). The parts that 08 makes are marked data-sk72 and moved here with their buttons and listeners.
   Off under ST_LEGACY (old suites see the 1-page list). */
var SKTAB72=1;
var CSS72K=
 '#skpTabs{display:flex;gap:6px;margin:4px 0 8px}'+
 '#skpTabs button{flex:1;min-height:36px;border-radius:18px;font:600 14px Kanit,sans-serif;cursor:pointer;border:2px solid rgba(110,226,186,.38);background:rgba(16,33,35,.94);color:#eef4ef;padding:4px 10px}'+
 '#skpTabs button.on{background:linear-gradient(135deg,#1a544a,#246f60);border-color:#dfbe78;color:#f9f7ee}'+
 '.skp72grp,.skp72sum{border-radius:14px;padding:7px 9px 5px;margin:8px 0;text-align:left;background:rgba(12,24,26,.94);color:#eef4ef;border:1.5px solid rgba(110,226,186,.3)}'+
 '.skp72grp>b.sk72h,.skp72sum>b.sk72h{display:block;color:#dfbe78;font-size:14px;margin:2px 2px 6px}'+
 '.skp72grp .row{margin:6px 0}'+
 '.sk72tags{display:flex;flex-wrap:wrap;gap:4px;margin:3px 0 2px}'+
 '.sk72t{font-size:11px;padding:1px 7px;border-radius:7px;border:1px solid currentColor;background:rgba(10,20,22,.9);line-height:1.5;font-weight:600}'+
 '.sk72t.mv{color:#dfbe78}.sk72t.sh{color:#8ee8d4}.sk72t.sp{color:#ffd36e}.sk72t.st{color:#c5d8d2;font-weight:400}'+
 '.sk72n{font-size:12px;color:#eef4ef;background:rgba(10,20,22,.72);border-radius:7px;padding:3px 7px;margin:3px 0;line-height:1.5}'+
 '.sk72n b{color:#ffd35a}'+
 '.sk72fx{font-size:12px;margin:2px 0;padding:1px 7px;border-radius:6px;background:rgba(10,20,22,.86);line-height:1.45}'+
 '.sk72fx.bf{color:#7ff0ae}.sk72fx.cc{color:#ffa3b0}.sk72fx.db{color:#d8b4ff}.sk72fx.sp{color:#ffd36e}'+
 '.skp72sum>div{margin:2px 0;font-size:12.5px;color:#eef4ef}.skp72sum .sk72sub{color:#c5d8d2}'+
 'table.sk72tb{width:100%;border-collapse:collapse;font-size:12.5px;margin:4px 0;background:rgba(10,20,22,.72);color:#eef4ef;border-radius:8px}'+
 'table.sk72tb td,table.sk72tb th{padding:3px 6px;border-top:1px dashed rgba(110,226,186,.22);text-align:left;color:#eef4ef}'+
 'table.sk72tb th{color:#dfbe78}table.sk72tb td.on{color:#dfbe78;font-weight:700}table.sk72tb td.cur{color:#8ee8d4;font-weight:700}'+
 '.sk72d{color:#c5d8d2;font-size:12px;margin:2px 0}';
function css72(){if(!hasDom()||G.__sk72css)return;G.__sk72css=true;try{var s=document.createElement('style');s.id='sk72-css';s.textContent=CSS72K;if(document.head&&document.head.appendChild)document.head.appendChild(s)}catch(e){}}
function e72(tag,cls,txt){var x=document.createElement(tag);if(cls)x.className=cls;if(txt!=null)x.textContent=txt;return x}
function tg72(x){try{return x&&x.getAttribute?x.getAttribute('data-sk72'):null}catch(e){return null}}
function chip72(box,txt,kind){box.append(e72('span','sk72t '+kind,'['+txt+']'));return box}
function fx72(box,cls,txt){box.append(e72('div','sk72fx '+cls,txt))}
var MOVE72={'ท่าหลอก · ทำลายเกราะ':'ท่าหลอก·ทำลายเกราะ','ท่าไม้ตาย · โทสะ':'ท่าไม้ตาย·โทสะ','วิชาตัวเบา · หลบหลีก':'ตัวเบา','เคล็ดเสริมปราณ':'เสริมปราณ','ท่าจริง':'ท่าจริง'};
var CC72=/^(มึน|ล้ม|งัดลอย|ลอยกลางอากาศ|ตรึงขา|ใบ้สกิล|ทำลายเกราะคนที่ปัดป้อง)/;
function shape72(S){if(!S)return 'ล็อคเป้าเดี่ยว';if(S.pierce)return 'เส้นตรงทะลุ';var t=S.tg;try{if(!t&&typeof skTg==='function')t=skTg(S)}catch(e){}return t==='group'?'วงกว้างหมู่':t==='self'?'เสริมตัวเอง':'ล็อคเป้าเดี่ยว'}
function dmgTags72(box,I,fb){var t=I&&I.dmgType&&I.dmgType!=='none'?I:fb;if(!t)return;var M=DMGTYPE_META[t.dmgType]||DMGTYPE_META.external;
 var c=e72('span','sk72t','['+M.n+']');c.style.color=M.c;box.append(c);
 if(t.scaleStat){var th=STAT_NAME_TH[t.scaleStat]||t.scaleStat;box.append(e72('span','sk72t st','คิดจาก '+th+(t.dmgType==='hybrid'?' + กำลังภายใน':'')))}}
function specials72(S,f,k){var o=[];if(!S)return o;
 if(S.rockBreak)o.push('ทำลายหินได้');
 if(S.arm)o.push(S.arm==='red'?'เกราะแดง':'เกราะทอง');
 if(S.drain||S.kind==='lifestealAoe')o.push('ดูดเลือด');
 if(S.cc&&S.cc.brk)o.push('ทำลายเกราะทอง');
 if(S.pierce)o.push('ทะลุหลายเป้า');
 if(S.cc&&S.cc.vac||(S.kb||0)<0)o.push('ดึงศัตรูเข้าหา');
 return o}
function stripTag72(d){return String(d||'').replace(/^\[[^\]]*\]\s*/,'')}
/* one move: tags, live numbers, effects on their own lines */
function enrich72(row,k){
 var d=row.firstChild;if(!d||!d.append)return;
 var S=null,I=null;try{S=skOf(P,k)}catch(e){}try{I=classifySkillWuxia(P,k)}catch(e){}
 var ps=d.querySelectorAll?d.querySelectorAll('p'):[],desc=ps[0],st=ps[1];
 var stx=st?String(st.textContent||''):'';var keepSt=/^(ปลดล็อก|ยังไม่ได้เรียน)/.test(stx);
 if(desc)desc.textContent=stripTag72(desc.textContent);
 if(st&&!keepSt&&st.remove)st.remove();
 var tags=e72('div','sk72tags');
 if(k==='atk'){
  chip72(tags,'ท่าจริง','mv');dmgTags72(tags,I,{dmgType:'external',scaleStat:'str'});
  var R=reachOf6(P),T=reachTxt6(P),one=9*R.dmg*(typeof K6!=='undefined'?K6:1)*pw(P,'atk')*(typeof attrMul6==='function'?attrMul6(P):1);
  chip72(tags,T&&R.proj?'ยิงไกลเป็นเส้นตรง':'ฟันกวาดตามมุม','sh');d.append(tags);
  var n=e72('div','sk72n');n.append(document.createTextNode('ดาเมจตอนนี้ ~'),e72('b',null,String(Math.round(one))),document.createTextNode(' ต่อครั้ง (ครั้งที่ 3 ~'+Math.round(one*15/9)+') · ระยะจริง '+Math.round(R.rng)+' px'+(R.proj?' (ยิงไกล)':' · มุมกวาด '+Math.round(R.arc)+'°')+' · ความเร็ว '+R.cd.toFixed(2)+' วิ/ครั้ง'));d.append(n);
  fx72(d,'sp','ครั้งที่ 3 ของชุด: แรงขึ้น ×1.67 · ระยะ +4 px · ใช้เวลาฟันนานขึ้น ×1.35'+(R.proj?' · ยิงเพิ่ม 2 ลูก ลูกละครึ่งแรง':''));
  fx72(d,'bf','ไม่มีตัวนับคอมโบ ตีครั้งไหนก่อนก็ได้ เว้นจังหวะนานเกิน '+(.8+R.cd).toFixed(1)+' วิ ชุดจะเริ่มนับครั้งที่ 1 ใหม่');
  return}
 if(!I)return;
 chip72(tags,MOVE72[I.moveTag]||I.moveTag,'mv');
 if(k!=='dash'||I.dmgType!=='none')dmgTags72(tags,I,null);
 chip72(tags,k==='feint'?'ล็อคเป้าเดี่ยว':k==='dash'?'เคลื่อนที่':shape72(S),'sh');
 var sp=specials72(S,P,k);
 for(var i=0;i<sp.length;i++)chip72(tags,sp[i],'sp');
 d.append(tags);
 var n=e72('div','sk72n');
 if(I.estDmg>0){n.append(document.createTextNode('ดาเมจตอนนี้ ~'),e72('b',null,String(I.estDmg)),document.createTextNode((I.hits>1?' × '+I.hits+' สาย':I.spin?' ต่อจังหวะหมุน':'')+' · '))}
 n.append(document.createTextNode((I.rng==='รอบตัว'&&shape72(S)==='เสริมตัวเอง'?'ใช้กับตัวเอง':'ระยะจริง '+I.rng)+' · '+(isUlt90(P,k)?'ใช้โทสะ 100':I.cost.replace('ลมปราณ','ใช้ลมปราณ'))+' · คูลดาวน์ '+I.cd));
 if(S&&S.t==='buff'&&S.dur&&S.kind!=='regen'){var lv=(P.sl&&P.sl[k])||1;n.append(document.createTextNode(' · นาน '+(S.dur+.3*(lv-1)).toFixed(1)+' วิ'))}
 d.append(n);
 for(i=0;i<I.buffs.length;i++)fx72(d,'bf','▲ '+I.buffs[i]);
 for(i=0;i<I.debuffs.length;i++){var t=I.debuffs[i].replace('ลดการฟื้นฟู','ลดฮีล').replace('พิษ/เผาต่อเนื่อง','พิษซ้อน/เผาต่อเนื่อง');fx72(d,CC72.test(t)?'cc':'db','▼ '+t)}
}
function parry72(row){var d=row.firstChild;if(!d||!d.append)return;var gs=null;try{gs=setOf(P)}catch(e){}var SC=sc(P);
 var ps=d.querySelectorAll?d.querySelectorAll('p'):[];if(ps[1]&&ps[1].remove)ps[1].remove();
 var tags=e72('div','sk72tags');chip72(tags,'ปัดป้อง','mv');chip72(tags,gs&&gs.guard360?'กัน 360°':'กัน 150° ด้านหน้า',gs&&gs.guard360?'sp':'sh');d.append(tags);
 var n=e72('div','sk72n');n.textContent='ลดดาเมจ 75% · ปัดสมบูรณ์เมื่อกดทันก่อนโดนตี 0.2 วิ · พลังป้องกันหมด = เกราะแตก 2 วิ'+(gs&&gs.guard360?' · ชุดนี้กันรอบทิศ'+(gs.guardSpd?' และเดินได้ระหว่างปัด':''):'');d.append(n);
 fx72(d,'bf','▲ โบนัสสำนักเมื่อปัดสำเร็จ: '+SC.pp+' (ทุก 1.5 วิ)');
 fx72(d,'cc','▼ โดนท่าหลอกขณะปัด = เกราะแตก ล้ม 1.4 วิ');}
/* [Claude 9.0] phase 2: qinggong card on the skills page (3 moves, the tier each is at, where the next manual drops, honor exchange) */
function qg90Card(d){var T=QGT90,R=QG90.run[QGU90.run],J=QG90.jump[QGU90.jump],D=QG90.dash[QGU90.dash];
 var tags=e72('div','sk72tags');chip72(tags,'ตัวเบา','mv');chip72(tags,'วิ่ง '+T[QGU90.run],'mv');chip72(tags,'กระโดด '+T[QGU90.jump],'mv');chip72(tags,'แดช '+T[QGU90.dash],'mv');d.append(tags);
 fx72(d,'bf','▲ '+R.name+' (Shift ค้าง หรือแตะค้างปุ่มตัวเบา): เร็ว ×'+R.spdMul+' · ใช้แถบตัวเบา '+R.drainLand+'/วิ บนบก '+R.drainWater+'/วิ บนน้ำ');
 fx72(d,'bf','▲ '+J.name+' (Space หรือแตะปุ่มตัวเบา): อยู่กับที่ใช้ '+J.standCost+' · กดทิศพร้อมกระโดดไป '+J.minDist+'–'+J.maxDist+' px ใช้ '+J.dirMinCost+'–'+J.dirMaxCost+' · กดค้างยิ่งสูงไกล ปล่อยแล้วลงพื้น · คูลดาวน์ '+J.cd+' วิ'+(J.airJumps?' · กดซ้ำกลางอากาศได้ 1 ครั้ง':'')+(J.crossObstacle?' · ข้ามต้นไม้และหินได้':''));
 fx72(d,'bf','▲ '+D.name+' (V หรือกดปุ่มเดินทิศเดิมสองครั้งเร็วๆ หรือ Ctrl ตอนเต็มจอ): แตะพุ่ง '+D.minDist+' px กดค้างไกลสุด '+D.maxDist+' px ใช้ '+D.minCost+'–'+D.maxCost+' · คูลดาวน์ '+D.cd+' วิ · หลบการโจมตีได้ '+D.iframe+' วิแรก');
 fx72(d,'cc','▼ ระหว่างต่อสู้แถบตัวเบาฟื้นแค่ '+QG90.regenInCombat+'/วิ (นอกการต่อสู้ '+QG90.regenOutCombat+' นั่งสมาธิ '+QG90.regenMed+') และเริ่มฟื้นหลังหยุดใช้ '+QG90.regenDelay+' วิ · ต่ำกว่า '+QG90.exhaustAt+' จะเหนื่อยล้าจนกว่าจะฟื้นถึง '+QG90.exhaustRecover);
 fx72(d,'cc','▼ แดชหรือกระโดดไปติดกันภายใน '+QG90.chainWindow+' วิ ใช้แถบเพิ่มครั้งละ '+Math.round(QG90.chainStep*100)+'% (สูงสุด '+Math.round(QG90.chainMaxAdd*100)+'%) · โดนกระสุนหรือท่าล็อกเป้ากลางอากาศจะร่วงล้ม '+QG90.airSnipeKd+' วิ');
 var nx=[];for(var m in QGM90){var t=QGU90[m];if(t<3){var u=QG90.unlocks[m+(t+1)];if(u)nx.push(QGM90[m]+T[t+1]+': '+u.label)}}
 if(nx.length)fx72(d,'bf','◆ คัมภีร์ขั้นถัดไป · '+nx.join(' · '));
 if(QGU90.dash<2&&!QGU90.got.honor_exch_2){var h=(typeof S6==='object'&&S6?S6.honor|0:0),b=e72('button',null,'แลกคัมภีร์แดชขั้นกลาง ('+QGHONOR90+' เกียรติยศ · มี '+h+')');b.id='qg90Honor';b.disabled=h<QGHONOR90;
  b.onclick=function(){if(qgHonor90()){b.disabled=true;b.textContent='ได้คัมภีร์แดชขั้นกลางแล้ว'}};d.append(b)}}
if(typeof window!=='undefined')window.QG90CARD=qg90Card;/* for tests */
function qg72(row){var d=row.firstChild;if(!d||!d.append||typeof QG==='undefined')return;
 if(!leg90()&&typeof QG90!=='undefined'){try{var h9=d.querySelector('h3');if(h9)h9.textContent='วิชาตัวเบา · วิ่ง กระโดด แดช';var p9=d.querySelector('p');if(p9)p9.textContent='ใช้แถบตัวเบา ไม่ใช้ลมปราณ · ขึ้นขั้นด้วยคัมภีร์ ไม่ใช้แต้มวิชา';var ub9=row.children&&row.children[1];if(ub9&&ub9.remove)ub9.remove()}catch(e){}qg90Card(d);return}/* [Claude 9.0] the old school dash row shows the qinggong card, no skill-point button */
 fx72(d,'bf','▲ วิชาตัวเบา (ปุ่มตัวเบา หรือ Shift): กดค้างวิ่งเร็ว ×'+QG.spd+' ใช้แถบตัวเบา '+QG.drainL+'/วิ บนบก '+QG.drainW+'/วิ บนน้ำ · แตะเพื่อเหินเวหา '+QG.vDist+' px ใช้ '+QG.vCost+' คูลดาวน์ '+QG.vCd+' วิ')}
function setSum72(){var box=e72('div','skp72sum');box.append(e72('b','sk72h','สรุปชุดวิชาที่ใช้อยู่'));
 var S=null,L=null,R=null;try{S=setOf(P)}catch(e){}try{L=attrLine6(P)}catch(e){}try{R=reachTxt6(P)}catch(e){}
 var WN=function(w){return (typeof WEPN!=='undefined'&&WEPN[w])||w||'-'};box.append(e72('div',null,'ชุดวิชา: '+(S&&S.n||'-')+' · อาวุธ: '+WN(P.wep)+(S&&S.wep&&S.wep!==P.wep?' (ชุดนี้ใช้ '+WN(S.wep)+')':'')));
 if(L){var A=ATTR6N[L.at]||{ch:'',n:L.at};box.append(e72('div',null,'ธาตุชุดวิชา: '+A.ch+' '+A.n+' · ปราณใน: '+NG[L.ng].n+' · โบนัสประสานธาตุ +'+L.p+'%'));
  box.append(e72('div','sk72sub',L.sy?'ประสานธาตุทำงาน: '+SYN6[L.sy]:'ยังไม่ประสานธาตุ: ใช้ปราณในธาตุเดียวกับชุดวิชาเพื่อรับโบนัสพิเศษ'))}
 if(R)box.append(e72('div',null,R.txt));
 if(S&&S.guard360){var g=e72('div','sk72tags');chip72(g,'กัน 360°','sp');g.append(e72('span','sk72t st','ชุดนี้ปัดป้องได้รอบทิศ'+(S.guardSpd?' และเดินได้ระหว่างปัด':'')));box.append(g)}
 return box}
function grp72(title,list){var g=e72('div','skp72grp');g.append(e72('b','sk72h',title));for(var i=0;i<list.length;i++)if(list[i])g.append(list[i]);return g}
function realm72(){var SC=sc(P),t=tier(P.L),tb=e72('table','sk72tb'),h=e72('tr');h.append(e72('th',null,'ขั้น'),e72('th',null,'ชื่อขั้น'),e72('th',null,'ถึงที่ระดับ'));tb.append(h);
 for(var i=0;i<6;i++){var r=e72('tr'),c=i===t?'cur':'';var a=e72('td',c,(i+1)+'/6'),b=e72('td',c,(SC.realm&&SC.realm[i])||''),d=e72('td',c,String(i*2+1)+(i===t?' (ตอนนี้)':''));r.append(a,b,d);tb.append(r)}
 return tb}
function beats72(){var tb=e72('table','sk72tb'),cur=ngOf(P),h=e72('tr');h.append(e72('th',null,'ปราณใน'),e72('th',null,'ข่มธาตุ'),e72('th',null,'ดาเมจ'));tb.append(h);
 ['yang','yin','taiji'].forEach(function(k){var r=e72('tr'),c=k===cur?'on':'';r.append(e72('td',c,NG[k].ch+' '+NG[k].n),e72('td',c,NG[NGBEAT[k]].ch+' '+NG[NGBEAT[k]].n),e72('td',c,'+8%'));tb.append(r)});return tb}
function syn72(){var tb=e72('table','sk72tb'),L=attrLine6(P),h=e72('tr');h.append(e72('th',null,'ปราณใน \\ ธาตุชุดวิชา'));var cols=['yang','yin','taiji','adaptive'];
 cols.forEach(function(a){h.append(e72('th',null,ATTR6N[a].ch+' '+ATTR6N[a].n))});tb.append(h);
 ['yang','yin','taiji'].forEach(function(g){var r=e72('tr');r.append(e72('td',g===L.ng?'on':'',NG[g].n));cols.forEach(function(a){r.append(e72('td',(g===L.ng&&a===L.at)?'cur':'','+'+ATTR6T[g][a]+'%'))});tb.append(r)});return tb}
function skTabs72(){
 if(isLeg())return;var el=$('skl');if(!el||!P||!hasDom()||!el.children)return;css72();
 var kids=Array.prototype.slice.call(el.children),by={};
 for(var i=0;i<kids.length;i++){var v=tg72(kids[i]);if(v)by[v]=kids[i]}
 if(!by.sets||!by['slot-atk'])return; /* not the 08 page: leave it alone */
 var dt=$('dt9box');if(dt&&dt.remove&&dt.parentNode===el)dt.remove();
 (leg90()?['atk','s1','s2','s3','dash']:['atk','s1','s2','s3','ult']).forEach(function(k){if(by['slot-'+k])/* [Claude 9.0] */try{enrich72(by['slot-'+k],k)}catch(e){}});
 if(by.feint)try{enrich72(by.feint,'feint')}catch(e){}
 if(by.parry)try{parry72(by.parry)}catch(e){}
 if(by['slot-dash'])try{qg72(by['slot-dash'])}catch(e){}
 el.textContent='';
 var bar=e72('div');bar.id='skpTabs';bar.setAttribute('role','tablist');
 var p1=e72('div');p1.id='skpPane1';var p2=e72('div');p2.id='skpPane2';
 var b1=e72('button',null,'ชุดวิชายุทธ'),b2=e72('button',null,'ปราณในและลมปราณ');
 function show(n){SKTAB72=n;b1.className=n===1?'on':'';b2.className=n===2?'on':'';b1.setAttribute('aria-selected',n===1?'true':'false');b2.setAttribute('aria-selected',n===2?'true':'false');p1.style.display=n===1?'':'none';p2.style.display=n===2?'':'none'}
 b1.setAttribute('type','button');b2.setAttribute('type','button');b1.setAttribute('role','tab');b2.setAttribute('role','tab');
 b1.addEventListener('click',function(){show(1);try{sfx('pick')}catch(e){}});b2.addEventListener('click',function(){show(2);try{sfx('pick')}catch(e){}});
 bar.append(b1,b2);
 /* tab 1 */
 var sw=grp72('สลับชุดวิชา (3 ชุด)',[by.sets,setSum72()]);p1.append(sw);
 if(by.legend)p1.append(by.legend);
 p1.append(grp72('การโจมตีพื้นฐาน',[by['slot-atk']]));
 p1.append(grp72('กระบวนท่าหลัก',[by['slot-s1'],by['slot-s2'],by['slot-s3']].concat(by['slot-ult']?[by['slot-ult']]:[])));/* [Claude 9.0] R ult row */
 p1.append(grp72('ชิงไหวชิงพริบ ยุทธภพ',[by.feint,by.parry,by['slot-dash']]));
 if(by.note)p1.append(by.note);
 /* tab 2 */
 /* [Claude 8.7] [F3] the old 6-step sect neigong box is not built when sect cultivation (ปราณ 1–3) is on (08f used to delete it after each render) */
 var c87=typeof U86K==='object'&&U86K&&U86K.isOn()&&typeof CULT86==='object'&&CULT86&&CULT86.onFor&&typeof P==='object'&&P&&CULT86.onFor(P);
 if(c87){if(by.realm&&by.realm.parentNode)by.realm.parentNode.removeChild(by.realm)}
 else{if(by.realm){by.realm.append(e72('div','sk72d','ลมปราณประจำสำนักทำงานเองตลอด (Passive) ขั้นสูงขึ้นเมื่อระดับตัวละครถึงเกณฑ์'));by.realm.append(realm72())}
 p2.append(grp72('ลมปราณประจำสำนัก',[by.realm]));}
 p2.append(grp72('ปราณใน 3 ธาตุ',[by.ng]));
 p2.append(grp72('ตารางข่มธาตุ (ดาเมจ +8%)',[beats72(),e72('div','sk72d','หยางข่มหยิน · หยินข่มไท่เก๊ก · ไท่เก๊กข่มหยาง · คิดจากปราณในของเรากับของเป้าหมาย')]));
 var rules=[syn72(),e72('div','sk72d','โบนัสนี้แยกจากการข่มธาตุ +8% และไม่ล็อกท่าใด')];
 for(var sy in SYN6)rules.push(e72('div','sk72fx bf','▲ '+SYN6[sy]));
 if(by.setsum)rules.unshift(by.setsum);
 p2.append(grp72('กฎประสานธาตุชุดวิชากับปราณใน',rules));
 el.append(bar,p1,p2);show(SKTAB72===2?2:1);
}
G.SKTABS72={build:skTabs72,tab:function(){return SKTAB72}};

/* ---- 6.5 glue that needs the modules above (loads last) ---- */
/* skills screen: one box with each move's damage line and the stat it scales with */
if(typeof renderSkills==='function'){
  var _rs=renderSkills;
  renderSkills=function(){_rs.apply(this,arguments);try{
    var el=$('skl');if(!el||!P||!hasDom())return;
    var box=document.createElement('div');box.className='prn';box.id='dt9box';
    var hb=document.createElement('b');hb.textContent='สายดาเมจ (ภายนอก / ภายใน / ผสม)';box.append(hb);
    var keys=leg90()?['s1','s2','s3','feint','dash']:['s1','s2','s3','ult','feint'];/* [Claude 9.0] */
    for(var i=0;i<keys.length;i++){var I=classifySkillWuxia(P,keys[i]);if(!I)continue;
      var r=document.createElement('div');r.style.fontSize='12px';
      var t=I.name+': ';
      if(I.dmgType==='none')t+='ไม่มีดาเมจ';
      else t+=I.dmgTypeTh+' · ใช้'+I.scaleStatTh+(I.dmgType==='hybrid'?'+กำลังภายใน':'')+(I.legacy?'':' '+I.scalePct+'%')+' · ดาเมจตอนนี้ '+I.estDmg;
      r.textContent=t;
      var tag=document.createElement('span');tag.className='dt9';tag.style.color=I.dmgMeta.c;tag.textContent=I.dmgMeta.n;r.append(tag);
      box.append(r)}
    var nt=document.createElement('div');nt.style.opacity='.75';nt.style.fontSize='11.5px';
    nt.textContent='ภายนอกโดนหักด้วยป้องกันภายนอก (ร่างกาย+พละกำลัง) · ภายในโดนหักด้วยป้องกันภายใน (จิตวิญญาณ+กำลังภายใน) · กดค้างปุ่มสกิลเพื่อดูการ์ด';
    box.append(nt);
    var first=el.querySelector&&el.querySelector('.row');if(first&&el.insertBefore)el.insertBefore(box,first);else el.append(box);
  }catch(e){}
  try{skTabs72()}catch(e){} /* [Claude 7.2] 2 tabs */};
}
/* dev panel: switch the 6.5 skeleton rigs and the world motion on and off */
if(typeof renderDev==='function'){
  var _rd=renderDev;
  renderDev=function(){/* keeps every older section (5.3 vfxDemo53, 5.4 lfGm54, 6 hub) */_rd.apply(this,arguments);try{
    var el=$('devBody');if(!el||!P||typeof dvSec!=='function')return;
    var g=dvSec(el,'6.5 โครงกระดูกและฉากเคลื่อนไหว','ปิดเพื่อกลับไปใช้ภาพแบบ 5.4');
    if(typeof RIG6!=='undefined'&&RIG6)dvBt(g,'ตัวละครโครงกระดูก (rig, ทดลอง)',RIG6.isOn(),function(){RIG6.setOn(!RIG6.isOn());renderDev()});
    if(typeof WORLD6D!=='undefined'&&WORLD6D)dvBt(g,'ฉากเคลื่อนไหว (ต้นไม้ไหว ฝูงนก)',WORLD6D.isOn(),function(){WORLD6D.setOn(!WORLD6D.isOn());renderDev()});
  }catch(e){}};
}
})();
