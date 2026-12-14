/* ยุทธภพพเนจร v6 (v3-modular) · 09b-main-loop.js
   สายแพตช์ตามลำดับ ส่วนสอง (เฟส 4.2 ถึง 6.8) และจุดเริ่มเกม/ลูปหลัก requestAnimationFrame ท้ายไฟล์
   ไฟล์ทั้งหมดโหลดด้วย <script src> ตามลำดับใน index.html และใช้ตัวแปรร่วมกัน (classic script, ไม่ใช่ ES module)
   ดูว่าฟังก์ชันไหนอยู่ไฟล์ไหนได้ใน FILE_MAP.md */



/* ---------- 4.2 crafting: 4 professions on one character, gather nodes on all 13 maps, gear 8 slots x 5 tiers, option work, potions ---------- */
var CKEY='yuttapop-craft-v1',CPMAX=10;
var CPRO={smith:'ช่างตีเหล็ก',tailor:'ช่างตัดเย็บ',jewel:'ช่างเจียระไน',alch:'นักปรุงโอสถ'};
var CPROD={smith:'อาวุธทุกชนิดและเกราะหนัก',tailor:'เกราะเบาและชุดบัณฑิต',jewel:'สร้อย ทำออฟชั่น รีโรล ล็อกออฟชั่น แยกชิ้นส่วน',alch:'ยาฟื้นฟูและยาบัฟ'};
/* materials: c = category (ore, silk, gem, herb, rare), z = map where it is found */
var MAT={
 ore:{n:'แร่เหล็ก',c:'ore'},silk:{n:'เส้นไหมดิบ',c:'silk'},gem:{n:'หินผลึกดิบ',c:'gem'},herb:{n:'หญ้ายา',c:'herb'},dust:{n:'ผงอัญมณี',c:'dust'},
 cloudSilk:{n:'ไหมเมฆา',c:'silk',z:'sect_cloud'},ironSteel:{n:'เหล็กกล้าภูผา',c:'ore',z:'sect_iron'},moonSilver:{n:'เงินจันทรา',c:'ore',z:'sect_moon'},
 jadeStone:{n:'หยกธารา',c:'gem',z:'sect_jade'},fireCoal:{n:'ถ่านเพลิง',c:'ore',z:'sect_fire'},phxPlume:{n:'ขนหงส์ชาด',c:'silk',z:'sect_phoenix'},
 windReed:{n:'ไผ่วายุ',c:'herb',z:'sect_wind'},venomCap:{n:'เห็ดพิษมรกต',c:'herb',z:'sect_venom'},
 luoBrocade:{n:'แพรลั่วหยาง',c:'silk',z:'city_center'},riverPearl:{n:'ไข่มุกแม่น้ำ',c:'gem',z:'city_east'},cindStone:{n:'ศิลาเพลิงด่าน',c:'gem',z:'city_west'},
 skyCrystal:{n:'ผลึกเมฆาพิสุทธิ์',c:'rare',z:'peak_orthodox'},demonBlood:{n:'โลหิตมารทมิฬ',c:'rare',z:'peak_evil'},
 ancient:{n:'ศิลาบรรพกาล',c:'ancient'}};
var MATC={ore:'#9aa4b5',silk:'#f2eee6',gem:'#9fd8ff',herb:'#7fcf7a',rare:'#ffd36e',dust:'#d9c2ff',ancient:'#ff9a4a'};
var NODEN={ore:'สายแร่',silk:'รังไหม',gem:'หินผลึก',herb:'กอสมุนไพร'};
var CR={lv:{smith:1,tailor:1,jewel:1,alch:1},xp:{smith:0,tailor:0,jewel:0,alch:0},mat:{},pot:{},qp:'heal',dep:{}};
var CRQ=[1,2,4,6,8];
/* potions: use the game's own buff timers */
var POT={
 heal:{n:'ยาฟื้นพลัง',d:'ฟื้นพลังชีวิต 35% ใน 4 วินาที',lv:1,cost:[['herb',3]]},
 qi:{n:'ยาฟื้นลมปราณ',d:'ฟื้นลมปราณ 50% ทันที',lv:2,cost:[['herb',2],['gem',1]]},
 swift:{n:'ยาตัวเบา',d:'เดินเร็วขึ้น 15% และเติมเกจตัวเบา นาน 60 วินาที',lv:3,cost:[['herb',3],['silk',1]]},
 tiger:{n:'ยาพลังพยัคฆ์',d:'ความเสียหาย +12% นาน 60 วินาที',lv:5,cost:[['herb',3],['cat:herb',1]]},
 stone:{n:'ยาเกราะศิลา',d:'รับความเสียหายลดลง 10% นาน 60 วินาที',lv:7,cost:[['herb',3],['ore',2],['cat:herb',1]]}};
var POTCD=12;
/* gather nodes, placed when a map loads */
var GNEAR=null,GJOB=null,GRESP=75,GTIME=1.1;
{const _zd=zoneDerived;zoneDerived=function(){_zd();try{placeNodes()}catch(e){}}}
{const _u=update;update=function(dt){_u(dt);gatherTick(dt)}}
/* master/legend kills may drop the ancient stone, and any kill a few materials */
{const _k=kill;kill=function(a,g){const r=_k.apply(this,arguments);try{if(g&&!g.isP&&!g.dummy&&a&&(a.isP||a.party)){
  if((g.rank==='master'||g.legend)&&Math.random()<.6){crAdd('ancient',1);toast('ได้รับ '+matN('ancient'),'วัตถุดิบสำหรับของระดับศาสตราบรรพกาล')}
  else if(Math.random()<.3){const k=pick(['ore','silk','gem','herb']);crAdd(k,1);txt(g.x,g.y-80,'+1 '+matN(k),MATC[k],13)}crSave()}}catch(e){}return r}}
/* buttons on screen */
{const b=document.createElement('button');b.id='gatherBtn';b.type='button';b.className='hide';b.textContent='เก็บ';document.body.append(b);
 for(const ev of ['pointerdown','touchstart'])b.addEventListener(ev,e=>{e.stopPropagation()},{passive:true});b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();gatherStart()})}
{const b=document.createElement('button');b.id='potBtn';b.type='button';b.setAttribute('aria-label','ดื่มยาด่วน');const rt=$('right'),zr=$('zmRow');try{if(rt&&zr&&zr.nextSibling)rt.insertBefore(b,zr.nextSibling);else if(rt)rt.append(b)}catch(_){}
 for(const ev of ['pointerdown','touchstart'])b.addEventListener(ev,e=>{e.stopPropagation()},{passive:true});b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();potUse()})}
addEventListener('keydown',e=>{if(state!=='play'||e.repeat)return;const k=(e.key||'').toLowerCase();if(k==='f')gatherStart();else if(k==='y')potUse()});

/* craft tab on the status screen */
var crTab='smith',crSel={s:'w',t:'sword',r:0},crItem=null;
{const tb=$('ivTabs');if(tb){const b=document.createElement('button');b.type='button';b.id='ivTc';b.dataset.t='craft';b.textContent='ผลิต';tb.append(b);b.addEventListener('click',e=>{e.preventDefault();ivTab='craft';invRender()})}}
{const _ir=invRender;invRender=function(){if(ivTab!=='craft'){_ir();const c=$('ivTc');if(c&&c.classList)c.classList.remove('on');return}
 const body=$('ivBody');if(!body||!P)return;body.innerHTML='';$('ivSub').textContent=P.name+' · ผลิตของ · ฝึกได้ครบทั้ง 4 อาชีพในตัวเดียว';
 for(const id of ['ivTg','ivTs','ivTn','ivTc']){const b=$(id);if(b&&b.classList)b.classList.toggle('on',id==='ivTc')}crRender(body)}}
crLoad();potLbl();
var TGN={single:'สกิลเดี่ยว',group:'สกิลหมู่',self:'เสริมตัวเอง'};
var ARMN={gold:'เกราะทอง',red:'เกราะแดง'};
for(const k in SCH)for(const st of SCH[k].sets)for(const s of ['s1','s2','s3'])if(st.sk&&st.sk[s])tagSk(st.sk[s]);
for(const k in LGS)for(const s of ['s1','s2','s3'])if(LGS[k].sk[s])tagSk(LGS[k].sk[s],s==='s3'?'red':'gold');
/* [Claude 9.0] Gemini sets: school skills tagged as before, legend ult red armour and the rest gold */
for(const k in SCH)for(const st of SCH[k].sets)if(st.sk90)for(const s of ['s1','s2','s3','ult'])if(st.sk90[s])tagSk(st.sk90[s]);
for(const k in LGS)if(LGS[k].sk90)for(const s of ['s1','s2','s3','ult'])if(LGS[k].sk90[s])tagSk(LGS[k].sk90[s],s==='ult'?'red':'gold');
/* gold armour: no knockdown, knock-up or knockback, a real stun or an armour-break move breaks it
   red armour: the move always finishes, no ordinary CC stops it */
var ARMBRK=.45;
{const _df=drawFighter;drawFighter=function(f){_df(f);if(!f||f.dead||!(f.gArmT>0||f.rArmT>0))return;const red=f.rArmT>0;
 ctx.save();ctx.globalAlpha=.55+.25*Math.sin(gt*14);ctx.strokeStyle=red?'#ff4a3a':'#ffd35a';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(f.x,f.y-2,24,9,0,0,TAU);ctx.stroke();
 ctx.globalAlpha=.25;ctx.fillStyle=red?'#ff7060':'#ffe27a';ctx.beginPath();ctx.ellipse(f.x,f.y-30,20,32,0,0,TAU);ctx.fill();ctx.restore()}}

/* ---------- dungeons: party of 1 to 6, scales with group size, drops up to purple plus materials ---------- */
var DGZ={
 dg_jade:{n:'ถ้ำหยกเร้นลับ',t:'dg',dg:true,sz:56,wx:0,wy:0,seed:71,th:'jade',sub:[],L:[],fac:null,minL:3,lv:5,maxR:2,mob:['jade','moon'],boss:'jade',bn:'ราชันย์หยกศิลา',mat:['jadeStone','riverPearl'],from:'city_east'},
 dg_fire:{n:'สุสานจักรพรรดิเพลิง',t:'dg',dg:true,sz:56,wx:0,wy:0,seed:83,th:'fire',sub:[],L:[],fac:null,minL:7,lv:9,maxR:3,mob:['fire','iron'],boss:'fire',bn:'จักรพรรดิเพลิงไร้วิญญาณ',mat:['fireCoal','ironSteel','cindStone'],from:'city_west'},
 dg_venom:{n:'หุบเหวพิษมรกต',t:'dg',dg:true,sz:56,wx:0,wy:0,seed:97,th:'venom',sub:[],L:[],fac:null,minL:11,lv:13,maxR:3,mob:['venom','wind','phoenix'],boss:'venom',bn:'มารดาอสรพิษพันปี',mat:['venomCap','windReed','demonBlood'],from:'city_center'}};
