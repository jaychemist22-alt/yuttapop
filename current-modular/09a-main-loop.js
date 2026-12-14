/* ยุทธภพพเนจร v6 (v3-modular) · 09a-main-loop.js
   สายแพตช์ตามลำดับ ส่วนแรก (เฟส 1.x ถึง 4.1): โค้ดที่ต้องรันตามลำดับเดิม เช่น ตัวห่อฟังก์ชันหลายชั้น การผูกปุ่ม การเริ่มประชากร และฟังก์ชันของหมวดนี้ทั้งหมด
   ไฟล์ทั้งหมดโหลดด้วย <script src> ตามลำดับใน index.html และใช้ตัวแปรร่วมกัน (classic script, ไม่ใช่ ES module)
   ดูว่าฟังก์ชันไหนอยู่ไฟล์ไหนได้ใน FILE_MAP.md */

for(const k in SCH){SCH[k].feint=Object.assign({t:'feint',aim:'line',cost:12,cd:3.5},FEINT[k]);SCH[k].pp=PARRYFX[k]}
for(const k in G360)for(const i in G360[k]){const S=SCH[k].sets[i];S.guard360=true;S.guardSpd=G360[k][i];S.d+=' · ปัดป้องรอบทิศ 360°'+(G360[k][i]?' (เดินได้ '+Math.round(G360[k][i]*100)+'%)':' (ยืนนิ่ง)')}
for(const key in P25){const [k,i,s]=key.split('.'),S=SCH[k].sets[+i].sk[s];const o=P25[key];if(o.t&&o.t!==S.t){delete S.spd;delete S.w;delete S.kb;delete S.pierce;delete S.n3;delete S.spread}Object.assign(S,o)}

const SCKEYS=Object.keys(SCH);
let P=null,state='title',gt=0,camX=SP.x,camY=SP.y,scale=1,dpr=1,last=0,hitStop=0,shk=0,frame=0,castQ=null,atkHeld=false,mouseAtk=false,mouseW=null,aim=null,saveT=0,uiT=0;
var KBA=[
 ['up','เดินขึ้น',['KeyW','ArrowUp'],'w',0],
 ['down','เดินลง',['KeyS','ArrowDown'],'s',0],
 ['left','เดินซ้าย',['KeyA','ArrowLeft'],'a',0],
 ['right','เดินขวา',['KeyD','ArrowRight'],'d',0],
 ['run','ตัวเบา วิ่งเร็ว (กดค้าง)',['ShiftLeft','ShiftRight'],'shift',0],
 /* [Claude 9.0] V = qinggong dash, Space = jump, guard = right mouse / left Alt (ST_LEGACY keeps the old rows) */
 leg90()?['vault','เหินเวหา',['KeyV'],'v',0]:['vault','แดชตัวเบา (แตะสั้น กดค้างไกล · กดปุ่มเดินทิศเดิมสองครั้ง)',['KeyV'],'v',0],
 ...(leg90()?[]:[['jump','กระโดด (กดค้างยิ่งสูงไกล)',['Space'],' ',0]]),
 ['atk','โจมตี',['KeyJ'],'j',1],
 leg90()?['parry','ปัดป้อง (กดค้าง)',['Space'],' ',1]:['parry','ปัดป้อง (คลิกขวาค้าง หรือ Alt ซ้าย)',[],'alt',1],
 ['s1','ท่าที่ 1',['Digit1','KeyL'],'l',1],
 ['s2','ท่าที่ 2',['Digit2','KeyU'],'u',1],
 /* [Claude 9.0] 1/2/3 skills (3 uses Qi), R ult (full rage), Q feint, E set switch, K auto-guard, G invite; the old K dash is the qinggong dash V */
 ...(leg90()?[['s3','ท่าไม้ตาย (ใช้โทสะเต็ม)',['Digit3','KeyI'],'i',1],['feint','ท่าหลอก',['KeyE'],'e',1],['dash','ก้าวหลบ',['KeyK'],'k',1],['set','สลับชุดวิชา',['KeyQ'],'q',1],['ab','กันอัตโนมัติ เปิด/ปิด',['KeyG'],'g',1]]
  :[['s3','ท่าที่ 3 (ใช้ลมปราณ)',['Digit3','KeyI'],'i',1],['ult','ท่าไม้ตาย (ใช้โทสะเต็ม 100)',['KeyR'],'ult9',1],['feint','ท่าหลอก',['KeyQ'],'e',1],['set','สลับชุดวิชา',['KeyE'],'q',1],['ab','กันอัตโนมัติ เปิด/ปิด',['KeyK'],'g',1]]),
 ['med','นั่งสมาธิ',['KeyM'],'m',2],
 ['skills','หน้าวิชา',['KeyB','Tab'],'b',2],
 ['map','แผนที่โลก',['KeyN'],'n',2],
 leg90()?['invite','ชวนศิษย์เข้าทีม',['KeyR'],'r',2]:['invite','ชวนศิษย์เข้าทีม',['KeyG'],'r',2],
 ['talk','คารวะยอดฝีมือ',['KeyT'],'t',2],
 ['menu','เมนู พักเกม',['KeyP'],'p',2],
 ['keys','ดูปุ่มทั้งหมด',['KeyH','F1'],'h',2],
 ['inv','สถานะตัวละครและอุปกรณ์',['KeyC'],'c',2],
 ['zoomIn','ซูมเข้า',['Equal','NumpadAdd'],'=',2],
 ['zoomOut','ซูมออก มองกว้าง',['Minus','NumpadSubtract'],'-',2],
 ['gather','เก็บวัตถุดิบ',['KeyF'],'f',2],
 ['potion','ดื่มยาด่วน',['Digit4','KeyY'],'y',2],
 ['lfForm','เปลี่ยนร่างหลัวเฟิง (โหมดทดสอบ)',['KeyX','Digit5'],'x',1],
 ['lfMount','เรียกหรือลงยาน (โหมด GM)',['KeyZ','Digit6'],'z',1]
];var KBMOVED90=['s3','ult','feint','dash','set','ab','invite','vault','jump','parry'];for(const r of KBA){KBI[r[0]]=r;for(const c of r[2])KBDEF.add(c)}
kbLoad();
addEventListener('keydown',e=>{
 if(KBcap){kbCapture(e);return}
 const c=e.code;if(!c||e.isComposing)return;
 if(state==='keys'){kbScrKey(e);return}
 if(!KBREMAP.has(state))return;
 if(INMODE==='auto'&&state==='play'&&!document.body.classList.contains('pc'))setPc(true);
 const a=KBC[c];
 if(!a){if(KBDEF.has(c)){kbSetKey(e,'');if(state==='play'&&e.preventDefault)e.preventDefault()}return}
 if(a==='keys'){if((state==='play'||state==='menu')&&!e.repeat){kbStop(e);kbOpen()}else if(e.preventDefault)e.preventDefault();return}
 const k=kbCanon(a);kbSetKey(e,k);if(!e.repeat)KBdown[c]=k;
 if(state==='play'&&e.preventDefault)e.preventDefault();
},true);
addEventListener('pointerdown',e=>{if(INMODE!=='auto')return;if(e.pointerType==='mouse')setPc(true);else if(e.pointerType==='touch'||e.pointerType==='pen')setPc(false)},true);
addEventListener('pointermove',e=>{if(INMODE!=='auto'||e.pointerType!=='mouse'||document.body.classList.contains('pc'))return;if(kbPm==null){kbPm={x:e.clientX,y:e.clientY};return}if(Math.abs(e.clientX-kbPm.x)+Math.abs(e.clientY-kbPm.y)>12)setPc(true)},true);
addEventListener('touchstart',()=>{if(INMODE==='auto')setPc(false)},{capture:true,passive:true});
addEventListener('keydown',e=>{
 const k=e.key.toLowerCase();
 if(['arrowup','arrowdown','arrowleft','arrowright',' ','tab'].includes(k)||(k==='alt'&&state==='play'))e.preventDefault();
 if(e.repeat){keys.add(k);return}
 keys.add(k);
 if(k==='escape'||k==='p'){if(state==='play')openMenu();else if(state==='menu'||state==='skills')resume();else if(state==='school')schoolBack();return}
 if(state==='title'&&(k==='enter'||k===' ')){start();return}
 if(state!=='play')return;
 if(!leg90()&&qgKey90(k)){}/* [Claude 9.0] */else if(k==='e')keyCast('feint');else if(k==='k')keyCast('dash');else if(k==='v')vaultQ=gt+.3;else if(k==='l'||k==='1')keyCast('s1');else if(k==='u'||k==='2')keyCast('s2');else if(k==='i'||k==='3')keyCast('s3');else if(k==='ult9'&&!leg90())keyCast('ult');
 else if(k==='q'){const i=nextSet(P);if(i>=0)switchSet(P,i)}else if(k==='m')toggleMed();else if(k==='g')toggleAB();else if(k==='b'||k==='tab')openSkills();
});
addEventListener('blur',()=>clearInput());
let speedZoom91=0;
function cameraScale91(){return scale*(1+zoomK+(leg90()?0:speedZoom91))}
function mouseAim91(e){
 const s=leg90()?scale:cameraScale91();
 mouseW={x:camX+(e.clientX-innerWidth/2)/s,y:camY+(e.clientY-innerHeight/2)/s};
}
cv.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')mouseAim91(e)});
cv.addEventListener('pointercancel',e=>{if(!leg90()&&e.pointerType==='mouse')mouseAtk=mouseParry=false});
cv.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&state==='play'){if(!leg90())mouseAim91(e);if(e.button===0)mouseAtk=true;else if(e.button===2)mouseParry=true}});
addEventListener('pointerup',e=>{if(e.pointerType==='mouse'){if(e.button===2)mouseParry=false;else mouseAtk=false}});
cv.addEventListener('mousedown',e=>{if(e.button===2&&state==='play')mouseParry=true});
sz.addEventListener('pointerdown',e=>{if(stick.id!==null||state!=='play')return;e.preventDefault();stick.id=e.pointerId;try{sz.setPointerCapture(e.pointerId)}catch(_){}
 stick.ox=e.clientX;stick.oy=e.clientY;stick.dx=stick.dy=0;stk.style.left=e.clientX+'px';stk.style.top=e.clientY+'px';stk.classList.add('act');knob.style.transform=''});
sz.addEventListener('pointermove',e=>{if(e.pointerId!==stick.id)return;let dx=e.clientX-stick.ox,dy=e.clientY-stick.oy;const L=Math.hypot(dx,dy);
 if(L>SR){const k=(L-SR)/L;stick.ox+=dx*k;stick.oy+=dy*k;dx-=dx*k;dy-=dy*k;stk.style.left=stick.ox+'px';stk.style.top=stick.oy+'px'}
 knob.style.transform=`translate(${dx}px,${dy}px)`;stick.dx=dx/SR;stick.dy=dy/SR});
