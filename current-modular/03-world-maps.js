/* ยุทธภพพเนจร v6 (v3-modular) · 03-world-maps.js
   13 แมพ, ตัวสร้างแมพ, ชนสิ่งกีดขวาง, ประตู/วาร์ป, กลางวัน-กลางคืน, มองเห็น/LoS, ต้นไม้หินทำลายได้
   ไฟล์ทั้งหมดโหลดด้วย <script src> ตามลำดับใน index.html และใช้ตัวแปรร่วมกัน (classic script, ไม่ใช่ ES module)
   ดูว่าฟังก์ชันไหนอยู่ไฟล์ไหนได้ใน FILE_MAP.md */


/* ---------- 3.1 world: 13 zones, loaded one at a time (8 sects 80x80, 3 trade cities 64x64, 2 secret peaks 72x72) ---------- */
const MAX_MAP_DIM=160;
const map=new Uint8Array(MAX_MAP_DIM*MAX_MAP_DIM);
const queue91=new Int32Array(4*map.length);
const roads91=new Uint8Array(map.length);
const oldSizes91=new WeakMap();
let district91=[],stones91=[],flags91=[],pin91=null,panel91=null,marker91=null;

function size91(z,n){
 if(!oldSizes91.has(z))oldSizes91.set(z,{sz:z.sz,w:z.w,h:z.h});
 const old=oldSizes91.get(z);
 for(const k of ['sz','w','h']){
  if(!leg90())z[k]=n;
  else if(old[k]===undefined)delete z[k];
  else z[k]=old[k];
 }
}
function sizes91(){
 for(const [id,z] of Object.entries(ZONES)){
  if(z.t==='sect'||id==='city_center')size91(z,128);
  else if(z.t==='city'||z.t==='peak')size91(z,112);
 }
}
function roadSpeedMul91(f){
 if(leg90()||!f||!district91.length)return 1;
 const x=Math.floor(f.x/TILE),y=Math.floor(f.y/TILE);
 if(x<0||y<0||x>=MW||y>=MH||!(roads91[y*MW+x]===5||tAt(x,y)===T.BRIDGE))return 1;
 return f.mounted||(f.isP&&typeof RIDE6==='object'&&RIDE6?.on)?1.18:1.08;
}
if(typeof window!=='undefined')window.roadSpeedMul91=roadSpeedMul91;

// Mark solid tiles at half-tile resolution. A 14px body at a sample centre
// overlaps the four adjacent edges, but not a diagonal tile (sqrt(288)>14).
function reach91(){
 const n=RW,g=new Uint8Array(n*n),q=queue91;
 for(let i=0;i<MW*MH;i++)if(map[i]===T.WATER||map[i]===T.ROCK){
  const a=2*((i/MW|0)*n+i%MW);
  g[a]=g[a+1]=g[a+n]=g[a+n+1]=2;
  g[a-1]=g[a+2]=g[a+n-1]=g[a+n+2]=2;
  g[a-n]=g[a-n+1]=g[a+2*n]=g[a+2*n+1]=2;
 }
 for(const o of obs){
  if(o.nc||o.broken)continue;
  const r=o.w?14:o.r+14;
  for(let y=Math.floor((o.y-r)/RS);y<=(o.y+(o.h||0)+r)/RS;y++)
   for(let x=Math.floor((o.x-r)/RS);x<=(o.x+(o.w||0)+r)/RS;x++){
    const px=x*RS+12,py=y*RS+12;
    const dx=px-(o.w?clamp(px,o.x,o.x+o.w):o.x),dy=py-(o.w?clamp(py,o.y,o.y+o.h):o.y);
    if(dx*dx+dy*dy<r*r)g[y*n+x]=2;
   }
 }
 let end=1;
 q[0]=(SP.y/RS|0)*n+(SP.x/RS|0);
 g[q[0]]=1;
 for(let j=0;j<end;j++){
  const a=q[j];
  if(!g[a-1])g[q[end++]=a-1]=1;
  if(!g[a+1])g[q[end++]=a+1]=1;
  if(!g[a-n])g[q[end++]=a-n]=1;
  if(!g[a+n])g[q[end++]=a+n]=1;
 }
 for(let j=0;j<g.length;j++)if(g[j]===2)g[j]=0;
 reachG=g;
}

function mega91(z){
 const s=MW,c=s/2,city=z.t==='city',sect=z.t==='sect',war=z.warZone||z.gwarZone;
 const px=x=>(x+.5)*TILE;
 const point=(x,y,n)=>({x:px(x),y:px(y),n});
 const rect=(x,y,w,h,t)=>fillR({x,y,w,h},t);
 const sign=(x,y,txt)=>addObs({k:'sign',nc:1,x:px(x),y:px(y),r:8,txt,col:'#ffe6ac'});
 const house=(x,y,n)=>{
  rect(x-1,y-1,7,6,T.FLOOR);
  addObs({k:'house',x:x*TILE,y:y*TILE,w:5*TILE,h:2*TILE,c:z.seed%6});
  sign(x+2,y+3,n);
 };
 // Axis-aligned segments. Mark shoulders before placing any foliage.
 function lane(x,y,u,v,w=5){
  const half=w>>1;
  const a=Math.min(x,u)-half,b=Math.min(y,v)-half;
  const m=Math.max(x,u)+half+1,h=Math.max(y,v)+half+1;
  for(let j=Math.max(2,b-1);j<Math.min(s-2,h+1);j++)
   for(let i=Math.max(2,a-1);i<Math.min(s-2,m+1);i++){
    const k=j*s+i;
    if(i<a||i>=m||j<b||j>=h){
     if(!roads91[k])roads91[k]=1;
     if(map[k]===T.ROCK)map[k]=T.GRASS;
    }else{
     roads91[k]=Math.max(w,roads91[k]);
     map[k]=map[k]===T.WATER||map[k]===T.BRIDGE?T.BRIDGE:T.PATH;
    }
   }
 }
 riverX=()=>-99;
 map.fill(T.GRASS);
 rect(0,0,s,2,T.ROCK);rect(0,s-2,s,2,T.ROCK);
 rect(0,0,2,s,T.ROCK);rect(s-2,0,2,s,T.ROCK);
 SECT={x:c-12,y:c-10,w:24,h:20};
 SX=SECT.x*TILE;SY=SECT.y*TILE;SW=24*TILE;SH=20*TILE;
 SP.x=px(c);SP.y=px(c+1);
 if(war){
  for(const x of [34,72])rect(x,2,6,s-4,T.WATER);
  for(const x of [18,56,94])lane(x,12,x,100);
  for(const y of [28,56,84]){
   lane(12,y,103,y);
   flags91.push({x:c*TILE,y:y*TILE,n:['ธงเหนือ','ธงกลาง','ธงใต้'][flags91.length]});
   rect(c-6,y-5,12,10,T.FLOOR);
  }
  for(const y of [12,100])lane(18,y,94,y);
  for(const p of flags91)sign(c-5,p.y/TILE-4,p.n);
  for(const x of [18,94]){
   rect(x-9,c-9,18,18,T.FLOOR);
   for(const dx of [-9,9])for(const dy of [-9,5])
    addObs({k:'wall',x:(x+dx)*TILE,y:(c+dy)*TILE,w:12,h:4*TILE});
  }
  district91=[point(18,56,'ค่ายตะวันตก'),...flags91,point(94,56,'ค่ายตะวันออก')];
  stones91=[point(18,28,'ตะวันตกเหนือ'),point(94,28,'ตะวันออกเหนือ'),point(18,84,'ตะวันตกใต้'),point(94,84,'ตะวันออกใต้')];
 }else{
  // Contours and streams vary by seed, while the main axis stays clear.
  const ridgeY=Array.from({length:s},(_,x)=>c+18*Math.sin((x-c)*.045+z.seed));
  for(let y=2;y<s-2;y++){
   const bank=c+(city?29:24)+Math.round(2*Math.sin(y*.09+z.seed));
   for(let x=2;x<s-2;x++){
    if(Math.abs(x-c)>34&&Math.abs(y-ridgeY[x])<4)map[y*s+x]=T.ROCK;
    else if(city?x>=bank&&x<bank+5:y>=bank&&y<bank+5)map[y*s+x]=T.WATER;
    else if(y<25||hash(x>>3,y>>3)<.25)map[y*s+x]=T.FOREST;
   }
  }
  rect(c-19,c-18,38,36,T.FLOOR);
  lane(c,4,c,s-4);lane(4,c,s-4,c);
  for(const g of GATES){
   const side=g.side==='W'||g.side==='E';
   const edge=g.side==='W'||g.side==='N'?10:s-10;
   if(side){lane(g.tx,g.ty,edge,g.ty);lane(edge,g.ty,edge,c)}
   else{lane(g.tx,g.ty,g.tx,edge);lane(g.tx,edge,c,edge)}
  }
  if(city){
   if(typeof WORLD85!=='undefined'&&WORLD85?.anchors){
    WORLD85.anchors[ZID]={
     inn:point(c-14,c-10),smith:point(c+12,c-10),bm:point(c-11,c+10),
     teller:point(c-5,c+4),envoy:point(c+5,c-4),twgate:point(c+7,c+11),
     lfgate:point(c,c-12),dgate:point(c+13,c+5)
    };
   }
   VIL={x:c-18,y:c-16,w:36,h:32};
   const d=26;
   for(const a of [c-d,c+d]){
    for(const b of [c-d,c+5]){
     addObs({k:'wall',x:a*TILE,y:b*TILE,w:24,h:(d-5)*TILE});
     addObs({k:'wall',x:b*TILE,y:a*TILE,w:(d-5)*TILE,h:24});
    }
    const outside=a<c?a-10:a+10;
    house(outside,c+7,'คอกม้า');house(c+7,outside,'คอกม้า');
    for(const u of [c-5,c+5]){
     sign(a,u,'ประตูเมือง');sign(u,a,'ประตูเมือง');
    }
   }
   house(c-16,c-13,'โรงเตี๊ยม');house(c+10,c-13,'โรงหลอม');
   for(const x of [c-14,c+10])for(const y of [c-7,c+7])
    addObs({k:'stall',x:x*TILE,y:y*TILE,w:3*TILE,h:TILE,v:(x+y)%4});
   addObs({k:'flag',nc:1,x:px(c),y:px(c),r:96,col:'#fff'});
   district91=[point(c,c,'ตลาดกลาง'),point(c,15,'ชานเมืองเหนือ'),point(s-15,c,'ท่าตะวันออก'),point(c,s-15,'ชานเมืองใต้'),point(15,c,'ด่านตะวันตก')];
   stones91=district91.slice(1);
   for(const y of [c-19,c+19])lane(c-19,y,c+19,y,3);
   for(const x of [c-19,c+19])lane(x,c-19,x,c+19,3);
  }else{
   district91=[point(c,s-15,'ตีนเขา'),point(c,c+26,'สะพานศิลา'),point(c,c,sect?'ลานประลอง':'ลานยอดเขา'),point(c,34,sect?'หอคัมภีร์':'ผาชมเมฆ'),point(c,15,'หุบเขาฝึกตน')];
   stones91=district91.filter((_,i)=>i!==1);
   for(const y of [15,34,s-15])lane(c-32,y,c+32,y,3);
   if(sect){
    house(c+9,s-20,'คอกพักสัตว์ขี่');
    for(const x of [c-5,c+5])addObs({k:'lampP',lk:'stone',x:px(x),y:px(s-15),r:8});
    sign(c-5,s-14,'ซุ้มประตู '+z.n);
    house(c-16,28,'หอคัมภีร์');house(c+10,28,'โรงหลอม');
    addObs({k:'hall',x:(c-11)*TILE,y:(c-9)*TILE,w:320,h:96});
    for(let i=0;i<3;i++)addObs({k:'dummy',dummy:true,name:'หุ่นไม้',x:px(c-10+i*2),y:px(c+7),r:10,dead:false,wob:0,wobA:0,parryAlways:i===1,parry:i===1,parryE:100,mParryE:100,parryBreakT:0,hitT:0});
    z.sub.forEach((n,i)=>{
     const x=c+(i?26:-34);
     ZSUB.push({x,y:27,w:9,h:7,n});
     rect(x,27,9,7,T.FLOOR);
     addObs({k:'pav',x:(x+1)*TILE,y:28*TILE,w:6*TILE,h:2*TILE,col:SCHC[z.sect]});
     sign(x+4,32,n);
    });
   }
  }
  for(const g of GATES)addObs({k:'gate',nc:1,x:g.x,y:g.y,r:30,to:g.to,side:g.side});
  const mix=Object.entries(TH[z.th]?.mix||{tree:1});
  for(let y=4;y<s-4;y+=4)for(let x=4;x<s-4;x+=4){
   const i=y*s+x;
   if(roads91[i]||map[i]>T.FOREST||hash(x,y)>(map[i]===T.FOREST?.78:.19))continue;
   let h=hash(y,x),k='tree';
   for(let j=0;j<mix.length;j++)if((h-=mix[j][1])<0){k=mix[j][0];break}
   addObs({k:h>0||hash(x+9,y)<.08?'rock':k,x:px(x),y:px(y),r:14,s:.8+hash(x,y+4)*.45});
  }
 }
 for(const p of stones91)sign(p.x/TILE-.5,p.y/TILE-.5,'ม้าด่วน · '+p.n);
 reach91();
}

