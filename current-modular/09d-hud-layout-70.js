/* js/09d-hud-layout-70.js  [Claude 7.0] HUD layout: top-centre stack, 2-row tool grid with fold, flow columns left/right, one action row,
   portrait play, placement per screen shape. All of it is off under ST_LEGACY and when there is no real page (test harness).
   Loaded last, after 09c. Region sizes are worked out by H70G.geom(W,H,pc,safe) so they can be checked for overlaps without a browser. */
var H70G=(function(){
 // per-mode sizes. CSS v7.0 block in styles.css carries the same numbers (tests/tests-p7.0.js checks they match).
 var CFG={
  port:{meW:198,meWv:.54,meH:96,mm:80,znW:120,rowH:22,rowN:3,rowG:7,tbW:40,tbH:36,tbG:4,stickR:54,actMin:150,actMax:300,potS:44,lfW:92,lfH:68,lfRow:0,pillW:172,pillH:28,zoneH:22,evH:22,lfBarH:40,tgtH:52,stgH:24,cGap:3,cwMax:240,gutMin:76,bfRows:2,feedLines:2},
  land:{meW:210,meH:92,mm:76,znW:76,rowW:206,rowH:24,tbW:44,tbH:32,tbG:4,stickR:56,actMin:200,actMax:330,potS:44,lfW:84,lfH:30,lfRow:1,pillW:172,pillH:28,zoneH:20,evH:20,lfBarH:34,tgtH:48,stgH:20,cGap:3,cwMax:440,cwMin:210,rlW:200,bfRows:1,feedLines:1},
  tab:{meW:248,meH:118,mm:108,znW:150,rowW:240,rowH:26,tbW:50,tbH:36,tbG:5,stickR:62,actMin:220,actMax:380,potS:48,lfW:92,lfH:34,lfRow:1,pillW:190,pillH:30,zoneH:22,evH:22,lfBarH:44,tgtH:54,stgH:24,cGap:3,cwMax:440,rlW:240,bfRows:2,feedLines:3},
  pc:{meW:248,meH:118,mm:108,mmBig:150,znW:200,rowW:300,rowH:28,tbW:56,tbH:36,tbG:5,actMin:240,actMax:420,potS:44,lfW:92,lfH:68,lfRow:0,pillW:190,pillH:30,zoneH:22,evH:22,lfBarH:44,tgtH:54,stgH:24,cGap:3,cwMax:440,rlW:300,bfRows:2,feedLines:4,padB:52,padG:6,padN:9}
 };
 dual90(CFG.pc,'padN',10);/* [Claude 9.0] PC bar: + R (ult) */
 function mode(W,H,pc){if(pc)return'pc';if(H>=W)return'port';return H<=500?'land':'tab'}
 function padScale(m,W,H,S,c){
  if(m==='port'){const byW=(W-S.sr-S.sl-2*c.stickR-14)/276,byH=(H*.34)/268;return Math.max(.6,Math.min(1,byW,byH))}
  if(m==='land')return H<=380?.76:H<=430?.86:1;
  return 1}
 // touch pad: button rects in screen space (pad box is 276x268, scaled from its bottom-right corner)
 function padRects(W,H,S,s){
  var B=[['bA',6,6,88],['bD',142,20,58],['b1',126,81,58],['b2',81,126,58],['b3',20,142,58],['bP',210,6,64],['bF',10,208,58],['bW',172,150,52],['bQ',214,80,58],['bR',84,204,58]];/* [Claude 9.0] bR */
  if(H<=430)B[6]=['bF',228,148,58];
  var ox=W-S.sr,oy=H-S.sb;return B.map(function(b){var d=b[3]*s;return{k:'pad_'+b[0],x:ox-(b[1]+b[3])*s,y:oy-(b[2]+b[3])*s,w:d,h:d}})}
 function R(k,x,y,w,h){return{k:k,x:Math.round(x),y:Math.round(y),w:Math.round(w),h:Math.round(h)}}
 function hitX(r,x0,x1){return r.x<x1&&r.x+r.w>x0}
 function hitY(r,y0,y1){return r.y<y1&&r.y+r.h>y0}
 // the top edge of the first thing below y0 that shares the x range [x0,x1)
 function floorAt(rs,x0,x1,y0,H){var b=H;for(var i=0;i<rs.length;i++){var r=rs[i];if(r.h>0&&hitX(r,x0,x1)&&r.y+r.h>y0&&r.y<b)b=r.y}return b}
 // free band on a row: nearest obstacle edges left and right of cx
 function band(rs,y0,y1,cx,W,S){var L=S.sl,Rr=W-S.sr;for(var i=0;i<rs.length;i++){var r=rs[i];if(!(r.h>0)||!hitY(r,y0,y1))continue;if(r.x+r.w<=cx)L=Math.max(L,r.x+r.w);else if(r.x>=cx)Rr=Math.min(Rr,r.x);else return null}return[L,Rr]}
 function geom(W,H,pc,S0){
  var S=S0||{sl:10,sr:10,st:10,sb:12},m=mode(W,H,pc),c=CFG[m],g=8,out={mode:m,W:W,H:H,r:{},v:{}},r=out.r,v=out.v;
  var meW=m==='port'?Math.min(c.meW,W*c.meWv):Math.min(c.meW,W*(m==='land'?.32:.5));
  var mm=m==='pc'&&W>=900&&H>=560?c.mmBig:c.mm;
  var bottoms=[];
  // ---- bottom clusters
  var ps=1;
  if(m!=='pc'){
   var sr=c.stickR,scx=S.sl+sr+(m==='port'?4:8),scy=H-S.sb-sr-(m==='port'?16:8);
   r.stick=R('stick',scx-sr,scy-sr,2*sr,2*sr);bottoms.push(r.stick);
   var tw=3*c.tbW+2*c.tbG+10,th=2*c.tbH+c.tbG+10;
   // tools go above the joystick (portrait), else left of the minimap; on a narrow landscape screen where that squeezes the centre stack, beside the joystick
   var Lb0=S.sl+meW+g,tx=W-S.sr-mm-g-tw;
   if(m==='port'){r.tools=R('tools',S.sl,r.stick.y-g-th,tw,th);out.toolsAt='stick'}
   else if(m==='land'&&2*Math.min(W/2-Lb0,tx-g-W/2)<c.cwMin){r.tools=R('tools',r.stick.x+r.stick.w+g,H-S.sb-th,tw,th);out.toolsAt='stick'}
   else{r.tools=R('tools',tx,S.st,tw,th);out.toolsAt='top'}
   // pad scale: shrink it until no button touches the joystick or a tool grid that sits beside it
   ps=padScale(m,W,H,S,c);var pr,hitPad=function(q){return pr.some(function(p){return p.x<q.x+q.w+4&&p.x+p.w+4>q.x&&p.y<q.y+q.h+4&&p.y+p.h+4>q.y})};
   for(;;){pr=padRects(W,H,S,ps);if(ps<=.6||!(hitPad(r.stick)||(out.toolsAt==='stick'&&hitPad(r.tools))))break;ps=Math.max(.6,ps-.02)}
   pr.forEach(function(p){r[p.k]=p;bottoms.push(p)});
   var padT=Math.min.apply(null,pr.map(function(p){return p.y})),padL=Math.min.apply(null,pr.map(function(p){return p.x}));
   if(m==='port'){
    r.pot=R('pot',W-S.sr-c.potS,padT-6-c.potS,c.potS,c.potS);
    r.lf=R('lf',W-S.sr-c.lfW,r.pot.y-6-c.lfH,c.lfW,c.lfH);
   }else{
    r.pot=R('pot',padL-6-c.potS,H-S.sb-c.potS,c.potS,c.potS);
    if(out.toolsAt==='stick')r.lf=R('lf',r.pot.x+r.pot.w-c.lfW,r.pot.y-6-68,c.lfW,68);
    else{var lw=c.lfRow?2*c.lfW+6:c.lfW;r.lf=R('lf',r.pot.x-6-lw,H-S.sb-c.lfH,lw,c.lfH)}
   }
   ['pot','lf'].forEach(function(k){bottoms.push(r[k])});if(out.toolsAt==='stick')bottoms.push(r.tools);
  }else{
   var pw=c.padN*c.padB+(c.padN-1)*c.padG;
   r.pad=R('pad',W/2-pw/2,H-S.sb-c.padB,pw,c.padB);bottoms.push(r.pad);
   r.pot=R('pot',r.pad.x+pw+g,H-S.sb-c.potS-4,c.potS,c.potS);bottoms.push(r.pot);
   if(H>430){var hw=Math.min(760,W*.86,W-2*(S.sl+3*c.tbW+2*c.tbG+10+g));r.hint=R('hint',W/2-hw/2,H-S.sb-60-36,hw,36);bottoms.push(r.hint)}
   var tw3=3*c.tbW+2*c.tbG+10,th3=2*c.tbH+c.tbG+10;
   r.tools=R('tools',S.sl,H-S.sb-th3,tw3,th3);bottoms.push(r.tools);out.toolsAt='bl';
   r.lf=R('lf',W-S.sr-c.lfW,H-S.sb-110-c.lfH,c.lfW,c.lfH);bottoms.push(r.lf);
  }
  // ---- right column: minimap, zone name (overlaps the map's lower edge), one row zoom+time+score, then board/feed
  r.mm=R('mm',W-S.sr-mm,S.st,mm,mm);
  r.zn=R('zn',W-S.sr-Math.max(mm,Math.min(c.znW,W*.4)),S.st+mm-12,Math.max(mm,Math.min(c.znW,W*.4)),20);
  var rowW,rowH;
  if(m==='port'){rowW=c.gutMin;rowH=c.rowN*c.rowH+(c.rowN-1)*(c.rowG||3)/* [Claude 7.1] rowG */}else{rowW=c.rowW;rowH=c.rowH}
  r.row=R('row',W-S.sr-rowW,r.zn.y+r.zn.h+4,rowW,rowH);
  // ---- top centre stack
  var cy,cw;
  if(m==='port'){cy=S.st+c.meH+6;cw=Math.min(c.cwMax,W-2*(S.sl+c.gutMin+g))}
  else{cy=S.st;var Lb=S.sl+meW+g,Rb=Math.min(r.row.x,r.zn.x,out.toolsAt==='top'?r.tools.x:W)-g;if(m==='pc')Rb=Math.min(Rb,W-S.sr-c.rlW-g);
   cw=Math.min(c.cwMax,2*Math.min(W/2-Lb,Rb-W/2))}
  var ch=c.evH+c.lfBarH+c.tgtH+c.stgH+3*c.cGap; // #zone hides while the target or boss bar shows
  r.center=R('center',W/2-cw/2,cy,cw,ch);
  // ---- left column under #me
  var llW=m==='port'?Math.round(W/2-cw/2-g-S.sl):meW;
  r.me=R('me',S.sl,S.st,meW,c.meH);
  // ---- right column under the row: width, floor
  var rlW=m==='port'?Math.round(W-S.sr-(W/2+cw/2+g)):Math.min(c.rlW,W*.4);
  // ---- action row (gather / dungeon / invite / legend): bottom ~96-110 px up, centred in the free band, moved up until wide enough
  var aH=36,yb=H-S.sb-(m==='pc'?98:88),act=null;
  var obs=bottoms.slice();
  for(var k=0;k<60&&!act;k++,yb-=8){
   var b=band(obs,yb-aH,yb,W/2,W,S);if(!b)continue;
   var L2=b[0]+g,R2=b[1]-g,w=Math.min(c.actMax,R2-L2);if(w<c.actMin)continue;
   var cx=Math.max(L2+w/2,Math.min(R2-w/2,W/2));act=R('act',cx-w/2,yb-aH,w,aH)}
  if(act){r.act=act;bottoms.push(act)}
  // floors for the side columns (things below them that share their x range)
  var llY=S.st+c.meH+4,llFloor=floorAt(bottoms,S.sl,S.sl+llW,llY,H)-g;
  r.left=R('left',S.sl,llY,llW,Math.max(0,llFloor-llY));
  var rlY=r.row.y+r.row.h+4,rlFloor=floorAt(bottoms,W-S.sr-rlW,W-S.sr,rlY,H)-g;
  r.rlow=R('rlow',W-S.sr-rlW,rlY,rlW,Math.max(0,rlFloor-rlY));
  out.ps=ps;out.mm=mm;out.meW=meW;
  return out}
 function overlaps(o){var ks=Object.keys(o.r),bad=[];for(var i=0;i<ks.length;i++)for(var j=i+1;j<ks.length;j++){var a=o.r[ks[i]],b=o.r[ks[j]];if(!(a.h>0&&b.h>0&&a.w>0&&b.w>0))continue;
  if(a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y){
   // the zone label is drawn over the minimap's lower edge on purpose; pad buttons sit inside the pad box
   if((a.k==='mm'&&b.k==='zn')||(a.k==='zn'&&b.k==='mm'))continue;if(a.k.indexOf('pad_')===0&&b.k.indexOf('pad_')===0)continue;bad.push(a.k+'x'+b.k)}}return bad}
 return{CFG:CFG,mode:mode,geom:geom,overlaps:overlaps,padRects:padRects}
})();
/* ---- 7.0 DOM: groups the HUD into flow columns and places them from HUD70.geom ---- */
var HUD70=(function(G){
 var KEY='yuttapop-hud70-v1',ready=false,st={tools:false,qt:false},last='',tickT=null,tipShown=false;
 function legacy(){return typeof ST_LEGACY!=='undefined'&&ST_LEGACY}
 function on(){return ready&&!legacy()}
 function g$(id){return document.getElementById(id)}
 function load(){try{var o=JSON.parse(localStorage.getItem(KEY)||'{}');st.tools=!!(o&&o.tools);st.qt=!!(o&&o.qt)}catch(e){st={tools:false,qt:false}}}
 function save(){try{localStorage.setItem(KEY,JSON.stringify({tools:st.tools?1:0,qt:st.qt?1:0}))}catch(e){}}
 // safe-area insets as px (the CSS vars hold max(10px,env(...)), which only the browser resolves)
 var probe=null;
 function insets(){
  if(!probe){probe=document.createElement('div');probe.style.cssText='position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:var(--st) var(--sr) var(--sb) var(--sl)';document.body.appendChild(probe)}
  var cs=getComputedStyle(probe),f=function(v,d){v=parseFloat(v);return isFinite(v)?v:d};
  return{sl:f(cs.paddingLeft,10),sr:f(cs.paddingRight,10),st:f(cs.paddingTop,10),sb:f(cs.paddingBottom,12)}}
 function isPc(){return document.body.classList.contains('pc')||!document.body.classList.contains('touch')}
 function apply(force){
  if(!on())return;
  var W=innerWidth|0,H=innerHeight|0,pc=isPc(),S=insets(),sig=[W,H,pc,S.sl,S.sr,S.st,S.sb].join(',');
  if(!force&&sig===last)return;last=sig;
  var o=G.geom(W,H,pc,S),c=G.CFG[o.mode],ds=document.documentElement.style,px=function(n){return Math.round(n)+'px'};
  var b=document.body.classList;['port','land','tab','pc'].forEach(function(m){b.toggle('h70-'+m,m===o.mode)});
  ['stick','top','bl'].forEach(function(a){b.toggle('h70-tools-'+a,o.toolsAt===a)});
  b.toggle('h70-lfrow',!!c.lfRow&&o.toolsAt!=='stick');
  for(var k in o.r){var r=o.r[k];if(k.indexOf('pad_')===0)continue;
   ds.setProperty('--h70-'+k+'-x',px(r.x));ds.setProperty('--h70-'+k+'-y',px(r.y));ds.setProperty('--h70-'+k+'-w',px(r.w));ds.setProperty('--h70-'+k+'-h',px(r.h));
   ds.setProperty('--h70-'+k+'-r',px(W-r.x-r.w));ds.setProperty('--h70-'+k+'-b',px(H-r.y-r.h))}
  if(o.r.stick){ds.setProperty('--h70-stick-cx',px(o.r.stick.x+o.r.stick.w/2));ds.setProperty('--h70-stick-cy',px(o.r.stick.y+o.r.stick.h/2))}
  ds.setProperty('--h70-ps',String(+o.ps.toFixed(3)));ds.setProperty('--h70-mm',px(o.mm));ds.setProperty('--h70-meW',px(o.meW));
  ds.setProperty('--h70-tbW',px(c.tbW));ds.setProperty('--h70-tbH',px(c.tbH));ds.setProperty('--h70-tbG',px(c.tbG));
  ds.setProperty('--h70-potS',px(c.potS));ds.setProperty('--h70-feedN',String(c.feedLines));
  HUD70.lastGeom=o}
 function setTools(min){st.tools=!!min;var t=g$('tools'),b=g$('toolsToggle');if(t)t.classList.toggle('min',st.tools);
  if(b){b.innerHTML=st.tools?'<i aria-hidden="true">☰</i><span>เมนู</span>':'<i aria-hidden="true">×</i><span>พับ</span>';b.setAttribute('aria-label',st.tools?'เปิดแถบเมนู':'พับแถบเมนู');b.setAttribute('aria-expanded',st.tools?'false':'true')}}
 function setQt(min){st.qt=!!min;var l=g$('hudLeft'),b=g$('qt6Tog');if(l)l.classList.toggle('qmin',st.qt);
  if(b){b.textContent=st.qt?'📜 ภารกิจ ▸':'📜 ภารกิจ ▾';b.setAttribute('aria-expanded',st.qt?'false':'true')}}
 function mk(tag,id,cls){var e=document.createElement(tag);e.id=id;if(cls)e.className=cls;return e}
 // pieces that other files create later (the target frame, the boss bar, the stamina bar) get moved here when they appear
 function adopt(){
  var tc=g$('hudTopCenter'),lf=g$('hudLeft'),act=g$('hudAct'),ui=g$('ui');if(!tc||!lf||!act||!ui)return;
  ['zone','ev','lfBar','st612Tgt','stg6'].forEach(function(id){var e=g$(id);if(e&&e.parentElement!==tc)tc.appendChild(e)});
  var want=['me','buffs','qt6Tog','qt6'].map(g$).filter(Boolean);if(want.some(function(e,i){return lf.children[i]!==e}))want.forEach(function(e){lf.appendChild(e)});
  ['gatherBtn','dgBtn','bInv','bLg','protoAnim2BBtn'].forEach(function(id){var e=g$(id);if(e&&e.parentElement!==act)act.appendChild(e)});
  var ts=g$('tsRow'),zr=g$('zmRow');if(ts&&zr&&zr.parentElement!==ts)ts.insertBefore(zr,ts.firstChild);
  var pb=g$('potBtn');if(pb&&pb.parentElement!==ui)ui.appendChild(pb);
  var t=g$('st612Tgt');if(t&&typeof uiLay!=='undefined'&&typeof uiSet==='function'&&!t._h70ui){t._h70ui=1;try{uiSet('st612Tgt',uiLay&&uiLay.st612Tgt)}catch(e){}}}
 function tick(){
  if(!on()){document.body.classList.remove('hud70');return}
  document.body.classList.add('hud70');adopt();apply(false);
  var t=g$('st612Tgt'),lb=g$('lfBar'),busy=!!(t&&t.classList.contains('on'))||!!(lb&&!lb.classList.contains('hide'));
  document.body.classList.toggle('h70busy',busy);
  // a piece the player moved in the HUD editor must not be cut off by the column's clip
  var lf=g$('hudLeft');if(lf){var L=(typeof uiLay!=='undefined'&&uiLay)||{};lf.classList.toggle('free',!!(L.me||L.buffs||L.qt6))}
  var q=g$('qt6'),qb=g$('qt6Tog');if(qb)qb.classList.toggle('on',!!(q&&q.classList.contains('on')));
  var tb=g$('toolsToggle');if(tb&&st.tools){var dot=false;var ems=document.querySelectorAll('#tools .tb em');for(var i=0;i<ems.length;i++)if((ems[i].textContent||'').trim())dot=true;tb.classList.toggle('dot',dot)}else if(tb)tb.classList.remove('dot')}
 function init(){
  if(typeof HTMLElement!=='function'||typeof document==='undefined'||!document.body||!g$('ui')||!g$('me')||!g$('tools'))return; // no real page (test harness): layout code stays off
  ready=true;if(legacy())return;load();
  var ui=g$('ui');
  var tc=mk('div','hudTopCenter'),lf=mk('div','hudLeft'),act=mk('div','hudAct');
  ui.insertBefore(lf,ui.firstChild);ui.appendChild(tc);ui.appendChild(act);
  var qb=mk('button','qt6Tog');qb.type='button';qb.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();setQt(!st.qt);save()});lf.appendChild(qb);
  var tl=g$('tools'),tg=mk('button','toolsToggle','tb');tg.type='button';
  tg.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();setTools(!st.tools);save()});tl.appendChild(tg);
  try{if(window.STATUS612&&STATUS612.ensure)STATUS612.ensure()}catch(e){}
  document.body.classList.add('hud70','port-ok');
  setTools(st.tools);setQt(st.qt);adopt();apply(true);tick();
  addEventListener('resize',function(){apply(false)});
  if(window.visualViewport)visualViewport.addEventListener('resize',function(){setTimeout(function(){apply(false)},40)});
  addEventListener('orientationchange',function(){setTimeout(function(){apply(true)},120)});
  tickT=setInterval(tick,300);
  // portrait is playable now; one short tip the first time it is seen
  var tip=function(){if(tipShown||!on()||!document.body.classList.contains('touch'))return;if(innerHeight<=innerWidth)return;if(typeof state==='undefined'||state!=='play')return;
   tipShown=true;try{if(!localStorage.getItem(KEY+'-tip')){localStorage.setItem(KEY+'-tip','1');if(typeof toast==='function')toast('เล่นแนวตั้งได้แล้ว','หมุนจอเป็นแนวนอนจะเห็นสนามกว้างกว่า')}}catch(e){}};
  setInterval(tip,2000)}
 var api={CFG:G.CFG,geom:G.geom,mode:G.mode,overlaps:G.overlaps,on:on,apply:apply,tick:tick,init:init,
  toggleTools:function(){setTools(!st.tools);save();return st.tools},toggleQuest:function(){setQt(!st.qt);save();return st.qt},
  state:function(){return{tools:st.tools,qt:st.qt}},KEY:KEY,lastGeom:null};
 return api;
})(H70G);
// the HUD editor can move and resize the target frame too
try{if(Array.isArray(UIDS)&&!UIDS.includes('st612Tgt')){UIDS.push('st612Tgt');UIN.st612Tgt='กรอบเป้าหมาย';uiLoad();uiApply(uiLay)}}catch(e){}
try{HUD70.init()}catch(e){try{console.warn('HUD70',e)}catch(_){}}