sz.addEventListener('pointerup',stickEnd);
document.querySelectorAll('.b[data-k]').forEach(b=>{const k=b.dataset.k;
 b.addEventListener('pointerdown',e=>{e.preventDefault();if(state!=='play'||!P||P.dead)return;if(!leg90()&&e.pointerType==='mouse'&&document.body.classList.contains('pc'))return;/* [Claude 9.0] the PC bar is for hover only */try{b.setPointerCapture(e.pointerId)}catch(_){}b.classList.add('on');
 if(k==='atk'){atkHeld=true;return}
 const r=b.getBoundingClientRect();aim={k,id:e.pointerId,cx:r.left+r.width/2,cy:r.top+r.height/2,dx:0,dy:0,act:false,cancel:false,t0:performance.now()};
 if(skOf(P,k).aim!=='self')cancelEl.classList.add('show')});
 b.addEventListener('pointermove',e=>{if(!aim||aim.id!==e.pointerId)return;aim.dx=e.clientX-aim.cx;aim.dy=e.clientY-aim.cy;if(Math.hypot(aim.dx,aim.dy)>16)aim.act=true;
 const cr=cancelEl.getBoundingClientRect();aim.cancel=cancelEl.classList.contains('show')&&e.clientX>cr.left-6&&e.clientX<cr.right+6&&e.clientY>cr.top-6&&e.clientY<cr.bottom+6;cancelEl.classList.toggle('hot',aim.cancel)});
 const up=e=>{b.classList.remove('on');if(k==='atk'){atkHeld=false;return}if(!aim||aim.id!==e.pointerId)return;const a=aim;aim=null;cancelEl.classList.remove('show','hot');
 if(a.cancel||e.type==='pointercancel')return;
 if(!leg90()&&pvSoft90(k))return;/* [Claude 9.0] not ready: the hold was only a range preview (no cast, no 'no' sound) */
 /* 6.5: held still 0.8 s or more and let go without aiming = the player only read the skill card, so no cast */
 if(typeof SKILLCARD_WUXIA!=='undefined'&&SKILLCARD_WUXIA.heldTooLong(a.t0,a.act))return;
 if(a.act&&skOf(P,k).aim!=='self')queueCast(k,a.dx,a.dy,Math.min(1,Math.hypot(a.dx,a.dy)/AIMR));else queueCast(k)};
 b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);
 b.addEventListener('lostpointercapture',()=>{b.classList.remove('on');if(k==='atk')atkHeld=false});
 /* [Claude 9.0] PC: pointing at a bar button shows that skill's range (dashed when not ready) */
 b.addEventListener('pointerenter',e=>{if(e.pointerType!=='mouse'||leg90()||k==='atk'||k==='dash'||state!=='play'||!P||P.dead||!skOf(P,k))return;pvAim90={k:k,src:'hover',dx:0,dy:0,act:false,cancel:false,pc:true}});
 b.addEventListener('pointerleave',()=>{if(pvAim90&&pvAim90.src==='hover'&&pvAim90.k===k)pvAim90=null});
});
{const bp=$('bP');let px0=0,py0=0;
 const pd=e=>{e.preventDefault();if(state!=='play'||!P||P.dead)return;try{bp.setPointerCapture(e.pointerId)}catch(_){}padParry=true;padPDir=null;px0=e.clientX;py0=e.clientY};
 const pu=()=>{padParry=false;padPDir=null};
 bp.addEventListener('pointermove',e=>{if(!padParry)return;const dx=e.clientX-px0,dy=e.clientY-py0;if(Math.hypot(dx,dy)>14)padPDir=Math.atan2(dy,dx)});
 bp.addEventListener('pointerdown',pd);bp.addEventListener('pointerup',pu);bp.addEventListener('pointercancel',pu);bp.addEventListener('lostpointercapture',pu);}
{const bq=$('bQ');let t0=0;
 bq.addEventListener('pointerdown',e=>{e.preventDefault();if(state!=='play'||!P||P.dead)return;try{bq.setPointerCapture(e.pointerId)}catch(_){}t0=performance.now();bqOn=true;padQg=true});
 const up=e=>{if(!bqOn)return;bqOn=false;padQg=false;if(e&&e.type==='pointerup'&&performance.now()-t0<250){if(leg90())vaultQ=gt+.3;else{jumpQ90=gt+.3;jumpAuto90=true}}};/* [Claude 9.0] tap = full jump */
 bq.addEventListener('pointerup',up);bq.addEventListener('pointercancel',up);bq.addEventListener('lostpointercapture',up);}

/* ---------- setup ---------- */
{const order=SCKEYS.slice().sort(()=>Math.random()-.5),gd0=Math.random()<.5?0:1;
BOTS.forEach(([name,hat],i)=>{const b=mkF({name,hat:!!hat,spdV:botSpd90(rand(.88,.95))/* [Claude 9.0] */});b.gd=(i+gd0)%2?'f':'m';b.L=1+(Math.random()*5|0);setSchool(b,order[i%order.length]);{const op=[0,1,2].filter(j=>setOpen(b,j));switchSet(b,pick(op),true)}b.sp=b.L-1;b.xp=Math.random()*need(b.L)*.6;b.kills=Math.max(0,b.L-1+(Math.random()*3|0));applyStats(b);botSpend(b);b.hp=b.mhp;b.qi=b.mqi;
 b.ai={think:0,dodge:0,tg:null,mode:'fight',strafe:Math.random()<.5?1:-1,aggro:rand(320,380),ag:2.4+b.L*.25,dodgeP:.25+b.L*.05,wp:null,stuck:0,medUntil:0,fleeT:0,order:Math.random()<.5?['s3','s1','s2']:['s1','s3','s2']};
 const s=freeSpot(SP,700);b.x=s.x;b.y=s.y;fighters.push(b)})}
for(let i=0;i<24;i++){const s=freeSpot();const tx=Math.floor(s.x/TILE),ty=Math.floor(s.y/TILE);herbs.push({x:s.x,y:s.y,k:near(tx,ty,[T.WATER],2)||Math.random()<.3?'qi':'hp',on:true,t:0,ph:Math.random()*6})}
const clouds=Array.from({length:7},()=>({x:Math.random()*WW,y:Math.random()*WH,rx:rand(220,420),ry:rand(120,220),v:rand(12,22)}));

/* ---------- chunks (1.7 pastel chibi world: soft grass, cobblestone streets, brick courtyard) ---------- */
const COL={[T.GRASS]:['#a9d98b','#a4d486','#afdd91','#a0d183'],[T.FOREST]:['#88c67b','#82c075','#8dcb80'],[T.SAND]:['#f4e3bb','#f1dfb5','#f6e7c3'],[T.WATER]:['#8fd0ec','#8acbe8'],[T.PATH]:['#ddd3c5','#d8cdbf','#e1d8cb'],[T.FLOOR]:['#f1e5d1','#ecdfca','#f4e9d7'],[T.ROCK]:['#b9b3c7','#b3adc1','#bfb9cc'],[T.BRIDGE]:['#ddb385']};
const mmImg=document.createElement('canvas');mmBuild();

/* ---------- HUD + live Buff/Debuff chips ---------- */
const hud={hpl:$('hpl'),hpw:$('hpw'),hpb:$('hpb'),hpt:$('hpt'),qib:$('qib'),qit:$('qit'),xpb:$('xpb'),realm:$('realm'),sk:$('sk'),sd:$('sd'),badge:$('spBadge'),zone:$('zone'),med:$('tMed'),dead:$('dead'),dt:$('dt'),buffs:$('buffs')};
const btn={dash:$('bD'),s1:$('b1'),s2:$('b2'),s3:$('b3'),ult:$('bR'),feint:$('bF')};/* [Claude 9.0] bR = ult */
$('bW').addEventListener('pointerdown',e=>{e.preventDefault();if(state!=='play'||!P||P.dead)return;const i=nextSet(P);if(i<0){txt(P.x,P.y-74,'วิชาที่ 2 เปิดที่ระดับ '+SETUNLOCK[1],'#ddd',13);sfx('no');return}if(!switchSet(P,i)){sfx('no')}});
const mm=$('mm'),mmc=mm.getContext('2d');

/* ---------- update ---------- */
function update(dt){
 gt+=dt;todNow=todPhase();stepObs(dt);
 for(const f of fighters){const I=f.isP?playerI():worldIntent91(f,dt);const ox=f.x,oy=f.y;stepF(f,dt,I);if(f.isP&&I.used)castQ=null;if(dt>0){f.vx=(f.x-ox)/dt;f.vy=(f.y-oy)/dt}else{f.vx=f.vy=0}
 animF(f,dt);
 if(f.ai){const tp=!!P&&f.ai.tg===P&&!f.dead;if(tp&&!f._tgP)f.alertT=.9;f._tgP=tp;if((I.mx||I.my)&&!f.dead&&!f.med&&Math.hypot(f.x-ox,f.y-oy)<dt*20)f.ai.stuck+=dt;else f.ai.stuck=Math.max(0,f.ai.stuck-dt)}}
 for(const f of fighters)f._vp=!P||f===P?2:visState(P,f);
 if(castQ&&gt>castQ.exp)castQ=null;
 for(const o of DUM){o.wob=Math.max(0,o.wob-dt*2.2);if(o.hitT>0)o.hitT-=dt;
 if(o.parryBreakT>0){o.parryBreakT-=dt;if(o.parryBreakT<=0){o.parryBreakT=0;o.parryE=o.mParryE}}
 else if(o.parryE<o.mParryE&&(!o.parryAlways||gt-(o.lastHitT||-99)>4))o.parryE=Math.min(o.mParryE,Math.max(0,o.parryE)+18*dt);
 o.parry=o.parryAlways&&o.parryBreakT<=0}
 if(!leg6())projTick69(dt);else for(let i=projs.length-1;i>=0;i--){const p=projs[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;
 if(Math.random()<(p.st==='needle'?.3:.8)*fxQ)addP(p.x+rand(-8,8),p.y-18+rand(-8,8),-p.vx*.05,-p.vy*.05,.3,0,PCOL[p.st]||'#aef4ff',rand(1.5,3),0,true);
 if(tAt(Math.floor(p.x/TILE),Math.floor(p.y/TILE))===T.ROCK)p.life=0;
 if(p.tg&&!p.tg.dead){const ta=Math.atan2(p.tg.y-p.y,p.tg.x-p.x),ca=Math.atan2(p.vy,p.vx);let da=ta-ca;da=Math.atan2(Math.sin(da),Math.cos(da));const na=ca+clamp(da,-7*dt,7*dt);p.vx=Math.cos(na)*p.spd;p.vy=Math.sin(na)*p.spd;p.a=na}
 if(!p.feint&&p.life>0&&!inSafe(p.x,p.y)){if(!p.hitO)p.hitO=new Set();if(hitObs(p.own,p.x,p.y,Math.max(6,p.w*.6),p.dmg*.8,{set:p.hitO,rockBreak:p.rb,fire:p.st==='fire'})&&!p.pierce&&!p.tg)p.life=0}
 for(const g of TGT(p.own)){if(g===p.own||g.dead||p.hit.has(g)||(p.pierce&&p.hit.size>=capOf(p.cc))||(p.only&&g!==p.only))continue;if((g.x-p.x)**2+(g.y-p.y)**2<(g.r+p.w)**2){p.hit.add(g);if(p.feint)feintHit(p.own,g,p.feint,p.dmg);else hurt(p.own,g,p.dmg,p.kb,p.a,p.stun,{dt6:p.dt6,slow:p.slow,dotSet:p.dot,drain:p.drain,dotC:p.st==='fire'?'#ffb070':null,ult:p.ult,cc:p.cc,proj90:1,s90:p.s90/* [Claude 9.0] */});if(!p.pierce){p.life=0;break}}}
 if(p.life<=0)projs.splice(i,1)}
 for(let i=slams.length-1;i>=0;i--){const s=slams[i];s.t-=dt;if(s.trk&&!s.trk.dead){s.x+=(s.trk.x-s.x)*Math.min(1,dt*6);s.y+=(s.trk.y-s.y)*Math.min(1,dt*6)}if(s.t<=0){boom(s);slams.splice(i,1)}}
 for(const h of herbs){if(!h.on){h.t-=dt;if(h.t<=0)h.on=true;continue}
 for(const f of fighters){if(f.dead||Math.hypot(f.x-h.x,f.y-h.y)>28)continue;h.on=false;h.t=25;
 if(h.k==='hp'){f.hp=Math.min(f.mhp,f.hp+45);txt(f.x,f.y-70,'+45 พลังชีวิต','#ff9a8a',14)}else{f.qi=Math.min(f.mqi,f.qi+50);txt(f.x,f.y-70,'+50 ลมปราณ','#9fe8ff',14)}
 gainXp(f,10);if(f.isP)sfx('pick');if(nearC(h.x,h.y))fxs.push({k:'aura',x:h.x,y:h.y,life:.6,max:.6,c:h.k==='hp'?'255,120,100':'140,220,255'});break}}
 for(let i=drops.length-1;i>=0;i--){const d=drops[i];d.life-=dt;let taken=false;
 for(const f of fighters){if(f.dead||Math.hypot(f.x-d.x,f.y-d.y)>26)continue;f.hp=Math.min(f.mhp,f.hp+30);f.qi=Math.min(f.mqi,f.qi+30);gainXp(f,15);txt(f.x,f.y-70,'ยาลูกกลอน +30','#ffe27a',14);if(nearC(d.x,d.y))fxs.push({k:'aura',x:d.x,y:d.y,life:.6,max:.6,c:'255,215,110'});if(f.isP)sfx('pick');taken=true;break}
 if(taken||d.life<=0)drops.splice(i,1)}
 for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt;if(p.life<=0){parts[i]=parts[parts.length-1];parts.pop();if(pPool.length<900)pPool.push(p)}}
 for(let i=texts.length-1;i>=0;i--){const t=texts[i];t.life-=dt;const lf=t.life/t.max;t.y-=(14+46*lf*lf)*dt;t.x+=(t.vx||0)*lf*dt;if(t.life<=0)texts.splice(i,1)}
 for(let i=fxs.length-1;i>=0;i--){fxs[i].life-=dt;if(fxs[i].life<=0)fxs.splice(i,1)}
 for(let i=ghosts.length-1;i>=0;i--){ghosts[i].life-=dt;if(ghosts[i].life<=0)ghosts.splice(i,1)}
 for(const c of clouds){c.x+=c.v*dt;if(c.x-c.rx>WW)c.x=-c.rx}
 if(Math.random()<dt*3.5){const vw=innerWidth/scale,vh=innerHeight/scale;addP(camX+rand(-vw/2,vw/2),camY-vh/2-20,rand(10,30),rand(20,40),6,0,Math.random()<.55?'#f6c2d4':'#c9dd7a',2.5,0,false,true)}
 shk=Math.max(0,shk-dt*30);zoomK*=Math.exp(-7*dt);if(zoomK<.001)zoomK=0;flashA=Math.max(0,flashA-dt*1.6);hurtA=Math.max(0,hurtA-dt*2.2);
 if(P){const fr=P.dead?0:P.hp/P.mhp;if(fr>=hpLag){hpLag=fr;hpLagT=0}else{hpLagT+=dt;if(hpLagT>.35)hpLag=Math.max(fr,hpLag-dt*.7)}}
 if(toastT>0){toastT-=dt;if(toastT<=0)$('toast').style.opacity=0}
 let tx,ty;if(P&&state==='play'){tx=P.x;ty=P.y-10}else{tx=SP.x+300+Math.cos(gt*.07)*900;ty=SP.y+Math.sin(gt*.05)*700}
 if(!leg90()){
  const target=P&&state==='play'&&!P.dead?(P.dashT>0?-.055:P.qgRun&&P.moving?-.032:0):0;
  speedZoom91+=(target-speedZoom91)*(1-Math.exp(-dt*8));
  if(Math.abs(speedZoom91-target)<.0003)speedZoom91=target;
 }
 const k=leg90()?Math.min(1,dt*(P?7:1.5)):1-Math.exp(-dt*(P?8.5:1.5));camX+=(tx-camX)*k;camY+=(ty-camY)*k;
 const viewScale=leg90()?scale:cameraScale91(),vw=innerWidth/viewScale,vh=innerHeight/viewScale;camX=vw<WW?clamp(camX,vw/2,WW-vw/2):WW/2;camY=vh<WH?clamp(camY,vh/2,WH-vh/2):WH/2;
 if(P&&state==='play'){uiT-=dt;if(uiT<=0){uiT=.5;updBoard();updTod()}saveT+=dt;if(saveT>10){saveT=0;save()}}
}
function resize(){const w=innerWidth,h=innerHeight;
 // Bound high-DPI backing stores while preserving CSS coordinates and FOV.
 dpr=Math.min(2,devicePixelRatio||1);
 if(!leg90())dpr=Math.min(dpr,Math.max(1,Math.sqrt(1440000/Math.max(1,w*h))));
 cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);
 scale=clamp(Math.min(w,h)/400,.8,1.6)*(typeof camZoom==='number'?camZoom:1);NCX=Math.max(760,w/2/scale+180);NCY=Math.max(560,h/2/scale+180);const res=clamp(Math.ceil(scale*dpr*2)/2,1,2);if(res!==chunkRes||!leg90()){chunkRes=res;chunks.clear();if(!leg90())ground91=null}
 const sr=clamp(Math.ceil(scale*dpr),1,3);if(sr!==sprRes){sprRes=sr;SPR.clear();HEADS.clear()}
 vign=ctx.createRadialGradient(cv.width/2,cv.height/2,Math.min(cv.width,cv.height)*.35,cv.width/2,cv.height/2,Math.max(cv.width,cv.height)*.75);vign.addColorStop(0,'rgba(255,240,250,0)');vign.addColorStop(1,'rgba(90,70,120,.2)');
 hurtV=ctx.createRadialGradient(cv.width/2,cv.height/2,Math.min(cv.width,cv.height)*.3,cv.width/2,cv.height/2,Math.max(cv.width,cv.height)*.72);hurtV.addColorStop(0,'rgba(200,20,10,0)');hurtV.addColorStop(1,'rgba(200,20,10,.85)');
 const m=$('mm'),r=m.getBoundingClientRect().width||108;m.width=m.height=Math.round(r*dpr);if(typeof uiOnResize==='function')uiOnResize()}
