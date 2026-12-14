/* ยุทธภพพเนจร v6 (v3-modular) · 08-ui-controls.js
   ควบคุม PC/มือถือ, จอยสติ๊ก, เปลี่ยนปุ่ม, HUD/HUD Editor, หน้าจอสถานะ/วิชา/แผนที่โลก/ฮับ, แผง Dev
   ไฟล์ทั้งหมดโหลดด้วย <script src> ตามลำดับใน index.html และใช้ตัวแปรร่วมกัน (classic script, ไม่ใช่ ES module)
   ดูว่าฟังก์ชันไหนอยู่ไฟล์ไหนได้ใน FILE_MAP.md */


/* ---------- input ---------- */
const isTouch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
if(isTouch)document.body.classList.add('touch');
/* ---------- 3.7 key bindings + PC/touch mode ---------- */
var KBKEY='yuttapop-keys-v1';
var KBI={},KBDEF=new Set();
var KBNO=new Set(['Escape','MetaLeft','MetaRight','OSLeft','OSRight','ControlLeft','ControlRight','AltLeft','AltRight','ContextMenu','CapsLock','F5','F11','F12','Unidentified','Fn','FnLock']);
var KB={},KBC={},KBdown={},KBcap=null,INMODE='auto',kbFrom='play',kbMsg='';
var KBREMAP=new Set(['play','menu','skills','wmap','lgdlg','dev']);
function kbDef(){const o={};for(const r of KBA)o[r[0]]=[r[2][0]||null,r[2][1]||null];return o}
function kbOkCode(c){return typeof c==='string'&&/^[A-Za-z0-9]{1,24}$/.test(c)&&!KBNO.has(c)}
function kbBuild(){KBC={};for(const r of KBA){const s=KB[r[0]];for(let i=0;i<2;i++){const c=s[i];if(!c)continue;if(KBC[c]){s[i]=null;continue}KBC[c]=r[0]}}}
function kbCanon(a){return KBI[a]?KBI[a][3]:''}
function kbName(c){if(!c)return'—';let m;
 if((m=/^Key([A-Z])$/.exec(c)))return m[1];if((m=/^Digit(\d)$/.exec(c)))return m[1];if((m=/^Numpad(\d)$/.exec(c)))return'Num '+m[1];
 const N={ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Space:'Space',ShiftLeft:'Shift',ShiftRight:'Shift ขวา',Tab:'Tab',Enter:'Enter',Backspace:'Backspace',Backquote:'`',Minus:'-',Equal:'=',BracketLeft:'[',BracketRight:']',Backslash:'\\',Semicolon:';',Quote:"'",Comma:',',Period:'.',Slash:'/',NumpadEnter:'Num Enter',NumpadAdd:'Num +',NumpadSubtract:'Num -',NumpadMultiply:'Num *',NumpadDivide:'Num /',NumpadDecimal:'Num .',Insert:'Insert',Delete:'Delete',Home:'Home',End:'End',PageUp:'PgUp',PageDown:'PgDn',IntlBackslash:'\\'};
 return N[c]||c}
function kbN(a){const s=KB[a];if(!s)return'—';return kbName(s[0]||s[1])}
function kbSetKey(e,k){try{Object.defineProperty(e,'key',{value:k,configurable:true,enumerable:true})}catch(_){}}
function kbStop(e){if(e.preventDefault)e.preventDefault();if(e.stopImmediatePropagation)e.stopImmediatePropagation();else if(e.stopPropagation)e.stopPropagation()}
function setPc(on){const b=document.body.classList;on=!!on;const was=b.contains('pc')&&!b.contains('touch');b.toggle('pc',on);b.toggle('touch',!on);if(!on)kbPm=null;
 if(was!==on){try{if(stick.id!==null){stick.id=null;stick.dx=stick.dy=0;stk.classList.remove('act');stk.style.left=stk.style.top=''}}catch(_){}
  try{kbLabels()}catch(_){}try{if(typeof uiOnResize==='function')setTimeout(uiOnResize,0)}catch(_){}}}
var kbPm=null;
addEventListener('keyup',e=>{const c=e.code;if(!c)return;
 if(c in KBdown){const k=KBdown[c];delete KBdown[c];kbSetKey(e,k);return}
 const a=KBC[c];if(a)kbSetKey(e,kbCanon(a));else if(KBDEF.has(c))kbSetKey(e,'')},true);
addEventListener('blur',()=>{KBdown={}});

const keys=new Set();
function queueCast(k,dx,dy,m){castQ={k,dx,dy,m,exp:gt+.4}}
/* [Claude 9.0] range preview: PC hover on a bar button (any state), or a held hotkey while the skill is not ready (follows the mouse until key up).
   Touch keeps the old aim from 09a; letting go of a not-ready skill casts nothing. */
var pvAim90=null,kdCode90=null;
function pvSoft90(k){if(leg90()||!P||P.dead)return null;const r=skillBlockReason(P,k);return r&&r.soft?r:null}
function aimNow90(){if(aim)return aim;const a=pvAim90;if(!a||leg90()||!P||P.dead||state!=='play')return null;if(mouseW){a.dx=mouseW.x-P.x;a.dy=mouseW.y-P.y}return a}
function pvKey90(k){if(leg90()||document.body.classList.contains('touch')||!pvSoft90(k))return false;pvAim90={k:k,src:'key',code:kdCode90,dx:0,dy:0,act:false,cancel:false,pc:true};return true}
addEventListener('keydown',e=>{kdCode90=e.code||null},true);
addEventListener('keyup',e=>{if(pvAim90&&pvAim90.src==='key'&&(!pvAim90.code||pvAim90.code===e.code))pvAim90=null});
addEventListener('blur',()=>{pvAim90=null});
try{document.body.classList.add('v90')}catch(_){}
function keyCast(k){if(!P||P.dead)return;if(pvKey90(k))return;if(mouseW&&!document.body.classList.contains('touch')){const dx=mouseW.x-P.x,dy=mouseW.y-P.y;queueCast(k,dx,dy,Math.hypot(dx,dy)/(skOf(P,k).rng||200))}else queueCast(k)}
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
let mouseParry=false,padParry=false,padQg=false,vaultQ=0,padPDir=null;
/* [Claude 9.0] qinggong input: Space jump (held = higher), V / double-tap a move key / Ctrl in fullscreen = dash (held = farther); guard moves to right mouse or left Alt */
var jumpQ90=0,jumpAuto90=false,dshQ90=0,dshDir90=null,dshKey90=null,padJump90=false,padDsh90=false,dtK90=null,dtT90=0;
function PK90(){return leg90()?' ':'alt'}
const DT90={w:[0,-1],arrowup:[0,-1],s:[0,1],arrowdown:[0,1],a:[-1,0],arrowleft:[-1,0],d:[1,0],arrowright:[1,0]};
function qgKey90(k){if(k===' '){jumpQ90=gt+.3;jumpAuto90=false;return true}
 if(k==='v'){dshQ90=gt+.3;dshDir90=null;dshKey90=null;return true}
 if(k==='control'){if(document.fullscreenElement){dshQ90=gt+.3;dshDir90=null;dshKey90='control'}return true}
 const dd=DT90[k];if(dd){const t=performance.now();if(dtK90===k&&t-dtT90<260){dshQ90=gt+.3;dshDir90=dd;dshKey90=k;dtK90=null}else{dtK90=k;dtT90=t}}return false}
document.addEventListener('fullscreenchange',()=>{try{const kb=navigator.keyboard;if(!kb)return;if(document.fullscreenElement&&!leg90()&&kb.lock){const p=kb.lock();if(p&&p.catch)p.catch(()=>{})}else if(kb.unlock)kb.unlock()}catch(e){}});

addEventListener('mouseup',e=>{if(e.button===2)mouseParry=false});
addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('gesturestart',e=>e.preventDefault());
document.addEventListener('touchmove',e=>{if(!e.target.closest('.scr'))e.preventDefault()},{passive:false});
document.addEventListener('dblclick',e=>e.preventDefault());

const sz=$('sz'),stk=$('stick'),knob=$('knob'),stick={id:null,ox:0,oy:0,dx:0,dy:0},SR=52;
const stickEnd=e=>{if(e.pointerId!==stick.id)return;stick.id=null;stick.dx=stick.dy=0;stk.classList.remove('act');stk.style.left=stk.style.top='';knob.style.transform=''};sz.addEventListener('pointercancel',stickEnd);

const cancelEl=$('cancel'),AIMR=90;
let bqOn=false;
function playerI(){
 let mx=stick.dx,my=stick.dy;
 if(keys.has('a')||keys.has('arrowleft'))mx-=1;if(keys.has('d')||keys.has('arrowright'))mx+=1;if(keys.has('w')||keys.has('arrowup'))my-=1;if(keys.has('s')||keys.has('arrowdown'))my+=1;
 return{mx,my,atk:atkHeld||mouseAtk||keys.has('j'),parry:keys.has(PK90())||mouseParry||padParry,pdir:padParry&&padPDir!=null?padPDir:(keys.has(PK90())||mouseParry)&&mouseW&&P?Math.atan2(mouseW.y-P.y,mouseW.x-P.x):null,cast:castQ&&gt<castQ.exp?castQ:null,qg:keys.has('shift')||padQg,vault:vaultQ>gt,/* [Claude 9.0] */jump:jumpQ90>gt,jumpHeld:keys.has(' ')||padJump90,jumpAuto:jumpAuto90,dsh:dshQ90>gt,dshHeld:keys.has('v')||(!!dshKey90&&keys.has(dshKey90))||padDsh90,ddx:dshDir90?dshDir90[0]:0,ddy:dshDir90?dshDir90[1]:0};
}
function toggleAB(){if(!P)return;P.autoBlock=!P.autoBlock;toast(P.autoBlock?'กันอัตโนมัติ: เปิด':'กันอัตโนมัติ: ปิด','ตอนไม่ได้ออกท่าจะกันด้านหน้า 120° ให้เอง ลด 55% · กดค้างปัดป้องเองได้ทุกเวลา (ปุ่ม '+kbN('ab')+')');abLabel();save()}
function abLabel(){const b=$('mAb');if(b&&P)b.textContent='กันอัตโนมัติ: '+(P.autoBlock?'เปิด':'ปิด')}
function toggleMed(){if(!P||P.dead||state!=='play')return;if(!P.med&&(onWater(P)||P.vaultT>0)){txt(P.x,P.y-74,'นั่งสมาธิบนน้ำไม่ได้','#9fe8ff',13);sfx('no');return}P.med=!P.med;if(P.med)P.qgRun=false;if(P.med){P.atkT=0;txt(P.x,P.y-74,'นั่งสมาธิ สะสมปราณ','#9ff0ff',13)}}
let lastHud='',lastBf='';
function updBuffs(){
 if(!P||P.dead){if(lastBf){lastBf='';hud.buffs.innerHTML=''}return}
 const ls=[];
 if(P.qgRun)ls.push([(onWater(P)?'เหยียบคลื่น ':'วิ่งตัวเบา ')+Math.floor(P.qg),'#3fbf80']);
 if(P.vaultCd>0)ls.push(['เหินเวหา '+Math.ceil(P.vaultCd)+'s','#5fb88e']);
 if(ngOf(P)==='yang'&&P.yangHits>0)ls.push(['คลื่นหยาง '+P.yangHits+'/4'+(gt<P.yangCd?' '+Math.ceil(P.yangCd-gt)+'s':''),'#ff9e55']);
 if(P.med&&P.grpMed)ls.push(['ปราณกลุ่ม +50%','#3fbf9a']);
 if(P.potHealT>0)ls.push(['ยาฟื้นเลือด '+Math.ceil(P.potHealT)+'s','#e0608f']);
 if(P.guardT>0)ls.push(['เกราะหิน '+Math.ceil(P.guardT)+'s','#e8a95b']);
 if(P.barT>0&&P.bar>0)ls.push(['โล่ปราณ '+Math.ceil(P.bar),'#aef4ff']);
 if(P.stealthT>0)ls.push(['เร้นกาย '+P.stealthT.toFixed(1)+'s','#c7a8ff']);
 if(P.rageT>0)ls.push(['โทสะ+30% '+Math.ceil(P.rageT)+'s','#ff8a55']);
 if(P.reflT>0)ls.push(['สะท้อน+25% '+Math.ceil(P.reflT)+'s','#f0c35a']);
 if(P.noWep)ls.push(['ไม่มีอาวุธ: ต้องสวม'+WTN[wepNeed(P)],'#e0503c']);if((P.ccN|0)>=3&&gt-P.ccLast<=CCRST)ls.push(['ต้านทาน CC '+Math.ceil(CCRST-(gt-P.ccLast))+'s','#4f86c6']);if(P.regenT>0)ls.push(['ฟื้นฟู '+Math.ceil(P.regenT)+'s','#7fe0c0']);
 if(P.hasteT>0)ls.push(['เร่งฝีเท้า '+Math.ceil(P.hasteT)+'s','#e9d36b']);if(P.lsT>0)ls.push(['ดูดเลือด '+Math.ceil(P.lsT)+'s','#ff8fb0']);
 if(P.critT>0)ls.push(['คริ100%','#e2d4ff']);
 if(P.parryBreakT>0)ls.push(['เกราะแตก '+P.parryBreakT.toFixed(1)+'s','#ff684a']);
 if(P.dotT>0)ls.push([(P.dotC==='#ffb070'?'ไฟไหม้ ':'พิษ ')+Math.ceil(P.dotT)+'s',P.dotC||'#9be36a']);
 if(P.slowT>0)ls.push(['ช้าลง '+Math.ceil(P.slowT)+'s','#8fd3ff']);
 if(P.bellT>0)ls.push(['ระฆังทอง '+P.bellT.toFixed(1)+'s','#f2c14e']);
 if(P.drT>0)ls.push(['ลดดาเมจ '+Math.round(P.drF*100)+'% '+Math.ceil(P.drT)+'s','#e8a95b']);
 if(P.critBufT>0)ls.push(['คริ+'+Math.round(P.critBufF*100)+'% '+Math.ceil(P.critBufT)+'s','#ffb070']);
 if(P.dmgUpT>0)ls.push(['พลังโจมตี+'+Math.round(P.dmgUpF*100)+'% '+Math.ceil(P.dmgUpT)+'s','#ff8a55']);
 if(P.kdT>0)ls.push(['ล้ม '+P.kdT.toFixed(1)+'s · กดตัวเบาเพื่อม้วนตัว','#ffcf8a']);
 if(P.airCcT>0)ls.push(['ลอยกลางอากาศ','#ffe27a']);
 if(P.rootT>0)ls.push(['ถูกตรึงขา '+P.rootT.toFixed(1)+'s','#a6dc7a']);
 if(P.silT>0)ls.push(['ใบ้สกิล '+P.silT.toFixed(1)+'s','#c9a6ff']);
 if(P.antiHealT>0)ls.push(['ลดฮีล '+Math.round(P.antiHealF*100)+'% '+Math.ceil(P.antiHealT)+'s','#ff8f8f']);
 if(P.poisStack>1)ls.push(['พิษซ้อน x'+P.poisStack,'#9be36a']);
 if(!P.autoBlock)ls.push(['กันอัตโนมัติ ปิด','#9aa6b8']);
 const k=ls.map(x=>x[0]).join('|');
 if(k!==lastBf){lastBf=k;hud.buffs.innerHTML='';for(const [tx,co] of ls){const s=document.createElement('span');s.className='bf';s.style.setProperty('--bc',co);s.textContent=tx;hud.buffs.append(s)}}
}
function updHud(){
 if(!P)return;
 hud.hpb.style.width=(P.hp/P.mhp*100)+'%';hud.hpl.style.width=(hpLag*100)+'%';hud.hpw.classList.toggle('lowhp',!P.dead&&P.hp<P.mhp*.3);hud.qib.style.width=(P.qi/P.mqi*100)+'%';hud.xpb.style.width=(P.L>=MAXL?100:P.xp/need(P.L)*100)+'%';
 const key=[Math.ceil(P.hp),P.mhp,Math.floor(P.qi),P.L,P.kills,P.deaths,P.sp].join();
 if(key!==lastHud){lastHud=key;hud.hpt.textContent='พลังชีวิต '+Math.ceil(P.hp)+'/'+P.mhp;hud.qit.textContent='ลมปราณ '+Math.floor(P.qi)+'/'+P.mqi;hud.realm.textContent=realmName(P.L,P)+' · ระดับ '+P.L;hud.sk.textContent=P.kills;hud.sd.textContent=P.deaths;hud.badge.textContent=P.sp>0?P.sp:''}
 hud.zone.style.display=inSafe(P.x,P.y)&&!P.dead?'block':'none';
 hud.med.classList.toggle('on',P.med);
 for(const k in btn){const b=btn[k];if(k==='ult'){const on=!leg90()&&!!skOf(P,'ult');b.style.display=on?'':'none';if(!on)continue}/* [Claude 9.0] R button only for sets with an ult */
  const q90=k==='dash'&&!leg90()&&!P.lfPlay,cd=q90?(P.dCd90||0):(P.cd[k]||0),tot=q90?Math.max(.01,qgCfg90(P,'dash').cd):cdOf(P,k),fr=cd>0?cd/tot:0;b.querySelector('i').style.background=fr>0?`conic-gradient(rgba(0,0,0,.66) ${fr*360}deg,transparent 0)`:'';b.querySelector('b').textContent=cd>0?Math.ceil(cd):'';
 b.classList.toggle('low',q90?P.qg<qgCfg90(P,'dash').minCost:!canPay(P,k));b.classList.toggle('lock',!q90&&P.sl[k]<1&&!P.lfPlay);
 const pc=b._pc===undefined?cd:b._pc;if(pc<=0&&cd>0)b._fT=gt+.35;if(pc>0&&cd<=0)b._rT=gt+.45;b._pc=cd;const fi=gt<(b._fT||0);b.classList.toggle('fire',fi);b.classList.toggle('rdy',!fi&&gt<(b._rT||0))}
 {const uk=ultK90(P),ub=btn[uk];btn.s3.classList.toggle('ult',uk==='s3'&&P.rage>=P.mRage&&(P.sl.s3>0||!!P.lfPlay)&&P.cd.s3<=0&&!P.dead);if(btn.ult&&uk==='ult')btn.ult.classList.toggle('ult',P.rage>=P.mRage&&P.sl.ult>0&&!(P.cd.ult>0)&&!P.dead)}/* [Claude 9.0] */
 {const rf=Math.max(0,Math.min(1,P.rage/P.mRage));$('rgb').style.width=(rf*100)+'%';const rt='โทสะ '+Math.floor(P.rage)+'/'+P.mRage;if($('rgt').textContent!==rt)$('rgt').textContent=rt;$('rgw').classList.toggle('full',rf>=1)}
 {const bp=$('bP'),pf=Math.max(0,P.parryE/P.mParryE),brk=P.parryBreakT>0;bp.querySelector('i').style.background=`conic-gradient(rgba(${brk?'255,150,60':'150,215,255'},.55) ${pf*360}deg,rgba(0,0,0,.45) 0)`;
 bp.classList.toggle('on',P.parry);bp.classList.toggle('fire',P.parryHitT>0);bp.classList.toggle('brk',brk);bp.querySelector('b').textContent=brk?Math.ceil(P.parryBreakT):''}
 {const qf=Math.max(0,Math.min(1,P.qg/P.mQg));$('qgb').style.width=(qf*100)+'%';const qt='ตัวเบา '+Math.floor(P.qg)+'/'+P.mQg;if($('qgt').textContent!==qt)$('qgt').textContent=qt;$('qgw').classList.toggle('run',P.qgRun);$('qgw').classList.toggle('low',(leg90()?qf<QG.vCost/P.mQg:!!P.qgEx90)&&!P.qgRun);/* [Claude 9.0] exhausted */
 const bq=$('bQ');bq.querySelector('i').style.background=`conic-gradient(rgba(63,191,128,.6) ${qf*360}deg,rgba(0,0,0,.18) 0)`;bq.classList.toggle('on',P.qgRun||padQg);const vc90=leg90()?P.vaultCd:(P.jCd90||0),vt=vc90>0?String(Math.ceil(vc90)):'';/* [Claude 9.0] jump cooldown */if(bq.querySelector('b').textContent!==vt)bq.querySelector('b').textContent=vt;bq.classList.toggle('low',leg90()?P.qg<5:!!P.qgEx90)}
 {const bw=$('bW');bw.classList.toggle('cd',P.swT>0);bw.classList.toggle('lock',nextSet(P)<0)}
 hud.dead.classList.toggle('hide',!P.dead);if(P.dead)hud.dt.textContent=Math.max(0,Math.ceil(P.resp));
 if(frame%6===0)updBuffs();
}
function sorted(){return (P?[P]:[]).concat(ROSTER).sort((a,b)=>b.kills-a.kills||b.L-a.L)}
function updBoard(){const el=$('board');el.innerHTML='';sorted().slice(0,5).forEach((f,i)=>{const li=document.createElement('li');if(f.isP)li.className='me';const a=document.createElement('span');a.textContent=(i+1)+'. '+f.name;const b=document.createElement('span');b.textContent=f.kills;li.append(a,b);el.append(li)})}
function feed(s,mine){const el=$('feed'),d=document.createElement('div');d.textContent=s;if(mine)d.className='mine';el.prepend(d);while(el.children.length>4)el.lastChild.remove()}
let toastT=0;function toast(a,b){const el=$('toast');el.textContent=a;el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop');if(b){const s=document.createElement('small');s.textContent=b;el.append(s)}el.style.opacity=1;toastT=2.2}
function drawMM(){const W=mm.width,H=mm.height,k=W/WW;mmc.imageSmoothingEnabled=false;mmc.drawImage(mmImg,0,0,W,H);
 if(Z.t==='sect'){mmc.strokeStyle=SAFEON?'#8be7f3':'#ff9a8a';mmc.lineWidth=2;mmc.strokeRect(SX*k,SY*k,SW*k,SH*k)}mmGates(k);
 drawMMFog(W,H,k);
 for(const f of fighters){if(f.dead||(!f.isP&&f._vp!==2))continue;mmc.fillStyle=dotCol(f);mmc.beginPath();mmc.arc(f.x*k,f.y*k,f.isP?5:3.5,0,TAU);mmc.fill();if(f.isP){mmc.strokeStyle='#000';mmc.lineWidth=1.5;mmc.stroke()}}
 const ms=leg90()?scale:cameraScale91(),vw=innerWidth/ms,vh=innerHeight/ms;mmc.strokeStyle='rgba(255,255,255,.7)';mmc.lineWidth=1.5;mmc.strokeRect((camX-vw/2)*k,(camY-vh/2)*k,vw*k,vh*k)}

/* ---------- flow & live school costume preview (1.7: the real chibi body, drawn by swapping ctx) ---------- */
function renderAvatar(canvas,key,mode,gd){
 const g=canvas.getContext('2d'),S=SCH[key];
 const mock=mkF({sc:key,set:0,robe:S.robe,sash:S.sash,wep:S.sets[0].wep,hat:key==='wind',fa:PI/2,face:1,gd:gd||(P&&P.gd)||'m'});
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,canvas.width,canvas.height);
 const o=ctx;ctx=g;
 try{g.save();g.lineJoin='round';g.lineCap='round';
  if(mode==='head'){const k=canvas.width/46;g.translate(canvas.width/2,canvas.height*.6);g.scale(k,k);g.drawImage(headSpr(mock,false),-HR,-HR-6,HR*2,HR*2);drawFace(mock,0,1,lookOf(mock),false)}
  else{const k=Math.min(canvas.width/62,canvas.height/72);g.translate(canvas.width/2,canvas.height-8);g.scale(k,k);
   g.fillStyle=(LOOK[key]||LOOK.cloud).sash;g.globalAlpha=.3;g.beginPath();g.ellipse(0,-30,26,30,0,0,TAU);g.fill();g.globalAlpha=1;
   g.fillStyle='rgba(84,62,90,.2)';g.beginPath();g.ellipse(0,1,15,5,0,0,TAU);g.fill();
   drawBody(mock,0,false,1)}
  g.restore()}finally{ctx=o}
}
function openSchool(mode){
 scMode=mode;state='school';
 $('title').classList.add('hide');$('menu').classList.add('hide');
 const moving=mode!=='start'&&P&&P.sc;
 $('scSub').textContent=moving?'ย้ายสำนักแล้ว ระดับปราณคงเดิม แต้มวิชาคืนให้ทั้งหมดเพื่ออัพใหม่ และกลับไปเริ่มที่ลานกลาง':'8 สำนัก 8 ชุดประจำสำนัก ครบ 24 วิชายุทธ พร้อมลมปราณเฉพาะตัว เลือกได้หนึ่งสำนัก ย้ายทีหลังได้ที่เมนู';
 const el=$('scl');el.innerHTML='';
 for(const key of SCKEYS){const S=SCH[key],cur=P&&P.sc===key;
 const c=document.createElement('div');c.className='sc'+(cur?' cur':'');c.style.setProperty('--scc',S.c);
 const hd=document.createElement('div');hd.className='hd';
 const av=document.createElement('canvas');av.className='av';av.width=92;av.height=108;av.dataset.k=key;renderAvatar(av,key);
 const ht=document.createElement('div');
 const h=document.createElement('h3');h.textContent=S.n;
 const tg=document.createElement('div');tg.className='tg';tg.textContent=S.tag;
 ht.append(h,tg);hd.append(av,ht);
 const pl=document.createElement('p');pl.textContent=S.play;
 const st=document.createElement('div');st.className='stat';
 ['พลังชีวิต','ลมปราณ','ความเร็ว','ความแรง'].forEach((n,i)=>{const a=document.createElement('span');a.textContent=n;const b=document.createElement('i');b.textContent=stars(S.st[i]);st.append(a,b)});
 const ul=document.createElement('ul');S.sets.forEach((V,i)=>{const li=document.createElement('li');li.textContent='วิชา '+(i+1)+' '+V.n+' ('+WEPN[V.wep]+')'+(SETUNLOCK[i]>1?' · ระดับ '+SETUNLOCK[i]:'');li.title=V.d;ul.append(li)});
 const ps=document.createElement('p');ps.className='pas';ps.textContent='ปราณ: '+S.pr.n+' · '+S.pr.d(0);
 const pf=document.createElement('p');pf.className='pas';pf.textContent='ท่าหลอก: '+S.feint.n+' · ปัดป้องสำเร็จ: '+S.pp;
 const rl=document.createElement('p');rl.style.opacity=.75;rl.style.fontSize='11.5px';rl.textContent='ทะลวงปราณ: '+S.realm[0]+' → '+S.realm[5];
 const go=document.createElement('button');go.className='go';go.textContent=cur?'อยู่สำนักนี้แล้ว':'เข้าสำนักนี้';if(cur)go.disabled=true;
 go.addEventListener('click',()=>pickSchool(key));
 c.append(hd,pl,st,ul,ps,pf,rl,go);el.append(c)}
 $('scBack').textContent=mode==='start'?'ย้อนกลับ':'อยู่สำนักเดิม';gdUi();
 $('school').classList.remove('hide');$('school').scrollTop=0;
}
function openMenu(){if(state!=='play')return;state='menu';clearInput();const tb=$('rank');tb.innerHTML='';sorted().forEach(f=>{const tr=document.createElement('tr');if(f.isP)tr.className='me';[f.name+' ('+sc(f).sh+')',f.L,f.kills].forEach(v=>{const td=document.createElement('td');td.textContent=v;tr.append(td)});tb.append(tr)});$('menu').classList.remove('hide');resetFlag=false;gdUi();devLbl();$('mReset').textContent='เริ่มใหม่ทั้งหมด'}
function openSkills(){if(state!=='play'||!P)return;state='skills';renderSkills();$('skp').classList.remove('hide')}
/* [Claude 7.2] marks each part of the skills page, so 08d can lay it out in 2 tabs */
function T72(x,v){try{if(x&&x.setAttribute)x.setAttribute('data-sk72',v)}catch(e){}return x}
function renderSkills(){
 const SC=sc(P),t=tier(P.L);
 $('skSc').innerHTML='';const nm=document.createElement('b');nm.textContent=SC.n;nm.style.color=SC.c;$('skSc').append(nm);
 $('skRealm').textContent=realmName(P.L,P)+' · ระดับ '+P.L;$('skPts').textContent=P.sp;$('skXp').style.width=(P.L>=MAXL?100:P.xp/need(P.L)*100)+'%';
 const el=$('skl');el.innerHTML='';
 const pr=document.createElement('div');pr.className='prn';const pb=document.createElement('b');pb.textContent='ปราณ: '+SC.pr.n+' · ขั้น '+(t+1)+'/6';const pd=document.createElement('div');pd.textContent=SC.pr.d(t);
 const pg=document.createElement('div');pg.style.opacity=.75;pg.style.fontSize='11.5px';pg.textContent='ทะลวงแต่ละระดับ: พลังชีวิต +'+SC.gHp+' · ลมปราณ +'+SC.gQi+' · พลังวิชา +'+Math.round(SC.gDm*100)+'% · ปราณขั้นถัดไป: '+(t<5?SC.realm[t+1]+' ที่ระดับ '+(t*2+3)+' ('+SC.pr.d(t+1)+')':'ขั้นสูงสุดแล้ว');
 pr.append(pb,pd,pg);T72(pr,'realm');el.append(pr);
 const sw=document.createElement('div');sw.className='sets';
 SC.sets.forEach((V,i)=>{const b=document.createElement('button');b.className=i===(P.set|0)?'cur':'';b.textContent=V.n;const sm=document.createElement('small');sm.textContent=setOpen(P,i)?WEPN[V.wep]+' · '+V.d:'เปิดที่ระดับ '+SETUNLOCK[i];b.append(sm);b.disabled=!setOpen(P,i);
 b.addEventListener('click',()=>{skSetPick(i)});sw.append(b)});
 T72(sw,'sets');el.append(sw);
 {const cur=ngOf(P),N=NG[cur],nb=document.createElement('div');nb.className='prn';const h=document.createElement('b');h.textContent='ปราณใน: '+N.ch+' '+N.n+(P.L<NGUNLOCK?' (ธาตุประจำสำนัก)':'');
 const d=document.createElement('div');d.textContent=N.d+' · ข่มธาตุ'+NG[NGBEAT[cur]].n+' ทำดาเมจ +8%';
 const ns=document.createElement('div');ns.className='sets';
 for(const key of ['yang','yin','taiji']){const b=document.createElement('button');b.className=key===cur?'cur':'';b.textContent=NG[key].ch+' '+NG[key].n;const sm=document.createElement('small');
 sm.textContent=P.L<NGUNLOCK?'สลับได้ที่ระดับ '+NGUNLOCK:key===cur?'ใช้อยู่':key===NGDEF[P.sc]?'ธาตุประจำสำนัก':'แตะเพื่อสลับ';b.append(sm);b.disabled=P.L<NGUNLOCK||key===cur;
 b.addEventListener('click',()=>{if(setNg(P,key)){sfx('pick');applySchoolUi();save();renderSkills()}});ns.append(b)}
 const nn=document.createElement('div');nn.style.opacity=.75;nn.style.fontSize='11.5px';nn.textContent='หยางข่มหยิน หยินข่มไท่เก๊ก ไท่เก๊กข่มหยาง · นั่งสมาธิใกล้วงรวมปราณ หุ่นไม้ หรือจอมยุทธคนอื่น ได้ปราณ +50%';
 nb.append(h,d,ns,nn);T72(nb,'ng');el.append(nb)}
 const nt=document.createElement('p');nt.className='note';nt.style.margin='6px 0 0';nt.textContent='แต้มที่อัพท่าที่ 1, 2, 3 ใช้กับทุกวิชาของสำนัก แต่ละวิชามีคูลดาวน์แยกกัน สลับวิชาระหว่างสู้ได้ทุก 1.2 วิ';T72(nt,'note');el.append(nt);
 for(const k of slots90()){const S=skOf(P,k),lv=P.sl[k]|0,lock=S.unlock&&P.L<S.unlock,max=(typeof CULT86==='object'&&CULT86&&CULT86.isOn())?6:5;/* [Claude 8.6] */
 const row=document.createElement('div');row.className='row';const d=document.createElement('div');
 const h=document.createElement('h3');h.textContent=(k==='atk'?'โจมตีปกติ · ':k==='dash'?'':k==='ult'?'ท่าไม้ตาย [R] · ':'ท่าที่ '+k[1]+' · ')+S.n;const dots=document.createElement('span');dots.className='dots';dots.textContent='●'.repeat(lv)+'○'.repeat(Math.max(0,max-lv));h.append(dots);
 const p=document.createElement('p');p.textContent=S.d;const st=document.createElement('p');st.className='st';
 st.textContent=lock?'ปลดล็อกเมื่อถึงระดับปราณ '+S.unlock:lv<1?'ยังไม่ได้เรียน ใช้ 1 แต้มเพื่อเรียน':k==='atk'?'พลังโจมตี ×'+pw(P,'atk').toFixed(2)+' · ระยะ '+(leg6()?WEP[P.wep].rng+lv*2:reachOf6(P).rng):(isUlt90(P,k)?'ใช้โทสะเต็ม 100 (ไม่ใช้ลมปราณ)':'ใช้ลมปราณ '+S.cost)+' · คูลดาวน์ '+cdOf(P,k).toFixed(1)+' วิ · '+(S.t==='buff'&&S.kind!=='regen'?'นาน '+(S.dur+.3*(lv-1)).toFixed(1)+' วิ':'พลัง ×'+pw(P,k).toFixed(2));
 d.append(h,p,st);const b=document.createElement('button');b.className='up';b.textContent='+';b.setAttribute('aria-label','อัพ '+S.n);b.disabled=P.sp<1||lv>=max||!!lock;
 b.addEventListener('click',()=>{if(P.sp<1||P.sl[k]>=max)return;P.sl[k]++;P.sp--;sfx('pick');save();renderSkills()});
 row.append(d,b);T72(row,'slot-'+k);el.append(row)}
 const info=(t,ds,stx,tg)=>{const row=document.createElement('div');row.className='row';T72(row,tg);const d=document.createElement('div');const h=document.createElement('h3');h.textContent=t;const p=document.createElement('p');p.textContent=ds;const st=document.createElement('p');st.className='st';st.textContent=stx;d.append(h,p,st);row.append(d);el.append(row)};
 const F=skOf(P,'feint')||SC.feint;/* [Claude 9.0] legend sets bring their own feint */
 info('ท่าหลอก · '+F.n,F.d,'ใช้ลมปราณ '+F.cost+' · คูลดาวน์ '+cdOf(P,'feint').toFixed(1)+' วิ · ทำลายเกราะคนที่กำลังปัดป้อง ล้ม 1.4 วิ · ปุ่ม '+kbN('feint'),'feint');
 info('ปัดป้อง · '+SC.n,'กดค้างเพื่อปัดป้อง กันได้ 150° ด้านหน้า ลดดาเมจ 75% ไม่มึน ไม่กระเด็น · ลากนิ้วบนปุ่มเพื่อหมุนทิศ · กดทันก่อนโดนตี 0.2 วิ = ปัดสมบูรณ์ · วิชาบางสายกันได้รอบทิศ 360° · โดนตีจากด้านหลังรับเต็ม','เมื่อปัดป้องสำเร็จ: '+SC.pp+' (ทุก 1.5 วิ) · พลังป้องกันหมดจะเกราะแตก 2 วิ · ปุ่ม Space หรือคลิกขวา','parry');
}

