/* ยุทธภพพเนจร v6 (v3-modular) · 06a-render-anim.js
   เรนเดอร์ส่วนแรก: ตัวช่วยแอนิเมชัน, พื้นโลก/chunk, หมอก/กลางคืน/มินิแมพ, ตัวละครจิบิ, VFX เดิม, render() หลัก
   ไฟล์ทั้งหมดโหลดด้วย <script src> ตามลำดับใน index.html และใช้ตัวแปรร่วมกัน (classic script, ไม่ใช่ ES module)
   ดูว่าฟังก์ชันไหนอยู่ไฟล์ไหนได้ใน FILE_MAP.md */


/* ---------- animation helpers ---------- */
const pPool=[],gCache=new Map();let fxQ=1,avgDt=1/60,zoomK=0,flashA=0,flashC='255,236,180',hurtA=0,hpLag=1,hpLagT=0;
function addP(x,y,vx,vy,life,mx,c,s,g,add,leaf){if(parts.length>=300+400*fxQ)return;const p=pPool.pop()||{};p.x=x;p.y=y;p.vx=vx;p.vy=vy;p.life=life;p.max=mx||life;p.c=c;p.s=s;p.g=g||0;p.add=!!add;p.leaf=!!leaf;parts.push(p)}
function spark(x,y,c,n,sp){n=Math.ceil(n*fxQ);for(let i=0;i<n;i++){const a=Math.random()*TAU,v=rand(.3,1)*sp;addP(x,y,Math.cos(a)*v,Math.sin(a)*v*.7-30,rand(.25,.5),.5,c,rand(1.5,3),200,true)}}
const nearC=(x,y)=>Math.abs(x-camX)<(NCX||760)&&Math.abs(y-camY)<(NCY||560);var NCX,NCY;
function dust(x,y,n,sp){if(!nearC(x,y))return;n=Math.ceil(n*fxQ);for(let i=0;i<n;i++){const a=Math.random()*TAU,v=rand(.4,1)*sp;addP(x+Math.cos(a)*6,y+Math.sin(a)*3,Math.cos(a)*v,Math.sin(a)*v*.45-8,rand(.35,.6),.6,'rgba(196,176,140,.6)',rand(2.5,4.5),-20,false)}}
const ease=t=>1-(1-t)*(1-t)*(1-t);
function bounceE(t){const n=7.5625,d=2.75;if(t<1/d)return n*t*t;if(t<2/d)return n*(t-=1.5/d)*t+.75;if(t<2.5/d)return n*(t-=2.25/d)*t+.9375;return n*(t-=2.625/d)*t+.984375}
function radG(k,x0,r1,c0,c1,c2,m){let g=gCache.get(k);if(!g){g=ctx.createRadialGradient(x0,0,2,0,0,r1);g.addColorStop(0,c0);g.addColorStop(m,c1);g.addColorStop(1,c2);gCache.set(k,g)}return g}
function hitAnim(a,g,ang,parried,crit){
 if(parried){g.parryHitT=.26;g.hitA=ang;if(a&&a!==g&&!a.dummy){a.recoilT=.22;a.hitA=ang+PI}
 if(a&&nearC(g.x,g.y))fxs.push({k:'clash',x:(g.x*2+a.x)/3,y:(g.y*2+a.y)/3-26,a:ang,life:.22,max:.22,r:30,c:'215,240,255'})}
 else{g.hitT=.24;g.hitA=ang;if(g.isP)hurtA=Math.min(.55,hurtA+.28);
 if(nearC(g.x,g.y))fxs.push({k:'hit',x:g.x-Math.cos(ang)*6,y:g.y-24,a:ang,life:.18,max:.18,r:crit?40:26,c:crit?'255,214,80':a&&!a.dummy?vfxOf(a).rgb:'255,244,214'})}
}
function animF(f,dt){
 if(f.hitT>0)f.hitT-=dt;if(f.parryHitT>0)f.parryHitT-=dt;if(f.recoilT>0)f.recoilT-=dt;if(f.landT>0)f.landT-=dt;if(f.alertT>0)f.alertT-=dt;if(f.ultT>0)f.ultT-=dt;
 if(f.dead){f.lean*=.9;return}
 const tl=clamp((f.vx||0)/(f.dashT>0?700:1100),-.26,.26);f.lean+=(tl-f.lean)*Math.min(1,dt*10);
 if(f.moving){const s=Math.sin(f.walk);if(f.lastS*s<0&&Math.hypot(f.vx,f.vy)>140&&Math.random()<.6)dust(f.x-f.face*5,f.y,2,30);f.lastS=s}
 if(f.spinT>0&&Math.random()<dt*14)dust(f.x,f.y,1,120);
}
function flames(f){ctx.save();ctx.globalCompositeOperation='lighter';for(let i=0;i<5;i++){const x=(i-2)*7,h=14+Math.sin(gt*13+i*1.7+f.id)*5;ctx.fillStyle=i%2?'rgba(255,120,40,.45)':'rgba(255,200,80,.4)';ctx.beginPath();ctx.moveTo(x-5,2);ctx.quadraticCurveTo(x-3,-h*.5,x+Math.sin(gt*9+i)*2,-h);ctx.quadraticCurveTo(x+3,-h*.5,x+5,2);ctx.closePath();ctx.fill()}ctx.restore()}

/* ---------- Level 1.7 drawing: pastel chibi world, cached sprites (offscreen canvases) for phones ---------- */
const OLW='#6b5a63';
function shadow(x,y,rx,ry){if(!leg90()){ctx.fillStyle='#49375712';ctx.beginPath();ctx.ellipse(x,y+1,rx*1.14,ry*1.3,0,0,TAU);ctx.fill()}ctx.fillStyle=leg90()?'rgba(84,62,90,.2)':'#45345328';ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);ctx.fill()}
function circ(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()}
const SPR=new Map();let sprRes=2;
function sprite(key,w,h,ax,ay,fn){let c=SPR.get(key);if(!c){c=document.createElement('canvas');c.width=Math.ceil(w*sprRes);c.height=Math.ceil(h*sprRes);const g=c.getContext('2d');g.scale(sprRes,sprRes);g.translate(ax,ay);g.lineJoin='round';g.lineCap='round';const o=ctx;ctx=g;try{fn()}finally{ctx=o}SPR.set(key,c)}return c}
function putSpr(key,x,y,w,h,ax,ay,fn){ctx.drawImage(sprite(key,w,h,ax,ay,fn),x-ax,y-ay,w,h)}
function blobs(B,oc,ow){ctx.fillStyle=oc;for(const b of B){ctx.beginPath();ctx.arc(b[0],b[1],b[2]+ow,0,TAU);ctx.fill()}for(const b of B){ctx.fillStyle=b[3];ctx.beginPath();ctx.arc(b[0],b[1],b[2],0,TAU);ctx.fill()}}
function olp(c,w){ctx.strokeStyle=c||OLW;ctx.lineWidth=w||1.8;ctx.stroke()}
function pill(x,y,s,col,icon){ctx.font='600 11px Kanit,sans-serif';const w=ctx.measureText(s).width+(icon?24:14);ctx.fillStyle='rgba(255,255,255,.96)';rrect(ctx,x-w/2,y-10,w,20,10);ctx.fill();ctx.strokeStyle='rgba(120,190,210,.7)';ctx.lineWidth=1.5;ctx.stroke();
 if(icon){circ(x-w/2+11,y,6,'#ffcf4d');ctx.strokeStyle='#d99a1e';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(x-w/2+11,y,6,0,TAU);ctx.stroke();ctx.fillStyle='#a8650f';ctx.font='700 8px Kanit,sans-serif';ctx.textAlign='center';ctx.fillText('฿',x-w/2+11,y+3);ctx.font='600 11px Kanit,sans-serif'}
 ctx.fillStyle=col||'#4b3a3f';ctx.textAlign='center';ctx.fillText(s,x+(icon?6:0),y+4)}
function drawLantern(x,y,r){
 const fl=.88+Math.sin(gt*7+x*.1)*.12;
 ctx.save();ctx.globalCompositeOperation='lighter';
 const g=ctx.createRadialGradient(x,y,1,x,y,r*fl);
 g.addColorStop(0,'rgba(255,225,150,.42)');g.addColorStop(.45,'rgba(255,170,90,.14)');g.addColorStop(1,'rgba(255,140,60,0)');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r*fl,0,TAU);ctx.fill();
 ctx.restore();
 ctx.fillStyle='#f06d5c';ctx.beginPath();ctx.ellipse(x,y,5,6.5,0,0,TAU);ctx.fill();ctx.strokeStyle=OLW;ctx.lineWidth=1.2;ctx.stroke();
 ctx.fillStyle='#ffe89a';ctx.fillRect(x-1.5,y-3.5,3,7);ctx.fillStyle='#ffd06a';ctx.fillRect(x-3,y-8,6,2);ctx.fillRect(x-3,y+6,6,2);
}
const ROOF=['#f2a07b','#7fb8d8','#b79ee0','#8fcf9a','#f3c06b','#f08fa8'];
const AWN=[['#ff9a8a','#fff6ec'],['#8ecbe8','#ffffff'],['#a6d98b','#fffbe8'],['#c7a6ef','#ffffff']];
const STALLN=['ร้านซาลาเปา','ร้านผลไม้','ร้านยาสมุนไพร','ร้านผ้าแพร'];
function crate(x,y,w,h){ctx.fillStyle='#d9a777';rrect(ctx,x,y,w,h,3);ctx.fill();olp(OLW,1.5);ctx.strokeStyle='#b9855a';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(x+2,y+h/2);ctx.lineTo(x+w-2,y+h/2);ctx.moveTo(x+3,y+3);ctx.lineTo(x+w-3,y+h-3);ctx.stroke();ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect(x+3,y+2,w-6,2)}
function sack(x,y,r){ctx.fillStyle='#efe0bf';ctx.beginPath();ctx.ellipse(x,y,r,r*.9,0,0,TAU);ctx.fill();olp(OLW,1.5);ctx.fillStyle='#efe0bf';ctx.beginPath();ctx.moveTo(x-r*.4,y-r*.7);ctx.lineTo(x,y-r*1.35);ctx.lineTo(x+r*.4,y-r*.7);ctx.fill();olp(OLW,1.3);ctx.strokeStyle='#c99a5e';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-r*.35,y-r*.78);ctx.lineTo(x+r*.35,y-r*.78);ctx.stroke()}
function basket(x,y,w,fill){ctx.fillStyle='#cf9d61';ctx.beginPath();ctx.ellipse(x,y,w,w*.45,0,0,TAU);ctx.fill();olp(OLW,1.4);fill();ctx.strokeStyle='rgba(140,90,45,.5)';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(x,y+1,w*.8,w*.3,0,.2,PI-.2);ctx.stroke()}
/* ---------- phase 2.5: render helpers (destructibles, fog of war, night, minimap fog) ---------- */
function nearDestr(b,R){let best=null,bd=1e9;for(const o of DOBS){if(o.broken)continue;const d=Math.hypot(o.x-b.x,o.y-b.y)-o.r-b.r;if(d<R&&d<bd){bd=d;best=o}}return best}
function drawObs(o){if(o.broken){drawStump(o);return}
 if(o.wobT>0){const w=Math.sin(gt*70)*o.wobT*.12;ctx.save();ctx.translate(o.x,o.y);ctx.rotate(w);ctx.translate(-o.x,-o.y);drawObs0(o);ctx.restore()}else drawObs0(o);
 if(o.hitT>0&&o.mhp&&o.hp<o.mhp){const a=Math.min(1,o.hitT/.4),w=34,y=o.y-(o.k==='rock'?42:o.k==='bamboo'?74:88);ctx.globalAlpha=a;ctx.fillStyle='rgba(60,45,60,.6)';ctx.fillRect(o.x-w/2-1,y-1,w+2,7);ctx.fillStyle=o.k==='rock'?'#d4cde4':'#8fdc6a';ctx.fillRect(o.x-w/2,y,w*Math.max(0,o.hp/o.mhp),5);ctx.globalAlpha=1}}
function drawStump(o){
 if(o.k==='rock'){ctx.fillStyle='rgba(0,0,0,.1)';ctx.beginPath();ctx.ellipse(o.x,o.y+2,o.r*.9,o.r*.35,0,0,TAU);ctx.fill();
  for(let i=0;i<5;i++){const a=i*1.3+o.x*.01,r=o.r*.45;ctx.fillStyle=i%2?'#c9c2d8':'#aaa2bd';ctx.beginPath();ctx.ellipse(o.x+Math.cos(a)*r,o.y+Math.sin(a)*r*.45,o.r*.24,o.r*.15,a,0,TAU);ctx.fill()}return}
 const bb=o.k==='bamboo',rr=bb?o.r*.55:o.r*.42;
 ctx.fillStyle='rgba(0,0,0,.12)';ctx.beginPath();ctx.ellipse(o.x,o.y+2,rr*1.6,rr*.6,0,0,TAU);ctx.fill();
 ctx.fillStyle=bb?'#8fc070':'#a8735a';ctx.fillRect(o.x-rr,o.y-7,rr*2,7);ctx.beginPath();ctx.ellipse(o.x,o.y,rr,rr*.42,0,0,TAU);ctx.fill();
 ctx.fillStyle=bb?'#d6f0b8':'#ecd0a6';ctx.beginPath();ctx.ellipse(o.x,o.y-7,rr,rr*.42,0,0,TAU);ctx.fill();
 if(!bb){ctx.strokeStyle='rgba(168,115,90,.6)';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(o.x,o.y-7,rr*.55,rr*.22,0,0,TAU);ctx.stroke()}
 const g=1-Math.max(0,o.regrowT)/o.regrow;if(g>.5){ctx.fillStyle='#8fd16f';for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(o.x-4+i*4,o.y-10-g*6,2.4,4+g*3,(i-1)*.5,0,TAU);ctx.fill()}}}
let fogC=null,fogG=null,ntC=null,ntG=null;
function fogHole(g,x,y,R,a){const gr=g.createRadialGradient(x,y,R*.72,x,y,R);gr.addColorStop(0,'rgba(0,0,0,'+a+')');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,R,0,TAU);g.fill()}
function shadowQuad(g,px,py,o,R){
 let pts;if(o.w)pts=[[o.x,o.y],[o.x+o.w,o.y],[o.x+o.w,o.y+o.h],[o.x,o.y+o.h]];
 else{const d=Math.hypot(o.x-px,o.y-py);if(d<=o.r*.85+2)return;const a=Math.atan2(o.y-py,o.x-px),s=Math.asin(Math.min(1,o.r*.85/d)),t=Math.sqrt(Math.max(0,d*d-(o.r*.85)**2));pts=[[px+Math.cos(a-s)*t,py+Math.sin(a-s)*t],[px+Math.cos(a+s)*t,py+Math.sin(a+s)*t]]}
 const base=Math.atan2(o.y+(o.h||0)/2-py,o.x+(o.w||0)/2-px);let lo=null,hi=null,la=1e9,ha=-1e9;
 for(const p of pts){let d=Math.atan2(p[1]-py,p[0]-px)-base;d=Math.atan2(Math.sin(d),Math.cos(d));if(d<la){la=d;lo=p}if(d>ha){ha=d;hi=p}}
 if(!lo||!hi||ha-la<.002)return;const E=R+260,ext=p=>{const a=Math.atan2(p[1]-py,p[0]-px);return[px+Math.cos(a)*E,py+Math.sin(a)*E]};
 const l2=ext(lo),h2=ext(hi);g.beginPath();g.moveTo(lo[0],lo[1]);g.lineTo(l2[0],l2[1]);g.lineTo(h2[0],h2[1]);g.lineTo(hi[0],hi[1]);
 if(o.w){g.lineTo(o.x+o.w/2,o.y+o.h/2)}g.closePath();g.fill()}
function drawFog(x0,y0,vw,vh){
 if(!P||state==='title')return;
 const Q=8,fw=Math.ceil(vw/Q)+2,fh=Math.ceil(vh/Q)+2,n=todNow.n,q=1/Q;
 if(!fogC){fogC=document.createElement('canvas');fogG=fogC.getContext('2d');ntC=document.createElement('canvas');ntG=ntC.getContext('2d')}
 if(fogC.width!==fw||fogC.height!==fh){fogC.width=ntC.width=fw;fogC.height=ntC.height=fh}
 const g=fogG,col=`rgba(${Math.round(198-142*n)},${Math.round(208-150*n)},${Math.round(224-130*n)},${(.24+.38*n).toFixed(3)})`;
 g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,fw,fh);g.fillStyle=col;g.fillRect(0,0,fw,fh);
 g.setTransform(q,0,0,q,-x0*q,-y0*q);g.globalCompositeOperation='destination-out';
 const R=P.dead?0:visR(P);
 for(const a of fighters){if(!inView91(a)||a.dead||!isAlly(P,a))continue;fogHole(g,a.x,a.y-10,visR(a),1)}
 if(n>.2&&!P.dead){const LR=visBase()+150;for(const l of LAMPS){if(Math.hypot(l.x-P.x,l.y-P.y)>LR+l.r)continue;if(!inView91(l)||l.x+l.r<x0||l.x-l.r>x0+vw||l.y+l.r<y0||l.y-l.r>y0+vh)continue;fogHole(g,l.x,l.y,l.r,Math.min(1,(n-.2)*1.4))}}
 if(!P.dead&&!airV(P)&&!inSafe(P.x,P.y)){g.globalCompositeOperation='source-over';g.fillStyle=col;const px=P.x,py=P.y-14;
  const c0=Math.floor((px-R)/CELL),c1=Math.floor((px+R)/CELL),r0=Math.floor((py-R)/CELL),r1=Math.floor((py+R)/CELL);losStamp++;
  for(let cy=r0;cy<=r1;cy++)for(let cx=c0;cx<=c1;cx++){const arr=grid.get(gk(cx,cy));if(!arr)continue;for(const o of arr){if(o.ls===losStamp)continue;o.ls=losStamp;if(!inView91(o)||!LOSK[o.k]||o.broken)continue;
   const ox=o.w?o.x+o.w/2:o.x,oy=o.w?o.y+o.h/2:o.y;if((ox-px)**2+(oy-py)**2>(R+60)**2)continue;shadowQuad(g,px,py,o,R)}}}
 ctx.save();ctx.imageSmoothingEnabled=true;ctx.drawImage(fogC,x0,y0,fw*Q,fh*Q);
 if(n>.02){const h=ntG;h.setTransform(1,0,0,1,0,0);h.globalCompositeOperation='source-over';h.clearRect(0,0,fw,fh);h.fillStyle=`rgba(20,30,62,${(.33*n).toFixed(3)})`;h.fillRect(0,0,fw,fh);
  h.setTransform(q,0,0,q,-x0*q,-y0*q);h.globalCompositeOperation='destination-out';
  for(const l of LAMPS){if(!inView91(l)||l.x+l.r<x0||l.x-l.r>x0+vw||l.y+l.r<y0||l.y-l.r>y0+vh)continue;fogHole(h,l.x,l.y,l.r*.85,.8)}
  if(!P.dead)fogHole(h,P.x,P.y-10,150,.5);
  ctx.drawImage(ntC,x0,y0,fw*Q,fh*Q);
  ctx.globalCompositeOperation='lighter';for(const l of LAMPS){if(!inView91(l)||l.x+l.r<x0||l.x-l.r>x0+vw||l.y+l.r<y0||l.y-l.r>y0+vh)continue;const gr=ctx.createRadialGradient(l.x,l.y-20,4,l.x,l.y-20,l.r*.7);gr.addColorStop(0,`rgba(255,190,110,${(.3*n*(.9+.1*Math.sin(gt*7+l.x))).toFixed(3)})`);gr.addColorStop(1,'rgba(255,150,80,0)');ctx.fillStyle=gr;ctx.beginPath();ctx.arc(l.x,l.y-20,l.r*.7,0,TAU);ctx.fill();
   ctx.fillStyle=`rgba(255,214,140,${(.85*n).toFixed(3)})`;ctx.beginPath();ctx.ellipse(l.x,l.y-34,4,6,0,0,TAU);ctx.fill()}
  ctx.globalCompositeOperation='source-over'}
 if(todNow.k==='dusk'||todNow.k==='dawn'){const t=Math.sin(todNow.n*PI)*.15;if(t>.005){const gr=ctx.createLinearGradient(0,y0,0,y0+vh),du=todNow.k==='dusk';gr.addColorStop(0,du?`rgba(255,150,110,${(t*1.15).toFixed(3)})`:`rgba(190,160,255,${(t*1.1).toFixed(3)})`);gr.addColorStop(1,du?`rgba(150,90,170,${(t*.75).toFixed(3)})`:`rgba(255,190,200,${(t*.6).toFixed(3)})`);ctx.fillStyle=gr;ctx.fillRect(x0,y0,vw,vh)}}
 drawAmb34(x0,y0,vw,vh);
 ctx.restore()}
