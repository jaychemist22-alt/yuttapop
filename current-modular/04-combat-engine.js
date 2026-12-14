/* ยุทธภพพเนจร v6 (v3-modular) · 04-combat-engine.js
   แกนต่อสู้: ท่า/ปัดป้อง/ท่าหลอก, CC, บัฟ, ชิงกง, ปราณ, Perfect Dodge, แถบเกราะ, ระยะอาวุธ, โปรเจกไทล์
   ไฟล์ทั้งหมดโหลดด้วย <script src> ตามลำดับใน index.html และใช้ตัวแปรร่วมกัน (classic script, ไม่ใช่ ES module)
   ดูว่าฟังก์ชันไหนอยู่ไฟล์ไหนได้ใน FILE_MAP.md */

function mkF(o){return Object.assign({id:fid++,gd:'m',x:0,y:0,vx:0,vy:0,kx:0,ky:0,fa:PI/2,face:1,r:14,hp:100,mhp:100,qi:100,mqi:100,dm:1,L:1,xp:0,sp:0,kills:0,deaths:0,streak:0,
 dead:false,deadT:0,resp:0,atkT:0,atkDur:.3,swingT:0,swing:0,combo:0,lastAtk:-9,hitDone:true,dashT:0,dashSp:650,ddx:0,ddy:0,spinT:0,spinTick:0,spinA:0,castT:0,
 stun:0,flash:0,shield:0,sc:null,set:0,cdb:cdb90(),swT:0,bar:0,barT:0,rageT:0,hasteT:0,hasteF:0,prCd:0,prCd2:0,spinK:'s2',regenK:'s2',leapFx:'rock',dotC:null,guardT:0,stealthT:0,regenT:0,regenR:0,slowT:0,slowF:0,dotT:0,dotD:0,dotBy:null,frzT:0,critT:0,amb:0,airT:0,airD:.46,jz:0,qg:100,mQg:100,qgRun:false,vaultT:0,vaultD:.42,vaultCd:0,qx0:0,qy0:0,qx1:0,qy1:0,wStepT:0,ng:null,ngPick:null,yangHits:0,yangCd:0,grpMed:false,grpTo:null,pend:null,spdV:1,lastHurt:-99,walk:0,moving:false,lean:0,hitT:0,hitA:0,parryHitT:0,recoilT:0,landT:0,alertT:0,ultT:0,deadDir:1,lastS:0,_tgP:false,med:false,cd:{dash:0,s1:0,s2:0,s3:0,feint:0},sl:sl90(),speed:185,parry:false,parryE:100,mParryE:100,parryBreakT:0,parryHeldT:0,parryProcCd:0,autoBlock:true,parryDir:0,parryStartT:-9,autoBlkCd:.35,airCcT:0,airCcD:1,kupKd:0,kdT:0,kdD:1,rootT:0,silT:0,antiHealT:0,antiHealF:0,poisStack:0,bellT:0,drT:0,drF:0,critBufT:0,critBufF:0,critDmgF:0,dmgUpT:0,dmgUpF:0,stealthAt:-9,decoy:null,reflT:0,rage:0,mRage:100,lastCombat:-99,bub:'',bubT:0,ai:null,lastBy:null,ghostT:0,hat:false,wep:'sword',robe:'#eee',sash:'#1f9e8f'},o)}
function applyStats(f){const S=sc(f);f.mhp=Math.round(S.bHp+f.L*S.gHp);/* [Claude 9.0] round */f.mqi=S.bQi+f.L*S.gQi;f.dm=1+(f.L-1)*S.gDm;f.speed=S.speed*f.spdV;
 const n=ngOf(f);if(n==='yang'){f.mhp=Math.round(f.mhp*1.12);f.dm*=1.10}else if(n==='yin')f.speed*=1.08}
function setNg(f,key){if(!NG[key]||f.L<NGUNLOCK)return false;const r=f.mhp?f.hp/f.mhp:1;f.ngPick=key;f.ng=key;f.yangHits=0;applyStats(f);f.hp=Math.min(f.mhp,Math.max(1,Math.round(f.mhp*r)));return true}
function setSchool(f,key){f.sc=SCH[key]?key:'cloud';const S=sc(f);if(!setOpen(f,f.set|0))f.set=0;f.wep=setOf(f).wep;f.sash=S.sash;f.robe=S.robe;f.hat=f.sc==='wind'||f.hat;f.ng=(f.ngPick&&NG[f.ngPick]&&f.L>=NGUNLOCK)?f.ngPick:(NGDEF[f.sc]||'taiji');applyStats(f);f.hp=Math.min(f.hp,f.mhp);f.qi=Math.min(f.qi,f.mqi)}

function switchSet(f,i,force){
 i=((i%3)+3)%3;if(i===(f.set|0)||!setOpen(f,i))return false;
 if(!force&&(f.swT>0||f.dead||f.atkT>0||f.castT>0||f.spinT>0||f.pend||f.airT>0||f.stun>0||f.vaultT>0))return false;
 const o=f.set|0;for(const k of setK90()){f.cdb[o][k]=f.cd[k];f.cd[k]=f.cdb[i][k]||0}/* [Claude 9.0] */
 f.set=i;f.wep=setOf(f).wep;f.swT=force?0:1.2;
 if(!force){const vf=vfxOf(f);fxs.push({k:'ring',x:f.x,y:f.y,life:.55,max:.55,c:vf.c,r:62});fxs.push({k:'aura',x:f.x,y:f.y,life:.6,max:.6,c:vf.rgb});spark(f.x,f.y-24,vf.pt,10,150);if(f.isP||Math.hypot(f.x-camX,f.y-camY)<500)txt(f.x,f.y-82,setOf(f).n,vf.c,15);if(f.isP){sfx('pick');applySchoolUi();save()}}
 return true}
function nextSet(f){for(let d=1;d<3;d++){const i=((f.set|0)+d)%3;if(setOpen(f,i))return i}return -1}
function botSpend(b){while(b.sp>0){const uk=ultK90(b),ks=(leg90()?['s1','s2','atk','dash','s3']:['s1','s2','atk','s3','ult']).filter(k=>b.sl[k]<5&&(k!==uk||b.L>=((skOf(b,uk)||{}).unlock||1)));if(!ks.length)break;const k=b.L>=3&&b.sl[uk]===0?uk:pick(ks);/* [Claude 9.0] */b.sl[k]++;b.sp--}}
function gainXp(f,v){if(f.L>=MAXL)return;f.xp+=v;while(f.L<MAXL&&f.xp>=need(f.L)){f.xp-=need(f.L);f.L++;f.sp++;const oh=f.mhp;applyStats(f);f.hp=Math.min(f.mhp,f.hp+(f.mhp-oh)+30);
 fxs.push({k:'ring',x:f.x,y:f.y,life:.8,max:.8,c:'#ffd36b',r:90});if(nearC(f.x,f.y))fxs.push({k:'beam',x:f.x,y:f.y,life:1,max:1,c:'255,211,107',r:30});txt(f.x,f.y-78,'ทะลวงปราณ ระดับ '+f.L,'#ffd36b',16);
 if(f.isP){const ns=SETUNLOCK.indexOf(f.L);toast('ทะลวงปราณสำเร็จ',ns>0?'ปลดล็อกวิชาใหม่: '+sc(f).sets[ns].n+' · กดปุ่มสลับวิชา':'ระดับ '+f.L+' · ได้แต้มวิชา 1 แต้ม');sfx('lvl');if(ns>0)applySchoolUi();save()}else botSpend(f)}}
function txt(x,y,s,c,sz){texts.push({x,y,s,c,sz:sz||15,life:1,max:1,vx:rand(-12,12)});if(texts.length>80)texts.shift()}
function say(f,s){f.bub=s;f.bubT=2.2}
function shake(v){shk=Math.max(shk,v)}
function nearestFoe(f,R){let b=null,bd=R;for(const g of fighters){if(g===f||g.dead||inSafe(g.x,g.y)||hidden(g,f)||npcSkip(f,g))continue;const d=Math.hypot(g.x-f.x,g.y-f.y);if(d<bd){bd=d;b=g}}return b}

/* ---------- combat ---------- */
const hidden=(g,from)=>from?visState(from,g)<2:g.stealthT>0;
/* ---------- phase 2.5: crowd control + buffs ---------- */
const hFac=g=>g.antiHealT>0?1-g.antiHealF:1;
function healTo(g,amt,show){const h=Math.round(amt*hFac(g));if(h<=0)return 0;g.hp=Math.min(g.mhp,g.hp+h);if(show!==false&&(g.isP||near2P(g)))txt(g.x,g.y-74,'+'+h+(g.antiHealT>0?' (ลดฮีล)':''),'#8ff0c8',13);return h}
function autoReady(g){return g.autoBlock&&!g.dummy&&!g.dead&&g.autoBlkCd<=0&&g.parryE>15&&g.parryBreakT<=0}
function applyCC(a,g,C){if(!C||g.dead||g.hp<=0)return;
 if(g.bellT>0||g.guardT>0){if(C.kd||C.kup||C.root||C.sil)prTxt(g,'ต้านทานการควบคุม','#ffe08a');return}
 if(C.kup&&g.airCcT<=0){g.airCcT=g.airCcD=C.kup;g.kupKd=C.kupKd||0;g.kdT=0;g.parry=false;g.atkT=g.castT=g.spinT=0;g.pend=null;(onWater(g)||(g.qgRun=false));g.med=false;txt(g.x,g.y-84,'ลอย!','#ffe27a',16)}
 else if(C.kd&&g.airCcT<=0&&g.kdT<=0){g.kdT=g.kdD=C.kd;g.parry=false;g.atkT=g.castT=g.spinT=0;g.pend=null;(onWater(g)||(g.qgRun=false));g.med=false;txt(g.x,g.y-84,'ล้ม!','#ffcf8a',16);dust(g.x,g.y,6,70)}
 if(C.root){g.rootT=Math.max(g.rootT,C.root);(onWater(g)||(g.qgRun=false));txt(g.x,g.y-70,'ถูกตรึงขา','#b8f0a0',13)}
 if(C.sil){g.silT=Math.max(g.silT,C.sil);txt(g.x,g.y-70,'ใบ้สกิล','#e7c6ff',13)}
 if(C.ah){g.antiHealT=Math.max(g.antiHealT,C.ah[1]);g.antiHealF=Math.max(g.antiHealF,C.ah[0])}
 if(C.shred&&!leg90()){g.shred90F=Math.max(g.shred90T>0?g.shred90F:0,C.shred[0]);g.shred90T=Math.max(g.shred90T||0,C.shred[1]);txt(g.x,g.y-70,'เกราะแตก','#ffcf8a',13)}/* [Claude 9.0] */
 if(C.qiCut)g.qi=Math.max(0,g.qi-C.qiCut);
 if(C.pull&&a&&!a.dead){g.kx+=(a.x-g.x)*4.5;g.ky+=(a.y-g.y)*4.5}}
function lockPick(f,R,dx,dy){let best=null,bs=1e9;const dir=(dx||dy)?Math.atan2(dy,dx):null;
 for(const g of TGT(f)){if(g===f||g.dead)continue;if(!g.dummy&&(inSafe(g.x,g.y)||hidden(g,f)||npcSkip(f,g)))continue;const d=Math.hypot(g.x-f.x,g.y-f.y);if(d>R+(g.r||12))continue;
 let s=d;if(dir!=null){const ad=angDiff(Math.atan2(g.y-f.y,g.x-f.x),dir);if(ad>.75)continue;s=d+ad*260}if(s<bs){bs=s;best=g}}
 if(!best&&dir!=null)return lockPick(f,R,0,0);return best}
function buff25(f,B,k,lv){const vf=vfxOf(f),dl=.3*(lv-1);
 switch(B.kind){
 case 'bell':f.bellT=B.dur+dl;if(!onWater(f))f.qgRun=false;f.dashT=0;txt(f.x,f.y-80,B.n||'ระฆังทองคุ้มกาย','#ffe08a',15);fxs.push({k:'ring',x:f.x,y:f.y,life:.7,max:.7,c:'#ffd56a',r:70});sfxAt(f,'bell');return true;
 case 'heal1':{healTo(f,f.mhp*(B.heal+.02*(lv-1)));if(f.dotT>0){f.dotT=0;f.poisStack=0;prTxt(f,'ล้างพิษ','#b6f07a')}else if(f.slowT>0){f.slowT=0;f.slowF=0;prTxt(f,'ล้างความช้า','#9fe8ff')}
  fxs.push({k:'ring',x:f.x,y:f.y,life:.6,max:.6,c:'#8ff0c8',r:56});spark(f.x,f.y-24,'#b8ffe0',12,150);sfxAt(f,'pick');return true}
 case 'healAoe':f.regenK=k;f.regenT=B.dur;f.regenR=(B.heal+.03*(lv-1))*f.mhp/B.dur;fxs.push({k:'ring',x:f.x,y:f.y,life:.7,max:.7,c:'#7fe0c0',r:aoeOf(f,k)});sfxAt(f,'pick');return true;
 case 'barrierAoe':{const R=B.r||150;for(const g of fighters){if(g.dead||!isAlly(f,g)||Math.hypot(g.x-f.x,g.y-f.y)>R)continue;g.barT=Math.max(g.barT,B.dur+dl);g.bar=Math.max(g.bar,Math.round(g.mhp*(B.amt+.02*(lv-1))))}
  txt(f.x,f.y-74,B.n||'โล่หมู่','#cff6ff',14);fxs.push({k:'ring',x:f.x,y:f.y,life:.7,max:.7,c:'#cff6ff',r:R});sfxAt(f,'pick');return true}
 case 'dr':f.drT=Math.max(f.drT,B.dur);f.drF=Math.max(f.drT>0?f.drF:0,B.amt||.3);prTxt(f,'ลดความเสียหาย 30%','#f0c27a');return true;
 case 'lifestealAoe':{const R=B.r||150;for(const g of fighters){if(g.dead||!isAlly(f,g)||Math.hypot(g.x-f.x,g.y-f.y)>R)continue;g.lsT=Math.max(g.lsT||0,B.dur+dl);g.lsF=Math.max(g.lsF||0,B.amt||.15)}fxs.push({k:'ring',x:f.x,y:f.y,life:.7,max:.7,c:'#ff7aa8',r:R});if(f.isP||near2P(f))txt(f.x,f.y-96,'ดูดเลือดหมู่','#ff9ec0',13);return true}
 case 'hasteAoe':{const R=B.r||150;for(const g of fighters){if(g.dead||!isAlly(f,g)||Math.hypot(g.x-f.x,g.y-f.y)>R)continue;g.hasteT=Math.max(g.hasteT,B.dur+dl);g.hasteF=Math.max(g.hasteF,B.amt||.25)}
  fxs.push({k:'ring',x:f.x,y:f.y,life:.6,max:.6,c:vf.c,r:R});spark(f.x,f.y-20,vf.c,14,160);sfxAt(f,'dash');return true}
 case 'crit':f.critBufT=Math.max(f.critBufT,B.dur);f.critBufF=Math.max(f.critBufF,B.crit||0);f.critDmgF=Math.max(f.critDmgF,B.critDmg||0);if(B.dmgUp){f.dmgUpT=Math.max(f.dmgUpT,B.dur);f.dmgUpF=Math.max(f.dmgUpF,B.dmgUp)}
  prTxt(f,B.dmgUp?'โทสะพยัคฆ์':'จิตสังหาร','#ffb070');fxs.push({k:'ring',x:f.x,y:f.y,life:.5,max:.5,c:'#ff8a5a',r:56});return true;
 }return false}

