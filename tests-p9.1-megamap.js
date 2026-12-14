'use strict';
// Node + Playwright + Chromium. Splice current 01, 03, 05, 06a and 08 into the older
// HTML shell in memory.
const fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const read=p=>fs.readFileSync(p,'utf8');
const src=read('current-modular/03-world-maps.js');
const config=read('current-modular/01-config-data.js');
const entities=read('current-modular/05-entities-ai.js');
const shell=read('index.html');
const marker=name=>{
 const i=shell.indexOf(name);
 assert(i>0,name);
 return shell.lastIndexOf('/* ยุทธภพพเนจร v6',i);
};
new Function(src);
const html0=[
 shell.slice(0,marker('01-config-data.js')), config,
 shell.slice(marker('02-assets-audio.js'),marker('03-world-maps.js')),src,
 shell.slice(marker('04-combat-engine.js'),marker('05-entities-ai.js')),entities,
 read('current-modular/06a-render-anim.js'),shell.slice(marker('06b-render-anim.js'),marker('08-ui-controls.js')), read('current-modular/08-ui-controls.js'),shell.slice(marker('09a-main-loop.js'))
].join('\n');
const html=html0.replace('<script>', '<script>let fixture91=91;Math.random=()=>((fixture91=(Math.imul(fixture91,1664525)+1013904223)>>>0)/4294967296);').replace("\n}\n</script>", "\nwindow.probe91=("+check.toString()+");\n}\n</script>");
async function run(){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)});
 try{
 const page=await browser.newPage({viewport:{width:+process.env.WIDTH||800,height:+process.env.HEIGHT||450}});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.stack));
 await page.setContent(html);
 assert.deepEqual(errors,[]);

 const result=await page.evaluate(()=>window.probe91());
 console.table(result.rows);
 console.log(result.perf, "targets", result.rows.reduce((n,r)=>n+r.targets,0));
 assert.deepEqual(errors,[]);
 assert.equal(result.rows.length,15);
 assert(result.rows.every(r=>!r.missed.length));
 assert(result.perf.terrainMean<12&&result.perf.terrainP95<12&&result.perf.frameMean<12&&result.perf.frameP95<12&&result.perf.genMean<12);
 }finally{await browser.close()}
}
function check(){
 const ok=(b,msg)=>{if(!b)throw Error(msg)};
 const K={isOn:()=>true,lazy:n=>(...a)=>K[n](...a),export:o=>Object.assign(K,o),
  syncBuildingsAndGrid86(){grid.clear();
   const original=obs.splice(0);original.forEach(addObs)}};
 m87_actZones(K)();m87_activityMaps(K)();
 const ids=[...worlds91,'war_fortress','event_grandwar'];
 // FNV-1a over original active tile bytes at main 2b5653e.
 const original={"sect_cloud":1329667181,"sect_iron":2555010048,"sect_moon":3143968332,"sect_jade":2042393544,"sect_fire":3539206495,"sect_phoenix":3993680863,"sect_wind":3685270954,"sect_venom":1191275393,"city_center":1803662515,"city_east":3746613008,"city_west":1106565194,"peak_orthodox":2527027404,"peak_evil":3172442023,"war_fortress":1906620784,"event_grandwar":3652177041};
 ST_LEGACY=true;
 for(const id of ids){
  genZone(id);
  ok(map.slice(0,MW*MH).reduce((h,v)=>Math.imul(h^v,16777619)>>>0,2166136261)===original[id],'layout '+id);
  const expected=id==='war_fortress'?68:id==='event_grandwar'?60:id.startsWith('sect')?80:id.startsWith('city')?64:72;
  ok(MW===expected&&MH===expected&&roadSpeedMul91(SP)===1,'legacy '+id+' '+MW);
 }
 ST_LEGACY=false;
 P=mkF({isP:true,name:'test'});setSchool(P,'cloud');fighters.unshift(P);state='play';
 const rows=[];
 let seed=91;
 Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(const id of ids){
  genZone(id);zonePal();zoneDerived();Object.assign(P,SP);
  populate();
  const war=id==='war_fortress'||id==='event_grandwar';
  const expected=war?160:id.startsWith('sect')||id==='city_center'?224:192;
  ok(MW===expected&&MH===expected&&Z.w===MW&&Z.h===MH&&stones91.length===4&&district91.length===5,id+' size');
  const npcs=[...fighters.filter(f=>f!==P&&!f.dead),...obs.filter(o=>/npc/i.test(o.k))];
  ok(war||npcs.length>0,'empty population '+id);
  const targets=[...npcs,...stones91,...GATES,...flags91];
  for(const o of DOBS)ok(!roads91[(o.y/TILE|0)*MW+(o.x/TILE|0)],'road blocked '+id);
  const at=(x,y)=>roads91[y*MW+x];
  const mid=MW/2;
  for(let dx=-5;dx<5;dx++)ok(at(mid+dx,war?58:32)===(dx>=-3&&dx<3?6:1),'road width '+id);
  if(war)for(const y of [40,80,120])for(let dy=-3;dy<3;dy++)ok(tAt(52,y+dy)===T.BRIDGE,'bridge');
  if(war){
   ok(flags91.length===3,'banners');
   for(const y of [.25,.5,.75])targets.push({x:WW/2,y:WH*y});
   for(const x of [.16,.84])targets.push({x:WW*x,y:WH/2});
  }
  // Independent 24px BFS, using the engine's circle collision instead of reachG.
  const n=WW/24,seen=new Int8Array(n*n),q=new Int32Array(n*n);
  const idx=(x,y)=>Math.floor(x/24)+n*Math.floor(y/24);
  let tail=1;q[0]=idx(SP.x,SP.y);seen[q[0]]=1;
  ok(!blocked(SP.x,SP.y,14),'spawn '+id);
  for(let i=0;i<tail;i++)for(const d of [-1,1,n,-n]){
   const a=q[i]+d;
   if(seen[a])continue;
   const x=(a%n)*24+12,y=(a/n|0)*24+12;
   if(blocked(x,y,14)){seen[a]=-1;continue}
   seen[a]=1;q[tail++]=a;
  }
  function accessible(p){
   if(blocked(p.x,p.y,14))return false;
   for(const dx of [-12,0,12])for(const dy of [-12,0,12]){
    const i=idx(p.x+dx,p.y+dy);
    if(seen[i]!==1)continue;
    const x=i%n*24+12,y=(i/n|0)*24+12;
    if(!blocked((p.x+x)/2,(p.y+y)/2,14))return true;
   }
   return false;
  }
  const missed=targets.filter(p=>!accessible(p)).map(p=>p.name||p.n||p.to||p.k||'flag');
  rows.push({id,MW,npcs:npcs.length,targets:targets.length,missed:missed.join(',')});
  ok(roadSpeedMul91({x:WW/2,y:WH/2,mounted:true})===1.18&&roadSpeedMul91(SP)===1.08&&roadSpeedMul91({x:0,y:0})===1,'speed '+id);
  P.lastCombat=gt;ok(!travel91(stones91[0]),'combat');
  P.lastHurt=P.lastCombat=gt-6;
  for(const p of stones91)ok(travel91(p)&&P.x===p.x&&P.y===p.y,'travel '+id);
 }
 warpTo('sect_cloud','silent');
 const tree=DOBS.find(o=>o.k!=='rock');
 P.rage=0;P.mRage=100;gt=10;
 hitObs(P,tree.x,tree.y,1,1);ok(P.rage>0,'rage');
 tree.broken=true;tree.regrowT=100;todNow.k='night';stepObs(.01);todNow.k='dawn';stepObs(.01);
 ok(!tree.broken,'dawn');
 const press=()=>window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyM',key:'m'}));
 press();ok(panel91,'key');panel91.querySelector('canvas').click();ok(pin91,'pin');
 document.getElementById('mm').click();ok(panel91,'minimap');press();
 const gen=[],frames=[],terrain=[];
 for(let i=0;i<35;i++){
  const t=performance.now();genZone('sect_cloud');
  if(i>=5)gen.push(performance.now()-t);
 }
 zoneDerived();camX=P.x=SP.x;camY=P.y=SP.y;
 // Match the visible chunk loop in 06a. Flush both canvas samples.
 for(let i=0;i<125;i++){
  const x0=SP.x+i*3-cv.width/2,y0=SP.y-cv.height/2;
  const t=performance.now();
  ctx.setTransform(1,0,0,1,-x0,-y0);
  for(let y=Math.floor(y0/CPX);y<=(y0+cv.height)/CPX;y++)
   for(let x=Math.floor(x0/CPX);x<=(x0+cv.width)/CPX;x++)
    ctx.drawImage(chunk(x,y),x*CPX,y*CPX,CPX+.6,CPX+.6);
  drawMM();ctx.getImageData(0,0,1,1);mmc.getImageData(0,0,1,1);
  if(i>=25)terrain.push(performance.now()-t);
 }
 chunks.clear();
 for(let i=0;i<125;i++){
  camX+=3;
  const t=performance.now();render();
  ctx.getImageData(0,0,1,1);
  if(i>=25)frames.push(performance.now()-t);
 }
 const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
 const p95=a=>a.sort((x,y)=>x-y)[Math.floor(.95*a.length)];
 return {rows,perf:{terrainMean:mean(terrain),terrainP95:p95(terrain),genMean:mean(gen),genP95:p95(gen),frameMean:mean(frames),frameP95:p95(frames),resolution:[cv.width,cv.height]}};
}
run().catch(e=>{console.error(e);process.exitCode=1});