// Reuse one feathered disc per radius instead of rasterizing a gradient
// for every teammate on every minimap redraw.
let mmFogC=null;
const discs91=new Map();
function mmHole91(g,x,y,r){
 const radius=Math.round(r*2)/2,pad=Math.ceil(radius)+1;
 let c=discs91.get(radius);
 if(!c){
  if(discs91.size>=32)discs91.clear();
  c=document.createElement('canvas');c.width=c.height=pad*2;
  fogHole(c.getContext('2d'),pad,pad,radius,1);
  discs91.set(radius,c);
 }
 g.drawImage(c,Math.round(x)-pad,Math.round(y)-pad);
}
function drawMMFog(W,H,k){if(!P||P.dead)return;if(!mmFogC){mmFogC=document.createElement('canvas')}if(mmFogC.width!==W)mmFogC.width=W;if(mmFogC.height!==H)mmFogC.height=H;
 const g=mmFogC.getContext('2d');g.globalCompositeOperation='source-over';g.clearRect(0,0,W,H);g.fillStyle=`rgba(${Math.round(170-110*todNow.n)},${Math.round(210-130*todNow.n)},${Math.round(210-100*todNow.n)},.6)`;g.fillRect(0,0,W,H);
 g.globalCompositeOperation='destination-out';for(const a of fighters){if(a.dead||!isAlly(P,a))continue;(leg90()?fogHole:mmHole91)(g,a.x*k,a.y*k,Math.max(6,visR(a)*k),1)}
 mmc.drawImage(mmFogC,0,0)}
let lastTod='';function updTod(){const k=todNow.k,s=k==='day'?'\u2600\uFE0F กลางวัน':k==='night'?'\uD83C\uDF19 กลางคืน':'\uD83C\uDF05 สนธยา';if(s!==lastTod){lastTod=s;const el=$('tod');if(el)el.textContent=s}}

function drawObs0(o){
 const x=o.x,y=o.y,s=o.s||1;
 switch(o.k){
 case 'gate':drawGate(o);break;
 case 'sign':drawSign(o);break;
 case 'pav':drawPav(o);break;
 case 'lampP':drawLampP(o);break;
 case 'flag':drawFlag(o);break;case 'altar':drawAltar(o);break;
 case 'tree':{const q=Math.round(s*10)/10;putSpr('tree'+q,x,y,110*q,112*q,55*q,100*q,()=>{const k=q;
  shadow(4,2,26*k,9*k);ctx.fillStyle='#b07f5f';rrect(ctx,-5*k,-30*k,10*k,31*k,4*k);ctx.fill();olp();
  blobs([[0,-44,25,'#86c66f'],[-17,-35,17,'#8fcd77'],[17,-36,18,'#8fcd77'],[-7,-57,15,'#a3da8a'],[9,-53,14,'#a3da8a'],[0,-49,13,'#b6e59c']].map(b=>[b[0]*k,b[1]*k,b[2]*k,b[3]]),'#5e8f5a',2);
  for(const [a,b,r] of [[-9,-60,4],[6,-58,3],[-18,-40,3]]){ctx.fillStyle='rgba(235,255,215,.75)';ctx.beginPath();ctx.ellipse(a*k,b*k,r*k*1.4,r*k,-.4,0,TAU);ctx.fill()}
  for(const [a,b] of [[12,-30],[-14,-28],[4,-24]]){ctx.fillStyle='rgba(70,130,70,.22)';ctx.beginPath();ctx.ellipse(a*k,b*k,7*k,3*k,0,0,TAU);ctx.fill()}})}break;
 case 'pine':{const q=Math.round(s*10)/10;putSpr('pine'+q,x,y,80*q,118*q,40*q,104*q,()=>{const k=q;
  shadow(4,2,21*k,8*k);ctx.fillStyle='#a87757';rrect(ctx,-4*k,-20*k,8*k,21*k,3*k);ctx.fill();olp();
  [['#6dbb8c',0,25],['#82c99b',16,20],['#9ad8ae',31,14]].forEach(([c,o2,w])=>{ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(-w*k,-15*k-o2*k);ctx.quadraticCurveTo(-w*k*.3,-30*k-o2*k,0,-48*k-o2*k);ctx.quadraticCurveTo(w*k*.3,-30*k-o2*k,w*k,-15*k-o2*k);ctx.quadraticCurveTo(0,-10*k-o2*k,-w*k,-15*k-o2*k);ctx.closePath();ctx.fill();olp('#4f8a68',1.8)});
  ctx.fillStyle='rgba(240,255,240,.6)';ctx.beginPath();ctx.ellipse(-5*k,-66*k,3*k,6*k,.3,0,TAU);ctx.fill()})}break;
 case 'blossom':{
  if(IMG.blossom){shadow(x+5,y+3,26*s,10*s);const sz=112*s;ctx.drawImage(IMG.blossom,x-sz/2,y-sz*.86,sz,sz);break}
  const q=Math.round(s*10)/10;putSpr('blos'+q,x,y,110*q,112*q,55*q,100*q,()=>{const k=q;
  shadow(4,2,26*k,9*k);ctx.fillStyle='#a8705e';rrect(ctx,-5*k,-30*k,10*k,31*k,4*k);ctx.fill();olp();
  blobs([[0,-44,24,'#f4a9c2'],[-16,-35,16,'#f7b8cd'],[16,-36,17,'#f7b8cd'],[-6,-56,14,'#fac9da'],[8,-53,13,'#fac9da'],[0,-48,11,'#fcd8e5']].map(b=>[b[0]*k,b[1]*k,b[2]*k,b[3]]),'#c4708f',2);
  for(let i=0;i<9;i++){const a=i*1.9,r=6+((i*37)%17);circ(Math.cos(a)*r*k,(-44+Math.sin(a*1.3)*r*.8)*k,2.2*k,i%3?'#ffffff':'#ffe9a0')}})}break;
 case 'bamboo':
  if(IMG.bamboo){shadow(x,y+2,18,7);ctx.drawImage(IMG.bamboo,x-44,y-106,88,112);break}
  shadow(x,y+2,17,6);ctx.lineCap='round';for(let i=0;i<5;i++){const bx=x-12+i*6+Math.sin(i*2.1+o.s*9)*3,hh=66+((i*37+o.s*100)%30),sw=Math.sin(gt*1.3+i+x*.01)*2.6;
  ctx.strokeStyle=OLW;ctx.lineWidth=6.4;ctx.beginPath();ctx.moveTo(bx,y);ctx.lineTo(bx+sw,y-hh);ctx.stroke();
  ctx.strokeStyle=i%2?'#9fd480':'#b3e095';ctx.lineWidth=4.2;ctx.beginPath();ctx.moveTo(bx,y);ctx.lineTo(bx+sw,y-hh);ctx.stroke();ctx.strokeStyle='#6fae57';ctx.lineWidth=1.4;
  for(let n=1;n<4;n++){const ny=y-hh*n/4;ctx.beginPath();ctx.moveTo(bx-2.2+sw*n/4,ny);ctx.lineTo(bx+2.2+sw*n/4,ny);ctx.stroke()}
  ctx.fillStyle='#86c66b';ctx.beginPath();ctx.ellipse(bx+sw+7,y-hh+6,9,3.4,-.5,0,TAU);ctx.ellipse(bx+sw-7,y-hh+12,9,3.4,.5,0,TAU);ctx.fill()}break;
 case 'rock':{const q=Math.round(s*10)/10;putSpr('rock'+q,x,y,56*q,40*q,28*q,30*q,()=>{const k=q;
  shadow(3,3,19*k,7*k);blobs([[0,-9,15,'#c6c0d4'],[-9,-5,10,'#bfb9ce'],[10,-4,9,'#bdb7cc']].map(b=>[b[0]*k,b[1]*k,b[2]*k,b[3]]),'#7f7894',1.8);
  ctx.fillStyle='rgba(255,255,255,.55)';ctx.beginPath();ctx.ellipse(-4*k,-16*k,6*k,3*k,-.3,0,TAU);ctx.fill()})}break;
 case 'wall':{
  ctx.fillStyle='#fdf6ea';ctx.fillRect(o.x,o.y-22+o.h,o.w,22);ctx.fillStyle='rgba(190,160,140,.28)';ctx.fillRect(o.x,o.y-5+o.h,o.w,5);
  ctx.strokeStyle=OLW;ctx.lineWidth=1.5;ctx.strokeRect(o.x,o.y-22+o.h,o.w,22);
  ctx.fillStyle='#86a6c6';ctx.fillRect(o.x-3,o.y-24,o.w+6,o.h+4);ctx.fillStyle='#b2cce3';ctx.fillRect(o.x-3,o.y-24,o.w+6,5);
  ctx.strokeStyle='rgba(70,95,130,.45)';ctx.lineWidth=1.2;if(o.w>o.h){for(let i=6;i<o.w;i+=10){ctx.beginPath();ctx.moveTo(o.x+i,o.y-19);ctx.lineTo(o.x+i,o.y-24+o.h+4);ctx.stroke()}}else{for(let i=6;i<o.h;i+=10){ctx.beginPath();ctx.moveTo(o.x-3,o.y-24+i);ctx.lineTo(o.x+o.w+3,o.y-24+i);ctx.stroke()}}
  ctx.strokeStyle=OLW;ctx.lineWidth=1.6;ctx.strokeRect(o.x-3,o.y-24,o.w+6,o.h+4);break}
 case 'hall':{
  const w=o.w,h=o.h;
  if(IMG.hall){shadow(x+w/2,y+h-2,w*.56,28);ctx.drawImage(IMG.hall,x-54,y-115,w+108,h+138);drawLantern(x+32,y+h-30,36);drawLantern(x+w-32,y+h-30,36)}
  else{putSpr('hall',x,y,w+120,h+130,60,80,()=>{
   shadow(w/2,h+4,w*.58,22);
   ctx.fillStyle='#ece4d8';rrect(ctx,-16,h-16,w+32,24,7);ctx.fill();olp();ctx.fillStyle='#ded3c4';rrect(ctx,w/2-44,h+4,88,12,4);ctx.fill();olp(OLW,1.5);
   ctx.fillStyle='#fff6e8';ctx.fillRect(10,14,w-20,h-28);ctx.strokeStyle=OLW;ctx.lineWidth=1.8;ctx.strokeRect(10,14,w-20,h-28);
   for(let i=0;i<7;i++){const px=12+i*(w-33)/6;ctx.fillStyle='#ef8576';rrect(ctx,px,18,9,h-32,3);ctx.fill();olp(OLW,1.4);ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect(px+2,20,2,h-38)}
   ctx.fillStyle='#c98f62';rrect(ctx,w/2-26,h-64,52,50,5);ctx.fill();olp();ctx.strokeStyle='#ffd57a';ctx.lineWidth=2.4;ctx.strokeRect(w/2-26,h-64,52,50);ctx.strokeStyle=OLW;ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(w/2,h-62);ctx.lineTo(w/2,h-14);ctx.stroke();circ(w/2-5,h-38,2.4,'#ffd57a');circ(w/2+5,h-38,2.4,'#ffd57a');
   for(const wx of [48,w-84]){ctx.fillStyle='#ffeab0';rrect(ctx,wx,h-62,36,26,5);ctx.fill();olp('#c98f62',2.2);ctx.strokeStyle='#d9a578';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(wx+18,h-62);ctx.lineTo(wx+18,h-36);ctx.moveTo(wx,h-49);ctx.lineTo(wx+36,h-49);ctx.stroke()}
   ctx.fillStyle='#6f92ba';ctx.beginPath();ctx.moveTo(-38,28);ctx.quadraticCurveTo(-6,24,12,-34);ctx.lineTo(w-12,-34);ctx.quadraticCurveTo(w+6,24,w+38,28);ctx.quadraticCurveTo(w/2,16,-38,28);ctx.closePath();ctx.fill();olp(OLW,2);
   ctx.fillStyle='#8fb0d4';ctx.beginPath();ctx.moveTo(-22,18);ctx.quadraticCurveTo(0,12,14,-30);ctx.lineTo(w-14,-30);ctx.quadraticCurveTo(w,12,w+22,18);ctx.quadraticCurveTo(w/2,8,-22,18);ctx.closePath();ctx.fill();
   ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=2.2;for(let i=1;i<14;i++){const px=14+i*(w-28)/14;ctx.beginPath();ctx.moveTo(px,-30);ctx.lineTo(px+(px-w/2)*.12,14);ctx.stroke()}
   ctx.fillStyle='#5a7da6';rrect(ctx,4,-46,w-8,14,5);ctx.fill();olp(OLW,1.8);
   for(const s2 of [-1,1]){const ex=s2<0?-2:w+2;ctx.fillStyle='#5a7da6';ctx.beginPath();ctx.moveTo(ex+(s2<0?8:-8),-44);ctx.quadraticCurveTo(ex,-46,ex-s2*0+s2*10,-62);ctx.lineTo(ex+(s2<0?14:-14),-40);ctx.closePath();ctx.fill();olp(OLW,1.5);circ(ex+s2*10,-62,3.6,'#ffd57a')}
   circ(w/2,-50,6,'#ffd57a');ctx.strokeStyle=OLW;ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(w/2,-50,6,0,TAU);ctx.stroke();
   ctx.fillStyle='#b8754e';rrect(ctx,w/2-60,4,120,26,7);ctx.fill();olp();ctx.strokeStyle='#ffd57a';ctx.lineWidth=2;rrect(ctx,w/2-56,7,112,20,5);ctx.stroke()});
   drawLantern(x+22,y+32,40);drawLantern(x+w-22,y+32,40)}
  ctx.fillStyle='#fff6dc';ctx.font='600 14px Kanit,sans-serif';ctx.textAlign='center';ctx.fillText('หอชุมนุมยุทธ',x+w/2,y+(IMG.hall?13:22));break}
 case 'house':{
  const w=o.w,h=o.h,v=o.c%6;
  if(IMG.house){shadow(x+w/2,y+h,w*.54,18);ctx.drawImage(IMG.house,x-20,y-56,w+40,h+70);drawLantern(x+w/2+18,y+h-18,24);break}
  putSpr('house'+v,x,y,w+60,h+92,30,64,()=>{const rc=ROOF[v];
   shadow(w/2,h+3,w*.55,13);
   ctx.fillStyle='#fff4e2';rrect(ctx,6,10,w-12,h-10,5);ctx.fill();olp();
   ctx.fillStyle='#d8a77d';ctx.fillRect(8,12,5,h-12);ctx.fillRect(w-13,12,5,h-12);
   ctx.fillStyle='#c48a60';rrect(ctx,w/2-11,h-34,22,34,6);ctx.fill();olp(OLW,1.6);circ(w/2+6,h-17,1.8,'#ffd57a');
   for(const wx of [16,w-36]){ctx.fillStyle='#ffe9a8';rrect(ctx,wx,h-40,20,16,4);ctx.fill();olp('#b8825b',1.8);ctx.strokeStyle='#d9a578';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(wx+10,h-40);ctx.lineTo(wx+10,h-24);ctx.moveTo(wx,h-32);ctx.lineTo(wx+20,h-32);ctx.stroke();
    ctx.fillStyle='#c9986e';rrect(ctx,wx-2,h-24,24,5,2);ctx.fill();olp(OLW,1.1);for(let i=0;i<4;i++)circ(wx+2+i*5.5,h-25.5,2.3,['#ff9bb4','#ffe066','#ff9bb4','#b9a3ff'][i])}
   ctx.fillStyle=rc;ctx.beginPath();ctx.moveTo(-10,26);ctx.quadraticCurveTo(-2,0,8,-28);ctx.lineTo(w-8,-28);ctx.quadraticCurveTo(w+2,0,w+10,26);ctx.quadraticCurveTo(w/2,20,-10,26);ctx.closePath();ctx.fill();olp(OLW,2);
   ctx.strokeStyle='rgba(255,255,255,.45)';ctx.lineWidth=1.8;for(let r=0;r<4;r++){const yy=-20+r*11,ins=8-r*4.5;ctx.beginPath();for(let i=0;i<9;i++){const xx=ins+i*(w-2*ins)/8;ctx.moveTo(xx-6,yy);ctx.quadraticCurveTo(xx,yy+5,xx+6,yy)}ctx.stroke()}
   ctx.fillStyle='rgba(0,0,0,.12)';rrect(ctx,4,-34,w-8,8,4);ctx.fill();ctx.fillStyle=rc;rrect(ctx,4,-36,w-8,8,4);ctx.fill();olp(OLW,1.6)});
  drawLantern(x+w/2+20,y+h-26,22);break}
 case 'well':putSpr('well',x,y,80,84,40,66,()=>{
  shadow(0,4,27,9);ctx.fillStyle='#d3cdde';ctx.beginPath();ctx.ellipse(0,-6,25,15,0,0,TAU);ctx.fill();olp();
  ctx.fillStyle='#7cc6ea';ctx.beginPath();ctx.ellipse(0,-8,16,8,0,0,TAU);ctx.fill();olp(OLW,1.3);ctx.fillStyle='rgba(255,255,255,.6)';ctx.beginPath();ctx.ellipse(-5,-10,5,1.6,0,0,TAU);ctx.fill();
  ctx.fillStyle='#b88a5e';rrect(ctx,-23,-48,5,42,2);ctx.fill();olp(OLW,1.3);rrect(ctx,18,-48,5,42,2);ctx.fill();olp(OLW,1.3);
  ctx.fillStyle='#ef9a84';ctx.beginPath();ctx.moveTo(-31,-40);ctx.quadraticCurveTo(-12,-52,0,-60);ctx.quadraticCurveTo(12,-52,31,-40);ctx.quadraticCurveTo(0,-44,-31,-40);ctx.closePath();ctx.fill();olp();
  ctx.strokeStyle=OLW;ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(0,-44);ctx.lineTo(0,-24);ctx.stroke();ctx.fillStyle='#c48a60';rrect(ctx,-4,-26,8,7,2);ctx.fill();olp(OLW,1.2)});break;
 case 'stall':{const w=o.w,h=o.h,v=o.v%4;
  putSpr('stall'+v,x,y,w+40,h+86,20,72,()=>{const A=AWN[v];
   shadow(w/2,h+2,w*.56,10);
   ctx.fillStyle='#b88a5e';for(const px of [3,w-7]){rrect(ctx,px,-46,4,h+42,2);ctx.fill();olp(OLW,1.2)}
   ctx.fillStyle='#c28d5f';rrect(ctx,0,h-24,w,24,5);ctx.fill();olp();ctx.fillStyle='#e8bf91';rrect(ctx,-2,h-30,w+4,9,4);ctx.fill();olp(OLW,1.6);
   ctx.strokeStyle='rgba(120,75,40,.45)';ctx.lineWidth=1.2;for(let i=1;i<4;i++){ctx.beginPath();ctx.moveTo(i*w/4,h-21);ctx.lineTo(i*w/4,h-2);ctx.stroke()}
   const gy=h-33;
   if(v===0){basket(w*.28,gy,15,()=>{for(let i=0;i<4;i++)circ(w*.28-8+i*5.3,gy-3-(i%2)*2,4.2,'#fff3df')});basket(w*.72,gy,15,()=>{for(let i=0;i<4;i++){circ(w*.72-8+i*5.3,gy-3-(i%2)*2,4.2,'#fff3df');circ(w*.72-8+i*5.3,gy-5-(i%2)*2,1,'#f0a37a')}})}
   else if(v===1){basket(w*.28,gy,15,()=>{for(let i=0;i<5;i++)circ(w*.28-9+i*4.5,gy-3-(i%2)*2.5,3.8,i%2?'#ff7a6b':'#ff9a5c')});basket(w*.72,gy,15,()=>{for(let i=0;i<5;i++)circ(w*.72-9+i*4.5,gy-3-(i%2)*2.5,3.8,i%2?'#a6e07a':'#ffd34d')})}
   else if(v===2){for(let i=0;i<4;i++){const jx=w*.18+i*w*.2;ctx.fillStyle=['#8fd3d0','#c7a6ef','#8fd3d0','#ffb3a3'][i];rrect(ctx,jx-5,gy-12,10,13,3);ctx.fill();olp(OLW,1.2);ctx.fillStyle='#c48a60';ctx.fillRect(jx-3.5,gy-15,7,3)}basket(w*.5,gy+4,10,()=>{for(let i=0;i<3;i++){ctx.fillStyle='#7cc36a';ctx.beginPath();ctx.ellipse(w*.5-5+i*5,gy,2.4,5,.3,0,TAU);ctx.fill()}})}
   else{for(let i=0;i<4;i++){const cx2=w*.16+i*w*.22;ctx.fillStyle=['#ffc6dc','#b8e3f5','#fff1a8','#d9ccff'][i];rrect(ctx,cx2-7,gy-10,14,11,4);ctx.fill();olp(OLW,1.2);ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(cx2-4,gy-7);ctx.lineTo(cx2+4,gy-7);ctx.stroke()}}
   const n=7,aw=(w+16)/n;for(let i=0;i<n;i++){ctx.fillStyle=A[i%2];ctx.beginPath();ctx.moveTo(-8+i*aw,-50);ctx.lineTo(-8+(i+1)*aw,-50);ctx.lineTo(-8+(i+1)*aw,-30);ctx.quadraticCurveTo(-8+(i+.5)*aw,-23,-8+i*aw,-30);ctx.closePath();ctx.fill()}
   ctx.beginPath();ctx.moveTo(-8,-50);ctx.lineTo(w+8,-50);ctx.lineTo(w+8,-30);for(let i=n-1;i>=0;i--)ctx.quadraticCurveTo(-8+(i+.5)*aw,-23,-8+i*aw,-30);ctx.closePath();olp(OLW,1.8);
   ctx.fillStyle='rgba(255,255,255,.4)';ctx.fillRect(-6,-48,w+12,3);
   crate(-10,h-16,18,16);sack(w+4,h-6,8)});
  pill(x+w/2,y-66,STALLN[o.v%4],'#4b3a3f',true);break}
 case 'crates':{const v=o.v%3;putSpr('crates'+v,x,y,70,62,35,46,()=>{shadow(0,3,22,7);
  if(v===0){crate(-18,-20,20,19);crate(1,-16,16,15);crate(-12,-36,17,16);sack(16,-2,7)}
  else if(v===1){sack(-8,-6,9);sack(7,-4,8);crate(-4,-28,16,15)}
  else{ctx.fillStyle='#c99266';rrect(ctx,-12,-30,18,30,7);ctx.fill();olp();ctx.strokeStyle='#8f6442';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-12,-22);ctx.lineTo(6,-22);ctx.moveTo(-12,-8);ctx.lineTo(6,-8);ctx.stroke();crate(6,-16,16,15);sack(-16,-3,6)}})}break;
 case 'dummy':{
  shadow(x,y+2,12,5);ctx.save();ctx.translate(x,y);const w=o.wob||0;ctx.rotate(Math.sin(gt*26)*w*.22+Math.cos(o.wobA||0)*w*.12);
  const fl=o.hitT>0;ctx.strokeStyle=OLW;ctx.lineWidth=1.4;ctx.fillStyle=fl?'#fff':'#c49468';rrect(ctx,-3,-38,6,38,2);ctx.fill();ctx.stroke();rrect(ctx,-16,-30,32,5,2);ctx.fill();ctx.stroke();
  ctx.fillStyle=o.parryAlways?'#8ecbe8':'#f08f80';rrect(ctx,-9,-24,18,13,4);ctx.fill();ctx.stroke();
  circ(0,-45,10,fl?'#fff':'#f3d796');ctx.beginPath();ctx.arc(0,-45,10,0,TAU);ctx.stroke();ctx.strokeStyle=OLW;ctx.lineWidth=1.3;ctx.beginPath();ctx.arc(-3.5,-45,1.8,PI,TAU);ctx.moveTo(5.3,-45);ctx.arc(3.5,-45,1.8,PI,TAU);ctx.stroke();ctx.fillStyle='rgba(255,140,140,.45)';ctx.beginPath();ctx.ellipse(-6,-42,2,1.3,0,0,TAU);ctx.ellipse(6,-42,2,1.3,0,0,TAU);ctx.fill();
  if(o.parryAlways){ctx.save();ctx.translate(0,-30);ctx.rotate(o.parry?-.25:.9);ctx.fillStyle='#b88a5e';ctx.fillRect(-26,-2,52,4);ctx.fillStyle='#ffd57a';ctx.fillRect(-28,-2.6,5,5.2);ctx.fillRect(23,-2.6,5,5.2);ctx.restore()}
  if(o.parry){const p=.5+Math.sin(gt*10)*.12;ctx.strokeStyle=`rgba(120,200,255,${p+.2})`;ctx.fillStyle='rgba(170,225,255,.16)';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,-24,20,30,0,0,TAU);ctx.fill();ctx.stroke()}
  if(o.parryBreakT>0)drawCracks(0,-24,20,30);
  ctx.restore();
  if(o.parryAlways||o.parryBreakT>0){ctx.fillStyle='rgba(60,50,70,.35)';ctx.fillRect(x-16,y-64,32,4);ctx.fillStyle=o.parryBreakT>0?'#ff9a3a':'#6cc3f0';ctx.fillRect(x-16,y-64,32*Math.max(0,o.parryE/o.mParryE),4)}
  ctx.font='500 11px Kanit,sans-serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='rgba(255,255,255,.9)';const lb=o.parryAlways?'หุ่นป้องกัน':'หุ่นไม้';ctx.strokeText(lb,x,y-68);ctx.fillStyle=o.parryAlways?'#2f7fae':'#6b4a3a';ctx.fillText(lb,x,y-68);break}
 }
}
function drawCracks(cx,cy,rx,ry){const p=.6+Math.sin(gt*14)*.25;ctx.strokeStyle=`rgba(255,170,60,${p})`;ctx.lineWidth=2;ctx.beginPath();
 for(let i=0;i<5;i++){const a=i/5*TAU+.4;let x=cx+Math.cos(a)*rx*.25,y=cy+Math.sin(a)*ry*.25;ctx.moveTo(x,y);for(let j=1;j<=3;j++){const aa=a+(j%2?.25:-.2);x=cx+Math.cos(aa)*rx*(.25+j*.27);y=cy+Math.sin(aa)*ry*(.25+j*.27);ctx.lineTo(x,y)}}ctx.stroke()}

