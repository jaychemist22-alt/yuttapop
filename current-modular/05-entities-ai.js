/* ยุทธภพพเนจร v6 (v3-modular) · 05-entities-ai.js
   สร้างตัวละคร, AI บอท, ศิษย์ร่วมทาง, ศิษย์สำนัก/ยอดฝีมือ, ศึกบุก/ยึดเมือง, ดันเจี้ยน, บอสโลก, หลัวเฟิง + ยาน + GM
   ไฟล์ทั้งหมดโหลดด้วย <script src> ตามลำดับใน index.html และใช้ตัวแปรร่วมกัน (classic script, ไม่ใช่ ES module)
   ดูว่าฟังก์ชันไหนอยู่ไฟล์ไหนได้ใน FILE_MAP.md */


/* ---------- bot AI ---------- */
function threat(b){
 for(const g of fighters){if(g===b||g.dead)continue;const dx=b.x-g.x,dy=b.y-g.y,d=Math.hypot(dx,dy);
 if(d<100&&g.atkT>0&&g.swingT<.1&&angDiff(Math.atan2(dy,dx),g.fa)<1.2)return{x:-dy,y:dx,ub:false}}
 for(const s of slams){if(s.own!==b&&s.t<.4&&Math.hypot(b.x-s.x,b.y-s.y)<s.r+16)return{x:b.x-s.x+.01,y:b.y-s.y,ub:!!s.ult}}
 for(const p of projs){if(p.own===b)continue;const dx=b.x-p.x,dy=b.y-p.y,d=Math.hypot(dx,dy);if(d<170&&(dx*p.vx+dy*p.vy)/(d*p.spd)>.9)return{x:-p.vy,y:p.vx,ub:!!(p.feint||p.ult)}}
 return null;
}
function botI(b,dt){
 const A=b.ai,I={mx:0,my:0,atk:false,cast:null,parry:false};
 if(b.dead)return I;
 if(b.airCcT>0)return I;
 if(b.kdT>0){if(b.kdD-b.kdT>.25&&b.qg>=25&&Math.random()<dt*3){I.qg=true;const g=A.tg;if(g){I.mx=b.x-g.x;I.my=b.y-g.y}}return I}
 A.think-=dt;A.dodge-=dt;if(A.parryT>0){A.parryT-=dt;if(b.parryBreakT<=0&&b.parryE>0)I.parry=true;else A.parryT=0}
 if(inSafe(b.x,b.y)){const g1={x:SX+SW/2,y:SY+SH+60},g2={x:SX+SW+60,y:SY+SH/2};const g=Math.hypot(b.x-g1.x,b.y-g1.y)<Math.hypot(b.x-g2.x,b.y-g2.y)?g1:g2;I.mx=g.x-b.x;I.my=g.y-b.y;const l=Math.hypot(I.mx,I.my)||1;I.mx/=l;I.my/=l;b.med=false;return avoid(b,I)}
 if(A.think<=0){A.think=rand(.25,.5);
 let best=null,bd=1e9;
 for(const g of fighters){
 if(!leg90()&&(g.x-b.x)**2+(g.y-b.y)**2>(A.aggro*1.8)**2)continue;
 if(g===b||g.dead||inSafe(g.x,g.y)||hidden(g,b)||!hostile(b,g))continue;let d=Math.hypot(g.x-b.x,g.y-b.y);if(d>A.aggro&&g!==A.tg&&g!==b.lastBy)continue;if(d>A.aggro*1.8)continue;if(g.isP)d*=.7;if(g===A.tg)d*=.6;if(g===b.lastBy&&gt-b.lastHurt<4)d*=.4;if(d<bd){bd=d;best=g}}
 if(best&&best!==A.tg&&!b.med&&Math.random()<.6)say(b,pick(CHAL));
 A.tg=best;
 if(b.hp<b.mhp*.28&&A.mode!=='flee'&&best){A.mode='flee';A.fleeT=rand(3,5);if(Math.random()<.6)say(b,pick(FLEE))}
 if(gt>(A.strT||0)){A.strT=gt+rand(1.8,3.6);if(Math.random()<.5)A.strafe*=-1}
 if(!A.tg&&!b.med&&!(typeof MED76==='object'&&MED76&&MED76.on())&&(b.hp<b.mhp*.7||b.qi<b.mqi*.5||Math.random()<.03)){b.med=true;A.medUntil=gt+rand(4,8)}/* [Claude 7.6] MED76 decides when to sit */
 }
 if(b.med){if(A.tg||gt>A.medUntil)b.med=false;else return I}
 A.swT=(A.swT==null?rand(4,10):A.swT)-dt;if(A.swT<=0){A.swT=rand(6,14);const op=[0,1,2].filter(i=>i!==(b.set|0)&&setOpen(b,i));if(op.length&&Math.random()<.7)switchSet(b,pick(op))}
 const g=A.tg;
 if(g&&(g.dead||hidden(g,b))){if(!g.dead){const dc=g.decoy&&gt<g.decoy.t;A.wp=dc?{x:g.decoy.x,y:g.decoy.y}:A.ls?{x:A.ls.x,y:A.ls.y}:A.wp;A.stuck=0}A.tg=null;A.ls=null}
 if(g&&!g.dead&&!inSafe(g.x,g.y)&&!hidden(g,b)){A.ls={x:g.x,y:g.y};
 const dx=g.x-b.x,dy=g.y-b.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,R=aiR69(b),qi=b.qi;
 const dq=skOf(b,'dash').cost;
 if(A.mode==='flee'){I.mx=-ux;I.my=-uy;A.fleeT-=dt;const fk=['s1','s2','s3'].find(k=>{const S=skOf(b,k);return S.t==='buff'&&(S.kind==='stealth'||S.kind==='haste'||S.kind==='regen'||S.kind==='barrier')&&b.sl[k]>0&&b.cd[k]<=0&&canPay(b,k)});if(fk&&Math.random()<dt*2)I.cast={k:fk};else if(b.cd.dash<=0&&qi>dq+10&&Math.random()<dt*1.5)I.cast={k:'dash',dx:-ux-uy*A.strafe*.5,dy:-uy+ux*A.strafe*.5};if(A.fleeT<=0||d>A.aggro*1.5){A.mode='fight';if(d>A.aggro)A.tg=null}}
 else{
 if(d>R*.8){I.mx=ux-uy*A.strafe*.25;I.my=uy+ux*A.strafe*.25}
 else{const sm90=leg90()?1:BOT90.strafeMoveMul/Math.hypot(.55,.15);/* [Claude 9.0] strafe length .85 */I.mx=(-uy*A.strafe*.55-ux*.15)*sm90;I.my=(ux*A.strafe*.55-uy*.15)*sm90;if(Math.random()<dt*A.ag)I.atk=true}
 const FS=skOf(b,'feint'),gs=setOf(g),g360=!!(gs&&gs.guard360);
 if(g.parry&&!g360){const bx=g.x-Math.cos(g.parryDir)*(R*.75),by=g.y-Math.sin(g.parryDir)*(R*.75),back=angDiff(Math.atan2(b.y-g.y,b.x-g.x),g.parryDir)>1.45;
  if(back){I.mx=ux;I.my=uy;if(d<R+g.r+6)I.atk=true}else{const ex=bx-b.x,ey=by-b.y,el=Math.hypot(ex,ey)||1;I.mx=ex/el;I.my=ey/el;I.atk=false;
   if(b.cd.dash<=0&&qi>=dq+8&&el>60&&Math.random()<dt*1.2)I.cast={k:'dash',dx:ex,dy:ey}}}
 if(g.airCcT>0&&d<R*2.6){I.mx=ux;I.my=uy;if(d<R+g.r+8)I.atk=true;if(!I.cast)for(const k of ['s1','s2','s3']){const S=skOf(b,k);if(S.cc&&S.cc.air&&b.sl[k]>0&&b.cd[k]<=0&&canPay(b,k)&&d<(S.rng||220)){I.cast={k,dx,dy,m:Math.min(1,d/(S.rng||1))};break}}}
 if(!I.cast&&g.parry&&(g.parryHeldT>.45||g360)&&d<FS.rng*.9&&b.cd.feint<=0&&qi>=FS.cost&&Math.random()<dt*(g360?14:6))I.cast={k:'feint',dx,dy,m:Math.min(1,d/FS.rng)};
 if(!I.cast)for(const k of (leg90()?A.order:['ult'].concat(A.order))){/* [Claude 9.0] */const c=botSkill(b,k,g,d,dx,dy,dt);if(c){I.cast=c;break}}
 if(!I.cast&&d>260&&d<520&&b.cd.dash<=0&&qi>30&&Math.random()<dt*.6)I.cast={k:'dash',dx,dy};
 if(A.dodge<=0&&!I.parry){const th=threat(b);if(th){A.dodge=.45;
 if(!th.ub&&b.parryE>30&&b.parryBreakT<=0&&Math.random()<.35+b.L*.05){A.parryT=.5+Math.min(.4,b.L*.06)+rand(0,.1);A.dodge=1;I.parry=true;I.cast=null;I.atk=false}
 else if(b.cd.dash<=0&&qi>=dq&&Math.random()<(th.ub?Math.max(.85,A.dodgeP):A.dodgeP)){I.cast={k:'dash',dx:th.x,dy:th.y};A.dodge=1.2}}}
 if(I.parry){I.atk=false;if(I.cast&&I.cast.k!=='dash')I.cast=null}
 }
 }else{
 if(g&&(g.dead||inSafe(g.x,g.y)))A.tg=null;
 if(A.cut){if(A.cut.broken||gt>A.cutT||Math.hypot(A.cut.x-b.x,A.cut.y-b.y)>A.cut.r+b.r+60)A.cut=null;else{b.fa=Math.atan2(A.cut.y-b.y,A.cut.x-b.x);I.atk=true;return I}}
 if(A.stuck>.3){const o=nearDestr(b,30);if(o){A.cut=o;A.cutT=gt+4;b.fa=Math.atan2(o.y-b.y,o.x-b.x);I.atk=true;return I}}
 if(!A.wp||Math.hypot(A.wp.x-b.x,A.wp.y-b.y)<40||A.stuck>.7){
 A.stuck=0;
 const hb=b.hp<b.mhp*.6&&herbs.find(h=>h.on&&Math.hypot(h.x-b.x,h.y-b.y)<450);
 if(hb)A.wp={x:hb.x,y:hb.y};
 else if(P&&!P.dead&&state==='play'&&Math.random()<.45){const a=Math.random()*TAU,r=rand(120,520);A.wp={x:clamp(P.x+Math.cos(a)*r,200,WW-200),y:clamp(P.y+Math.sin(a)*r,200,WH-200)}}
 else{const a=Math.random()*TAU,r=rand(200,700);A.wp={x:clamp(b.x+Math.cos(a)*r,200,WW-200),y:clamp(b.y+Math.sin(a)*r,200,WH-200)}}
 A.strafe*=-1;
 }
 const dx=A.wp.x-b.x,dy=A.wp.y-b.y,d=Math.hypot(dx,dy)||1;{const pm=leg90()?.62:BOT90.patrolMoveMul;I.mx=dx/d*pm;I.my=dy/d*pm}/* [Claude 9.0] patrol .98 */
 }
 botQg(b,I);
 return avoid(b,I);
}
function botQg(b,I){if(I.parry)return;const A=b.ai,ml=Math.hypot(I.mx,I.my);if(ml<.1||b.med)return;const nx=I.mx/ml,ny=I.my/ml;
 const wNow=onWaterAt(b.x,b.y),wAhead=onWaterAt(b.x+nx*48,b.y+ny*48),busy=!!A.tg||A.mode==='flee';
 if(wNow&&b.qgRun)I.qg=true;
 else if(wAhead&&b.qg>=(busy?20:70))I.qg=true;
 else if(A.mode==='flee'&&b.qg>=40)I.qg=true;
 else if(A.tg&&!wNow&&b.qg>=80&&Math.hypot(A.tg.x-b.x,A.tg.y-b.y)>300)I.qg=true;
 if(A.stuck>.5&&b.qg>=QG.vCost+3&&b.vaultCd<=0&&!wNow){I.vault=true;I.vdx=nx;I.vdy=ny;A.stuck=0}}
function botSkill(b,k,g,d,dx,dy,dt){
 const S=skOf(b,k);if(!S||!(b.sl[k]>=1)||b.cd[k]>0||!canPay(b,k))return null;const pm=isUlt90(b,k)?2.5:1;
 switch(S.t){
 case 'proj':if(d>90&&d<S.rng*.92&&Math.random()<pm*dt*1.1){const ld=d/S.spd;return{k,dx:dx+g.vx*ld,dy:dy+g.vy*ld}}break;
 case 'spin':if(d<aoeOf(b,k)*.85&&Math.random()<pm*dt*1.6)return{k};break;
 case 'slam':case 'leap':case 'strike':if(S.cc&&S.cc.air&&g.airCcT<=0&&Math.random()<.5)break;if(d<S.rng&&(S.t!=='strike'||d>70)&&Math.random()<pm*dt*.8){const t=S.t==='slam'?S.delay*.9:S.t==='leap'?.45:.2,px=g.x+g.vx*t-b.x,py=g.y+g.vy*t-b.y;return{k,dx:px,dy:py,m:Math.hypot(px,py)/S.rng}}break;
 case 'buff':
 if(S.kind==='guard'&&d<170&&b.hp<b.mhp*.8&&Math.random()<pm*dt*1.5)return{k};
 if(S.kind==='stealth'&&d>160&&d<420&&b.stealthT<=0&&Math.random()<pm*dt*.5)return{k};
 if(S.kind==='regen'&&b.hp<b.mhp*.6&&Math.random()<pm*dt*1.2)return{k};
 if(S.kind==='barrier'&&d<220&&b.hp<b.mhp*.85&&Math.random()<pm*dt*1.2)return{k};
 if(S.kind==='rage'&&d<160&&Math.random()<pm*dt*1.2)return{k};
 if(S.kind==='haste'&&d>200&&d<460&&Math.random()<pm*dt*.5)return{k};
 if(S.kind==='bell'&&d<200&&(b.hp<b.mhp*.6||g.rage>=g.mRage||g.airT>0)&&Math.random()<pm*dt*1.5)return{k};
 if((S.kind==='heal1'||S.kind==='healAoe')&&b.hp<b.mhp*.6&&Math.random()<pm*dt*1.5)return{k};
 if(S.kind==='barrierAoe'&&d<240&&b.hp<b.mhp*.85&&Math.random()<pm*dt*1.2)return{k};
 if(S.kind==='hasteAoe'&&d>200&&d<460&&Math.random()<pm*dt*.5)return{k};
 if(S.kind==='crit'&&d<180&&Math.random()<pm*dt*1.2)return{k};
 break;
 }
 return null;
}
function avoid(b,I){
 if(!I.mx&&!I.my)return I;
 const qr=b.qgRun;if(I.qg&&b.qg>5)b.qgRun=true;try{return avoid0(b,I)}finally{b.qgRun=qr}
}
function avoid0(b,I){
 const L=Math.hypot(I.mx,I.my);let nx=I.mx/L,ny=I.my/L;const look=28;
 if(!canAt(b,b.x+nx*look,b.y+ny*look)){const a0=Math.atan2(ny,nx);for(const da of [.6,-.6,1.2,-1.2,1.8,-1.8,2.5,-2.5]){const a=a0+da*b.ai.strafe;const tx=Math.cos(a),ty=Math.sin(a);if(canAt(b,b.x+tx*look,b.y+ty*look)){nx=tx;ny=ty;break}}}
 const m=Math.min(1,L);I.mx=nx*m;I.my=ny*m;return I;
}
/* NPC sect members: disciples now, guards/vice/master in 3.2 */
function mkNpc(sk,L,rank,anchor,fac,i){
 const b=mkF({name:RANKN[rank]+SCH[sk].sh+' '+THN[(i|0)%THN.length],spdV:botSpd90(rand(.86,.93))/* [Claude 9.0] */});b.gd=Math.random()<.5?'f':'m';b.L=clamp(L|0,1,MAXL);setSchool(b,sk);
 {const op=[0,1,2].filter(j=>setOpen(b,j));switchSet(b,pick(op),true)}b.sp=b.L-1;b.npc=true;b.rank=rank;b.home=sk;b.fac=fac||FACT[sk];b.anchor=anchor;b.hpMul=rank==='guard'?1.5:1;
 applyStats(b);botSpend(b);b.hp=b.mhp;b.qi=b.mqi;
 const ag=rank==='guard'?440:300;
 b.ai={think:0,dodge:0,tg:null,mode:'fight',strafe:Math.random()<.5?1:-1,aggro:ag,aggro0:ag,ag:2.4+b.L*.25,dodgeP:.25+b.L*.05,wp:null,stuck:0,medUntil:0,fleeT:0,order:Math.random()<.5?['s3','s1','s2']:['s1','s3','s2']};
 const s=anchor?spotNear(anchor.x,anchor.y,anchor.r*.7):freeSpot();b.x=s.x;b.y=s.y;return b}
