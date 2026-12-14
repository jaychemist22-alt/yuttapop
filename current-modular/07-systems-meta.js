/* ยุทธภพพเนจร v6 (v3-modular) · 07-systems-meta.js
   ค่าสถานะ/อุปกรณ์ 8 ช่อง, อาชีพผลิต/คราฟต์/ยา, เซฟ/โหลด, ภารกิจ/ฉายา/สมุดภาพ, หอคอย, สัตว์ขี่/สัตว์เลี้ยง/Transmog, Build Code/ลานประลองเงา
   ไฟล์ทั้งหมดโหลดด้วย <script src> ตามลำดับใน index.html และใช้ตัวแปรร่วมกัน (classic script, ไม่ใช่ ES module)
   ดูว่าฟังก์ชันไหนอยู่ไฟล์ไหนได้ใน FILE_MAP.md */

function kbLoad(){KB=kbDef();INMODE='auto';try{const o=JSON.parse(localStorage.getItem(KBKEY)||'null');if(o&&typeof o==='object'){
 if(o.mode==='pc'||o.mode==='touch'||o.mode==='auto')INMODE=o.mode;
 const m=o.map,mv90=!leg90()&&o.v!==90;/* [Claude 9.0] keys saved before 9.0 keep their own choice, except the moved rows, which take the new defaults */if(m&&typeof m==='object')for(const r of KBA){if(mv90&&typeof KBMOVED90!=='undefined'&&KBMOVED90.includes(r[0]))continue;const v=m[r[0]];if(Array.isArray(v))KB[r[0]]=[0,1].map(i=>kbOkCode(v[i])?v[i]:null)}}}catch(e){KB=kbDef();INMODE='auto'}
 kbBuild()}
function kbSave(){try{localStorage.setItem(KBKEY,JSON.stringify({v:leg90()?1:90,mode:INMODE,map:KB}))}catch(e){}}

/* ---------- save ---------- */
const SKEY='yuttapop-save-v1';
function save(){if(!P)return;try{localStorage.setItem(SKEY,JSON.stringify({L:P.L,xp:P.xp,sp:P.sp,sl:P.sl,k:P.kills,d:P.deaths,sc:P.sc,st:P.set|0,ng:P.ngPick||null,ab:P.autoBlock?1:0,gd:P.gd==='f'?'f':'m',v90:leg90()?0:1}))}catch(e){}}
function load(){try{const s=JSON.parse(localStorage.getItem(SKEY)||'null');if(s&&s.L){P.L=clamp(s.L|0,1,MAXL);P.xp=+s.xp||0;P.sp=s.sp|0;for(const k in P.sl)if(s.sl&&s.sl[k]!=null)P.sl[k]=clamp(s.sl[k]|0,0,5);P.sl.feint=Math.max(1,P.sl.feint||1);if(!leg90()&&s.sl&&!s.v90){P.sl.ult=clamp(s.sl.s3|0,0,5);P.sl.s3=1}/* [Claude 9.0] old saves: the old s3 (rage) level moves to ult, the new Qi s3 starts at 1 */P.kills=s.k|0;P.deaths=s.d|0}if(s&&SCH[s.sc])P.sc=s.sc;if(s&&s.st>=0&&s.st<3)P.set=s.st|0;if(s&&NG[s.ng])P.ngPick=s.ng;if(s&&s.ab===0)P.autoBlock=false;if(s&&(s.gd==='f'||s.gd==='m'))P.gd=s.gd;abLabel()}catch(e){}}
/* save */
function wSave(){if(!P||!P.sc||!fighters.includes(P))return;try{localStorage.setItem(WKEY,JSON.stringify({z:(DG&&dgOf(ZID))?DG.from:ZID,rep:W3.rep,vis:W3.vis,party:PARTY.map(m=>({name:m.name,sc:m.sc,gd:m.gd,L:m.L}))}))}catch(e){}}
function wLoad(){try{const s=JSON.parse(localStorage.getItem(WKEY)||'null');if(!s)return;if(ZONES[s.z])W3.z=s.z;if(s.rep)for(const k of SCKEYS)W3.rep[k]=clamp(+s.rep[k]||0,-100,100)|0;if(s.vis)for(const k in s.vis)if(ZONES[k])W3.vis[k]=1;W3.party=Array.isArray(s.party)?s.party.slice(0,2):[]}catch(e){}}
function wReset(){try{localStorage.removeItem(WKEY)}catch(e){}for(const k of SCKEYS)W3.rep[k]=0;W3.vis={};W3.party=[];W3.z=null;PARTY.length=0}
{const _wl=wLoad;wLoad=function(){_wl();try{const s=JSON.parse(localStorage.getItem(WKEY)||'null');if(!s)return;if(s.city)for(const id in W3.city)W3.city[id]=SCH[s.city[id]]?s.city[id]:null;W3.frag=Math.max(0,s.frag|0);W3.kp=Math.max(0,s.kp|0);W3.lord=s.lord&&(s.lord.fac==='orthodox'||s.lord.fac==='evil')&&+s.lord.until>Date.now()?{fac:s.lord.fac,until:+s.lord.until}:null}catch(e){}}}
{const _wr=wReset;wReset=function(){_wr();for(const id in W3.city)W3.city[id]=null;W3.frag=0;W3.kp=0;W3.lord=null;W3.raid=null;W3.war=null;W3.raidT=rand(180,240);for(const k in ALT)delete ALT[k]}}
{const _wl=wLoad;wLoad=function(){lgRepObj();_wl();try{const s=JSON.parse(localStorage.getItem(WKEY)||'null');if(!s||!P)return;const R=lgRepObj();if(s.lgr)for(const k of LGK)R[k]=clamp(+s.lgr[k]||0,0,100)|0;
 if(LGS[s.lgp])P.lgPick=s.lgp;if(LGS[s.lgk]&&lgEff0(P,s.lgk)>=LGU.s1){P.lg=s.lgk;P.lgPick=s.lgk}if(DZ.includes(s.lgz))DUGU.z=s.lgz}catch(e){}}}
{const _wr=wReset;wReset=function(){_wr();if(P){P.legendRep={orthodox:0,evil:0,supreme:0};P.lg=null;P.lgPick=null;P.lgDuelK=null;P.lgFree=false}LGST={}}}
function optTxt(k,v){const s=v<0?'−':'+',a=Math.abs(v);return s+(OPTP[k]?(Math.round(a*10)/10)+'% ':Math.round(a)+' ')+(OPTN[k]||k)}
function stLv(f){return 1+.1*(((f&&f.L)||1)-1)}
function stRef(f){return 10*stLv(f)}
function stBase(f){const b=STB[f&&f.sc]||STB.cloud,k=stLv(f),o={};STK.forEach((s,i)=>o[s]=Math.round(b[i]*k));return o}
function stNg(f){return NGST[ngOf(f)]||{}}
function attrOf(f,g){const b=stBase(f),n=stNg(f),o={};g=g||{};for(const s of STK)o[s]=b[s]+(n[s]||0)+Math.round(g[s]||0);return o}
function stDerive(f,b0,g,wa){g=g||{};const A=attrOf(f,g),R=stRef(f),d=s=>A[s]-R,o={attr:A};
 o.dm=b0.dm*Math.max(.5,1+.01*d('str')+(g.atk||0)/100);
 o.gSk=Math.max(.5,1+.008*d('nei')+(g.skill||0)/100);
 o.mqi=Math.max(40,Math.round(b0.mqi+3*d('nei')));
 o.qiRM=Math.max(.5,1+.012*d('nei')+(g.qiR||0)/100);
 o.gCrit=clamp(.003*d('agi')+.0015*d('spi')+(g.crit||0)/100,-.05,.35);
 o.gCritD=clamp(.008*d('spi')+(g.critD||0)/100,-.2,1);
 o.speed=b0.speed*clamp(1+.003*d('agi')+(g.spd||0)/100,.85,1.2);
 o.mQg=Math.max(60,Math.round(100+d('agi')));
 const hm=f.hpMul&&f.hpMul!==1?f.hpMul:1;
 o.mhp=Math.max(1,Math.round((b0.mhp+(8*d('con')+(g.hp||0))*hm)*HPX*(1+(g.hpP||0)/100)));
 o.gDef=clamp(.003*d('con')+(g.def||0)/100,-.1,.45);
 o.hpRM=Math.max(.5,1+.01*d('con')+.005*d('spi'))*HPX;
 o.mParryE=Math.round(clamp(100+.8*d('spi')+.4*d('con')+(g.parry||0),70,170));
 o.rgG=Math.max(.6,1+.008*d('spi'));
 o.gWa=wa==null?1:wa;
 return o}
function baseCrit(f){return (f.sc==='moon'?.2+tier(f.L||1)*.03:.1)+(ngOf(f)==='yin'?.08:0)}
function statRows(f){const b0=f._b0||{mhp:f.mhp,mqi:f.mqi,dm:f.dm,speed:f.speed},B=stDerive(f,b0,{},1),T=stDerive(f,b0,f.gs||{},f.gWa||1);
 const r=(n,a,b,fmt,d)=>({n,a,b,fmt,d});
 const pc=v=>(Math.round(v*1000)/10)+'%';
 return [
  r('พลังชีวิตสูงสุด',B.mhp,T.mhp,v=>Math.round(v),'ฐาน HP ศึกใหญ่ ×'+HPX),
  r('ลมปราณสูงสุด',B.mqi,T.mqi,v=>Math.round(v)),
  r('พลังโจมตี',100*B.dm,100*T.dm*T.gWa,v=>Math.round(v),'รวมพลังอาวุธที่ถืออยู่'),
  r('พลังวิชา',100*B.dm*B.gSk,100*T.dm*T.gSk,v=>Math.round(v)),
  r('ลดความเสียหาย',B.gDef,T.gDef,pc),
  r('โอกาสคริติคอล',baseCrit(f)+B.gCrit,baseCrit(f)+T.gCrit,pc),
  r('ความแรงคริติคอล',(f.sc==='moon'?1.8:1.6)+B.gCritD,(f.sc==='moon'?1.8:1.6)+T.gCritD,pc),
  r('ความเร็วเดิน',B.speed,T.speed,v=>Math.round(v)),
  r('ฟื้นพลังชีวิต',B.hpRM/HPX,T.hpRM/HPX,pc),
  r('ฟื้นลมปราณ',B.qiRM,T.qiRM,pc),
  r('เกจปัดป้อง',B.mParryE,T.mParryE,v=>Math.round(v)),
  r('ตัวเบาสูงสุด',B.mQg,T.mQg,v=>Math.round(v)),
  r('ได้โทสะ',B.rgG,T.rgG,pc)].concat(leg6()?[]:dtRows6(f,B,T,r,pc))}
/* 6.5: external / internal defence rows (same numbers as dtDef6 in the combat engine) */
function dtRows6(f,B,T,r,pc){const R=stRef(f),dv=A=>{const d=s=>(A[s]||0)-R;return {e:clamp(.002*d('con')+.001*d('str'),-.08,.2),i:clamp(.002*d('spi')+.001*d('nei'),-.08,.2)}},b=dv(B.attr),t=dv(T.attr);
 return [r('ป้องกันภายนอก',b.e,t.e,pc,'หักดาเมจสายภายนอก คิดจากร่างกายและพละกำลัง'),r('ป้องกันภายใน',b.i,t.i,pc,'หักดาเมจสายภายใน คิดจากจิตวิญญาณและกำลังภายใน')]}
function optVal(k,m){const r=GRNG[k],v=(r[0]+Math.random()*(r[1]-r[0]))*m;return OPTP[k]?Math.round(v*10)/10:Math.max(1,Math.round(v))}
function mkItem(s,r,t,L){r=clamp(r|0,0,4);const m=GMUL[r],it={id:'g'+(GEAR.seq++)+'x'+((Math.random()*1e5)|0),s,r,L:Math.max(1,L|0)};
 if(s==='w')it.t=WTN[t]?t:'sword';else if(ARMS.includes(s))it.t=ARL[t]?t:'light';
 const pool=(GOPT[s]||GOPT.w).slice(),n=Math.min(pool.length,r+1);it.o=[];
 for(let i=0;i<n;i++){const k=pool.splice((Math.random()*pool.length)|0,1)[0];it.o.push([k,optVal(k,m)])}
 return it}