const tAt=(tx,ty)=>(tx<0||ty<0||tx>=MW||ty>=MH)?T.ROCK:map[ty*MW+tx];
const setT=(tx,ty,t)=>{if(tx>=0&&ty>=0&&tx<MW&&ty<MH)map[ty*MW+tx]=t};
var SECT_NOFF=true;
const FACT={cloud:'orthodox',iron:'orthodox',jade:'orthodox',wind:'orthodox',fire:'evil',moon:'evil',venom:'evil',phoenix:'evil'};
const FACTN={orthodox:'ฝ่ายธรรมะ',evil:'ฝ่ายอธรรม'};
const ZKEYS=Object.keys(ZONES);
const worlds91=new Set(ZKEYS);
const baseGen91=genZone;
// The later world-graph module replaces genZone for standard zones.
// Keep its routing for legacy mode, extra territories and instances.
function install91(){
 const previous=genZone;
 if(previous===baseGen91||previous.mega91)return;
 genZone=function(id){
  if(!leg90()&&worlds91.has(id)){
   if(typeof WORLD85!=='undefined')WORLD85?.syncLegacy?.();
   return baseGen91(id);
  }
  sizes91();
  if(!worlds91.has(id)){
   district91=[];stones91=[];pin91=null;flags91=[];
   if(panel91)toggleMap91();
  }
  return previous.apply(this,arguments);
 };
 genZone.mega91=true;
}
if(typeof queueMicrotask==='function')queueMicrotask(install91);
let SECT={x:31,y:33,w:17,h:13},VIL=null,LAKE=null,riverX=()=>-99,SX=0,SY=0,SW=1,SH=1,Z=ZONES.sect_cloud,ZID='',SAFEON=false,ZSUB=[],GATES=[];
const SP={x:0,y:0};
const inSafe=(x,y)=>SAFEON&&x>SX&&x<SX+SW&&y>SY&&y<SY+SH;
const inBase=(x,y)=>x>SX&&x<SX+SW&&y>SY&&y<SY+SH;
const obs=[],grid=new Map(),gk=(cx,cy)=>cy*1000+cx;
function addObs(o){obs.push(o);o.sy=o.w?o.y+o.h:o.y;let x0,y0,x1,y1;if(o.w){x0=o.x;y0=o.y;x1=o.x+o.w;y1=o.y+o.h}else{x0=o.x-o.r;y0=o.y-o.r;x1=o.x+o.r;y1=o.y+o.r}
 for(let cy=Math.floor(y0/CELL);cy<=Math.floor(y1/CELL);cy++)for(let cx=Math.floor(x0/CELL);cx<=Math.floor(x1/CELL);cx++){const k=gk(cx,cy);let a=grid.get(k);if(!a)grid.set(k,a=[]);a.push(o)}}
const fillR=(r,t,p=0)=>{for(let y=r.y-p;y<r.y+r.h+p;y++)for(let x=r.x-p;x<r.x+r.w+p;x++)setT(x,y,t)};
function road(a,b,wd){wd=wd||2;const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*2);for(let i=0;i<=n;i++){const x=Math.round(a[0]+(b[0]-a[0])*i/n),y=Math.round(a[1]+(b[1]-a[1])*i/n);for(let dy=0;dy<wd;dy++)for(let dx=0;dx<wd;dx++){const tx=x+dx,ty=y+dy,t=tAt(tx,ty);if(t===T.FLOOR||tx<2||ty<2||tx>=MW-2||ty>=MH-2)continue;setT(tx,ty,(t===T.WATER||t===T.BRIDGE)?T.BRIDGE:T.PATH)}}}
const inRt=(tx,ty,r,p)=>tx>=r.x-p&&ty>=r.y-p&&tx<r.x+r.w+p&&ty<r.y+r.h+p;
const near=(tx,ty,ks,rd)=>{for(let y=-rd;y<=rd;y++)for(let x=-rd;x<=rd;x++)if(ks.includes(tAt(tx+x,ty+y)))return true;return false};

/* ---------- collision ---------- */
let WOK=false;
const solidT=(x,y)=>{const t=tAt(Math.floor(x/TILE),Math.floor(y/TILE));return (t===T.WATER&&!WOK)||t===T.ROCK};
const onWaterAt=(x,y)=>tAt(Math.floor(x/TILE),Math.floor(y/TILE))===T.WATER;
const RING=[[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]];
function hitsObs(x,y,r){const cx=Math.floor(x/CELL),cy=Math.floor(y/CELL);for(let j=cy-1;j<=cy+1;j++)for(let i=cx-1;i<=cx+1;i++){const a=grid.get(gk(i,j));if(!a)continue;for(const o of a){if(o.broken||o.nc)continue;if(o.w){const px=clamp(x,o.x,o.x+o.w),py=clamp(y,o.y,o.y+o.h);if((px-x)**2+(py-y)**2<r*r)return true}else if((o.x-x)**2+(o.y-y)**2<(o.r+r)**2)return true}}return false}
function blocked(x,y,r){if(solidT(x,y))return true;for(const [a,b] of RING)if(solidT(x+a*r,y+b*r))return true;return hitsObs(x,y,r)}
function canAt(f,x,y){if(f.lfSet==='mount')return x>30&&y>30&&x<WW-30&&y<WH-30;WOK=!!(f.qgRun&&f.qg>0);const bl=blocked(x,y,f.r);WOK=false;if(bl)return false;if(!f.isP&&!(f.home&&f.home===Z.sect)&&!inSafe(f.x,f.y)&&inSafe(x,y))return false;return true}
function tryMove(f,dx,dy){let m=false;if(dx&&canAt(f,f.x+dx,f.y)){f.x+=dx;m=true}if(dy&&canAt(f,f.x,f.y+dy)){f.y+=dy;m=true}return m}
let reachG=null;const RS=24;let RW=WW/RS;
const reachOk=(x,y)=>!reachG||!!reachG[Math.floor(y/RS)*RW+Math.floor(x/RS)];
function freeSpot(avoid,minD){for(let i=0;i<300;i++){const tx=3+(Math.random()*(MW-6)|0),ty=3+(Math.random()*(MH-6)|0),t=tAt(tx,ty);if(t===T.WATER||t===T.ROCK||t===T.FLOOR)continue;const x=(tx+.5)*TILE,y=(ty+.5)*TILE;if(blocked(x,y,18)||inSafe(x,y)||!reachOk(x,y))continue;if(avoid&&Math.hypot(x-avoid.x,y-avoid.y)<minD)continue;return{x,y}}return{x:SP.x,y:SY+SH+80}}
function spotNear(x,y,r){for(let i=0;i<60;i++){const a=Math.random()*TAU,d=i<1?0:Math.sqrt(Math.random())*(r||120),px=clamp(x+Math.cos(a)*d,60,WW-60),py=clamp(y+Math.sin(a)*d,60,WH-60);if(!blocked(px,py,18)&&!onWaterAt(px,py)&&reachOk(px,py))return{x:px,y:py}}return freeSpot()}

/* zone generator: deterministic per zone seed (hash offsets), layout per type */
function gatePos(S,z,to){const t=ZONES[to],a=Math.atan2(t.wy-z.wy,t.wx-z.wx),c=Math.cos(a),s=Math.sin(a);
 if(Math.abs(c)>=Math.abs(s))return{side:c>0?'E':'W',p:S/2+s*S*.36};return{side:s>0?'S':'N',p:S/2+c*S*.36}}