addEventListener('resize',resize);
const inGame=()=>!!P&&fighters.includes(P);
function start(){
 initAudio();
 if(!P){P=mkF({isP:true,name:'ท่าน'});load();wLoad()}
 if(!P.sc){openSchool('start');return}
 enter();
}
function enter(){
 if(!inGame()){setSchool(P,P.sc);P.hp=P.mhp;P.qi=P.mqi;P.x=SP.x;P.y=SP.y;P.shield=2;fighters.unshift(P);zoneEnter()}
 applySchoolUi();
 $('title').classList.add('hide');$('school').classList.add('hide');state='play';last=performance.now();updBoard();
 if(P.sp>0)setTimeout(()=>toast('มีแต้มวิชาที่ยังไม่ได้ใช้','แตะปุ่ม วิชา เพื่ออัพสกิล'),600);
}
const KEYL={dash:'K',s1:'L',s2:'U',s3:'I',feint:'E'};
function applySchoolUi(){
 const S=sc(P),vf=vfxOf(P);$('meSc').textContent='ท่าน · '+S.sh;$('meSc').style.color=(LOOK[P.sc]||LOOK.cloud).trim;{const av=$('meAv');if(av)renderAvatar(av,P.sc,'head')}
 $('bWt').innerHTML=setOf(P).sh+'<small>'+'●○○ ○●○ ○○●'.split(' ')[P.set|0]+'</small>';$('bW').style.setProperty('--scw',vf.c);
 for(const k in btn){const b=btn[k];if(!b||!b.querySelector)continue;const sk=k==='dash'&&!leg90()?{b:'แดช<br>ตัวเบา',n:'แดชตัวเบา',cost:'ตัวเบา'}:skOf(P,k);if(!sk){if(b.style)b.style.display='none';continue}
   b.querySelector('span').innerHTML=sk.b;const sm=b.querySelector('small');sm.textContent=isUlt90(P,k)?'โทสะ':sk.cost;if(sm.classList)sm.classList.toggle('rg',isUlt90(P,k));b.setAttribute('aria-label',sk.n)}/* [Claude 9.0] */
 $('hint').textContent='เดิน WASD · โจมตี J หรือคลิกซ้าย · ปัดป้อง กดค้าง Space หรือคลิกขวา (หันตามเมาส์) · กันอัตโนมัติ G · ท่าหลอก '+skOf(P,'feint').n+' E · '+['dash','s1','s2'].map(k=>skOf(P,k).n+' '+KEYL[k]).join(' · ')+' · ท่าไม้ตาย '+skOf(P,'s3').n+' I (ใช้โทสะเต็ม) · สลับวิชา Q · สกิลเล็งตามเมาส์ · สมาธิ M · วิชา B';
 {const n=NG[ngOf(P)],e=$('meNg');if(e){e.textContent=n.ch;e.style.background=n.c;e.title='ปราณใน '+n.n}}
 $('hint').textContent+=' · ตัวเบา กดค้าง Shift (ข้ามน้ำ) · เหินเวหา V';
 if(!leg90())$('hint').textContent='เดิน WASD · โจมตี J หรือคลิกซ้าย · ปัดป้อง คลิกขวาค้าง หรือ Alt ซ้าย · ท่า 1 2 3 (ใช้ลมปราณ) · ท่าไม้ตาย '+((skOf(P,ultK90(P))||{}).n||'')+' R (โทสะเต็ม) · ท่าหลอก Q · สลับวิชา E · แดชตัวเบา V · กระโดด Space · วิ่งตัวเบา Shift · กันอัตโนมัติ K · สมาธิ M · วิชา B';/* [Claude 9.0] */
 lastHud='';
}
let scMode='start';
function stars(n){return '★'.repeat(n)+'☆'.repeat(5-n)}
function pickSchool(key){
 P._prevSc=null;
 if(P.sc!==key&&(P.sc||key!=='cloud')){P.sl=sl90();P.sp=P.L-1;P.set=0;P.cdb=cdb90()}
 const was=inGame();setSchool(P,key);save();
 if(was){while(PARTY.length)dismiss(0);if(Z.sect!==key)warpQ={id:'sect_'+key,mode:'home'};P.hp=P.mhp;P.qi=P.mqi;P.x=SP.x;P.y=SP.y;P.shield=2;P.kx=P.ky=0;clearFx(P);camX=P.x;camY=P.y}
 sfx('lvl');enter();toast(SCH[key].n,P.sp>0?'มีแต้มวิชา '+P.sp+' แต้ม แตะปุ่ม วิชา เพื่ออัพ':SCH[key].tag);
}
function schoolBack(){if(P&&!P.sc&&P._prevSc){setSchool(P,P._prevSc);P._prevSc=null;applySchoolUi()}$('school').classList.add('hide');if(scMode==='start'&&!inGame()){$('title').classList.remove('hide');state='title'}else resume()}
function clearInput(){keys.clear();atkHeld=mouseAtk=mouseParry=padParry=padQg=bqOn=false;jumpQ90=dshQ90=0;padJump90=padDsh90=false;dshKey90=null;pvAim90=null;/* [Claude 9.0] */padPDir=null;vaultQ=0;aim=null;castQ=null;cancelEl.classList.remove('show','hot');document.querySelectorAll('.b.on,#bP.on,#bQ.on').forEach(b=>b.classList.remove('on'));if(stick.id!==null){stick.id=null;stick.dx=stick.dy=0;stk.classList.remove('act');stk.style.left=stk.style.top='';knob.style.transform=''}}
function resume(){$('menu').classList.add('hide');$('skp').classList.add('hide');$('school').classList.add('hide');state='play';last=performance.now();clearInput()}
let resetFlag=false;
$('go').addEventListener('click',start);
$('tMenu').addEventListener('click',openMenu);
$('tSk').addEventListener('click',openSkills);
$('tMed').addEventListener('click',toggleMed);
$('mGo').addEventListener('click',resume);
$('skClose').addEventListener('click',resume);
$('mSc').addEventListener('click',()=>openSchool('menu'));
$('scBack').addEventListener('click',schoolBack);
$('mAb').addEventListener('click',toggleAB);
$('mSnd').addEventListener('click',()=>{muted=!muted;$('mSnd').textContent='เสียง: '+(muted?'ปิด':'เปิด');if(!muted)initAudio()});
$('mFs').addEventListener('click',()=>{try{const d=document;if(d.fullscreenElement)d.exitFullscreen();else{const p=d.documentElement.requestFullscreen&&d.documentElement.requestFullscreen();if(p&&p.catch)p.catch(()=>{})}}catch(e){}});
$('mReset').addEventListener('click',()=>{if(!resetFlag){resetFlag=true;$('mReset').textContent='แตะอีกครั้งเพื่อยืนยัน';return}
 try{localStorage.removeItem(SKEY)}catch(e){}wReset();Object.assign(P,{L:1,xp:0,sp:0,kills:0,deaths:0,streak:0,set:0,ngPick:null,ng:null,yangHits:0,qg:100,vaultCd:0,yangCd:0,prCd:0,prCd2:0,parryProcCd:0,lastCombat:-99,lastHurt:-99,cdb:cdb90(),sl:sl90(),cd:{dash:0,s1:0,s2:0,s3:0,feint:0}});clearFx(P);applyStats(P);P.hp=P.mhp;P.qi=P.mqi;P.x=SP.x;P.y=SP.y;P.dead=false;lastHud='';save();
 P._prevSc=P.sc;P.sc=null;openSchool('reset')});
$('gdM').addEventListener('click',()=>{setGender('m');sfx('pick')});
$('gdF').addEventListener('click',()=>{setGender('f');sfx('pick')});
$('mGd').addEventListener('click',()=>{if(!P)return;setGender(P.gd==='f'?'m':'f');sfx('pick');toast(P.gd==='f'?'ตัวละครหญิง':'ตัวละครชาย','เปลี่ยนเพศได้ทุกเมื่อที่เมนูหรือหน้าเลือกสำนัก')});

/* ---------- 2.6 HUD layout editor ---------- */
var UIKEY='yuttapop-ui-v1',UIDS=['me','tools','buffs','right','stick','bA','bD','b1','b2','b3','bP','bQ','bF','bW','cancel','bR'];
var UIN={me:'แถบสถานะ',tools:'แถบเมนู',buffs:'บัฟ',right:'แผนที่และคะแนน',stick:'จอยเดิน',bA:'ปุ่มโจมตี',bD:'ปุ่มก้าว',b1:'ท่าที่ 1',b2:'ท่าที่ 2',b3:'ท่าไม้ตาย',bP:'ปุ่มปัดป้อง',bQ:'ปุ่มตัวเบา',bF:'ปุ่มท่าหลอก',bW:'ปุ่มสลับวิชา',cancel:'วงยกเลิก'};
var uiLay={},uiWork=null,uiSel=null,uiDrag=null,uiLT=0;
addEventListener('pointerdown',e=>{if(state!=='uiedit'||uiInBar(e))return;e.preventDefault();e.stopPropagation();const el=uiTarget(e);if(!el){uiSelect(null);return}
 uiSelect(el.id);const v=uiWork[el.id]||(uiWork[el.id]={x:0,y:0,s:1});uiDrag={id:el.id,pid:e.pointerId,px:e.clientX,py:e.clientY,ox:v.x,oy:v.y,k:uiPar(el)}},true);