function itemName(it){if(!it)return'';if(it.s==='w')return WTN[it.t]+GRN[it.r];if(it.s==='neck')return'สร้อย'+GRN[it.r];return (ARNM[it.t]||ARNM.light)[it.s]+' · '+GRN[it.r]}
function itemKind(it){return it.s==='w'?'อาวุธ · '+WTN[it.t]:it.s==='neck'?'เครื่องประดับ · สร้อย':ARL[it.t]+' · '+GSLN[it.s]}
function itemBase(it){const m=GMUL[it.r],o={};
 if(it.s==='w')o.wa=Math.round(6*m*10)/10;
 else if(it.s==='neck')o.hp=Math.round(20*m);
 else{const w=ARW[it.s]||.5,r1=v=>Math.round(v*10)/10;
  if(it.t==='heavy'){o.def=r1(3*m*w);o.hp=Math.round(30*m*w);o.spd=r1(-1.5*w)}
  else if(it.t==='light'){o.def=r1(1.2*m*w);o.agi=Math.max(1,Math.round(2*m*w));o.spd=r1(.6*w)}
  else{o.def=r1(1*m*w);o.nei=Math.max(1,Math.round(2*m*w));o.qiR=r1(3*m*w)}}
 return o}
function itemReq(it){return GREQ[it.r]||1}
function canWear(it){return !!P&&(P.L>=itemReq(it)||devOn())}
function gFits(it,s){return !!it&&((s==='main'||s==='off')?it.s==='w':it.s===s)}
function gSan(it){if(!it||typeof it!=='object')return null;const s=it.s;if(!(s==='w'||s==='neck'||ARMS.includes(s)))return null;
 const o={id:String(it.id||('g'+(GEAR.seq++))).slice(0,24),s,r:clamp(it.r|0,0,4),L:Math.max(1,it.L|0)};
 if(s==='w')o.t=WTN[it.t]?it.t:'sword';else if(s!=='neck')o.t=ARL[it.t]?it.t:'light';
 o.o=(Array.isArray(it.o)?it.o:[]).filter(p=>Array.isArray(p)&&GRNG[p[0]]&&isFinite(p[1])).slice(0,5).map(p=>[p[0],+p[1]]);if(Array.isArray(it.lk))o.lk=[...new Set(it.lk.filter(i=>Number.isInteger(i)&&i>=0&&i<o.o.length))].slice(0,Math.max(0,o.o.length-1));if(it.cr)o.cr=1;return o}
function gLoad(){GEAR.eq={};GEAR.bag=[];GEAR.kit=false;GEAR.seq=1;GEAR.nw=0;
 try{const o=JSON.parse(localStorage.getItem(GKEY)||'null');if(o&&typeof o==='object'){GEAR.seq=Math.max(1,o.seq|0);
  for(const s of GSLOT){const it=gSan(o.eq&&o.eq[s]);if(it&&gFits(it,s))GEAR.eq[s]=it}
  GEAR.bag=(Array.isArray(o.bag)?o.bag:[]).map(gSan).filter(Boolean).slice(0,GBAG);GEAR.kit=!!o.kit;GEAR.nw=Math.min(GBAG,o.nw|0)}}catch(e){GEAR.eq={};GEAR.bag=[]}
 GEAR.sum=null}
function gSave(){try{localStorage.setItem(GKEY,JSON.stringify({v:1,eq:GEAR.eq,bag:GEAR.bag,seq:GEAR.seq,kit:GEAR.kit,nw:GEAR.nw}))}catch(e){}}
function gAdd(o,k,v){if(!v)return;o[k]=Math.round(((o[k]||0)+v)*100)/100}
function gSets(){const c={heavy:0,light:0,scholar:0};for(const s of ARMS){const it=GEAR.eq[s];if(it&&c[it.t]!=null)c[it.t]++}return c}
function gearCalc(){const o={};for(const s of GSLOT){const it=GEAR.eq[s];if(!it)continue;const b=itemBase(it);for(const k in b)if(k!=='wa')gAdd(o,k,b[k]);for(const p of it.o)gAdd(o,p[0],p[1])}
 const c=gSets();for(const t in GSETB)for(const [n,B] of GSETB[t])if(c[t]>=n)for(const k in B)gAdd(o,k,B[k]);
 GEAR.sum=o;return o}
function gTier(f){let t=Math.min(4,Math.floor((((f&&f.L)||1)-1)/3));if(f&&(f.rank==='master'||f.legend))t=Math.min(4,t+1);return t}
function gearSum(f){if(!f)return{};if(f.isP){if(!GEAR.kit)return{};return GEAR.sum||gearCalc()}
 const m=GMUL[gTier(f)],s=Math.round(1.5*m);return {str:s,agi:s,nei:s,spi:s,con:s,atk:Math.round(2*m*10)/10,def:Math.round(3*m*10)/10,hp:Math.round(40*m),crit:Math.round(.5*m*10)/10,wa:Math.round(6*m*10)/10}}
function wepNeed(f){const s=setOf(f);return (s&&s.wep)||'fist'}
function wepMult(f){if(!f)return 1;if(!f.isP){const g=f.gs||gearSum(f);return 1+(g.wa||0)/100}
 if(!GEAR.kit)return 1;if(f.noWep)return .7;const m=GEAR.eq.main,need=wepNeed(f);
 if(m&&m.t===need)return 1+(itemBase(m).wa||0)/100;return 1}
function gOwned(t){for(const s of ['main','off'])if(GEAR.eq[s]&&GEAR.eq[s].t===t)return true;return GEAR.bag.some(it=>it.s==='w'&&it.t===t)}
function gKit(){if(!P||!P.sc||!SCH[P.sc])return;const types=[...new Set(SCH[P.sc].sets.map(v=>v.wep||'fist'))],cur=wepNeed(P);
 const order=[cur].concat(types.filter(t=>t!==cur));GEAR.eq={};GEAR.bag=[];
 GEAR.eq.main=mkItem('w',0,order[0],1);if(order[1])GEAR.eq.off=mkItem('w',0,order[1],1);for(const t of order.slice(2))GEAR.bag.push(mkItem('w',0,t,1));
 for(const s of ARMS)GEAR.eq[s]=mkItem(s,0,'light',1);GEAR.eq.neck=mkItem('neck',0,null,1);
 GEAR.bag.push(mkItem('body',1,'heavy',1),mkItem('body',1,'scholar',1),mkItem('hat',1,'heavy',1),mkItem('leg',1,'scholar',1),mkItem('neck',1,null,1),mkItem('w',1,cur,1));
 GEAR.kit=true;GEAR.nw=0;WKY='';gChanged(true)}
function gGrantSchool(){if(!P||!P.sc||!GEAR.kit||!SCH[P.sc])return;const got=[];
 for(const v of SCH[P.sc].sets){const t=v.wep||'fist';if(gOwned(t)||got.includes(t))continue;if(GEAR.bag.length>=GBAG)break;GEAR.bag.push(mkItem('w',0,t,1));got.push(t)}
 if(got.length){toast('ได้รับอาวุธประจำสำนัก',got.map(t=>WTN[t]).join(' · ')+' อยู่ในกระเป๋า');GEAR.nw+=got.length;gChanged()}}
function gAutoArm(){if(!P||!P.sc||!GEAR.kit||!SCH[P.sc])return;const types=[...new Set(SCH[P.sc].sets.map(v=>v.wep||'fist'))].filter(t=>t!=='fist');if(!types.length)return;
 const e=GEAR.eq,ok=it=>it&&it.s==='w'&&types.includes(it.t),best=t=>{let b=-1;GEAR.bag.forEach((it,i)=>{if(it.s==='w'&&it.t===t&&canWear(it)&&(b<0||it.r>GEAR.bag[b].r))b=i});return b};
 const put=(slot,i)=>{const it=GEAR.bag[i],old=e[slot];e[slot]=it;if(old)GEAR.bag[i]=old;else GEAR.bag.splice(i,1)};
 if(!ok(e.main)){const c=wepNeed(P);let i=best(types.includes(c)?c:types[0]);if(i<0)for(const t of types){i=best(t);if(i>=0)break}if(i>=0)put('main',i)}
 if(!ok(e.off)||(e.main&&e.off&&e.off.t===e.main.t&&types.length>1)){const o=types.find(t=>!e.main||t!==e.main.t)||types[0];const i=best(o);if(i>=0)put('off',i)}
 WKY='';gChanged(true)}
function gChanged(quiet){GEAR.sum=null;gearCalc();gSave();
 if(P&&P.sc){const r=P.mhp?P.hp/P.mhp:1;wepSync(P,!quiet);applyStats(P);if(!P.dead)P.hp=clamp(Math.round(P.mhp*r),1,P.mhp)}
 invBadge();if(state==='inv')invRender()}
function gEquip(id,slot){const i=GEAR.bag.findIndex(it=>it.id===id);if(i<0)return false;const it=GEAR.bag[i];
 if(!canWear(it)){toast('ระดับปราณไม่ถึง','ต้องถึงระดับ '+itemReq(it)+' จึงสวม'+itemName(it)+'ได้');sfx('no');return false}
 if(it.s==='w'){if(slot!=='main'&&slot!=='off')slot=!GEAR.eq.main?'main':!GEAR.eq.off?'off':'main'}else slot=it.s;
 const old=GEAR.eq[slot];GEAR.eq[slot]=it;if(old)GEAR.bag[i]=old;else GEAR.bag.splice(i,1);
 WKY='';gChanged();sfx('pick');return true}
function gUnequip(slot){const it=GEAR.eq[slot];if(!it)return false;if(GEAR.bag.length>=GBAG){toast('กระเป๋าเต็ม','ทิ้งของบางชิ้นก่อน');sfx('no');return false}
 delete GEAR.eq[slot];GEAR.bag.unshift(it);WKY='';gChanged();sfx('pick');return true}
function gSwapW(){const e=GEAR.eq,m=e.main,o=e.off;if(!m&&!o)return false;if(o)e.main=o;else delete e.main;if(m)e.off=m;else delete e.off;WKY='';gChanged();sfx('pick');return true}
function gDiscard(id){const i=GEAR.bag.findIndex(it=>it.id===id);if(i<0)return false;GEAR.bag.splice(i,1);gChanged();return true}
function gGive(it,quiet){if(!it)return false;if(GEAR.bag.length>=GBAG){if(!quiet)toast('กระเป๋าเต็ม',itemName(it)+' หล่นหาย');return false}GEAR.bag.unshift(it);GEAR.nw++;gChanged(true);return true}
function gRollR(g){const t=gTier(g),x=Math.random();
 if(g.legend)return 4;if(g.rank==='master')return x<.7?3:4;if(g.rank==='vice')return Math.min(4,t+(x<.5?0:1));
 return clamp(t+(x<.5?-1:x<.85?0:1),0,4)}
function gDropFrom(g){const ch=g.legend||g.rank==='master'?1:g.rank==='vice'?.5:g.rank==='guard'?.25:.18;if(Math.random()>=ch)return null;
 const r=gRollR(g),x=Math.random();let it;
 if(x<.32){const own=P&&P.sc&&SCH[P.sc]?SCH[P.sc].sets.map(v=>v.wep||'fist'):['sword'];const t=Math.random()<.6?pick(own):pick(Object.keys(WTN));it=mkItem('w',r,t,g.L)}
 else if(x<.45)it=mkItem('neck',r,null,g.L);
 else it=mkItem(pick(ARMS),r,pick(Object.keys(ARL)),g.L);
 if(gGive(it)){toast('ได้รับ '+itemName(it),'ระดับ '+GRN[r]+' · เปิดดูได้ที่หน้าสถานะตัวละคร (C)');txt(g.x,g.y-96,itemName(it),GRC[r],15);if(r>=3)sfx('perfect')}
 return it}
{const _wr=wReset;wReset=function(){_wr();try{localStorage.removeItem(GKEY)}catch(e){}GEAR.eq={};GEAR.bag=[];GEAR.kit=false;GEAR.sum=null;GEAR.nw=0;WKY='';if(P)P.noWep=false}}/* profession level needed per tier */
function crNeed(L){return 30*L}
function zoneSpecial(z){for(const k in MAT)if(MAT[k].z===z)return k;return null}
function matN(k){return MAT[k]?MAT[k].n:k}
function crHave(k){return CR.mat[k]|0}
function crAdd(k,n){if(!MAT[k]||!(n>0))return;CR.mat[k]=(CR.mat[k]|0)+n}
function crSave(){try{localStorage.setItem(CKEY,JSON.stringify({lv:CR.lv,xp:CR.xp,mat:CR.mat,pot:CR.pot,qp:CR.qp}))}catch(e){}}
function crLoad(){try{const s=JSON.parse(localStorage.getItem(CKEY)||'null');if(!s)return;
 for(const p in CPRO){CR.lv[p]=clamp((s.lv&&s.lv[p])|0,1,CPMAX)||1;CR.xp[p]=Math.max(0,(s.xp&&s.xp[p])|0)}
 CR.mat={};if(s.mat)for(const k in s.mat)if(MAT[k])CR.mat[k]=Math.max(0,s.mat[k]|0);
 CR.pot={};if(s.pot)for(const k in s.pot)if(POT[k])CR.pot[k]=Math.max(0,s.pot[k]|0);
 if(POT[s.qp])CR.qp=s.qp}catch(e){}}