/* ==== [Claude 8.7] BEGIN 08f-merge (code that lived in 08f up to v8.6.16; installed by 08f in the old order) ==== */
/* [B24] ซ่อนกล่องคำอธิบายค้างเมื่อล้างปุ่ม · was 08f lines 2477–2494 */
function m87_tooltips(K) {
 'use strict';
 var byId = K.byId;
 var _ci86;
 /* [B24] Always hide stuck floating tooltips (#sc613Card & #st612Tip) whenever input clears / modal opens */
 function hideAllTooltips86() {
 try { if (typeof SKILLCARD_WUXIA === 'object' && SKILLCARD_WUXIA && SKILLCARD_WUXIA.hide) SKILLCARD_WUXIA.hide(); } catch (e) {}
 try { if (typeof STATUS612 === 'object' && STATUS612 && STATUS612.hideTip) STATUS612.hideTip(); } catch (e) {}
 var c1 = byId('sc613Card'); if (c1 && c1.classList) c1.classList.remove('on');
 var c2 = byId('st612Tip'); if (c2 && c2.classList) c2.classList.remove('on');
 }
 K.export({ hideAllTooltips86: hideAllTooltips86 });
 return function () {
 if (typeof clearInput === 'function') {
 _ci86 = clearInput;
 clearInput = function () {
 K.gcMouseAtk86 = false;
 K.gcMouseParry86 = false;
 K.gcAtkTap86 = false;
 K.gcPrevBtns86 = 0;
 hideAllTooltips86();
 return _ci86.apply(this, arguments);
 };
 }
 };
}