/* ---------- 1.7 chibi fighters: big heads, big eyes, soft outlines, 8 school looks (heads cached per school) ---------- */
const OL='#5e4a52',SKIN='#ffe6d4',CS35=1.2,HS35=1.18;
const lookOf=f=>LOOK[f.sc]||LOOK.cloud;
const HEADS=new Map(),HR=42;
function headSpr(f,back){const k=(f.sc||'cloud'),hat=!!f.hat&&k!=='wind',gd=f.gd==='f'?'f':'m',key=k+gd+(back?'b':'f')+(hat?'h':'');let c=HEADS.get(key);
 if(!c){c=document.createElement('canvas');c.width=c.height=Math.ceil(HR*2*sprRes);const g=c.getContext('2d');g.scale(sprRes,sprRes);g.translate(HR,HR+6);g.lineJoin='round';g.lineCap='round';const o=ctx;ctx=g;try{paintHead(k,back,hat,gd)}finally{ctx=o}HEADS.set(key,c)}return c}
function hpath(pts){ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++){const p=pts[i];if(p.length===4)ctx.quadraticCurveTo(p[0],p[1],p[2],p[3]);else ctx.lineTo(p[0],p[1])}ctx.closePath()}
function fillOl(c,w){ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=OL;ctx.lineWidth=w||1.8;ctx.stroke()}
function bambooHat(){ctx.fillStyle='rgba(60,40,30,.18)';ctx.beginPath();ctx.ellipse(0,-6,15,4,0,0,TAU);ctx.fill();
 hpath([[-27,-5],[-8,-17,0,-25],[8,-17,27,-5],[0,1,-27,-5]]);fillOl('#e8c886',1.9);
 ctx.strokeStyle='#c9a45e';ctx.lineWidth=1.2;for(const t of [-.55,-.2,.2,.55]){ctx.beginPath();ctx.moveTo(0,-24);ctx.lineTo(t*44,-4+Math.abs(t)*-2);ctx.stroke()}
 ctx.strokeStyle='#b8834a';ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(-24,-4.5);ctx.quadraticCurveTo(0,.5,24,-4.5);ctx.stroke();circ(0,-25,2,'#b8834a')}
function bangs(L,spiky){ // front hair cap with soft bangs
 if(spiky)hpath([[-14.6,3],[-18,-6],[-13.5,-9],[-16,-16],[-9,-15],[-8,-22],[-2,-17.5],[3,-23],[6,-17],[13,-20],[12,-12],[18,-9],[14.6,3],[12.4,-1],[10,-5],[7.4,-1],[4.5,-6],[1.4,-2],[-2,-6.4],[-5,-2.2],[-8.6,-5.6],[-11.2,-1.2],[-12.8,-3]]);
 else hpath([[-14.6,3],[-16.5,-12,0,-17.8],[16.5,-12,14.6,3],[12.4,-1],[10,-5],[7.4,-1.2],[4.5,-5.8],[1.4,-2],[-2,-6.2],[-5,-2.4],[-8.6,-5.4],[-11.2,-1.4],[-12.8,-3]]);
 fillOl(L.hair);ctx.strokeStyle='rgba(255,255,255,.38)';ctx.lineWidth=2.2;ctx.beginPath();ctx.arc(-2,-4,11,-2.55,-1.85);ctx.stroke()}
function paintHead(k,back,hat,gd){
 const L=LOOK[k]||LOOK.cloud,fem=gd==='f';
 if(fem)femBackHair(k,L,back);else if(k==='jade'||k==='phoenix')maleKnot(k,L);
 // things behind the head
 if(k==='cloud'){circ(0,-18,6.4,OL);circ(0,-18,5,L.hair);ctx.fillStyle='#62d1c5';hpath([[0,-18],[-8,-23],[-7,-14]]);fillOl('#62d1c5',1.3);hpath([[0,-18],[8,-23],[7,-14]]);fillOl('#62d1c5',1.3)}
 if(fem&&(k==='jade'||k==='phoenix')){hpath([[-15,-4],[-17,14],[-12,19],[0,20],[12,19],[17,14],[15,-4]]);fillOl(L.hair2)}
 if(k==='jade'&&fem){for(const s of [-1,1]){circ(s*12.5,-12,6.4,OL);circ(s*12.5,-12,5,L.hair);ctx.strokeStyle='#7fe0c0';ctx.lineWidth=2;ctx.beginPath();ctx.arc(s*12.5,-12,5.6,-2.5,-.7);ctx.stroke()}}
 if(k==='moon'){ctx.beginPath();ctx.arc(0,-1,17.5,0,TAU);fillOl('#5b4a8a',1.9)}
 if(k==='venom'){hpath([[-15,-2],[-18,10],[-14,17],[-9,8]]);fillOl(L.hair2)}
 if(back){
  ctx.beginPath();ctx.ellipse(0,0,14.4,13.6,0,0,TAU);fillOl(k==='moon'?'#5b4a8a':L.hair);
  ctx.fillStyle=k==='moon'?'#4a3b75':L.hair2;ctx.beginPath();ctx.ellipse(0,6,10,6,0,0,PI);ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.3)';ctx.lineWidth=2.2;ctx.beginPath();ctx.arc(-2,-2,10,-2.6,-1.6);ctx.stroke();
 }else{
  // face
  ctx.beginPath();ctx.ellipse(0,1.2,13.4,12.6,0,0,TAU);fillOl(SKIN,1.8);
  ctx.fillStyle='rgba(255,135,135,.32)';ctx.beginPath();ctx.ellipse(-6.6,6.4,2.9,1.7,0,0,TAU);ctx.ellipse(9.4,6.4,2.9,1.7,0,0,TAU);ctx.fill();
  if(k==='moon'){hpath([[-13.2,7.4],[0,6.4,13.4,7.4],[13,11.6,9,14.4],[1.6,17.2,-6,15.4],[-12,12.6,-13.2,7.4]]);fillOl('#3d3259',1.6);ctx.strokeStyle='#c3aef2';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(-11.4,9.4);ctx.quadraticCurveTo(1.6,8.4,12.2,9.4);ctx.stroke()}
  bangs(L,k==='iron'||k==='fire');
  if(fem)femLocks(k,L);
  if(k==='moon'){ctx.strokeStyle='#5b4a8a';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,-1,15.6,PI*.95,PI*2.05);ctx.stroke();ctx.strokeStyle=OL;ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(0,-1,13.6,PI*.98,PI*2.02);ctx.stroke()}
 }
 // headgear (front & back)
 if(k==='iron'){ctx.strokeStyle=OL;ctx.lineWidth=5.6;ctx.beginPath();ctx.arc(0,3,15,PI*1.12,PI*1.88);ctx.stroke();ctx.strokeStyle='#e09a45';ctx.lineWidth=3.6;ctx.stroke();if(!back){circ(0,-12,2.6,'#ffd57a');ctx.strokeStyle=OL;ctx.lineWidth=1.1;ctx.beginPath();ctx.arc(0,-12,2.6,0,TAU);ctx.stroke()}}
 if(k==='fire'){ctx.strokeStyle=OL;ctx.lineWidth=5.4;ctx.beginPath();ctx.arc(0,4,15,PI*1.1,PI*1.9);ctx.stroke();ctx.strokeStyle='#e2552f';ctx.lineWidth=3.4;ctx.stroke();if(back){circ(0,-11,3,'#e2552f')}}
 if(k==='cloud'&&!back){ctx.strokeStyle=OL;ctx.lineWidth=3.6;ctx.beginPath();ctx.moveTo(-8,-21);ctx.lineTo(8,-15);ctx.stroke();ctx.strokeStyle='#8be7f3';ctx.lineWidth=2;ctx.stroke()}
 if(k==='jade'&&!back){ctx.strokeStyle=OL;ctx.lineWidth=3.4;ctx.beginPath();ctx.moveTo(6,-17);ctx.lineTo(15,-8);ctx.stroke();ctx.strokeStyle='#dff8ef';ctx.lineWidth=1.8;ctx.stroke();circ(15,-8,2.2,'#7fe0c0')}
 if(k==='phoenix'){ctx.lineCap='round';for(const [c,w] of [[OL,4.4],['#ff9ccf',2.6]]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(-2,-15);ctx.quadraticCurveTo(-10,-27,-18,-24);ctx.moveTo(1,-16);ctx.quadraticCurveTo(-3,-30,-11,-31);ctx.stroke()}
  hpath([[-6,-14],[-4,-21],[-1,-16],[0,-23],[1.5,-16],[4,-21],[6,-14]]);fillOl('#ffd67c',1.3)}
 if(k==='moon'&&!back){ctx.strokeStyle='#efe6ff';ctx.lineWidth=1.8;ctx.beginPath();ctx.arc(1.5,-13.2,3,.5,PI*1.4);ctx.stroke()}
 if(k==='venom'){ctx.strokeStyle=OL;ctx.lineWidth=3.6;ctx.beginPath();ctx.moveTo(4,-16);ctx.quadraticCurveTo(10,-14,9,-9);ctx.quadraticCurveTo(14,-8,15,-13);ctx.stroke();ctx.strokeStyle='#79d455';ctx.lineWidth=2;ctx.stroke();circ(15,-13,1.6,'#ffe066')}
 if(k==='wind'||hat)bambooHat();
 if(fem)femOrn(k,L,back);
}
function femBackHair(k,L,back){ // long hair falling behind the head
 if(k==='jade'||k==='phoenix')return;
 const c=k==='moon'?'#3d3259':L.hair2;
 if(k==='iron'||k==='fire'){hpath([[-6,-15],[-17,-12,-21,0],[-22,12,-14,22],[-12,14],[-10,4]]);fillOl(c);circ(-9,-14,3.2,L.sash||'#fff')}
 else{hpath([[-14.6,-3],[-17.4,12],[-13,20.5],[0,22],[13,20.5],[17.4,12],[14.6,-3]]);fillOl(c);
  ctx.strokeStyle='rgba(255,255,255,.22)';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(-9,8);ctx.quadraticCurveTo(-10,15,-7,20);ctx.moveTo(9,8);ctx.quadraticCurveTo(10,15,7,20);ctx.stroke()}}
function maleKnot(k,L){circ(0,-18.5,6.6,OL);circ(0,-18.5,5.2,L.hair);ctx.strokeStyle=k==='jade'?'#dff8ef':'#ffd67c';ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(-8,-19);ctx.lineTo(8,-17.4);ctx.stroke()}
function femLocks(k,L){if(k==='moon')return;for(const s of [-1,1]){hpath([[s*12.4,-4],[s*15.6,4,s*14.6,13],[s*12.6,15.4],[s*11.6,7]]);fillOl(L.hair,1.4)}}
function femOrn(k,L,back){ // hair flower / ribbon in sash colour
 if(k==='wind'){ctx.strokeStyle=OL;ctx.lineWidth=3.4;ctx.beginPath();ctx.moveTo(-20,-4);ctx.quadraticCurveTo(-24,6,-20,14);ctx.stroke();ctx.strokeStyle=L.sash;ctx.lineWidth=1.8;ctx.stroke();return}
 const x=k==='phoenix'?10:-11,y=k==='moon'?-14:-13;ctx.save();ctx.translate(x,y);
 for(let i=0;i<5;i++){const a=i/5*TAU-PI/2;ctx.beginPath();ctx.ellipse(Math.cos(a)*3,Math.sin(a)*3,2.7,2,a,0,TAU);ctx.fillStyle=L.sash;ctx.fill();ctx.strokeStyle=OL;ctx.lineWidth=1;ctx.stroke()}
 circ(0,0,1.8,'#fff3b0');ctx.restore()}