var RCN=['สีเทา','สีเขียว','สีฟ้า','สีม่วง','สีทอง'];
var DG=null,DGNEAR=null,DGSEL=null,DGN=1;
var dgOf=id=>DGZ[id]||(typeof LFZ!=='undefined'&&LFZ[id])||null;
{const _zd=zoneDerived;zoneDerived=function(){_zd();try{dgEntrance();dgExitObs()}catch(e){}}}
{const _pp=populate;populate=function(){_pp();if(!Z.dg)return;for(let i=fighters.length-1;i>=0;i--){const f=fighters[i];if(!f.isP&&!f.party&&!f.dgFoe)fighters.splice(i,1)}
  if(DG&&ZID===DG.id&&!DG.camps.length)dgSpawn()}}
{const _k=kill;kill=function(a,g){const r=_k.apply(this,arguments);try{
 if(DG&&g&&g.dgFoe&&ZID===DG.id){DG.kills++;const isB=g===DG.boss;const got=dgLoot(g,isB);if(got.length&&near2P(g))txt(g.x,g.y-110,got[0],'#ffe9a8',14);
  if(isB&&!DG.done){DG.done=true;try{qgUnlock90(DG.id+'_boss')}catch(e){}/* [Claude 9.0] qinggong manual */const t=Math.round(gt-DG.t0);toast('พิชิต'+dgOf(DG.id).n+'!','ใช้เวลา '+t+' วิ · ได้ '+got.join(' · '));sfx('perfect');feed('ทีมของ '+P.name+' พิชิต'+dgOf(DG.id).n,true);
   addObs({k:'dexit',nc:1,x:g.x,y:g.y+50,r:24,win:1})}}
 if(g&&g.wb)wbDie(g)}catch(e){}return r}}
/* who fights whom inside a dungeon and at the world boss */
{const _ho=hostile;hostile=function(b,g){if(!b||!g||b===g||g.dummy)return false;
 if(b.wb||g.wb)return !b.dead&&!g.dead&&!(b.wb&&g.wb);
 if(b.wbHunter)return !!g.wb||(b.lastBy===g&&gt-b.lastHurt<15);
 if(g.wbHunter)return b.lastBy===g&&gt-b.lastHurt<15;
 if(b.dgFoe||g.dgFoe)return !!b.dgFoe!==!!g.dgFoe;return _ho(b,g)}}
{const _nv=npcVsPlayer;npcVsPlayer=function(b){if(b&&(b.dgFoe||b.wb))return !!P&&!P.dead;if(b&&b.wbHunter)return b.lastBy===P&&gt-b.lastHurt<15;return _nv(b)}}
{const _ow=openWm;openWm=function(){if(Z.dg){toast(Z.n,'ศัตรูเหลือ '+dgLeft()+' · ออกได้ทางประตูทางออกจุดเริ่มต้น');return}_ow()}}
{const b=document.createElement('button');b.id='dgBtn';b.type='button';b.className='hide';document.body.append(b);
 for(const ev of ['pointerdown','touchstart'])b.addEventListener(ev,e=>{e.stopPropagation()},{passive:true});b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();dgUse()})}
addEventListener('keydown',e=>{if(state!=='play'||e.repeat)return;if((e.key||'').toLowerCase()==='f'&&DGNEAR)dgUse()});
var dgEl=document.createElement('div');dgEl.id='dgdlg';dgEl.className='scr hide';document.body.append(dgEl);
addEventListener('keydown',e=>{if(state!=='dgdlg')return;const k=(e.key||'').toLowerCase();if(k==='escape'){e.preventDefault&&e.preventDefault();closeDg()}else if(k==='enter')dgEnter(DGSEL,DGN);else if(/^[1-6]$/.test(k)){DGN=+k;dgRender()}});

/* ---------- world boss: appears on a timer, everyone may join, rewards by share of contribution plus a random roll ---------- */
var WBZ=['peak_orthodox','peak_evil','city_center'],WB={next:240,cur:null,last:null};
var WBN='อสูรศิลาพันปี';
/* contribution: damage dealt to bosses is recorded per attacker */
{const _h=hurt;hurt=function(a,g,amt,kb,ang,stun,o){const h0=g?g.hp:0;const r=_h.apply(this,arguments);try{if(g&&a&&g.ctb&&a!==g){const d=Math.max(0,h0-Math.max(0,g.hp));if(d>0)g.ctb.set(a,(g.ctb.get(a)||0)+d)}}catch(e){}return r}}
/* per-frame */
{const _u=update;update=function(dt){_u(dt);
 for(const f of fighters){if(f.gArmT>0)f.gArmT=Math.max(0,f.gArmT-dt);if(f.rArmT>0)f.rArmT=Math.max(0,f.rArmT-dt);if((f.dgBoss||f.wb)&&!f.dead)bossTick(f,dt)}
 if(state==='play'||state==='menu'){wbTick(dt);dgNearTick()}else{const b=$('dgBtn');if(b)b.classList.add('hide')}
 if(DG&&ZID!==DG.id&&!warpQ)DG=null}}
/* status line shows the dungeon state */
{const _uz=updZn;updZn=function(){_uz();const el=$('zn');if(el&&Z.dg&&DG)el.textContent=Z.n+' · กลุ่ม '+DG.n+' คน'}}
/* new game: forget the timers */
{const _wr=wReset;wReset=function(){_wr.apply(this,arguments);DG=null;WB.cur=null;WB.next=gt+240;WB.last=null}}
/* armour against control effects that come outside hurt as well */
{const _ac=applyCC;applyCC=function(a,g,C){if(C&&g&&(g.rArmT>0||g.gArmT>0)){const c2=Object.assign({},C);
 if(g.rArmT>0){delete c2.kd;delete c2.kup;delete c2.pull;delete c2.root;delete c2.sil}else{delete c2.kd;delete c2.kup;delete c2.pull}
 return _ac(a,g,c2)}return _ac(a,g,C)}}


/* ---------- phase 5: หลัวเฟิง, the boss from the future: 4 forms, a large mount, 40-50 attackers, dev mode to play the boss ---------- */
var LFZ={lf_rift:{n:'รอยแยกกาลเวลา',t:'dg',dg:true,lf:true,sz:64,wx:0,wy:0,seed:131,th:'peakE',sub:[],L:[],fac:null,minL:12,lv:15,maxR:4,mat:['skyCrystal','demonBlood','ancient'],bn:'หลัวเฟิง',from:'city_center'}};
var LFOPT=[1,10,20,30,40,50];
var LFFORM=['human','assassin','beast','sea'];
var LFFN={human:'ร่างมนุษย์ปีกสวรรค์',assassin:'ร่างนักฆ่าเงากาล',beast:'ร่างอสูรเขาทองคำ',sea:'ร่างจ้าวทะเลคลั่ง',mount:'ยานเรือสุสานจักรวาล'};
var LFC={human:'#ffe9a8',assassin:'#b48cff',beast:'#ffc23a',sea:'#5ac8ff',mount:'#ff7a5a'};
var LFRGB={human:'255,233,168',assassin:'180,140,255',beast:'255,194,58',sea:'90,200,255',mount:'255,122,90'};
var LFS={
 human:{n:LFFN.human,sh:'ปีกสวรรค์',wep:'fist',vfx:{rgb:LFRGB.human,c:LFC.human,st:'cloud_arc',pt:'#fffbe8'},d:'บินด้วยปีก พุ่งแทง ยกศัตรูลอย และปัดป้องสวนกลับ',sk:{
  s1:{n:'ปีกพุ่งแทงทะลุกาล',b:'พุ่ง<br>แทง',t:'proj',aim:'line',rng:620,spd:1200,w:34,dmg:34,kb:240,stun:.5,pierce:true,fx:'gold',cost:18,cd:4.5,lgFx:'lunge',d:'กางปีกพุ่งแทงไกล 620 ทะลุทุกคนที่ขวาง มึน 0.5 วิ'},
  s2:{n:'ปีกปัดป้องสวนกลับ',b:'ปัด<br>ป้อง',t:'buff',kind:'dr',aim:'self',dur:1.4,amt:.3,lfPar:true,cost:16,cd:7,d:'ห่อปีกปัดป้อง 1.4 วิ ท่าแรกที่โดนจะไม่เจ็บและสวนกลับแรง 80% ไปยังผู้โจมตี'},
  s3:{n:'ปีกฟ้ายกพสุธา',b:'ยก<br>พสุธา',t:'leap',aim:'area',rng:420,r:170,dmg:62,stun:.3,cc:{kup:1.2},rockBreak:true,fx:'sky',cost:0,cd:14,d:'บินขึ้นแล้วโฉบลง ยกทุกคนในวงกว้าง 170 ลอย 1.2 วิ'}}},
 assassin:{n:LFFN.assassin,sh:'เงากาล',wep:'fist',vfx:{rgb:LFRGB.assassin,c:LFC.assassin,st:'twin_crescent',pt:'#e9dcff'},d:'วาร์ปเงา เจาะเกราะ และปลิดชีพคนเลือดน้อย',sk:{
  s1:{n:'วาร์ปเงาข้ามกาล',b:'วาร์ป<br>เงา',t:'strike',aim:'lock',rng:520,r:60,dmg:30,stun:.25,cc:{ah:[.5,4]},fx:'moon',cost:16,cd:4,lgFx:'claw3',d:'ล็อกเป้าแล้ววาร์ปไปฟันไกลถึง 520 ลดการฟื้นพลัง 50%'},
  s2:{n:'ดาบเงาเจาะเกราะ',b:'เจาะ<br>เกราะ',t:'proj',aim:'line',rng:520,spd:1000,w:24,dmg:30,kb:100,stun:.5,pierce:true,cc:{brk:1},lfPierce:true,fx:'moon',cost:18,cd:6,d:'ยิงดาบเงาเจาะเกราะ ทะลุโล่และทำลายเกราะทอง'},
  s3:{n:'ปลิดชีพในพริบตา',b:'ปลิด<br>ชีพ',t:'strike',aim:'lock',rng:460,r:80,dmg:70,stun:.4,exec:.45,fx:'moon',cost:0,cd:12,d:'วาร์ปไปประหาร คนที่เลือดต่ำกว่า 45% โดนแรงขึ้นมาก'}}},
 beast:{n:LFFN.beast,sh:'เขาทองคำ',wep:'fist',vfx:{rgb:LFRGB.beast,c:LFC.beast,st:'heavy_arc',pt:'#fff0b0'},d:'อึดมาก ชาร์จพุ่งชน และระเบิดใส่ฝูงศัตรู',sk:{
  s1:{n:'ชาร์จเขาทองพุ่งชน',b:'ชาร์จ<br>ชน',t:'strike',aim:'lock',rng:480,r:110,dmg:34,stun:.3,cc:{kd:1.1},fx:'rock',cost:16,cd:5,d:'พุ่งชนเป้าไกล 480 ทุกคนรอบจุดชนล้ม 1.1 วิ'},
  s2:{n:'กวาดเขาสะเทือนปฐพี',b:'กวาด<br>เขา',t:'spin',aim:'self',r:150,dmg:16,cc:{kd:1},also:{kind:'dr',amt:.3,dur:5},cost:20,cd:9,d:'สะบัดเขารอบตัว 150 ล้มทุกคนรอบตัว และลดความเสียหายที่ได้รับ 30% นาน 5 วิ'},
  s3:{n:'ระเบิดอสูรทองคำ',b:'ระเบิด<br>อสูร',t:'slam',aim:'area',rng:300,r:230,dmg:58,delay:.6,stun:1,cc:{kd:1.4},rockBreak:true,fx:'rock',cost:0,cd:14,d:'ทุบพื้นระเบิดวงกว้าง 230 แรงเป็นพิเศษใส่ฝูงศัตรูจำนวนมาก'}}},
 sea:{n:LFFN.sea,sh:'ทะเลคลั่ง',wep:'fist',vfx:{rgb:LFRGB.sea,c:LFC.sea,st:'whirl',pt:'#dff6ff'},d:'คลื่นยักษ์และควบคุมพื้นที่',sk:{
  s1:{n:'คลื่นยักษ์กลืนฟ้า',b:'คลื่น<br>ยักษ์',t:'proj',aim:'line',rng:760,spd:620,w:70,dmg:30,kb:360,stun:.3,pierce:true,fx:'wave',cost:18,cd:5,d:'ปล่อยคลื่นยักษ์กว้างมาก ไกล 760 ผลักทุกคนกระเด็น'},
  s2:{n:'วังวนทะเลลึก',b:'วัง<br>วน',t:'slam',aim:'area',rng:420,r:220,dmg:18,delay:.4,stun:.2,cc:{vac:true,root:1.4},fx:'wave',cost:20,cd:9,d:'วังวนกว้าง 220 ดูดทุกคนเข้ากลาง และตรึงขา 1.4 วิ'},
  s3:{n:'สึนามิล้างยุทธภพ',b:'สึ<br>นามิ',t:'slam',aim:'area',rng:360,r:280,dmg:56,delay:.8,stun:.8,cc:{kup:1},rockBreak:true,fx:'wave',cost:0,cd:15,d:'คลื่นถล่มวงกว้างมาก 280 กระแทกลอย 1 วิ'}}},
 mount:{n:LFFN.mount,sh:'เรือสุสาน',wep:'fist',vfx:{rgb:LFRGB.mount,c:LFC.mount,st:'lance_spiral',pt:'#ffd8c8'},d:'ขี่สัตว์ขนาดใหญ่ สกิลเปลี่ยนเป็นระยะไกล วงกว้าง และบัฟหมู่',sk:{
  s1:{n:'ฝนเพลิงกิเลน',b:'ฝน<br>เพลิง',t:'proj',aim:'line',n3:5,spread:.18,rng:820,spd:760,w:26,dmg:22,kb:160,stun:.2,pierce:true,fx:'fire',cost:16,cd:4,d:'กิเลนพ่นเพลิง 5 สายเป็นรูปพัด ไกล 820'},
  s2:{n:'กีบกิเลนถล่มแผ่นดิน',b:'กีบ<br>ถล่ม',t:'slam',aim:'area',rng:640,r:260,dmg:40,delay:.5,stun:.6,cc:{kd:1},rockBreak:true,fx:'fire',cost:20,cd:8,d:'กิเลนกระโจนถล่มจุดไกล 640 วงกว้าง 260'},
  s3:{n:'คำรามกิเลนปลุกทัพ',b:'คำ<br>ราม',t:'buff',kind:'barrierAoe',aim:'self',r:360,dur:6,amt:.2,also:{kind:'hasteAoe',r:360,amt:.25,dur:6},cost:0,cd:16,d:'คำรามปลุกพวกพ้องในรัศมี 360 ให้โล่ 20% และเร็วขึ้น 25% นาน 6 วิ'}}}};