function genZone(id){
 sizes91();
 roads91.fill(0);district91=[];stones91=[];flags91=[];pin91=null;
 if(panel91)panel91.remove();
 panel91=null;
 if(marker91)marker91.hidden=true;
 const _dz=typeof dgOf==='function'?dgOf(id):null;if(_dz&&(_dz.warZone||_dz.gwarZone))size91(_dz,112);const z=ZONES[id]||_dz||ZONES.sect_cloud;Z=z;ZID=ZONES[id]||_dz?id:'sect_cloud';MW=MH=z.sz;WW=WH=MW*TILE;RW=WW/RS;
 ZSX=z.seed*977;ZSY=z.seed*613;
 const th=TH[z.th]||{},S=MW,c=S>>1;
 map.fill(0);obs.length=0;grid.clear();ZSUB=[];GATES=[];VIL=null;LAKE=null;
 // gates on the map edges, pointing toward the linked zone on the world map
 const bySide={};for(const to of z.L){const g=gatePos(S,z,to);g.to=to;(bySide[g.side]=bySide[g.side]||[]).push(g)}
 for(const sd in bySide){const a=bySide[sd].sort((p,q)=>p.p-q.p);for(let i=0;i<a.length;i++){a[i].p=clamp(Math.round(a[i].p),11,S-12);if(i&&a[i].p-a[i-1].p<11)a[i].p=Math.min(S-12,a[i-1].p+11)}
  for(let i=a.length-1;i>0;i--)if(a[i].p-a[i-1].p<11)a[i-1].p=Math.max(11,a[i].p-11);
  for(const g of a){const tx=sd==='W'?3:sd==='E'?S-4:g.p,ty=sd==='N'?3:sd==='S'?S-4:g.p;GATES.push({to:g.to,side:sd,tx,ty,x:(tx+.5)*TILE,y:(ty+.5)*TILE})}}
 // base / plaza / summit rect
 if(!leg90()&&(worlds91.has(ZID)||z.warZone||z.gwarZone))return mega91(z);
 if(z.t==='sect')SECT={x:c-8,y:c-6,w:17,h:13};else if(z.t==='city')SECT={x:c-4,y:c-3,w:8,h:6};else SECT={x:c-5,y:c-4,w:10,h:8};
 // sub-sect zones (sect maps): corners farthest from the gates
 if(z.t==='sect'){const cand=[[9,9],[S-18,9],[9,S-16],[S-18,S-16]].map(([x,y])=>({x,y,w:9,h:7,d:Math.min(...GATES.map(g=>Math.hypot(g.tx-x-4,g.ty-y-3)))})).sort((a,b)=>b.d-a.d);
  z.sub.forEach((n,i)=>{const r=cand[i];ZSUB.push({x:r.x,y:r.y,w:r.w,h:r.h,n})})}
 if(th.lakeSub&&ZSUB[0])LAKE={x:ZSUB[0].x+4.5,y:ZSUB[0].y+3.5,r:9.5};
 const rv=th.river?(ty=>S*.66+Math.sin(ty*.11+z.seed)*4+Math.sin(ty*.047+1)*3):null;riverX=rv||(()=>-99);
 for(let ty=0;ty<S;ty++)for(let tx=0;tx<S;tx++){
  const edge=Math.min(tx,ty,S-1-tx,S-1-ty);
  const e=fbm(tx/15,ty/15)+(edge<7?(7-edge)*.075:0),m=fbm(tx/11+40,ty/11+90);
  let t=m>(th.forest||.57)?T.FOREST:T.GRASS;
  if(th.sand&&m<th.sand)t=T.SAND;
  if(e>(th.rock||.7))t=T.ROCK;
  if(rv){const rd=Math.abs(tx+.5-rv(ty+.5));if(rd<1.7)t=T.WATER;else if(rd<2.8&&t!==T.ROCK)t=T.SAND}
  if(LAKE){const ld=Math.hypot(tx-LAKE.x,ty-LAKE.y)+(fbm(tx/3,ty/3)-.5)*3;if(ld<LAKE.r)t=T.WATER;else if(ld<LAKE.r+1.4&&t!==T.ROCK)t=T.SAND}
  if(th.pond&&t!==T.ROCK&&fbm(tx/5+300,ty/5+170)>th.pond)t=T.WATER;
  if(th.chasm&&edge>3&&Math.abs(fbm(tx/9+500,ty/9+50)-.5)<th.chasm)t=T.WATER;
  if(edge<2)t=T.ROCK;
  map[ty*S+tx]=t}
 // clear ground around the base, sub-sects and gates
 const entry=[];
 if(z.t==='sect'){fillR(SECT,T.GRASS,3);fillR(SECT,T.FLOOR);entry.push([SECT.x+(SECT.w>>1),SECT.y+SECT.h+1],[SECT.x+SECT.w+1,SECT.y+(SECT.h>>1)])}
 else if(z.t==='city'){VIL={x:c-11,y:c-8,w:22,h:16};fillR(VIL,T.GRASS,2);fillR(VIL,T.PATH);fillR(SECT,T.FLOOR);entry.push([c,c])}
 else{fillR(SECT,T.GRASS,3);fillR(SECT,T.FLOOR);entry.push([c,SECT.y+SECT.h+1],[SECT.x-2,c])}
 for(const r of ZSUB){if(!(th.lakeSub&&r===ZSUB[0]))fillR(r,T.GRASS,2);fillR(r,T.FLOOR)}
 const nearE=(x,y)=>entry.reduce((b,p)=>Math.hypot(p[0]-x,p[1]-y)<Math.hypot(b[0]-x,b[1]-y)?p:b,entry[0]);
 for(const g of GATES){for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++)setT(g.tx+x,g.ty+y,T.PATH);
  if(g.side==='W'||g.side==='E'){for(let x=0;x<4;x++)for(let y=-1;y<=1;y++)setT(g.side==='W'?x:S-1-x,g.ty+y,T.PATH)}else{for(let y=0;y<4;y++)for(let x=-1;x<=1;x++)setT(g.tx+x,g.side==='N'?y:S-1-y,T.PATH)}
  const e2=nearE(g.tx,g.ty);const mid=[(g.tx+e2[0])>>1,(g.ty+e2[1])>>1];road([g.tx,g.ty],[mid[0],g.ty]);road([mid[0],g.ty],[mid[0],e2[1]]);road([mid[0],e2[1]],e2)}
 for(const r of ZSUB){const e2=nearE(r.x+4,r.y+r.h);road([r.x+4,r.y+r.h],[r.x+4,e2[1]]);road([r.x+4,e2[1]],e2)}
 if(z.t==='peak'){[[8,8],[S-10,8],[8,S-10],[S-10,S-10]].forEach(([x,y],i)=>{if(i%2===0||z.fac==='evil')road([c,c],[x,y])})}
 for(let i=0;i<(th.forks||0);i++){const a=[6+(hash(i,7)*(S-12)|0),6+(hash(7,i)*(S-12)|0)],b=[6+(hash(i,19)*(S-12)|0),6+(hash(19,i)*(S-12)|0)];road(a,b);road(b,nearE(b[0],b[1]))}
 SX=SECT.x*TILE;SY=SECT.y*TILE;SW=SECT.w*TILE;SH=SECT.h*TILE;
 if(z.t==='sect'){SP.x=SX+SW/2;SP.y=SY+SH/2+80}else{SP.x=(c+.5)*TILE;SP.y=(c+1.5)*TILE}
 const col=z.sect?SCHC[z.sect]:z.t==='peak'?(z.fac==='evil'?'#9a6ad6':'#ffffff'):'#f3c06b';
 if(z.t==='sect'){ // walls, hall, dummies, yard
  const WT=18,G=72;
  [[SX,SY,SW,WT],[SX,SY,WT,SH],[SX,SY+SH-WT,SW/2-G,WT],[SX+SW/2+G,SY+SH-WT,SW/2-G,WT],[SX+SW-WT,SY,WT,SH/2-G],[SX+SW-WT,SY+SH/2+G,WT,SH/2-G]].forEach(([x,y,w,h])=>addObs({k:'wall',x,y,w,h}));
  addObs({k:'hall',x:SX+SW/2-160,y:SY+70,w:320,h:96});
  [[SX+110,SY+SH-120],[SX+180,SY+SH-150],[SX+250,SY+SH-120]].forEach(([x,y],i)=>addObs({k:'dummy',dummy:true,name:'หุ่นไม้',x,y,r:10,dead:false,wob:0,wobA:0,parryAlways:i===1,parry:i===1,parryE:100,mParryE:100,parryBreakT:0,hitT:0}));
  [[SX+80,SY+90],[SX+SW-80,SY+90],[SX+SW-110,SY+SH-110]].forEach(([x,y])=>addObs({k:'blossom',x,y,r:13,s:1.1}));
  [[SX+SW-56,SY+SH-52,1],[SX+52,SY+SH/2-10,2]].forEach(([x,y,v])=>addObs({k:'crates',x,y,r:16,v}));
  addObs({k:'sign',x:SX+SW/2-120,y:SY+SH+34,r:8,txt:z.n,col});
  for(const r of ZSUB){const px=r.x*TILE,py=r.y*TILE;addObs({k:'pav',x:px+1.6*TILE,y:py+.9*TILE,w:(r.w-3.2)*TILE,h:1.7*TILE,col});addObs({k:'sign',x:px+2*TILE,y:py+(r.h+.6)*TILE,r:8,txt:'นิกายย่อย · '+r.n,col});
   addObs({k:'lampP',lk:th.lamp||'stone',x:px+(r.w-1.2)*TILE,y:py+(r.h-.8)*TILE,r:7})}
 }else if(z.t==='city'){const V=VIL;
  for(let i=0;i<5;i++){addObs({k:'house',x:(V.x+.6+i*4.3)*TILE,y:(V.y+.8)*TILE,w:2.8*TILE,h:1.6*TILE,c:(i+z.seed)%6});addObs({k:'house',x:(V.x+.6+i*4.3)*TILE,y:(V.y+V.h-2.6)*TILE,w:2.8*TILE,h:1.6*TILE,c:(i+3+z.seed)%6})}
  [[V.x+1.2,V.y+5.2,0],[V.x+18.6,V.y+5.2,1],[V.x+1.2,V.y+9.6,2],[V.x+18.6,V.y+9.6,3]].forEach(([tx,ty,v])=>addObs({k:'stall',x:tx*TILE,y:ty*TILE,w:1.9*TILE,h:.9*TILE,v:(v+z.seed)%4}));
  [[V.x+4.6,V.y+5.6,0],[V.x+16.8,V.y+10.4,1],[V.x+4.4,V.y+10.6,2]].forEach(([tx,ty,v])=>addObs({k:'crates',x:tx*TILE,y:ty*TILE,r:16,v}));
  addObs({k:'well',x:(V.x+5.5)*TILE,y:(V.y+8)*TILE,r:22});
  addObs({k:'flag',nc:1,x:(c+.5)*TILE,y:(c+.2)*TILE,r:96,col:'#ffffff'});
  addObs({k:'sign',x:(c-3.5)*TILE,y:(c+4.2)*TILE,r:8,txt:z.n+' · '+z.bn,col});
 }else{
  addObs({k:'sign',x:SX+40,y:SY+SH+30,r:8,txt:z.n+' · '+(z.dg?'ดันเจี้ยน':FACTN[z.fac]),col});
  [[SX+30,SY+30],[SX+SW-30,SY+30],[SX+30,SY+SH-30],[SX+SW-30,SY+SH-30]].forEach(([x,y])=>addObs({k:'lampP',lk:th.lamp,x,y,r:7}));
 }
 for(const g of GATES)addObs({k:'gate',nc:1,x:g.x,y:g.y,r:30,to:g.to,side:g.side});
 // themed lamps / torches along the roads
 {let n=0;for(let i=0;i<500&&n<(th.nl||0);i++){const tx=4+(hash(i*3+1,77)*(S-8)|0),ty=4+(hash(91,i*5+2)*(S-8)|0);if(tAt(tx,ty)!==T.PATH||inRt(tx,ty,SECT,2)||(VIL&&inRt(tx,ty,VIL,1)))continue;
  let ox=tx+1;if(tAt(ox,ty)===T.PATH)ox=tx-1;if(tAt(ox,ty)===T.PATH||tAt(ox,ty)===T.WATER||tAt(ox,ty)===T.ROCK)continue;addObs({k:'lampP',lk:th.lamp,x:(ox+.5)*TILE,y:(ty+.5)*TILE,r:7});n++}}
 for(let i=0;i<(th.pav||0);i++){const tx=8+(hash(i*7+3,33)*(S-16)|0),ty=8+(hash(33,i*9+4)*(S-16)|0);if(tAt(tx,ty)!==T.GRASS||inRt(tx,ty,SECT,4)||ZSUB.some(r=>inRt(tx,ty,r,3)))continue;fillR({x:tx-1,y:ty-1,w:6,h:4},T.FLOOR);addObs({k:'pav',x:tx*TILE,y:ty*TILE,w:4*TILE,h:1.6*TILE,col})}
 // vegetation, rocks, boulders
 const mix=th.mix||{tree:.7,pine:.3},mk=Object.keys(mix),treeK=h=>{let a=0;for(const k of mk){a+=mix[k];if(h<a)return k}return mk[mk.length-1]};
 const avoidT=(tx,ty)=>inRt(tx,ty,SECT,z.t==='sect'?2:1)||(VIL&&inRt(tx,ty,VIL,1))||ZSUB.some(r=>inRt(tx,ty,r,1))||GATES.some(g=>Math.abs(g.tx-tx)<4&&Math.abs(g.ty-ty)<4);
 for(let ty=2;ty<S-2;ty++)for(let tx=2;tx<S-2;tx++){
  const t=tAt(tx,ty);if(t!==T.GRASS&&t!==T.FOREST&&t!==T.SAND)continue;
  if(avoidT(tx,ty)||near(tx,ty,[T.PATH,T.BRIDGE,T.FLOOR],1))continue;
  const h=hash(tx*3+11,ty*5+7),h2=hash(tx*7+5,ty*3+13),x=(tx+.25+hash(tx,ty+99)*.5)*TILE,y=(ty+.25+hash(tx+55,ty)*.5)*TILE;
  if(t===T.SAND){if(h<.05+(th.rocks||0)*.3)addObs({k:'rock',x,y,r:15,s:.75+h*5});continue}
  if(fbm(tx/6+200,ty/6+30)>(th.bamboo||.62)&&h<.5){addObs({k:'bamboo',x,y,r:11,s:h});continue}
  if(t===T.FOREST){if(h<(th.fdens||.3))addObs({k:treeK(h2),x,y,r:13,s:.85+h});continue}
  const dn=th.dens||.05;
  if(h<dn)addObs({k:z.t==='sect'&&inRt(tx,ty,SECT,8)&&h2<.5?'blossom':treeK(h2),x,y,r:13,s:.8+h*4});
  else if(h<dn+(th.rocks||.014))addObs({k:'rock',x,y,r:15+(th.rocks>.1&&h2<.4?6:0),s:.7+h*4+(th.rocks>.1&&h2<.4?.5:0)});
 }
 // reachability from the spawn point (bots and herbs only spawn where a player can walk)
 {const g=new Uint8Array(RW*RW),sx=Math.floor(SP.x/RS),sy=Math.floor(SP.y/RS),q=[[sx,sy]];g[sy*RW+sx]=1;
  while(q.length){const [x,y]=q.pop();for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=RW||ny>=RW||g[ny*RW+nx])continue;if(blocked(nx*RS+12,ny*RS+12,14))continue;g[ny*RW+nx]=1;q.push([nx,ny])}}
  reachG=g}
}
const SCHC={cloud:'#5fc7d6',iron:'#d0883a',moon:'#8a74d6',jade:'#3fb69a',fire:'#ef6a3a',phoenix:'#e2659a',wind:'#c7a83a',venom:'#5aa83c'};
genZone('sect_cloud');
/* ---------- phase 2.5: day/night + vision + line of sight ---------- */
const TOD={cyc:240,day:105,dusk:30,night:75,t0:12};
function todPhase(){const t=((gt+TOD.t0)%TOD.cyc+TOD.cyc)%TOD.cyc,a=TOD.day,b=a+TOD.dusk,c=b+TOD.night;
 if(t<a)return{k:'day',n:0,t};if(t<b)return{k:'dusk',n:(t-a)/TOD.dusk,t};if(t<c)return{k:'night',n:1,t};return{k:'dawn',n:1-(t-c)/(TOD.cyc-c),t}}