function drawFace(f,hy,fx,L,sit){
 const ex=fx*1.4,ey=hy+3.4;ctx.lineCap='round';
 const hurt=f.hitT>.08||f.stun>.25||f.dead,med=sit&&f.med,bl=((gt+f.id*.37)%3.4)<(leg90()?.12:.16);
 if(med||bl){ctx.strokeStyle=OL;ctx.lineWidth=1.6;for(const s of [-1,1]){const x=ex+s*5.6;ctx.beginPath();if(med)ctx.arc(x,ey+.6,2.6,PI*1.15,PI*1.85);else{ctx.moveTo(x-2.6,ey+1);ctx.quadraticCurveTo(x,ey+2.4,x+2.6,ey+1)}ctx.stroke()}}
 else if(hurt){ctx.strokeStyle=OL;ctx.lineWidth=1.7;for(const s of [-1,1]){const x=ex+s*5.6,d=s*fx;ctx.beginPath();ctx.moveTo(x-2.4*d,ey-2.4);ctx.lineTo(x+2.2*d,ey);ctx.lineTo(x-2.4*d,ey+2.4);ctx.stroke()}}
 else{for(const s of [-1,1]){const x=ex+s*5.6;ctx.fillStyle='#2a2030';ctx.beginPath();ctx.ellipse(x,ey,3,4,0,0,TAU);ctx.fill();ctx.fillStyle=L.eye;ctx.beginPath();ctx.ellipse(x,ey+1.2,2.3,2.5,0,0,TAU);ctx.fill();
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x-.9*fx,ey-1.5,1.3,0,TAU);ctx.fill();ctx.beginPath();ctx.arc(x+1*fx,ey+1.7,.65,0,TAU);ctx.fill();
  if(f.gd==='f'){ctx.strokeStyle=OL;ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(x+s*2.2,ey-3.1);ctx.lineTo(x+s*4.1,ey-4.6);ctx.moveTo(x+s*2.9,ey-1.9);ctx.lineTo(x+s*4.6,ey-2.7);ctx.stroke()}}}
 if(f.gd!=='f'&&!med){ctx.strokeStyle=L.hair2||OL;ctx.lineWidth=2.2;for(const s of [-1,1]){const x=ex+s*5.6;ctx.beginPath();ctx.moveTo(x+s*3,ey-6.1);ctx.lineTo(x-s*2.4,ey-5.1);ctx.stroke()}}
 if(f.sc==='moon')return;
 const mx=ex*.8,my=hy+9.6;ctx.strokeStyle=OL;ctx.lineWidth=1.3;
 if(hurt){ctx.fillStyle='#b9505a';ctx.beginPath();ctx.ellipse(mx,my+.4,1.6,1.9,0,0,TAU);ctx.fill()}
 else if(f.atkT>0||f.castT>0||f.ultT>0){ctx.fillStyle='#b9505a';ctx.beginPath();ctx.arc(mx,my-.4,2,0,PI);ctx.closePath();ctx.fill()}
 else{ctx.beginPath();ctx.arc(mx,my-1.4,1.7,.35,PI-.35);ctx.stroke()}
}
/* back layer: capes, ribbons, scarves (behind the body) */
function drawSchoolBack(f,top,bot,fx,sw){
 const k=f.sc||'cloud',L=lookOf(f),hy=top-11;
 ctx.save();ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle=OL;ctx.lineWidth=1.6;
 if(k==='cloud'){ctx.fillStyle='#dff2f6';hpath([[-7,top+1],[7,top+1],[12+sw,bot-2],[6+sw*.8,bot-5],[0+sw*.9,bot-1],[-6+sw*.8,bot-5],[-12+sw,bot-2]]);ctx.fill();ctx.stroke()}
 else if(k==='iron'){ctx.fillStyle='#a6744e';hpath([[-9,top+1],[9,top+1],[13+sw*.5,bot],[-13+sw*.5,bot]]);ctx.fill();ctx.stroke();ctx.strokeStyle='#e09a45';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-12+sw*.5,bot-2);ctx.lineTo(12+sw*.5,bot-2);ctx.stroke()}
 else if(k==='moon'){for(const [c,w] of [[OL,5.4],['#c3aef2',3.4]]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(-fx*3,top+2);ctx.quadraticCurveTo(-fx*13+sw,top+6,-fx*18+sw*1.4,top+16);ctx.stroke()}}
 else if(k==='jade'){for(const s of [-1,1])for(const [c,w] of [[OL,4.4],['#9cebd0',2.6]]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(s*6,top+3);ctx.bezierCurveTo(s*16+sw,top-6,s*18+sw*1.3,top+12,s*11+sw*1.2,bot+1);ctx.stroke()}}
 else if(k==='fire'){for(const [c,w] of [[OL,5],['#e2552f',3.2]]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(-fx*12,hy-7);ctx.quadraticCurveTo(-fx*19+sw,hy-4,-fx*23+sw*1.5,hy+5);ctx.moveTo(-fx*12,hy-6);ctx.quadraticCurveTo(-fx*17+sw,hy+2,-fx*19+sw*1.3,hy+10);ctx.stroke()}}
 else if(k==='phoenix'){ctx.fillStyle='#f7a8c6';for(const s of [-1,1]){hpath([[s*7,top+3],[s*17+sw*.8,top+8,s*15+sw,bot-1],[s*7,bot-3]]);ctx.fill();ctx.stroke()}}
 else if(k==='wind'){ctx.fillStyle='#c9d99a';hpath([[-9,top+1],[9,top+1],[13+sw*.9,top+12],[-13+sw*.9,top+12]]);ctx.fill();ctx.stroke()}
 else if(k==='venom'){ctx.fillStyle='#3f7d58';hpath([[-8,top+1],[8,top+1],[13+sw,bot-2],[7+sw,bot-5],[0+sw,bot-1],[-7+sw,bot-5],[-13+sw,bot-2]]);ctx.fill();ctx.stroke()}
 ctx.restore();
}
/* front layer: small signature gear on the body */
function drawSchoolFront(f,top,bot,hy,fx,up,sit){
 const k=f.sc||'cloud',L=lookOf(f),fl=f.flash>0;
 ctx.save();ctx.strokeStyle=OL;ctx.lineWidth=1.3;ctx.lineCap='round';
 if(k==='cloud'){if(!up){circ(fx*1,top+12.5,2.4,'#8be7f3');ctx.beginPath();ctx.arc(fx*1,top+12.5,2.4,0,TAU);ctx.stroke()}}
 else if(k==='iron'){for(const s of [-1,1]){ctx.fillStyle=fl?'#fff':'#e09a45';ctx.beginPath();ctx.ellipse(s*8.6,top+2.5,5,3.8,s*.25,0,TAU);ctx.fill();ctx.stroke()}if(!up){ctx.fillStyle='#ffd57a';ctx.fillRect(-2.8,top+8.6,5.6,4.6);ctx.strokeRect(-2.8,top+8.6,5.6,4.6)}}
 else if(k==='moon'){if(!up){ctx.strokeStyle='#efe6ff';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(fx*2,top+5,2.4,.5,PI*1.4);ctx.stroke()}}
 else if(k==='jade'){if(!up){ctx.beginPath();ctx.moveTo(fx*4,top+11);ctx.lineTo(fx*4,top+16);ctx.stroke();circ(fx*4,top+17.4,2.4,'#7fe0c0');ctx.beginPath();ctx.arc(fx*4,top+17.4,2.4,0,TAU);ctx.stroke()}}
 else if(k==='fire'){ctx.strokeStyle='rgba(150,40,20,.55)';ctx.lineWidth=1.6;for(const s of [-1,1]){ctx.beginPath();ctx.moveTo(s*9.5,top+13);ctx.lineTo(s*6.5,top+14.5);ctx.moveTo(s*10.5,top+16.5);ctx.lineTo(s*7.5,top+17.8);ctx.stroke()}}
 else if(k==='phoenix'){if(!up){ctx.strokeStyle='#ffd67c';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(-5,top+1.5);ctx.quadraticCurveTo(0,top+6,5,top+1.5);ctx.stroke()}}
 else if(k==='wind'){if(!sit){circ(-fx*9.5,top+15,3.6,OL);circ(-fx*9.5,top+15,2.6,'#e0a24a');circ(-fx*9.5,top+11.4,2.4,OL);circ(-fx*9.5,top+11.4,1.6,'#eab25a')}}
 else if(k==='venom'){if(!up){for(const i of [0,1]){const vx=-fx*(3+i*4);ctx.fillStyle=i?'#c8ffa0':'#9be36a';rrect(ctx,vx-1.6,top+12,3.2,5,1.4);ctx.fill();ctx.stroke()}}}
 ctx.restore();
}
function wepShape76(f,W,vf,act){
 ctx.lineJoin='round';ctx.strokeStyle=OL;ctx.lineWidth=1.6;/* [Claude 7.6] same as drawWeapon sets */
 if(W==='fist'){ctx.fillStyle=lookOf(f).sash;ctx.fillRect(-6,-3,8,6);ctx.strokeRect(-6,-3,8,6);circ(5,0,5.6,SKIN);ctx.beginPath();ctx.arc(5,0,5.6,0,TAU);ctx.stroke();ctx.strokeStyle=vf.c;ctx.lineWidth=2;ctx.beginPath();ctx.arc(5,0,5.6,-1.2,1.2);ctx.stroke();if(act){ctx.globalAlpha=.42;circ(11,0,10,vf.c);ctx.globalAlpha=1}}
 else if(W==='staff'){rrect(ctx,-30,-2.4,74,4.8,2.4);ctx.fillStyle='#c49468';ctx.fill();ctx.stroke();ctx.fillStyle='#ffd57a';rrect(ctx,-33,-3.2,7,6.4,2);ctx.fill();ctx.stroke();rrect(ctx,40,-3.2,7,6.4,2);ctx.fill();ctx.stroke();ctx.fillStyle=vf.c;ctx.fillRect(-4,-2.8,5,5.6)}
 else if(W==='fan'){ctx.fillStyle='#8f6442';ctx.fillRect(-6,-1.6,8,3.2);const op=act?1:.38;ctx.fillStyle=vf.c;ctx.beginPath();ctx.moveTo(2,0);ctx.arc(2,0,24,-op,op);ctx.closePath();ctx.fill();ctx.stroke();ctx.strokeStyle='rgba(80,50,60,.4)';ctx.lineWidth=1;for(let i=-3;i<=3;i++){const aa=op*i/3;ctx.beginPath();ctx.moveTo(2,0);ctx.lineTo(2+Math.cos(aa)*24,Math.sin(aa)*24);ctx.stroke()}ctx.strokeStyle='#fffaf0';ctx.lineWidth=2;ctx.beginPath();ctx.arc(2,0,22.5,-op,op);ctx.stroke()}
 else if(W==='claw'){circ(2,0,5,SKIN);ctx.beginPath();ctx.arc(2,0,5,0,TAU);ctx.stroke();ctx.fillStyle='#5a5a66';ctx.fillRect(-5,-3,7,6);for(const [c,w] of [[OL,3.6],[vf.pt,2]]){ctx.strokeStyle=c;ctx.lineWidth=w;for(const o of [-4,0,4]){ctx.beginPath();ctx.moveTo(5,o*.8);ctx.quadraticCurveTo(14,o*1.1,21,o*1.6+2);ctx.stroke()}}}
 else if(W==='spear'){rrect(ctx,-22,-2,64,4,2);ctx.fillStyle='#b88a5e';ctx.fill();ctx.stroke();ctx.fillStyle=vf.c;ctx.beginPath();ctx.arc(40,3.5,4.4,0,TAU);ctx.fill();ctx.stroke();ctx.fillStyle='#f4f8fc';ctx.beginPath();ctx.moveTo(42,-5);ctx.lineTo(60,0);ctx.lineTo(42,5);ctx.closePath();ctx.fill();ctx.stroke()}
 else if(W==='dagger'){for(const o of [-4,4]){ctx.save();ctx.translate(0,o);ctx.fillStyle='#5b4a8a';ctx.fillRect(-5,-1.6,7,3.2);ctx.fillStyle=vf.c;ctx.fillRect(2,-3.5,2.4,7);ctx.fillStyle='#f6f2ff';ctx.beginPath();ctx.moveTo(4,-2);ctx.lineTo(20,0);ctx.lineTo(4,2);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()}}
 else if(W==='sabre'){ctx.fillStyle='#8f6442';ctx.fillRect(-6,-2,8,4);ctx.fillStyle='#ffd57a';rrect(ctx,2,-5.5,3.4,11,1.5);ctx.fill();ctx.stroke();ctx.fillStyle='#eef3f8';ctx.beginPath();ctx.moveTo(5,-3);ctx.quadraticCurveTo(22,-6,39,-9);ctx.quadraticCurveTo(28,2,5,4);ctx.closePath();ctx.fill();ctx.stroke();ctx.strokeStyle=vf.c;ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(8,-1);ctx.quadraticCurveTo(22,-3,34,-6);ctx.stroke()}
 else{ctx.fillStyle='#8f6442';ctx.fillRect(-7,-1.8,9,3.6);ctx.fillStyle='#ffd57a';rrect(ctx,2,-5,3.4,10,1.5);ctx.fill();ctx.stroke();ctx.fillStyle='#f4f8fc';ctx.beginPath();ctx.moveTo(5,-2.2);ctx.lineTo(36,-1.2);ctx.lineTo(41,0);ctx.lineTo(36,1.2);ctx.lineTo(5,2.2);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle=vf.c;ctx.fillRect(-10,0,3.2,8)}
}
function drawWeapon(f,bob,fx){
 if(typeof dropWep76==='function'&&dropWep76(f))return;/* [Claude 7.6] weapon has left the hand */
 const W=f.wep,vf=vfxOf(f);let a,reach=0,a0=0,q=0;
 if(f.spinT>0)a=f.spinA;
 else if(f.atkT>0){q=Math.min(1,f.swingT/f.atkDur);const pr=q<.12?-.18*(q/.12):-.18+1.18*ease(Math.min(1,(q-.12)/.38));
 if(f.swing===0){a0=f.fa-1.4;a=a0+pr*2.8}else if(f.swing===1){a0=f.fa+1.4;a=a0-pr*2.8}else{a=f.fa;reach=q<.15?-6*q/.15:q<.42?-6+25*ease((q-.15)/.27):19*(1-(q-.42)/.58)}}
 else if(f.castT>0)a=f.fa+Math.sin(f.castT*30)*.06;
 else if(f.recoilT>0)a=f.fa-fx*1.2*(f.recoilT/.22);
 else a=(fx>0?1.05:PI-1.05)+fx*(Math.sin(gt*2+f.id)*.04+(f.moving?Math.sin(f.walk)*.14:0));
 const act=f.atkT>0||f.spinT>0||f.castT>0||f.recoilT>0;
 let hx=act?Math.cos(a)*(9+reach):fx*9.5,hy=(act?Math.sin(a)*6:0)-15-bob;
 let va=Math.atan2(Math.sin(a)*.78,Math.cos(a));
 const grd=f.parry&&!act;
 if(grd){const pk=f.parryHitT>0?f.parryHitT/.26:0;hx=Math.cos(f.fa)*(11-pk*4);hy=Math.sin(f.fa)*5-19-bob-pk*3;va=Math.atan2(Math.sin(f.fa)*.78,Math.cos(f.fa))-PI/2+.4*fx-pk*.35*fx}
 if(!leg90()){
  hx=grd||act?hx:fx*10.2;
  if(act)hx=Math.cos(a)*(9.5+reach);
  hy+=grd?.2:act?.2+Math.sin(a)*.2:.2;
  [hx,hy]=grip91(f,fx,hx,hy,bob);
 }
 if(f.atkT>0&&f.swing<2&&q>.12&&q<.82&&(f.isP||near2P(f))){const R=WEP[W].rng*.66+10,e=a,s=f.swing===0?Math.max(a0,a-2.0):Math.min(a0,a+2.0),lo=Math.min(s,e),hi=Math.max(s,e),al=(1-q)*.7;
 ctx.save();ctx.translate(0,-15-bob);ctx.scale(1,.78);ctx.globalCompositeOperation='lighter';ctx.strokeStyle='rgba('+vf.rgb+','+al+')';ctx.lineCap='round';
 for(let i=0;i<3;i++){ctx.lineWidth=9-i*2.6;ctx.globalAlpha*=i?.65:1;ctx.beginPath();ctx.arc(0,0,R-i*4,lo,hi);ctx.stroke()}
 ctx.strokeStyle='rgba(255,255,255,'+(al*.75)+')';ctx.lineWidth=2.2;ctx.beginPath();ctx.arc(0,0,R,lo,hi);ctx.stroke();ctx.restore()}
 ctx.save();ctx.translate(hx,hy);ctx.rotate(va);if(grd&&leg90())ctx.translate(-12,0);ctx.scale(.84,.84);
 if(act||f.rage>=f.mRage){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.32;ctx.fillStyle=vf.c;ctx.beginPath();ctx.ellipse(18,0,18,6,0,0,TAU);ctx.fill();ctx.restore()}
 ctx.lineJoin='round';ctx.strokeStyle=OL;ctx.lineWidth=1.6;
 // Carry the long shaft behind the hand without crossing the eyes.
 if(!leg90()&&(W==='staff'||W==='spear')&&Math.sin(va)>0){
  ctx.translate((W==='staff'?24:15)*Math.sin(va),0);
 }
 wepShape76(f,W,vf,act);/* [Claude 7.6] same drawing, moved into wepShape76 */
 ctx.restore();
 circ(hx,hy,3.4,SKIN);ctx.strokeStyle=OL;ctx.lineWidth=1.3;ctx.beginPath();ctx.arc(hx,hy,3.4,0,TAU);ctx.stroke();
}
// Coordinates in the original 06a body space. Opposing stride never
// crosses the centreline. Only the recovering foot leaves the ground.
function boots91(f,col){
 const phase=f&&f.moving?Math.sin(f.walk||0):0;
 const air=f&&(f.airT>0||f.vaultT>0||f.jz>2),dash=f&&f.dashT>0;
 const stance=f&&(f.parry||f.atkT>0||dash)?6.6:5.55;
 const dir=f&&f.face<0?-1:1;
 ctx.save();ctx.lineJoin='round';ctx.lineWidth=1.25;
 for(let side=-1;side<=1;side+=2){
  const step=phase*side;
  const x=side*(stance+phase*.78)+(dash?-dir*1.4:0);
  const y=air?(side===dir?-4:-1.5):dash?(side===dir?0:-2): -Math.max(0,step)*(f&&f.qgRun?2.5:1.85);
  ctx.beginPath();ctx.moveTo(side*4-2.35,-10);ctx.lineTo(x-2.55,y-3);
  ctx.quadraticCurveTo(x-3.9,y+.6,x-.4,y+.6);
  ctx.quadraticCurveTo(x+4.2,y+.8,x+3.6,y-1.7);
  ctx.lineTo(x+2.55,y-4);ctx.lineTo(side*4+2.35,-10);ctx.closePath();
  ctx.fillStyle=col||'#493c58';ctx.fill();ctx.strokeStyle='#47384e';ctx.stroke();
  ctx.strokeStyle='#ffedd2';ctx.beginPath();ctx.moveTo(x-2.1,y-2.8);ctx.lineTo(x+2.1,y-3.3);ctx.stroke();
 }
 ctx.restore();
}
function collar91(top,trim){
 ctx.save();ctx.lineCap='round';
 ctx.fillStyle='#61466038';ctx.beginPath();ctx.ellipse(0,top+1,8.4,3.1,0,0,TAU);ctx.fill();
 ctx.beginPath();ctx.moveTo(-7,top+.2);ctx.quadraticCurveTo(-3,top+1,0,top+5);
 ctx.quadraticCurveTo(3,top+1,7,top+.2);ctx.strokeStyle=trim||'#b6bdd5';ctx.lineWidth=3;ctx.stroke();
 ctx.strokeStyle='#fff7eac9';ctx.lineWidth=1.15;ctx.stroke();ctx.restore();
}
function grip91(f,fx,x,y,bob){
 const sx=fx*7.2,sy=-21-bob;
 const blend=f.parry&&f.atkT>0?Math.max(0,1-(f.swingT||0)/.09):0;
 if(blend){x+=(Math.cos(f.fa)*11-x)*blend;y+=(Math.sin(f.fa)*5-19-bob-y)*blend}
 const k=Math.min(1,14/Math.max(.01,Math.hypot(x-sx,y-sy)));
 return [sx+(x-sx)*k,sy+(y-sy)*k];
}
function accents91(f,vf){
 const guard=f.parryHitT>0,hit=f.hitT>0,qi=f.castT>0||f.med;
 if(!(guard||hit||qi||f.dashT>0||f.qgRun))return;
 ctx.save();ctx.lineCap='round';ctx.strokeStyle=guard?'#ffe8a4':hit?'#fff1dd':vf.c;
 if(guard||hit){
  ctx.globalAlpha*=Math.min(1,(guard?f.parryHitT:f.hitT)*6);
  ctx.translate(0,-24);ctx.rotate((f.hitA||0)+PI);ctx.lineWidth=1.6;ctx.beginPath();
  for(let i=-2;i<=2;i++){ctx.moveTo(18,0);ctx.lineTo(23+(i&1)*4,0);ctx.rotate(.28)}
  ctx.stroke();
 }else if(qi){
  ctx.lineWidth=1.5;ctx.globalAlpha*=.62;ctx.translate(0,-6);ctx.scale(1,.38);
  ctx.beginPath();ctx.arc(0,0,23,gt*2,gt*2+4.8);ctx.stroke();
 }else{
  ctx.translate(0,-10);ctx.rotate(f.fa);ctx.globalAlpha*=.58;ctx.lineWidth=1.7;
  ctx.beginPath();ctx.moveTo(-10,0);ctx.quadraticCurveTo(-22,4,f.dashT>0?-46:-30,0);ctx.stroke();
 }
 ctx.restore();
}
function drawBody(f,bob,sit,fxo){
 const L=lookOf(f),fx=fxo||f.face,fa=f.spinT>0?f.spinA:f.fa,up=Math.sin(fa)<-.35&&!sit,fl=f.flash>0,lift=sit?7:0,mv=f.moving&&!sit,wk=f.walk,br=mv?0:Math.sin(gt*2.2+f.id)*.7;
 const top=-25-bob+lift-br*.35,bot=sit?-5:leg90()?-4:-7.3,hs=mv?Math.sin(wk)*1.6:Math.sin(gt*1.6+f.id)*.4,fem=f.gd==='f',hw=(fem?7.1:7.9)+br*.2,hm=fem?13.9:11.4;
 const sway=Math.sin(gt*4+f.id)*2.2-(f.lean||0)*12+(mv?Math.sin(wk)*2.6:0);
 const tb=mv?Math.sin(wk*2)*.7:Math.sin(gt*2.2+f.id)*.35,hy=top-(leg90()?11.5:10.9)+tb;
 ctx.lineJoin='round';ctx.lineCap='round';
 if(f.dead)f._pd76=1;if(sit&&f.med)medBack76(f,fx);/* [Claude 7.6] */
 if(up&&!sit)drawWeapon(f,bob,fx);
 if(!sit)drawSchoolBack(f,top,bot,fx,sway);
 if(sit){ctx.fillStyle=fl?'#fff':L.robe;ctx.beginPath();ctx.ellipse(0,-5,15,6.6,0,0,TAU);ctx.fill();ctx.strokeStyle=OL;ctx.lineWidth=1.6;ctx.stroke();ctx.fillStyle=L.sh;ctx.beginPath();ctx.ellipse(0,-4,10,3.6,0,0,TAU);ctx.fill();
  for(const s of [-1,1]){ctx.fillStyle=L.boot;ctx.beginPath();ctx.ellipse(s*9,-3,4,2.8,0,0,TAU);ctx.fill();ctx.stroke()}}
 else if(!leg90())boots91(f,L.boot);else{const sw=Math.sin(wk),lp=mv?sw*3.4:0,l1=mv?Math.max(0,sw)*2.4:0,l2=mv?Math.max(0,-sw)*2.4:0;ctx.fillStyle=L.boot;ctx.strokeStyle=OL;ctx.lineWidth=1.5;
  ctx.beginPath();ctx.ellipse(-4.6+lp*.5,-2.8-l1,3.9,3.1,0,0,TAU);ctx.fill();ctx.stroke();ctx.beginPath();ctx.ellipse(4.6-lp*.5,-2.8-l2,3.9,3.1,0,0,TAU);ctx.fill();ctx.stroke()}
 // robe
 ctx.beginPath();ctx.moveTo(-hw,top);ctx.lineTo(hw,top);ctx.quadraticCurveTo(hw+(fem?1.2:2.4),top+8,hm+hs,bot);ctx.quadraticCurveTo(hs*.4,bot+(fem?4.6:3.6),-hm+hs,bot);ctx.quadraticCurveTo(-hw-(fem?1.2:2.4),top+8,-hw,top);ctx.closePath();
 ctx.fillStyle=fl?'#fff':L.robe;ctx.fill();ctx.strokeStyle=OL;ctx.lineWidth=1.8;ctx.stroke();
 ctx.fillStyle='rgba(60,40,70,.1)';ctx.beginPath();ctx.moveTo(-fx*hw,top+1);ctx.quadraticCurveTo(-fx*(hw+2),top+8,-fx*(11+hs*fx),bot-.5);ctx.lineTo(-fx*5,bot+1.5);ctx.lineTo(-fx*3,top+1);ctx.closePath();ctx.fill();
 ctx.strokeStyle=L.trim;ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(-hm+1+hs,bot-1.2);ctx.quadraticCurveTo(hs*.4,bot+(fem?3.2:2.2),hm-1+hs,bot-1.2);ctx.stroke();
 if(fem){ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=1.4;ctx.beginPath();for(let i=-3;i<=3;i++){const x=i*3.6+hs*(1-Math.abs(i)/6),y=bot+1.4-Math.abs(i)*.45;ctx.moveTo(x-1.7,y);ctx.quadraticCurveTo(x,y+2.2,x+1.7,y)}ctx.stroke()}
 if(!up){ctx.strokeStyle=L.trim;ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(-4.2,top+.6);ctx.lineTo(fx*1.2,top+7);ctx.lineTo(4.2,top+.6);ctx.stroke()}
 ctx.fillStyle=L.sash;rrect(ctx,-hw-1.2,top+8.4,2*hw+2.4,3.8,1.6);ctx.fill();ctx.strokeStyle=OL;ctx.lineWidth=1.2;ctx.stroke();
 ctx.save();ctx.translate(-fx*5,top+12);ctx.rotate(Math.sin(gt*4+f.id)*.2*fx-(f.lean||0)*2.2+(mv?Math.sin(wk*.5)*.25:0));ctx.fillStyle=L.sash;rrect(ctx,-1.7,0,3.4,8,1.5);ctx.fill();ctx.stroke();ctx.restore();
 // back arm
 const ay=top+5+(mv?Math.sin(wk+PI)*1.4:0);circ(-fx*8.6,ay,4.2,fl?'#fff':L.robe);ctx.strokeStyle=OL;ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(-fx*8.6,ay,4.2,0,TAU);ctx.stroke();
 circ(-fx*9.8,ay+3.6,2.5,SKIN);ctx.beginPath();ctx.arc(-fx*9.8,ay+3.6,2.5,0,TAU);ctx.stroke();
 drawSchoolFront(f,top,bot,hy,fx,up,sit);
 if(!leg90())collar91(top,L.trim);
 // big chibi head (cached per school, mirrored for facing)
 ctx.save();ctx.translate(0,hy-1.5);ctx.rotate(-(f.lean||0)*.6+(mv?Math.sin(wk)*.03:0));ctx.scale(fx*HS35,HS35);ctx.drawImage(headSpr(f,up),-HR,-HR-6,HR*2,HR*2);ctx.restore();
 if(!up){ctx.save();ctx.translate(0,hy-1.5);ctx.scale(HS35,HS35);ctx.translate(0,-hy);drawFace(f,hy,fx,L,sit);ctx.restore()}
 if(fl){ctx.save();ctx.globalAlpha=.6;circ(0,hy+1,13.6,'#fff');ctx.restore()}
 if(!up&&!sit)drawWeapon(f,bob,fx);
 if(sit&&f.med)medFront76(f,fx);/* [Claude 7.6] */
}
function drawGhost(g){const k=g.life/g.max,c=g.c?'rgba('+g.c+',.85)':g.robe;ctx.save();ctx.globalAlpha=k*.42;ctx.translate(g.x,g.y);ctx.scale(1+(1-k)*.12,1);ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(-7.4,-25);ctx.lineTo(7.4,-25);ctx.lineTo(11.4,-4);ctx.lineTo(-11.4,-4);ctx.closePath();ctx.fill();circ(-4.6,-3,3.6,c);circ(4.6,-3,3.6,c);circ(0,-37,13.6,c);
 ctx.globalCompositeOperation='lighter';ctx.globalAlpha=k*.2;circ(0,-24,20,c);ctx.restore()}