function unstealth(f){if(f.stealthT>0){f.stealthT=0;f.amb=1}}
function prTxt(f,s,c){if(f.isP||Math.hypot(f.x-camX,f.y-camY)<520)txt(f.x,f.y-86,s,c||sc(f).c,13)}
let DUM=obs.filter(o=>o.dummy);
let QIP=null;function qipCalc(){if(!DUM.length)return null;let x=0,y=0;for(const d of DUM){x+=d.x;y+=d.y}x/=DUM.length;y/=DUM.length;for(const [ox,oy] of [[0,90],[0,-90],[100,0],[-100,0],[0,130],[130,70],[-130,70],[0,170]]){if(!blocked(x+ox,y+oy,26))return{x:x+ox,y:y+oy,r:46}}return{x,y:y+90,r:46}}QIP=qipCalc();
const TGT=o=>o&&o.isP?fighters.concat(DUM):fighters;
function nearDummy(f,R){let b=null,bd=R;for(const d of DUM){const e=Math.hypot(d.x-f.x,d.y-f.y);if(e<bd){bd=e;b=d}}return b}
const aimTarget=(f,R)=>nearestFoe(f,R)||(f.isP&&inSafe(f.x,f.y)?nearDummy(f,R):null);
const near2P=(f)=>f.isP||(P&&Math.hypot(f.x-camX,f.y-camY)<520);
const addRage=(f,v)=>{if(f&&!f.dummy&&!f.dead)f.rage=Math.min(f.mRage,f.rage+v*(f.rgG||1))};
function breakGuard(a,g,bt,st){
 g.parry=false;g.parryE=0;g.parryBreakT=Math.max(g.parryBreakT,bt);g.stun=Math.max(g.stun||0,st);g.parryHeldT=0;
 if(g.dummy){g.wob=1;g.wobA=Math.atan2(g.y-a.y,g.x-a.x)}
 txt(g.x,g.y-84,'เกราะแตก!','#ffb43a',21);spark(g.x,g.y-26,'#ffb43a',22,320);spark(g.x,g.y-26,'#fff1c0',10,200);
 fxs.push({k:'ring',x:g.x,y:g.y,life:.55,max:.55,c:'#ffb43a',r:80});fxs.push({k:'shard',x:g.x,y:g.y-24,life:.65,max:.65,c:'190,230,255',s:Math.random()*TAU});
 if(!g.dummy){g.hitT=.3;g.hitA=Math.atan2(g.y-a.y,g.x-a.x)}
 addRage(a,20);a.lastCombat=gt;if(!g.dummy)g.lastCombat=gt;
 if(a.isP||g.isP){sfx('break');shake(11);hitStop=Math.max(hitStop,.06)}else{sfxAt(g,'break');const d=Math.hypot(g.x-camX,g.y-camY);if(d<500)shake(5*(1-d/500))}
}
function parryProc(g,a){
 if(!a||a===g||a.dummy||gt<g.parryProcCd)return;g.parryProcCd=gt+1.5;const t=tier(g.L||1);
 switch(g.sc){
 case 'cloud':g.qi=Math.min(g.mqi,g.qi+10);for(const k in g.cd)g.cd[k]-=.8;prTxt(g,'เมฆาคืนปราณ');break;
 case 'iron':g.reflT=3;prTxt(g,'สะท้อนภูผา');fxs.push({k:'ring',x:g.x,y:g.y,life:.5,max:.5,c:'#e8a95b',r:50});break;
 case 'moon':g.stealthT=Math.max(g.stealthT,1.2);g.amb=0;spark(g.x,g.y-20,'#8f7bc8',12,140);prTxt(g,'เร้นกาย');break;
 case 'jade':if(!a.dead){a.slowF=a.slowT>0?Math.max(a.slowF,.35):.35;a.slowT=Math.max(a.slowT,1.5+ngX(g))}spark(a.x,a.y-20,'#bdf3ff',10,140);prTxt(g,'ไอเย็นธารา');break;
 case 'fire':if(!a.dead){a.dotT=3;a.dotD=5+t*1.5;a.dotBy=g;a.dotC='#ffb070'}prTxt(g,'เพลิงสะท้อน');break;
 case 'phoenix':if(!a.dead){const an=Math.atan2(a.y-g.y,a.x-g.x);a.kx+=Math.cos(an)*300;a.ky+=Math.sin(an)*300}prTxt(g,'ปีกหงส์ปัด');break;
 case 'wind':g.hasteT=Math.max(g.hasteT,2);g.hasteF=Math.max(g.hasteF,.3);g.qi=Math.min(g.mqi,g.qi+6);prTxt(g,'ลมพลิ้ว');break;
 case 'venom':if(!a.dead){a.dotT=3+ngX(g);a.dotD=4+t*1.2;a.dotBy=g;a.dotC=null}prTxt(g,'พิษย้อนกลับ');break;
 }
}
function hurtDummy(a,g,amt,ang,o){
 if(o.dot||a.dummy)return;
 let v=amt*rand(.9,1.1);const moon=a.sc==='moon';let crit=Math.random()<(moon?.2+tier(a.L||1)*.03:.1)+(ngOf(a)==='yin'?.08:0)+(a.critBufT>0?a.critBufF:0)+(a.gCrit||0);
 if(o.melee&&a.critT>0){crit=true;a.critT=0}if(crit)v*=(moon?1.8:1.6)+(a.critBufT>0?a.critDmgF:0)+(a.gCritD||0);if(a.dmgUpT>0)v*=1+a.dmgUpF;
 if(a.amb){v*=1.5;a.amb=0}if(a.rageT>0)v*=1.3;if(a.reflT>0){v*=1.25;a.reflT=0}
 if(g.parryBreakT>0)v*=1.3;
 let parried=false;
 if(!o.feint&&!o.ult&&g.parry&&g.parryBreakT<=0){parried=true;v*=.25;g.parryE-=clamp(Math.round(13+amt*.35),15,28);
 txt(g.x,g.y-78,'ปัดป้อง!','#bfe9ff',15);spark(g.x,g.y-28,'#dff4ff',10,260);if(a.isP){sfx('parry');hitStop=Math.max(hitStop,.03)}}
 v=Math.max(1,Math.round(v));hitAnim(a,g,ang,parried,crit);g.wob=1;g.wobA=ang;g.hitT=.12;g.lastHitT=gt;
 txt(g.x+rand(-10,10),g.y-60,(crit?'วิกฤต ':'')+v,parried?'#a8d8ff':crit?'#ffd34d':'#fff',crit?19:15);
 if(!parried){spark(g.x,g.y-22,crit?'#ffd34d':vfxOf(a).pt,crit?12:7,220);if(a.isP){shake(3);hitStop=Math.max(hitStop,.03);sfx('hit',.8)}}
 addRage(a,6);a.lastCombat=gt;
 if(parried&&g.parryE<=0)breakGuard(a,g,2,1.2);
}
function hurt(a,g,amt,kb,ang,stun,o){
 o=o||{};if(g&&g.parry)g.prIdle90=0;/* [Claude 9.0] being attacked resets the idle guard timer */
 if(g.dummy){hurtDummy(a,g,amt,ang,o);return}
 if(g.dead||g===a||inSafe(g.x,g.y)||(!o.dot&&inSafe(a.x,a.y))||g.shield>0)return;
 if(g.jmp90&&!o.dot&&(o.proj90||o.proj6||o.lock90))jumpFall90(g);/* [Claude 9.0] shot down in the air: fall and lie 0.6 s, the hit still lands */
 else if((g.dashT>0&&!(g.dsh90&&!(g.dIfr90>0)))||g.airT>0||g.vaultT>0||g.jmp90){if(!o.dot)txt(g.x,g.y-58,'หลบ!','#bff',13);return}
 if(g.dsh90)dashEnd90(g);/* [Claude 9.0] a hit after the dodge window stops the dash */
 let mul90=1;if(o.s90&&!o.dot&&!leg90()){const X=sk90Hit(a,g,stun,o);stun=X[0];o=X[1];mul90=X[2]}/* [Claude 9.0] stat scaling vs tenacity */
 if(!leg90()&&!o.dot&&a&&!a.dead){if(g.refl90T>0&&o.proj90&&!o.refl){hurt(g,a,amt*.6,80,ang+PI,0,{refl:true});prTxt(g,'สะท้อนปราณ','#ffe9a8');return}
  if(g.chill90T>0&&o.melee&&g.chill90){a.slowF=Math.max(a.slowT>0?a.slowF:0,g.chill90[0]);a.slowT=Math.max(a.slowT,g.chill90[1])}}
 let v=amt*mul90*rand(.9,1.1);const ta=tier(a.L||1),tg=tier(g.L||1);
 const moon=a.sc==='moon';let crit=!o.dot&&Math.random()<(moon?.2+ta*.03:.1)+(ngOf(a)==='yin'?.08:0)+(a.critBufT>0?a.critBufF:0)+(a.gCrit||0);
 if(o.melee&&a.critT>0){crit=true;a.critT=0}
 if(crit)v*=(moon?1.8:1.6)+(a.critBufT>0?a.critDmgF:0)+(a.gCritD||0);
 if(a.amb&&!o.dot){v*=1.5;a.amb=0}
 if(o.exec&&g.hp<g.mhp*o.exec)v*=1.5;
 if(a.rageT>0&&!o.dot)v*=1.3;
 if(a.dmgUpT>0&&!o.dot)v*=1+a.dmgUpF;
 const C=o.cc;
 if(C&&C.air&&g.airCcT>0&&!o.dot){v*=1.15;prTxt(g,'ซ้ำกลางอากาศ!','#ffe27a')}
 if(C&&C.burst&&g.poisStack>0&&!o.dot){v*=1+.3*g.poisStack;prTxt(g,'พิษระเบิด x'+g.poisStack,'#b6f07a');g.dotT=0;g.poisStack=0}
 if(C&&C.detonateKeep&&!leg90()&&g.poisStack>0&&!o.dot){v*=1+.3*g.poisStack;prTxt(g,'จุดพิษ x'+g.poisStack,'#b6f07a')}/* [Claude 9.0] */
 if(a.reflT>0&&!o.dot){v*=1.25;a.reflT=0}
 if(!o.dot&&NGBEAT[ngOf(a)]===ngOf(g))v*=1.08;
 if(g.parryBreakT>0)v*=1.3;
 if(!leg90()&&g.shred90T>0&&!o.dot)v*=1+g.shred90F;/* [Claude 9.0] armour shred */
 let parried=false,autoB=false,perf=false,red=1;const from=ang+PI;
 if(!o.dot&&!o.feint&&!o.ult&&g.parry&&g.parryBreakT<=0){const gs=setOf(g),r360=!!(gs&&gs.guard360);
  if(r360||angDiff(from,g.parryDir)<=1.31){parried=true;red*=.25;stun=0;kb*=r360?0:.15;perf=gt-g.parryStartT<=.2;
   if(perf){g.parryE=Math.min(g.mParryE,g.parryE+10);addRage(g,6);if(typeof onPerfParry6==='function')onPerfParry6(g,a,o)}else g.parryE-=clamp(Math.round(13+amt*.35),15,28)*(ngOf(g)==='taiji'?.75:1)*(typeof pgMul6==='function'?pgMul6(a):1);
   addRage(g,ngOf(g)==='taiji'?18:14);if(!o.yang)yangCount(g)}
  else if(g.isP||a.isP||near2P(g))txt(g.x,g.y-96,'ตีด้านหลัง!','#ff9a6a',15)}
 else if(!o.dot&&!o.feint&&!o.ult&&!g.parry&&autoReady(g)&&g.atkT<=0&&g.castT<=0&&g.spinT<=0&&angDiff(from,g.fa)<=1.05){autoB=true;red*=.45;stun=0;kb*=.4;g.parryE=Math.max(1,g.parryE-clamp(Math.round(13+amt*.35),15,28)*1.3)}
 if(a.sc==='fire')v*=1+Math.floor((1-a.hp/a.mhp)*10)*(.03+ta*.005);
 if(a.sc==='venom'&&g.dotT>0&&!o.dot)v*=1.1+ta*.02;
 if(g.guardT>0)red*=.5;
 if(g.bellT>0)red*=.4;
 if(g.drT>0)red*=1-g.drF;
 if(g.gDef)red*=1-g.gDef;
 if(!leg6())red*=dtRed6(a,g,o);
 if(g.sc==='iron')red*=1-(.1+tg*.03);
 v*=Math.max(.25,red);
 v=Math.max(1,Math.round(v));
 if(!o.dot)hitAnim(a,g,ang,parried,crit);
 if(g.barT>0&&g.bar>0){const ab=Math.min(g.bar,v);g.bar-=ab;v-=ab;if(g.bar<=0){g.barT=0;spark(g.x,g.y-24,'#dff',10,200)}if(v<=0){if(!o.dot)txt(g.x,g.y-60,'ดูดซับ','#bff',12);if(parried){txt(g.x,g.y-80,'ปัดป้อง!','#bfe9ff',15);spark(g.x,g.y-28,'#dff4ff',12,280);if(a.isP||g.isP){shake(3);hitStop=Math.max(hitStop,.03);sfx('parry')}else sfxAt(g,'parry',.7);a.lastCombat=g.lastCombat=gt;parryProc(g,a);if(g.parryE<=0)breakGuard(a,g,2,1.2)}return}}
 g.hp-=v;g.flash=parried?0:.1;g.lastHurt=gt;g.lastBy=a;g.med=false;
 if(!o.dot){addRage(a,6);if(!parried)addRage(g,8);a.lastCombat=g.lastCombat=gt;if(!o.yang&&!parried&&g.hp>0)yangCount(g)}
 if(o.drain&&a.hp>0)healTo(a,v*o.drain,a.isP);
 if(!o.dot){
 if(g.rArmT>0){if(kb>0||stun>0||C)armTxt(g,'red');kb=0;stun=0}else if(g.gArmT>0){if(stun>=ARMBRK||o.ult||(C&&C.brk)){armBreak(g)}else{if(kb>0||(C&&(C.kd||C.kup||C.pull)))armTxt(g,'gold');kb=0;stun=0}}
 if(g.guardT>0||g.bellT>0){kb*=g.bellT>0?0:.15;stun=0}
 g.stun=Math.max(g.stun,stun);if(C&&!parried&&!autoB)applyCC(a,g,C);
 if(g.stealthT>0&&g.hp>0){g.stealthT=0;prTxt(g,'หลุดเร้นกาย','#c7a8ff')}if(o.frz&&stun>0)g.frzT=Math.max(g.frzT,stun);
 g.kx+=Math.cos(ang)*kb;g.ky+=Math.sin(ang)*kb;
 a.qi=Math.min(a.mqi,a.qi+3);gainXp(a,2);
 }
 if(o.slow){g.slowF=g.slowT>0?Math.max(g.slowF,o.slow[0]):o.slow[0];g.slowT=Math.max(g.slowT,o.slow[1]+ngX(a))}
 if(o.dotSet){const ps=C&&C.pois;if(ps){g.poisStack=g.dotT>0&&!g.dotC?Math.min(3,g.poisStack+1):1;if(g.poisStack>1)prTxt(g,'พิษซ้อน x'+g.poisStack,'#b6e36a')}g.dotT=o.dotSet[1]+(o.dotC==='#ffb070'?0:ngX(a));g.dotD=o.dotSet[0]*(ps?1+.4*(g.poisStack-1):1);g.dotBy=a;g.dotC=o.dotC||null}
 if(o.dot)txt(g.x+rand(-8,8),g.y-56,''+v,g.dotC||'#c7f07a',12);
 else if(parried){txt(g.x+rand(-10,10),g.y-60,''+v,'#a8d8ff',13);txt(g.x,g.y-80,'ปัดป้อง!','#bfe9ff',15);
 if(perf){txt(g.x,g.y-102,'ปัดสมบูรณ์!','#ffd34d',17);spark(g.x,g.y-28,'#ffd34d',14,320);if(g.isP||a.isP)sfx('perfect')}
 spark(g.x,g.y-28,'#dff4ff',12,280);spark(g.x,g.y-28,'#8fd3ff',6,180);
 if(a.isP||g.isP){shake(3);hitStop=Math.max(hitStop,.03);sfx('parry')}else sfxAt(g,'parry',.7);
 parryProc(g,a);if(g.parryE<=0)breakGuard(a,g,2,1.2)}
 else{if(autoB&&(g.isP||a.isP||near2P(g))){txt(g.x,g.y-84,'กันอัตโนมัติ','#cfe6ff',12);spark(g.x,g.y-26,'#e6f4ff',6,180)}txt(g.x+rand(-10,10),g.y-60,(crit?'วิกฤต ':'')+v,g.isP?'#ff7a68':crit?'#ffd34d':'#fff',crit?19:15);
 spark(g.x,g.y-22,crit?'#ffd34d':vfxOf(a).pt,crit?12:7,240);
 if(a.isP||g.isP){shake(g.isP?7:4);hitStop=Math.max(hitStop,.04);sfx('hit')}else sfxAt(g,'hit',.6)}
 if(!o.dot&&!g.dead){
 if(g.bellT>0&&o.melee&&!o.refl&&!a.dead&&g.hp>0&&v>0){prTxt(g,'ระฆังสะท้อน','#ffe08a');hurt(g,a,v*.15,0,ang+PI,0,{refl:true})}
 if(a.sc==='fire'&&o.melee&&Math.random()<.15+ta*.03){g.dotT=3;g.dotD=5+ta*1.5;g.dotBy=a;g.dotC='#ffb070';prTxt(g,'ไฟโทสะ','#ff9a5a')}
 if(a.sc==='venom'&&!o.dotSet&&Math.random()<.18+ta*.03){g.dotT=3+ngX(a);g.dotD=4+ta*1.2;g.dotBy=a;g.dotC=null;prTxt(g,'พิษซึมกระดูก','#b6e36a')}
 if(a.sc==='wind'&&stun>0&&g.guardT<=0&&gt>a.prCd2){a.prCd2=gt+3;a.hasteT=Math.max(a.hasteT,2);a.hasteF=Math.max(a.hasteF,.25);a.qi=Math.min(a.mqi,a.qi+4+ta);prTxt(a,'วายุคืนรัง')}
 if(g.sc==='jade'&&g.hp>0&&gt>g.prCd&&Math.random()<.12+tg*.02){g.prCd=gt+6;const h=Math.round(g.mhp*(.05+tg*.01)*hFac(g));g.hp=Math.min(g.mhp,g.hp+h);prTxt(g,'สายธาร +'+h,'#8ff0c8')}
 if(g.sc==='iron'&&g.hp>0&&g.hp<g.mhp*.35&&gt>g.prCd){g.prCd=gt+30;g.guardT=Math.max(g.guardT,2+tg*.4);prTxt(g,'กายศิลาเหล็ก','#f0c27a');fxs.push({k:'ring',x:g.x,y:g.y,life:.6,max:.6,c:'#e8a95b',r:60})}
 if(g.sc==='phoenix'&&o.melee&&g.hp>0&&!a.dead&&gt>g.prCd&&Math.random()<.15+tg*.03){g.prCd=gt+5;prTxt(g,'หงส์สะท้อน');hurt(g,a,v*(.4+tg*.04),260,Math.atan2(a.y-g.y,a.x-g.x),.2,{refl:true})}
 }
 if(g.ai&&(!g.ai.tg||Math.random()<.5))g.ai.tg=a;
 if(g.hp<=0)kill(a,g);
}
function clearFx(f){f.potHealT=0;f.parry=false;f.parryBreakT=f.parryHeldT=f.reflT=0;f.parryE=f.mParryE;f.rage=0;f.spinT=f.dashT=f.atkT=f.castT=f.airT=f.jz=0;f.pend=null;f.med=false;f.stealthT=f.guardT=f.regenT=f.dotT=f.slowT=f.slowF=f.frzT=f.critT=f.amb=0;f.bar=f.barT=f.rageT=f.hasteT=f.hasteF=0;f.qgRun=false;f.vaultT=0;f.yangHits=0;f.grpMed=false;f.airCcT=f.kdT=f.kupKd=f.rootT=f.silT=f.antiHealT=f.antiHealF=f.poisStack=f.bellT=f.drT=f.drF=f.critBufT=f.critBufF=f.critDmgF=f.dmgUpT=f.dmgUpF=0;f.autoBlkCd=.35;f.decoy=null;f.jmp90=f.dsh90=null;f.dIfr90=0/* [Claude 9.0] */}
function kill(a,g){
 g.dead=true;g.hp=0;g.deadT=0;g.deadDir=g.x>=a.x?1:-1;if(nearC(g.x,g.y)){fxs.push({k:'soul',x:g.x,y:g.y-30,life:1.6,max:1.6,c:g.sc?sc(g).rgb:'230,240,255'});dust(g.x,g.y,10,90)}if(a.isP&&a!==g){zoomK=Math.max(zoomK,.05);hitStop=Math.max(hitStop,.08)}g.resp=g.isP?4:7;g.deaths++;g.streak=0;clearFx(g);
 a.kills++;a.streak++;gainXp(a,40+Math.max(0,g.L-a.L)*12);
 drops.push({x:g.x,y:g.y,life:18});
 feed(a.name+' สังหาร '+g.name,a.isP||g.isP);
 if(a.isP){toast('สังหาร '+g.name,a.streak>1?'ต่อเนื่อง '+a.streak+' คน':'');sfx('kill');save()}
 if(g.isP){$('dby').textContent=a.name;sfx('die');save()}
 if(a.sc==='moon'&&!a.dead){const t=tier(a.L);a.stealthT=Math.max(a.stealthT,1.5+t*.2);a.amb=0;a.qi=Math.min(a.mqi,a.qi+20);prTxt(a,'หายเข้าเงา')}
 if(a.ai){if(Math.random()<.6)say(a,pick(TAUNT));a.ai.tg=null}
 spark(g.x,g.y-20,'#ff8a6a',18,300);
}
function respawn(f){
 if(f.isP){f.x=SP.x;f.y=SP.y}else{const s=freeSpot(P&&!P.dead?P:null,650);f.x=s.x;f.y=s.y;if(f.ai){f.ai.tg=null;f.ai.mode='fight';f.ai.wp=null}}
 clearFx(f);f.hp=f.mhp;f.qi=f.mqi;f.qg=f.mQg;f.dead=false;f.shield=2;f.kx=f.ky=0;f.stun=0;f.lastBy=null;
 fxs.push({k:'ring',x:f.x,y:f.y,life:.7,max:.7,c:'#8be7f3',r:70});fxs.push({k:'beam',x:f.x,y:f.y,life:.8,max:.8,c:'139,231,243',r:26});
}
function startSwing(f){
 f._dt6='external';unstealth(f);
 const tg=aimTarget(f,150);if(tg)f.fa=Math.atan2(tg.y-f.y,tg.x-f.x);
 if(gt-f.lastAtk>.8)f.combo=0;f.swing=f.combo;f.combo=(f.combo+1)%3;f.lastAtk=gt;const W=WEP[f.wep];
 f.atkDur=(f.swing===2?.44:.3)/W.spd;f.atkT=f.atkDur;f.swingT=0;f.hitDone=false;f.med=false;
 tryMove(f,Math.cos(f.fa)*8,Math.sin(f.fa)*8);sfxAt(f,'swing');
}
function swingHit(f){
 const W=WEP[f.wep],vf=vfxOf(f),rng=W.rng+(f.swing===2?12:0)+f.sl.atk*2,base=[9,9,15][f.swing]*W.dmg*pw(f,'atk');let hit=false;
 fxs.push({k:'slash',x:f.x,y:f.y,a:f.fa,s:f.swing,st:vf.st,life:.22,max:.22,r:rng,c:vf.rgb});
 if(vf.st==='petal_fan'||vf.st==='frost_palm'||vf.st==='needle_ray'){
  for(let i=0;i<4;i++){const an=f.fa+rand(-.7,.7),sp=rand(60,150);addP(f.x+Math.cos(an)*18,f.y-20+Math.sin(an)*12,Math.cos(an)*sp,Math.sin(an)*sp*.6-10,.35,.35,vf.pt,rand(2.2,3.8),30,true)}
 }
 for(const g of TGT(f)){if(g===f||g.dead)continue;const dx=g.x-f.x,dy=g.y-f.y,d=Math.hypot(dx,dy);if(d<rng+g.r&&angDiff(Math.atan2(dy,dx),f.fa)<1.25){hurt(f,g,base,f.swing===2?260:120,Math.atan2(dy,dx),.16,{melee:true});hit=true}}
 if(!inSafe(f.x,f.y))hitObs(f,f.x,f.y,rng,base,{arcA:f.fa,fire:f.sc==='fire'});
 if(hit&&f.swing===2&&f.sc==='cloud'){const t=tier(f.L),q=6+t*2,r=.5+t*.1;f.qi=Math.min(f.mqi,f.qi+q);for(const k of setK90())f.cd[k]=(f.cd[k]||0)-r;if(f.isP)txt(f.x,f.y-80,'+'+q+' ลมปราณ','#9fe8ff',12)}
}
function spinHit(f,lastTick){const k=f.spinK,R=aoeOf(f,k),S=skOf(f,k);for(const g of capT(TGT(f),f.x,f.y,R,capOf(S.cc),f)){if(g===f||g.dead)continue;const dx=g.x-f.x,dy=g.y-f.y;if(Math.hypot(dx,dy)<R+g.r)hurt(f,g,S.dmg*pw(f,k),lastTick?340:70,Math.atan2(dy,dx),.12,{ult:isUlt90(f,k),cc:lastTick?S.cc:null,s90:S.v90&&!leg90()?S:null})}if(!inSafe(f.x,f.y))hitObs(f,f.x,f.y,R,S.dmg*pw(f,k)*.6,{rockBreak:S.rockBreak,fire:f.sc==='fire'})}
function landSpot(f,tx,ty){const qr=f.qgRun;f.qgRun=false;let r=null;for(let i=0;i<=24&&!r;i++){const t=1-i/24,x=f.x+(tx-f.x)*t,y=f.y+(ty-f.y)*t;if(x>40&&y>40&&x<WW-40&&y<WH-40&&canAt(f,x,y))r={x,y}}f.qgRun=qr;return r||{x:f.x,y:f.y}}
/* ---------- phase 2.1 qinggong ---------- */
const QG={regen:16,regenMed:26,drainW:18,drainL:8,spd:1.28,vCost:32,vCd:2.5,vDist:190};
const onWater=f=>onWaterAt(f.x,f.y);
function nearestLand(f){const tx0=Math.floor(f.x/TILE),ty0=Math.floor(f.y/TILE);
 for(let r=1;r<16;r++){let best=null,bd=1e18;for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){if(Math.max(Math.abs(i),Math.abs(j))!==r)continue;const tx=tx0+i,ty=ty0+j;if(tx<1||ty<1||tx>=MW-1||ty>=MH-1)continue;
 const t=map[ty*MW+tx];if(t===T.WATER||t===T.ROCK)continue;const x=(tx+.5)*TILE,y=(ty+.5)*TILE;if(blocked(x,y,f.r)||(!f.isP&&inSafe(x,y)))continue;const d=(x-f.x)**2+(y-f.y)**2;if(d<bd){bd=d;best={x,y}}}if(best)return best}
 return {x:SP.x,y:SP.y+(f.isP?0:SH)}}
function rescueWater(f){const s=nearestLand(f);if(nearC(f.x,f.y)){fxs.push({k:'ripple',gnd:true,x:f.x,y:f.y,life:.8,max:.8,r:44});splash(f.x,f.y,14)}
 ghosts.push({x:f.x,y:f.y,face:f.face,robe:f.robe,c:'200,245,255',life:.35,max:.35});
 f.x=s.x;f.y=s.y;f.qgRun=false;f.kx=f.ky=0;f.dashT=0;f.dsh90=f.jmp90=null;f.jz=0;/* [Claude 9.0] */f.med=false;f.slowF=Math.max(f.slowT>0?f.slowF:0,.35);f.slowT=Math.max(f.slowT,1.5);
 if(f.isP||nearC(f.x,f.y))txt(f.x,f.y-74,'ลมปราณเบาหมด!','#7fd8f0',14);sfxAt(f,'waterStep');dust(f.x,f.y,8,80)}
function splash(x,y,n){if(!nearC(x,y))return;n=Math.ceil(n*fxQ);for(let i=0;i<n;i++){const a=Math.random()*TAU,v=rand(30,110);addP(x+Math.cos(a)*6,y+Math.sin(a)*3,Math.cos(a)*v*.7,-rand(40,120),rand(.3,.55),.9,Math.random()<.5?'#eafaff':'#9fdcf5',rand(2,3.5),260,false)}}
function startVault(f,dx,dy){const L=Math.hypot(dx,dy);if(L<.01){dx=Math.cos(f.fa);dy=Math.sin(f.fa)}else{dx/=L;dy/=L}
 const s=landSpot(f,f.x+dx*QG.vDist,f.y+dy*QG.vDist);if(Math.hypot(s.x-f.x,s.y-f.y)<24){if(f.isP){txt(f.x,f.y-74,'ไม่มีพื้นที่ลงจอด','#8fe8b8',13);sfx('no')}return false}f.qg-=QG.vCost;f.vaultCd=QG.vCd;f.vaultT=f.vaultD;f.qx0=f.x;f.qy0=f.y;f.qx1=s.x;f.qy1=s.y;f.fa=Math.atan2(dy,dx);
 f.med=false;f.parry=false;f.parryHeldT=0;f.atkT=0;f.ghostT=0;dust(f.x,f.y,8,90);if(nearC(f.x,f.y))fxs.push({k:'dust',gnd:true,x:f.x,y:f.y,life:.4,max:.4,r:30});sfxAt(f,'vault')}