let todNow={k:'day',n:0,t:0};
const visBase=()=>380-150*todNow.n;
const LAMPS=[];
function lampAt(x,y){for(const l of LAMPS)if((l.x-x)**2+(l.y-y)**2<l.r*l.r)return true;return false}
function visR(v,t){let R=inSafe(v.x,v.y)?460:visBase();if(t&&tAt(Math.floor(t.x/TILE),Math.floor(t.y/TILE))===T.FOREST)R*=.75;if(t&&todNow.n>.2&&lampAt(t.x,t.y))R=Math.max(R,visBase()+150);return R}
const LOSK={tree:1,pine:1,blossom:1,bamboo:1,rock:1,wall:1,hall:1,house:1};
let losStamp=0;
function segHitO(x1,y1,x2,y2,o){
 if(o.w){let t0=0,t1=1;const dx=x2-x1,dy=y2-y1,p=[-dx,dx,-dy,dy],q=[x1-o.x,o.x+o.w-x1,y1-o.y,o.y+o.h-y1];
  for(let i=0;i<4;i++){if(p[i]===0){if(q[i]<0)return false}else{const r=q[i]/p[i];if(p[i]<0){if(r>t1)return false;if(r>t0)t0=r}else{if(r<t0)return false;if(r<t1)t1=r}}}return true}
 const dx=x2-x1,dy=y2-y1,L2=dx*dx+dy*dy||1;let t=((o.x-x1)*dx+(o.y-y1)*dy)/L2;if(t<=0||t>=1)return false;const px=x1+dx*t-o.x,py=y1+dy*t-o.y,rr=o.r*.85;return px*px+py*py<rr*rr}
function hasLoS(x1,y1,x2,y2){
 const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy);if(L<1)return true;
 const n=Math.ceil(L/(TILE*.5));for(let i=1;i<n;i++){const t=i/n;if(tAt(Math.floor((x1+dx*t)/TILE),Math.floor((y1+dy*t)/TILE))===T.ROCK)return false}
 losStamp++;const st=Math.max(1,Math.ceil(L/(CELL*.5)));let pcx=-1e9,pcy=-1e9;
 for(let i=0;i<=st;i++){const cx=Math.floor((x1+dx*i/st)/CELL),cy=Math.floor((y1+dy*i/st)/CELL);if(cx===pcx&&cy===pcy)continue;pcx=cx;pcy=cy;
  for(let j=cy-1;j<=cy+1;j++)for(let k=cx-1;k<=cx+1;k++){const a=grid.get(gk(k,j));if(!a)continue;for(const o of a){if(o.ls===losStamp)continue;o.ls=losStamp;if(!LOSK[o.k]||o.broken)continue;if(segHitO(x1,y1,x2,y2,o))return false}}}
 return true}
const airV=v=>v.airT>0||v.vaultT>0;
function canSee(v,t){if(!v||!t)return false;if(v===t||isAlly(v,t))return true;
 for(const a of fighters){
  if(a.dead)continue;
  const ds=(t.x-a.x)**2+(t.y-a.y)**2;
  // Even the largest lantern radius is bounded by visBase()+150.
  if((!leg90()&&ds>530*530)||!isAlly(v,a))continue;
  const R=visR(a,t);if(ds>R*R)continue;if(airV(a)||hasLoS(a.x,a.y-14,t.x,t.y-14))return true}
 return false}
function visState(v,t){if(!v||!t||v===t||isAlly(v,t))return 2;if(t.dead)return 2;
 if(t.stealthT>0){const d=Math.hypot(t.x-v.x,t.y-v.y),ven=t.sc==='venom',far=ven?160:150,nr=ven?95:75;if(d<nr)return 2;if(d>far)return 0;return canSee(v,t)?1:0}
 return canSee(v,t)?2:0}
function ptVis(x,y){if(!P)return true;const R=visR(P,{x,y});if((x-P.x)**2+(y-P.y)**2>R*R)return false;return airV(P)||hasLoS(P.x,P.y-14,x,y-10)}
/* ---------- phase 2.5: destructible trees, bamboo, rocks ---------- */
const DHP={bamboo:[50,45],tree:[110,60],pine:[110,60],blossom:[110,60],rock:[120,90]};
const DOBS=[];for(const o of obs){const d=DHP[o.k];if(d&&!inBase(o.x,o.y)){o.hp=o.mhp=d[0];o.regrow=d[1];o.broken=false;o.hitT=0;o.wobT=0;o.regrowT=0;DOBS.push(o)}}
for(const o of obs){if(o.k==='hall')LAMPS.push({x:o.x+o.w/2,y:o.y+o.h+26,r:170});else if(o.k==='house')LAMPS.push({x:o.x+o.w/2,y:o.y+o.h+20,r:120});else if(o.k==='stall')LAMPS.push({x:o.x+o.w/2,y:o.y+o.h+16,r:105})}
let obStamp=0;
/* [Claude 9.0] hitting a tree or bamboo gives +4 rage (0.35 s per fighter) and counts as combat; rocks give none */
function treeRage90(a,o){if(!a||a.dummy||a.dead||o.k==='rock'||leg90())return;if(gt-(a.trRage90||-9)<WR90.treeHitRageCd)return;a.trRage90=gt;addRage(a,WR90.treeHitRage);a.lastCombat=gt}
function hitObs(a,x,y,r,dmg,opt){opt=opt||{};if(opt.tight&&a&&!(typeof leg6==='function'&&leg6()))return hitObs69(a,x,y,r,dmg,opt);let solid=false;obStamp++;
 const c0=Math.floor((x-r-20)/CELL),c1=Math.floor((x+r+20)/CELL),r0=Math.floor((y-r-20)/CELL),r1=Math.floor((y+r+20)/CELL);
 for(let cy=r0;cy<=r1;cy++)for(let cx=c0;cx<=c1;cx++){const arr=grid.get(gk(cx,cy));if(!arr)continue;for(const o of arr){
 if(!o.mhp||o.broken||o.hs===obStamp)continue;o.hs=obStamp;if((o.x-x)**2+(o.y-y)**2>(o.r+r)**2)continue;
 if(opt.arcA!=null&&a&&Math.hypot(o.x-a.x,o.y-a.y)>o.r+8&&angDiff(Math.atan2(o.y-a.y,o.x-a.x),opt.arcA)>(opt.arcHalf!=null?opt.arcHalf:1.3))continue;
 if(opt.set){if(opt.set.has(o))continue;opt.set.add(o)}
 solid=true;
 if(o.k==='rock'&&!opt.rockBreak){if(gt-(o.tickT||-9)>.5){o.tickT=gt;if(nearC(o.x,o.y)){spark(o.x,o.y-14,'#efeaf7',6,150);if(a&&a.isP)txt(o.x,o.y-44,'แข็งเกินไป!','#e4def0',13);if(a)sfxAt(a,'stone',.8)}}o.wobT=.12;continue}
 const v=dmg*(opt.fire&&o.k!=='rock'&&o.k!=='bamboo'?1.5:1);o.hp-=v;o.hitT=1.4;o.wobT=.25;treeRage90(a,o);/* [Claude 9.0] */
 if(nearC(o.x,o.y)){const c=o.k==='rock'?'#d6d0e2':o.k==='bamboo'?'#a8dc86':o.k==='blossom'?'#f7b8cd':'#9fcf7a';for(let i=0;i<Math.ceil(4*fxQ);i++){const an=Math.random()*TAU,sp=rand(40,120);addP(o.x+rand(-8,8),o.y-rand(20,50),Math.cos(an)*sp,-rand(20,80),.6,.6,c,rand(2,3.5),160,false,o.k!=='rock')}}
 if(o.hp<=0)breakObs(o,a)}}
 return solid}
/* [Claude 6.9] tight melee hit on trees, bamboo and rocks (only when !ST_LEGACY):
   - the obstacle's trunk (o.r*.75) must be inside the swing reach r, measured from the attacker
   - inside the weapon's own sweep (opt.arcHalf, radians) plus the small angle the trunk covers
   - not hidden behind another tree, rock or building (hasLoS from the attacker to the trunk)
   - at most opt.max obstacles per swing, nearest first (1 for fist, claw, dagger, sword and spear) */
function hitObs69(a,x,y,r,dmg,opt){let solid=false;obStamp++;const half=opt.arcHalf!=null?opt.arcHalf:1.3,cand=[];
 const c0=Math.floor((x-r-20)/CELL),c1=Math.floor((x+r+20)/CELL),r0=Math.floor((y-r-20)/CELL),r1=Math.floor((y+r+20)/CELL);
 for(let cy=r0;cy<=r1;cy++)for(let cx=c0;cx<=c1;cx++){const arr=grid.get(gk(cx,cy));if(!arr)continue;for(const o of arr){
  if(!o.mhp||o.broken||o.hs===obStamp)continue;o.hs=obStamp;const tr=o.r*.75,d=Math.hypot(o.x-x,o.y-y);if(d-tr>r)continue;
  if(opt.arcA!=null&&d>tr+6&&angDiff(Math.atan2(o.y-y,o.x-x),opt.arcA)>half+Math.atan2(tr,Math.max(d,1)))continue;
  if(opt.set&&opt.set.has(o))continue;
  if(opt.los!==false&&!hasLoS(x,y,o.x,o.y))continue;
  cand.push([d,o])}}
 cand.sort((p,q)=>p[0]-q[0]);const n=opt.max>0?Math.min(opt.max,cand.length):cand.length;
 for(let i=0;i<n;i++){const o=cand[i][1];if(opt.set)opt.set.add(o);solid=true;
  if(o.k==='rock'&&!opt.rockBreak){if(gt-(o.tickT||-9)>.5){o.tickT=gt;if(nearC(o.x,o.y)){spark(o.x,o.y-14,'#efeaf7',6,150);if(a&&a.isP)txt(o.x,o.y-44,'แข็งเกินไป!','#e4def0',13);if(a)sfxAt(a,'stone',.8)}}o.wobT=.12;continue}
  const v=dmg*(opt.fire&&o.k!=='rock'&&o.k!=='bamboo'?1.5:1);o.hp-=v;o.hitT=1.4;o.wobT=.25;treeRage90(a,o);/* [Claude 9.0] */
  if(nearC(o.x,o.y)){const c=o.k==='rock'?'#d6d0e2':o.k==='bamboo'?'#a8dc86':o.k==='blossom'?'#f7b8cd':'#9fcf7a';for(let j=0;j<Math.ceil(4*fxQ);j++){const an=Math.random()*TAU,sp=rand(40,120);addP(o.x+rand(-8,8),o.y-rand(20,50),Math.cos(an)*sp,-rand(20,80),.6,.6,c,rand(2,3.5),160,false,o.k!=='rock')}}
  if(o.hp<=0)breakObs(o,a)}
 return solid}
/* [Claude 6.9] permanent things a projectile can't pass: rock tiles, walls, halls, houses, and rocks it can't break */
const SOLID69={wall:1,hall:1,house:1};
function solidAt69(x,y,rad,rockBreak){if(tAt(Math.floor(x/TILE),Math.floor(y/TILE))===T.ROCK)return 'tile';
 const cx=Math.floor(x/CELL),cy=Math.floor(y/CELL);rad=rad||0;
 for(let j=cy-1;j<=cy+1;j++)for(let i=cx-1;i<=cx+1;i++){const arr=grid.get(gk(i,j));if(!arr)continue;for(const o of arr){if(o.broken)continue;
  if(SOLID69[o.k]&&o.w){const px=clamp(x,o.x,o.x+o.w),py=clamp(y,o.y,o.y+o.h);if((px-x)**2+(py-y)**2<=rad*rad)return o.k}
  else if(o.k==='rock'&&!rockBreak&&!o.w&&(o.x-x)**2+(o.y-y)**2<(o.r*.85+rad)**2)return 'rock'}}
 return null}