for(const k in LFS)for(const s of ['s1','s2','s3'])tagSk(LFS[k].sk[s],s==='s3'?'red':'gold');
var LF=null;
var lfOf=f=>f&&f.lfSet&&LFS[f.lfSet]?f.lfSet:null;
/* entrance portal in the central city */
{const _zd=zoneDerived;zoneDerived=function(){_zd();try{if(ZID==='city_center'&&!obs.some(o=>o.k==='lfgate')){const s=spotNear(WW/2,WH/2-360,60);addObs({k:'lfgate',nc:1,x:s.x,y:s.y,r:34,dg:'lf_rift'})}}catch(e){}}}
{const _ds=dgSpawn;dgSpawn=function(){if(DG&&DG.lf)return lfSpawn();return _ds()}}
/* damage rules of each form */
{const _h=hurt;hurt=function(a,g,amt,kb,ang,stun,o){o=o||{};
 if(g&&g.lfParT>0&&a&&a!==g&&!o.dot&&!o.refl&&!g.dead){g.lfParT=0;if(near2P(g))txt(g.x,g.y-104,'ปัดป้องสวนกลับ!','#fff2b0',15);sfxAt(g,'parry',.8);return _h(g,a,amt*.8,180,Math.atan2(a.y-g.y,a.x-g.x),.3,{refl:1})}
 if(g&&lfOf(g)){const s=g.lfSet;if(s==='beast')amt*=.6;else if(s==='mount')amt*=.8}
 if(a&&lfOf(a)&&g){const s=a.lfSet;if(s==='assassin'){amt*=1.25;if(g.barT>0)g.barT=0;if(g.hp<g.mhp*.3&&!o.dot)amt*=1.5}
  else if(s==='beast'&&!g.isP)amt*=1.8;else if(s==='sea'&&!o.lfMech)stun=Math.max(stun||0,.15)}
 return _h(a,g,amt,kb,ang,stun,o)}}
{const _bs=botSkill;botSkill=function(b,k,g,d,dx,dy,dt){const S=lfOf(b)?skOf(b,k):null;
 if(S&&S.lfPar){if(b.cd[k]>0||!canPay(b,k))return null;return d<260&&(g.atkT>0||g.castT>0||g.pend)&&Math.random()<dt*5?{k}:null}
 if(S&&S.t==='buff'&&S.kind==='barrierAoe'){if(b.cd[k]>0||!canPay(b,k))return null;return Math.random()<dt*.8?{k}:null}
 return _bs(b,k,g,d,dx,dy,dt)}}
/* a save while playing the boss keeps the equipped legend set */
{const _ws=wSave;wSave=function(){if(P&&P.lfPlay){const g=P.lg;P.lg=P.lfLg0||null;try{return _ws.apply(this,arguments)}finally{P.lg=g}}return _ws.apply(this,arguments)}}
addEventListener('keydown',e=>{if(state!=='play'||e.repeat||!P||!P.lfPlay)return;const k=(e.key||'').toLowerCase();if(k==='x')lfCycle();else if(k==='z')lfRide()});
/* dungeon dialog and entry for the rift */
{const _od=openDg;openDg=function(id){if(LFZ[id]){if(state!=='play')return;DGSEL=id;if(DGN>LFOPT.length)DGN=LFOPT.length;state='dgdlg';clearInput();dgRender();dgEl.classList.remove('hide');return}return _od(id)}}
{const _dr=dgRender;dgRender=function(){if(!LFZ[DGSEL])return _dr();const z=LFZ[DGSEL];dgEl.innerHTML='';const c=ivE('div','card wide iv');c.append(ivE('h2','t',z.n+' · บอส'+z.bn));
 const n=LFOPT[clamp(DGN,1,LFOPT.length)-1];
 c.append(ivE('p','note','หลัวเฟิงมาจากอนาคต เป็นบอสที่ยากที่สุดในเกม รองรับผู้บุก 40 ถึง 50 คน มี 4 ร่าง: '+LFFORM.map(k=>LFFN[k]).join(' · ')+' · และเรียกยานเรือสุสานจักรวาลเป็นช่วงๆ ซึ่งเปลี่ยนสกิลเป็นระยะไกล วงกว้าง และบัฟหมู่'),
  ivE('p','note','ตอนนี้ผู้บุกคนอื่นทั้งหมดเป็นบอท จนกว่าจะมีระบบออนไลน์ · ต้องระดับปราณ '+z.minL+' · รางวัลสูงสุดระดับ'+RCN[z.maxR]));
 const r=ivE('div','ivRow');r.append(ivE('span','ivK','จำนวนผู้บุก: '));LFOPT.forEach((v,i)=>ivBtn(r,String(v),()=>{DGN=i+1;dgRender()},'ivb'+(n===v?' on':'')));c.append(r);
 const hp=Math.round(7+1.3*n);c.append(ivE('p','ivK','พลังชีวิตหลัวเฟิง ×'+hp+' ของเจ้าสำนัก · เกราะทองท่า 1 และ 2 · เกราะแดงท่าไม้ตายและตอนเปลี่ยนร่าง'));
 const e=lfCan(false);if(e)c.append(ivE('p','ivK bad',e));
 const bt=ivE('div','btns');const go=ivBtn(bt,'บุกรอยแยก',()=>lfEnter(n,false),'go');if(e)go.classList.add('dim');
 if(devOn())ivBtn(bt,'เล่นเป็นหลัวเฟิง (โหมดทดสอบ)',()=>lfEnter(n,true));ivBtn(bt,'กลับ',closeDg);c.append(bt);dgEl.append(c)}}
{const _dlt=dgLoot;dgLoot=function(g,boss){if(!DG||!DG.lf)return _dlt(g,boss);const out=[];
 if(boss&&!g.isP){let tot=0;for(const v of (g.ctb||new Map()).values())tot+=v;const share=tot>0?((g.ctb.get(P)||0)/tot):0;const roll=Math.min(1,share*Math.min(6,DG.n)*.7+Math.random()*.3);
  const r=roll>=.45?4:roll>=.25?3:2;const s=pick(['w','neck',...ARMS]);const own=P&&SCH[P.sc]?SCH[P.sc].sets.map(v=>v.wep||'fist'):['sword'];const it=mkItem(s,r,s==='w'?pick(own):s==='neck'?null:pick(['heavy','light','scholar']),MAXL);if(gGive(it,true))out.push(itemName(it));
  const m={ancient:3,skyCrystal:4,demonBlood:4};for(const k in m){crAdd(k,m[k]);out.push(matN(k)+' ×'+m[k])}crSave()}
 else if(!boss&&Math.random()<.25){const k=pick(['skyCrystal','demonBlood']);crAdd(k,1);crSave();out.push(matN(k))}
 DG.loot.push(...out);return out}}
/* rewards: everyone who joined gets a gold-tier chance by contribution, plus rare materials */
{const _k=kill;kill=function(a,g){const r=_k.apply(this,arguments);try{if(g&&g.lfBoss&&!g.isP&&DG&&DG.lf){let tot=0;for(const v of (g.ctb||new Map()).values())tot+=v;const mine=(g.ctb&&g.ctb.get(P))||0,share=tot>0?mine/tot:0;
  LF={share,n:DG.n,t:Math.round(gt-DG.t0)};
  feed('ผู้บุก '+DG.n+' คนล้มหลัวเฟิงได้ใน '+LF.t+' วิ · ส่วนร่วมของ '+P.name+' '+Math.round(share*100)+'%',true)}
 if(g&&g.isP&&g.lfPlay&&!g.lfGM)lfPlay(false)}catch(e){}return r}}
{const _wr=wReset;wReset=function(){_wr.apply(this,arguments);if(P&&P.lfPlay)lfPlay(false);LF=null}}
/* boss bar at the top of the screen */
{const b=document.createElement('div');b.id='lfBar';b.className='hide';b.innerHTML='<b></b><i><s></s></i><em></em>';document.body.append(b)}
{const _u=update;update=function(dt){_u(dt);for(const f of fighters){if(f.lfParT>0)f.lfParT-=dt;if(lfOf(f)&&!f.dead)lfTick(f,dt)}if(P&&P.lfPlay&&!P.lfGM&&(!DG||!DG.lf)&&!warpQ)lfPlay(false);if((frame|0)%6===0)lfBar()}}
/* looks: wings, shadow trail, golden horns, water swirl, a large mount under the rider */
{const _df=drawFighter;drawFighter=function(f){const lf=lfOf(f);if(!lf||f.dead)return _df(f);if(typeof PASTEL76==='object'&&PASTEL76&&PASTEL76.isOn())return _df(f);/* [Claude 7.7] 06h draws the pastel หลัวเฟิง */const c=LFC[lf];ctx.save();
 if(lf==='mount'&&!lfSpr54(f)){ctx.fillStyle='rgba(60,20,10,.28)';ctx.beginPath();ctx.ellipse(f.x,f.y+4,64,20,0,0,TAU);ctx.fill();ctx.fillStyle='#b8432c';ctx.beginPath();ctx.ellipse(f.x,f.y-14,56,22,0,0,TAU);ctx.fill();ctx.fillStyle='#e8753a';ctx.beginPath();ctx.ellipse(f.x+(f.fa!=null&&Math.cos(f.fa)<0?-48:48),f.y-30,20,16,0,0,TAU);ctx.fill();
  ctx.strokeStyle='#ffd08a';ctx.lineWidth=3;for(const s of [-1,1]){ctx.beginPath();ctx.moveTo(f.x+s*14,f.y-6);ctx.lineTo(f.x+s*16,f.y+8);ctx.stroke()}ctx.fillStyle='#ffd35a';ctx.beginPath();ctx.arc(f.x+(f.fa!=null&&Math.cos(f.fa)<0?-58:58),f.y-36,3,0,TAU);ctx.fill();ctx.translate(0,-26)}
 if(lf==='human'&&!lfSpr54(f)){const fl=Math.sin(gt*8)*.25;ctx.fillStyle='rgba(255,246,210,.85)';ctx.strokeStyle='#e8c46a';ctx.lineWidth=2;for(const s of [-1,1]){ctx.beginPath();ctx.moveTo(f.x,f.y-40);ctx.quadraticCurveTo(f.x+s*46,f.y-86-fl*30,f.x+s*70,f.y-52);ctx.quadraticCurveTo(f.x+s*40,f.y-48,f.x,f.y-30);ctx.fill();ctx.stroke()}}
 if(lf==='assassin'&&!lfSpr54(f)){ctx.globalAlpha=.35;ctx.fillStyle=c;for(let i=1;i<4;i++){ctx.beginPath();ctx.ellipse(f.x-Math.cos(f.fa||0)*i*14,f.y-26-Math.sin(f.fa||0)*i*6,14,26,0,0,TAU);ctx.fill()}ctx.globalAlpha=1}
 if(lf==='sea'){ctx.strokeStyle='rgba(90,200,255,.7)';ctx.lineWidth=3;for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(f.x,f.y-4,30+i*10,10+i*3,0,gt*2+i,gt*2+i+4.4);ctx.stroke()}}
 ctx.restore();ctx.save();if(lf==='mount')ctx.translate(0,-26);_df(f);ctx.restore();
 if(lf==='beast'&&!lfSpr54(f)){ctx.save();ctx.fillStyle='#ffd35a';ctx.strokeStyle='#a8741a';ctx.lineWidth=2;const hy=f.y-(lf==='mount'?96:70);for(const s of [-1,1]){ctx.beginPath();ctx.moveTo(f.x+s*6,hy);ctx.quadraticCurveTo(f.x+s*22,hy-18,f.x+s*14,hy-34);ctx.lineTo(f.x+s*10,hy-6);ctx.fill();ctx.stroke()}ctx.restore()}}}