function stepQg(f,dt,I){
 if(!leg90())return stepQg90(f,dt,I);/* [Claude 9.0] new qinggong; ST_LEGACY keeps the code below */
 if(f.vaultCd>0)f.vaultCd-=dt;
 if(f.vaultT>0){f.vaultT-=dt;const p=clamp(1-f.vaultT/f.vaultD,0,1),e=p<.5?2*p*p:1-2*(1-p)*(1-p);f.x=f.qx0+(f.qx1-f.qx0)*e;f.y=f.qy0+(f.qy1-f.qy0)*e;f.jz=Math.sin(p*PI)*72;
 f.ghostT-=dt;if(f.ghostT<=0){f.ghostT=.05;ghosts.push({x:f.x,y:f.y-f.jz,face:f.face,robe:f.robe,c:vfxOf(f).rgb,life:.28,max:.28})}
 if(f.vaultT<=0){f.vaultT=0;f.jz=0;f.x=f.qx1;f.y=f.qy1;f.landT=.28;dust(f.x,f.y,10,100);if(nearC(f.x,f.y))fxs.push({k:'dust',gnd:true,x:f.x,y:f.y,life:.45,max:.45,r:34})}
 return}
 const w=onWater(f),mv=Math.hypot(f.vx||0,f.vy||0)>25,want=!!I.qg&&f.stun<=0&&!I.parry&&f.airT<=0&&f.dashT<=0&&f.kdT<=0&&f.airCcT<=0&&f.rootT<=0&&f.bellT<=0;
 if(want&&!f.qgRun&&f.qg>5)f.qgRun=true;else if(!want&&f.qgRun&&!w)f.qgRun=false;
 if(f.qgRun){f.med=false;if(w||mv)f.qg=Math.max(0,f.qg-(w?QG.drainW:QG.drainL)*dt);if(f.qg<=0&&!w)f.qgRun=false}
 else f.qg=Math.min(f.mQg,f.qg+(f.med?QG.regenMed:QG.regen)*dt);
 if(!f.med)f.grpMed=false;
 if(w&&f.airT<=0&&!(f.qgRun&&f.qg>0)){rescueWater(f);return}
 if(f.qgRun&&mv&&near2P(f)){f.wStepT-=dt;if(f.wStepT<=0){
 if(w){f.wStepT=.24;if(nearC(f.x,f.y)){fxs.push({k:'ripple',gnd:true,x:f.x,y:f.y+2,life:.7,max:.7,r:30});splash(f.x,f.y,4)}sfxAt(f,'waterStep',.8)}
 else{f.wStepT=.16;dust(f.x,f.y,3,40);ghosts.push({x:f.x,y:f.y,face:f.face,robe:f.robe,c:'150,240,195',life:.2,max:.2})}}}
 if(I.vault){const ok=f.vaultCd<=0&&f.qg>=QG.vCost&&f.stun<=0&&f.airT<=0&&f.dashT<=0&&!f.pend&&f.atkT<=0&&f.castT<=0&&f.spinT<=0&&f.kdT<=0&&f.airCcT<=0&&f.rootT<=0&&f.bellT<=0;
 if(ok){const dx=I.vdx!=null?I.vdx:I.mx,dy=I.vdy!=null?I.vdy:I.my;startVault(f,dx,dy);if(f.isP)vaultQ=0}
 else if(f.isP&&(f.vaultCd>0||f.qg<QG.vCost)){vaultQ=0;txt(f.x,f.y-74,f.qg<QG.vCost?'ตัวเบาไม่พอ':'เหินเวหายังไม่พร้อม','#8fe8b8',13);sfx('no')}}
}
/* ---------- [Claude 9.0] phase 2: qinggong 3 moves x 3 tiers (V90_DESIGN.QINGGONG) ----------
   run (Shift held), jump (Space; hold = higher and farther, release = come down), dash (V / double-tap a move key / Ctrl in fullscreen; tap ~min, hold to max, release brakes).
   One shared bar (f.qg): regen waits 1.2 s after any use, 20/s out of combat, 6/s in combat, 32/s meditating; under 10 = exhausted until 20;
   dash or moving jump within 3 s of the last one costs +25% per step (max +50%). Hit by a projectile or a lock-on skill in the air = fall, knocked down 0.6 s.
   Only when !ST_LEGACY: stepQg() hands over to stepQg90() at its first line, so ST_LEGACY keeps every old rule. Bots keep the old vault to get unstuck. */
const QG90=V90_DESIGN.QINGGONG,QGUKEY90='yuttapop-qg90-v1',QGM90={run:'วิ่งตัวเบา',jump:'กระโดด',dash:'แดชตัวเบา'},QGT90=['','ขั้นต้น','ขั้นกลาง','ขั้นสูง'];
var QGU90={run:1,jump:1,dash:1,got:{}};
function qgu90Load(){QGU90={run:1,jump:1,dash:1,got:{}};try{const o=JSON.parse(localStorage.getItem(QGUKEY90)||'null');if(o&&typeof o==='object'){
 for(const m in QGM90){const t=Math.floor(+o[m]);QGU90[m]=t>=1&&t<=3?t:1}if(o.got&&typeof o.got==='object')for(const s in o.got)if(o.got[s]&&typeof s==='string'&&s.length<40)QGU90.got[s]=1}}catch(e){}}
function qgu90Save(){try{localStorage.setItem(QGUKEY90,JSON.stringify({v:1,run:QGU90.run,jump:QGU90.jump,dash:QGU90.dash,got:QGU90.got}))}catch(e){}}
qgu90Load();
/* raise every move whose manual was earned and whose lower tier is owned (a tier-3 manual found early waits until tier 2 is owned) */
function qgGrant90(){const out=[];for(let pass=0;pass<3;pass++){let ch=false;for(const id in QG90.unlocks){const u=QG90.unlocks[id];
 if(QGU90[u.kind]>=u.tier||QGU90[u.kind]<u.reqTier||!u.sources.some(s=>QGU90.got[s]))continue;QGU90[u.kind]=u.tier;out.push(u);ch=true}if(!ch)break}return out}
function qgSrcOk90(src){for(const id in QG90.unlocks)if(QG90.unlocks[id].sources.indexOf(src)>=0)return true;return false}
function qgUnlock90(src){if(leg90()||!src||QGU90.got[src]||!qgSrcOk90(src))return null;QGU90.got[src]=1;const g=qgGrant90();qgu90Save();
 try{if(g.length){for(const u of g){const c=QG90[u.kind][u.tier];toast('คัมภีร์วิชาตัวเบา',QGM90[u.kind]+' '+QGT90[u.tier]+' · '+c.name);if(typeof feed==='function')feed('ได้รับคัมภีร์ '+c.name,true)}if(typeof sfx==='function')sfx('perfect')}
  else toast('คัมภีร์วิชาตัวเบา','เก็บคัมภีร์ขั้นสูงไว้แล้ว จะใช้ได้เมื่อฝึกขั้นกลางของท่านั้นก่อน')}catch(e){}
 return g}
/* checks that need no hook: tower floors, milestone path, guild war wins (5 wins = war_mastery, Claude's pick; the data left the count open) */
function qgCheck90(){if(leg90())return;
 try{const b=typeof S6==='object'&&S6&&S6.tw?S6.tw.best|0:0;for(const n of [5,10,12,15])if(b>=n)qgUnlock90('tower_floor_'+n)}catch(e){}
 try{if(typeof UI86==='object'&&UI86&&UI86.getMilestones){const m=UI86.getMilestones();if(m&&(m.done|0)>=4)qgUnlock90('milestone_4')}}catch(e){}
 try{if(typeof PK84==='object'&&PK84&&PK84.state&&(PK84.state.warWins|0)>=5)qgUnlock90('war_mastery')}catch(e){}}
const QGHONOR90=150;
function qgHonor90(){if(leg90()||QGU90.got.honor_exch_2)return false;if(typeof S6!=='object'||!S6||(S6.honor|0)<QGHONOR90){try{toast('แลกคัมภีร์ไม่ได้','ต้องมีเกียรติยศ '+QGHONOR90)}catch(e){}return false}
 S6.honor-=QGHONOR90;try{s6Save()}catch(e){}qgUnlock90('honor_exch_2');return true}
function qgTier90(f,m){if(f.isP)return QGU90[m]||1;return f.rank==='master'||f.legend||f.wb?3:1}
function qgCfg90(f,m){return QG90[m][qgTier90(f,m)]}
function qgSpd90(f){return leg90()?QG.spd:qgCfg90(f,'run').spdMul}
function qgInCombat90(f){return gt-(f.lastCombat==null?-99:f.lastCombat)<QG90.combatWindow||gt-(f.lastHurt==null?-99:f.lastHurt)<QG90.combatWindow}
function qgSpend90(f,c){f.qg=Math.max(0,f.qg-c);f.qgUse90=gt;if(f.qg<QG90.exhaustAt)f.qgEx90=true}
function qgChainN90(f){return gt-(f.qgChT90==null?-99:f.qgChT90)<QG90.chainWindow?(f.qgChN90|0):0}
function qgChainAdd90(f,n){f.qgChN90=n+1;f.qgChT90=gt}
function qgNo90(f,s){if(!f.isP)return;if(gt-(f._qgMsg90||-9)<.6)return;f._qgMsg90=gt;txt(f.x,f.y-74,s,'#8fe8b8',13);sfx('no')}
function qgFree90(f){return f.stun<=0&&f.kdT<=0&&f.airCcT<=0&&f.rootT<=0&&f.bellT<=0&&f.airT<=0&&f.dashT<=0&&f.vaultT<=0&&!f.jmp90&&!f.pend&&f.atkT<=0&&f.castT<=0&&f.spinT<=0&&!f.dead}
/* ---- jump: gravity model. Held: peak maxH, airtime airDur, distance maxDist. Let go: heavier gravity (tap peak minH), the rest of the way is set so the total is
   lerp(minDist,maxDist,q) by how long the jump lasted. Tier 2-3 can jump once more in the air. Tier 3 moving jumps pass over trees and rocks (lands on the nearest clear spot). */
function tryJump90(f,I){const J=qgCfg90(f,'jump');
 if(!qgFree90(f))return false;
 const ml=Math.hypot(I.mx||0,I.my||0),dir=ml>.2;
 if(f.jCd90>0){qgNo90(f,'กระโดดยังไม่พร้อม');return false}
 if(dir&&f.qgEx90){qgNo90(f,'เหนื่อยล้า รอตัวเบาถึง '+QG90.exhaustRecover);return false}
 const n=dir?qgChainN90(f):0,cost=dir?V90_DESIGN.qgEffectiveCost(J.dirMinCost,n):J.standCost;
 if(f.qg<cost){qgNo90(f,'ตัวเบาไม่พอ');return false}
 qgSpend90(f,cost);if(dir)qgChainAdd90(f,n);
 const v0=4*J.maxH/J.airDur;
 f.jmp90={t:0,z:0,vz:v0,gH:8*J.maxH/(J.airDur*J.airDur),gT:v0*v0/(2*J.minH),held:true,auto:!!I.jumpAuto,dir,dx:dir?I.mx/ml:0,dy:dir?I.my/ml:0,v:dir?J.maxDist/J.airDur:0,trav:0,cap:J.maxDist,air:J.airJumps|0,air2:false,cfg:J,x0:f.x,y0:f.y,cross:dir&&!!J.crossObstacle,chainF:dir?cost/J.dirMinCost:1};
 if(dir)f.fa=Math.atan2(f.jmp90.dy,f.jmp90.dx);
 f.qgRun=false;f.med=false;f.parry=false;f.parryHeldT=0;f.jCd90=J.cd;f.ghostT=0;dust(f.x,f.y,6,80);sfxAt(f,'vault');return true}
function stepJump90(f,dt,I){const j=f.jmp90,J=j.cfg;j.t+=dt;
 if(I.jump&&j.air>0&&!j.held&&j.t>.08){const ml=Math.hypot(I.mx||0,I.my||0),n=qgChainN90(f),cost=V90_DESIGN.qgEffectiveCost(J.standCost,n);
  if(f.qgEx90)qgNo90(f,'เหนื่อยล้า');else if(f.qg<cost)qgNo90(f,'ตัวเบาไม่พอ');
  else{qgSpend90(f,cost);qgChainAdd90(f,n);j.air--;j.air2=true;j.held=true;j.vz=Math.max(j.vz,0)+3*J.maxH/J.airDur;if(ml>.2){j.dir=true;j.dx=I.mx/ml;j.dy=I.my/ml;f.fa=Math.atan2(j.dy,j.dx)}if(j.dir)j.v=J.maxDist/J.airDur;
   if(nearC(f.x,f.y))fxs.push({k:'ring',x:f.x,y:f.y-j.z,life:.3,max:.3,c:'#bff3dc',r:26});sfxAt(f,'vault')}}
 const hold=j.auto?j.t<J.airDur*.5:!!I.jumpHeld;
 if(j.held&&!hold){j.held=false;
  if(!j.air2&&j.dir){const g=j.gT,tr=(j.vz+Math.sqrt(Math.max(0,j.vz*j.vz+2*g*j.z)))/g,q=clamp((j.t-.04)/Math.max(.05,J.airDur*.5-.04),0,1);/* held to the top of the arc = full distance */
   j.q=q;j.cap=J.minDist+(J.maxDist-J.minDist)*q;j.v=Math.max(0,j.cap-j.trav)/Math.max(.04,tr)}}
 const g=j.held?j.gH:j.gT;j.z+=j.vz*dt-.5*g*dt*dt;j.vz-=g*dt;
 if(j.dir&&j.v>0){let st=Math.min(j.v*dt,Math.max(0,(j.air2?J.maxDist*2:j.held?J.maxDist:j.cap)-j.trav));if(j.cross){f.x=clamp(f.x+j.dx*st,40,WW-40);f.y=clamp(f.y+j.dy*st,40,WH-40)}else{const x0=f.x,y0=f.y;tryMove(f,j.dx*st,j.dy*st);st=Math.hypot(f.x-x0,f.y-y0)}j.trav+=st}
 f.jz=Math.max(0,j.z);f.ghostT-=dt;if(f.ghostT<=0&&near2P(f)){f.ghostT=.06;ghosts.push({x:f.x,y:f.y-f.jz,face:f.face,robe:f.robe,c:vfxOf(f).rgb,life:.25,max:.25})}
 if(j.z<=0&&j.t>.05)land90(f)}
function land90(f){const j=f.jmp90,J=j.cfg;f.jmp90=null;f.jz=0;
 if(j.cross&&!canAt(f,f.x,f.y)){const x=f.x,y=f.y;f.x=j.x0;f.y=j.y0;const s=landSpot(f,x,y);f.x=s.x;f.y=s.y}
 if(j.dir){const q=clamp((j.trav-J.minDist)/Math.max(1,J.maxDist-J.minDist),0,1);if(q>0)qgSpend90(f,(J.dirMaxCost-J.dirMinCost)*q*j.chainF)}
 f.landT=.22;dust(f.x,f.y,8,90);if(nearC(f.x,f.y))fxs.push({k:'dust',gnd:true,x:f.x,y:f.y,life:.4,max:.4,r:30})}
/* hit in the air by a projectile or a lock-on skill */
function jumpFall90(f){f.jmp90=null;f.jz=0;f.qgRun=false;f.kdT=f.kdD=QG90.airSnipeKd;f.atkT=f.castT=f.spinT=0;f.pend=null;prTxt(f,'ร่วง!','#ffcf8a');dust(f.x,f.y,8,90)}
/* ---- dash: rides the normal dashT movement with its own speed; dodge only for the first iframe seconds; tap goes minDist, hold goes up to maxDist,
   letting go after minDist stops at once; extra cost by the distance really moved */
function tryDash90(f,I){const D=qgCfg90(f,'dash');
 if(!qgFree90(f))return false;
 if(f.dCd90>0){qgNo90(f,'แดชยังไม่พร้อม');return false}
 if(f.qgEx90){qgNo90(f,'เหนื่อยล้า รอตัวเบาถึง '+QG90.exhaustRecover);return false}
 const n=qgChainN90(f),cost=V90_DESIGN.qgEffectiveCost(D.minCost,n);
 if(f.qg<cost){qgNo90(f,'ตัวเบาไม่พอ');return false}
 let dx=I.ddx,dy=I.ddy;if(!(dx||dy)){dx=I.mx;dy=I.my}if(!(Math.hypot(dx||0,dy||0)>.15)){dx=Math.cos(f.fa);dy=Math.sin(f.fa)}const L=Math.hypot(dx,dy)||1;
 qgSpend90(f,cost);qgChainAdd90(f,n);
 f.dsh90={trav:0,held:true,auto:!!I.dshAuto||!f.isP,cfg:D,chainF:cost/D.minCost};
 f.ddx=dx/L;f.ddy=dy/L;f.dashSp=D.speed;f.dashT=D.maxDist/D.speed+.1;f.dhit=null;f.dIfr90=D.iframe;f.dCd90=D.cd;f.fa=Math.atan2(f.ddy,f.ddx);
 f.qgRun=false;f.med=false;f.parry=false;f.parryHeldT=0;f.ghostT=0;dust(f.x,f.y,6,80);sfxAt(f,'dash');return true}
function dash90Tick(f,dt,I){const d=f.dsh90,D=d.cfg;if(!d.auto&&!I.dshHeld)d.held=false;
 const want=d.held?D.maxDist:D.minDist;if(d.trav>=want-.5){dashEnd90(f);return}
 const st=Math.min(f.dashSp*dt,want-d.trav),x0=f.x,y0=f.y;tryMove(f,f.ddx*st,f.ddy*st);const mv=Math.hypot(f.x-x0,f.y-y0);d.trav+=mv;f.dashT-=dt;
 f.ghostT-=dt;if(f.ghostT<=0&&near2P(f)){f.ghostT=.035;ghosts.push({x:f.x,y:f.y,face:f.face,robe:f.robe,c:vfxOf(f).rgb,life:.26,max:.26})}
 if(mv<st*.3||f.dashT<=0||d.trav>=want-.5)dashEnd90(f)}
function dashEnd90(f){const d=f.dsh90;if(!d)return;const D=d.cfg;f.dsh90=null;f.dashT=0;f.dIfr90=0;
 const q=clamp((d.trav-D.minDist)/Math.max(1,D.maxDist-D.minDist),0,1);if(q>0)qgSpend90(f,(D.maxCost-D.minCost)*q*d.chainF);f.lastDsh90=d.trav}
function stepQg90(f,dt,I){
 if(f.vaultCd>0)f.vaultCd-=dt;if(f.jCd90>0)f.jCd90-=dt;if(f.dCd90>0)f.dCd90-=dt;if(f.dIfr90>0)f.dIfr90-=dt;
 if(f.isP&&gt-(qgCheck90.t==null?-9:qgCheck90.t)>1){qgCheck90.t=gt;qgCheck90()}
 if(f.vaultT>0){f.vaultT-=dt;const p=clamp(1-f.vaultT/f.vaultD,0,1),e=p<.5?2*p*p:1-2*(1-p)*(1-p);f.x=f.qx0+(f.qx1-f.qx0)*e;f.y=f.qy0+(f.qy1-f.qy0)*e;f.jz=Math.sin(p*PI)*72;
  f.ghostT-=dt;if(f.ghostT<=0){f.ghostT=.05;ghosts.push({x:f.x,y:f.y-f.jz,face:f.face,robe:f.robe,c:vfxOf(f).rgb,life:.28,max:.28})}
  if(f.vaultT<=0){f.vaultT=0;f.jz=0;f.x=f.qx1;f.y=f.qy1;f.landT=.28;dust(f.x,f.y,10,100)}
  return}
 if(f.jmp90){stepJump90(f,dt,I);return}
 if(f.qgEx90&&f.qg>=QG90.exhaustRecover)f.qgEx90=false;
 const w=onWater(f),mv=Math.hypot(f.vx||0,f.vy||0)>25,want=!!I.qg&&f.stun<=0&&!I.parry&&f.airT<=0&&f.dashT<=0&&f.kdT<=0&&f.airCcT<=0&&f.rootT<=0&&f.bellT<=0,R=qgCfg90(f,'run');
 if(want&&!f.qgRun&&!f.qgEx90&&f.qg>5)f.qgRun=true;else if(!want&&f.qgRun&&!w)f.qgRun=false;
 if(f.qgRun){f.med=false;if(w||mv){f.qg=Math.max(0,f.qg-(w?R.drainWater:R.drainLand)*dt);f.qgUse90=gt;if(f.qg<QG90.exhaustAt)f.qgEx90=true}if((f.qg<=0||f.qgEx90)&&!w)f.qgRun=false}
 else if(!f.dsh90&&gt-(f.qgUse90==null?-99:f.qgUse90)>=QG90.regenDelay)f.qg=Math.min(f.mQg,f.qg+V90_DESIGN.qgRegenRate(qgInCombat90(f),!!f.med)*dt);
 if(!f.med)f.grpMed=false;
 if(w&&f.airT<=0&&!f.dsh90&&!(f.qgRun&&f.qg>0)){rescueWater(f);return}
 if(f.qgRun&&mv&&near2P(f)){f.wStepT-=dt;if(f.wStepT<=0){
  if(w){f.wStepT=.24;if(nearC(f.x,f.y)){fxs.push({k:'ripple',gnd:true,x:f.x,y:f.y+2,life:.7,max:.7,r:30});splash(f.x,f.y,4)}sfxAt(f,'waterStep',.8)}
  else{f.wStepT=.16;dust(f.x,f.y,3,40);ghosts.push({x:f.x,y:f.y,face:f.face,robe:f.robe,c:'150,240,195',life:.2,max:.2})}}}
 if(I.vault&&!f.isP){const ok=f.vaultCd<=0&&f.qg>=QG.vCost&&qgFree90(f);if(ok)startVault(f,I.vdx!=null?I.vdx:I.mx,I.vdy!=null?I.vdy:I.my)}
 if(I.jump&&!f.jmp90){if(tryJump90(f,I)||!f.isP||f.jCd90>0||f.qg<QG90.jump[1].standCost)jumpQ90=f.isP?0:jumpQ90}
 if(I.dsh&&!f.dsh90&&!f.jmp90){if(tryDash90(f,I)||!f.isP||f.dCd90>0||f.qgEx90)dshQ90=f.isP?0:dshQ90}
}
/* ---------- [Claude 9.0] phase 3: Gemini 5-slot skills ----------
   Buffs scale from the caster's stats once per cast (V90_DESIGN.scaleBuff with lv 1, the game's own +lv rule still adds on top).
   CC, slow, DoT, anti-heal and armour shred scale when the hit lands (V90_DESIGN.scaleDebuff: caster SPI/NEI/STR up, target CON+SPI tenacity down).
   Only skills copied from Gemini's data (S.v90) and only when !ST_LEGACY. */
const BF90=['dur','amt','heal','dmgUp','crit','critDmg'];
function bScale90(f,B){if(!B)return B;const b=V90_DESIGN.scaleBuff(f,Object.assign({},B,{scaleStat:B.bStat||B.scaleStat}),1),o=Object.assign({},B);
 for(const x of BF90)if(b[x]!=null&&(B[x]!=null||(x==='amt'&&(B.kind==='haste'||B.kind==='hasteAoe'))))o[x]=b[x];return o}