/* ---------- 2.6 gender choice ---------- */
function setGender(g){if(!P)return;P.gd=g==='f'?'f':'m';save();gdUi();document.querySelectorAll('#scl canvas.av').forEach(c=>{if(c.dataset&&c.dataset.k)renderAvatar(c,c.dataset.k)});if(inGame())applySchoolUi()}
function gdUi(){const f=!!P&&P.gd==='f';const m=$('gdM'),w=$('gdF');if(m){m.classList.toggle('on',!f);m.setAttribute('aria-pressed',String(!f))}if(w){w.classList.toggle('on',f);w.setAttribute('aria-pressed',String(f))}const b=$('mGd');if(b)b.textContent='เพศ: '+(f?'หญิง':'ชาย')}

/* ---------- 2.6 HUD auto layout ---------- */
function autoLay(){const me=$('me'),bf=$('buffs'),tl=$('tools');if(!me||!bf)return;
 if(typeof HUD70!=='undefined'&&HUD70.on()){if(bf.style.top)bf.style.top='';return} // [Claude 7.0] #buffs ไหลต่อจาก #me ในคอลัมน์ซ้าย
 const mt=+me.offsetTop,mh=+me.offsetHeight;if(!isFinite(mt)||!isFinite(mh)||mh<=0)return;let y=mt+mh+6;
 if(tl){const tt=+tl.offsetTop,th=+tl.offsetHeight,tx=+tl.offsetLeft;if(isFinite(tt)&&th>0&&tt>=mt+mh-4&&tt<mt+mh+90&&tx<(+me.offsetLeft||0)+(+me.offsetWidth||0))y=tt+th+6}
 bf.style.top=Math.round(y)+'px'}
function uiLoad(){uiLay={};try{const o=JSON.parse(localStorage.getItem(UIKEY)||'{}');for(const id of UIDS){const v=o&&o[id];if(v&&isFinite(v.x)&&isFinite(v.y)&&isFinite(v.s))uiLay[id]={x:+v.x,y:+v.y,s:clamp(+v.s,.6,1.5)}}}catch(e){uiLay={}}}
function uiPar(el){const p=el&&el.parentElement;if(p&&p.id==='pad'){const w=p.offsetWidth||276,r=p.getBoundingClientRect().width;return r>0&&w>0?r/w:1}return 1}
function uiSet(id,v){const el=$(id);if(!el)return;if(!v||(Math.abs(v.x)<.5&&Math.abs(v.y)<.5&&Math.abs(v.s-1)<.001)){el.style.translate='';el.style.scale='';return}el.style.translate=Math.round(v.x)+'px '+Math.round(v.y)+'px';el.style.scale=String(v.s)}
function uiClamp(id,L){const el=$(id),v=L&&L[id];if(!el||!v)return;const r=el.getBoundingClientRect();if(!r||(!r.width&&!r.height))return;
 const k=uiPar(el),W=innerWidth,H=innerHeight;let dx=0,dy=0;
 if(r.width>W)dx=-r.left;else if(r.left<0)dx=-r.left;else if(r.right>W)dx=W-r.right;
 if(r.height>H)dy=-r.top;else if(r.top<0)dy=-r.top;else if(r.bottom>H)dy=H-r.bottom;
 if(dx||dy){v.x+=dx/k;v.y+=dy/k;uiSet(id,v)}}
function uiApply(L){for(const id of UIDS)uiSet(id,L&&L[id]);for(const id of UIDS)uiClamp(id,L)}
function uiOnResize(){autoLay();uiApply(state==='uiedit'&&uiWork?uiWork:uiLay)}
function uiOpen(){if(!inGame()||P.dead)return;$('menu').classList.add('hide');clearInput();state='uiedit';uiWork=JSON.parse(JSON.stringify(uiLay));
 document.body.classList.add('uiedit');for(const id of UIDS){const el=$(id);if(el)el.classList.add('ued')}$('uied').classList.remove('hide');uiSelect(null);uiApply(uiWork)}
function uiClose(){document.body.classList.remove('uiedit');for(const id of UIDS){const el=$(id);if(el)el.classList.remove('ued','sel')}$('uied').classList.add('hide');uiSel=null;uiDrag=null;uiWork=null;autoLay();uiApply(uiLay);resume()}
function uiSelect(id){uiSel=id||null;for(const i of UIDS){const el=$(i);if(el)el.classList.toggle('sel',i===uiSel)}
 const v=uiSel&&uiWork&&uiWork[uiSel],s=v?v.s:1;$('ueSel').textContent=uiSel?UIN[uiSel]+' · ลากเพื่อย้าย ปรับขนาดด้านล่าง':'แตะชิ้นส่วนเพื่อเลือก แล้วลากเพื่อย้าย';
 $('ueScale').value=String(Math.round(s*100));$('uePct').textContent=Math.round(s*100)+'%';$('ueScale').disabled=!uiSel;$('ueMinus').disabled=!uiSel;$('uePlus').disabled=!uiSel}
function uiScale(p){if(!uiSel||!uiWork)return;const v=uiWork[uiSel]||(uiWork[uiSel]={x:0,y:0,s:1});v.s=clamp(Math.round(p)/100,.6,1.5);uiSet(uiSel,v);uiClamp(uiSel,uiWork);$('ueScale').value=String(Math.round(v.s*100));$('uePct').textContent=Math.round(v.s*100)+'%'}
function uiSaveL(){const o={};for(const id in (uiWork||{})){const v=uiWork[id];if(v&&UIDS.includes(id)&&(Math.abs(v.x)>.5||Math.abs(v.y)>.5||Math.abs(v.s-1)>.001))o[id]={x:Math.round(v.x),y:Math.round(v.y),s:+(+v.s).toFixed(2)}}
 uiLay=o;try{localStorage.setItem(UIKEY,JSON.stringify(o))}catch(e){}uiClose();toast('บันทึกตำแหน่ง UI แล้ว','โหลดให้เองทุกครั้งที่เปิดเกม')}
function uiResetL(){uiWork={};uiApply(uiWork);uiSelect(null);toast('กลับเป็นค่าเริ่มต้นแล้ว','กด บันทึก เพื่อใช้ค่านี้')}
function uiTarget(e){const t=e.target&&e.target.closest?e.target.closest('.ued'):null;return t&&UIDS.includes(t.id)?t:null}
function uiInBar(e){return !!(e.target&&e.target.closest&&e.target.closest('#uied'))}
function devOn(){try{return localStorage.getItem(DEVKEY)==='1'}catch(e){return false}}
function devLbl(){devArm=false;const b=$('mDev');if(b)b.textContent=devOn()?'โหมดทดสอบ (Dev)':'โหมดทดสอบ (Dev) · ปิดอยู่'}
function openDev(){if(!inGame())return;state='dev';$('menu').classList.add('hide');renderDev();$('dev').classList.remove('hide');$('dev').scrollTop=0}
function devClose(){$('dev').classList.add('hide');resume()}
function devSchool(k){if(!SCH[k])return;P.cdb=[{s1:0,s2:0,s3:0},{s1:0,s2:0,s3:0},{s1:0,s2:0,s3:0}];for(const c in P.cd)P.cd[c]=0;setSchool(P,k);P.hp=P.mhp;P.qi=P.mqi;applySchoolUi();save()}
function devLv(d){P.L=d===MAXL?MAXL:clamp(P.L+d,1,MAXL);P.xp=0;setSchool(P,P.sc);if(!setOpen(P,P.set|0))switchSet(P,0,true);P.hp=P.mhp;P.qi=P.mqi;applySchoolUi();save()}
function devNg(k){if(!NG[k])return;P.devNgK=k;P.ngPick=k;P.ng=k;P.yangHits=0;applyStats(P);P.hp=Math.min(P.hp,P.mhp);applySchoolUi();save()}
function devFill(){P.hp=P.mhp;P.qi=P.mqi;P.rage=P.mRage;P.qg=P.mQg;P.parryE=P.mParryE;P.dead=false}
function devTod(t){TOD.t0=((t-gt)%TOD.cyc+TOD.cyc)%TOD.cyc;todNow=todPhase();lastTod='';updTod()}
function renderDev(){const el=$('devBody');el.innerHTML='';
 const sec=(t,info)=>{const d=document.createElement('div');d.className='dv';const b=document.createElement('b');b.textContent=t;const g=document.createElement('div');g.className='dg';d.append(b,g);if(info){const p=document.createElement('div');p.className='info';p.textContent=info;d.append(p)}el.append(d);return g};
 const bt=(g,t,on,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=t;if(on)b.classList.add('on');b.addEventListener('click',()=>{fn();sfx('pick');renderDev()});g.append(b);return b};
 let g=sec('สำนัก (สลับทันที แต้มวิชาคงเดิม)');for(const k of SCKEYS)bt(g,SCH[k].n,P.sc===k,()=>devSchool(k));
 g=sec('วิชา: '+SCH[P.sc].n,'ครบ 24 วิชา: เลือกสำนักด้านบน แล้วเลือกวิชาที่นี่');SCH[P.sc].sets.forEach((V,i)=>bt(g,(i+1)+'. '+V.n,(P.set|0)===i,()=>{P.devAll=true;switchSet(P,i,true);P.swT=0;applySchoolUi()}));
 bt(g,'ปลดล็อกทุกวิชา: '+(P.devAll?'เปิด':'ปิด'),!!P.devAll,()=>{P.devAll=!P.devAll;if(!setOpen(P,P.set|0))switchSet(P,0,true);applySchoolUi()});
 g=sec('ระดับปราณ '+P.L+'/'+MAXL+' · แต้มวิชา '+P.sp);bt(g,'ระดับ −1',false,()=>devLv(-1));bt(g,'ระดับ +1',false,()=>devLv(1));bt(g,'ระดับสูงสุด',false,()=>devLv(MAXL));bt(g,'แต้มวิชา +5',false,()=>{P.sp+=5;save()});
 g=sec('เกจและคูลดาวน์');bt(g,'เติมทั้งหมด',false,devFill);bt(g,'พลังชีวิต',false,()=>{P.hp=P.mhp});bt(g,'ลมปราณ',false,()=>{P.qi=P.mqi});bt(g,'โทสะเต็ม',false,()=>{P.rage=P.mRage});bt(g,'ตัวเบาเต็ม',false,()=>{P.qg=P.mQg});bt(g,'เกจปัดป้อง',false,()=>{P.parryE=P.mParryE});
 bt(g,'ไม่มีคูลดาวน์: '+(P.devNoCd?'เปิด':'ปิด'),!!P.devNoCd,()=>{P.devNoCd=!P.devNoCd});
 g=sec('ปราณใน (ข้ามเงื่อนไขระดับ)');for(const k of ['yang','yin','taiji'])bt(g,NG[k].ch+' '+NG[k].n,ngOf(P)===k,()=>devNg(k));
 g=sec('ช่วงเวลา · ตอนนี้ '+(todNow.k==='day'?'กลางวัน':todNow.k==='night'?'กลางคืน':'สนธยา'));bt(g,'☀️ กลางวัน',todNow.k==='day',()=>devTod(50));bt(g,'\uD83C\uDF05 สนธยา',todNow.k==='dusk',()=>devTod(120));bt(g,'\uD83C\uDF19 กลางคืน',todNow.k==='night',()=>devTod(170))}function updZn(){const el=$('zn');if(!el)return;let s=Z.n;if(Z.t==='city')s+=' · '+Z.bn;else if(Z.t==='peak')s+=' · '+FACTN[Z.fac];else if(P&&Z.sect&&Z.sect!==P.sc)s+=' · '+repTag(Z.sect)[0];if(s!==znS){znS=s;el.textContent=s}}
/* world map overlay */
const WMW=640,WMH=420,wmP=z=>({x:30+z.wx/100*(WMW-60),y:24+z.wy/100*(WMH-48)});
function openWm(){if(!inGame()||(state!=='play'&&state!=='menu'))return;state='wmap';clearInput();$('menu').classList.add('hide');wmSel=wmSel&&ZONES[wmSel]?wmSel:ZID;renderWm();$('wmap').classList.remove('hide')}
function closeWm(){$('wmap').classList.add('hide');resume()}
function renderWm(){const c=$('wmC');if(!c||!c.getContext)return;const g=c.getContext('2d');if(!g)return;c.width=WMW;c.height=WMH;
 g.fillStyle='#f6ecd8';g.fillRect(0,0,WMW,WMH);g.strokeStyle='rgba(150,110,70,.25)';g.lineWidth=1;for(let i=0;i<WMW;i+=40){g.beginPath();g.moveTo(i,0);g.lineTo(i,WMH);g.stroke()}
 const done={};g.lineWidth=4;for(const id of ZKEYS){const a=wmP(ZONES[id]);for(const to of ZONES[id].L){const key=[id,to].sort().join();if(done[key])continue;done[key]=1;const b=wmP(ZONES[to]);g.strokeStyle=W3.vis[id]&&W3.vis[to]?'#c79a5e':'rgba(150,120,90,.35)';g.setLineDash(W3.vis[id]&&W3.vis[to]?[]:[8,6]);g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke()}}g.setLineDash([]);
 for(const id of ZKEYS){const z=ZONES[id],p=wmP(z),c2=z.sect?SCHC[z.sect]:z.t==='peak'?(z.fac==='evil'?'#6c4aa0':'#9fd8f0'):'#e2a64c',r=z.t==='city'?20:z.t==='peak'?17:15,v=!!W3.vis[id];
  g.globalAlpha=v?1:.55;g.fillStyle=c2;g.beginPath();if(z.t==='peak'){g.moveTo(p.x,p.y-r);g.lineTo(p.x+r,p.y+r*.8);g.lineTo(p.x-r,p.y+r*.8);g.closePath()}else if(z.t==='city'){g.rect(p.x-r,p.y-r*.75,r*2,r*1.5)}else g.arc(p.x,p.y,r,0,TAU);g.fill();g.strokeStyle='#fff';g.lineWidth=3;g.stroke();
  if(z.sect&&P&&z.sect!==P.sc){const t=repTag(z.sect);g.fillStyle=t[1];g.beginPath();g.arc(p.x+r*.8,p.y-r*.8,6,0,TAU);g.fill()}
  if(P&&z.sect===P.sc){g.fillStyle='#ffd65a';g.font='700 15px Kanit,sans-serif';g.textAlign='center';g.fillText('★',p.x,p.y+5)}
  g.globalAlpha=1;g.fillStyle='#4b3a3f';g.font='600 12px Kanit,sans-serif';g.textAlign='center';g.fillText(z.n.replace('สำนัก','').replace('เมือง','').replace('ยอดเขา','').replace('หุบเขา',''),p.x,p.y+r+15);
  if(id===ZID){g.strokeStyle='#ff6a3a';g.lineWidth=3;g.beginPath();g.arc(p.x,p.y,r+8+Math.sin(gt*4)*2,0,TAU);g.stroke()}
  if(id===wmSel){g.strokeStyle='#3a7bd5';g.setLineDash([5,4]);g.lineWidth=2;g.beginPath();g.arc(p.x,p.y,r+13,0,TAU);g.stroke();g.setLineDash([])}}
 // info
 const z=ZONES[wmSel]||Z,info=$('wmInfo');if(info){info.innerHTML='';const h=document.createElement('b');h.textContent=z.n;const p=document.createElement('div');p.className='wmT';
  p.textContent=(z.t==='sect'?(SCH[z.sect].n+' · '+FACTN[FACT[z.sect]]+' · '+(z.sub||[]).map(s=>'นิกายย่อย'+s).join(' · ')):z.t==='city'?'เมืองการค้า · '+z.bn:'ยอดเขาลับ · '+FACTN[z.fac])+' · เชื่อมกับ '+z.L.map(k=>ZONES[k].n).join(', ');
  const b=document.createElement('button');b.type='button';b.className='go';b.id='wmFt';const why=wmSel===ZID?'ท่านอยู่ที่นี่':!W3.vis[wmSel]?'ยังไม่เคยไป':'';b.textContent=why?'เดินทางเร็ว · '+why:'เดินทางเร็ว (คูลดาวน์ 45 วิ)';b.disabled=!!why;
  b.addEventListener('click',()=>{const e=fastTravel(wmSel);if(e){toast('เดินทางเร็วไม่ได้',e);renderWm();return}closeWm()});info.append(h,p,b)}
 const rp=$('wmRep');if(rp){rp.innerHTML='';const h=document.createElement('b');h.textContent='ความสัมพันธ์ 8 สำนัก';rp.append(h);
  for(const k of SCKEYS){const r=repOf(k),t=repTag(k),row=document.createElement('div');row.className='wmR';const n=document.createElement('span');n.textContent=SCH[k].sh+(FACT[k]==='evil'?' ☯อธรรม':' ☯ธรรมะ');
   const bar=document.createElement('i');const f=document.createElement('u');f.style.left=(r<0?50+r/2:50)+'%';f.style.width=Math.abs(r/2)+'%';f.style.background=r<0?'#ff8a6a':'#6fd39a';bar.append(f);
   const s=document.createElement('em');s.textContent=(k===(P&&P.sc)?'':(r>0?'+':'')+r+' ')+t[0];s.style.color=t[1];row.append(n,bar,s);rp.append(row)}}
 const pt=$('wmParty');if(pt){pt.innerHTML='';const h=document.createElement('b');h.textContent='ศิษย์ร่วมทีม '+PARTY.length+'/2';pt.append(h);
  if(!PARTY.length){const p=document.createElement('div');p.className='wmT';p.textContent='ชวนศิษย์สำนักเดียวกันได้ที่ลานสำนักของท่าน เดินไปใกล้แล้วแตะปุ่ม ชวนเข้าทีม (คีย์ R)';pt.append(p)}
  PARTY.forEach((m,i)=>{const row=document.createElement('div');row.className='wmR';const n=document.createElement('span');n.textContent=m.name+' Lv'+m.L;const b=document.createElement('button');b.type='button';b.textContent='ให้ออก';b.addEventListener('click',()=>{dismiss(i);renderWm()});row.append(n,b);pt.append(row)})}
 const zl=$('wmZ');if(zl)zl.textContent='ตอนนี้: '+Z.n}
function wmClick(e){const c=$('wmC'),r=c.getBoundingClientRect(),x=(e.clientX-r.left)/(r.width||WMW)*WMW,y=(e.clientY-r.top)/(r.height||WMH)*WMH;let best=null,bd=40;for(const id of ZKEYS){const p=wmP(ZONES[id]),d=Math.hypot(p.x-x,p.y-y);if(d<bd){bd=d;best=id}}if(best){wmSel=best;renderWm()}}
/* dev additions: warp to all 13 maps, sect reputation, party */
function dvSec(el,t,info){const d=document.createElement('div');d.className='dv';const b=document.createElement('b');b.textContent=t;const g=document.createElement('div');g.className='dg';d.append(b,g);if(info){const p=document.createElement('div');p.className='info';p.textContent=info;d.append(p)}el.append(d);return g}
function dvBt(g,t,on,fn){const b=document.createElement('button');b.type='button';b.textContent=t;if(on)b.classList.add('on');b.addEventListener('click',()=>{fn();sfx('pick');renderDev()});g.append(b);return b}
function devWarp(id){W3.vis[id]=1;warpQ={id,mode:'fast'};devClose()}
function devParty(){if(PARTY.length>=2||!P)return;const m=mkNpc(P.sc,Math.max(3,P.L-1),'disciple',null,null,PARTY.length+3);const s=spotNear(P.x,P.y,90);m.x=s.x;m.y=s.y;toParty(m);fighters.push(m);wSave()}
{const _rd=renderDev;renderDev=function(){_rd();const el=$('devBody');if(!el)return;
 let g=dvSec(el,'วาร์ปไปแผนที่ (13 แผนที่) · ตอนนี้ '+Z.n,'วาร์ปแล้วจะนับว่าเคยไป ใช้เดินทางเร็วได้');for(const id of ZKEYS)dvBt(g,ZONES[id].n,id===ZID,()=>devWarp(id));
 g=dvSec(el,'ชื่อเสียงกับ 8 สำนัก','ติดลบ −20 ศิษย์รุมโจมตี · −50 ไล่ล่าจากระยะไกล · ทุก 15 วิ ค่าจะค่อยกลับหา 0 ทีละ 1');
 for(const k of SCKEYS){dvBt(g,SCH[k].sh+' '+repOf(k)+' −20',false,()=>{W3.rep[k]=clamp(repOf(k)-20,-100,100);wSave()});dvBt(g,'+20',false,()=>{W3.rep[k]=clamp(repOf(k)+20,-100,100);wSave()})}
 dvBt(g,'ทุกสำนักเป็น 0',false,()=>{for(const k of SCKEYS)W3.rep[k]=0;wSave()});dvBt(g,'ทุกสำนัก −60',false,()=>{for(const k of SCKEYS)W3.rep[k]=-60;wSave()});
 g=dvSec(el,'ศิษย์ร่วมทีม '+PARTY.length+'/2');dvBt(g,'เพิ่มศิษย์ร่วมทีม',false,devParty);dvBt(g,'ปลดทีมทั้งหมด',false,()=>{while(PARTY.length)dismiss(0)});
}}
/* world map: blinking raid pin, war pin, city owners, events + war roadmap */
function wmOverlay(g){const bl=.35+.65*Math.abs(Math.sin(gt*4));
 for(const id in W3.city){const o=W3.city[id];if(!o)continue;const p=wmP(ZONES[id]);g.fillStyle=SCHC[o];g.fillRect(p.x+14,p.y-26,14,10);g.strokeStyle='#fff';g.lineWidth=2;g.strokeRect(p.x+14,p.y-26,14,10);g.fillStyle='#8a5a3c';g.fillRect(p.x+12,p.y-26,2,18)}
 const R=W3.raid;if(R){const a=wmP(ZONES['sect_'+R.a]),d=wmP(ZONES['sect_'+R.d]);g.save();g.globalAlpha=bl;g.strokeStyle='#e0402a';g.lineWidth=3;g.setLineDash([6,5]);g.beginPath();g.moveTo(a.x,a.y);g.lineTo(d.x,d.y);g.stroke();g.setLineDash([]);
  g.fillStyle='#e0402a';g.beginPath();g.arc(d.x,d.y-30,10,0,TAU);g.fill();g.beginPath();g.moveTo(d.x-6,d.y-24);g.lineTo(d.x+6,d.y-24);g.lineTo(d.x,d.y-14);g.fill();g.fillStyle='#fff';g.font='700 12px Kanit,sans-serif';g.textAlign='center';g.fillText('!',d.x,d.y-26);g.restore()}
 if(W3.war){const c=wmP(ZONES.city_center);g.save();g.globalAlpha=bl;g.strokeStyle='#e0402a';g.lineWidth=4;g.beginPath();g.arc(c.x,c.y,34,0,TAU);g.stroke();g.fillStyle='#e0402a';g.font='700 13px Kanit,sans-serif';g.textAlign='center';g.fillText('มหาสงคราม',c.x,c.y-40);g.restore()}}
{const _rw=renderWm;renderWm=function(){_rw();const c=$('wmC');const g=c&&c.getContext&&c.getContext('2d');
 if(g){try{if(!wmCache&&typeof document!=='undefined'&&document.createElement){wmCache=document.createElement('canvas')}if(wmCache&&wmCache.getContext){wmCache.width=c.width;wmCache.height=c.height;const cg=wmCache.getContext('2d');if(cg&&cg.drawImage)cg.drawImage(c,0,0)}}catch(e){}wmOverlay(g)}
 const info=$('wmInfo');if(!info)return;const z=ZONES[wmSel]||Z;
 const add=(t,cl)=>{const d=document.createElement('div');d.className=cl||'wmT';d.textContent=t;info.append(d);return d};
 if(z.t==='city'){const o=W3.city[wmSel||ZID];add('เจ้าของเมือง: '+(o?SCH[o].n:'ยังไม่มี')+' · ยืนในวงธง 8 วิโดยไม่มีสำนักอื่นในวง เพื่อปักธงสำนักท่าน'+(o&&P&&o===P.sc?' · โบนัส '+z.bn+' ใช้ได้ทุกแผนที่':''))}
 if(z.t==='sect'&&P&&z.sect!==P.sc)add('แท่นคัมภีร์: '+(altarReady(z.sect)?'พร้อมให้สืบข่าวยามค่ำคืน':'รอ '+Math.ceil(ALT[z.sect]-gt)+' วิ')+' · กำลังพล ศิษย์ 4-5 · ผู้คุม 2 · รองเจ้าสำนัก 1 · เจ้าสำนัก 1');
 if(W3.raid)add('\uD83D\uDEA9 ศึกบุก: '+SCH[W3.raid.a].n+' บุก '+SCH[W3.raid.d].n+' อีก '+Math.max(0,Math.ceil(W3.raid.end-gt))+' วิ · ช่วยฝ่ายป้องกันได้ชื่อเสียง +20','wmT ev');
 if(W3.war)add('⚔ มหาสงครามธรรมะ vs อธรรม ที่'+ZONES.city_center.n+' อีก '+Math.max(0,Math.ceil(W3.war.end-gt))+' วิ','wmT ev');
 add('เศษคัมภีร์ฉบับเก่า '+W3.frag+' ชิ้น · แต้มสังหาร '+W3.kp+(W3.lord&&W3.lord.until>Date.now()?' · '+FACTN[W3.lord.fac]+' คือเจ้าแห่งยุทธภพ':''));
 add('ตารางศึก · รายสัปดาห์: '+WARS.weekly.map(w=>w.n).join(' และ ')+' · สิ้นเดือน: '+WARS.monthly.n)}}