/* ---------- 5.2 bug fixes ---------- */
var LGSWT=4;
/* playing หลัวเฟิง: win when every attacker is down */
{const _k=kill;kill=function(a,g){const r=_k.apply(this,arguments);try{
 if(DG&&DG.lf&&DG.asBoss&&!DG.done&&g&&g.dgFoe&&ZID===DG.id&&P&&!P.dead&&DG.camps.length&&dgLeft()===0){DG.done=true;const t=Math.round(gt-DG.t0);
  toast('หลัวเฟิงชนะ!','กำจัดผู้บุกครบ '+(DG.n-1)+' คน · ใช้เวลา '+t+' วิ · ออกได้ทางประตูทางออก');sfx('perfect');feed('หลัวเฟิง ('+P.name+') ต้านผู้บุก '+(DG.n-1)+' คนได้ใน '+t+' วิ',true);
  const s=spotNear(P.x,P.y+70,40);addObs({k:'dexit',nc:1,x:s.x,y:s.y,r:24,win:1})}}catch(e){}return r}}
/* floating buttons for the boss role on a phone */
var LFB=null;
{const w=document.createElement('div');w.id='lfBtns';w.className='hide';const mk=(id,t)=>{const b=document.createElement('button');b.id=id;b.type='button';b.textContent=t;
  for(const ev of ['pointerdown','touchstart'])b.addEventListener(ev,e=>{e.stopPropagation()},{passive:true});
  b.addEventListener('click',e=>{if(e&&e.preventDefault)e.preventDefault();if(e&&e.stopPropagation)e.stopPropagation();lfBtnPress(id)});w.append(b);return b};
 LFB={w,form:mk('lfFormB','เปลี่ยนร่าง [X]'),ride:mk('lfRideB','เรียกยาน'),on:null};document.body.append(w)}
{const _u=update;update=function(dt){_u(dt);wbLeaveTick();if((frame|0)%6===0)lfBtnUpd()}}
for(const k of TEXN53)loadTex53(k);
loadVfx53();
{const _ab=armBreak;armBreak=function(g){_ab(g);if(VFX.on&&near2P(g)){fxs.push({k:'v53',v:'armbrk',x:g.x,y:g.y,r:70,life:.5,max:.5});hitStop=Math.max(hitStop,.05);shake(6)}}}
{const _o=LGKIND.lgOne;LGKIND.lgOne=function(f,S){_o.call(this,f,S);if(VFX.on&&VFX.sh.ultimates&&nearC(f.x,f.y))fxs.push({k:'v53',v:'sword',x:f.x,y:f.y,r:110,life:1.05,max:1.05})}}
{const _rd=renderDev;renderDev=function(){_rd();const el=$('devBody');if(!el||!P)return;
 const nT=TEXN53.filter(k=>TEX34[k]).length,nV=['slashes','circles','ultimates'].filter(s=>VFX.sh[s]).length;
 let g=dvSec(el,'ภาพพื้นและภาพเอฟเฟกต์ (5.3)','พื้นภาพเพนต์โหลดแล้ว '+nT+'/7 · แผ่น VFX โหลดแล้ว '+nV+'/3 · ปิดแล้วจะกลับไปใช้ภาพที่วาดด้วยโค้ดแบบเดิม');
 dvBt(g,'ใช้พื้นภาพเพนต์',TEXON53,()=>{TEXON53=!TEXON53;chunks.clear()});dvBt(g,'ใช้ภาพเอฟเฟกต์ VFX',VFX.on,()=>{VFX.on=!VFX.on});
 g=dvSec(el,'ดูภาพเอฟเฟกต์ใหญ่ (ภาพอย่างเดียว ไม่มีความเสียหาย)','ปิดหน้าต่างนี้แล้วเอฟเฟกต์จะขึ้นตรงหน้าตัวละคร');
 for(const [t,k] of [['กระบี่ยักษ์ร่วงนภา','sword'],['มังกรวารี','dragon'],['หอคอยดารา','tower'],['วังวนน้ำ','vortex'],['เกราะทองแตก','armbrk'],['ลำแสงพลาสม่า','plasma']])dvBt(g,t,false,()=>{devClose();vfxDemo53(k)})}}
loadCk54();
const sprN54=()=>Object.keys(SPR54).length,SPRALL54=CKS54.reduce((n,d)=>n+(d.one?1:4),0);
{const _db=drawBody;drawBody=function(f,bob,sit,fxo){if(f&&f._noBody54)return;const s=sprOf54(f);if(!s)return _db(f,bob,sit,fxo);drawSpr54(f,s,bob,sit,fxo)}}
{const _df=drawFighter;drawFighter=function(f){if(!f||f.dead||lfOf(f)!=='mount'||!lfSpr54(f))return _df(f);drawShip54(f);f._noBody54=true;try{_df(f)}finally{f._noBody54=false}}}
// on landing the ship, step off onto open ground
{const _sf=lfSetForm;lfSetForm=function(b,form,quiet){const was=b&&b.lfSet;const r=_sf.apply(this,arguments);try{if(b&&was==='mount'&&b.lfSet!=='mount'&&blocked(b.x,b.y,b.r||14)){const s=spotNear(b.x,b.y,260);b.x=s.x;b.y=s.y}}catch(e){}return r}}
{const M=LFS.mount,re=(S,o)=>{const pre=((S.d||'').match(/^\[[^\]]*\] /)||[''])[0];Object.assign(S,o);S.d=pre+o.d};M.n=LFFN.mount;M.sh='เรือสุสาน';M.d='เรียกยานเรือสุสานจักรวาล เหาะข้ามน้ำและสิ่งกีดขวาง สกิลเปลี่ยนเป็นลำแสงไกล ทิ้งสมอวงกว้าง และธงบัฟหมู่';
 re(M.sk.s1,{n:SHIPBEAM54,b:'ลำ<br>แสง',n3:3,spread:.09,fx:'fire',d:'ยิงลำแสงพลาสมา 3 สายจากหัวเรือ ไกล 820 ทะลุเป้า'});
 re(M.sk.s2,{n:'ทิ้งสมอถล่มแผ่นดิน',b:'สมอ<br>ถล่ม',d:'ทิ้งสมอยักษ์ถล่มจุดไกล 640 วงกว้าง 260'});
 re(M.sk.s3,{n:'ธงเรือสุสานปลุกทัพ',b:'ธง<br>ปลุก',d:'ชักธงปลุกพวกพ้องในรัศมี 360 ให้โล่ 20% และเร็วขึ้น 25% นาน 6 วิ'});
 PLASMA53.add(SHIPBEAM54)}
{const _u=update;update=function(dt){_u(dt);try{for(const p of projs){if(p.sn!==SHIPBEAM54||p.pl54)continue;p.pl54=1;const o=p.own;if(o&&gt-(o.pl54T||-9)>.3){o.pl54T=gt;vfxPlasma(o.x+Math.cos(o.fa||0)*30,o.y+Math.sin(o.fa||0)*30,o.fa||0,620)}}}catch(e){}}}
// HUD profile shows หลัวเฟิง and the form (painted face when the sheet is ready)
{const _as=applySchoolUi;applySchoolUi=function(){_as();if(!P||!P.lfPlay)return;const k=P.lfSet||'human',m=LFS[k];try{const e=$('meSc');if(e){e.textContent='หลัวเฟิง · '+(m?m.sh:LFFN[k]);e.style.color=LFC[k]||'#ffd700'}
 const av=$('meAv'),s=SPR54[k==='mount'?'lf_ship':'lf_'+k];if(av&&s&&av.getContext){const g=av.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,av.width,av.height);const cw=k==='mount'?s.w*.34:s.w*.62,ch=k==='mount'?s.h*.5:s.h*.42,sx=k==='mount'?s.w*.42:(s.w-cw)/2;g.drawImage(s.cv,sx,0,cw,ch,0,0,av.width,av.height)}}catch(e){}}}
{const _do=drawObs;drawObs=function(o){if(o&&(o.k==='dgate'||o.k==='lfgate')&&portal54(o))return;return _do(o)}}
// ---- dev panel: painted sprites on/off (compare with the old canvas), GM mode
{const _rd=renderDev;renderDev=function(){_rd();const el=$('devBody');if(!el||!P)return;
 const ok=CKS54.filter(d=>CKST54[d.f]==='ok').length,miss=CKS54.filter(d=>CKST54[d.f]==='missing'||CKST54[d.f]==='error').map(d=>d.f);
 let g=dvSec(el,'สไปรต์ภาพเพนต์ (5.4)','ตัดพื้นเขียวและชมพูแล้ว '+ok+'/'+CKS54.length+' แผ่น · '+sprN54()+'/'+SPRALL54+' ชิ้น'+(miss.length?' · โหลดไม่ได้: '+miss.join(', '):'')+' · ปิดแล้วจะกลับไปใช้ภาพที่วาดด้วยโค้ดแบบเดิม');
 dvBt(g,'ตัวละครภาพเพนต์',SPRON54.ch,()=>{SPRON54.ch=!SPRON54.ch;try{applySchoolUi()}catch(e){}});dvBt(g,'ฉากภาพเพนต์',SPRON54.env,()=>{SPRON54.env=!SPRON54.env});
 g=dvSec(el,'โหมด GM หลัวเฟิง (5.4)'+(P.lfGM?' · เปิดอยู่':''),'เป็นหลัวเฟิงได้ทุกแมพ ดันเจี้ยน บอสโลก และรอยแยก วาร์ปได้ไม่โดนคืนร่าง · X เปลี่ยนร่าง · Z เรียกหรือลงยานเรือสุสาน ยานเหาะข้ามน้ำและสิ่งกีดขวาง');
 dvBt(g,P.lfGM?'ปิดโหมด GM':'เปิดโหมด GM หลัวเฟิง',!!P.lfGM,()=>lfGm54(!P.lfGM));
 if(P.lfGM){for(const k of LFFORM)dvBt(g,LFFN[k],P.lfSet===k,()=>{P.lfForm=k;lfSetForm(P,k)});dvBt(g,P.lfSet==='mount'?'ลงยาน':'เรียกยานเรือสุสาน',P.lfSet==='mount',()=>lfRide());dvBt(g,'ทดลองลำแสงยาน',false,()=>vfxDemo53('plasma'))}}}