function drawFighter(f){
 ctx.save();ctx.translate(f.x,f.y);
 if(f.dead){const t=f.deadT,DF=deadFade76(f),al=clamp(1-(t-DF[0])/(DF[1]-DF[0]),0,1),fall=bounceE(clamp((t-.12)/.6,0,1)),kn=clamp(t/.12,0,1),dd=f.deadDir||1;ctx.globalAlpha=al*.88;shadow(0,2,14+8*fall,6);/* [Claude 7.6] DF = fade start/end (7.5: 2.5/4.0) */
 f._pd76=0;ctx.save();ctx.translate(dd*fall*12,-4+(t>DF[0]?(t-DF[0])*5:0));ctx.rotate(dd*PI/2*fall);ctx.scale(CS35,CS35*(1-.14*kn*(1-fall)));drawBody(f,0,false,-dd);ctx.restore();
 if(f._pd76&&!lg76()&&!h77(f))dropWepDraw76(f,t,dd);/* [Claude 7.7] 06h draws the fallen weapon */ctx.restore();return}
 const st=f.stealthT>0;if(st||f._vp===1)ctx.globalAlpha=f.isP?.42:f._vp===1?.17+Math.sin(gt*5+f.id)*.05:.3;
 const near=f.isP||near2P(f),vf=vfxOf(f);
 shadow34(f);
 if(!leg90()&&near)accents91(f,vf);
 if(f.isP){const pr=Math.sin(gt*3)*1.2;ctx.strokeStyle='rgba(255,214,102,.85)';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,2,21+pr,8+pr*.4,0,0,TAU);ctx.stroke()}
 if(f.rootT>0){ctx.strokeStyle='rgba(130,195,85,.9)';ctx.lineWidth=2.5;ctx.beginPath();for(let i=0;i<8;i++){const a=i/8*TAU+gt*.8;ctx.moveTo(Math.cos(a)*9,Math.sin(a)*3.5);ctx.quadraticCurveTo(Math.cos(a)*16,Math.sin(a)*5-10,Math.cos(a)*19,Math.sin(a)*7-3)}ctx.stroke();ctx.beginPath();ctx.ellipse(0,2,18,7,0,0,TAU);ctx.stroke()}
 if(f.slowT>0){ctx.strokeStyle='rgba(120,200,255,.7)';ctx.lineWidth=2;ctx.setLineDash([4,4]);ctx.lineDashOffset=-gt*20;ctx.beginPath();ctx.ellipse(0,2,17,6,0,0,TAU);ctx.stroke();ctx.setLineDash([])}
 if(f.qgRun&&f.vaultT<=0){const w=onWaterAt(f.x,f.y);ctx.strokeStyle=w?'rgba(235,250,255,.9)':'rgba(110,225,165,.65)';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,2,19+Math.sin(gt*10)*2,7,0,0,TAU);ctx.stroke()}
 if(f.regenT>0){const R=aoeOf(f,f.regenK),p=gt*2;ctx.strokeStyle='rgba(127,224,192,.55)';ctx.lineWidth=2;for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(0,0,R,R*.55,0,p+i*2.1,p+i*2.1+1.3);ctx.stroke()}ctx.fillStyle='rgba(127,224,192,.08)';ctx.beginPath();ctx.ellipse(0,0,R,R*.55,0,0,TAU);ctx.fill()}
 if(f.med&&!medRing76(f)){const p=.5+Math.sin(gt*3)*.5;ctx.strokeStyle=`rgba(140,240,255,${.35+p*.3})`;/* [Claude 7.6] pastel: school-colour rings */ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,0,26+p*4,10+p*2,0,0,TAU);ctx.stroke();
 ctx.strokeStyle='rgba(140,240,255,.25)';ctx.beginPath();ctx.ellipse(0,0,34+p*6,13+p*2,0,0,TAU);ctx.stroke()}
 if(f.rage>=f.mRage&&!st&&near)flames(f);
 ctx.translate(0,-f.jz);
 let rot=f.lean||0,sx=1,sy=1,ox=0;
 if(f.hitT>0){const k=f.hitT/.24;rot+=Math.cos(f.hitA)*.32*k;ox+=Math.cos(f.hitA)*4*k;sx+=.08*k;sy-=.08*k}
 if(f.recoilT>0){const k=f.recoilT/.22;rot+=Math.cos(f.hitA)*.22*k;ox+=Math.cos(f.hitA)*3*k}
 if(f.landT>0){const k=f.landT/.28;sx+=.2*k;sy-=.2*k}
 if(f.airT>0){const p=Math.sin(clamp(1-f.airT/f.airD,0,1)*PI);rot+=f.face*(leg90()?.35:.19)*p;sy-=.08*p}
 if(f.vaultT>0){const q=clamp(1-f.vaultT/f.vaultD,0,1);rot+=f.face*(leg90()?Math.min(1,q*1.15):q*q*(3-2*q))*TAU;sx-=.06;sy-=.08}
 if(f.dashT>0){sx+=.12;sy-=.06;rot+=Math.cos(f.fa)*.18}
 if(f.atkT>0){const q=f.swingT/f.atkDur,k=q<.15?-q/.15*.5:Math.sin(clamp((q-.15)/.6,0,1)*PI);rot+=Math.cos(f.fa)*.13*k*(f.swing===2?1.6:1);ox+=Math.cos(f.fa)*3*k}
 if(f.parry){sy-=.05;sx+=.03;rot-=Math.cos(f.fa)*.06}
 if(f.parryHitT>0){const k=f.parryHitT/.26;ox+=Math.cos(f.hitA)*3*k;rot+=Math.cos(f.hitA)*.1*k}
 if(f.stun>.25)rot+=Math.sin(gt*9+f.id)*.09;
 if(f.kdT>0){const k=Math.min(1,f.kdT/.18,(f.kdD-f.kdT)/.12);rot+=-f.face*1.42*k;ox+=-f.face*6*k;sy-=.06*k}
 if(f.airCcT>0){const p=clamp(1-f.airCcT/f.airCcD,0,1);rot+=f.face*Math.sin(p*PI)*1.1}
 if(f.castT>0||f.pend){sy+=.04;sx-=.02}
 if(f.moving&&!f.med&&!(f.airT>0)&&!(f.dashT>0)){const q=Math.cos(f.walk||0)**2;sy-=.03*q;sx+=.022*q}
 if(f.med)ctx.translate(0,medLift76(f));/* [Claude 7.6] grounded styles sit on the ground */
 const bob=f.moving?Math.abs(Math.sin(f.walk))*(leg90()?2.4:1.55):Math.sin(gt*2+f.id)*(leg90()?.6:.85);
 ctx.save();ctx.translate(ox,0);ctx.rotate(rot);ctx.scale(sx*CS35,sy*CS35);
 drawBody(f,bob,f.med,f.spinT>0?(Math.cos(f.spinA)>=0?1:-1):0);
 if(f.ultT>0){const k=f.ultT/.6;ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=k*.6;ctx.fillStyle='rgba('+vf.rgb+',.6)';ctx.beginPath();ctx.ellipse(0,-24,22+8*(1-k),34+8*(1-k),0,0,TAU);ctx.fill()}
 ctx.restore();
 if((f.castT>0||f.pend)&&near){const hx=Math.cos(f.fa)*14,hy=Math.sin(f.fa)*7-26,pu=6+Math.sin(gt*40)*2;ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=.6;circ(hx,hy,pu+7,'rgba('+vf.rgb+',.35)');circ(hx,hy,pu*.55,'#fff');ctx.restore()}
 if(f.med&&near){const C=medPartCol76(f);/* [Claude 7.6] */ctx.save();ctx.globalCompositeOperation='lighter';for(let i=0;i<6;i++){const a=gt*1.6+i*TAU/6;circ(Math.cos(a)*24,Math.sin(a)*9-16+Math.sin(gt*2+i)*7,2.2,'rgba('+C+',.85)')}ctx.restore()}
 if(f.guardT>0){const p=.6+Math.sin(gt*8)*.15;ctx.strokeStyle=`rgba(232,169,91,${p})`;ctx.fillStyle='rgba(200,140,70,.14)';ctx.lineWidth=3;ctx.beginPath();for(let i=0;i<6;i++){const a=i/6*TAU+PI/6+gt*.6;ctx.lineTo(Math.cos(a)*25,-22+Math.sin(a)*32)}ctx.closePath();ctx.fill();ctx.stroke()}
 if(f.frzT>0&&f.stun>0){ctx.fillStyle='rgba(190,240,255,.45)';ctx.strokeStyle='rgba(230,250,255,.9)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-15,-2);ctx.lineTo(-17,-40);ctx.lineTo(-6,-56);ctx.lineTo(10,-54);ctx.lineTo(17,-36);ctx.lineTo(15,-2);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.strokeStyle='rgba(255,255,255,.7)';ctx.beginPath();const gl=((gt*1.5)%1.6)*40-20;ctx.moveTo(-10,gl-30);ctx.lineTo(6,gl-42);ctx.stroke()}
 if(f.parry){const gs=setOf(f),r360=gs&&gs.guard360,p=.5+Math.sin(gt*12)*.12,fa=f.parryDir;
 if(r360){ctx.fillStyle='rgba(255,226,150,.13)';ctx.strokeStyle=`rgba(255,214,120,${p+.25})`;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(0,-22,28,37,0,0,TAU);ctx.fill();ctx.stroke();ctx.strokeStyle=`rgba(190,235,255,${p})`;ctx.lineWidth=1.6;ctx.setLineDash([7,5]);ctx.lineDashOffset=-gt*30;ctx.beginPath();ctx.ellipse(0,2,34,14,0,0,TAU);ctx.stroke();ctx.setLineDash([])}
 else{ctx.fillStyle='rgba(170,225,255,.08)';ctx.strokeStyle=`rgba(195,238,255,${p*.6})`;ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(0,-22,24,33,0,0,TAU);ctx.fill();ctx.stroke();
  ctx.save();ctx.translate(0,f.jz||0);ctx.scale(1,.5);ctx.fillStyle='rgba(170,225,255,.18)';ctx.strokeStyle=`rgba(230,248,255,${p+.3})`;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,48,fa-1.31,fa+1.31);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
  ctx.strokeStyle=`rgba(230,248,255,${p+.25})`;ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(0,-22,26,35,0,fa-1.31,fa+1.31);ctx.stroke()}
 if(gt-f.parryStartT<.2){ctx.strokeStyle='rgba(255,215,90,.9)';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,-22,31,40,0,0,TAU);ctx.stroke()}}
 if(f.bellT>0){const p=.55+Math.sin(gt*5)*.12;ctx.save();ctx.fillStyle='rgba(255,214,100,.11)';ctx.strokeStyle=`rgba(255,200,80,${p})`;ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(-27,4);ctx.quadraticCurveTo(-31,-30,-18,-54);ctx.quadraticCurveTo(0,-72,18,-54);ctx.quadraticCurveTo(31,-30,27,4);ctx.closePath();ctx.fill();ctx.stroke();ctx.beginPath();ctx.ellipse(0,2,28,7,0,0,TAU);ctx.stroke();circ(0,-70,4,'rgba(255,210,90,.85)');ctx.strokeStyle=`rgba(255,240,190,${p*.7})`;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-20,-20);ctx.lineTo(20,-20);ctx.moveTo(-22,-8);ctx.lineTo(22,-8);ctx.stroke();ctx.restore()}
 if(f.silT>0){ctx.strokeStyle='#b58cff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(16,-62,5.5,0,TAU);ctx.moveTo(12,-66);ctx.lineTo(20,-58);ctx.stroke()}
 if(f.antiHealT>0){ctx.strokeStyle='#ff7a7a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-20,-66);ctx.lineTo(-12,-58);ctx.moveTo(-12,-66);ctx.lineTo(-20,-58);ctx.stroke()}
 if(f.parryHitT>0){const k=f.parryHitT/.26,fa=f.hitA+PI;ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle=`rgba(255,255,255,${k})`;ctx.lineWidth=6*k+1;ctx.beginPath();ctx.ellipse(0,-22,28+8*(1-k),38+8*(1-k),0,fa-1.2,fa+1.2);ctx.stroke();ctx.restore()}
 if(f.parryBreakT>0)drawCracks(0,-24,22,32);
 if(f.shield>0){ctx.fillStyle='rgba(255,220,120,.09)';ctx.strokeStyle='rgba(255,220,120,.6)';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(0,-22,24,32,0,0,TAU);ctx.fill();ctx.stroke()}
 if(f.rageT>0){const p=.5+Math.sin(gt*10)*.2;ctx.strokeStyle=`rgba(255,90,40,${p})`;ctx.lineWidth=2.5;ctx.beginPath();ctx.ellipse(0,-22,20+Math.sin(gt*17)*1.5,34,0,0,TAU);ctx.stroke()}
 if(f.barT>0&&f.bar>0){ctx.fillStyle='rgba(200,245,255,.08)';ctx.strokeStyle='rgba(210,250,255,.75)';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,-22,26,34,0,0,TAU);ctx.fill();ctx.stroke();
 ctx.strokeStyle='rgba(255,255,255,.45)';ctx.beginPath();ctx.ellipse(0,-22,26,34,0,gt*2,gt*2+.8);ctx.stroke()}
 if(f.hasteT>0&&f.moving&&Math.random()<.5)ghosts.push({x:f.x,y:f.y,face:f.face,robe:f.robe,c:vf.rgb,life:.2,max:.2});
 if(f.spinT>0){ctx.strokeStyle='rgba('+vf.rgb+',.68)';ctx.lineWidth=3.5;const R=aoeOf(f,f.spinK);for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(0,-14,R*.9,R*.62,0,f.spinA+i*2.1,f.spinA+i*2.1+1.3);ctx.stroke()}
 ctx.strokeStyle='rgba(255,255,255,.45)';ctx.lineWidth=1.8;ctx.beginPath();ctx.ellipse(0,-14,R*.6,R*.4,0,f.spinA*1.3,f.spinA*1.3+2.2);ctx.stroke()}
 if(f.stun>.25&&!(f.frzT>0)){for(let i=0;i<3;i++){const a=gt*6+i*2.1;circ(Math.cos(a)*12,-58+Math.sin(a)*4,2.5,'#ffe066')}}
 ctx.restore();
 if(f.pend){const p=f.pend;ctx.save();ctx.strokeStyle='rgba('+vf.rgb+',.85)';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(p.x,p.y,aoeOf(f,p.k),aoeOf(f,p.k)*.6,0,0,TAU);ctx.stroke();ctx.fillStyle='rgba('+vf.rgb+',.15)';ctx.fill();ctx.restore()}
}
function drawHerb(h){const b=Math.sin(gt*2+h.ph)*2;
 if(h.k==='hp'){ctx.fillStyle='rgba(255,80,60,.18)';ctx.beginPath();ctx.arc(h.x,h.y-8,16,0,TAU);ctx.fill();ctx.fillStyle='#3f8a3a';ctx.beginPath();ctx.ellipse(h.x-6,h.y-6,7,3,-.6,0,TAU);ctx.ellipse(h.x+6,h.y-6,7,3,.6,0,TAU);ctx.fill();[[-3,-14],[3,-15],[0,-19]].forEach(([dx,dy])=>circ(h.x+dx,h.y+dy+b,3.2,'#e0322a'))}
 else{ctx.fillStyle='rgba(120,220,255,.2)';ctx.beginPath();ctx.arc(h.x,h.y-8,17,0,TAU);ctx.fill();for(let i=0;i<6;i++){const a=i/6*TAU;ctx.fillStyle=i%2?'#d9f4ff':'#9fd8f5';ctx.beginPath();ctx.ellipse(h.x+Math.cos(a)*6,h.y-10+b+Math.sin(a)*3,6,3,a,0,TAU);ctx.fill()}circ(h.x,h.y-10+b,3,'#ffe27a')}}