function crXp(p,v){if(!CPRO[p])return;if(CR.lv[p]>=CPMAX){CR.xp[p]=0;return}CR.xp[p]+=v;
 while(CR.lv[p]<CPMAX&&CR.xp[p]>=crNeed(CR.lv[p])){CR.xp[p]-=crNeed(CR.lv[p]);CR.lv[p]++;toast(CPRO[p]+' ขั้น '+CR.lv[p],'ทำของระดับสูงขึ้นได้แล้ว');sfx('perfect')}
 if(CR.lv[p]>=CPMAX)CR.xp[p]=0}
/* recipes */
function crProf(s,t){if(s==='neck')return 'jewel';if(s==='w'||t==='heavy')return 'smith';return 'tailor'}
function crCat(p){return p==='smith'?'ore':p==='tailor'?'silk':'gem'}
function crCost(s,t,r){const p=crProf(s,t),c=crCat(p),o=[[c,2+2*r]];
 if(r>=1)o.push(['cat:'+c,r]);if(r>=2)o.push(['dust',r]);if(r>=3)o.push(['cat:rare',r-2]);if(r>=4)o.push(['ancient',1]);return o}
function crCatHave(c){let n=0;for(const k in MAT)if(MAT[k].c===c&&MAT[k].z)n+=crHave(k);return n}
function crCanPay(cost){for(const [k,n] of cost){const h=k.startsWith('cat:')?crCatHave(k.slice(4)):crHave(k);if(h<n)return false}return true}
function crPay(cost){if(!crCanPay(cost))return false;
 for(const [k,n] of cost){if(k.startsWith('cat:')){let left=n;const c=k.slice(4);const ks=Object.keys(MAT).filter(x=>MAT[x].c===c&&MAT[x].z).sort((a,b)=>crHave(b)-crHave(a));
   for(const x of ks){const u=Math.min(left,crHave(x));CR.mat[x]-=u;left-=u;if(!left)break}}else CR.mat[k]-=n}return true}
function costTxt(cost){return cost.map(([k,n])=>{const h=k.startsWith('cat:')?crCatHave(k.slice(4)):crHave(k);
 const nm=k.startsWith('cat:')?({ore:'แร่พิเศษจากแผนที่ใดก็ได้',silk:'ผ้าพิเศษจากแผนที่ใดก็ได้',gem:'อัญมณีพิเศษจากแผนที่ใดก็ได้',rare:'ของหายากจากยอดเขา',herb:'สมุนไพรพิเศษ'}[k.slice(4)]):matN(k);return nm+' '+h+'/'+n}).join(' · ')}
function crGear(s,t,r){const p=crProf(s,t);r=clamp(r|0,0,4);
 if(CR.lv[p]<CRQ[r]){toast('ฝีมือยังไม่ถึง',CPRO[p]+' ต้องถึงขั้น '+CRQ[r]+' จึงทำระดับ '+GRN[r]+' ได้');sfx('no');return null}
 if(GEAR.bag.length>=GBAG){toast('กระเป๋าเต็ม','แยกชิ้นส่วนหรือทิ้งของก่อน');sfx('no');return null}
 const cost=crCost(s,t,r);if(!crPay(cost)){toast('วัตถุดิบไม่พอ',costTxt(cost));sfx('no');return null}
 const it=mkItem(s,r,t,P?P.L:1);if(it.o.length>1)it.o.pop();it.cr=1;/* crafted: one open option slot for the jeweler */
 GEAR.bag.unshift(it);GEAR.nw++;crXp(p,10*(r+1));crSave();gChanged(true);toast('ทำสำเร็จ: '+itemName(it),'มีช่องออฟชั่นว่าง 1 ช่อง ให้ช่างเจียระไนฝังเพิ่มได้');sfx('pick');return it}
/* option work */
function optMax(it){return Math.min((GOPT[it.s]||GOPT.w).length,(it.r|0)+1)}
function lockN(it){return (it.lk||[]).length}
function affCost(kind,it){const L=lockN(it);if(kind==='fill')return [['gem',1+it.r],['dust',2]];if(kind==='val')return [['dust',2+2*L]];if(kind==='opt')return [['dust',4+3*L],['gem',1]];return []}
function crFindItem(id){for(const s of GSLOT)if(GEAR.eq[s]&&GEAR.eq[s].id===id)return GEAR.eq[s];return GEAR.bag.find(x=>x.id===id)||null}
function affLock(it,i){if(!it||!it.o[i])return false;it.lk=it.lk||[];const j=it.lk.indexOf(i);if(j>=0){it.lk.splice(j,1);gSave();return true}
 if(it.lk.length>=it.o.length-1){toast('ล็อกได้สูงสุด '+(it.o.length-1)+' ช่อง','ต้องเหลือช่องที่รีโรลได้อย่างน้อย 1 ช่อง');sfx('no');return false}it.lk.push(i);gSave();return true}
function affDo(kind,it){if(!it)return false;const pool=(GOPT[it.s]||GOPT.w),m=GMUL[it.r];
 if(kind==='fill'&&it.o.length>=optMax(it)){toast('ช่องออฟชั่นเต็มแล้ว');sfx('no');return false}
 if((kind==='val'||kind==='opt')&&it.o.length-lockN(it)<1){toast('ไม่มีช่องที่รีโรลได้');sfx('no');return false}
 if(CR.lv.jewel<CRQ[it.r]){toast('ฝีมือยังไม่ถึง',CPRO.jewel+' ต้องถึงขั้น '+CRQ[it.r]+' สำหรับของระดับ '+GRN[it.r]);sfx('no');return false}
 const cost=affCost(kind,it);if(!crPay(cost)){toast('วัตถุดิบไม่พอ',costTxt(cost));sfx('no');return false}
 const lk=it.lk||[];
 if(kind==='fill'){const free=pool.filter(k=>!it.o.some(p=>p[0]===k));const k=pick(free.length?free:pool);it.o.push([k,optVal(k,m)])}
 else if(kind==='val'){it.o.forEach((p,i)=>{if(!lk.includes(i))p[1]=optVal(p[0],m)})}
 else{const keep=it.o.filter((p,i)=>lk.includes(i)).map(p=>p[0]);it.o.forEach((p,i)=>{if(lk.includes(i))return;const free=pool.filter(k=>!keep.includes(k)&&!it.o.some((q,j)=>j!==i&&q[0]===k));const k=pick(free.length?free:pool);keep.push(k);it.o[i]=[k,optVal(k,m)]})}
 crXp('jewel',6+3*it.r);crSave();GEAR.sum=null;gChanged(true);sfx('pick');return true}
function crSalvage(id){const i=GEAR.bag.findIndex(x=>x.id===id);if(i<0)return false;const it=GEAR.bag[i];const p=crProf(it.s,it.t);
 GEAR.bag.splice(i,1);crAdd(crCat(p),1+it.r);crAdd('dust',1+it.r);if(it.r>=3&&Math.random()<.35)crAdd(pick(['skyCrystal','demonBlood']),1);
 crSave();gChanged(true);toast('แยกชิ้นส่วน '+itemName(it),matN(crCat(p))+' +'+(1+it.r)+' · '+matN('dust')+' +'+(1+it.r));sfx('pick');return true}
function crBrew(k){const p=POT[k];if(!p)return false;if(CR.lv.alch<p.lv){toast('ฝีมือยังไม่ถึง',CPRO.alch+' ต้องถึงขั้น '+p.lv);sfx('no');return false}
 if(!crPay(p.cost)){toast('วัตถุดิบไม่พอ',costTxt(p.cost));sfx('no');return false}
 CR.pot[k]=(CR.pot[k]|0)+1;crXp('alch',8+2*p.lv);crSave();sfx('pick');potLbl();return true}
function potUse(k){k=k||CR.qp;const p=POT[k];if(!p||!P||P.dead||!inGame())return false;
 if((CR.pot[k]|0)<1){toast('ไม่มี'+p.n,'ปรุงได้ที่หน้าสถานะ (C) แท็บ ผลิต');sfx('no');return false}
 if(gt<(P.potCd||0)){txt(P.x,P.y-80,'ยังดื่มไม่ได้ '+Math.ceil(P.potCd-gt)+' วิ','#ffb0a0',13);sfx('no');return false}
 CR.pot[k]--;P.potCd=gt+POTCD;
 if(k==='heal'){P.potHealR=Math.max(P.potHealT>0?(P.potHealR||0):0,.35*P.mhp/4);P.potHealT=4}
 else if(k==='qi')P.qi=Math.min(P.mqi,P.qi+.5*P.mqi);
 else if(k==='swift'){P.hasteT=Math.max(P.hasteT||0,60);P.hasteF=Math.max(P.hasteF||0,.15);P.qg=P.mQg}
 else if(k==='tiger'){P.dmgUpT=Math.max(P.dmgUpT||0,60);P.dmgUpF=Math.max(P.dmgUpF||0,.12)}
 else if(k==='stone'){P.drT=Math.max(P.drT||0,60);P.drF=Math.max(P.drF||0,.1)}
 txt(P.x,P.y-84,p.n,'#8ff0b0',14);sfx('pick');crSave();potLbl();return true}
function nodeCount(){return Z.t==='sect'?14:Z.t==='peak'?12:9}
function placeNodes(){if(obs.some(o=>o.k==='node'))return;const n=nodeCount(),sp=zoneSpecial(ZID),kinds=['ore','silk','gem','herb'];const dep=CR.dep[ZID]||[];
 const put=[];for(let i=0;i<n;i++){let s=null;for(let t=0;t<8;t++){const c=freeSpot(null,0);if(c&&!put.some(q=>Math.hypot(q.x-c.x,q.y-c.y)<200)){s=c;break}s=s||c}if(!s)continue;put.push(s);const sk=i<3&&sp?sp:null;const kind=sk?MAT[sk].c:kinds[i%4];
  addObs({k:'node',nc:1,x:s.x,y:s.y,r:14,kind:kind==='rare'?'gem':kind,sp:sk,idx:i,dep:dep[i]||0})}}
function nodeYield(o){const out=[];if(o.sp){out.push([o.sp,1+(Math.random()<.4?1:0)])}
 else{out.push([o.kind,2+(Math.random()*2|0)]);const sp=zoneSpecial(ZID);if(sp&&MAT[sp].c===o.kind&&Math.random()<.3)out.push([sp,1])}
 if(Z.t==='peak'&&Math.random()<.25)out.push(['dust',1]);return out}
function nodeReady(o){return o&&o.k==='node'&&gt>=(o.dep||0)}
function gatherStart(){if(!P||P.dead||state!=='play'||!GNEAR||GJOB)return false;if(!nodeReady(GNEAR))return false;GJOB={o:GNEAR,t:0,h:P.lastHurt,x:P.x,y:P.y};P.med=false;sfx('pick');return true}
function gatherEnd(ok){const j=GJOB;GJOB=null;if(!j)return;if(!ok){txt(P.x,P.y-74,'เก็บไม่สำเร็จ','#ffb0a0',13);return}
 const o=j.o;o.dep=gt+GRESP;(CR.dep[ZID]=CR.dep[ZID]||[])[o.idx]=o.dep;const got=nodeYield(o);
 for(const [k,n] of got){crAdd(k,n);txt(o.x,o.y-30-12*got.indexOf(got.find(q=>q[0]===k)),'+'+n+' '+matN(k),MATC[MAT[k].c]||'#fff',14)}crSave();sfx('perfect',.5)}
function gatherTick(dt){if(!P)return;
 if(state!=='play'||P.dead||!inGame()){GNEAR=null;gbtn(false);if(GJOB)gatherEnd(false);return}
 let best=null,bd=58;const cx=Math.floor(P.x/CELL),cy=Math.floor(P.y/CELL);
 for(let j=cy-1;j<=cy+1;j++)for(let i=cx-1;i<=cx+1;i++){const a=grid.get(gk(i,j));if(!a)continue;for(const o of a){if(o.k!=='node'||!nodeReady(o))continue;const d=Math.hypot(o.x-P.x,o.y-P.y);if(d<bd){bd=d;best=o}}}
 GNEAR=best;gbtn(!!best&&!GJOB);
 if(GJOB){const j=GJOB;j.t+=dt;if(P.lastHurt>j.h||Math.hypot(P.x-j.x,P.y-j.y)>6||Math.hypot(j.o.x-P.x,j.o.y-P.y)>70||P.stun>0){gatherEnd(false);return}if(j.t>=GTIME)gatherEnd(true)}}