function sk90Cast(f,S){const o=(S.t==='buff'||S.kind)?bScale90(f,S):Object.assign({},S);if(S.also)o.also=bScale90(f,S.also);return o}
function sk90Hit(a,g,stun,o){const D=V90_DESIGN,S=o.s90,n=Object.assign({},o);let mul=1;
 const d=D.scaleDebuff(a,g,{stun,slow:o.slow,dot:o.dotSet,dotStat:S.dotStat});
 if(stun>0)stun=d.stun;if(o.slow&&d.slow)n.slow=d.slow;if(o.dotSet&&d.dot)n.dotSet=d.dot;
 let C=o.cc?Object.assign({},o.cc):null;
 if(S.rootIfSlow&&g.slowT>0){C=C||{};C.root=Math.max(C.root||0,S.rootIfSlow)}
 if(C){const c=D.scaleDebuff(a,g,C);n.cc=Object.assign(C,c)}
 if(S.burnDetonate&&g.dotT>0&&g.dotC==='#ffb070'){mul=S.burnDetonate;g.dotT=0;prTxt(g,'ระเบิดเพลิง!','#ffb070')}
 if(S.interruptQi&&!g.dummy){g.qi=Math.max(0,(g.qi||0)-S.interruptQi);if(g.castT>0||g.pend){g.castT=0;g.pend=null;prTxt(g,'ขัดจังหวะ','#bfe9ff')}}
 return [stun,n,mul]}
function cleanse90(g){if(g.rootT>0){g.rootT=0;return 'ล้างการตรึง'}if(g.silT>0){g.silT=0;return 'ล้างใบ้'}if(g.slowT>0){g.slowT=0;g.slowF=0;return 'ล้างความช้า'}
 if(g.dotT>0){g.dotT=0;g.poisStack=0;return 'ล้างพิษ'}if(g.antiHealT>0){g.antiHealT=0;g.antiHealF=0;return 'ล้างตัดฮีล'}if(g.shred90T>0){g.shred90T=0;return 'ล้างเกราะแตก'}return null}
function sk90After(f,S,k,dx,dy,lockTg,lv){
 if(S.hpSelfCost){f.hp=Math.max(1,f.hp-Math.round(f.mhp*S.hpSelfCost));prTxt(f,'เผาโลหิต','#ff8a8a')}
 if(S.cleanse){const t=cleanse90(f);if(t)prTxt(f,t,'#b8ffe0')}
 if(S.parryRestore){f.parryE=Math.min(f.mParryE||100,(f.parryE||0)+S.parryRestore)}
 if(S.chillReflect&&S.dur){f.chill90T=S.dur+.3*(lv-1);f.chill90=S.chillReflect}
 if(S.reflectProj){f.refl90T=S.reflectProj}
 if(S.cdReduce12&&f.cd){for(const x of ['s1','s2'])if(f.cd[x]>0)f.cd[x]=Math.max(0,f.cd[x]-S.cdReduce12)}
 if(S.backstep&&!f.rootT&&!(f.bellT>0)){tryMove(f,-dx*S.backstep,-dy*S.backstep);dust(f.x,f.y,5,60)}
 if(S.dashThrough&&!(f.rootT>0)){f.dashSp=820;f.dashT=Math.min(.32,(S.rng||220)/820);f.ddx=dx;f.ddy=dy;f.dhit=null}
 if(S.behindTarget&&lockTg&&f.pend&&f.pend.tg===lockTg){f.pend.x=lockTg.x+dx*(lockTg.r+18);f.pend.y=lockTg.y+dy*(lockTg.r+18)}
 if(S.multiHit>1&&lockTg&&typeof LGQ!=='undefined')for(let i=1;i<S.multiHit;i++)LGQ.push({t:.22+.16*i,f,fn(o){const tg=lockTg;if(tg.dead||Math.hypot(tg.x-o.x,tg.y-o.y)>(S.r||50)+90)return;const an=Math.atan2(tg.y-o.y,tg.x-o.x);
  hurt(o,tg,S.dmg*pw(o,k)*.4,60,an,.1,{melee:true,s90:S,cc:S.cc,ult:isUlt90(o,k)})}});
 if(S.teamCleanse||S.aoeSlow){const R=S.r||170;for(const g of fighters){if(g.dead||Math.hypot(g.x-f.x,g.y-f.y)>R)continue;
  if(S.teamCleanse&&(g===f||isAlly(f,g)))cleanse90(g);
  else if(S.aoeSlow&&g!==f&&!isAlly(f,g)&&!inSafe(g.x,g.y)&&(f.isP||hostile(f,g))){const d=V90_DESIGN.scaleDebuff(f,g,{slow:S.aoeSlow});g.slowF=Math.max(g.slowT>0?g.slowF:0,d.slow[0]);g.slowT=Math.max(g.slowT,d.slow[1])}}}}
/* ---------- yang burst + group meditation ---------- */
function yangCount(f){if(!f||f.dummy||f.dead||f.hp<=0||ngOf(f)!=='yang')return;f.yangHits=Math.min(4,f.yangHits+1);if(f.yangHits>=4&&gt>=f.yangCd){f.yangHits=0;f.yangCd=gt+6;yangBurst(f)}}
function yangBurst(f){const R=95,dmg=10*pw(f,'atk');
 if(nearC(f.x,f.y)){fxs.push({k:'ring',x:f.x,y:f.y,life:.55,max:.55,c:'#ff9e55',r:R});fxs.push({k:'aura',x:f.x,y:f.y,life:.6,max:.6,c:'255,158,85'});spark(f.x,f.y-22,'#ffc28a',14,260)}
 prTxt(f,'คลื่นปราณหยาง!','#ff9e55');sfxAt(f,'wave');
 for(const g of capT(TGT(f),f.x,f.y,R,CAPA,f)){if(g===f||g.dead)continue;const dx=g.x-f.x,dy=g.y-f.y;if(Math.hypot(dx,dy)<R+g.r)hurt(f,g,dmg,260,Math.atan2(dy,dx),.15,{yang:true})}}
function grpNear(f){const R=180;f.grpTo=null;
 if(QIP&&Math.hypot(QIP.x-f.x,QIP.y-f.y)<R){f.grpTo={x:QIP.x,y:QIP.y+24};return true}
 for(const d of DUM)if(Math.hypot(d.x-f.x,d.y-f.y)<R){f.grpTo={x:d.x,y:d.y};return true}
 for(const g of fighters)if(g!==f&&!g.dead&&Math.hypot(g.x-f.x,g.y-f.y)<R){f.grpTo={x:g.x,y:g.y};return true}
 return false}
const AURC={guard:'232,169,91',stealth:'160,140,220',barrier:'207,246,255',rage:'255,106,58',regen:'127,224,192'};
const PCOL={wave:'#aef4ff',earth:'#c9a26a',needle:'#d7c2ff',water:'#9fe0ff',fire:'#ffb070',pink:'#ffb3d9',venom:'#b6e36a',wind:'#f4e7a0',moon:'#d6c2ff',gold:'#ffe08a',sky:'#c8f6ff'};
const CRAT={rock:1,palm:1,palmv:1,fire:1,gold:1,earth:1};
const BOOMC={palm:'#ffd77a',ice:'#bdf3ff',rock:'#e3b071',moon:'#d6c2ff',fire:'#ff9a5a',pink:'#ffb3d9',venom:'#a8e070',palmv:'#a8e070',wind:'#f0e08a',sky:'#bff3ff'};
function boom(s){
 const C=s.cc;for(const g of capT(TGT(s.own),s.x,s.y,s.r+(s.only?24:0),capOf(C),s.own)){if(g===s.own||g.dead||(s.only&&g!==s.only))continue;const dx=g.x-s.x,dy=g.y-s.y;if(Math.hypot(dx,dy)<s.r+g.r+(s.only?24:0)){const vac=!!(C&&C.vac&&!g.dummy&&g.bellT<=0&&g.guardT<=0&&!inSafe(g.x,g.y));hurt(s.own,g,s.dmg,vac?0:s.fx==='ice'?50:200,Math.atan2(dy,dx),s.stun||0,{dt6:s.dt6,frz:s.fx==='ice',exec:s.exec,slow:s.slow,dotSet:s.dot,dotC:s.fx==='fire'?'#ffb070':null,ult:s.ult,cc:C,lock90:!!s.only,s90:s.s90/* [Claude 9.0] */});if(vac&&!g.dead&&g.dashT<=0){g.kx-=dx*7;g.ky-=dy*7}}}
 if(s.own&&!s.own.dummy&&!inSafe(s.x,s.y))hitObs(s.own,s.x,s.y,s.r,s.dmg*.8,{rockBreak:s.rb,fire:s.own.sc==='fire'});
 if(C&&C.vac&&nearC(s.x,s.y))fxs.push({k:'ring',x:s.x,y:s.y,life:.5,max:.5,c:'#cfefff',r:s.r*1.2});
 const c=BOOMC[s.fx]||'#ffd77a';fxs.push({k:'shock',x:s.x,y:s.y,life:.5,max:.5,r:s.r*1.3,c});
 const pc=s.fx==='ice'?['#e8fbff','#9fe3ff']:s.fx==='moon'?['#e7dcff','#a68be6']:PRGB[s.fx]?['rgb('+PRGB[s.fx][0]+')','rgb('+PRGB[s.fx][1]+')']:s.fx==='palmv'?['#e0ffc0','#8fd060']:['#d9c08a','#fff0b8'];
 const nb=Math.ceil(22*fxQ);for(let j=0;j<nb;j++){const a=Math.random()*TAU,v=rand(60,220);addP(s.x+Math.cos(a)*s.r*.4,s.y+Math.sin(a)*s.r*.25,Math.cos(a)*v,Math.sin(a)*v*.6-60,rand(.4,.8),.8,pc[j%2],rand(2,4),240,j%3===0)}
 if(nearC(s.x,s.y)){fxs.push({k:'dust',gnd:true,x:s.x,y:s.y,life:.5,max:.5,r:s.r*1.2});if(CRAT[s.fx]||!BOOMC[s.fx])fxs.push({k:'crater',gnd:true,x:s.x,y:s.y,life:1.4,max:1.4,r:s.r,s:Math.random()*TAU})}
 const d=Math.hypot(s.x-camX,s.y-camY);if(d<600)shake((s.fx==='moon'?5:9)*(1-d/600));sfxAt(s.own,s.fx==='moon'?'wave':'slam');
}
function feintHit(a,g,S,dmg){
 const ang=Math.atan2(g.y-a.y,g.x-a.x);
 if(g.dummy){if(g.parry&&g.parryBreakT<=0){breakGuard(a,g,2.5,1.4);g.hitT=.12}hurtDummy(a,g,dmg,ang,{feint:true});return}
 if(g.dead||g===a||inSafe(g.x,g.y)||inSafe(a.x,a.y)||g.shield>0||(g.dashT>0&&!(g.dsh90&&!(g.dIfr90>0)))||g.airT>0||g.vaultT>0||g.jmp90){hurt(a,g,dmg,40,ang,0,{feint:true});return}/* [Claude 9.0] */
 if(g.parry&&g.parryBreakT<=0){
 breakGuard(a,g,2.5,1.4);hurt(a,g,dmg,60,ang,0,{feint:true});if(g.dead)return;g.stun=Math.max(g.stun,1.4);const t=tier(a.L||1);
 switch(S.brk){
 case 'pull':g.kx-=Math.cos(ang)*300;g.ky-=Math.sin(ang)*300;break;
 case 'knock':g.kx+=Math.cos(ang)*760;g.ky+=Math.sin(ang)*760;break;
 case 'poison':g.dotT=3+ngX(a);g.dotD=6+t*1.2;g.dotBy=a;g.dotC='#b6e36a';break;
 case 'slow':g.slowF=Math.max(g.slowT>0?g.slowF:0,.45);g.slowT=Math.max(g.slowT,2+ngX(a));break;
 case 'burn':g.dotT=3;g.dotD=6+t*1.5;g.dotBy=a;g.dotC='#ffb070';break;
 case 'daze':g.stun+=.5;break;
 case 'gust':g.kx+=Math.cos(ang)*520;g.ky+=Math.sin(ang)*520;a.hasteT=Math.max(a.hasteT,2);a.hasteF=Math.max(a.hasteF,.3);break;
 case 'dispel1':if(g.barT>0){g.barT=0;g.bar=0}else if(g.dmgUpT>0)g.dmgUpT=0;else if(g.hasteT>0)g.hasteT=0;else if(g.critBufT>0)g.critBufT=0;else if(g.drT>0)g.drT=0;prTxt(g,'สลายบัฟ','#fff4c0');break;/* [Claude 9.0] legend feints */
 case 'antiheal':g.antiHealT=Math.max(g.antiHealT,4);g.antiHealF=Math.max(g.antiHealF,.5);prTxt(g,'ตัดฮีล','#ff9a9a');break;
 case 'sil':g.silT=Math.max(g.silT,1.2);prTxt(g,'ใบ้สกิล','#e7c6ff');break;
 case 'venom':g.dotT=4+ngX(a);g.dotD=7+t*1.5;g.dotBy=a;g.dotC=null;g.qi=Math.max(0,g.qi-15);break;
 }
 }else hurt(a,g,dmg,40,ang,0,{feint:true});
}
function doCast(f,c,I){
 if(!leg90()&&c&&c.k==='dash'&&f&&!f.lfPlay&&!f.lfSet){tryDash90(f,{ddx:c.dx,ddy:c.dy,mx:I&&I.mx,my:I&&I.my,dshAuto:!f.isP});return}/* [Claude 9.0] school dash K is gone: dash = qinggong dash */
 if(c&&c.k==='ult'&&!skOf(f,'ult'))return;/* [Claude 9.0] sets without an ult (Luofeng forms, legacy) */
 const k=c.k,S=skOf(f,k),vf=vfxOf(f);const np6=projs.length,ns6=slams.length,cd06=f.cd?f.cd[k]:0;try{doCastIn6(f,c,I,k,S,vf)}finally{if(projs.length>np6||slams.length>ns6){const D=dtOf6(f,k),t=D?D.t:'external';f._dt6=t;for(let i=np6;i<projs.length;i++)projs[i].dt6=t;for(let i=ns6;i<slams.length;i++)slams[i].dt6=t}else if(f.cd&&f.cd[k]>0&&!(cd06>0)&&S&&S.t!=='buff'){const D=dtOf6(f,k);if(D)f._dt6=D.t}}}