/* ===================== phase 6 (v6) core: save, currencies, events ===================== */
/* iron rule: no combo counter, no style rank, no forced skill order. Every system below reads single events only. */
var P6KEY='yuttapop-p6-v1';
var S6=s6New();
s6Load();
{const _wr=wReset;wReset=function(){_wr.apply(this,arguments);try{localStorage.removeItem(P6KEY)}catch(e){}S6=s6New();TW6.on=false;if(P)applyStats(P)}}
/* hooks into existing systems */
{const _t=toast;toast=function(a,b){_t(a,b);try{if(a==='สืบข่าวสำเร็จ')ev6('spy');else if(a==='ชนะการประลอง!')ev6('lgWin');else if(typeof a==='string'&&a.indexOf('ทำสำเร็จ: ')===0)ev6('craft')}catch(e){}}}
{const _k=kill;kill=function(a,g){const was=!!(DG&&DG.done);const r=_k.apply(this,arguments);try{
 if(a&&g&&a!==g&&a.isP&&!g.isP&&!g.dummy&&!g.party){ev6('kill');if(!g.dgFoe&&!g.shadow6)ev6('duel');
  if(Math.random()<.3+(S6.pet==='cat'&&petOn6()?.08:0))giveSilver6(3+Math.floor(Math.random()*6)+(g.L|0));
  if(g.wb)codexAdd6('boss','wb');if(g.legend)codexAdd6('lg',g.legend)}
 if(DG&&DG.done&&!was&&!DG.lf&&!DG.tower&&!DG.arena&&DGZ[DG.id]){ev6('dgClear');codexAdd6('boss',DG.id)}
 if(g&&g.lfBoss&&!g.isP&&a&&(a.isP||a.party||a.dgAlly))codexAdd6('boss','lf')}catch(e){}return r}}

/* ===================== 6.1 perfect dodge + boss stagger (break) bar ===================== */
var BT6={t:0,s:1};
var PD6={win:.22,ts:.25,dur:.35,qg:25};
var STG6={max:100,down:4,mul:1.5,pp:18,feint:20,stun:8,cc:6,arm:12,regen:10,regenWait:4,imm:5};
{const _ab=armBreak;armBreak=function(g){_ab(g);try{if(isBoss6(g))stgHit6(g,STG6.arm,null)}catch(e){}}}
{const fx=document.createElement('div');fx.id='pd6fx';fx.setAttribute('aria-hidden','true');document.body.append(fx)}
/* doCast: perfect-dodge window, tower CD buff, taiji qi refund */
{const _dc=doCast;doCast=function(f,c,I){const k=c&&c.k;const d0=f?(f.dashT||0):0;const cd0=f&&f.cd&&k?f.cd[k]:0;_dc(f,c,I);if(!f||!k)return;
 try{if(f.isP&&!(d0>0)&&f.dashT>0){f.pdStart6=gt;f.pdUsed6=false}
 if(!(f.cd[k]>0&&!(cd0>0))||!['s1','s2','s3','ult','feint'].includes(k))return;
 if(f.isP&&twHas6('cd15'))f.cd[k]*=.85;
 if(syn6(f)==='taiji'&&!isUlt90(f,k)){const S=skOf(f,k);if(S&&S.cost)f.qi=Math.min(f.mqi,f.qi+S.cost*.12)}}catch(e){}}}
/* the outermost hurt wrapper: perfect dodge, attribute bonus, stagger multiplier, title, tower buffs, stagger drain */
{const _h=hurt;hurt=function(a,g,amt,kb,ang,stun,o){o=o||{};
 if(!a||!g||g.dead||g===a||g.dummy)return _h(a,g,amt,kb,ang,stun,o);
 if(g.isP&&!o.dot&&g.pdStart6!=null&&!g.pdUsed6&&gt-g.pdStart6<=PD6.win&&(g.dashT>0||g.airT>0||g.vaultT>0)&&!inSafe(g.x,g.y)&&!inSafe(a.x,a.y)){g.pdUsed6=true;perfectDodge6(g,a);return}
 let m=1;if(!o.dot){m*=attrMul6(a);if(isBoss6(g)&&g.stgT6>0)m*=STG6.mul;if(a.isP){if(titleB6('arm')&&(isBoss6(g)||g.gArmT>0||g.rArmT>0))m*=1.05;if(twHas6('ccdmg')&&(g.stun>0||g.slowT>0))m*=1.25}}
 const yc=!o.dot&&syn6(a)==='yin';if(yc)a.gCrit=(a.gCrit||0)+.05;
 const hp0=g.hp,ah0=g.antiHealT||0,dt0=g.dotT||0;
 try{_h(a,g,amt*m,kb,ang,stun,o)}finally{if(yc)a.gCrit-=.05}
 if(o.dot)return;const dealt=hp0-g.hp;
 try{if(yc&&!g.dead){if((g.antiHealT||0)>ah0)g.antiHealT*=1.15;if(o.dotSet&&(g.dotT||0)>dt0)g.dotT*=1.15}
 if(dealt>0&&isBoss6(g)){const pl=a.isP?1:(a.party||a.dgAlly)?.4:.25;let v=(1.6+dealt/Math.max(1,g.mhp)*120)*pl;if((stun||0)>=.3)v+=STG6.stun*pl;if(o.cc)v+=STG6.cc*pl;stgHit6(g,v,a)}
 if(dealt>0&&a.isP&&!g.dead&&TW6.on){if(twHas6('slow30')){g.slowF=Math.max(g.slowT>0?g.slowF:0,.3);g.slowT=Math.max(g.slowT||0,1.5)}
  if(twHas6('stun05')&&(stun||0)>0&&g.stun>0&&!(g.stgT6>0))g.stun+=.5;
  if(twHas6('poison')&&!(g.dotT>0)){g.dotT=3;g.dotD=3+P.L*.4;g.dotBy=P;g.dotC=null}}}catch(e){}}}

/* ===================== 6.2 main guide quest, daily quests, titles, codex ===================== */
var MQ6=[
 {k:'pp',n:3,t:'ปัดสมบูรณ์ 3 ครั้ง',d:'กดปัดป้องให้ทัน 0.2 วิ ก่อนโดนตี ลองกับหุ่นไม้หรือคู่ต่อสู้',rw:{silver:120,mount:'brown',mat:[['herb',2]]},go:'dummy'},
 {k:'gather',n:5,t:'เก็บสมุนไพรหรือแร่ 5 ครั้ง',d:'ยืนนิ่งที่จุดเก็บวัตถุดิบนอกเขตปลอดภัย แล้วกด เก็บ (F)',rw:{silver:150,mat:[['ore',3],['silk',2]]},go:'node'},
 {k:'craft',n:1,t:'ผลิตอุปกรณ์ชิ้นแรก',d:'เปิดหน้าสถานะ (C) แท็บ ผลิต แล้วทำอุปกรณ์ 1 ชิ้น',rw:{silver:180,honor:10,pet:'crane'},go:null},
 {k:'duel',n:3,t:'ประลองชนะศิษย์หรือจอมยุทธ 3 คน',d:'ล้มศิษย์สำนักอื่นหรือจอมยุทธพเนจรนอกเขตปลอดภัย',rw:{silver:220,honor:15},go:'foe'},
 {k:'spy',n:1,t:'ลอบสืบข่าวยามค่ำ 1 ครั้ง',d:'กลางคืน ลอบเข้าแท่นบูชาสำนักอื่น ยืนนิ่ง 3 วิ โดยไม่ให้ใครเห็น',rw:{silver:260,honor:20},go:'spy'},
 {k:'dgClear',n:1,t:'พิชิตดันเจี้ยนแรก',d:'เข้าถ้ำหยกเร้นลับจากเมืองตะวันออก แล้วล้มบอส',rw:{silver:320,honor:30,mat:[['jadeStone',2]]},go:'dg'},
 {k:'lgWin',n:1,t:'ประลองชนะ 1 ใน 3 ยอดฝีมือในตำนาน',d:'คารวะ (T) แล้วเลือกประลอง ไป๋อวิ๋น เซวี่ยซา หรือตู๋กูจิว',rw:{silver:400,honor:40},go:'lg'},
 {k:'tw5',n:5,t:'พิชิตหอคอยไร้สิ้นสุดถึงชั้น 5',d:'ประตูหอคอยอยู่ในเมืองกลาง หรือกดปุ่มเข้าหอคอยในสมุดจอมยุทธ (O)',rw:{silver:500,honor:60,mount:'white'},go:'tw'}];
/* [Claude 7.2] while legends' secrets are hidden, the guide-quest step names no legend (same step, same reward) */
{const q=MQ6.find(o=>o.k==='lgWin');if(q){const t0=q.t,d0=q.d;
 Object.defineProperty(q,'t',{get:()=>(typeof lgHidden72==='function'&&lgHidden72())?'ประลองชนะยอดฝีมือลึกลับ 1 คน':t0,set:v=>{},enumerable:true,configurable:true});
 Object.defineProperty(q,'d',{get:()=>(typeof lgHidden72==='function'&&lgHidden72())?'เล่าลือกันว่ามียอดฝีมือเร้นกายอยู่บนยอดเขาและร่อนเร่ในยุทธภพ ตามหาให้พบแล้วคารวะ (T) เพื่อขอประลอง':d0,set:v=>{},enumerable:true,configurable:true})}}
var DQP6=[
 {k:'kill',n:5,t:'ล้มคู่ต่อสู้ 5 คน',rw:{silver:160,honor:15}},{k:'gather',n:3,t:'เก็บวัตถุดิบ 3 ครั้ง',rw:{silver:120,mat:[['herb',2],['ore',2]]}},
 {k:'pp',n:2,t:'ปัดสมบูรณ์ 2 ครั้ง',rw:{silver:140,honor:10}},{k:'pd',n:2,t:'หลบพริบตา 2 ครั้ง',rw:{silver:140,honor:10}},
 {k:'twFloors',n:3,t:'ผ่านหอคอย 3 ชั้น',rw:{silver:200,honor:20,mat:[['gem',2]]}},{k:'stgBreak',n:1,t:'ทำให้บอสทรุด 1 ครั้ง',rw:{silver:220,honor:25}},
 {k:'spy',n:1,t:'สืบข่าวสำเร็จ 1 ครั้ง',rw:{silver:200,honor:20}},{k:'craft',n:1,t:'ผลิตอุปกรณ์ 1 ชิ้น',rw:{silver:150,mat:[['silk',3]]}},
 {k:'duel',n:2,t:'ประลองชนะจอมยุทธ 2 คน',rw:{silver:160,honor:15}}];