function breakObs(o,a){o.broken=true;o.hp=0;o.regrowT=o.regrow;o.hitT=0;
 if(nearC(o.x,o.y)){const c=o.k==='rock'?['#c6c0d4','#8e88a3']:o.k==='bamboo'?['#b3e095','#6fae57']:['#a8705e','#9fd480'];const n=Math.ceil(16*fxQ);for(let i=0;i<n;i++){const an=Math.random()*TAU,sp=rand(60,200);addP(o.x,o.y-rand(10,40),Math.cos(an)*sp,Math.sin(an)*sp*.5-90,rand(.5,.9),.9,c[i%2],rand(2.5,4.5),300,false,o.k!=='rock')}dust(o.x,o.y,8,90)}
 if(a)sfxAt(a,o.k==='rock'?'rockBreak':'woodBreak');if(a&&a.isP)txt(o.x,o.y-50,o.k==='rock'?'หินแตก!':'โค่น!','#f0e6c8',14)}
function stepObs(dt){/* [Claude 9.0] when night turns to dawn every broken tree, bamboo and rock regrows (still waits while someone stands on it) */
 if(!leg90()&&WR90.treeRespawnOnDawn){const k=todNow&&todNow.k;if(stepObs.pk90==='night'&&k!=='night'){for(const o of DOBS)if(o.broken)o.regrowT=0;stepObs.dawnN90=(stepObs.dawnN90||0)+1}stepObs.pk90=k}
 for(const o of DOBS){if(o.hitT>0)o.hitT-=dt;if(o.wobT>0)o.wobT-=dt;if(!o.broken)continue;o.regrowT-=dt;
 if(o.regrowT<=0){let busy=false;for(const f of fighters)if(!f.dead&&Math.hypot(f.x-o.x,f.y-o.y)<o.r+f.r+(leg90()?24:WR90.treeNoOverlapRadius)){busy=true;break}
 if(!busy){o.broken=false;o.hp=o.mhp;o.wobT=.4;if(nearC(o.x,o.y))fxs.push({k:'aura',x:o.x,y:o.y,life:.6,max:.6,c:'160,230,150'})}else o.regrowT=.5}}}
const tcol=(t,tx,ty)=>{const a=COL[t];return a[(hash(tx*13+1,ty*7+3)*a.length)|0]};
let chunkRes=1,chunkCap=leg90()?24:64;const chunks=new Map();
// Repeat a seamless 7-tile road strip and a 4-tile courtyard palette.
// Tile-edge shading and terrain transitions are still drawn per location.
const paving91=new Map();
let pavingZone91,pavingRes91;
function pave91(g,t,tx,ty,X,Y,paint){
 if(leg90())return paint(g,tx,ty,X,Y);
 if(pavingZone91!==ZID||pavingRes91!==chunkRes){
  paving91.clear();pavingZone91=ZID;pavingRes91=chunkRes;
 }
 const period=t===T.PATH?7:4;
 const u=((tx%period)+period)%period,v=ty&3,key=t*32+v*7+u;
 let c=paving91.get(key);
 if(!c){
  c=document.createElement('canvas');c.width=c.height=TILE*chunkRes;
  const p=c.getContext('2d');p.scale(chunkRes,chunkRes);
  p.translate(-u*TILE,-v*TILE);
  paint(p,u,v,u*TILE,v*TILE);
  paving91.set(key,c);
 }
 g.drawImage(c,X,Y,TILE,TILE);
}
function chunk(cx,cy){const k=gk(cx,cy);let c=chunks.get(k);if(c){chunks.delete(k);chunks.set(k,c);return c}
 c=buildChunk(cx,cy);
 // Some builds replace buildChunk with the later scenery renderer.
 if(!leg90()&&district91.length){
  const g=c.getContext('2d'),r=c.width/CPX;
  g.save();g.setTransform(r,0,0,r,-cx*c.width,-cy*c.height);
  detail91(g,cx*CH-1,cy*CH-1,cx*CH+CH,cy*CH+CH);g.restore();
 }
 chunks.set(k,c);while(chunks.size>(leg90()?chunkCap:64))chunks.delete(chunks.keys().next().value);return c}
function rrect(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.lineTo(x+w-r,y);g.quadraticCurveTo(x+w,y,x+w,y+r);g.lineTo(x+w,y+h-r);g.quadraticCurveTo(x+w,y+h,x+w-r,y+h);g.lineTo(x+r,y+h);g.quadraticCurveTo(x,y+h,x,y+h-r);g.lineTo(x,y+r);g.quadraticCurveTo(x,y,x+r,y);g.closePath()}
const STONE=['#d3cabe','#c9bfb2','#dcd4c8','#bfb5a9','#d0c6b9'],BRICK=['#f3e7d3','#eedfc8','#f6ecdb','#eadbc3'];
function buildChunk(cx,cy){
 const c=document.createElement('canvas');c.width=c.height=Math.ceil(CPX*chunkRes);const g=c.getContext('2d');g.scale(chunkRes,chunkRes);g.translate(-cx*CPX,-cy*CPX);
 const x0=cx*CH-1,y0=cy*CH-1,x1=cx*CH+CH,y1=cy*CH+CH;
 for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++){const t=tAt(tx,ty);g.fillStyle=tcol(t,tx,ty);g.fillRect(tx*TILE,ty*TILE,TILE+1,TILE+1)}
 // water: soft deep pools + white foam along the shore
 for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++){if(tAt(tx,ty)!==T.WATER)continue;let deep=true;for(const [a,b] of RING)if(tAt(tx+a*1.5|0,ty+b*1.5|0)!==T.WATER)deep=false;
  if(deep){g.fillStyle='rgba(98,176,222,.35)';g.beginPath();g.arc((tx+.5)*TILE,(ty+.5)*TILE,TILE*.72,0,TAU);g.fill()}}
 for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++){if(tAt(tx,ty)===T.WATER)continue;let sh=false;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])if(tAt(tx+a,ty+b)===T.WATER)sh=true;
  if(sh&&tAt(tx,ty)!==T.BRIDGE){g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.arc((tx+.5)*TILE,(ty+.5)*TILE,TILE*.74,0,TAU);g.fill()}}
 // soft organic blending of land tiles
 for(const L of [T.SAND,T.GRASS,T.FOREST,T.PATH])for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++){if(tAt(tx,ty)!==L)continue;g.fillStyle=tcol(L,tx,ty);g.beginPath();g.arc((tx+.5)*TILE,(ty+.5)*TILE,TILE*.64,0,TAU);g.fill()}
 g.lineCap='round';g.lineJoin='round';
 for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++){const t=tAt(tx,ty),X=tx*TILE,Y=ty*TILE;
 for(let i=0;i<4;i++){const h=hash(tx*31+i*7,ty*17+i*3),hx=X+hash(tx+i*9,ty*3+1)*TILE,hy=Y+hash(tx*5+2,ty+i*11)*TILE;
 if(t===T.GRASS){g.strokeStyle=i%2?'#8cc672':'#c3e8a6';g.lineWidth=1.8;g.beginPath();g.moveTo(hx-3,hy-3);g.lineTo(hx-1,hy+1);g.lineTo(hx+1,hy-4);g.lineTo(hx+2.5,hy+1);g.lineTo(hx+4.5,hy-2.5);g.stroke();
  if(h<.09){const fc=['#ffffff','#ffd6e6','#fff1a8','#d9ccff'][i];for(let p=0;p<5;p++){const a=p/5*TAU;g.fillStyle=fc;g.beginPath();g.arc(hx+7+Math.cos(a)*2.4,hy-4+Math.sin(a)*2.4,1.9,0,TAU);g.fill()}g.fillStyle='#ffc24a';g.beginPath();g.arc(hx+7,hy-4,1.5,0,TAU);g.fill()}}
 else if(t===T.FOREST){g.fillStyle=h<.5?'rgba(90,160,95,.35)':'rgba(190,230,160,.45)';g.beginPath();g.ellipse(hx,hy,h<.5?7:3,h<.5?4:2,h*3,0,TAU);g.fill()}
 else if(t===T.SAND){g.fillStyle=h<.5?'rgba(214,184,130,.55)':'rgba(255,255,255,.6)';g.beginPath();g.arc(hx,hy,1.3+h,0,TAU);g.fill()}
 else if(t===T.WATER&&i<2){g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=1.8;g.beginPath();g.arc(hx,hy,6,PI*1.2,PI*1.8);g.stroke()}}}
 // cobblestone street
 for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++){if(tAt(tx,ty)!==T.PATH)continue;const X=tx*TILE,Y=ty*TILE;g.save();g.beginPath();g.rect(X,Y,TILE,TILE);g.clip();
  for(let r=0;r<3;r++){const off=((r+ty)%2)*8;for(let q=-1;q<3;q++){const sx=X+q*16+off,sy=Y+r*16,h=hash(tx*7+q*3+r,ty*5+r*11+q);rrect(g,sx+1.3,sy+1.3,13.4+(h-.5)*2,13.4,5);g.fillStyle=STONE[(h*STONE.length)|0];g.fill();g.strokeStyle='rgba(150,128,112,.5)';g.lineWidth=1.3;g.stroke();
   g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=1.4;g.beginPath();g.moveTo(sx+4,sy+4);g.lineTo(sx+10,sy+3.6);g.stroke()}}
  g.restore()}
 // courtyard bricks
 for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++){if(tAt(tx,ty)!==T.FLOOR)continue;const X=tx*TILE,Y=ty*TILE;g.fillStyle='#d9c7ab';g.fillRect(X,Y,TILE,TILE);g.save();g.beginPath();g.rect(X,Y,TILE,TILE);g.clip();
  for(let r=0;r<4;r++){const off=((r+ty*4)%2)*12;for(let q=-1;q<3;q++){const bx=X+q*24+off,by=Y+r*12,h=hash(tx*11+q*5+r,ty*3+r*7+q);rrect(g,bx+1,by+1,22,10,3);g.fillStyle=BRICK[(h*BRICK.length)|0];g.fill();g.fillStyle='rgba(255,255,255,.45)';g.fillRect(bx+3,by+2,16,1.6)}}
  g.restore()}
 // pastel cliffs
 for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++){if(tAt(tx,ty)!==T.ROCK)continue;const X=(tx+.5)*TILE,Y=(ty+.5)*TILE,h=hash(tx*7,ty*11);
 g.fillStyle='#8f88a3';g.beginPath();g.ellipse(X,Y+3,TILE*.68,TILE*.62,0,0,TAU);g.fill();
 g.fillStyle=h<.5?'#c3bdd2':'#bab4ca';g.beginPath();g.ellipse(X-2,Y-2,TILE*.6,TILE*.54,h,0,TAU);g.fill();
 g.fillStyle='rgba(255,255,255,.4)';g.beginPath();g.ellipse(X-8,Y-12,10+h*5,5,-.3,0,TAU);g.fill();
 g.strokeStyle='rgba(110,100,130,.45)';g.lineWidth=1.6;g.beginPath();g.moveTo(X+4,Y-6);g.lineTo(X+9,Y+4);g.lineTo(X+5,Y+12);g.stroke()}
 // bridge planks
 for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++){if(tAt(tx,ty)!==T.BRIDGE)continue;const X=tx*TILE,Y=ty*TILE;const horiz=tAt(tx-1,ty)!==T.WATER||tAt(tx+1,ty)!==T.WATER;
 g.fillStyle='#ddb385';g.fillRect(X,Y,TILE+1,TILE+1);g.strokeStyle='#b88a5e';g.lineWidth=2;
 for(let i=0;i<6;i++){g.beginPath();if(horiz){g.moveTo(X+i*8+4,Y);g.lineTo(X+i*8+4,Y+TILE)}else{g.moveTo(X,Y+i*8+4);g.lineTo(X+TILE,Y+i*8+4)}g.stroke()}
 g.fillStyle='#a5764f';if(tAt(tx,ty-1)===T.WATER)g.fillRect(X,Y,TILE+1,5);if(tAt(tx,ty+1)===T.WATER)g.fillRect(X,Y+TILE-5,TILE+1,5);if(tAt(tx-1,ty)===T.WATER)g.fillRect(X,Y,5,TILE+1);if(tAt(tx+1,ty)===T.WATER)g.fillRect(X+TILE-5,Y,5,TILE+1)}
 if(ZTINT){g.save();g.globalCompositeOperation=ZTINT[1];g.fillStyle=ZTINT[0];g.fillRect(cx*CPX,cy*CPX,CPX,CPX);g.restore()}
 return c;
}function mmBuild(){mmImg.width=MW;mmImg.height=MH;if(!leg90()&&district91.length)return paintMap91();{const g=mmImg.getContext('2d');for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){g.fillStyle=COL[tAt(x,y)][0];g.fillRect(x,y,1,1)}g.fillStyle='rgba(232,128,110,.9)';obs.forEach(o=>{if(o.k==='house'||o.k==='hall'||o.k==='stall'||o.k==='pav')g.fillRect(o.x/TILE,o.y/TILE,o.w/TILE,o.h/TILE)})}}
const hexA=(h,a)=>'rgba('+parseInt(h.slice(1,3),16)+','+parseInt(h.slice(3,5),16)+','+parseInt(h.slice(5,7),16)+','+a+')';
const isPS=g=>!!g&&(g.isP||!!g.party);
const repOf=k=>(W3.rep[k]|0);
function repAdd(k,v,why){if(!SCH[k]||!v)return;const o=repOf(k),n=clamp(o+v,-100,100);W3.rep[k]=n;if(P&&n!==o){txt(P.x,P.y-96,SCH[k].sh+' '+(v>0?'+':'')+v,v>0?'#9ff0b0':'#ff9a8a',14);feed('ชื่อเสียงกับ'+SCH[k].n+' '+(v>0?'+':'')+v+(why?' ('+why+')':'')+' = '+n,true)}wSave()}
function repTag(k){if(P&&k===P.sc)return['สำนักของท่าน','#5fd38a'];const r=repOf(k);return r<=-50?['ไล่ล่าท่าน','#ff5a4a']:r<=-20?['เป็นศัตรู','#ff9a6a']:r>=20?['เป็นมิตร','#7fd6ff']:['เป็นกลาง','#cfc6b8']}
/* palette and derived world state for the zone that is loaded */
function zonePal(){const th=TH[Z.th]||{},pal=th.pal||{};for(const k in COL0)COL[k]=COL0[k].slice();for(const k in PK)if(pal[k])COL[PK[k]]=pal[k].slice();
 BRICK.length=0;BRICK.push(...(pal.br||BRICK0));STONE.length=0;STONE.push(...(pal.st||STONE0));ZTINT=th.tint||null;ZAMB=th.amb||null}