function gbtn(on){const b=$('gatherBtn');if(!b)return;if(on){const o=GNEAR;b.textContent='เก็บ'+(o.sp?matN(o.sp):NODEN[o.kind])+' ('+(typeof kbN==='function'?kbN('gather'):'F')+')'}b.classList.toggle('hide',!on)}
/* reset with the world */
{const _wr=wReset;wReset=function(){_wr.apply(this,arguments);CR.lv={smith:1,tailor:1,jewel:1,alch:1};CR.xp={smith:0,tailor:0,jewel:0,alch:0};CR.mat={};CR.pot={};CR.qp='heal';CR.dep={};try{localStorage.removeItem(CKEY)}catch(e){}potLbl()}}
function s6New(){return{v:1,silver:0,honor:0,q:{step:0,cnt:0,done:false},daily:{day:'',list:[]},
 st:{pp:0,pd:0,spy:0,duel:0,gather:0,craft:0,twFloors:0,stgBreak:0,lgWin:0,dgClear:0,kill:0},ach:{},title:null,
 codex:{z:{},sc:{},lg:{},boss:{},mount:{},pet:{}},tw:{best:0},own:{mount:{},pet:{fox:1}},mount:null,pet:(typeof ST_LEGACY!=='undefined'&&ST_LEGACY)?'fox':null/* [Claude 7.6] start with no pet (fox stays owned) */,pet76done:1,tmog:null,tmOpen:{},
 bgm:.55,sfx:1,arena:{w:0,l:0,rt:1000,hist:[]},trk:true}}
function s6Load(){try{const s=JSON.parse(localStorage.getItem(P6KEY)||'null');if(s&&s.v===1){const d=s6New();
 for(const k in d){if(s[k]==null)continue;if(typeof d[k]==='object'&&!Array.isArray(d[k])&&d[k]!==null)S6[k]=Object.assign(d[k],s[k]);else S6[k]=s[k]}
 S6.silver=Math.max(0,+S6.silver||0);S6.honor=Math.max(0,+S6.honor||0);S6.bgm=clamp(+S6.bgm,0,1);S6.sfx=clamp(+S6.sfx,0,1);if(isNaN(S6.bgm))S6.bgm=.55;if(isNaN(S6.sfx))S6.sfx=1;
 for(const k of ['codex','own'])for(const j in d[k])if(!S6[k][j]||typeof S6[k][j]!=='object')S6[k][j]=d[k][j]}}catch(e){S6=s6New()}}