function resetBot(b){b.dead=false;clearFx(b);b.hp=b.mhp;b.qi=b.mqi;b.qg=b.mQg;b.shield=1;b.kx=b.ky=0;b.stun=0;b.lastBy=null;b.lastHurt=-99;if(b.ai){b.ai.tg=null;b.ai.wp=null;b.ai.stuck=0}}
function sectYard(){return{x:SX+SW/2,y:SY+SH+5*TILE,r:380}}
function populate(){
 const hadP=!!P&&fighters.includes(P);fighters.length=0;if(hadP)fighters.push(P);
 if(hadP)for(const m of PARTY){if(m.sc!==P.sc)continue;resetBot(m);const s=spotNear(P.x,P.y,90);m.x=s.x;m.y=s.y;fighters.push(m)}
 const n=Z.t==='sect'?2:Z.t==='city'?3:1;
 for(const b of ROSTER.slice().sort(()=>Math.random()-.5).slice(0,n)){resetBot(b);const s=freeSpot(hadP&&!P.dead?P:null,650);b.x=s.x;b.y=s.y;fighters.push(b)}
 if(Z.t==='sect'){const an=sectYard();for(let i=0;i<3;i++)fighters.push(mkNpc(Z.sect,3+(Math.random()*4|0),'disciple',an,null,i))}
 else if(Z.t==='peak'){const ks=SCKEYS.filter(k=>FACT[k]===Z.fac);ks.forEach((k,i)=>fighters.push(mkNpc(k,8,'guard',{x:WW/2,y:WH/2,r:WW*.42},Z.fac,i)))}
}
/* who attacks whom (isAlly = same sect, no friendly fire) */
function npcVsPlayer(b){if(!P||!b||P.dead)return false;if(b.home===P.sc)return false;
 if(b.lastBy&&isPS(b.lastBy)&&gt-b.lastHurt<15)return true;
 if(b.home&&Z.aggro&&Z.aggro[b.home]>gt-20)return true;
 if(Z.t==='peak'&&b.fac&&FACT[P.sc]!==b.fac)return true;
 if(repOf(b.home)<=-20)return true;
 if(Z.sect&&Z.sect===b.home&&inBase(P.x,P.y))return true;
 return false}
function hostile(b,g){
 if(!b||!g||b===g||g.dummy||isAlly(b,g))return false;
 if(b.party){if(g.rival||g.legend)return true;if(g.ai&&g.ai.tg&&isPS(g.ai.tg)&&!g.dead)return true;if(P&&g===P.lastTg&&gt-(P.lastTgT||-99)<8)return true;if(g.npc)return npcVsPlayer(g);return false}
 if(b.npc){if(isPS(g))return npcVsPlayer(b);return b.lastBy===g&&gt-b.lastHurt<15}
 if(g.npc)return b.lastBy===g&&gt-b.lastHurt<15;
 return true}
function npcSkip(f,g){return isAlly(f,g)||(!!f.isP&&!!g.npc&&!hostile(g,f)&&g!==f.lastTg)}
function partyI(b,dt,base){const I={mx:0,my:0,atk:false,cast:null,parry:false};if(b.dead||!P)return I;
 const d=Math.hypot(P.x-b.x,P.y-b.y);
 if(d>900&&!P.dead){const s=spotNear(P.x,P.y,90);b.x=s.x;b.y=s.y;b.ai.tg=null;b.ai.wp=null;return I}
 let foe=null,fd=380;for(const g of fighters){if(g===b||g.dead||!hostile(b,g)||hidden(g,b))continue;const e=Math.min(Math.hypot(g.x-b.x,g.y-b.y),Math.hypot(g.x-P.x,g.y-P.y));if(e<fd){fd=e;foe=g}}
 if(foe&&d<560){if(b.ai.tg!==foe&&Math.hypot(foe.x-b.x,foe.y-b.y)<b.ai.aggro*1.6)b.ai.tg=foe;return base(b,dt)}
 b.ai.tg=null;b.med=false;if(d>110){I.mx=(P.x-b.x)/d;I.my=(P.y-b.y)/d;if(d<170){I.mx*=.6;I.my*=.6}}
 return I}
{const _bi=botI;botI=function(b,dt){if(b.party)return partyI(b,dt,_bi);
 if(b.anchor&&b.ai&&!b.dead){const A=b.ai,an=b.anchor;
  A.aggro=A.leashCool>gt?Math.min(150,A.aggro0||150):(b.npc&&repOf(b.home)<=-50&&npcVsPlayer(b))?600:(A.aggro0||A.aggro);
  if(!A.wp||Math.hypot(A.wp.x-b.x,A.wp.y-b.y)<40||Math.hypot(A.wp.x-an.x,A.wp.y-an.y)>an.r*1.25)A.wp=spotNear(an.x,an.y,an.r)}
 return _bi(b,dt)}}
{const _h=hurt;hurt=function(a,g,amt,kb,ang,stun,o){
 if(a&&g&&a!==g&&!g.dummy&&isAlly(a,g))return;
 if(a&&g&&!g.dummy&&isPS(a)&&!g.dead){if(a.isP){a.lastTg=g;a.lastTgT=gt}if(g.npc&&g.home&&Z.aggro)Z.aggro[g.home]=gt}
 const hp0=g?g.hp:0;_h(a,g,amt,kb,ang,stun,o);
 if(a&&g&&!g.dummy&&a.lsT>0&&a.lsF>0&&!a.dead&&g.hp<hp0)healTo(a,(hp0-Math.max(0,g.hp))*a.lsF,false)}}
{const _k=kill;kill=function(a,g){_k(a,g);if(!a||!g||a===g)return;
 if(isPS(a)){if(g.npc&&g.home&&REPK[g.rank])repAdd(g.home,REPK[g.rank],'สังหาร'+RANKN[g.rank]);else if(g.rival&&g.sc&&P&&g.sc!==P.sc)repAdd(g.sc,-10,'สังหารศิษย์')}}}
{const _r=respawn;respawn=function(f){_r(f);
 if(f.isP){if(P.sc&&Z.sect!==P.sc&&!warpQ)warpQ={id:'sect_'+P.sc,mode:'home'}}
 else if(f.party&&P){const s=spotNear(P.x,P.y,90);f.x=s.x;f.y=s.y}
 else if(f.anchor){const s=spotNear(f.anchor.x,f.anchor.y,f.anchor.r*.6);f.x=s.x;f.y=s.y}}}
{const _cf=clearFx;clearFx=function(f){_cf(f);f.lsT=0;f.lsF=0}}
{const _gx=gainXp;gainXp=function(f,v){if(f&&f.isP&&Z.bonus==='xp')v*=1.2;_gx(f,v)}}
const ancSkN=k=>'วิชา'+SCH[k].sh+'ฉบับเก่า',ancNgN=k=>'ปราณ'+SCH[k].sh+'ฉบับเก่า';
const ancSkOf=f=>f?(f.ancSkK||(f.ancBuffT>0?f.ancBuffK:null)):null;
const ancNgOf=f=>{const k=f?(f.ancNgK||(f.ancBuffT>0?f.ancBuffK:null)):null;return k?ANC[k]:null};
const nightNow=()=>{const t=todNow||todPhase();return t.k==='night'||(t.k!=='day'&&t.n>.5)};
const lordOn=f=>!!W3.lord&&W3.lord.until>Date.now()&&!!f&&!!f.sc&&FACT[f.sc]===W3.lord.fac&&(f.isP||f.party);
const ownsBonus=(f,b)=>{if(!f||!(f.isP||f.party)||!P)return false;for(const id in W3.city)if(W3.city[id]===P.sc&&ZONES[id].bonus===b)return true;return false};
/* garrison */
function anchorFor(rank,i){const cx=SX+SW/2,hall=obs.find(o=>o.k==='hall');
 if(rank==='master')return{x:cx,y:hall?hall.y+hall.h+64:SY+230,r:46};
 if(rank==='vice')return{x:cx,y:SY+SH*.62,r:130};
 if(rank==='guard')return i?{x:SX+SW+70,y:SY+SH/2,r:46}:{x:cx,y:SY+SH+64,r:46};
 return sectYard()}
function rankUp(b,rank){b.rank=rank;b.hpMul=HPM[rank]||1;b.name=RANKN[rank]+SCH[b.home].sh+(rank==='master'?'':' '+b.name.split(' ').pop());
 if(rank==='master'){b.scl=1.18;b.r=Math.round((b.r||14)*1.18);b.ancSkK=b.home;b.ancNgK=b.home;b.name=RANKN.master+SCH[b.home].n.replace('สำนัก','')}
 if(rank==='vice'){b.ai.dodgeP=.62;b.ai.swT=3}
 if(rank==='guard'||rank==='vice'||rank==='master'){b.ai.aggro0=b.ai.aggro=rank==='guard'?440:rank==='vice'?360:320;b.ai.ag+=.6}
 applyStats(b);botSpend(b);b.hp=b.mhp;b.qi=b.mqi;b.rage=rank==='master'?b.mRage*.5:0;return b}
function garrison(sk){const out=[];const nd=4+(Math.random()<.5?1:0);
 for(let i=0;i<nd;i++)out.push(mkNpc(sk,3+(Math.random()*4|0),'disciple',sectYard(),null,i));
 for(let i=0;i<2;i++)out.push(rankUp(mkNpc(sk,8+(Math.random()*2|0),'guard',anchorFor('guard',i),null,i),'guard'));
 out.push(rankUp(mkNpc(sk,10,'vice',anchorFor('vice'),null,0),'vice'));
 out.push(rankUp(mkNpc(sk,12,'master',anchorFor('master'),null,0),'master'));
 for(const b of out){if(b.anchor){const s=spotNear(b.anchor.x,b.anchor.y,Math.max(20,b.anchor.r*.6));b.x=s.x;b.y=s.y}}
 return out}
/* raid and grand war spawns */
function mkTemp(sk,L,rank,an,i){const b=mkNpc(sk,L,rank==='master'?'master':rank,an,null,i);if(rank!=='disciple')rankUp(b,rank);b.temp=true;return b}
function spawnRaid(){const R=W3.raid;if(!R||R.spawned||ZID!=='sect_'+R.d)return;R.spawned=true;R.here=true;const g=GATES.find(q=>q.to&&ZONES[q.to].t!=='peak')||GATES[0],at=g?arriveAt(g):{x:SP.x,y:SP.y+600},an=sectYard();
 const list=[];for(let i=0;i<4;i++)list.push(mkTemp(R.a,3+(Math.random()*4|0),'disciple',an,i));list.push(mkTemp(R.a,9,'guard',an,0));list.push(mkTemp(R.a,10,'vice',an,0));
 for(const b of list){b.raider=true;b.name='ผู้บุก'+b.name;const s=spotNear(at.x,at.y,120);b.x=s.x;b.y=s.y;b.ai.aggro0=b.ai.aggro=420;fighters.push(b)}R.n0=list.length}
function spawnWar(){const W=W3.war;if(!W||W.spawned||ZID!=='city_center')return;W.spawned=true;
 for(const fac of ['orthodox','evil']){const ks=SCKEYS.filter(k=>FACT[k]===fac),lead=ks[(W.seed+(fac==='evil'?1:0))%4],side=fac===FACT[P.sc]?-1:1,cx=WW/2+side*520,an={x:WW/2,y:WH/2,r:520};
  ks.forEach((k,i)=>{const r=k===lead?'master':'vice',b=mkTemp(k,r==='master'?12:10,r,an,i);b.war=fac;b.name=(r==='master'?'แม่ทัพ':'ทัพ')+(fac==='evil'?'อธรรม':'ธรรมะ')+' '+b.name;const s=spotNear(cx,WH/2+(i-1.5)*120,80);b.x=s.x;b.y=s.y;b.ai.aggro0=b.ai.aggro=700;fighters.push(b)})}}
/* who fights whom */
function npcVsPlayer(b){if(!P||!b||P.dead)return false;if(b.home===P.sc)return false;
 if(b.war)return b.war!==FACT[P.sc];
 if(b.lastBy&&isPS(b.lastBy)&&gt-b.lastHurt<15)return true;
 if(b.home&&Z.aggro&&Z.aggro[b.home]>gt-20)return true;
 if(Z.alarm&&Z.alarm[b.home]>gt)return true;
 if(b.raider)return Z.sect===P.sc||repOf(b.home)<=-20;
 if(Z.t==='peak'&&b.fac&&FACT[P.sc]!==b.fac)return true;
 if(repOf(b.home)<=-20)return true;
 if(Z.sect&&Z.sect===b.home&&inBase(P.x,P.y)&&!nightNow())return true;
 return false}