function doCastIn6(f,c,I,k,S,vf){
 if(f.sl[k]<1){if(f.isP){txt(f.x,f.y-74,S.unlock&&f.L<S.unlock?'ปลดล็อกที่ระดับปราณ '+S.unlock:'ยังไม่ได้เรียน เปิดหน้า วิชา','#ddd',13);sfx('no')}return}
 if(f.cd[k]>0)return;
 if(f.silT>0&&k!=='dash'){if(f.isP){txt(f.x,f.y-74,'ถูกใบ้สกิล','#e7c6ff',13);sfx('no')}return}
 if((S.t==='dash'||S.t==='blink')&&(f.rootT>0||f.bellT>0)){if(f.isP){txt(f.x,f.y-74,f.bellT>0?'ระฆังทองหนักเกินจะพุ่ง':'ขาถูกตรึง','#ddd',13);sfx('no')}return}
 if(isUlt90(f,k)){if(f.rage<f.mRage){if(f.isP){txt(f.x,f.y-74,'โทสะยังไม่เต็ม','#ffb070',13);sfx('no')}return}}
 else if(f.qi<S.cost){if(f.isP){txt(f.x,f.y-74,'ลมปราณไม่พอ','#8fe3f3',13);sfx('no')}return}
 let dx=c.dx,dy=c.dy,m=c.m==null?1:c.m;
 if(dx==null||(!dx&&!dy)){
 if(S.aim==='dir'){const ml=Math.hypot(I.mx,I.my);if(ml>.15){dx=I.mx;dy=I.my}else{dx=Math.cos(f.fa);dy=Math.sin(f.fa)}}
 else{const R=S.aim==='line'?S.rng:S.aim==='area'?S.rng*1.1:220,tg=aimTarget(f,R);if(tg){dx=tg.x-f.x;dy=tg.y-f.y;m=Math.min(1,Math.hypot(dx,dy)/(S.rng||1))}else{dx=Math.cos(f.fa);dy=Math.sin(f.fa);m=.6}}
 }
 let lockTg=null;if(S.aim==='lock'){lockTg=lockPick(f,(S.rng||220)*1.05,c.dx,c.dy);if(!lockTg){if(f.isP){txt(f.x,f.y-74,'ไม่มีเป้าในระยะ','#ffd0a0',13);sfx('no')}return}dx=lockTg.x-f.x;dy=lockTg.y-f.y;m=Math.min(1,Math.hypot(dx,dy)/(S.rng||1))}
 const L=Math.hypot(dx,dy)||1;dx/=L;dy/=L;
 if(isUlt90(f,k)){f.rage=0;f.lastCombat=gt;txt(f.x,f.y-92,S.n+'!','#ffd35a',16);fxs.push({k:'ring',x:f.x,y:f.y,life:.6,max:.6,c:vf.c,r:86});fxs.push({k:'ult',x:f.x,y:f.y,life:.7,max:.7,c:vf.rgb,r:125});f.ultT=.6;
 if(nearC(f.x,f.y)){const d=f.isP?1:clamp(1-Math.hypot(f.x-camX,f.y-camY)/520,0,1);zoomK=Math.max(zoomK,.09*d);if(flashA<.28*d){flashA=.28*d;flashC=vf.rgb}}if(f.isP)hitStop=Math.max(hitStop,.07)}else f.qi-=S.cost;
 f.cd[k]=cdOf(f,k);f.med=false;f.atkT=0;f.parry=false;const ult=isUlt90(f,k);/* [Claude 9.0] */
 if(S.t!=='dash'&&S.t!=='blink'&&!(S.t==='buff'&&S.kind==='stealth'))unstealth(f);
 const lv=Math.max(1,f.sl[k]);const sk90=!!S.v90&&!leg90();if(sk90)S=sk90Cast(f,S);/* [Claude 9.0] buffs scale from stats */
 switch(S.t){
 case 'dash':dust(f.x,f.y,8,70);if(nearC(f.x,f.y))fxs.push({k:'dust',gnd:true,x:f.x,y:f.y,life:.4,max:.4,r:34});f.dashSp=650;f.dashT=rngOf(f,k)/650;f.ddx=dx;f.ddy=dy;f.fa=Math.atan2(dy,dx);f.dhit=S.hit?new Set():null;
 if(S.heal){const h=Math.round(f.mhp*(S.heal+.01*(lv-1)));f.hp=Math.min(f.mhp,f.hp+h);txt(f.x,f.y-74,'+'+h,'#8ff0c8',13)}
 sfxAt(f,'dash');break;
 case 'blink':{const r=rngOf(f,k);f.fa=Math.atan2(dy,dx);ghosts.push({x:f.x,y:f.y,face:f.face,robe:f.robe,c:vf.rgb,life:.4,max:.4});spark(f.x,f.y-20,'#b9a2ff',12,160);
 const s=landSpot(f,f.x+dx*r,f.y+dy*r);f.x=s.x;f.y=s.y;f.critT=2;spark(f.x,f.y-20,'#e2d6ff',12,160);sfxAt(f,'dash');break}
 case 'proj':{f.fa=Math.atan2(dy,dx);f.castT=.22;const n=S.n3||1,base=f.fa;
 for(let i=0;i<n;i++){const a=base+(i-(n-1)/2)*(S.spread||0),vx=Math.cos(a),vy=Math.sin(a);
 projs.push({x:f.x+vx*16,y:f.y+vy*16,vx:vx*S.spd,vy:vy*S.spd,spd:S.spd,life:S.rng*(lockTg?(leg6()?1.5:1.15):1)/S.spd,maxLife:S.rng*(lockTg?(leg6()?1.5:1.15):1)/S.spd,own:f,hit:new Set(),dmg:S.dmg*pw(f,k),a,w:S.w,kb:S.kb,stun:S.stun,pierce:!!S.pierce,slow:S.slow,dot:S.dot?[S.dot[0]*pw(f,k),S.dot[1]]:null,st:S.fx,vst:vf.st,sn:S.n,drain:S.drain,ult,cc:S.cc,rb:S.rockBreak,tg:lockTg,only:lockTg,s90:sk90?S:null})}
 fxs.push({k:'slash',x:f.x,y:f.y,a:f.fa,s:1,st:vf.st,life:.18,max:.18,r:70,c:vf.rgb});if(nearC(f.x,f.y))fxs.push({k:'hit',x:f.x+dx*22,y:f.y+dy*22-20,a:f.fa,life:.16,max:.16,r:28,c:PRGB[S.fx]?PRGB[S.fx][1]:vf.rgb});
 sfxAt(f,S.fx==='needle'?'swing':'wave');break}
 case 'spin':f.spinK=k;f.spinT=.62;f.spinTick=0;f.spinA=f.fa;sfxAt(f,'spin');break;
 case 'slam':{const r=S.rng*clamp(m,0,1);f.fa=Math.atan2(dy,dx);f.castT=.42;slams.push({x:lockTg?lockTg.x:f.x+dx*r,y:lockTg?lockTg.y:f.y+dy*r,t:S.delay,max:S.delay,own:f,r:aoeOf(f,k),dmg:S.dmg*pw(f,k),stun:S.stun,fx:S.fx,slow:S.slow,dot:S.dot?[S.dot[0]*pw(f,k),S.dot[1]]:null,ult,cc:S.cc,rb:S.rockBreak,only:lockTg,trk:lockTg,sn:S.n,s90:sk90?S:null});sfxAt(f,'charge');break}
 case 'leap':{const r=S.rng*clamp(m,0,1),s=landSpot(f,f.x+dx*r,f.y+dy*r);f.fa=Math.atan2(dy,dx);f.airT=f.airD=.46;f.lx0=f.x;f.ly0=f.y;f.lx1=s.x;f.ly1=s.y;f.leapK=k;f.leapFx=S.fx||'rock';f.leapTg=lockTg;f.spinT=0;sfxAt(f,'charge');break}
 case 'strike':{const r=S.rng*clamp(m,0,1);f.fa=Math.atan2(dy,dx);f.castT=.24;f.pend=lockTg?{t:.2,x:lockTg.x-dx*(lockTg.r+18),y:lockTg.y-dy*(lockTg.r+18),k,tg:lockTg}:{t:.2,x:f.x+dx*r,y:f.y+dy*r,k};sfxAt(f,'charge');break}
 case 'feint':{f.fa=Math.atan2(dy,dx);f.castT=.2;const dmg=6*WEP[f.wep].dmg*pw(f,'atk'),c='255,205,130';fxs.push({k:'feint',x:f.x,y:f.y,a:f.fa,life:.26,max:.26,r:S.rng||60,c});
 if(S.shape==='throw'){projs.push({x:f.x+dx*16,y:f.y+dy*16,vx:dx*S.spd,vy:dy*S.spd,spd:S.spd,life:S.rng/S.spd,maxLife:S.rng/S.spd,own:f,hit:new Set(),dmg,a:f.fa,w:S.w,kb:40,stun:0,pierce:false,st:S.fx,feint:S});fxs.push({k:'slash',x:f.x,y:f.y,a:f.fa,s:1,st:vf.st,life:.16,max:.16,r:50,c});sfxAt(f,'swing')}
 else{if(S.shape==='thrust')tryMove(f,dx*14,dy*14);
 for(const g of TGT(f)){if(g===f||g.dead)continue;const gx=g.x-f.x,gy=g.y-f.y;let ok=false;
 if(S.shape==='thrust'){const al=gx*dx+gy*dy,pp=Math.abs(gx*dy-gy*dx);ok=al>-10&&al<S.rng+g.r&&pp<S.w+g.r}
 else ok=Math.hypot(gx,gy)<S.rng+g.r&&angDiff(Math.atan2(gy,gx),f.fa)<S.arc;
 if(ok)feintHit(f,g,S,dmg)}
 fxs.push({k:'slash',x:f.x,y:f.y,a:f.fa,s:S.shape==='thrust'?2:0,st:vf.st,life:.2,max:.2,r:S.rng,c});sfxAt(f,'swing')}
 break}
 case 'buff':if(nearC(f.x,f.y))fxs.push({k:'aura',x:f.x,y:f.y,life:.8,max:.8,c:AURC[S.kind]||vf.rgb});
 if(buff25(f,S,k,lv))break;
 if(S.kind==='guard'){f.guardT=S.dur+.3*(lv-1);txt(f.x,f.y-74,S.n,'#f0c27a',14);fxs.push({k:'ring',x:f.x,y:f.y,life:.6,max:.6,c:'#e8a95b',r:60});sfxAt(f,'slam',.5)}
 else if(S.kind==='stealth'){f.stealthT=S.dur+.3*(lv-1);f.amb=0;f.stealthAt=gt;if(f.sc==='venom'){f.decoy={x:f.x,y:f.y,t:gt+1.5};ghosts.push({x:f.x,y:f.y,face:f.face,robe:f.robe,c:'150,220,110',life:1.5,max:1.5,decoy:true});prTxt(f,'ลอกคราบงู','#b6e36a')}spark(f.x,f.y-20,'#8f7bc8',16,140);sfxAt(f,'dash')}
 else if(S.kind==='barrier'){f.barT=S.dur+.3*(lv-1);f.bar=Math.round(f.mhp*(S.amt+.03*(lv-1)));txt(f.x,f.y-74,S.n,'#cff6ff',14);fxs.push({k:'ring',x:f.x,y:f.y,life:.6,max:.6,c:'#cff6ff',r:60});sfxAt(f,'pick')}
 else if(S.kind==='rage'&&sk90&&S.dmgUp){const du=S.dur+.3*(lv-1);f.dmgUpF=Math.max(f.dmgUpT>0?f.dmgUpF:0,S.dmgUp);f.dmgUpT=Math.max(f.dmgUpT,du);txt(f.x,f.y-74,S.n,'#ff8a5a',14);fxs.push({k:'ring',x:f.x,y:f.y,life:.6,max:.6,c:'#ff6a3a',r:70});sfxAt(f,'slam',.5)}/* [Claude 9.0] dmgUp scales with STR */
 else if(S.kind==='rage'){f.rageT=S.dur+.3*(lv-1);txt(f.x,f.y-74,S.n,'#ff8a5a',14);fxs.push({k:'ring',x:f.x,y:f.y,life:.6,max:.6,c:'#ff6a3a',r:70});sfxAt(f,'slam',.5)}
 else if(S.kind==='haste'){f.hasteF=Math.max(f.hasteT>0?f.hasteF:0,S.amt||.4);f.hasteT=Math.max(f.hasteT,S.dur+.3*(lv-1));spark(f.x,f.y-20,vf.c,14,160);sfxAt(f,'dash')}
 else if(S.kind==='regen'){f.regenK=k;f.regenT=S.dur;f.regenR=(S.heal+.04*(lv-1))*f.mhp/S.dur;fxs.push({k:'ring',x:f.x,y:f.y,life:.7,max:.7,c:'#7fe0c0',r:aoeOf(f,k)});sfxAt(f,'pick')}
 break;
 }
 if(S.also)buff25(f,S.also,k,lv);
 if(sk90)sk90After(f,S,k,dx,dy,lockTg,lv);/* [Claude 9.0] */
}
function stepF(f,dt,I){
 if(f.dead){f.deadT+=dt;f.resp-=dt;f.parry=false;if(f.resp<=0)respawn(f);return}
 if(f.sl.feint==null)f.sl.feint=1;if(!leg90()&&f.sl.ult==null){f.sl.ult=0;if(!(f.sl.s3>0))f.sl.s3=1}if(f.shred90T>0)f.shred90T-=dt;if(f.chill90T>0)f.chill90T-=dt;if(f.refl90T>0)f.refl90T-=dt;/* [Claude 9.0] */if(f.cd.feint==null)f.cd.feint=0;
 if(f.parryBreakT>0)f.parryBreakT-=dt;
 if(!f.parry&&f.parryBreakT<=0&&f.parryE<f.mParryE)f.parryE=Math.min(f.mParryE,Math.max(0,f.parryE)+18*(ngOf(f)==='taiji'?1.25:1)*dt);
 const wasP=f.parry;f.parry=false;if(f.reflT>0)f.reflT-=dt;
 if(f.atkT>0||f.castT>0||f.spinT>0||f.pend||f.med||f.qgRun||f.dashT>0||f.stun>0||f.kdT>0||f.airCcT>0||f.vaultT>0||f.airT>0||wasP)f.autoBlkCd=.35;else if(f.autoBlkCd>0)f.autoBlkCd-=dt;
 if(f.rage>0&&gt-f.lastCombat>8)f.rage=Math.max(0,f.rage-3*dt);
 for(const k in f.cd)f.cd[k]-=dt;
 for(let i=0;i<3;i++)if(i!==(f.set|0))for(const k in f.cdb[i])f.cdb[i][k]-=dt;
 f.swT-=dt;if(f.barT>0){f.barT-=dt;if(f.barT<=0)f.bar=0}if(f.rageT>0)f.rageT-=dt;if(f.hasteT>0){f.hasteT-=dt;if(f.hasteT<=0)f.hasteF=0}
 f.flash-=dt;f.shield-=dt;f.bubT-=dt;f.critT-=dt;f.frzT-=dt;
 if(f.guardT>0)f.guardT-=dt;
 if(f.bellT>0)f.bellT-=dt;if(f.drT>0){f.drT-=dt;if(f.drT<=0)f.drF=0}if(f.critBufT>0){f.critBufT-=dt;if(f.critBufT<=0)f.critBufF=f.critDmgF=0}if(f.dmgUpT>0){f.dmgUpT-=dt;if(f.dmgUpT<=0)f.dmgUpF=0}
 if(f.rootT>0)f.rootT-=dt;if(f.silT>0)f.silT-=dt;if(f.antiHealT>0){f.antiHealT-=dt;if(f.antiHealT<=0)f.antiHealF=0}if(f.dotT<=0)f.poisStack=0;
 if(f.stealthT>0){f.stealthT-=dt;if(f.stealthT<=0)f.amb=1}
 if(f.stealthT>0&&gt-f.stealthAt>.5){const nr=f.sc==='venom'?95:75;for(const g of fighters)if(g!==f&&!g.dead&&!isAlly(f,g)&&Math.hypot(g.x-f.x,g.y-f.y)<nr){f.stealthT=0;prTxt(f,'ถูกพบตัว!','#c7a8ff');break}}
 if(f.slowT>0){f.slowT-=dt;if(f.slowT<=0)f.slowF=0}
 if(f.dotT>0){f.dotT-=dt;f.dotAcc=(f.dotAcc||0)+dt;if(Math.random()<dt*6)addP(f.x+rand(-8,8),f.y-30,rand(-6,6),-20,.5,0,f.dotC||'#b6e36a',2.5,0,true);
 if(f.dotAcc>=.5){f.dotAcc-=.5;hurt(f.dotBy||f,f,f.dotD*.5,0,0,0,{dot:true});if(f.dead)return}}
 if(f.regenT>0){f.regenT-=dt;f.hp=Math.min(f.mhp,f.hp+f.regenR*dt*hFac(f));const R=aoeOf(f,f.regenK),RK=skOf(f,f.regenK).kind;
 for(const g of fighters){if(g===f||g.dead||Math.hypot(g.x-f.x,g.y-f.y)>R)continue;if(isAlly(f,g)){g.hp=Math.min(g.mhp,g.hp+f.regenR*dt*hFac(g));continue}if(RK==='healAoe')continue;g.slowF=Math.max(g.slowT>0?g.slowF:0,.3);g.slowT=Math.max(g.slowT,.25)}
 if(Math.random()<dt*10){const a=Math.random()*TAU;addP(f.x+Math.cos(a)*30,f.y+Math.sin(a)*12,-Math.sin(a)*40,-25,.7,0,'#9ff5d6',2.4,0,true)}}
 if(f.potHealT>0){f.potHealT-=dt;f.hp=Math.min(f.mhp,f.hp+(f.potHealR||0)*dt*hFac(f));if(Math.random()<dt*6)addP(f.x+rand(-10,10),f.y-26,rand(-6,6),-28,.6,0,'#ff9cc0',2.4,0,true)}
 const safe=inSafe(f.x,f.y);
 f.qi=Math.min(f.mqi,f.qi+(f.qiRM||1)*(f.med?16:safe?12:5)*(f.sc==='jade'?1.4+tier(f.L)*.1:1)*(ngOf(f)==='taiji'?1.25:1)*dt);
 {const hr=f.hpRM||1;if(safe)f.hp=Math.min(f.mhp,f.hp+22*hr*dt);else if(f.med)f.hp=Math.min(f.mhp,f.hp+9*hr*dt);else if(gt-f.lastHurt>5)f.hp=Math.min(f.mhp,f.hp+2.5*hr*dt);}
 stepQg(f,dt,I);if(f.vaultT>0||f.dead||f.jmp90)return;/* [Claude 9.0] jmp90 */
 if(f.airT>0){f.airT-=dt;const p=clamp(1-f.airT/f.airD,0,1);f.x=f.lx0+(f.lx1-f.lx0)*p;f.y=f.ly0+(f.ly1-f.ly0)*p;f.jz=Math.sin(p*PI)*80;f.ghostT-=dt;if(f.ghostT<=0){f.ghostT=.06;ghosts.push({x:f.x,y:f.y-f.jz,face:f.face,robe:f.robe,c:vfxOf(f).rgb,life:.25,max:.25})}
 if(f.airT<=0){f.jz=0;f.x=f.lx1;f.y=f.ly1;f.landT=.28;dust(f.x,f.y,10,110);const S=skOf(f,f.leapK);boom({x:f.x,y:f.y,own:f,r:aoeOf(f,f.leapK),dmg:S.dmg*pw(f,f.leapK),stun:S.stun,fx:f.leapFx||'rock',ult:isUlt90(f,f.leapK),cc:S.cc,rb:S.rockBreak,only:f.leapTg&&!f.leapTg.dead?f.leapTg:null,s90:S.v90&&!leg90()?S:null});f.leapTg=null;f.castT=.2}
 return}
 if(f.kx||f.ky){tryMove(f,f.kx*dt,f.ky*dt);const d=Math.exp(-9*dt);f.kx*=d;f.ky*=d;if(Math.abs(f.kx)<4&&Math.abs(f.ky)<4)f.kx=f.ky=0}
 f.moving=false;
 if(f.airCcT>0){f.airCcT-=dt;const p=clamp(1-f.airCcT/f.airCcD,0,1);f.jz=Math.sin(p*PI)*58;f.atkT=f.castT=f.spinT=0;f.pend=null;if(f.stun>0)f.stun-=dt;
  if(f.airCcT<=0){f.airCcT=0;f.jz=0;f.landT=.28;dust(f.x,f.y,8,90);if(f.kupKd>0){f.kdT=f.kdD=f.kupKd;f.kupKd=0;prTxt(f,'ล้ม!','#ffcf8a')}}return}
 if(f.kdT>0){f.kdT-=dt;f.atkT=f.castT=f.spinT=0;f.pend=null;if(f.stun>0)f.stun-=dt;
  const el=f.kdD-f.kdT,dc=I.cast&&I.cast.k==='dash',want=I.qg||dc||(!leg90()&&(I.dsh||I.jump));/* [Claude 9.0] dash or jump also rolls up */
  if(el>.15&&want&&f.qg>=25){f.qg-=25;if(!leg90()){f.qgUse90=gt;if(f.qg<QG90.exhaustAt)f.qgEx90=true;if(f.isP)dshQ90=jumpQ90=0}/* [Claude 9.0] */f.kdT=0;f.stun=0;let mx=I.mx,my=I.my;if(dc&&I.cast.dx!=null&&(I.cast.dx||I.cast.dy)){mx=I.cast.dx;my=I.cast.dy}if(!mx&&!my){mx=-Math.cos(f.fa);my=-Math.sin(f.fa)}const L=Math.hypot(mx,my)||1;
   f.ddx=mx/L;f.ddy=my/L;f.dashSp=520;f.dashT=.2;f.dhit=null;f.fa=Math.atan2(f.ddy,f.ddx);if(dc)I.used=true;prTxt(f,'ม้วนตัวลุก','#9fe8c0');dust(f.x,f.y,8,80);sfxAt(f,'dash')}
  else if(f.isP&&want&&el>.15&&f.qg<25&&gt-(f._kdMsg||-9)>1){f._kdMsg=gt;txt(f.x,f.y-74,'ตัวเบาไม่พอม้วนตัว','#8fe8b8',13)}
  return}
 if(f.stun>0){f.stun-=dt;f.atkT=0;f.spinT=0;f.castT=0;f.pend=null;return}
 if(f.pend){f.pend.t-=dt;if(f.pend.t<=0){const pd=f.pend,S=skOf(f,pd.k),vf=vfxOf(f);f.pend=null;ghosts.push({x:f.x,y:f.y,face:f.face,robe:f.robe,c:vf.rgb,life:.35,max:.35});
 const s=landSpot(f,pd.x,pd.y);f.x=s.x;f.y=s.y;if(pd.tg&&!pd.tg.dead)f.fa=Math.atan2(pd.tg.y-f.y,pd.tg.x-f.x);boom({x:pd.tg&&!pd.tg.dead?pd.tg.x:f.x,y:pd.tg&&!pd.tg.dead?pd.tg.y:f.y,own:f,r:aoeOf(f,pd.k),dmg:S.dmg*pw(f,pd.k),stun:S.stun,exec:S.exec,fx:S.fx||'moon',ult:isUlt90(f,pd.k),cc:S.cc,rb:S.rockBreak,only:pd.tg||null,s90:S.v90&&!leg90()?S:null,dot:S.dot?[S.dot[0]*pw(f,pd.k),S.dot[1]]:null});
 fxs.push({k:'slash',x:f.x,y:f.y,a:f.fa,s:0,st:vf.st,life:.22,max:.22,r:aoeOf(f,pd.k),c:vf.rgb});fxs.push({k:'slash',x:f.x,y:f.y,a:f.fa+PI,s:1,st:vf.st,life:.22,max:.22,r:aoeOf(f,pd.k)*.8,c:'240,235,255'})}}
 if(f.dashT>0){if(f.dsh90){dash90Tick(f,dt,I);return}/* [Claude 9.0] qinggong dash */f.dashT-=dt;tryMove(f,f.ddx*f.dashSp*dt,f.ddy*f.dashSp*dt);f.ghostT-=dt;if(f.ghostT<=0){f.ghostT=.035;ghosts.push({x:f.x,y:f.y,face:f.face,robe:f.robe,c:vfxOf(f).rgb,life:.28,max:.28})}
 if(f.dhit){const H=skOf(f,'dash').hit;for(const g of TGT(f)){if(g===f||g.dead||f.dhit.has(g)||Math.hypot(g.x-f.x,g.y-f.y)>f.r+g.r+10)continue;f.dhit.add(g);hurt(f,g,H.dmg*pw(f,'dash'),260,Math.atan2(g.y-f.y,g.x-f.x),H.stun)}}
 return}
 if(f.med){if(I.mx*I.mx+I.my*I.my>.04||I.atk||I.cast||I.parry){f.med=false}else{f.grpMed=grpNear(f);gainXp(f,(safe?10:5)*(f.grpMed?1.5:1)*dt);if(Math.random()<dt*7)addP(f.x+rand(-22,22),f.y+rand(-6,6),rand(-6,6),-rand(25,45),1.2,0,Math.random()<.5?'#9ff0ff':sc(f).c,rand(1.5,2.6),0,true);return}}
 let mx=I.mx,my=I.my;const ml=Math.hypot(mx,my);if(ml>1){mx/=ml;my/=ml}
 const dashNow=I.cast&&I.cast.k==='dash';
 if(!I.parry)f.prDrop90=false;/* [Claude 9.0] */
 if(I.parry&&!f.prDrop90&&!dashNow&&f.parryBreakT<=0&&f.parryE>0&&f.atkT<=0&&f.spinT<=0&&f.castT<=0&&!f.pend){
 f.parry=true;f.med=false;f.parryHeldT=wasP?f.parryHeldT+dt:0;if(!wasP){f.parryStartT=gt;f.parryDir=f.fa}
 if(!leg90()){f.prIdle90=wasP?(f.prIdle90||0)+dt:0;if(f.prIdle90>WR90.parryIdleGraceSec){f.parryE-=WR90.parryIdleDrainPerSec*dt;if(f.parryE<=0){f.parryE=0;f.parry=false;f.prDrop90=true;f.prIdle90=0;if(f.isP)txt(f.x,f.y-60,'กาดหมดแรง','#cfe3ee',12)}}}/* [Claude 9.0] idle guard drain */
 if(I.pdir!=null)f.parryDir=I.pdir;else{const tg=aimTarget(f,260);if(tg)f.parryDir=Math.atan2(tg.y-f.y,tg.x-f.x)}f.fa=f.parryDir;
 if(!wasP&&(f.isP||near2P(f)))spark(f.x,f.y-24,'#cfefff',5,90);
 }else f.parryHeldT=0;
 if(I.cast&&!f.parry&&f.atkT<=0&&f.castT<=0&&f.spinT<=0&&!f.pend){doCast(f,I.cast,I);I.used=true;if(f.dashT>0||f.airT>0)return}
 if(I.atk&&!f.parry&&f.atkT<=0&&f.spinT<=0&&f.castT<=0&&!f.pend)startSwing(f);
 if(f.atkT>0){f.atkT-=dt;f.swingT+=dt;if(!f.hitDone&&f.swingT>=f.atkDur*.3){f.hitDone=true;swingHit(f)}}
 if(f.castT>0)f.castT-=dt;
 if(f.spinT>0){f.spinT-=dt;f.spinA+=dt*22;f.spinTick-=dt;if(f.spinTick<=0){f.spinTick=.14;spinHit(f,f.spinT<.16)}}
 const gs=setOf(f),buf=Math.min(1.45,(1+(f.hasteF||0))*(f.stealthT>0?(f.sc==='venom'?1.08:1.18):1)),deb=Math.max(.45,(1-(f.slowF||0))*(f.bellT>0?.6:1)),sp=f.rootT>0?0:f.speed*buf*deb*(f.atkT>0?.3:1)*(f.spinT>0?.65:1)*(f.castT>0?.2:1)*(f.parry?(gs&&gs.guard360?gs.guardSpd:.4):1)*(f.qgRun?qgSpd90(f):1);/* [Claude 9.0] run tier */
 if(ml>.12){if(f.atkT<=0&&f.castT<=0&&f.spinT<=0&&!f.parry)f.fa=Math.atan2(my,mx);const walkSpeed91=leg90()?sp:sp*roadSpeedMul91(f);f.moving=tryMove(f,mx*walkSpeed91*dt,my*walkSpeed91*dt);if(f.moving)f.walk+=dt*11*Math.min(1,ml+.3)}
 const c=Math.cos(f.fa);if(c>.2)f.face=1;else if(c<-.2)f.face=-1;
}
/* ancient arts: extra golden wave after each attack skill (+30% reach); ancient neigong passives */
{const _dc=doCast;doCast=function(f,c,I){const k=c&&c.k,cd0=f&&f.cd?f.cd[k]:0;_dc(f,c,I);
 const ak=ancSkOf(f);if(!ak||!k||(k!=='s1'&&k!=='s2'&&k!=='s3'&&k!=='ult')||f.dead)return;if(!(f.cd[k]>0&&!(cd0>0)))return;const S=skOf(f,k);if(!S||S.t==='buff'||S.t==='dash'||S.t==='blink')return;
 const base=S.t==='spin'||S.t==='slam'?aoeOf(f,k):rngOf(f,k),R=Math.max(90,base*1.3);
 WAVES.push({f,k,ak,t:.3,x:f.x,y:f.y,a:f.fa,R,sh:ANCW[ak],dmg:(S.dmg||14)*pw(f,k)*(isUlt90(f,k)?.4:.55)});
 if(f.isP||near2P(f))txt(f.x,f.y-104,ancSkN(ak),'#ffd35a',13)}}
function waveTick(dt){for(let i=WAVES.length-1;i>=0;i--){const w=WAVES[i];w.t-=dt;if(w.t>0)continue;WAVES.splice(i,1);const f=w.f;if(!fighters.includes(f)||f.dead)continue;
 const col=SCHC[w.ak]||'#ffd35a';fxs.push({k:'ring',x:f.x,y:f.y,life:.55,max:.55,c:'#ffd35a',r:w.R});fxs.push({k:'ring',x:f.x,y:f.y,life:.45,max:.45,c:col,r:w.R*.8});
 for(const g of fighters.slice()){if(g===f||g.dead||isAlly(f,g))continue;if(!isPS(f)&&!hostile(f,g))continue;if(isPS(f)&&g.npc&&!hostile(g,f)&&g!==f.lastTg&&!g.raider&&!g.war)continue;
  const dx=g.x-f.x,dy=g.y-f.y,d=Math.hypot(dx,dy);if(d>w.R+g.r)continue;if(w.sh==='arc'&&d>40&&angDiff(Math.atan2(dy,dx),w.a)>1.05)continue;
  hurt(f,g,w.dmg,180,Math.atan2(dy,dx),.12,{anc:true})}
 for(const o of DUM){if(o.dead)continue;const d=Math.hypot(o.x-f.x,o.y-f.y);if(d<w.R&&(w.sh!=='arc'||angDiff(Math.atan2(o.y-f.y,o.x-f.x),w.a)<1.05)&&typeof hurtDummy==='function')hurtDummy(f,o,w.dmg,Math.atan2(o.y-f.y,o.x-f.x),{anc:true})}}}
