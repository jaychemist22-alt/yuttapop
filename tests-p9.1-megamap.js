'use strict';
// Exercise the checked-in Pages build, with a test entry point inside the game scope.
const fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const read=p=>fs.readFileSync(p,'utf8');
const html0=read('index.html');
for(const name of fs.readdirSync('current-modular').filter(n=>n.endsWith('.js'))){
 const src=read('current-modular/'+name).trimEnd();
 new Function(src);
 assert(html0.includes(src),'stale build '+name);
}
const html=html0.replace('<script>', '<script>let fixture91=91;Math.random=()=>((fixture91=(Math.imul(fixture91,1664525)+1013904223)>>>0)/4294967296);').replace("\n}\n</script>", "\nwindow.probe91=("+check.toString()+");\n}\n</script>");
async function run(){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)});
 try{
 const page=await browser.newPage({viewport:{width:+process.env.WIDTH||1280,height:+process.env.HEIGHT||720}});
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
 await page.close();
 // Measure actual presentation cadence separately from synchronous readbacks.
 const live=await browser.newPage({viewport:{width:1280,height:720}});
 live.on('pageerror',e=>errors.push(e.stack));
 await live.setContent(html0.replace("\n}\n</script>",`\nconst rawTerrain91=terrain91;
 let peak91=0;
 terrain91=function(x,y,s,w,h){
  const t=performance.now();
  rawTerrain91(x,y,s,w,h);
  peak91=Math.max(peak91,performance.now()-t);
 };
 window.cadence91=reset=>{if(reset)peak91=0;return {frame,peak91,y:camY}};\n}\n</script>`));
 await live.locator('#go').click();
 await live.locator('#scl .go').first().click();
 for(const scene of ['world','walk','30v30']){
  const war=scene==='30v30';
  if(war)assert(await live.evaluate(()=>WAR84.startMatch(30)));
  await live.waitForTimeout(1300);
  if(scene==="walk")await live.keyboard.down("w");
  const sample=await live.evaluate(async()=>{
   const t=performance.now(),start=cadence91(true);
   await new Promise(resolve=>setTimeout(resolve,4000));
   const elapsed=performance.now()-t,end=cadence91(),frames=end.frame-start.frame;
   return {frames,elapsed,pan:Math.abs(end.y-start.y),terrainSubmitMax:end.peak91,fps:frames*1000/elapsed,bots:WAR84.match.bots.length};
  });
  console.log(scene,sample);
  if(scene==='walk'){
   await live.keyboard.up('w');
   assert(sample.pan>48,'camera did not travel one tile');
  }
  if(war)assert.equal(sample.bots,59);
 }
 if(process.env.PORTRAITS91){
  const art=await browser.newPage({viewport:{width:1280,height:720}});
  art.on('pageerror',e=>errors.push(e.stack));
  await art.setContent(html0.replace("\n}\n</script>","\nwindow.sheet91=("+sheet91.toString()+");\n}\n</script>"));
  const {image,rig,count}=await art.evaluate(()=>sheet91());
  console.log('Portrait cells',count,'2B',rig);
  fs.writeFileSync(process.env.PORTRAITS91,Buffer.from(image.split(',')[1],'base64'));
  assert.equal(count,40);
  for(const [width,height] of [[1280,720],[390,844],[844,390]]){
   await live.setViewportSize({width,height});
   await live.waitForTimeout(400);
   const bad=await live.evaluate(()=>[...document.querySelectorAll('#mm,#realm,#zn,#hudAct>button,#bP,#bQ,#bW')].filter(el=>{
    const b=el.getBoundingClientRect();
    return b.width&&b.height&&(b.left< -1||b.right>innerWidth+1||b.top< -1||b.bottom>innerHeight+1||
      el.scrollWidth>el.clientWidth+2&&getComputedStyle(el).overflowX==='visible');
   }).map(el=>el.id));
   console.log(width,height,'HUD bounds',bad);
  }
 }
 assert.deepEqual(errors,[]);
 for(const r of result.perf)assert(r.gen<12&&r.terrain<12&&r.frame<12&&r.p95<12,JSON.stringify(r));
 }finally{await browser.close()}
}
function check(){
 const ok=(b,msg)=>{if(!b)throw Error(msg)};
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
  const expected=war?112:id.startsWith('sect')||id==='city_center'?128:112;
  ok(MW===expected&&MH===expected&&Z.w===MW&&Z.h===MH&&stones91.length===4&&district91.length===5,id+' size');
  const npcs=[...fighters.filter(f=>f!==P&&!f.dead),...obs.filter(o=>/npc/i.test(o.k))];
  ok(war||npcs.length>0,'empty population '+id);
  const targets=[...npcs,...stones91,...GATES,...flags91];
  for(const o of DOBS)ok(!roads91[(o.y/TILE|0)*MW+(o.x/TILE|0)],'road blocked '+id);
  const at=(x,y)=>roads91[y*MW+x];
  const mid=MW/2;
  for(let dx=-3;dx<=3;dx++)ok(at(mid+dx,war?42:23)===(dx>=-2&&dx<3?5:1),'road width '+id);
  if(war)for(const y of [28,56,84])for(let dy=-2;dy<3;dy++)ok(tAt(36,y+dy)===T.BRIDGE,'bridge');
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
 // Verify the actual movement path, including the production mount flag.
 const oldRide=RIDE6.on;
 RIDE6.on=true;ok(roadSpeedMul91(P)===1.18,'mounted flag');RIDE6.on=oldRide;
 const stepAt=(x,y)=>{
  P.x=x;P.y=y;
  stepF(P,1/60,{mx:1,my:0,atk:false,cast:null});
  return P.x-x;
 };
 const walk=stepAt(SP.x,SP.y);
 const normal=stepAt(SP.x+5*TILE,SP.y+4*TILE);
 ok(normal>0&&Math.abs(walk/normal-1.08)<.001,'walk '+walk+'/'+normal);
 const oldBot=botI,oldTime=gt;
 let calls=0;
 botI=()=>{calls++;return {mx:1,my:0,cast:'s1',atk:true}};
 const far={x:P.x+1401,y:P.y};
 try{
  for(let i=0;i<60;i++){
   gt=oldTime+i/60;
   const I=worldIntent91(far,1/60);
   if(i%15)ok(!I.cast&&!I.atk,'replayed action');
  }
  ok(calls===4,'4Hz '+calls);
  far.x=P.x+1400;worldIntent91(far,1/60);ok(calls===5,'near AI');
 }finally{botI=oldBot;gt=oldTime}
 ok(startWar()&&ZID==='event_grandwar','grand war entry');
 endWar('cancel');ok(ZID==='sect_cloud','grand war exit');
 const perf=[];
 const mean=a=>+(a.reduce((x,y)=>x+y,0)/a.length).toFixed(2);
 const percentile=a=>+a.sort((x,y)=>x-y)[Math.ceil(a.length*.95)-1].toFixed(2);
 for(const id of ['sect_cloud','war_fortress']){
  const gen=[],terrain=[],frames=[],total=[];
  for(let i=0;i<35;i++){
   const now=performance.now();genZone(id);if(i>=5)gen.push(performance.now()-now);
  }
  warpTo('sect_cloud','silent');
  const war=id==='war_fortress';
  if(war){
   ok(WAR84.startMatch(30)&&ZID===id&&fighters.length===60,'war '+ZID+' '+fighters.length);
   ok(WAR84.match.banners.every(p=>reachOk(p.x,p.y)),'live banners');
  }
  const size=MW,count=fighters.length;
  for(let i=0;i<125;i++){
   const s=scale*dpr*(1+zoomK),w=cv.width/s,h=cv.height/s;
   const x0=P.x+i*2-w/2,y0=P.y-h/2;
   const now=performance.now();
   terrain91(x0,y0,s,cv.width,cv.height);
   drawMM();ctx.getImageData(0,0,1,1);mmc.getImageData(0,0,1,1);
   if(i>=25)terrain.push(performance.now()-now);
  }
  for(let i=0;i<125;i++){
   const now=performance.now();
   update(1/60);updHud();
   const draw=performance.now();
   render();ctx.getImageData(0,0,1,1);
   const done=performance.now();
   ok(visible91.every(inView91),'offscreen sort');
   if(war)ok(fighters.length===60&&WAR84.isActive(),'missing fighters');
   if(i>=25){frames.push(done-draw);total.push(done-now)}
  }
  ok(ZID===id&&(!war||WAR84.isActive()&&fighters.length===60),'match changed '+ZID);
  perf.push({id,size,count,gen:mean(gen),terrain:mean(terrain),frame:mean(frames),p95:percentile(frames),max:Math.max(...frames),overBudget:frames.filter(ms=>ms>=12).length,total:mean(total),total95:percentile(total),totalMax:Math.max(...total)});
  if(war){WAR84.endMatch('cancel');ok(ZID==='sect_cloud','war exit')}
 }
 return {rows,perf};
}
run().catch(e=>{console.error(e);process.exitCode=1});