function zoneDerived(){
 DOBS.length=0;for(const o of obs){const d=DHP[o.k];if(d&&!inBase(o.x,o.y)){o.hp=o.mhp=d[0];o.regrow=d[1];o.broken=false;o.hitT=0;o.wobT=0;o.regrowT=0;DOBS.push(o)}}
 LAMPS.length=0;for(const o of obs){if(o.k==='hall')LAMPS.push({x:o.x+o.w/2,y:o.y+o.h+26,r:170});else if(o.k==='house')LAMPS.push({x:o.x+o.w/2,y:o.y+o.h+20,r:120});else if(o.k==='stall')LAMPS.push({x:o.x+o.w/2,y:o.y+o.h+16,r:105});else if(o.k==='pav')LAMPS.push({x:o.x+o.w/2,y:o.y+o.h+16,r:130});else if(o.k==='lampP')LAMPS.push({x:o.x,y:o.y+6,r:o.lk==='torch'?150:135,spirit:o.lk==='spirit'})}
 DUM=obs.filter(o=>o.dummy);QIP=qipCalc();
 herbs.length=0;const nh=Math.round(24*MW*MH/6400);for(let i=0;i<nh;i++){const s=freeSpot();const tx=Math.floor(s.x/TILE),ty=Math.floor(s.y/TILE);herbs.push({x:s.x,y:s.y,k:near(tx,ty,[T.WATER],2)||Math.random()<.3?'qi':'hp',on:true,t:0,ph:Math.random()*6})}
 clouds.length=0;for(let i=0;i<7;i++)clouds.push({x:Math.random()*WW,y:Math.random()*WH,rx:rand(220,420),ry:rand(120,220),v:rand(12,22)});
 projs.length=0;slams.length=0;fxs.length=0;drops.length=0;ghosts.length=0;texts.length=0;
 chunks.clear();if(!leg90()&&typeof ground91!=='undefined')ground91=null;mmBuild();
}
/* moving between zones */
function arriveAt(g){const c=WW/2,dx=c-g.x,dy=c-g.y,l=Math.hypot(dx,dy)||1;return spotNear(g.x+dx/l*130,g.y+dy/l*130,40)}
function warpTo(id,mode){if(!ZONES[id])return false;const from=ZID;
 genZone(id);SAFEON=!!(P&&P.sc&&Z.sect===P.sc);Z.aggro={};zonePal();zoneDerived();
 let at=null;
 if(mode==='gate'){const g=GATES.find(q=>q.to===from);if(g)at=arriveAt(g)}
 if(!at&&P&&Z.t==='sect'&&Z.sect!==P.sc&&GATES[0])at=arriveAt(GATES[0]);
 if(!at)at={x:SP.x,y:SP.y};
 if(P){P.x=at.x;P.y=at.y;P.kx=P.ky=0;P.vx=P.vy=0;P.qgRun=false;P.airT=0;P.vaultT=0;camX=P.x;camY=P.y;W3.vis[id]=1;applyStats(P);P.hp=Math.min(P.hp,P.mhp)}
 populate();for(const m of PARTY)applyStats(m);
 warpCd=1.5;innerWarnT=0;W3.z=id;
 if(P&&mode!=='silent'){const own=Z.sect&&Z.sect===P.sc;toast(Z.n,Z.t==='sect'?(own?'สำนักของท่าน · เขตปลอดภัย':'ชื่อเสียงกับสำนักนี้ '+repOf(Z.sect)+' · '+repTag(Z.sect)[0]):Z.bonus?Z.bn:FACTN[Z.fac]+(FACT[P.sc]===Z.fac?' · ถิ่นของฝ่ายท่าน':' · ระวัง ผู้คุมจะโจมตีท่าน'))}
 updZn();if(P)wSave();return true}
function zoneEnter(){let id=W3.z&&ZONES[W3.z]?W3.z:'sect_'+P.sc;W3.z=null;
 PARTY.length=0;for(const s of W3.party||[]){if(s&&s.sc===P.sc&&SCH[s.sc]&&PARTY.length<2){const m=mkNpc(s.sc,s.L||4,'disciple',null,null,PARTY.length);if(s.name)m.name=String(s.name).slice(0,24);m.gd=s.gd==='f'?'f':'m';toParty(m)}}
 warpTo(id,'load')}
function toParty(m){m.npc=false;m.party=true;m.anchor=null;m.rank='party';m.hpMul=1;applyStats(m);m.hp=Math.min(m.hp,m.mhp)||m.mhp;if(m.ai){m.ai.tg=null;m.ai.wp=null;m.ai.aggro=360}PARTY.push(m)}
function inviteNear(){if(!P||P.dead||PARTY.length>=2||Z.sect!==P.sc)return false;let m=null,bd=130;for(const g of fighters){if(!g.npc||g.dead||g.home!==P.sc||g.rank!=='disciple'||g.temp)continue;const d=Math.hypot(g.x-P.x,g.y-P.y);if(d<bd){bd=d;m=g}}
 if(!m)return false;toParty(m);say(m,'ศิษย์น้อมรับคำสั่ง!');toast('ศิษย์ร่วมทีม',m.name+' ร่วมทาง ('+PARTY.length+'/2)');sfx('pick');wSave();return true}
function dismiss(i){const m=PARTY.splice(i,1)[0];if(m){const j=fighters.indexOf(m);if(j>=0)fighters.splice(j,1)}wSave()}
function fastTravel(id){if(!P||!ZONES[id])return'ไม่พบแผนที่';if(id===ZID)return'ท่านอยู่ที่นี่แล้ว';if(!W3.vis[id])return'ต้องเคยเดินทางไปถึงก่อน';
 if(!P.devNoCd){const lc=Math.max(P.lastCombat||-99,P.lastHurt||-99);if(gt-lc<5)return'ต้องพ้นการต่อสู้ 5 วิ';if(ftCd>0)return'เดินทางเร็วได้อีกใน '+Math.ceil(ftCd)+' วิ'}
 ftCd=45;warpQ={id,mode:'fast'};return''}
/* per-frame world logic */
function w3Tick(dt){
 if(!leg90()&&U86K.actExit86?.active){
  U86K.actExit86.left-=dt;
  if(U86K.actExit86.left<=0)U86K.exitActivityNow86(true);
  else U86K.updateActExitBar86(false);
 }
 if(!leg90()&&(pin91||marker91&&!marker91.hidden))guide91();
 if(warpCd>0)warpCd-=dt;if(ftCd>0)ftCd-=dt;
 repT+=dt;if(repT>=15){repT-=15;for(const k in W3.rep){const v=W3.rep[k];if(v)W3.rep[k]=v>0?v-1:v+1}}
 for(const f of fighters)if(f.lsT>0){f.lsT-=dt;if(f.lsT<=0){f.lsT=0;f.lsF=0}}
 if(P&&P.sc&&fighters.includes(P)){
  const sf=Z.sect===P.sc;if(SAFEON!==sf)SAFEON=sf;
  for(let i=PARTY.length-1;i>=0;i--)if(PARTY[i].sc!==P.sc)dismiss(i);
  if(state==='play'&&!P.dead){
   if(Z.bonus==='regen')for(const f of fighters){if(f.dead||!(f.isP||f.party))continue;f.hp=Math.min(f.mhp,f.hp+(f.med?9:gt-f.lastHurt>5?2.5:0)*.25*(f.hpRM||1)*dt);f.qi=Math.min(f.mqi,f.qi+(f.med?16:5)*.25*(f.qiRM||1)*dt);f.qg=Math.min(f.mQg,f.qg+3*dt)}
   if(Z.t==='sect'&&Z.sect!==P.sc&&inBase(P.x,P.y)){if(innerWarnT<=0){toast('เขตหวงห้าม',nightNow()?'ยามค่ำคืน · หลบสายตาผู้คุม แล้วไปสืบข่าวที่แท่นคัมภีร์':SCH[Z.sect].n+' จะโจมตีผู้บุกรุก');innerWarnT=12}}
   if(innerWarnT>0)innerWarnT-=dt;
   if(!warpQ&&warpCd<=0)for(const g of GATES){if(Math.hypot(P.x-g.x,P.y-g.y)<56){warpQ={id:g.to,mode:'gate'};break}}
  }
  if(warpQ&&state!=='title'){const q=warpQ;warpQ=null;warpTo(q.id,q.mode)}
 }
 invBtn();
}
let znS='';
function invBtn(){const b=$('bInv');if(!b)return;let on=false;if(P&&state==='play'&&!P.dead&&PARTY.length<2&&Z.sect===P.sc){for(const g of fighters)if(g.npc&&!g.dead&&g.home===P.sc&&g.rank==='disciple'&&!g.temp&&Math.hypot(g.x-P.x,g.y-P.y)<130){on=true;break}}
 if(b._on!==on){b._on=on;b.classList.toggle('hide',!on)}}

/* ==== [Claude 8.7] BEGIN 08f-merge (code that lived in 08f up to v8.6.16; installed by 08f in the old order) ==== */
/* [B26] blocked() รัศมีเริ่มต้น · was 08f lines 207–213 */
function m87_blockedRadius(K) {
 'use strict';
 var isOn = K.isOn;
 var _blk86;
 return function () {
 /* [B26] Fix 06s wind2 Lv.15 wall-slam calling blocked(x, y) without radius r (NaN bug in 03-world-maps.js) */
 if (typeof blocked === 'function') {
 _blk86 = blocked;
 blocked = function (x, y, r) {
 if (isOn() && r === undefined) return _blk86.call(this, x, y, 14);
 return _blk86.apply(this, arguments);
 };
 }
 };
}