/* [Claude 7.6] a save from v7.5 or older still has the starter fox out: put it away once (pet76done), never touch a pet the player chose */
{const _sl76=s6Load;s6Load=function(){_sl76.apply(this,arguments);try{if(typeof ST_LEGACY!=='undefined'&&ST_LEGACY)return;const s=JSON.parse(localStorage.getItem(P6KEY)||'null');if(s&&s.v===1&&!s.pet76done){if(S6.pet==='fox')S6.pet=null;S6.pet76done=1;s6Save()}}catch(e){}}}
function s6Save(){try{localStorage.setItem(P6KEY,JSON.stringify(S6))}catch(e){}}
function dayKey6(){const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function giveSilver6(n,why){n=Math.round(n);if(!(n>0))return;S6.silver+=n;if(P&&!P.dead&&why!=='quiet')txt(P.x,P.y-96,'+'+n+' ตำลึง','#e6edf5',13)}
function giveHonor6(n){n=Math.round(n);if(!(n>0))return;S6.honor+=n;if(P&&!P.dead)txt(P.x,P.y-110,'+'+n+' เกียรติยศ','#ffd98a',13)}
function giveMat6(k,n){if(MAT[k]&&n>0)crAdd(k,n)}
function rwTxt6(r){const a=[];if(r.silver)a.push(r.silver+' ตำลึง');if(r.honor)a.push(r.honor+' เกียรติยศ');if(r.mat)for(const [k,n] of r.mat)a.push(matN(k)+' ×'+n);if(r.mount)a.push('พาหนะ '+MNT6[r.mount].n);if(r.pet)a.push('สัตว์เลี้ยง '+PET6[r.pet].n);return a.join(' · ')}
function giveRw6(r){if(!r)return;giveSilver6(r.silver||0,'quiet');if(r.honor)S6.honor+=r.honor;if(r.mat){for(const [k,n] of r.mat)giveMat6(k,n);try{crSave()}catch(e){}}
 if(r.mount)unlockMount6(r.mount);if(r.pet)unlockPet6(r.pet);s6Save()}
/* one event bus: quests, daily quests, titles, codex all listen here */
function ev6(k,n){n=n||1;if(!S6.st)return;S6.st[k]=(S6.st[k]|0)+n;try{mqEv6(k,n);dqEv6(k,n);achCheck6();if(typeof hubLive6==='function')hubLive6()}catch(e){}s6Save()}
{const _g=gatherEnd;gatherEnd=function(ok){const j=GJOB;_g(ok);try{if(ok&&j)ev6('gather')}catch(e){}}}
function codexAdd6(cat,k){if(!S6.codex[cat]||S6.codex[cat][k])return;S6.codex[cat][k]=1;s6Save()}
function codexTick6(){if(!P)return;if(ZONES[ZID])codexAdd6('z',ZID);codexAdd6('sc',P.sc);
 if(frame%30===0)for(const f of fighters){if(f===P||f.dead||Math.hypot(f.x-P.x,f.y-P.y)>420)continue;if(f.sc&&SCH[f.sc])codexAdd6('sc',f.sc);if(f.legend)codexAdd6('lg',f.legend);if(f.wb)codexAdd6('boss','wb');if(f.dgBoss&&DG&&DGZ[DG.id])codexAdd6('boss',DG.id);if(f.lfBoss&&!f.isP)codexAdd6('boss','lf');if(f.twBoss)codexAdd6('boss','tw')}
 try{if(W3&&W3.vis)for(const z in W3.vis)if(ZONES[z])codexAdd6('z',z)}catch(e){}}
function mqCur6(){return S6.q.done?null:MQ6[S6.q.step]||null}
function mqEv6(k,n){const q=mqCur6();if(!q)return;if(q.k==='tw5'){S6.q.cnt=Math.max(S6.q.cnt,S6.tw.best|0)}else if(q.k===k)S6.q.cnt+=n;if(S6.q.cnt>=q.n)mqDone6()}
function mqDone6(){const q=mqCur6();if(!q)return;giveRw6(q.rw);toast('ภารกิจหลักสำเร็จ: '+q.t,'รางวัล: '+rwTxt6(q.rw));sfx('perfect');feed('ภารกิจหลัก '+(S6.q.step+1)+'/8 สำเร็จ',true);
 S6.q.step++;S6.q.cnt=0;if(S6.q.step>=MQ6.length){S6.q.done=true;S6.q.step=MQ6.length}else if(MQ6[S6.q.step].k==='tw5'){S6.q.cnt=S6.tw.best|0;if(S6.q.cnt>=5)mqDone6()}s6Save()}
function dqRoll6(){const d=dayKey6();if(S6.daily.day===d&&S6.daily.list.length)return;let seed=0;for(const ch of d)seed=(seed*31+ch.charCodeAt(0))>>>0;
 const pool=DQP6.map((q,i)=>i),out=[];while(out.length<3&&pool.length){seed=(seed*1103515245+12345)>>>0;out.push(pool.splice(seed%pool.length,1)[0])}
 S6.daily={day:d,list:out.map(i=>({i,c:0,done:false}))};s6Save()}
function dqEv6(k,n){dqRoll6();for(const e of S6.daily.list){const q=DQP6[e.i];if(!q||e.done||q.k!==k)continue;e.c=Math.min(q.n,e.c+n);if(e.c>=q.n){e.done=true;giveRw6(q.rw);toast('ภารกิจประจำวันสำเร็จ: '+q.t,'รางวัล: '+rwTxt6(q.rw));sfx('pick')}}}
function achVal6(t){const T=TT6[t];if(T.k==='twBest')return S6.tw.best|0;if(T.k==='zones')return Object.keys(S6.codex.z).filter(z=>ZONES[z]).length;if(T.k==='mq')return S6.q.done?8:S6.q.step;return S6.st[T.k]|0}
function achCheck6(){for(const t in TT6){if(S6.ach[t])continue;if(achVal6(t)>=TT6[t].v){S6.ach[t]=1;toast('ได้รับฉายา: '+TT6[t].n,TT6[t].bt+' · สวมได้ในสมุดจอมยุทธ (O)');sfx('perfect')}}}
function titleB6(b){const t=S6.title&&TT6[S6.title];return !!(t&&S6.ach[S6.title]&&t.b===b)}
function wearTitle6(t){if(t&&!S6.ach[t])return false;S6.title=t||null;s6Save();if(P){const r=P.hp/P.mhp;applyStats(P);P.hp=Math.min(P.mhp,Math.round(P.mhp*r))}return true}
function codexPct6(){const tot={z:Object.keys(ZONES).length,sc:SCKEYS.length,lg:3,boss:Object.keys(CXB6).length,mount:Object.keys(MNT6).length,pet:Object.keys(PET6).length};
 const got={z:Object.keys(S6.codex.z).filter(z=>ZONES[z]).length,sc:Object.keys(S6.codex.sc).filter(k=>SCH[k]).length,lg:Object.keys(S6.codex.lg).filter(k=>LGS[k]).length,boss:Object.keys(S6.codex.boss).filter(k=>CXB6[k]).length,
  mount:Object.keys(MNT6).filter(k=>S6.own.mount[k]).length,pet:Object.keys(PET6).filter(k=>S6.own.pet[k]).length};
 let a=0,b=0;const by={};const lgOff=typeof lgHidden72==='function'&&lgHidden72();/* [Claude 7.2] legends left out of the player's % while hidden; by.lg stays */
 for(const k in tot){by[k]={g:got[k],t:tot[k],p:Math.round(got[k]/tot[k]*100)};if(lgOff&&k==='lg')continue;a+=got[k];b+=tot[k]}return{all:Math.round(a/b*100),by}}
/* waypoint target for the current main quest step */
function qTarget6(){const q=mqCur6();if(!q||!P)return null;let best=null,bd=1e9;const nearest=(arr,fn)=>{for(const o of arr){if(fn&&!fn(o))continue;const d=Math.hypot(o.x-P.x,o.y-P.y);if(d<bd){bd=d;best=o}}};
 switch(q.go){
 case 'dummy':nearest(DUM);if(!best)return{zone:P.sc?'sect_'+P.sc:null,hint:'หุ่นไม้อยู่ในเขตสำนัก'};break;
 case 'node':nearest(obs,o=>o.k==='node'&&!(o.dep>gt));if(!best)return{hint:'หาจุดเก็บวัตถุดิบนอกเขตปลอดภัย'};break;
 case 'foe':nearest(fighters,f=>f!==P&&!f.dead&&!f.party&&!f.dummy&&!isAlly(P,f)&&!f.legend&&!inSafe(f.x,f.y));if(!best)return{hint:'ออกนอกเขตสำนักเพื่อหาคู่ประลอง'};break;
 case 'spy':nearest(obs,o=>o.k==='altar'&&Z.sect&&Z.sect!==P.sc);if(!best)return{zone:P.sc==='iron'?'sect_cloud':'sect_iron',hint:'ไปสำนักอื่นตอนกลางคืน'};break;
 case 'dg':nearest(obs,o=>o.k==='dgate');if(!best)return{zone:'city_east',hint:'ประตูดันเจี้ยนอยู่ในเมือง'};break;
 case 'lg':nearest(fighters,f=>f.legend&&!f.dead);if(!best)return{zone:'peak_orthodox',hint:'ยอดฝีมืออยู่บนยอดเขา'};break;
 case 'tw':nearest(obs,o=>o.k==='twgate');if(!best)return{zone:'city_center',hint:'ประตูหอคอยอยู่ในเมืองกลาง'};break;
 default:return{hint:q.d}}
 return best?{x:best.x,y:best.y,d:bd}:null}
function qGate6(zone){if(!zone||zone===ZID||!GATES||!GATES.length)return null;const g=GATES.find(g=>g.to===zone);return g||null}
function twHas6(k){return !!(TW6.on&&TW6.buffs.includes(k)&&DG&&DG.tower)}
function twDmg6(){return 1}
function twCan6(){if(!P||P.dead)return'ตอนนี้เข้าไม่ได้';if(DG)return'ออกจากดันเจี้ยนหรือหอคอยเดิมก่อน';if(W3.war&&ZID==='city_center')return'กำลังมีศึกใหญ่ในเมืองกลาง';
 if(!P.devNoCd){const lc=Math.max(P.lastCombat||-99,P.lastHurt||-99);if(gt-lc<5)return'ต้องพ้นการต่อสู้ 5 วิ'}return null}
function twEnter6(){const e=twCan6();if(e){toast('เข้าหอคอยไม่ได้',e);sfx('no');return false}
 const _fr=dgFromOf(),_rt=dgRetOf();dgDropOld();
 DG={id:'tw_tower',n:1,tower:true,sc:{n:1,mobHp:1,bossHp:1,cnt:0,dm:1},from:_fr,ret:_rt,camps:[],boss:null,done:false,t0:gt,kills:0,loot:[],allies:[]};
 TW6.on=true;TW6.floor=0;TW6.buffs=[];TW6.phase='wait';TW6.waitT=1.5;TW6.foes=[];TW6.offers=[];TW6.overT=0;
 genZone('tw_tower');SAFEON=false;Z.aggro={};zonePal();zoneDerived();P.x=SP.x;P.y=SP.y;P.kx=P.ky=0;P.qgRun=false;P.airT=0;P.vaultT=0;camX=P.x;camY=P.y;applyStats(P);
 populate();updZn();warpCd=1.5;
 toast('หอคอยไร้สิ้นสุด','สถิติดีที่สุด ชั้น '+(S6.tw.best|0)+' · ทุก 5 ชั้นมีผู้เฝ้าหอ · จบชั้นแล้วเลือกคัมภีร์ 1 ใน 3');sfx('perfect');return true}
function twFloorCfg6(n){return{cnt:Math.min(8,1+Math.ceil(n/2)),boss:n%5===0,lv:clamp((P?P.L:1)-1+Math.floor(n/3),1,MAXL),hp:.7+.14*n,dm:.75+.06*n}}
function twSpawnFloor6(n){const c=twFloorCfg6(n),camp=DG.camps[0]||{x:SP.x,y:SP.y-320,mobs:[]};camp.mobs=[];TW6.foes=[];
 const mk=(sk,L,rank,i)=>{const m=mkNpc(sk,L,rank,{x:camp.x,y:camp.y,r:220},null,i);const s=spotNear(camp.x,camp.y,180);m.x=s.x;m.y=s.y;return m};
 const nMob=c.boss?Math.max(2,c.cnt-3):c.cnt;
 for(let i=0;i<nMob;i++){const m=mk(pick(SCKEYS),c.lv,'disciple',i);dgFoe(m,c.hp,c.dm);m.name='ผู้คุมหอชั้น '+n;m.twFoe=true;if(m.ai){m.ai.aggro=m.ai.aggro0=1200;m.ai.tg=P}fighters.push(m);camp.mobs.push(m);TW6.foes.push(m)}
 if(c.boss){const b=mk(pick(SCKEYS),Math.min(MAXL,c.lv+2),'master',0);dgFoe(b,c.hp*4.2,c.dm*1.15);b.name='ผู้เฝ้าหอชั้น '+n;b.twBoss=true;b.twFoe=true;b.armK={s1:'gold',s2:'gold',s3:'red'};b.ctb=new Map();b.armCyc=gt+8;
  if(b.ai){b.ai.aggro=b.ai.aggro0=1400;b.ai.tg=P}fighters.push(b);camp.mobs.push(b);TW6.foes.push(b);codexAdd6('boss','tw')}
 toast('หอคอยชั้น '+n,c.boss?'ผู้เฝ้าหอปรากฏตัว · ทำให้ทรุดด้วยปัดสมบูรณ์ ท่าหลอก และท่ามึน':'ศัตรู '+nMob+' คน');sfx(c.boss?'break':'pick')}
function twReward6(n){const r={silver:25*n,honor:n%5===0?15*(n/5):0,mat:[]};if(n%3===0)r.mat.push([pick(TWZ.tw_tower.mat),1+Math.floor(n/6)]);if(n%10===0)r.mat.push(['ancient',1]);if(n>=10&&!S6.own.mount.sword)r.mount='sword';return r}
function twClear6(){const n=TW6.floor;if(n>(S6.tw.best|0))S6.tw.best=n;const r=twReward6(n);giveRw6(r);ev6('twFloors');
 if(P&&!P.dead)healTo(P,P.mhp*.3,false);
 const keys=Object.keys(TWB6).filter(k=>!TW6.buffs.includes(k));const off=[];while(off.length<3&&keys.length)off.push(keys.splice(Math.floor(Math.random()*keys.length),1)[0]);
 TW6.offers=off;TW6.phase=off.length?'pick':'wait';TW6.waitT=1.5;feed('ผ่านหอคอยชั้น '+n+' · '+rwTxt6(r),true);if(off.length)twPickOpen6()}
function twPick6(i){const k=TW6.offers[i];if(TW6.phase!=='pick'||!k)return false;TW6.buffs.push(k);TW6.offers=[];TW6.phase='wait';TW6.waitT=1.5;twPickClose6();txt(P.x,P.y-96,TWB6[k].n,'#ffe9a8',15);sfx('pick');return true}
function twPickOpen6(){if(state==='play'){state='twpick';clearInput()}twEl6.innerHTML='';const c=ivE('div','card wide iv');c.append(ivE('h2','t','ผ่านชั้น '+TW6.floor+' · เลือกคัมภีร์ 1 ม้วน'));
 c.append(ivE('p','sub','ได้ผลจนกว่าจะออกจากหอคอย · สถิติดีที่สุด ชั้น '+(S6.tw.best|0)));const g=ivE('div','tw6g');
 TW6.offers.forEach((k,i)=>{const B=TWB6[k];const b=ivE('button','tw6c');b.type='button';b.append(ivE('small',null,B.c),ivE('b',null,B.n),ivE('span',null,B.d));b.addEventListener('click',e=>{e.preventDefault();twPick6(i)});g.append(b)});
 c.append(g);twEl6.append(c);twEl6.classList.remove('hide')}
function twPickClose6(){twEl6.classList.add('hide');if(state==='twpick')resume()}
function twTick6(dt){if(!TW6.on)return;if(!DG||!DG.tower||ZID!=='tw_tower'){if(TW6.on){TW6.on=false;s6Save()}return}
 if(TW6.phase==='over'){if(P&&!P.dead){TW6.on=false;dgLeave(false)}return}
 if(P&&P.dead){TW6.phase='over';twPickClose6();toast('หอคอยสิ้นสุดที่ชั้น '+TW6.floor,'สถิติดีที่สุด ชั้น '+(S6.tw.best|0)+' · ของรางวัลแต่ละชั้นได้ไปแล้ว');s6Save();return}
 if(TW6.phase==='wait'){TW6.waitT-=dt;if(TW6.waitT<=0){TW6.floor++;TW6.phase='fight';twSpawnFloor6(TW6.floor)}return}
 if(TW6.phase==='fight'){const alive=TW6.foes.filter(m=>!m.dead&&fighters.includes(m));if(!alive.length)twClear6()}}
const CKS6=[{f:'mounts_starter_ck',m:'green',g:['mount_horse_brown','mount_horse_black','mount_horse_white','mount_sword_iron']},{f:'pets_starter_ck',m:'green',g:['pet_fox_cub','pet_crane_chick','pet_panda_cub','pet_calico_cat']}];
function unlockMount6(k){if(!MNT6[k]||S6.own.mount[k])return false;S6.own.mount[k]=1;if(!S6.mount)S6.mount=k;s6Save();toast('ได้พาหนะใหม่: '+MNT6[k].n,'เลือกขี่ได้ในสมุดจอมยุทธ (O) แท็บพาหนะ');return true}
function unlockPet6(k){if(!PET6[k]||S6.own.pet[k])return false;S6.own.pet[k]=1;s6Save();toast('ได้สัตว์เลี้ยงใหม่: '+PET6[k].n,PET6[k].b);return true}
function buy6(kind,k){const T=kind==='mount'?MNT6:PET6,D=T[k];if(!D||!D.cost||S6.own[kind][k])return false;const c=D.cost;
 if((c.silver||0)>S6.silver||(c.honor||0)>S6.honor){toast('แลกไม่ได้','ต้องมี '+D.how);sfx('no');return false}S6.silver-=c.silver||0;S6.honor-=c.honor||0;
 return kind==='mount'?unlockMount6(k):unlockPet6(k)}
function useMount6(k){if(k&&!S6.own.mount[k])return false;S6.mount=k||null;s6Save();rideSet6(false);return true}
function usePet6(k){if(k&&!S6.own.pet[k])return false;S6.pet=k||null;s6Save();if(P){const r=P.hp/P.mhp;applyStats(P);P.hp=Math.min(P.mhp,Math.round(P.mhp*r))}if(PETO6&&P){PETO6.x=P.x-30;PETO6.y=P.y+10}return true}
function petOn6(){return !!(!(typeof ST_LEGACY!=='undefined'&&ST_LEGACY)&&S6.pet&&S6.own.pet[S6.pet]&&P&&!P.dead&&!P.lfPlay)}
function canRide6(){return !!(P&&!P.dead&&S6.mount&&S6.own.mount[S6.mount]&&!P.lfPlay&&!P.lg&&!(DG&&(DG.tower||DG.arena||DG.lf))&&!P.med)}
function rideSet6(on){on=!!on&&canRide6();if(on===RIDE6.on)return;RIDE6.on=on;if(P){applyStats(P)}if(on&&P)dust(P.x,P.y,8,70)}
function rideTick6(dt){if(!P)return;if(!canRide6()){if(RIDE6.on)rideSet6(false);return}const lc=Math.max(P.lastCombat||-99,P.lastHurt||-99);
 const busy=P.atkT>0||P.parry||P.castT>0||P.spinT>0||gt-lc<2;if(RIDE6.on&&busy){rideSet6(false);return}
 if(!RIDE6.on&&!busy&&(Math.hypot(P.vx||0,P.vy||0)>20))rideSet6(true)}
function petTick6(dt){if(!petOn6()){return}const D=PET6[S6.pet];const tx=P.x-26*(P.face||1),ty=P.y+12;const d=Math.hypot(tx-PETO6.x,ty-PETO6.y);
 if(d>600){PETO6.x=tx;PETO6.y=ty}else if(d>18){const sp=Math.min(d*4,(P.speed||200)*1.6);PETO6.x+=(tx-PETO6.x)/d*sp*dt;PETO6.y+=(ty-PETO6.y)/d*sp*dt;if(Math.abs(tx-PETO6.x)>2)PETO6.face=tx>PETO6.x?1:-1}
 PETO6.h=D.fly?16+Math.sin(gt*3)*5:0;
 if(S6.pet==='crane'&&P.qg<P.mQg&&!P.qgRun)P.qg=Math.min(P.mQg,P.qg+QG.regen*.05*dt);
 if(S6.pet==='fox'){for(const dr of drops){const dd=Math.hypot(dr.x-P.x,dr.y-P.y);if(dd<PETR6&&dd>8){const s=Math.min(dd,420*dt);dr.x+=(P.x-dr.x)/dd*s;dr.y+=(P.y-dr.y)/dd*s}}
  for(const h of herbs){if(!h.on||Math.hypot(h.x-P.x,h.y-P.y)>PETR6)continue;h.on=false;h.t=25;if(h.k==='hp'){P.hp=Math.min(P.mhp,P.hp+45);txt(P.x,P.y-70,'+45 พลังชีวิต (จิ้งจอกเก็บให้)','#ff9a8a',13)}else{P.qi=Math.min(P.mqi,P.qi+50);txt(P.x,P.y-70,'+50 ลมปราณ (จิ้งจอกเก็บให้)','#9fe8ff',13)}gainXp(P,10);sfx('pick')}}}
function setTmog6(k){if(k&&!(S6.tmOpen[k]||devOn()))return false;S6.tmog=k||null;s6Save();return true}

/* ===================== 6.6 build code + shadow arena ===================== */
const B64A6='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
function b64e6(str){const s=unescape(encodeURIComponent(str));let o='';for(let i=0;i<s.length;i+=3){const a=s.charCodeAt(i),b=s.charCodeAt(i+1),c=s.charCodeAt(i+2);const n=(a<<16)|((b|0)<<8)|(c|0);
 o+=B64A6[(n>>18)&63]+B64A6[(n>>12)&63]+(i+1<s.length?B64A6[(n>>6)&63]:'')+(i+2<s.length?B64A6[n&63]:'')}return o}
function b64d6(t){let s='',bits=0,v=0;for(const ch of t){const k=B64A6.indexOf(ch);if(k<0)throw new Error('bad');v=(v<<6)|k;bits+=6;if(bits>=8){bits-=8;s+=String.fromCharCode((v>>bits)&255)}}return decodeURIComponent(escape(s))}
function ck6(s){let h=7;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))%1296;return h.toString(36).padStart(2,'0')}
function buildObj6(f){f=f||P;const gr=GSLOT.map(s=>{const it=f.isP&&GEAR.eq[s];return it?it.r|0:0}).join('');
 return{v:6,n:String(f.name||'จอมยุทธ').slice(0,16),sc:f.sc,gd:f.gd||'m',L:f.L|0,set:f.set|0,sl:SLOTS.map(k=>(f.sl&&f.sl[k])|0).join('')+(leg90()?'':String((f.sl&&f.sl.ult)|0)),ng:ngOf(f),lg:f.lg||'',g:gr,t:f.isP?(S6.title||''):'',p:f.isP?(S6.pet||''):''}}