/* dev: ancient arts on yourself, raids, grand war, garrison tools */
function devAnc(kind,k){if(!P)return;if(kind==='sk')P.ancSkK=P.ancSkK===k?null:k;else P.ancNgK=P.ancNgK===k?null:k}
function devRaidHere(){if(W3.raid)endRaid('time');const d=Z.t==='sect'?Z.sect:pick(SCKEYS),a=pick(SCKEYS.filter(k=>k!==d));startRaid(a,d);devClose()}
{const _rd=renderDev;renderDev=function(){_rd();const el=$('devBody');if(!el||!P)return;
 let g=dvSec(el,'ลองวิชาฉบับเก่าของเจ้าสำนัก · ตอนนี้ '+(P.ancSkK?ancSkN(P.ancSkK):'ปิด'),'เปิดแล้วท่า 1-3 ของท่านจะปล่อยระลอกทองตามมา ไกลขึ้น 30% ทรงวงกลมหรือพัดตามสำนักนั้น แตะซ้ำเพื่อปิด');
 for(const k of SCKEYS)dvBt(g,SCH[k].sh,P.ancSkK===k,()=>devAnc('sk',k));
 g=dvSec(el,'ลองปราณฉบับเก่าของเจ้าสำนัก · ตอนนี้ '+(P.ancNgK?ancNgN(P.ancNgK)+' ('+ANCD[ANC[P.ancNgK]]+')':'ปิด'));
 for(const k of SCKEYS)dvBt(g,SCH[k].sh+' · '+ANCD[ANC[k]],P.ancNgK===k,()=>devAnc('ng',k));
 dvBt(g,'ปิดวิชาและปราณฉบับเก่า',false,()=>{P.ancSkK=null;P.ancNgK=null});dvBt(g,'บัฟจิตปราณบรรพกาล 60 วิ',P.ancBuffT>0,()=>{P.ancBuffT=60;P.ancBuffK=Z.sect||P.sc});
 g=dvSec(el,'ศึกบุกสำนัก'+(W3.raid?' · '+SCH[W3.raid.a].sh+' บุก '+SCH[W3.raid.d].sh:' · ไม่มี'),'ปกติสุ่มทุก 3-4 นาที นาน 2 นาที');
 dvBt(g,Z.t==='sect'?'เริ่มศึกบุกสำนักนี้':'เริ่มศึกบุกสุ่ม',false,devRaidHere);if(W3.raid){dvBt(g,'วาร์ปไปสำนักที่ถูกบุก',false,()=>devWarp('sect_'+W3.raid.d));dvBt(g,'จบศึกบุก',false,()=>endRaid('time'))}
 g=dvSec(el,'มหาสงครามธรรมะ vs อธรรม'+(W3.war?' · กำลังรบ':''),'4 สำนักต่อฝ่าย แม่ทัพเป็นเจ้าสำนัก ที่'+ZONES.city_center.n+' 3 นาที ฝ่ายชนะได้บัฟ เจ้าแห่งยุทธภพ');
 if(!W3.war)dvBt(g,'เริ่มมหาสงครามทันที',false,()=>{startWar();devClose()});else dvBt(g,'ยุติมหาสงคราม',false,()=>endWar('cancel'));
 dvBt(g,W3.lord?'ล้างบัฟเจ้าแห่งยุทธภพ':'รับบัฟเจ้าแห่งยุทธภพ',!!W3.lord,()=>{W3.lord=W3.lord?null:{fac:FACT[P.sc],until:Date.now()+30*864e5};applyStats(P);wSave()});
 g=dvSec(el,'ฐานสำนัก สายลับ และธงเมือง · เศษคัมภีร์ '+W3.frag);
 dvBt(g,'เศษคัมภีร์ +1',false,()=>{W3.frag++;wSave()});dvBt(g,'รีเซ็ตแท่นคัมภีร์ทุกสำนัก',false,()=>{for(const k in ALT)delete ALT[k]});
 if(ALTO&&Z.sect!==P.sc)dvBt(g,'วาร์ปไปหน้าแท่นคัมภีร์',false,()=>{const s=spotNear(ALTO.x,ALTO.y+40,20);P.x=s.x;P.y=s.y;camX=P.x;camY=P.y;devClose()});
 if(Z.t==='city')dvBt(g,'ยึดธงเมืองนี้ทันที',W3.city[ZID]===P.sc,()=>{W3.city[ZID]=P.sc;if(FLAGO)FLAGO.own=P.sc;applyStats(P);wSave()});
 dvBt(g,'ล้างเจ้าของ 3 เมือง',false,()=>{for(const id in W3.city)W3.city[id]=null;if(FLAGO)FLAGO.own=null;applyStats(P);wSave()});
}}
{const _uh=updHud;updHud=function(){_uh();if(P&&P.lg){for(const k of setK90())if(btn[k])btn[k].classList.toggle('lock',lgLocked(P,k));{const uk=ultK90(P);if(lgLocked(P,uk)&&btn[uk])btn[uk].classList.remove('ult')}/* [Claude 9.0] */}}}
{const _rs=renderSkills;renderSkills=function(){_rs();const el=$('skl');if(!el||!P)return;if(typeof lgHidden72==='function'&&lgHidden72())return;/* [Claude 7.2] */
 try{if(P.lg){const bs=el.querySelectorAll('.sets button');for(const b of bs)if(b.classList)b.classList.remove('cur')}}catch(e){}
 const box=document.createElement('div');box.className='prn';const h=document.createElement('b');h.textContent='วิชาลับยอดฝีมือในตำนาน';const d=document.createElement('div');d.textContent='ได้รับจากความสนิทสนมกับยอดฝีมือ (ใช้แทนชุดวิชาของสำนัก 1 ชุด)';
 const sw=document.createElement('div');sw.className='sets';
 for(const k of LGK){const S=LGS[k],r=lgEff0(P,k),b=document.createElement('button');b.className=P.lg===k?'cur':'';b.textContent=S.n;const sm=document.createElement('small');
  sm.textContent=LGN[k]+' · สนิทสนม '+lgRep(k)+'/100'+(r<25?' · ต้อง 25':P.lg===k?' · ใช้อยู่ (แตะเพื่อถอด)':' · แตะเพื่อใช้');b.append(sm);b.disabled=r<25;
  b.addEventListener('click',()=>{skLgPick(k)});sw.append(b)}
 box.append(h,d,sw);if(P.lg){const p=document.createElement('div');p.style.opacity=.8;p.style.fontSize='11.5px';p.textContent='พลังติดตัว: '+LGS[P.lg].pas+(lgPas(P)?' (เปิดใช้)':' (ปลดล็อกที่ 100)');box.append(p)}
 T72(box,'legend');el.append(box)}}
{const _df=drawFighter;drawFighter=function(f){
 if(!f.dead&&(f.legend||f.lg)){const k=f.legend||f.lg,c=LGRGB[k],p=.5+Math.sin(gt*3.4+(f.id|0))*.5,R=(f.scl||1)*26*(f.legend?1.15:.8);
  ctx.save();ctx.globalCompositeOperation='lighter';const gr=ctx.createRadialGradient(f.x,f.y-18,4,f.x,f.y-18,R*1.6);gr.addColorStop(0,'rgba('+c+','+(f.legend?.32+.2*p:.16+.1*p)+')');gr.addColorStop(1,'rgba('+c+',0)');ctx.fillStyle=gr;ctx.beginPath();ctx.ellipse(f.x,f.y-18,R*1.4,R*1.6,0,0,TAU);ctx.fill();
  ctx.strokeStyle='rgba('+c+','+(.5+.3*p)+')';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(f.x,f.y+2,R*.95+p*3,R*.36+p,0,0,TAU);ctx.stroke();ctx.restore()}
 _df(f);
 if(f.dead)return;
 if(f.lgOrbT>0){ctx.save();ctx.strokeStyle='rgba(255,240,190,.95)';ctx.lineWidth=3;for(let i=0;i<7;i++){const a=gt*4+i*TAU/7,x=f.x+Math.cos(a)*70,y=f.y-14+Math.sin(a)*34;ctx.beginPath();ctx.moveTo(x-Math.cos(a+PI/2)*9,y-Math.sin(a+PI/2)*9);ctx.lineTo(x+Math.cos(a+PI/2)*9,y+Math.sin(a+PI/2)*9);ctx.stroke()}ctx.restore()}
 if(f.lgMirT>0){ctx.save();ctx.strokeStyle='rgba(180,188,255,'+(.5+.4*Math.abs(Math.sin(gt*10)))+')';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(f.x,f.y-16,34,40,0,0,TAU);ctx.stroke();ctx.restore()}
 if(f.legend&&P&&Math.hypot(f.x-P.x,f.y-P.y)<520)pill(f.x,f.y-(f.scl||1)*78,(f.lgDuel?'⚔ ประลอง · ':f.lgFoe?'โกรธ · ':'')+LGT[f.legend].split(' ')[0],LGC[f.legend])}}
{const _wo=wmOverlay;wmOverlay=function(g){_wo(g);if(typeof lgHidden72==='function'&&lgHidden72())return;/* [Claude 7.2] */try{const bl=.45+.55*Math.abs(Math.sin(gt*3));
 for(const k of LGK){const z=k==='supreme'?DUGU.z:LGD[k].home;if(!z||!ZONES[z])continue;const p=wmP(ZONES[z]),x=p.x+(k==='supreme'?-24:-26),y=p.y-30;
  g.save();g.globalAlpha=k==='supreme'?bl:1;g.fillStyle=LGC[k];g.beginPath();for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,r=i%2?4:9;g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}g.closePath();g.fill();g.strokeStyle='#fff';g.lineWidth=1.5;g.stroke();g.restore()}}catch(e){}}}
{const _rw=renderWm;renderWm=function(){_rw();if(typeof lgHidden72==='function'&&lgHidden72())return;/* [Claude 7.2] */const info=$('wmInfo');if(!info)return;const add=t=>{const d=document.createElement('div');d.className='wmT lg';d.textContent=t;info.append(d)};
 add('★ ยอดฝีมือในตำนาน · '+LGN.orthodox+' ('+ZONES.peak_orthodox.n+') สนิทสนม '+lgRep('orthodox')+' · '+LGN.evil+' ('+ZONES.peak_evil.n+') สนิทสนม '+lgRep('evil'));
 add('★ ข่าวลือ: '+LGN.supreme+' ร่อนเร่อยู่แถว'+(ZONES[DUGU.z]?ZONES[DUGU.z].n:'ไม่ทราบ')+' · ชอบที่เปลี่ยว ริมน้ำ ใต้ต้นไม้ ไม่เข้าเมือง · สนิทสนม '+lgRep('supreme'))}}
/* dev */
function devLgRep(k,v,abs){const R=lgRepObj();R[k]=clamp(abs?v:(R[k]|0)+v,0,100);if(P.lg===k&&R[k]<25&&!P.lgFree&&!P.devAll)lgUnequip(P,P.set|0,true);wSave()}
function devLgWarp(k){const z=k==='supreme'?DUGU.z:LGD[k].home;if(!z)return;LGST[k]=0;
 if(z===ZID){let L=lgFind(k);if(!L){lgSpawnZone();L=lgFind(k)}if(L){const s=lgNearSpot(L);P.x=s.x;P.y=s.y;camX=P.x;camY=P.y}devClose();return}
 LGWARP=k;devWarp(z)}
{const _rd=renderDev;renderDev=function(){_rd();const el=$('devBody');if(!el||!P)return;
 let g=dvSec(el,'ยอดฝีมือในตำนาน · ชุดวิชาลับ'+(P.lg?' · ใช้ '+LGS[P.lg].n:' · ไม่ได้ใช้'),'สวมได้ทันทีไม่ต้องใช้ความสนิทสนม ใช้ได้ทุกท่าและพลังติดตัว · มีผลกับตัวท่านเท่านั้น บอทยังเก่งเท่าเดิม');
 for(const k of LGK)dvBt(g,LGS[k].n+' ('+LGN[k]+')',P.lg===k,()=>{P.lgFree=true;if(P.lg===k)lgUnequip(P,P.set|0,true);else lgEquip(P,k,true)});
 dvBt(g,'ถอดชุดวิชาลับ',false,()=>{lgUnequip(P,P.set|0,true)});
 g=dvSec(el,'ความสนิทสนม (legendRep) · '+LGK.map(k=>LGSH[k]+' '+lgRep(k)).join(' · '),'25 โจมตีปกติและท่า 1 · 55 ท่า 2 · 85 ท่าไม้ตาย · 100 พลังติดตัว');
 for(const k of LGK){dvBt(g,LGSH[k]+' −10',false,()=>devLgRep(k,-10));dvBt(g,LGSH[k]+' +10',false,()=>devLgRep(k,10));dvBt(g,LGSH[k]+' = 100',lgRep(k)>=100,()=>devLgRep(k,100,true));dvBt(g,LGSH[k]+' = 0',false,()=>devLgRep(k,0,true))}
 g=dvSec(el,'ตามหายอดฝีมือ · ตู๋กูจิวอยู่ที่'+(ZONES[DUGU.z]?ZONES[DUGU.z].n:'-'),'ตู๋กูจิวย้ายที่เองทุก 70-130 วิ หรือเมื่อมีคนมามุงเกิน 3 วิ');
 dvBt(g,'วาร์ปตามรอยตู๋กูจิว',false,()=>devLgWarp('supreme'));dvBt(g,'วาร์ปไปหาไป๋อวิ๋น',false,()=>devLgWarp('orthodox'));dvBt(g,'วาร์ปไปหาเซวี่ยซา',false,()=>devLgWarp('evil'));
 dvBt(g,'ให้ตู๋กูจิวย้ายที่ตอนนี้',false,()=>{duguMove(true)});dvBt(g,'ชุบชีวิตยอดฝีมือทั้งหมด',false,()=>{LGST={};for(const f of fighters)if(f.legend&&f.dead)respawn(f);lgSpawnZone()})}}
function kbLabel(a){return KBI[a]?KBI[a][1]:a}
function kbOpen(){if(state!=='play'&&state!=='menu')return;if(state==='play'&&(!P||P.dead))return;kbFrom=state;clearInput();KBdown={};KBcap=null;kbMsg='';
 $('menu').classList.add('hide');state='keys';kbRender();kbEl.classList.remove('hide');try{kbEl.scrollTop=0}catch(_){}sfx('pick')}
function kbClose(){KBcap=null;kbEl.classList.add('hide');if(state!=='keys')return;if(kbFrom==='menu'){state='play';openMenu()}else resume()}
function kbScrKey(e){kbStop(e);if(e.repeat)return;const c=e.code;if(c==='Escape'||KBC[c]==='keys'||KBC[c]==='menu')kbClose()}
function kbAssign(a,s,c){if(!KB[a]||!kbOkCode(c))return false;let from=null;
 for(const r of KBA){const v=KB[r[0]];for(let i=0;i<2;i++)if(v[i]===c&&!(r[0]===a&&i===s)){v[i]=null;if(r[0]!==a)from=r[0]}}
 KB[a][s]=c;kbBuild();kbSave();kbLabels();
 kbMsg=from?'ย้ายปุ่ม '+kbName(c)+' จาก '+kbLabel(from)+' มาเป็น '+kbLabel(a)+' แล้ว':'ตั้ง '+kbLabel(a)+' เป็นปุ่ม '+kbName(c)+' แล้ว';return true}
function kbClear(a,s){if(!KB[a])return;KB[a][s]=null;kbBuild();kbSave();kbLabels();kbMsg='ลบปุ่มของ '+kbLabel(a)+' แล้ว'}
function kbReset(){KB=kbDef();kbBuild();kbSave();kbLabels();KBcap=null;kbMsg='คืนปุ่มทั้งหมดเป็นค่าเริ่มต้นแล้ว'}
function kbSetMode(m){INMODE=KBMODEN[m]?m:'auto';kbSave();if(INMODE==='pc')setPc(true);else if(INMODE==='touch')setPc(false);else setPc(!isTouch||document.body.classList.contains('pc'))}
function kbCapture(e){kbStop(e);if(e.repeat)return;const c=e.code,cap=KBcap;if(!c||!cap)return;KBcap=null;
 if(c==='Escape')kbMsg='ยกเลิก ไม่ได้เปลี่ยนปุ่ม';
 else if(c==='Backspace'||c==='Delete')kbClear(cap.a,cap.s);
 else if(!kbOkCode(c)){kbMsg='ใช้ปุ่ม '+kbName(c)+' ไม่ได้ เพราะเบราว์เซอร์หรือระบบใช้อยู่ ลองปุ่มอื่น';KBcap=cap}
 else kbAssign(cap.a,cap.s,c);
 kbRender()}
function kbRender(){const el=$('kbBody');if(!el)return;el.innerHTML='';
 const sub=$('kbSub');if(sub){let t;
  if(KBcap)t='กดปุ่มที่ต้องการให้เป็น '+kbLabel(KBcap.a)+' · Esc ยกเลิก · Backspace ลบปุ่มนี้';
  else t=kbMsg||'คลิกที่ปุ่มเพื่อเปลี่ยน แล้วกดปุ่มใหม่บนคีย์บอร์ด · ถ้าปุ่มซ้ำกับท่าอื่น ระบบจะย้ายมาให้';
  const miss=KBA.filter(r=>!KB[r[0]][0]&&!KB[r[0]][1]).map(r=>r[1]);if(!KBcap&&miss.length)t+=' · ยังไม่มีปุ่ม: '+miss.join(', ');sub.textContent=t}
 for(let g=0;g<KBG.length;g++){const box=document.createElement('div');box.className='kbg';const h=document.createElement('b');h.textContent=KBG[g];box.append(h);
  for(const r of KBA){if(r[4]!==g)continue;const row=document.createElement('div');row.className='kbr';const lb=document.createElement('span');lb.textContent=r[1];row.append(lb);
   for(let s=0;s<2;s++){const b=document.createElement('button');b.type='button';b.className='kbk';const c=KB[r[0]][s];const on=KBcap&&KBcap.a===r[0]&&KBcap.s===s;
    b.textContent=on?'กดปุ่ม…':c?kbName(c):'—';if(!c&&!on)b.classList.add('none');if(on)b.classList.add('cap');
    b.addEventListener('click',ev=>{ev.preventDefault();KBcap=on?null:{a:r[0],s};kbMsg='';kbRender()});row.append(b)}
   box.append(row)}
  el.append(box)}
 const fx=document.createElement('div');fx.className='kbg';const fh=document.createElement('b');fh.textContent='เมาส์ (เปลี่ยนไม่ได้)';fx.append(fh);
 for(const [l,k] of [['เล็งท่าและทิศปัดป้อง','ชี้เมาส์'],['โจมตี','คลิกซ้าย'],['ปัดป้องหันตามเมาส์','คลิกขวาค้าง'],['เมนู พักเกม','Esc'],['แผนที่โลก','คลิกมินิแมป']]){const row=document.createElement('div');row.className='kbr';const a=document.createElement('span');a.textContent=l;const b=document.createElement('em');b.className='kbf';b.textContent=k;row.append(a,b);fx.append(row)}
 el.append(fx);
 const tc=document.createElement('div');tc.className='kbg';const th=document.createElement('b');th.textContent='บนมือถือ';const tp=document.createElement('p');tp.className='kbt';
 tp.textContent='จอยด้านซ้ายใช้เดิน · แตะปุ่มท่าเพื่อออกท่า หรือลากเพื่อเล็ง ลากไปที่วง ยกเลิก เพื่อไม่ออกท่า · ปุ่มปัดป้องกดค้าง ลากนิ้วเพื่อเลือกทิศ · ปุ่มตัวเบากดค้างเพื่อวิ่ง แตะเพื่อเหินเวหา · แตะมินิแมปเพื่อเปิดแผนที่โลก';
 tc.append(th,tp);el.append(tc);
 const mb=$('kbMode');if(mb)mb.textContent=KBMODEN[INMODE]||KBMODEN.auto}
function kbLabels(){
 const U=leg90()?{bA:'atk',bD:'dash',b1:'s1',b2:'s2',b3:'s3',bF:'feint',bP:'parry',bW:'set'}:{bA:'atk',bD:'vault',b1:'s1',b2:'s2',b3:'s3',bR:'ult',bF:'feint',bP:'parry',bW:'set'};/* [Claude 9.0] */
 for(const id in U){const el=$(id);const u=el&&el.querySelector&&el.querySelector('u');if(u)u.textContent=kbN(U[id])}
 {const el=$('bQ');const u=el&&el.querySelector&&el.querySelector('u');if(u)u.textContent=kbN('run')+'/'+kbN('vault')}
 const pc=document.body.classList.contains('pc');
 const mv=(KB.up[0]==='KeyW'&&KB.left[0]==='KeyA'&&KB.down[0]==='KeyS'&&KB.right[0]==='KeyD')?'WASD':[kbN('up'),kbN('left'),kbN('down'),kbN('right')].join('');
 const h=$('hint');if(h)h.textContent='เดิน '+mv+' · โจมตี '+kbN('atk')+' หรือคลิกซ้าย · ปัดป้อง '+kbN('parry')+' หรือคลิกขวาค้าง · ท่า '+[kbN('s1'),kbN('s2'),kbN('s3')].join(' ')+(leg90()?'':' · ท่าไม้ตาย '+kbN('ult'))+' · ท่าหลอก '+kbN('feint')+(leg90()?' · ก้าว '+kbN('dash'):' · แดช '+kbN('vault')+' · กระโดด '+kbN('jump')+' · สลับวิชา '+kbN('set'))+' · วิ่ง '+kbN('run')+' · ดูปุ่มทั้งหมด '+kbN('keys');
 const wm=$('mWm');if(wm)wm.textContent='แผนที่โลก · สัมพันธ์สำนัก ('+kbN('map')+')';
 const mk=$('mKeys');if(mk)mk.textContent='ปุ่มควบคุม ('+kbN('keys')+')';
 const iv=$('bInv');if(iv)iv.textContent='ชวนเข้าทีม'+(pc?' ('+kbN('invite')+')':'');
 const lg=$('bLg');if(lg)lg.textContent='คารวะยอดฝีมือ'+(pc?' ('+kbN('talk')+')':'')}
function ivE(t,c,x){const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function invBadge(){const b=$('invBadge');if(b)b.textContent=GEAR.nw>0?String(Math.min(99,GEAR.nw)):''}
function invOpen(){if(state!=='play'&&state!=='menu')return;if(!P||!inGame())return;if(state==='play'&&P.dead)return;ivFrom=state;clearInput();
 $('menu').classList.add('hide');state='inv';ivSel=null;ivDel=null;GEAR.nw=0;gSave();invBadge();invRender();ivEl.classList.remove('hide');try{ivEl.scrollTop=0}catch(_){}sfx('pick')}
function invClose(){ivEl.classList.add('hide');if(state!=='inv')return;if(ivFrom==='menu'){state='play';openMenu()}else resume()}
function ivBtn(p,t,fn,cls){const b=ivE('button',cls||'ivb',t);b.type='button';b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();fn()});p.append(b);return b}
function invRender(){const body=$('ivBody');if(!body||!P)return;body.innerHTML='';
 const S=sc(P);$('ivSub').textContent=P.name+' · '+S.n+' · '+realmName(P.L,P)+' ระดับ '+P.L+' · วิชา '+setOf(P).n;
 for(const id of ['ivTg','ivTs','ivTn']){const b=$(id);if(b&&b.classList)b.classList.toggle('on',b.dataset&&b.dataset.t===ivTab)}
 if(ivTab==='stat')ivStats(body);else if(ivTab==='ng')ivNg(body);else ivGear(body)}
function ivTile(it,lab,on,fn){const b=ivE('button','ivt'+(it?' r'+it.r:' empty')+(on?' sel':''));b.type='button';
 const s=ivE('small',null,lab);const n=ivE('b',null,it?itemName(it):'ว่าง');if(it)n.style.color=GRC[it.r];b.append(s,n);b.addEventListener('click',e=>{e.preventDefault();fn()});return b}
function ivGear(body){
 const need=wepNeed(P),top=ivE('div','ivTop');
 const doll=ivE('div','ivDoll');const L=[['hat',0,0],['neck',2,0],['body',0,1],['arm',2,1],['main',0,2],['off',2,2],['leg',0,3],['boot',2,3]];
 for(const [s,c,r] of L){const it=GEAR.eq[s];const t=ivTile(it,GSLN[s],ivSel&&ivSel.slot===s,()=>{ivSel={slot:s};ivDel=null;invRender()});t.style.gridColumn=(c+1);t.style.gridRow=(r+1);doll.append(t)}
 const av=ivE('canvas','ivAv');av.width=120;av.height=150;av.style.gridColumn='2';av.style.gridRow='1 / span 4';doll.append(av);try{renderAvatar(av,P.sc,null,P.gd)}catch(_){}
 top.append(doll);
 const side=ivE('div','ivSide');
 const wl=ivE('div','ivWep'+(P.noWep?' bad':''));wl.textContent=need==='fist'?'วิชา '+setOf(P).n+' ใช้มือเปล่าได้ (สนับมือช่วยเพิ่มพลัง)':P.noWep?'วิชา '+setOf(P).n+' ต้องใช้'+WTN[need]+' แต่ยังไม่ได้สวม ใช้ได้แค่หมัดเปล่า':'วิชา '+setOf(P).n+' ใช้'+WTN[need]+' พร้อมแล้ว';side.append(wl);
 const wb=ivE('div','ivRow');ivBtn(wb,'สลับอาวุธหลักกับรอง',()=>{gSwapW()});side.append(wb);
 const c=gSets(),sl=ivE('div','ivSet');sl.append(ivE('b',null,'ชุดเกราะ (หมวก เสื้อ ปลอกแขน รองเท้า ปลอกขา)'));
 for(const t in ARL){const p=ivE('div',null,ARL[t]+' '+c[t]+'/5 · '+GSETB[t].map(([n,B])=>n+' ชิ้น: '+Object.keys(B).map(k=>optTxt(k,B[k])).join(' ')).join(' · '));if(c[t]>=3)p.className='on';sl.append(p)}
 side.append(sl);side.append(ivDetail());top.append(side);body.append(top);
 const bh=ivE('div','ivBagH');bh.append(ivE('b',null,'กระเป๋า '+GEAR.bag.length+'/'+GBAG));ivBtn(bh,'เรียงตามความหายาก',()=>{GEAR.bag.sort((a,b)=>b.r-a.r||String(a.s).localeCompare(String(b.s)));gSave();invRender()});body.append(bh);
 const bag=ivE('div','ivBag');if(!GEAR.bag.length)bag.append(ivE('p','note','กระเป๋าว่าง สังหารศัตรูเพื่อรับอุปกรณ์'));
 for(const it of GEAR.bag)bag.append(ivTile(it,it.s==='w'?'อาวุธ':GSLN[it.s],ivSel&&ivSel.id===it.id,()=>{ivSel={id:it.id};ivDel=null;invRender()}));
 body.append(bag)}
function ivDetail(){const d=ivE('div','ivDet');
 if(!ivSel){d.append(ivE('p','note','แตะช่องอุปกรณ์หรือไอเทมในกระเป๋าเพื่อดูรายละเอียด'));return d}
 let it=null,slot=null;if(ivSel.slot){slot=ivSel.slot;it=GEAR.eq[slot]}else it=GEAR.bag.find(x=>x.id===ivSel.id);
 if(!it){d.append(ivE('p','note',slot?GSLN[slot]+' · ยังว่าง เลือกไอเทมในกระเป๋ามาสวมได้':'ไม่พบไอเทมนี้แล้ว'));return d}
 const h=ivE('b','ivN',itemName(it));h.style.color=GRC[it.r];d.append(h);
 d.append(ivE('div','ivK',itemKind(it)+' · ระดับ '+GRN[it.r]));
 const rq=ivE('div','ivK','ต้องระดับปราณ '+itemReq(it)+(canWear(it)?'':' (ยังไม่ถึง)'));if(!canWear(it))rq.classList.add('bad');d.append(rq);
 const b=itemBase(it),ul=ivE('ul','ivO');for(const k in b){const li=ivE('li','base',(k==='wa'?'พลังอาวุธ +'+b[k]+'% (เมื่อใช้ตรงวิชา)':optTxt(k,b[k])));ul.append(li)}
 for(const p of it.o)ul.append(ivE('li',null,optTxt(p[0],p[1])));d.append(ul);
 if(it.s!=='w'&&it.s!=='neck')d.append(ivE('div','ivK',ARL[it.t]+': '+ARLD[it.t]));
 const r=ivE('div','ivRow');
 if(slot){ivBtn(r,'ถอด',()=>{if(gUnequip(slot))ivSel={slot}})}
 else{const cur=it.s==='w'?null:GEAR.eq[it.s];if(cur)d.append(ivE('div','ivK','ตอนนี้สวม: '+itemName(cur)));
  if(it.s==='w'){if(GEAR.eq.main)d.append(ivE('div','ivK','อาวุธหลักตอนนี้: '+itemName(GEAR.eq.main)));ivBtn(r,'ใส่เป็นอาวุธหลัก',()=>{if(gEquip(it.id,'main'))ivSel={slot:'main'}});ivBtn(r,'ใส่เป็นอาวุธรอง',()=>{if(gEquip(it.id,'off'))ivSel={slot:'off'}})}
  else ivBtn(r,'สวมใส่',()=>{if(gEquip(it.id))ivSel={slot:it.s}});
  ivBtn(r,ivDel===it.id?'แตะอีกครั้งเพื่อทิ้ง':'ทิ้ง',()=>{if(ivDel===it.id){gDiscard(it.id);ivSel=null;ivDel=null;sfx('pick');invRender()}else{ivDel=it.id;invRender()}},'ivb del')}
 d.append(r);return d}