function lgRepObj(){if(P&&!P.legendRep)P.legendRep={orthodox:0,evil:0,supreme:0};return P?P.legendRep:{orthodox:0,evil:0,supreme:0}}
function lgRep(k){return lgRepObj()[k]|0}
function lgEff0(f,k){return (!f||!f.isP||f.lgFree||f.devAll)?100:lgRep(k)}
function lgEff(f){return f&&f.lg?lgEff0(f,f.lg):0}
function lgPas(f){return !!(f&&f.lg&&lgEff(f)>=LGU.pas)}
function lgLocked(f,k){return !!(f&&f.lg&&LGU[k]&&lgEff(f)<LGU[k])}
function lgFind(k){for(const f of fighters)if(f.legend===k)return f;return null}
function lgBusy(f){return f.swT>0||f.dead||f.atkT>0||f.castT>0||f.spinT>0||f.pend||f.airT>0||f.stun>0||f.vaultT>0}
function lgFx(f,c){if(!nearC(f.x,f.y))return;fxs.push({k:'ring',x:f.x,y:f.y,life:.6,max:.6,c:c||LGC[f.lg]||'#ffd35a',r:70});fxs.push({k:'aura',x:f.x,y:f.y,life:.7,max:.7,c:LGRGB[f.lg]||'255,214,90'});spark(f.x,f.y-24,c||'#fff4c0',12,160)}
function lgEquip(f,k,force){if(!f||!LGS[k]||f.lg===k)return false;
 if(!force&&f.isP&&lgEff0(f,k)<LGU.s1)return false;if(!force&&lgBusy(f))return false;
 f.cdL=f.cdL||{};if(f.lg)f.cdL[f.lg]={s1:f.cd.s1,s2:f.cd.s2,s3:f.cd.s3,ult:f.cd.ult};else{const o=f.set|0;f.cdb[o]=f.cdb[o]||{};for(const s of setK90())f.cdb[o][s]=f.cd[s]}
 const c=f.cdL[k]||{};for(const s of setK90())f.cd[s]=c[s]>0?c[s]:0;
 f.lg=k;f.wep=LGS[k].wep;f.swT=force?0:LGSWT;if(f.isP)f.lgPick=k;
 if(!force){lgFx(f);if(f.isP||Math.hypot(f.x-camX,f.y-camY)<500)txt(f.x,f.y-82,LGS[k].n,LGC[k],15)}
 if(f.isP){sfx('pick');applySchoolUi();save()}return true}
function lgUnequip(f,i,force){if(!f||!f.lg)return false;i=((i|0)%3+3)%3;if(!setOpen(f,i))i=f.set|0;if(!setOpen(f,i))i=0;
 if(!force&&lgBusy(f))return false;
 f.cdL=f.cdL||{};f.cdL[f.lg]={s1:f.cd.s1,s2:f.cd.s2,s3:f.cd.s3,ult:f.cd.ult};
 const o=f.set|0;if(i!==o){f.cdb[i]=f.cdb[i]||{}}const src=f.cdb[i]||{};for(const s of setK90())f.cd[s]=src[s]>0?src[s]:0;
 f.set=i;f.lg=null;f.wep=setOf(f).wep;f.swT=force?0:1.2;
 if(!force){const vf=vfxOf(f);fxs.push({k:'ring',x:f.x,y:f.y,life:.55,max:.55,c:vf.c,r:62});if(f.isP||Math.hypot(f.x-camX,f.y-camY)<500)txt(f.x,f.y-82,setOf(f).n,vf.c,15)}
 if(f.isP){sfx('pick');applySchoolUi();save()}return true}
{const _ns=nextSet;nextSet=function(f){
 const pk=f&&f.isP&&f.lgPick&&LGS[f.lgPick]&&lgEff0(f,f.lgPick)>=LGU.s1;
 if(f&&f.lg)return 0;
 const n=_ns(f);if(!pk)return n;
 if(n<0||n<=(f.set|0))return 3;return n}}
/* casting */
function lgFoes(f,R){const out=[];for(const g of TGT(f)){if(g===f||g.dead)continue;if(Math.hypot(g.x-f.x,g.y-f.y)>R+(g.r||12))continue;
 if(g.dummy){if(f.isP)out.push(g);continue}if(isAlly(f,g)||inSafe(g.x,g.y))continue;
 if(f.isP){if(g.npc&&!hostile(g,f)&&g!==f.lastTg)continue}else if(!hostile(f,g))continue;out.push(g)}return out}
function lgCleanse(f){f.stun=0;f.rootT=0;f.silT=0;f.slowT=0;f.slowF=0;f.dotT=0;f.frzT=0;f.antiHealT=0;f.antiHealF=0;f.poisStack=0}
function lgProj(f,tg,dmg,fx){const a=Math.atan2(tg.y-f.y,tg.x-f.x),vx=Math.cos(a),vy=Math.sin(a),sp=900;
 projs.push({x:f.x+vx*16,y:f.y+vy*16,vx:vx*sp,vy:vy*sp,spd:sp,life:Math.min(1.2,(Math.hypot(tg.x-f.x,tg.y-f.y)+80)/sp*1.5),own:f,hit:new Set(),dmg,a,w:20,kb:140,stun:.2,pierce:false,st:fx||'gold',vst:vfxOf(f).st,ult:false,tg,only:tg})}
function lgAfter(f,k,S){if(S.lgFx&&LGFX[S.lgFx])LGFX[S.lgFx](f,S);if(S.t==='buff'&&LGKIND[S.kind])LGKIND[S.kind](f,S)}
{const _dc=doCast;doCast=function(f,c,I){const k=c&&c.k;
 if(!f||!f.lg||!LGS[f.lg]||(k!=='s1'&&k!=='s2'&&k!=='s3'&&k!=='ult'))return _dc(f,c,I);
 if(lgLocked(f,k)){if(f.isP){txt(f.x,f.y-74,'ปลดล็อกเมื่อสนิทสนม '+LGU[k],'#ffe08a',13);sfx('no')}return}
 const sl0=f.sl[k],cd0=f.cd[k];if(!(sl0>=1))f.sl[k]=1;
 try{_dc(f,c,I)}finally{if(!(sl0>=1))f.sl[k]=sl0}
 if(f.cd[k]>0&&!(cd0>0))lgAfter(f,k,skOf(f,k))}}
function lgReset(L){L.lgAngry=false;L.lgFoe=null;L.lgDuel=false;L.lgMirT=0;L.lgOrbT=0;if(L.ai){L.ai.tg=null;L.ai.mode='fight'}}
function lgMirror(g,a,amt,o){
 if(o.refl||a.dead){if(g.isP||near2P(g))txt(g.x,g.y-70,'ไร้ผล','#c8ceff',13);return}
 g.lgMirT=0;const an=Math.atan2(a.y-g.y,a.x-g.x);ghosts.push({x:g.x,y:g.y,face:g.face,robe:g.robe,c:'170,180,255',life:.4,max:.4});
 let s=null;for(const r of [46,64,84])for(const da of [0,.6,-.6,1.2,-1.2]){if(s)break;const tx=a.x+Math.cos(an+da)*r,ty=a.y+Math.sin(an+da)*r;if(!blocked(tx,ty,g.r||12)&&!onWaterAt(tx,ty)&&reachOk(tx,ty))s={x:tx,y:ty}}if(!s){const tx=a.x+Math.cos(an)*46,ty=a.y+Math.sin(an)*46;s=landSpot(g,tx,ty);if(Math.hypot(s.x-tx,s.y-ty)>30){const t=spotNear(tx,ty,60);if(Math.hypot(t.x-a.x,t.y-a.y)<150)s=t}}g.x=s.x;g.y=s.y;g.fa=Math.atan2(a.y-g.y,a.x-g.x);
 if(g.isP||near2P(g)){txt(g.x,g.y-96,'สะท้อนไร้กระบวน!','#c8ceff',16);hitStop=Math.max(hitStop,.05)}
 if(nearC(g.x,g.y)){fxs.push({k:'ring',x:g.x,y:g.y,life:.55,max:.55,c:'#b4bcff',r:150});fxs.push({k:'shock',x:g.x,y:g.y,life:.45,max:.45,r:160,c:'#d6dbff'})}
 const v=amt*1.2,hit=lgFoes(g,150);if(!a.dummy&&!hit.includes(a))hit.push(a);
 for(const x of hit)hurt(g,x,v,240,Math.atan2(x.y-g.y,x.x-g.x),.3,{refl:true});sfxAt(g,'parry')}
function wepSync(f,ann){if(!f||!f.isP)return;if(!GEAR.kit||ST_LEGACY){f.noWep=false;return}
 const need=wepNeed(f),e=GEAR.eq,m=e.main,o=e.off;let msg=null,bad=false,sw=false;
 if(need==='fist'){if((!m||m.t!=='fist')&&o&&o.t==='fist'){e.main=o;if(m)e.off=m;else delete e.off;sw=true;msg='ใช้'+WTN.fist+'เป็นอาวุธหลัก'}}
 else if(m&&m.t===need){}
 else if(o&&o.t===need){e.main=o;if(m)e.off=m;else delete e.off;sw=true;msg='เปลี่ยน'+WTN[need]+'มาเป็นอาวุธหลักให้แล้ว'}
 else bad=true;
 const was=!!f.noWep;f.noWep=bad;f.wep=bad?'fist':need;
 if(sw){GEAR.sum=null;gearCalc();gSave()}
 f.gWa=wepMult(f);
 if(ann&&f===P){
  if(sw){toast('สลับอาวุธอัตโนมัติ',msg);txt(f.x,f.y-96,'สลับเป็น'+WTN[f.wep==='fist'?'fist':need],'#ffe08a',14);sfx('pick')}
  else if(bad){toast('ไม่มีอาวุธตรงสาย','วิชา '+setOf(f).n+' ต้องใช้'+WTN[need]+' · สวมใส่ในช่องอาวุธหลักหรือรอง (ปุ่ม C)');txt(f.x,f.y-96,'ต้องใช้'+WTN[need]+'!','#ff6a55',16);sfx('no')}
  else if(was)txt(f.x,f.y-96,'พร้อมใช้วิชา','#8ff0c8',14)}
 if(state==='inv')invRender()}
function wepTick(){if(!P)return;if(!GEAR.kit||ST_LEGACY){if(P.noWep)P.noWep=false;return}
 const s=setOf(P),k=P.sc+'|'+(s&&s.n)+'|'+((GEAR.eq.main||{}).id||'')+'|'+((GEAR.eq.off||{}).id||'');
 if(k!==WKY){const first=!WKY;WKY=k;wepSync(P,!first&&inGame()&&!P.dead)}
 else{const w=P.noWep?'fist':wepNeed(P);if(P.wep!==w)P.wep=w}
 const b=document.body.classList;if(b.contains('nowep')!==!!P.noWep)b.toggle('nowep',!!P.noWep)}
{const _dc=doCast;doCast=function(f,c,I){
 if(f&&f.isP&&f.noWep&&c&&(c.k==='s1'||c.k==='s2'||c.k==='s3'||c.k==='ult')){if(gt>(f.nwT||0)){f.nwT=gt+.9;const n=WTN[wepNeed(f)];txt(f.x,f.y-74,'ต้องสวม'+n+'ก่อนใช้วิชา','#ff6a55',14);sfx('no');toast('ใช้วิชาไม่ได้','วิชา '+setOf(f).n+' ต้องใช้'+n+' · เปิดหน้าสถานะ (C) เพื่อสวมใส่')}return}
 return _dc(f,c,I)}}
/* [Claude 9.0] why a skill can't be cast now (null = ready). soft = only 'not ready yet' (cooldown, rage not full, not enough Qi):
   the button or key then shows a dashed range preview, and letting go casts nothing and plays no 'no' sound. The rest keep the old message. */
function skillBlockReason(f,k){if(!f||!k||k==='atk'||k==='dash')return null;const S=skOf(f,k);if(!S)return null;
 if(typeof lgLocked==='function'&&lgLocked(f,k))return{k:'lock',t:'ปลดล็อกเมื่อสนิทสนม '+LGU[k],soft:false};
 if(!(f.lg&&LGS[f.lg]&&k!=='feint')&&!(f.sl&&f.sl[k]>=1))return{k:'lock',t:S.unlock&&f.L<S.unlock?'ปลดล็อกที่ระดับปราณ '+S.unlock:'ยังไม่ได้เรียน',soft:false};
 if(f.isP&&f.noWep&&(k==='s1'||k==='s2'||k==='s3'||k==='ult'))return{k:'wep',t:'ต้องสวม'+((typeof WTN==='object'&&WTN[wepNeed(f)])||'อาวุธ'),soft:false};
 if(f.cd&&f.cd[k]>0)return{k:'cd',t:'คูลดาวน์ '+f.cd[k].toFixed(1)+' วิ',soft:true};
 if(f.silT>0)return{k:'sil',t:'ถูกใบ้สกิล',soft:false};
 if((S.t==='dash'||S.t==='blink')&&(f.rootT>0||f.bellT>0))return{k:'root',t:f.bellT>0?'ระฆังทองหนักเกินจะพุ่ง':'ขาถูกตรึง',soft:false};
 if(isUlt90(f,k)){if(f.rage<f.mRage)return{k:'rage',t:'โทสะ '+Math.floor(f.rage/f.mRage*100)+'%',soft:true}}
 else if(f.qi<(S.cost||0))return{k:'qi',t:'ลมปราณ '+Math.floor(f.qi)+'/'+S.cost,soft:true};
 return null}
function capOf(C){return C&&(C.vac||C.pull)?CAPV:CAPA}
function capT(list,x,y,R,cap,own){const c=[];
 for(const g of list){if(g===own||g.dead)continue;if(own&&typeof isAlly==='function'&&!g.dummy&&isAlly(own,g))continue;const d=Math.hypot(g.x-x,g.y-y);if(d<R+(g.r||12))c.push([d,g])}
 if(c.length>cap){c.sort((a,b)=>a[0]-b[0]);c.length=cap}return c.map(e=>e[1])}
function ccF(g){if(!g||g.dummy)return 1;if(gt-(g.ccLast==null?-99:g.ccLast)>CCRST)g.ccN=0;return CCDR[Math.min(3,g.ccN|0)]}


/* ---------- 4.3 single/group skill tags, gold and red armour, dungeons for 1-6, world boss ---------- */
/* skill target tags: every school skill and secret skill says if it hits one target or a group */
function skTg(S){if(!S)return 'single';const t=S.t,d=(S.dmg||0)>0;
 if(t==='buff')return /Aoe$|^lg(Star|Void|One)$/.test(S.kind||'')?'group':'self';
 if(t==='slam'||t==='spin'||t==='whirl')return 'group';
 if(t==='proj')return S.pierce||S.n3||(S.r||0)>0?'group':'single';
 if(t==='dash'||t==='blink'||t==='feint')return d?((S.w||0)>=40||S.pierce?'group':'single'):'self';
 if(t==='strike'||t==='leap')return (S.r||0)>=80||S.cone||S.arc>=1.6?'group':'single';
 return d?'single':'self'}
function tagSk(S,arm){if(!S||S._tg)return;S.tg=skTg(S);S._tg=1;if(arm)S.arm=arm;S.d='['+TGN[S.tg]+(arm?' · '+ARMN[arm]:'')+'] '+S.d}
function armKind(f,k){if(!f||!k||(k!=='s1'&&k!=='s2'&&k!=='s3'&&k!=='ult'))return null;
 if(f.armK&&f.armK[k])return f.armK[k];
 if(f.lg&&LGS[f.lg])return isUlt90(f,k)?'red':'gold';
 if(ancSkOf(f))return isUlt90(f,k)?'red':'gold';return null}
function armSet(f,kind,t){if(kind==='red'){f.rArmT=Math.max(f.rArmT||0,t);f.gArmT=0}else if(kind==='gold'&&!(f.rArmT>0))f.gArmT=Math.max(f.gArmT||0,t)}
function armTxt(g,kind){if(gt-(g.armTxtT||-9)<.6)return;g.armTxtT=gt;if(near2P(g))txt(g.x,g.y-96,kind==='red'?'เกราะแดง ไม่หยุดท่า':'เกราะทอง ต้านทาน',kind==='red'?'#ff6a5a':'#ffd35a',14)}
function armBreak(g){g.gArmT=0;g.castT=0;g.spinT=0;g.pend=null;if(near2P(g)){txt(g.x,g.y-100,'เกราะทองแตก!','#fff2b0',16);fxs.push({k:'ring',x:g.x,y:g.y,life:.4,max:.4,c:'#ffd35a',r:60})}}
{const _dc=doCast;doCast=function(f,c,I){const k=c&&c.k,cd0=f&&f.cd?f.cd[k]:0;_dc(f,c,I);
 if(!f||f.dead||!k)return;if(!(f.cd[k]>0&&!(cd0>0)))return;const a=armKind(f,k);if(!a)return;
 const t=Math.max(.6,(f.castT||0),(f.spinT||0),(f.atkT||0),(f.dashT||0),(f.pend&&f.pend.t)||0)+.35;armSet(f,a,t)}}
function isBoss6(f){return !!f&&!f.isP&&!f.dummy&&!!(f.wb||f.dgBoss||f.lfBoss||f.legend||f.twBoss)}
function stgInit6(b){if(b.mStg6==null){b.mStg6=STG6.max;b.stg6=STG6.max;b.stgT6=0;b.stgLast6=-99;b.stgImm6=0}}
function stgMul6(a){let m=1;if(!a)return 1;try{if(reachOf6(a).heavy)m*=1.25}catch(e){}if(syn6(a)==='yang')m*=1.15;if(a.isP&&titleB6('arm'))m*=1.05;return m}
function stgHit6(b,v,a){if(!isBoss6(b)||b.dead)return;stgInit6(b);if(b.stgT6>0||gt<b.stgImm6)return;b.stg6-=v*stgMul6(a);b.stgLast6=gt;if(b.stg6<=0)stgBreak6(b,a)}
function stgBreak6(b,a){b.stg6=0;b.stgT6=STG6.down;b.stun=Math.max(b.stun||0,STG6.down);b.gArmT=0;b.rArmT=0;b.castT=0;b.spinT=0;b.pend=null;b.atkT=0;b.parry=false;
 if(b.armCyc)b.armCyc=Math.max(b.armCyc,gt+STG6.down+2);if(b.lfMechT)b.lfMechT=Math.max(b.lfMechT,gt+STG6.down+.5);
 if(near2P(b)){txt(b.x,b.y-120,'ทรุด! ทำลายสมาธิ','#f4f7ff',20);fxs.push({k:'ring',x:b.x,y:b.y,life:.7,max:.7,c:'#e8eefc',r:110});spark(b.x,b.y-30,'#ffffff',18,260);sfx('break');shake(10);hitStop=Math.max(hitStop,.08)}
 if(P&&!P.dead&&(a===P||(a&&(a.party||a.dgAlly)&&Math.hypot(b.x-P.x,b.y-P.y)<700))){ev6('stgBreak');if(twHas6('stgHeal')){healTo(P,P.mhp*.2);prTxt(P,'ทะลวงสมาธิ ฟื้นพลัง 20%','#9ff0b0')}}}
function stgTick6(dt){for(const b of fighters){if(!isBoss6(b)||b.dead)continue;stgInit6(b);
 if(b.stgT6>0){b.stgT6-=dt;b.stun=Math.max(b.stun||0,Math.min(b.stgT6,.15));b.atkT=0;if(b.stgT6<=0){b.stgT6=0;b.stg6=b.mStg6;b.stgImm6=gt+STG6.imm;if(near2P(b))txt(b.x,b.y-110,'ตั้งสมาธิได้อีกครั้ง','#c9d3e8',13)}}
 else if(gt-b.stgLast6>STG6.regenWait&&b.stg6<b.mStg6)b.stg6=Math.min(b.mStg6,b.stg6+STG6.regen*dt)}}
/* perfect parry against a boss: the boss was the attacker, g parried it */
function onPerfParry6(g,a,o){if(!g||!a)return;if(g.isP){ev6('pp');if(twHas6('ppBolt')&&!a.dead&&!o.bolt6){const d=(14+P.L*1.6)*(P.dm||1);fxs.push({k:'ring',x:a.x,y:a.y,life:.4,max:.4,c:'#bfe6ff',r:46});spark(a.x,a.y-40,'#d8f2ff',14,300);hurt(P,a,d,80,Math.atan2(a.y-P.y,a.x-P.x),.25,{bolt6:1});prTxt(P,'อัสนีสวนกลับ','#bfe6ff')}}
 if(isBoss6(a)&&(g.isP||g.party||g.dgAlly))stgHit6(a,g.isP?STG6.pp:STG6.pp*.4,g)}
{const _fh=feintHit;feintHit=function(a,g,S,dmg){const guarding=!!(g&&g.parry&&g.parryBreakT<=0);_fh(a,g,S,dmg);try{if(guarding&&isBoss6(g))stgHit6(g,a&&a.isP?STG6.feint:STG6.feint*.4,a)}catch(e){}}}
/* perfect dodge */
function perfectDodge6(g,a){BT6.t=PD6.dur;BT6.s=PD6.ts;
 const ks=['s1','s2'].filter(k=>g.cd[k]>0).sort((x,y)=>g.cd[y]-g.cd[x]);let reset=null;if(ks.length){reset=ks[0];g.cd[reset]=0}
 g.qg=Math.min(g.mQg||100,(g.qg||0)+PD6.qg);txt(g.x,g.y-96,'หลบพริบตา!','#d9fbff',20);
 if(reset)txt(g.x,g.y-74,'ท่า '+skOf(g,reset).n+' พร้อมใช้','#bff3ff',12);
 for(let i=0;i<10;i++){const an=Math.random()*TAU;addP(g.x,g.y-24,Math.cos(an)*160,Math.sin(an)*90,.4,.4,'#dffcff',rand(2,3.5),0,true)}
 fxs.push({k:'ring',x:g.x,y:g.y,life:.45,max:.45,c:'#bff6ff',r:70});
 edgeFlash6();sfx6('pd');ev6('pd');
 if(twHas6('pdWave')){const R=170;fxs.push({k:'ring',x:g.x,y:g.y,life:.5,max:.5,c:'#9fe8ff',r:R});for(const f of TGT(g)){if(f===g||f.dead||f.isP||f.party||f.dgAlly)continue;if(Math.hypot(f.x-g.x,f.y-g.y)<R+(f.r||14))hurt(g,f,(10+g.L*1.2)*(g.dm||1),160,Math.atan2(f.y-g.y,f.x-g.x),.2,{})}prTxt(g,'คลื่นปราณ','#9fe8ff')}}
function edgeFlash6(){try{const e=$('pd6fx');if(!e)return;e.classList.remove('on');void e.offsetWidth;e.classList.add('on')}catch(er){}}
function attrOf6(f){if(!f)return'taiji';if(f.lfSet&&typeof LFS!=='undefined'&&LFS[f.lfSet])return'adaptive';const s=setOf(f);return (s&&s.attr)||'taiji'}
function attrPct6(f){const ng=ngOf(f),at=attrOf6(f);return ((ATTR6T[ng]||ATTR6T.taiji)[at])|0}
function leg6(){return typeof ST_LEGACY!=='undefined'&&!!ST_LEGACY}
/* 6.5 (spec 6.13 / 7.2): wuxia external / internal / hybrid damage. Off under ST_LEGACY, and neutral at the reference stats (stRef),
   so it only moves numbers when a character's stats differ from the reference for its level.
   offence: external skills scale with str or agi (scaleStat) in place of nei; internal keep nei (gSk); hybrid = the mean of both.
   defence: external hits are cut by con + str (ป้องกันภายนอก), internal hits by spi + nei (ป้องกันภายใน), each −8%..+20%. */
function dtOf6(f,k){if(!f)return null;if(k==='atk')return {t:'external',s:DT6X[f.sc]||'str'};let S=null;try{S=skOf(f,k)}catch(e){}if(!S)return null;
 const t=S.dmgType||'external';return {t,s:t==='internal'?'nei':(S.scaleStat||DT6X[f.sc]||'str')}}