function buildCode6(f){const j=JSON.stringify(buildObj6(f));const b=b64e6(j);return 'YTP6-'+b+'-'+ck6(b)}
function parseBuild6(code){try{code=String(code||'').trim().replace(/\s+/g,'');const m=/^YTP6-([A-Za-z0-9_-]+)-([0-9a-z]{2})$/.exec(code);if(!m)return{err:'รูปแบบรหัสไม่ถูกต้อง (ต้องขึ้นต้นด้วย YTP6-)'};
 if(ck6(m[1])!==m[2])return{err:'รหัสไม่ครบหรือพิมพ์ผิด'};const o=JSON.parse(b64d6(m[1]));if(!o||o.v!==6||!SCH[o.sc])return{err:'รหัสนี้ไม่ใช่ของเวอร์ชันนี้'};
 o.L=clamp(o.L|0,1,MAXL);o.set=clamp(o.set|0,0,2);o.sl=String(o.sl||'').replace(/[^0-5]/g,'').padEnd(5,'1').slice(0,5);o.g=String(o.g||'').replace(/[^0-4]/g,'').padEnd(8,'0').slice(0,8);
 if(!NG[o.ng])o.ng=NGDEF[o.sc];if(o.lg&&!LGS[o.lg])o.lg='';o.n=String(o.n||'จอมยุทธ').slice(0,16);return{b:o}}catch(e){return{err:'อ่านรหัสไม่ได้'}}}
function shadowRt6(b){const gs=b.g.split('').reduce((s,c)=>s+(c|0),0)/8;return Math.round(900+b.L*22+gs*45+(b.lg?60:0))}
function arenaBoard6(){const seed=Number(dayKey6().replace(/\D/g,''))||1;let r=seed;const rnd=()=>(r=(r*9301+49297)%233280)/233280;
 const nm=['เงาเมฆา','หมัดภูผา','จันทร์เร้น','หยกสายธาร','พยัคฆ์เพลิง','หงส์ชาดน้อย','ลมพเนจร','มรกตพิษ','กระบี่ใบไผ่','ขลุ่ยหิมะ','ดาบสนธยา','พัดวายุ'];
 const L=nm.slice(0,10).map(n=>({n,rt:Math.round(900+rnd()*620),me:false}));L.push({n:(P&&P.name)||'คุณ',rt:S6.arena.rt|0,me:true});L.sort((a,b)=>b.rt-a.rt);L.forEach((x,i)=>x.i=i+1);return L}
function arenaEnter6(code){const p=parseBuild6(code);if(p.err){toast('ประลองเงาไม่ได้',p.err);sfx('no');return false}
 const e=twCan6();if(e){toast('ประลองเงาไม่ได้',e);sfx('no');return false}
 const _fr=dgFromOf(),_rt=dgRetOf();dgDropOld();
 DG={id:'sa_arena',n:1,arena:true,sc:{n:1,mobHp:1,bossHp:1,cnt:0,dm:1},from:_fr,ret:_rt,camps:[],boss:null,done:false,t0:gt,kills:0,loot:[],allies:[]};
 SA6.on=true;SA6.b=p.b;SA6.foe=null;SA6.phase='wait';SA6.t=2;SA6.res=null;
 genZone('sa_arena');SAFEON=false;Z.aggro={};zonePal();zoneDerived();P.x=SP.x;P.y=SP.y+120;P.kx=P.ky=0;P.qgRun=false;P.airT=0;P.vaultT=0;camX=P.x;camY=P.y;applyStats(P);P.hp=P.mhp;P.qi=P.mqi;
 populate();updZn();warpCd=1.5;toast('ลานประลองเงา','คู่ต่อสู้: เงาของ '+p.b.n+' · '+SCH[p.b.sc].n+' เลเวล '+p.b.L);sfx('bell');return true}
function shadowMake6(b){const s=spotNear(SP.x,SP.y-140,40);const m=mkNpc(b.sc,b.L,'disciple',{x:s.x,y:s.y,r:400},null,0);m.x=s.x;m.y=s.y;m.gd=b.gd==='f'?'f':'m';
 m.name='เงาของ '+b.n;m.shadow6=true;try{switchSet(m,b.set,true)}catch(e){}
 SLOTS.forEach((k,i)=>{m.sl[k]=clamp(+b.sl[i]||0,(k==='atk'||k==='dash')?1:0,5)});if(!leg90()){if(String(b.sl).length>5)m.sl.ult=clamp(+b.sl[5]||0,0,5);else{m.sl.ult=m.sl.s3;m.sl.s3=1}}/* [Claude 9.0] */m.sp=0;m.ngPick=b.ng;m.ng=b.ng;
 if(b.lg){try{lgEquip(m,b.lg,true)}catch(e){}}
 const gs=b.g.split('').reduce((s,c)=>s+(c|0),0)/8;m.gs=null;m.shadowTier=Math.round(gs);applyStats(m);
 dgFoe(m,1+gs*.08,1+gs*.05);m.hp=m.mhp;m.qi=m.mqi;m.dgFoe=true;if(m.ai){m.ai.aggro=m.ai.aggro0=1400;m.ai.tg=P}
 if(b.t)m.title6=b.t;fighters.push(m);DG.camps[0].mobs.push(m);DG.boss=m;return m}
function arenaEnd6(win){if(SA6.phase==='over')return;SA6.phase='over';SA6.t=3.5;const b=SA6.b,A=S6.arena;const sr=shadowRt6(b),me=A.rt|0;
 const ex=1/(1+Math.pow(10,(sr-me)/400));const d=Math.round(32*((win?1:0)-ex));A.rt=Math.max(100,me+d);if(win)A.w++;else A.l++;
 const res={n:b.n,sc:b.sc,L:b.L,win,d,rt:A.rt,day:dayKey6()};SA6.res=res;ARENA6.submit(res);
 if(win){giveSilver6(40+b.L*6);giveHonor6(5);ev6('duel')}
 toast(win?'ชนะการประลองเงา':'แพ้การประลองเงา','คะแนน '+(d>=0?'+':'')+d+' เป็น '+A.rt+' · สถิติ ชนะ '+A.w+' แพ้ '+A.l);sfx(win?'lvl':'die');s6Save()}
function saTick6(dt){if(!SA6.on)return;if(!DG||!DG.arena||ZID!=='sa_arena'){SA6.on=false;return}
 if(SA6.phase==='wait'){SA6.t-=dt;if(SA6.t<=0){SA6.foe=shadowMake6(SA6.b);SA6.phase='fight';txt(SA6.foe.x,SA6.foe.y-90,'เริ่ม!','#ffe9a8',20);sfx('bell')}return}
 if(SA6.phase==='fight'){if(P.dead)arenaEnd6(false);else if(!SA6.foe||SA6.foe.dead||!fighters.includes(SA6.foe))arenaEnd6(true);return}
 if(SA6.phase==='over'){SA6.t-=dt;if(SA6.t<=0&&!P.dead){SA6.on=false;dgLeave(true)}}}

/* [Claude 7.1] wuxia-style equipment sets (data EQ71D in 01). Off under ST_LEGACY: no set bonus, no set drops. */
function eq71Leg(){return typeof ST_LEGACY!=='undefined'&&!!ST_LEGACY}
var EQ71ST={hideHat:false};
try{const o=JSON.parse(localStorage.getItem(EQ71D.key)||'null');if(o&&typeof o==='object')EQ71ST.hideHat=!!o.hideHat}catch(e){}
function eq71SaveSt(){try{localStorage.setItem(EQ71D.key,JSON.stringify({v:1,hideHat:!!EQ71ST.hideHat}))}catch(e){}}
function eq71SetOf(it){return it&&typeof it.set==='string'&&EQ71D.sets[it.set]?it.set:null}
function eq71T(r){return 'T'+((r|0)+1)}
function eq71Count(eq){eq=eq||GEAR.eq||{};const o={};for(const k of EQ71D.order)o[k]={arm:0,armMin:9,w:0,wMin:9};
 for(const s of EQ71D.armor){const it=eq[s],k=eq71SetOf(it);if(k){o[k].arm++;o[k].armMin=Math.min(o[k].armMin,it.r|0)}}
 for(const s of ['main','off']){const it=eq[s],k=eq71SetOf(it);if(k&&it.s==='w'){o[k].w++;o[k].wMin=Math.min(o[k].wMin,it.r|0)}}
 return o}
function eq71Scale(B,t){const m=EQ71D.tierMul[clamp(t|0,0,4)],o={};for(const k in B)o[k]=Math.round(B[k]*m*10)/10;return o}
/* every active bonus: {set,lab,t,b}; sum = all of them added */
function eq71Bonus(eq){const c=eq71Count(eq),sum={},list=[];
 const add=(k,lab,t,B)=>{const b=eq71Scale(B,t);list.push({set:k,lab,t,b});for(const x in b)gAdd(sum,x,b[x])};
 for(const k of EQ71D.order){const x=c[k],B=EQ71D.bonus[k];
  for(const n of [2,4,6])if(x.arm>=n)add(k,n+' ชิ้น',x.armMin,B[n]);
  if(x.w>=2)add(k,'อาวุธคู่ 2/2',x.wMin,B.w);
  if(x.arm>=6&&x.w>=2)add(k,'ครบเซ็ต 8/8',Math.min(x.armMin,x.wMin),B.full)}
 return {sum,list,count:c}}
/* a set piece: slot is hat/body/arm/leg/boot/neck or 'w'; wt = weapon type */
function mkSetItem(set,slot,r,wt,L){if(!EQ71D.sets[set])set='obsidian';r=clamp(r|0,0,4);let it;
 if(slot==='w'||slot==='main'||slot==='off')it=mkItem('w',r,wt||'sword',L||1);
 else if(slot==='neck')it=mkItem('neck',r,null,L||1);
 else it=mkItem(ARMS.includes(slot)?slot:'body',r,EQ71D.sets[set].line,L||1);
 it.set=set;return it}
/* what the 2B rig should wear: set keys per part and weapon {set,t} */
function eq71Look(f){if(!f||!f.isP||eq71Leg()||!GEAR.kit)return null;const e=GEAR.eq||{},o={hideHat:!!EQ71ST.hideHat};
 for(const s of EQ71D.armor)o[s]=eq71SetOf(e[s]);
 for(const s of ['main','off']){const it=e[s],k=eq71SetOf(it);o[s]=k&&it.s==='w'?{set:k,t:it.t}:null}
 return o}
/* tier range for a kill: [lo,hi,chance] or null */
function eq71DropRange(g){if(!g)return null;const D=EQ71D.drop;
 if(g.lfBoss)return D.lf;if(g.wb)return D.wb;
 if(g.dgBoss&&typeof DG!=='undefined'&&DG&&D[DG.id])return D[DG.id];
 if(g.legend)return D.legend;if(g.rank==='master')return D.master;
 if(typeof DG!=='undefined'&&DG&&D[DG.id])return D.dgMob;return null}