/* AI: own-sect garrison idles in the safe hall, leash, vice switches sets often, rivals contest city flags */
{const _bi=botI;botI=function(b,dt){const A=b.ai;
 if(b.npc&&A&&!b.dead&&b.anchor){
  if(SAFEON&&b.home===Z.sect&&inSafe(b.anchor.x,b.anchor.y)&&!threatNear(b,520)){const I={mx:0,my:0,atk:false,cast:null,parry:false};A.tg=null;b.med=false;
   if(!A.wp||Math.hypot(A.wp.x-b.x,A.wp.y-b.y)<30)A.wp=Math.random()<.4?{x:b.x,y:b.y}:spotNear(b.anchor.x,b.anchor.y,b.anchor.r);
   const dx=A.wp.x-b.x,dy=A.wp.y-b.y,d=Math.hypot(dx,dy);if(d>12){I.mx=dx/d*.45;I.my=dy/d*.45;return avoid(b,I)}return I}
  const lg=b.rank==='master'?520:b.rank==='vice'?640:b.rank==='guard'?760:b.temp?99999:1100;
  if(Math.hypot(b.x-b.anchor.x,b.y-b.anchor.y)>lg){A.tg=null;A.leashT=gt+2.5;A.leashCool=gt+8}
  if(A.leashT>gt){const I={mx:0,my:0,atk:false,cast:null,parry:false},dx=b.anchor.x-b.x,dy=b.anchor.y-b.y,d=Math.hypot(dx,dy)||1;I.mx=dx/d;I.my=dy/d;b.hp=Math.min(b.mhp,b.hp+b.mhp*.08*dt);return avoid(b,I)}
  if(b.rank==='vice'&&A.swT>4)A.swT=4}
 if(b.rival&&A&&!b.dead&&Z.t==='city'&&FLAGO&&W3.city[ZID]!==b.sc&&!A.tg&&!W3.war){const fd=Math.hypot(b.x-FLAGO.x,b.y-FLAGO.y-10);
  if(fd<FLAGO.r*.7){const I={mx:0,my:0,atk:false,cast:null,parry:false};b.med=false;const r=_bi(b,dt);if(A.tg)return r;return I}
  if(Math.random()<dt*.06)A.wp=spotNear(FLAGO.x,FLAGO.y+10,40)}
 return _bi(b,dt)}}
function altarReady(k){return !(ALT[k]>gt)}
function alarm(b,why){const k=b.home;if(!Z.alarm)Z.alarm={};if(Z.alarm[k]>gt)return;Z.alarm[k]=gt+60;Z.aggro[k]=gt;SPY.t=0;
 say(b,'มีสายลับ! เป่าสัญญาณเตือน!');repAdd(k,-15,why||'ถูกจับได้ขณะสืบข่าว');toast('ถูกตรวจพบ!',SCH[k].n+' เป่าสัญญาณเตือน ไล่ล่าท่าน');sfx('break');
 for(const f of fighters)if(f.npc&&f.home===k&&!f.dead&&f.ai){f.ai.tg=P;f.ai.aggro=Math.max(f.ai.aggro,600)}}
function spyTick(dt){if(!P||P.dead||state!=='play')return;
 if(!(Z.t==='sect'&&Z.sect!==P.sc&&ALTO))return;const k=Z.sect,ib=inBase(P.x,P.y),night=nightNow();
 if(night&&ib&&!(Z.alarm[k]>gt)&&P.stealthT<=0){for(const b of fighters){if(!b.npc||b.dead||b.home!==k||b.raider||b.temp)continue;const R=DETR[b.rank]||180;if(Math.hypot(b.x-P.x,b.y-P.y)<R&&visState(b,P)===2){alarm(b);break}}}
 const d=Math.hypot(P.x-ALTO.x,P.y-ALTO.y);
 if(d<62&&!P.dead){if(!night){if(gt>SPY.hint){SPY.hint=gt+8;txt(ALTO.x,ALTO.y-58,'สืบข่าวได้เฉพาะยามค่ำคืน','#ffe8a0',13)}SPY.t=0;return}
  if(!altarReady(k)){if(gt>SPY.hint){SPY.hint=gt+6;txt(ALTO.x,ALTO.y-58,'แท่นคัมภีร์ว่าง อีก '+Math.ceil(ALT[k]-gt)+' วิ','#ddd',13)}SPY.t=0;return}
  if(Z.alarm[k]>gt){SPY.t=0;return}
  const mv=Math.hypot(P.vx||0,P.vy||0)>25,cb=gt-Math.max(P.lastHurt||-99,P.lastCombat||-99)<1.5;if(mv||cb){SPY.t=0;return}
  SPY.t+=dt;if(SPY.t>=3){SPY.t=0;ALT[k]=gt+180;W3.frag++;gainXp(P,Math.round(need(P.L)*.6));toast('สืบข่าวสำเร็จ','ได้ XP และเศษคัมภีร์ฉบับเก่า 1 ชิ้น · ไม่มีใครเห็นท่าน');feed('สืบข่าว'+SCH[k].n+'สำเร็จ',true);sfx('pick');wSave()}}
 else SPY.t=0}
/* city flag capture: one sect alone in the circle for 8 s */
function capTick(dt){if(!FLAGO||Z.t!=='city'||W3.war){CAP.sk=null;CAP.t=0;return}
 const cx=FLAGO.x,cy=FLAGO.y+10,R=FLAGO.r;let sk=null,many=false;
 for(const f of fighters){if(f.dead||f.dummy||!f.sc)continue;if(((f.x-cx)/R)**2+((f.y-cy)/(R*.62))**2>1)continue;const s=isPS(f)&&P?P.sc:f.sc;if(sk&&s!==sk){many=true;break}sk=s}
 if(!sk||many){CAP.t=Math.max(0,CAP.t-dt*2);if(CAP.t<=0)CAP.sk=null;return}
 if(W3.city[ZID]===sk){CAP.sk=null;CAP.t=0;return}
 if(CAP.sk!==sk){CAP.sk=sk;CAP.t=0}CAP.t+=dt;
 if(CAP.t>=8){W3.city[ZID]=sk;FLAGO.own=sk;CAP.sk=null;CAP.t=0;const mine=P&&sk===P.sc;toast(mine?'ยึดเมืองสำเร็จ!':'เมืองเปลี่ยนเจ้าของ',SCH[sk].n+' ปักธงครอง'+Z.n+' · '+Z.bn+(mine?' ใช้ได้ทุกที่':''));feed(SCH[sk].n+' ยึด'+Z.n,mine);if(mine){sfx('pick');lgTask('city')}
  if(P)applyStats(P);for(const m of PARTY)applyStats(m);wSave()}}
/* raids every 3-4 min, grand war */
function startRaid(a,d){if(W3.raid||!SCH[a]||!SCH[d]||a===d)return false;W3.raid={a,d,end:gt+120,spawned:false,here:false,pk:0};
 const own=P&&d===P.sc;toast('ศึกบุกสำนัก!',SCH[a].n+' บุก '+SCH[d].n+' · 2 นาที'+(own?' · สำนักของท่าน!':''));feed(SCH[a].n+' ยกทัพบุก '+SCH[d].n,!!own);sfx('break');
 if(ZID==='sect_'+d)spawnRaid();return true}
function endRaid(why){const R=W3.raid;if(!R)return;W3.raid=null;W3.raidT=rand(180,240);
 let defWin;if(why==='repel')defWin=true;else if(R.here){const ar=fighters.filter(f=>f.raider&&!f.dead).length,dr=fighters.filter(f=>f.npc&&!f.raider&&f.home===R.d&&!f.dead).length;defWin=ar<=Math.max(1,dr/3)}else defWin=Math.random()<.55;
 for(let i=fighters.length-1;i>=0;i--)if(fighters[i].raider)fighters.splice(i,1);
 feed(defWin?SCH[R.d].n+' ป้องกันสำนักไว้ได้':SCH[R.a].n+' ตีฝ่าฐาน'+SCH[R.d].n+'สำเร็จ',!!(P&&(R.d===P.sc||R.pk)));
 if(defWin&&R.pk>0&&P&&!P.dead){repAdd(R.d,20,'ช่วยป้องกันสำนัก');lgTask('raid');gainXp(P,Math.round(need(P.L)*.9));toast('ช่วยป้องกันสำเร็จ',SCH[R.d].n+' ขอบคุณท่าน · XP มหาศาล')}
 else toast('ศึกบุกสำนักจบแล้ว',defWin?SCH[R.d].n+' ป้องกันไว้ได้':SCH[R.a].n+' ชนะ')}
function raidTick(dt){const R=W3.raid;
 if(!R){if(W3.war)return;W3.raidT-=dt;if(W3.raidT<=0){const a=pick(SCKEYS),ds=SCKEYS.filter(k=>k!==a);startRaid(a,pick(ds))}return}
 if(ZID==='sect_'+R.d&&!R.spawned)spawnRaid();
 if(R.spawned&&ZID==='sect_'+R.d&&!fighters.some(f=>f.raider&&!f.dead)){endRaid('repel');return}
 if(gt>R.end)endRaid('time')}
function startWar(){if(W3.war||!P||!P.sc)return false;if(W3.raid)endRaid('time');W3.war={end:gt+180,sc:{orthodox:0,evil:0},seed:Math.random()*4|0,spawned:false};
 toast('มหาสงครามธรรมะ vs อธรรม!','รวมพลที่'+ZONES.city_center.n+' · 3 นาที');feed('มหาสงครามธรรมะ vs อธรรม เปิดฉากแล้ว',true);sfx('break');
 W3.vis.city_center=1;if(ZID!=='city_center')warpQ={id:'city_center',mode:'fast'};else{for(let i=fighters.length-1;i>=0;i--)if(fighters[i].rival)fighters.splice(i,1);spawnWar()}return true}
function endWar(why){const W=W3.war;if(!W)return;W3.war=null;W3.raidT=rand(180,240);const alive=fac=>fighters.filter(f=>f.war===fac&&!f.dead).length;
 let win=null;if(why!=='cancel'){const o=alive('orthodox')+(P&&!P.dead&&FACT[P.sc]==='orthodox'?1:0),e=alive('evil')+(P&&!P.dead&&FACT[P.sc]==='evil'?1:0);win=o===e?(W.sc.orthodox>=W.sc.evil?'orthodox':'evil'):o>e?'orthodox':'evil'}
 for(let i=fighters.length-1;i>=0;i--)if(fighters[i].war)fighters.splice(i,1);
 if(!win){toast('มหาสงครามยุติ','ไม่มีผู้ชนะ');return}
 feed(FACTN[win]+' ชนะมหาสงคราม',true);
 if(P&&FACT[P.sc]===win){W3.lord={fac:win,until:Date.now()+30*864e5};lgTask('war');toast('เจ้าแห่งยุทธภพ!',FACTN[win]+' ชนะ · บัฟเจ้าแห่งยุทธภพ ดาเมจ +10% พลังชีวิต +10% ตลอดเดือน');applyStats(P);for(const m of PARTY)applyStats(m);sfx('pick')}
 else toast('มหาสงครามจบแล้ว',FACTN[win]+' ชนะ');wSave()}
function warTick(dt){const W=W3.war;if(!W)return;if(W.spawned&&ZID!=='city_center'){endWar('cancel');return}
 if(ZID==='city_center'&&!W.spawned)spawnWar();
 if(W.spawned){const mf=FACT[P.sc],of=mf==='evil'?'orthodox':'evil',foes=fighters.filter(f=>f.war===of&&!f.dead).length,mine=fighters.filter(f=>f.war===mf&&!f.dead).length+(P.dead?0:1);if(!foes||!mine){endWar('done');return}}
 if(gt>W.end)endWar('time')}
/* per-frame */
{const _wt=w3Tick;w3Tick=function(dt){_wt(dt);
 if(P&&P.ancBuffT>0){P.ancBuffT-=dt;if(P.ancBuffT<=0){P.ancBuffT=0;P.ancBuffK=null}}
 for(const f of fighters){if(f.dead)continue;const n=ancNgOf(f);if(!n)continue;
  if(n==='regen'&&!(f.antiHealT>0))f.hp=Math.min(f.mhp,f.hp+f.mhp*.015*dt);else if(n==='qi')f.qi=Math.min(f.mqi,f.qi+f.mqi*.04*dt);else if(n==='haste'){f.hasteT=Math.max(f.hasteT,.25);f.hasteF=Math.max(f.hasteF,.12)}}
 if(state==='play'&&P&&P.sc&&fighters.includes(P)){
  if(ownsBonus(P,'regen')&&Z.bonus!=='regen')for(const f of fighters){if(f.dead||!(f.isP||f.party))continue;f.hp=Math.min(f.mhp,f.hp+(f.med?9:gt-f.lastHurt>5?2.5:0)*.25*(f.hpRM||1)*dt);f.qi=Math.min(f.mqi,f.qi+(f.med?16:5)*.25*(f.qiRM||1)*dt)}
  waveTick(dt);spyTick(dt);capTick(dt);raidTick(dt);warTick(dt)}
 for(let i=fighters.length-1;i>=0;i--){const f=fighters[i];if(f.temp&&f.dead&&f.deadT>(typeof deadKeep76==='function'?deadKeep76(f):2.4))fighters.splice(i,1)}/* [Claude 7.6] corpse stays until it has faded */
 updEv()}}
function updEv(){const el=$('ev');if(!el)return;let s='';
 if(W3.war){s='⚔ มหาสงคราม '+Math.max(0,Math.ceil(W3.war.end-gt))+' วิ · ธรรมะ '+W3.war.sc.orthodox+' : '+W3.war.sc.evil+' อธรรม'+(ZID!=='city_center'?' · ไปที่'+ZONES.city_center.n:'')}
 else if(W3.raid){const R=W3.raid;s='\uD83D\uDEA9 '+SCH[R.a].sh+' บุก '+SCH[R.d].sh+' · '+Math.max(0,Math.ceil(R.end-gt))+' วิ'+(R.spawned&&ZID==='sect_'+R.d?' · ผู้บุกเหลือ '+fighters.filter(f=>f.raider&&!f.dead).length:'')}
 if(CAP.sk&&Z.t==='city')s=(s?s+' · ':'')+'ปักธง '+SCH[CAP.sk].sh+' '+Math.floor(CAP.t)+'/8 วิ';
 if(SPY.t>0)s=(s?s+' · ':'')+'สืบข่าว '+SPY.t.toFixed(1)+'/3 วิ';
 if(P&&P.ancBuffT>0)s=(s?s+' · ':'')+'จิตปราณบรรพกาล '+Math.ceil(P.ancBuffT)+' วิ';
 if(s!==evS){evS=s;el.textContent=s;el.classList.toggle('hide',!s)}}
/* spawning */
function deepSpot(){let best=null,bs=-1;for(let i=0;i<40;i++){const s=freeSpot();if(inBase(s.x,s.y))continue;let m=1e9;for(const g of GATES)m=Math.min(m,Math.hypot(s.x-g.x,s.y-g.y));if(!GATES.length)m=Math.hypot(s.x-SP.x,s.y-SP.y);if(m>bs){bs=m;best=s}}return best||freeSpot()}
function lonelySpot(){let best=null,bs=-1e9;for(let i=0;i<40;i++){const s=freeSpot();if(inBase(s.x,s.y)||inSafe(s.x,s.y))continue;let m=1200;for(const f of fighters)if(!f.dead&&!f.legend)m=Math.min(m,Math.hypot(s.x-f.x,s.y-f.y));
 const tx=Math.floor(s.x/TILE),ty=Math.floor(s.y/TILE);let sc=m+Math.hypot(s.x-WW/2,s.y-WH/2)*.35;if(near(tx,ty,[T.WATER],3))sc+=260;if(near(tx,ty,[T.FOREST,T.ROCK],2))sc+=160;
 for(const g of GATES)if(Math.hypot(s.x-g.x,s.y-g.y)<300)sc-=500;if(sc>bs){bs=sc;best=s}}return best||freeSpot()}
