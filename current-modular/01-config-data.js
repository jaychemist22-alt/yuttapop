/* ยุทธภพพเนจร v6 (v3-modular) · 01-config-data.js
   ค่าคงที่ ตัวช่วยพื้นฐาน และข้อมูลเกม (8 สำนัก 24 วิชา, วิชาลับ, ปราณ, อาวุธ, อุปกรณ์/คราฟต์/เควสต์/ฉายา/หอคอย/สัตว์ขี่/สัตว์เลี้ยง)
   ไฟล์ทั้งหมดโหลดด้วย <script src> ตามลำดับใน index.html และใช้ตัวแปรร่วมกัน (classic script, ไม่ใช่ ES module)
   ดูว่าฟังก์ชันไหนอยู่ไฟล์ไหนได้ใน FILE_MAP.md */
const $=i=>document.getElementById(i);
let cv=$('cv'),ctx=cv.getContext('2d',leg90()?undefined:{alpha:false});
const TILE=48,CH=8,CPX=CH*TILE,CELL=96;let MW=80,MH=80,WW=MW*TILE,WH=MH*TILE,ZSX=0,ZSY=0;
const T={GRASS:0,FOREST:1,SAND:2,WATER:3,PATH:4,FLOOR:5,ROCK:6,BRIDGE:7};
const PI=Math.PI,TAU=PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const rand=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.random()*a.length|0];
const angDiff=(a,b)=>{let d=(a-b)%TAU;if(d>PI)d-=TAU;if(d<-PI)d+=TAU;return Math.abs(d)};
function hash(x,y){let h=(Math.imul((x|0)+ZSX,374761393)+Math.imul((y|0)+ZSY,668265263))|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return (h>>>0)/4294967296}
function vnoise(x,y){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);const a=hash(xi,yi),b=hash(xi+1,yi),c=hash(xi,yi+1),d=hash(xi+1,yi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
function fbm(x,y){let s=0,a=.5,f=1;for(let i=0;i<4;i++){s+=a*vnoise(x*f,y*f);a*=.5;f*=2}return s/.9375}
const ZONES={
 sect_cloud:{n:'สำนักเมฆาคราม',t:'sect',sect:'cloud',sz:80,wx:40,wy:20,seed:11,th:'cloud',sub:['ชะง่อนผาหมอก'],L:['city_center','peak_orthodox']},
 sect_iron:{n:'สำนักภูผาเหล็ก',t:'sect',sect:'iron',sz:80,wx:9,wy:31,seed:23,th:'iron',sub:['เหมืองหิน','เตาหลอม'],L:['city_west']},
 sect_moon:{n:'สำนักเงาจันทรา',t:'sect',sect:'moon',sz:80,wx:31,wy:81,seed:37,th:'moon',sub:['หุบเงาจันทร์'],L:['city_west','peak_evil']},
 sect_jade:{n:'สำนักธาราหยก',t:'sect',sect:'jade',sz:80,wx:90,wy:29,seed:41,th:'jade',sub:['เกาะกลางน้ำ'],L:['city_east']},
 sect_fire:{n:'สำนักเพลิงพยัคฆ์',t:'sect',sect:'fire',sz:80,wx:7,wy:67,seed:53,th:'fire',sub:['หุบเขาอัคคี'],L:['city_west']},
 sect_phoenix:{n:'สำนักหงส์ชาด',t:'sect',sect:'phoenix',sz:80,wx:94,wy:63,seed:67,th:'phoenix',sub:['สวนพฤกษาชั้นใน'],L:['city_east']},
 sect_wind:{n:'สำนักวายุพเนจร',t:'sect',sect:'wind',sz:80,wx:57,wy:85,seed:71,th:'wind',sub:['ค่ายลมชายทุ่ง','ทางแยกลมหวน'],L:['city_center']},
 sect_venom:{n:'สำนักพิษมรกต',t:'sect',sect:'venom',sz:80,wx:80,wy:88,seed:83,th:'venom',sub:['ดงบึงพิษ'],L:['city_east']},
 city_center:{n:'เมืองลั่วหยางน้อย',t:'city',sz:64,wx:50,wy:52,seed:97,th:'city',bonus:'xp',bn:'XP ปราณ +20%',L:['city_east','city_west','sect_cloud','sect_wind','peak_orthodox']},
 city_east:{n:'เมืองท่าแม่น้ำหยก',t:'city',sz:64,wx:76,wy:55,seed:101,th:'cityE',bonus:'regen',bn:'ฟื้นพลังชีวิต ลมปราณ ตัวเบา +25%',L:['sect_jade','sect_phoenix','sect_venom','city_center']},
 city_west:{n:'เมืองด่านศิลาเพลิง',t:'city',sz:64,wx:24,wy:55,seed:113,th:'cityW',bonus:'atk',bn:'พลังโจมตี +8%',L:['sect_iron','sect_fire','sect_moon','city_center','peak_evil']},
 peak_orthodox:{n:'ยอดเขาเมฆาพิสุทธิ์',t:'peak',fac:'orthodox',sz:72,wx:67,wy:15,seed:127,th:'peakO',L:['city_center','sect_cloud']},
 peak_evil:{n:'หุบเขามารทมิฬ',t:'peak',fac:'evil',sz:72,wx:11,wy:92,seed:131,th:'peakE',L:['city_west','sect_moon']}};
/* terrain themes: pal = tile colours, rock/forest/sand thresholds, river/lake/pond/chasm water, tree mix, lamps, tint */
const TH={
 cloud:{pal:{g:['#d7ecd6','#d2e8d1','#dcf0db','#cfe5ce'],f:['#b5d8bd','#afd3b7','#bbddc2'],s:['#f2eee6','#eee9e0'],w:['#c6e6f3','#bfe2f0'],r:['#eceaf1','#e5e3ec','#f0eef4'],p:['#efece6','#e9e5de','#f3f0ea'],br:['#f6f6f8','#eeedf1','#fbfbfc','#e8e7ec']},rock:.64,forest:.6,mix:{pine:.55,blossom:.32,tree:.13},dens:.06,bamboo:.8,lamp:'stone',nl:6,amb:'rgba(255,255,255,.10)'},
 iron:{pal:{g:['#d9d2a4','#d4cc9e','#ded7ab','#cfc799'],f:['#bcbd8c','#b6b786','#c2c392'],s:['#ecd8a8','#e7d2a0'],r:['#cfae84','#c7a57a','#d5b68d'],p:['#dccdb7','#d5c5ae','#e2d4bf'],br:['#e9d2b0','#e2c9a4','#efdabb','#dcc29b']},rock:.6,forest:.66,rocks:.16,mix:{pine:.45,tree:.55},dens:.03,bamboo:.82,lamp:'torch',nl:6,tint:['rgba(255,226,172,.22)','multiply']},
 moon:{pal:{g:['#b9b4dc','#b3aed7','#bfbae1','#ada8d2'],f:['#9c97c8','#9691c2','#a29dce'],s:['#d9d2ea','#d3cbe5'],w:['#8fa4d8','#899ed3'],r:['#9e96b8','#978fb2','#a59dbf'],p:['#cfc9df','#c8c1d9'],br:['#ddd6ec','#d5cde6','#e3dcf0','#cfc6e2']},forest:.52,bamboo:.5,mix:{tree:.5,pine:.5},dens:.04,lamp:'spirit',nl:7,tint:['rgba(150,135,215,.30)','multiply'],amb:'rgba(60,50,120,.10)'},
 jade:{pal:{g:['#b8e3c4','#b2debe','#bee8ca','#acd8b8'],f:['#93cfa6','#8dc9a0','#99d5ac'],w:['#8fd8e0','#89d2db']},river:1,lakeSub:1,pond:.74,mix:{tree:.5,blossom:.2,pine:.3},dens:.05,lamp:'stone',nl:6,tint:['rgba(185,240,225,.16)','multiply']},
 fire:{pal:{g:['#f0c99a','#ebc393','#f4cfa1'],f:['#d9b27e','#d3ac78'],s:['#f6d7a6','#f2d09d','#f8dcae'],r:['#e08a62','#d8805a','#e6946b'],p:['#ecc9a8','#e5c09e'],br:['#f3d2b3','#ecc7a5','#f6dabd','#e6bd98']},sand:.5,rock:.64,mix:{tree:.4,pine:.6},dens:.025,rocks:.05,bamboo:.85,lamp:'torch',nl:12,tint:['rgba(255,176,128,.20)','multiply']},
 phoenix:{pal:{g:['#f6d6df','#f2d0da','#f9dce4','#efcad5'],f:['#ebbfcd','#e5b8c7','#efc6d3'],s:['#fbeee8','#f8e9e2'],w:['#bfe0f2','#b9dcef'],r:['#f1e9ee','#ebe2e8'],p:['#f6f1f4','#efe9ee','#faf6f8'],br:['#fbf6f7','#f4edef','#fffafb','#efe6e9']},mix:{blossom:.78,tree:.22},dens:.08,bamboo:.82,pav:3,lamp:'stone',nl:6,amb:'rgba(255,200,220,.06)'},
 wind:{pal:{g:['#b7e396','#b1de90','#bde89c','#abd88a']},forest:.72,bamboo:.6,mix:{tree:.7,pine:.3},dens:.018,forks:4,lamp:'stone',nl:4},
 venom:{pal:{g:['#9fcf8f','#99c989','#a5d595'],f:['#79b77a','#73b174','#7fbd80'],w:['#6fc9a8','#69c3a2'],s:['#c9dca6','#c3d6a0']},forest:.48,pond:.66,bamboo:.55,fdens:.4,mix:{tree:.7,pine:.3},dens:.05,lamp:'spirit',nl:5,tint:['rgba(115,205,145,.18)','multiply'],amb:'rgba(40,90,50,.08)'},
 city:{pal:{},mix:{tree:.7,blossom:.3},dens:.04,lamp:'stone',nl:6,market:1},
 cityE:{pal:{g:['#b8e3c4','#b2debe','#bee8ca'],w:['#8fd8e0','#89d2db']},river:1,mix:{tree:.6,blossom:.4},dens:.04,lamp:'stone',nl:6,market:1},
 cityW:{pal:{g:['#efcfa2','#eac99b','#f3d5a9'],s:['#f6d7a6','#f2d09d'],r:['#e08a62','#d8805a','#e6946b']},sand:.48,rock:.66,mix:{pine:.6,tree:.4},dens:.02,lamp:'torch',nl:10,market:1,tint:['rgba(255,190,140,.14)','multiply']},
 peakO:{pal:{g:['#e6f2f0','#e0eeec','#ebf5f3','#dcebe8'],f:['#cfe6e2','#c9e1dd'],w:['#f6f9fc','#eff4f9'],r:['#f0f0f4','#e8e8ee','#f4f4f8'],p:['#eeeae4','#e8e4dd']},chasm:.075,rock:.66,mix:{pine:.7,blossom:.3},dens:.05,bamboo:.85,lamp:'stone',nl:8,amb:'rgba(255,255,255,.14)'},
 peakE:{pal:{g:['#7a7190','#746b8a','#7f7696','#6f6685'],f:['#655d7a','#605875','#6a627f'],s:['#8c8399','#867d93'],w:['#2c2440','#28203a'],r:['#4d4560','#47405a','#544b66'],p:['#8b84a0','#857e9a'],br:['#9a92ad','#938ba6','#a198b3','#8d85a0']},chasm:.075,rock:.66,mix:{pine:.6,tree:.4},dens:.04,bamboo:.85,lamp:'spirit',nl:14,tint:['rgba(125,95,175,.38)','multiply'],amb:'rgba(30,15,55,.20)'}};

/* ---------- schools, 24 martial arts sets & unique VFX signatures ---------- */
const SLOTS=['atk','dash','s1','s2','s3'];
const SETUNLOCK=[1,3,6];
const WEPN={sword:'กระบี่',sabre:'ดาบหนัก',spear:'ทวน',dagger:'ดาบสั้นคู่',fist:'หมัดและฝ่ามือ',staff:'กระบอง',fan:'พัดเหล็ก',claw:'กรงเล็บ'};
const SCH={
cloud:{n:'สำนักเมฆาคราม',sh:'เมฆา',tag:'กระบี่ · สายสมดุล',c:'#8be7f3',rgb:'160,240,255',robe:'#eef0e8',trim:'#258f88',sash:'#1fa08f',bHp:110,gHp:14,bQi:90,gQi:10,gDm:.07,speed:192,st:[3,3,3,3],
 play:'เล่นง่ายที่สุด มีทั้งวิชาตีไกล วิชาล้างวง และฝ่ามือคุมคน สลับวิชาไปมาได้ตามสถานการณ์',
 realm:['เมฆาแรกก่อ','เมฆาลอยลม','เมฆาคลุมเขา','เมฆาทะลวงฟ้า','เมฆาไร้รูป','เมฆาสวรรค์'],
 pr:{n:'ลมปราณเมฆาหมุนเวียน',d:t=>'ฟันจังหวะที่สามโดนเป้า คืนลมปราณ '+(6+t*2)+' และลดคูลดาวน์ท่าทั้งสามลง '+(.5+t*.1).toFixed(1)+' วิ'},
 dash:{n:'ก้าวเมฆา',b:'ก้าว<br>เมฆา',t:'dash',aim:'dir',rng:150,cost:10,cd:3.2,d:'พุ่งตัวไปตามทิศที่ลาก ระหว่างพุ่งไม่มีสิ่งใดทำร้ายได้'},
 sets:[
 {n:'กระบี่เมฆาเหิน',sh:'เมฆาเหิน',wep:'sword',vfx:{rgb:'150,240,255',c:'#96f0ff',st:'cloud_arc',pt:'#d8fbff'},d:'สายตีไกล ปล่อยปราณกระบี่จากระยะปลอดภัย',sk:{
 s1:{n:'คลื่นกระบี่',b:'คลื่น<br>กระบี่',t:'proj',aim:'line',rng:420,spd:560,w:22,dmg:22,kb:220,stun:.22,pierce:true,fx:'wave',cost:26,cd:4.5,d:'ปล่อยคลื่นปราณกระบี่พุ่งเป็นเส้นตรง ทะลุคู่ต่อสู้ทุกคนที่ขวาง'},
 s2:{n:'กระบี่สามสาย',b:'สาม<br>สาย',t:'proj',aim:'line',n3:3,spread:.22,rng:330,spd:640,w:16,dmg:13,kb:120,stun:.1,fx:'wave',cost:28,cd:6,d:'สะบัดกระบี่ส่งปราณ 3 สายเป็นรูปพัด เหมาะยิงใส่คนที่วิ่งหนี'},
 s3:{n:'กระบี่ร่วงนภา',b:'ร่วง<br>นภา',t:'slam',aim:'area',rng:320,r:90,dmg:42,delay:.55,stun:.6,fx:'sky',cost:55,cd:15,unlock:3,d:'เรียกเงากระบี่ร่วงลงจากฟ้าตรงจุดที่เลือก คนในวงมึนงง'}}},
 {n:'กระบี่พายุหมุน',sh:'พายุหมุน',wep:'sword',vfx:{rgb:'200,248,255',c:'#c8f8ff',st:'whirl',pt:'#ffffff'},d:'สายประชิด บุกเข้ากลางวงแล้วหมุนกระบี่',sk:{
 s1:{n:'พายุกระบี่',b:'พายุ<br>กระบี่',t:'spin',aim:'self',r:86,dmg:8,cost:34,cd:8,d:'หมุนกระบี่รอบกาย ฟันทุกคนรอบตัว 4 ครั้ง ครั้งสุดท้ายผลักกระเด็น'},
 s2:{n:'กระบี่ทะลวงเมฆ',b:'ทะลวง<br>เมฆ',t:'strike',aim:'area',rng:240,r:70,dmg:30,stun:.25,fx:'sky',cost:30,cd:7,d:'วูบตัวไปโผล่ตรงจุดที่เลือกแล้วฟันรอบกาย ใช้ไล่ตามคนหนี'},
 s3:{n:'เกราะเมฆา',b:'เกราะ<br>เมฆา',t:'buff',kind:'barrier',aim:'self',dur:5,amt:.28,cost:40,cd:16,unlock:3,d:'ห่อกายด้วยเมฆปราณ ดูดซับความเสียหายได้ 28% ของพลังชีวิตสูงสุด นาน 5 วิ'}}},
 {n:'ฝ่ามือเมฆาพสุธา',sh:'ฝ่ามือ',wep:'fist',vfx:{rgb:'255,220,130',c:'#ffdc82',st:'palm_ring',pt:'#ffe8a0'},d:'สายคุมคน ผลัก ดึง และทุบให้มึน',sk:{
 s1:{n:'ฝ่ามือผลักลม',b:'ผลัก<br>ลม',t:'proj',aim:'line',rng:230,spd:700,w:34,dmg:16,kb:420,stun:.35,pierce:true,fx:'gold',cost:22,cd:5,d:'ผลักฝ่ามือส่งลมปราณระยะสั้น คนที่โดนกระเด็นไกลและมึนเล็กน้อย'},
 s2:{n:'ฝ่ามือดูดเมฆ',b:'ดูด<br>เมฆ',t:'proj',aim:'line',rng:340,spd:620,w:26,dmg:12,kb:-330,stun:.45,fx:'wave',cost:28,cd:8,d:'ปล่อยปราณไปคล้องคู่ต่อสู้แล้วดึงกลับมาหาตัว พร้อมทำให้มึน'},
 s3:{n:'ฝ่ามือพสุธา',b:'ฝ่ามือ<br>พสุธา',t:'slam',aim:'area',rng:290,r:88,dmg:40,delay:.5,stun:.75,fx:'palm',cost:55,cd:15,unlock:3,d:'ฟาดฝ่ามือปราณลงตรงจุดที่เลือก คู่ต่อสู้ในวงมึนงงชั่วครู่'}}}]},
iron:{n:'สำนักภูผาเหล็ก',sh:'ภูผา',tag:'ดาบหนัก · สายแกร่ง',c:'#e8a95b',rgb:'255,214,170',robe:'#5f3f2b',trim:'#b87630',sash:'#d0883a',bHp:135,gHp:20,bQi:80,gQi:8,gDm:.075,speed:174,st:[5,2,2,4],
 play:'ตัวถึก เดินช้าแต่ทนมือ ลมปราณภายในช่วยชีวิตตอนเลือดน้อย',
 realm:['หินแรกแข็ง','หินผาเหล็ก','ภูผาตระหง่าน','ภูผาค้ำฟ้า','ภูผาไร้คลอน','ภูผาอมตะ'],
 pr:{n:'กายศิลาเหล็ก',d:t=>'ลดความเสียหายที่ได้รับ '+(10+t*3)+'% · พลังชีวิตต่ำกว่า 35% เกราะหินขึ้นเอง '+(2+t*.4).toFixed(1)+' วิ (รอ 30 วิ)'},
 dash:{n:'พุ่งชนกระทิง',b:'พุ่ง<br>ชน',t:'dash',aim:'dir',rng:140,hit:{dmg:14,stun:.5},cost:12,cd:4.5,d:'พุ่งชนไปตามทิศที่ลาก ใครขวางทางโดนกระแทกจนมึน'},
 sets:[
 {n:'ดาบผ่าภูผา',sh:'ผ่าภูผา',wep:'sabre',vfx:{rgb:'240,185,105',c:'#f0b969',st:'heavy_arc',pt:'#e8b570'},d:'ดาบหนักฟันแรง กระโจนถล่มใส่กลางวง',sk:{
 s1:{n:'ดาบผ่าแผ่นดิน',b:'ผ่า<br>แผ่นดิน',t:'proj',aim:'line',rng:280,spd:760,w:34,dmg:28,kb:120,stun:.1,pierce:true,slow:[.4,1.6],fx:'earth',cost:24,cd:5,d:'ฟันดาบลงพื้น รอยแยกพุ่งไปข้างหน้า คู่ต่อสู้ที่โดนเดินช้าลง'},
 s2:{n:'ดาบกวาดหิน',b:'กวาด<br>หิน',t:'spin',aim:'self',r:82,dmg:10,cost:32,cd:9,d:'เหวี่ยงดาบหนักกวาดรอบตัว 4 ครั้ง ครั้งสุดท้ายผลักกระเด็น'},
 s3:{n:'ภูผาถล่มฟ้า',b:'ภูผา<br>ถล่ม',t:'leap',aim:'area',rng:260,r:100,dmg:42,stun:.6,fx:'rock',cost:50,cd:14,unlock:3,d:'กระโจนขึ้นฟ้าแล้วทิ้งตัวลงจุดที่เลือก ระหว่างลอยตัวไม่มีใครทำร้ายได้ คนในวงมึน'}}},
 {n:'กระบองค้ำภูผา',sh:'ค้ำภูผา',wep:'staff',vfx:{rgb:'224,160,85',c:'#e0a055',st:'staff_arc',pt:'#f2d09b'},d:'สายป้องกัน ตั้งรับเกราะหินแล้วกระแทกให้มึนนาน',sk:{
 s1:{n:'กระบองกวาดพสุธา',b:'กวาด<br>พสุธา',t:'proj',aim:'line',rng:200,spd:680,w:46,dmg:20,kb:320,stun:.35,pierce:true,fx:'earth',cost:22,cd:5,d:'กวาดกระบองส่งแรงกระแทกกว้างระยะสั้น คนที่โดนกระเด็นและมึน'},
 s2:{n:'เกราะภูผา',b:'เกราะ<br>ภูผา',t:'buff',kind:'guard',aim:'self',dur:4,cost:30,cd:13,d:'เรียกปราณเป็นเกราะหิน รับความเสียหายแค่ครึ่ง ไม่มึนไม่กระเด็น อยู่นาน 4 วิขึ้นไป'},
 s3:{n:'ปักกระบองสะเทือนเขา',b:'สะเทือน<br>เขา',t:'slam',aim:'area',rng:220,r:115,dmg:30,delay:.35,stun:1,fx:'rock',cost:50,cd:15,unlock:3,d:'ปักกระบองลงดินจนพื้นสะเทือน คนในวงมึนนานถึง 1 วิ'}}},
 {n:'หมัดเหล็กผาแตก',sh:'หมัดเหล็ก',wep:'fist',vfx:{rgb:'255,155,75',c:'#ff9b4b',st:'palm_ring',pt:'#ffbb77'},d:'สายบ้าพลัง เปิดโทสะแล้วชกให้หนักที่สุด',sk:{
 s1:{n:'หมัดทะลวงหิน',b:'ทะลวง<br>หิน',t:'proj',aim:'line',rng:170,spd:820,w:30,dmg:32,kb:360,stun:.2,fx:'earth',cost:24,cd:5,d:'ชกหมัดส่งแรงปราณระยะใกล้ แรงที่สุดในสายนี้ ผลักกระเด็น'},
 s2:{n:'โทสะภูผา',b:'โทสะ<br>ภูผา',t:'buff',kind:'rage',aim:'self',dur:5,cost:30,cd:15,d:'ปลุกโทสะ 5 วิ ทุกการโจมตีแรงขึ้น 30%'},
 s3:{n:'หมัดถล่มภูผา',b:'หมัด<br>ถล่ม',t:'leap',aim:'area',rng:230,r:90,dmg:50,stun:.5,fx:'rock',cost:50,cd:14,unlock:3,d:'กระโดดชกลงจุดที่เลือก วงเล็กกว่าแต่แรงกว่าภูผาถล่มฟ้า'}}}]},
moon:{n:'สำนักเงาจันทรา',sh:'จันทรา',tag:'ดาบสั้นคู่ · สายลอบสังหาร',c:'#c7a8ff',rgb:'210,190,255',robe:'#27213a',trim:'#7d63b8',sash:'#9f86d8',bHp:95,gHp:11,bQi:95,gQi:11,gDm:.085,speed:208,st:[2,3,5,4],
 play:'เร็วและแรงแต่บาง ซ่อนตัวเข้าหา สังหารแล้วหายเข้าเงาก่อนโดนรุม',
 realm:['เงาแรกพราง','เงาสลัว','จันทร์เสี้ยว','จันทร์ครึ่งดวง','จันทร์เต็มดวง','เงาไร้ร่อง'],
 pr:{n:'ลมปราณเงาจันทร์',d:t=>'โอกาสคริติคอล '+(20+t*3)+'% แรง ×1.8 · สังหารได้ หายเข้าเงาทันที '+(1.5+t*.2).toFixed(1)+' วิ และคืนลมปราณ 20'},
 dash:{n:'ย่างเงา',b:'ย่าง<br>เงา',t:'blink',aim:'dir',rng:170,cost:10,cd:4,d:'หายตัวไปโผล่ตามทิศที่ลาก ข้ามสิ่งกีดขวางได้ ฟันครั้งถัดไปติดคริติคอลแน่นอน'},
 sets:[
 {n:'ดาบคู่เงาจันทร์',sh:'ดาบคู่',wep:'dagger',vfx:{rgb:'205,180,255',c:'#cdb4ff',st:'twin_crescent',pt:'#e4d6ff'},d:'สายลอบสังหาร ซ่อนตัวแล้วปิดงาน',sk:{
 s1:{n:'เข็มเงาสามดอก',b:'เข็ม<br>เงา',t:'proj',aim:'line',n3:3,spread:.2,rng:360,spd:720,w:16,dmg:11,kb:40,stun:0,dot:[4,3],fx:'needle',cost:22,cd:5,d:'ซัดเข็ม 3 เล่มเป็นรูปพัด เข็มฝังพิษกัดพลังชีวิตต่ออีก 3 วิ'},
 s2:{n:'ม่านเงาจันทร์',b:'ม่าน<br>เงา',t:'buff',kind:'stealth',aim:'self',dur:3,cost:28,cd:13,d:'ซ่อนตัวในเงา คู่ต่อสู้มองไม่เห็น วิ่งเร็วขึ้น การโจมตีแรกหลังออกจากเงาแรงขึ้นครึ่งหนึ่ง'},
 s3:{n:'จันทราประหาร',b:'จันทรา<br>ประหาร',t:'strike',aim:'area',rng:280,r:78,dmg:44,stun:.2,exec:.4,fx:'moon',cost:48,cd:14,unlock:3,d:'หายตัวไปปรากฏตรงจุดที่เลือกแล้วฟันรอบกาย เป้าที่พลังชีวิตต่ำกว่า 40% โดนแรงขึ้นครึ่งหนึ่ง'}}},
 {n:'กรงเล็บเสี้ยวจันทร์',sh:'กรงเล็บ',wep:'claw',vfx:{rgb:'235,140,225',c:'#eb8ce1',st:'claw3',pt:'#f5b5ef'},d:'สายดูดเลือด ตะปบถี่ ยิ่งตียิ่งฟื้น',sk:{
 s1:{n:'เล็บเงาตะปบ',b:'ตะปบ<br>เงา',t:'strike',aim:'area',rng:170,r:62,dmg:24,stun:.3,exec:.5,fx:'moon',cost:22,cd:5,d:'วูบไปตะปบตรงจุดที่เลือก เป้าที่พลังชีวิตต่ำกว่าครึ่งโดนแรงขึ้น'},
 s2:{n:'เล็บดูดชีวา',b:'ดูด<br>ชีวา',t:'proj',aim:'line',rng:230,spd:760,w:24,dmg:20,kb:60,stun:.1,drain:.6,fx:'moon',cost:26,cd:7,d:'ส่งเล็บปราณออกไป ความเสียหาย 60% กลับมาเป็นพลังชีวิตของเรา'},
 s3:{n:'จันทร์เสี้ยวพันเงา',b:'พัน<br>เงา',t:'spin',aim:'self',r:80,dmg:11,cost:42,cd:12,unlock:3,d:'หมุนตัวตะปบรอบกาย 4 ครั้ง ใช้ตอนโดนรุม'}}},
 {n:'เข็มพันจันทรา',sh:'พันเข็ม',wep:'dagger',vfx:{rgb:'225,220,255',c:'#e1dcff',st:'needle_ray',pt:'#ffffff'},d:'สายตีไกล โปรยเข็มแล้ววิ่งหนีเร็ว',sk:{
 s1:{n:'ฝนเข็มจันทร์',b:'ฝน<br>เข็ม',t:'proj',aim:'line',n3:5,spread:.16,rng:340,spd:760,w:14,dmg:8,kb:30,stun:0,dot:[3,3],fx:'needle',cost:26,cd:6,d:'โปรยเข็ม 5 เล่มเป็นรูปพัดกว้าง ทุกเล่มฝังพิษ'},
 s2:{n:'ก้าวเงาเร่ง',b:'เงา<br>เร่ง',t:'buff',kind:'haste',aim:'self',dur:3,cost:20,cd:12,d:'วิ่งเร็วขึ้น 40% นาน 3 วิ ใช้ไล่ล่าหรือหนี'},
 s3:{n:'ตาข่ายเงาจันทร์',b:'ตาข่าย<br>เงา',t:'slam',aim:'area',rng:320,r:100,dmg:26,delay:.4,stun:.9,slow:[.5,2],fx:'moon',cost:48,cd:15,unlock:3,d:'ทอดตาข่ายเงาลงจุดที่เลือก คนในวงมึนแล้วเดินช้าลงอีก 2 วิ'}}}]},
jade:{n:'สำนักธาราหยก',sh:'ธารา',tag:'ทวน · สายคุมเชิงและฟื้นฟู',c:'#7fe0c0',rgb:'170,240,220',robe:'#d8ede5',trim:'#349e88',sash:'#2f8f7a',bHp:105,gHp:13,bQi:110,gQi:14,gDm:.065,speed:186,st:[3,5,3,2],
 play:'ยืนระยะ ทำให้ศัตรูช้าและแข็งค้าง ฟื้นตัวเองได้ ลมปราณไม่ค่อยหมด',
 realm:['หยดน้ำแรก','ลำธารใส','สายน้ำไหลริน','แม่น้ำกว้าง','ทะเลสาบหยก','มหาสมุทรสงบ'],
 pr:{n:'ลมปราณสายธารไม่ขาด',d:t=>'ลมปราณฟื้นเร็วขึ้น '+(40+t*10)+'% · ถูกโจมตีมีโอกาส '+(12+t*2)+'% ฟื้นพลังชีวิต '+(5+t)+'% (รอ 6 วิ)'},
 dash:{n:'ก้าวสายน้ำ',b:'ก้าว<br>สายน้ำ',t:'dash',aim:'dir',rng:150,heal:.06,cost:10,cd:3.6,d:'ลื่นไหลไปตามทิศที่ลาก ไม่มีสิ่งใดทำร้ายได้ และฟื้นพลังชีวิตเล็กน้อย'},
 sets:[
 {n:'ทวนมังกรวารี',sh:'ทวนวารี',wep:'spear',vfx:{rgb:'110,220,255',c:'#6edcff',st:'lance_spiral',pt:'#c8f6ff'},d:'ทวนยาว ทำให้ช้าแล้วแช่แข็ง',sk:{
 s1:{n:'มังกรวารี',b:'มังกร<br>วารี',t:'proj',aim:'line',rng:460,spd:430,w:30,dmg:20,kb:160,stun:.15,pierce:true,slow:[.4,2],fx:'water',cost:26,cd:5,d:'ปล่อยมังกรน้ำพุ่งช้าแต่ไกล ทะลุทุกคน คนที่โดนเดินช้าลง 2 วิ'},
 s2:{n:'ทวนหมุนกระแสน้ำ',b:'หมุน<br>กระแส',t:'spin',aim:'self',r:96,dmg:7,cost:32,cd:9,d:'หมุนทวนยาวรอบตัว 4 ครั้ง วงกว้างที่สุด'},
 s3:{n:'ทะเลสาบเยือกแข็ง',b:'ทะเลสาบ<br>เยือกแข็ง',t:'slam',aim:'area',rng:300,r:105,dmg:32,delay:.7,stun:1.2,fx:'ice',cost:55,cd:16,unlock:3,d:'แผ่ไอเย็นลงจุดที่เลือก ครู่หนึ่งวงจะแข็งเป็นน้ำแข็ง คนข้างในแข็งค้างนาน'}}},
 {n:'พัดคลื่นหยก',sh:'พัดหยก',wep:'fan',vfx:{rgb:'135,240,205',c:'#87f0cd',st:'petal_fan',pt:'#c6ffe9'},d:'สายฟื้นฟู ซัดคลื่นไล่คนแล้วรักษาตัว',sk:{
 s1:{n:'พัดคลื่นซัด',b:'คลื่น<br>ซัด',t:'proj',aim:'line',rng:300,spd:520,w:42,dmg:16,kb:300,stun:.15,pierce:true,fx:'water',cost:22,cd:5,d:'โบกพัดส่งคลื่นน้ำกว้าง ผลักทุกคนที่ขวางออกไป'},
 s2:{n:'วังวนชุ่มชีวา',b:'วังวน<br>ชีวา',t:'buff',kind:'regen',aim:'self',dur:4,r:110,heal:.26,cost:36,cd:14,d:'วังวนน้ำล้อมกาย ฟื้นพลังชีวิตต่อเนื่อง 4 วิ ศัตรูที่อยู่ในวงเดินช้าลง'},
 s3:{n:'สายน้ำพันธนาการ',b:'พันธ<br>นาการ',t:'proj',aim:'line',rng:380,spd:600,w:24,dmg:18,kb:-320,stun:.7,fx:'water',cost:40,cd:12,unlock:3,d:'ปล่อยสายน้ำไปรัดคู่ต่อสู้ ดึงกลับมาหาตัวแล้วตรึงไว้ชั่วครู่'}}},
 {n:'ฝ่ามือธาราเย็น',sh:'ธาราเย็น',wep:'fist',vfx:{rgb:'195,245,255',c:'#c3f5ff',st:'frost_palm',pt:'#e8fbff'},d:'สายป้องกัน ม่านหมอกซับแรงและน้ำแข็งวงใหญ่',sk:{
 s1:{n:'ฝ่ามือเกล็ดน้ำแข็ง',b:'เกล็ด<br>น้ำแข็ง',t:'proj',aim:'line',rng:320,spd:600,w:22,dmg:18,kb:80,stun:.1,slow:[.6,2],fx:'water',cost:22,cd:5,d:'ผลักฝ่ามือส่งเกล็ดน้ำแข็ง คนที่โดนเดินช้าลงมาก 2 วิ'},
 s2:{n:'ม่านหมอกหยก',b:'หมอก<br>หยก',t:'buff',kind:'barrier',aim:'self',dur:5,amt:.3,cost:34,cd:15,d:'ม่านหมอกห่อกาย ดูดซับความเสียหาย 30% ของพลังชีวิตสูงสุด นาน 5 วิ'},
 s3:{n:'ธารน้ำแข็งพันวง',b:'ธาร<br>น้ำแข็ง',t:'slam',aim:'area',rng:260,r:125,dmg:24,delay:.9,stun:1.4,fx:'ice',cost:55,cd:17,unlock:3,d:'วงน้ำแข็งใหญ่กว่าทะเลสาบเยือกแข็ง ช้ากว่าแต่แช่แข็งนานกว่า'}}}]},
fire:{n:'สำนักเพลิงพยัคฆ์',sh:'เพลิง',tag:'หมัดและดาบ · สายบุกดุดัน',c:'#ff8a55',rgb:'255,170,120',robe:'#5c1e14',trim:'#d94c24',sash:'#e2552f',bHp:120,gHp:16,bQi:80,gQi:8,gDm:.08,speed:196,st:[4,2,4,4],
 play:'บุกเข้าหาตลอด ยิ่งเลือดน้อยยิ่งแรง โจมตีปกติจุดไฟเผาคู่ต่อสู้',
 realm:['ประกายไฟ','เพลิงก่อ','เพลิงโหม','เพลิงผลาญป่า','เพลิงพยัคฆ์','เพลิงไร้ดับ'],
 pr:{n:'ไฟโทสะพยัคฆ์',d:t=>'พลังชีวิตหายทุก 10% แรงขึ้น '+(3+t*.5).toFixed(1)+'% · โจมตีปกติมีโอกาส '+(15+t*3)+'% จุดไฟเผา 3 วิ'},
 dash:{n:'กระโจนพยัคฆ์',b:'กระโจน<br>พยัคฆ์',t:'dash',aim:'dir',rng:150,hit:{dmg:12,stun:.25},cost:11,cd:4,d:'กระโจนไปตามทิศที่ลาก ตะปบคนที่ขวางทาง'},
 sets:[
 {n:'หมัดพยัคฆ์เพลิง',sh:'หมัดเพลิง',wep:'fist',vfx:{rgb:'255,135,55',c:'#ff8737',st:'palm_ring',pt:'#ffba6b'},d:'หมัดไฟเผาต่อเนื่อง เปิดโทสะแล้วตะครุบ',sk:{
 s1:{n:'หมัดเพลิงพุ่ง',b:'หมัด<br>เพลิง',t:'proj',aim:'line',rng:300,spd:640,w:24,dmg:22,kb:180,stun:.15,dot:[5,3],fx:'fire',cost:24,cd:5,d:'ชกส่งลูกไฟพุ่งตรง คนที่โดนไหม้ต่ออีก 3 วิ'},
 s2:{n:'โทสะพยัคฆ์',b:'โทสะ<br>พยัคฆ์',t:'buff',kind:'rage',aim:'self',dur:5,cost:28,cd:14,d:'คำรามปลุกโทสะ 5 วิ ทุกการโจมตีแรงขึ้น 30%'},
 s3:{n:'พยัคฆ์ตะครุบ',b:'พยัคฆ์<br>ตะครุบ',t:'leap',aim:'area',rng:280,r:90,dmg:44,stun:.5,fx:'fire',cost:48,cd:13,unlock:3,d:'กระโจนตะครุบลงจุดที่เลือก ระเบิดไฟรอบตัวตอนลง'}}},
 {n:'ดาบเพลิงผลาญ',sh:'ดาบเพลิง',wep:'sabre',vfx:{rgb:'255,105,40',c:'#ff6928',st:'heavy_arc',pt:'#ffcf75'},d:'ดาบไฟฟันกว้าง เผาทั้งวง',sk:{
 s1:{n:'ดาบไฟจันทร์เสี้ยว',b:'ดาบ<br>ไฟ',t:'proj',aim:'line',rng:360,spd:600,w:32,dmg:22,kb:150,stun:.12,pierce:true,fx:'fire',cost:26,cd:5,d:'ฟันส่งคลื่นไฟรูปจันทร์เสี้ยว ทะลุทุกคนที่ขวาง'},
 s2:{n:'วงเพลิงหมุน',b:'วง<br>เพลิง',t:'spin',aim:'self',r:88,dmg:9,cost:34,cd:9,d:'หมุนดาบไฟรอบกาย 4 ครั้ง ครั้งสุดท้ายผลักกระเด็น'},
 s3:{n:'อัสนีเพลิง',b:'อัสนี<br>เพลิง',t:'slam',aim:'area',rng:300,r:95,dmg:44,delay:.55,stun:.5,dot:[6,3],fx:'fire',cost:55,cd:15,unlock:3,d:'เรียกเพลิงจากฟ้าลงจุดที่เลือก คนในวงมึนแล้วไหม้ต่อ 3 วิ'}}},
 {n:'กรงเล็บพยัคฆ์',sh:'เล็บพยัคฆ์',wep:'claw',vfx:{rgb:'255,95,55',c:'#ff5f37',st:'claw3',pt:'#ffa866'},d:'ตะปบถี่ ดูดเลือดคืน ไม่ยอมถอย',sk:{
 s1:{n:'ตะปบเพลิง',b:'ตะปบ<br>เพลิง',t:'strike',aim:'area',rng:180,r:66,dmg:28,stun:.3,fx:'fire',cost:22,cd:5,d:'วูบไปตะปบตรงจุดที่เลือก ฟันรอบกาย'},
 s2:{n:'เลือดพยัคฆ์',b:'เลือด<br>พยัคฆ์',t:'proj',aim:'line',rng:220,spd:760,w:26,dmg:22,kb:80,stun:.1,drain:.6,fx:'fire',cost:26,cd:7,d:'กรงเล็บปราณระยะใกล้ ความเสียหาย 60% กลับมาเป็นพลังชีวิต'},
 s3:{n:'พยัคฆ์ร้อยกรงเล็บ',b:'ร้อย<br>กรงเล็บ',t:'spin',aim:'self',r:78,dmg:12,cost:42,cd:12,unlock:3,d:'ตะปบรัวรอบตัว 4 ครั้ง แรงสุดในบรรดาท่าหมุน แต่วงเล็ก'}}}]},
phoenix:{n:'สำนักหงส์ชาด',sh:'หงส์',tag:'พัดและกระบี่เบา · สายคุมระยะ',c:'#ff9ccf',rgb:'255,180,220',robe:'#7a1f3d',trim:'#f09cc2',sash:'#f3a5c4',bHp:100,gHp:12,bQi:105,gQi:12,gDm:.072,speed:200,st:[2,4,4,3],
 play:'ก่อกวนจากระยะกลาง ทำให้มึนและช้า คนที่เข้าประชิดมักโดนสะท้อนกลับ',
 realm:['ขนหงส์แรก','ปีกหงส์กาง','หงส์ร่อนลม','หงส์ชาดเริงระบำ','หงส์ทะยานฟ้า','หงส์อมตะ'],
 pr:{n:'ลมปราณหงส์สะท้อน',d:t=>'โดนตีระยะประชิด มีโอกาส '+(15+t*3)+'% สะท้อนความเสียหาย '+(40+t*4)+'% กลับและผลักกระเด็น (รอ 5 วิ)'},
 dash:{n:'ปีกหงส์ร่อน',b:'ปีก<br>หงส์',t:'dash',aim:'dir',rng:165,cost:10,cd:3.4,d:'ร่อนตัวไปตามทิศที่ลาก ไกลกว่าก้าวทั่วไป ระหว่างร่อนไม่มีสิ่งใดทำร้ายได้'},
 sets:[
 {n:'พัดหงส์ร่ายลม',sh:'พัดหงส์',wep:'fan',vfx:{rgb:'255,145,200',c:'#ff91c8',st:'petal_fan',pt:'#ffd1e8'},d:'ปาพัดคมและพายุลม ตีได้หลายคน',sk:{
 s1:{n:'พัดบินคมลม',b:'พัด<br>บิน',t:'proj',aim:'line',rng:380,spd:620,w:24,dmg:20,kb:120,stun:.12,pierce:true,fx:'pink',cost:22,cd:4.5,d:'ขว้างพัดเหล็กหมุนพุ่งตรง ทะลุทุกคนที่ขวาง'},
 s2:{n:'พายุพัดหงส์',b:'พายุ<br>พัด',t:'proj',aim:'line',n3:3,spread:.3,rng:260,spd:560,w:30,dmg:14,kb:280,stun:.2,fx:'pink',cost:28,cd:7,d:'โบกพัดส่งลม 3 ทาง ผลักทุกคนข้างหน้าออกไป'},
 s3:{n:'หงส์ร่ายระบำ',b:'หงส์<br>ร่ายรำ',t:'spin',aim:'self',r:100,dmg:8,cost:40,cd:11,unlock:3,d:'ร่ายรำพัดรอบกาย 4 ครั้ง วงกว้าง ใช้ไล่คนที่รุมเข้ามา'}}},
 {n:'กระบี่ขนหงส์',sh:'ขนหงส์',wep:'sword',vfx:{rgb:'255,190,210',c:'#ffbed2',st:'cloud_arc',pt:'#ffe4ec'},d:'กระบี่เบา โปรยขนหงส์แล้วโฉบปิดงาน',sk:{
 s1:{n:'ขนหงส์โปรยฝน',b:'ขน<br>หงส์',t:'proj',aim:'line',n3:5,spread:.14,rng:350,spd:700,w:14,dmg:9,kb:40,stun:.05,fx:'pink',cost:24,cd:5.5,d:'โปรยขนหงส์คม 5 เส้นเป็นรูปพัด'},
 s2:{n:'ปีกหงส์บังภัย',b:'ปีก<br>บังภัย',t:'buff',kind:'barrier',aim:'self',dur:5,amt:.26,cost:32,cd:15,d:'กางปีกปราณบังกาย ดูดซับความเสียหาย 26% ของพลังชีวิตสูงสุด นาน 5 วิ'},
 s3:{n:'หงส์ชาดโฉบ',b:'หงส์<br>โฉบ',t:'strike',aim:'area',rng:300,r:80,dmg:40,stun:.3,exec:.35,fx:'pink',cost:46,cd:13,unlock:3,d:'โฉบลงตรงจุดที่เลือกแล้วฟันรอบกาย เป้าที่เลือดน้อยโดนแรงขึ้น'}}},
 {n:'พัดลวงตา',sh:'พัดลวง',wep:'fan',vfx:{rgb:'235,140,255',c:'#eb8cff',st:'whirl',pt:'#f6c8ff'},d:'สายควบคุม สะกดให้มึนแล้ววิ่งหนี',sk:{
 s1:{n:'พัดสะกดจิต',b:'พัด<br>สะกด',t:'proj',aim:'line',rng:320,spd:540,w:22,dmg:10,kb:40,stun:.9,fx:'pink',cost:26,cd:8,d:'ส่งลมพัดสะกด คนแรกที่โดนยืนนิ่งเกือบ 1 วิ'},
 s2:{n:'ก้าวหงส์เริงลม',b:'เริง<br>ลม',t:'buff',kind:'haste',aim:'self',dur:3,cost:20,cd:11,d:'วิ่งเร็วขึ้น 40% นาน 3 วิ'},
 s3:{n:'วงหงส์ล้อมฟ้า',b:'หงส์<br>ล้อมฟ้า',t:'slam',aim:'area',rng:320,r:120,dmg:24,delay:.6,stun:.5,slow:[.5,2.5],fx:'pink',cost:50,cd:15,unlock:3,d:'ขนหงส์ร่วงเป็นวงใหญ่ คนในวงมึนแล้วเดินช้าลงอีก 2.5 วิ'}}}]},
wind:{n:'สำนักวายุพเนจร',sh:'วายุ',tag:'กระบอง · สายคุมฝูงชน',c:'#e9d36b',rgb:'245,230,160',robe:'#455429',trim:'#c8b04a',sash:'#c8b04a',bHp:115,gHp:15,bQi:95,gQi:10,gDm:.07,speed:190,st:[4,3,3,3],
 play:'ผลักกระเด็น ทำให้มึนเป็นหลัก ทุกครั้งที่ทำให้มึน ตัวเองวิ่งเร็วขึ้นและได้ลมปราณ',
 realm:['ลมเอื่อย','ลมกรรโชก','ลมหมุน','พายุใหญ่','วายุคลั่ง','วายุไร้พรมแดน'],
 pr:{n:'ลมปราณวายุคืนรัง',d:t=>'ทำให้คู่ต่อสู้มึน ได้ความเร็ว +25% 2 วิ และลมปราณ '+(4+t)+' (รอ 3 วิ)'},
 dash:{n:'ม้วนตัววายุ',b:'ม้วน<br>วายุ',t:'dash',aim:'dir',rng:150,cost:10,cd:3.4,d:'ม้วนตัวไปตามทิศที่ลาก ระหว่างม้วนไม่มีสิ่งใดทำร้ายได้'},
 sets:[
 {n:'กระบองวายุกวาด',sh:'กระบองวายุ',wep:'staff',vfx:{rgb:'235,220,130',c:'#ebdc82',st:'staff_arc',pt:'#f7f0b8'},d:'กระบองยาว กวาดให้กระเด็นทั้งวง',sk:{
 s1:{n:'กระบองกวาดลม',b:'กวาด<br>ลม',t:'proj',aim:'line',rng:220,spd:700,w:44,dmg:18,kb:340,stun:.3,pierce:true,fx:'wind',cost:22,cd:5,d:'กวาดกระบองส่งลมกว้างระยะสั้น ผลักกระเด็นและมึน'},
 s2:{n:'กระบองหมุนพายุ',b:'หมุน<br>พายุ',t:'spin',aim:'self',r:95,dmg:8,cost:34,cd:9,d:'หมุนกระบองรอบกาย 4 ครั้ง วงกว้าง ครั้งสุดท้ายผลักกระเด็น'},
 s3:{n:'วายุถล่มเขา',b:'วายุ<br>ถล่ม',t:'leap',aim:'area',rng:270,r:105,dmg:40,stun:.7,fx:'wind',cost:50,cd:14,unlock:3,d:'กระโดดฟาดกระบองลงจุดที่เลือก คนในวงมึน'}}},
 {n:'หมัดลมเซ',sh:'หมัดลมเซ',wep:'fist',vfx:{rgb:'245,235,175',c:'#f5ebaf',st:'palm_ring',pt:'#fff6cc'},d:'ท่าเซไปมาหลอกตา หลบเก่ง ชกให้มึน',sk:{
 s1:{n:'หมัดลมซ้อน',b:'ลม<br>ซ้อน',t:'strike',aim:'area',rng:170,r:60,dmg:26,stun:.45,fx:'wind',cost:22,cd:5,d:'เซตัวเข้าไปชกตรงจุดที่เลือก คนรอบตัวมึน'},
 s2:{n:'ซวนเซหลบลม',b:'ซวนเซ<br>หลบลม',t:'buff',kind:'haste',aim:'self',dur:3,cost:20,cd:11,d:'เซไปมาวิ่งเร็วขึ้น 40% นาน 3 วิ'},
 s3:{n:'ฝ่ามือวายุหมุน',b:'วายุ<br>หมุน',t:'proj',aim:'line',rng:360,spd:520,w:40,dmg:20,kb:-300,stun:.6,pierce:true,fx:'wind',cost:44,cd:13,unlock:3,d:'ปล่อยลมหมุนกว้าง ดูดทุกคนที่โดนเข้ามาหาตัวแล้วทำให้มึน'}}},
 {n:'ทวนวายุพเนจร',sh:'ทวนวายุ',wep:'spear',vfx:{rgb:'200,235,140',c:'#c8eb8c',st:'lance_spiral',pt:'#e4f7b8'},d:'ทวนพุ่งไกล ตั้งรับด้วยเกราะลม',sk:{
 s1:{n:'ทวนลมพุ่ง',b:'ทวน<br>ลม',t:'proj',aim:'line',rng:420,spd:700,w:20,dmg:22,kb:200,stun:.2,pierce:true,fx:'wind',cost:24,cd:5,d:'แทงทวนส่งลมพุ่งไกล ทะลุทุกคนที่ขวาง'},
 s2:{n:'เกราะลมหมุน',b:'เกราะ<br>ลม',t:'buff',kind:'guard',aim:'self',dur:3.5,cost:30,cd:13,d:'ลมหมุนล้อมกาย รับความเสียหายแค่ครึ่ง ไม่มึนไม่กระเด็น'},
 s3:{n:'วายุพันทวน',b:'พัน<br>ทวน',t:'slam',aim:'area',rng:300,r:110,dmg:34,delay:.5,stun:.7,fx:'wind',cost:50,cd:15,unlock:3,d:'ลมหมุนลงจุดที่เลือก คนในวงมึน'}}}]},
venom:{n:'สำนักพิษมรกต',sh:'พิษ',tag:'เข็มและกรงเล็บ · สายพิษ',c:'#9be36a',rgb:'190,240,150',robe:'#1c3626',trim:'#5fb848',sash:'#6fbf4a',bHp:98,gHp:12,bQi:100,gQi:12,gDm:.074,speed:200,st:[2,4,4,4],
 play:'ฝังพิษแล้วถอยห่าง ปล่อยให้พิษทำงาน คนที่ติดพิษโดนแรงขึ้น',
 realm:['หยดพิษแรก','พิษซึมผิว','พิษเข้าเส้นปราณ','พิษกัดกระดูก','พิษมรกตเต็มขั้น','ร้อยพิษไม่ระคาย'],
 pr:{n:'ลมปราณพิษซึมกระดูก',d:t=>'โจมตีมีโอกาส '+(18+t*3)+'% ฝังพิษ 3 วิ · คนที่ติดพิษโดนแรงขึ้น '+(10+t*2)+'%'},
 dash:{n:'ย่างหมอกพิษ',b:'หมอก<br>พิษ',t:'dash',aim:'dir',rng:150,cost:10,cd:3.6,d:'พุ่งตัวผ่านหมอกพิษไปตามทิศที่ลาก ระหว่างพุ่งไม่มีสิ่งใดทำร้ายได้'},
 sets:[
 {n:'เข็มมรกต',sh:'เข็มมรกต',wep:'dagger',vfx:{rgb:'150,240,105',c:'#96f069',st:'needle_ray',pt:'#c8ffa6'},d:'ซัดเข็มพิษจากระยะไกล',sk:{
 s1:{n:'เข็มพิษห้าดอก',b:'เข็ม<br>ห้าดอก',t:'proj',aim:'line',n3:5,spread:.15,rng:340,spd:740,w:14,dmg:7,kb:30,stun:0,dot:[4,3],fx:'venom',cost:24,cd:5.5,d:'ซัดเข็มพิษ 5 เล่มเป็นรูปพัด ทุกเล่มฝังพิษ 3 วิ'},
 s2:{n:'หมอกพิษม่านเขียว',b:'ม่าน<br>พิษ',t:'slam',aim:'area',rng:280,r:105,dmg:8,delay:.25,stun:0,slow:[.35,3],dot:[7,4],fx:'venom',cost:30,cd:9,d:'ปล่อยหมอกพิษลงจุดที่เลือก คนในวงช้าลงและติดพิษแรง 4 วิ'},
 s3:{n:'เข็มสลายปราณ',b:'สลาย<br>ปราณ',t:'proj',aim:'line',rng:480,spd:900,w:16,dmg:30,kb:80,stun:.3,dot:[8,3],fx:'venom',cost:44,cd:12,unlock:3,d:'เข็มเล่มเดียวพุ่งไกลและเร็วที่สุด ฝังพิษแรง'}}},
 {n:'กรงเล็บงูเขียว',sh:'เล็บงู',wep:'claw',vfx:{rgb:'115,235,120',c:'#73eb78',st:'claw3',pt:'#a8ffae'},d:'ลอบเข้าหา ฉกแล้วรัดดึง',sk:{
 s1:{n:'งูเขียวฉก',b:'งู<br>ฉก',t:'strike',aim:'area',rng:170,r:60,dmg:24,stun:.25,fx:'venom',cost:22,cd:5,d:'วูบไปฉกตรงจุดที่เลือก ฟันรอบกาย'},
 s2:{n:'คราบงูลอก',b:'คราบ<br>งู',t:'buff',kind:'stealth',aim:'self',dur:2.5,cost:26,cd:13,d:'ลอกคราบหายตัว คู่ต่อสู้มองไม่เห็น การโจมตีแรกหลังออกจากเงาแรงขึ้นครึ่งหนึ่ง'},
 s3:{n:'งูพันรัด',b:'งู<br>พันรัด',t:'proj',aim:'line',rng:360,spd:620,w:24,dmg:16,kb:-320,stun:.55,dot:[5,3],fx:'venom',cost:40,cd:12,unlock:3,d:'ปล่อยงูปราณไปรัด ดึงคู่ต่อสู้มาหาตัวและฝังพิษ'}}},
 {n:'ฝ่ามือพิษกัดกร่อน',sh:'ฝ่ามือพิษ',wep:'fist',vfx:{rgb:'175,245,95',c:'#aff55f',st:'frost_palm',pt:'#d4ff9c'},d:'ทนทานด้วยการกลืนพิษ ฝ่ามือพิษวงใหญ่',sk:{
 s1:{n:'ฝ่ามือพิษ',b:'ฝ่ามือ<br>พิษ',t:'proj',aim:'line',rng:240,spd:680,w:28,dmg:18,kb:200,stun:.15,dot:[5,3],drain:.3,fx:'venom',cost:22,cd:5,d:'ผลักฝ่ามือพิษระยะสั้น ฝังพิษและดูดพลังชีวิตกลับเล็กน้อย'},
 s2:{n:'กลืนพิษเป็นยา',b:'กลืน<br>พิษ',t:'buff',kind:'regen',aim:'self',dur:4,r:100,heal:.24,cost:34,cd:14,d:'แปรพิษเป็นยา ฟื้นพลังชีวิตต่อเนื่อง 4 วิ ศัตรูในวงเดินช้าลง'},
 s3:{n:'ฝ่ามือมรกตทลายปราณ',b:'ฝ่ามือ<br>มรกต',t:'slam',aim:'area',rng:290,r:95,dmg:34,delay:.5,stun:.6,dot:[6,3],fx:'palmv',cost:52,cd:15,unlock:3,d:'ฟาดฝ่ามือพิษลงจุดที่เลือก คนในวงมึนแล้วติดพิษ'}}}]}
};

/* [Claude 9.0] v9.0 design data from Gemini (v90-combat-data-and-scaling.js, merged into its owner module 01).
   Kept as one block so tests-v90-math-verify.js runs against the merged object. Comment wording uses the game's own names only. */
/* ============================================================================
 * ยุทธภพพเนจร v9.0 — Master Combat, Qinggong (3 Tiers), 27-Set Skills (1/2/3/Q/R)
 * & Dynamic Stat-Scaling Buff/Debuff Data + Math Engine
 * Prepared by Gemini (2026-12-14) · Ready for Claude to merge after v8.7 Refactor
 *
 * Design Principles:
 * 1. All 8 sects share a balanced base foundation (HP/Qi/Walk Speed within ~5-8%);
 *    sect uniqueness lives cleanly inside Martial Arts Sets (1/2/3/Q/R) & Neigong (1-3).
 * 2. Universal 3-Tier Qinggong (Short Dash / Jump / Sprint) replaces separate sect K-dash,
 *    with press-short vs press-hold distance control & strict In-Combat Stamina management.
 * 3. Every Martial Arts Set (8 sects x 3 sets + 3 legend sets = 27 sets) has 5 standard slots:
 *    [1] s1 · [2] s2 · [3] s3 (Qi active skills) · [Q] feint (Guard Break) · [R] ult (100 Rage).
 * 4. All Buffs & Debuffs scale dynamically with 5 Attributes (STR/AGI/NEI/SPI/CON) via
 *    Diminishing Returns + Hard Caps + Defender Tenacity so every build shines without breaking PvP.
 * ============================================================================ */
(function (G) {
  'use strict';

  /* --------------------------------------------------------------------------
   * 1. BALANCED SECT BASELINE (Type B tight spread + Bot Speed Parity)
   *    Specialties belong to Martial Arts Sets & Neigong Tiers 1-3, NOT skewed base stats.
   * -------------------------------------------------------------------------- */
  var SECT_BASE = {
    cloud:   { bHp: 112, gHp: 14.5, bQi: 96,  gQi: 11, gDm: 0.074, speed: 140, mainExt: 'str' },
    iron:    { bHp: 122, gHp: 16.0, bQi: 90,  gQi: 10, gDm: 0.073, speed: 136, mainExt: 'str' },
    moon:    { bHp: 106, gHp: 13.5, bQi: 96,  gQi: 11, gDm: 0.076, speed: 144, mainExt: 'agi' },
    jade:    { bHp: 110, gHp: 14.0, bQi: 104, gQi: 12, gDm: 0.072, speed: 138, mainExt: 'agi' },
    fire:    { bHp: 116, gHp: 15.0, bQi: 92,  gQi: 10, gDm: 0.076, speed: 141, mainExt: 'str' },
    phoenix: { bHp: 108, gHp: 13.8, bQi: 102, gQi: 12, gDm: 0.074, speed: 142, mainExt: 'agi' },
    wind:    { bHp: 114, gHp: 14.8, bQi: 96,  gQi: 11, gDm: 0.073, speed: 139, mainExt: 'agi' },
    venom:   { bHp: 108, gHp: 13.8, bQi: 100, gQi: 12, gDm: 0.074, speed: 142, mainExt: 'agi' }
  };

  var BOT_PARITY = {
    spdV: 1.0,          // Eliminate 0.88-0.95 random slow nerf on bots
    patrolMoveMul: 0.98,// Was 0.62 in 05-entities-ai.js -> now matches player walking pace
    strafeMoveMul: 0.85 // Responsive combat spacing
  };

  /* --------------------------------------------------------------------------
   * 2. KEYBIND LAYOUT (PC & Mobile unified: 1/2/3 + Q + R, Space Jump, Shift Run, V/Double-WASD Dash)
   * -------------------------------------------------------------------------- */
  var KEYBINDS = {
    s1:       ['Digit1'],
    s2:       ['Digit2'],
    s3:       ['Digit3'],
    feint:    ['KeyQ'],
    ult:      ['KeyR'],
    switchSet:['KeyE'],
    parry:    ['MouseRight', 'AltLeft'], // Primary Right-Click hold; AltLeft keyboard fallback
    atk:      ['MouseLeft', 'KeyJ'],
    qgRun:    ['ShiftLeft', 'ShiftRight'],
    qgJump:   ['Space'],
    qgDash:   ['KeyV', 'DoubleTapWASD', 'ControlLeft_FullscreenOnly'],
    lock:     ['Tab'],
    interact: ['KeyF'],
    invite:   ['KeyG'],
    meditate: ['KeyM'],
    skills:   ['KeyB'],
    inv:      ['KeyC'],
    map:      ['KeyN'],
    potion:   ['Digit4', 'KeyY']
  };

  /* --------------------------------------------------------------------------
   * 3. UNIVERSAL 3-TIER QINGGONG SYSTEM (Stamina Management)
   * -------------------------------------------------------------------------- */
  var QINGGONG = {
    maxStamina: 100,
    regenDelay: 1.2,      // Seconds after stopping dash/jump/sprint before regen starts
    regenOutCombat: 20,   // Per second when out of combat (>5s)
    regenMed: 32,         // Per second while meditating
    regenInCombat: 6,     // Per second while in combat (prevents endless kiting/running!)
    combatWindow: 5.0,    // Seconds after dealing/taking damage counted as in-combat
    exhaustAt: 10,        // Drops into exhausted state below 10
    exhaustRecover: 20,   // Must recover to 20 before sprinting/dashing/directional-jumping again
    rollRecoverCost: 25,  // Knockdown roll-up shares the same 100 pool
    chainWindow: 3.0,     // Consecutive dash/jump within 3s triggers Chain Fatigue
    chainStep: 0.25,      // +25% cost per chain stack
    chainMaxAdd: 0.50,    // Capped at +50% extra stamina cost
    airSnipeKd: 0.60,     // Getting hit by lock/proj mid-air knocks you down for 0.6s

    /* Tier 1 = Starter (all unlocked by default); Tier 2 = Intermediate; Tier 3 = Master */
    dash: [
      null,
      { tier: 1, name: 'ก้าวพริบตา (ขั้นต้น)',  minDist: 65, maxDist: 115, speed: 560, minCost: 16, maxCost: 24, cd: 1.4, iframe: 0.14, holdBrake: true },
      { tier: 2, name: 'ก้าวพริบตา (ขั้นกลาง)', minDist: 70, maxDist: 145, speed: 620, minCost: 14, maxCost: 21, cd: 1.1, iframe: 0.16, holdBrake: true },
      { tier: 3, name: 'ก้าวพริบตา (ขั้นสูง)',  minDist: 75, maxDist: 175, speed: 680, minCost: 12, maxCost: 18, cd: 0.9, iframe: 0.18, holdBrake: true }
    ],
    jump: [
      null,
      { tier: 1, name: 'เหินเวหา (ขั้นต้น)',  standCost: 12, dirMinCost: 15, dirMaxCost: 22, minDist: 65, maxDist: 135, minH: 38, maxH: 55, airDur: 0.44, cd: 1.2, airJumps: 0, crossObstacle: false },
      { tier: 2, name: 'เหินเวหา (ขั้นกลาง)', standCost: 10, dirMinCost: 13, dirMaxCost: 19, minDist: 80, maxDist: 185, minH: 48, maxH: 72, airDur: 0.50, cd: 1.0, airJumps: 1, crossObstacle: false },
      { tier: 3, name: 'เหินเวหา (ขั้นสูง)',  standCost: 9,  dirMinCost: 11, dirMaxCost: 17, minDist: 95, maxDist: 235, minH: 58, maxH: 90, airDur: 0.56, cd: 0.8, airJumps: 1, crossObstacle: true  }
    ],
    run: [
      null,
      { tier: 1, name: 'ย่างก้าวตัวเบา (ขั้นต้น)',  spdMul: 1.28, drainLand: 10.0, drainWater: 20.0 },
      { tier: 2, name: 'ย่างก้าวตัวเบา (ขั้นกลาง)', spdMul: 1.38, drainLand: 8.0,  drainWater: 16.0 },
      { tier: 3, name: 'ย่างก้าวตัวเบา (ขั้นสูง)',  spdMul: 1.48, drainLand: 6.5,  drainWater: 13.0 }
    ],

    /* PvE progression sources for Tier 2 & Tier 3 manuals */
    unlocks: {
      run2:  { kind: 'run',  tier: 2, reqTier: 1, sources: ['dg_jade_boss', 'tower_floor_5'],  label: 'ดรอปบอสถ้ำหยก หรือ ผ่านหอคอยชั้น 5' },
      jump2: { kind: 'jump', tier: 2, reqTier: 1, sources: ['dg_fire_boss', 'milestone_4'],    label: 'ดรอปบอสสุสานเพลิง หรือ เส้นทางจอมยุทธขั้น 4' },
      dash2: { kind: 'dash', tier: 2, reqTier: 1, sources: ['dg_venom_boss', 'honor_exch_2'],  label: 'ดรอปบอสหุบเหวพิษ หรือ แลกเกียรติยศ 150' },
      run3:  { kind: 'run',  tier: 3, reqTier: 2, sources: ['world_boss', 'tower_floor_10'],   label: 'ดรอปบอสโลก หรือ ผ่านหอคอยชั้น 10' },
      jump3: { kind: 'jump', tier: 3, reqTier: 2, sources: ['lf_rift_boss', 'tower_floor_12'], label: 'ดรอปบอสรอยแยก หรือ ผ่านหอคอยชั้น 12' },
      dash3: { kind: 'dash', tier: 3, reqTier: 2, sources: ['tower_floor_15', 'war_mastery'],  label: 'ผ่านหอคอยชั้น 15 หรือ ชนะศึกกิลด์สะสม + เศษคัมภีร์' }
    }
  };

  function qgTierCfg(kind, tier) {
    var arr = QINGGONG[kind];
    if (!arr) return null;
    var t = Math.max(1, Math.min(3, (tier | 0) || 1));
    return arr[t];
  }

  function qgEffectiveCost(baseCost, chainStacks) {
    var add = Math.min(QINGGONG.chainMaxAdd, Math.max(0, chainStacks | 0) * QINGGONG.chainStep);
    return Math.round(baseCost * (1 + add) * 10) / 10;
  }

  function qgRegenRate(inCombat, meditating) {
    if (meditating && !inCombat) return QINGGONG.regenMed;
    return inCombat ? QINGGONG.regenInCombat : QINGGONG.regenOutCombat;
  }

  /* --------------------------------------------------------------------------
   * 4. WORLD, TREE RESPAWN, TREE RAGE & IDLE PARRY DRAIN RULES
   * -------------------------------------------------------------------------- */
  var WORLD_RULES = {
    treeRespawnOnDawn: true,   // Respawn all broken trees when night ends -> dawn/day
    treeNoOverlapRadius: 24,   // Wait until no fighter stands on stump before popping back up
    treeHitRage: 4,            // +4 Rage per hit on destructible tree/bamboo
    treeHitRageCd: 0.35,       // Internal CD per fighter so spin attacks cannot insta-fill Rage
    parryIdleGraceSec: 2.5,    // Holding guard without blocking anything for >2.5s starts draining
    parryIdleDrainPerSec: 12,  // Drains 12 parryE/sec after grace period
    parryIdleDropStuns: false  // Dropping guard from idle drain does NOT trigger Guard-Break stun
  };

  /* --------------------------------------------------------------------------
   * 5. DYNAMIC STAT-SCALING ENGINE FOR BUFFS & DEBUFFS (Diminishing Returns + Hard Caps)
   *    Formula: bonus = maxBonus * (d / (d + HALF_K)), where d = max(0, stat - stRef)
   * -------------------------------------------------------------------------- */
  var SCALING = {
    HALF_K: 35,
    CAPS: {
      shield:      0.38,  // Max 38% HP shield
      heal:        0.38,  // Max 38% HP single/HoT heal
      drTotal:     0.70,  // Max 70% total damage reduction across all buffs
      haste:       0.45,  // Max +45% move speed (matches 1.45 cap in 04-combat-engine.js)
      dmgUp:       0.38,  // Max +38% damage buff
      crit:        0.42,  // Max +42% crit chance buff
      critDmg:     0.50,  // Max +50% crit damage buff
      lifesteal:   0.25,  // Max 25% AoE lifesteal buff
      buffDurAdd:  1.20,  // Max +1.2s extra buff duration from SPI
      stun:        1.60,  // Hard cap 1.6s stun/freeze
      freeze:      1.60,
      silence:     1.80,
      root:        2.20,
      kd:          1.50,
      kup:         1.50,
      slow:        0.60,  // Max 60% slow (never immobilizes)
      slowDurAdd:  1.00,
      dotDurAdd:   1.50,
      antiHeal:    0.65,  // Max 65% healing reduction
      shred:       0.22,  // Max 22% armor shred (+22% damage taken)
      qiCut:       35,    // Max 35 Qi cut per cast
      ccScaleMax:  0.35,  // Caster SPI can extend CC duration up to +35%
      tenacityMax: 0.25   // Defender CON+SPI reduces incoming CC duration up to -25%
    }
  };

  function refStatOf(f) {
    if (!f) return 10;
    if (typeof G.stRef === 'function') {
      try { return G.stRef(f); } catch (e) {}
    }
    return 10 + Math.max(0, ((f.L || 1) - 1)) * 2;
  }

  function statDelta(f, statKey) {
    if (!f || !f.attr) return 0;
    var ref = refStatOf(f);
    var v = (statKey === 'nei_spi') ? ((f.attr.nei || ref) + (f.attr.spi || ref)) * 0.5
          : (statKey === 'con_spi') ? ((f.attr.con || ref) + (f.attr.spi || ref)) * 0.5
          : (statKey === 'agi_spi') ? ((f.attr.agi || ref) + (f.attr.spi || ref)) * 0.5
          : (f.attr[statKey] != null ? f.attr[statKey] : ref);
    return Math.max(0, v - ref);
  }

  function drBonus(delta, maxBonus) {
    if (!(delta > 0) || !(maxBonus > 0)) return 0;
    return maxBonus * (delta / (delta + SCALING.HALF_K));
  }

  function round2(n) { return Math.round(n * 100) / 100; }

  /* Compute Defender CC Tenacity (0 .. 0.25 reduction) from CON + SPI */
  function tenacityOf(defender) {
    if (!defender || !defender.attr) return 0;
    var d = statDelta(defender, 'con_spi');
    return round2(Math.min(SCALING.CAPS.tenacityMax, drBonus(d, SCALING.CAPS.tenacityMax)));
  }

  /* Scale any Buff definition dynamically from caster's 5 attributes */
  function scaleBuff(caster, cfg, skillLv) {
    cfg = cfg || {};
    var lv = Math.max(1, (skillLv | 0) || 1);
    var kind = cfg.kind || 'none';
    var out = Object.assign({}, cfg);
    var dStr = statDelta(caster, 'str');
    var dAgi = statDelta(caster, 'agi');
    var dNei = statDelta(caster, 'nei');
    var dSpi = statDelta(caster, 'spi');
    var dCon = statDelta(caster, 'con');
    var dNeiSpi = statDelta(caster, 'nei_spi');

    var lvDur = 0.25 * (lv - 1);
    var spiDur = drBonus(dSpi, SCALING.CAPS.buffDurAdd);
    if (cfg.dur) out.dur = round2(cfg.dur + lvDur + spiDur);

    if (kind === 'barrier' || kind === 'barrierAoe') {
      var stKey = cfg.scaleStat === 'con' ? dCon : dNei;
      var baseAmt = (cfg.amt || 0.22) + 0.015 * (lv - 1);
      out.amt = round2(Math.min(SCALING.CAPS.shield, baseAmt + drBonus(stKey, 0.12)));
    } else if (kind === 'heal1' || kind === 'healAoe' || kind === 'regen') {
      var baseH = (cfg.heal || 0.22) + 0.015 * (lv - 1);
      out.heal = round2(Math.min(SCALING.CAPS.heal, baseH + drBonus(dNeiSpi, 0.14)));
    } else if (kind === 'dr' || kind === 'guard' || kind === 'bell') {
      var baseDr = cfg.amt != null ? cfg.amt : (kind === 'bell' ? 0.55 : kind === 'guard' ? 0.45 : 0.28);
      out.amt = round2(Math.min(SCALING.CAPS.drTotal, baseDr + drBonus(dCon, 0.12)));
    } else if (kind === 'haste' || kind === 'hasteAoe') {
      var baseSp = cfg.amt || 0.28;
      out.amt = round2(Math.min(SCALING.CAPS.haste, baseSp + drBonus(dAgi, 0.12)));
    } else if (kind === 'stealth') {
      out.dur = round2((cfg.dur || 2.5) + 0.2 * (lv - 1) + drBonus(statDelta(caster, 'agi_spi'), 1.0));
    } else if (kind === 'rage' || kind === 'crit') {
      if (cfg.dmgUp || kind === 'rage') {
        var bDmg = cfg.dmgUp || 0.22;
        var offD = cfg.scaleStat === 'nei' ? dNei : dStr;
        out.dmgUp = round2(Math.min(SCALING.CAPS.dmgUp, bDmg + drBonus(offD, 0.12)));
      }
      if (cfg.crit) out.crit = round2(Math.min(SCALING.CAPS.crit, cfg.crit + drBonus(dAgi, 0.12)));
      if (cfg.critDmg) out.critDmg = round2(Math.min(SCALING.CAPS.critDmg, cfg.critDmg + drBonus(dSpi, 0.20)));
    } else if (kind === 'lifestealAoe') {
      var lsD = cfg.scaleStat === 'nei' ? dNei : dStr;
      out.amt = round2(Math.min(SCALING.CAPS.lifesteal, (cfg.amt || 0.14) + drBonus(lsD, 0.08)));
    }
    return out;
  }

  /* Scale any Debuff / CC payload dynamically from caster stats vs defender Tenacity */
  function scaleDebuff(caster, defender, cfg) {
    cfg = cfg || {};
    var out = {};
    var dStr = statDelta(caster, 'str');
    var dAgi = statDelta(caster, 'agi');
    var dNei = statDelta(caster, 'nei');
    var dSpi = statDelta(caster, 'spi');
    var ccMul = (1 + drBonus(dSpi, SCALING.CAPS.ccScaleMax)) * (1 - tenacityOf(defender));

    if (cfg.stun > 0) out.stun = round2(Math.min(SCALING.CAPS.stun, cfg.stun * ccMul));
    if (cfg.freeze > 0) out.freeze = round2(Math.min(SCALING.CAPS.freeze, cfg.freeze * ccMul));
    if (cfg.sil > 0) out.sil = round2(Math.min(SCALING.CAPS.silence, cfg.sil * ccMul));
    if (cfg.root > 0) out.root = round2(Math.min(SCALING.CAPS.root, cfg.root * ccMul));
    if (cfg.kd > 0) out.kd = round2(Math.min(SCALING.CAPS.kd, cfg.kd * ccMul));
    if (cfg.kup > 0) out.kup = round2(Math.min(SCALING.CAPS.kup, cfg.kup * ccMul));
    if (cfg.kupKd > 0) out.kupKd = round2(Math.min(SCALING.CAPS.kd, cfg.kupKd * ccMul));

    if (cfg.slow && cfg.slow.length >= 2) {
      var slowPct = Math.min(SCALING.CAPS.slow, cfg.slow[0] + drBonus(dNei, 0.15));
      var slowDur = (cfg.slow[1] + drBonus(dSpi, SCALING.CAPS.slowDurAdd)) * (1 - tenacityOf(defender) * 0.5);
      out.slow = [round2(slowPct), round2(slowDur)];
    }
    if (cfg.dot && cfg.dot.length >= 2) {
      var dotStat = cfg.dotStat === 'agi' ? dAgi : dNei;
      var dotDps = cfg.dot[0] * (1 + drBonus(dotStat, 0.45));
      var dotDur = cfg.dot[1] + drBonus(dSpi, SCALING.CAPS.dotDurAdd);
      out.dot = [round2(dotDps), round2(dotDur)];
    }
    if (cfg.ah && cfg.ah.length >= 2) {
      var ahStat = cfg.ahStat === 'str' ? dStr : dNei;
      var ahPct = Math.min(SCALING.CAPS.antiHeal, cfg.ah[0] + drBonus(ahStat, 0.20));
      var ahDur = cfg.ah[1] + drBonus(dSpi, 1.0);
      out.ah = [round2(ahPct), round2(ahDur)];
    }
    if (cfg.shred && cfg.shred.length >= 2) {
      var shPct = Math.min(SCALING.CAPS.shred, cfg.shred[0] + drBonus(dStr, 0.10));
      var shDur = cfg.shred[1] + drBonus(dSpi, 1.0);
      out.shred = [round2(shPct), round2(shDur)];
    }
    if (cfg.qiCut > 0) {
      out.qiCut = Math.min(SCALING.CAPS.qiCut, Math.round(cfg.qiCut + drBonus(dNei, 15)));
    }
    if (cfg.vac) out.vac = true;
    if (cfg.pull) out.pull = true;
    if (cfg.pois) out.pois = true;
    if (cfg.air) out.air = true;
    if (cfg.burst) out.burst = true;
    if (cfg.detonateKeep) out.detonateKeep = true;
    return out;
  }

  /* --------------------------------------------------------------------------
   * 6. COMPLETE 27 MARTIAL ARTS SETS (8 Sects x 3 Sets + 3 Legend Sets)
   *    Unified 5-slot structure: [1] s1 · [2] s2 · [3] s3 · [Q] feint · [R] ult
   * -------------------------------------------------------------------------- */
  var SECT_FEINTS = {
    cloud:   { n: 'กระบี่ลวงเงา',   b: 'ลวง<br>เงา',    t: 'feint', aim: 'line', shape: 'thrust', rng: 145, w: 24, cost: 12, cd: 4.8, brk: 'pull',   dmgType: 'external', scaleStat: 'str', d: 'พุ่งแทงกระบี่ลวง เจาะกาดเกราะแตกแล้วดึงเข้าหาตัว (แรงดึงสเกล STR)' },
    iron:    { n: 'กระแทกสันดาบ',   b: 'สัน<br>ดาบ',    t: 'feint', aim: 'line', shape: 'cone',   rng: 86,  arc: 0.95, cost: 12, cd: 5.0, brk: 'knock', dmgType: 'external', scaleStat: 'str', d: 'กระแทกสันดาบประชิด เจาะกาดซัดกระเด็นไกลและลดเกราะ 12% (สเกล STR)' },
    moon:    { n: 'เข็มซ่อนคม',     b: 'เข็ม<br>ซ่อนคม', t: 'feint', aim: 'line', shape: 'throw',  rng: 260, spd: 680, w: 14, fx: 'needle', cost: 12, cd: 5.2, brk: 'poison', dmgType: 'external', scaleStat: 'agi', d: 'ซัดเข็มลวงระยะกลาง เจาะกาดฝังพิษ (ความแรงสเกล AGI · นานสเกล SPI)' },
    jade:    { n: 'สะบัดปลายทวน',   b: 'สะบัด<br>ทวน',  t: 'feint', aim: 'line', shape: 'cone',   rng: 135, arc: 1.10, cost: 12, cd: 5.0, brk: 'slow',  dmgType: 'external', scaleStat: 'agi', d: 'สะบัดทวนกวาดรูปพัด เจาะกาดแช่ช้า (หนืดสเกล NEI · นานสเกล SPI)' },
    fire:    { n: 'หมัดหลอกพยัคฆ์', b: 'หมัด<br>หลอก',  t: 'feint', aim: 'line', shape: 'cone',   rng: 90,  arc: 0.95, cost: 12, cd: 4.8, brk: 'burn',  dmgType: 'external', scaleStat: 'str', d: 'ชกหลอกประชิด เจาะกาดจุดไฟเผาและตัดฮีล (สเกล STR/NEI)' },
    phoenix: { n: 'ปีกหงส์หลอกลม',  b: 'ปีก<br>หลอก',   t: 'feint', aim: 'line', shape: 'throw',  rng: 250, spd: 580, w: 18, fx: 'pink', cost: 12, cd: 5.2, brk: 'daze',   dmgType: 'external', scaleStat: 'agi', d: 'ซัดขนหงส์ลวง เจาะกาดทำให้มึนนานขึ้น (เวลาสเกล SPI)' },
    wind:    { n: 'ลมหลอกกวาดขา',   b: 'กวาด<br>ขา',    t: 'feint', aim: 'line', shape: 'cone',   rng: 112, arc: 1.20, cost: 12, cd: 5.0, brk: 'gust',  dmgType: 'external', scaleStat: 'agi', d: 'กวาดขาหลอกวงกว้าง เจาะกาดซัดกระเด็นและเร่งฝีเท้า (สเกล AGI)' },
    venom:   { n: 'งูหลอกฉกพิษ',    b: 'งู<br>หลอก',    t: 'feint', aim: 'line', shape: 'thrust', rng: 155, w: 22, cost: 12, cd: 4.8, brk: 'venom',  dmgType: 'external', scaleStat: 'agi', d: 'ฉกหลอกระยะกลาง เจาะกาดฝังพิษและตัดลมปราณ (สเกล NEI/SPI)' }
  };

  /* All 24 School Sets (each with s1 [1], s2 [2], s3 [3], ult [R]) */
  var SCHOOL_SETS_24 = {
    cloud: [
      { id: 'cloud_0', n: 'กระบี่เมฆาเหิน', wep: 'sword', attr: 'taiji', dmgType: 'internal', scaleStat: 'nei', sk: {
        s1:  { n: 'คลื่นกระบี่',        b: 'คลื่น<br>กระบี่', t: 'proj', aim: 'line', rng: 400, spd: 500, w: 22, dmg: 23, kb: 200, stun: 0.22, pierce: true, fx: 'wave', cost: 24, cd: 5.5, d: 'คลื่นปราณกระบี่ทะลุเป็นเส้นตรง (สตันสเกล SPI)' },
        s2:  { n: 'กระบี่สามสาย',      b: 'สาม<br>สาย',     t: 'proj', aim: 'line', n3: 3, spread: 0.22, rng: 320, spd: 560, w: 16, dmg: 14, kb: 110, stun: 0.10, fx: 'wave', cost: 26, cd: 7.5, d: 'ปราณกระบี่ 3 สายเป็นรูปพัด เหมาะยิงสอยเป้าเคลื่อนที่' },
        s3:  { n: 'เมฆาตัดสายลม',      b: 'ตัด<br>สายลม',   t: 'proj', aim: 'line', rng: 260, spd: 640, w: 26, dmg: 17, kb: 160, slow: [0.30, 2.0], backstep: 85, fx: 'sky', cost: 26, cd: 8.5, d: 'ฟันลมชะลอศัตรูพร้อมดีดตัวถอยรักษาระยะ (สโลว์สเกล NEI/SPI)' },
        ult: { n: 'กระบี่ร่วงนภา',      b: 'ร่วง<br>นภา',    t: 'slam', aim: 'area', rng: 310, r: 92, dmg: 44, delay: 0.65, stun: 0.85, fx: 'sky', cost: 0, cd: 16.0, d: '[อันติ·โทสะ 100] เรียกฝนกระบี่ถล่มจุดที่เลือก สตันหมู่ (สเกล SPI)' }
      }},
      { id: 'cloud_1', n: 'กระบี่พายุหมุน', wep: 'sword', attr: 'yang', dmgType: 'external', scaleStat: 'str', sk: {
        s1:  { n: 'กระบี่ทะลวงเมฆ',    b: 'ทะลวง<br>เมฆ',   t: 'strike', aim: 'lock', rng: 210, r: 62, dmg: 28, stun: 0.25, fx: 'sky', cost: 26, cd: 7.5, d: 'ล็อคเป้าเดี่ยว พุ่งวูบเข้าฟันประชิด (สตันสเกล SPI)' },
        s2:  { n: 'พายุกระบี่',        b: 'พายุ<br>กระบี่', t: 'spin', aim: 'self', r: 86, dmg: 9, cost: 30, cd: 9.0, d: 'หมุนกระบี่รอบกาย 5 จังหวะ จังหวะสุดท้ายผลักกระเด็น' },
        s3:  { n: 'เกราะเมฆา',         b: 'เกราะ<br>เมฆา',  t: 'buff', kind: 'barrier', scaleStat: 'nei', aim: 'self', dur: 4.5, amt: 0.24, cost: 32, cd: 14.0, d: 'ห่อกายด้วยโล่เมฆา (ความหนาโล่สเกล NEI · นานสเกล SPI)' },
        ult: { n: 'พายุเมฆาพิโรธ',     b: 'พายุ<br>พิโรธ',  t: 'spin', aim: 'self', r: 120, dmg: 14, kb: 360, cc: { kd: 1.1 }, fx: 'sky', cost: 0, cd: 16.0, d: '[อันติ·โทสะ 100] พายุกระบี่วงใหญ่กวาดล้มรอบทิศ (ล้มสเกล SPI)' }
      }},
      { id: 'cloud_2', n: 'ฝ่ามือเมฆาพสุธา', wep: 'fist', attr: 'taiji', dmgType: 'internal', scaleStat: 'nei', sk: {
        s1:  { n: 'ฝ่ามือผลักลม',      b: 'ผลัก<br>ลม',     t: 'proj', aim: 'line', rng: 215, spd: 620, w: 34, dmg: 18, kb: 380, cc: { kd: 1.0 }, pierce: true, fx: 'gold', cost: 22, cd: 6.0, d: 'ผลักคลื่นลมกระเด็นล้ม (ล้มสเกล SPI)' },
        s2:  { n: 'ฝ่ามือดูดเมฆ',      b: 'ดูด<br>เมฆ',     t: 'slam', aim: 'area', rng: 250, r: 118, delay: 0.42, dmg: 15, stun: 0.25, cc: { vac: true }, fx: 'sky', cost: 28, cd: 9.5, d: 'รวบดูดศัตรูทุกคนในวงเข้าสู่จุดศูนย์กลาง' },
        s3:  { n: 'เมฆาคลายพันธนาการ', b: 'คลาย<br>เมฆา',   t: 'buff', kind: 'barrier', scaleStat: 'nei', cleanse: 1, aim: 'self', dur: 4.0, amt: 0.20, cost: 30, cd: 14.0, d: 'ล้างสถานะผิดปกติ 1 อย่างพร้อมรับโล่เมฆา (สเกล NEI/SPI)' },
        ult: { n: 'ฝ่ามือพสุธา',       b: 'ฝ่ามือ<br>พสุธา', t: 'slam', aim: 'area', rng: 280, r: 92, dmg: 42, delay: 0.62, rockBreak: true, cc: { kup: 0.9, kupKd: 1.0 }, fx: 'palm', cost: 0, cd: 16.0, d: '[อันติ·โทสะ 100] ฟาดฝ่ามืองัดลอยแล้วล้ม ทุบหินแตก (สเกล SPI)' }
      }}
    ],

    iron: [
      { id: 'iron_0', n: 'ดาบผ่าภูผา', wep: 'sabre', attr: 'yang', dmgType: 'external', scaleStat: 'str', sk: {
        s1:  { n: 'ดาบผ่าแผ่นดิน',     b: 'ผ่า<br>แผ่นดิน', t: 'proj', aim: 'line', rng: 270, spd: 470, w: 34, dmg: 29, kb: 120, slow: [0.35, 1.8], pierce: true, rockBreak: true, fx: 'earth', cost: 24, cd: 6.0, d: 'ฟันรอยแยกดินชะลอศัตรู ทุบหินแตก (สโลว์สเกล NEI/SPI)' },
        s2:  { n: 'ดาบกวาดหิน',        b: 'กวาด<br>หิน',    t: 'spin', aim: 'self', r: 84, dmg: 10, cc: { kd: 1.1 }, also: { kind: 'dr', amt: 0.25, dur: 4.5 }, cost: 30, cd: 12.5, d: 'กวาดดาบหนักล้มพร้อมรับลดดาเมจ (DR สเกล CON)' },
        s3:  { n: 'สับภูผาเจาะเกราะ',  b: 'เจาะ<br>เกราะ',  t: 'strike', aim: 'lock', rng: 165, r: 58, dmg: 26, cc: { shred: [0.12, 4.0] }, fx: 'earth', cost: 26, cd: 8.5, d: 'ฟันหนักเจาะเกราะศัตรูให้รับดาเมจแรงขึ้น (ลดเกราะสเกล STR)' },
        ult: { n: 'ภูผาถล่มฟ้า',       b: 'ภูผา<br>ถล่ม',   t: 'leap', aim: 'area', rng: 250, r: 102, dmg: 46, rockBreak: true, cc: { kup: 0.9 }, fx: 'rock', cost: 0, cd: 16.0, d: '[อันติ·โทสะ 100] กระโจนฟาดผ่าพสุธา งัดลอยหมู่ (สเกล SPI)' }
      }},
      { id: 'iron_1', n: 'กระบองค้ำภูผา', wep: 'staff', attr: 'yang', dmgType: 'external', scaleStat: 'str', sk: {
        s1:  { n: 'กระบองกวาดพสุธา',   b: 'กวาด<br>พสุธา',  t: 'proj', aim: 'line', rng: 195, spd: 540, w: 46, dmg: 21, kb: 320, stun: 0.35, pierce: true, fx: 'earth', cost: 22, cd: 6.0, d: 'กวาดกระบองวงกว้าง ผลักกระเด็นและมึน (สเกล SPI)' },
        s2:  { n: 'ระฆังทองคุ้มกาย',   b: 'ระฆัง<br>ทอง',   t: 'buff', kind: 'bell', aim: 'self', dur: 4.2, amt: 0.55, cost: 40, cd: 22.0, d: 'ระฆังทองลดดาเมจ+กัน CC+สะท้อนประชิด (DR สเกล CON · นานสเกล SPI)' },
        s3:  { n: 'กระบองค้ำพสุธา',    b: 'ค้ำ<br>พสุธา',   t: 'slam', aim: 'self', rng: 0, r: 105, delay: 0.25, dmg: 16, slow: [0.35, 2.2], parryRestore: 30, fx: 'rock', cost: 26, cd: 10.5, d: 'กระแทกกระบองชะลอศัตรูรอบตัวและฟื้นเกจกาด +30 (สเกล NEI/CON)' },
        ult: { n: 'ปักกระบองสะเทือนเขา', b: 'สะเทือน<br>เขา', t: 'slam', aim: 'area', rng: 215, r: 118, delay: 0.50, dmg: 35, stun: 1.15, rockBreak: true, fx: 'rock', cost: 0, cd: 16.5, d: '[อันติ·โทสะ 100] ปักกระบองสตันหมู่ ทุบหินแตก (สตันสเกล SPI)' }
      }},
      { id: 'iron_2', n: 'หมัดเหล็กผาแตก', wep: 'fist', attr: 'yang', dmgType: 'external', scaleStat: 'str', sk: {
        s1:  { n: 'หมัดทะลวงหิน',      b: 'ทะลวง<br>หิน',   t: 'proj', aim: 'lock', rng: 175, spd: 760, w: 30, dmg: 31, kb: 480, stun: 0.20, rockBreak: true, fx: 'earth', cost: 24, cd: 6.0, d: 'ล็อคเป้าพุ่งชกหนัก ผลักกระเด็นแรง ทุบหินแตก' },
        s2:  { n: 'โทสะภูผา',          b: 'โทสะ<br>ภูผา',   t: 'buff', kind: 'rage', scaleStat: 'str', aim: 'self', dur: 4.5, dmgUp: 0.24, cost: 28, cd: 14.5, d: 'ปลุกพลังหมัดเพิ่มดาเมจทุกท่า (แรงขึ้นตาม STR · นานสเกล SPI)' },
        s3:  { n: 'ศอกเหล็กทลายกระดูก', b: 'ศอก<br>ทลาย',   t: 'strike', aim: 'lock', rng: 145, r: 52, dmg: 24, cc: { shred: [0.12, 4.0], ah: [0.35, 3.5] }, fx: 'earth', cost: 26, cd: 9.0, d: 'กระแทกศอกลดเกราะ+ตัดฮีลศัตรู (ลดเกราะและตัดฮีลสเกล STR)' },
        ult: { n: 'หมัดถล่มภูผา',      b: 'หมัด<br>ถล่ม',   t: 'leap', aim: 'area', rng: 225, r: 92, dmg: 52, rockBreak: true, cc: { kup: 0.9 }, fx: 'rock', cost: 0, cd: 15.5, d: '[อันติ·โทสะ 100] กระโดดชกวงแคบแต่รุนแรงที่สุด งัดลอยหมู่' }
      }}
    ],

    moon: [
      { id: 'moon_0', n: 'ดาบคู่เงาจันทร์', wep: 'dagger', attr: 'yin', dmgType: 'external', scaleStat: 'agi', sk: {
        s1:  { n: 'เข็มเงาสามดอก',     b: 'เข็ม<br>เงา',    t: 'proj', aim: 'line', n3: 3, spread: 0.20, rng: 345, spd: 700, w: 16, dmg: 12, kb: 40, dot: [4, 3], dotStat: 'agi', fx: 'needle', cost: 22, cd: 5.8, d: 'ซัดเข็ม 3 ดอกฝังพิษ (พิษสเกล AGI/SPI)' },
        s2:  { n: 'ม่านเงาจันทร์',     b: 'ม่าน<br>เงา',    t: 'buff', kind: 'stealth', aim: 'self', dur: 2.8, also: { kind: 'crit', crit: 0.25, critDmg: 0.22, dur: 4.5 }, cost: 28, cd: 14.0, d: 'เร้นกายเข้าเงา+เพิ่มคริและแรงคริ (สเกล AGI/SPI)' },
        s3:  { n: 'เงาซ้อนฟันหลัง',    b: 'เงา<br>ซ้อน',    t: 'strike', aim: 'lock', rng: 205, r: 54, dmg: 24, behindTarget: true, cc: { shred: [0.12, 3.5] }, fx: 'moon', cost: 26, cd: 8.5, d: 'วูบโผล่ด้านหลังเป้าหมาย ฟันเจาะเกราะ (ลดเกราะสเกล STR/AGI)' },
        ult: { n: 'จันทราประหาร',      b: 'จันทรา<br>ประหาร', t: 'strike', aim: 'lock', rng: 265, r: 76, dmg: 45, stun: 0.25, exec: 0.40, fx: 'moon', cost: 0, cd: 15.5, d: '[อันติ·โทสะ 100] ล็อคเป้าเดี่ยวปิดชีพ เป้าเลือดต่ำ <40% แรงขึ้นมาก' }
      }},
      { id: 'moon_1', n: 'กรงเล็บเสี้ยวจันทร์', wep: 'claw', attr: 'yin', dmgType: 'external', scaleStat: 'agi', sk: {
        s1:  { n: 'เล็บเงาตะปบ',       b: 'ตะปบ<br>เงา',    t: 'strike', aim: 'lock', rng: 175, r: 60, dmg: 24, exec: 0.50, cc: { kd: 1.0 }, fx: 'moon', cost: 22, cd: 6.2, d: 'ล็อคเป้าตะปบล้ม เป้าเลือดต่ำกว่าครึ่งโดนแรงขึ้น (ล้มสเกล SPI)' },
        s2:  { n: 'เล็บดูดชีวา',       b: 'ดูด<br>ชีวา',    t: 'proj', aim: 'lock', rng: 220, spd: 640, w: 24, dmg: 21, kb: 60, stun: 0.10, drain: 0.55, fx: 'moon', cost: 26, cd: 8.0, d: 'ล็อคเป้าดูดเลือด 55% ของดาเมจกลับเป็นพลังชีวิต' },
        s3:  { n: 'เสี้ยวจันทร์ฉีกวิญญาณ', b: 'ฉีก<br>วิญญาณ', t: 'proj', aim: 'line', rng: 185, spd: 720, w: 32, dmg: 20, dot: [5, 3], dotStat: 'agi', cc: { ah: [0.40, 4.0] }, fx: 'moon', cost: 26, cd: 8.5, d: 'กรีดกรงเล็บฝังพิษ+ตัดฮีล (ตัดฮีลสเกล NEI/STR · พิษสเกล AGI)' },
        ult: { n: 'จันทร์เสี้ยวพันเงา', b: 'พัน<br>เงา',     t: 'spin', aim: 'self', r: 84, dmg: 12, drain: 0.25, cost: 0, cd: 14.0, d: '[อันติ·โทสะ 100] หมุนกรงเล็บรัวรอบตัวพร้อมดูดเลือด 25%' }
      }},
      { id: 'moon_2', n: 'เข็มพันจันทรา', wep: 'needle', attr: 'yin', dmgType: 'external', scaleStat: 'agi', sk: {
        s1:  { n: 'ฝนเข็มจันทร์',      b: 'ฝน<br>เข็ม',     t: 'proj', aim: 'line', n3: 5, spread: 0.16, rng: 340, spd: 720, w: 14, dmg: 9, kb: 25, dot: [3, 3], dotStat: 'agi', cc: { pois: true }, fx: 'needle', cost: 25, cd: 6.8, d: 'โปรยเข็ม 5 เล่มฝังพิษซ้อนได้ 3 ชั้น (สเกล AGI/SPI)' },
        s2:  { n: 'ก้าวเงาเร่ง',       b: 'เงา<br>เร่ง',    t: 'buff', kind: 'haste', aim: 'self', dur: 3.2, amt: 0.30, cost: 20, cd: 12.5, d: 'เร่งความเร็วฝีเท้าสูง (ความเร็วสเกล AGI · นานสเกล SPI)' },
        s3:  { n: 'เข็มสะกดเส้นเอ็น',  b: 'สะกด<br>เอ็น',   t: 'proj', aim: 'lock', rng: 310, spd: 760, w: 16, dmg: 18, slow: [0.45, 2.2], cc: { qiCut: 15 }, fx: 'needle', cost: 26, cd: 9.0, d: 'ล็อคเป้าปักเข็มชะลอหนักและตัดลมปราณ (สเกล NEI/SPI)' },
        ult: { n: 'ตาข่ายเงาจันทร์',   b: 'ตาข่าย<br>เงา',  t: 'slam', aim: 'area', rng: 310, r: 102, dmg: 28, delay: 0.52, slow: [0.45, 2.0], cc: { root: 1.5 }, fx: 'moon', cost: 0, cd: 16.0, d: '[อันติ·โทสะ 100] ทอดตาข่ายตรึงขาหมู่แล้วชะลอ (ตรึงขาสเกล SPI)' }
      }}
    ],

    jade: [
      { id: 'jade_0', n: 'ทวนมังกรวารี', wep: 'spear', attr: 'taiji', dmgType: 'external', scaleStat: 'agi', sk: {
        s1:  { n: 'มังกรวารี',         b: 'มังกร<br>วารี',  t: 'proj', aim: 'line', rng: 440, spd: 360, w: 30, dmg: 22, kb: 150, slow: [0.38, 2.2], pierce: true, fx: 'water', cost: 25, cd: 6.0, d: 'มังกรน้ำพุ่งไกลทะลุและชะลอศัตรู (สโลว์สเกล NEI/SPI)' },
        s2:  { n: 'ทวนหมุนกระแสน้ำ',   b: 'หมุน<br>กระแส',  t: 'spin', aim: 'self', r: 96, dmg: 8, also: { kind: 'heal1', heal: 0.22 }, cost: 32, cd: 13.5, d: 'หมุนทวนกว้างพร้อมฟื้นพลัง+ล้างพิษ (ฮีลสเกล NEI+SPI)' },
        s3:  { n: 'ปลายทวนหยาดน้ำค้าง', b: 'หยาด<br>น้ำค้าง', t: 'proj', aim: 'line', n3: 3, spread: 0.08, rng: 250, spd: 680, w: 18, dmg: 11, rootIfSlow: 1.2, fx: 'water', cost: 24, cd: 7.5, d: 'แทงทวนปราณ 3 จังหวะ เป้าที่ติดช้าอยู่จะถูกตรึงขาทันที (สเกล SPI)' },
        ult: { n: 'ทะเลสาบเยือกแข็ง',  b: 'ทะเลสาบ<br>แข็ง', t: 'slam', aim: 'area', rng: 290, r: 108, dmg: 34, delay: 0.80, stun: 1.15, fx: 'ice', cost: 0, cd: 17.0, d: '[อันติ·โทสะ 100] แช่แข็งทุกคนในวง (เวลาแช่สเกล SPI)' }
      }},
      { id: 'jade_1', n: 'พัดคลื่นหยก', wep: 'fan', attr: 'taiji', dmgType: 'internal', scaleStat: 'nei', sk: {
        s1:  { n: 'พัดคลื่นซัด',       b: 'คลื่น<br>ซัด',   t: 'proj', aim: 'line', rng: 285, spd: 420, w: 42, dmg: 18, kb: 300, cc: { kd: 1.0 }, pierce: true, fx: 'water', cost: 22, cd: 6.0, d: 'คลื่นน้ำกว้างซัดศัตรูล้ม (ล้มสเกล SPI)' },
        s2:  { n: 'วังวนชุ่มชีวา',     b: 'วังวน<br>ชีวา',  t: 'buff', kind: 'healAoe', aim: 'self', dur: 4.0, r: 145, heal: 0.22, cost: 34, cd: 15.5, d: 'วังวนฟื้นเลือดทีมต่อเนื่อง+ชะลอศัตรู (ฮีลสเกล NEI+SPI)' },
        s3:  { n: 'สายน้ำพันธนาการ',   b: 'พันธ<br>นาการ',  t: 'proj', aim: 'lock', rng: 330, spd: 480, w: 24, dmg: 19, kb: -300, cc: { root: 1.2 }, fx: 'water', cost: 28, cd: 11.5, d: 'ล็อคเป้าดึงศัตรูเข้าหาตัวพร้อมตรึงขา (ตรึงขาสเกล SPI)' },
        ult: { n: 'มหาสมุทรหยกคืนชีวา', b: 'มหาสมุทร<br>หยก', t: 'buff', kind: 'healAoe', aim: 'self', dur: 4.5, r: 185, heal: 0.28, teamCleanse: true, aoeSlow: [0.40, 2.5], cost: 0, cd: 17.5, d: '[อันติ·โทสะ 100] ล้างดีบัฟ+ฟื้นเลือดทั้งทีมและแช่ช้าศัตรูรอบวง (สเกล NEI/SPI)' }
      }},
      { id: 'jade_2', n: 'ฝ่ามือธาราเย็น', wep: 'fist', attr: 'taiji', dmgType: 'internal', scaleStat: 'nei', sk: {
        s1:  { n: 'ฝ่ามือเกล็ดน้ำแข็ง', b: 'เกล็ด<br>น้ำแข็ง', t: 'proj', aim: 'line', rng: 310, spd: 460, w: 22, dmg: 19, kb: 80, slow: [0.48, 2.0], fx: 'water', cost: 22, cd: 6.0, d: 'เกล็ดน้ำแข็งชะลอศัตรูหนัก (สโลว์สเกล NEI/SPI)' },
        s2:  { n: 'ม่านหมอกหยก',       b: 'หมอก<br>หยก',    t: 'buff', kind: 'barrierAoe', scaleStat: 'nei', aim: 'self', dur: 4.5, r: 150, amt: 0.20, cost: 34, cd: 16.5, d: 'โล่หมู่ให้ตัวเองและพวกพ้องในรัศมี (โล่สเกล NEI · นานสเกล SPI)' },
        s3:  { n: 'ไอเย็นสะท้อนกลับ',  b: 'ไอเย็น<br>สะท้อน', t: 'buff', kind: 'dr', aim: 'self', dur: 4.0, amt: 0.25, chillReflect: [0.35, 1.8], cost: 28, cd: 13.5, d: 'ลดดาเมจและแช่ช้าผู้ที่โจมตีระยะประชิด (DR สเกล CON · สโลว์สเกล NEI)' },
        ult: { n: 'ธารน้ำแข็งพันวง',   b: 'ธาร<br>น้ำแข็ง', t: 'slam', aim: 'area', rng: 260, r: 125, dmg: 26, delay: 0.95, stun: 1.30, fx: 'ice', cost: 0, cd: 18.0, d: '[อันติ·โทสะ 100] วงน้ำแข็งใหญ่ที่สุด แช่แข็งนาน (สเกล SPI)' }
      }}
    ],

    fire: [
      { id: 'fire_0', n: 'หมัดพยัคฆ์เพลิง', wep: 'fist', attr: 'yang', dmgType: 'external', scaleStat: 'str', sk: {
        s1:  { n: 'หมัดเพลิงพุ่ง',     b: 'หมัด<br>เพลิง',  t: 'proj', aim: 'line', rng: 285, spd: 550, w: 24, dmg: 23, kb: 170, dot: [5, 3], cc: { ah: [0.38, 3.5] }, fx: 'fire', cost: 24, cd: 6.0, d: 'หมัดลูกไฟเผาต่อเนื่องและตัดฮีล (สเกล NEI/STR)' },
        s2:  { n: 'โทสะพยัคฆ์',        b: 'โทสะ<br>พยัคฆ์', t: 'buff', kind: 'crit', scaleStat: 'str', aim: 'self', dur: 4.5, crit: 0.18, dmgUp: 0.20, cost: 28, cd: 14.5, d: 'คำรามเพิ่มดาเมจ+คริ (ดาเมจสเกล STR · คริสเกล AGI)' },
        s3:  { n: 'ศอกอัคคีกระแทกอก',  b: 'ศอก<br>อัคคี',   t: 'strike', aim: 'lock', rng: 180, r: 62, dmg: 22, burnDetonate: 1.30, fx: 'fire', cost: 26, cd: 8.5, d: 'พุ่งกระแทกจุดระเบิดไฟ ถ้าเป้าติดไฟอยู่จะแรงขึ้น +30% และสตัน 0.4 วิ' },
        ult: { n: 'พยัคฆ์ตะครุบ',      b: 'พยัคฆ์<br>ตะครุบ', t: 'leap', aim: 'area', rng: 265, r: 94, dmg: 45, rockBreak: true, dot: [6, 3], cc: { kup: 0.9 }, fx: 'fire', cost: 0, cd: 15.0, d: '[อันติ·โทสะ 100] กระโจนตะครุบระเบิดไฟ งัดลอยหมู่ (สเกล SPI)' }
      }},
      { id: 'fire_1', n: 'ดาบเพลิงผลาญ', wep: 'sabre', attr: 'yang', dmgType: 'internal', scaleStat: 'nei', sk: {
        s1:  { n: 'ดาบไฟจันทร์เสี้ยว', b: 'ดาบ<br>ไฟ',     t: 'proj', aim: 'line', rng: 350, spd: 510, w: 32, dmg: 24, kb: 150, pierce: true, fx: 'fire', cost: 26, cd: 6.2, d: 'คลื่นดาบไฟทะลุทุกคนที่ขวาง' },
        s2:  { n: 'วงเพลิงหมุน',       b: 'วง<br>เพลิง',    t: 'spin', aim: 'self', r: 88, dmg: 10, dot: [4, 3], cc: { ah: [0.38, 3.0] }, cost: 32, cd: 10.5, d: 'หมุนดาบไฟเผารอบตัวและตัดฮีล (สเกล NEI/SPI)' },
        s3:  { n: 'เพลิงคลั่งแผดเผา',  b: 'เพลิง<br>คลั่ง', t: 'slam', aim: 'self', rng: 0, r: 112, delay: 0.25, dmg: 18, dot: [5, 3.5], cc: { shred: [0.12, 4.0] }, fx: 'fire', cost: 28, cd: 10.5, d: 'ระเบิดคลื่นเพลิงรอบกาย เผาไหม้และลดเกราะศัตรู (ลดเกราะสเกล STR)' },
        ult: { n: 'อัสนีเพลิง',        b: 'อัสนี<br>เพลิง', t: 'slam', aim: 'area', rng: 290, r: 98, dmg: 46, delay: 0.68, rockBreak: true, dot: [6, 3.5], cc: { kd: 1.2 }, fx: 'fire', cost: 0, cd: 16.5, d: '[อันติ·โทสะ 100] เรียกอัสนีเพลิงฟาดล้ม+เผาหมู่ (สเกล SPI/NEI)' }
      }},
      { id: 'fire_2', n: 'กรงเล็บพยัคฆ์', wep: 'claw', attr: 'yang', dmgType: 'external', scaleStat: 'agi', sk: {
        s1:  { n: 'ตะปบเพลิง',         b: 'ตะปบ<br>เพลิง',  t: 'strike', aim: 'lock', rng: 180, r: 62, dmg: 26, cc: { kup: 0.85 }, fx: 'fire', cost: 22, cd: 6.2, d: 'ล็อคเป้าตะปบงัดลอยเดี่ยว (เวลาลอยสเกล SPI)' },
        s2:  { n: 'เลือดพยัคฆ์',       b: 'เลือด<br>พยัคฆ์', t: 'proj', aim: 'line', rng: 215, spd: 640, w: 26, dmg: 22, kb: 70, drain: 0.55, fx: 'fire', cost: 26, cd: 8.0, d: 'คลื่นกรงเล็บดูดเลือด 55% กลับมาเป็นพลังชีวิต' },
        s3:  { n: 'กรงเล็บล่าเหยื่อ',  b: 'ล่า<br>เหยื่อ',  t: 'strike', aim: 'lock', rng: 215, r: 56, dmg: 23, cc: { air: true }, dot: [4, 2.5], fx: 'fire', cost: 24, cd: 7.8, d: 'พุ่งไล่ฉีกเป้าหมาย ตีเป้าที่กำลังลอยอยู่แรงขึ้น +20%' },
        ult: { n: 'พยัคฆ์ร้อยกรงเล็บ', b: 'ร้อย<br>กรงเล็บ', t: 'spin', aim: 'self', r: 82, dmg: 13, cc: { air: true }, cost: 0, cd: 14.0, d: '[อันติ·โทสะ 100] ตะปบรัวรอบตัว ปิดคอมโบกลางอากาศแรงขึ้น' }
      }}
    ],

    phoenix: [
      { id: 'phoenix_0', n: 'พัดหงส์ร่ายลม', wep: 'fan', attr: 'yin', dmgType: 'internal', scaleStat: 'nei', sk: {
        s1:  { n: 'พัดบินคมลม',        b: 'พัด<br>บิน',     t: 'proj', aim: 'line', rng: 380, spd: 540, w: 24, dmg: 21, kb: 120, pierce: true, fx: 'pink', cost: 22, cd: 5.5, d: 'ขว้างพัดหมุนคมลมพุ่งไกลทะลุทุกเป้าหมาย' },
        s2:  { n: 'พายุพัดหงส์',       b: 'พายุ<br>พัด',    t: 'proj', aim: 'line', n3: 3, spread: 0.30, rng: 255, spd: 440, w: 30, dmg: 15, kb: 270, cc: { kd: 1.0 }, fx: 'pink', cost: 28, cd: 8.2, d: 'ลมพัด 3 ทางผลักศัตรูล้ม (ล้มสเกล SPI)' },
        s3:  { n: 'กระแสลมหงส์ถอย',    b: 'ลม<br>ถอย',      t: 'proj', aim: 'line', rng: 240, spd: 560, w: 34, dmg: 16, kb: 220, slow: [0.35, 2.0], backstep: 95, fx: 'pink', cost: 26, cd: 9.0, d: 'ปล่อยลมชะลอข้างหน้าพร้อมพลิ้วถอยหลัง (สโลว์สเกล NEI/SPI)' },
        ult: { n: 'หงส์ร่ายระบำ',      b: 'หงส์<br>ร่ายรำ', t: 'spin', aim: 'self', r: 104, dmg: 10, kb: 280, fx: 'pink', cost: 0, cd: 14.0, d: '[อันติ·โทสะ 100] ร่ายรำพัดวงกว้าง ผลักและกวาดรอบทิศ' }
      }},
      { id: 'phoenix_1', n: 'กระบี่ขนหงส์', wep: 'sword', attr: 'yin', dmgType: 'internal', scaleStat: 'nei', sk: {
        s1:  { n: 'ขนหงส์โปรยฝน',      b: 'ขน<br>หงส์',     t: 'proj', aim: 'line', n3: 5, spread: 0.14, rng: 340, spd: 650, w: 14, dmg: 10, kb: 35, fx: 'pink', cost: 24, cd: 6.5, d: 'โปรยขนหงส์คม 5 เส้นเป็นรูปพัดเร็ว' },
        s2:  { n: 'ปีกหงส์บังภัย',     b: 'ปีก<br>บังภัย',  t: 'buff', kind: 'barrier', scaleStat: 'nei', aim: 'self', dur: 4.5, amt: 0.25, cost: 30, cd: 15.0, d: 'กางปีกโล่ปราณดูดซับดาเมจ (โล่สเกล NEI · นานสเกล SPI)' },
        s3:  { n: 'คมขนสะบั้นปีก',     b: 'สะบั้น<br>ปีก',  t: 'strike', aim: 'lock', rng: 225, r: 58, dmg: 22, cc: { ah: [0.38, 3.5] }, also: { kind: 'haste', amt: 0.22, dur: 2.5 }, fx: 'pink', cost: 26, cd: 8.5, d: 'พุ่งฟันตัดฮีลพร้อมเร่งฝีเท้า (ตัดฮีลสเกล NEI · เร็วสเกล AGI)' },
        ult: { n: 'หงส์ชาดโฉบ',        b: 'หงส์<br>โฉบ',    t: 'strike', aim: 'lock', rng: 285, r: 80, dmg: 42, stun: 0.30, exec: 0.38, fx: 'pink', cost: 0, cd: 14.5, d: '[อันติ·โทสะ 100] ล็อคเป้าโฉบปิดชีพ เป้าเลือดน้อยโดนแรงขึ้น' }
      }},
      { id: 'phoenix_2', n: 'พัดลวงตา', wep: 'fan', attr: 'yin', dmgType: 'internal', scaleStat: 'nei', sk: {
        s1:  { n: 'พัดสะกดจิต',        b: 'พัด<br>สะกด',    t: 'proj', aim: 'lock', rng: 305, spd: 500, w: 22, dmg: 12, kb: 35, stun: 1.00, fx: 'pink', cost: 26, cd: 9.0, d: 'ล็อคเป้าเดี่ยวสะกดจิตให้สตัน (เวลาสตันสเกล SPI)' },
        s2:  { n: 'ก้าวหงส์เริงลม',    b: 'เริง<br>ลม',     t: 'buff', kind: 'hasteAoe', aim: 'self', dur: 3.8, r: 150, amt: 0.24, also: { kind: 'lifestealAoe', scaleStat: 'nei', r: 150, amt: 0.14, dur: 4.5 }, cost: 30, cd: 15.0, d: 'เร่งความเร็ว+ดูดเลือดหมู่ให้ทีม (สเกล AGI/NEI)' },
        s3:  { n: 'กลีบลวงตาตัดปราณ',  b: 'กลีบ<br>ลวงตา',  t: 'slam', aim: 'area', rng: 280, r: 95, delay: 0.40, dmg: 16, cc: { qiCut: 16 }, slow: [0.30, 2.2], fx: 'pink', cost: 26, cd: 9.5, d: 'โปรยกลีบมายาตัดลมปราณและชะลอศัตรูในวง (สเกล NEI/SPI)' },
        ult: { n: 'วงหงส์ล้อมฟ้า',     b: 'หงส์<br>ล้อมฟ้า', t: 'slam', aim: 'area', rng: 310, r: 120, delay: 0.68, dmg: 26, slow: [0.42, 2.2], cc: { sil: 1.15 }, fx: 'pink', cost: 0, cd: 16.5, d: '[อันติ·โทสะ 100] ขนหงส์ล้อมวง ใบ้สกิล+ชะลอหมู่ (สเกล SPI/NEI)' }
      }}
    ],

    wind: [
      { id: 'wind_0', n: 'กระบองวายุกวาด', wep: 'staff', attr: 'taiji', dmgType: 'external', scaleStat: 'str', sk: {
        s1:  { n: 'กระบองกวาดลม',      b: 'กวาด<br>ลม',     t: 'proj', aim: 'line', rng: 215, spd: 560, w: 44, dmg: 20, kb: 330, cc: { kd: 1.0 }, pierce: true, fx: 'wind', cost: 22, cd: 6.0, d: 'กวาดกระบองส่งคลื่นลมล้มทั้งแถว (ล้มสเกล SPI)' },
        s2:  { n: 'กระบองหมุนพายุ',    b: 'หมุน<br>พายุ',   t: 'spin', aim: 'self', r: 95, dmg: 9, cost: 32, cd: 10.0, d: 'หมุนกระบองวงกว้าง 5 จังหวะ ผลักกระเด็นท้ายท่า' },
        s3:  { n: 'กระบองค้ำวายุ',     b: 'ค้ำ<br>วายุ',    t: 'slam', aim: 'self', rng: 0, r: 105, delay: 0.22, dmg: 17, kb: 320, also: { kind: 'haste', amt: 0.24, dur: 2.8 }, fx: 'wind', cost: 24, cd: 9.5, d: 'ซัดลมรอบตัวผลักศัตรูออกพร้อมเร่งฝีเท้า (เร็วสเกล AGI)' },
        ult: { n: 'วายุถล่มเขา',       b: 'วายุ<br>ถล่ม',   t: 'leap', aim: 'area', rng: 260, r: 106, dmg: 42, rockBreak: true, cc: { kup: 0.9 }, fx: 'wind', cost: 0, cd: 15.5, d: '[อันติ·โทสะ 100] กระโดดฟาดงัดลอยหมู่ ทุบหินแตก (สเกล SPI)' }
      }},
      { id: 'wind_1', n: 'หมัดลมเซ', wep: 'fist', attr: 'taiji', dmgType: 'external', scaleStat: 'agi', sk: {
        s1:  { n: 'หมัดลมซ้อน',        b: 'ลม<br>ซ้อน',     t: 'strike', aim: 'lock', rng: 175, r: 58, dmg: 25, stun: 0.78, fx: 'wind', cost: 22, cd: 6.2, d: 'ล็อคเป้าชกหมัดลมซ้อนให้สตัน (สตันสเกล SPI)' },
        s2:  { n: 'ซวนเซหลบลม',        b: 'ซวนเซ<br>หลบ',   t: 'buff', kind: 'haste', aim: 'self', dur: 3.2, amt: 0.30, cost: 20, cd: 12.5, d: 'พลิ้วกายซวนเซเร่งความเร็วสูง (สเกล AGI/SPI)' },
        s3:  { n: 'เตะลมตัดจังหวะ',    b: 'เตะ<br>ตัดลม',   t: 'strike', aim: 'lock', rng: 160, r: 54, dmg: 21, cc: { kd: 0.95 }, interruptQi: 16, fx: 'wind', cost: 22, cd: 8.5, d: 'เตะกวาดล้ม หากขัดจังหวะศัตรูกำลังร่ายท่าจะคืนลมปราณ +16' },
        ult: { n: 'ฝ่ามือวายุหมุน',    b: 'วายุ<br>หมุน',   t: 'slam', aim: 'area', rng: 290, r: 125, delay: 0.50, dmg: 24, stun: 0.55, cc: { vac: true }, fx: 'wind', cost: 0, cd: 15.0, d: '[อันติ·โทสะ 100] รวบดูดศัตรูทั้งวงเข้ากลางพร้อมสตัน (สเกล SPI)' }
      }},
      { id: 'wind_2', n: 'ทวนวายุพเนจร', wep: 'spear', attr: 'taiji', dmgType: 'external', scaleStat: 'agi', sk: {
        s1:  { n: 'ทวนลมพุ่ง',         b: 'ทวน<br>ลม',      t: 'proj', aim: 'line', rng: 410, spd: 660, w: 20, dmg: 23, kb: 190, stun: 0.20, pierce: true, fx: 'wind', cost: 24, cd: 5.8, d: 'แทงทวนส่งคลื่นลมพุ่งไกลทะลุทุกเป้าหมาย' },
        s2:  { n: 'เกราะลมหมู่',       b: 'เกราะ<br>ลม',    t: 'buff', kind: 'barrierAoe', scaleStat: 'con', aim: 'self', dur: 4.5, r: 150, amt: 0.19, also: { kind: 'dr', amt: 0.25, dur: 4.5 }, cost: 34, cd: 17.5, d: 'โล่ลมหมู่ให้ทีม+ลดดาเมจตัวเอง (โล่และ DR สเกล CON)' },
        s3:  { n: 'ทวนกวนเมฆา',        b: 'กวน<br>เมฆา',    t: 'proj', aim: 'line', rng: 245, spd: 560, w: 38, dmg: 18, kb: -200, slow: [0.35, 2.0], pierce: true, fx: 'wind', cost: 26, cd: 9.0, d: 'กวาดทวนดึงศัตรูข้างหน้าเข้ามารวมพร้อมชะลอ (สเกล NEI/SPI)' },
        ult: { n: 'วายุพันทวน',        b: 'พัน<br>ทวน',     t: 'slam', aim: 'area', rng: 290, r: 112, delay: 0.62, dmg: 36, cc: { vac: true, kup: 0.9 }, fx: 'wind', cost: 0, cd: 16.5, d: '[อันติ·โทสะ 100] รวบดูดเข้ากลางแล้วงัดลอยหมู่ (สเกล SPI)' }
      }}
    ],

    venom: [
      { id: 'venom_0', n: 'เข็มมรกต', wep: 'needle', attr: 'yin', dmgType: 'internal', scaleStat: 'nei', sk: {
        s1:  { n: 'เข็มพิษห้าดอก',     b: 'เข็ม<br>ห้าดอก', t: 'proj', aim: 'line', n3: 5, spread: 0.15, rng: 345, spd: 700, w: 14, dmg: 8, kb: 25, dot: [4, 3], cc: { pois: true }, fx: 'venom', cost: 24, cd: 6.2, d: 'ซัดเข็มพิษ 5 ดอกสะสมพิษซ้อนชั้น (พิษสเกล NEI/SPI)' },
        s2:  { n: 'หมอกพิษม่านเขียว',  b: 'ม่าน<br>พิษ',    t: 'slam', aim: 'area', rng: 275, r: 105, delay: 0.40, dmg: 9, slow: [0.35, 2.8], dot: [7, 4], cc: { ah: [0.45, 4.0], pois: true }, fx: 'venom', cost: 30, cd: 10.5, d: 'หมอกพิษชะลอ+ฝังพิษ+ตัดฮีลหมู่ (สเกล NEI/SPI)' },
        s3:  { n: 'เข็มเร่งพิษกำเริบ', b: 'เร่ง<br>พิษ',    t: 'proj', aim: 'lock', rng: 330, spd: 760, w: 16, dmg: 16, cc: { detonateKeep: true }, fx: 'venom', cost: 26, cd: 8.5, d: 'ล็อคเป้ากระตุ้นพิษที่มีให้ระเบิดดาเมจเสริมทันทีโดยไม่ล้างชั้นพิษ' },
        ult: { n: 'เข็มสลายปราณ',      b: 'สลาย<br>ปราณ',   t: 'proj', aim: 'line', rng: 480, spd: 860, w: 18, dmg: 34, kb: 80, stun: 0.55, dot: [8, 3.5], cc: { qiCut: 20 }, fx: 'venom', cost: 0, cd: 14.0, d: '[อันติ·โทสะ 100] เข็มสไนป์เร็วสุด สตัน+ตัดลมปราณ+พิษแรง (สเกล NEI/SPI)' }
      }},
      { id: 'venom_1', n: 'กรงเล็บงูเขียว', wep: 'claw', attr: 'yin', dmgType: 'hybrid', scaleStat: 'agi', sk: {
        s1:  { n: 'งูเขียวฉก',         b: 'งู<br>ฉก',       t: 'strike', aim: 'lock', rng: 175, r: 58, dmg: 24, dot: [5, 3], dotStat: 'agi', cc: { pois: true }, fx: 'venom', cost: 22, cd: 6.0, d: 'ล็อคเป้าฉกฝังพิษซ้อนชั้น (สเกล AGI/SPI)' },
        s2:  { n: 'คราบงูลอก',         b: 'คราบ<br>งู',     t: 'buff', kind: 'stealth', aim: 'self', dur: 2.6, decoy: true, cost: 26, cd: 14.0, d: 'ลอกคราบทิ้งร่างปลอมแล้วเร้นกาย (นานสเกล AGI/SPI)' },
        s3:  { n: 'งูพันรัด',          b: 'งู<br>พันรัด',   t: 'proj', aim: 'lock', rng: 330, spd: 480, w: 24, dmg: 18, kb: -300, dot: [5, 3], cc: { root: 1.2, pull: true, pois: true }, fx: 'venom', cost: 28, cd: 11.5, d: 'ล็อคเป้าดึงศัตรูเข้าหาตัว ตรึงขาและฝังพิษ (สเกล SPI/NEI)' },
        ult: { n: 'อสรพิษมรกตสังหาร',  b: 'อสรพิษ<br>สังหาร', t: 'strike', aim: 'lock', rng: 255, r: 66, dmg: 40, multiHit: 3, dot: [7, 3.5], cc: { pois: true, ah: [0.45, 4.0] }, fx: 'venom', cost: 0, cd: 15.0, d: '[อันติ·โทสะ 100] ล็อคเป้าฉกรัว 3 จังหวะ ฝังพิษเต็ม+ตัดฮีล (สเกล AGI/NEI)' }
      }},
      { id: 'venom_2', n: 'ฝ่ามือพิษกัดกร่อน', wep: 'fist', attr: 'yin', dmgType: 'internal', scaleStat: 'nei', sk: {
        s1:  { n: 'ฝ่ามือพิษ',         b: 'ฝ่ามือ<br>พิษ',  t: 'proj', aim: 'line', rng: 235, spd: 560, w: 28, dmg: 19, kb: 180, dot: [5, 3], drain: 0.30, cc: { pois: true }, fx: 'venom', cost: 22, cd: 6.0, d: 'ฝ่ามือพิษดูดเลือดและฝังพิษซ้อนชั้น (สเกล NEI/SPI)' },
        s2:  { n: 'กลืนพิษเป็นยา',     b: 'กลืน<br>พิษ',    t: 'buff', kind: 'heal1', aim: 'self', heal: 0.24, cleanse: 1, cost: 30, cd: 14.0, d: 'ฟื้นเลือดทันทีและล้างพิษ/ช้า 1 อย่าง (ฮีลสเกล NEI+SPI)' },
        s3:  { n: 'ไอพิษกัดกร่อนเกราะ', b: 'กัด<br>เกราะ',   t: 'slam', aim: 'area', rng: 255, r: 98, delay: 0.38, dmg: 15, dot: [5, 3.5], cc: { pois: true, shred: [0.12, 4.0] }, fx: 'venom', cost: 28, cd: 10.0, d: 'หมอกพิษกัดกร่อนเกราะศัตรูในวง (ลดเกราะสเกล STR · พิษสเกล NEI)' },
        ult: { n: 'ฝ่ามือมรกตทลายปราณ', b: 'ฝ่ามือ<br>มรกต', t: 'slam', aim: 'area', rng: 280, r: 98, dmg: 36, delay: 0.62, dot: [6, 3], cc: { kd: 1.15, burst: true }, fx: 'palmv', cost: 0, cd: 16.0, d: '[อันติ·โทสะ 100] ระเบิดพิษหมู่ตามชั้นที่สะสม (ชั้นละ +30%) แล้วล้ม' }
      }}
    ]
  };

  /* All 3 Legend Sets (also unified to s1 [1], s2 [2], s3 [3], feint [Q], ult [R]) */
  var LEGEND_SETS_3 = {
    orthodox: { id: 'lg_orthodox', n: 'เก้ากระบี่สวรรค์ไร้ลักษณ์', wep: 'sword', attr: 'taiji', dmgType: 'hybrid', scaleStat: 'agi', sk: {
      s1:    { n: 'กระบี่สวรรค์แทงทะลุ', b: 'แทง<br>สวรรค์',  t: 'proj', aim: 'line', rng: 460, spd: 980, w: 26, dmg: 26, kb: 160, stun: 0.60, pierce: true, fx: 'gold', cost: 24, cd: 5.5, lgFx: 'lunge', d: 'พุ่งแทงทะลุทุกคนที่ขวาง สตันและล้างสถานะ (สตันสเกล SPI)' },
      s2:    { n: 'เจ็ดกระบี่วนฟ้า',     b: 'เจ็ด<br>กระบี่', t: 'buff', kind: 'lgStar', scaleStat: 'nei', aim: 'self', r: 170, dur: 5.0, amt: 0.24, heal: 0.10, cost: 30, cd: 14.0, d: 'กระบี่แสง 7 เล่มหมุนดึงศัตรู+โล่+ฟื้นเลือด (โล่/ฮีลสเกล NEI/SPI)' },
      s3:    { n: 'ปราณกระบี่สยบมาร',    b: 'สยบ<br>มาร',     t: 'buff', kind: 'barrier', scaleStat: 'nei', aim: 'self', dur: 3.5, amt: 0.22, reflectProj: 1.5, cost: 28, cd: 13.5, d: 'กางม่านปราณกระบี่รับโล่และสะท้อนโปรเจกไทล์กลับ 1.5 วิ (โล่สเกล NEI)' },
      feint: { n: 'กระบี่ไร้เงาตัดกาด',  b: 'ไร้เงา<br>ตัดกาด', t: 'feint', aim: 'line', shape: 'thrust', rng: 165, w: 24, cost: 12, cd: 4.8, brk: 'dispel1', d: 'เจาะกาดเกราะแตกและล้างบัฟศัตรู 1 อย่าง' },
      ult:   { n: 'กระบี่ฟ้าถล่ม',       b: 'ฟ้า<br>ถล่ม',    t: 'slam', aim: 'area', rng: 340, r: 130, dmg: 58, delay: 0.60, stun: 1.15, cc: { kup: 0.9 }, rockBreak: true, fx: 'sky', cost: 0, cd: 16.0, d: '[อันติ·โทสะ 100] กระบี่ยักษ์ร่วงจากฟ้า งัดลอย+สตัน+เจาะโล่ครึ่งหนึ่ง' }
    }},
    evil: { id: 'lg_evil', n: 'ฝ่ามืออสูรกลืนโลหิต', wep: 'claw', attr: 'yang', dmgType: 'hybrid', scaleStat: 'str', sk: {
      s1:    { n: 'กรงเล็บโลหิตวาร์ป',   b: 'เล็บ<br>โลหิต',  t: 'strike', aim: 'lock', rng: 300, r: 44, dmg: 20, stun: 0.15, cc: { ah: [0.50, 4.0] }, fx: 'fire', cost: 24, cd: 6.5, lgFx: 'claw3', d: 'ล็อคเป้าฟัน 3 ครั้ง ดูดเลือด+ตัดฮีล (ตัดฮีลสเกล STR/NEI)' },
      s2:    { n: 'คลื่นอสูรดูดวิญญาณ',  b: 'คลื่น<br>อสูร',  t: 'buff', kind: 'lgVoid', aim: 'self', r: 170, cc: { sil: 1.35, qiCut: 20 }, cost: 28, cd: 12.5, d: 'คลื่นมืดดึงศัตรู ใบ้สกิลและดูดลมปราณ (ใบ้สเกล SPI · ตัดปราณสเกล NEI)' },
      s3:    { n: 'โลหิตเดือดคลั่ง',     b: 'โลหิต<br>คลั่ง', t: 'buff', kind: 'rage', scaleStat: 'str', aim: 'self', dur: 4.5, hpSelfCost: 0.08, dmgUp: 0.25, also: { kind: 'lifestealAoe', scaleStat: 'str', r: 80, amt: 0.16, dur: 4.5 }, cost: 22, cd: 13.0, d: 'สละเลือด 8% เร่งพลังโจมตีและดูดเลือดสูง (สเกล STR/SPI)' },
      feint: { n: 'กรงเล็บมารฉีกเกราะ',  b: 'มาร<br>ฉีกเกราะ', t: 'feint', aim: 'line', shape: 'cone', rng: 105, arc: 1.05, cost: 12, cd: 4.8, brk: 'antiheal', d: 'เจาะกาดเกราะแตกพร้อมตัดฮีล 45% นาน 4 วิ (สเกล STR)' },
      ult:   { n: 'สองคลื่นโลหิตถล่มปฐพี', b: 'โลหิต<br>ถล่ม', t: 'leap', aim: 'area', rng: 300, r: 120, dmg: 50, stun: 0.30, cc: { kd: 1.2 }, rockBreak: true, fx: 'fire', cost: 0, cd: 16.0, lgFx: 'quake', d: '[อันติ·โทสะ 100] ทุบพื้นปล่อยคลื่นโลหิต 2 ระลอก ล้ม+เผา+ดูดเลือด' }
    }},
    supreme: { id: 'lg_supreme', n: 'เคล็ดไร้กระบวนท่า อู๋เจา', wep: 'sword', attr: 'yin', dmgType: 'hybrid', scaleStat: 'agi', sk: {
      s1:    { n: 'กระบี่ไร้ลักษณ์ทะลวงเกราะ', b: 'ไร้<br>ลักษณ์', t: 'strike', aim: 'lock', rng: 330, r: 46, dmg: 30, stun: 0.20, cc: { sil: 1.15 }, fx: 'moon', cost: 22, cd: 6.0, lgFx: 'brk', d: 'ล็อคเป้าฟันทะลุการปัดป้องและใบ้สกิล (ใบ้สเกล SPI)' },
      s2:    { n: 'กระจกสะท้อนไร้กระบวน', b: 'กระจก<br>สะท้อน', t: 'buff', kind: 'lgMirror', aim: 'self', dur: 1.5, cost: 26, cd: 12.5, d: 'ตั้งท่ารับ 1.5 วิ โดนตีจะไม่เจ็บ สะท้อนคลื่นกลับแล้ววาร์ปอ้อมหลัง' },
      s3:    { n: 'ไร้ลักษณ์แปรเปลี่ยน', b: 'ไร้ลักษณ์<br>แปร', t: 'proj', aim: 'line', rng: 220, spd: 820, w: 28, dmg: 22, dashThrough: true, cdReduce12: 1.5, fx: 'moon', cost: 24, cd: 9.0, d: 'พุ่งตัดผ่านศัตรู หากโจมตีโดนจะลดคูลดาวน์ท่า 1 และ 2 ลง 1.5 วิ' },
      feint: { n: 'หนึ่งจุดทำลายกระบวน', b: 'หนึ่งจุด<br>ทำลาย', t: 'feint', aim: 'line', shape: 'thrust', rng: 165, w: 22, cost: 12, cd: 4.8, brk: 'sil', d: 'เจาะกาดเกราะแตกพร้อมใบ้สกิล 0.9 วิ (สเกล SPI)' },
      ult:   { n: 'หนึ่งกระบี่หยุดกาล',  b: 'หยุด<br>กาล',    t: 'buff', kind: 'lgOne', aim: 'self', r: 165, slow: [0.60, 2.2], cost: 0, cd: 18.0, d: '[อันติ·โทสะ 100] หยุดเวลารอบตัว 165 แล้วฟัน 5 ครั้งรอบทิศ งัดลอย+ล้ม' }
    }}
  };

  /* Helper: Skill Card live preview text for 08d */
  function describeScalingTh(caster, skill) {
    if (!skill) return '';
    var parts = [];
    if (skill.t === 'buff') {
      var sb = scaleBuff(caster, skill, 1);
      if (sb.amt && (skill.kind === 'barrier' || skill.kind === 'barrierAoe')) parts.push('โล่ ' + Math.round(sb.amt * 100) + '% HP (' + sb.dur + ' วิ)');
      if (sb.heal) parts.push('ฟื้นเลือด ' + Math.round(sb.heal * 100) + '% HP');
      if (sb.amt && (skill.kind === 'dr' || skill.kind === 'guard' || skill.kind === 'bell')) parts.push('ลดดาเมจ ' + Math.round(sb.amt * 100) + '% (' + sb.dur + ' วิ)');
      if (sb.amt && (skill.kind === 'haste' || skill.kind === 'hasteAoe')) parts.push('เร็ว +' + Math.round(sb.amt * 100) + '% (' + sb.dur + ' วิ)');
      if (sb.dmgUp) parts.push('ดาเมจ +' + Math.round(sb.dmgUp * 100) + '%');
      if (sb.crit) parts.push('คริ +' + Math.round(sb.crit * 100) + '%');
    }
    var rawDeb = Object.assign({}, skill.cc || {});
    if (skill.stun) rawDeb.stun = skill.stun;
    if (skill.slow) rawDeb.slow = skill.slow;
    if (skill.dot) { rawDeb.dot = skill.dot; rawDeb.dotStat = skill.dotStat; }
    var sd = scaleDebuff(caster, null, rawDeb);
    if (sd.stun) parts.push('สตัน ' + sd.stun + ' วิ');
    if (sd.kd) parts.push('ล้ม ' + sd.kd + ' วิ');
    if (sd.kup) parts.push('ลอย ' + sd.kup + ' วิ');
    if (sd.root) parts.push('ตรึงขา ' + sd.root + ' วิ');
    if (sd.sil) parts.push('ใบ้ ' + sd.sil + ' วิ');
    if (sd.slow) parts.push('ช้า ' + Math.round(sd.slow[0] * 100) + '% (' + sd.slow[1] + ' วิ)');
    if (sd.ah) parts.push('ตัดฮีล ' + Math.round(sd.ah[0] * 100) + '%');
    if (sd.shred) parts.push('ลดเกราะ ' + Math.round(sd.shred[0] * 100) + '%');
    if (sd.qiCut) parts.push('ตัดปราณ ' + sd.qiCut);
    return parts.join(' · ');
  }

  G.V90_DESIGN = {
    version: '9.0.0-prep',
    SECT_BASE: SECT_BASE,
    BOT_PARITY: BOT_PARITY,
    KEYBINDS: KEYBINDS,
    QINGGONG: QINGGONG,
    WORLD_RULES: WORLD_RULES,
    SCALING: SCALING,
    SECT_FEINTS: SECT_FEINTS,
    SCHOOL_SETS_24: SCHOOL_SETS_24,
    LEGEND_SETS_3: LEGEND_SETS_3,
    qgTierCfg: qgTierCfg,
    qgEffectiveCost: qgEffectiveCost,
    qgRegenRate: qgRegenRate,
    tenacityOf: tenacityOf,
    scaleBuff: scaleBuff,
    scaleDebuff: scaleDebuff,
    describeScalingTh: describeScalingTh
  };
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this));
/* [Claude 9.0] phase 1: balanced sect base (V90_DESIGN.SECT_BASE) on SCH, only when !ST_LEGACY.
   Getter gives the 9.0 number; ST_LEGACY (old suites) still reads the old SCH value. */
function leg90(){return typeof ST_LEGACY!=='undefined'&&!!ST_LEGACY}
function dual90(o,key,v){if(!o||typeof o!=='object')return;const d=Object.getOwnPropertyDescriptor(o,key);let old=d?('value' in d?d.value:(d.get?d.get.call(o):undefined)):undefined;
 Object.defineProperty(o,key,{configurable:true,enumerable:true,get(){return leg90()?old:v},set(x){old=x}})}
(function(){const B=V90_DESIGN.SECT_BASE;for(const k in B){if(!SCH[k])continue;for(const f of ['bHp','gHp','bQi','gQi','gDm','speed'])dual90(SCH[k],f,B[k][f])}})();
const BOT90=V90_DESIGN.BOT_PARITY,WR90=V90_DESIGN.WORLD_RULES;
/* [Claude 9.0] bots walk as fast as players (spdV 1.0); the random value is still drawn so old seeds line up */
function botSpd90(v){return leg90()?v:BOT90.spdV}

const FEINT={
 cloud:{n:'กระบี่ลวงเงา',b:'ลวง<br>เงา',shape:'thrust',rng:150,w:24,brk:'pull',d:'พุ่งแทงกระบี่ลวงระยะกลาง ถ้าทำลายเกราะได้ จะดึงคู่ต่อสู้เข้าหาตัวเล็กน้อย'},
 iron:{n:'กระแทกสันดาบ',b:'สัน<br>ดาบ',shape:'cone',rng:82,arc:.95,brk:'knock',d:'กระแทกสันดาบระยะประชิด ถ้าทำลายเกราะได้ คู่ต่อสู้กระเด็นไกล'},
 moon:{n:'เข็มซ่อนคม',b:'เข็ม<br>ซ่อนคม',shape:'throw',rng:280,spd:820,w:14,fx:'needle',brk:'poison',d:'ซัดอาวุธลับลวงระยะกลาง ถ้าทำลายเกราะได้ คู่ต่อสู้ติดพิษกัดกร่อน 3 วิ'},
 jade:{n:'สะบัดปลายทวน',b:'สะบัด<br>ทวน',shape:'cone',rng:140,arc:1.1,brk:'slow',d:'สะบัดทวนกวาดวงกว้างรูปพัดระยะไกล ถ้าทำลายเกราะได้ คู่ต่อสู้เดินช้าลง 2 วิ'},
 fire:{n:'หมัดหลอกพยัคฆ์',b:'หมัด<br>หลอก',shape:'cone',rng:88,arc:.95,brk:'burn',d:'ชกหลอกระยะประชิด ถ้าทำลายเกราะได้ คู่ต่อสู้ไหม้ต่อ 3 วิ'},
 phoenix:{n:'ปีกหงส์หลอกลม',b:'ปีก<br>หลอก',shape:'throw',rng:260,spd:700,w:18,fx:'pink',brk:'daze',d:'ซัดขนหงส์ลวงระยะกลาง ถ้าทำลายเกราะได้ คู่ต่อสู้มึนนานขึ้นอีกครึ่งวิ'},
 wind:{n:'ลมหลอกกวาดขา',b:'กวาด<br>ขา',shape:'cone',rng:115,arc:1.2,brk:'gust',d:'กวาดขาหลอกวงกว้างระยะใกล้ ถ้าทำลายเกราะได้ คู่ต่อสู้กระเด็นและเราวิ่งเร็วขึ้น 2 วิ'},
 venom:{n:'งูหลอกฉกพิษ',b:'งู<br>หลอก',shape:'thrust',rng:160,w:22,brk:'venom',d:'ฉกหลอกระยะกลาง ถ้าทำลายเกราะได้ คู่ต่อสู้ติดพิษแรง 4 วิ และเสียลมปราณ 15'}};
const PARRYFX={
 cloud:'ลมปราณ +10 และลดคูลดาวน์ทุกท่าลง 0.8 วิ',
 iron:'ได้ "สะท้อนภูผา" 3 วิ การโจมตีครั้งถัดไปแรงขึ้น 25%',
 moon:'หายเข้าเงา (เร้นกาย) 1.2 วิ',
 jade:'ปล่อยไอเย็น คนที่ตีเราเดินช้าลง 35% นาน 1.5 วิ',
 fire:'เพลิงสะท้อน คนที่ตีเราไหม้ 3 วิ',
 phoenix:'ปีกหงส์ปัด ผลักคนที่ตีเรากระเด็นออกไป',
 wind:'ลมพลิ้ว วิ่งเร็วขึ้น 30% นาน 2 วิ และลมปราณ +6',
 venom:'พิษย้อนกลับ คนที่ตีเราติดพิษ 3 วิ'};
/* ---------- phase 2.5: 360 guard sets, CC tags, lock skills, support buffs ---------- */
const isAlly=(a,b)=>a===b||(!!a&&!!b&&((!!a.dgFoe&&!!b.dgFoe)||(!!a.wbHunter&&!!b.wbHunter)||((!!a.dgAlly||!!b.dgAlly)&&(a.isP||!!a.party)&&(b.isP||!!b.party))))||(SECT_NOFF&&!!a&&!!b&&!!a.sc&&a.sc===b.sc&&!a.dummy&&!b.dummy&&!a.legend&&!b.legend&&!a.dgFoe===!b.dgFoe&&!a.wb&&!b.wb);
const G360={iron:{0:0,1:0},cloud:{1:.2,2:.2},jade:{0:.15,2:.15},wind:{0:.2},fire:{1:.15}};
const P25={
 'cloud.0.s3':{stun:.8,d:'กระโดดฟันกระบี่ลงจุดที่เลือก ทุกคนในวงมึน 0.8 วิ (สตันหมู่)'},
 'cloud.1.s2':{aim:'lock',rng:200,d:'ล็อคเป้าเดี่ยว วูบไปแทงคนที่เลือกคนเดียว ไม่โดนคนอื่น'},
 'cloud.1.s3':{amt:.30,dur:5,cd:15,d:'โล่ปราณ 30% ของพลังชีวิต นาน 5 วิ'},
 'cloud.2.s1':{cc:{kd:1.2},d:'ผลักฝ่ามือลมกระเด็นแล้วล้ม 1.2 วิ'},
 'cloud.2.s2':{t:'slam',aim:'area',rng:260,r:120,delay:.35,dmg:14,stun:.2,fx:'sky',cc:{vac:true},d:'ดูดทุกคนในวงเข้าหาจุดกลาง (Vacuum) รวบให้อยู่กลุ่มเดียว'},
 'cloud.2.s3':{rockBreak:true,cc:{kup:.9,kupKd:1.2},d:'ฝ่ามือพสุธางัดคนในวงลอย 0.9 วิ แล้วตกลงล้ม ทุบหินแตกได้'},
 'iron.0.s1':{rockBreak:true,d:'ฟาดดาบส่งคลื่นหินเป็นเส้น ศัตรูช้าลง ทุบหินแตกได้'},
 'iron.0.s2':{cc:{kd:1.3},also:{kind:'dr',amt:.3,dur:5},cd:14,d:'กวาดดาบรอบตัว คนโดนล้ม 1.3 วิ และเราลดความเสียหาย 30% นาน 5 วิ'},
 'iron.0.s3':{rockBreak:true,cc:{kup:.9},d:'กระโดดผ่าลงจุดที่เลือก คนในวงลอยหมู่ 0.9 วิ ทุบหินแตกได้'},
 'iron.1.s2':{n:'ระฆังทองคุ้มกาย',kind:'bell',dur:4.5,cost:45,cd:24,d:'ระฆังทองครอบตัว 4.5 วิ ลดความเสียหาย 60% กัน CC ทุกชนิด สะท้อนท่าประชิด 15% แต่เดินช้าลง 40% และพุ่งตัวหรือเหินไม่ได้'},
 'iron.1.s3':{stun:1.2,rockBreak:true,d:'ปักกระบองลงจุดที่เลือก ทุกคนในวงมึน 1.2 วิ (สตันหมู่) ทุบหินแตกได้'},
 'iron.2.s1':{aim:'lock',kb:560,rockBreak:true,d:'ล็อคเป้าเดี่ยว หมัดพุ่งใส่คนเดียวผลักกระเด็นแรง ทุบหินแตกได้'},
 'iron.2.s3':{rockBreak:true,cc:{kup:.9},d:'กระโดดทุบหมัดลงจุดที่เลือก คนในวงลอย 0.9 วิ ทุบหินแตกได้'},
 'moon.0.s2':{also:{kind:'crit',crit:.3,critDmg:.25,dur:5},d:'ล่องหนเข้าเงา และจิตสังหาร คริติคอล +30% แรงคริ +25% นาน 5 วิ'},
 'moon.0.s3':{aim:'lock',d:'ล็อคเป้าเดี่ยว วูบไปประหารคนเดียว คนที่เลือดต่ำกว่าเกณฑ์โดนแรงขึ้นมาก (Execute)'},
 'moon.1.s1':{aim:'lock',cc:{kd:1.2},d:'ล็อคเป้าเดี่ยว วูบไปตะปบเงาให้ล้ม 1.2 วิ'},
 'moon.2.s1':{cc:{pois:true},dot:[3,3],d:'ฝนเข็ม 5 ดอกเป็นรูปพัด ฝังพิษซ้อนได้ 3 ชั้น (พิษหมู่)'},
 'moon.2.s2':{amt:.35,dur:3.5,cd:12,d:'เร่งความเร็ว +35% นาน 3.5 วิ'},
 'moon.2.s3':{cc:{root:1.6},d:'ตาข่ายลงจุดที่เลือก ตรึงขาทุกคนในวง 1.6 วิ (ยังปัดป้องได้)'},
 'jade.0.s2':{also:{kind:'heal1',heal:.28},cd:14,d:'หมุนทวนผลักรอบตัว พร้อมฟื้นพลังชีวิต 28% ทันทีและล้างพิษหรือความช้า 1 อย่าง'},
 'jade.1.s1':{cc:{kd:1.2},d:'โบกพัดส่งคลื่นซัดคนล้ม 1.2 วิ'},
 'jade.1.s2':{n:'วังวนชุ่มชีวา',kind:'healAoe',r:140,heal:.24,dur:4,cd:16,d:'วังวนรอบตัว ฟื้นพลังชีวิต 24% ใน 4 วิ ให้ตัวเองและพวกพ้อง ศัตรูในวงเดินช้าลง'},
 'jade.1.s3':{aim:'lock',cc:{root:1.2},d:'ล็อคเป้าเดี่ยว สายน้ำรัดดึงคนเดียวเข้าหาตัวแล้วตรึงขา 1.2 วิ'},
 'jade.2.s2':{kind:'barrierAoe',r:150,amt:.20,dur:4.5,cd:18,d:'ม่านหมอกหยก โล่ 20% ของพลังชีวิตให้ตัวเองและพวกพ้องในรัศมี นาน 4.5 วิ'},
 'jade.2.s3':{r:110,d:'ธารน้ำแข็งวงใหญ่ แช่แข็งทุกคนในวง'},
 'fire.0.s1':{cc:{ah:[.4,4]},d:'หมัดเพลิงเป็นเส้น เผาไหม้และลดการฟื้นฟู 40% นาน 4 วิ'},
 'fire.0.s2':{kind:'crit',crit:.2,dmgUp:.2,dur:5,cd:15,d:'โทสะพยัคฆ์ พลังโจมตี +20% คริติคอล +20% นาน 5 วิ'},
 'fire.0.s3':{rockBreak:true,cc:{kup:.9},d:'พยัคฆ์ตะครุบลงจุดที่เลือก คนในวงลอย 0.9 วิ ทุบหินแตกได้'},
 'fire.1.s2':{dot:[4,3],cc:{ah:[.4,3]},d:'วงเพลิงหมุนรอบตัว เผาทุกคนในวงและลดการฟื้นฟู 40%'},
 'fire.1.s3':{rockBreak:true,cc:{kd:1.3},d:'อัสนีเพลิงฟาดลงจุดที่เลือก ล้ม 1.3 วิและเผาหมู่ ทุบหินแตกได้'},
 'fire.2.s1':{aim:'lock',cc:{kup:.9},d:'ล็อคเป้าเดี่ยว ตะปบเพลิงงัดคนเดียวลอย 0.9 วิ'},
 'fire.2.s3':{cc:{air:true},d:'ร้อยกรงเล็บรอบตัว คนที่ลอยอยู่โดนแรงขึ้น 15% (ปิดคอมโบกลางอากาศ)'},
 'phoenix.0.s2':{cc:{kd:1.2},d:'พายุพัด 3 ทาง ผลักคนล้ม 1.2 วิ'},
 'phoenix.1.s2':{amt:.30,dur:5,cd:15,d:'ปีกหงส์บังภัย โล่ 30% ของพลังชีวิต นาน 5 วิ'},
 'phoenix.1.s3':{aim:'lock',d:'ล็อคเป้าเดี่ยว หงส์ชาดโฉบปิดงานคนเดียว คนเลือดต่ำโดนแรงขึ้น'},
 'phoenix.2.s1':{aim:'lock',stun:1.1,d:'ล็อคเป้าเดี่ยว พัดสะกดจิตไล่ตามคนเดียว สตัน 1.1 วิ'},
 'phoenix.2.s2':{kind:'hasteAoe',r:150,amt:.25,dur:4,cd:14,also:{kind:'lifestealAoe',r:150,amt:.15,dur:5},d:'ก้าวหงส์เริงลม เร่งความเร็ว +25% นาน 4 วิ และดูดเลือดหมู่ 15% นาน 5 วิ ให้ตัวเองและพวกพ้อง'},
 'phoenix.2.s3':{cc:{sil:1},d:'วงล้อมฟ้าลงจุดที่เลือก คนในวงช้าลงและใบ้สกิล 1 วิ'},
 'wind.0.s1':{cc:{kd:1.2},d:'กวาดลมทะลุทั้งแถว ทุกคนที่โดนล้ม 1.2 วิ'},
 'wind.0.s3':{rockBreak:true,cc:{kup:.9},d:'วายุถล่มเขาลงจุดที่เลือก คนในวงลอยหมู่ 0.9 วิ ทุบหินแตกได้'},
 'wind.1.s1':{aim:'lock',stun:.8,d:'ล็อคเป้าเดี่ยว หมัดลมซ้อนใส่คนเดียว สตัน 0.8 วิ'},
 'wind.1.s2':{amt:.35,dur:3.5,cd:12,d:'ซวนเซหลบลม เร่งความเร็ว +35% นาน 3.5 วิ'},
 'wind.1.s3':{t:'slam',aim:'area',rng:300,r:125,delay:.4,dmg:18,stun:.4,fx:'wind',cc:{vac:true},d:'วายุหมุนรวบดูดทุกคนในวงเข้าจุดกลาง (Vacuum)'},
 'wind.2.s2':{n:'เกราะลมหมู่',kind:'barrierAoe',r:150,amt:.20,dur:4.5,cd:18,also:{kind:'dr',amt:.3,dur:5},d:'เกราะลมหมู่ โล่ 20% ให้ตัวเองและพวกพ้อง และลดความเสียหาย 30% นาน 5 วิ'},
 'wind.2.s3':{cc:{vac:true,kup:.9},d:'วายุพันทวน รวบดูดคนในวงเข้ากลางแล้วงัดลอย 0.9 วิ'},
 'venom.0.s1':{cc:{pois:true},d:'เข็มพิษ 5 ดอก พิษซ้อนได้ 3 ชั้น ยิ่งซ้อนยิ่งแรง'},
 'venom.0.s2':{cc:{ah:[.5,4]},d:'หมอกพิษลงจุดที่เลือก ช้าลง ติดพิษ และลดการฟื้นฟู 50% นาน 4 วิ'},
 'venom.0.s3':{stun:.5,cc:{qiCut:20},d:'เข็มสลายปราณพุ่งไกล สตัน 0.5 วิ และตัดลมปราณ 20'},
 'venom.1.s1':{aim:'lock',dot:[5,3],cc:{pois:true},d:'ล็อคเป้าเดี่ยว งูเขียวฉกคนเดียวฝังพิษซ้อนชั้น'},
 'venom.1.s3':{aim:'lock',cc:{root:1.2,pull:true},d:'ล็อคเป้าเดี่ยว งูพันรัดดึงคนเดียวเข้าหาตัวแล้วตรึงขา 1.2 วิ'},
 'venom.2.s1':{cc:{pois:true},d:'ฝ่ามือพิษดูดเลือดและฝังพิษซ้อนชั้น'},
 'venom.2.s2':{kind:'heal1',heal:.28,cd:14,d:'กลืนพิษเป็นยา ฟื้นพลังชีวิต 28% ทันทีและล้างพิษหรือความช้า 1 อย่าง'},
 'venom.2.s3':{cc:{kd:1.2,burst:true},d:'ฝ่ามือมรกตระเบิดพิษตามจำนวนชั้นที่ติด (ชั้นละ +30%) แล้วล้ม 1.2 วิ'}};
const sc=f=>SCH[f.sc]||SCH.cloud;
const setOf=f=>(f.lfSet&&typeof LFS!=='undefined'&&LFS[f.lfSet])||(f.lg&&LGS[f.lg])||sc(f).sets[f.set|0]||sc(f).sets[0];
const vfxOf=f=>setOf(f).vfx||{rgb:sc(f).rgb,c:sc(f).c,st:'cloud_arc',pt:'#fff'};
/* [Claude 8.6] setOpen/pw/rngOf/aoeOf const→let so 06s can wrap them */let setOpen=(f,i)=>!!f.devAll||f.L>=SETUNLOCK[i];
/* [Claude 9.0] skOf reads set.sk90 when !ST_LEGACY; legend sets bring their own feint; canPay: the rage key is isUlt90 */
const skOf=(f,k)=>{if(k==='atk')return WEP[f.wep];if(k==='dash')return sc(f).dash;const sk=sk90Of(setOf(f));if(k==='feint')return (!leg90()&&sk&&sk.feint)||sc(f).feint;return sk?sk[k]:undefined};
const canPay=(f,k)=>{if(isUlt90(f,k))return f.rage>=f.mRage;const S=skOf(f,k);return !!S&&f.qi>=(S.cost||0)};
/* [Claude 9.0] phase 3: 5-slot sets 1/2/3/Q/R. Gemini's sets live in set.sk90 (set.sk stays for ST_LEGACY and the old patchers P25/SK69/BALANCE86).
   s3 is now a Qi skill, the rage finisher is the new key 'ult' (R). Sets with no sk90 (Luofeng LFS) keep s3 as their rage skill. */
const SLOTS90=['atk','s1','s2','s3','ult','dash'];/* dash row = the qinggong card */
function slots90(){return leg90()?SLOTS:SLOTS90}
function sk90Of(st){return st?((!leg90()&&st.sk90)||st.sk):null}
function ultK90(f){if(leg90()||!f)return 's3';const st=setOf(f);return st&&st.sk90&&st.sk90.ult?'ult':'s3'}
function isUlt90(f,k){return k==='ult'||(k==='s3'&&ultK90(f)==='s3')}
function sl90(){return leg90()?{atk:1,dash:1,s1:1,s2:1,s3:0,feint:1}:{atk:1,dash:1,s1:1,s2:1,s3:1,ult:0,feint:1}}
function cdb90(){return leg90()?[{s1:0,s2:0,s3:0},{s1:0,s2:0,s3:0},{s1:0,s2:0,s3:0}]:[{s1:0,s2:0,s3:0,ult:0},{s1:0,s2:0,s3:0,ult:0},{s1:0,s2:0,s3:0,ult:0}]}
function setK90(){return leg90()?['s1','s2','s3']:['s1','s2','s3','ult']}

const tier=L=>Math.min(5,Math.floor((L-1)/2));
let realmName=(L,f)=>sc(f||{}).realm[tier(L)];/* [Claude 8.3] let, not const: 06n wraps it */
const MAXL=15,need=L=>70+L*45;
/* [Claude 8.3] let, not const: 06n wraps it */ let cdOf=(f,k)=>skOf(f,k).cd*(1-.07*((f.sl[k]||1)-1))*(k==='feint'&&ngOf(f)==='yin'?.85:1);
let pw=(f,k)=>(1+.2*(Math.max(1,f.sl[k])-1))*f.dm*(k==='atk'?(f.gWa||1):(f.gSk||1))*(typeof dtMul6==='function'?dtMul6(f,k):1);
let rngOf=(f,k)=>{const S=skOf(f,k);return S.aim==='dir'?S.rng+f.sl[k]*12:S.rng||220};
let aoeOf=(f,k)=>{const S=skOf(f,k);return (S.r||40)+Math.max(1,f.sl[k])*6};
const WEP={sword:{rng:62,dmg:1,spd:1,n:'กระบี่',d:'ฟันกระบี่ต่อเนื่อง 3 จังหวะ จังหวะสุดท้ายแรงและผลัก ระบบเล็งคนที่ใกล้ที่สุดให้'},sabre:{rng:58,dmg:1.2,spd:.86,n:'ดาบหนัก',d:'ฟันหนัก 3 จังหวะ ช้ากว่าแต่แรงกว่า จังหวะสุดท้ายผลักกระเด็น'},spear:{rng:82,dmg:.95,spd:.88,n:'ทวน',d:'แทงทวน 3 จังหวะ ระยะยาวที่สุด'},dagger:{rng:50,dmg:.82,spd:1.38,n:'ดาบสั้นคู่',d:'แทงเร็ว 3 จังหวะ ระยะสั้นแต่ถี่'},
 fist:{rng:48,dmg:.8,spd:1.45,n:'หมัดและฝ่ามือ',d:'ชกและผลักฝ่ามือรัว 3 จังหวะ ระยะสั้นที่สุดแต่เร็ว'},staff:{rng:76,dmg:1.05,spd:.94,n:'กระบอง',d:'ฟาดกระบอง 3 จังหวะ ระยะยาว จังหวะสุดท้ายผลักแรง'},fan:{rng:60,dmg:.9,spd:1.15,n:'พัดเหล็ก',d:'ตวัดพัดเหล็ก 3 จังหวะ เร็วปานกลาง'},claw:{rng:48,dmg:.86,spd:1.42,n:'กรงเล็บ',d:'ตะปบรัว 3 จังหวะ ระยะสั้นแต่ถี่'}};
const CHAL=['มาประลองกันเถิด!','ฝีมือเจ้าดูท่าจะไม่เลว','รับกระบี่ข้าไปซะ!','อย่าคิดหนี!','ข้าจะทดสอบเจ้า','ทางนี้ข้าจองไว้แล้ว'];
const TAUNT=['กลับไปฝึกอีกสิบปีเถิด','ยุทธภพไม่เมตตาใคร','อ่อนหัด!','ฝีมือแค่นี้เองรึ'];
const FLEE=['วันนี้ข้ายอมก่อน!','ไว้พบกันใหม่!','ข้าจะกลับมา!'];
const BOTS=[['หลิวเฟิง',0],['ม่อชิง',1],['เสวี่ยอิง',0],['หานเทียน',0],['ไป๋หลาน',1],['เยี่ยนอู๋',1],['ฉินซวง',0],['ถังจิ่ว',0]];

let fid=0;
/* ---------- phase 2.2 neigong (3 elements) ---------- */
const NG={yang:{n:'หยาง',ch:'阳',c:'#ff9e55',d:'พลังชีวิต +12% พลังโจมตี +10% โดนตีหรือปัดป้องสำเร็จครบ 4 ครั้ง ปล่อยคลื่นปราณหยางรอบตัว (ทุก 6 วิ)'},
 yin:{n:'หยิน',ch:'阴',c:'#c7a8ff',d:'เคลื่อนที่เร็วขึ้น 8% โอกาสคริติคอล +8% ท่าหลอกคูลดาวน์ลด 15% พิษและความช้าที่ใส่ศัตรูนานขึ้น 0.5 วิ'},
 taiji:{n:'ไท่เก๊ก',ch:'太',c:'#7fe0c0',d:'ฟื้นลมปราณและพลังปัดป้องเร็วขึ้น 25% ปัดป้องสำเร็จเสียพลังป้องกันน้อยลง 25% และได้โทสะเพิ่ม'}};
const NGDEF={iron:'yang',fire:'yang',moon:'yin',venom:'yin',phoenix:'yin',cloud:'taiji',jade:'taiji',wind:'taiji'};
const NGBEAT={yang:'yin',yin:'taiji',taiji:'yang'},NGUNLOCK=4;
const ngOf=f=>(f&&(f.ng||NGDEF[f.sc]))||'taiji';
const ngX=f=>ngOf(f)==='yin'?.5:0;

const fighters=[],projs=[],slams=[],parts=[],texts=[],fxs=[],ghosts=[],herbs=[],drops=[];
const PRGB={fire:['255,230,180','255,120,50','220,60,20'],pink:['255,235,245','255,130,190','200,60,140'],venom:['235,255,210','140,220,80','60,140,40'],wind:['255,250,220','240,215,120','180,150,60'],moon:['245,235,255','180,150,255','110,80,220'],gold:['255,250,220','255,210,110','220,150,40'],sky:['235,255,255','150,230,255','80,170,255']};
const LOOK={
cloud:{robe:'#f6f9f8',sh:'#d6e7ea',trim:'#3fb5ad',sash:'#62d1c5',hair:'#3d4b6e',hair2:'#2c3754',eye:'#2fb7d1',boot:'#4f5d7a'},
iron:{robe:'#d3a679',sh:'#b48760',trim:'#e09a45',sash:'#efb565',hair:'#6e4b35',hair2:'#553826',eye:'#d77d2a',boot:'#6b4a36'},
moon:{robe:'#7a68ad',sh:'#5f4f8e',trim:'#c3aef2',sash:'#d2c2f8',hair:'#3d3259',hair2:'#2b2342',eye:'#a68af2',boot:'#3d3259'},
jade:{robe:'#e6f6ef',sh:'#c5e7da',trim:'#46b39a',sash:'#62caaf',hair:'#2f5c57',hair2:'#224541',eye:'#35bb98',boot:'#3f6f66'},
fire:{robe:'#ef7d62',sh:'#cf6048',trim:'#ffc66e',sash:'#ffb75c',hair:'#d9512d',hair2:'#b33d1f',eye:'#ff7a3a',boot:'#7a3426'},
phoenix:{robe:'#ec7aa2',sh:'#cd5f86',trim:'#ffd67c',sash:'#ffc6dc',hair:'#8e3152',hair2:'#6e223e',eye:'#ff5f9e',boot:'#7a2a46'},
wind:{robe:'#a6c274',sh:'#87a359',trim:'#ecd770',sash:'#e6cc60',hair:'#7d5c3c',hair2:'#60452b',eye:'#c4a32f',boot:'#5f4a33'},
venom:{robe:'#5aa679',sh:'#43885f',trim:'#aee381',sash:'#bdec8c',hair:'#26493b',hair2:'#18352a',eye:'#79d455',boot:'#24493a'}};
const lgDay=()=>Math.floor((gt+TOD.t0)/TOD.cyc);
// the 12 sheets from 03 ภาพและเสียง (shipped copies at 1024 px), cells in the order [0,0] [1,0] [0,1] [1,1]
const CKS54=[
 {f:'lf_forms_ck',m:'green',g:['lf_human','lf_assassin','lf_beast','lf_sea']},
 {f:'lf_ship_ck',m:'green',one:'lf_ship'},
 {f:'env_buildings_ck',m:'green',g:['sect_hall','town_house','market_stall','paifang_portal']},
 {f:'env_nature_ckm',m:'magenta',g:['tree_leafy','tree_pine','bamboo_cluster','rock_moss']},
 {f:'env_props_ck',m:'green',g:['tree_peach','pavilion','stone_well','scripture_altar']},
 {f:'char_legends_ck',m:'green',g:['lg_orthodox','lg_evil','lg_supreme','sect_elder']},
 {f:'boss_world_pack1_ck',m:'green',g:['boss_golem','boss_demon','boss_dragon','boss_sovereign']},
 {f:'boss_world_b_ck',m:'green',g:['boss_golem_b','boss_demon_b','boss_dragon_b','boss_sovereign_b']},
 {f:'chars_sects_1_ck',m:'green',g:['ch_fire_fist','ch_cloud_sword','ch_monk_staff','ch_venom_ninja']},
 {f:'char_sect_pack1_ck',m:'green',g:['ch_crimson_sabers','ch_violet_daggers','ch_whitegold_staff','ch_ink_broadsword']},
 {f:'char_sects_b_ck',m:'green',g:['ch_blue_sword','ch_bronze_fist','ch_jade_flute','ch_teal_spear']},
 {f:'char_sects_c_ck',m:'green',g:['ch_crimson_sabers_c','ch_violet_daggers_c','ch_whitegold_staff_c','ch_ink_broadsword_c']}];

// ---- characters: which painted sprite stands for whom (school sprites by gender where a sheet has one)
const SCSPR54={cloud:{m:'ch_cloud_sword',f:'ch_blue_sword'},iron:{m:'ch_ink_broadsword',f:'ch_ink_broadsword_c'},moon:{m:'ch_violet_daggers',f:'ch_violet_daggers_c'},
 jade:{m:'ch_teal_spear',f:'ch_jade_flute'},fire:{m:'ch_fire_fist',f:'ch_bronze_fist'},phoenix:{m:'ch_crimson_sabers',f:'ch_crimson_sabers_c'},
 wind:{m:'ch_monk_staff',f:'ch_whitegold_staff'},venom:{m:'ch_venom_ninja',f:'ch_venom_ninja'}};

// ---- 6.5 (spec 6.13 / 7.2): wuxia damage type and the stat each skill scales with
// dmgType: 'external' (ภายนอก, weapon force, cut by external defence) | 'internal' (ภายใน, qi, cut by internal defence) | 'hybrid' (both)
// scaleStat: the external stat used ('str' or 'agi'); internal always uses 'nei'. One entry per school set [type, stat], in set order 0..2.
const DT6N={external:'ภายนอก',internal:'ภายใน',hybrid:'ผสมผสาน'},DT6ST={str:'พละกำลัง',agi:'ความคล่องตัว',nei:'กำลังภายใน',con:'ร่างกาย',spi:'จิตวิญญาณ'};
const DT6S={cloud:[['internal','nei'],['external','str'],['internal','nei']],iron:[['external','str'],['external','str'],['external','str']],
 moon:[['external','agi'],['external','agi'],['external','agi']],jade:[['external','agi'],['internal','nei'],['internal','nei']],
 fire:[['external','str'],['internal','nei'],['external','agi']],phoenix:[['internal','nei'],['internal','nei'],['internal','nei']],
 wind:[['external','str'],['external','agi'],['external','agi']],venom:[['internal','nei'],['hybrid','agi'],['internal','nei']]};
// the school's main external stat (basic attack, feint, a dash that hits)
const DT6X={cloud:'str',iron:'str',moon:'agi',jade:'agi',fire:'str',phoenix:'agi',wind:'agi',venom:'agi'};
const DT6LG={orthodox:'agi',evil:'str',supreme:'agi'},DT6LF={human:'str',assassin:'agi',beast:'str',sea:'str',mount:'str'};
function dtTag6(S,t,st){if(S&&typeof S==='object'&&!S.dmgType){S.dmgType=t;S.scaleStat=t==='internal'?'nei':st}}
function dtTagAll6(){
 for(const k in SCH){const X=SCH[k],x=DT6X[k]||'str';dtTag6(X.feint,'external',x);dtTag6(X.dash,'external',x);
  (X.sets||[]).forEach((set,i)=>{const d=(DT6S[k]||[])[i]||['external',x];for(const sl in set.sk)dtTag6(set.sk[sl],d[0],d[1])})}
 if(typeof LGS!=='undefined')for(const k in LGS)for(const sl in LGS[k].sk)dtTag6(LGS[k].sk[sl],'hybrid',DT6LG[k]||'str');
 if(typeof LFS!=='undefined')for(const k in LFS)for(const sl in LFS[k].sk)dtTag6(LFS[k].sk[sl],'hybrid',DT6LF[k]||'str')}
dtTagAll6();
/* [Claude 9.0] phase 3: copy Gemini's 24 school sets into set.sk90. scaleStat of a buff is kept as bStat (dtTag6 rewrites scaleStat for damage). */
function mkSk90(src,dt,st){const o={};for(const k in src){const S=Object.assign({},src[k]);if(S.cc)S.cc=Object.assign({},S.cc);if(S.also)S.also=Object.assign({},S.also);
 if(S.scaleStat)S.bStat=S.scaleStat;if(!S.dmgType)delete S.scaleStat;dtTag6(S,dt,st);S.v90=true;if(k==='ult'&&!S.unlock)S.unlock=3;o[k]=S}return o}
(function(){const D=V90_DESIGN.SCHOOL_SETS_24;for(const k in D){if(!SCH[k])continue;D[k].forEach((G,i)=>{const st=SCH[k].sets[i];if(st)st.sk90=mkSk90(G.sk,G.dmgType||'external',G.scaleStat||'str')})}})();

/* [Claude 7.1] wuxia-style equipment sets: 4 sets, 8 slots (6 armour + main + off), tiers T1-T5 (= item rarity r 0..4).
   Set pieces are ordinary gear items with an extra field set:'obsidian'|'moonlight'|'azurejade'|'taiji'.
   Bonuses: 2/4/6 armour pieces, both weapons 2/2, full set 8/8. A bonus is scaled by the LOWEST tier among the pieces it counts.
   Icons: eq_set_icons_obs_moon_ck (top obsidian, bottom moonlight), eq_set_icons_jade_taiji_ck (top azurejade, bottom taiji), 6 cols hat body arm leg boot neck.
   Weapons on 2B: eq_set_wep_<set>_ck 3x3 (sword sabre spear / staff dagger fan / fist claw needle). Worn parts: eq_set_rig_<set>_ck (06g). */
var EQ71D={
 order:['obsidian','moonlight','azurejade','taiji'],
 armor:['hat','body','arm','leg','boot','neck'],
 sn:{hat:'หมวก',body:'เสื้อ',arm:'ปลอกแขน',leg:'กางเกง',boot:'รองเท้า',neck:'สร้อย',main:'อาวุธหลัก',off:'อาวุธรอง'},
 sets:{
  obsidian:{n:'ภูผาออบซิเดียน',line:'heavy',c:'#8f7fc8',d:'เกราะหนักสายตั้งรับ พลังชีวิตและการปัดป้อง'},
  moonlight:{n:'เงาจันทรา',line:'light',c:'#a9c4f0',d:'ชุดเบาสายลอบสังหาร คริติคอลและความเร็ว'},
  azurejade:{n:'เมฆาหยกสวรรค์',line:'scholar',c:'#4fc7ad',d:'ชุดบัณฑิตสายวิชา ลมปราณและพลังวิชา'},
  taiji:{n:'ไท่เก๊กหมึกหยก',line:'light',c:'#d9cfb2',d:'ชุดสมดุลหยินหยาง รับและรุกเท่ากัน'}},
 icon:{obsidian:['eq_set_icons_obs_moon_ck',0],moonlight:['eq_set_icons_obs_moon_ck',1],azurejade:['eq_set_icons_jade_taiji_ck',0],taiji:['eq_set_icons_jade_taiji_ck',1]},
 iconCol:{hat:0,body:1,arm:2,leg:3,boot:4,neck:5},
 wepCell:{sword:0,sabre:1,spear:2,staff:3,dagger:4,fan:5,fist:6,claw:7,needle:8},
 tierMul:[1,1.4,1.9,2.5,3.2],
 bonus:{
  obsidian:{2:{def:2},4:{hpP:4},6:{def:2,con:3},w:{atk:2},full:{hpP:4,parry:6}},
  moonlight:{2:{crit:1.5},4:{critD:6},6:{spd:2,agi:3},w:{atk:2},full:{crit:2,critD:6}},
  azurejade:{2:{qiR:4},4:{skill:3},6:{nei:3,spi:3},w:{skill:2},full:{skill:3,qiR:6}},
  taiji:{2:{parry:5},4:{def:1.5,atk:1.5},6:{str:2,nei:2,con:2},w:{atk:1.5,skill:1.5},full:{parry:8,def:2}}},
 /* drop tier ranges [lo,hi] and chance by source */
 drop:{dg_jade:[0,1,.8],dg_fire:[1,2,.8],dg_venom:[2,3,.8],wb:[3,3,.8],lf:[4,4,1],legend:[4,4,.5],master:[3,4,.5],dgMob:[0,1,.06]},
 key:'yuttapop-eq71-v1'
};

/* [Claude 7.2] legends' secrets stay hidden until the game opens them on purpose.
   LEGEND_SECRETS_OPEN=false: the skills page shows no legend box or legend names, the world map has no star pins or legend lines,
   the codex hides the legend row and leaves it out of the player's %. LGS, LGN, P.legendRep and the Dev legend buttons stay.
   Dev mode and ST_LEGACY (old test suites) still show everything, so testers and the old suites see the 3.3 behaviour. */
var LEGEND_SECRETS_OPEN=false;
function lgHidden72(){if(LEGEND_SECRETS_OPEN)return false;if(typeof ST_LEGACY!=='undefined'&&ST_LEGACY)return false;try{if(typeof devOn==='function'&&devOn())return false}catch(e){}return true}

/* ==== [Claude 8.7] U86K — shared helpers of the v8.6 systems (were the first lines inside 08f up to v8.6.16) ====
 * Every block moved out of 08f takes these from K (= U86K). K.ON86 is the UI86.setOn switch.
 * K.lazy(name) calls K[name] at call time (a function that lives in another module's block);
 * K.export({...}) is how a block shares its functions. */
var U86K = (function () {
 'use strict';
 var K = { ON86: true };
 var G = (typeof globalThis !== 'undefined') ? globalThis : (typeof window !== 'undefined' ? window : this);
 function isLegacy() { return typeof ST_LEGACY !== 'undefined' && !!ST_LEGACY; }
 function isOn() { return K.ON86 && !isLegacy(); }
 function hasDom() { return typeof document !== 'undefined' && !!document && typeof document.createElement === 'function'; }
 function byId(id) { return hasDom() && document.getElementById ? document.getElementById(id) : null; }
 function silverNow() { return (typeof S6 === 'object' && S6) ? (S6.silver | 0) : 0; }
 function honorNow() { return (typeof S6 === 'object' && S6) ? (S6.honor | 0) : 0; }
 function fragNow() { return (typeof W3 === 'object' && W3) ? (W3.frag | 0) : 0; }
 function paySilver86(n) {
 if (typeof S6 !== 'object' || !S6 || (S6.silver | 0) < n) return false;
 S6.silver -= n;
 try { if (typeof s6Save === 'function') s6Save(); } catch (e) {}
 return true;
 }
 function payHonor86(n) {
 if (typeof S6 !== 'object' || !S6 || (S6.honor | 0) < n) return false;
 S6.honor -= n;
 try { if (typeof s6Save === 'function') s6Save(); } catch (e) {}
 return true;
 }
 function payFrag86(n) {
 if (typeof W3 !== 'object' || !W3 || (W3.frag | 0) < n) return false;
 W3.frag -= n;
 try { if (typeof wSave === 'function') wSave(); } catch (e) {}
 return true;
 }
 function zn(id) { return (typeof ZONES === 'object' && ZONES && ZONES[id]) ? ZONES[id].n : id; }
 function mmss(t) { t = Math.max(0, Math.ceil(t || 0)); return Math.floor(t / 60) + ':' + ('0' + (t % 60)).slice(-2); }
 function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
 function escHtml(s) { return String(s == null ? '' : s).replace(/[&<>\x22]/g, function (c) { return c === '&' ? '&amp;' : c === '<' ? '&lt;' : c === '>' ? '&gt;' : '&quot;'; }); }
 function isWarNow() { return !!(typeof WAR84 === 'object' && WAR84 && WAR84.isActive && WAR84.isActive()); }
 var lazyFns = {};
 K.lazy = function (n) {
 return lazyFns[n] || (lazyFns[n] = function () { return K[n].apply(this, arguments); });
 };
 K.export = function (o) { for (var k in o) K[k] = o[k]; };
 K.export({ G: G, isLegacy: isLegacy, isOn: isOn, hasDom: hasDom, byId: byId, silverNow: silverNow, honorNow: honorNow, fragNow: fragNow,
 paySilver86: paySilver86, payHonor86: payHonor86, payFrag86: payFrag86, zn: zn, mmss: mmss, el: el, escHtml: escHtml, isWarNow: isWarNow });
 return K;
})();
if (typeof window !== 'undefined') window.U86K = U86K;
/* ==== [Claude 8.7] end U86K ==== */

/* ==== [Claude 8.7] BEGIN 08f-merge (code that lived in 08f up to v8.6.16; installed by 08f in the old order) ==== */
/* [B23] WEP.needle ค่าเริ่มต้น · was 08f lines 191–195 */
function m87_needleDefault(K) {
 'use strict';
 return function () {
 /* ============================================================================
 * SECTION 0 — FULL 36-FILE AUDITED BUGFIXES (B1–B24)
 * ============================================================================ */

 /* [B23] Defensive `WEP.needle` entry so 08d/04 can never throw if f.wep === 'needle' */
 try {
 if (typeof WEP === 'object' && WEP && !WEP.needle) {
 WEP.needle = { rng: 210, dmg: 0.80, spd: 1.20, n: 'เข็มลับ', d: 'ซัดเข็มลับระยะไกล 3 จังหวะ' };
 }
 } catch (e) {}
 };
}

/* [F4] BALANCE86 ตัวเลขสมดุล · was 08f lines 851–999 */
function m87_balanceData(K) {
 'use strict';
 return function () {
 K.BALANCE86 = {
 /* 1) Deliberate walking speeds (~28% slower than 174-208 so walking feels grounded & mounts matter) */
 walkSpeed: /* [Claude 9.0] from V90_DESIGN.SECT_BASE (8.6 had iron 124, jade 133, wind 136, cloud 138, fire 141, phoenix 144, venom 144, moon 150) */
 (function(){var o={};for(var k in V90_DESIGN.SECT_BASE)o[k]=V90_DESIGN.SECT_BASE[k].speed;return o})(),
 /* 2) Mount speed bonuses boosted so riding feels meaningfully fast (~185-230 px/s) */
 mountSpd: {
 brown: 0.48, black: 0.55, white: 0.60, sword: 0.68
 },
 /* 3) Qinggong sprint & combat tempo multipliers */
 qgSpd: 1.36,
 dashSp: 520,
 leapAirD: 0.56,
 spinDur: 0.68,

 /* 4) Weapon basic-attack speed & damage differentiation (0.30s fastest -> 0.72s slowest = 2.4x spread!) */
 weapons: {
 dagger: { cd: 0.30, dmg: 0.82 },
 claw: { cd: 0.33, dmg: 0.86 },
 fist: { cd: 0.36, dmg: 0.90 },
 palm: { cd: 0.36, dmg: 0.90 },
 sword: { cd: 0.44, dmg: 1.08 },
 needle: { cd: 0.46, dmg: 0.86, projSpd: 540 },
 fan: { cd: 0.49, dmg: 1.04 },
 spear: { cd: 0.55, dmg: 1.24 },
 staff: { cd: 0.62, dmg: 1.42 },
 sabre: { cd: 0.72, dmg: 1.68 }
 },
 /* Legend & Luo Feng forms tuned gently to match tempo */
 legendWep: {
 orthodox: { cd: 0.42, dmg: 1.12 },
 evil: { cd: 0.37, dmg: 1.04 },
 supreme: { cd: 0.39, dmg: 1.16 }
 },

 /* 5) School Dash & Feint balance */
 dash: {
 cloud: { cd: 4.0, rng: 145 },
 iron: { cd: 5.2, rng: 135 },
 moon: { cd: 4.6, rng: 165 },
 jade: { cd: 4.4, rng: 145 },
 fire: { cd: 4.6, rng: 145 },
 phoenix: { cd: 4.2, rng: 160 },
 wind: { cd: 4.2, rng: 145 },
 venom: { cd: 4.4, rng: 145 }
 },
 feint: {
 cloud: { cd: 4.8, rng: 145 },
 iron: { cd: 5.0, rng: 84 },
 moon: { cd: 5.2, rng: 260, spd: 680 },
 jade: { cd: 5.0, rng: 135 },
 fire: { cd: 4.8, rng: 88 },
 phoenix: { cd: 5.2, rng: 250, spd: 580 },
 wind: { cd: 5.0, rng: 112 },
 venom: { cd: 4.8, rng: 155 }
 },

 /* 6) All 8 Schools × 3 Sets × 3 Skills: Cooldowns, Projectile Speeds (fast/mid/slow), Ranges (close/mid/long), Lock-On vs Free-Aim */
 skills: {
 /* เมฆาคราม (Cloud) */
 'cloud.0.s1': { aim: 'line', rng: 400, spd: 500, cd: 5.5, dmg: 23 }, // คลื่นกระบี่: ไกล เร็วปานกลาง ไม่ล็อคเป้า
 'cloud.0.s2': { aim: 'line', rng: 320, spd: 560, cd: 7.5, dmg: 14 }, // กระบี่สามสาย: กลาง พัด3สาย ไม่ล็อคเป้า
 'cloud.0.s3': { aim: 'area', rng: 310, delay: 0.68, cd: 16.0, dmg: 44 }, // กระบี่ร่วงนภา: ลงพื้น มีจังหวะหลบ
 'cloud.1.s1': { aim: 'self', r: 86, cd: 9.5, dmg: 9 }, // พายุกระบี่: หมุนรอบตัว
 'cloud.1.s2': { aim: 'lock', rng: 210, cd: 8.0, dmg: 30 }, // กระบี่ทะลวงเมฆ: ล็อคเป้าเดี่ยวพุ่งฟัน
 'cloud.1.s3': { aim: 'self', cd: 17.0 }, // เกราะเมฆา: โล่ 30%
 'cloud.2.s1': { aim: 'line', rng: 215, spd: 620, cd: 6.0, dmg: 18 }, // ฝ่ามือผลักลม: ใกล้ ออกไว ไม่ล็อคเป้า
 'cloud.2.s2': { aim: 'area', rng: 250, delay: 0.45, cd: 9.5, dmg: 15 }, // ฝ่ามือดูดเมฆ: ลงพื้นรวบดูด
 'cloud.2.s3': { aim: 'area', rng: 280, delay: 0.65, cd: 16.0, dmg: 42 }, // ฝ่ามือพสุธา: ลงพื้นงัดลอย

 /* ภูผาเหล็ก (Iron) */
 'iron.0.s1': { aim: 'line', rng: 270, spd: 470, cd: 6.2, dmg: 30 }, // ดาบผ่าแผ่นดิน: คลื่นดินช้าแต่แรง ไม่ล็อคเป้า
 'iron.0.s2': { aim: 'self', r: 84, cd: 14.0, dmg: 11 }, // ดาบกวาดหิน: กวาดล้ม + ลดดาเมจ
 'iron.0.s3': { aim: 'area', rng: 250, cd: 16.0, dmg: 46 }, // ภูผาถล่มฟ้า: กระโจนลงพื้นงัดลอย
 'iron.1.s1': { aim: 'line', rng: 195, spd: 540, cd: 6.2, dmg: 22 }, // กระบองกวาดพสุธา: ใกล้ กว้าง ผลักล้ม
 'iron.1.s2': { aim: 'self', cd: 24.0 }, // ระฆังทองคุ้มกาย
 'iron.1.s3': { aim: 'area', rng: 215, delay: 0.52, cd: 16.5, dmg: 34 }, // ปักกระบองสะเทือนเขา: สตันหมู่
 'iron.2.s1': { aim: 'lock', rng: 175, spd: 760, cd: 6.0, dmg: 33 }, // หมัดทะลวงหิน: ล็อคเป้าใกล้ พุ่งเร็วมาก
 'iron.2.s2': { aim: 'self', cd: 16.0 }, // โทสะภูผา
 'iron.2.s3': { aim: 'area', rng: 225, cd: 15.5, dmg: 52 }, // หมัดถล่มภูผา: วงเล็กแต่แรงจัด

 /* เงาจันทรา (Moon) */
 'moon.0.s1': { aim: 'line', rng: 350, spd: 700, cd: 5.8, dmg: 12 }, // เข็มเงาสามดอก: ไกล เร็วมาก ไม่ล็อคเป้า
 'moon.0.s2': { aim: 'self', cd: 14.5 }, // ม่านเงาจันทร์
 'moon.0.s3': { aim: 'lock', rng: 265, cd: 15.5, dmg: 45 }, // จันทราประหาร: ล็อคเป้าเดี่ยวปิดชีพ
 'moon.1.s1': { aim: 'lock', rng: 175, cd: 6.2, dmg: 25 }, // เล็บเงาตะปบ: ล็อคเป้าล้ม
 'moon.1.s2': { aim: 'lock', rng: 220, spd: 640, cd: 8.5, dmg: 21 }, // เล็บดูดชีวา: ปรับเป็นล็อคเป้าเดี่ยวดูดเลือดชัวร์
 'moon.1.s3': { aim: 'self', r: 80, cd: 13.5, dmg: 12 }, // จันทร์เสี้ยวพันเงา
 'moon.2.s1': { aim: 'line', rng: 340, spd: 720, cd: 7.0, dmg: 9 }, // ฝนเข็มจันทร์: ไกล เร็ว 5 เล่ม ไม่ล็อคเป้า
 'moon.2.s2': { aim: 'self', cd: 13.5 }, // ก้าวเงาเร่ง
 'moon.2.s3': { aim: 'area', rng: 310, delay: 0.55, cd: 16.0, dmg: 27 }, // ตาข่ายเงาจันทร์: ลงพื้นตรึงขา

 /* ธาราหยก (Jade) */
 'jade.0.s1': { aim: 'line', rng: 450, spd: 340, cd: 6.2, dmg: 23 }, // มังกรวารี: ไกลมาก ช้าแต่กว้างทะลุ ไม่ล็อคเป้า
 'jade.0.s2': { aim: 'self', r: 96, cd: 14.5, dmg: 8 }, // ทวนหมุนกระแสน้ำ + ฮีลล้างพิษ
 'jade.0.s3': { aim: 'area', rng: 290, delay: 0.85, cd: 17.5, dmg: 34 }, // ทะเลสาบเยือกแข็ง: ลงพื้นช้า แช่แข็งนาน
 'jade.1.s1': { aim: 'line', rng: 285, spd: 400, cd: 6.2, dmg: 18 }, // พัดคลื่นซัด: คลื่นน้ำช้าแต่กว้างผลักล้ม
 'jade.1.s2': { aim: 'self', cd: 17.0 }, // วังวนชุ่มชีวา
 'jade.1.s3': { aim: 'lock', rng: 340, spd: 460, cd: 13.5, dmg: 19 }, // สายน้ำพันธนาการ: ล็อคเป้าดึง+ตรึงขา
 'jade.2.s1': { aim: 'line', rng: 310, spd: 450, cd: 6.0, dmg: 19 }, // ฝ่ามือเกล็ดน้ำแข็ง: กลาง ช้าหน่อยแต่แช่ช้าหนัก
 'jade.2.s2': { aim: 'self', cd: 18.5 }, // ม่านหมอกหยก
 'jade.2.s3': { aim: 'area', rng: 255, delay: 1.05, cd: 18.0, dmg: 26 }, // ธารน้ำแข็งพันวง: วงใหญ่สุด หน่วงนาน

 /* เพลิงพยัคฆ์ (Fire) */
 'fire.0.s1': { aim: 'line', rng: 285, spd: 550, cd: 6.0, dmg: 23 }, // หมัดเพลิงพุ่ง: กลาง เร็วปานกลาง เผา+ลดฮีล
 'fire.0.s2': { aim: 'self', cd: 16.0 }, // โทสะพยัคฆ์
 'fire.0.s3': { aim: 'area', rng: 265, cd: 15.0, dmg: 45 }, // พยัคฆ์ตะครุบ: กระโจนงัดลอย
 'fire.1.s1': { aim: 'line', rng: 350, spd: 510, cd: 6.2, dmg: 24 }, // ดาบไฟจันทร์เสี้ยว: ไกล ปานกลาง ทะลุ ไม่ล็อคเป้า
 'fire.1.s2': { aim: 'self', r: 88, cd: 10.5, dmg: 10 }, // วงเพลิงหมุน
 'fire.1.s3': { aim: 'area', rng: 290, delay: 0.70, cd: 16.5, dmg: 46 }, // อัสนีเพลิง: ลงพื้นล้ม+เผา
 'fire.2.s1': { aim: 'lock', rng: 180, cd: 6.2, dmg: 28 }, // ตะปบเพลิง: ล็อคเป้างัดลอยประชิด
 'fire.2.s2': { aim: 'line', rng: 215, spd: 640, cd: 8.2, dmg: 23 }, // เลือดพยัคฆ์: ใกล้ เร็ว ดูดเลือด
 'fire.2.s3': { aim: 'self', r: 78, cd: 13.5, dmg: 13 }, // พยัคฆ์ร้อยกรงเล็บ

 /* หงส์ชาด (Phoenix) */
 'phoenix.0.s1': { aim: 'line', rng: 380, spd: 540, cd: 5.5, dmg: 21 }, // พัดบินคมลม: ไกล ปานกลาง ทะลุ
 'phoenix.0.s2': { aim: 'line', rng: 255, spd: 420, cd: 8.2, dmg: 15 }, // พายุพัดหงส์: 3 ทางช้าแต่กว้างผลักล้ม
 'phoenix.0.s3': { aim: 'self', r: 100, cd: 13.0, dmg: 9 }, // หงส์ร่ายระบำ
 'phoenix.1.s1': { aim: 'line', rng: 340, spd: 650, cd: 6.5, dmg: 10 }, // ขนหงส์โปรยฝน: ไกล เร็ว 5 เส้น
 'phoenix.1.s2': { aim: 'self', cd: 16.5 }, // ปีกหงส์บังภัย
 'phoenix.1.s3': { aim: 'lock', rng: 285, cd: 14.5, dmg: 41 }, // หงส์ชาดโฉบ: ล็อคเป้าเดี่ยวปิดงาน
 'phoenix.2.s1': { aim: 'lock', rng: 305, spd: 480, cd: 9.2, dmg: 11 }, // พัดสะกดจิต: ล็อคเป้าเดี่ยวสตัน 1.1 วิ
 'phoenix.2.s2': { aim: 'self', cd: 15.5 }, // ก้าวหงส์เริงลม
 'phoenix.2.s3': { aim: 'area', rng: 310, delay: 0.72, cd: 16.5, dmg: 25 }, // วงหงส์ล้อมฟ้า: ลงพื้นใบ้สกิล

 /* วายุพเนจร (Wind) */
 'wind.0.s1': { aim: 'line', rng: 215, spd: 560, cd: 6.0, dmg: 20 }, // กระบองกวาดลม: ใกล้ กว้าง ผลักล้ม
 'wind.0.s2': { aim: 'self', r: 95, cd: 10.5, dmg: 9 }, // กระบองหมุนพายุ
 'wind.0.s3': { aim: 'area', rng: 260, cd: 15.5, dmg: 42 }, // วายุถล่มเขา: กระโจนฟาดงัดลอย
 'wind.1.s1': { aim: 'lock', rng: 175, cd: 6.2, dmg: 26 }, // หมัดลมซ้อน: ล็อคเป้าสตันเดี่ยว
 'wind.1.s2': { aim: 'self', cd: 13.5 }, // ซวนเซหลบลม
 'wind.1.s3': { aim: 'area', rng: 290, delay: 0.55, cd: 15.0, dmg: 20 }, // ฝ่ามือวายุหมุน: ลงพื้นรวบดูด
 'wind.2.s1': { aim: 'line', rng: 410, spd: 660, cd: 5.8, dmg: 23 }, // ทวนลมพุ่ง: ไกล เร็ว ทะลุ ไม่ล็อคเป้า
 'wind.2.s2': { aim: 'self', cd: 18.0 }, // เกราะลมหมู่
 'wind.2.s3': { aim: 'area', rng: 290, delay: 0.65, cd: 16.5, dmg: 36 }, // วายุพันทวน: ลงพื้นรวบ+งัดลอย

 /* พิษมรกต (Venom) */
 'venom.0.s1': { aim: 'line', rng: 345, spd: 700, cd: 6.4, dmg: 8 }, // เข็มพิษห้าดอก: ไกล เร็ว พิษซ้อน
 'venom.0.s2': { aim: 'area', rng: 275, delay: 0.42, cd: 10.5, dmg: 9 }, // หมอกพิษม่านเขียว: ลงพื้น
 'venom.0.s3': { aim: 'line', rng: 480, spd: 860, cd: 13.5, dmg: 32 }, // เข็มสลายปราณ: ไกลสุด+เร็วสุด สไนป์ไม่ล็อคเป้า
 'venom.1.s1': { aim: 'lock', rng: 175, cd: 6.0, dmg: 25 }, // งูเขียวฉก: ล็อคเป้าเดี่ยวฝังพิษ
 'venom.1.s2': { aim: 'self', cd: 14.5 }, // คราบงูลอก
 'venom.1.s3': { aim: 'lock', rng: 330, spd: 480, cd: 13.5, dmg: 18 }, // งูพันรัด: ล็อคเป้าเดี่ยวดึง+ตรึงขา
 'venom.2.s1': { aim: 'line', rng: 235, spd: 560, cd: 6.0, dmg: 19 }, // ฝ่ามือพิษ: ใกล้-กลาง ปานกลาง ดูดเลือด
 'venom.2.s2': { aim: 'self', cd: 15.0 }, // กลืนพิษเป็นยา
 'venom.2.s3': { aim: 'area', rng: 280, delay: 0.65, cd: 16.0, dmg: 36 } // ฝ่ามือมรกต: ลงพื้นระเบิดพิษ
 }
 };
 };
}
/* ==== [Claude 8.7] END 08f-merge ==== */