function eq71RandPiece(set,r,L){const x=Math.random();
 if(x<.25){const own=P&&P.sc&&SCH[P.sc]?SCH[P.sc].sets.map(v=>v.wep||'fist'):['sword'];const t=Math.random()<.7?pick(own):pick(Object.keys(WTN).concat(['needle']));return mkSetItem(set,'w',r,t,L)}
 return mkSetItem(set,pick(EQ71D.armor),r,null,L)}
{const _gs=gSan;gSan=function(it){const o=_gs(it);if(o&&eq71SetOf(it))o.set=it.set;return o}}
{const _gc=gearCalc;gearCalc=function(){const o=_gc();if(!eq71Leg()){const b=eq71Bonus().sum;for(const k in b)gAdd(o,k,b[k]);GEAR.sum=o}return o}}
{const _in=itemName;itemName=function(it){const k=eq71SetOf(it);if(!k)return _in(it);const S=EQ71D.sets[k];
 return (it.s==='w'?(WTN[it.t]||'อาวุธ'):EQ71D.sn[it.s]||'')+S.n+' '+eq71T(it.r)}}
{const _ik=itemKind;itemKind=function(it){const k=eq71SetOf(it);if(!k)return _ik(it);return 'เซ็ต'+EQ71D.sets[k].n+' · '+_ik(it)}}
{const _gd=gDropFrom;gDropFrom=function(g){try{if(!eq71Leg()&&g){const R=eq71DropRange(g);if(R&&Math.random()<R[2]){
  const r=R[0]+((Math.random()*(R[1]-R[0]+1))|0),it=eq71RandPiece(pick(EQ71D.order),r,g.L);
  if(gGive(it)){toast('ได้รับ '+itemName(it),'ชิ้นส่วนเซ็ต · เปิดดูได้ที่หน้าสถานะตัวละคร (C)');txt(g.x,g.y-96,itemName(it),GRC[r],15);if(r>=3)sfx('perfect')}
  return it}}}catch(e){}
 return _gd(g)}}
window.EQ71={look:eq71Look,bonus:eq71Bonus,count:eq71Count,make:mkSetItem,dropRange:eq71DropRange,state:EQ71ST,save:eq71SaveSt,data:EQ71D,
 setHideHat:function(v){EQ71ST.hideHat=!!v;eq71SaveSt()}};

/* ==== [Claude 8.7] BEGIN 08f-merge (code that lived in 08f up to v8.6.16; installed by 08f in the old order) ==== */
/* [F5] กติกาดรอปอุปกรณ์ · was 08f lines 386–449 */
function m87_dropRules(K) {
 'use strict';
 var isLegacy = K.isLegacy, isOn = K.isOn, isWarNow = K.isWarNow;
 var _gdf86, _dgl86;
 /* [F5] Strict Equipment Drop Policy:
 * Wearable equipment drops ONLY in PvE Dungeons & PvE Challenges (3 Dungeons, Luo Feng PvE Rift, World Boss, Endless Tower 5-floor Bosses).
 * ZERO wearable equipment drops from open-world fighting, PvP, Guild War 30v30, Grand War, Sect Raids, Free PK/Outlaws, Law Guards, Caravan, or Shadow Arena! */
 function isEquipDropAllowed86(g) {
 if (!g || g.isP || g.dummy || g.party || g.dgAlly) return false;
 /* Explicit DENY for all PvP / fighting-each-other / open-world combat targets */
 if (g.warTeam || g.war || g.raider || g.pkOutlaw || g.impGuard || g.cityGuard || g.bandit67 || g.guard67 || g.shadow6 || g.wbHunter) return false;
 if (isWarNow()) return false;
 if (typeof DG === 'object' && DG && (DG.arena || DG.asBoss)) return false;

 /* Explicit ALLOW ONLY for PvE Dungeons & PvE Challenges */
 if (g.wb) return true;
 if (g.lfBoss && typeof DG === 'object' && DG && DG.lf && !DG.asBoss) return true;
 if (g.dgFoe && typeof DG === 'object' && DG && typeof DGZ === 'object' && DGZ && DGZ[DG.id]) return true;
 if (g.twBoss && typeof DG === 'object' && DG && DG.tower) return true;
 return false;
 }
 function dropTowerBossEquip86(g) {
 if (typeof mkItem !== 'function' || typeof gGive !== 'function') return null;
 var fl = (typeof TW6 === 'object' && TW6) ? (TW6.floor | 0) : 5;
 var r = fl >= 15 ? 4 : (fl >= 10 ? (Math.random() < 0.35 ? 4 : 3) : (Math.random() < 0.45 ? 3 : 2));
 var it = null;
 var useSet = (!isLegacy() && typeof EQ71D === 'object' && EQ71D && typeof mkSetItem === 'function' && Math.random() < 0.5);
 if (useSet) {
 var setKey = pick(EQ71D.order);
 if (Math.random() < 0.3) {
 var ownW = (typeof P === 'object' && P && P.sc && typeof SCH === 'object' && SCH[P.sc]) ? SCH[P.sc].sets.map(function (v) { return v.wep || 'fist'; }) : ['sword'];
 it = mkSetItem(setKey, 'w', r, pick(ownW), g.L || (P ? P.L : 5));
 } else {
 it = mkSetItem(setKey, pick(EQ71D.armor), r, null, g.L || (P ? P.L : 5));
 }
 } else {
 var slot = pick(['w', 'neck'].concat(typeof ARMS !== 'undefined' ? ARMS : ['body']));
 var ownW2 = (typeof P === 'object' && P && P.sc && typeof SCH === 'object' && SCH[P.sc]) ? SCH[P.sc].sets.map(function (v) { return v.wep || 'fist'; }) : ['sword'];
 var subT = slot === 'w' ? pick(ownW2) : (slot === 'neck' ? null : pick(['heavy', 'light', 'scholar']));
 it = mkItem(slot, r, subT, g.L || (P ? P.L : 5));
 }
 if (it && gGive(it, true)) {
 var nm = (typeof itemName === 'function') ? itemName(it) : 'อุปกรณ์หอคอย';
 if (typeof toast === 'function') toast('รางวัลดรอปผู้เฝ้าหอคอย!', nm + ' · เปิดดูที่หน้าตัวละคร (C)');
 if (typeof txt === 'function' && g) txt(g.x, g.y - 96, nm, (typeof GRC !== 'undefined' && GRC[r]) || '#ffd35a', 15);
 if (r >= 3 && typeof sfx === 'function') sfx('perfect');
 }
 return it;
 }
 K.export({ isEquipDropAllowed86: isEquipDropAllowed86 });
 return function () {
 if (typeof gDropFrom === 'function') {
 _gdf86 = gDropFrom;
 gDropFrom = function (g) {
 if (!isOn()) return _gdf86.apply(this, arguments);
 if (!isEquipDropAllowed86(g)) return null;
 if (g && g.twBoss && typeof DG === 'object' && DG && DG.tower) {
 return dropTowerBossEquip86(g);
 }
 return _gdf86.apply(this, arguments);
 };
 }
 if (typeof dgLoot === 'function') {
 _dgl86 = dgLoot;
 dgLoot = function (g, boss) {
 if (!isOn()) return _dgl86.apply(this, arguments);
 if (typeof DG === 'object' && DG && (DG.arena || DG.asBoss || DG.tower)) return [];
 return _dgl86.apply(this, arguments);
 };
 }
 };
}

/* [F12] สถานะออกจากกิจกรรม + จุดกลับ · was 08f lines 5716–5732 */
function m87_actState(K) {
 'use strict';
 return function () {
 K.actExit86 = {
 active: false,
 kind: '', // 'war30' | 'grandwar' | 'dungeon' | 'rift' | 'tower' | 'arena'
 title: '',
 summary: '',
 left: 0,
 maxSec: K.ACT_EXIT_SEC86,
 zoneId: '',
 fromZone: 'city_center',
 fromPos: null,
 npc: null,
 scale: 20,
 lastUiSec: -1
 };
 K.warRet86 = { zone: 'city_center', pos: null };
 K.gwarRet86 = { zone: 'city_center', pos: null };
 };
}

/* [F12] สถานะออกจากกิจกรรม (ต่อ) · was 08f lines 5745–5762 */
function m87_actState2(K) {
 'use strict';
 function captureOverworldReturn86() {
 if (typeof ZID === 'string' && typeof ZONES === 'object' && ZONES && ZONES[ZID]) {
 return { zone: ZID, pos: (typeof P === 'object' && P) ? { x: P.x, y: P.y } : null };
 }
 if (typeof DG === 'object' && DG && DG.from && typeof ZONES === 'object' && ZONES && ZONES[DG.from]) {
 return { zone: DG.from, pos: DG.ret ? { x: DG.ret.x, y: DG.ret.y } : null };
 }
 if (ZID === 'war_fortress' && K.warRet86.zone && typeof ZONES === 'object' && ZONES && ZONES[K.warRet86.zone]) {
 return { zone: K.warRet86.zone, pos: K.warRet86.pos ? { x: K.warRet86.pos.x, y: K.warRet86.pos.y } : null };
 }
 if (ZID === 'event_grandwar' && K.gwarRet86.zone && typeof ZONES === 'object' && ZONES && ZONES[K.gwarRet86.zone]) {
 return { zone: K.gwarRet86.zone, pos: K.gwarRet86.pos ? { x: K.gwarRet86.pos.x, y: K.gwarRet86.pos.y } : null };
 }
 if (K.actExit86.fromZone && typeof ZONES === 'object' && ZONES && ZONES[K.actExit86.fromZone]) {
 return { zone: K.actExit86.fromZone, pos: K.actExit86.fromPos ? { x: K.actExit86.fromPos.x, y: K.actExit86.fromPos.y } : null };
 }
 return { zone: 'city_center', pos: null };
 }
 K.export({ captureOverworldReturn86: captureOverworldReturn86 });
 return function () {};
}