function mkLegend(k,x,y){const D=LGD[k],b=mkNpc(D.sc,D.L,'legend',{x,y,r:160},null,0);
 b.name=LGN[k];b.legend=k;b.home='lg_'+k;b.fac=k==='supreme'?null:k;b.gd=D.gd;b.hpMul=D.hp;b.scl=1.25;b.spdV=D.spd;
 for(const s of ['atk','dash','s1','s2','s3','ult','feint'])b.sl[s]=5;/* [Claude 9.0] */b.sp=0;b.lgFree=true;b.lg=null;b.set=0;lgEquip(b,k,true);b.robe=D.robe;b.sash=D.sash;
 applyStats(b);b.hp=b.mhp;b.qi=b.mqi;b.rage=b.mRage*.5;b.shield=0;
 const A=b.ai;A.aggro=A.aggro0=520;A.dodgeP=.9;A.ag=4.2;A.order=k==='supreme'?['s3','s1','s2']:['s3','s2','s1'];A.swT=1e9;
 b.x=x;b.y=y;b.lgSpot={x,y};b.lgSit=k!=='evil';lgReset(b);return b}
function lgSpawnZone(){for(const k of LGK){if((LGST[k]||0)>gt||lgFind(k))continue;const z=k==='supreme'?DUGU.z:LGD[k].home;if(!z||z!==ZID)continue;
 const s=k==='supreme'?lonelySpot():deepSpot();if(s)fighters.push(mkLegend(k,s.x,s.y))}}
function duguMove(force){const cur=DUGU.z,L=lgFind('supreme');
 if(L&&!force&&(L.lgFoe||L.lgDuel))return false;
 if(L){ghosts.push({x:L.x,y:L.y,face:L.face,robe:L.robe,c:'170,180,255',life:.6,max:.6});if(nearC(L.x,L.y))spark(L.x,L.y-24,'#c8ceff',16,200);const j=fighters.indexOf(L);if(j>=0)fighters.splice(j,1);if(cur===ZID)feed('ตู๋กูจิวเหินตัวจากไปอย่างไร้ร่องรอย',true)}
 DUGU.z=pick(DZ.filter(z=>z!==cur));DUGU.t=rand(70,130);DUGU.crowdT=0;DUGU.leaveT=0;
 if(DUGU.z===ZID&&(LGST.supreme||0)<=gt){const s=lonelySpot(),N=mkLegend('supreme',s.x,s.y);fighters.push(N);if(nearC(N.x,N.y))spark(N.x,N.y-24,'#c8ceff',16,200);feed('ข่าวลือ · ตู๋กูจิวปรากฏตัวในแผนที่นี้',true)}
 return true}
function duguTick(dt){if(!DUGU.z)DUGU.z=pick(DZ);DUGU.t-=dt;const L=DUGU.z===ZID?lgFind('supreme'):null;
 if(L&&!L.dead&&!L.lgFoe){let n=0;for(const f of fighters)if(f!==L&&!f.dead&&Math.hypot(f.x-L.x,f.y-L.y)<220)n++;
  if(n>=3)DUGU.crowdT+=dt;else DUGU.crowdT=Math.max(0,DUGU.crowdT-dt);
  if(DUGU.crowdT>=3&&!DUGU.leaveT){DUGU.leaveT=gt+rand(1.5,4);say(L,'คนพลุกพล่าน ข้าขอตัว')}
  if(DUGU.leaveT&&gt>=DUGU.leaveT){duguMove();return}}
 if(DUGU.t<=0)duguMove()}
/* legend AI */
{const _bi=botI;botI=function(b,dt){if(!b.legend||b.dead)return _bi(b,dt);
 const A=b.ai;A.swT=1e9;const F=b.lgFoe&&!b.lgFoe.dead&&fighters.includes(b.lgFoe)?b.lgFoe:null;
 if(F){A.mode='fight';A.fleeT=0;A.aggro=900;b.med=false;if(!A.tg||A.tg.dead||!hostile(b,A.tg))A.tg=F;const I=_bi(b,dt);if(A.mode==='flee')A.mode='fight';if(!A.tg&&F.stealthT<=0&&Math.hypot(F.x-b.x,F.y-b.y)<900)A.tg=F;return I}
 A.tg=null;const I={mx:0,my:0,atk:false,cast:null,parry:false},sp=b.lgSpot||{x:b.x,y:b.y},dx=sp.x-b.x,dy=sp.y-b.y,d=Math.hypot(dx,dy);
 if(d>40){b.med=false;I.mx=dx/d;I.my=dy/d;if(b.legend==='supreme'||d>300)I.qg=true;return avoid(b,I)}
 if(b.lgSit&&!b.med&&b.hp>=b.mhp*.99){b.med=true;A.medUntil=gt+1e6}
 if(P&&Math.hypot(P.x-b.x,P.y-b.y)<220)b.fa=Math.atan2(P.y-b.y,P.x-b.x);return I}}
function lgLegendTick(L,dt){const F=L.lgFoe;
 if(F&&(F.dead||!fighters.includes(F)||(!L.lgDuel&&gt-(L.lgCalmT||0)>14&&Math.hypot(F.x-L.x,F.y-L.y)>700))){lgReset(L);say(L,L.legend==='evil'?'หึ ไม่คู่ควรให้ข้าไล่ตาม':'พอเถิด')}
 if(!L.lgFoe&&!L.lgDuel&&gt-(L.lgCalmT||-99)>6){L.hp=Math.min(L.mhp,L.hp+L.mhp*.05*dt);L.qi=Math.min(L.mqi,L.qi+20*dt)}}
/* duels */
function lgNearSpot(L){for(const [dx,dy] of [[0,110],[110,0],[-110,0],[0,-110],[90,90],[-90,90]]){const s=spotNear(L.x+dx,L.y+dy,40);if(Math.hypot(s.x-L.x,s.y-L.y)<200)return s}return spotNear(L.x,L.y,150)}
function lgDuelStart(L){if(!L||!P||P.dead||L.dead)return false;lgReset(L);L.lgDuel=true;L.lgFoe=P;L.hp=L.mhp;L.qi=L.mqi;L.rage=L.mRage*.5;L.med=false;L.lgGraceT=gt+1.2;P.lgDuelK=L.legend;if(L.ai){L.ai.tg=P;L.ai.think=1.2}
 toast('ประลองกับ '+L.name,'ลดพลังชีวิตของ'+L.name+'ให้เหลือครึ่งหนึ่งเพื่อชนะ · แพ้จะไม่ตาย');feed(P.name+' ขอประลองกับ '+L.name,true);sfx('pick');return true}
function lgDuelEnd(win,why){const k=P&&P.lgDuelK;if(!k)return;P.lgDuelK=null;const L=lgFind(k);
 if(L){lgReset(L);L.lgGraceT=gt+2;L.hp=Math.max(L.hp,L.mhp*.5);L.stun=0;L.airCcT=0;L.kdT=0}
 if(why==='cancel'){toast('การประลองยุติ','ออกจากระยะหรือเกิดเหตุแทรก');return}
 if(win){const day=lgDay(),first=lgDuelD[k]!==day;lgDuelD[k]=day;lgRepAdd(k,first?(k==='supreme'?12:15):3,'ชนะการประลอง');toast('ชนะการประลอง!',LGN[k]+(first?' ยอมรับในฝีมือท่าน':' ยิ้มรับ · รางวัลเต็มได้วันละครั้ง'));if(L)say(L,'ฝีมือไม่เลว');sfx('kill')}
 else{if(P&&!P.dead){P.hp=Math.max(P.hp,Math.round(P.mhp*.05));P.stun=0}lgRepAdd(k,2,'แพ้การประลองอย่างสมเกียรติ');toast('พ่ายการประลอง',LGN[k]+' ออมมือให้ · ฝึกฝนแล้วมาใหม่');if(L)say(L,'ยังอ่อนนัก')}
 wSave()}
/* rep */
function lgRepAdd(k,v,why){if(!LGS[k]||!v||!P)return;const R=lgRepObj(),o=R[k]|0;let n=clamp(o+v,0,100);if(k==='supreme'&&P.L<10&&v>0&&n>99)n=Math.max(o,99);
 if(n===o)return;R[k]=n;if(P.x!=null)txt(P.x,P.y-110,LGSH[k]+' '+(v>0?'+':'')+(n-o),v>0?'#ffe9a8':'#ff9a8a',13);
 if(why)feed('สนิทสนมกับ'+LGN[k]+' '+(v>0?'+':'')+(n-o)+' · '+why,true);
 for(const t of [25,55,85,100])if(o<t&&n>=t)toast(LGN[k]+' สนิทสนม '+n,t===25?'ใช้ชุดวิชาลับได้ · โจมตีปกติและท่าที่ 1':t===55?'ปลดล็อกท่าที่ 2':t===85?'ปลดล็อกท่าไม้ตาย':'ปลดล็อกพลังติดตัว');
 if(P.lg===k&&n<LGU.s1&&!P.lgFree&&!P.devAll)lgUnequip(P,P.set|0,true);
 wSave()}
function lgTask(kind){if(!P||!P.sc)return;const f=FACT[P.sc]==='evil'?'evil':'orthodox',v={raid:8,war:15,city:5}[kind]||0,s={raid:3,war:6,city:2}[kind]||0;
 const why=kind==='raid'?'ช่วยป้องกันสำนักฝ่ายเดียวกัน':kind==='war'?'ชนะมหาสงคราม':'ปักธงเมืองให้สำนัก';lgRepAdd(f,v,why);lgRepAdd('supreme',s,why)}
/* ticking */
function lgTick(dt){
 for(let i=LGQ.length-1;i>=0;i--){const q=LGQ[i];q.t-=dt;if(q.t>0)continue;LGQ.splice(i,1);if(!q.any&&(!fighters.includes(q.f)||q.f.dead))continue;q.fn(q.f)}
 for(const f of fighters){
  if(f.lgOrbT>0){f.lgOrbT-=dt;f.lgOrbTick-=dt;if(f.lgOrbTick<=0&&!f.dead){f.lgOrbTick=.5;for(const g of lgFoes(f,95))hurt(f,g,8*pw(f,'s2'),60,Math.atan2(g.y-f.y,g.x-f.x),.05,{})}}
  if(f.lgMirT>0)f.lgMirT-=dt;if(f.lgLsT>0)f.lgLsT-=dt;if(f.lgBrkT>0)f.lgBrkT-=dt;if(f.lgOneT>0)f.lgOneT-=dt;
  if(f.lg){const o=f.set|0;if(f.cdb[o])for(const s in f.cdb[o])f.cdb[o][s]-=dt;if(f.cdL)for(const k in f.cdL)if(k!==f.lg)for(const s in f.cdL[k])f.cdL[k][s]-=dt;
   if(lgPas(f)&&f.lg==='supreme')for(const s of LGSL)if(f.cd[s]>0)f.cd[s]-=dt*.15}
  if(f.legend&&!f.dead)lgLegendTick(f,dt)}
 if(P&&P.lgDuelK){const L=lgFind(P.lgDuelK);if(P.dead)lgDuelEnd(false);else if(!L||L.dead||Math.hypot(L.x-P.x,L.y-P.y)>1400)lgDuelEnd(false,'cancel')}
 duguTick(dt);lgBtn()}
{const _wt=w3Tick;w3Tick=function(dt){_wt(dt);lgTick(dt)}}
{const _wp=warpTo;warpTo=function(id,mode){if(P&&P.lgDuelK)lgDuelEnd(false,'cancel');const r=_wp(id,mode);
 if(LGWARP&&P){const L=lgFind(LGWARP);LGWARP=null;if(L){const s=lgNearSpot(L);P.x=s.x;P.y=s.y;camX=P.x;camY=P.y}}return r}}
/* talking */
function lgBtn(){const b=$('bLg');if(!b)return;let n=null;
 if(P&&state==='play'&&!P.dead&&!P.lgDuelK){let bd=170;for(const g of fighters)if(g.legend&&!g.dead&&!g.lgFoe&&!g.lgDuel){const d=Math.hypot(g.x-P.x,g.y-P.y);if(d<bd){bd=d;n=g}}}
 LGNEAR=n;const on=!!n;if(b._on!==on){b._on=on;b.classList.toggle('hide',!on)}if(on&&b._k!==n.legend){b._k=n.legend;b.textContent='คารวะ '+n.name+' (T)'}}
function lgOpen(L){L=L||LGNEAR;if(!L||!P||state!=='play')return false;LGO=L;state='lgdlg';clearInput();L.med=false;L.fa=Math.atan2(P.y-L.y,P.x-L.x);lgRender();$('lgDlg').classList.remove('hide');return true}
function lgClose(){$('lgDlg').classList.add('hide');LGO=null;resume()}
function lgRender(){const L=LGO,el=$('lgBody');if(!L||!el)return;const k=L.legend,r=lgRep(k),S=LGS[k];
 $('lgT').textContent=L.name+' · '+LGT[k];$('lgSub').textContent='“'+LGSAY[k][lgDay()%3]+'”';el.innerHTML='';
 const sec=(t,info)=>{const d=document.createElement('div');d.className='dv';const b=document.createElement('b');b.textContent=t;const g=document.createElement('div');g.className='dg';d.append(b,g);if(info){const p=document.createElement('div');p.className='info';p.textContent=info;d.append(p)}el.append(d);return g};
 const bt=(g,t,dis,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.disabled=!!dis;b.addEventListener('click',()=>{fn();sfx('pick');if(LGO)lgRender()});g.append(b);return b};
 const ok=t=>r>=t?'✓':'○';
 let g=sec('ความสนิทสนม '+r+'/100 · ชุดวิชาลับ '+S.n,ok(25)+' 25 โจมตีปกติและ '+S.sk.s1.n+' · '+ok(55)+' 55 '+S.sk.s2.n+' · '+ok(85)+' 85 '+S.sk.s3.n+' · '+ok(100)+' 100 พลังติดตัว: '+S.pas+(k==='supreme'?' · ต้องระดับ 10 ขึ้นไปจึงถึง 100':''));
 const day=lgDay(),talked=lgTalkD[k]===day;
 bt(g,talked?'คารวะแล้ววันนี้':'คารวะ (+'+(k==='supreme'?3:5)+')',talked,()=>{lgTalkD[k]=lgDay();lgRepAdd(k,k==='supreme'?3:5,'คารวะ');say(L,pick(LGSAY[k]))});
 bt(g,'มอบเศษคัมภีร์ฉบับเก่า (มี '+W3.frag+') +'+(k==='supreme'?10:12),W3.frag<1,()=>{W3.frag--;lgRepAdd(k,k==='supreme'?10:12,'มอบเศษคัมภีร์');say(L,'ของล้ำค่า ข้าจะจดจำ');wSave()});
 bt(g,'ขอประลอง',false,()=>{const X=L;lgClose();lgDuelStart(X)});
 g=sec('ชุดวิชาลับ',r>=25||P.lgFree||P.devAll?'สวมแทนชุดวิชาของสำนักได้ 1 ชุด · กด Q หรือปุ่มสลับวิชาเพื่อวนกลับ':'ต้องสนิทสนม 25 ขึ้นไปจึงจะสอนวิชาให้');
 if(P.lg===k)bt(g,'ถอดชุดวิชาลับ',false,()=>lgUnequip(P,P.set|0,true));else bt(g,'ใช้ '+S.n,lgEff0(P,k)<25,()=>lgEquip(P,k,true));
 sec('วิธีเพิ่มความสนิทสนม','คารวะวันละครั้ง · มอบเศษคัมภีร์ (ได้จากการโค่นเจ้าสำนัก) · ชนะการประลอง +'+(k==='supreme'?12:15)+' วันละครั้ง'+(k==='supreme'?' · ภารกิจของฝ่ายใดก็ได้ +2 ถึง +6':' · ช่วยป้องกันศึกบุก +8 · ชนะมหาสงคราม +15 · ปักธงเมือง +5 (ฝ่าย'+FACTN[k]+')')+' · โจมตีนอกการประลอง −15');
 const gb=sec('');bt(gb,'ลาจาก',false,()=>lgClose())}