function dtStat6(f,s){if(!f||!f.attr)return 1;if(s==='nei')return f.gSk||1;const d=(f.attr[s]||0)-stRef(f);return Math.max(.5,1+.008*d+((f.gs&&f.gs.skill)||0)/100)}
/* 6.6: str used to count twice on skills: once in f.dm (4.1, +1% per str point on every hit) and again as the
   scaling stat of str skills. Now a skill scales only with its own stat (str/agi/nei, 0.8% per point); the str part
   of f.dm stays on normal attacks and feints (k 'atk'). dtStrPart6 is exactly the str factor stDerive (07) put in f.dm,
   gear atk% and every other dm buff stay on skills. */
function dtStrPart6(f){if(!f||!f.attr)return 1;const ga=((f.gs&&f.gs.atk)||0)/100,d=(f.attr.str||0)-stRef(f);
 return Math.max(.5,1+.01*d+ga)/Math.max(.5,1+ga)}
function dtMul6(f,k){if(!f||k==='atk'||f.dummy||leg6()||!f.attr)return 1;const D=dtOf6(f,k);if(!D)return 1;
 const gi=f.gSk||1,ge=D.t==='internal'?gi:dtStat6(f,D.s),m=D.t==='internal'?1:D.t==='external'?ge/gi:(ge+gi)/2/gi;
 return m/dtStrPart6(f)}
function dtDef6(g){if(!g||!g.attr||leg6())return {e:0,i:0};const R=stRef(g),d=s=>(g.attr[s]||0)-R;
 return {e:clamp(.002*d('con')+.001*d('str'),-.08,.2),i:clamp(.002*d('spi')+.001*d('nei'),-.08,.2)}}
function dtHitType6(a,o){o=o||{};return o.dt6||(o.melee||o.feint?'external':o.dot?'internal':(a&&a._dt6)||'external')}
function dtRed6(a,g,o){if(leg6()||!g||g.dummy||!g.attr||(o&&(o.refl||o.bolt6)))return 1;const t=dtHitType6(a,o),D=dtDef6(g);
 return 1-(t==='external'?D.e:t==='internal'?D.i:(D.e+D.i)/2)}
function attrMul6(f){if(!f||f.dummy||leg6())return 1;return 1+attrPct6(f)/100}
function syn6(f){if(!f)return null;const ng=ngOf(f),at=attrOf6(f);return ng===at?ng:null}
function pgMul6(a){let m=1;if(leg6())return 1;try{if(syn6(a)==='yang')m*=1.15;if(reachOf6(a).heavy)m*=1.25}catch(e){}return m}
/* bots use the neigong that matches their main set (adaptive keeps the school's own) */
function botNg6(b){if(!b||b.isP||b.dummy||b.ngLock6||leg6())return;const at=attrOf6(b);const k=at==='adaptive'?(b.ng||NGDEF[b.sc]):at;if(NG[k]&&b.ng!==k){b.ng=k;b.ngPick=k;b.yangHits=0}}
function attrBadge6(at,small){const A=ATTR6N[at]||ATTR6N.taiji;const s=document.createElement('span');s.className='atb6 '+A.cl+(small?' sm':'');s.textContent=small?A.ch:'['+A.ch+' '+A.n+']';return s}
function attrLine6(f){f=f||P;const at=attrOf6(f),ng=ngOf(f),p=attrPct6(f),sy=syn6(f);return{at,ng,p,sy,txt:'ชุดนี้ธาตุ '+ATTR6N[at].n+' · ปราณ'+NG[ng].n+' · ดาเมจ +'+p+'%'+(sy?' · ประสาน: '+SYN6[sy]:'')}} /* keeps sword damage per second the same as before (.36 s swings instead of .30) */
function needleSet6(f){return (f.sc==='moon'&&(f.set|0)===2)||(f.sc==='venom'&&(f.set|0)===0)}
function reachOf6(f){if(!f)return REACH6.sword;if(f.lfSet&&REACHF6[f.lfSet])return REACHF6[f.lfSet];if(f.lg&&REACHL6[f.lg])return REACHL6[f.lg];
 if(!f.lfSet&&!f.lg&&needleSet6(f))return REACH6.needle;return REACH6[f.wep]||REACH6.sword}
startSwing=function(f){unstealth(f);const R=reachOf6(f);const tg=aimTarget(f,Math.max(150,R.rng+40));if(tg)f.fa=Math.atan2(tg.y-f.y,tg.x-f.x);
 if(gt-f.lastAtk>.8+R.cd)f.combo=0;f.swing=f.combo;f.combo=(f.combo+1)%3;f.lastAtk=gt;
 f.atkDur=R.cd*(f.swing===2?1.35:1);f.atkT=f.atkDur;f.swingT=0;f.hitDone=false;f.med=false;
 if(!R.proj){const st=leg6()?8:4;tryMove(f,Math.cos(f.fa)*st,Math.sin(f.fa)*st)}sfxAt(f,'swing')};
function proj6(f,R,dmg,a,extra){const P0=R.proj||{spd:600,r:5,k:'knife'};const sx=f.x+Math.cos(a)*((f.r||14)+6),sy=f.y+Math.sin(a)*((f.r||14)+6);
 PROJ6.push(Object.assign({x:sx,y:sy,vx:Math.cos(a)*P0.spd,vy:Math.sin(a)*P0.spd,a,own:f,dmg,r:P0.r,k:P0.k,blast:P0.blast||0,life:(R.range6||R.rng)/P0.spd,maxLife:(R.range6||R.rng)/P0.spd,hit:new Set(),c:vfxOf(f).rgb},extra||{}))}
swingHit=function(f){const R=reachOf6(f),vf=vfxOf(f),lv=f.sl&&f.sl.atk|0,L69=!leg6(),rng=L69?R.rng+(f.swing===2?4:0):R.rng+(f.swing===2?8:0)+lv*2,half=R.arc*Math.PI/360;
 const base=[9,9,15][f.swing]*R.dmg*K6*pw(f,'atk');let hit=false;
 if(R.proj){const a=f.fa;proj6(f,Object.assign({},R,{range6:rng}),base,a);if(R.ship){sfx6&&f.isP?sfx6('cannon'):0;RFX6.push({k:'muzzle',x:f.x+Math.cos(a)*(f.r+10),y:f.y+Math.sin(a)*(f.r+10)-20,a,life:.18,max:.18,c:'150,230,255'})}
  else{if(f.swing===2){proj6(f,Object.assign({},R,{range6:rng}),base*.5,a-.14);proj6(f,Object.assign({},R,{range6:rng}),base*.5,a+.14)}if(f.isP)sfx6('knife')}
  fxs.push({k:'slash',x:f.x,y:f.y,a:f.fa,s:f.swing,st:vf.st,life:.12,max:.12,r:30,c:vf.rgb});return}
 fxs.push({k:'slash',x:f.x,y:f.y,a:f.fa,s:f.swing,st:vf.st,life:.22,max:.22,r:rng,c:vf.rgb,v69:L69?1:0});
 RFX6.push({k:R.wave?'wave':'arc',x:f.x,y:f.y,a:f.fa,r:rng,half,life:R.wave?.3:.16,max:R.wave?.3:.16,c:vf.rgb});if(R.wave&&f.isP)sfx6('wave');
 if(vf.st==='petal_fan'||vf.st==='frost_palm'||vf.st==='needle_ray'){for(let i=0;i<4;i++){const an=f.fa+rand(-.7,.7),sp=rand(60,150);addP(f.x+Math.cos(an)*18,f.y-20+Math.sin(an)*12,Math.cos(an)*sp,Math.sin(an)*sp*.6-10,.35,.35,vf.pt,rand(2.2,3.8),30,true)}}
 const cr=R.pierce?.15:0;if(cr)f.gCrit=(f.gCrit||0)+cr;
 try{for(const g of TGT(f)){if(g===f||g.dead)continue;const dx=g.x-f.x,dy=g.y-f.y,d=Math.hypot(dx,dy);const gr=g.r||14;
  if(d<rng+gr&&(d<(f.r||14)+gr||angDiff(Math.atan2(dy,dx),f.fa)<half+Math.atan2(gr,Math.max(d,1)))){
   const o={melee:true};if(R.slow)o.slow=[.35,R.slow];if(R.mist&&f.swing===2)o.dotSet=[2+f.L*.25,2];
   hurt(f,g,base,f.swing===2?(R.heavy?340:260):120,Math.atan2(dy,dx),R.beast?.2:.16,o);hit=true}}}finally{if(cr)f.gCrit-=cr}
 if(R.knife&&f.swing===2){proj6(f,{rng:R.knife,proj:{spd:700,r:5,k:'knife'}},base*.45,f.fa)}
 if(!inSafe(f.x,f.y))hitObs(f,f.x,f.y,rng,base*(R.beast?1.45:1),L69?{arcA:f.fa,arcHalf:half,tight:true,max:SMALL69[f.lfSet||f.lg?'':f.wep]&&!R.beast?1:0,fire:f.sc==='fire',rockBreak:R.beast?true:undefined}:{arcA:f.fa,fire:f.sc==='fire',rockBreak:R.beast?true:undefined});
 if(R.mist)RFX6.push({k:'mist',x:f.x+Math.cos(f.fa)*rng*.55,y:f.y+Math.sin(f.fa)*rng*.55,r:rng*.45,life:.45,max:.45,c:'200,40,60'});
 if(hit&&f.swing===2&&f.sc==='cloud'&&!f.lg&&!f.lfSet){const t=tier(f.L),q=6+t*2,r=.5+t*.1;f.qi=Math.min(f.mqi,f.qi+q);for(const k of setK90())f.cd[k]=(f.cd[k]||0)-r;if(f.isP)txt(f.x,f.y-80,'+'+q+' ลมปราณ','#9fe8ff',12)}};
function proj6Tick(dt){if(!leg6())return proj6Tick69(dt);for(let i=PROJ6.length-1;i>=0;i--){const p=PROJ6[i];p.life-=dt;const ox=p.x,oy=p.y;p.x+=p.vx*dt;p.y+=p.vy*dt;let end=p.life<=0;
 const own=p.own;if(!own||own.dead&&!own.isP)end=true;
 if(!end&&tAt(Math.floor(p.x/TILE),Math.floor(p.y/TILE))===T.ROCK)end=true;
 if(!end){for(const g of TGT(own)){if(g===own||g.dead||p.hit.has(g))continue;if(Math.hypot(g.x-p.x,g.y-p.y)<(g.r||14)+p.r){p.hit.add(g);
   if(p.blast){end=true;break}hurt(own,g,p.dmg,90,p.a,.1,{proj6:1});if(p.k!=='knife'){end=true;break}}}}
 if(end){if(p.blast){RFX6.push({k:'blast',x:p.x,y:p.y,r:p.blast,life:.35,max:.35,c:p.c||'150,230,255'});for(const g of TGT(own)){if(g===own||g.dead)continue;const d=Math.hypot(g.x-p.x,g.y-p.y);if(d<p.blast+(g.r||14))hurt(own,g,p.dmg*(d<20?1:.75),200,Math.atan2(g.y-p.y,g.x-p.x),.12,{proj6:1})}
   if(nearC(p.x,p.y))shake(4);if(!inSafe(p.x,p.y))hitObs(own,p.x,p.y,p.blast,p.dmg*.6,{rockBreak:true})}PROJ6.splice(i,1)}}
 for(let i=RFX6.length-1;i>=0;i--){RFX6[i].life-=dt;if(RFX6[i].life<=0)RFX6.splice(i,1)}}

/* [Claude 6.9] weapons that hit at most 1 tree per swing */
var SMALL69={fist:1,palm:1,claw:1,dagger:1,sword:1,spear:1};
/* [Claude 6.9] end of a projectile's power: last 25% of its range fades and hits for 100% -> 80%, then it breaks into small qi motes */
function projFrac69(p){return p.maxLife>0?clamp(p.life/p.maxLife,0,1):1}
function projFall69(p){const q=projFrac69(p);return q<.25?.8+.2*(q/.25):1}
function projAlpha69(p){const q=projFrac69(p);return q<.25?Math.max(.08,q/.25):1}
function dissip69(x,y,col,big){if(!nearC(x,y))return;const n=Math.ceil((big?10:6)*fxQ);for(let j=0;j<n;j++){const an=Math.random()*TAU,sp=rand(25,80);addP(x+rand(-5,5),y-18+rand(-5,5),Math.cos(an)*sp,Math.sin(an)*sp*.6-15,rand(.3,.55),.5,col||'#cfefff',rand(1.4,2.6),0,true)}
 RFX6.push({k:'diss',x,y:y-18,r:big?22:14,life:.3,max:.3,c:col69(col)})}
function col69(c){if(!c)return '220,240,255';if(c[0]!=='#')return c;const n=parseInt(c.length===4?c[1]+c[1]+c[2]+c[2]+c[3]+c[3]:c.slice(1,7),16);return ((n>>16)&255)+','+((n>>8)&255)+','+(n&255)}
function proj6Tick69(dt){for(let i=PROJ6.length-1;i>=0;i--){const p=PROJ6[i];p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;let end=p.life<=0,wall=false;
 const own=p.own;if(!own||own.dead&&!own.isP)end=true;
 if(!end&&solidAt69(p.x,p.y,p.r||4,p.blast?true:false)){end=true;wall=true}
 if(!end&&!inSafe(p.x,p.y)){if(!p.hitO)p.hitO=new Set();if(hitObs(own,p.x,p.y,Math.max(5,p.r||5),p.dmg*.6,{set:p.hitO,rockBreak:!!p.blast})){end=true;wall=true}}
 if(!end){for(const g of TGT(own)){if(g===own||g.dead||p.hit.has(g))continue;if(Math.hypot(g.x-p.x,g.y-p.y)<(g.r||14)+p.r){p.hit.add(g);
   if(p.blast){end=true;break}hurt(own,g,p.dmg*projFall69(p),90,p.a,.1,{proj6:1});if(p.k!=='knife'){end=true;break}}}}
 if(end){if(p.blast){const fall=projFall69(p);RFX6.push({k:'blast',x:p.x,y:p.y,r:p.blast,life:.35,max:.35,c:p.c||'150,230,255'});for(const g of TGT(own)){if(g===own||g.dead)continue;const d=Math.hypot(g.x-p.x,g.y-p.y);if(d<p.blast+(g.r||14))hurt(own,g,p.dmg*fall*(d<20?1:.75),200,Math.atan2(g.y-p.y,g.x-p.x),.12,{proj6:1})}
   if(nearC(p.x,p.y))shake(4);if(!inSafe(p.x,p.y))hitObs(own,p.x,p.y,p.blast,p.dmg*.6,{rockBreak:true})}
  else if(p.life<=0||wall)dissip69(p.x,p.y,p.c,false);PROJ6.splice(i,1)}}
 for(let i=RFX6.length-1;i>=0;i--){RFX6[i].life-=dt;if(RFX6[i].life<=0)RFX6.splice(i,1)}}

/* ==== [Claude 8.7] BEGIN 08f-merge (code that lived in 08f up to v8.6.16; installed by 08f in the old order) ==== */
/* [B23] startSwing ติดแท็ก external · was 08f lines 198–204 */
function m87_startSwingExternal(K) {
 'use strict';
 var isOn = K.isOn;
 var _ss86;
 return function () {
 /* [B23] Restore `f._dt6 = 'external'` lost in 04's phase 6.8 `startSwing` overwrite */
 if (typeof startSwing === 'function') {
 _ss86 = startSwing;
 startSwing = function (f) {
 if (isOn() && f) f._dt6 = 'external';
 return _ss86.apply(this, arguments);
 };
 }
 };
}

/* [B42-B43] หลุดขอบน้ำ + บินข้ามน้ำ · was 08f lines 216–281 */
function m87_waterEdge(K) {
 'use strict';
 var isOn = K.isOn;
 var _ca86w, _rw86w;
 /* [B42 & B43] Water-Edge Unstick + Flying Mounts / Luo Feng Ship Water Flight Fix */
 function isWaterFlying86(f) {
 if (!f) return false;
 if (f.lfSet === 'mount') return true;
 if (f.isP && typeof RIDE6 === 'object' && RIDE6 && RIDE6.on && typeof S6 === 'object' && S6 && S6.mount && typeof MNT6 === 'object' && MNT6 && MNT6[S6.mount] && MNT6[S6.mount].water) {
 return true;
 }
 return false;
 }
 K.export({ isWaterFlying86: isWaterFlying86 });
 return function () {
 if (typeof canAt === 'function') {
 _ca86w = canAt;
 canAt = function (f, x, y) {
 if (isOn() && f && f.lfSet !== 'mount' && isWaterFlying86(f)) {
 var qf0 = f.qgRun, gf0 = f.qg;
 f.qgRun = true; f.qg = Math.max(1, gf0 || 0);
 try { return _ca86w.call(this, f, x, y); }
 finally { f.qgRun = qf0; f.qg = gf0; }
 }
 var ok = _ca86w.apply(this, arguments);
 if (ok || !isOn() || !f) return ok;
 try {
 if (typeof onWaterAt !== 'function' || typeof RING === 'undefined' || !RING) return false;
 if (onWaterAt(x, y)) return false;
 var r = f.r || 14;
 var dx = x - f.x, dy = y - f.y;
 if (dx * dx + dy * dy > (r + 24) * (r + 24)) return false;
 var wx = 0, wy = 0, curTouch = onWaterAt(f.x, f.y);
 for (var i = 0; i < RING.length; i++) {
 var a = RING[i][0], b = RING[i][1];
 if (onWaterAt(f.x + a * r, f.y + b * r)) {
 curTouch = true;
 wx += a;
 wy += b;
 }
 }
 if (!curTouch) return false;
 if (dx * wx + dy * wy > 1e-6) return false;
 var q0 = f.qgRun, g0 = f.qg;
 f.qgRun = true;
 f.qg = Math.max(1, g0 || 0);
 try {
 return _ca86w.call(this, f, x, y);
 } finally {
 f.qgRun = q0;
 f.qg = g0;
 }
 } catch (e) {
 return false;
 }
 };
 }
 if (typeof rescueWater === 'function') {
 _rw86w = rescueWater;
 rescueWater = function (f) {
 if (isOn() && f) {
 if (isWaterFlying86(f)) return;
 if (f.isP && f._wasFlyW86 && (f.qg || 0) > 5) {
 f.qgRun = true;
 f._wasFlyW86 = false;
 return;
 }
 }
 return _rw86w.apply(this, arguments);
 };
 }
 };
}

/* [B52] wepSync เข็มลับ · was 08f lines 343–365 */
function m87_wepSyncNeedle(K) {
 'use strict';
 var hasDom = K.hasDom, isOn = K.isOn;
 var _wsy86;
 return function () {
 /* [B52] Allow `needle` (เข็มลับ) set weapons to satisfy Needle sets (Moon Set 3 / Venom Set 1) in wepSync */
 if (typeof wepSync === 'function') {
 _wsy86 = wepSync;
 wepSync = function (f, ann) {
 var r = _wsy86.apply(this, arguments);
 try {
 if (!isOn() || !f || !f.isP || !f.noWep) return r;
 if (typeof needleSet6 === 'function' && needleSet6(f) && typeof GEAR === 'object' && GEAR && GEAR.eq) {
 var e = GEAR.eq, m = e.main, o = e.off;
 if (m && m.t === 'needle') {
 f.noWep = false; f.wep = 'needle';
 if (typeof itemBase === 'function') f.gWa = 1 + ((itemBase(m).wa || 0) / 100);
 } else if (o && o.t === 'needle') {
 e.main = o; if (m) e.off = m; else delete e.off;
 f.noWep = false; f.wep = 'needle';
 if (typeof itemBase === 'function') f.gWa = 1 + ((itemBase(e.main).wa || 0) / 100);
 GEAR.sum = null; if (typeof gearCalc === 'function') gearCalc(); if (typeof gSave === 'function') gSave();
 }
 if (!f.noWep && hasDom() && document.body && document.body.classList) document.body.classList.remove('nowep');
 }
 } catch (e) {}
 return r;
 };
 }
 };
}

/* [F4] defineDual86 · was 08f lines 828–849 */
function m87_balanceDual(K) {
 'use strict';
 var isOn = K.isOn;
 /* ============================================================================
 * [F4] COMBAT PACING, MOVEMENT, WEAPON ATTACK SPEED & SKILL BALANCE OVERHAUL
 * - Uses configurable dual-getters (`defineDual86`) so ST_LEGACY / UI86.setOn(false)
 * automatically restores 100% of original pre-v8.6.8 numbers!
 * ============================================================================ */
 function defineDual86(obj, key, newVal) {
 if (!obj || typeof obj !== 'object') return false;
 var desc = Object.getOwnPropertyDescriptor(obj, key);
 if (desc && desc.configurable === false) return false;
 var hasGetter = !!(desc && typeof desc.get === 'function');
 var oldVal = hasGetter ? undefined : (desc ? desc.value : obj[key]);
 var oldGet = hasGetter ? desc.get : null;
 var oldSet = (desc && typeof desc.set === 'function') ? desc.set : null;
 Object.defineProperty(obj, key, {
 configurable: true,
 enumerable: true,
 get: function () {
 if (isOn()) return newVal;
 return oldGet ? oldGet.call(this) : oldVal;
 },
 set: function (v) {
 if (oldSet) oldSet.call(this, v);
 else oldVal = v;
 }
 });
 return true;
 }
 K.export({ defineDual86: defineDual86 });
 return function () {};
}