/* titles: one worn at a time, shown over the head, small bonus */
var TT6={
 parry:{n:'ผู้รู้แจ้งจังหวะ',need:'ปัดสมบูรณ์ 20 ครั้ง',k:'pp',v:20,b:'arm',bt:'ทำดาเมจใส่เกราะทอง/แดงและบอส +5%'},
 shadow:{n:'เงาไร้ร่องรอย',need:'สืบข่าวสำเร็จโดยไม่ถูกจับได้ 5 ครั้ง',k:'spy',v:5,b:'spd',bt:'ความเร็วเคลื่อนที่ +3%'},
 tower:{n:'ผู้พิชิตหอคอย',need:'หอคอยถึงชั้น 10',k:'twBest',v:10,b:'hp',bt:'พลังชีวิตสูงสุด +5%'},
 wander:{n:'จอมยุทธพเนจร',need:'ไปเยือนครบ 13 แผนที่',k:'zones',v:13,b:'spd',bt:'ความเร็วเคลื่อนที่ +3%'},
 dodge:{n:'วายุพริบตา',need:'หลบพริบตา 20 ครั้ง',k:'pd',v:20,b:'spd',bt:'ความเร็วเคลื่อนที่ +3%'},
 breaker:{n:'ผู้ทลายสมาธิ',need:'ทำให้บอสทรุด 10 ครั้ง',k:'stgBreak',v:10,b:'arm',bt:'ทำดาเมจใส่เกราะทอง/แดงและบอส +5%'},
 guide:{n:'ศิษย์ผู้รู้ทาง',need:'ภารกิจหลักครบ 8 ขั้น',k:'mq',v:8,b:'hp',bt:'พลังชีวิตสูงสุด +5%'}};
/* codex */
var CXB6={wb:'อสูรศิลาพันปี (บอสโลก)',dg_jade:'ราชันย์หยกศิลา',dg_fire:'จักรพรรดิเพลิงไร้วิญญาณ',dg_venom:'มารดาอสรพิษพันปี',lf:'หลัวเฟิง',tw:'ผู้เฝ้าหอคอย'};

/* ===================== 6.3 endless tower ===================== */
var TWZ={tw_tower:{n:'หอคอยไร้สิ้นสุด',t:'dg',dg:true,tw:true,sz:48,wx:0,wy:0,seed:157,th:'peakO',sub:[],L:[],fac:null,minL:1,lv:3,maxR:2,mob:['cloud'],boss:'cloud',bn:'ผู้เฝ้าหอคอย',mat:['gem','ore','silk'],from:'city_center'}};
dgOf=id=>DGZ[id]||(typeof LFZ!=='undefined'&&LFZ[id])||TWZ[id]||(typeof SAZ!=='undefined'&&SAZ[id])||null;
var TW6={on:false,floor:0,buffs:[],phase:'wait',waitT:0,foes:[],offers:[],overT:0};
/* buff scrolls: control, timing, poison/qi. None of them counts hits in a row or asks for an order of skills. */
var TWB6={
 slow30:{c:'ควบคุม',n:'คัมภีร์พันธนาการ',d:'การโจมตีทำให้ศัตรูช้าลง 30% นาน 1.5 วิ'},
 stun05:{c:'ควบคุม',n:'คัมภีร์สะกดจุด',d:'ท่าที่ทำให้มึน มึนนานขึ้น 0.5 วิ'},
 ccdmg:{c:'ควบคุม',n:'คัมภีร์ซ้ำเติม',d:'ดาเมจ +25% ใส่ศัตรูที่ช้าหรือมึนอยู่'},
 ppBolt:{c:'จังหวะ',n:'คัมภีร์อัสนีสวนกลับ',d:'ปัดสมบูรณ์แล้วผ่าสายฟ้าใส่ผู้โจมตี'},
 pdWave:{c:'จังหวะ',n:'คัมภีร์คลื่นปราณ',d:'หลบพริบตาแล้วปล่อยคลื่นปราณรอบตัว'},
 stgHeal:{c:'จังหวะ',n:'คัมภีร์ฟื้นใจ',d:'ทำให้บอสทรุดแล้วฟื้นพลังชีวิต 20%'},
 poison:{c:'พิษและปราณ',n:'คัมภีร์พิษซ่อน',d:'การโจมตีติดพิษ 3 วิ'},
 deathBoom:{c:'พิษและปราณ',n:'คัมภีร์พิษระเบิด',d:'ศัตรูตายแล้วระเบิดพิษใส่คนรอบข้าง'},
 cd15:{c:'พิษและปราณ',n:'คัมภีร์ลมปราณไหลเวียน',d:'คูลดาวน์ทุกท่า −15%'}};
{const _ds=dgSpawn;dgSpawn=function(){if(DG&&DG.tower){DG.camps=[{x:SP.x,y:SP.y-320,mobs:[]}];return}return _ds()}}
{const _od=openDg;openDg=function(id){if(TWZ[id]){twEnter6();return}return _od(id)}}
{const _zd=zoneDerived;zoneDerived=function(){_zd();try{if(ZID==='city_center'&&!obs.some(o=>o.k==='twgate')){const s=spotNear(WW/2+380,WH/2-300,70);addObs({k:'twgate',nc:1,x:s.x,y:s.y,r:30,dg:'tw_tower'})}}catch(e){}}}
var twEl6=document.createElement('div');twEl6.id='tw6pick';twEl6.className='scr hide';document.body.append(twEl6);
/* tower buff: poison burst when a foe dies */
{const _k=kill;kill=function(a,g){const r=_k.apply(this,arguments);try{if(g&&g.twFoe&&a&&a.isP&&twHas6('deathBoom')){const R=140;fxs.push({k:'ring',x:g.x,y:g.y,life:.5,max:.5,c:'#b6f07a',r:R});for(const f of TW6.foes){if(f===g||f.dead)continue;if(Math.hypot(f.x-g.x,f.y-g.y)<R+(f.r||14))hurt(P,f,(8+P.L)*(P.dm||1),120,Math.atan2(f.y-g.y,f.x-g.x),.1,{dotSet:[3+P.L*.3,3]})}}}catch(e){}return r}}

/* ===================== 6.4 procedural pentatonic BGM (C D E G A) + separate BGM/SFX volume ===================== */
var BGM6K=['city','night','battle','boss'];
var BGM6={city:{n:'เมืองยามกลางวัน',bpm:84,root:261.63},night:{n:'ยามค่ำ · ลอบสืบ',bpm:62,root:220},battle:{n:'ต่อสู้ · ดันเจี้ยน · หอคอย',bpm:118,root:196},boss:{n:'บอสโลก · สงคราม · หลัวเฟิง',bpm:132,root:164.81}};
var PENTA6=[0,2,4,7,9];/* semitones of C D E G A */
var AU6={sfx:null,bgm:null,modes:{},cur:'city',prev:null,fadeEnd:0,next:0,step:0,walk:2,ok:false};
{const _b=$('mSnd');try{_b.addEventListener('click',()=>{auInit6();auVol6()})}catch(e){}}
{const _r=render;render=function(){_r();bgmTick6()}}

/* ===================== 6.5 mounts, pets, transmog ===================== */
/* tier: starter | earned | premium. unlockSource: free | quest | silver | honor | tower | shop_paid. Premium stays locked ("เร็วๆ นี้ / ร้านค้าตำนาน"), never given for free. */
var MNT6={
 brown:{n:'ม้าน้ำตาลรุ่นแรก',spr:'mount_horse_brown',tier:'starter',unlockSource:'free',how:'ภารกิจหลักขั้นที่ 1',spd:.30},
 black:{n:'ม้าดำเหล็กไหล',spr:'mount_horse_black',tier:'earned',unlockSource:'silver',cost:{silver:2000},how:'2000 ตำลึง',spd:.35},
 white:{n:'ม้าขาวหิมะ',spr:'mount_horse_white',tier:'earned',unlockSource:'quest',cost:{honor:300},how:'ภารกิจหลักครบ 8 ขั้น หรือ 300 เกียรติยศ',spd:.38},
 sword:{n:'กระบี่เหล็กเหาะ',spr:'mount_sword_iron',tier:'earned',unlockSource:'tower',how:'หอคอยชั้น 10',spd:.42,water:true}};
var MNTP6={qilin:{n:'กิเลนเพลิง'},tiger:{n:'พยัคฆ์ขาว'},dragon:{n:'มังกรฟ้า'}};
var PET6={
 fox:{n:'ลูกจิ้งจอกน้อย',spr:'pet_fox_cub',tier:'starter',unlockSource:'free',how:'มีตั้งแต่เริ่ม',b:'เก็บยาลูกกลอนและสมุนไพรรอบตัว 180 px ให้อัตโนมัติ'},
 crane:{n:'ลูกกระเรียน',spr:'pet_crane_chick',tier:'earned',unlockSource:'quest',fly:true,how:'ภารกิจหลักขั้นที่ 3',b:'ฟื้นกำลังกาย (สตามินา) เร็วขึ้น 5%'},
 panda:{n:'ลูกแพนด้า',spr:'pet_panda_cub',tier:'earned',unlockSource:'honor',cost:{honor:150},how:'150 เกียรติยศ',b:'พลังชีวิตสูงสุด +4%'},
 cat:{n:'แมวสามสี',spr:'pet_calico_cat',tier:'earned',unlockSource:'silver',cost:{silver:800},how:'800 ตำลึง',b:'โอกาสได้ตำลึงจากการประลอง +8%'}};
var PETP6={fox9:{n:'จิ้งจอกเก้าหาง'},skin:{n:'ชุดตำนาน (สกินพิเศษ)'}};
var PETR6=180;
for(const d of CKS6){CKST54[d.f]='loading';loadAsset('ck54_'+d.f,d.f+'.jpg',im=>{CKQ54.push([d,im]);ckPump54()},()=>{CKST54[d.f]='missing'})}
Object.assign(SPRH54,{mount_horse_brown:56,mount_horse_black:56,mount_horse_white:56,mount_sword_iron:46,pet_fox_cub:30,pet_crane_chick:30,pet_panda_cub:32,pet_calico_cat:28,lf_human:67,lf_assassin:64});
/* riding: on automatically after 2 s out of combat, off the moment you attack, get hit or enter a fight area */
var RIDE6={on:false,t:0};
{const _ca=canAt;canAt=function(f,x,y){if(f&&f.isP&&RIDE6.on&&S6.mount==='sword'&&MNT6.sword.water){const q=f.qgRun,g=f.qg;f.qgRun=true;f.qg=Math.max(1,g||0);try{return _ca(f,x,y)}finally{f.qgRun=q;f.qg=g}}return _ca(f,x,y)}}
/* stats: mount speed, title bonus, panda HP */
{const _as=applyStats;applyStats=function(f){_as(f);if(!f||!f.isP)return;try{
 if(RIDE6.on&&S6.mount&&MNT6[S6.mount])f.speed*=1+MNT6[S6.mount].spd;
 if(titleB6('spd'))f.speed*=1.03;let hm=1;if(titleB6('hp'))hm*=1.05;if(S6.pet==='panda'&&S6.own.pet.panda)hm*=1.04;if(hm!==1)f.mhp=Math.round(f.mhp*hm)}catch(e){}}}
/* pet: follows, the crane flies, collects pills and herbs within 180 px */
var PETO6={x:0,y:0,h:0,face:1};
{const _df=drawFighter;drawFighter=function(f){if(!f||!f.isP||f.dead){return _df(f)}
 const tm=S6.tmog&&S6.tmog!==f.sc&&SCH[S6.tmog]&&(S6.tmOpen[S6.tmog]||devOn())&&!f.lfPlay&&!f.lg?S6.tmog:null;
 const ride=RIDE6.on;if(ride){drawMount6(f);ctx.save();ctx.translate(0,S6.mount==='sword'?-12:-20)}
 const sc0=f.sc;if(tm)f.sc=tm;try{_df(f)}finally{f.sc=sc0;if(ride)ctx.restore()}}}