addEventListener('pointermove',e=>{if(state!=='uiedit'||!uiDrag||e.pointerId!==uiDrag.pid)return;e.preventDefault();e.stopPropagation();const v=uiWork[uiDrag.id];
 v.x=uiDrag.ox+(e.clientX-uiDrag.px)/uiDrag.k;v.y=uiDrag.oy+(e.clientY-uiDrag.py)/uiDrag.k;uiSet(uiDrag.id,v);uiClamp(uiDrag.id,uiWork)},true);
{const up=e=>{if(state!=='uiedit')return;if(uiDrag&&e.pointerId===uiDrag.pid){uiDrag=null;e.preventDefault();e.stopPropagation()}};addEventListener('pointerup',up,true);addEventListener('pointercancel',up,true)}
addEventListener('click',e=>{if(state==='uiedit'&&!uiInBar(e)){e.preventDefault();e.stopPropagation()}},true);
addEventListener('contextmenu',e=>{if(state==='uiedit')e.preventDefault()},true);
addEventListener('keydown',e=>{const k=(e.key||'').toLowerCase();if(state==='uiedit'){e.stopPropagation();if(k==='escape')uiClose();return}if(state==='dev'&&(k==='escape'||k==='p')){e.stopPropagation();devClose()}},true);
$('mUi').addEventListener('click',uiOpen);
$('ueSave').addEventListener('click',uiSaveL);
$('ueReset').addEventListener('click',uiResetL);
$('ueCancel').addEventListener('click',uiClose);
$('ueMinus').addEventListener('click',()=>uiScale(+$('ueScale').value-5));
$('uePlus').addEventListener('click',()=>uiScale(+$('ueScale').value+5));
$('ueScale').addEventListener('input',()=>uiScale(+$('ueScale').value));
uiLoad();

/* ---------- 2.6 dev / test mode (player only, bots unchanged) ---------- */
var DEVKEY='yuttapop-dev-v1',devArm=false;
$('mDev').addEventListener('click',()=>{if(!inGame())return;if(!devOn()){if(!devArm){devArm=true;$('mDev').textContent='แตะอีกครั้งเพื่อเปิดโหมดทดสอบในเครื่องนี้';return}try{localStorage.setItem(DEVKEY,'1')}catch(e){}}openDev()});
$('devGo').addEventListener('click',devClose);
$('devOff').addEventListener('click',()=>{try{localStorage.removeItem(DEVKEY)}catch(e){}devOffClean();P.devAll=false;P.devNoCd=false;P.devNgK=null;if(!setOpen(P,P.set|0))switchSet(P,0,true);setSchool(P,P.sc);applySchoolUi();save();devClose();devLbl();toast('ปิดโหมดทดสอบแล้ว','เปิดใหม่ได้ที่ เมนู > โหมดทดสอบ')});
{const _up=update;update=function(dt){_up(dt);if(P&&P.devNoCd){for(const k in P.cd)P.cd[k]=0;for(const c of P.cdb)for(const k in c)c[k]=0;P.vaultCd=0;P.swT=0}
 if(P&&P.devNgK&&P.ng!==P.devNgK){P.ng=P.devNgK;applyStats(P);P.hp=Math.min(P.hp,P.mhp)}
 uiLT+=dt;if(uiLT>1){uiLT=0;autoLay()}}}
{const _as=applySchoolUi;applySchoolUi=function(){_as();autoLay()}}

/* ---------- 3.1 world: zones, sect reputation, party, orthodox/evil factions ---------- */
var COL0={};for(const k in COL)COL0[k]=COL[k].slice();
var BRICK0=BRICK.slice(),STONE0=STONE.slice(),PK={g:T.GRASS,f:T.FOREST,s:T.SAND,w:T.WATER,r:T.ROCK,p:T.PATH};
var ZTINT=null,ZAMB=null,warpQ=null,warpCd=0,ftCd=0,repT=0,wmSel=null,innerWarnT=0;
var W3={z:null,rep:{},vis:{},party:[]};for(const k of SCKEYS)W3.rep[k]=0;
var WKEY='yuttapop-world-v1';
var REPK={disciple:-25,guard:-35,vice:-50,master:-80};
var RANKN={disciple:'ศิษย์',guard:'ผู้คุม',vice:'รองเจ้าสำนัก',master:'เจ้าสำนัก'};
var THN=['หนึ่ง','สอง','สาม','สี่','ห้า','หก','เจ็ด','แปด','เก้า','สิบ'];
var ROSTER=fighters.filter(f=>!f.isP);ROSTER.forEach(f=>{f.rival=true});
var PARTY=[];
{const _as=applyStats;applyStats=function(f){_as(f);if(f.hpMul&&f.hpMul!==1)f.mhp=Math.round(f.mhp*f.hpMul);if((f.isP||f.party)&&Z.bonus==='atk')f.dm*=1.08}}
{const _s=save;save=function(){_s();wSave()}}
{const _up=update;update=function(dt){_up(dt);w3Tick(dt)}}
$('wmC').addEventListener('click',wmClick);
$('wmClose').addEventListener('click',closeWm);
$('mWm').addEventListener('click',openWm);
$('mm').addEventListener('click',()=>{if(state==='play')openWm()});
$('bInv').addEventListener('click',()=>{inviteNear()});
addEventListener('keydown',e=>{const k=(e.key||'').toLowerCase();if(state==='wmap'){e.stopPropagation();if(k==='escape'||k==='n'||k==='p')closeWm();return}
 if(state==='play'&&!e.repeat){if(k==='n'){e.stopPropagation();openWm()}else if(k==='r'){e.stopPropagation();inviteNear()}}},true);
/* boot: themed palette and population for the title backdrop */
zonePal();zoneDerived();populate();updZn();

LOSK.pav=1;
/* ---------- 3.2 garrison ranks, sect masters (ancient arts), night infiltration, sect raids, city flags, grand war ---------- */
var HPM={disciple:1,guard:1.5,vice:2.2,master:3.5};
var RESP={disciple:10,guard:25,vice:60,master:120};
var DETR={disciple:180,guard:300,vice:240,master:240};
var ANC={cloud:'qi',iron:'dr',moon:'crit',jade:'regen',fire:'reflect',phoenix:'lifesteal',wind:'haste',venom:'drain'};
var ANCD={qi:'ลมปราณฟื้นไวขึ้น 2 เท่า',dr:'รับดาเมจลดลง 20%',crit:'ดาเมจแรงขึ้น 18%',regen:'ฟื้นพลังชีวิต 1.5% ต่อวิ',reflect:'สะท้อนดาเมจ 20% กลับใส่ผู้โจมตี',lifesteal:'ดูดเลือด 10% ของดาเมจ',haste:'เคลื่อนไหวเร็วขึ้น 12%',drain:'ทุกการโจมตีดูดลมปราณศัตรู 8'};
var ANCW={cloud:'arc',moon:'arc',wind:'arc',phoenix:'arc',iron:'ring',jade:'ring',fire:'ring',venom:'ring'};
var WARS={weekly:[{k:'sectWar',n:'วอสำนัก',d:'8 สำนักบุกฐานกันเอง ชิงแต้มเกียรติยศและเศษคัมภีร์ฉบับเก่า'},{k:'guildWar',n:'วอกิลด์',d:'แย่งชิงเสาธงครอง 3 เมืองการค้า'}],
 monthly:{k:'grandWar',n:'มหาสงครามธรรมะ vs อธรรม',d:'4 สำนักธรรมะ ปะทะ 4 สำนักอธรรม ชิงเมืองลั่วหยางน้อย ฝ่ายชนะได้บัฟ เจ้าแห่งยุทธภพ และฉายาพิเศษตลอดเดือน'}};
var guildWar={enabled:false,guilds:[],schedule:WARS};
Object.assign(W3,{city:{city_center:null,city_east:null,city_west:null},frag:0,kp:0,lord:null,raid:null,war:null,raidT:rand(180,240)});
var ALT={},SPY={t:0,hint:0},CAP={sk:null,t:0},WAVES=[],ALTO=null,FLAGO=null,evS='',wmCache=null;
{const _pop=populate;populate=function(){_pop();
 if(Z.t==='sect'){for(let i=fighters.length-1;i>=0;i--){const f=fighters[i];if(f.npc&&f.rank==='disciple'&&f.home===Z.sect&&!f.party)fighters.splice(i,1)}fighters.push(...garrison(Z.sect))}
 if(W3.war&&ZID==='city_center'){for(let i=fighters.length-1;i>=0;i--)if(fighters[i].rival)fighters.splice(i,1);W3.war.spawned=false;spawnWar()}
 if(W3.raid&&ZID==='sect_'+W3.raid.d){W3.raid.spawned=false;spawnRaid()}}}
{const _ho=hostile;hostile=function(b,g){
 if(!b||!g||b===g||g.dummy||isAlly(b,g))return false;
 if(b.war&&g.war)return b.war!==g.war;
 if(b.raider&&g.npc&&!g.raider)return g.home===Z.sect&&!g.war;
 if(g.raider&&b.npc&&!b.raider)return b.home===Z.sect&&!b.war;
 if(b.party&&g.war)return !!P&&g.war!==FACT[P.sc];
 if(b.party&&g.raider&&P&&Z.sect===P.sc)return true;
 return _ho(b,g)}}
{const _h=hurt;hurt=function(a,g,amt,kb,ang,stun,o){
 if(!a||!g||a===g||g.dummy)return _h(a,g,amt,kb,ang,stun,o);
 const na=ancNgOf(a),ng=ancNgOf(g);if(na==='crit')amt*=1.18;if(ng==='dr')amt*=.8;if(lordOn(a))amt*=1.1;
 const hp0=g.hp;_h(a,g,amt,kb,ang,stun,o);const dealt=hp0-Math.max(0,g.hp);if(dealt<=0)return;
 if(na==='lifesteal'&&!a.dead)healTo(a,dealt*.1,false);
 if(na==='drain')g.qi=Math.max(0,g.qi-8);
 if(ng==='reflect'&&!a.dead&&!(o&&o.refl)){a.hp=Math.max(1,a.hp-dealt*.2);if(nearC(a.x,a.y))txt(a.x,a.y-60,'สะท้อน '+Math.round(dealt*.2),'#ffb070',12)}}}
{const _k=kill;kill=function(a,g){_k(a,g);if(!g)return;
 if(g.rank&&RESP[g.rank]&&g.npc)g.resp=Math.max(g.resp,RESP[g.rank]);
 if(!a||a===g)return;
 if(isPS(a)&&g.npc)W3.kp++;
 if(g.rank==='master'&&!g.temp&&isPS(a)&&P){W3.frag++;P.ancBuffT=60;P.ancBuffK=g.home;toast('โค่นเจ้าสำนัก!','ได้เศษคัมภีร์ฉบับเก่า · บัฟจิตปราณบรรพกาล 60 วิ ('+ancNgN(g.home)+')');feed(P.name+' โค่น'+g.name+' ได้เศษคัมภีร์ฉบับเก่า',true);sfx('pick');wSave()}
 const R=W3.raid;if(R&&g.raider&&isPS(a))R.pk=(R.pk|0)+1;
 const W=W3.war;if(W&&g.war){const o=g.war==='evil'?'orthodox':'evil';W.sc[o]++}
 if(W&&g.isP&&ZID==='city_center')W.pd=(W.pd|0)+1}}
{const _as=applyStats;applyStats=function(f){_as(f);if((f.isP||f.party)&&Z.bonus!=='atk'&&ownsBonus(f,'atk'))f.dm*=1.08;if(lordOn(f))f.mhp=Math.round(f.mhp*1.1)}}
{const _gx=gainXp;gainXp=function(f,v){if(f&&f.isP&&Z.bonus!=='xp'&&ownsBonus(f,'xp'))v*=1.2;_gx(f,v)}}
{const _cf=clearFx;clearFx=function(f){_cf(f);if(!f.isP){f.ancBuffT=0}}}
/* altar for night infiltration, flag owner */
{const _zd=zoneDerived;zoneDerived=function(){ALTO=null;FLAGO=null;
 if(Z.t==='sect'&&!obs.some(o=>o.k==='altar')){const hall=obs.find(o=>o.k==='hall');if(hall){const s=spotNear(hall.x+hall.w/2+190,hall.y+hall.h+46,30);addObs({k:'altar',x:s.x,y:s.y,r:16,nc:1,sect:Z.sect})}}
 _zd();Z.alarm={};SPY.t=0;CAP.sk=null;CAP.t=0;WAVES.length=0;
 ALTO=obs.find(o=>o.k==='altar')||null;FLAGO=obs.find(o=>o.k==='flag')||null;if(FLAGO)FLAGO.own=W3.city[ZID]||null}}