function sheet91(){
 const keys=Object.keys(SCH).slice(0,8);
 keys.push('Luo Feng','2B');
 const sheet=document.createElement('canvas'),g=sheet.getContext('2d');
 sheet.width=1000;sheet.height=8*192;
 g.fillStyle='#ebeff4';g.fillRect(0,0,sheet.width,sheet.height);
 const prev=ctx,mode=RIG2B.getMode();
 let count=0,rig='not loaded';
 try{
  ctx=g;
  for(const [i,key] of keys.entries()){
   const scKey=i<8?key:'cloud',school=SCH[scKey];
   const f=mkF({sc:scKey,set:0,robe:school.robe,sash:school.sash,wep:school.sets[0].wep,gd:i%2?'f':'m'});
   if(i===8)Object.assign(f,{lfPlay:true,lfSet:'human'});
   if(i===9){RIG2B.setMode('2B');rig=RIG2B.headPart(f)?'loaded':'fallback';}
   for(let j=0;j<4;j++){
    Object.assign(f,{face:j===1?-1:1,fa:[PI/2,PI,-PI/2,0][j],moving:j===1||j===2,walk:j===1?PI/2:-PI/2,parry:j===3,atkDur:.4,atkT:j===3?.25:0,swingT:.15,swing:0});
    g.save();g.translate(i%5*200,Math.floor(i/5)*768+j*192);
    g.beginPath();g.rect(0,0,200,192);g.clip();
    g.fillStyle='#364054';g.font='13px sans-serif';g.fillText(key+(i===9?' '+rig:''),6,15);
    g.translate(100,177);g.scale(2.55,2.55);g.lineJoin=g.lineCap='round';
    drawBody(f,0,false,f.face);g.restore();count++;
   }
  }
 }finally{ctx=prev;RIG2B.setMode(mode)}
 return {image:sheet.toDataURL(),count,rig};
}