/* ---------- 3.6 NPC movement: paths round obstacles, pauses by role, smooth steering, allies help ---------- */
const DX8=[1,-1,0,0,1,1,-1,-1],DY8=[0,0,1,-1,1,-1,1,-1];
let PFN=0,PFprev=null,PFst=null,PFq=null,PFs=0;
const PF36={calls:0};
const npcHomeHere=b=>!!b&&(!!b.isP||!!(b.home&&b.home===Z.sect));
function pfOkFn(b){const home=npcHomeHere(b)||inSafe(b.x,b.y);
 return i=>{if(!reachG[i])return false;if(SAFEON&&!home){const x=(i%RW)*RS+12,y=((i/RW)|0)*RS+12;if(inSafe(x,y))return false}return true}}
function pfSnap(ok,x,y){const cx=clamp(Math.floor(x/RS),0,RW-1),cy=clamp(Math.floor(y/RS),0,RW-1);if(ok(cy*RW+cx))return cy*RW+cx;
 for(let r=1;r<=4;r++){let best=-1,bd=1e18;for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){if(Math.max(Math.abs(i),Math.abs(j))!==r)continue;const nx=cx+i,ny=cy+j;if(nx<0||ny<0||nx>=RW||ny>=RW)continue;const k=ny*RW+nx;if(!ok(k))continue;const d=(nx*RS+12-x)**2+(ny*RS+12-y)**2;if(d<bd){bd=d;best=k}}if(best>=0)return best}
 return -1}
function pfFind(b,sx,sy,gx,gy){if(!reachG)return null;PF36.calls++;const N=RW*RW;
 if(PFN!==N){PFN=N;PFprev=new Int32Array(N);PFst=new Uint32Array(N);PFq=new Int32Array(N);PFs=0}
 const ok=pfOkFn(b),s=pfSnap(ok,sx,sy),g=pfSnap(ok,gx,gy);if(s<0||g<0)return null;
 PFs++;if(PFs>4e9){PFst.fill(0);PFs=1}
 let h=0,t=0,found=s===g;PFq[t++]=s;PFst[s]=PFs;PFprev[s]=-1;
 while(h<t&&!found){const c=PFq[h++];const cx=c%RW,cy=(c/RW)|0;
  for(let n=0;n<8;n++){const dx=DX8[n],dy=DY8[n],nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=RW||ny>=RW)continue;const k=ny*RW+nx;if(PFst[k]===PFs||!ok(k))continue;
   if(dx&&dy&&(!ok(cy*RW+nx)||!ok(ny*RW+cx)))continue;PFst[k]=PFs;PFprev[k]=c;PFq[t++]=k;if(k===g){found=true;break}}}
 if(!found)return null;
 const out=[];for(let k=g;k!==s&&k>=0;k=PFprev[k])out.push({x:(k%RW)*RS+12,y:((k/RW)|0)*RS+12});out.reverse();
 if(!blocked(gx,gy,12))out.push({x:gx,y:gy});if(!out.length)out.push({x:gx,y:gy});
 return out}
function segOk(b,ax,ay,bx,by){const d=Math.hypot(bx-ax,by-ay),n=Math.max(1,Math.ceil(d/12)),r=Math.max(12,(b.r||14)+1),cs=SAFEON&&!npcHomeHere(b)&&!inSafe(b.x,b.y);
 for(let i=1;i<=n;i++){const t=i/n,x=ax+(bx-ax)*t,y=ay+(by-ay)*t;if(blocked(x,y,r))return false;if(cs&&inSafe(x,y))return false}return true}
/* direction toward a goal: straight when clear, else along a path; null = cannot reach */
function pfDir(b,gx,gy,cmb){const A=b.ai;
 if(!A.los||gt>A.los.t||Math.abs(A.los.gx-gx)+Math.abs(A.los.gy-gy)>24||Math.abs(A.los.bx-b.x)+Math.abs(A.los.by-b.y)>36)A.los={t:gt+rand(.2,.3),gx,gy,bx:b.x,by:b.y,ok:segOk(b,b.x,b.y,gx,gy)};
 const dxg=gx-b.x,dyg=gy-b.y,dg=Math.hypot(dxg,dyg)||1;
 if(A.los.ok){A.pf=null;return{x:dxg/dg,y:dyg/dg,direct:true}}
 let F=A.pf;
 if(!F||gt>F.t||Math.hypot(F.gx-gx,F.gy-gy)>30||F.i>=F.pts.length){
  if(A.pfNoT>gt)return null;
  const pts=pfFind(b,b.x,b.y,gx,gy);if(!pts){A.pf=null;A.pfNoT=gt+1.2;return null}
  F=A.pf={gx,gy,pts,i:0,t:gt+(cmb?1:3),adv:0}}
 if(gt>F.adv){F.adv=gt+.2;let seen=false;for(let j=Math.min(F.pts.length-1,F.i+10);j>=F.i;j--){const q=F.pts[j];if(segOk(b,b.x,b.y,q.x,q.y)){F.i=j;seen=true;break}}
  if(!seen){for(let j=F.i-1;j>=Math.max(0,F.i-8);j--){const q=F.pts[j];if(segOk(b,b.x,b.y,q.x,q.y)){F.i=j;seen=true;break}}
   if(!seen&&!F.re){const pts=pfFind(b,b.x,b.y,gx,gy);if(pts){F.pts=pts;F.i=0;F.re=true}}}}
 let p=F.pts[F.i];while(Math.hypot(p.x-b.x,p.y-b.y)<14&&F.i<F.pts.length-1){F.i++;p=F.pts[F.i]}
 const dx=p.x-b.x,dy=p.y-b.y,d=Math.hypot(dx,dy);if(d<1)return{x:dxg/dg,y:dyg/dg,direct:true};
 return{x:dx/d,y:dy/d,direct:false}}
/* sticky obstacle avoidance: keep one detour side for a moment instead of flipping every frame */
avoid0=function(b,I){const A=b.ai||{},L=Math.hypot(I.mx,I.my);if(!L)return I;let nx=I.mx/L,ny=I.my/L;const look=34,m=Math.min(1,L);
 const free=(x,y,s)=>canAt(b,b.x+x*look*s,b.y+y*look*s);
 if(A.avT>gt&&A.avA!=null){const tx=Math.cos(A.avA),ty=Math.sin(A.avA);
  if(gt>A.avT-.15&&free(nx,ny,1)){A.avT=0}
  else if(free(tx,ty,.7)){I.mx=tx*m;I.my=ty*m;return I}}
 if(!free(nx,ny,1)){const a0=Math.atan2(ny,nx),side=A.avSide||A.strafe||1;
  for(const da of [.6,1.2,1.8,2.5])for(const s of [side,-side]){const a=a0+da*s,tx=Math.cos(a),ty=Math.sin(a);
   if(free(tx,ty,1)){A.avA=a;A.avSide=s;A.avT=gt+rand(.35,.45);I.mx=tx*m;I.my=ty*m;return I}}}
 I.mx=nx*m;I.my=ny*m;return I};
/* who counts as a threat right now (for the own-sect hall guard) */
function threatNear(b,R){const A=b.ai;if(A&&A.tg&&!A.tg.dead&&A.helpT!=null&&gt-A.helpT<8&&hostile(b,A.tg))return true;if(A&&A.thT>gt)return A.thV;let v=false;
 for(const g of fighters){if(g===b||g.dead||g.dummy||inSafe(g.x,g.y))continue;if(Math.hypot(g.x-b.x,g.y-b.y)>R)continue;if(hidden(g,b))continue;if(hostile(b,g)){v=true;break}}
 if(A){A.thT=gt+.4;A.thV=v}return v}
/* allies help: remember who hit whom, and call nearby sect-mates */
const sectOf=f=>!f?null:f.npc?f.home:f.sc;
function callHelp(v,a,vs){if((v._helpT>gt&&v._helpA===a)||a.dead)return;v._helpT=gt+.5;v._helpA=a;let n=0;
 for(const f of fighters){if(f===a||f===v||f.dead||f.isP||!f.ai||f.legend||f.dummy||sectOf(f)!==vs)continue;
  if(Math.hypot(f.x-v.x,f.y-v.y)>560)continue;if(!hostile(f,a))continue;const A=f.ai,cur=A.tg&&!A.tg.dead?A.tg:null;
  if(cur&&cur!==a&&Math.hypot(cur.x-f.x,cur.y-f.y)<Math.hypot(a.x-f.x,a.y-f.y)-150)continue;
  if(cur!==a){A.tg=a;A.pauseT=0;f.med=false;A.leashT=0;A.helpT=gt;if(n<2&&Math.random()<.6&&(v.isP||Math.random()<.4)){say(f,pick(HELPL));n++}}}}
const HELPL=['ศิษย์ร่วมสำนักอย่าห่วง!','ใครกล้ารังแกพวกเรา!','ข้ามาช่วยแล้ว!','ปกป้องสำนัก!'];
/* role of an NPC: how long it rests at each spot */
function npcRest(b){if(b.party||b.raider||b.war||b.legend)return 0;
 if(b.npc){if(b.rank==='guard')return rand(4,9);if(b.rank==='vice'||b.rank==='master')return rand(5,10);return rand(1.5,4.5)}
 return rand(.4,2)}
function lookAround(b){const A=b.ai;if(A.lookT>gt)return;A.lookT=gt+rand(2.5,6);
 if(P&&!P.dead&&Math.hypot(P.x-b.x,P.y-b.y)<240&&Math.random()<.5){b.fa=Math.atan2(P.y-b.y,P.x-b.x)}
 else if(b.anchor&&b.rank==='guard'){const o=Math.atan2(b.anchor.y-(SY+SH/2),b.anchor.x-(SX+SW/2));b.fa=o+rand(-.8,.8)}
 else b.fa=b.fa+rand(-1.6,1.6);
 const c=Math.cos(b.fa);if(c>.2)b.face=1;else if(c<-.2)b.face=-1}
/* outermost AI wrapper */
{const _bi=botI;botI=function(b,dt){const A=b.ai;if(!A||b.dead||b.isP||b.dummy)return _bi(b,dt);
 const wp0=A.wp;
 if(A.mode==='flee'&&(!A.tg||A.tg.dead||!fighters.includes(A.tg))){A.mode='fight';A.fleeT=0}
 let I=_bi(b,dt);if(b.dead)return I;
 const calm=!A.tg&&A.mode!=='flee'&&!(A.leashT>gt)&&!b.med;
 /* rest on arrival */
 if(A.pauseT>gt){if(calm){if(A.nextWp)A.wp=A.nextWp;I.mx=I.my=0;I.atk=false;if(I.cast&&I.cast.k==='dash')I.cast=null;lookAround(b);A.smx=A.smy=0;return I}A.pauseT=0}
 if(calm&&!b.party&&wp0&&A.wp!==wp0&&Math.hypot(wp0.x-b.x,wp0.y-b.y)<60&&A.stuck<.5){const r=npcRest(b);
  if(r>0){A.pauseT=gt+r;A.nextWp=A.wp;A.lookT=gt+rand(.3,1.2);A.pf=null;I.mx=I.my=0;A.smx=A.smy=0;return I}}
 /* NPCs whose post is outside the safe hall do not wander into it */
 const safeAnc=!!(b.anchor&&inSafe(b.anchor.x,b.anchor.y)),inS=inSafe(b.x,b.y);
 if(calm&&SAFEON&&A.wp&&!safeAnc&&inSafe(A.wp.x,A.wp.y)){A.wp=b.anchor?spotNear(b.anchor.x,b.anchor.y,b.anchor.r):null;A.pf=null}
 /* steering: paths round walls and trees */
 const mag=Math.hypot(I.mx,I.my);let nav=null,navMag=mag;
 if(calm&&inS&&!safeAnc&&b.anchor&&mag>.05)nav={x:b.anchor.x,y:b.anchor.y};else
 if(mag>.05&&!(I.cast&&I.cast.k==='dash')&&!inS){
  if(A.leashT>gt&&b.anchor)nav={x:b.anchor.x,y:b.anchor.y};
  else if(calm){if(b.legend&&b.lgSpot)nav=b.lgSpot;else if(b.party&&P)nav={x:P.x,y:P.y};else if(A.wp)nav=A.wp}
  else if(A.tg&&!A.tg.dead&&A.mode!=='flee'){const g=A.tg,d=Math.hypot(g.x-b.x,g.y-b.y),R=aiR69(b);if(d>R*.8){nav={x:g.x,y:g.y,tg:true};navMag=Math.max(mag,.9)}}}
 if(nav){const v=pfDir(b,nav.x,nav.y,!!nav.tg);
  if(v&&(!v.direct||!nav.tg)){I.mx=v.x*navMag;I.my=v.y*navMag;if(v.direct)A.avT=0}
  else if(!v&&calm&&nav===A.wp&&!b.legend){A.wp=null;A.pf=null}}
 /* hard unstuck */
 if(A.stuck>2.2&&!A.tg&&!(A.ustT>gt-8)){A.pf=null;A.los=null;A.avT=0;A.wp=b.anchor?spotNear(b.anchor.x,b.anchor.y,b.anchor.r):spotNear(b.x,b.y,220);A.stuck=0;A.ustT=gt}
 if(A.stuck>2.2){A.ustT=-99;const ok=pfOkFn(b),k=reachG?pfSnap(ok,b.x,b.y):-1;if(k>=0){const x=(k%RW)*RS+12,y=((k/RW)|0)*RS+12;if(Math.hypot(x-b.x,y-b.y)<60&&!blocked(x,y,b.r)){b.x=x;b.y=y}}else{const s=spotNear(b.x,b.y,90);if(Math.hypot(s.x-b.x,s.y-b.y)<150){b.x=s.x;b.y=s.y}}A.stuck=0;A.pf=null;A.los=null}
 /* smooth start/stop and turning */
 const rate=A.tg||A.mode==='flee'||A.pf?12:b.party?9:6,k=1-Math.exp(-rate*dt);
 A.smx=(A.smx||0)+(I.mx-(A.smx||0))*k;A.smy=(A.smy||0)+(I.my-(A.smy||0))*k;
 if(!I.mx&&!I.my&&Math.hypot(A.smx,A.smy)<.15){A.smx=A.smy=0}
 if(I.mx||I.my||A.smx||A.smy){I.mx=A.smx;I.my=A.smy}
 return I}}