function ivStats(body){const A0=attrOf(P,{}),A1=P.attr||attrOf(P,P.gs||{}),b=stBase(P),n=stNg(P);
 const t=ivE('table','ivTbl');const hd=ivE('tr');for(const x of ['สเตตัส','ตัวละคร + ขั้นปราณ + ธาตุ','อุปกรณ์','รวมสุทธิ'])hd.append(ivE('th',null,x));t.append(hd);
 for(const s of STK){const tr=ivE('tr');const nm=ivE('td');nm.append(ivE('b',null,STN[s]));nm.append(ivE('small',null,STD[s]));tr.append(nm);
  tr.append(ivE('td',null,b[s]+(n[s]?' + '+n[s]:'')));const gv=A1[s]-A0[s];tr.append(ivE('td',gv>0?'up':gv<0?'dn':null,(gv>=0?'+':'')+gv));tr.append(ivE('td','tot',String(A1[s])));t.append(tr)}
 body.append(ivE('p','note','ค่าฐานเติบโต 10% ต่อระดับปราณตามสำนัก '+sc(P).n+' · ธาตุ'+NG[ngOf(P)].n+'ให้โบนัสติดตัว · ค่ากลางที่ระดับนี้ '+(Math.round(stRef(P)*10)/10)+' แต้ม เกินค่ากลางได้โบนัส ต่ำกว่าได้น้อยลง'));
 body.append(t);
 const t2=ivE('table','ivTbl');const h2=ivE('tr');for(const x of ['ค่าต่อสู้','ไม่รวมอุปกรณ์','อุปกรณ์','รวมสุทธิ'])h2.append(ivE('th',null,x));t2.append(h2);
 for(const r of statRows(P)){const tr=ivE('tr');const nm=ivE('td');nm.append(ivE('b',null,r.n));if(r.d)nm.append(ivE('small',null,r.d));tr.append(nm);
  const a=r.fmt(r.a),z=r.fmt(r.b),df=r.b-r.a,dz=Math.abs(df)<1e-6?'0':(df>0?'+':'−')+r.fmt(Math.abs(df));tr.append(ivE('td',null,a));tr.append(ivE('td',df>1e-6?'up':df<-1e-6?'dn':null,dz));tr.append(ivE('td','tot',z));t2.append(tr)}
 body.append(t2);
 body.append(ivE('p','note','ศึกใหญ่: พลังชีวิตฐานทุกคน ×'+HPX+' · สกิลหมู่โดนได้สูงสุด '+CAPA+' คน สกิลรวบหรือดูดได้สูงสุด '+CAPV+' คนต่อครั้ง · โดนควบคุม (ล้ม ลอย ตรึง ใบ้ มึน) ซ้ำภายใน '+CCRST+' วินาที ครั้งที่ 2 นาน 60% ครั้งที่ 3 นาน 30% ครั้งที่ 4 ต้านทาน · ดาเมจผู้โจมตีไม่ลดลงเมื่อโดนรุม'))}
function ivNg(body){const k=ngOf(P),N=NG[k],box=ivE('div','ivNg');
 const h=ivE('div','ivNgH');const ch=ivE('span','ivCh',N.ch);ch.style.background=N.c;h.append(ch,ivE('b',null,'ธาตุปราณ: '+N.n+(P.L<NGUNLOCK?' (ค่าเริ่มต้นของสำนัก เลือกเองได้ที่ระดับ '+NGUNLOCK+')':'')));box.append(h);
 box.append(ivE('p',null,'โบนัสติดตัว: '+N.d));const ns=stNg(P);box.append(ivE('p',null,'สเตตัสจากธาตุ: '+Object.keys(ns).map(s=>STN[s]+' +'+ns[s]).join(' · ')));
 const beat=NGBEAT[k],lose=Object.keys(NGBEAT).find(x=>NGBEAT[x]===k);
 box.append(ivE('p',null,'ข่ม: เมื่อโจมตีผู้ใช้ธาตุ'+NG[beat].n+' ดาเมจ +8% · ถูกข่ม: ผู้ใช้ธาตุ'+NG[lose].n+'ตีท่าน ดาเมจ +8%'));
 const t=ivE('table','ivTbl ng');const hd=ivE('tr');for(const x of ['ธาตุ','ข่ม (ตีแรงขึ้น 8%)','แพ้ทาง'])hd.append(ivE('th',null,x));t.append(hd);
 for(const x of ['yang','yin','taiji']){const tr=ivE('tr',x===k?'me':null);const c0=ivE('td');const s=ivE('span','ivCh',NG[x].ch);s.style.background=NG[x].c;c0.append(s,ivE('b',null,' '+NG[x].n));tr.append(c0);
  tr.append(ivE('td',null,NG[NGBEAT[x]].n));tr.append(ivE('td',null,NG[Object.keys(NGBEAT).find(y=>NGBEAT[y]===x)].n));t.append(tr)}
 box.append(t);
 box.append(ivE('p','note','ลมปราณ (สเตตัส) เพิ่มลมปราณสูงสุด ฟื้นลมปราณ และพลังวิชา · ธาตุปราณเปลี่ยนได้ที่หน้าวิชาเมื่อถึงระดับ '+NGUNLOCK));
 body.append(box)}
function zoomLbl(){const el=$('zmPct');if(el)el.textContent=Math.round(camZoom*100)+'%';const a=$('zmIn'),b=$('zmOut');if(a)a.disabled=camZoom>=ZLV[ZLV.length-1];if(b)b.disabled=camZoom<=ZLV[0]}
function zoomSet(v,quiet){if(ZLV.indexOf(v)<0)return false;camZoom=v;try{localStorage.setItem(ZKEY,String(v))}catch(e){}resize();zoomLbl();if(!quiet&&state==='play'&&P)txt(P.x,P.y-100,'ซูม '+Math.round(v*100)+'%','#e8f4ff',13);return true}
function zoomStep(d){let i=ZLV.indexOf(camZoom);if(i<0)i=4;i=clamp(i+d,0,ZLV.length-1);if(ZLV[i]===camZoom)return false;return zoomSet(ZLV[i])}
function potLbl(){const b=$('potBtn');if(!b)return;const p=POT[CR.qp];b.innerHTML='';const s=document.createElement('span');s.textContent='ยา';const em=document.createElement('em');em.textContent=(CR.pot[CR.qp]|0);b.append(s,em);b.title=p?p.n:'';b.classList.toggle('empty',!(CR.pot[CR.qp]>0))}
function crRender(body){const row=ivE('div','crTabs');
 for(const [k,n] of [['smith',CPRO.smith],['tailor',CPRO.tailor],['jewel',CPRO.jewel],['alch',CPRO.alch],['mat','วัตถุดิบ']]){const b=ivBtn(row,n,()=>{crTab=k;if(k==='smith'&&crSel.s!=='w'&&crSel.t!=='heavy')crSel={s:'w',t:'sword',r:0};if(k==='tailor'&&(crSel.s==='w'||crSel.s==='neck'||crSel.t==='heavy'))crSel={s:'body',t:'light',r:0};if(k==='jewel')crSel={s:'neck',t:null,r:0};invRender()},'ivb'+(crTab===k?' on':''))}
 body.append(row);
 if(crTab==='mat'){crMats(body);return}
 const p=crTab,lv=ivE('div','crLv');lv.append(ivE('b',null,CPRO[p]+' ขั้น '+CR.lv[p]+'/'+CPMAX),ivE('span',null,CR.lv[p]>=CPMAX?' · ขั้นสูงสุด':' · ประสบการณ์ '+CR.xp[p]+'/'+crNeed(CR.lv[p])),ivE('small',null,' · ทำ: '+CPROD[p]));body.append(lv);
 if(p==='alch'){crAlch(body);return}
 const box=ivE('div','crBox');
 if(p==='smith'){const r1=ivE('div','ivRow');for(const t of Object.keys(WTN))ivBtn(r1,WTN[t],()=>{crSel={s:'w',t,r:crSel.r};invRender()},'ivb'+(crSel.s==='w'&&crSel.t===t?' on':''));box.append(ivE('div','ivK','อาวุธ'),r1);
  const r2=ivE('div','ivRow');for(const s of ARMS)ivBtn(r2,ARNM.heavy[s],()=>{crSel={s,t:'heavy',r:crSel.r};invRender()},'ivb'+(crSel.s===s&&crSel.t==='heavy'?' on':''));box.append(ivE('div','ivK','เกราะหนัก'),r2)}
 else if(p==='tailor'){for(const t of ['light','scholar']){const r1=ivE('div','ivRow');for(const s of ARMS)ivBtn(r1,ARNM[t][s],()=>{crSel={s,t,r:crSel.r};invRender()},'ivb'+(crSel.s===s&&crSel.t===t?' on':''));box.append(ivE('div','ivK',ARL[t]),r1)}}
 else{crSel.s='neck';crSel.t=null;box.append(ivE('div','ivK','สร้อย (เครื่องประดับ)'))}
 const rr=ivE('div','ivRow');for(let r=0;r<5;r++){const b=ivBtn(rr,GRN[r],()=>{crSel.r=r;invRender()},'ivb'+(crSel.r===r?' on':''));b.style.color=GRC[r];if(CR.lv[p]<CRQ[r])b.classList.add('dim')}box.append(ivE('div','ivK','ระดับ'),rr);
 const cost=crCost(crSel.s,crSel.t,crSel.r);const ok=crCanPay(cost)&&CR.lv[p]>=CRQ[crSel.r];
 const nm=crSel.s==='w'?WTN[crSel.t]:crSel.s==='neck'?'สร้อย':ARNM[crSel.t][crSel.s];
 box.append(ivE('div','crCost',nm+' · '+GRN[crSel.r]+(CR.lv[p]<CRQ[crSel.r]?' · ต้องฝีมือขั้น '+CRQ[crSel.r]:'')),ivE('div','ivK','ใช้: '+costTxt(cost)));
 const r3=ivE('div','ivRow');const cb=ivBtn(r3,'ทำ',()=>{crGear(crSel.s,crSel.t,crSel.r);invRender()},'ivb go');if(!ok)cb.classList.add('dim');box.append(r3);body.append(box);
 if(p==='jewel')crAff(body)}
function crAff(body){const box=ivE('div','crBox');box.append(ivE('b',null,'ทำออฟชั่น · รีโรล · ล็อก · แยกชิ้นส่วน'));
 const all=[];for(const s of GSLOT)if(GEAR.eq[s])all.push([GEAR.eq[s],true]);for(const it of GEAR.bag)all.push([it,false]);
 const list=ivE('div','crList');for(const [it,w] of all){const t=ivTile(it,(w?'สวมอยู่ · ':'')+it.o.length+'/'+optMax(it)+' ออฟชั่น',crItem===it.id,()=>{crItem=it.id;invRender()});list.append(t)}box.append(list);
 const it=crItem?crFindItem(crItem):null;
 if(it){const ul=ivE('ul','ivO');it.o.forEach((p,i)=>{const li=ivE('li',(it.lk||[]).includes(i)?'lk':null,optTxt(p[0],p[1]));const lb=ivBtn(li,(it.lk||[]).includes(i)?'ปลดล็อก':'ล็อก',()=>{affLock(it,i);invRender()},'ivb sm');ul.append(li)});
  for(let i=it.o.length;i<optMax(it);i++)ul.append(ivE('li','open','ช่องว่าง'));box.append(ul);
  const r=ivE('div','ivRow');
  const a1=ivBtn(r,'ฝังออฟชั่นช่องว่าง',()=>{affDo('fill',it);invRender()});if(it.o.length>=optMax(it))a1.classList.add('dim');
  ivBtn(r,'รีโรลค่า',()=>{affDo('val',it);invRender()});ivBtn(r,'รีโรลออฟชั่น',()=>{affDo('opt',it);invRender()});
  if(GEAR.bag.includes(it))ivBtn(r,'แยกชิ้นส่วน',()=>{crSalvage(it.id);crItem=null;invRender()},'ivb del');box.append(r);
  box.append(ivE('div','ivK','ค่าใช้จ่าย · ฝัง: '+costTxt(affCost('fill',it))+' | รีโรลค่า: '+costTxt(affCost('val',it))+' | รีโรลออฟชั่น: '+costTxt(affCost('opt',it))+' (ยิ่งล็อกมากยิ่งแพง)'))}
 else box.append(ivE('p','note','เลือกไอเทมเพื่อทำออฟชั่น ช่องที่ล็อกไว้จะไม่เปลี่ยนตอนรีโรล'));body.append(box)}
function crAlch(body){const box=ivE('div','crBox');
 for(const k in POT){const p=POT[k],r=ivE('div','crPot'+(CR.qp===k?' q':''));r.append(ivE('b',null,p.n+' ×'+(CR.pot[k]|0)),ivE('div','ivK',p.d+' · ต้องฝีมือขั้น '+p.lv),ivE('div','ivK','ใช้: '+costTxt(p.cost)));
  const rw=ivE('div','ivRow');const b=ivBtn(rw,'ปรุง',()=>{crBrew(k);invRender()},'ivb go');if(CR.lv.alch<p.lv||!crCanPay(p.cost))b.classList.add('dim');
  ivBtn(rw,CR.qp===k?'ยาด่วนอยู่แล้ว':'ตั้งเป็นยาด่วน',()=>{CR.qp=k;crSave();potLbl();invRender()});r.append(rw);box.append(r)}
 box.append(ivE('p','note','ดื่มยาด่วนด้วยปุ่ม ยา ข้างแผนที่เล็ก หรือคีย์ '+(typeof kbN==='function'?kbN('potion'):'Y')+' · ดื่มได้ทุก '+POTCD+' วินาที'));body.append(box)}
function crMats(body){const box=ivE('div','crBox');const t=ivE('table','ivTbl');const h=ivE('tr');for(const x of ['วัตถุดิบ','มีอยู่','หาได้ที่'])h.append(ivE('th',null,x));t.append(h);
 for(const k in MAT){const m=MAT[k],tr=ivE('tr');const n=ivE('td',null,m.n);n.style.color=MATC[m.c]==='#f2eee6'?'':MATC[m.c];tr.append(n,ivE('td',null,String(crHave(k))),ivE('td',null,m.z?ZONES[m.z].n:k==='dust'?'แยกชิ้นส่วนอุปกรณ์':k==='ancient'?'ล้มเจ้าสำนักหรือยอดฝีมือ':'จุดเก็บ'+NODEN[m.c]+'ทุกแผนที่'));t.append(tr)}
 box.append(t,ivE('p','note','จุดเก็บวัตถุดิบอยู่นอกเขตปลอดภัยทุกแผนที่ เดินไปใกล้แล้วกด เก็บ หรือคีย์ '+(typeof kbN==='function'?kbN('gather'):'F')+' ยืนนิ่ง 1 วินาที ถูกตีจะหยุดเก็บ จุดที่เก็บแล้วกลับมาใน '+GRESP+' วินาที'));
 if(devOn()){const r=ivE('div','ivRow');ivBtn(r,'โหมดทดสอบ: รับวัตถุดิบทุกอย่าง ×20',()=>{for(const k in MAT)crAdd(k,20);crSave();invRender()});ivBtn(r,'โหมดทดสอบ: ฝีมือทุกอาชีพขั้นสูงสุด',()=>{for(const p in CPRO){CR.lv[p]=CPMAX;CR.xp[p]=0}crSave();invRender()});box.append(r)}
 body.append(box)}
/* ---------- portal UI ---------- */
function drawPortal(o){ctx.save();ctx.translate(o.x,o.y);const ex=o.k==='dexit',c1=ex?'#9ff0c8':'#c9a2ff',c2=ex?'#2f9e6a':'#6a3fb8';
 ctx.fillStyle='rgba(40,30,60,.25)';ctx.beginPath();ctx.ellipse(0,4,30,10,0,0,TAU);ctx.fill();
 for(let i=0;i<3;i++){ctx.strokeStyle=i%2?c1:c2;ctx.globalAlpha=.75-.18*i;ctx.lineWidth=4-i;ctx.beginPath();ctx.ellipse(0,-30,20+i*6,30+i*6,0,gt*(1.5+i)+i,gt*(1.5+i)+i+TAU*.8);ctx.stroke()}
 ctx.globalAlpha=.35;ctx.fillStyle=c1;ctx.beginPath();ctx.ellipse(0,-30,16,26,0,0,TAU);ctx.fill();ctx.restore();
 const z=o.dg&&dgOf(o.dg),lb=ex?'ทางออก':(z?z.n:'');if(lb)pill(o.x,o.y-78,lb,ex?'#2f7d58':'#5a3a9a')}
{const _do=drawObs;drawObs=function(o){if(o&&(o.k==='dgate'||o.k==='dexit'||o.k==='lfgate'||o.k==='twgate')){drawPortal(o);return}return _do(o)}}
function dgUse(){const o=DGNEAR;if(!o||!P||P.dead)return false;if(o.k==='dexit'){dgLeave(!!o.win||(DG&&DG.done));return true}openDg(o.dg);return true}
{const _gs=gatherStart;gatherStart=function(){if(DGNEAR)return false;return _gs()}}
function dgNearTick(){let best=null,bd=64;if(P&&!P.dead&&state==='play')for(const o of obs){if(o.k!=='dgate'&&o.k!=='dexit'&&o.k!=='lfgate'&&o.k!=='twgate')continue;const d=Math.hypot(o.x-P.x,o.y-P.y);if(d<bd){bd=d;best=o}}
 DGNEAR=best;const b=$('dgBtn');if(!b)return;if(best)b.textContent=(best.k==='dexit'?'ออกจากดันเจี้ยน':'เข้า'+(dgOf(best.dg)||{n:''}).n)+' ('+(typeof kbN==='function'?kbN('gather'):'F')+')';b.classList.toggle('hide',!best)}
function openDg(id){if(!DGZ[id]||state!=='play')return;DGSEL=id;state='dgdlg';clearInput();dgRender();dgEl.classList.remove('hide')}
function closeDg(){dgEl.classList.add('hide');if(state==='dgdlg')resume()}
function dgRender(){const z=DGZ[DGSEL];if(!z)return;dgEl.innerHTML='';const c=ivE('div','card wide iv');c.append(ivE('h2','t',z.n));
 const party=fighters.filter(f=>f.party&&!f.dead).length;const sc=dgScale(DGN);
 c.append(ivE('p','note','ดันเจี้ยนสำหรับ 1 ถึง 6 คน ศัตรูและบอสแข็งแกร่งขึ้นตามจำนวนคนในกลุ่ม · ต้องระดับปราณ '+z.minL+' · ของดรอปสูงสุดระดับ'+RCN[z.maxR]+' ('+GRN[z.maxR]+') พร้อมวัตถุดิบ'),
  ivE('p','note','บอส: '+z.bn+' ใช้เกราะทองเป็นช่วงๆ และเกราะแดงตอนออกท่าใหญ่ · ใช้ท่ามึนแรงหรือท่าไม้ตายเพื่อทำลายเกราะทอง'));
 const r=ivE('div','ivRow');r.append(ivE('span','ivK','จำนวนคนในกลุ่ม: '));for(let n=1;n<=6;n++)ivBtn(r,String(n),()=>{DGN=n;dgRender()},'ivb'+(DGN===n?' on':''));c.append(r);
 c.append(ivE('p','ivK','มีศิษย์ร่วมทีม '+party+' คน ที่เหลือเป็นสหายร่วมทางที่ควบคุมโดยเกม · ศัตรูต่อกลุ่ม '+sc.cnt+' ตัว พลังชีวิตศัตรู ×'+sc.mobHp.toFixed(1)+' บอส ×'+sc.bossHp.toFixed(1)));
 const e=dgCan(DGSEL);if(e)c.append(ivE('p','ivK bad',e));
 const bt=ivE('div','btns');const go=ivBtn(bt,'เข้าดันเจี้ยน',()=>dgEnter(DGSEL,DGN),'go');if(e)go.classList.add('dim');ivBtn(bt,'กลับ',closeDg);c.append(bt);dgEl.append(c)}
function lfBar(){const el=$('lfBar');if(!el)return;const b=DG&&DG.lf&&!DG.asBoss?DG.boss:(P&&P.lfPlay?P:null);if(!b||b.dead||state==='title'){el.classList.add('hide');return}
 el.classList.remove('hide');const q=el.querySelector?el.querySelector('b'):null,s=el.querySelector?el.querySelector('s'):null,m=el.querySelector?el.querySelector('em'):null;
 const f=b.lfSet||'human',pc=Math.max(0,b.hp/b.mhp);if(q)q.textContent='หลัวเฟิง · '+LFFN[f]+(b.rArmT>0?' · เกราะแดง':b.gArmT>0?' · เกราะทอง':'');if(s){s.style.width=(pc*100).toFixed(1)+'%';s.style.background=LFC[f]}
 if(m)m.textContent=Math.round(pc*100)+'% · ผู้บุก '+fighters.filter(x=>(x.isP||x.dgAlly||x.party||x.dgFoe)&&!x.dead&&x!==b).length+' คน'}
/* dev panel: dungeons, world boss and หลัวเฟิง */
{const _rd=renderDev;renderDev=function(){_rd();const el=$('devBody');if(!el||!P)return;
 let g=dvSec(el,'ดันเจี้ยนและบอสโลก (4.3)','เข้าได้ทุกดันเจี้ยนโดยไม่ดูระดับ · เรียกบอสโลกที่แผนที่นี้ (ยอดเขาหรือเมืองกลาง)');
 for(const id in DGZ)dvBt(g,'เข้า '+DGZ[id].n+' (3 คน)',false,()=>{devClose();state='play';dgEnter(id,3)});
 dvBt(g,'เรียกบอสโลกตอนนี้',!!WB.cur,()=>{if(!WBZ.includes(ZID)){toast('บอสโลก','ต้องอยู่ที่ยอดเขาหรือเมืองกลาง');return}WB.cur=null;wbAnnounce(ZID)});
 g=dvSec(el,'หลัวเฟิง (เฟส 5)'+(P.lfPlay?' · ท่านกำลังเล่นเป็นหลัวเฟิง':''),'เล่นเป็นบอสได้เฉพาะโหมดทดสอบ · X เปลี่ยนร่าง · Z เรียกยาน · สกิลแรงพิเศษ คูลดาวน์สั้น เกราะทองตลอด เกราะแดงท่าไม้ตาย ระยะไกล');
 for(const n of [10,30,50]){dvBt(g,'บุก '+n+' คน',false,()=>{devClose();state='play';lfEnter(n,false)});dvBt(g,'เป็นหลัวเฟิง สู้ '+(n-1)+' คน',false,()=>{devClose();state='play';lfEnter(n,true)})}
 if(P.lfPlay){for(const k of LFFORM)dvBt(g,LFFN[k],P.lfSet===k,()=>{P.lfForm=k;lfSetForm(P,k)});dvBt(g,LFFN.mount,P.lfSet==='mount',()=>lfRide())}}}
/* skills screen: switching a set obeys the switch cooldown and stun; dev no-cooldown stays free */
function skSetPick(i){if(!P)return false;const fc=!!P.devNoCd;if(!switchSet(P,i,fc)){swNo(P);return false}if(fc)P.swT=0;sfx('pick');applySchoolUi();save();renderSkills();return true}
function skLgPick(k){if(!P)return false;const fc=!!P.devNoCd;const ok=P.lg===k?lgUnequip(P,P.set|0,fc):lgEquip(P,k,fc);if(!ok){swNo(P);return false}if(fc)P.swT=0;sfx('pick');applySchoolUi();save();renderSkills();return true}
/* turning dev mode off ends the boss role and the ancient skill/neigong trials */
function devOffClean(){if(!P)return;if(P.lfPlay)lfPlay(false);P.ancSkK=null;P.ancNgK=null}
function lfBtnPress(id){let r=false;if(state==='play'&&P&&P.lfPlay&&!P.dead)r=id==='lfRideB'?lfRide():lfCycle();lfBtnUpd();return r}
function lfBtnUpd(){if(!LFB)return;const on=!!(P&&P.lfPlay&&!P.dead&&state==='play');if(LFB.on!==on){LFB.on=on;LFB.w.classList.toggle('hide',!on)}if(!on)return;
 const t=P.lfSet==='mount'?'ลงยาน':'เรียกยาน';if(LFB.ride.textContent!==t)LFB.ride.textContent=t}
function lfBtnUpd(){if(!LFB)return;const on=!!(P&&P.lfPlay&&!P.dead&&state==='play');if(LFB.on!==on){LFB.on=on;LFB.w.classList.toggle('hide',!on)}if(!on)return;
 const t=P.lfSet==='mount'?'ลงยาน [Z]':'เรียกยาน [Z]';if(LFB.ride.textContent!==t)LFB.ride.textContent=t;if(LFB.form.textContent!=='เปลี่ยนร่าง [X]')LFB.form.textContent='เปลี่ยนร่าง [X]'}
function hubOpen6(tab){if(state!=='play'&&state!=='menu')return;if(!P)return;if(state==='play'&&P.dead)return;hubFrom6=state;clearInput();$('menu').classList.add('hide');state='hub6';if(tab)hubTab6=tab;dqRoll6();hubRender6();hubEl6.classList.remove('hide');try{hubEl6.scrollTop=0}catch(e){}sfx('pick')}
function hubClose6(){hubEl6.classList.add('hide');if(state!=='hub6')return;if(hubFrom6==='menu'){state='play';openMenu()}else resume()}
function hubLive6(){if(state==='hub6')hubRender6()}
function hb6(p,t,fn,cls,dis){const b=ivE('button',cls||'ivb',t);b.type='button';if(dis)b.disabled=true;b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();fn();hubRender6()});p.append(b);return b}
function hubRender6(){const body=$('hub6Body'),tabs=$('hub6Tabs');if(!body||!P)return;body.innerHTML='';tabs.innerHTML='';
 for(const [k,n] of HUBT6){const b=ivE('button',k===hubTab6?'on':'',n);b.type='button';b.addEventListener('click',e=>{e.preventDefault();hubTab6=k;hubRender6()});tabs.append(b)}
 $('hub6Sub').textContent='ตำลึง '+(S6.silver|0)+' · เกียรติยศ '+(S6.honor|0)+' · สารานุกรม '+codexPct6().all+'%'+(S6.title&&TT6[S6.title]?' · ฉายา '+TT6[S6.title].n:'');
 ({q:hubQ6,t:hubT6,cx:hubCx6,m:hubM6,tw:hubTw6,au:hubAu6}[hubTab6]||hubQ6)(body)}
function hubQ6(body){const q=mqCur6();const box=ivE('div','h6box');box.append(ivE('h3',null,'ภารกิจหลัก '+(S6.q.done?'ครบแล้ว':(S6.q.step+1)+'/8')));
 if(q){box.append(ivE('p','h6t',q.t+' ('+Math.min(S6.q.cnt,q.n)+'/'+q.n+')'),ivE('p','h6d',q.d),ivE('p','h6r','รางวัล: '+rwTxt6(q.rw)))}else box.append(ivE('p','h6d','ทำภารกิจหลักครบทั้ง 8 ขั้นแล้ว'));
 const tr=ivE('label','h6chk');const cb=ivE('input');cb.type='checkbox';cb.checked=S6.trk!==false;cb.addEventListener('change',()=>{S6.trk=!!cb.checked;s6Save()});tr.append(cb,ivE('span',null,' แสดงลูกศรนำทางและแถบภารกิจบนจอ'));box.append(tr);body.append(box);
 dqRoll6();const d=ivE('div','h6box');d.append(ivE('h3',null,'ภารกิจประจำวัน (สุ่มใหม่ทุกวัน)'));
 for(const e of S6.daily.list){const Q=DQP6[e.i];if(!Q)continue;const r=ivE('p','h6t'+(e.done?' ok':''),(e.done?'✓ ':'')+Q.t+' ('+e.c+'/'+Q.n+') · '+rwTxt6(Q.rw));d.append(r)}body.append(d)}
function hubT6(body){const box=ivE('div','h6box');box.append(ivE('h3',null,'ฉายา (สวมได้ทีละ 1 แสดงเหนือศีรษะ)'));
 for(const t in TT6){const T=TT6[t],got=!!S6.ach[t];const r=ivE('div','h6row'+(got?'':' lock'));const l=ivE('div');l.append(ivE('b',null,T.n),ivE('small',null,T.need+' · '+Math.min(achVal6(t),T.v)+'/'+T.v+' · '+T.bt));r.append(l);
  if(got)hb6(r,S6.title===t?'ถอดออก':'สวม',()=>wearTitle6(S6.title===t?null:t),S6.title===t?'ivb on':'ivb');r.append();box.append(r)}
 body.append(box);const st=ivE('div','h6box');st.append(ivE('h3',null,'สถิติ'));const S=S6.st;
 st.append(ivE('p','h6d','ปัดสมบูรณ์ '+(S.pp|0)+' · หลบพริบตา '+(S.pd|0)+' · ทำให้บอสทรุด '+(S.stgBreak|0)+' · สืบข่าว '+(S.spy|0)+' · ล้มคู่ต่อสู้ '+(S.kill|0)+' · เก็บวัตถุดิบ '+(S.gather|0)+' · ผลิต '+(S.craft|0)));
 st.append(ivE('p','h6d','เกมนี้ไม่มีตัวนับคอมโบและไม่บังคับลำดับท่า ออกท่าใดก่อนก็ได้ตามจังหวะของคุณ'));body.append(st)}