function bubble(x,y,s,k){k=k==null?1:clamp(k,0,1);ctx.save();ctx.translate(x,y+6);const sk=.4+ease(k)*.6;ctx.scale(sk,sk);ctx.translate(-x,-y-6);ctx.font='13px Kanit,sans-serif';const w=ctx.measureText(s).width+16;ctx.fillStyle='rgba(255,250,240,.95)';ctx.beginPath();ctx.roundRect?ctx.roundRect(x-w/2,y-22,w,22,8):ctx.rect(x-w/2,y-22,w,22);ctx.fill();ctx.beginPath();ctx.moveTo(x-5,y);ctx.lineTo(x,y+6);ctx.lineTo(x+5,y);ctx.fill();ctx.fillStyle='#2a1d12';ctx.textAlign='center';ctx.fillText(s,x,y-6);ctx.restore()}
function drawIndicator(){const aim=aimNow90();/* [Claude 9.0] touch aim, or the PC hover / held-key preview */
 if(!aim||!P||P.dead)return;const S=skOf(P,aim.k);if(!S||!S.aim)return;
 const blk90=leg90()?null:skillBlockReason(P,aim.k),pvb90=!!(blk90&&blk90.soft);
 const col=aim.cancel?'255,96,80':pvb90?'215,200,165':(vfxOf(P).rgb||'130,225,255');let dx=aim.dx,dy=aim.dy,L=Math.hypot(dx,dy);
 if(!aim.act||L<1){const tg=aimTarget(P,S.rng||220);if(tg){dx=tg.x-P.x;dy=tg.y-P.y}else{dx=Math.cos(P.fa);dy=Math.sin(P.fa)}L=Math.hypot(dx,dy)||1}
 const ux=dx/L,uy=dy/L,a=Math.atan2(uy,ux);
 ctx.save();ctx.translate(P.x,P.y);ctx.lineWidth=2;ctx.strokeStyle=`rgba(${col},${pvb90?.55:.75})`;ctx.fillStyle=`rgba(${col},${pvb90?.05:.1})`;
 const sld90=ctx.setLineDash,own90=Object.prototype.hasOwnProperty.call(ctx,'setLineDash');if(pvb90&&sld90){sld90.call(ctx,[7,6]);ctx.setLineDash=function(){sld90.call(ctx,[7,6])}}
 if(S.aim==='self'){const R=S.t==='spin'||S.kind==='regen'?aoeOf(P,aim.k):44;ctx.beginPath();ctx.ellipse(0,-4,R,R*.8,0,0,TAU);ctx.fill();ctx.stroke()}
 else if(S.shape==='cone'){ctx.rotate(a);ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,S.rng,-S.arc,S.arc);ctx.closePath();ctx.fill();ctx.stroke()}
 else if(S.aim==='lock'){ctx.setLineDash([6,6]);ctx.beginPath();ctx.arc(0,0,S.rng||220,0,TAU);ctx.stroke();ctx.setLineDash([]);const tg=lockPick(P,(S.rng||220)*1.05,aim.act?aim.dx:0,aim.act?aim.dy:0);
  if(tg){ctx.restore();ctx.save();ctx.translate(tg.x,tg.y);const pu=1+Math.sin(gt*8)*.08;ctx.strokeStyle='rgba(255,80,70,.95)';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(0,2,22*pu,10*pu,0,0,TAU);ctx.stroke();ctx.strokeStyle='rgba(255,205,90,.95)';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,2,29*pu,13*pu,0,0,TAU);ctx.stroke();ctx.beginPath();for(let i=0;i<4;i++){const an=i*PI/2+gt*2;ctx.moveTo(Math.cos(an)*31,2+Math.sin(an)*14);ctx.lineTo(Math.cos(an)*40,2+Math.sin(an)*18)}ctx.stroke()}}
 else if(S.aim==='line'){const n=S.n3||1;for(let i=0;i<n;i++){ctx.save();ctx.rotate(a+(i-(n-1)/2)*(S.spread||0));const w=S.w||20;ctx.beginPath();ctx.rect(0,-w,S.rng,w*2);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(S.rng-20,-12);ctx.lineTo(S.rng,0);ctx.lineTo(S.rng-20,12);ctx.stroke();ctx.restore()}}
 else if(S.aim==='dir'){const R=rngOf(P,aim.k);ctx.rotate(a);if(S.t==='blink'){ctx.setLineDash([6,6]);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(R,0);ctx.stroke();ctx.setLineDash([]);ctx.beginPath();ctx.arc(R,0,16,0,TAU);ctx.fill();ctx.stroke()}else{ctx.beginPath();ctx.moveTo(0,-9);ctx.lineTo(R-18,-9);ctx.lineTo(R-18,-18);ctx.lineTo(R,0);ctx.lineTo(R-18,18);ctx.lineTo(R-18,9);ctx.lineTo(0,9);ctx.closePath();ctx.fill();ctx.stroke()}}
 else if(S.aim==='area'){ctx.setLineDash([8,8]);ctx.beginPath();ctx.arc(0,0,S.rng,0,TAU);ctx.stroke();ctx.setLineDash([]);const m=aim.act?Math.min(1,Math.hypot(aim.dx,aim.dy)/AIMR):Math.min(1,L/S.rng);const r=aoeOf(P,aim.k);ctx.beginPath();ctx.arc(ux*S.rng*m,uy*S.rng*m,r,0,TAU);ctx.fill();ctx.stroke()}
 ctx.restore();
 if(pvb90){if(own90)ctx.setLineDash=sld90;else delete ctx.setLineDash;if(sld90)sld90.call(ctx,[]);
  ctx.save();ctx.font='600 12px Kanit,sans-serif';ctx.textAlign='center';const s=blk90.t,w=(ctx.measureText?ctx.measureText(s).width:s.length*7)+16,lx=P.x,ly=P.y-96;
  ctx.fillStyle='rgba(28,22,14,.72)';ctx.beginPath();if(ctx.roundRect)ctx.roundRect(lx-w/2,ly-17,w,22,9);else ctx.rect(lx-w/2,ly-17,w,22);ctx.fill();
  ctx.strokeStyle='rgba(215,200,165,.55)';ctx.lineWidth=1;ctx.stroke();ctx.fillStyle='#eadcb0';ctx.fillText(s,lx,ly-2);ctx.restore()}
}
function drawGroundFx(){for(const e of fxs){if(!inView91(e))continue;if(!e.gnd)continue;const p=1-e.life/e.max;
 if(e.k==='dust'){ctx.globalAlpha=(1-p)*.5;ctx.strokeStyle='#cbb48a';ctx.lineWidth=5*(1-p)+1;ctx.beginPath();ctx.ellipse(e.x,e.y,e.r*(.3+p),e.r*(.3+p)*.45,0,0,TAU);ctx.stroke()}
 else if(e.k==='crater'){ctx.globalAlpha=(p<.7?1:(1-p)/.3)*.6;ctx.fillStyle='rgba(40,28,18,.5)';ctx.beginPath();ctx.ellipse(e.x,e.y,e.r*.55,e.r*.33,0,0,TAU);ctx.fill();ctx.strokeStyle='rgba(30,20,12,.8)';ctx.lineWidth=2;ctx.beginPath();
 for(let i=0;i<7;i++){const an=i/7*TAU+e.s;ctx.moveTo(e.x+Math.cos(an)*e.r*.3,e.y+Math.sin(an)*e.r*.18);ctx.lineTo(e.x+Math.cos(an+.2)*e.r*.62,e.y+Math.sin(an+.2)*e.r*.37);ctx.lineTo(e.x+Math.cos(an-.05)*e.r*.85,e.y+Math.sin(an-.05)*e.r*.5)}ctx.stroke()}
 else if(e.k==='ripple'){ctx.globalAlpha=(1-p)*.8;ctx.strokeStyle='#effbff';ctx.lineWidth=2.4*(1-p)+.6;ctx.beginPath();ctx.ellipse(e.x,e.y,e.r*(.35+p),e.r*(.35+p)*.42,0,0,TAU);ctx.stroke();ctx.globalAlpha=(1-p)*.45;ctx.beginPath();ctx.ellipse(e.x,e.y,e.r*(.12+p*.6),e.r*(.12+p*.6)*.42,0,0,TAU);ctx.stroke()}}
 ctx.globalAlpha=1}
function drawQip(){const p=.5+Math.sin(gt*2)*.5;ctx.save();
 if(QIP&&inView91(QIP)){const q=QIP;ctx.strokeStyle=`rgba(80,200,160,${.45+p*.3})`;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(q.x,q.y,q.r,q.r*.45,0,0,TAU);ctx.fillStyle='rgba(127,224,192,.14)';ctx.fill();ctx.stroke();
 ctx.setLineDash([6,8]);ctx.lineDashOffset=-gt*12;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(q.x,q.y,q.r*.62,q.r*.28,0,0,TAU);ctx.stroke();ctx.setLineDash([]);
 ctx.font='700 17px serif';ctx.textAlign='center';ctx.fillStyle=`rgba(30,130,100,${.55+p*.35})`;ctx.fillText('氣',q.x,q.y+6)}
 for(const f of fighters){if(!inView91(f)||!f.med||!f.grpMed||!f.grpTo||f.dead)continue;ctx.strokeStyle=`rgba(150,245,215,${.35+p*.4})`;ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(f.x,f.y-24);ctx.quadraticCurveTo((f.x+f.grpTo.x)/2,(f.y+f.grpTo.y)/2-46,f.grpTo.x,f.grpTo.y-24);ctx.stroke()}
 ctx.restore()}
function drawFx(){
 for(const e of fxs){if(!inView91(e))continue;if(e.gnd||(VFX.on&&vfxDraw(e)))continue;const p=1-e.life/e.max;
 if(e.k==='slash'){
  ctx.save();ctx.translate(e.x,e.y-20);ctx.scale(1,.78);ctx.rotate(e.a);ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
  const st=e.st||'cloud_arc',al=1-p;
  if(st==='claw3'){
   // 3 parallel claw gashes (for all claw martial arts sets!)
   for(const o of [-11,0,11]){
    ctx.strokeStyle=`rgba(${e.c},${al*.9})`;ctx.lineWidth=(o===0?4.5:3.2)*al+.5;
    ctx.beginPath();ctx.moveTo(6,o);ctx.quadraticCurveTo(e.r*.55,o+(e.s%2?6:-6),e.r+8,o*1.35);ctx.stroke();
    ctx.strokeStyle=`rgba(255,255,255,${al*.75})`;ctx.lineWidth=1.2*al;ctx.stroke();
   }
  }else if(st==='palm_ring'||st==='frost_palm'){
   // expanding palm/fist shockwave cone
   const dist=14+e.r*(.45+p*.55);
   ctx.strokeStyle=`rgba(${e.c},${al*.9})`;ctx.lineWidth=6*al+1;
   ctx.beginPath();ctx.arc(dist*.4,0,e.r*.45*Math.min(1,p*2+.4),-.9,.9);ctx.stroke();
   ctx.strokeStyle=`rgba(255,255,255,${al*.85})`;ctx.lineWidth=2.2*al;
   ctx.beginPath();ctx.arc(dist*.55,0,e.r*.35*Math.min(1,p*2+.5),-.7,.7);ctx.stroke();
  }else if(st==='lance_spiral'||st==='needle_ray'||e.s===2){
   const L=e.r+18,w=(st==='heavy_arc'?13:9)*al;
   ctx.fillStyle=`rgba(${e.c},${al*.75})`;ctx.beginPath();ctx.moveTo(6,-w);ctx.lineTo(L,0);ctx.lineTo(6,w);ctx.closePath();ctx.fill();
   ctx.strokeStyle=`rgba(255,255,255,${al*.92})`;ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(10,0);ctx.lineTo(L+8*p,0);ctx.stroke();
   if(st==='lance_spiral'){ctx.strokeStyle=`rgba(${e.c},${al*.8})`;ctx.lineWidth=2;ctx.beginPath();for(let i=0;i<=8;i++){const xx=10+i*(L-10)/8,yy=Math.sin(i*1.6+p*12)*7*al;i?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy)}ctx.stroke()}
  }else if(st==='twin_crescent'||st==='whirl'){
   const dir=e.s===0?1:-1,r=e.r,s0=-1.35,s1=s0+2.7*Math.min(1,p*2.4+.3),A0=dir>0?s0:-s1,A1=dir>0?s1:-s0;
   ctx.strokeStyle=`rgba(${e.c},${al*.85})`;ctx.lineWidth=7*al+1;ctx.beginPath();ctx.arc(0,0,r,A0,A1);ctx.stroke();
   ctx.strokeStyle=`rgba(255,255,255,${al*.85})`;ctx.lineWidth=3*al+.5;ctx.beginPath();ctx.arc(0,0,r*.76,A0+.2,A1-.2);ctx.stroke();
  }else{
   const dir=e.s===0?1:-1,r=e.r,d=r*(st==='heavy_arc'||st==='staff_arc'?.28:.2),s0=-1.25,s1=s0+2.5*Math.min(1,p*2.4+.3),A0=dir>0?s0:-s1,A1=dir>0?s1:-s0;
   ctx.fillStyle=`rgba(${e.c},${al*.6})`;ctx.beginPath();ctx.arc(0,0,r,A0,A1);ctx.arc(-d,0,r-2,A1,A0,true);ctx.closePath();ctx.fill();
   ctx.strokeStyle=`rgba(255,255,255,${al*.88})`;ctx.lineWidth=(st==='heavy_arc'?3.2:2.2)*al+.5;ctx.beginPath();ctx.arc(0,0,r,A0,A1);ctx.stroke();
  }
  ctx.restore();
 }
 else if(e.k==='ring'){ctx.strokeStyle=e.c;ctx.globalAlpha=1-p;ctx.lineWidth=4*(1-p)+1;ctx.beginPath();ctx.ellipse(e.x,e.y,e.r*ease(p)+10,(e.r*ease(p)+10)*.6,0,0,TAU);ctx.stroke();ctx.globalAlpha=1}
 else if(e.k==='shock'){ctx.globalAlpha=1-p;ctx.strokeStyle=e.c||'#ffd77a';ctx.lineWidth=8*(1-p)+2;ctx.beginPath();ctx.ellipse(e.x,e.y,e.r*(.4+ease(p)*.6),e.r*(.4+ease(p)*.6)*.62,0,0,TAU);ctx.stroke();ctx.fillStyle='rgba(255,220,130,.13)';ctx.fill();ctx.globalAlpha=1}
 else if(e.k==='hit'){ctx.save();ctx.translate(e.x,e.y);ctx.globalCompositeOperation='lighter';const r=e.r*(.4+p*.8),al=1-p;ctx.strokeStyle=`rgba(${e.c},${al})`;ctx.lineCap='round';
 for(let i=0;i<7;i++){const an=e.a+(i-3)*.42,l=i===3?1.3:.75+(i%2)*.25;ctx.lineWidth=(i===3?4:2.5)*al+.5;ctx.beginPath();ctx.moveTo(Math.cos(an)*r*.35,Math.sin(an)*r*.25);ctx.lineTo(Math.cos(an)*r*l,Math.sin(an)*r*l*.7);ctx.stroke()}
 ctx.globalAlpha=al;circ(0,0,(1-p)*9+2,`rgba(${e.c},.9)`);ctx.restore()}
 else if(e.k==='clash'){ctx.save();ctx.translate(e.x,e.y);ctx.globalCompositeOperation='lighter';const al=1-p,s=e.r*(.5+p*.7);ctx.rotate(e.a+PI/4);ctx.fillStyle=`rgba(${e.c},${al})`;ctx.beginPath();for(let i=0;i<8;i++){const rr=i%2?s*.22:s,an=i*PI/4;ctx.lineTo(Math.cos(an)*rr,Math.sin(an)*rr)}ctx.closePath();ctx.fill();
 ctx.globalAlpha=al;circ(0,0,6*al+2,'#fff');ctx.strokeStyle=`rgba(255,255,255,${al*.8})`;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,0,s*1.2,s*.8,0,0,TAU);ctx.stroke();ctx.restore()}
 else if(e.k==='shard'){ctx.save();ctx.translate(e.x,e.y);const al=1-p;ctx.fillStyle=`rgba(${e.c},${al})`;ctx.strokeStyle=`rgba(255,255,255,${al})`;ctx.lineWidth=1;
 for(let i=0;i<9;i++){const an=e.s+i*TAU/9,d=12+p*70*(.7+(i%3)*.2);ctx.save();ctx.translate(Math.cos(an)*d,Math.sin(an)*d*.7+p*p*60);ctx.rotate(an+p*8*(i%2?1:-1));ctx.beginPath();ctx.moveTo(-5,-3);ctx.lineTo(6,0);ctx.lineTo(-3,4);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()}ctx.restore()}
 else if(e.k==='beam'){const al=p<.2?p/.2:(1-p)/.8,w=e.r*(1-p*.6);ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle=`rgba(${e.c},${al*.35})`;ctx.fillRect(e.x-w,e.y-420,w*2,420);ctx.fillStyle=`rgba(255,255,255,${al*.4})`;ctx.fillRect(e.x-w*.3,e.y-420,w*.6,420);
 ctx.strokeStyle=`rgba(${e.c},${al})`;ctx.lineWidth=3;for(let i=0;i<3;i++){const q=(p*1.6+i/3)%1;ctx.globalAlpha=1-q;ctx.beginPath();ctx.ellipse(e.x,e.y-q*90,e.r*(1.2+q*.5),e.r*.45*(1.2+q*.5),0,0,TAU);ctx.stroke()}ctx.restore()}
 else if(e.k==='aura'){ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineWidth=3;for(let i=0;i<3;i++){const q=clamp(p*1.4-i*.18,0,1);if(q<=0||q>=1)continue;ctx.strokeStyle=`rgba(${e.c},${(1-q)*.8})`;ctx.beginPath();ctx.ellipse(e.x,e.y-q*60,24-q*8,9-q*3,0,0,TAU);ctx.stroke()}ctx.restore()}
 else if(e.k==='soul'){const al=p<.15?p/.15:1-p,y=e.y-p*80,x=e.x+Math.sin(p*9)*8;ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=al*.6;circ(x,y,9,`rgba(${e.c},.7)`);ctx.fillStyle='rgba(230,240,255,.5)';ctx.beginPath();ctx.moveTo(x-7,y);ctx.quadraticCurveTo(x+Math.sin(p*12)*10,y+18,x,y+30);ctx.quadraticCurveTo(x+2,y+14,x+7,y);ctx.fill();ctx.restore()}
 else if(e.k==='feint'){ctx.save();ctx.translate(e.x,e.y-20);ctx.scale(1,.78);ctx.rotate(e.a);const al=(1-p)*(Math.sin(p*40)>0?.9:.4);ctx.setLineDash([6,5]);ctx.strokeStyle=`rgba(${e.c},${al})`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(-6,0,e.r*.85,-1.1,1.1);ctx.stroke();ctx.beginPath();ctx.arc(4,0,e.r*.7,1.1,-1.1,true);ctx.stroke();ctx.setLineDash([]);ctx.restore()}
 else if(e.k==='ult'){ctx.save();ctx.translate(e.x,e.y-26);ctx.globalCompositeOperation='lighter';const al=1-p,R=e.r*(.3+ease(p));ctx.rotate(p*1.5);ctx.fillStyle=`rgba(${e.c},${al*.22})`;for(let i=0;i<12;i++){ctx.rotate(TAU/12);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(R*1.25,-6);ctx.lineTo(R*1.25,6);ctx.closePath();ctx.fill()}
 ctx.strokeStyle=`rgba(255,240,190,${al})`;ctx.lineWidth=5*al+1;ctx.beginPath();ctx.ellipse(0,0,R,R*.6,0,0,TAU);ctx.stroke();ctx.restore()}}
}
function drawPalm(x,y,r,a){ctx.save();ctx.translate(x,y);ctx.scale(1,.62);ctx.globalAlpha=a;ctx.fillStyle='rgba(255,205,90,.55)';ctx.beginPath();ctx.ellipse(0,8,r*.42,r*.5,0,0,TAU);ctx.fill();
 for(let i=0;i<5;i++){const fa=-PI/2+(i-2)*.34+(i===0?-.35:0);ctx.save();ctx.rotate(fa+PI/2);ctx.beginPath();ctx.ellipse(0,-r*.62,r*.1,r*.26,0,0,TAU);ctx.fill();ctx.restore()}ctx.restore()}

/* ---------- render ---------- */
let vign=null,hurtV=null;
const visible91=[],view91={l:0,r:0,t:0,b:0};
function inView91(o){
 return leg90()||o.x<=view91.r&&o.x+(o.w||0)>=view91.l&&o.y<=view91.b&&o.y+(o.h||0)>=view91.t;
}
function order91(a,b){return (a.sy!==undefined&&a.k?a.sy:a.y)-(b.sy!==undefined&&b.k?b.sy:b.y)}
// Keep individual chunks at display scale. Scrolling never rebuilds an
// entire screen-sized mosaic, and adjacent chunks warm up one at a time.
let ground91=null,warming91=false;