/* [B18][B24] HUD #jh67Hud ไม่ทับ + คำใบ้ฉีอวี่ · was 08f lines 3378–3472 */
function m87_hudPolish(K) {
 'use strict';
 var byId = K.byId, hasDom = K.hasDom, isOn = K.isOn;
 var injectStyles = K.lazy('injectStyles');
 var mmWired86, _ht86;
 function wireMinimapExpand86() {
 if (!isOn() || !hasDom() || mmWired86) return;
 var mm = byId('mm'), znEl = byId('zn');
 if (!mm) return;
 mmWired86 = true;
 mm.title = 'แตะหรือคลิกเพื่อขยายแผนที่ (2 ระดับ)';
 if (znEl) znEl.title = 'แตะหรือคลิกเพื่อขยายแผนที่ (2 ระดับ)';
 var stopAtk = function (e) {
 if (!isOn() || (document.body && document.body.classList.contains('uiedit'))) return;
 if (typeof state === 'string' && state === 'play') {
 e.stopPropagation();
 }
 };
 var openExpanded = function (e) {
 if (!isOn() || (document.body && document.body.classList.contains('uiedit'))) return;
 if (typeof state === 'string' && state === 'play') {
 e.preventDefault();
 e.stopPropagation();
 if (typeof openWm === 'function') openWm(1);
 else if (typeof MM611 === 'object' && MM611 && MM611.open) MM611.open(1);
 }
 };
 mm.addEventListener('pointerdown', stopAtk);
 mm.addEventListener('mousedown', stopAtk);
 mm.addEventListener('click', openExpanded);
 if (znEl) {
 znEl.addEventListener('pointerdown', stopAtk);
 znEl.addEventListener('mousedown', stopAtk);
 znEl.addEventListener('click', openExpanded);
 }
 }
 function syncMm611ZoneCount86() {
 if (!isOn() || !hasDom() || typeof ZONES !== 'object' || !ZONES) return;
 var n = Object.keys(ZONES).length;
 if (n <= 13) return;
 var t2 = byId('mm611T2');
 if (t2 && t2.textContent && t2.textContent.indexOf('13 แมพ') >= 0) {
 t2.textContent = 'แผนที่โลก ' + n + ' แมพ (ขยายออก)';
 }
 var ttl = byId('mm611Title');
 if (ttl && ttl.textContent && ttl.textContent.indexOf('13 แมพ') >= 0) {
 ttl.textContent = ttl.textContent.replace('13 แมพ', n + ' แมพ');
 }
 var inf = byId('mm611Info');
 if (inf && inf.textContent && inf.textContent.indexOf('13 แมพ') >= 0) {
 inf.textContent = inf.textContent.replace('13 แมพ', n + ' แมพ');
 }
 }
 function polishHud86() {
 if (!isOn() || !hasDom()) return;
 try {
 injectStyles();
 wireMinimapExpand86();
 syncMm611ZoneCount86();
 var pkBtn = byId('pk84Btn'), tc86 = byId('hudTopCenter');
 if (pkBtn && tc86 && pkBtn.parentNode !== tc86) {
 pkBtn.style.position = '';
 pkBtn.style.left = '';
 pkBtn.style.top = '';
 pkBtn.style.transform = '';
 tc86.insertBefore(pkBtn, tc86.firstChild);
 }
 var qb = byId('qt6Tog');
 if (qb && qb.textContent && qb.textContent.indexOf('ð') >= 0) {
 var collapsed = qb.getAttribute('aria-expanded') === 'false';
 qb.textContent = collapsed ? '📜 ภารกิจ ▸' : '📜 ภารกิจ ▾';
 }
 var jh = byId('jh67Hud'), tc = byId('hudTopCenter');
 if (jh) {
 if (tc && jh.parentNode !== tc) {
 jh.style.position = 'static';
 jh.style.left = ''; jh.style.top = ''; jh.style.transform = '';
 jh.style.marginTop = '2px';
 jh.style.maxWidth = '100%';
 tc.appendChild(jh);
 }
 if (jh.textContent && jh.textContent.indexOf('เมนู > ภารกิจ > วาสนาลับ') >= 0) {
 jh.textContent = jh.textContent.replace('เมนู > ภารกิจ > วาสนาลับ', 'สมุดจอมยุทธ (O) > ภารกิจ');
 }
 }
 } catch (e) {}
 }
 K.export({ wireMinimapExpand86: wireMinimapExpand86, syncMm611ZoneCount86: syncMm611ZoneCount86, polishHud86: polishHud86 });
 return function () {
 /* [B18 & B24] Fix HUD #jh67Hud Overlap + Stale Qi Yu Hint + Mojibake Emoji on #qt6Tog */
 mmWired86 = false;
 if (typeof HUD70 === 'object' && HUD70 && typeof HUD70.tick === 'function') {
 _ht86 = HUD70.tick;
 HUD70.tick = function () {
 var r = _ht86.apply(this, arguments);
 polishHud86();
 return r;
 };
 }
 try { if (isOn()) polishHud86(); } catch (e) {}
 };
}
/* ==== [Claude 8.7] END 08f-merge ==== */

// Keep short controls tappable and constrain long Thai/English labels.
if(!leg90()&&typeof document!=='undefined'&&document.head){
 const style91=document.createElement('style');
 style91.textContent=`
 body.hud70 :is(#realm,#zone,#zn,#board li,#hudAct>button,#hudTopCenter>div){
   min-width:0;max-width:100%;box-sizing:border-box;white-space:nowrap;
   overflow:hidden;text-overflow:ellipsis;
 }
 body.hud70 :is(#mm,#hudAct button,#bP,#bQ,#bW){touch-action:none;pointer-events:auto}
 body.hud70 #mm{cursor:pointer}
 @media(max-width:600px){
  body.hud70.pc:not(.uiedit) #pad{
    display:grid!important;grid-template-columns:repeat(5,52px);
    width:max-content!important;gap:4px;justify-content:center;
  }
  body.hud70 #hudAct{gap:3px;max-width:calc(100vw - 20px)}
  body.hud70 #hudAct>button{font-size:clamp(10px,3vw,13px);padding-inline:5px}
  body.hud70 #realm{font-size:11px;line-height:1.45}
 }`;
 document.head.appendChild(style91);
}