/* transmog: unlocked outfits are the schools you have played */
{const _ss=setSchool;setSchool=function(f,k){const r=_ss.apply(this,arguments);try{if(f&&f.isP&&SCH[f.sc]){S6.tmOpen[f.sc]=1;s6Save()}}catch(e){}return r}}
/* arena: a small closed zone, one shadow bot built from the code. Kept as a local mode; ARENA6 is the hook for an online version (phase 7). */
var SAZ={sa_arena:{n:'ลานประลองเงา',t:'dg',dg:true,sz:36,wx:0,wy:0,seed:211,th:'city',sub:[],L:[],fac:null,minL:1,lv:1,maxR:1,mob:['cloud'],boss:'cloud',bn:'เงา',mat:[],from:'city_center'}};
var SA6={on:false,b:null,foe:null,phase:'wait',t:0,res:null};
var ARENA6={mode:'local',
 submit(res){const h=S6.arena.hist;h.unshift(res);if(h.length>12)h.length=12;s6Save();return Promise.resolve({ok:true,local:true})},
 board(){return Promise.resolve(arenaBoard6())},
 fetchCode(id){return Promise.resolve(null)}};
{const _ds=dgSpawn;dgSpawn=function(){if(DG&&DG.arena){DG.camps=[{x:SP.x,y:SP.y-120,mobs:[]}];return}return _ds()}}
{const _gt=gTier;gTier=function(f){if(f&&f.shadowTier!=null)return clamp(f.shadowTier,0,4);return _gt(f)}}

/* ===================== 6.7 set attribute (yang/yin/taiji/adaptive) vs neigong ===================== */
/* Never locks a skill. Separate from the old neigong-beats-neigong +8% (NGBEAT). */
var ATTR6S={cloud:['taiji','taiji','yang'],iron:['yang','yang','yang'],moon:['yin','yin','yin'],jade:['taiji','taiji','yin'],fire:['yang','yang','yang'],phoenix:['yin','yin','taiji'],wind:['yang','taiji','taiji'],venom:['yin','yin','yin']};
var ATTR6L={orthodox:'taiji',evil:'yin',supreme:'adaptive'};
var ATTR6T={yang:{yang:16,yin:0,taiji:8,adaptive:16},yin:{yang:0,yin:16,taiji:8,adaptive:16},taiji:{yang:10,yin:10,taiji:12,adaptive:16}};
var ATTR6N={yang:{ch:'阳',n:'แข็ง',c:'#ffb347',cl:'yang'},yin:{ch:'阴',n:'อ่อน',c:'#9a7cff',cl:'yin'},taiji:{ch:'太',n:'สมดุล',c:'#4fd6c0',cl:'taiji'},adaptive:{ch:'無',n:'ไร้ลักษณ์',c:'#fff1c4',cl:'ada'}};
var SYN6={yang:'หยาง + หยาง: ปัดป้องกินพลังป้องกันและดาเมจตอนบอสทรุด +15%',yin:'หยิน + หยิน: คริติคอล +5% พิษและลดฮีลติดนานขึ้น',taiji:'ไท่เก๊ก + ไท่เก๊ก: ใช้ลมปราณน้อยลง 12%'};
for(const k in ATTR6S){const S=SCH[k];if(S&&S.sets)S.sets.forEach((s,i)=>{s.attr=ATTR6S[k][i]||'taiji'})}
for(const k in ATTR6L)if(LGS[k])LGS[k].attr=ATTR6L[k];
if(typeof LFS!=='undefined')for(const k in LFS)LFS[k].attr='adaptive';
{const _sw=switchSet;switchSet=function(f,i,force){const r=_sw.apply(this,arguments);try{if(f&&!f.isP)botNg6(f)}catch(e){}return r}}
{const _mn=mkNpc;mkNpc=function(){const b=_mn.apply(this,arguments);try{botNg6(b);applyStats(b);b.hp=b.mhp}catch(e){}return b}}

/* ===================== 6.8 weapon / form reach, attack speed, edge-to-edge hits ===================== */
/* rng = reach from the attacker's centre to the target's edge (hit when distance < rng + target.r). arc in degrees, cd = seconds per normal swing (3rd swing x1.35). */
var REACH6={
 fist:{n:'หมัดและฝ่ามือ',rng:64,arc:95,cd:.28,dmg:.82},palm:{n:'ฝ่ามือ',rng:64,arc:95,cd:.28,dmg:.82},
 claw:{n:'กรงเล็บ',rng:70,arc:105,cd:.26,dmg:.78},dagger:{n:'มีดสั้น',rng:74,arc:110,cd:.25,dmg:.76},
 sword:{n:'กระบี่',rng:96,arc:120,cd:.36,dmg:1},sabre:{n:'ดาบหนัก',rng:114,arc:148,cd:.54,dmg:1.38,heavy:true},
 staff:{n:'กระบอง',rng:122,arc:155,cd:.50,dmg:1.25},spear:{n:'ทวน',rng:142,arc:62,cd:.42,dmg:1.12,keep:[90,135]},
 fan:{n:'พัดเหล็ก',rng:185,arc:85,cd:.40,dmg:.92,wave:true,keep:[110,170]},
 needle:{n:'เข็ม',rng:310,arc:30,cd:.36,dmg:.80,proj:{spd:640,r:5,k:'needle'},keep:[170,280]}};
var REACHL6={orthodox:{n:'ชุดลับไป๋อวิ๋น',rng:112,arc:130,cd:.35,dmg:1.05},evil:{n:'ชุดลับเซวี่ยซา',rng:86,arc:115,cd:.30,dmg:.98,mist:true},supreme:{n:'ชุดลับตู๋กูจิว',rng:118,arc:135,cd:.32,dmg:1.08}};
var REACHF6={
 human:{n:'ร่างมนุษย์',rng:115,arc:125,cd:.38,dmg:1.05,knife:260},
 assassin:{n:'ร่างนักฆ่า',rng:88,arc:105,cd:.24,dmg:1.00,pierce:true},
 beast:{n:'ร่างอสูร',rng:175,arc:165,cd:.62,dmg:1.85,heavy:true,beast:true,r:34},
 sea:{n:'ร่างทะเล',rng:210,arc:140,cd:.52,dmg:1.35,slow:.6},
 mount:{n:'ยานเรือสุสานจักรวาล',rng:480,arc:20,cd:.68,dmg:2.20,proj:{spd:560,r:9,k:'plasma',blast:48},ship:true,r:42,keep:[260,440]}};
var K6=1.2;
/* WEP ranges follow the table, so old AI approach distances and the skills page use the new reach */
for(const k in WEP)if(REACH6[k]){WEP[k].rng=REACH6[k].rng;WEP[k].spd=+(.3/REACH6[k].cd).toFixed(3)}
/* body size: beast and ship are bigger targets */
{const _lf=lfSetForm;lfSetForm=function(b,form,q){const r=_lf.apply(this,arguments);try{if(b){if(b.r6b==null)b.r6b=b.r||14;const R=REACHF6[b.lfSet];b.r=R&&R.r?R.r:b.r6b}}catch(e){}return r}}
/* ===================== [Claude 6.9] real reach (body r 14 px, 1 tile 48 px), only when !ST_LEGACY =====================
   The 6.8 numbers above stay as they are and are what ST_LEGACY test runs read. dual69 turns a field into a switch:
   6.9 value in play, the old value under ST_LEGACY. Writing the field later (06c sets REACHF6 r) changes only the old value. */
function dual69(o,key,v){if(!o||typeof o!=='object')return;const d=Object.getOwnPropertyDescriptor(o,key);let old=d?('value' in d?d.value:(d.get?d.get.call(o):undefined)):undefined;
 Object.defineProperty(o,key,{configurable:true,enumerable:true,get(){return leg6()?old:v},set(x){old=x}})}
var REACH69={fist:{rng:34,arc:85},palm:{rng:34,arc:85},claw:{rng:38,arc:95},dagger:{rng:42,arc:100},sword:{rng:54,arc:110},sabre:{rng:60,arc:125},
 staff:{rng:66,arc:130},spear:{rng:78,arc:52,keep:[55,76]},fan:{rng:96,arc:75,keep:[68,92]},needle:{rng:210,arc:30,keep:[130,195]}};