function raster91(i,j,s){
 const src=chunk(i,j),step=CPX*s;
 let c=src;
 const w=Math.round((i+1)*step)-Math.round(i*step);
 const h=Math.round((j+1)*step)-Math.round(j*step);
 if(c.width!==w||c.height!==h){
  c=document.createElement('canvas');c.width=w;c.height=h;
  c.getContext('2d',{alpha:false}).drawImage(src,0,0,w,h);
  // Retain only the display raster, never two full sets of chunks.
  chunks.set(gk(i,j),c);
 }
 return c;
}
function warm91(deadline){
 warming91=false;
 const a=ground91;
 if(!a||leg90()||a.zone!==ZID||state!=='play'||deadline.timeRemaining()<3)return;
 for(let j=Math.max(0,a.y0);j<=a.y1&&j*CPX<WH;j++)
  for(let i=Math.max(0,a.x0);i<=a.x1&&i*CPX<WW;i++){
   if(chunks.has(gk(i,j)))continue;
   raster91(i,j,a.s);
   return;
  }
 a.ready=true;
}
function terrain91(x,y,s,W,H){
 const base=scale*dpr,step=base*CPX;
 const dx=Math.round(x*base),dy=Math.round(y*base);
 const a=ground91||(ground91={});
 const pad=base*160;
 const x0=Math.floor((dx-pad)/step),y0=Math.floor((dy-pad)/step);
 const x1=Math.floor((dx+W*base/s+pad)/step),y1=Math.floor((dy+H*base/s+pad)/step);
 if(a.x0!==x0||a.y0!==y0||a.x1!==x1||a.y1!==y1||a.s!==base||a.zone!==ZID){
  a.ready=false;a.x0=x0;a.x1=x1;a.y0=y0;a.y1=y1;
 }
 a.zone=ZID;a.s=base;
 a.left=Math.floor(dx/step);a.top=Math.floor(dy/step);
 a.right=Math.floor((dx+W*base/s)/step);a.bottom=Math.floor((dy+H*base/s)/step);
 ctx.setTransform(s/base,0,0,s/base,-dx*s/base,-dy*s/base);
 if(dx<0||dy<0||dx+W*base/s>=WW*base||dy+H*base/s>=WH*base){
  ctx.fillStyle='#a9a2bd';ctx.fillRect(dx,dy,W*base/s,H*base/s);
 }
 for(let j=Math.max(0,a.top);j<=a.bottom&&j*CPX<WH;j++)
  for(let i=Math.max(0,a.left);i<=a.right&&i*CPX<WW;i++)
   ctx.drawImage(raster91(i,j,base),Math.round(i*step),Math.round(j*step));
 ctx.resetTransform();
 if(!a.ready&&!warming91&&typeof requestIdleCallback==='function'&&(a.right-a.left+3)*(a.bottom-a.top+3)<=64){
  warming91=true;requestIdleCallback(warm91);
 }
}
// Each actor retains its own appearance. Reuse poses only between animation
// samples, never across a facing, attack, death or visibility change.
const pose91=new WeakMap();
let poseRefresh91=0;
function actor91(f){
 if(leg90()||f.isP&&(f.moving||f.med||f.parry||f.stealthT>0||f.kdT>0||f.stun>0||f.lg)||f.dead||f.lfPlay||f.boss||f.jz>1||f.dashT>0||f.mounted||f.isP&&RIDE6.on||f.atkT>0||f.castT>0||f.spinT>0||f.hitT>0)return drawFighter(f);
 let a=pose91.get(f);
 const interval=f.isP?4:f.warTeam?12:f.moving?5:8;
 const res=scale*dpr;
 const anchor=f.isP?92:54,top=f.isP?136:98;
 const w=Math.ceil(anchor*2*res),h=Math.ceil((top+32)*res);
 if(!a||a.res!==res){
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  a={canvas,res,g:canvas.getContext('2d'),frame:-100};pose91.set(f,a);
 }
 // Budget only periodic refreshes. Changes to gameplay state always win.
 const due=frame-a.frame>=interval;
 const urgent=frame-a.frame>=30||a.up!==(Math.sin(f.fa)<-.35)||a.moving!==f.moving||a.face!==f.face||a.visible!==f._vp||a.parry!==f.parry||a.team!==f.warTeam||a.sc!==f.sc||a.set!==f.set||a.med!==f.med;
 if(urgent||(due&&(!f.warTeam||f.isP||poseRefresh91<2))){
  if(f.warTeam&&!f.isP)poseRefresh91++;
  const dest=ctx;
  ctx=a.g;ctx.save();
  try{
   ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,h);ctx.scale(res,res);
   ctx.translate(anchor-f.x,top-f.y);
   drawFighter(f);
  }finally{ctx.restore();ctx=dest}
  a.frame=frame-(a.frame<0?((f.id||0)*7)%interval:0);
  a.up=Math.sin(f.fa)<-.35;a.moving=f.moving;a.face=f.face;a.visible=f._vp;a.parry=f.parry;a.team=f.warTeam;a.sc=f.sc;a.set=f.set;a.med=f.med;
 }
 const bob=0; // feet already animated in body space
 if(!zoomK&&!speedZoom91&&!shk){
  ctx.save();ctx.resetTransform();
  ctx.drawImage(a.canvas,Math.round((f.x-anchor-view91.l-120)*res),Math.round((f.y-top+bob-view91.t-120)*res));
  ctx.restore();
 }else ctx.drawImage(a.canvas,f.x-anchor,f.y-top+bob,w/res,h/res);
}

// Visibility is computed by the simulation. Avoid accumulating opaque
// occluder wedges or replaying an old screen-space mask over a moving camera.
function fogLayer91(x,y,w,h){
 if(leg90())return drawFog(x,y,w,h);
 if(!P||state==='title')return;
 const n=todNow.n;
 if(n<=.02)return;
 ctx.save();
 ctx.fillStyle='rgba(20,30,62,'+(.33*n)+')';
 ctx.fillRect(x,y,w,h);
 // A steady local glow, anchored to world coordinates even during camera shake.
 for(const l of LAMPS){
  if(!inView91(l)||!l.r)continue;
  const r=l.r*.65,cy=l.y-20;
  const g=ctx.createRadialGradient(l.x,cy,0,l.x,cy,r);
  g.addColorStop(0,'rgba(255,200,123,'+(.24*n)+')');
  g.addColorStop(1,'rgba(255,200,123,0)');
  ctx.fillStyle=g;ctx.fillRect(l.x-r,cy-r,2*r,2*r);
 }
 ctx.restore();
}
function warLabels91(){
 ctx.save();ctx.textAlign='center';ctx.font='bold 12px sans-serif';
 for(const f of visible91){
  if(f.k||f.dead||!f.warTeam||f._vp!==2)continue;
  const x=Math.round(f.x),y=Math.round(f.y-76-(f.jz||0));
  ctx.fillStyle='#253140';ctx.fillRect(x-17,y,34,5);
  ctx.fillStyle=f.warTeam==='blue'?'#66d7ff':'#ff837b';
  ctx.fillRect(x-16,y+1,Math.round(32*clamp(f.hp/f.mhp,0,1)),3);
  if(f===P||f===P.lastTg){
   ctx.fillStyle='#23313b';ctx.fillText(f.name,x,y-4);
  }
 }
 ctx.restore();
}

// Cache expensive town character paths at screen DPI. The sprites include
// sign text; refresh nearby conversations, facing and day/night changes.
const town91=new WeakMap();
function prop91(o){
 if(leg90()||shk||!P||!(o.k==='npc85'||o.k==='jh67npc'||o.k==='sign'||o.k==='lantern80'||o.k==='cauldron'||o.k==='dummy'&&!o.hitT&&!o.wob&&!o.parryBreakT)||o.role==='actExit')return drawObs(o);
 const s=scale*dpr,face=P.x>=o.x,sign=o.k==='sign'||o.k==='dummy';
 let a=town91.get(o);
 if(!a||a.s!==s){
  const canvas=document.createElement('canvas');
  canvas.width=Math.ceil((sign?280:256)*s);canvas.height=Math.ceil(168*s);
  a={canvas,g:canvas.getContext('2d'),s,frame:-100};
  town91.set(o,a);
 }
 const cx=a.canvas.width>>1,cy=Math.round(132*s);
 if(a.face!==face||a.phase!==todNow.k||a.text!==o.txt||(!sign&&frame-a.frame>=12)){
  const dest=ctx;ctx=a.g;ctx.save();
  try{
   ctx.resetTransform();ctx.clearRect(0,0,a.canvas.width,a.canvas.height);
   ctx.setTransform(s,0,0,s,cx-o.x*s,cy-o.y*s);drawObs(o);
  }finally{ctx.restore();ctx=dest}
  a.face=face;a.phase=todNow.k;a.text=o.txt;a.frame=frame-(a.frame<0?Math.floor(o.x+o.y)%12:0);
 }
 if(zoomK||speedZoom91)return ctx.drawImage(a.canvas,o.x-cx/s,o.y-cy/s,a.canvas.width/s,a.canvas.height/s);
 ctx.save();ctx.resetTransform();
 ctx.drawImage(a.canvas,Math.round((o.x-view91.l-120)*s)-cx,Math.round((o.y-view91.t-120)*s)-cy);
 ctx.restore();
}

function render(){
 frame++;
 const W=cv.width,H=cv.height,s=cameraScale91()*dpr;
 if(leg90()){ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#a9a2bd';ctx.fillRect(0,0,W,H)}
 const sx=shk>0?(Math.random()-.5)*shk*2:0,sy=shk>0?(Math.random()-.5)*shk*2:0;
 const vw=W/s,vh=H/s,x0=camX-vw/2,y0=camY-vh/2;
 if(!leg90())terrain91(x0-sx,y0-sy,s,W,H);
 ctx.setTransform(s,0,0,s,(-x0+sx)*s,(-y0+sy)*s);
 view91.l=x0-120;view91.r=x0+vw+120;view91.t=y0-120;view91.b=y0+vh+120;
 if(leg90()){
 const c0=Math.floor(x0/CPX),c1=Math.floor((x0+vw)/CPX),r0=Math.floor(y0/CPX),r1=Math.floor((y0+vh)/CPX);let vis=0;
 for(let cy=r0;cy<=r1;cy++)for(let cx=c0;cx<=c1;cx++){if(cx<0||cy<0||cx*CPX>=WW||cy*CPX>=WH)continue;vis++;ctx.drawImage(chunk(cx,cy),cx*CPX,cy*CPX,CPX+.6,CPX+.6)}
 chunkCap=Math.max(20,vis*2+4);
 }
 // water shimmer
 ctx.strokeStyle=leg90()?'rgba(220,242,255,.24)':'#e8fcff83';ctx.lineWidth=1.6;ctx.beginPath();
 for(let ty=Math.max(0,Math.floor(y0/TILE));ty<=Math.min(MH-1,Math.floor((y0+vh)/TILE));ty++)for(let tx=Math.max(0,Math.floor(x0/TILE));tx<=Math.min(MW-1,Math.floor((x0+vw)/TILE));tx++){
 if(map[ty*MW+tx]!==T.WATER)continue;const h=hash(tx*5,ty*9);if(h>.45)continue;const px=tx*TILE+10+h*20+Math.sin(gt*1.2+h*9)*6,py=ty*TILE+14+h*24;ctx.moveTo(px,py);ctx.quadraticCurveTo(px+7,py-3,px+14,py)}
 ctx.stroke();
 for(const h of herbs)if(h.on&&(leg90()?h.x>x0-30&&h.x<x0+vw+30&&h.y>y0-30&&h.y<y0+vh+30:inView91(h))&&ptVis(h.x,h.y))drawHerb(h);
 for(const d of drops){if(!inView91(d))continue;if(!ptVis(d.x,d.y))continue;const b=Math.sin(gt*4)*2;ctx.globalAlpha=d.life<3?(Math.sin(gt*12)>0?1:.4):1;ctx.fillStyle='rgba(255,210,90,.25)';ctx.beginPath();ctx.arc(d.x,d.y-10,14,0,TAU);ctx.fill();circ(d.x,d.y-10+b,6,'#f2c14e');circ(d.x-2,d.y-12+b,2,'#fff6c8');ctx.globalAlpha=1}
 for(const sl of slams){if(!inView91(sl))continue;const p=1-sl.t/sl.max;ctx.save();ctx.setLineDash([10,8]);ctx.lineDashOffset=-gt*60;ctx.strokeStyle=sl.ult?'rgba(255,210,90,.8)':'rgba(255,255,255,.35)';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(sl.x,sl.y,sl.r*1.08,sl.r*.67,0,0,TAU);ctx.stroke();if(p>.8){ctx.fillStyle='rgba(255,255,255,'+((p-.8)*1.4)+')';ctx.fill()}ctx.restore();
 if(VFX.on&&vfxSlam(sl))continue;
 if(sl.fx==='ice'){ctx.strokeStyle='rgba(190,240,255,.9)';ctx.lineWidth=2;ctx.fillStyle=`rgba(150,220,255,${.12+p*.25})`;ctx.beginPath();ctx.ellipse(sl.x,sl.y,sl.r,sl.r*.62,0,0,TAU);ctx.fill();ctx.stroke();ctx.save();ctx.translate(sl.x,sl.y);ctx.scale(1,.62);ctx.strokeStyle=`rgba(235,250,255,${.45+p*.5})`;ctx.lineWidth=3;for(let i=0;i<6;i++){const a=i/6*TAU+gt;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(a)*sl.r*p,Math.sin(a)*sl.r*p);ctx.stroke()}ctx.restore();continue}
 if(sl.fx!=='palm'&&sl.fx!=='palmv'){const C=PRGB[sl.fx]||PRGB.gold;ctx.strokeStyle='rgba('+C[1]+',.85)';ctx.lineWidth=2;ctx.fillStyle='rgba('+C[1]+','+(.1+p*.22)+')';ctx.beginPath();ctx.ellipse(sl.x,sl.y,sl.r,sl.r*.62,0,0,TAU);ctx.fill();ctx.stroke();ctx.beginPath();ctx.ellipse(sl.x,sl.y,sl.r*p,sl.r*p*.62,0,0,TAU);ctx.stroke();
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle='rgba('+C[0]+','+(.35+p*.6)+')';ctx.lineWidth=sl.fx==='sky'?4:3;
 for(let i=0;i<6;i++){const a=i/6*TAU+sl.x,rx=Math.cos(a)*sl.r*.52,ry=Math.sin(a)*sl.r*.32,h=(1-p)*150+10;ctx.beginPath();ctx.moveTo(sl.x+rx,sl.y+ry-h-34);ctx.lineTo(sl.x+rx,sl.y+ry-h);ctx.stroke();
  if(sl.fx==='sky'){ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(sl.x+rx-6,sl.y+ry-h-24);ctx.lineTo(sl.x+rx+6,sl.y+ry-h-24);ctx.stroke();ctx.lineWidth=4}}
 ctx.restore();continue}
 ctx.strokeStyle=sl.fx==='palmv'?'rgba(140,220,80,.8)':'rgba(255,120,60,.8)';ctx.lineWidth=2;ctx.fillStyle=sl.fx==='palmv'?`rgba(120,210,70,${.12+p*.2})`:`rgba(255,140,60,${.1+p*.2})`;ctx.beginPath();ctx.ellipse(sl.x,sl.y,sl.r,sl.r*.62,0,0,TAU);ctx.fill();ctx.stroke();ctx.beginPath();ctx.ellipse(sl.x,sl.y,sl.r*p,sl.r*p*.62,0,0,TAU);ctx.stroke();drawPalm(sl.x,sl.y-(1-p)*120,sl.r*1.1,.35+p*.5)}
 drawGroundFx();
 drawQip();
 drawIndicator();
 for(const g of ghosts)if(inView91(g))drawGhost(g);
 const list=visible91;list.length=0;const gx0=Math.floor((x0-(leg90()?80:120))/CELL),gx1=Math.floor((x0+vw+(leg90()?80:120))/CELL),gy0=Math.floor((y0-(leg90()?60:120))/CELL),gy1=Math.floor((y0+vh+170)/CELL);
 for(let cy=gy0;cy<=gy1;cy++)for(let cx=gx0;cx<=gx1;cx++){const a=grid.get(gk(cx,cy));if(!a)continue;for(const o of a)if(o.st!==frame){o.st=frame;if(inView91(o))list.push(o)}}
 for(const f of fighters)if(f._vp!==0&&(leg90()?f.x>x0-80&&f.x<x0+vw+80&&f.y>y0-40&&f.y<y0+vh+100:inView91(f)))list.push(f);
 list.sort(order91);poseRefresh91=0;
 for(const o of list){if(o.k)prop91(o);else actor91(o)}
 ctx.globalCompositeOperation='lighter';
 for(const p of projs){if(!inView91(p))continue;if(p.own!==P&&!ptVis(p.x,p.y))continue;VA69=leg6()?1:projAlpha69(p);if(VFX.on&&vfxProj(p))continue;ctx.save();ctx.globalAlpha=VA69;ctx.translate(p.x,p.y-18);ctx.scale(1,.8);ctx.rotate(p.a);{const pu=1+Math.sin(gt*22+p.x*.05)*.07;ctx.scale(pu,pu)}
 if(p.st==='needle'){ctx.strokeStyle='rgba(225,210,255,.95)';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(-18,0);ctx.lineTo(8,0);ctx.stroke();ctx.fillStyle='rgba(180,240,110,.9)';ctx.beginPath();ctx.arc(8,0,2.6,0,TAU);ctx.fill()}
 else if(p.st==='earth'){const g=radG('earth',0,38,'rgba(255,220,160,.9)','rgba(200,140,70,.55)','rgba(140,90,40,0)',.5);ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(-6,0,34,p.w,0,0,TAU);ctx.fill();ctx.fillStyle='rgba(120,80,40,.9)';for(let i=0;i<4;i++)ctx.fillRect(-20+i*9,(i%2?-1:1)*(6+i*2),6,5)}
 else if(p.st==='water'){const g=radG('water',6,40,'rgba(230,255,255,.95)','rgba(80,190,255,.6)','rgba(30,110,220,0)',.45);ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(-8,0,40,26,0,0,TAU);ctx.fill();
 ctx.strokeStyle='rgba(220,250,255,.85)';ctx.lineWidth=3;ctx.beginPath();for(let i=0;i<=10;i++){const x=-44+i*5,y=Math.sin(gt*18+i*.9)*7*(i/10);i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke();circ(12,-4,2.5,'#0b3050')}
 else if(PRGB[p.st]){const C=PRGB[p.st],R=Math.max(26,p.w*1.4),g=p.gr||(p.gr=radG(p.st+R,0,R,'rgba('+C[0]+',.95)','rgba('+C[1]+',.6)','rgba('+C[2]+',0)',.45));ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(-4,0,R*.75,R,0,0,TAU);ctx.fill();
 ctx.strokeStyle='rgba('+C[0]+',.95)';ctx.lineWidth=3.5;ctx.beginPath();if(p.st==='pink'||p.st==='wind'){ctx.rotate(gt*14);ctx.arc(0,0,R*.55,0,4.2)}else ctx.arc(-12,0,R*.8,-1,1);ctx.stroke()}
 else{const g=radG('wave',0,34,'rgba(220,255,255,.95)','rgba(110,220,255,.55)','rgba(60,160,255,0)',.4);ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,0,18,34,0,0,TAU);ctx.fill();
 ctx.strokeStyle='rgba(235,255,255,.95)';ctx.lineWidth=4;ctx.beginPath();ctx.arc(-14,0,28,-1.1,1.1);ctx.stroke()}
 ctx.restore()}
 VA69=1;
 for(const p of parts){if(!inView91(p))continue;if(!p.add)continue;ctx.globalAlpha=Math.max(0,p.life/p.max);ctx.fillStyle=p.c;ctx.fillRect(p.x-p.s/2,p.y-p.s/2,p.s,p.s)}
 ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
 for(const p of parts){if(!inView91(p))continue;if(p.add)continue;ctx.globalAlpha=Math.min(1,p.life/p.max*2);ctx.fillStyle=p.c;if(p.leaf){ctx.beginPath();ctx.ellipse(p.x+Math.sin(gt*2+p.x)*8,p.y,p.s*1.4,p.s*.7,gt+p.x,0,TAU);ctx.fill()}else ctx.fillRect(p.x-p.s/2,p.y-p.s/2,p.s,p.s)}
 ctx.globalAlpha=1;
 drawFx();
 fogLayer91(leg90()?x0:x0-sx,leg90()?y0:y0-sy,vw,vh);
 if(!leg90()&&P&&P.warTeam)warLabels91();else drawLabels(x0,y0,vw,vh);
 if(P&&!P.dead&&(P.parry||P.parryBreakT>0||P.parryE<P.mParryE-.5)){const hy=P.y-76-P.jz;ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(P.x-22,hy,44,4);ctx.fillStyle=P.parryBreakT>0?'#ff9a3a':'#9fdcff';ctx.fillRect(P.x-22,hy,44*Math.max(0,P.parryE/P.mParryE),4)}
 for(const t of texts){if(!inView91(t))continue;const age=1-t.life/t.max,pop=age<.08?.55+age/.08*.7:age<.2?1.25-(age-.08)/.12*.25:1;ctx.globalAlpha=Math.min(1,t.life/t.max*2);ctx.font=`600 ${Math.round(t.sz*pop)}px Kanit,sans-serif`;ctx.lineWidth=3.5;ctx.strokeStyle='rgba(60,40,60,.75)';ctx.strokeText(t.s,t.x,t.y);ctx.fillStyle=t.c;ctx.fillText(t.s,t.x,t.y)}
 ctx.globalAlpha=1;
 if(leg90()){ctx.fillStyle='rgba(90,80,140,.07)';for(const c of clouds){if(!inView91(c)||c.x+c.rx<x0||c.x-c.rx>x0+vw||c.y+c.ry<y0||c.y-c.ry>y0+vh)continue;ctx.beginPath();ctx.ellipse(c.x,c.y,c.rx,c.ry,0,0,TAU);ctx.ellipse(c.x+c.rx*.5,c.y+c.ry*.3,c.rx*.6,c.ry*.6,0,0,TAU);ctx.fill()}}
 ctx.setTransform(1,0,0,1,0,0);
 if(vign&&leg90()){ctx.fillStyle=vign;ctx.fillRect(0,0,W,H)}
 if(P&&!P.dead&&state==='play'&&hurtV){const h=Math.max(hurtA,P.hp<P.mhp*.3?.2+Math.sin(gt*6)*.1:0);if(h>.01){ctx.globalAlpha=Math.min(1,h);ctx.fillStyle=hurtV;ctx.fillRect(0,0,W,H);ctx.globalAlpha=1}}
 if(flashA>0){ctx.fillStyle=`rgba(${flashC},${flashA})`;ctx.fillRect(0,0,W,H)}
 if(frame%(leg90()?3:5)===0)drawMM();
}
/* fog overlay per zone theme */
{const _df=drawFog;drawFog=function(x0,y0,vw,vh){_df(x0,y0,vw,vh);if(ZAMB){ctx.save();ctx.fillStyle=ZAMB;ctx.fillRect(x0,y0,vw,vh);ctx.restore()}}}
/* sprites: gates, signs, pavilions, themed lamps, city flag */
function drawGate(o){const x=o.x,y=o.y,t=ZONES[o.to]||Z,c=t.sect?SCHC[t.sect]:t.t==='peak'?(t.fac==='evil'?'#9a6ad6':'#7fd6ff'):'#f3b04b',p=.5+Math.sin(gt*3+x*.01)*.5;
 shadow(x,y+4,42,10);
 ctx.save();ctx.globalAlpha=.55+.3*p;const gr=ctx.createRadialGradient(x,y-30,4,x,y-30,38);gr.addColorStop(0,'rgba(255,255,255,.95)');gr.addColorStop(1,hexA(c,0));ctx.fillStyle=gr;ctx.beginPath();ctx.ellipse(x,y-30,27,36,0,0,TAU);ctx.fill();
 ctx.strokeStyle=c;ctx.lineWidth=3;for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(x,y-30,9+i*7,13+i*8,0,gt*2+i*2,gt*2+i*2+3.6);ctx.stroke()}ctx.restore();
 for(const s of [-1,1]){ctx.fillStyle='#c0604a';rrect(ctx,x+s*31-5,y-72,10,74,3);ctx.fill();olp()}
 ctx.fillStyle='#e07a5c';rrect(ctx,x-44,y-82,88,11,4);ctx.fill();olp();ctx.fillStyle=c;rrect(ctx,x-36,y-70,72,6,3);ctx.fill();
 pill(x,y-98,'➜ '+t.n,'#4b3a3f')}