/* [F12] ทะเบียนแมพกิจกรรม · was 08f lines 5689–5714 */
function m87_actZones(K) {
 'use strict';
 var isOn = K.isOn;
 var _dgOf86f12;
 function isDedicatedActZone86(id) {
 return id === 'war_fortress' || id === 'event_grandwar';
 }
 K.export({ isDedicatedActZone86: isDedicatedActZone86 });
 return function () {
 /* ============================================================================
 * [F12] DEDICATED ACTIVITY INSTANCE MAPS + UNIFIED 30s POST-ACTIVITY
 * AUTO-WARP COUNTDOWN & EXIT ENVOY NPC (`ทูตนำทางออกกิจกรรม`)
 * ============================================================================ */
 K.ACT_EXIT_SEC86 = 30;
 K.ACT_ZONES86 = {
 war_fortress: {
 n: 'สมรภูมิปราการสามธง', t: 'dg', dg: true, warZone: true, sz: 68,
 wx: 50, wy: 50, seed: 307, th: 'city', sub: [], L: [], fac: null,
 minL: 1, lv: 8, maxR: 0, mob: ['cloud'], boss: 'cloud', bn: 'แม่ทัพอัคคี', mat: [], from: 'city_center'
 },
 event_grandwar: {
 n: 'ทุ่งสังหารธรรมะ-อธรรม', t: 'dg', dg: true, gwarZone: true, sz: 60,
 wx: 50, wy: 50, seed: 313, th: 'peakO', sub: [], L: [], fac: null,
 minL: 1, lv: 10, maxR: 0, mob: ['cloud'], boss: 'cloud', bn: 'แม่ทัพใหญ่', mat: [], from: 'city_center'
 }
 };
 for(const zone of Object.values(K.ACT_ZONES86))size91(zone,112);
 /* Register dedicated activity maps in dgOf() so genZone() recognizes them natively */
 if (typeof dgOf === 'function') {
 _dgOf86f12 = dgOf;
 dgOf = function (id) {
 if ((isOn()||leg90()) && K.ACT_ZONES86[id]) return K.ACT_ZONES86[id];
 return _dgOf86f12.apply(this, arguments);
 };
 }
 };
}

/* [F12] แมพ war_fortress + event_grandwar, wSave/respawn · was 08f lines 5765–6015 */
function m87_activityMaps(K) {
 'use strict';
 var isOn = K.isOn;
 var captureOverworldReturn86 = K.lazy('captureOverworldReturn86'), isDedicatedActZone86 = K.lazy('isDedicatedActZone86'), syncBuildingsAndGrid86 = K.lazy('syncBuildingsAndGrid86');
 var _gz86act, _zd86act, _ws86act, _rs86act;
 /* Build Reachability Grid helper (mirrors 03-world-maps.js flood-fill) */
 function rebuildReachGrid86() {
 try {
 if (typeof RW !== 'number' || typeof RS !== 'number' || typeof SP !== 'object' || !SP || typeof blocked !== 'function') return;
 var g = new Uint8Array(RW * RW);
 var sx = Math.max(0, Math.min(RW - 1, Math.floor(SP.x / RS)));
 var sy = Math.max(0, Math.min(RW - 1, Math.floor(SP.y / RS)));
 var q = [[sx, sy]];
 g[sy * RW + sx] = 1;
 while (q.length) {
 var cur = q.pop();
 var x = cur[0], y = cur[1];
 var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
 for (var di = 0; di < 4; di++) {
 var nx = x + dirs[di][0], ny = y + dirs[di][1];
 if (nx < 0 || ny < 0 || nx >= RW || ny >= RW || g[ny * RW + nx]) continue;
 if (blocked(nx * RS + 12, ny * RS + 12, 14)) continue;
 g[ny * RW + nx] = 1;
 q.push([nx, ny]);
 }
 }
 reachG = g;
 } catch (e) {}
 }
 /* Custom Dedicated Map 1: 30v30 3-Lane Guild War Fortress (`war_fortress`, 68x68) */
 function buildWarFortressMap86() {
 if (typeof map === 'undefined' || typeof T !== 'object' || typeof TILE !== 'number') return;
 var S = MW; // 68
 var setTile = function (tx, ty, v) { if (tx >= 0 && ty >= 0 && tx < S && ty < S) map[ty * S + tx] = v; };
 var fillRect = function (x0, y0, w, h, v) { for (var y = y0; y < y0 + h; y++) for (var x = x0; x < x0 + w; x++) setTile(x, y, v); };
 var makeRoad = function (x0, y0, x1, y1, wd) {
 var steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
 for (var i = 0; i <= steps; i++) {
 var rx = Math.round(x0 + (x1 - x0) * (i / steps));
 var ry = Math.round(y0 + (y1 - y0) * (i / steps));
 for (var dy = -Math.floor(wd / 2); dy <= Math.floor(wd / 2); dy++) {
 for (var dx = -Math.floor(wd / 2); dx <= Math.floor(wd / 2); dx++) {
 var tx = rx + dx, ty = ry + dy;
 if (tx < 2 || ty < 2 || tx >= S - 2 || ty >= S - 2) continue;
 var cur = map[ty * S + tx];
 if (cur === T.FLOOR) continue;
 setTile(tx, ty, (cur === T.WATER || cur === T.BRIDGE) ? T.BRIDGE : T.PATH);
 }
 }
 }
 };

 map.fill(T.GRASS);
 obs.length = 0;
 grid.clear();
 ZSUB = [];
 GATES = [];
 VIL = null;
 LAKE = null;

 /* Outer cliff borders */
 fillRect(0, 0, S, 2, T.ROCK);
 fillRect(0, S - 2, S, 2, T.ROCK);
 fillRect(0, 0, 2, S, T.ROCK);
 fillRect(S - 2, 0, 2, S, T.ROCK);

 /* Outer tactical forest flanks */
 fillRect(4, 4, 15, 10, T.FOREST);
 fillRect(S - 19, 4, 15, 10, T.FOREST);
 fillRect(4, S - 14, 15, 10, T.FOREST);
 fillRect(S - 19, S - 14, 15, 10, T.FOREST);

 /* Two scenic vertical battlefield moats/streams with wide bridges */
 for (var sy = 3; sy < S - 3; sy++) {
 var offW = Math.round(Math.sin(sy * 0.14) * 1.1);
 setTile(22 + offW, sy, T.WATER); setTile(23 + offW, sy, T.WATER);
 setTile(44 - offW, sy, T.WATER); setTile(45 - offW, sy, T.WATER);
 }

 /* West Blue Fortress Base (tx 5..12, ty 29..38) & East Red Fortress Base (tx 55..62, ty 29..38) */
 fillRect(5, 29, 8, 10, T.FLOOR);
 fillRect(S - 13, 29, 8, 10, T.FLOOR);

 /* 3 Grand Capture Banner Plazas (North / Center / South) */
 var cx = 34, ny = 15, cy = 34, syP = 53;
 fillRect(cx - 4, ny - 3, 9, 7, T.FLOOR);
 fillRect(cx - 5, cy - 4, 11, 9, T.FLOOR);
 fillRect(cx - 4, syP - 3, 9, 7, T.FLOOR);

 /* 3 Horizontal Lanes (with wide 4-tile bridges automatically crossing streams) */
 makeRoad(12, 34, cx, cy, 4);
 makeRoad(cx, cy, S - 13, 34, 4);
 makeRoad(10, 29, 14, ny, 3); makeRoad(14, ny, cx, ny, 3);
 makeRoad(cx, ny, S - 15, ny, 3); makeRoad(S - 15, ny, S - 11, 29, 3);
 makeRoad(10, 39, 14, syP, 3); makeRoad(14, syP, cx, syP, 3);
 makeRoad(cx, syP, S - 15, syP, 3); makeRoad(S - 15, syP, S - 11, 39, 3);
 /* Central vertical rotation highway connecting North <-> Center <-> South */
 makeRoad(cx, ny + 3, cx, cy - 4, 3);
 makeRoad(cx, cy + 4, cx, syP - 3, 3);

 /* Fortress Camp Walls (open toward battlefield) + Signs + Torches */
 var bx0 = 5 * TILE, by0 = 29 * TILE, bw = 8 * TILE, bh = 10 * TILE;
 addObs({ k: 'wall', x: bx0, y: by0, w: bw, h: 16 });
 addObs({ k: 'wall', x: bx0, y: by0 + bh - 16, w: bw, h: 16 });
 addObs({ k: 'wall', x: bx0, y: by0, w: 16, h: bh });
 addObs({ k: 'sign', x: bx0 + bw - 18, y: by0 + 28, r: 8, txt: 'ค่ายทัพคราม (จุดเกิดฝ่ายเรา)', col: '#4fc3f7' });

 var rx0 = (S - 13) * TILE, ry0 = 29 * TILE;
 addObs({ k: 'wall', x: rx0, y: ry0, w: bw, h: 16 });
 addObs({ k: 'wall', x: rx0, y: ry0 + bh - 16, w: bw, h: 16 });
 addObs({ k: 'wall', x: rx0 + bw - 16, y: ry0, w: 16, h: bh });
 addObs({ k: 'sign', x: rx0 + 18, y: ry0 + 28, r: 8, txt: 'ค่ายทัพอัคคี (จุดเกิดศัตรู)', col: '#ff5a5f' });

 /* Ornamental war torches around the 3 plazas (outside combat centers) */
 [
 [(cx - 4.4) * TILE, (ny - 3.4) * TILE], [(cx + 5.4) * TILE, (ny - 3.4) * TILE],
 [(cx - 5.4) * TILE, (cy - 4.4) * TILE], [(cx + 6.4) * TILE, (cy - 4.4) * TILE],
 [(cx - 5.4) * TILE, (cy + 5.4) * TILE], [(cx + 6.4) * TILE, (cy + 5.4) * TILE],
 [(cx - 4.4) * TILE, (syP + 4.4) * TILE], [(cx + 5.4) * TILE, (syP + 4.4) * TILE]
 ].forEach(function (pt) {
 addObs({ k: 'lampP', lk: 'torch', x: pt[0], y: pt[1], r: 7 });
 });

 /* Sparse outer decorative pines (strictly away from lanes/plazas) */
 for (var ty = 4; ty < S - 4; ty += 3) {
 for (var tx = 4; tx < S - 4; tx += 3) {
 if (map[ty * S + tx] !== T.FOREST) continue;
 addObs({ k: 'pine', x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE, r: 13, s: 1.0 });
 }
 }

 SECT = { x: cx - 5, y: cy - 4, w: 11, h: 9 };
 SX = SECT.x * TILE; SY = SECT.y * TILE; SW = SECT.w * TILE; SH = SECT.h * TILE;
 SP.x = (cx + 0.5) * TILE;
 SP.y = (cy + 0.5) * TILE;
 rebuildReachGrid86();
 }
 /* Custom Dedicated Map 2: Grand War Symmetrical Battlefield (`event_grandwar`, 60x60) */
 function buildGrandWarMap86() {
 if (typeof map === 'undefined' || typeof T !== 'object' || typeof TILE !== 'number') return;
 var S = MW; // 60
 var setTile = function (tx, ty, v) { if (tx >= 0 && ty >= 0 && tx < S && ty < S) map[ty * S + tx] = v; };
 var fillRect = function (x0, y0, w, h, v) { for (var y = y0; y < y0 + h; y++) for (var x = x0; x < x0 + w; x++) setTile(x, y, v); };

 map.fill(T.GRASS);
 obs.length = 0;
 grid.clear();
 ZSUB = [];
 GATES = [];
 VIL = null;
 LAKE = null;

 fillRect(0, 0, S, 2, T.ROCK);
 fillRect(0, S - 2, S, 2, T.ROCK);
 fillRect(0, 0, 2, S, T.ROCK);
 fillRect(S - 2, 0, 2, S, T.ROCK);

 /* Wide central battleground + West Orthodox & East Evil camps */
 var c = S >> 1; // 30
 fillRect(c - 13, c - 11, 26, 22, T.PATH);
 fillRect(c - 7, c - 6, 14, 12, T.FLOOR);
 fillRect(5, c - 5, 7, 10, T.FLOOR);
 fillRect(S - 12, c - 5, 7, 10, T.FLOOR);
 fillRect(12, c - 2, 6, 4, T.PATH);
 fillRect(S - 18, c - 2, 6, 4, T.PATH);

 addObs({ k: 'sign', x: 10 * TILE, y: (c - 4) * TILE, r: 8, txt: 'ทัพฝ่ายธรรมะ', col: '#69d2ff' });
 addObs({ k: 'sign', x: (S - 10) * TILE, y: (c - 4) * TILE, r: 8, txt: 'ทัพฝ่ายอธรรม', col: '#ff6b72' });
 [
 [(c - 7) * TILE, (c - 6) * TILE], [(c + 7) * TILE, (c - 6) * TILE],
 [(c - 7) * TILE, (c + 6) * TILE], [(c + 7) * TILE, (c + 6) * TILE],
 [12 * TILE, (c - 4) * TILE], [12 * TILE, (c + 4) * TILE],
 [(S - 12) * TILE, (c - 4) * TILE], [(S - 12) * TILE, (c + 4) * TILE]
 ].forEach(function (pt) {
 addObs({ k: 'lampP', lk: 'torch', x: pt[0], y: pt[1], r: 7 });
 });

 SECT = { x: c - 7, y: c - 6, w: 14, h: 12 };
 SX = SECT.x * TILE; SY = SECT.y * TILE; SW = SECT.w * TILE; SH = SECT.h * TILE;
 SP.x = (c + 0.5) * TILE;
 SP.y = (c + 0.5) * TILE;
 rebuildReachGrid86();
 }
 return function () {
 /* Hook genZone so `war_fortress` & `event_grandwar` build their dedicated layouts */
 if (typeof genZone === 'function') {
 _gz86act = genZone;
 genZone = function (id) {
 var r = _gz86act.apply(this, arguments);
 try {
 if (isOn()||leg90()) {
 if (!leg90() && flags91.length) return r;
 if (id === 'war_fortress') buildWarFortressMap86();
 else if (id === 'event_grandwar') buildGrandWarMap86();
 }
 } catch (e) {}
 return r;
 };
 }
 install91();
 /* Strip gather nodes & default dexit portal inside war_fortress / event_grandwar */
 if (typeof zoneDerived === 'function') {
 _zd86act = zoneDerived;
 zoneDerived = function () {
 var r = _zd86act.apply(this, arguments);
 try {
 if (isOn() && isDedicatedActZone86(ZID) && typeof obs !== 'undefined' && Array.isArray(obs)) {
 var changed = false;
 for (var i = obs.length - 1; i >= 0; i--) {
 if (obs[i] && (obs[i].k === 'node' || obs[i].k === 'dexit')) {
 obs.splice(i, 1);
 changed = true;
 }
 }
 if (changed) syncBuildingsAndGrid86();
 }
 } catch (e) {}
 return r;
 };
 }
 /* Never save temporary activity instance IDs (`war_fortress` / `event_grandwar`) to localStorage */
 if (typeof wSave === 'function') {
 _ws86act = wSave;
 wSave = function () {
 if (isOn() && typeof ZID === 'string' && isDedicatedActZone86(ZID)) {
 var realZ = ZID;
 var ret = captureOverworldReturn86();
 ZID = ret.zone || 'city_center';
 try { return _ws86act.apply(this, arguments); }
 finally { ZID = realZ; }
 }
 return _ws86act.apply(this, arguments);
 };
 }
 /* Keep player inside activity map on respawn (never auto-warp to sect mid-activity or during 30s grace!) */
 if (typeof respawn === 'function') {
 _rs86act = respawn;
 respawn = function (f) {
 var r = _rs86act.apply(this, arguments);
 try {
 if (isOn() && f && f.isP && typeof Z === 'object' && Z && Z.dg) {
 if (typeof warpQ !== 'undefined' && warpQ && warpQ.mode === 'home') warpQ = null;
 if (ZID === 'war_fortress' && typeof WAR84 === 'object' && WAR84 && WAR84.match && WAR84.match.bases && WAR84.match.bases.blue) {
 var bSp = (typeof spotNear === 'function') ? spotNear(WAR84.match.bases.blue.x, WAR84.match.bases.blue.y, 70) : WAR84.match.bases.blue;
 f.x = bSp.x; f.y = bSp.y;
 } else if (typeof SP === 'object' && SP) {
 f.x = SP.x; f.y = SP.y;
 }
 if (typeof camX === 'number') { camX = f.x; camY = f.y; }
 }
 } catch (e) {}
 return r;
 };
 }
 };
}
/* ==== [Claude 8.7] END 08f-merge ==== */