function hubCx6(body){const c=codexPct6();const box=ivE('div','h6box');box.append(ivE('h3',null,'สารานุกรมยุทธภพ '+c.all+'%'));
 const bar=ivE('div','h6bar');const fi=ivE('i');fi.style.width=c.all+'%';bar.append(fi);box.append(bar);
 const rows=[['z','แผนที่',Object.keys(ZONES).map(z=>[z,ZONES[z].n,!!S6.codex.z[z]])],['sc','สำนัก',SCKEYS.map(k=>[k,SCH[k].n,!!S6.codex.sc[k]])],...((typeof lgHidden72==='function'&&lgHidden72())?[]:[['lg','ยอดฝีมือในตำนาน',Object.keys(LGSH).map(k=>[k,LGSH[k],!!S6.codex.lg[k]])]]),/* [Claude 7.2] hidden row */
  ['boss','บอส',Object.keys(CXB6).map(k=>[k,CXB6[k],!!S6.codex.boss[k]])],['mount','พาหนะ',Object.keys(MNT6).map(k=>[k,MNT6[k].n,!!S6.own.mount[k]])],['pet','สัตว์เลี้ยง',Object.keys(PET6).map(k=>[k,PET6[k].n,!!S6.own.pet[k]])]];
 for(const [k,n,list] of rows){const b=c.by[k];const r=ivE('div','h6cx');r.append(ivE('b',null,n+' '+b.g+'/'+b.t));const w=ivE('div','h6tags');for(const [,nm,on] of list)w.append(ivE('span',on?'on':'',on?nm:'???'));r.append(w);box.append(r)}
 body.append(box)}
function hubM6(body){const m=ivE('div','h6box');m.append(ivE('h3',null,'พาหนะ (ขี่เองเมื่อพ้นการต่อสู้ 2 วิ · ลงเองเมื่อโจมตีหรือโดนตี)'));
 for(const k in MNT6){const D=MNT6[k],own=!!S6.own.mount[k];const r=ivE('div','h6row'+(own?'':' lock'));const l=ivE('div');l.append(ivE('b',null,D.n+' · เร็วขึ้น '+Math.round(D.spd*100)+'%'+(D.water?' · ข้ามน้ำตื้น':'')),ivE('small',null,(own?'มีแล้ว':'ได้จาก: '+D.how)));r.append(l);
  if(own)hb6(r,S6.mount===k?'ขี่อยู่':'เลือกขี่',()=>useMount6(S6.mount===k?null:k),S6.mount===k?'ivb on':'ivb');else if(D.cost)hb6(r,'แลก',()=>buy6('mount',k));m.append(r)}
 for(const k in MNTP6){const r=ivE('div','h6row lock prem');const l=ivE('div');l.append(ivE('b',null,MNTP6[k].n),ivE('small',null,'เร็วๆ นี้ / ร้านค้าตำนาน'));r.append(l);hb6(r,'ยังไม่เปิด',()=>{},'ivb',true);m.append(r)}
 body.append(m);const p=ivE('div','h6box');p.append(ivE('h3',null,'สัตว์เลี้ยง (เดินตามและช่วยเหลือ)'));
 for(const k in PET6){const D=PET6[k],own=!!S6.own.pet[k];const r=ivE('div','h6row'+(own?'':' lock'));const l=ivE('div');l.append(ivE('b',null,D.n),ivE('small',null,D.b+' · '+(own?'มีแล้ว':'ได้จาก: '+D.how)));r.append(l);
  if(own)hb6(r,S6.pet===k?'พาอยู่':'พาไปด้วย',()=>usePet6(S6.pet===k?null:k),S6.pet===k?'ivb on':'ivb');else if(D.cost)hb6(r,'แลก',()=>buy6('pet',k));p.append(r)}
 for(const k in PETP6){const r=ivE('div','h6row lock prem');const l=ivE('div');l.append(ivE('b',null,PETP6[k].n),ivE('small',null,'เร็วๆ นี้ / ร้านค้าตำนาน'));r.append(l);hb6(r,'ยังไม่เปิด',()=>{},'ivb',true);p.append(r)}
 body.append(p);const t=ivE('div','h6box');t.append(ivE('h3',null,'เปลี่ยนชุด (แค่หน้าตา ไม่เปลี่ยนวิชาหรือพลัง)'));const g=ivE('div','h6tags');
 hb6(g,'ชุดสำนักตัวเอง',()=>setTmog6(null),!S6.tmog?'ivb on':'ivb');for(const k of SCKEYS){const open=!!S6.tmOpen[k]||(typeof devOn==='function'&&devOn());hb6(g,SCH[k].n+(open?'':' (ยังไม่ปลด)'),()=>setTmog6(k),S6.tmog===k?'ivb on':'ivb',!open)}
 t.append(g,ivE('p','h6d','ชุดของสำนักไหนจะปลดเมื่อคุณเคยเลือกเล่นสำนักนั้น'));body.append(t)}
function hubTw6(body){const w=ivE('div','h6box');w.append(ivE('h3',null,'หอคอยไร้สิ้นสุด · สถิติดีที่สุด ชั้น '+(S6.tw.best|0)),ivE('p','h6d','ศัตรูเก่งขึ้นทุกชั้น ทุก 5 ชั้นมีผู้เฝ้าหอ จบชั้นแล้วเลือกคัมภีร์ 1 ใน 3 (ควบคุม จังหวะ พิษและปราณ) ชั้น 10 ได้กระบี่เหล็กเหาะ'));
 hb6(w,'เข้าหอคอย',()=>{const ok=twEnter6();if(ok){hubEl6.classList.add('hide');state='play';resume()}},'ivb go');body.append(w);
 const a=ivE('div','h6box');a.append(ivE('h3',null,'รหัสบิลด์และลานประลองเงา'),ivE('p','h6d','คัดลอกรหัสบิลด์ของคุณไปให้เพื่อน หรือวางรหัสของคนอื่นเพื่อประลองกับร่างเงาของเขา (ตอนนี้เป็นโหมดเล่นในเครื่อง ระบบออนไลน์จะตามมาในเฟส 7)'));
 const my=ivE('textarea','h6code');my.readOnly=true;my.value=buildCode6(P);a.append(my);
 hb6(a,'คัดลอกรหัสของฉัน',()=>{try{my.select();if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(my.value);else document.execCommand('copy');toast('คัดลอกรหัสบิลด์แล้ว','')}catch(e){toast('คัดลอกเองได้จากช่องด้านบน','')}});
 const inp=ivE('textarea','h6code');inp.placeholder='วางรหัส YTP6-... ที่นี่';a.append(inp);
 hb6(a,'ประลองกับรหัสนี้',()=>{const ok=arenaEnter6(inp.value);if(ok){hubEl6.classList.add('hide');state='play';resume()}},'ivb go');
 hb6(a,'ประลองกับร่างเงาของตัวเอง',()=>{const ok=arenaEnter6(buildCode6(P));if(ok){hubEl6.classList.add('hide');state='play';resume()}});
 const A=S6.arena;a.append(ivE('p','h6t','คะแนนประลอง '+A.rt+' · ชนะ '+A.w+' · แพ้ '+A.l));
 const tb=ivE('table','ivTbl');const hd=ivE('tr');hd.append(ivE('th',null,'อันดับ'),ivE('th',null,'จอมยุทธ'),ivE('th',null,'คะแนน'));tb.append(hd);
 for(const x of arenaBoard6()){const tr=ivE('tr',x.me?'me':'');tr.append(ivE('td',null,String(x.i)),ivE('td',null,x.n+(x.me?' (คุณ)':'')),ivE('td',null,String(x.rt)));tb.append(tr)}a.append(tb,ivE('p','h6d','ตารางอันดับนี้จำลองในเครื่อง ยังไม่ใช่ผู้เล่นจริง'));
 for(const h of A.hist.slice(0,5))a.append(ivE('p','h6d',(h.win?'ชนะ ':'แพ้ ')+'เงาของ '+h.n+' ('+(SCH[h.sc]?SCH[h.sc].n:'')+' เลเวล '+h.L+') '+(h.d>=0?'+':'')+h.d));body.append(a)}
function hubAu6(body){const box=ivE('div','h6box');box.append(ivE('h3',null,'เสียงเพลงและเอฟเฟกต์'));
 const sl=(lab,kind,v)=>{const r=ivE('label','h6sl');const i=ivE('input');i.type='range';i.min='0';i.max='100';i.value=String(Math.round(v*100));const o=ivE('span',null,i.value+'%');
  i.addEventListener('input',()=>{setVol6(kind,(+i.value)/100);o.textContent=i.value+'%'});r.append(ivE('b',null,lab),i,o);box.append(r)};
 sl('เพลงประกอบ (กู่เจิง ขลุ่ย กลอง)','bgm',S6.bgm);sl('เสียงเอฟเฟกต์','sfx',S6.sfx);
 hb6(box,muted?'เปิดเสียงทั้งหมด':'ปิดเสียงทั้งหมด',()=>setMute6(!muted),muted?'ivb on':'ivb');
 box.append(ivE('p','h6d','เพลงเปลี่ยนเองตามสถานการณ์: เมืองกลางวัน · กลางคืนหรือลอบสืบข่าว · ต่อสู้ ดันเจี้ยน หอคอย · บอสโลก ศึกใหญ่ และหลัวเฟิง'),ivE('p','h6d','ตอนนี้: '+({city:'เมืองกลางวัน',night:'กลางคืน',battle:'ต่อสู้',boss:'บอส'}[bgmMode6()]||'')));body.append(box)}
function qtTick6(dt){QT6.t-=dt;if(QT6.t>0)return;QT6.t=.5;let s='';const q=mqCur6();
 if(S6.trk!==false&&P&&!P.dead){if(TW6.on)s='หอคอยชั้น '+TW6.floor+' · สถิติ '+(S6.tw.best|0);else if(SA6.on)s='ลานประลองเงา · '+(SA6.b?'เงาของ '+SA6.b.n:'');else if(q)s='ภารกิจ '+(S6.q.step+1)+'/8: '+q.t+' ('+Math.min(S6.q.cnt,q.n)+'/'+q.n+')';
  else{const e=S6.daily.list.find(e=>!e.done);if(e&&DQP6[e.i])s='ประจำวัน: '+DQP6[e.i].t+' ('+e.c+'/'+DQP6[e.i].n+')'}}
 if(s!==QT6.s){QT6.s=s;qtEl6.textContent=s;qtEl6.classList.toggle('on',!!s)}
 let bb=null,bd=760;for(const f of fighters){if(!isBoss6(f)||f.dead)continue;const d=Math.hypot(f.x-P.x,f.y-P.y);if(d<bd){bd=d;bb=f}}
 if(bb){stgInit6(bb);stgEl6.classList.add('on');stgEl6.classList.toggle('down',bb.stgT6>0);$('stg6n').textContent=bb.stgT6>0?'ทรุด! ดาเมจ ×1.5':'แถบสมาธิ · '+bb.name;$('stg6f').style.width=Math.round((bb.stgT6>0?bb.stgT6/STG6.down:bb.stg6/STG6.max)*100)+'%'}else stgEl6.classList.remove('on')}
/* schools page: badge per set, synergy, reach and attack speed */
{const _rs=renderSkills;renderSkills=function(){_rs();try{const el=$('skl');if(!el||!P||!el.querySelector)return;const sets=el.querySelector('.sets');
 if(sets&&sets.children){const S=sc(P);Array.from(sets.children).forEach((b,i)=>{const V=S.sets[i];if(!V)return;b.prepend(attrBadge6(V.attr||'taiji'))})}
 const L=attrLine6(P),R=reachTxt6(P);const box=document.createElement('div');box.className='prn at6';const h=document.createElement('b');h.append(attrBadge6(L.at),document.createTextNode(' '+setOf(P).n));
 const d1=document.createElement('div');d1.textContent='ธาตุวิชาเข้ากับปราณ'+NG[L.ng].n+' ดาเมจ +'+L.p+'% (แยกจากโบนัสข่มธาตุ +8%) · ไม่มีท่าไหนถูกล็อก';
 const d2=document.createElement('div');d2.className=L.sy?'syn on':'syn';d2.textContent=L.sy?'ประสานธาตุทำงาน: '+SYN6[L.sy]:'ยังไม่ประสานธาตุ: ใช้ปราณในธาตุเดียวกับวิชา (หยาง หยิน หรือไท่เก๊ก) เพื่อรับโบนัสพิเศษ';
 const d3=document.createElement('div');d3.textContent=R.txt;box.append(h,d1,d2,d3);T72(box,'setsum');const pr=el.querySelector('.prn');if(pr&&pr.after)pr.after(box);else el.append(box)}catch(e){}}}

/* ==== [Claude 8.7] BEGIN 08f-merge (code that lived in 08f up to v8.6.16; installed by 08f in the old order) ==== */
/* [F5] แท็บแลกอุปกรณ์ช่างตีเหล็ก · was 08f lines 452–513 */
function m87_exchGear(K) {
 'use strict';
 var fragNow = K.fragNow, honorNow = K.honorNow, isOn = K.isOn, payFrag86 = K.payFrag86, payHonor86 = K.payHonor86, paySilver86 = K.paySilver86, silverNow = K.silverNow;
 function exchangeGear86(offerId, setKey) {
 if (!isOn() || typeof P !== 'object' || !P || typeof GEAR !== 'object' || !GEAR) return { ok: false, msg: 'ระบบอุปกรณ์ไม่พร้อม' };
 var off = null;
 for (var i = 0; i < K.EXCH_GEAR86.length; i++) if (K.EXCH_GEAR86[i].id === offerId) { off = K.EXCH_GEAR86[i]; break; }
 if (!off) return { ok: false, msg: 'ไม่พบรายการแลก' };
 var bagCap = (typeof GBAG === 'number') ? GBAG : 40;
 if (GEAR.bag.length >= bagCap) {
 if (typeof toast === 'function') toast('กระเป๋าเต็ม', 'กรุณาแยกชิ้นส่วนหรือทิ้งอุปกรณ์บางชิ้นก่อนแลก');
 if (typeof sfx === 'function') sfx('no');
 return { ok: false, error: 'BAG_FULL', msg: 'กระเป๋าเต็ม' };
 }
 var devFree = (typeof devOn === 'function' && devOn() && P.devNoCd);
 if (!devFree) {
 if (silverNow() < off.silver) {
 if (typeof toast === 'function') toast('ตำลึงไม่พอ', 'ต้องใช้ ' + off.silver + ' ตำลึง');
 if (typeof sfx === 'function') sfx('no');
 return { ok: false, error: 'NO_SILVER', msg: 'ตำลึงไม่พอ' };
 }
 if (honorNow() < off.honor) {
 if (typeof toast === 'function') toast('เกียรติยศไม่พอ', 'ต้องใช้ ' + off.honor + ' เกียรติยศ (หาได้จากศึกกิลด์/ล่าค่าหัว/ขบวนสินค้า/ประลองเงา)');
 if (typeof sfx === 'function') sfx('no');
 return { ok: false, error: 'NO_HONOR', msg: 'เกียรติยศไม่พอ' };
 }
 if (off.frag > 0 && fragNow() < off.frag) {
 if (typeof toast === 'function') toast('เศษคัมภีร์ไม่พอ', 'ต้องใช้เศษคัมภีร์ ' + off.frag + ' ชิ้น');
 if (typeof sfx === 'function') sfx('no');
 return { ok: false, error: 'NO_FRAG', msg: 'เศษคัมภีร์ไม่พอ' };
 }
 if (off.silver > 0) paySilver86(off.silver);
 if (off.honor > 0) payHonor86(off.honor);
 if (off.frag > 0) payFrag86(off.frag);
 }
 var it = null;
 var ownW = (P.sc && typeof SCH === 'object' && SCH[P.sc]) ? SCH[P.sc].sets.map(function (v) { return v.wep || 'fist'; }) : ['sword'];
 if (off.kind === 'set' && typeof mkSetItem === 'function' && typeof EQ71D === 'object' && EQ71D) {
 var sk = (setKey && EQ71D.sets[setKey]) ? setKey : K.exchSetPick86;
 if (Math.random() < 0.28) it = mkSetItem(sk, 'w', off.r, pick(ownW), Math.max(4, P.L || 4));
 else it = mkSetItem(sk, pick(EQ71D.armor), off.r, null, Math.max(4, P.L || 4));
 } else if (typeof mkItem === 'function') {
 if (off.slot === 'w') it = mkItem('w', off.r, pick(ownW), Math.max(4, P.L || 4));
 else {
 var aPool = ['neck'].concat(typeof ARMS !== 'undefined' ? ARMS : ['body']);
 var sl = pick(aPool);
 it = mkItem(sl, off.r, sl === 'neck' ? null : pick(['heavy', 'light', 'scholar']), Math.max(4, P.L || 4));
 }
 }
 if (!it || typeof gGive !== 'function' || !gGive(it, true)) return { ok: false, msg: 'สร้างอุปกรณ์ไม่สำเร็จ' };
 var nm = (typeof itemName === 'function') ? itemName(it) : off.n;
 if (typeof toast === 'function') toast('แลกอุปกรณ์สำเร็จ!', nm + ' อยู่ในกระเป๋า (ปุ่ม C)');
 if (typeof sfx === 'function') sfx(off.r >= 3 ? 'perfect' : 'pick');
 return { ok: true, item: it, name: nm };
 }
 K.export({ exchangeGear86: exchangeGear86 });
 return function () {
 /* Blacksmith Honor + Silver Equipment & Martial Set Exchange (`แลกอุปกรณ์`) */
 K.EXCH_GEAR86 = [
 { id: 'blue_w', n: 'อาวุธปราณบริสุทธิ์ (สีฟ้า)', kind: 'item', slot: 'w', r: 2, silver: 450, honor: 30, frag: 0, desc: 'สุ่มอาวุธตรงสายสำนักท่าน ระดับสีฟ้า (เลเวล 4+)' },
 { id: 'blue_a', n: 'เกราะ/สร้อยปราณบริสุทธิ์ (สีฟ้า)', kind: 'item', slot: 'armor', r: 2, silver: 450, honor: 30, frag: 0, desc: 'สุ่มเกราะหรือสร้อย ระดับสีฟ้า (เลเวล 4+)' },
 { id: 'purp_w', n: 'อาวุธหยกยอดยุทธ (สีม่วง)', kind: 'item', slot: 'w', r: 3, silver: 1200, honor: 90, frag: 0, desc: 'สุ่มอาวุธตรงสายสำนักท่าน ระดับสีม่วง (เลเวล 7+)' },
 { id: 'purp_a', n: 'เกราะ/สร้อยหยกยอดยุทธ (สีม่วง)', kind: 'item', slot: 'armor', r: 3, silver: 1200, honor: 90, frag: 0, desc: 'สุ่มเกราะหรือสร้อย ระดับสีม่วง (เลเวล 7+)' },
 { id: 'set_t3', n: 'ชิ้นส่วนชุดเซ็ตยุทธภัณฑ์ ระดับ T3 (สีฟ้า)', kind: 'set', r: 2, silver: 1500, honor: 120, frag: 0, desc: 'เลือกเซ็ตได้ · สุ่ม 1 ชิ้น (เกราะ/สร้อย/อาวุธ) ระดับ T3' },
 { id: 'set_t4', n: 'ชิ้นส่วนชุดเซ็ตยุทธภัณฑ์ ระดับ T4 (สีม่วง)', kind: 'set', r: 3, silver: 2800, honor: 240, frag: 1, desc: 'เลือกเซ็ตได้ · สุ่ม 1 ชิ้น (เกราะ/สร้อย/อาวุธ) ระดับ T4' }
 ];
 K.exchSetPick86 = 'obsidian';
 };
}

