import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import {createRequire} from 'node:module';

import {validateCatalog,validateLoadout,slots,styles} from './src/player-avatar/EquipmentSchema.js';
import {pose,directions,frames} from './src/player-avatar/AvatarRig.js';
const root=new URL('./',import.meta.url);
const catalog=validateCatalog(JSON.parse(fs.readFileSync(new URL('src/player-avatar/equipment-catalog.json',root))));
const invalid=[
  c=>c.items.push(c.items[0]), c=>c.items[2].anchor.x=5,c=>c.items[3].stats.yang=NaN,
  c=>c.items[1].slot='unknown', c=>c.items[0].weaponClass='staff',c=>c.items[1].foo=1,
  c=>c.items[0].sheets.main='../a.png', c=>c.items[1].sheets.off='x.png'
];
for(const mutate of invalid){
  const data=structuredClone(catalog);mutate(data);assert.throws(()=>validateCatalog(data));
}
assert.throws(()=>validateLoadout(catalog,{}));
const motions=new Set();
for(const w of styles.weapon){
  motions.add(JSON.stringify(frames.filter(f=>f.state==='attack').map(f=>pose(f.state,'down',f.frame,w).main)));
  for(const dir of directions)for(const {state,frame} of frames){
    const r=pose(state,dir,frame,w);
    assert(r.feet[1].x-r.feet[0].x>10);
    assert.equal(r.head.y+29,r.y);
    for(const h of [r.main,r.off])assert(Math.hypot(h.x-r.cx,h.y-r.y)<23);
  }
}
assert.equal(motions.size,5);
assert.equal(frames.length,28);
console.log('Catalog, loadout guards, rig and distinct motion profiles passed');
const {chromium}=createRequire(import.meta.url)('playwright');
const server=http.createServer((req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  if(path==='/'){res.setHeader('Content-Type','text/html');return res.end('<canvas width="1280" height="720"></canvas>')}
  if(!/^\/src\/player-avatar\/[A-Za-z-]+\.(js|json)$/.test(path))return res.writeHead(404).end();
  res.setHeader('Content-Type',path.endsWith('.js')?'text/javascript':'application/json');
  res.end(fs.readFileSync(new URL(path.slice(1),root)));
});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||
  (fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)});