function drawSign(o){const x=o.x,y=o.y;shadow(x,y+2,14,4);ctx.fillStyle='#9b6b4c';rrect(ctx,x-3,y-30,6,32,2);ctx.fill();olp();ctx.fillStyle='#e9cfa6';rrect(ctx,x-15,y-44,30,18,4);ctx.fill();olp();ctx.fillStyle=o.col||'#c0604a';ctx.fillRect(x-11,y-38,22,3);ctx.fillRect(x-11,y-32,16,3);
 if(P&&Math.hypot(P.x-x,P.y-y)<260)pill(x,y-58,o.txt,'#4b3a3f')}
function drawPav(o){const w=Math.round(o.w),h=Math.round(o.h),col=o.col||'#c0604a';putSpr('pav'+w+'_'+h+col,o.x,o.y,w+44,h+116,22,104,()=>{
 shadow(w/2,h+4,w*.55,12);ctx.fillStyle='#efe4d2';rrect(ctx,0,h-24,w,24,4);ctx.fill();olp();
 ctx.fillStyle='#c0604a';for(const px of [8,w*.36,w*.64,w-15]){rrect(ctx,px,-8,7,h-14,2);ctx.fill();olp()}
 ctx.fillStyle='#55617d';ctx.beginPath();ctx.moveTo(-16,-4);ctx.quadraticCurveTo(w/2,-64,w+16,-4);ctx.lineTo(w+6,6);ctx.lineTo(-6,6);ctx.closePath();ctx.fill();olp();
 ctx.fillStyle=col;ctx.fillRect(-4,0,w+8,6);circ(w/2,-34,5,'#ffe08a')})}
function drawLampP(o){const x=o.x,y=o.y,k=o.lk||'stone',fl=.85+Math.sin(gt*8+x*.1)*.15;shadow(x,y+2,10,4);
 if(k==='torch'){ctx.fillStyle='#8a5a3c';rrect(ctx,x-3,y-34,6,36,2);ctx.fill();olp();ctx.fillStyle='#5d3b2a';rrect(ctx,x-7,y-40,14,8,3);ctx.fill();
  ctx.save();ctx.globalCompositeOperation='lighter';circ(x,y-48,9*fl,'rgba(255,150,60,.55)');circ(x,y-50,5*fl,'rgba(255,230,140,.9)');ctx.restore()}
 else if(k==='spirit'){ctx.fillStyle='#4a3f5c';rrect(ctx,x-3,y-30,6,32,2);ctx.fill();olp('#2c2440');
  const fy=y-50+Math.sin(gt*2.6+x)*4;ctx.save();ctx.globalCompositeOperation='lighter';circ(x,fy,11*fl,'rgba(150,90,255,.4)');circ(x,fy,6*fl,'rgba(140,255,200,.85)');ctx.restore()}
 else{ctx.fillStyle='#d8d2c8';rrect(ctx,x-7,y-14,14,16,3);ctx.fill();olp();ctx.fillStyle='#ebe5da';rrect(ctx,x-9,y-32,18,18,4);ctx.fill();olp();ctx.fillStyle='rgba(255,214,140,'+(.6+.35*todNow.n*fl)+')';ctx.fillRect(x-5,y-28,10,9);ctx.fillStyle='#bdb5a8';rrect(ctx,x-11,y-38,22,7,3);ctx.fill();olp()}}
function drawFlag(o){const x=o.x,y=o.y,own=o.own||null,c=own?SCHC[own]:'#ffffff';
 ctx.save();ctx.setLineDash([10,8]);ctx.strokeStyle=hexA(own?c:'#c9a46a',.7);ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(x,y+10,o.r,o.r*.62,0,0,TAU);ctx.stroke();ctx.restore();
 shadow(x,y+2,12,4);ctx.fillStyle='#8a5a3c';rrect(ctx,x-3,y-92,6,94,2);ctx.fill();olp();
 const wv=Math.sin(gt*4)*5;ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x+3,y-90);ctx.quadraticCurveTo(x+24,y-96+wv,x+46,y-88);ctx.lineTo(x+46,y-62);ctx.quadraticCurveTo(x+24,y-70+wv,x+3,y-64);ctx.closePath();ctx.fill();olp();
 if(own){ctx.fillStyle='#fff';ctx.font='700 12px Kanit,sans-serif';ctx.textAlign='center';ctx.fillText(SCH[own].sh.slice(0,2),x+24,y-72)}}
/* minimap: gates and coloured dots */
function mmGates(k){for(const g of GATES){mmc.fillStyle='#b48cff';mmc.strokeStyle='#fff';mmc.lineWidth=1.5;mmc.beginPath();mmc.moveTo(g.x*k,g.y*k-6);mmc.lineTo(g.x*k+5,g.y*k);mmc.lineTo(g.x*k,g.y*k+6);mmc.lineTo(g.x*k-5,g.y*k);mmc.closePath();mmc.fill();mmc.stroke()}}
const dotCol=f=>f.isP?'#ffd65a':isAlly(P,f)?'#5fd38a':(f.npc&&!hostile(f,P))?'#ffffff':'#ff4a3a';
/* drawing: big master + gold aura, altar, flag progress */
{const _df=drawFighter;drawFighter=function(f){const gold=!f.dead&&(f.rank==='master'||ancSkOf(f)||ancNgOf(f));
 if(gold){const p=.5+Math.sin(gt*3+(f.id|0))*.5,R=(f.scl||1)*26;ctx.save();ctx.globalCompositeOperation='lighter';const gr=ctx.createRadialGradient(f.x,f.y-18,4,f.x,f.y-18,R*1.6);gr.addColorStop(0,'rgba(255,214,90,'+(.28+.18*p)+')');gr.addColorStop(1,'rgba(255,214,90,0)');ctx.fillStyle=gr;ctx.beginPath();ctx.ellipse(f.x,f.y-18,R*1.4,R*1.6,0,0,TAU);ctx.fill();
  ctx.strokeStyle='rgba(255,214,90,'+(.55+.3*p)+')';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(f.x,f.y+2,R*.95+p*3,R*.36+p,0,0,TAU);ctx.stroke();ctx.restore()}
 if(f.scl&&f.scl!==1){ctx.save();ctx.translate(f.x,f.y);ctx.scale(f.scl,f.scl);ctx.translate(-f.x,-f.y);_df(f);ctx.restore()}else _df(f)}}
function drawAltar(o){const x=o.x,y=o.y,rd=altarReady(o.sect),p=.5+Math.sin(gt*3)*.5;shadow(x,y+3,18,6);
 ctx.fillStyle='#b9a68c';rrect(ctx,x-16,y-18,32,20,4);ctx.fill();olp();ctx.fillStyle='#d8c7a8';rrect(ctx,x-20,y-24,40,8,3);ctx.fill();olp();
 ctx.fillStyle=rd?'#f4e2b0':'#9a958c';rrect(ctx,x-11,y-38,22,14,3);ctx.fill();olp();ctx.fillStyle=SCHC[o.sect]||'#c0604a';ctx.fillRect(x-11,y-33,22,3);
 if(rd){ctx.save();ctx.globalCompositeOperation='lighter';circ(x,y-34,14+p*4,'rgba(255,214,90,'+(.18+.14*p)+')');ctx.restore()}
 if(SPY.t>0&&Z.sect===o.sect){ctx.strokeStyle='#ffd35a';ctx.lineWidth=4;ctx.beginPath();ctx.arc(x,y-34,24,-PI/2,-PI/2+SPY.t/3*TAU);ctx.stroke()}
 if(P&&Z.sect!==P.sc&&Math.hypot(P.x-x,P.y-y)<220)pill(x,y-60,rd?'แท่นคัมภีร์ · สืบข่าวยามค่ำ':'แท่นคัมภีร์ · รอ '+Math.ceil(ALT[o.sect]-gt)+' วิ','#4b3a3f')}
{const _fl=drawFlag;drawFlag=function(o){_fl(o);if(CAP.sk&&CAP.t>0){ctx.save();ctx.strokeStyle=SCHC[CAP.sk];ctx.lineWidth=6;ctx.beginPath();ctx.ellipse(o.x,o.y+10,o.r*.5,o.r*.31,0,-PI/2,-PI/2+CAP.t/8*TAU);ctx.stroke();ctx.restore();pill(o.x,o.y-112,'ปักธง '+SCH[CAP.sk].sh+' '+Math.floor(CAP.t)+'/8','#4b3a3f')}}}

/* ===== [Claude 7.6] pastel chibi: meditation pose per school + fallen weapon on death, longer corpse.
   Only where the pastel chibi draws the fighter (the 2B rig v4.1 draws its own sit/death poses).
   Off under ST_LEGACY: every number below then gives back the 7.5 value. ===== */
function lg76(){return typeof ST_LEGACY!=='undefined'&&!!ST_LEGACY}
function rig76(f){try{return typeof RIG2B==='object'&&!!RIG2B&&RIG2B.getMode()==='2B'&&!(typeof SPRON54==='object'&&SPRON54&&SPRON54.ch===false)&&!!RIG2B.bodyKey(f)}catch(e){return false}}
function pastel76(f){return !lg76()&&!rig76(f)}
/* [Claude 7.7] 06h (Gemini) draws this fighter's sit extras, rings and fallen weapon */
function h77(f){try{return pastel76(f)&&typeof PASTEL76==='object'&&!!PASTEL76&&PASTEL76.isOn()}catch(e){return false}}
function boss76(f){return !!f&&!f.isP&&!!(f.wb||f.dgBoss||f.lfBoss||f.twBoss)}
/* corpse: [start fading, gone]; 7.5 was 2.5 / 4.0 for everyone */
function deadFade76(f){if(lg76())return [2.5,4.0];return boss76(f)?[5.0,6.8]:[3.5,5.0]}
function deadKeep76(f){return lg76()?2.4:deadFade76(f)[1]}
const MS76={cloud:'floatLap',iron:'plant',fire:'plant',moon:'kneel',jade:'lap',wind:'lap',phoenix:'fan',venom:'orb'};
const MF76={floatLap:1,floatBack:1,fan:1};
/* weapon length along +x in wepShape76 (hilt end, tip end) */
const WL76={sword:[-10,41],sabre:[-6,39],spear:[-22,60],staff:[-33,47],dagger:[-5,20],fan:[-6,26],fist:[-6,10],claw:[-5,21],needle:[-10,41]};
function medStyle76(f){let lf=null;try{lf=typeof lfOf==='function'?lfOf(f):null}catch(e){}
 if(lf==='human')return 'floatLap';if(lf)return 'lap';
 if(f.legend==='orthodox')return 'floatBack';if(f.legend==='evil')return 'plant';if(f.legend==='supreme')return 'lap';
 if(boss76(f))return 'plant';
 return MS76[f.sc]||'lap'}
function medCol76(f){if(f.legend==='orthodox')return '255,233,168';if(f.legend==='evil')return '225,55,90';if(f.legend==='supreme')return '180,188,255';
 let lf=null;try{lf=typeof lfOf==='function'?lfOf(f):null}catch(e){}if(lf==='human')return '185,215,255';
 if(boss76(f))return '255,150,70';return sc(f).rgb}
/* drawFighter's sit lift: float styles hover, grounded styles sit on the ground (7.5 / 2B: same hover for all) */
function medLift76(f){const old=-3-Math.sin(gt*2+f.id)*2;if(!pastel76(f)||h77(f))return old;/* [Claude 7.7] 06h cancels the lift for grounded styles itself */return MF76[medStyle76(f)]?-6-Math.sin(gt*1.6+f.id)*2.6:0}
/* coloured qi rings under a sitting pastel fighter; returns false to keep the 7.5 cyan rings */
function medRing76(f){if(!pastel76(f))return false;if(h77(f))return true;/* [Claude 7.7] 06h draws the ground aura */const C=medCol76(f),p=.5+Math.sin(gt*2.4+f.id)*.5,fl=!!MF76[medStyle76(f)];
 ctx.save();ctx.fillStyle='rgba('+C+','+(.07+p*.05)+')';ctx.beginPath();ctx.ellipse(0,0,30+p*4,11.5+p*1.5,0,0,TAU);ctx.fill();
 ctx.strokeStyle='rgba('+C+','+(.45+p*.3)+')';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,0,26+p*4,10+p*2,0,0,TAU);ctx.stroke();
 ctx.strokeStyle='rgba('+C+',.28)';ctx.setLineDash([6,5]);ctx.lineDashOffset=-gt*14;ctx.beginPath();ctx.ellipse(0,0,35+p*5,13.5+p*2,0,0,TAU);ctx.stroke();ctx.setLineDash([]);
 if(fl){ctx.globalCompositeOperation='lighter';ctx.fillStyle='rgba('+C+',.16)';ctx.beginPath();ctx.ellipse(0,0,16,5.5,0,0,TAU);ctx.fill()}
 ctx.restore();return true}
function medPartCol76(f){return pastel76(f)?medCol76(f):sc(f).rgb}
function wepAt76(f,x,y,rot,s,flip,act){const W=f.wep||'sword',L=WL76[W]||WL76.sword,cen=(L[0]+L[1])/2;
 ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(s*(flip||1),s);ctx.translate(-cen,0);ctx.lineJoin='round';ctx.lineCap='round';wepShape76(f,W,vfxOf(f),!!act);ctx.restore()}
function glow76(x,y,r,C,a){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=a;ctx.fillStyle='rgba('+C+',.55)';ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();ctx.globalAlpha*=.6;ctx.beginPath();ctx.arc(x,y,r*.55,0,TAU);ctx.fill();ctx.restore()}
/* behind the body (inside drawBody's frame) */
function medBack76(f,fx){if(!pastel76(f)||h77(f))return;/* [Claude 7.7] */const st=medStyle76(f),W=f.wep||'sword',C=medCol76(f);
 if(st==='floatBack'&&W!=='fist'&&W!=='claw'){const b=Math.sin(gt*1.3+f.id)*1.6;glow76(-fx*13,-34+b,10,C,.5);wepAt76(f,-fx*13,-34+b,-PI/2+fx*.12,.92,1,false)}}
/* in front of the body (inside drawBody's frame, after the head) */
function medFront76(f,fx){if(!pastel76(f)||h77(f))return;/* [Claude 7.7] */const st=medStyle76(f),W=f.wep||'sword',C=medCol76(f),L=fighterLook76(f),bare=W==='fist'||W==='claw';
 if(st==='floatLap'){if(bare){glow76(fx*1,-14,5,C,.7);return}const b=Math.sin(gt*1.5+f.id)*1.5;glow76(0,-8+b,8,C,.35);wepAt76(f,0,-8+b,Math.sin(gt*.8+f.id)*.08,.74,fx,false)}
 else if(st==='lap'){if(bare)return;wepAt76(f,0,-7,fx*.05,.72,fx,false)}
 else if(st==='plant'){if(bare)return;const Lw=WL76[W]||WL76.sword,s=.8,len=(Lw[1]-Lw[0])*s;wepAt76(f,fx*21,1-len/2,PI/2,s,1,false);ctx.save();ctx.fillStyle='rgba(60,45,30,.35)';ctx.beginPath();ctx.ellipse(fx*21,1.5,5,1.8,0,0,TAU);ctx.fill();ctx.restore()}
 else if(st==='kneel'){ctx.save();ctx.strokeStyle=OL;ctx.lineWidth=1.5;ctx.fillStyle=L.robe;ctx.beginPath();ctx.ellipse(fx*7.5,-11,5.2,6.8,fx*-.25,0,TAU);ctx.fill();ctx.stroke();ctx.fillStyle=L.boot;ctx.beginPath();ctx.ellipse(fx*9.5,-3.2,4,2.8,0,0,TAU);ctx.fill();ctx.stroke();ctx.restore();
  if(!bare)wepAt76(f,-fx*3,-7.5,fx*-.22,.62,fx,false)}
 else if(st==='fan'){if(W!=='fan'&&bare)return;if(W==='fan')wepAt76(f,fx*2,-13,-PI/2+fx*.22,.6,1,true);else wepAt76(f,0,-8,fx*.05,.7,fx,false)}
 else if(st==='orb'){const p=.5+Math.sin(gt*3.2+f.id)*.5;glow76(fx*1,-13,9+p*2.5,'90,255,150',.55+p*.25);ctx.save();ctx.fillStyle='#7dffb0';ctx.strokeStyle='rgba(30,90,60,.8)';ctx.lineWidth=1;ctx.beginPath();ctx.arc(fx*1,-13,4.3,0,TAU);ctx.fill();ctx.stroke();ctx.fillStyle='rgba(255,255,255,.85)';ctx.beginPath();ctx.arc(fx*1-1.4,-14.4,1.3,0,TAU);ctx.fill();ctx.restore()}}
function fighterLook76(f){try{return lookOf(f)}catch(e){return {robe:'#ddd',boot:'#555'}}}
/* death: the held weapon leaves the hand and lands flat on the ground beside the body */
function dropWep76(f){return !!f&&f.dead&&!lg76()&&(f.deadT||0)>.18}
function dropWepDraw76(f,t,dd){const W=f.wep;if(!W||W==='fist'||W==='claw')return false;const k=clamp((t-.18)/.32,0,1);if(k<=0)return false;
 const hop=-26*(1-k)*(1-k)-Math.abs(Math.sin(k*PI*2))*3*(1-k),s=CS35*.84,Lw=WL76[W]||WL76.sword,cen=(Lw[0]+Lw[1])/2;
 ctx.save();ctx.fillStyle='rgba(0,0,0,.16)';ctx.beginPath();ctx.ellipse(dd*20,10,(Lw[1]-Lw[0])*s*.45,3,0,0,TAU);ctx.fill();
 ctx.translate(dd*20,9+hop);ctx.rotate(dd*.08*(1-k));ctx.scale(s*(dd>0?-1:1),s*.62);ctx.translate(-cen,0);ctx.lineJoin='round';ctx.lineCap='round';wepShape76(f,W,vfxOf(f),false);ctx.restore();return true}