/* หน้าต่างคุย NPC #npc86Dlg (โรงเตี๊ยม ช่าง ตลาดมืด ทะเบียน ผู้คุม ขุนนาง เจ้าสำนักปราณ/วิชา) · was 08f lines 3617–4326 */
function m87_npcDialog(K) {
 'use strict';
 var byId = K.byId, el = K.el, fragNow = K.fragNow, hasDom = K.hasDom, honorNow = K.honorNow, isOn = K.isOn, isWarNow = K.isWarNow, mmss = K.mmss, silverNow = K.silverNow, zn = K.zn;
 var exchangeGear86 = K.lazy('exchangeGear86'), ngMeta86 = K.lazy('ngMeta86'), sectFullName86 = K.lazy('sectFullName86'), sectShortName86 = K.lazy('sectShortName86');
 var claimSectNeigongTier86 = K.lazy('claimSectNeigongTier86'), getCultRec86 = K.lazy('getCultRec86'), sectSetMeta86 = K.lazy('sectSetMeta86'), sectSkillName86 = K.lazy('sectSkillName86');
 var claimSectSkillSet86 = K.lazy('claimSectSkillSet86'), restAtWayInn86 = K.lazy('restAtWayInn86'), unlockSectNeigongCap86 = K.lazy('unlockSectNeigongCap86'), unlockSectSkillCap86 = K.lazy('unlockSectSkillCap86');
 var injectStyles = K.lazy('injectStyles'), renderActExitBody86 = K.lazy('renderActExitBody86');
 var npcEl, sectNgSub, sectSkSub, sectSkGroup, forgeUseCharm, NPC_META, _res86, _du86;
 function ensureNpcEl() {
 if (!hasDom()) return null;
 if (npcEl) return npcEl;
 injectStyles();
 npcEl = document.createElement('div');
 npcEl.id = 'npc86Dlg';
 npcEl.className = 'hide';
 npcEl.addEventListener('click', function (e) { if (e.target === npcEl) closeNpcDialog(); });
 if (document.body) document.body.appendChild(npcEl);
 return npcEl;
 }
 function mkBtn(parent, text, fn, cls, dis) {
 var b = el('button', cls || 'ivb', text);
 b.type = 'button';
 if (dis) b.disabled = true;
 b.addEventListener('click', function (e) {
 e.preventDefault(); e.stopPropagation();
 if (b.disabled) return;
 fn();
 if (K.curNpc) renderNpcDialog();
 });
 parent.appendChild(b);
 return b;
 }
 function openNpcDialog(role, obj, customName) {
 if (!isOn() || !P || P.dead) return false;
 if (typeof state === 'string' && state !== 'play' && state !== 'dev' && state !== 'hub6' && state !== 'npcdlg') return false;
 ensureNpcEl();
 if (typeof clearInput === 'function') clearInput();
 var mEl = byId('menu'); if (mEl && mEl.classList) mEl.classList.add('hide');
 var hEl = byId('hub6'); if (hEl && hEl.classList) hEl.classList.add('hide');
 var dEl = byId('dev'); if (dEl && dEl.classList) dEl.classList.add('hide');
 if (typeof JIANGHU66 === 'object' && JIANGHU66 && JIANGHU66.state) {
 JIANGHU66.state.at = (role === 'inn' || role === 'smith' || role === 'bm') ? role : null;
 }
 K.curNpc = { role: role, obj: obj || null, name: customName || (NPC_META[role] ? NPC_META[role].title : 'NPC') };
 state = 'npcdlg';
 renderNpcDialog();
 if (npcEl) { npcEl.classList.remove('hide'); try { npcEl.scrollTop = 0; } catch (e) {} }
 if (typeof sfx === 'function') sfx('pick');
 return true;
 }
 function hideNpcDomOnly() {
 K.curNpc = null;
 if (typeof JIANGHU66 === 'object' && JIANGHU66 && JIANGHU66.state) JIANGHU66.state.at = null;
 if (npcEl && npcEl.classList) npcEl.classList.add('hide');
 }
 function closeNpcDialog() {
 var wasOpen = (typeof state === 'string' && state === 'npcdlg');
 hideNpcDomOnly();
 if (wasOpen) {
 if (typeof resume === 'function') resume();
 else state = 'play';
 }
 }
 function renderInnBody(wrap) {
 var JH = (typeof JIANGHU66 === 'object' && JIANGHU66) ? JIANGHU66 : null;
 var jst = JH ? JH.state : {};
 var dev = (typeof devOn === 'function' && devOn());

 var s1 = el('div', 'n86-sec');
 s1.appendChild(el('h3', null, '🍶 เครื่องดื่มและพักฟื้น'));
 if (jst.innBuffT > 0) {
 s1.appendChild(el('p', 'hi', 'บัฟกำลังทำงาน: ' + (jst.innBuffType === 'wine' ? 'สุรานารีแดง ดาเมจ +8%' : 'ชาเมฆาหยก ตัวเบาฟื้น +30%') + ' · เหลือ ' + mmss(jst.innBuffT)));
 }
 if (typeof FORGE84 === 'object' && FORGE84 && FORGE84.innBuffLeft && FORGE84.innBuffLeft() > 0) {
 s1.appendChild(el('p', 'hi', 'บัฟสุราจอมยุทธเมฆา: ATK +10% · HP +10% · เหลือ ' + Math.ceil(FORGE84.innBuffLeft() / 60) + ' นาที'));
 }
 var rows = [
 { n: 'ชาเมฆาหยก', d: 'ฟื้นเลือด-ปราณเต็ม 100% + ตัวเบาฟื้นเร็ว +30% (10 นาที)', price: '120 ตำลึง', fn: function () { if (JH) { var r = JH.buyInnDrink('tea'); if (r && typeof toast === 'function') toast(r.ok ? 'โรงเตี๊ยม' : 'ทำไม่ได้', r.msg); } } },
 { n: 'สุรานารีแดง', d: 'ฟื้นเลือด-ปราณเต็ม 100% + พลังโจมตี +8% (10 นาที)', price: '180 ตำลึง', fn: function () { if (JH) { var r = JH.buyInnDrink('wine'); if (r && typeof toast === 'function') toast(r.ok ? 'โรงเตี๊ยม' : 'ทำไม่ได้', r.msg); } } },
 { n: 'สุราจอมยุทธเมฆา (ชั้นยอด)', d: 'ฟื้นเต็ม 100% + โจมตี +10% และพลังชีวิตสูงสุด +10% (30 นาที)', price: '200 ตำลึง', fn: function () { if (typeof FORGE84 === 'object' && FORGE84) FORGE84.drinkInnWarWine(); }, hi: true }
 ];
 rows.forEach(function (it) {
 var r = el('div', 'n86-row');
 var l = el('div'); l.appendChild(el('b', null, it.n)); l.appendChild(el('small', null, it.d));
 r.appendChild(l);
 mkBtn(r, it.price, it.fn, it.hi ? 'ivb go' : 'ivb');
 s1.appendChild(r);
 });
 wrap.appendChild(s1);

 var s2 = el('div', 'n86-sec');
 s2.appendChild(el('h3', null, '👂 ข่าวลือยุทธภพ'));
 if (jst.rumor && (jst.spyBonusT > 0 || /ตู๋กูจิว/.test(jst.rumor))) {
 s2.appendChild(el('p', 'hi', 'ข่าวล่าสุด: ' + jst.rumor + (jst.spyBonusT > 0 ? ' (เหลือ ' + mmss(jst.spyBonusT) + ')' : '')));
 } else {
 s2.appendChild(el('p', null, 'ซื้อข่าวลือเพื่อสืบร่องรอยเทพกระบี่ตู๋กูจิว หรือชี้เป้าสำนักที่เวรยามหละหลวม (เศษคัมภีร์ ×2)'));
 }
 var rb = el('div', 'n86-btns');
 mkBtn(rb, 'ซื้อข่าวลือ (150 ตำลึง)', function () {
 if (JH) { var r = JH.buyInnRumor(); if (r && typeof toast === 'function') toast(r.ok ? 'ข่าวลือโรงเตี๊ยม' : 'ทำไม่ได้', r.msg); }
 }, 'ivb');
 s2.appendChild(rb);
 wrap.appendChild(s2);

 var s3 = el('div', 'n86-sec');
 var c = jst.caravan;
 var isEvil = (typeof FACT === 'object' && P && FACT[P.sc] === 'evil');
 s3.appendChild(el('h3', null, '🚚 งานขบวนสินค้า (' + (isEvil ? 'ฝ่ายอธรรม: ปล้นขบวน' : 'ฝ่ายธรรมะ: คุ้มกันเกวียน') + ')'));
 if (c) {
 s3.appendChild(el('p', 'hi', (c.mode === 'raid' ? 'กำลังปล้นขบวนที่ ' : 'กำลังคุ้มกันเกวียนไป ') + zn(c.to) + ' · เหลือเวลา ' + mmss(c.t) + (c.mhp ? ' · เกวียน ' + Math.max(0, Math.round(c.hp / c.mhp * 100)) + '%' : '')));
 var bc = el('div', 'n86-btns');
 mkBtn(bc, 'ยกเลิกงานขบวนสินค้า', function () { if (JH) JH.endCaravan(false, 'ท่านยกเลิกงานเอง'); }, 'ivb del');
 s3.appendChild(bc);
 } else {
 var mode = isEvil ? 'raid' : 'escort';
 s3.appendChild(el('p', null, isEvil ? 'ไปเมืองปลายทาง ทำลายเกวียนที่มีผู้คุ้มกัน 3 คน · รางวัล 550 ตำลึง + 45 เกียรติยศ' : 'พาเกวียนเดินทางผ่านประตูไปยังเมืองปลายทาง · รางวัล 500 ตำลึง + 45 เกียรติยศ'));
 var bc2 = el('div', 'n86-btns');
 var TRADE = ['city_center', 'city_east', 'city_west'];
 var inTrade = TRADE.indexOf(typeof ZID === 'string' ? ZID : '') >= 0;
 TRADE.forEach(function (cid) {
 if (cid === ZID) return;
 mkBtn(bc2, (isEvil ? 'รับงานปล้นที่ ' : 'คุ้มกันไป ') + zn(cid), function () {
 if (JH) {
 var r = JH.startCaravan(mode, cid);
 if (r && r.ok) closeNpcDialog();
 else if (r && typeof toast === 'function') toast('รับงานไม่ได้', r.msg);
 }
 }, 'ivb go', !inTrade && !dev);
 });
 s3.appendChild(bc2);
 }
 wrap.appendChild(s3);
 }
 function renderSmithBody(wrap) {
 var tabs = el('div', 'n86-subtabs');
 var b1 = el('button', K.smithSub === 'forge' ? 'on' : '', '⚒ ตีบวก (+1..+15)'); b1.type = 'button';
 var bEx = el('button', K.smithSub === 'exch' ? 'on' : '', '🎁 แลกอุปกรณ์'); bEx.type = 'button';
 var b2 = el('button', K.smithSub === 'train' ? 'on' : '', '🗡 อาวุธฝึกหัด'); b2.type = 'button';
 b1.addEventListener('click', function () { K.smithSub = 'forge'; renderNpcDialog(); });
 bEx.addEventListener('click', function () { K.smithSub = 'exch'; renderNpcDialog(); });
 b2.addEventListener('click', function () { K.smithSub = 'train'; renderNpcDialog(); });
 tabs.append(b1, bEx, b2);
 wrap.appendChild(tabs);

 if (K.smithSub === 'forge') {
 var s1 = el('div', 'n86-sec');
 var st = (typeof PK84 === 'object' && PK84 && PK84.state) ? PK84.state : {};
 s1.appendChild(el('h3', null, 'ตีบวกอุปกรณ์ที่สวมใส่ (มีการันตี Pity · ไม่แตกหาย)'));
 s1.appendChild(el('p', 'hi', 'ยันต์กันแตกคงเหลือ: ' + (st.protectCharms | 0) + ' ชิ้น (กันลดขั้นเมื่อตีบวก +10 ขึ้นไป)'));
 var topBtns = el('div', 'n86-btns');
 mkBtn(topBtns, 'ใช้ยันต์กันแตก (+10+): ' + (forgeUseCharm ? 'เปิด' : 'ปิด'), function () { forgeUseCharm = !forgeUseCharm; }, forgeUseCharm ? 'ivb on' : 'ivb');
 mkBtn(topBtns, 'ซื้อยันต์กันแตก (450 ตำลึง)', function () { if (typeof FORGE84 === 'object' && FORGE84) FORGE84.buyProtectCharm(1); }, 'ivb');
 mkBtn(topBtns, 'ไปหน้าผลิต/หลอมของ (C)', function () { closeNpcDialog(); if (typeof ivTab !== 'undefined') ivTab = 'craft'; if (typeof invOpen === 'function') invOpen(); }, 'ivb');
 s1.appendChild(topBtns);

 if (typeof GEAR === 'object' && GEAR && GEAR.eq && typeof FORGE84 === 'object' && FORGE84) {
 var slots = (typeof GSLOT !== 'undefined') ? GSLOT : Object.keys(GEAR.eq);
 var slNames = (typeof GSLN !== 'undefined') ? GSLN : {};
 var anyItem = false;
 slots.forEach(function (s) {
 var it = GEAR.eq[s];
 if (!it) return;
 anyItem = true;
 var lv = FORGE84.enhLevelOf(it);
 var rec = (st.enh && st.enh[it.id]) ? st.enh[it.id] : { lv: lv, pity: it.pity || 0 };
 var cfg = FORGE84.forgeCostOf(lv);
 var row = el('div', 'n86-row');
 var left = el('div');
 left.appendChild(el('b', null, (slNames[s] || s) + ': ' + (typeof itemName === 'function' ? itemName(it) : s)));
 left.appendChild(el('small', null, lv >= 15 ? 'ถึงขั้นสูงสุด +15 แล้ว!' : ('โอกาส ' + Math.round(cfg.rate * 100) + '% · ใช้ ' + cfg.silver + ' ตำลึง · การันตี Pity ' + (rec.pity | 0) + '/' + cfg.pityReq)));
 row.appendChild(left);
 if (lv < 15) mkBtn(row, 'ตีบวก → +' + (lv + 1), function () { FORGE84.enhanceSlot(s, forgeUseCharm); }, 'ivb go');
 s1.appendChild(row);
 });
 if (!anyItem) s1.appendChild(el('p', null, 'ยังไม่ได้สวมใส่อุปกรณ์ เปิดหน้าสถานะ (C) เพื่อสวมใส่ก่อน'));
 }
 wrap.appendChild(s1);
 } else if (K.smithSub === 'exch') {
 var sEx = el('div', 'n86-sec');
 sEx.appendChild(el('h3', null, '🎁 แลกอุปกรณ์และชุดเซ็ตยุทธภัณฑ์ด้วยเกียรติยศ + ตำลึง'));
 sEx.appendChild(el('p', null, 'อุปกรณ์สวมใส่จะไม่ดรอปจากการตีกันทั่วไป · หาได้จากลงดันเจี้ยน ท้าทายบอสโลก/หอคอย/รอยแยก ผลิตเอง (C) หรือแลกได้ที่นี่'));
 if (typeof EQ71D === 'object' && EQ71D && EQ71D.order) {
 var setBar = el('div', 'n86-btns');
 EQ71D.order.forEach(function (sk) {
 var sd = EQ71D.sets[sk];
 if (!sd) return;
 mkBtn(setBar, 'เซ็ต: ' + sd.n, function () { K.exchSetPick86 = sk; }, K.exchSetPick86 === sk ? 'ivb on' : 'ivb');
 });
 sEx.appendChild(setBar);
 }
 var devFreeEx = (typeof devOn === 'function' && devOn() && P && P.devNoCd);
 K.EXCH_GEAR86.forEach(function (off) {
 var row = el('div', 'n86-row');
 var left = el('div');
 left.appendChild(el('b', null, off.n));
 left.appendChild(el('small', null, off.desc + ' · ใช้ ' + off.silver + ' ตำลึง + ' + off.honor + ' เกียรติยศ' + (off.frag ? (' + เศษคัมภีร์ ' + off.frag) : '')));
 row.appendChild(left);
 var cant = !devFreeEx && (silverNow() < off.silver || honorNow() < off.honor || (off.frag > 0 && fragNow() < off.frag));
 mkBtn(row, 'แลกเลย', function () { exchangeGear86(off.id, K.exchSetPick86); }, 'ivb go', cant);
 sEx.appendChild(row);
 });
 wrap.appendChild(sEx);
 } else {
 var s2 = el('div', 'n86-sec');
 s2.appendChild(el('h3', null, 'คลังอาวุธฝึกหัด'));
 var shopWrap = el('div');
 shopWrap.addEventListener('click', function () { setTimeout(function () { if (K.curNpc && K.curNpc.role === 'smith') renderNpcDialog(); }, 0); }, true);
 if (typeof WEAPON67 === 'object' && WEAPON67 && WEAPON67.renderShop) WEAPON67.renderShop(shopWrap, true);
 else shopWrap.appendChild(el('p', null, 'ระบบอาวุธฝึกหัดยังไม่โหลด'));
 s2.appendChild(shopWrap);
 wrap.appendChild(s2);
 }
 }
 function renderBlackMarketBody(wrap) {
 var JH = (typeof JIANGHU66 === 'object' && JIANGHU66) ? JIANGHU66 : null;
 var open = JH ? JH.isBlackMarketOpen() : false;
 var s = el('div', 'n86-sec');
 s.appendChild(el('h3', null, '🌙 สินค้าตลาดมืด' + (open ? ' (เปิดขายอยู่)' : ' (เปิดเฉพาะกลางคืน)')));
 if (!open) s.appendChild(el('p', null, 'ตอนนี้เป็นเวลากลางวัน พ่อค้าตลาดมืดยังไม่วางของขาย กลับมาใหม่อีกครั้งในยามค่ำคืน'));
 var items = JH ? JH.blackMarketItems : [];
 items.forEach(function (it) {
 var row = el('div', 'n86-row');
 var l = el('div'); l.appendChild(el('b', null, it.n)); l.appendChild(el('small', null, 'ของหายากจากตลาดมืด'));
 row.appendChild(l);
 mkBtn(row, it.price + ' ตำลึง', function () {
 if (JH) { var r = JH.buyBlackMarket(it.id); if (r && typeof toast === 'function') toast(r.ok ? 'ตลาดมืด' : 'ซื้อไม่ได้', r.msg); }
 }, 'ivb go', !open);
 s.appendChild(row);
 });
 wrap.appendChild(s);
 }
 function renderRegistrarBody(wrap) {
 var s1 = el('div', 'n86-sec');
 s1.appendChild(el('h3', null, '📜 เบี้ยหวัดราชสำนักต้าหมิง'));
 s1.appendChild(el('p', null, 'จอมยุทธผู้ทรงเกียรติสามารถเข้าเฝ้าเพื่อรับเบี้ยหวัดประจำวัน (+250 ตำลึง · +15 เกียรติยศ · ฟื้นพลัง 100%)'));
 var b1 = el('div', 'n86-btns');
 mkBtn(b1, 'รับเบี้ยหวัดประจำวัน', function () { if (typeof WORLD85 === 'object' && WORLD85) WORLD85.claimRoyalStipend(); }, 'ivb go');
 s1.appendChild(b1);
 wrap.appendChild(s1);

 var s2 = el('div', 'n86-sec');
 var st = (typeof PK84 === 'object' && PK84 && PK84.state) ? PK84.state : { karma: 0, bounty: 0, cleanseScrolls: 0 };
 var pst = (typeof PK84 === 'object' && PK84 && P) ? PK84.statusOf(P) : 'white';
 var meta = (typeof PK84 === 'object' && PK84 && PK84.statusMeta[pst]) ? PK84.statusMeta[pst] : { n: 'ชื่อขาว' };
 s2.appendChild(el('h3', null, '🕊 พิธีชำระจิตสังหาร'));
 s2.appendChild(el('p', st.karma > 0 ? 'hi' : null, 'สถานะปัจจุบัน: ' + meta.n + ' · จิตสังหาร ' + (st.karma | 0) + (st.bounty > 0 ? ' · ค่าหัว ' + st.bounty : '') + ' · คัมภีร์ชำระคงเหลือ ' + (st.cleanseScrolls | 0) + ' ม้วน'));
 var b2 = el('div', 'n86-btns');
 mkBtn(b2, 'ชำระจิตสังหาร -100 (ใช้คัมภีร์ 1 ม้วน หรือ 400 ตำลึง)', function () { if (typeof PK84 === 'object' && PK84) PK84.useCleanseScroll(); }, 'ivb', (st.karma | 0) <= 0);
 s2.appendChild(b2);
 wrap.appendChild(s2);
 }
 function renderWardenBody(wrap) {
 var st = (typeof PK84 === 'object' && PK84 && PK84.state) ? PK84.state : {};
 var s1 = el('div', 'n86-sec');
 s1.appendChild(el('h3', null, '⚔ ลงทะเบียนสมรภูมิปราการสามธง (แมพเฉพาะ)'));
 s1.appendChild(el('p', null, 'ยึดธง 3 จุด (เหนือ/กลาง/ใต้) ชิง 1,500 แต้มใน 10 นาที · สถิติ ชนะ ' + (st.warWins | 0) + ' · แพ้ ' + (st.warLosses | 0)));
 var bw = el('div', 'n86-btns');
 var wAct = isWarNow();
 [10, 20, 30].forEach(function (n) {
 mkBtn(bw, 'เข้าศึก ' + n + 'v' + n, function () {
 closeNpcDialog();
 if (typeof WAR84 === 'object' && WAR84) WAR84.startMatch(n);
 }, 'ivb go');
 });
 if (wAct) mkBtn(bw, 'ออกจากศึก', function () { if (typeof WAR84 === 'object' && WAR84) WAR84.endMatch('cancel'); }, 'ivb del');
 s1.appendChild(bw);
 wrap.appendChild(s1);

 var s2 = el('div', 'n86-sec');
 s2.appendChild(el('h3', null, '☠ โหมด PK และกระดานหมายจับค่าหัว'));
 if (typeof PK84 === 'object' && PK84) {
 var bpk = el('div', 'n86-btns');
 ['peace', 'sect', 'free'].forEach(function (m) {
 mkBtn(bpk, 'โหมด: ' + PK84.modes[m].n, function () { PK84.setPkMode(m); }, st.pkMode === m ? 'ivb on' : 'ivb');
 });
 s2.appendChild(bpk);
 var list = PK84.getBountyList();
 if (list.length) {
 list.forEach(function (bt) {
 var r = el('div', 'n86-row');
 var l = el('div'); l.appendChild(el('b', null, bt.name + ' (Lv.' + bt.L + ')')); l.appendChild(el('small', null, 'รางวัลล่าค่าหัว ' + bt.bounty + ' ตำลึง · พิกัด (' + bt.x + ', ' + bt.y + ')'));
 r.appendChild(l);
 s2.appendChild(r);
 });
 } else {
 s2.appendChild(el('p', null, 'ไม่มีโจรหัวแดงในแผนที่นี้ · ล่าสำเร็จสะสมแล้ว ' + (st.bountyClaimed | 0) + ' ครั้ง'));
 }
 }
 wrap.appendChild(s2);
 }
 function renderOfficialBody(wrap) {
 var s1 = el('div', 'n86-sec');
 s1.appendChild(el('h3', null, '🏛 สถานะการครอง 3 เมืองการค้า'));
 ['city_center', 'city_east', 'city_west'].forEach(function (cid) {
 var z = (typeof ZONES === 'object' && ZONES[cid]) ? ZONES[cid] : { n: cid, bn: '' };
 var ow = (typeof W3 === 'object' && W3 && W3.city) ? W3.city[cid] : null;
 var owName = (ow && typeof SCH === 'object' && SCH[ow]) ? SCH[ow].n : 'ยังไม่มีสำนักครอง';
 var r = el('div', 'n86-row');
 var l = el('div'); l.appendChild(el('b', null, z.n + ' · ' + owName)); l.appendChild(el('small', null, 'โบนัสเมือง: ' + (z.bn || '-')));
 r.appendChild(l);
 s1.appendChild(r);
 });
 wrap.appendChild(s1);

 var s2 = el('div', 'n86-sec');
 s2.appendChild(el('h3', null, '⚡ เหตุการณ์ใหญ่ในยุทธภพตอนนี้'));
 var evs = [];
 if (typeof W3 === 'object' && W3) {
 if (W3.war) evs.push('มหาสงครามธรรมะ vs อธรรม กำลังปะทะที่เมืองลั่วหยางน้อย!');
 if (W3.raid && typeof SCH === 'object') evs.push('ศึกบุกสำนัก: ' + SCH[W3.raid.a].n + ' กำลังบุก ' + SCH[W3.raid.d].n);
 }
 if (typeof WB === 'object' && WB && WB.cur) evs.push('บอสโลกปรากฏตัวที่ ' + zn(WB.cur.z) + '!');
 if (!evs.length) evs.push('ยุทธภพกำลังสงบสุข เหมาะแก่การฝึกวิชาและค้าขาย');
 evs.forEach(function (t) { s2.appendChild(el('p', 'hi', '• ' + t)); });
 wrap.appendChild(s2);
 }
 function renderTellerBody(wrap) {
 var s1 = el('div', 'n86-sec');
 s1.appendChild(el('h3', null, '✨ ข่าวลือและร่องรอยยุทธภพ'));
 var hint = (typeof DUGU === 'object' && DUGU && DUGU.z && typeof ZONES === 'object' && ZONES[DUGU.z])
 ? ('มีผู้พบเงาเทพกระบี่ตู๋กูจิวร่อนเร่อยู่แถว "' + ZONES[DUGU.z].n + '" (ชอบที่เปลี่ยว ริมน้ำ ไม่เข้าเมือง)')
 : 'เล่ากันว่าผู้ที่เดินทางผ่านทุ่งราบจงหยวนและช่องเขาหุบผาเพลิงมักพบวาสนาลับกลางทาง';
 s1.appendChild(el('p', 'hi', hint));
 wrap.appendChild(s1);

 var JH = (typeof JIANGHU66 === 'object' && JIANGHU66) ? JIANGHU66 : null;
 if (JH && JH.tutSteps) {
 var s2 = el('div', 'n86-sec');
 var st = JH.state;
 s2.appendChild(el('h3', null, '🥋 บทเรียนการต่อสู้พื้นฐาน (' + Math.min(3, st.tutStep | 0) + '/3)'));
 JH.tutSteps.forEach(function (step, idx) {
 var done = idx < (st.tutStep | 0);
 s2.appendChild(el('p', done ? 'hi' : null, (done ? '✓ ' : '○ ') + step.title + ' — ' + step.desc));
 });
 if ((st.tutStep | 0) < 3) {
 var bt = el('div', 'n86-btns');
 mkBtn(bt, st.tutHide ? 'แสดงคำแนะนำบนจอ' : 'ซ่อนคำแนะนำบนจอ', function () { st.tutHide = !st.tutHide; JH.save(); }, 'ivb');
 s2.appendChild(bt);
 }
 wrap.appendChild(s2);
 }
 }
 function renderWayInnBody(wrap) {
 var JH = (typeof JIANGHU66 === 'object' && JIANGHU66) ? JIANGHU66 : null;
 var lowHp = P && P.mhp ? (P.hp < P.mhp * 0.4) : false;
 var s1 = el('div', 'n86-sec');
 s1.appendChild(el('h3', null, '🍵 พักแรมกลางทาง'));
 s1.appendChild(el('p', null, lowHp ? 'เห็นท่านบาดเจ็บหนัก ข้าเลี้ยงน้ำชาร้อนให้ฟรี! ฟื้นเลือด-ลมปราณ-ตัวเบาเต็ม 100%' : 'พักจิบชาร้อนกลางทาง ฟื้นพลังชีวิต ลมปราณ ตัวเบา และเกจปัดป้องเต็ม 100% (ฟรีเมื่อพลังชีวิตต่ำกว่า 40%)'));
 var b1 = el('div', 'n86-btns');
 mkBtn(b1, lowHp ? 'ดื่มชาพักฟื้น (ฟรี!)' : 'พักฟื้นเต็ม 100% (50 ตำลึง)', function () { restAtWayInn86(); }, 'ivb go');
 s1.appendChild(b1);
 wrap.appendChild(s1);

 if (JH) {
 var s2 = el('div', 'n86-sec');
 s2.appendChild(el('h3', null, '🍶 เครื่องดื่มพกพา'));
 var b2 = el('div', 'n86-btns');
 mkBtn(b2, 'ชาเมฆาหยก (120 ตำลึง)', function () { var r = JH.buyInnDrink('tea'); if (r && typeof toast === 'function') toast(r.ok ? 'โรงเตี๊ยมกลางทาง' : 'ทำไม่ได้', r.msg); }, 'ivb');
 mkBtn(b2, 'สุรานารีแดง (180 ตำลึง)', function () { var r = JH.buyInnDrink('wine'); if (r && typeof toast === 'function') toast(r.ok ? 'โรงเตี๊ยมกลางทาง' : 'ทำไม่ได้', r.msg); }, 'ivb');
 s2.appendChild(b2);
 wrap.appendChild(s2);
 }
 }
 function renderQiyuBody(wrap) {
 var JH = (typeof JIANGHU66 === 'object' && JIANGHU66) ? JIANGHU66 : null;
 var q = JH && JH.state ? JH.state.activeQiyu : null;
 var s = el('div', 'n86-sec');
 if (!q) {
 s.appendChild(el('p', null, 'เหตุการณ์วาสนาลับสิ้นสุดลงแล้ว'));
 } else {
 s.appendChild(el('h3', null, q.title));
 s.appendChild(el('p', null, q.desc));
 var b = el('div', 'n86-btns');
 q.choices.forEach(function (ch) {
 mkBtn(b, ch.label, function () {
 var m = JH.resolveQiyu(ch.act);
 if (!JH.state.activeQiyu) closeNpcDialog();
 else if (m && typeof toast === 'function') toast('วาสนาลับ', m);
 }, 'ivb go');
 });
 s.appendChild(b);
 }
 wrap.appendChild(s);
 }
 function renderWrongSectNotice(wrap, npcSect) {
 var s = el('div', 'n86-sec');
 s.appendChild(el('h3', null, '🚫 เฉพาะศิษย์สำนัก' + sectShortName86(npcSect)));
 s.appendChild(el('p', null, 'เจ้าเป็นศิษย์สำนัก' + sectShortName86(P.sc) + ' — ลมปราณและเคล็ดวิชาประจำ' + sectFullName86(npcSect) + 'ถ่ายทอดให้เฉพาะศิษย์ในสำนักเท่านั้น'));
 s.appendChild(el('p', 'hi', 'กรุณากลับไปคุยกับอาจารย์ที่ลานสำนัก' + sectShortName86(P.sc) + ' หรือเปลี่ยนสำนักผ่านเมนูพักเกม (Esc)'));
 var b = el('div', 'n86-btns');
 var ownZone = 'sect_' + P.sc;
 if (typeof ZONES === 'object' && ZONES && ZONES[ownZone] && typeof warpTo === 'function') {
 mkBtn(b, 'วาร์ปกลับสำนัก' + sectShortName86(P.sc), function () {
 closeNpcDialog();
 if (typeof fastTravel === 'function') {
 var err = fastTravel(ownZone);
 if (err && typeof toast === 'function') toast('เดินทางไม่ได้', err);
 } else {
 warpTo(ownZone);
 }
 }, 'ivb go');
 }
 s.appendChild(b);
 wrap.appendChild(s);
 }
 function renderSectNgBody(wrap) {
 var npcSect = (K.curNpc && K.curNpc.obj && K.curNpc.obj.sect) ? K.curNpc.obj.sect : P.sc;
 if (npcSect && P && P.sc && npcSect !== P.sc) { renderWrongSectNotice(wrap, npcSect); return; }
 var r = getCultRec86(P);
 if (!r) { wrap.appendChild(el('p', null, 'ระบบฝึกปราณสำนัก (v8.6) ยังไม่โหลด')); return; }

 if (P && (P.lfPlay || P.lfGM)) {
 var gmNote = el('div', 'n86-sec');
 gmNote.appendChild(el('p', 'hi', 'หมายเหตุ: ตอนนี้ท่านกำลังแปลงร่างเป็น GM หลัวเฟิง · สามารถรับปราณและแลกคัมภีร์ของสำนัก' + sectShortName86(P.sc) + ' เก็บไว้ล่วงหน้าได้ (ผลปราณจะทำงานเมื่อกลับร่างปกติ)'));
 wrap.appendChild(gmNote);
 }

 var tabs = el('div', 'n86-subtabs');
 var b1 = el('button', sectNgSub === 'tier' ? 'on' : '', '☯ รับถ่ายทอดปราณ (ขั้น 1→2→3)'); b1.type = 'button';
 var b2 = el('button', sectNgSub === 'cap' ? 'on' : '', '📜 แลก/ซื้อคัมภีร์ขั้น 11–15'); b2.type = 'button';
 b1.addEventListener('click', function () { sectNgSub = 'tier'; renderNpcDialog(); });
 b2.addEventListener('click', function () { sectNgSub = 'cap'; renderNpcDialog(); });
 tabs.append(b1, b2);
 wrap.appendChild(tabs);

 var devFree = (typeof devOn === 'function' && devOn() && P.devNoCd);

 if (sectNgSub === 'tier') {
 var s1 = el('div', 'n86-sec');
 s1.appendChild(el('h3', null, '☯ ลำดับการถ่ายทอดลมปราณประจำ' + sectFullName86(P.sc)));
 s1.appendChild(el('p', null, 'เริ่มต้นศิษย์ใหม่จะมีเฉพาะปราณขั้น 1 · เมื่อฝึกปราณ 1 ถึง Lv.10 มารับปราณ 2 ขั้น 1 ได้ฟรี · และฝึกปราณ 2 ถึง Lv.10 มารับปราณ 3 ขั้น 1 ได้ฟรี'));

 for (var t = 1; t <= 3; t++) (function (t) {
 var n = r.ng[t];
 var row = el('div', 'n86-row');
 var l = el('div');
 var nMeta = ngMeta86(P.sc, t);
 var titleTxt = 'ปราณ ' + t + ' · ' + nMeta.n + ' [' + nMeta.role + ']' + (n.unl ? (' · Lv.' + n.lv + '/' + n.cap + (r.act === t ? ' [สวมอยู่]' : '')) : ' · ยังไม่ได้รับ');
 l.appendChild(el('b', null, titleTxt));
 l.appendChild(el('small', 'hi', 'จุดเด่น: ' + nMeta.base));
 if (t === 1) {
 l.appendChild(el('small', null, n.lv >= 10 ? '✓ ฝึกถึง Lv.10 แล้ว · รับปราณขั้นกลางและแลกคัมภีร์ 11–15 ได้' : ('ปราณเริ่มต้นประจำสำนัก · ฝึกให้ถึง Lv.10 (ตอนนี้ Lv.' + n.lv + '/10)')));
 } else {
 var prev = r.ng[t - 1];
 l.appendChild(el('small', null, n.unl ? (n.lv >= 10 ? '✓ ฝึกถึง Lv.10 แล้ว · แลกคัมภีร์ Lv.11–15 ได้ที่แท็บถัดไป' : 'ได้รับถ่ายทอดแล้ว · กดฝึกต่อในหน้าวิชา') : (prev.unl && prev.lv >= 10 ? '✨ ผ่านเงื่อนไขแล้ว! กดรับถ่ายทอดขั้น 1 ได้ทันที (ฟรี)' : ('เงื่อนไข: ฝึก' + K.SECT_TIER_N[t - 1] + ' ถึง Lv.10 ก่อน (ตอนนี้ Lv.' + (prev.unl ? prev.lv : 0) + '/10)'))));
 }
 row.appendChild(l);
 if (t > 1) {
 if (n.unl) {
 mkBtn(row, r.act === t ? 'สวมอยู่' : 'สวมปราณนี้', function () { if (CULT86.wear) CULT86.wear(t); }, r.act === t ? 'ivb on' : 'ivb', r.act === t);
 } else {
 var canClaim = devFree || (r.ng[t - 1].unl && r.ng[t - 1].lv >= 10);
 mkBtn(row, 'รับปราณ ' + t + ' Lv.1 (ฟรี)', function () { claimSectNeigongTier86(t); }, 'ivb go', !canClaim);
 }
 }
 s1.appendChild(row);
 })(t);
 wrap.appendChild(s1);
 } else {
 var s2 = el('div', 'n86-sec');
 s2.appendChild(el('h3', null, '📜 คัมภีร์ทะลวงปราณขั้น 11–15 (ต้องฝึกขั้นนั้นถึง Lv.10 ก่อน)'));
 s2.appendChild(el('p', null, 'เลือกวิธีรับคัมภีร์ได้ทั้ง ซื้อด้วยตำลึง, แลกด้วยเกียรติยศสำนัก, แลกด้วยเศษคัมภีร์ หรือรับฟรีเมื่อผ่านผลงานยุทธภพ'));

 for (var t2 = 1; t2 <= 3; t2++) (function (t2) {
 var n = r.ng[t2];
 var box = el('div', 'n86-sec');
 box.appendChild(el('h3', null, K.SECT_TIER_N[t2] + (n.unl ? (' · Lv.' + n.lv + ' / เพดาน Lv.' + n.cap) : ' (ยังไม่ได้รับปราณ)')));
 if (!n.unl) {
 box.appendChild(el('p', null, '🔒 รับถ่ายทอดปราณขั้นนี้ที่แท็บแรกก่อน'));
 } else if (n.cap >= 15) {
 box.appendChild(el('p', 'hi', '✓ ปลดคัมภีร์ครบสูงสุด Lv.15 แล้ว!'));
 } else if (n.lv < 10 && !devFree) {
 box.appendChild(el('p', null, '🔒 ต้องฝึก' + K.SECT_TIER_N[t2] + ' ถึง Lv.10 ก่อน จึงจะแลก/ซื้อคัมภีร์ขั้น 11–15 ได้ (ตอนนี้ Lv.' + n.lv + '/10)'));
 } else {
 var nx = n.cap + 1;
 var pr = K.SECT_NG_PRICES[nx] || { silver: 2400, honor: 160, frag: 2 };
 var sCost = nx === 15 ? pr.silver * t2 : pr.silver;
 var hCost = nx === 15 ? pr.honor * t2 : pr.honor;
 var fCost = nx === 15 ? Math.max(t2, pr.frag) : pr.frag;
 var uInfo = CULT86.ngUnlockInfo ? CULT86.ngUnlockInfo(t2) : null;
 box.appendChild(el('p', 'hi', 'คัมภีร์ถัดไป: ปลดเพดานถึง Lv.' + nx + (uInfo ? (' · ผลงาน: ' + uInfo.label + (uInfo.met ? ' [ผ่านแล้ว!]' : '')) : '')));
 var bRow = el('div', 'n86-btns');
 if (uInfo && uInfo.met) {
 mkBtn(bRow, 'รับฟรี (ผ่านผลงาน)', function () { unlockSectNeigongCap86(t2, 'cond'); }, 'ivb go');
 }
 mkBtn(bRow, 'ซื้อ ' + sCost + ' ตำลึง', function () { unlockSectNeigongCap86(t2, 'silver'); }, 'ivb go', !devFree && silverNow() < sCost);
 mkBtn(bRow, 'แลก ' + hCost + ' เกียรติยศ', function () { unlockSectNeigongCap86(t2, 'honor'); }, 'ivb', !devFree && honorNow() < hCost);
 mkBtn(bRow, 'แลกเศษคัมภีร์ ' + fCost + ' ชิ้น', function () { unlockSectNeigongCap86(t2, 'frag'); }, 'ivb', !devFree && fragNow() < fCost);
 box.appendChild(bRow);
 }
 s2.appendChild(box);
 })(t2);
 wrap.appendChild(s2);
 }
 }
 function renderSectSkBody(wrap) {
 var npcSect = (K.curNpc && K.curNpc.obj && K.curNpc.obj.sect) ? K.curNpc.obj.sect : P.sc;
 if (npcSect && P && P.sc && npcSect !== P.sc) { renderWrongSectNotice(wrap, npcSect); return; }
 var r = getCultRec86(P);
 if (!r) { wrap.appendChild(el('p', null, 'ระบบฝึกวิชาสำนัก (v8.6) ยังไม่โหลด')); return; }

 var tabs = el('div', 'n86-subtabs');
 var b1 = el('button', sectSkSub === 'sets' ? 'on' : '', '⚔ ปลดล็อกชุดวิชา (ชุด 1–3)'); b1.type = 'button';
 var b2 = el('button', sectSkSub === 'adv' ? 'on' : '', '📖 คัมภีร์วิชาขั้นสูง (Lv.4–6)'); b2.type = 'button';
 b1.addEventListener('click', function () { sectSkSub = 'sets'; renderNpcDialog(); });
 b2.addEventListener('click', function () { sectSkSub = 'adv'; renderNpcDialog(); });
 tabs.append(b1, b2);
 wrap.appendChild(tabs);

 var devFree = (typeof devOn === 'function' && devOn() && P.devNoCd);

 if (sectSkSub === 'sets') {
 var s1 = el('div', 'n86-sec');
 s1.appendChild(el('h3', null, '⚔ ชุดวิชายุทธประจำ' + sectFullName86(P.sc)));
 s1.appendChild(el('p', null, 'เมื่อได้รับปราณขั้น 2 จากอาจารย์ถ่ายทอดปราณ ให้มาปลดชุดวิชาที่ 2 ที่นี่ · และเมื่อได้ปราณขั้น 3 ให้มาปลดชุดวิชาที่ 3 ที่นี่ (แถมอาวุธฝึกหัดประจำชุด)'));

 for (var i = 0; i < 3; i++) (function (idx) {
 var st = r.sets[idx];
 var meta = sectSetMeta86(P.sc, idx);
 var row = el('div', 'n86-row');
 var l = el('div');
 l.appendChild(el('b', null, 'ชุดที่ ' + (idx + 1) + ': ' + meta.name + ' (อาวุธ: ' + meta.wepName + ')'));
 if (idx === 0) {
 l.appendChild(el('small', null, '✓ ชุดวิชาเริ่มต้นประจำสำนัก'));
 } else {
 var reqT = idx + 1;
 var hasNg = !!(r.ng[reqT] && r.ng[reqT].unl);
 l.appendChild(el('small', null, st.unl ? '✓ ปลดล็อกเรียบร้อยแล้ว · แลกคัมภีร์ Lv.4–6 ได้ที่แท็บถัดไป' : (hasNg ? ('✨ มี' + K.SECT_TIER_N[reqT] + 'แล้ว! กดปลดชุดวิชานี้ได้เลย (ฟรี)') : ('เงื่อนไข: ต้องได้รับ ' + K.SECT_TIER_N[reqT] + ' จากอาจารย์ถ่ายทอดปราณก่อน'))));
 }
 row.appendChild(l);
 if (idx > 0) {
 if (st.unl) {
 mkBtn(row, 'ปลดแล้ว ✓', function () {}, 'ivb on', true);
 } else {
 var canUnl = devFree || (r.ng[idx + 1] && r.ng[idx + 1].unl);
 mkBtn(row, 'ปลดชุดวิชาที่ ' + (idx + 1) + ' (ฟรี)', function () { claimSectSkillSet86(idx); }, 'ivb go', !canUnl);
 }
 }
 s1.appendChild(row);
 })(i);
 wrap.appendChild(s1);
 } else {
 var grpBar = el('div', 'n86-btns');
 [0, 1, 2, -1].forEach(function (gIdx) {
 var unlocked = gIdx < 0 || (r.sets[gIdx] && r.sets[gIdx].unl);
 var lbl = gIdx < 0 ? 'ท่าร่วม (พุ่ง/หลอก)' : ('ชุด ' + (gIdx + 1) + ': ' + sectSetMeta86(P.sc, gIdx).name + (unlocked ? '' : ' 🔒'));
 mkBtn(grpBar, lbl, function () { sectSkGroup = gIdx; }, sectSkGroup === gIdx ? 'ivb on' : 'ivb', !unlocked);
 });
 if (sectSkGroup >= 0 && (!r.sets[sectSkGroup] || !r.sets[sectSkGroup].unl)) sectSkGroup = 0;

 var s2 = el('div', 'n86-sec');
 s2.appendChild(el('h3', null, '📖 คัมภีร์วิชาขั้นสูง Lv.4–6 (ต้องฝึกท่านั้นถึง Lv.3 ก่อน)'));
 s2.appendChild(grpBar);

 var holder = sectSkGroup < 0 ? r.sh : r.sets[sectSkGroup];
 var keys = sectSkGroup < 0 ? K.SECT_SH_KEYS : K.SECT_ACT_KEYS;
 keys.forEach(function (k) {
 var lv = holder.sl[k] | 0, cap = holder.cap[k] | 0;
 var nm = sectSkillName86(P.sc, sectSkGroup, k);
 var row = el('div', 'n86-sec');
 row.style.marginTop = '8px';
 row.appendChild(el('h3', null, nm + ' · Lv.' + lv + ' / เพดาน Lv.' + cap));
 if (cap >= 6) {
 row.appendChild(el('p', 'hi', '✓ ปลดคัมภีร์ขั้นสูงสุด Lv.6 แล้ว!'));
 } else if (lv < 3 && !devFree) {
 row.appendChild(el('p', null, '🔒 ต้องฝึกท่านี้อย่างน้อย Lv.3 ก่อน จึงจะแลก/ซื้อคัมภีร์ขั้นสูง Lv.4–6 ได้ (ตอนนี้ Lv.' + lv + '/3)'));
 } else {
 var nx = cap + 1;
 var pr = K.SECT_SK_PRICES[nx] || { silver: 900, honor: 70, frag: 1 };
 row.appendChild(el('p', 'hi', 'คัมภีร์ถัดไป: ปลดเพดานถึง Lv.' + nx + (nx === 6 ? ' (ปลดโบนัสพิเศษ Lv.6!)' : '')));
 var br = el('div', 'n86-btns');
 mkBtn(br, 'ซื้อ ' + pr.silver + ' ตำลึง', function () { unlockSectSkillCap86(sectSkGroup, k, 'silver'); }, 'ivb go', !devFree && silverNow() < pr.silver);
 mkBtn(br, 'แลก ' + pr.honor + ' เกียรติยศ', function () { unlockSectSkillCap86(sectSkGroup, k, 'honor'); }, 'ivb', !devFree && honorNow() < pr.honor);
 mkBtn(br, 'แลกเศษคัมภีร์ ' + pr.frag + ' ชิ้น', function () { unlockSectSkillCap86(sectSkGroup, k, 'frag'); }, 'ivb', !devFree && fragNow() < pr.frag);
 row.appendChild(br);
 }
 s2.appendChild(row);
 });
 wrap.appendChild(s2);
 }
 }
 function renderNpcDialog() {
 if (!K.curNpc || !hasDom()) return;
 ensureNpcEl();
 if (!npcEl) return;
 var role = K.curNpc.role;
 var meta = NPC_META[role] || { icon: '💬', title: K.curNpc.name, sub: '', quote: '' };
 npcEl.innerHTML = '';

 var card = el('div', 'n86-card');
 var hd = el('div', 'n86-hd');
 hd.appendChild(el('div', 'n86-ico', meta.icon));
 var mt = el('div', 'n86-meta');
 mt.appendChild(el('h2', null, K.curNpc.name || meta.title));
 if (meta.sub) mt.appendChild(el('small', null, meta.sub));
 var curBar = el('div', 'n86-cur');
 curBar.appendChild(el('span', 'n86-pill', 'ตำลึง: ' + silverNow()));
 curBar.appendChild(el('span', 'n86-pill', 'เกียรติยศ: ' + honorNow()));
 curBar.appendChild(el('span', 'n86-pill', 'เศษคัมภีร์: ' + fragNow()));
 mt.appendChild(curBar);
 hd.appendChild(mt);
 var xb = el('button', 'n86-x', '✕'); xb.type = 'button'; xb.setAttribute('aria-label', 'ปิด');
 xb.addEventListener('click', closeNpcDialog);
 hd.appendChild(xb);
 card.appendChild(hd);

 if (meta.quote) card.appendChild(el('div', 'n86-say', '“' + meta.quote + '”'));

 var body = el('div');
 if (role === 'inn') renderInnBody(body);
 else if (role === 'smith') renderSmithBody(body);
 else if (role === 'bm') renderBlackMarketBody(body);
 else if (role === 'registrar') renderRegistrarBody(body);
 else if (role === 'warden') renderWardenBody(body);
 else if (role === 'censor' || role === 'envoy') renderOfficialBody(body);
 else if (role === 'teller') renderTellerBody(body);
 else if (role === 'wayInn') renderWayInnBody(body);
 else if (role === 'qiyu') renderQiyuBody(body);
 else if (role === 'sectNg') renderSectNgBody(body);
 else if (role === 'sectSk') renderSectSkBody(body);
 else if (role === 'actExit') renderActExitBody86(body);
 card.appendChild(body);

 var ft = el('div', 'n86-ft');
 var bye = el('button', 'go alt', 'ลาจาก (Esc)'); bye.type = 'button';
 bye.addEventListener('click', closeNpcDialog);
 ft.appendChild(bye);
 card.appendChild(ft);

 npcEl.appendChild(card);
 }
 K.export({ mkBtn: mkBtn, openNpcDialog: openNpcDialog, closeNpcDialog: closeNpcDialog });
 return function () {
 /* ============================================================================
 * SECTION 2 — DEDICATED CLEAN NPC DIALOG (#npc86Dlg)
 * ============================================================================ */
 npcEl = null;
 K.curNpc = null;
 K.smithSub = 'forge';
 sectNgSub = 'tier';
 sectSkSub = 'sets';
 sectSkGroup = 0;
 forgeUseCharm = true;
 NPC_META = {
 inn: { icon: '🏮', title: 'เจ้าของโรงเตี๊ยม', sub: 'สุรา · ชาฟื้นพลัง · ข่าวลือ · งานขบวนสินค้า', quote: 'เชิญนั่งพักดื่มชาอุ่นๆ หรือรับงานขบวนสินค้าก่อนเถิดจอมยุทธ!' },
 smith: { icon: '⚒', title: 'ช่างตีเหล็กเทพศาสตรา', sub: 'ตีบวก +1 ถึง +15 · แลกอุปกรณ์ด้วยเกียรติยศ · อาวุธฝึกหัด', quote: 'ศาสตราดีต้องหาจากดันเจี้ยน สร้างเอง หรือเอาเกียรติยศมาแลกที่นี่!' },
 bm: { icon: '🌙', title: 'พ่อค้าตลาดมืดยามราตรี', sub: 'สินค้าหายาก · เปิดเฉพาะยามค่ำคืน', quote: 'จุ๊ๆ... ของดีจากแดนลับมีขายแค่ยามราตรีเท่านั้น สนใจชิ้นไหนว่ามา' },
 registrar: { icon: '📜', title: 'เจ้ากรมอาลักษณ์', sub: 'วังหลวงต้าหมิง · เบี้ยหวัดราชสำนัก · ชำระจิตสังหาร', quote: 'ยินดีต้อนรับสู่เขตพระราชฐาน ท่านมารับเบี้ยหวัดหรือมาชำระจิตสังหาร?' },
 warden: { icon: '🛡', title: 'เจ้ากรมปราบปราม', sub: 'วังหลวงต้าหมิง · หมายจับค่าหัว · โหมด PK · ศึกกิลด์ 3 ธง', quote: 'แผ่นดินต้าหมิงต้องสงบสุข! ตรวจรายชื่อโจรหัวแดงหรือลงชื่อเข้าศึกกิลด์ได้ที่นี่' },
 censor: { icon: '⚖', title: 'ขุนนางตรวจการ', sub: 'วังหลวงต้าหมิง · รายงานสถานการณ์ยุทธภพ', quote: 'ข้าคอยจับตาดูความเคลื่อนไหวของทั้ง 3 เมืองการค้าและศึกใหญ่ทั่วแผ่นดิน' },
 envoy: { icon: '🏛', title: 'ผู้แทนการค้าประจำเมือง', sub: 'รายงานเจ้าของเมือง · โบนัสการค้า · สถานการณ์ศึก', quote: 'ยินดีต้อนรับสู่เมืองการค้า อยากทราบข่าวสารบ้านเมืองเรื่องใดเชิญถามได้' },
 teller: { icon: '📖', title: 'ผู้เฒ่าเล่านิทาน', sub: 'ข่าวลือยอดฝีมือในตำนาน · บทเรียนการต่อสู้พื้นฐาน', quote: 'ยุทธภพกว้างใหญ่ไพศาล... อยากฟังข่าวลือลับหรือทบทวนพื้นฐานเพลงยุทธดีล่ะ?' },
 wayInn: { icon: '🍵', title: 'เถ้าแก่โรงเตี๊ยมกลางทาง', sub: 'จุดพักแรมแดนพเนจร · ฟื้นพลัง · เครื่องดื่มพกพา', quote: 'เดินทางข้ามทุ่งเหนื่อยไหมจอมยุทธ? จิบชาร้อนพักฟื้นก่อนไปต่อเถิด' },
 qiyu: { icon: '✨', title: 'วาสนาลับยุทธภพ', sub: 'เหตุการณ์พิเศษกลางทาง', quote: '' },
 sectNg: { icon: '☯', title: 'อาจารย์ถ่ายทอดปราณประจำสำนัก', sub: 'รับปราณขั้น 2–3 เมื่อฝึกถึง Lv.10 · แลก/ซื้อคัมภีร์ปราณขั้น 11–15', quote: 'รากฐานลมปราณคือหัวใจของจอมยุทธ! ฝึกปราณขั้นเดิมถึง Lv.10 เมื่อใด จงมารับถ่ายทอดปราณขั้นถัดไปและคัมภีร์ขั้น 11–15 จากข้า' },
 actExit: { icon: '🚪', title: 'ทูตนำทางออกกิจกรรม', sub: 'ส่งกลับสู่แผนที่เดิมทันที · ไม่ต้องรอครบ 30 วินาที', quote: 'ศึกกิจกรรมสิ้นสุดลงแล้ว หากท่านเก็บของและตรวจสอบผลเรียบร้อย สามารถให้ข้าส่งกลับสู่ยุทธภพได้ทันที!' },
 sectSk: { icon: '🥋', title: 'อาจารย์ถ่ายทอดวิชาประจำสำนัก', sub: 'ปลดชุดวิชาที่ 2–3 ตามขั้นปราณ · แลก/ซื้อคัมภีร์วิชาขั้นสูง Lv.4–6', quote: 'เพลงยุทธสูงส่งต้องคู่กับลมปราณที่แข็งแกร่ง! ได้ปราณขั้น 2 หรือ 3 เมื่อใด จงมาปลดชุดวิชาใหม่และรับคัมภีร์ขั้นสูง Lv.4–6 ที่นี่' }
 };
 if (typeof resume === 'function') {
 _res86 = resume;
 resume = function () {
 hideNpcDomOnly();
 if (K.warResEl86 && K.warResEl86.classList) K.warResEl86.classList.add('hide');
 K.warResOpen86 = false;
 return _res86.apply(this, arguments);
 };
 }
 if (typeof dgUse === 'function') {
 _du86 = dgUse;
 dgUse = function () {
 if (isOn() && typeof DGNEAR === 'object' && DGNEAR && P && !P.dead) {
 if (DGNEAR.k === 'jh67npc') {
 var r = DGNEAR.role;
 if (r === 'smith') K.smithSub = 'forge';
 return openNpcDialog(r, DGNEAR, (DGNEAR.def && DGNEAR.def.n) || null);
 }
 if (DGNEAR.k === 'npc85') {
 if (DGNEAR.role === 'sectNg') sectNgSub = 'tier';
 if (DGNEAR.role === 'sectSk') { sectSkSub = 'sets'; sectSkGroup = 0; }
 return openNpcDialog(DGNEAR.role, DGNEAR, DGNEAR.name || null);
 }
 }
 return _du86.apply(this, arguments);
 };
 }
 if (typeof addEventListener === 'function') {
 addEventListener('keydown', function (e) {
 if (typeof state !== 'string' || state !== 'npcdlg') return;
 if (e.repeat) return;
 var k = (e.key || '').toLowerCase();
 var c = e.code || '';
 var act = (typeof KBC === 'object' && KBC && c) ? KBC[c] : '';
 if (k === 'escape' || c === 'Escape' || k === 'f' || c === 'KeyF' || k === 'p' || c === 'KeyP' || act === 'gather' || act === 'menu') {
 if (e.preventDefault) e.preventDefault();
 if (e.stopImmediatePropagation) e.stopImmediatePropagation();
 else if (e.stopPropagation) e.stopPropagation();
 closeNpcDialog();
 }
 }, true);
 }
 };
}