/* save extras */
{const _ws=wSave;wSave=function(){_ws();try{const s=JSON.parse(localStorage.getItem(WKEY)||'null');if(!s)return;s.city=W3.city;s.frag=W3.frag;s.kp=W3.kp;s.lord=W3.lord;localStorage.setItem(WKEY,JSON.stringify(s))}catch(e){}}}
if(typeof setInterval==='function')setInterval(()=>{if(state!=='wmap'||(!W3.raid&&!W3.war))return;const c=$('wmC'),g=c&&c.getContext&&c.getContext('2d');if(!g||!wmCache)return;try{g.drawImage(wmCache,0,0)}catch(e){return}wmOverlay(g)},250);
LOSK.altar=0;

/* ===================== 3.3 ยอดฝีมือในตำนาน (legends) ===================== */
var LGK=['orthodox','evil','supreme'];
var LGN={orthodox:'ไป๋อวิ๋น',evil:'เซวี่ยซา',supreme:'ตู๋กูจิว'};
var LGT={orthodox:'กระบี่สวรรค์แห่งฝ่ายธรรมะ',evil:'ราชันอสูรแห่งฝ่ายอธรรม',supreme:'ยอดฝีมือไร้พ่าย ผู้ไม่สังกัดฝ่ายใด'};
var LGC={orthodox:'#e8c45a',evil:'#c0283c',supreme:'#6f7fe0'};
var LGRGB={orthodox:'255,236,170',evil:'200,40,90',supreme:'140,150,255'};
var LGD={orthodox:{sc:'cloud',L:14,hp:4.5,home:'peak_orthodox',robe:'#fbf8ef',sash:'#e8c45a',gd:'m',spd:1.05},
 evil:{sc:'fire',L:14,hp:4.5,home:'peak_evil',robe:'#3a2230',sash:'#c0283c',gd:'f',spd:1.08},
 supreme:{sc:'moon',L:15,hp:6,home:null,robe:'#e9e4f6',sash:'#3b4aa0',gd:'m',spd:1.45}};
var LGU={atk:25,s1:25,s2:55,s3:85,pas:100};
var LGSL=['s1','s2','s3'];
var LGS={
 orthodox:{n:'เก้ากระบี่สวรรค์ไร้ลักษณ์',sh:'เก้ากระบี่',wep:'sword',guard360:true,guardSpd:.25,lgk:'orthodox',vfx:{rgb:'255,236,170',c:'#ffe9a8',st:'cloud_arc',pt:'#fffbe8'},
  d:'วิชาลับของไป๋อวิ๋น ปัดป้องได้รอบตัว 360° เดินได้ 25% · ปัดสำเร็จจะยิงปราณกระบี่สวนกลับเอง (พลังติดตัว)',
  pas:'ปัดป้องสำเร็จ ยิงปราณกระบี่สวนกลับใส่ผู้โจมตีทันที',sk:{
  s1:{n:'กระบี่สวรรค์แทงทะลุ',b:'แทง<br>สวรรค์',t:'proj',aim:'line',rng:480,spd:1100,w:26,dmg:26,kb:160,stun:.6,pierce:true,fx:'gold',cost:24,cd:5,lgFx:'lunge',d:'พุ่งแทงกระบี่ไกล 480 ทะลุทุกคนที่ขวาง มึน 0.6 วิ และล้างสถานะผิดปกติของตัวเอง'},
  s2:{n:'เจ็ดกระบี่วนฟ้า',b:'เจ็ด<br>กระบี่',t:'buff',kind:'lgStar',aim:'self',r:170,dur:5,cost:30,cd:14,d:'เรียกกระบี่แสง 7 เล่มหมุนรอบตัว 5 วิ ดึงศัตรูรอบตัวเข้ามา ฟันทุก 0.5 วิ ได้เกราะ 25% ของพลังชีวิต และฟื้นพลังชีวิต 10%'},
  s3:{n:'กระบี่ฟ้าถล่ม',b:'ฟ้า<br>ถล่ม',t:'slam',aim:'area',rng:340,r:130,dmg:60,delay:.6,stun:1.2,cc:{kup:.9},rockBreak:true,fx:'sky',cost:0,cd:16,d:'กระบี่ยักษ์ร่วงจากฟ้าเป็นวงกว้าง ทำลายหิน กระแทกลอย มึน 1.2 วิ ดาเมจมหาศาล และเจาะเกราะดูดซับได้ครึ่งหนึ่ง'}}},
 evil:{n:'ฝ่ามืออสูรกลืนโลหิต',sh:'อสูรโลหิต',wep:'claw',lgk:'evil',vfx:{rgb:'210,40,90',c:'#e0406a',st:'twin_crescent',pt:'#ff9ab0'},
  d:'วิชาลับของเซวี่ยซา ดุดัน ดูดเลือด ยิ่งศัตรูเลือดน้อยยิ่งแรง',
  pas:'ดาเมจเพิ่มสูงสุด 35% ตามพลังชีวิตที่ศัตรูเสียไป · ดูดเลือด 12% ทุกครั้งที่โจมตีโดน',sk:{
  s1:{n:'กรงเล็บโลหิตวาร์ป',b:'เล็บ<br>โลหิต',t:'strike',aim:'lock',rng:300,r:44,dmg:20,stun:.15,cc:{ah:[.6,4]},fx:'fire',cost:24,cd:6,lgFx:'claw3',d:'ล็อกเป้าแล้ววาร์ปไปฟันด้วยกรงเล็บ 3 ครั้ง ดูดเลือด 50% และลดการฟื้นพลังของเป้า 60% นาน 4 วิ'},
  s2:{n:'คลื่นอสูรดูดวิญญาณ',b:'คลื่น<br>อสูร',t:'buff',kind:'lgVoid',aim:'self',r:170,cost:28,cd:12,d:'ปล่อยคลื่นมืดรอบตัว ดึงศัตรูเข้ามา ใบ้สกิล 1.5 วิ และขโมยลมปราณ 20'},
  s3:{n:'สองคลื่นโลหิตถล่มปฐพี',b:'โลหิต<br>ถล่ม',t:'leap',aim:'area',rng:300,r:120,dmg:50,stun:.3,cc:{kd:1.2},rockBreak:true,fx:'fire',cost:0,cd:16,lgFx:'quake',d:'กระโดดทุบพื้นปล่อยคลื่นโลหิต 2 ระลอก ทำลายหิน ล้มลง ติดไฟ และดูดเลือด 35%'}}},
 supreme:{n:'เคล็ดไร้กระบวนท่า อู๋เจา',sh:'อู๋เจา',wep:'sword',guard360:true,guardSpd:.3,lgk:'supreme',vfx:{rgb:'170,180,255',c:'#b4bcff',st:'cloud_arc',pt:'#eef0ff'},
  d:'วิชาลับของตู๋กูจิว ปัดป้องได้รอบตัว 360° เดินได้ 30% · ไร้กระบวนท่าจึงไร้จุดอ่อน',
  pas:'คูลดาวน์ทุกท่าเร็วขึ้น 15% · ดาเมจคริติคอล +30%',sk:{
  s1:{n:'กระบี่ไร้ลักษณ์ทะลวงเกราะ',b:'ไร้<br>ลักษณ์',t:'strike',aim:'lock',rng:340,r:46,dmg:32,stun:.2,cc:{sil:1.2},fx:'moon',cost:22,cd:5.5,lgFx:'brk',d:'ล็อกเป้าแล้วฟันทะลุการปัดป้องทุกทิศ ทำลายการ์ด และใบ้สกิล 1.2 วิ'},
  s2:{n:'กระจกสะท้อนไร้กระบวน',b:'กระจก<br>สะท้อน',t:'buff',kind:'lgMirror',aim:'self',cost:26,cd:12,d:'ตั้งท่ารับ 1.5 วิ ถ้าโดนโจมตีจะไม่เจ็บ สะท้อนแรง 120% เป็นคลื่นกว้าง แล้ววาร์ปไปโผล่ด้านหลังผู้โจมตี'},
  s3:{n:'หนึ่งกระบี่หยุดกาล',b:'หยุด<br>กาล',t:'buff',kind:'lgOne',aim:'self',r:170,cost:0,cd:18,d:'หยุดเวลารอบตัว 160 ให้ศัตรูช้าลง แล้วฟัน 5 ครั้งรอบทิศ ทำลายหิน กระแทกลอยแล้วล้มลง'}}}};
/* [Claude 9.0] phase 3: Gemini's 3 legend sets as LGS[k].sk90 (s1/s2/s3 Qi, own feint Q, ult R). Unlock: s3 at bond 70, ult at 85. */
for(const k in LGS){const G=V90_DESIGN.LEGEND_SETS_3[k];if(!G)continue;LGS[k].sk90=mkSk90(G.sk,G.dmgType||'hybrid',G.scaleStat||DT6LG[k]||'str');delete LGS[k].sk90.ult.unlock}
dual90(LGU,'s3',70);LGU.ult=85;
var LGSH={orthodox:'ไป๋อวิ๋น',evil:'เซวี่ยซา',supreme:'ตู๋กูจิว'};
var LGQ=[],LGST={},LGWARP=null,LGO=null,LGNEAR=null,lgTalkD={},lgDuelD={};
var DZ=['sect_cloud','sect_iron','sect_moon','sect_jade','sect_fire','sect_phoenix','sect_wind','sect_venom','peak_orthodox','peak_evil'];
var DUGU={z:null,t:90,crowdT:0,leaveT:0};
RESP.legend=300;RANKN.legend='ยอดฝีมือ';
/* set switching: index 3 = the secret set */
{const _ss=switchSet;switchSet=function(f,i,force){
 if(f&&f.legend&&!force)return false;
 if(i===3)return !!(f&&f.lgPick&&lgEquip(f,f.lgPick,force));
 if(f&&f.lg){const j=((i%3)+3)%3;if(!setOpen(f,j))return false;return lgUnequip(f,j,force)}
 return _ss(f,i,force)}}
var LGFX={
 lunge(f,S){f.dashSp=900;f.dashT=.26;f.ddx=Math.cos(f.fa);f.ddy=Math.sin(f.fa);f.dhit=null;lgCleanse(f);if(f.isP||near2P(f))txt(f.x,f.y-96,'ล้างสถานะ','#fff4c0',12)},
 claw3(f,S){const tg=f.pend&&f.pend.tg;f.lgLsT=1.1;f.lgLsF=.5;if(!tg)return;
  for(const t of [.4,.58])LGQ.push({t,f,fn(o){if(tg.dead||!fighters.concat(DUM).includes(tg)||Math.hypot(tg.x-o.x,tg.y-o.y)>130)return;const an=Math.atan2(tg.y-o.y,tg.x-o.x);o.fa=an;
   hurt(o,tg,10*pw(o,'s1'),90,an,.12,{melee:true,cc:{ah:[.6,4]}});fxs.push({k:'slash',x:o.x,y:o.y,a:an,s:t<.5?1:2,st:'twin_crescent',life:.2,max:.2,r:70,c:'210,40,90'})}})},
 quake(f,S){f.lgLsT=1.6;f.lgLsF=.35;
  LGQ.push({t:.81,f,fn(o){boom({x:o.x,y:o.y,own:o,r:240,dmg:28*pw(o,ultK90(o)),stun:.2,fx:'fire',ult:true,cc:{kd:1},rb:true,dot:[6*pw(o,ultK90(o)),3]});if(nearC(o.x,o.y))fxs.push({k:'ring',x:o.x,y:o.y,life:.6,max:.6,c:'#c0283c',r:170})}})},
 brk(f,S){f.lgBrkT=.7}};