/* in a fight, face the foe instead of the strafe direction */
{const _st=stepF;stepF=function(f,dt,I){_st(f,dt,I);if(f.isP||f.dead||!f.ai)return;const g=f.ai.tg;if(!g||g.dead||f.ai.mode==='flee')return;
 if(f.atkT>0||f.castT>0||f.spinT>0||f.pend||f.dashT>0||f.airT>0||f.parry||f.kdT>0||f.stun>0||f.med||f.vaultT>0||f.qgRun||f.airCcT>0)return;
 const dx=g.x-f.x,dy=g.y-f.y;if(dx*dx+dy*dy>360*360)return;f.fa=Math.atan2(dy,dx);const c=Math.cos(f.fa);if(c>.2)f.face=1;else if(c<-.2)f.face=-1}}
function dgScale(n){n=clamp(n|0,1,6);return{n,mobHp:.7+.3*n,bossHp:1+.85*n,cnt:Math.min(8,2+n),dm:1+.04*(n-1)}}
function dgEntrance(){if(Z.t!=='city')return;if(obs.some(o=>o.k==='dgate'))return;for(const id in DGZ){if(DGZ[id].from!==ZID)continue;
 const s=spotNear(WW/2+(Math.random()<.5?-1:1)*rand(260,420),WH/2+rand(260,380),60);addObs({k:'dgate',nc:1,x:s.x,y:s.y,r:26,dg:id})}}
function dgExitObs(){if(!Z.dg||obs.some(o=>o.k==='dexit'))return;addObs({k:'dexit',nc:1,x:SP.x,y:SP.y+70,r:24})}
function dgCan(id){const z=DGZ[id];if(!z)return'ไม่พบดันเจี้ยน';if(!P||P.dead)return'ตอนนี้เข้าไม่ได้';if(P.L<z.minL&&!devOn())return'ต้องระดับปราณ '+z.minL+' ขึ้นไป';if(W3.war&&ZID==='city_center')return'กำลังมีศึกใหญ่ในเมืองนี้';return''}
function dgAllies(n){const out=[];const party=fighters.filter(f=>f.party&&!f.dead&&!f.dgAlly);for(const m of party){if(out.length>=n-1)break;out.push(m)}
 const pool=SCKEYS.filter(k=>k!==P.sc);let i=0;while(out.length<n-1){const sk=pool[(i++)%pool.length];const m=mkNpc(sk,Math.max(1,P.L),'disciple',null,null,i);
  m.name='สหายร่วมทาง '+SCH[sk].sh;m.npc=false;m.party=true;m.dgAlly=true;m.temp=true;m.home=null;m.rank='party';m.anchor=null;if(m.ai){m.ai.tg=null;m.ai.aggro=360}out.push(m)}
 return out}
function dgEnter(id,n){const e=dgCan(id);if(e){toast('เข้าดันเจี้ยนไม่ได้',e);sfx('no');return false}
 const z=DGZ[id],sc=dgScale(n);const _fr=dgFromOf(),_rt=dgRetOf();dgDropOld();DG={id,n:sc.n,sc,from:_fr,ret:_rt,camps:[],boss:null,done:false,t0:gt,kills:0,loot:[],allies:dgAllies(sc.n)};
 genZone(id);SAFEON=false;Z.aggro={};zonePal();zoneDerived();P.x=SP.x;P.y=SP.y;P.kx=P.ky=0;P.qgRun=false;P.airT=0;P.vaultT=0;camX=P.x;camY=P.y;applyStats(P);
 populate();updZn();warpCd=1.5;closeDg();
 toast(z.n,'กลุ่ม '+sc.n+' คน · ศัตรูแข็งแกร่งตามจำนวนคน · ล้มบอส '+z.bn+' เพื่อรับรางวัล');sfx('perfect');return true}
function dgSpawn(){const z=Z,sc=DG.sc;const lv=Math.max(z.lv,Math.min(MAXL,(P?P.L:1)+1));
 const pts=[];for(let i=0;i<4;i++){let best=null,bd=-1;for(let t=0;t<12;t++){const s=freeSpot(null,0);const d=Math.min(Math.hypot(s.x-SP.x,s.y-SP.y),...pts.map(p=>Math.hypot(p.x-s.x,p.y-s.y)));if(d>bd){bd=d;best=s}}pts.push(best)}
 pts.sort((a,b)=>Math.hypot(a.x-SP.x,a.y-SP.y)-Math.hypot(b.x-SP.x,b.y-SP.y));
 pts.slice(0,3).forEach((p,ci)=>{const camp={x:p.x,y:p.y,mobs:[]};for(let i=0;i<sc.cnt;i++){const sk=z.mob[(i+ci)%z.mob.length];const m=mkNpc(sk,lv,'disciple',{x:p.x,y:p.y,r:180},null,i);dgFoe(m,sc.mobHp,sc.dm);m.name=['ทหารวิญญาณ','ผู้พิทักษ์ศิลา','สาวกมาร','อสูรเงา'][i%4]+' '+SCH[sk].sh;camp.mobs.push(m);fighters.push(m)}DG.camps.push(camp)});
 const bp=pts[3];const b=mkNpc(z.boss,Math.min(MAXL,lv+2),'master',{x:bp.x,y:bp.y,r:200},null,0);dgFoe(b,sc.bossHp*2.2,sc.dm*1.15);b.name=z.bn;b.dgBoss=true;b.armK={s1:'gold',s2:'gold',s3:'red'};b.ctb=new Map();b.armCyc=gt+8;DG.boss=b;fighters.push(b);
 for(const m of DG.allies){if(!fighters.includes(m))fighters.push(m);resetBot(m);const s=spotNear(P.x,P.y,90);m.x=s.x;m.y=s.y}}
function dgFoe(m,hp,dm){m.dgFoe=true;m.home=null;m.rank=m.rank==='master'?'dgboss':'dgmob';m.temp=true;m.fac=null;m.hpMul=(m.hpMul||1)*hp;applyStats(m);m.dm*=dm;m.hp=m.mhp;if(m.ai){m.ai.aggro=m.ai.aggro0=420}}
function dgLeave(win){if(!DG)return false;const d=DG,ret=d.ret;DG=null;for(const m of d.allies)if(m.dgAlly){const j=fighters.indexOf(m);if(j>=0)fighters.splice(j,1)}
 warpTo(d.from,'silent');if(ret){const s=spotNear(ret.x,ret.y,40);P.x=s.x;P.y=s.y;camX=P.x;camY=P.y}
 toast(win?'ออกจากดันเจี้ยน':'ออกจากดันเจี้ยนแล้ว',win?'ของที่ได้อยู่ในหน้าสถานะ (C)':'ความคืบหน้าในดันเจี้ยนนี้หายไป');return true}
function dgLoot(g,boss){const z=dgOf(DG.id);const out=[];
 if(boss){const r=z.maxR;const slots=['w','neck',...ARMS];const s=pick(slots);const own=P&&SCH[P.sc]?SCH[P.sc].sets.map(v=>v.wep||'fist'):['sword'];
  const it=mkItem(s,r,s==='w'?pick(own):s==='neck'?null:pick(['heavy','light','scholar']),g.L);if(gGive(it,true))out.push(itemName(it));
  for(const k of z.mat){const n=2+DG.n;crAdd(k,n);out.push(matN(k)+' ×'+n)}if(Math.random()<.5+.08*DG.n){crAdd('ancient',1);out.push(matN('ancient'))}crSave()}
 else{if(Math.random()<.22){const r=Math.min(z.maxR,Math.random()<.15?z.maxR:Math.random()<.5?1:0);const s=pick(['w','neck',...ARMS]);const it=mkItem(s,r,s==='w'?pick(Object.keys(WTN)):s==='neck'?null:pick(['heavy','light','scholar']),g.L);if(gGive(it,true))out.push(itemName(it))}
  if(Math.random()<.5){const k=pick(z.mat);crAdd(k,1);crSave();out.push(matN(k))}}
 DG.loot.push(...out);return out}
function dgLeft(){if(!DG)return 0;let n=0;for(const c of DG.camps)for(const m of c.mobs)if(!m.dead&&fighters.includes(m))n++;return n+(DG.boss&&!DG.boss.dead?1:0)}
/* no fast travel out of a dungeon, world map shows the way out */
{const _ft=fastTravel;fastTravel=function(id){if(Z.dg)return'อยู่ในดันเจี้ยน ออกทางประตูทางออกก่อน';return _ft(id)}}
/* boss phases: gold armour every few seconds, red armour on its big move */
function bossTick(b,dt){if(!b||b.dead)return;if(gt>=(b.armCyc||0)){b.armCyc=gt+(b.wb?10:12);armSet(b,'gold',b.wb?4:3);if(near2P(b))txt(b.x,b.y-118,'เกราะทอง!','#ffd35a',16)}}
function wbAnnounce(z){WB.cur={z,until:gt+300,hpF:1,spawned:false};toast('บอสโลกปรากฏตัว!',WBN+' ที่ '+ZONES[z].n+' · อยู่ 5 นาที · ใครตีมากได้ส่วนแบ่งมาก');feed('บอสโลก '+WBN+' ปรากฏที่ '+ZONES[z].n,true);sfx('perfect')}
function wbSpawn(){const c=WB.cur;if(!c||c.spawned||ZID!==c.z||Z.dg)return null;c.spawned=true;
 const s=spotNear(WW/2+160,WH/2-120,80);const b=mkNpc('iron',MAXL,'master',{x:s.x,y:s.y,r:260},null,0);b.name=WBN;b.wb=true;b.home=null;b.fac=null;b.rank='wboss';b.temp=true;b.npc=true;
 b.hpMul=(b.hpMul||1)*14;applyStats(b);b.dm*=1.35;b.hp=Math.max(1,Math.round(b.mhp*c.hpF));b.armK={s1:'gold',s2:'gold',s3:'red'};b.armCyc=gt+6;b.ctb=new Map();b.x=s.x;b.y=s.y;if(b.ai){b.ai.aggro=b.ai.aggro0=520}fighters.push(b);c.boss=b;
 const nh=Math.min(10,4+(Math.random()*7|0));for(let i=0;i<nh;i++){const sk=pick(SCKEYS);const h=mkNpc(sk,Math.max(5,MAXL-3-(i%4)),'disciple',{x:s.x,y:s.y,r:300},null,i);h.name='จอมยุทธ '+SCH[sk].sh+' '+(i+1);h.wbHunter=true;h.home=null;h.temp=true;h.rank='hunter';const q=spotNear(s.x,s.y,280);h.x=q.x;h.y=q.y;if(h.ai){h.ai.tg=b;h.ai.aggro=h.ai.aggro0=600}fighters.push(h)}
 return b}
function wbTick(dt){if(!P||state==='title')return;if(!WB.cur){if(gt>=WB.next&&!Z.dg)wbAnnounce(pick(WBZ));return}
 const c=WB.cur;if(gt>c.until){if(c.boss&&fighters.includes(c.boss)&&!c.boss.dead){const j=fighters.indexOf(c.boss);fighters.splice(j,1)}for(let i=fighters.length-1;i>=0;i--)if(fighters[i].wbHunter)fighters.splice(i,1);WB.cur=null;WB.next=gt+480;toast('บอสโลกหายไปแล้ว',WBN+' กลับคืนสู่หุบเขา');return}
 if(ZID===c.z&&!c.spawned)wbSpawn();if(c.boss&&ZID!==c.z){c.hpF=c.boss.mhp?c.boss.hp/c.boss.mhp:1;c.spawned=false;c.boss=null}}
function wbDie(b){const c=WB.cur;if(!b.ctb)return;let tot=0;for(const v of b.ctb.values())tot+=v;const mine=(b.ctb.get(P)||0)+fighters.filter(f=>f.party).reduce((s,f)=>s+(b.ctb.get(f)||0)*.5,0);
 const share=tot>0?clamp(mine/tot,0,1):0,roll=Math.random(),score=share*.7+roll*.3;if(share>0)try{qgUnlock90('world_boss')}catch(e){}/* [Claude 9.0] */
 const r=score>=.5?4:score>=.32?3:score>=.18?2:score>=.08?1:0;const got=[];
 if(share>0){const s=pick(['w','neck',...ARMS]);const own=P&&SCH[P.sc]?SCH[P.sc].sets.map(v=>v.wep||'fist'):['sword'];const it=mkItem(s,r,s==='w'?pick(own):s==='neck'?null:pick(['heavy','light','scholar']),MAXL);if(gGive(it,true))got.push(itemName(it)+' ('+RCN[r]+')');
  const nm=1+Math.round(share*6);crAdd('skyCrystal',nm);crAdd('demonBlood',nm);got.push('ของหายากจากยอดเขา ×'+nm);if(share>=.15||roll>.7){crAdd('ancient',1);got.push(matN('ancient'))}crSave()}
 const top=[...b.ctb.entries()].sort((x,y)=>y[1]-x[1]).slice(0,3).map(([f,v])=>(f.name||'?')+' '+Math.round(100*v/Math.max(1,tot))+'%');
 WB.last={share,roll,score,r:share>0?r:-1,got};toast('ล้มบอสโลก '+WBN+'!',share>0?'ส่วนร่วมของท่าน '+Math.round(share*100)+'% · ได้ '+got.join(' · '):'ท่านไม่ได้ร่วมตี จึงไม่ได้รางวัล');feed('อันดับผู้ร่วมล้มบอส: '+top.join(' · '),true);sfx('perfect');
 wbSendHome();if(c){WB.cur=null;WB.next=gt+480}}
function dgZ(){return DG?(DGZ[DG.id]||LFZ[DG.id]||null):null}
function lfFormOf(hpF){return hpF>.75?'human':hpF>.5?'assassin':hpF>.25?'beast':'sea'}
function lfSetForm(b,form,quiet){if(!b||!LFS[form])return;const was=b.lfSet;b.lfForm=form==='mount'?b.lfForm:form;b.lfSet=form;b.wep='fist';
 if(b.isP&&b===P&&P.lfPlay)lfUi();
 if(was===form||quiet)return;armSet(b,'red',2);for(const k of ['s1','s2']){if(b.cd)b.cd[k]=Math.min(b.cd[k]||0,1)}
 if(near2P(b)){txt(b.x,b.y-124,LFFN[form],LFC[form],18);fxs.push({k:'ring',x:b.x,y:b.y,life:.8,max:.8,c:LFC[form],r:260});fxs.push({k:'ult',x:b.x,y:b.y,life:.8,max:.8,c:LFRGB[form],r:200})}
 lfShock(b,260,14,320);if(!b.isP)toast('หลัวเฟิงเปลี่ยนร่าง',LFFN[form])}