/* [B4] สมุดจอมยุทธ 5 แท็บ + แท็บตั้งค่า · was 08f lines 4331–4685 */
function m87_hub(K) {
 'use strict';
 var byId = K.byId, el = K.el, isOn = K.isOn, isWarNow = K.isWarNow, mmss = K.mmss, zn = K.zn;
 var injectStyles = K.lazy('injectStyles'), openNpcDialog = K.lazy('openNpcDialog'), setPubIpMode86 = K.lazy('setPubIpMode86'), setWarClarity86 = K.lazy('setWarClarity86');
 var claimMilestone86 = K.lazy('claimMilestone86'), getMilestoneStatus86 = K.lazy('getMilestoneStatus86');
 var battleSub, codexSub, setSub, saveTaKeep, _ho86, _hr86;
 function mapLegacyHubTab(tab) {
 if (!tab) return tab;
 if (tab === 'war84') { battleSub = 'war'; return 'battle'; }
 if (tab === 'tw') { battleSub = 'tower'; return 'battle'; }
 if (tab === 't') { codexSub = 'titles'; return 'codex'; }
 if (tab === 'cx') { codexSub = 'codex'; return 'codex'; }
 if (tab === 'gfx') { setSub = 'gfx'; return 'settings'; }
 if (tab === 'au') { setSub = 'audio'; return 'settings'; }
 if (tab === 'jh') { return 'q'; }
 return tab;
 }
 function renderCleanQuestTab(body) {
 if (typeof hubQ6 === 'function') hubQ6(body);
 var ms = getMilestoneStatus86();
 var mBox = el('div', 'h6box m86-mile');
 mBox.appendChild(el('h3', null, '🗺 เส้นทางจอมยุทธ (' + ms.done + '/' + ms.total + (ms.ready > 0 ? (' · พร้อมรับรางวัล ' + ms.ready + ' ขั้น!') : '') + ')'));
 ms.list.forEach(function (item) {
 var cls = 'm86-mstep' + (item.claimed ? ' done' : (item.met ? ' ready' : ''));
 var row = el('div', cls);
 var left = el('div');
 left.appendChild(el('b', null, (item.claimed ? '✓ ' : (item.met ? '✨ ' : '○ ')) + item.def.title));
 left.appendChild(el('small', null, item.def.desc + ' · รางวัล: ' + item.def.rewardTxt));
 row.appendChild(left);
 if (!item.claimed) {
 var btnM = el('button', item.met ? 'ivb go' : 'ivb', item.met ? 'รับรางวัล' : 'ยังไม่ครบ');
 btnM.type = 'button';
 btnM.disabled = !item.met && !(typeof devOn === 'function' && devOn() && P && P.devNoCd);
 btnM.addEventListener('click', function () {
 claimMilestone86(item.def.id);
 if (typeof hubRender6 === 'function') hubRender6();
 });
 row.appendChild(btnM);
 }
 mBox.appendChild(row);
 });
 body.insertBefore(mBox, body.firstChild);
 var JH = (typeof JIANGHU66 === 'object' && JIANGHU66) ? JIANGHU66 : null;
 if (!JH) return;
 var jst = JH.state;

 if (jst.activeQiyu) {
 var qBox = el('div', 'h6box');
 qBox.appendChild(el('h3', null, '✨ วาสนาลับรอการตัดสินใจ: ' + jst.activeQiyu.title));
 qBox.appendChild(el('p', 'h6d', jst.activeQiyu.desc));
 var qb = el('div', 'ivRow');
 var btnQ = el('button', 'ivb go', 'เปิดเหตุการณ์วาสนาลับ'); btnQ.type = 'button';
 btnQ.addEventListener('click', function () { openNpcDialog('qiyu', null, 'วาสนาลับยุทธภพ'); });
 qb.appendChild(btnQ);
 qBox.appendChild(qb);
 body.insertBefore(qBox, body.firstChild);
 }

 if (jst.caravan) {
 var c = jst.caravan;
 var cBox = el('div', 'h6box');
 cBox.appendChild(el('h3', null, '🚚 งานขบวนสินค้ากำลังดำเนินอยู่'));
 cBox.appendChild(el('p', 'h6t', (c.mode === 'raid' ? 'ปล้นขบวนที่ ' : 'คุ้มกันเกวียนไป ') + zn(c.to) + ' · เหลือ ' + mmss(c.t) + (c.mhp ? ' · เกวียน ' + Math.max(0, Math.round(c.hp / c.mhp * 100)) + '%' : '')));
 var cb = el('div', 'ivRow');
 var bCan = el('button', 'ivb del', 'ยกเลิกงาน'); bCan.type = 'button';
 bCan.addEventListener('click', function () { JH.endCaravan(false, 'ท่านยกเลิกงานเอง'); if (typeof hubRender6 === 'function') hubRender6(); });
 cb.appendChild(bCan);
 cBox.appendChild(cb);
 body.appendChild(cBox);
 }

 if (JH.tutSteps) {
 var tBox = el('div', 'h6box');
 tBox.appendChild(el('h3', null, 'การฝึกพื้นฐานวิถียุทธ (' + Math.min(3, jst.tutStep | 0) + '/3)'));
 JH.tutSteps.forEach(function (st, idx) {
 var ok = idx < (jst.tutStep | 0);
 tBox.appendChild(el('p', 'h6t' + (ok ? ' ok' : ''), (ok ? '✓ ' : '○ ') + st.title + ' · ' + st.desc));
 });
 if ((jst.tutStep | 0) < 3) {
 var tb = el('div', 'ivRow');
 var bt = el('button', 'ivb', jst.tutHide ? 'แสดงคำแนะนำบนจอ' : 'ซ่อนคำแนะนำบนจอ'); bt.type = 'button';
 bt.addEventListener('click', function () { jst.tutHide = !jst.tutHide; JH.save(); if (typeof hubRender6 === 'function') hubRender6(); });
 tb.appendChild(bt);
 tBox.appendChild(tb);
 }
 body.appendChild(tBox);
 }
 body.appendChild(el('p', 'h6d', '💡 โรงเตี๊ยม ช่างตีเหล็กตีบวก (+1..+15) และตลาดมืด คุยได้ที่ตัว NPC ในเมืองการค้าโดยตรง (กด F ข้างตัว NPC)'));
 }
 function renderCleanBattleTab(body) {
 injectStyles();
 var sub = el('div', 'h86-subtabs');
 [['war', '⚔ ศึกกิลด์ 30v30'], ['pk', '☠ PK & ค่าหัว'], ['tower', '🗼 หอคอย & ประลองเงา']].forEach(function (item) {
 var b = el('button', battleSub === item[0] ? 'on' : '', item[1]); b.type = 'button';
 b.addEventListener('click', function () { battleSub = item[0]; if (typeof hubRender6 === 'function') hubRender6(); });
 sub.appendChild(b);
 });
 body.appendChild(sub);

 var st = (typeof PK84 === 'object' && PK84 && PK84.state) ? PK84.state : {};
 if (battleSub === 'war') {
 var b1 = el('div', 'h6box');
 var wAct = isWarNow();
 b1.appendChild(el('h3', null, '⚔ สมรภูมิปราการสามธง (10v10 / 20v20 / 30v30)'));
 b1.appendChild(el('p', 'h6d', 'แมพสมรภูมิ 3 เลนเฉพาะ · ยึดธง 3 จุด (เหนือ/กลาง/ใต้) ชิง 1,500 แต้มใน 10 นาที · จบศึกมีเวลาพัก 30 วิ + NPC ส่งออก · สถิติ ชนะ ' + (st.warWins | 0) + ' · แพ้ ' + (st.warLosses | 0) + ' · สังหารรวม ' + (st.warKills | 0)));
 var rW = el('div', 'ivRow');
 [10, 20, 30].forEach(function (n) {
 var bt = el('button', (wAct && WAR84.match.scalePerSide === n) ? 'ivb go on' : 'ivb go', 'เข้าศึก ' + n + 'v' + n); bt.type = 'button';
 bt.addEventListener('click', function () {
 if (typeof WAR84 === 'object' && WAR84) {
 var ok = WAR84.startMatch(n);
 if (ok) {
 var h = byId('hub6'); if (h && h.classList) h.classList.add('hide');
 if (typeof resume === 'function') resume();
 }
 }
 });
 rW.appendChild(bt);
 });
 var bVis = el('button', K.warClarity86 ? 'ivb on' : 'ivb', '👁 โหมดดูง่าย 30v30: ' + (K.warClarity86 ? 'เปิด' : 'ปิด')); bVis.type = 'button';
 bVis.addEventListener('click', function () { setWarClarity86(!K.warClarity86); if (typeof hubRender6 === 'function') hubRender6(); });
 rW.appendChild(bVis);
 if (wAct) {
 var bq = el('button', 'ivb del', 'ออกจากศึก'); bq.type = 'button';
 bq.addEventListener('click', function () { WAR84.endMatch('cancel'); if (typeof hubRender6 === 'function') hubRender6(); });
 rW.appendChild(bq);
 }
 b1.appendChild(rW);
 body.appendChild(b1);
 } else if (battleSub === 'pk') {
 var b2 = el('div', 'h6box');
 var pst = (typeof PK84 === 'object' && PK84 && typeof P === 'object') ? PK84.statusOf(P) : 'white';
 var meta = (typeof PK84 === 'object' && PK84 && PK84.statusMeta[pst]) ? PK84.statusMeta[pst] : { n: 'ชื่อขาว' };
 b2.appendChild(el('h3', null, '☠ Free PK · สถานะ: ' + meta.n + ' · จิตสังหาร ' + (st.karma | 0) + (st.bounty > 0 ? ' · ค่าหัว ' + st.bounty : '')));
 if (typeof PK84 === 'object' && PK84) {
 var rPk = el('div', 'ivRow');
 ['peace', 'sect', 'free'].forEach(function (m) {
 var bm = el('button', st.pkMode === m ? 'ivb on' : 'ivb', 'โหมด: ' + PK84.modes[m].n); bm.type = 'button';
 bm.addEventListener('click', function () { PK84.setPkMode(m); if (typeof hubRender6 === 'function') hubRender6(); });
 rPk.appendChild(bm);
 });
 var bc = el('button', 'ivb', 'ชำระจิตสังหาร -100 (คัมภีร์ ' + (st.cleanseScrolls | 0) + ')'); bc.type = 'button';
 bc.addEventListener('click', function () { PK84.useCleanseScroll(); if (typeof hubRender6 === 'function') hubRender6(); });
 rPk.appendChild(bc);
 b2.appendChild(rPk);
 var list = PK84.getBountyList();
 if (list.length) {
 list.forEach(function (bt) { b2.appendChild(el('p', 'h6t', bt.name + ' Lv.' + bt.L + ' · รางวัลล่าค่าหัว ' + bt.bounty + ' ตำลึง · พิกัด (' + bt.x + ',' + bt.y + ')')); });
 } else {
 b2.appendChild(el('p', 'h6d', 'ยังไม่มีโจรหัวแดงในแผนที่นี้ · ล่าสำเร็จแล้ว ' + (st.bountyClaimed | 0) + ' ครั้ง'));
 }
 }
 body.appendChild(b2);
 } else {
 if (typeof hubTw6 === 'function') hubTw6(body);
 }
 }
 function renderCleanMountsTab(body) {
 if (typeof hubM6 === 'function') hubM6(body);
 try {
 if (typeof MNT6 === 'object' && MNT6 && typeof MNTP6 === 'object' && MNTP6) {
 var prems = body.querySelectorAll('.h6row.prem');
 for (var i = 0; i < prems.length; i++) {
 var bEl = prems[i].querySelector('b');
 var txt = bEl ? bEl.textContent : '';
 var dup = false;
 for (var k in MNTP6) {
 if (MNT6[k] && MNTP6[k] && MNTP6[k].n === txt) { dup = true; break; }
 }
 if (!dup && typeof PET6 === 'object' && PET6 && PET6.fox && /จิ้งจอกเก้าหาง/.test(txt) && /จิ้งจอกเก้าหาง/.test(PET6.fox.n)) dup = true;
 if (dup && prems[i].parentNode) prems[i].parentNode.removeChild(prems[i]);
 }
 }
 } catch (e) {}
 }
 function renderCleanCodexTab(body) {
 injectStyles();
 var sub = el('div', 'h86-subtabs');
 [['titles', '🏅 ฉายา & สถิติ'], ['codex', '📚 สารานุกรมยุทธภพ']].forEach(function (item) {
 var b = el('button', codexSub === item[0] ? 'on' : '', item[1]); b.type = 'button';
 b.addEventListener('click', function () { codexSub = item[0]; if (typeof hubRender6 === 'function') hubRender6(); });
 sub.appendChild(b);
 });
 body.appendChild(sub);
 if (codexSub === 'titles' && typeof hubT6 === 'function') hubT6(body);
 else if (typeof hubCx6 === 'function') hubCx6(body);
 }
 function renderCleanSettingsTab(body) {
 injectStyles();
 var sub = el('div', 'h86-subtabs');
 [['gfx', '⚙ โมเดล · กราฟิก · เซฟ'], ['audio', '🔊 เสียงเพลง & SFX']].forEach(function (item) {
 var b = el('button', setSub === item[0] ? 'on' : '', item[1]); b.type = 'button';
 b.addEventListener('click', function () { setSub = item[0]; if (typeof hubRender6 === 'function') hubRender6(); });
 sub.appendChild(b);
 });
 body.appendChild(sub);

 if (setSub === 'audio') {
 if (typeof hubAu6 === 'function') hubAu6(body);
 return;
 }

 if (typeof MODEL71 === 'object' && MODEL71) {
 var mBox = el('div', 'h6box set71Model');
 mBox.appendChild(el('h3', null, 'โมเดลตัวละคร'));
 mBox.appendChild(el('p', 'h6d', 'จิบิพาสเทล = ค่าเริ่มต้น เบาเครื่อง · จิบิ 2B = ภาพเพนต์แยกชิ้น แสดงชุดเซ็ตยุทธภัณฑ์และอาวุธจริง'));
 var rM = el('div', 'ivRow');
 [['pastel', 'จิบิพาสเทล (ค่าเริ่มต้น · แนะนำ)'], ['2B', 'โมเดลจิบิ 2B (ทางเลือก)']].forEach(function (pair) {
 var bt = el('button', 'ivb' + (MODEL71.cur() === pair[0] ? ' on' : ''), pair[1]); bt.type = 'button';
 bt.addEventListener('click', function () {
 MODEL71.set(pair[0]);
 if (typeof toast === 'function') toast('โมเดลตัวละคร', MODEL71.N[pair[0]]);
 if (typeof hubRender6 === 'function') hubRender6();
 });
 rM.appendChild(bt);
 });
 mBox.appendChild(rM);
 body.appendChild(mBox);
 }

 if (typeof P66_CORE === 'object' && P66_CORE) {
 var gBox = el('div', 'h6box');
 gBox.appendChild(el('h3', null, 'ระดับกราฟิก'));
 gBox.appendChild(el('p', 'h6d', 'สูง = เอฟเฟกต์เต็ม · กลาง = ลดอนุภาคลงเกือบครึ่ง · ประหยัดเครื่อง = เหมาะกับมือถือรุ่นเก่า'));
 var rG = el('div', 'ivRow');
 var curG = P66_CORE.getGfx ? P66_CORE.getGfx() : 'high';
 [['high', 'สูง'], ['med', 'กลาง'], ['low', 'ประหยัดเครื่อง']].forEach(function (pair) {
 var bt = el('button', 'ivb' + (curG === pair[0] ? ' on' : ''), pair[1]); bt.type = 'button';
 bt.addEventListener('click', function () {
 P66_CORE.setGfx(pair[0]);
 if (typeof toast === 'function') toast('ระดับกราฟิก', pair[1]);
 if (typeof hubRender6 === 'function') hubRender6();
 });
 rG.appendChild(bt);
 });
 gBox.appendChild(rG);
 body.appendChild(gBox);

 var ipBox = el('div', 'h6box');
 ipBox.appendChild(el('h3', null, '🛡 โหมดเตรียมเปิดสาธารณะ (Original IP)'));
 ipBox.appendChild(el('p', 'h6d', 'ชื่อเกมอื่นถูกลบออกถาวรแล้ว · สวิตช์นี้ใช้เปลี่ยนชื่อตัวละครพิเศษ (เช่น หลัวเฟิง/ตู๋กูจิว) เป็นชื่อออริจินัลของยุทธภพพเนจรตอนแชร์ให้คนนอกเล่น'));
 var rIp = el('div', 'ivRow');
 var bIp = el('button', K.pubIpMode86 ? 'ivb on' : 'ivb', 'โหมดชื่อออริจินัล 100%: ' + (K.pubIpMode86 ? 'เปิดอยู่' : 'ปิดอยู่ (เล่นส่วนตัว)'));
 bIp.type = 'button';
 bIp.addEventListener('click', function () {
 setPubIpMode86(!K.pubIpMode86);
 if (typeof hubRender6 === 'function') hubRender6();
 });
 rIp.appendChild(bIp);
 ipBox.appendChild(rIp);
 body.appendChild(ipBox);

 var sBox = el('div', 'h6box');
 sBox.appendChild(el('h3', null, 'สำรองและกู้คืนเซฟทั้งหมด (ครบ ' + P66_CORE.saveKeys.length + ' ส่วน รวมตีบวก +1..+15 & วังหลวง)'));
 sBox.appendChild(el('p', 'h6d', 'กด "สร้างรหัสเซฟ" เพื่อคัดลอกรหัสเก็บไว้ หรือวางรหัส YTP-SAVE-... เพื่อกู้คืนข้ามเครื่อง'));
 var ta = el('textarea', 'jh67Code');
 ta.rows = 3; ta.style.width = '100%'; ta.style.boxSizing = 'border-box'; ta.style.fontSize = '11px';
 ta.placeholder = 'YTP-SAVE-...'; ta.value = saveTaKeep;
 ta.addEventListener('input', function () { saveTaKeep = ta.value; });
 ta.addEventListener('keydown', function (e) { e.stopPropagation(); });
 sBox.appendChild(ta);

 var rS = el('div', 'ivRow');
 var bEx = el('button', 'ivb go', 'สร้างรหัสเซฟ'); bEx.type = 'button';
 bEx.addEventListener('click', function () {
 ta.value = saveTaKeep = P66_CORE.exportSave();
 try { ta.focus(); ta.select(); } catch (e) {}
 try {
 if (navigator.clipboard && navigator.clipboard.writeText) {
 navigator.clipboard.writeText(ta.value).then(function () {
 if (typeof toast === 'function') toast('คัดลอกรหัสเซฟแล้ว', 'รวมข้อมูลครบ ' + P66_CORE.saveKeys.length + ' ส่วน');
 }, function () {});
 }
 } catch (e) {}
 });
 var armImp = false;
 var bIm = el('button', 'ivb del', 'กู้คืนจากรหัสนี้'); bIm.type = 'button';
 bIm.addEventListener('click', function () {
 if (!armImp) { armImp = true; bIm.textContent = 'แตะอีกครั้งเพื่อยืนยันการกู้คืน'; return; }
 var res = P66_CORE.importSave(ta.value);
 if (typeof toast === 'function') toast(res.ok ? 'กู้คืนเซฟ' : 'กู้คืนไม่สำเร็จ', res.msg);
 armImp = false; bIm.textContent = 'กู้คืนจากรหัสนี้';
 if (res.ok) setTimeout(function () { try { location.reload(); } catch (e) {} }, 900);
 });
 rS.append(bEx, bIm);
 sBox.appendChild(rS);
 body.appendChild(sBox);
 }
 }
 return function () {
 /* ============================================================================
 * SECTION 3 — CLEAN 5-TAB "สมุดจอมยุทธ" (#hub6) + RESTORED SETTINGS TAB [B4]
 * ============================================================================ */
 K.CLEAN_HUB_TABS = [
 ['q', 'ภารกิจ'],
 ['battle', 'ศึก & ประลอง'],
 ['m', 'พาหนะ · สัตว์เลี้ยง · ชุด'],
 ['codex', 'ฉายา · สารานุกรม'],
 ['settings', 'ตั้งค่า · เสียง · เซฟ']
 ];
 battleSub = 'war';
 codexSub = 'titles';
 setSub = 'gfx';
 saveTaKeep = '';
 if (typeof hubOpen6 === 'function') {
 _ho86 = hubOpen6;
 hubOpen6 = function (tab) {
 var mapped = tab;
 if (isOn()) {
 /* [B22] Suppress automatic Qi Yu modal popup in the middle of Guild War */
 if (tab === 'qy' && isWarNow()) return false;
 if (tab === 'qy' && typeof JIANGHU66 === 'object' && JIANGHU66 && JIANGHU66.state && JIANGHU66.state.activeQiyu) {
 return openNpcDialog('qiyu', null, 'วาสนาลับยุทธภพ');
 }
 if (tab) mapped = mapLegacyHubTab(tab);
 }
 return _ho86.call(this, mapped);
 };
 }
 if (typeof hubRender6 === 'function') {
 _hr86 = hubRender6;
 hubRender6 = function () {
 if (!isOn()) return _hr86.apply(this, arguments);
 var body = byId('hub6Body'), tabs = byId('hub6Tabs');
 if (!body || !tabs || !P) return _hr86.apply(this, arguments);
 injectStyles();

 var cur = mapLegacyHubTab(typeof hubTab6 !== 'undefined' ? hubTab6 : 'q');
 if (cur !== 'q' && cur !== 'battle' && cur !== 'm' && cur !== 'codex' && cur !== 'settings') cur = 'q';
 if (typeof hubTab6 !== 'undefined') hubTab6 = cur;

 body.innerHTML = '';
 tabs.innerHTML = '';
 K.CLEAN_HUB_TABS.forEach(function (pair) {
 var b = el('button', pair[0] === cur ? 'on' : '', pair[1]);
 b.type = 'button';
 b.addEventListener('click', function (e) {
 e.preventDefault();
 if (typeof hubTab6 !== 'undefined') hubTab6 = pair[0];
 hubRender6();
 });
 tabs.appendChild(b);
 });

 var subEl = byId('hub6Sub');
 if (subEl && typeof S6 === 'object' && S6) {
 var pct = (typeof codexPct6 === 'function') ? codexPct6().all : 0;
 subEl.textContent = 'ตำลึง ' + (S6.silver | 0) + ' · เกียรติยศ ' + (S6.honor | 0) + ' · สารานุกรม ' + pct + '%' + (S6.title && typeof TT6 === 'object' && TT6[S6.title] ? ' · ฉายา ' + TT6[S6.title].n : '');
 }

 if (cur === 'q') renderCleanQuestTab(body);
 else if (cur === 'battle') renderCleanBattleTab(body);
 else if (cur === 'm') renderCleanMountsTab(body);
 else if (cur === 'codex') renderCleanCodexTab(body);
 else if (cur === 'settings') renderCleanSettingsTab(body);
 };
 }
 };
}