var LGKIND={
 lgStar(f,S){const B=Math.round(f.mhp*.25);f.bar=Math.max(f.bar||0,B);f.barT=Math.max(f.barT||0,5);healTo(f,f.mhp*.1,f.isP||near2P(f));f.lgOrbT=5;f.lgOrbTick=.25;
  for(const g of lgFoes(f,S.r||170).slice(0,CAPV)){if(g.dummy)continue;const d=Math.hypot(f.x-g.x,f.y-g.y)||1;g.kx+=(f.x-g.x)/d*320;g.ky+=(f.y-g.y)/d*320}
  if(f.isP||near2P(f))txt(f.x,f.y-80,S.n,'#ffe9a8',15);sfxAt(f,'pick')},
 lgVoid(f,S){if(nearC(f.x,f.y)){fxs.push({k:'ring',x:f.x,y:f.y,life:.6,max:.6,c:'#5a1838',r:S.r||170});fxs.push({k:'shock',x:f.x,y:f.y,life:.5,max:.5,r:(S.r||170)*1.1,c:'#8a2050'})}
  for(const g of lgFoes(f,S.r||170).slice(0,CAPV)){const an=Math.atan2(g.y-f.y,g.x-f.x);if(!g.dummy){const d=Math.hypot(f.x-g.x,f.y-g.y)||1;g.kx+=(f.x-g.x)/d*300;g.ky+=(f.y-g.y)/d*300}
   hurt(f,g,14*pw(f,'s2'),0,an,.2,{cc:{sil:1.5}});if(!g.dummy&&!g.dead){const q=Math.min(g.qi||0,20);g.qi-=q;f.qi=Math.min(f.mqi,f.qi+q)}}
  if(f.isP||near2P(f))txt(f.x,f.y-80,S.n,'#ff9ab0',15);sfxAt(f,'wave')},
 lgMirror(f,S){f.lgMirT=1.5;if(nearC(f.x,f.y))fxs.push({k:'ring',x:f.x,y:f.y,life:.5,max:.5,c:'#b4bcff',r:54});if(f.isP||near2P(f))txt(f.x,f.y-80,S.n,'#c8ceff',14);sfxAt(f,'parry',.7)},
 lgOne(f,S){f.castT=1.05;f.lgOneT=1.05;
  for(const g of lgFoes(f,160)){if(g.dummy)continue;g.slowF=g.slowT>0?Math.max(g.slowF,.7):.7;g.slowT=Math.max(g.slowT||0,2.2)}
  if(f.isP||near2P(f)){hitStop=Math.max(hitStop,.12);if(flashA<.3){flashA=.3;flashC='170,180,255'}txt(f.x,f.y-100,'หยุดกาล!','#c8ceff',18)}
  if(nearC(f.x,f.y))fxs.push({k:'ring',x:f.x,y:f.y,life:1,max:1,c:'#8f9cff',r:160});
  [.18,.34,.5,.66,.86].forEach((t,i)=>LGQ.push({t,f,fn(o){const a=i*TAU/5+gt;fxs.push({k:'slash',x:o.x,y:o.y,a,s:i%3,st:'cloud_arc',life:.24,max:.24,r:170,c:'170,180,255'});
   boom({x:o.x+Math.cos(a)*30,y:o.y+Math.sin(a)*30,own:o,r:170,dmg:16*pw(o,ultK90(o)),stun:.1,fx:'moon',ult:true,rb:true,cc:i===2?{kup:.7,kupKd:1}:i>2?{air:true}:null})}}))}};
{const _bs=botSkill;botSkill=function(b,k,g,d,dx,dy,dt){const S=skOf(b,k);
 if(!b.lg||!S||S.t!=='buff'||!LGKIND[S.kind])return _bs(b,k,g,d,dx,dy,dt);
 if(b.sl[k]<1||b.cd[k]>0||!canPay(b,k))return null;const pm=isUlt90(b,k)?2.5:1;
 if(S.kind==='lgStar'&&d<200&&Math.random()<pm*dt*1.4)return{k};
 if(S.kind==='lgVoid'&&d<180&&Math.random()<pm*dt*1.4)return{k};
 if(S.kind==='lgMirror'&&d<260&&(g.atkT>0||g.castT>0||g.pend||g.airT>0)&&Math.random()<dt*6)return{k};
 if(S.kind==='lgOne'&&d<150&&Math.random()<pm*dt*1.2)return{k};
 return null}}
/* combat hooks */
{const _pp=parryProc;parryProc=function(g,a){
 if(lgPas(g)&&g.lg==='orthodox'&&a&&a!==g&&!a.dead&&!a.dummy&&gt>(g.lgPpCd||0)){g.lgPpCd=gt+.8;lgProj(g,a,18*pw(g,'s1'),'gold');if(g.isP||near2P(g))txt(g.x,g.y-104,'กระบี่สวนกลับ','#ffe9a8',13)}
 return _pp(g,a)}}
{const _h=hurt;hurt=function(a,g,amt,kb,ang,stun,o){o=o||{};
 if(!a||!g||a===g||g.dummy)return _h(a,g,amt,kb,ang,stun,o);
 if(g.legend&&isPS(a)&&gt<(g.lgGraceT||0))return;
 if(a.legend&&isPS(g)&&gt<(a.lgGraceT||0))return;
 if(g.legend&&!g.dead){
  if(isPS(a)&&!g.lgDuel){if(!g.lgAngry){g.lgAngry=true;g.rage=g.mRage;lgRepAdd(g.legend,-15,'โจมตีนอกการประลอง');say(g,g.legend==='evil'?'กล้าดีนัก! โลหิตเจ้าจะเป็นของข้า':'ในเมื่อเลือกทางนี้ ก็จงรับกระบี่ข้า');feed(g.name+' ถูกท้าทาย และพร้อมสู้ตายกับ'+(a.name||'ผู้บุกรุก'),true)}g.lgFoe=a}
  else if(!g.lgDuel&&(!g.lgFoe||g.lgFoe.dead))g.lgFoe=a;
  g.lgCalmT=gt;if(g.ai&&g.lgFoe){g.ai.tg=g.lgFoe;g.ai.think=Math.min(g.ai.think,.05)}}
 if(g.lgMirT>0&&!o.dot&&!g.dead&&g.shield<=0&&!(g.dashT>0||g.airT>0||g.vaultT>0)&&!inSafe(g.x,g.y)){lgMirror(g,a,amt,o);return}
 if(a.lgBrkT>0&&!o.dot&&!g.dead){if(g.parry&&g.parryBreakT<=0)breakGuard(a,g,2,.6);g.autoBlkCd=Math.max(g.autoBlkCd||0,.4)}
 const pas=lgPas(a);
 if(pas&&a.lg==='evil'&&!o.dot&&g.mhp>0)amt*=1+.35*clamp(1-g.hp/g.mhp,0,1);
 if(o.ult&&a.lg==='orthodox'&&g.bar>0)g.bar=Math.floor(g.bar*.5);
 let cs=null;if(pas&&a.lg==='supreme'&&!o.dot){cs=[a.critBufT,a.critBufF,a.critDmgF];if(a.critBufT>0)a.critDmgF=(a.critDmgF||0)+.3;else{a.critBufT=1;a.critBufF=0;a.critDmgF=.3}}
 const hp0=g.hp;
 try{_h(a,g,amt,kb,ang,stun,o)}finally{if(cs){a.critBufT=cs[0];a.critBufF=cs[1];a.critDmgF=cs[2]}}
 const dealt=hp0-Math.max(0,g.hp);
 if(dealt>0&&a.lg&&!a.dead&&a.hp>0){let ls=0;if(a.lgLsT>0)ls+=a.lgLsF||0;if(pas&&a.lg==='evil')ls+=.12;if(ls>0)healTo(a,dealt*ls,false)}
 if(g.legend&&g.lgDuel&&!g.dead&&g.hp<=g.mhp*.5&&isPS(a))lgDuelEnd(true)}}
{const _k=kill;kill=function(a,g){
 if(g&&g.isP&&P&&P.lgDuelK&&a&&a.legend===P.lgDuelK){g.hp=Math.max(1,Math.round(g.mhp*.05));lgDuelEnd(false);return}
 if(g&&g.legend&&g.lgDuel){g.hp=Math.round(g.mhp*.5);lgDuelEnd(true);return}
 _k(a,g);
 if(g&&g.legend){const k=g.legend;LGST[k]=gt+RESP.legend;g.resp=Math.max(g.resp||0,RESP.legend);lgReset(g);
  feed(LGN[k]+' พ่ายแพ้ · จะกลับมาอีกครั้ง',true);
  if(k==='supreme')LGQ.push({t:2.4,f:g,any:true,fn(o){const j=fighters.indexOf(o);if(j>=0)fighters.splice(j,1);duguMove(true)}})}}}
{const _r=respawn;respawn=function(f){_r(f);if(f&&f.legend){lgReset(f);f.rage=f.mRage*.5;if(f.lgSpot){f.x=f.lgSpot.x;f.y=f.lgSpot.y}}}}
{const _gx=gainXp;gainXp=function(f,v){if(f&&f.legend)return;_gx(f,v)}}
/* hostility: legends are neutral unless someone fights them */
{const _ho=hostile;hostile=function(b,g){
 if(b&&g&&b!==g&&!g.dummy&&(b.legend||g.legend)){if(b.legend&&g.legend)return false;
  const L=b.legend?b:g,o=b.legend?g:b,F=L.lgFoe;if(!F||F.dead)return false;
  if(L.lgDuel)return o===F;if(o===F)return true;return isPS(F)&&isPS(o)}
 return _ho(b,g)}}
{const _nv=npcVsPlayer;npcVsPlayer=function(b){if(b&&b.legend)return !!P&&!P.dead&&hostile(b,P);return _nv(b)}}
{const _pop=populate;populate=function(){_pop();if(!DUGU.z)DUGU.z=pick(DZ);lgSpawnZone()}}
var LGSAY={orthodox:['กระบี่ที่แท้ อยู่ที่ใจ มิใช่ที่คม','ผู้ฝึกกระบี่ ต้องรู้จักเก็บกระบี่','ฟ้ากว้าง ใจคนต้องกว้างกว่า'],evil:['โลกนี้มีแต่ผู้แข็งแกร่งกับผู้ถูกกลืนกิน','อยากได้วิชาข้า ก็พิสูจน์ด้วยโลหิต','ความเมตตาคือจุดอ่อน'],supreme:['ไร้กระบวนท่า จึงไร้ช่องโหว่','ข้าเดินทางมาทั้งชีวิต เพื่อหาคู่ต่อสู้สักคน','อย่ายึดติดกับท่า จงเข้าใจหัวใจของกระบี่']};
$('bLg').addEventListener('click',()=>{lgOpen()});
$('lgBye').addEventListener('click',()=>{lgClose()});
addEventListener('keydown',e=>{const k=(e.key||'').toLowerCase();if(state==='lgdlg'){e.stopPropagation();if(k==='escape'||k==='t'||k==='p')lgClose();return}
 if(state==='play'&&!e.repeat&&k==='t'&&LGNEAR){e.stopPropagation();lgOpen()}},true);
/* UI */
{const _as=applySchoolUi;applySchoolUi=function(){_as();if(P&&P.lg&&LGS[P.lg]){$('bWt').innerHTML=LGS[P.lg].sh+'<small>วิชาลับ</small>';$('bW').style.setProperty('--scw',LGC[P.lg])}}}
/* save */
{const _ws=wSave;wSave=function(){_ws();try{const s=JSON.parse(localStorage.getItem(WKEY)||'null');if(!s||!P)return;s.lgr=lgRepObj();s.lgk=P.lg||null;s.lgp=P.lgPick||null;s.lgz=DUGU.z;localStorage.setItem(WKEY,JSON.stringify(s))}catch(e){}}}
$('devOff').addEventListener('click',()=>{if(!P)return;P.lgFree=false;if(P.lg&&lgEff0(P,P.lg)<LGU.s1)lgUnequip(P,P.set|0,true)});
/* 5.3: the 7 ground pictures load in loadTex53 (tex_*.jpg first, then tex_*.png) */
const TEXK34={[T.GRASS]:'grass',[T.FOREST]:'forest',[T.SAND]:'sand',[T.WATER]:'water',[T.PATH]:'path',[T.FLOOR]:'floor',[T.ROCK]:'rock'};chunks.clear();
{const _zd=zoneDerived;zoneDerived=function(){decoGen();_zd()}}