function lfFoes(b,R){const out=[];for(const g of fighters){if(g===b||g.dead||g.dummy)continue;if(b.isP?!(g.dgFoe):!(g.isP||g.party||g.dgAlly))continue;if(Math.hypot(g.x-b.x,g.y-b.y)<=R)out.push(g)}return out}
function lfShock(b,R,dmg,kb,cc){const t=lfFoes(b,R).slice(0,24);for(const g of t){const a=Math.atan2(g.y-b.y,g.x-b.x);hurt(b,g,dmg*(b.dm||1),kb,a,.2,{cc:cc||null,lfMech:1})}return t.length}
function lfCan(asBoss){const z=LFZ.lf_rift;if(!P||P.dead)return'ตอนนี้เข้าไม่ได้';if(asBoss&&!devOn())return'เล่นเป็นหลัวเฟิงได้เฉพาะโหมดทดสอบ';if(P.L<z.minL&&!devOn())return'ต้องระดับปราณ '+z.minL+' ขึ้นไป';if(W3.war&&ZID==='city_center')return'กำลังมีศึกใหญ่ในเมืองนี้';return''}
function lfAllies(n){const out=[];for(const m of fighters.filter(f=>f.party&&!f.dead&&!f.dgAlly)){if(out.length>=n-1)break;out.push(m)}
 let i=0;while(out.length<n-1){const sk=SCKEYS[i%SCKEYS.length];const m=mkNpc(sk,clamp(12+(i%4),1,MAXL),'disciple',null,null,i);i++;
  m.name='จอมยุทธ '+SCH[sk].sh+' '+i;m.npc=false;m.party=true;m.dgAlly=true;m.temp=true;m.home=null;m.rank='party';m.anchor=null;if(m.ai){m.ai.tg=null;m.ai.aggro=m.ai.aggro0=900}out.push(m)}
 return out}
function lfEnter(n,asBoss){const e=lfCan(asBoss);if(e){toast('เข้ารอยแยกกาลเวลาไม่ได้',e);sfx('no');return false}
 n=clamp(n|0,1,50);const z=LFZ.lf_rift;const _fr=dgFromOf(),_rt=dgRetOf();dgDropOld();
 DG={id:'lf_rift',n,lf:true,asBoss:!!asBoss,sc:{n,mobHp:1,bossHp:1,cnt:0,dm:1},from:_fr,ret:_rt,camps:[],boss:null,done:false,t0:gt,kills:0,loot:[],allies:asBoss?[]:lfAllies(n)};
 genZone('lf_rift');SAFEON=false;Z.aggro={};zonePal();zoneDerived();if(asBoss){const _s=spotNear(SP.x,SP.y-520,60);P.x=_s.x;P.y=_s.y}else{P.x=SP.x;P.y=SP.y}P.kx=P.ky=0;P.qgRun=false;P.airT=0;P.vaultT=0;camX=P.x;camY=P.y;
 if(asBoss)lfPlay(true);applyStats(P);if(asBoss)P.hp=P.mhp;
 populate();updZn();warpCd=1.5;closeDg();
 toast(z.n,asBoss?'ท่านคือหลัวเฟิง · ผู้บุก '+(n-1)+' คน (บอท) · X เปลี่ยนร่าง · Z เรียกยาน':'ผู้บุก '+n+' คน (ท่าน + บอท '+(n-1)+') · ล้มหลัวเฟิง บอสที่ยากที่สุดในเกม');sfx('perfect');return true}
function lfSpawn(){const lv=MAXL,n=DG.n,far={x:SP.x,y:SP.y-520};const bp=spotNear(far.x,far.y,60);
 if(DG.asBoss){const camp={x:SP.x,y:SP.y,mobs:[]};for(let i=0;i<n-1;i++){const sk=SCKEYS[i%SCKEYS.length];const m=mkNpc(sk,clamp(12+(i%4),1,MAXL),'disciple',{x:SP.x,y:SP.y,r:420},null,i);dgFoe(m,1,1);m.name='ผู้บุก '+SCH[sk].sh+' '+(i+1);if(m.ai){m.ai.tg=P;m.ai.aggro=m.ai.aggro0=1200}camp.mobs.push(m);fighters.push(m)}DG.camps.push(camp);return}
 const b=mkNpc('cloud',lv,'master',{x:bp.x,y:bp.y,r:420},null,0);dgFoe(b,7+1.3*n,1.8);b.name='หลัวเฟิง';b.lfBoss=true;b.dgBoss=true;b.gd='m';
 b.armK={s1:'gold',s2:'gold',s3:'red'};b.ctb=new Map();b.armCyc=gt+6;b.lfRideT=0;b.lfRideNext=gt+40;b.lfMechT=gt+5;lfSetForm(b,'human',true);
 if(b.ai){b.ai.aggro=b.ai.aggro0=1400;b.ai.dodgeP=.6}DG.boss=b;fighters.push(b);
 for(const m of DG.allies){if(!fighters.includes(m))fighters.push(m);resetBot(m);const s=spotNear(P.x,P.y,160+Math.random()*160);m.x=s.x;m.y=s.y}}
/* the boss brain: forms by HP, mount every 40-55 s, form mechanics */
function lfTick(b,dt){if(!b||b.dead)return;const hpF=b.mhp?b.hp/b.mhp:1;
 if(!b.isP){if(b.lfRideT>0){b.lfRideT-=dt;if(b.lfRideT<=0){lfSetForm(b,lfFormOf(hpF))}}
  else{const f=lfFormOf(hpF);if(f!==b.lfSet)lfSetForm(b,f);if(gt>=b.lfRideNext){b.lfRideNext=gt+40+Math.random()*15;b.lfRideT=14;lfSetForm(b,'mount')}}}
 if(b.isP&&P.lfCheat){P.qi=P.mqi;P.rage=P.mRage;for(const k of ['s1','s2'])if(P.cd[k]>.6)P.cd[k]=Math.min(P.cd[k],.6);if(!(P.rArmT>0))P.gArmT=Math.max(P.gArmT||0,.3)}
 if(gt<(b.lfMechT||0))return;const form=b.lfSet;
 if(form==='sea'){b.lfMechT=gt+7;const n=lfShock(b,420,16,280,{root:.8});if(near2P(b)){fxs.push({k:'ring',x:b.x,y:b.y,life:.9,max:.9,c:'#5ac8ff',r:420});txt(b.x,b.y-128,'คลื่นวงแหวน','#9fe2ff',15)}}
 else if(form==='human'){b.lfMechT=gt+9;const t=lfFoes(b,700).sort((p,q)=>Math.hypot(q.x-b.x,q.y-b.y)-Math.hypot(p.x-b.x,p.y-b.y))[0];if(t&&!b.isP){const s=spotNear(t.x,t.y,80);b.x=s.x;b.y=s.y;armSet(b,'gold',1.2);lfShock(b,140,18,200,{kup:.8});if(near2P(b))txt(b.x,b.y-128,'บินโฉบ!','#fff2b0',15)}}
 else if(form==='beast'){b.lfMechT=gt+8;armSet(b,'gold',2.5);if(near2P(b))txt(b.x,b.y-128,'หนังเขาทองแข็งแกร่ง','#ffd35a',15)}
 else if(form==='assassin'){b.lfMechT=gt+6;if(!b.isP){const low=lfFoes(b,800).sort((p,q)=>p.hp/p.mhp-q.hp/q.mhp)[0];if(low&&low.hp<low.mhp*.6){const s=spotNear(low.x-Math.cos(low.fa||0)*50,low.y-Math.sin(low.fa||0)*50,40);b.x=s.x;b.y=s.y;b.fa=Math.atan2(low.y-b.y,low.x-b.x);if(b.ai)b.ai.tg=low;if(near2P(b))txt(b.x,b.y-128,'วาร์ปหลังเป้า','#d8c4ff',15)}}}
 else if(form==='mount'){b.lfMechT=gt+5;lfShock(b,190,10,180)}}
/* casting a form skill: works without learning the move, sets parry, plays legend effects */
{const _dc=doCast;doCast=function(f,c,I){const k=c&&c.k;if(!lfOf(f)||(k!=='s1'&&k!=='s2'&&k!=='s3'))return _dc(f,c,I);
 const sl0=f.sl[k],cd0=f.cd[k];if(!(sl0>=1))f.sl[k]=1;try{_dc(f,c,I)}finally{if(!(sl0>=1))f.sl[k]=sl0}
 if(f.cd[k]>0&&!(cd0>0)){const S=skOf(f,k);if(S&&S.lfPar)f.lfParT=1.4;if(S&&S.lgFx&&LGFX[S.lgFx])try{LGFX[S.lgFx](f,S)}catch(e){}
  if(f.isP&&P.lfCheat)f.cd[k]=Math.min(f.cd[k],k==='s3'?3:.8)}}}
/* dev mode: the creator plays หลัวเฟิง */
function lfPlay(on){if(!P)return;if(on){if(P.lfPlay)return;P.lfPlay=true;P.lfLg0=P.lg||null;P.lfWep0=P.wep;P.lg=null;P.lfCheat=true;P.lfHp0=P.hpMul||1;P.hpMul=8;P.lfBoss=true;P.armK={s1:'gold',s2:'gold',s3:'red'};P.lfMechT=gt+5;lfSetForm(P,'human',true);P.lfForm='human';applyStats(P);P.hp=P.mhp;P.qi=P.mqi;lfUi();toast('โหมดทดสอบ · ท่านคือหลัวเฟิง','X เปลี่ยนร่าง · Z เรียกหรือลงยาน · สกิลแรงพิเศษ คูลดาวน์สั้น เกราะทองตลอด')}
 else{if(!P.lfPlay)return;P.lfPlay=false;P.lfGM=false;P.lfCheat=false;P.lfSet=null;P.lfForm=null;P.lfBoss=false;P.armK=null;P.lg=P.lfLg0||null;P.lfLg0=null;P.hpMul=P.lfHp0||1;P.gArmT=0;P.rArmT=0;applyStats(P);P.hp=Math.min(P.hp,P.mhp);P.wep=P.lfWep0||((typeof wepNeed==='function')?wepNeed(P):P.wep);P.lfWep0=null;lfUi()}}
function lfCycle(){if(!P||!P.lfPlay)return false;const i=LFFORM.indexOf(P.lfForm||'human');const n=LFFORM[(i+1)%4];P.lfForm=n;lfSetForm(P,P.lfSet==='mount'?'mount':n);if(P.lfSet==='mount')P.lfForm=n;toast('ร่างถัดไป',LFFN[n]+(P.lfSet==='mount'?' (ลงยานเพื่อใช้)':''));return true}
function lfRide(){if(!P||!P.lfPlay)return false;if(P.lfSet==='mount')lfSetForm(P,P.lfForm||'human');else lfSetForm(P,'mount');return true}
{const _de=dgEnter;dgEnter=function(id,n){if(LFZ[id])return lfEnter(LFOPT[clamp(n|0,1,LFOPT.length)-1],false);return _de(id,n)}}
/* leaving or dying ends the boss role */
{const _dl=dgLeave;dgLeave=function(win){const was=DG&&DG.lf;const r=_dl(win);if(was&&!(P&&P.lfGM))lfPlay(false);return r}}
function lfUi(){try{if(P&&inGame())applySchoolUi()}catch(e){}try{lfBtnUpd()}catch(e){}}
function swWhy(f){if(f.dead)return'ตอนนี้สลับไม่ได้';if(f.stun>0)return'กำลังติดมึน';if(f.swT>0)return'รอคูลดาวน์สลับวิชา '+Math.ceil(f.swT)+' วิ';return'กำลังออกท่าหรือลอยตัวอยู่'}
function swNo(f){toast('ยังสลับวิชาไม่ได้',swWhy(f));sfx('no')}
/* entering a dungeon while inside one: go back to the real map, drop the old helpers and boss role */
function dgFromOf(){return (Z&&Z.dg&&DG&&ZONES[DG.from])?DG.from:(ZONES[ZID]?ZID:'city_center')}
function dgRetOf(){return (Z&&Z.dg&&DG&&ZONES[DG.from])?(DG.ret||null):(ZONES[ZID]&&P?{x:P.x,y:P.y}:null)}
function dgDropOld(){if(DG){for(const m of (DG.allies||[]))if(m&&m.dgAlly){const j=fighters.indexOf(m);if(j>=0)fighters.splice(j,1)}}if(P&&P.lfPlay&&!P.lfGM)lfPlay(false)}
/* world boss hunters walk off one by one after the boss falls */
function wbSendHome(){let n=0;for(const f of fighters){if(!f.wbHunter)continue;f.wbLeaveT=gt+(f.dead?0:2.5+n*.6);n++;if(f.ai){f.ai.tg=null;f.ai.aggro=f.ai.aggro0=0}}}
function wbLeaveTick(){for(let i=fighters.length-1;i>=0;i--){const f=fighters[i];if(!f.wbHunter||!(f.wbLeaveT>0)||gt<f.wbLeaveT)continue;
  if(!f.dead&&nearC(f.x,f.y)){fxs.push({k:'ring',x:f.x,y:f.y,life:.5,max:.5,c:'#e8e0c8',r:40});spark(f.x,f.y-24,'#f4ecd6',10,140)}fighters.splice(i,1)}}
// ship skills: the beam is the plasma VFX of 5.3
const SHIPBEAM54='ลำแสงพลาสมาเรือสุสาน';
// ---- free GM หลัวเฟิง (dev mode): stays on across all 13 maps, dungeons, world boss and รอยแยก, through fast travel
function lfGm54(on){if(!P)return false;if(on){if(!devOn()){toast('โหมด GM หลัวเฟิง','เปิดได้เฉพาะโหมดทดสอบ');return false}if(P.dead)return false;
  if(!P.lfPlay)lfPlay(true);P.lfGM=true;lfUi();toast('โหมด GM หลัวเฟิง','เล่นได้ทุกแมพ ดันเจี้ยน บอสโลก และรอยแยก · X เปลี่ยนร่าง · Z เรียกหรือลงยานเรือสุสาน');return true}
 P.lfGM=false;if(P.lfPlay)lfPlay(false);return true}
/* AI spacing: long weapons keep their distance, the ship stays 260-440 away */
{const _bi=botI;botI=function(b,dt){const I=_bi(b,dt);try{if(!I||b.dead||b.isP||b.dummy)return I;const R=reachOf6(b);
 /* [Claude 6.9] no swinging at air: a melee bot only swings once the target's edge is inside its real reach, otherwise it keeps walking in */
 if(!leg6()&&I.atk&&!R.proj){const A=b.ai,g=A&&A.tg;if(g&&!g.dead){const dx=g.x-b.x,dy=g.y-b.y,d=Math.hypot(dx,dy)||1;if(d>R.rng+(g.r||14)-2){I.atk=false;if(!R.keep||d>R.keep[1]){I.mx=dx/d;I.my=dy/d}}}}
 if(!R.keep)return I;const A=b.ai,g=A&&A.tg;if(!g||g.dead)return I;
 const dx=g.x-b.x,dy=g.y-b.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,s=(A.strafe||1);
 if(d<R.keep[0]){I.mx=-ux+(-uy)*s*.4;I.my=-uy+ux*s*.4}else if(d<R.keep[1]){I.mx=-uy*s*.6;I.my=ux*s*.6}
 if(d<R.rng+(g.r||14)&&!I.cast&&b.atkT<=0)I.atk=true}catch(e){}return I}}