/* [B21] เมนูหยุดเกมแบ่งหมวด, คำใบ้ผลิต, wReset สะอาด · was 08f lines 4690–4844 */
function m87_menu(K) {
 'use strict';
 var byId = K.byId, el = K.el, hasDom = K.hasDom, isOn = K.isOn;
 var hideAllTooltips86 = K.lazy('hideAllTooltips86'), injectStyles = K.lazy('injectStyles'), setWarClarity86 = K.lazy('setWarClarity86'), updateWarVisBtn86 = K.lazy('updateWarVisBtn86');
 var closeNpcDialog = K.lazy('closeNpcDialog'), closeWarResultModal86 = K.lazy('closeWarResultModal86'), openNpcDialog = K.lazy('openNpcDialog'), setPubIpMode86 = K.lazy('setPubIpMode86');
 var clearTargetLock86 = K.lazy('clearTargetLock86'), defaultMile86 = K.lazy('defaultMile86');
 var _om86, _cr86, _wr86, _rd86;
 /* ============================================================================
 * SECTION 4 — CATEGORIZED PAUSE MENU (#menu), CRAFT HINT & CLEAN wReset [B21]
 * ============================================================================ */
 function organizePauseMenu() {
 if (!isOn() || !hasDom()) return;
 var menu = byId('menu');
 if (!menu) return;
 var btns = menu.querySelector('.btns');
 if (!btns || btns.getAttribute('data-ui86-org') === '1') return;
 injectStyles();

 var mw = byId('mWar84'); if (mw) mw.textContent = '⚔ ศึกกิลด์ · PK · ค่าหัว';
 var mh = byId('mHub6'); if (mh) mh.textContent = '📖 สมุดจอมยุทธ (O)';
 var mg = byId('mGfx67'); if (mg) mg.textContent = '⚙ ตั้งค่า (โมเดล · ภาพ · เซฟ)';

 var groups = [
 { id: 'top', ids: ['mGo'] },
 { id: 'nav', title: 'สำรวจ & กิจกรรม', ids: ['mWm', 'mInv', 'mHub6', 'mWar84'] },
 { id: 'char', title: 'ตัวละคร & การควบคุม', ids: ['mSc', 'mGd', 'mAb', 'mKeys', 'mUi'] },
 { id: 'sys', title: 'ระบบ & เสียง', ids: ['mGfx67', 'mSnd', 'mAud6', 'mFs', 'mDev'] },
 { id: 'danger', ids: ['mReset'] }
 ];

 var moved = new Set();
 var frag = document.createDocumentFragment();

 groups.forEach(function (g) {
 var found = [];
 g.ids.forEach(function (id) {
 var b = byId(id);
 if (b && b.parentNode === btns) { found.push(b); moved.add(b); }
 });
 if (!found.length) return;
 if (g.id === 'top') {
 var wT = el('div', 'm86-top'); found.forEach(function (b) { wT.appendChild(b); }); frag.appendChild(wT);
 } else if (g.id === 'danger') {
 var wD = el('div', 'm86-danger'); found.forEach(function (b) { wD.appendChild(b); }); frag.appendChild(wD);
 } else {
 var box = el('div', 'm86-grp'); box.appendChild(el('b', null, g.title));
 var gr = el('div', 'm86-grid'); found.forEach(function (b) { gr.appendChild(b); });
 box.appendChild(gr); frag.appendChild(box);
 }
 });

 var extras = [];
 Array.prototype.slice.call(btns.children).forEach(function (ch) { if (!moved.has(ch)) extras.push(ch); });
 if (extras.length) {
 var exBox = el('div', 'm86-grp'); exBox.appendChild(el('b', null, 'อื่นๆ'));
 var exGr = el('div', 'm86-grid'); extras.forEach(function (ch) { exGr.appendChild(ch); });
 exBox.appendChild(exGr); frag.appendChild(exBox);
 }

 btns.innerHTML = '';
 btns.style.display = 'block';
 var verTag = el('div', 'm86-ver', 'แพตช์ระบบ v8.6.16 · แมพกิจกรรมเฉพาะ (สมรภูมิ 30v30 / มหาสงคราม) + หน่วง 30 วิ & NPC ส่งออกทุกกิจกรรม');
 verTag.style.cssText = 'text-align:center;font-size:11px;color:#8ee8d4;opacity:.85;margin-top:8px';
 frag.appendChild(verTag);
 btns.appendChild(frag);
 btns.setAttribute('data-ui86-org', '1');
 }
 K.export({ organizePauseMenu: organizePauseMenu });
 return function () {
 if (typeof openMenu === 'function') {
 _om86 = openMenu;
 openMenu = function () {
 var r = _om86.apply(this, arguments);
 try { organizePauseMenu(); } catch (e) {}
 return r;
 };
 }
 if (typeof crRender === 'function') {
 _cr86 = crRender;
 crRender = function (body) {
 var r = _cr86.apply(this, arguments);
 try {
 if (isOn() && body && hasDom()) {
 var tip = el('div', 'crBox');
 tip.appendChild(el('div', 'ivK', '⚒ ต้องการตีบวกอุปกรณ์ (+1 ถึง +15) หรือรับอาวุธฝึกหัด? คุยกับ "ช่างตีเหล็ก" ในเมืองการค้าได้เลย'));
 if (typeof devOn === 'function' && devOn()) {
 var rB = el('div', 'ivRow');
 var b = el('button', 'ivb go', 'โหมดทดสอบ: เปิดหน้าช่างตีเหล็กทันที'); b.type = 'button';
 b.addEventListener('click', function () {
 if (typeof invClose === 'function') invClose();
 K.smithSub = 'forge';
 openNpcDialog('smith', null, 'ช่างตีเหล็กเทพศาสตรา');
 });
 rB.appendChild(b); tip.appendChild(rB);
 }
 body.appendChild(tip);
 }
 } catch (e) {}
 return r;
 };
 }
 /* [B21] Cleanly wipe 07b Living Jianghu state (caravan, Qi Yu, inn buff, tutorial, save key) + NPC dialog on wReset */
 if (typeof wReset === 'function') {
 _wr86 = wReset;
 wReset = function () {
 closeNpcDialog();
 hideAllTooltips86();
 try {
 if (typeof P === 'object' && P) {
 P._c86dParryE = 0; P._c86dCrit = 0; P._c86dCritD = 0; P._c86dQiMul = 1;
 P._ng86dParryE = 0; P._ng86dCrit = 0; P._ng86dCritD = 0; P._ng86dQiMul = 1; P._ng86dSkMul = 1;
 P._ng86Cd1 = 0; P._ng86WindNextT = 0; P._ng86CloudQrT = 0; P._gcDrop86 = false; P._wasFlyW86 = false;
 P.potCd = 0;
 }
 if (typeof resetFlag !== 'undefined') resetFlag = false;
 } catch (e) {}
 try {
 if (typeof JIANGHU66 === 'object' && JIANGHU66 && JIANGHU66.state) {
 var st = JIANGHU66.state;
 if (st.caravan && typeof JIANGHU66.endCaravan === 'function') {
 st.caravan = null;
 }
 st.tutStep = 0; st.tutHide = false;
 st.innBuffT = 0; st.innBuffType = '';
 st.spyBonusZ = null; st.spyBonusT = 0;
 st.activeQiyu = null; st.at = null; st.rumor = '';
 if (typeof fighters !== 'undefined') {
 for (var i = fighters.length - 1; i >= 0; i--) {
 if (fighters[i] && (fighters[i].bandit67 || fighters[i].guard67)) fighters.splice(i, 1);
 }
 }
 try { localStorage.removeItem('yuttapop-jh67-v1'); } catch (e) {}
 }
 } catch (e) {}
 closeWarResultModal86();
 clearTargetLock86();
 K.warRally86 = 'auto';
 K.mileSt86 = defaultMile86();
 try { localStorage.removeItem(K.MILE_KEY86); } catch (e) {}
 return _wr86.apply(this, arguments);
 };
 }
 if (typeof renderDev === 'function') {
 _rd86 = renderDev;
 renderDev = function () {
 var r = _rd86.apply(this, arguments);
 try {
 var elD = byId('devBody');
 if (!elD || typeof dvSec !== 'function' || typeof dvBt !== 'function') return r;
 var g = dvSec(elD, 'แมพกิจกรรมเฉพาะ + หน่วงออก 30 วิ + NPC ส่งออก + 30v30 ยุทธวิธี (v8.6.16)', 'กดปัดป้องค้างแล้วกดโจมตี/สกิลได้ (ปล่อยกาดมาตีแล้วกาดต่ออัตโนมัติ) + อาจารย์ปราณ/วิชาครบ 8 สำนัก + แก้ UI ซ้อน + แตะมินิแมพขยาย');
 dvBt(g, 'เปิดใช้ UI86: ' + (K.ON86 ? 'เปิด' : 'ปิด'), K.ON86, function () { K.ON86 = !K.ON86; updateWarVisBtn86(); });
 dvBt(g, 'โหมดดูง่าย 30v30: ' + (K.warClarity86 ? 'เปิด' : 'ปิด'), K.warClarity86, function () { setWarClarity86(!K.warClarity86); });
 dvBt(g, 'โหมดเปิดสาธารณะ (Original IP): ' + (K.pubIpMode86 ? 'เปิด' : 'ปิด'), K.pubIpMode86, function () { setPubIpMode86(!K.pubIpMode86); });
 [['inn', 'โรงเตี๊ยม'], ['smith', 'ช่างตีเหล็ก'], ['bm', 'ตลาดมืด'], ['registrar', 'เจ้ากรมอาลักษณ์'], ['warden', 'เจ้ากรมปราบปราม'], ['censor', 'ขุนนางตรวจการ'], ['teller', 'ผู้เฒ่าเล่านิทาน'], ['sectNg', 'อาจารย์ถ่ายทอดปราณ'], ['sectSk', 'อาจารย์ถ่ายทอดวิชา'], ['wayInn', 'โรงเตี๊ยมกลางทาง']].forEach(function (pair) {
 dvBt(g, 'คุย: ' + pair[1], false, function () {
 if (typeof devClose === 'function') devClose();
 openNpcDialog(pair[0], null, pair[1]);
 });
 });
 } catch (e) {}
 return r;
 };
 }
 };
}

/* [F10] เส้นทางจอมยุทธ 8 ขั้น · was 08f lines 5553–5681 */
function m87_milestones(K) {
 'use strict';
 var getCultRec86 = K.lazy('getCultRec86');
 var MILESTONES86;
 function defaultMile86() { return { v: 1, claimed: {}, flags: {} }; }
 function loadMile86() {
 K.mileSt86 = defaultMile86();
 try {
 var raw = localStorage.getItem(K.MILE_KEY86);
 if (raw) {
 var o = JSON.parse(raw);
 if (o && typeof o === 'object') {
 if (o.claimed && typeof o.claimed === 'object') K.mileSt86.claimed = o.claimed;
 if (o.flags && typeof o.flags === 'object') K.mileSt86.flags = o.flags;
 }
 }
 } catch (e) {}
 }
 function saveMile86() { try { localStorage.setItem(K.MILE_KEY86, JSON.stringify(K.mileSt86)); } catch (e) {} }
 function markMilestoneFlag86(flag) {
 if (!flag) return;
 if (!K.mileSt86.flags[flag]) {
 K.mileSt86.flags[flag] = true;
 saveMile86();
 }
 }
 function getMilestoneStatus86() {
 var out = [], done = 0, ready = 0;
 for (var i = 0; i < MILESTONES86.length; i++) {
 var m = MILESTONES86[i];
 var met = false;
 try { met = !!m.check(); } catch (e) {}
 var claimed = !!K.mileSt86.claimed[m.id];
 if (claimed) done++;
 else if (met) ready++;
 out.push({ def: m, met: met, claimed: claimed });
 }
 return { list: out, done: done, total: MILESTONES86.length, ready: ready };
 }
 function claimMilestone86(id) {
 var m = null;
 for (var i = 0; i < MILESTONES86.length; i++) if (MILESTONES86[i].id === id) { m = MILESTONES86[i]; break; }
 if (!m) return { ok: false, msg: 'ไม่พบภารกิจ' };
 if (K.mileSt86.claimed[id]) return { ok: false, msg: 'รับรางวัลไปแล้ว' };
 var devFree = (typeof devOn === 'function' && devOn() && P && P.devNoCd);
 if (!devFree && !m.check()) return { ok: false, msg: 'ยังไม่ผ่านเงื่อนไข' };

 K.mileSt86.claimed[id] = true;
 saveMile86();
 if (m.silver > 0 && typeof giveSilver6 === 'function') giveSilver6(m.silver);
 else if (m.silver > 0 && typeof S6 === 'object' && S6) { S6.silver = (S6.silver | 0) + m.silver; if (typeof s6Save === 'function') s6Save(); }
 if (m.honor > 0 && typeof giveHonor6 === 'function') giveHonor6(m.honor);
 else if (m.honor > 0 && typeof S6 === 'object' && S6) { S6.honor = (S6.honor | 0) + m.honor; if (typeof s6Save === 'function') s6Save(); }
 if (m.pool > 0 && typeof CULT86 === 'object' && CULT86 && CULT86.state) {
 CULT86.state().pool = (CULT86.state().pool || 0) + m.pool;
 if (CULT86.save) CULT86.save();
 }
 if (m.charm > 0 && typeof PK84 === 'object' && PK84 && PK84.state) {
 PK84.state.protectCharms = (PK84.state.protectCharms | 0) + m.charm;
 if (PK84.save) PK84.save();
 }
 if (m.frag > 0 && typeof W3 === 'object' && W3) {
 W3.frag = (W3.frag | 0) + m.frag;
 if (typeof wSave === 'function') wSave();
 }
 if (typeof toast === 'function') toast('รับรางวัลเส้นทางจอมยุทธ!', m.title + ' · ' + m.rewardTxt);
 if (typeof sfx === 'function') sfx('lvl');
 return { ok: true, id: id };
 }
 K.export({ defaultMile86: defaultMile86, markMilestoneFlag86: markMilestoneFlag86, getMilestoneStatus86: getMilestoneStatus86, claimMilestone86: claimMilestone86 });
 return function () {
 /* ============================================================================
 * [F10] MAIN MILESTONE JOURNEY (`เส้นทางจอมยุทธ 8 ขั้น`)
 * ============================================================================ */
 K.MILE_KEY86 = 'yuttapop-mile86-v1';
 K.mileSt86 = defaultMile86();
 loadMile86();
 MILESTONES86 = [
 { id: 'm1_start', title: '1. ก้าวแรกสู่ยุทธภพ', desc: 'ผ่านบทเรียนพื้นฐาน 1 ขั้น หรือสังหารศัตรูครบ 3 คน',
 rewardTxt: '+200 ตำลึง · +1,500 พลังฝึก', silver: 200, honor: 0, pool: 1500,
 check: function () {
 var tut = (typeof JIANGHU66 === 'object' && JIANGHU66 && JIANGHU66.state) ? (JIANGHU66.state.tutStep | 0) : 0;
 var kl = (typeof P === 'object' && P) ? (P.kills | 0) : 0;
 return tut >= 1 || kl >= 3 || !!K.mileSt86.flags.start;
 } },
 { id: 'm2_ng1_10', title: '2. รากฐานลมปราณขั้นต้น', desc: 'ฝึกปราณขั้นต้น (ปราณ 1) ให้ถึง Lv.10',
 rewardTxt: '+350 ตำลึง · +20 เกียรติยศ', silver: 350, honor: 20, pool: 0,
 check: function () {
 var r = getCultRec86(P);
 return !!(r && r.ng && r.ng[1] && r.ng[1].lv >= 10);
 } },
 { id: 'm3_tier2', title: '3. ศิษย์ระดับกลาง', desc: 'รับปราณ 2 จากอาจารย์ถ่ายทอดปราณ และปลดชุดวิชาที่ 2 จากอาจารย์ถ่ายทอดวิชา',
 rewardTxt: '+450 ตำลึง · +3,000 พลังฝึก', silver: 450, honor: 0, pool: 3000,
 check: function () {
 var r = getCultRec86(P);
 return !!(r && r.ng && r.ng[2] && r.ng[2].unl && r.sets && r.sets[1] && r.sets[1].unl);
 } },
 { id: 'm4_dungeon', title: '4. พิชิตดันเจี้ยนแรก', desc: 'ลงและผ่านดันเจี้ยนใดก็ได้ 1 ครั้ง (ถ้ำหยก / สุสานเพลิง / หุบเหวพิษ)',
 rewardTxt: '+600 ตำลึง · +35 เกียรติยศ', silver: 600, honor: 35, pool: 0,
 check: function () {
 var dg = (typeof S6 === 'object' && S6 && S6.st) ? (S6.st.dgClear | 0) : 0;
 return dg >= 1 || !!K.mileSt86.flags.dungeon;
 } },
 { id: 'm5_enhance', title: '5. ศาสตราคู่กาย', desc: 'ตีบวกอุปกรณ์ชิ้นใดก็ได้ที่ช่างตีเหล็กถึงอย่างน้อย +3',
 rewardTxt: '+500 ตำลึง · ยันต์กันแตก +1', silver: 500, honor: 0, pool: 0, charm: 1,
 check: function () {
 if (typeof PK84 === 'object' && PK84 && PK84.state && PK84.state.enh) {
 for (var k in PK84.state.enh) if ((PK84.state.enh[k].lv | 0) >= 3) return true;
 }
 if (typeof GEAR === 'object' && GEAR && GEAR.eq) {
 for (var s in GEAR.eq) if (GEAR.eq[s] && (GEAR.eq[s].enh | 0) >= 3) return true;
 }
 return false;
 } },
 { id: 'm6_tower', title: '6. ท้าทายหอคอยไร้สิ้นสุด', desc: 'ผ่านหอคอยไร้สิ้นสุดอย่างน้อยถึงชั้น 5',
 rewardTxt: '+750 ตำลึง · +50 เกียรติยศ', silver: 750, honor: 50, pool: 0,
 check: function () {
 var best = (typeof S6 === 'object' && S6 && S6.tw) ? (S6.tw.best | 0) : 0;
 return best >= 5;
 } },
 { id: 'm7_war', title: '7. ออกศึกชิงปราการกิลด์', desc: 'ร่วมศึกกิลด์ 3 ธง (10v10 / 20v20 / 30v30) จนจบ 1 แมตช์',
 rewardTxt: '+800 ตำลึง · +60 เกียรติยศ', silver: 800, honor: 60, pool: 0,
 check: function () {
 var w = (typeof PK84 === 'object' && PK84 && PK84.state) ? ((PK84.state.warWins | 0) + (PK84.state.warLosses | 0)) : 0;
 return w >= 1 || !!K.mileSt86.flags.warDone;
 } },
 { id: 'm8_master', title: '8. ยอดยุทธแห่งแผ่นดิน', desc: 'รับปราณขั้นสูง (ปราณ 3) หรือฝึกปราณขั้นใดก็ได้ถึง Lv.15',
 rewardTxt: '+1,500 ตำลึง · +120 เกียรติยศ · เศษคัมภีร์ +1', silver: 1500, honor: 120, pool: 0, frag: 1,
 check: function () {
 var r = getCultRec86(P);
 if (!r || !r.ng) return false;
 return !!(r.ng[3].unl || r.ng[1].lv >= 15 || r.ng[2].lv >= 15 || r.ng[3].lv >= 15);
 } }
 ];
 };
}

/* [B21] จัดเมนูหยุดเกมครั้งแรก · was 08f lines 6445–6445 */
function m87_menuInit(K) {
 'use strict';
 var isOn = K.isOn;
 var organizePauseMenu = K.lazy('organizePauseMenu');
 return function () {
 try { if (isOn()) organizePauseMenu(); } catch (e) {}
 };
}
/* ==== [Claude 8.7] END 08f-merge ==== */