/* [F4] ติดตั้งสมดุลความเร็ว/อาวุธ/ท่า · was 08f lines 1001–1105 */
function m87_balanceInstall(K) {
 'use strict';
 var isOn = K.isOn;
 var defineDual86 = K.lazy('defineDual86');
 var _dc86pace;
 function installCombatBalance86() {
 try {
 if (typeof SCH === 'object' && SCH) {
 for (var scK in K.BALANCE86.walkSpeed) {
 if (SCH[scK]) defineDual86(SCH[scK], 'speed', K.BALANCE86.walkSpeed[scK]);
 }
 for (var dk in K.BALANCE86.dash) {
 if (SCH[dk] && SCH[dk].dash) {
 defineDual86(SCH[dk].dash, 'cd', K.BALANCE86.dash[dk].cd);
 defineDual86(SCH[dk].dash, 'rng', K.BALANCE86.dash[dk].rng);
 }
 }
 for (var fk in K.BALANCE86.feint) {
 if (SCH[fk] && SCH[fk].feint) {
 defineDual86(SCH[fk].feint, 'cd', K.BALANCE86.feint[fk].cd);
 defineDual86(SCH[fk].feint, 'rng', K.BALANCE86.feint[fk].rng);
 if (K.BALANCE86.feint[fk].spd) defineDual86(SCH[fk].feint, 'spd', K.BALANCE86.feint[fk].spd);
 }
 }
 for (var skKey in K.BALANCE86.skills) {
 var parts = skKey.split('.');
 var scObj = SCH[parts[0]];
 var stObj = scObj && scObj.sets && scObj.sets[+parts[1]];
 var skObj = stObj && stObj.sk && stObj.sk[parts[2]];
 if (!skObj) continue;
 var patch = K.BALANCE86.skills[skKey];
 for (var prop in patch) defineDual86(skObj, prop, patch[prop]);
 }
 }
 if (typeof MNT6 === 'object' && MNT6) {
 for (var mk in K.BALANCE86.mountSpd) {
 if (MNT6[mk]) defineDual86(MNT6[mk], 'spd', K.BALANCE86.mountSpd[mk]);
 }
 }
 if (typeof QG === 'object' && QG) {
 defineDual86(QG, 'spd', K.BALANCE86.qgSpd);
 }
 if (typeof REACH6 === 'object' && REACH6) {
 for (var wk in K.BALANCE86.weapons) {
 var wb = K.BALANCE86.weapons[wk];
 if (REACH6[wk]) {
 defineDual86(REACH6[wk], 'cd', wb.cd);
 defineDual86(REACH6[wk], 'dmg', wb.dmg);
 if (wb.projSpd && REACH6[wk].proj) defineDual86(REACH6[wk].proj, 'spd', wb.projSpd);
 }
 if (typeof WEP === 'object' && WEP && WEP[wk]) {
 defineDual86(WEP[wk], 'spd', +(0.3 / wb.cd).toFixed(3));
 }
 }
 }
 if (typeof REACHL6 === 'object' && REACHL6) {
 for (var lk in K.BALANCE86.legendWep) {
 if (REACHL6[lk]) {
 defineDual86(REACHL6[lk], 'cd', K.BALANCE86.legendWep[lk].cd);
 defineDual86(REACHL6[lk], 'dmg', K.BALANCE86.legendWep[lk].dmg);
 }
 }
 }
 } catch (e) {}
 }
 function refreshAllFighterSpeeds86() {
 try {
 if (typeof applyStats !== 'function') return;
 if (typeof P === 'object' && P && P.sc) applyStats(P);
 if (typeof fighters !== 'undefined' && Array.isArray(fighters)) {
 for (var i = 0; i < fighters.length; i++) {
 var f = fighters[i];
 if (!f || f === P || !f.sc) continue;
 var rHp = f.mhp ? f.hp / f.mhp : 1;
 applyStats(f);
 if (f.mhp > 0 && !f.dead) f.hp = Math.min(f.mhp, Math.max(1, Math.round(f.mhp * rHp)));
 }
 }
 } catch (e) {}
 }
 K.export({ refreshAllFighterSpeeds86: refreshAllFighterSpeeds86 });
 return function () {
 installCombatBalance86();
 refreshAllFighterSpeeds86();
 /* Smooth Dash/Leap/Spin combat tempo hook inside doCast */
 if (typeof doCast === 'function') {
 _dc86pace = doCast;
 doCast = function (f, c, I) {
 var d0 = f ? (f.dashT || 0) : 0;
 var a0 = f ? (f.airT || 0) : 0;
 var s0 = f ? (f.spinT || 0) : 0;
 var r = _dc86pace.apply(this, arguments);
 try {
 if (!isOn() || !f || !c || !c.k) return r;
 if (d0 <= 0 && f.dashT > 0 && f.dashSp === 650) {
 var distD = f.dashT * 650;
 f.dashSp = K.BALANCE86.dashSp;
 f.dashT = distD / K.BALANCE86.dashSp;
 }
 if (a0 <= 0 && f.airT > 0 && Math.abs((f.airD || 0) - 0.46) < 0.01) {
 f.airT = f.airD = K.BALANCE86.leapAirD;
 }
 if (s0 <= 0 && f.spinT > 0 && Math.abs(f.spinT - 0.62) < 0.02) {
 f.spinT = K.BALANCE86.spinDur;
 }
 } catch (e) {}
 return r;
 };
 }
 };
}

/* [F2] ยกเลิกการ์ดตี + การ์ดกลับเอง · was 08f lines 1441–1645 */
function m87_guardCancel(K) {
 'use strict';
 var byId = K.byId, hasDom = K.hasDom, isOn = K.isOn;
 var gcAtkTapTs86, bA86, resetChordMouse86, _pi86gc;
 function triggerAtkTap86() {
 K.gcAtkTap86 = true;
 gcAtkTapTs86 = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
 }
 function isUiControlTarget86(target) {
 if (!target || typeof target.closest !== 'function') return false;
 return !!target.closest('button, a, input, select, textarea, #mm, #zn, #zmRow, #qt6, #qt6Tog, #tools, #uied, #npc86Dlg, #mm611, #me, #board, #right, #war84Bar, #lfBar, #buffs, #hudTopCenter, #jh67Hud, #pad, #stick, #sz, .scr');
 }
 function updateMouseWorld86(e) {
 try {
 if (typeof camX === 'number' && typeof camY === 'number' && typeof scale === 'number' && scale > 0 && typeof e.clientX === 'number') {
 mouseW = {
 x: camX + (e.clientX - window.innerWidth / 2) / scale,
 y: camY + (e.clientY - window.innerHeight / 2) / scale
 };
 }
 } catch (_) {}
 }
 function syncButtons86(e, allowPress) {
 if (!isOn() || typeof e.buttons !== 'number') return;
 var btns = e.buttons | 0;
 var prev = K.gcPrevBtns86;
 K.gcPrevBtns86 = btns;

 var leftNow = (btns & 1) !== 0;
 var rightNow = (btns & 2) !== 0;
 var leftPrev = (prev & 1) !== 0;
 var inPlay = (typeof state === 'string' && state === 'play');
 var uiHit = isUiControlTarget86(e.target);

 if (!rightNow) {
 if (K.gcMouseParry86) {
 K.gcMouseParry86 = false;
 try { if (typeof mouseParry !== 'undefined') mouseParry = false; } catch (_) {}
 }
 } else if (allowPress && inPlay && !uiHit) {
 K.gcMouseParry86 = true;
 try { if (typeof mouseParry !== 'undefined') mouseParry = true; } catch (_) {}
 }

 if (!leftNow) {
 if (K.gcMouseAtk86) {
 K.gcMouseAtk86 = false;
 try { if (typeof mouseAtk !== 'undefined') mouseAtk = false; } catch (_) {}
 }
 } else if (allowPress && inPlay && !uiHit) {
 if (!leftPrev || !K.gcMouseAtk86) triggerAtkTap86();
 K.gcMouseAtk86 = true;
 try { if (typeof mouseAtk !== 'undefined') mouseAtk = true; } catch (_) {}
 updateMouseWorld86(e);
 }
 }
 function canCastOutOfGuard86(f, c) {
 if (!f || !c || !c.k || typeof skOf !== 'function') return false;
 var k = c.k;
 if (k === 'dash') return true;
 var S = skOf(f, k);
 if (!S) return false;
 if (f.noWep && (k === 's1' || k === 's2' || k === 's3' || k === 'ult')) return false;
 var isLeg = !!(f.lg && typeof LGS === 'object' && LGS && LGS[f.lg]);
 if (!f.lfPlay && !isLeg && ((f.sl && f.sl[k]) | 0) < 1) return false;
 if (isLeg && typeof lgLocked === 'function' && lgLocked(f, k)) return false;
 if (f.cd && (f.cd[k] || 0) > 0) return false;
 if ((f.silT || 0) > 0) return false;
 if ((S.t === 'dash' || S.t === 'blink') && ((f.rootT || 0) > 0 || (f.bellT || 0) > 0)) return false;
 if (isUlt90(f, k)) {
 if ((f.rage || 0) < (f.mRage || 100)) return false;
 } else if ((f.qi || 0) < (S.cost || 0)) {
 return false;
 }
 if (S.aim === 'lock' && typeof lockPick === 'function') {
 if (!lockPick(f, (S.rng || 220) * 1.05, c.dx, c.dy)) return false;
 }
 return true;
 }
 K.export({ canCastOutOfGuard86: canCastOutOfGuard86 });
 return function () {
 /* ============================================================================
 * [F2] GUARD-CANCEL ATTACK / SKILL & AUTO-RESUME PARRY WHILE HELD (PC + MOBILE)
 * - Captures W3C chorded mouse buttons (holding Right-Click + clicking Left-Click)
 * across BOTH `pointermove`/`mousemove` (`e.buttons` bitmask 2 -> 3) AND capture-phase
 * `mousedown`/`pointerdown` on `window`, so Chrome/Edge/Firefox/Opera/touchpads
 * ALL trigger 100% reliably regardless of school/weapon (including 360° Staff/Sabre).
 * ============================================================================ */
 K.gcMouseAtk86 = false;
 K.gcMouseParry86 = false;
 K.gcPrevBtns86 = 0;
 K.gcAtkTap86 = false;
 gcAtkTapTs86 = 0;
 if (hasDom() && typeof addEventListener === 'function') {
 /* Capture-phase window listeners: catches BOTH standard clicks AND W3C chorded buttons (Right held + Left click) */
 addEventListener('mousedown', function (e) {
 if (!isOn() || typeof state !== 'string' || state !== 'play') return;
 if (isUiControlTarget86(e.target)) return;
 if (e.button === 0) {
 K.gcMouseAtk86 = true;
 triggerAtkTap86();
 try { if (typeof mouseAtk !== 'undefined') mouseAtk = true; } catch (_) {}
 updateMouseWorld86(e);
 } else if (e.button === 2) {
 K.gcMouseParry86 = true;
 try { if (typeof mouseParry !== 'undefined') mouseParry = true; } catch (_) {}
 updateMouseWorld86(e);
 }
 if (typeof e.buttons === 'number') syncButtons86(e, true);
 }, true);

 addEventListener('mouseup', function (e) {
 if (e.button === 0) {
 K.gcMouseAtk86 = false;
 try { if (typeof mouseAtk !== 'undefined') mouseAtk = false; } catch (_) {}
 } else if (e.button === 2) {
 K.gcMouseParry86 = false;
 try { if (typeof mouseParry !== 'undefined') mouseParry = false; } catch (_) {}
 }
 if (typeof e.buttons === 'number') syncButtons86(e, false);
 }, true);

 addEventListener('pointerdown', function (e) {
 if (!isOn() || e.pointerType !== 'mouse' || typeof state !== 'string' || state !== 'play') return;
 if (isUiControlTarget86(e.target)) return;
 if (e.button === 0) {
 K.gcMouseAtk86 = true;
 triggerAtkTap86();
 try { if (typeof mouseAtk !== 'undefined') mouseAtk = true; } catch (_) {}
 updateMouseWorld86(e);
 } else if (e.button === 2) {
 K.gcMouseParry86 = true;
 try { if (typeof mouseParry !== 'undefined') mouseParry = true; } catch (_) {}
 updateMouseWorld86(e);
 }
 if (typeof e.buttons === 'number') syncButtons86(e, true);
 }, true);

 /* CRITICAL W3C Pointer Events Chorded Button Fix:
 * When Right-Click is already held (`buttons = 2`), pressing Left-Click does NOT fire `pointerdown`;
 * browsers fire `pointermove` with `button = 0, buttons = 3`! Syncing `e.buttons` here catches it 100%. */
 addEventListener('pointermove', function (e) {
 if (!isOn() || e.pointerType !== 'mouse') return;
 if (typeof e.buttons === 'number') syncButtons86(e, true);
 }, true);

 addEventListener('mousemove', function (e) {
 if (!isOn()) return;
 if (typeof e.buttons === 'number') syncButtons86(e, true);
 }, true);

 addEventListener('pointerup', function (e) {
 if (e.pointerType !== 'mouse') return;
 if (typeof e.buttons === 'number') {
 syncButtons86(e, false);
 } else {
 if (e.button === 0) K.gcMouseAtk86 = false;
 else if (e.button === 2) K.gcMouseParry86 = false;
 }
 }, true);

 addEventListener('keydown', function (e) {
 if (!isOn() || e.repeat || typeof state !== 'string' || state !== 'play') return;
 var k = (e.key || '').toLowerCase();
 var act = (typeof KBC === 'object' && KBC && e.code) ? KBC[e.code] : '';
 if (k === 'j' || act === 'atk') triggerAtkTap86();
 }, true);

 bA86 = byId('bA');
 if (bA86 && bA86.addEventListener) {
 bA86.addEventListener('pointerdown', function () {
 if (isOn() && typeof state === 'string' && state === 'play') triggerAtkTap86();
 });
 }

 /* [B40] Reset chorded mouse states if window loses focus or tab hides (prevents stuck guard/attack) */
 resetChordMouse86 = function () {
 K.gcMouseAtk86 = false;
 K.gcMouseParry86 = false;
 K.gcAtkTap86 = false;
 K.gcPrevBtns86 = 0;
 try { if (typeof mouseAtk !== 'undefined') mouseAtk = false; } catch (_) {}
 try { if (typeof mouseParry !== 'undefined') mouseParry = false; } catch (_) {}
 };
 addEventListener('blur', resetChordMouse86);
 if (document && document.addEventListener) {
 document.addEventListener('visibilitychange', function () {
 if (document.hidden) resetChordMouse86();
 });
 }
 }
 /* Sync chorded mouse state & fast-tap buffer into playerI() */
 if (typeof playerI === 'function') {
 _pi86gc = playerI;
 playerI = function () {
 var inp = _pi86gc.apply(this, arguments);
 if (!isOn() || !inp) return inp;
 if (K.gcAtkTap86) {
 var nowMs = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
 if (nowMs - gcAtkTapTs86 > 240) K.gcAtkTap86 = false;
 }
 if (K.gcMouseParry86) {
 inp.parry = true;
 if (inp.pdir == null && typeof mouseW === 'object' && mouseW && typeof P === 'object' && P) {
 inp.pdir = Math.atan2(mouseW.y - P.y, mouseW.x - P.x);
 }
 }
 if (K.gcMouseAtk86 || K.gcAtkTap86) inp.atk = true;
 return inp;
 };
 }
 };
}

/* [F9] ล็อคเป้าอัจฉริยะ · was 08f lines 5371–5548 */
function m87_targetLock(K) {
 'use strict';
 var byId = K.byId, escHtml = K.escHtml, hasDom = K.hasDom, isOn = K.isOn, isWarNow = K.isWarNow;
 var closeWarResultModal86 = K.lazy('closeWarResultModal86'), scrubBrandText86 = K.lazy('scrubBrandText86');
 var _lp86f9, _nf86f9, _dgf86lock;
 /* ============================================================================
 * [F9] SMART TARGET-LOCK SYSTEM (`Tab` on PC + `🎯` Button on HUD/Mobile)
 * ============================================================================ */
 function isValidLockTarget86(f, g, maxDist) {
 if (!f || !g || g === f || g.dead || g.dummy) return false;
 if (typeof isAlly === 'function' && isAlly(f, g)) return false;
 if (typeof inSafe === 'function' && inSafe(g.x, g.y)) return false;
 if (typeof hidden === 'function' && hidden(g, f)) return false;
 if (g.stealthT > 0 && (!f.isP || g.warTeam === 'red' || !(typeof isAlly === 'function' && isAlly(f, g)))) return false;
 if (typeof npcSkip === 'function' && npcSkip(f, g)) return false;
 var d = Math.hypot(g.x - f.x, g.y - f.y);
 return d <= (maxDist || 720);
 }
 function clearTargetLock86() {
 if (typeof P === 'object' && P) P.lockTg86 = null;
 updateLockHud86();
 }
 function cycleTargetLock86(quiet) {
 if (!isOn() || typeof P !== 'object' || !P || P.dead || typeof fighters === 'undefined') return null;
 var cands = [];
 for (var i = 0; i < fighters.length; i++) {
 var g = fighters[i];
 if (!isValidLockTarget86(P, g, 560)) continue;
 var d = Math.hypot(g.x - P.x, g.y - P.y);
 var hpFrac = g.hp / Math.max(1, g.mhp);
 var prio = (g.rank === 'master' || (typeof isBoss6 === 'function' && isBoss6(g)) ? -350 : 0) + hpFrac * 220 + d * 0.65;
 cands.push({ g: g, prio: prio });
 }
 if (!cands.length) {
 clearTargetLock86();
 if (!quiet && typeof txt === 'function') txt(P.x, P.y - 78, 'ไม่มีศัตรูในระยะล็อคเป้า', '#cfd8d4', 12);
 return null;
 }
 cands.sort(function (a, b) { return a.prio - b.prio; });
 var curIdx = -1;
 for (var j = 0; j < cands.length; j++) if (cands[j].g === P.lockTg86) { curIdx = j; break; }
 var next = cands[(curIdx + 1) % cands.length].g;
 P.lockTg86 = next;
 P.lastTg = next;
 P.fa = Math.atan2(next.y - P.y, next.x - P.x);
 updateLockHud86();
 if (!quiet) {
 if (typeof sfx === 'function') sfx('pick');
 if (typeof txt === 'function') txt(next.x, next.y - 98, '🎯 ล็อคเป้า!', '#ffd95a', 13);
 }
 return next;
 }
 function ensureLockHud86() {
 if (!hasDom()) return { btn: null, bar: null };
 var host = byId('hudTopCenter') || byId('ui');
 if (!host) return { btn: null, bar: null };
 var btn = byId('bLock86');
 if (!btn) {
 btn = document.createElement('button');
 btn.id = 'bLock86';
 btn.type = 'button';
 btn.className = 'hide';
 btn.title = 'ล็อคเป้า / สลับเป้าศัตรู (กด Tab)';
 btn.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
 btn.addEventListener('mousedown', function (e) { e.stopPropagation(); });
 btn.addEventListener('click', function (e) {
 e.preventDefault(); e.stopPropagation();
 cycleTargetLock86();
 });
 (K.warCtlHost86() || host).appendChild(btn); /* [Claude 8.6.16] */
 }
 var bar = byId('tg86Bar');
 if (!bar) {
 bar = document.createElement('div');
 bar.id = 'tg86Bar';
 bar.className = 'hide';
 bar.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
 bar.addEventListener('mousedown', function (e) { e.stopPropagation(); });
 host.appendChild(bar);
 }
 return { btn: btn, bar: bar };
 }
 function updateLockHud86() {
 var els = ensureLockHud86();
 if (!els.btn || !els.bar) return;
 var inPlay = isOn() && typeof P === 'object' && P && !P.dead && (typeof state !== 'string' || state === 'play');
 if (inPlay && P.lockTg86 && !isValidLockTarget86(P, P.lockTg86, 740)) {
 P.lockTg86 = null;
 }
 var showBtn = inPlay && (isWarNow() || !!P.lockTg86 || (typeof DG === 'object' && !!DG));
 els.btn.classList.toggle('hide', !showBtn);
 els.btn.style.display = showBtn ? 'inline-flex' : 'none';
 els.btn.classList.toggle('on', !!(P && P.lockTg86));
 els.btn.textContent = (P && P.lockTg86) ? '🎯 สลับเป้า (Tab)' : '🎯 ล็อคเป้า (Tab)';

 var tg = (inPlay && P && P.lockTg86) ? P.lockTg86 : null;
 els.bar.classList.toggle('hide', !tg);
 els.bar.style.display = tg ? 'flex' : 'none';
 if (tg) {
 var pct = Math.max(0, Math.min(100, Math.round((tg.hp / Math.max(1, tg.mhp)) * 100)));
 var shN = (typeof sc === 'function' && sc(tg)) ? sc(tg).sh : (tg.sc || '');
 var nm = scrubBrandText86(tg.name || (shN + ' Lv.' + (tg.L || 1)));
 els.bar.innerHTML =
 '<span>🎯 ' + escHtml(nm) + ' (' + pct + '%)</span>' +
 '<span class="tg-hp"><i style="width:' + pct + '%"></i></span>' +
 '<button type="button" id="tg86Clr" title="ยกเลิกล็อคเป้า">✕</button>';
 var cb = els.bar.querySelector('#tg86Clr');
 if (cb) cb.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); clearTargetLock86(); });
 }
 }
 K.export({ clearTargetLock86: clearTargetLock86, cycleTargetLock86: cycleTargetLock86, updateLockHud86: updateLockHud86 });
 return function () {
 /* Hook lockPick & nearestFoe so manual lock takes top priority when target is in range */
 if (typeof lockPick === 'function') {
 _lp86f9 = lockPick;
 lockPick = function (f, R, dx, dy) {
 if (isOn() && f && f.isP && f.lockTg86 && (!dx && !dy)) {
 if (isValidLockTarget86(f, f.lockTg86, (R || 220) + (f.lockTg86.r || 14))) {
 return f.lockTg86;
 }
 }
 return _lp86f9.apply(this, arguments);
 };
 }
 if (typeof nearestFoe === 'function') {
 _nf86f9 = nearestFoe;
 nearestFoe = function (f, R) {
 if (isOn() && f && f.isP && f.lockTg86) {
 if (isValidLockTarget86(f, f.lockTg86, (R || 220) + (f.lockTg86.r || 14))) {
 return f.lockTg86;
 }
 }
 return _nf86f9.apply(this, arguments);
 };
 }
 /* Draw golden rotating crosshair reticle under locked target */
 if (typeof drawGroundFx === 'function') {
 _dgf86lock = drawGroundFx;
 drawGroundFx = function () {
 var r = _dgf86lock.apply(this, arguments);
 try {
 if (!isOn() || typeof P !== 'object' || !P || P.dead || !P.lockTg86 || typeof ctx !== 'object' || !ctx) return r;
 var tg = P.lockTg86;
 if (!isValidLockTarget86(P, tg, 740)) { P.lockTg86 = null; return r; }
 var t = (typeof gt === 'number') ? gt : 0;
 var pu = 1 + Math.sin(t * 8) * 0.09;
 ctx.save();
 ctx.translate(tg.x, tg.y + 2);
 ctx.strokeStyle = '#ffd95a'; ctx.lineWidth = 2.6;
 ctx.beginPath(); ctx.ellipse(0, 0, 27 * pu, 11.5 * pu, 0, 0, Math.PI * 2); ctx.stroke();
 ctx.strokeStyle = '#ff424e'; ctx.lineWidth = 2;
 for (var k = 0; k < 4; k++) {
 var a = k * (Math.PI / 2) + t * 2.2;
 ctx.beginPath();
 ctx.moveTo(Math.cos(a) * 24, Math.sin(a) * 10);
 ctx.lineTo(Math.cos(a) * 34, Math.sin(a) * 14.5);
 ctx.stroke();
 }
 ctx.restore();
 } catch (e) {}
 return r;
 };
 }
 if (hasDom() && typeof addEventListener === 'function') {
 addEventListener('keydown', function (e) {
 if (!isOn()) return;
 if (typeof state === 'string' && state === 'warres') {
 if (e.key === 'Escape' || e.code === 'Escape') {
 e.preventDefault(); e.stopImmediatePropagation();
 closeWarResultModal86();
 }
 return;
 }
 if (typeof state !== 'string' || state !== 'play' || e.repeat) return;
 if (e.key === 'Tab' || e.code === 'Tab') {
 e.preventDefault();
 e.stopPropagation();
 cycleTargetLock86();
 }
 }, true);
 }
 };
}
/* ==== [Claude 8.7] END 08f-merge ==== */