/* ---------- 3.4 art pass: chibi characters (bigger sparkly eyes, hair shine, robe light, soft shadow, footstep dust, dash streaks) ---------- */
drawFace=function(f,hy,fx,L,sit){
 const ex=fx*1.4,ey=hy+3.2;ctx.lineCap='round';ctx.lineJoin='round';
 const hurt=f.hitT>.08||f.stun>.25||f.dead,med=sit&&f.med,bl=((gt+f.id*.37)%3.4)<.12,fem=f.gd==='f';
 if(med||bl){ctx.strokeStyle=OL;ctx.lineWidth=1.7;for(const s of [-1,1]){const x=ex+s*5.7;ctx.beginPath();if(med)ctx.arc(x,ey+.6,2.8,PI*1.12,PI*1.88);else{ctx.moveTo(x-2.8,ey+1);ctx.quadraticCurveTo(x,ey+2.6,x+2.8,ey+1)}ctx.stroke();if(fem&&!med){ctx.beginPath();ctx.moveTo(x+s*2.6,ey+1.2);ctx.lineTo(x+s*3.8,ey+.2);ctx.stroke()}}}
 else if(hurt){ctx.strokeStyle=OL;ctx.lineWidth=1.8;for(const s of [-1,1]){const x=ex+s*5.7,d=s*fx;ctx.beginPath();ctx.moveTo(x-2.5*d,ey-2.6);ctx.lineTo(x+2.3*d,ey);ctx.lineTo(x-2.5*d,ey+2.6);ctx.stroke()}}
 else{const ir=L.eye,dk=shadeHex(ir,-.42),lt=shadeHex(ir,.28),look=f.moving?fx*.5:0;
  for(const s of [-1,1]){const x=ex+s*5.7;
   ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(x,ey+.2,3.4,4.5,0,0,TAU);ctx.fill();
   ctx.fillStyle=dk;ctx.beginPath();ctx.ellipse(x+look,ey+.6,2.9,3.9,0,0,TAU);ctx.fill();
   ctx.fillStyle=ir;ctx.beginPath();ctx.ellipse(x+look,ey+1.4,2.5,3,0,0,TAU);ctx.fill();
   ctx.fillStyle=lt;ctx.beginPath();ctx.ellipse(x+look,ey+2.6,1.8,1.3,0,0,TAU);ctx.fill();
   ctx.fillStyle='#2a2030';ctx.beginPath();ctx.ellipse(x+look,ey+.8,1.05,1.6,0,0,TAU);ctx.fill();
   ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x+look-1.1*fx,ey-1.3,1.45,0,TAU);ctx.fill();ctx.beginPath();ctx.arc(x+look+1.1*fx,ey+2.4,.7,0,TAU);ctx.fill();
   ctx.strokeStyle=OL;ctx.lineWidth=fem?2.1:1.8;ctx.beginPath();ctx.ellipse(x,ey+.2,3.5,4.6,0,PI*1.1,PI*1.9);ctx.stroke();
   if(fem){ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(x+s*3,ey-2.6);ctx.lineTo(x+s*4.7,ey-4.1);ctx.moveTo(x+s*3.4,ey-1.2);ctx.lineTo(x+s*5,ey-1.9);ctx.stroke()}}}
 if(!fem&&!med){ctx.strokeStyle=L.hair2||OL;ctx.lineWidth=2.1;for(const s of [-1,1]){const x=ex+s*5.7;ctx.beginPath();ctx.moveTo(x+s*3.1,ey-6.4);ctx.quadraticCurveTo(x,ey-7.2,x-s*2.5,ey-5.6);ctx.stroke()}}
 else if(fem&&!med&&!hurt){ctx.strokeStyle=shadeHex(L.hair||'#555555',.1);ctx.lineWidth=1.2;for(const s of [-1,1]){const x=ex+s*5.7;ctx.beginPath();ctx.moveTo(x+s*2.6,ey-6.6);ctx.quadraticCurveTo(x,ey-7.4,x-s*2.2,ey-6.4);ctx.stroke()}}
 if(f.sc==='moon')return;
 const mx=ex*.8,my=hy+10;ctx.strokeStyle=OL;ctx.lineWidth=1.3;
 if(hurt){ctx.fillStyle='#b9505a';ctx.beginPath();ctx.ellipse(mx,my+.4,1.6,1.9,0,0,TAU);ctx.fill()}
 else if(f.atkT>0||f.castT>0||f.ultT>0){ctx.fillStyle='#b9505a';ctx.beginPath();ctx.arc(mx,my-.4,2.1,0,PI);ctx.closePath();ctx.fill();ctx.fillStyle='#ff9aa6';ctx.beginPath();ctx.ellipse(mx,my+.9,1.1,.6,0,0,TAU);ctx.fill()}
 else if(f.med){ctx.beginPath();ctx.moveTo(mx-1.4,my-.6);ctx.lineTo(mx+1.4,my-.6);ctx.stroke()}
 else{ctx.beginPath();ctx.arc(mx,my-1.4,1.8,.35,PI-.35);ctx.stroke()}
};
{const _ph=paintHead;paintHead=function(k,back,hat,gd){_ph(k,back,hat,gd);
 // soft hair shine ("angel ring") and a faint shade under the bangs; cached per head sprite, so no per-frame cost
 if(k!=='moon'&&!(k==='wind'||hat)){ctx.save();ctx.lineCap='round';ctx.strokeStyle='rgba(255,255,255,.42)';ctx.lineWidth=1.7;ctx.beginPath();ctx.arc(0,back?-1:-3,back?11:12.6,-1.35,-.95);ctx.stroke();ctx.beginPath();ctx.arc(0,back?-1:-3,back?11:12.6,-2.2,-2.05);ctx.stroke();ctx.restore()}
 if(!back){ctx.save();ctx.fillStyle='rgba(255,150,140,.14)';ctx.beginPath();ctx.ellipse(-6.6,6.6,3.6,2.2,0,0,TAU);ctx.ellipse(9.4,6.6,3.6,2.2,0,0,TAU);ctx.fill();ctx.fillStyle='rgba(255,255,255,.55)';ctx.beginPath();ctx.arc(-5.6,5.8,.7,0,TAU);ctx.arc(10.4,5.8,.7,0,TAU);ctx.fill();ctx.restore()}}}
HEADS.clear();
{const _sf=drawSchoolFront;drawSchoolFront=function(f,top,bot,hy,fx,up,sit){
 if(!sit&&!(f.flash>0)){ctx.save();ctx.lineCap='round';ctx.strokeStyle='rgba(255,255,255,.22)';ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(fx*4.2,top+13);ctx.quadraticCurveTo(fx*6.6,(top+bot)/2+4,fx*8.4,bot-2.4);ctx.stroke();
  ctx.strokeStyle='rgba(60,40,70,.1)';ctx.lineWidth=2.6;ctx.beginPath();ctx.moveTo(-10.5,bot-3.2);ctx.quadraticCurveTo(0,bot-.6,10.5,bot-3.2);ctx.stroke();ctx.restore()}
 _sf(f,top,bot,hy,fx,up,sit)}}
{const _u=update;update=function(dt){_u(dt);try{stepFx34(dt)}catch(e){}}}
{const _df=drawFighter;drawFighter=function(f){
 if(!f.dead&&f.dashT>0&&f._vp!==1){const a=(f.fa||0)+PI,c=Math.cos(a),s=Math.sin(a);ctx.save();ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineCap='round';ctx.lineWidth=2;ctx.beginPath();
  for(const [o,l] of [[-10,26],[0,38],[10,26]]){const bx=f.x-s*o+c*12,by=f.y-22+c*o*.5+s*6;ctx.moveTo(bx,by);ctx.lineTo(bx+c*l,by+s*l*.6)}ctx.stroke();ctx.restore()}
 _df(f)}}
{const _h=hurt;hurt=function(a,g,amt,kb,ang,stun,o){_h(a,g,amt,kb,ang,stun,o);
 if(!a||!g||a===g||a.dummy||g.dummy||a.legend||g.legend||isAlly(a,g))return;
 const vs=sectOf(g);if(!vs||sectOf(a)===vs)return;a._hitSect=vs;a._hitT=gt;
 if(g.isP&&P&&P.lgDuelK)return;callHelp(g,a,vs)}}
{const _ho=hostile;hostile=function(b,g){const r=_ho(b,g);if(r)return r;
 if(!b||!g||b===g||b.dummy||g.dummy||b.legend||g.legend||isAlly(b,g)||b.isP)return false;
 const bs=sectOf(b);
 if(bs&&!isPS(g)&&g._hitSect===bs&&g._hitT!=null&&gt-g._hitT<10&&sectOf(g)!==bs)return true;
 if(P&&!P.dead&&bs&&bs===P.sc&&g!==P&&!isPS(g)&&!P.lgDuelK){
  if(P.lastBy===g&&P.lastHurt!=null&&gt-P.lastHurt<10)return true;
  if(g.ai&&g.ai.tg===P&&_ho(g,P)&&Math.hypot(g.x-P.x,g.y-P.y)<420)return true}
 if(b.npc&&b.anchor&&!b.temp&&!b.party&&b.home===Z.sect&&g.rival&&!g.npc&&g.sc&&g.sc!==b.home&&inBase(g.x,g.y)&&!nightNow())return true;
 return false}}


/* ---------- 3.7 key guide screen + rebinding ---------- */
var kbEl=document.createElement('div');kbEl.id='keys';kbEl.className='scr hide';
kbEl.innerHTML='<div class="card wide kb"><h2 class="t">ปุ่มควบคุม</h2><p class="sub" id="kbSub"></p><div id="kbBody"></div><div class="btns"><button class="go alt" id="kbMode" type="button"></button><button class="go alt" id="kbReset" type="button">คืนค่าเริ่มต้น</button><button class="go" id="kbClose" type="button">กลับ</button></div></div>';
document.body.appendChild(kbEl);
var KBG=['เดิน','ต่อสู้','อื่น ๆ'];
var KBMODEN={auto:'ปุ่มบนจอ: สลับเองตามที่ใช้',pc:'ปุ่มบนจอ: แบบคอมเสมอ',touch:'ปุ่มบนจอ: แบบมือถือเสมอ'};
{const mk=document.createElement('button');mk.className='go alt';mk.id='mKeys';mk.type='button';mk.textContent='ปุ่มควบคุม (H)';const wm=$('mWm');
 try{if(wm&&wm.parentNode)wm.parentNode.insertBefore(mk,wm)}catch(_){}mk.addEventListener('click',()=>{kbOpen()})}
$('kbClose').addEventListener('click',()=>{kbClose()});
$('kbReset').addEventListener('click',()=>{kbReset();kbRender();sfx('pick')});
$('kbMode').addEventListener('click',()=>{const o=['auto','pc','touch'];kbSetMode(o[(o.indexOf(INMODE)+1)%3]);kbMsg=INMODE==='pc'?'ซ่อนจอยและปุ่มมือถือ ใช้คีย์บอร์ดกับเมาส์':INMODE==='touch'?'แสดงจอยและปุ่มมือถือตลอด':'สลับเอง: ใช้คีย์บอร์ดหรือเมาส์จะซ่อนปุ่มมือถือ แตะจอจะแสดงกลับมา';kbRender();sfx('pick')});
kbEl.addEventListener('click',e=>{if(KBcap&&e.target&&!(e.target.classList&&e.target.classList.contains('kbk'))){KBcap=null;kbRender()}});
{const _as=applySchoolUi;applySchoolUi=function(){_as();kbLabels()}}
if(INMODE==='pc')setPc(true);else if(INMODE==='touch')setPc(false);else setPc(!isTouch);
kbLabels();


/* ---------- 4.1 five attributes + derived combat values ---------- */
var STK=['str','agi','nei','spi','con'];
var STN={str:'พลังกาย',agi:'ความคล่องแคล่ว',nei:'ลมปราณ',spi:'จิตวิญญาณ',con:'ความอึด'};
var STD={str:'พลังโจมตีทุกท่า +1% ต่อแต้ม',agi:'คริติคอล ความเร็ว และตัวเบา',nei:'ลมปราณสูงสุด ฟื้นลมปราณ และพลังวิชา',spi:'ความแรงคริ เกจปัดป้อง โทสะ และการฟื้นฟู',con:'พลังชีวิต ลดความเสียหาย และการฟื้นพลังชีวิต'};
var STB={cloud:[10,10,10,10,10],iron:[13,7,8,9,14],moon:[10,14,9,10,8],jade:[8,9,13,13,10],fire:[14,10,8,8,11],phoenix:[9,12,12,10,8],wind:[11,10,10,9,12],venom:[9,11,13,11,8]};
var NGST={yang:{str:2,con:2},yin:{agi:3,spi:1},taiji:{nei:2,spi:2}};
var HPX=1.6;
/* test switch only (never saved): ST_LEGACY=true turns the 4.1 stat and gear layer off so the 1.x to 3.x test suites can check the older rules unchanged */
var ST_LEGACY=false;
var OPTN={str:'พลังกาย',agi:'ความคล่องแคล่ว',nei:'ลมปราณ',spi:'จิตวิญญาณ',con:'ความอึด',atk:'พลังโจมตี',def:'ลดความเสียหาย',hp:'พลังชีวิต',crit:'โอกาสคริติคอล',critD:'ความแรงคริติคอล',spd:'ความเร็ว',qiR:'ฟื้นลมปราณ',parry:'เกจปัดป้อง',skill:'พลังวิชา',hpP:'พลังชีวิต',wa:'พลังอาวุธ'};
var OPTP={atk:1,def:1,crit:1,critD:1,spd:1,qiR:1,skill:1,hpP:1,wa:1};
{const _as=applyStats;applyStats=function(f){_as(f);if(!f||f.dummy||!f.sc)return;
 if(ST_LEGACY){f.gs={};f._b0={mhp:f.mhp,mqi:f.mqi,dm:f.dm,speed:f.speed};f.gSk=1;f.gWa=1;f.qiRM=1;f.gCrit=0;f.gCritD=0;f.gDef=0;f.hpRM=1;f.rgG=1;f.mQg=100;f.mParryE=100;f.noWep=false;return}
 const b0={mhp:f.mhp,mqi:f.mqi,dm:f.dm,speed:f.speed};f._b0=b0;
 const g=gearSum(f);f.gs=g;const o=stDerive(f,b0,g,wepMult(f));
 f.attr=o.attr;f.dm=o.dm;f.gSk=o.gSk;f.mqi=o.mqi;f.qiRM=o.qiRM;f.gCrit=o.gCrit;f.gCritD=o.gCritD;f.speed=o.speed;f.mQg=o.mQg;f.mhp=o.mhp;f.gDef=o.gDef;f.hpRM=o.hpRM;f.mParryE=o.mParryE;f.rgG=o.rgG;f.gWa=o.gWa;
 if(f.qg>f.mQg)f.qg=f.mQg;if(f.parryE>f.mParryE)f.parryE=f.mParryE;if(f.qi>f.mqi)f.qi=f.mqi}}