try{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const page=await browser.newPage({viewport:{width:1280,height:720}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:'+server.address().port);
 const result=await page.evaluate(async()=>{
   const {PlayerAvatarController:Controller}=await import('/src/player-avatar/PlayerAvatarController.js');
   const {directions,frames,pose,WIDTH,HEIGHT}=await import('/src/player-avatar/AvatarRig.js');
   const {loadSheet}=await import('/src/player-avatar/AvatarBaker.js');
   const boot=performance.now();
   const a=await Controller.load();
   const assert=(ok,name)=>{if(!ok)throw Error(name)};
   const g=document.querySelector('canvas').getContext('2d',{alpha:false});
   const first=a.baker.count,original=g.drawImage.bind(g);
   let calls=0;
   g.drawImage=(...args)=>{calls++;original(...args)};
   // Draw the initial loadout at startup. Keep its cold cost separate and
   // visible, then exercise real swaps from an already visible character.
   const cold=performance.now();
   g.fillStyle='#ceded6';g.fillRect(0,0,1280,720);
   a.render(g,640,430);g.getImageData(640,395,1,1);
   const startup={init:cold-boot,firstDraw:performance.now()-cold};
   const pixels=[],problems=[],times=[],swaps=[],bakes=[],slow=[];
   const contact=document.createElement('canvas');contact.width=6*160;contact.height=5*160;
   const sheet=contact.getContext('2d');sheet.fillStyle='#f1ead8';sheet.fillRect(0,0,960,800);
   for(const [n,w] of ['jian','dao','staff','twin_blades','war_fan'].entries()){
     const loadout={weapon:w,outfit:['robe','armor','hanfu'][n%3],headgear:['hat','ribbon','crown','headband','hairpin'][n],
       back:['sash','scabbard','cloak','gourd','cloak'][n],accessory:['jade','tassel','bracers'][n%3]};
     a.setLoadout(loadout);
     assert(a.pending&&a.displayed.weapon!==w,'swap atomicity');
     const start=performance.now();
     while(a.pending){
       await new Promise(requestAnimationFrame);
       assert(performance.now()-start<5000,'bake timeout');
       const t=performance.now();a.update(.016);
       const updated=performance.now();
       g.fillStyle='#ceded6';g.fillRect(0,0,1280,720);a.render(g,640,430);
       const submitted=performance.now();
       g.getImageData(640,395,1,1);swaps.push(performance.now()-t);
       if(swaps.at(-1)>=12)slow.push({w,frame:swaps.length,pending:a.pending,update:updated-t,draw:submitted-updated,flush:performance.now()-submitted});
     }
     bakes.push(a.baker.lastMs);
     assert(!a.equip('weapon',w),'no-op');
     const atlas=a.baker.atlas;
     const copy=new OffscreenCanvas(WIDTH,HEIGHT).getContext('2d');
     copy.drawImage(atlas,0,0);
     const data=copy.getImageData(0,0,WIDTH,HEIGHT).data;
     for(const [j,dir] of directions.entries())for(const [i,{state,frame}] of frames.entries()){
       a.setState(state,dir);a.seek(frame);
       const r=pose(state,dir,frame,w);
       const alpha=(x,y)=>data[4*((j*128+Math.round(y))*WIDTH+i*128+Math.round(x))+3];
       const key=[w,dir,state,frame].join('/');
       for(const foot of r.feet)if(alpha(foot.x,foot.y-4)<220)problems.push(key+' missing boot');
       for(let y=r.head.y+8;y<r.y;y++)if(alpha(r.cx,y)<180)problems.push(key+' seam');
       for(let k=0;k<128;k++)if(alpha(k,0)||alpha(k,127)||alpha(0,k)||alpha(127,k)){problems.push(key+' edge');break}
       const prev=calls;a.render(g,640,430);assert(calls===prev+1,'draw count');
       pixels.push(key);
     }
     const sample=[['idle','down',0],['walk','left',0],['attack','right',2],['defend','up',1],['skill','down',3],['mounted','up',0]];
     sample.forEach(([state,dir,f],i)=>{a.setState(state,dir);a.seek(f);a.render(sheet,80+i*160,130+n*160,1.25)});
   }
   assert(a.baker.count===first+5,'unexpected rebake');
   for(let i=0;i<210;i++){
     const t=performance.now();
     g.fillStyle='#ceded6';g.fillRect(0,0,1280,720);
     a.setState(frames[i%28].state,directions[i%4]);a.update(1/60);a.render(g,640,430,3);
     g.getImageData(640,360,1,1);
     if(i>=30)times.push(performance.now()-t);
   }
   assert(a.baker.count===first+5,'animation dirtied cache');
   for(const slot of Object.keys(a.loadout))a.unequip(slot);
   a.flush();assert(Object.values(a.displayed).every(v=>v===null),'unequip');
   let rejected=false;try{a.equip('weapon','robe')}catch{rejected=true}assert(rejected,'wrong slot');
   const raw=new OffscreenCanvas(WIDTH,HEIGHT),b=raw.getContext('2d');
   b.fillStyle='#fff';b.fillRect(0,0,WIDTH,HEIGHT);b.fillStyle='#674234';b.fillRect(45,20,38,22);
   b.fillStyle='#fff';b.fillRect(55,25,3,3);
   const png=await loadSheet(await raw.convertToBlob(),{white:true});
   const chk=png.getContext('2d');
   assert(!chk.getImageData(0,0,1,1).data[3]&&chk.getImageData(56,26,1,1).data[3]===255,'keying');
   const cat=structuredClone(a.catalog);cat.items.find(i=>i.id==='hat').sheets.headgear='hat.png';
   const imported=new Controller(cat,{sheets:new Map([['hat.png',png]]),loadout:{...a.loadout,headgear:'hat'}});
   const preview=new OffscreenCanvas(WIDTH,HEIGHT).getContext('2d');
   preview.drawImage(imported.baker.atlas,0,0);
   assert(preview.getImageData(56,26,1,1).data[0]===255,'PNG layer');
   imported.dispose();
   const stats=arr=>{
     arr.sort((a,b)=>a-b);
     return {n:arr.length,mean:arr.reduce((a,b)=>a+b,0)/arr.length,p95:arr[Math.ceil(arr.length*.95)-1],max:arr.at(-1),over:arr.filter(t=>t>=12).length};
   };
   return {startup,poses:pixels.length,problems,bakes,slow,worker:!!a.baker.worker,steady:stats(times),swaps:stats(swaps),contact:contact.toDataURL()};
 });
 const {contact,...report}=result;console.log(report);
 if(process.env.AVATAR_PROOF)fs.writeFileSync(process.env.AVATAR_PROOF,Buffer.from(contact.split(',')[1],'base64'));
 await page.goto('about:blank');
 await page.context().setOffline(true);
 await page.setContent(fs.readFileSync(new URL('player-equipment-preview.html',root),'utf8'));
 await page.waitForSelector('#items select',{timeout:3500});
 await page.getByRole('button',{name:'Pause',exact:true}).click();
 for(const slot of slots)assert.equal(await page.locator('#items select').nth(slots.indexOf(slot)).locator('option').count(),styles[slot].length+1);
 await page.getByRole('button',{name:'Attack',exact:true}).click();
 await page.getByRole('button',{name:'Left',exact:true}).click();
 await page.locator('#items select').first().selectOption('staff');
 await page.waitForTimeout(450);
 const download=page.waitForEvent('download',{timeout:5000});
 await page.locator('#save').click();
 assert.equal((await download).suggestedFilename(),'yuttapop-atlas.png');
 if(process.env.AVATAR_PREVIEW)await page.screenshot({path:process.env.AVATAR_PREVIEW});
 await page.setViewportSize({width:390,height:844});
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'mobile overflow');
 assert.deepEqual(errors,[]);
 assert.deepEqual(report.problems,[]);
 assert.equal(report.steady.over,0,'steady frames ≥12 ms');
 assert.equal(report.swaps.over,0,'swap frames ≥12 ms');
 console.log('PASS offline harness, PNG, one blit, 720p and cell checks');
}finally{await browser.close();server.close()}