/* [F12] หน่วงออก 30 วิ + แถบนับ + ทูต · was 08f lines 6018–6201 */
function m87_actExit(K) {
 'use strict';
 var byId = K.byId, el = K.el, escHtml = K.escHtml, hasDom = K.hasDom, isOn = K.isOn, zn = K.zn;
 var closeNpcDialog = K.lazy('closeNpcDialog'), closeWarResultModal86 = K.lazy('closeWarResultModal86'), mkBtn = K.lazy('mkBtn'), syncBuildingsAndGrid86 = K.lazy('syncBuildingsAndGrid86');
 var captureOverworldReturn86 = K.lazy('captureOverworldReturn86');
 var _dob86exit, _dgn86exit;
 /* Unified Post-Activity 30s Exit Countdown + Exit Envoy NPC */
 function ensureActExitBar86() {
 if (!hasDom()) return null;
 var bar = byId('act86ExitBar');
 if (bar) return bar;
 var host = byId('hudTopCenter') || byId('ui');
 if (!host) return null;
 bar = document.createElement('div');
 bar.id = 'act86ExitBar';
 bar.className = 'hide';
 bar.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
 bar.addEventListener('mousedown', function (e) { e.stopPropagation(); });
 host.appendChild(bar);
 return bar;
 }
 function updateActExitBar86(force) {
 var bar = ensureActExitBar86();
 if (!bar) return;
 var show = isOn() && K.actExit86.active;
 bar.classList.toggle('hide', !show);
 bar.style.display = show ? 'flex' : 'none';
 if (!show) { K.actExit86.lastUiSec = -1; return; }
 var sec = Math.max(0, Math.ceil(K.actExit86.left));
 if (!force && sec === K.actExit86.lastUiSec) return;
 K.actExit86.lastUiSec = sec;
 bar.innerHTML =
 '<span>⏳ จบกิจกรรม · กลับ <b>' + escHtml(zn(K.actExit86.fromZone)) + '</b> ใน <b>' + sec + ' วิ</b></span>' +
 '<small>(คุย NPC ทูตนำทางเพื่อออกเลย)</small>' +
 '<button type="button" id="act86OutNow">🚪 ออกเลย</button>';
 var ob = bar.querySelector('#act86OutNow');
 if (ob) ob.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); exitActivityNow86(); });
 }
 function clearActExit86() {
 K.actExit86.active = false;
 K.actExit86.left = 0;
 K.actExit86.npc = null;
 K.actExit86.lastUiSec = -1;
 updateActExitBar86(true);
 }
 function spawnActExitNpc86(label) {
 if (!isOn() || typeof obs === 'undefined' || !Array.isArray(obs) || typeof addObs !== 'function') return null;
 for (var i = obs.length - 1; i >= 0; i--) {
 if (obs[i] && obs[i].k === 'npc85' && obs[i].role === 'actExit') obs.splice(i, 1);
 }
 var tx = (typeof P === 'object' && P) ? P.x + 68 : ((typeof SP === 'object' && SP) ? SP.x + 68 : 1600);
 var ty = (typeof P === 'object' && P) ? P.y + 32 : ((typeof SP === 'object' && SP) ? SP.y + 32 : 1600);
 var sp = (typeof spotNear === 'function') ? spotNear(tx, ty, 64) : { x: tx, y: ty };
 var npcObj = {
 k: 'npc85', nc: 1, x: sp.x, y: sp.y, r: 20,
 role: 'actExit',
 name: label || 'ทูตนำทางออกกิจกรรม',
 col: '#ffd95a',
 spr: 'npc_questmaster'
 };
 addObs(npcObj);
 syncBuildingsAndGrid86();
 K.actExit86.npc = npcObj;
 return npcObj;
 }
 function startActExitCountdown86(opts) {
 if (!isOn()) return false;
 opts = opts || {};
 var ret = opts.fromZone ? { zone: opts.fromZone, pos: opts.fromPos || null } : captureOverworldReturn86();
 K.actExit86.active = true;
 K.actExit86.kind = opts.kind || 'activity';
 K.actExit86.title = opts.title || ((typeof Z === 'object' && Z && Z.n) || 'กิจกรรม');
 K.actExit86.summary = opts.summary || 'กิจกรรมสิ้นสุดลงแล้ว';
 K.actExit86.left = typeof opts.sec === 'number' ? opts.sec : K.ACT_EXIT_SEC86;
 K.actExit86.maxSec = K.actExit86.left;
 K.actExit86.zoneId = (typeof ZID === 'string') ? ZID : '';
 K.actExit86.fromZone = (ret.zone && typeof ZONES === 'object' && ZONES && ZONES[ret.zone]) ? ret.zone : 'city_center';
 K.actExit86.fromPos = ret.pos ? { x: ret.pos.x, y: ret.pos.y } : null;
 K.actExit86.scale = opts.scale || 20;

 /* Revive player safely in the activity arena if defeated at match end */
 if (typeof P === 'object' && P && P.dead) {
 P.dead = false;
 P.hp = P.mhp;
 P.qi = P.mqi;
 P.stun = 0; P.kdT = 0; P.airCcT = 0;
 if (typeof warpQ !== 'undefined') warpQ = null;
 }

 spawnActExitNpc86(opts.npcName || 'ทูตนำทางออกกิจกรรม');
 updateActExitBar86(true);
 if (!opts.quiet && typeof toast === 'function') {
 toast(K.actExit86.title + ' จบลงแล้ว', 'จะพากลับ ' + zn(K.actExit86.fromZone) + ' อัตโนมัติใน ' + Math.ceil(K.actExit86.left) + ' วิ · หรือคุยกับทูตนำทาง (F) เพื่อออกทันที');
 }
 return true;
 }
 function exitActivityNow86(isAuto) {
 var fz = K.actExit86.fromZone || 'city_center';
 var fp = K.actExit86.fromPos ? { x: K.actExit86.fromPos.x, y: K.actExit86.fromPos.y } : null;
 closeWarResultModal86();
 if (K.curNpc && K.curNpc.role === 'actExit') closeNpcDialog();
 clearActExit86();

 if (typeof DG === 'object' && DG && typeof dgLeave === 'function') {
 if (typeof TW6 === 'object' && TW6) TW6.on = false;
 if (typeof SA6 === 'object' && SA6) SA6.on = false;
 dgLeave(true);
 } else if (typeof warpTo === 'function') {
 if (typeof ZONES !== 'object' || !ZONES || !ZONES[fz]) fz = 'city_center';
 warpTo(fz, 'silent');
 if (fp && typeof P === 'object' && P) {
 var sp = (typeof spotNear === 'function') ? spotNear(fp.x, fp.y, 44) : fp;
 P.x = sp.x; P.y = sp.y;
 if (typeof camX === 'number') { camX = P.x; camY = P.y; }
 }
 if (typeof toast === 'function') {
 toast(isAuto ? 'หมดเวลาพักหลังจบกิจกรรม' : 'ออกจากกิจกรรมเรียบร้อย', 'ส่งท่านกลับสู่ ' + zn(fz) + ' แล้ว');
 }
 }
 if (typeof sfx === 'function') sfx('pick');
 return true;
 }
 function renderActExitBody86(wrap) {
 var s1 = el('div', 'n86-sec');
 s1.appendChild(el('h3', null, '🚪 ' + (K.actExit86.title || 'จบกิจกรรมแล้ว')));
 if (K.actExit86.summary) s1.appendChild(el('p', 'hi', K.actExit86.summary));
 var rem = K.actExit86.active ? Math.max(0, Math.ceil(K.actExit86.left)) : 0;
 s1.appendChild(el('p', null, 'จุดหมายขากลับ: ' + zn(K.actExit86.fromZone) + (K.actExit86.active ? (' · ส่งกลับอัตโนมัติใน ' + rem + ' วินาที') : '')));
 var btns = el('div', 'n86-btns');
 mkBtn(btns, '🚪 ออกกลับ ' + zn(K.actExit86.fromZone) + ' ทันที', function () {
 exitActivityNow86(false);
 }, 'ivb go');
 if (K.actExit86.kind === 'war30' && typeof WAR84 === 'object' && WAR84) {
 mkBtn(btns, '⚔ ลงศึก ' + (K.actExit86.scale || 20) + 'v' + (K.actExit86.scale || 20) + ' อีกรอบ', function () {
 closeNpcDialog();
 WAR84.startMatch(K.actExit86.scale || 20);
 }, 'ivb');
 }
 mkBtn(btns, '⏳ อยู่ต่ออีกสักครู่', function () {
 closeNpcDialog();
 }, 'ivb');
 s1.appendChild(btns);
 wrap.appendChild(s1);
 }
 K.export({ updateActExitBar86: updateActExitBar86, clearActExit86: clearActExit86, startActExitCountdown86: startActExitCountdown86, exitActivityNow86: exitActivityNow86, renderActExitBody86: renderActExitBody86 });
 return function () {
 /* Draw floating beacon above Exit Envoy NPC (`role: 'actExit'`) */
 if (typeof drawObs === 'function') {
 _dob86exit = drawObs;
 drawObs = function (o) {
 var r = _dob86exit.apply(this, arguments);
 try {
 if (isOn() && o && o.k === 'npc85' && o.role === 'actExit' && typeof ctx === 'object' && ctx) {
 var bob = Math.sin(((typeof gt === 'number' ? gt : 0) * 5.0)) * 3.5;
 var sec = K.actExit86.active ? (' (' + Math.max(0, Math.ceil(K.actExit86.left)) + ' วิ)') : '';
 if (typeof pill === 'function') pill(o.x, o.y - 98 + bob, '🚪 คุยเพื่อออกเลย (F)' + sec, '#ffd95a');
 }
 } catch (e) {}
 return r;
 };
 }
 /* Ensure Exit Envoy NPC is ALWAYS interactable via #dgBtn / F key even in activity zones */
 if (typeof dgNearTick === 'function') {
 _dgn86exit = dgNearTick;
 dgNearTick = function () {
 var r = _dgn86exit.apply(this, arguments);
 try {
 if (isOn() && typeof P === 'object' && P && !P.dead && typeof state === 'string' && state === 'play' && typeof obs !== 'undefined') {
 for (var i = 0; i < obs.length; i++) {
 var o = obs[i];
 if (o && o.k === 'npc85' && o.role === 'actExit' && Math.hypot(o.x - P.x, o.y - P.y) < 82) {
 DGNEAR = o;
 var b = byId('dgBtn');
 if (b) {
 b.textContent = 'คุย ' + (o.name || 'ทูตนำทางออก') + ' (' + (typeof kbN === 'function' ? kbN('gather') : 'F') + ')';
 b.classList.remove('hide');
 }
 break;
 }
 }
 }
 } catch (e) {}
 return r;
 };
 }
 };
}

/* [F12] ดันเจี้ยน/หอคอย/ลานประลองจบ + รีเซ็ต · was 08f lines 6327–6443 */
function m87_actHooks(K) {
 'use strict';
 var isOn = K.isOn;
 var clearActExit86 = K.lazy('clearActExit86'), startActExitCountdown86 = K.lazy('startActExitCountdown86');
 var _dglv86act, _twt86act, _ae86act, _wr86f12;
 return function () {
 /* ============================================================================
 * UNIFY 30s GRACE + EXIT ENVOY NPC FOR DUNGEONS, RIFT, TOWER & SHADOW ARENA
 * ============================================================================ */
 if (typeof dgLeave === 'function') {
 _dglv86act = dgLeave;
 dgLeave = function () {
 clearActExit86();
 return _dglv86act.apply(this, arguments);
 };
 }
 if (typeof twTick6 === 'function') {
 _twt86act = twTick6;
 twTick6 = function (dt) {
 if (isOn() && typeof TW6 === 'object' && TW6 && TW6.on && TW6.phase === 'over' && typeof P === 'object' && P && !P.dead && typeof DG === 'object' && DG && DG.tower && ZID === 'tw_tower') {
 TW6.on = false;
 DG.done = true;
 if (typeof fighters !== 'undefined') {
 for (var i = fighters.length - 1; i >= 0; i--) {
 if (fighters[i] && fighters[i].twFoe) fighters.splice(i, 1);
 }
 }
 P.hp = P.mhp; P.qi = P.mqi;
 startActExitCountdown86({
 kind: 'tower',
 title: 'หอคอยไร้สิ้นสุด (ถึงชั้น ' + (TW6.floor | 0) + ')',
 summary: 'สถิติดีที่สุด ชั้น ' + ((typeof S6 === 'object' && S6 && S6.tw) ? (S6.tw.best | 0) : (TW6.floor | 0)) + ' · ได้รับรางวัลแต่ละชั้นเรียบร้อยแล้ว',
 fromZone: DG.from || 'city_center',
 fromPos: DG.ret || null,
 npcName: 'ผู้คุมหอคอย · ส่งกลับเมือง'
 });
 return;
 }
 return _twt86act.apply(this, arguments);
 };
 }
 if (typeof arenaEnd6 === 'function') {
 _ae86act = arenaEnd6;
 arenaEnd6 = function (win) {
 var wasOver = (typeof SA6 === 'object' && SA6 && SA6.phase === 'over');
 var r = _ae86act.apply(this, arguments);
 try {
 if (isOn() && !wasOver && typeof SA6 === 'object' && SA6 && SA6.phase === 'over' && typeof DG === 'object' && DG && DG.arena) {
 SA6.t = 9999; // Hand auto-exit timing over to 30s ACT86 manager
 DG.done = true;
 if (SA6.foe && typeof fighters !== 'undefined') {
 var idxF = fighters.indexOf(SA6.foe);
 if (idxF >= 0) fighters.splice(idxF, 1);
 }
 startActExitCountdown86({
 kind: 'arena',
 title: 'ลานประลองเงา (' + (win ? 'ชนะ!' : 'พ่ายแพ้') + ')',
 summary: 'คะแนนประลองเงาปัจจุบัน: ' + ((typeof S6 === 'object' && S6 && S6.arena) ? (S6.arena.rt | 0) : 1000),
 fromZone: DG.from || 'city_center',
 fromPos: DG.ret || null,
 npcName: 'กรรมการลานประลอง · ส่งกลับเมือง'
 });
 }
 } catch (e) {}
 return r;
 };
 }
 /* Main Update Tick for [F12]: Drive tickWar86 + 30s Post-Activity Auto-Warp + Dungeon/Rift completion detection */
 K.prevDgDone86 = false;
 K.prevDgObj86 = null;
 /* Reset [F12] state cleanly on wReset() */
 if (typeof wReset === 'function') {
 _wr86f12 = wReset;
 wReset = function () {
 clearActExit86();
 K.prevDgDone86 = false;
 K.prevDgObj86 = null; /* [Claude 8.6.16] */
 if (typeof WAR84 === 'object' && WAR84 && WAR84.match) WAR84.match.active = false; /* [Claude 8.7] was war86RealActive = false */
 return _wr86f12.apply(this, arguments);
 };
 }
 };
}

/* [B50] สวมฉายา/เรียกสัตว์เลี้ยงไม่ปัด HP 1 เป็น 0 · was 08f lines 325–340 */
function m87_hpFloor(K) {
 'use strict';
 var isOn = K.isOn;
 var _wt6_86, _up6_86;
 return function () {
 /* [B50] Prevent wearTitle6 / usePet6 from rounding a 1-HP living player down to 0 HP */
 if (typeof wearTitle6 === 'function') {
 _wt6_86 = wearTitle6;
 wearTitle6 = function () {
 var r = _wt6_86.apply(this, arguments);
 if (isOn() && typeof P === 'object' && P && !P.dead && P.hp < 1) P.hp = 1;
 return r;
 };
 }
 if (typeof usePet6 === 'function') {
 _up6_86 = usePet6;
 usePet6 = function () {
 var r = _up6_86.apply(this, arguments);
 if (isOn() && typeof P === 'object' && P && !P.dead && P.hp < 1) P.hp = 1;
 return r;
 };
 }
 };
}
/* ==== [Claude 8.7] END 08f-merge ==== */