/* ---------- 4.1 gear: 8 slots, 3 armour lines, 5 rarities ---------- */
var GKEY='yuttapop-gear-v1',GBAG=40;
var GSLOT=['hat','neck','main','off','body','arm','boot','leg'];
var GSLN={hat:'หมวก',neck:'สร้อย',main:'อาวุธหลัก',off:'อาวุธรอง',body:'เสื้อ',arm:'ปลอกแขน',boot:'รองเท้า',leg:'ปลอกขา'};
var GRN=['เหล็กธรรมดา','เหล็กกล้า','ปราณบริสุทธิ์','หยกยอดยุทธ','ศาสตราบรรพกาล'];
var GRC=['#a59c90','#3fae68','#3f8fe0','#9a5fe0','#e0a020'];
var GMUL=[1,1.5,2.1,2.8,3.6],GREQ=[1,1,4,7,10];
var ARL={heavy:'เกราะหนัก',light:'เกราะเบา',scholar:'ชุดบัณฑิต'};
var ARLD={heavy:'ป้องกันสูง พลังชีวิตมาก แต่ช้าลงเล็กน้อย',light:'คล่องตัว คริติคอลและความเร็ว',scholar:'ลมปราณ ฟื้นลมปราณ และพลังวิชา'};
var ARMS=['hat','body','arm','boot','leg'],ARW={body:1,leg:.8,hat:.6,arm:.5,boot:.5};
var ARNM={heavy:{hat:'หมวกเหล็ก',body:'เสื้อเกราะหนัก',arm:'ปลอกแขนเหล็ก',boot:'รองเท้าเกราะ',leg:'ปลอกขาเหล็ก'},
 light:{hat:'ผ้าโพกเกราะเบา',body:'เสื้อเกราะเบา',arm:'ปลอกแขนหนัง',boot:'รองเท้าหนังเบา',leg:'ปลอกขาหนัง'},
 scholar:{hat:'หมวกบัณฑิต',body:'ชุดบัณฑิต',arm:'ปลอกแขนไหม',boot:'รองเท้าบัณฑิต',leg:'ปลอกขาไหม'}};
var WTN={sword:'กระบี่',sabre:'ดาบ',spear:'ทวน',dagger:'กริช',fist:'สนับมือ',staff:'กระบอง',fan:'พัด',claw:'กรงเล็บ'};
/* [Claude 7.1] needle (เข็มลับ) for set weapons, hidden from Object.keys so old drops and tests are unchanged */
try{Object.defineProperty(WTN,'needle',{value:'เข็มลับ',enumerable:false,writable:true,configurable:true})}catch(e){}
var GSETB={heavy:[[3,{def:4}],[5,{hpP:8}]],light:[[3,{crit:3}],[5,{spd:3}]],scholar:[[3,{skill:5}],[5,{qiR:10,parry:10}]]};
var GOPT={w:['str','agi','nei','atk','crit','critD','skill'],hat:['spi','nei','con','def','qiR'],neck:['spi','nei','hp','crit','skill','qiR'],body:['con','str','hp','def','parry'],arm:['str','agi','atk','crit','parry'],boot:['agi','spd','con','def','parry'],leg:['con','agi','hp','def','spd']};
var GRNG={str:[1,3],agi:[1,3],nei:[1,3],spi:[1,3],con:[1,3],atk:[1,2.5],def:[.8,1.6],hp:[15,30],crit:[.5,1.2],critD:[2,5],spd:[.5,1.2],qiR:[2,5],parry:[2,5],skill:[1,2.5]};
var GEAR={eq:{},bag:[],seq:1,kit:false,sum:null,nw:0};
{const _k=kill;kill=function(a,g){_k(a,g);try{if(a&&g&&a!==g&&P&&(a.isP||a.party)&&!g.isP&&!g.dummy&&!g.party&&GEAR.kit)gDropFrom(g)}catch(e){}}}
{const _ss=setSchool;setSchool=function(f,key){_ss(f,key);if(f&&f.isP&&GEAR.kit){gGrantSchool();gAutoArm();WKY=''}}}
gLoad();
/* secret set needs its own weapon: on equip, arm it from the bag, or hand one over the first time */
{const _le=lgEquip;lgEquip=function(f,k,force){const r=_le(f,k,force);
 if(r&&f&&f.isP&&GEAR.kit&&!ST_LEGACY&&LGS[k]){const t=LGS[k].wep||'fist',e=GEAR.eq;
  if(t!=='fist'&&!(e.main&&e.main.t===t)&&!(e.off&&e.off.t===t)){let it=null,bi=-1;GEAR.bag.forEach((x,i)=>{if(x.s==='w'&&x.t===t&&canWear(x)&&(bi<0||x.r>GEAR.bag[bi].r))bi=i});
   if(bi>=0){it=GEAR.bag.splice(bi,1)[0]}else if(!gOwned(t)){it=mkItem('w',2,t,1);toast('ได้รับ'+WTN[t]+'สำหรับวิชาลับ','สวมเป็นอาวุธหลักให้แล้ว · อาวุธเดิมย้ายไปช่องรองหรือกระเป๋า (C)')}
   if(it){const om=e.main;e.main=it;if(om){if(!e.off)e.off=om;else GEAR.bag.unshift(om)}}}
  WKY='';gChanged(true)}
 return r}}

/* ---------- 4.1 character status screen: gear doll, bag, stats, neigong ---------- */
var ivEl=document.createElement('div');ivEl.id='inv';ivEl.className='scr hide';
ivEl.innerHTML='<div class="card wide iv"><h2 class="t">สถานะตัวละคร</h2><p class="sub" id="ivSub"></p>'+
 '<div id="ivTabs" role="tablist"><button type="button" id="ivTg" data-t="gear">อุปกรณ์และกระเป๋า</button><button type="button" id="ivTs" data-t="stat">สเตตัส</button><button type="button" id="ivTn" data-t="ng">ปราณในและธาตุ</button></div>'+
 '<div id="ivBody"></div><div class="btns"><button class="go" id="ivClose" type="button">กลับสู่ยุทธภพ</button></div></div>';
document.body.appendChild(ivEl);
var ivTab='gear',ivSel=null,ivDel=null,ivFrom='play';
$('ivClose').addEventListener('click',()=>{invClose()});
for(const id of ['ivTg','ivTs','ivTn'])$(id).addEventListener('click',e=>{e.preventDefault();const b=$(id);ivTab=(b.dataset&&b.dataset.t)||'gear';invRender()});
{const tb=document.createElement('button');tb.className='tb';tb.id='tInv';tb.type='button';tb.setAttribute('aria-label','สถานะตัวละคร');
 tb.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h10l2 4-3 2v9H8v-9L5 9z" fill="#ffc6dc" stroke="#4b3a3f" stroke-width="1.6" stroke-linejoin="round"/><path d="M10 5c.4 1.6 3.6 1.6 4 0" fill="none" stroke="#4b3a3f" stroke-width="1.5"/><path d="M12 7v13" stroke="#f08a3c" stroke-width="1.6"/></svg><span>ตัวละคร</span><em id="invBadge"></em>';
 const mn=$('tMenu');try{if(mn&&mn.parentNode)mn.parentNode.insertBefore(tb,mn)}catch(_){}tb.addEventListener('click',()=>{invOpen()})}
{const mb=document.createElement('button');mb.className='go alt';mb.id='mInv';mb.type='button';mb.textContent='สถานะตัวละคร · อุปกรณ์ (C)';const wm=$('mWm');
 try{if(wm&&wm.parentNode)wm.parentNode.insertBefore(mb,wm)}catch(_){}mb.addEventListener('click',()=>{invOpen()})}
addEventListener('keydown',e=>{const k=(e.key||'').toLowerCase();
 if(state==='inv'){if(e.repeat)return;if(k==='escape'||k==='c'||k==='p'){if(e.preventDefault)e.preventDefault();invClose()}return}
 if(state!=='play'||e.repeat)return;
 if(k==='c')invOpen();else if(k==='='||k==='+')zoomStep(1);else if(k==='-'||k==='_')zoomStep(-1)});
KBREMAP.add('inv');
{const _kl=kbLabels;kbLabels=function(){_kl();const pc=document.body.classList.contains('pc');const mi=$('mInv');if(mi)mi.textContent='สถานะตัวละคร · อุปกรณ์ ('+kbN('inv')+')'}}
kbLabels();invBadge();

/* ---------- 4.1 weapon rule + auto weapon swap (player) ---------- */
var WKY='';
{const _up=update;update=function(dt){if(P&&P.sc&&!GEAR.kit&&inGame())gKit();wepTick();_up(dt)}}

/* ---------- 4.1 big-battle balance: target cap + CC diminishing returns ---------- */
var CAPA=8,CAPV=5,CCDR=[1,.6,.3,0],CCRST=10;
{const _lf=lgFoes;lgFoes=function(f,R){const o=_lf(f,R);if(o.length<=CAPA)return o;return o.map(g=>[Math.hypot(g.x-f.x,g.y-f.y),g]).sort((a,b)=>a[0]-b[0]).slice(0,CAPA).map(e=>e[1])}}
{const _h=hurt;hurt=function(a,g,amt,kb,ang,stun,o){
 o=o||{};if(!g||g.dummy||g.dead||o.dot)return _h(a,g,amt,kb,ang,stun,o);
 const C=o.cc,hasC=!!(C&&(C.kup||C.kd||C.root||C.sil)),big=(stun||0)>=.5;
 if(!hasC&&!big)return _h(a,g,amt,kb,ang,stun,o);
 const f=ccF(g);let o2=o,st=stun;
 if(f<1){if(hasC){const c2=Object.assign({},C);for(const k of ['kup','kd','root','sil','kupKd'])if(c2[k])c2[k]=f>0?c2[k]*f:0;o2=Object.assign({},o,{cc:c2})}if(big)st=f>0?stun*f:.1}
 const s0=g.stun||0,k0=g.kdT||0,a0=g.airCcT||0,r0=g.rootT||0,i0=g.silT||0;
 const res=_h(a,g,amt,kb,ang,st,o2);
 const landed=(g.stun||0)>s0+.01&&big||(g.kdT||0)>k0||(g.airCcT||0)>a0||(g.rootT||0)>r0+.01||(g.silT||0)>i0+.01;
 if(f>0&&landed){g.ccN=(g.ccN|0)+1;g.ccLast=gt}
 else if(f===0&&g.lastHurt===gt&&gt>(g.ccTxtT||0)){g.ccTxtT=gt+.8;if(g.isP||near2P(g))txt(g.x,g.y-86,'ต้านทาน CC','#9fd0ff',13)}
 return res}}
{const _cf=clearFx;clearFx=function(f){_cf(f);f.ccN=0;f.ccLast=-99}}

/* ---------- 4.1 camera zoom ---------- */
var ZKEY='yuttapop-zoom-v1',ZLV=[.6,.7,.8,.9,1,1.15,1.3],camZoom=1,zmT=0;
try{const v=parseFloat(localStorage.getItem(ZKEY));if(ZLV.indexOf(v)>=0)camZoom=v}catch(e){}
{const r=document.createElement('div');r.id='zmRow';r.innerHTML='<button type="button" id="zmOut" aria-label="ซูมออก มองกว้าง">−</button><span id="zmPct">100%</span><button type="button" id="zmIn" aria-label="ซูมเข้า">+</button>';
 const rt=$('right'),mm=$('mm');try{if(rt&&mm&&mm.nextSibling)rt.insertBefore(r,mm.nextSibling);else if(rt)rt.append(r)}catch(_){}
 $('zmOut').addEventListener('click',e=>{e.stopPropagation();zoomStep(-1)});$('zmIn').addEventListener('click',e=>{e.stopPropagation();zoomStep(1)});
 for(const id of ['zmOut','zmIn']){const b=$(id);b.addEventListener('pointerdown',e=>e.stopPropagation());b.addEventListener('touchstart',e=>e.stopPropagation(),{passive:true})}}
cv.addEventListener('wheel',e=>{if(state!=='play')return;if(e.preventDefault)e.preventDefault();const t=performance.now();if(t-zmT<140)return;zmT=t;zoomStep(e.deltaY>0?-1:1)},{passive:false});
resize();zoomLbl();