var REACHL69={orthodox:{rng:60},evil:{rng:46},supreme:{rng:64}};
var REACHF69={human:{rng:56,knife:190},assassin:{rng:44},beast:{rng:105,r:34},sea:{rng:125,r:38},mount:{rng:320,r:42,keep:[180,300]}};
function apply69(T,N){for(const k in N){if(!T[k])continue;for(const f in N[k])dual69(T[k],f,N[k][f])}}
apply69(REACH6,REACH69);apply69(REACHL6,REACHL69);apply69(REACHF6,REACHF69);
/* WEP.rng (old AI approach distance, skills page) follows the switch too */
for(const k in WEP)if(REACH69[k])dual69(WEP[k],'rng',REACH69[k].rng);
/* the old AI walks in to WEP[b.wep].rng; in 6.9 it walks in to the reach the bot really swings with */
/* the AI closes to 0.8 x this, so it counts a normal 14 px body: a fist bot stops about 10 px from the target's skin, not inside it */
function aiR69(b){try{if(!leg6()){const R=reachOf6(b);return R.proj?R.rng:R.rng+14}}catch(e){}return WEP[b.wep]?WEP[b.wep].rng:60}
/* 6.9 skill projectiles: fade, falloff, stop on walls / buildings / hard rock even with pierce, dissipate at the end of range */
function projTick69(dt){for(let i=projs.length-1;i>=0;i--){const p=projs[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;let wall=false;
 if(Math.random()<(p.st==='needle'?.3:.8)*fxQ*projAlpha69(p))addP(p.x+rand(-8,8),p.y-18+rand(-8,8),-p.vx*.05,-p.vy*.05,.3,0,PCOL[p.st]||'#aef4ff',rand(1.5,3),0,true);
 if(p.life>0&&solidAt69(p.x,p.y,Math.max(4,(p.w||10)*.4),!!p.rb)){p.life=0;wall=true}
 if(p.tg&&!p.tg.dead&&p.life>0){const ta=Math.atan2(p.tg.y-p.y,p.tg.x-p.x),ca=Math.atan2(p.vy,p.vx);let da=ta-ca;da=Math.atan2(Math.sin(da),Math.cos(da));const na=ca+clamp(da,-7*dt,7*dt);p.vx=Math.cos(na)*p.spd;p.vy=Math.sin(na)*p.spd;p.a=na}
 if(!p.feint&&p.life>0&&!inSafe(p.x,p.y)){if(!p.hitO)p.hitO=new Set();if(hitObs(p.own,p.x,p.y,Math.max(6,p.w*.6),p.dmg*.8,{set:p.hitO,rockBreak:p.rb,fire:p.st==='fire'})&&!p.pierce&&!p.tg){p.life=0;wall=true}}
 if(p.life>0){const fall=projFall69(p);for(const g of TGT(p.own)){if(g===p.own||g.dead||p.hit.has(g)||(p.pierce&&p.hit.size>=capOf(p.cc))||(p.only&&g!==p.only))continue;if((g.x-p.x)**2+(g.y-p.y)**2<(g.r+p.w)**2){p.hit.add(g);if(p.feint)feintHit(p.own,g,p.feint,p.dmg*fall);else hurt(p.own,g,p.dmg*fall,p.kb,p.a,p.stun,{dt6:p.dt6,slow:p.slow,dotSet:p.dot,drain:p.drain,dotC:p.st==='fire'?'#ffb070':null,ult:p.ult,cc:p.cc,proj90:1,s90:p.s90/* [Claude 9.0] */});if(!p.pierce){p.life=0;break}}}}
 if(p.life<=0){if(wall||p.hit.size===0||p.pierce)dissip69(p.x,p.y,PCOL[p.st]||'#aef4ff',wall);projs.splice(i,1)}}}
var PROJ6=[],RFX6=[];
{const _dg=drawGroundFx;drawGroundFx=function(){_dg.apply(this,arguments);try{drawReach6()}catch(e){}}}

/* ===================== 6.x hub screen, quest tracker, waypoint, stagger bar, title tag, per-frame ticks, dev tools ===================== */
var hubEl6=document.createElement('div');hubEl6.id='hub6';hubEl6.className='scr hide';
hubEl6.innerHTML='<div class="card wide iv"><h2 class="t">สมุดจอมยุทธ</h2><p class="sub" id="hub6Sub"></p><div id="hub6Tabs" role="tablist"></div><div id="hub6Body"></div><div class="btns"><button class="go" id="hub6Close" type="button">กลับสู่ยุทธภพ</button></div></div>';
document.body.append(hubEl6);
var HUBT6=[['q','ภารกิจ'],['t','ฉายาและความสำเร็จ'],['cx','สารานุกรม'],['m','พาหนะ สัตว์เลี้ยง ชุด'],['tw','หอคอยและประลองเงา'],['au','เสียง']];
var hubTab6='q',hubFrom6='play';
$('hub6Close').addEventListener('click',e=>{e.preventDefault();hubClose6()});
{const b=$('mHub6');if(b)b.addEventListener('click',()=>hubOpen6())}{const b=$('mAud6');if(b)b.addEventListener('click',()=>hubOpen6('au'))}
addEventListener('keydown',e=>{if(e.repeat)return;const c=e.code||'';if(c!=='KeyO')return;try{if(Object.keys(KB).some(a=>Array.isArray(KB[a])&&KB[a].includes('KeyO')))return}catch(er){}if(state==='hub6'){e.preventDefault();hubClose6()}else if(state==='play'){e.preventDefault();hubOpen6()}else return});
addEventListener('keydown',e=>{if(state==='hub6'&&(e.key||'').toLowerCase()==='escape'){e.stopPropagation();hubClose6()}if(state==='twpick'){const n=+((e.code||'').replace('Digit',''));if(n>=1&&n<=3){e.preventDefault();twPick6(n-1)}}},true);
/* tool bar button + quest tracker */
{const tl=$('tools'),mn=$('tMenu');if(tl&&tl.insertBefore&&mn){const b=document.createElement('button');b.className='tb';b.id='tHub6';b.type='button';b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4.5h10.5a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3z" fill="#ffe2a8" stroke="#4b3a3f" stroke-width="1.6" stroke-linejoin="round"/><path d="M8.5 9h6.5M8.5 12.5h6.5" stroke="#d1792e" stroke-width="1.8" stroke-linecap="round"/><path d="M5 17a3 3 0 0 1 3-3h10.5" fill="none" stroke="#4b3a3f" stroke-width="1.5"/></svg><span>สมุด</span><em id="hubBadge6"></em>';
 b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();hubOpen6()});tl.insertBefore(b,mn)}}
var qtEl6=document.createElement('div');qtEl6.id='qt6';qtEl6.setAttribute('role','button');qtEl6.tabIndex=0;
{const hp=$('tools');const par=hp&&hp.parentElement;(par&&par.append?par:document.body).append(qtEl6)}
qtEl6.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(state==='play')hubOpen6('q')});
var stgEl6=document.createElement('div');stgEl6.id='stg6';stgEl6.innerHTML='<b id="stg6n"></b><i><u id="stg6f"></u></i>';{const z=$('zone');const par=z&&z.parentElement;(par&&par.append?par:document.body).append(stgEl6)}
try{if(Array.isArray(UIDS)&&!UIDS.includes('qt6')){UIDS.push('qt6');UIN.qt6='ภารกิจที่ติดตาม';uiLoad();uiApply(uiLay)}}catch(e){}
var QT6={t:0,s:''};
{const _dg=drawGroundFx;drawGroundFx=function(){_dg.apply(this,arguments);try{const w=wayTick6();if(!w)return;const a=Math.atan2(w.y-P.y,w.x-P.x),R=58+Math.sin(gt*4)*4;const x=P.x+Math.cos(a)*R,y=P.y+Math.sin(a)*R*.8;
 ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.fillStyle=w.gate?'rgba(140,230,255,.85)':'rgba(255,214,110,.9)';ctx.strokeStyle='rgba(75,58,63,.8)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(14,0);ctx.lineTo(-8,-10);ctx.lineTo(-3,0);ctx.lineTo(-8,10);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()}catch(e){}}}
/* per-frame ticks */
var DQT6=0;
{const _u=update;update=function(dt){_u(dt);try{if(state!=='play'||!P)return;stgTick6(dt);twTick6(dt);saTick6(dt);codexTick6();rideTick6(dt);petTick6(dt);proj6Tick(dt);qtTick6(dt);
 DQT6-=dt;if(DQT6<=0){DQT6=20;dqRoll6()}}catch(e){if(!update.err6){update.err6=1;console.error(e)}}}}
{const _as=applySchoolUi;applySchoolUi=function(){_as();try{const t=$('bWt');if(t&&t.querySelector&&P){const o=t.querySelector('.atb6');if(o)o.remove();t.append(attrBadge6(attrOf6(P),true))}}catch(e){}}}
{const _ng=ivNg;ivNg=function(body){_ng(body);try{const tb=ivE('table','ivTbl at6t');const hd=ivE('tr');hd.append(ivE('th',null,'ปราณใน \\ ธาตุวิชา'));for(const a of ['yang','yin','taiji','adaptive']){const th=ivE('th');th.append(attrBadge6(a));hd.append(th)}tb.append(hd);
 const cur=ngOf(P),at=attrOf6(P);for(const n of ['yang','yin','taiji']){const tr=ivE('tr',n===cur?'me':'');tr.append(ivE('td',null,NG[n].ch+' '+NG[n].n));for(const a of ['yang','yin','taiji','adaptive']){const td=ivE('td',(n===cur&&a===at)?'me':'','+'+ATTR6T[n][a]+'%');tr.append(td)}tb.append(tr)}
 const L=attrLine6(P);body.append(ivE('h3',null,'ธาตุวิชากับปราณใน'),tb,ivE('p','h6d',L.txt));const sy=ivE('div','h6box');for(const k in SYN6)sy.append(ivE('p','h6d'+(L.sy===k?' on':''),SYN6[k]));body.append(sy)}catch(e){}}}
{const _st=ivStats;ivStats=function(body){_st(body);try{const R=reachTxt6(P);body.append(ivE('p','h6d',R.n+' · '+R.txt))}catch(e){}}}
/* PC skill bar: attribute badge next to the set button label (kept as text, so it never blocks clicks) */
/* dev panel */
{const _rd=renderDev;renderDev=function(){/* keeps every older section (5.3 vfxDemo53, 5.4 lfGm54) */_rd();const el=$('devBody');if(!el||!P)return;const g=dvSec(el,'เฟส 6: ภารกิจ หอคอย พาหนะ ประลองเงา','ใช้ทดสอบเท่านั้น');
 dvBt(g,'ตำลึง +1000',false,()=>giveSilver6(1000));dvBt(g,'เกียรติยศ +200',false,()=>giveHonor6(200));
 dvBt(g,'ปลดพาหนะและสัตว์เลี้ยงทุกตัว (ไม่รวมพรีเมียม)',false,()=>{for(const k in MNT6)S6.own.mount[k]=1;for(const k in PET6)S6.own.pet[k]=1;s6Save()});
 dvBt(g,'ข้ามภารกิจหลัก 1 ขั้น',false,()=>mqDone6());dvBt(g,'ปลดฉายาทั้งหมด',false,()=>{for(const t in TT6)S6.ach[t]=1;s6Save()});
 dvBt(g,'เข้าหอคอย',false,()=>{devClose();twEnter6()});dvBt(g,'ข้ามชั้นหอคอย +5',false,()=>{if(TW6.on){TW6.floor+=5;for(const m of TW6.foes)if(!m.dead){m.hp=0;kill(P,m)}}});
 dvBt(g,'ทำให้บอสใกล้สุดทรุด',false,()=>{let b=null,bd=1e9;for(const f of fighters)if(isBoss6(f)&&!f.dead){const d=Math.hypot(f.x-P.x,f.y-P.y);if(d<bd){bd=d;b=f}}if(b){stgInit6(b);stgBreak6(b,P)}else toast('ไม่มีบอสใกล้ๆ','')});
 dvBt(g,'ประลองกับเงาตัวเอง',false,()=>{devClose();arenaEnter6(buildCode6(P))});dvBt(g,'ล้างเซฟเฟส 6',false,()=>{S6=s6New();s6Save()})}}


zoneDerived();populate();updZn();
/* ---------- 1.6 auto landscape ---------- */
{const portrait=()=>matchMedia('(orientation:portrait)').matches;
 const relayout=()=>{resize();if(typeof HUD70!=='undefined'&&HUD70.on())return;if(document.body.classList.contains('touch')&&portrait()&&!document.body.classList.contains('port-ok')&&state==='play')openMenu()}; /* [Claude 7.0] แนวตั้งเล่นได้ทันที */
 addEventListener('orientationchange',()=>{setTimeout(relayout,60);setTimeout(relayout,350)});
 if(window.visualViewport)visualViewport.addEventListener('resize',()=>setTimeout(resize,30));
 matchMedia('(orientation:portrait)').addEventListener?.('change',()=>setTimeout(relayout,60));
 $('rotOk').addEventListener('click',()=>{document.body.classList.add('port-ok');resize()});
 const tryLand=()=>{if(!document.body.classList.contains('touch')||(typeof HUD70!=='undefined'&&HUD70.on()))return; /* [Claude 7.0] ไม่ล็อกแนวนอน */try{const d=document.documentElement,lock=()=>{try{const p=screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape');if(p&&p.catch)p.catch(()=>{})}catch(e){}};
  if(!document.fullscreenElement&&d.requestFullscreen){const p=d.requestFullscreen({navigationUI:'hide'});if(p&&p.then)p.then(lock,()=>{});else lock()}else lock()}catch(e){}};
 $('go').addEventListener('click',tryLand);}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='play')openMenu()});
resize();
// Pace presentation on high-refresh screens without accumulating drift.
let next91=0;
requestAnimationFrame(t=>{last=t;requestAnimationFrame(function loop(ts){requestAnimationFrame(loop);
 if(!leg90()){
  if(ts+0.5<next91&&ts-last<16)return;
  next91=(next91&&ts-next91<16?next91:ts)+1000/60;
 }
 let dt=Math.min(.05,(ts-last)/1000||0);last=ts;
 if(dt>0){avgDt+=(dt-avgDt)*.05;fxQ=avgDt>.026?Math.max(.45,fxQ-.02):avgDt<.019?Math.min(1,fxQ+.01):fxQ}
 if(dt>0&&(state==='play'||state==='title'||(state==='school'&&!inGame()))){if(typeof BT6!=='undefined'&&BT6.t>0){BT6.t-=dt;dt*=BT6.s}if(hitStop>0){hitStop-=dt;dt*=.15}update(dt);if(state==='play')updHud()}
 render()})});
/* 6.5: tag legend and หลัวเฟิง sets with damage types now that LGS/LFS exist (01 ran before them) */
dtTagAll6();