function reachTxt6(f){const R=reachOf6(f);return{rng:R.rng,arc:R.arc,cd:R.cd,n:R.n,txt:'ระยะโจมตี '+R.rng+' px'+(R.proj?' (ยิงไกล)':' · มุม '+R.arc+'°')+' · ความเร็วตี '+R.cd.toFixed(2)+' วิ/ครั้ง'}}

/* ===== [Claude 7.6] NPC meditation out of combat (all AI kinds: 8-sect bots, sect disciples/masters, party, legends, bosses).
   Sit (f.med) when: alive, >= 4.5 s since last combat and last hit, no hostile within 320 px, and HP < 90% or Qi < 80%;
   stay until HP >= 98% and Qi >= 95% (at least 2.5 s). Idle disciples in their own sect also sit to train for 8-14 s.
   Stand at once when hit, when a hostile comes within 240 px, or when given a target (call for help / attack order).
   Regen itself is stepF's (04): HP 9/s and Qi 16/s for every fighter with f.med. Off under ST_LEGACY (old suites unchanged).
   Uses its own random numbers, never Math.random, so seeded games keep the same sequence. ===== */
var MED76=(function(){
 var C={idle:4.5,clear:320,cancel:240,hpIn:.9,qiIn:.8,hpOut:.98,qiOut:.95,minT:2.5,trMin:8,trMax:14,trP:.03,trCd:[10,22],partyFar:260};
 var seed=7654321;function rnd(){seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff}
 function on(){return !(typeof ST_LEGACY!=='undefined'&&ST_LEGACY)}
 function foeNear(b,r){for(var i=0;i<fighters.length;i++){var g=fighters[i];if(g===b||g.dead||g.dummy)continue;
  if(Math.abs(g.x-b.x)>r||Math.abs(g.y-b.y)>r)continue;if(Math.hypot(g.x-b.x,g.y-b.y)>=r)continue;
  var h=false;try{h=hostile(b,g)}catch(e){h=false}if(h)return g}return null}
 function busy(b){return b.atkT>0||b.castT>0||b.spinT>0||!!b.pend||b.dashT>0||b.airT>0||b.kdT>0||b.airCcT>0||b.stun>0||b.vaultT>0||!!b.qgRun||!!b.parry||(b.jz||0)>2}
 function water(b){try{return typeof onWater==='function'&&!!onWater(b)}catch(e){return false}}
 function idleFor(b){return Math.min(gt-(b.lastCombat==null?-99:b.lastCombat),gt-(b.lastHurt==null?-99:b.lastHurt))}
 /* can this NPC sit now (any reason) */
 function canSit(b){var A=b.ai;if(!A||b.dead||b.isP||b.dummy||b.lgDuel||b.lfPlay)return false;
  if(A.tg&&!A.tg.dead)return false;if(A.mode==='flee')return false;if(A.leashT>gt)return false;
  if(busy(b)||water(b))return false;
  if(!b.npc&&!b.party&&typeof inSafe==='function'&&inSafe(b.x,b.y))return false;
  if(b.party&&P&&!P.dead&&Math.hypot(P.x-b.x,P.y-b.y)>C.partyFar)return false;
  if(idleFor(b)<C.idle)return false;
  return !foeNear(b,C.clear)}
 function needRegen(b){return b.hp<b.mhp*C.hpIn||b.qi<b.mqi*C.qiIn}
 function trainer(b){return !!(b.npc&&b.home&&(!b.rank||b.rank==='disciple')&&!b.raider&&!b.war&&!b.temp&&typeof Z==='object'&&Z&&Z.sect===b.home)}
 function start(b,k){var A=b.ai;b.med=true;b.qgRun=false;A.medUntil=gt+1e6;A.pauseT=0;
  b.m76={on:true,k:k,t0:gt,until:k==='train'?gt+C.trMin+rnd()*(C.trMax-C.trMin):0,chk:0};return k}
 function stop(b,why){var A=b.ai;if(b.m76&&b.m76.k==='train')b.m76cd=gt+C.trCd[0]+rnd()*(C.trCd[1]-C.trCd[0]);
  b.m76=null;b.med=false;if(A)A.medUntil=0;b.m76why=why;return why}
 /* one frame while sitting: returns null to keep sitting, or the reason it stood up */
 function hold(b,dt){var M=b.m76,A=b.ai;
  if(b.dead)return stop(b,'dead');
  if(!b.med)return stop(b,gt-(b.lastHurt==null?-99:b.lastHurt)<.6?'hit':'order');
  if(A&&A.tg&&!A.tg.dead)return stop(b,'order');
  M.chk-=dt;if(M.chk<=0){M.chk=.2;
   if(foeNear(b,C.cancel))return stop(b,'foe');
   if(b.party&&P&&!P.dead&&Math.hypot(P.x-b.x,P.y-b.y)>C.partyFar)return stop(b,'follow')}
  var el=gt-M.t0;
  if(M.k==='regen'){if(el>=C.minT&&b.hp>=b.mhp*C.hpOut&&b.qi>=b.mqi*C.qiOut)return stop(b,'full')}
  else if(gt>=M.until){if(needRegen(b)){M.k='regen';return null}return stop(b,'trained')}
  return null}
 /* decide whether to start sitting (checked a few times a second per NPC) */
 function tryStart(b,dt){if(b.med||b.m76)return null;
  b.m76c=(b.m76c==null?(b.id||0)%7*.06:b.m76c)-dt;if(b.m76c>0)return null;b.m76c=.35+rnd()*.25;
  if(!canSit(b))return null;
  if(needRegen(b))return start(b,'regen');
  if(trainer(b)&&!(b.m76cd>gt)&&rnd()<C.trP)return start(b,'train');
  return null}
 /* [Claude 7.7] 06h (Gemini) runs the NPC meditation AI when it is loaded */
 function h77(){return false}/* [Claude 7.7b] no hand-off any more: v7.6 rules (user asked) */
 return{C:C,on:on,h77:h77,canSit:canSit,needRegen:needRegen,trainer:trainer,start:start,stop:stop,hold:hold,tryStart:tryStart,foeNear:foeNear,idleFor:idleFor,
  reseed:function(s){seed=s|0||7654321}};
})();
{const _bi=botI;botI=function(b,dt){
 if(!MED76.on()||!b.ai||b.dead||b.isP||b.dummy)return _bi(b,dt);/* [Claude 7.7b] MED76 runs the AI again (h77 hand-off removed) */
 const Z0={mx:0,my:0,atk:false,cast:null,parry:false};
 if(b.m76&&b.m76.on){if(MED76.hold(b,dt)==null){b.ai.tg=null;return Z0}return _bi(b,dt)}
 const I=_bi(b,dt);if(b.dead||b.med)return I;
 if(MED76.tryStart(b,dt))return Z0;
 return I}}

/* ==== [Claude 8.7] BEGIN 08f-merge (code that lived in 08f up to v8.6.16; installed by 08f in the old order) ==== */
/* [F12] มหาสงครามบน event_grandwar · was 08f lines 6211–6322 */
function m87_grandWar(K) {
 'use strict';
 var byId = K.byId, isOn = K.isOn, isWarNow = K.isWarNow;
 var captureOverworldReturn86 = K.lazy('captureOverworldReturn86'), clearActExit86 = K.lazy('clearActExit86'), startActExitCountdown86 = K.lazy('startActExitCountdown86');
 var _sw86gw, _spw86gw, _ew86gw, _wt86gw;
 return function () {
 /* ============================================================================
 * DEDICATED GRAND WAR (`W3.war`) ON `event_grandwar` + 30s POST-MATCH GRACE
 * ============================================================================ */
 if (typeof startWar === 'function' && typeof endWar === 'function' && typeof spawnWar === 'function' && typeof warTick === 'function') {
 _sw86gw = startWar;
 _spw86gw = spawnWar;
 _ew86gw = endWar;
 _wt86gw = warTick;

 spawnWar = function () {
 if (!isOn()) return _spw86gw.apply(this, arguments);
 var W = (typeof W3 === 'object' && W3) ? W3.war : null;
 if (!W || W.spawned || ZID !== 'event_grandwar') return;
 W.spawned = true;
 var facs = ['orthodox', 'evil'];
 for (var fi = 0; fi < facs.length; fi++) {
 var fac = facs[fi];
 var ks = SCKEYS.filter(function (k) { return FACT[k] === fac; });
 var lead = ks[(W.seed + (fac === 'evil' ? 1 : 0)) % 4];
 var side = (fac === FACT[P.sc]) ? -1 : 1;
 var cx = WW / 2 + side * 480;
 var an = { x: WW / 2, y: WH / 2, r: 480 };
 ks.forEach(function (k, i) {
 var r = (k === lead) ? 'master' : 'vice';
 var b = mkTemp(k, r === 'master' ? 12 : 10, r, an, i);
 b.war = fac;
 b.name = (r === 'master' ? 'แม่ทัพ' : 'ทัพ') + (fac === 'evil' ? 'อธรรม' : 'ธรรมะ') + ' ' + b.name;
 var s = spotNear(cx, WH / 2 + (i - 1.5) * 120, 75);
 b.x = s.x; b.y = s.y;
 b.ai.aggro0 = b.ai.aggro = 760;
 fighters.push(b);
 });
 }
 };

 startWar = function () {
 if (!isOn()) return _sw86gw.apply(this, arguments);
 if ((typeof W3 === 'object' && W3 && W3.war) || !P || !P.sc) return false;
 if (typeof W3 === 'object' && W3 && W3.raid && typeof endRaid === 'function') endRaid('time');
 if (isWarNow()) {
 if (typeof toast === 'function') toast('เข้ามหาสงครามไม่ได้', 'กรุณาออกจากศึกกิลด์ 30v30 ก่อน');
 return false;
 }
 var ret = captureOverworldReturn86();
 K.gwarRet86.zone = ret.zone;
 K.gwarRet86.pos = ret.pos;
 clearActExit86();

 W3.war = { end: gt + 180, sc: { orthodox: 0, evil: 0 }, seed: (Math.random() * 4) | 0, spawned: false };
 genZone('event_grandwar');
 SAFEON = false;
 if (typeof Z === 'object' && Z) Z.aggro = {};
 if (typeof zonePal === 'function') zonePal();
 if (typeof zoneDerived === 'function') zoneDerived();
 if (typeof populate === 'function') populate();
 if (typeof fighters !== 'undefined') {
 for (var i = fighters.length - 1; i >= 0; i--) {
 if (fighters[i] && !fighters[i].isP && !fighters[i].party) fighters.splice(i, 1);
 }
 }
 var pSp = spotNear(WW / 2 - 420, WH / 2, 60);
 P.x = pSp.x; P.y = pSp.y; P.kx = 0; P.ky = 0; P.qgRun = false; P.airT = 0; P.vaultT = 0;
 if (typeof camX === 'number') { camX = P.x; camY = P.y; }
 spawnWar();
 if (typeof updZn === 'function') updZn();
 var znE = byId('zn'); if (znE) znE.textContent = 'ทุ่งสังหารธรรมะ-อธรรม · มหาสงคราม';
 if (typeof toast === 'function') toast('มหาสงครามธรรมะ vs อธรรม!', 'เข้าสู่ทุ่งสังหารธรรมะ-อธรรม (แมพเฉพาะ) · 3 นาที');
 if (typeof feed === 'function') feed('มหาสงครามธรรมะ vs อธรรม เปิดฉากที่ทุ่งสังหารแล้ว!', true);
 if (typeof sfx === 'function') sfx('break');
 return true;
 };

 endWar = function (why) {
 if (!isOn()) return _ew86gw.apply(this, arguments);
 var W = (typeof W3 === 'object' && W3) ? W3.war : null;
 if (!W) return;
 var res = _ew86gw.apply(this, arguments);
 if (why === 'cancel') {
 clearActExit86();
 if (ZID === 'event_grandwar' && typeof warpTo === 'function') {
 var fz = (K.gwarRet86.zone && typeof ZONES === 'object' && ZONES[K.gwarRet86.zone]) ? K.gwarRet86.zone : 'city_center';
 warpTo(fz, 'silent');
 if (K.gwarRet86.pos && P) {
 var sp = spotNear(K.gwarRet86.pos.x, K.gwarRet86.pos.y, 44);
 P.x = sp.x; P.y = sp.y; camX = P.x; camY = P.y;
 }
 }
 } else if (ZID === 'event_grandwar') {
 startActExitCountdown86({
 kind: 'grandwar',
 title: 'ทุ่งสังหารธรรมะ-อธรรม',
 summary: 'มหาสงครามสิ้นสุดลงแล้ว · ท่านสามารถอยู่ฉลองต่อหรือคุยกับทูตเพื่อกลับเมืองได้ทันที',
 fromZone: K.gwarRet86.zone || 'city_center',
 fromPos: K.gwarRet86.pos,
 npcName: 'ทูตนำทางออกสมรภูมิ'
 });
 }
 return res;
 };

 warTick = function (dt) {
 if (!isOn()) return _wt86gw.apply(this, arguments);
 var W = (typeof W3 === 'object' && W3) ? W3.war : null;
 if (!W) return;
 if (ZID !== 'event_grandwar') { endWar('cancel'); return; } /* [Claude 8.6.16] was W.spawned && ...: populate() in city_center clears spawned */
 if (ZID === 'event_grandwar' && !W.spawned) spawnWar();
 if (W.spawned) {
 var mf = FACT[P.sc], ofF = (mf === 'evil') ? 'orthodox' : 'evil';
 var foes = fighters.filter(function (f) { return f.war === ofF && !f.dead; }).length;
 var mine = fighters.filter(function (f) { return f.war === mf && !f.dead; }).length + (P.dead ? 0 : 1);
 if (!foes || !mine) { endWar('done'); return; }
 }
 if (gt > W.end) endWar('time');
 };
 }
 };
}
/* ==== [Claude 8.7] END 08f-merge ==== */

// Throttle decisions only. Physics, cooldowns and animation still advance each tick.
function worldIntent91(f,dt){
 if(leg90())return botI(f,dt);
 if(!P||f.dead||Z.dg||f.warTeam||!worlds91.has(ZID)||
    (f.x-P.x)**2+(f.y-P.y)**2<=1400*1400){
  f.farIntent91=null;
  return botI(f,dt);
 }
 let intent=f.farIntent91;
 if(!intent||intent.zone!==ZID||gt<intent.time||gt-intent.time>=.25-1e-8){
  const next=botI(f,intent&&intent.zone===ZID&&gt>=intent.time?gt-intent.time:dt);
  // Never replay a one-shot cast, dodge or attack from a previous decision.
  f.farIntent91={mx:next.mx,my:next.my,atk:false,cast:null,zone:ZID,time:gt};
  return next;
 }
 return intent;
}

// Approach the chosen banner via a bridge. A direct diagonal to the flag
// would send many bots into the same moat and trigger simultaneous BFS.
function laneGoal91(b,banner){
 if(leg90()||ZID!=='war_fortress')return {x:banner.x,y:banner.y};
 const goal=b.ai.laneGoal91||(b.ai.laneGoal91={x:0,y:0});
 const west=b.x<34*TILE,east=b.x>=78*TILE;
 const rotate=(west||east)&&Math.abs(b.y-banner.y)>TILE;
 goal.x=rotate?(west?18:94)*TILE:banner.x;
 goal.y=banner.y;
 return goal;
}