// The detached mmImg canvas is shared by drawMM and the large map.
function paintMap91(){
 const g=mmImg.getContext('2d'),img=g.createImageData(MW,MH);
 const data=new Uint32Array(img.data.buffer);
 for(let i=0;i<8;i++){g.fillStyle=COL[i][0];g.fillRect(i,0,1,1)}
 const palette=new Uint32Array(g.getImageData(0,0,8,1).data.buffer);
 for(let i=0;i<data.length;i++)data[i]=palette[map[i]];
 g.putImageData(img,0,0);
 for(const o of obs)if(o.w){
  g.fillStyle=o.k==='wall'?'#483f56':'#ae6557';
  g.fillRect(o.x/TILE,o.y/TILE,Math.max(1,o.w/TILE),Math.max(1,o.h/TILE));
 }
}
function detail91(g,x0,y0,x1,y1){
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
  const t=tAt(x,y),X=x*TILE,Y=y*TILE;
  if(t===T.WATER){
   let depth=4;
   for(const [a,b] of RING.slice(0,4)){
    for(let d=1;d<=3;d++){
     const n=tAt(x+a*d,y+b*d);
     if(n===T.WATER||n===T.BRIDGE)continue;
     depth=Math.min(depth,d);
     if(d===1){
      g.fillStyle='#ffefccaf';
      g.fillRect(X+(a>0?43:0),Y+(b>0?43:0),a?5:48,b?5:48);
     }
     break;
    }
   }
   g.fillStyle=['','#94f0dd66','#43a9b24a','#176c9d55','#18438777'][depth];
   g.fillRect(X,Y,48,48);
  }else if(t===T.ROCK&&tAt(x,y+1)!==T.ROCK){
   for(let i=0;i<3;i++){
    g.fillStyle=['#76688299','#574b70b0','#392b493d'][i];
    g.fillRect(X,Y+32+i*8,48,8);
   }
  }else if(t===T.FLOOR||t===T.PATH&&roads91[y*MW+x]===5){
   g.fillStyle=t===T.FLOOR?'#fff1d885':'#eee5cf99';
   g.fillRect(X+1,Y+1,46,46);
   g.fillStyle='#71604e55';g.fillRect(X,Y+46,48,2);
   g.fillStyle='#ffffff88';g.fillRect(X,Y,48,2);
  }
 }
}
function travel91(p){
 if(leg90()||!stones91.includes(p)||!P||P.dead||state!=='play'||warpQ)return false;
 if(gt-Math.max(P.lastCombat??-99,P.lastHurt??-99)<5||P.inCombat===true||P.combatT>0)return false;
 if(blocked(p.x,p.y,P.r||14)||!reachOk(p.x,p.y))return false;
 P.x=camX=p.x;P.y=camY=p.y;
 P.kx=P.ky=P.vx=P.vy=P.airT=P.vaultT=0;P.qgRun=false;
 pin91=null;warpCd=1.5;
 return true;
}
function guide91(){
 if(!marker91&&!pin91)return;
 if(!marker91){
  marker91=document.createElement('div');
  marker91.style.cssText='position:fixed;top:12%;left:50%;transform:translateX(-50%);background:#14232ede;color:#ffda81;padding:6px 14px;border-radius:18px;pointer-events:none;z-index:9900';
  document.body.append(marker91);
 }
 if(!P||leg90()||!pin91||state!=='play'){marker91.hidden=true;return}
 const dx=pin91.x-P.x,dy=pin91.y-P.y,d=Math.hypot(dx,dy);
 if(d<48){pin91=null;marker91.hidden=true;return}
 marker91.hidden=false;
 marker91.textContent='→↘↓↙←↖↑↗'[(Math.round(Math.atan2(dy,dx)*4/Math.PI)+8)%8]+' '+Math.ceil(d/TILE)+' ช่อง';
}
function toggleMap91(){
 if(panel91){panel91.remove();panel91=null;return}
 if(leg90()||!district91.length||state!=='play'||!P)return;
 const el=t=>document.createElement(t),box=panel91=el('section'),canvas=el('canvas'),hint=el('div');
 box.style.cssText='position:fixed;inset:0;z-index:99999;background:#101e2af5;color:#f9e5bc;text-align:center;overflow:auto;padding:2vh 0;font:15px sans-serif;touch-action:pan-y';
 canvas.width=canvas.height=800;
 canvas.style.cssText='display:block;width:min(96vw,72vh);height:auto;margin:8px auto;cursor:crosshair;border:1px solid #ba9760';
 function button(label,click){
  const b=el('button');b.textContent=label;b.onclick=click;
  b.style.cssText='display:inline-block;position:static;width:auto;height:auto;padding:8px;margin:3px;background:#254554;color:#fff2c8;border:1px solid #bb985d;border-radius:7px';
  box.append(b);
 }
 box.append(Z.n+'  ·  ');button('ปิด ×',toggleMap91);
 hint.textContent='แตะเพื่อปักหมุด · สีขาว ตัวเรา · สีม่วง NPC · สีทอง ม้าด่วน';
 box.append(canvas,hint);
 for(const p of stones91)button('ไป '+p.n,()=>{
  if(travel91(p))toggleMap91();
  else hint.textContent='เดินทางไม่ได้ ต้องพ้นการต่อสู้ 5 วินาที';
 });
 for(const ev of ['pointerdown','mousedown','click','touchstart'])box.addEventListener(ev,e=>e.stopPropagation());
 document.body.append(box);
 const g=canvas.getContext('2d'),k=800/WW;
 g.imageSmoothingEnabled=false;g.drawImage(mmImg,0,0,800,800);
 function dot(p,color,r){
  g.beginPath();g.arc(p.x*k,p.y*k,r,0,TAU);g.fillStyle=color;g.fill();g.strokeStyle='#302c38';g.lineWidth=2;g.stroke();
 }
 g.textAlign='center';g.font='bold 23px sans-serif';
 for(const p of district91){
  const x=clamp(p.x*k,85,715),y=p.y*k-18;
  g.strokeStyle='#182536';g.lineWidth=6;g.strokeText(p.n,x,y);g.fillStyle='white';g.fillText(p.n,x,y);
 }
 for(const p of GATES)dot(p,'#75ffff',6);
 for(const p of stones91)dot(p,'#ffd24c',12);
 for(const p of [...fighters,...obs])if(!p.dead&&(p.npc||p.k==='npc'||p.k==='npc85'||p.k==='jh67npc'||p.dummy))dot(p,'#c586ff',5);
 if(pin91)dot(pin91,'#ff4934',9);
 dot(P,'white',6);
 canvas.onclick=e=>{
  const r=canvas.getBoundingClientRect();
  pin91={x:(e.clientX-r.left)*WW/r.width,y:(e.clientY-r.top)*WH/r.height};
  toggleMap91();guide91();
 };
}
if(typeof window!=='undefined'&&window.addEventListener){
 function handleMap91(e){
  if(leg90()||!district91.length||typeof document==='undefined'||document.body?.classList.contains('uiedit'))return;
  if(e.type==='keydown'){
   if(e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||e.target?.closest?.('input,textarea,select,[contenteditable]'))return;
   if(e.code!=='KeyM'&&e.key?.toLowerCase()!=='m'&&!(panel91&&e.key==='Escape'))return;
  }else if(!e.target?.closest?.('#mm'))return;
  if(state!=='play'&&!panel91)return;
  e.stopImmediatePropagation();e.preventDefault();
  if(!e.repeat)toggleMap91();
 }
 window.addEventListener('keydown',handleMap91,true);
 window.addEventListener('click',handleMap91,true);
}

// Standalone Pages shell still contains the older WAR84 controller.
function installActivities91(){
 const K=U86K;
 K.syncBuildingsAndGrid86??=()=>{
  const saved=obs.splice(0);grid.clear();
  for(const o of saved)addObs(o);
 };
 m87_actZones(K)();m87_actState(K)();m87_actState2(K)();m87_activityMaps(K)();
 K.closeWarResultModal86=()=>document.getElementById('warResult86')?.remove();
 m87_actExit(K)();m87_grandWar(K)();
}
function enterFort91(){
 U86K.warRet86=U86K.captureOverworldReturn86();
 genZone('war_fortress');SAFEON=false;Z.aggro={};
 zonePal();zoneDerived();
 fighters.length=0;fighters.push(P);
}
