'use strict';
// The checked-in HTML also contains the only copies of the art, UI and
// activity modules absent from current-modular. Keep these sections intact.
const fs=require('node:fs');
const read=file=>fs.readFileSync(file,'utf8');
let html=read('index.html');
const spans=[
 ['01-config-data','02-assets-audio'],['03-world-maps','04-combat-engine'],
 ['04-combat-engine','05-entities-ai'],['05-entities-ai','06a-render-anim'],
 ['06a-render-anim','06b-render-anim'],['07-systems-meta','08-ui-controls'],
 ['08-ui-controls','09a-main-loop'],['09a-main-loop','09b-main-loop'],
 ['09b-main-loop','06c-skeletal-rig'],['08d-skill-card-wuxia','06e-telegraph-perf','08d-skill-card-9yin'],
 ['06e-telegraph-perf','07b-living-jianghu'],['09d-hud-layout-70','09e-model-settings-sets-71'],
 ['06s-sect-cultivation','08f-ui-clean-dialogs-hub','06s-cultivation-9yin']
];
function locate(name){
 const i=html.indexOf((name.startsWith('09d')||name.startsWith('09e')?'js/':name.startsWith('06s')?' * ':'· ')+name+'.js',html.indexOf('<script>'));
 if(i<0)throw Error('Missing '+name);
 return html.lastIndexOf('/*',i);
}
for(const [name,next,old=name] of spans){
 const begin='/* START91 '+name+' */',end='/* END91 '+name+' */';
 const marked=html.includes(begin);
 const a=marked?html.indexOf(begin):locate(old),b=marked?html.indexOf(end)+end.length:locate(next);
 if(a<0||b<=a)throw Error(name);
 html=html.slice(0,a)+begin+'\n'+read('current-modular/'+name+'.js').trimEnd()+'\n'+end+'\n'+html.slice(b).replace(/^\n/,'');
}
if(!html.includes('/* ACTIVITY91 */')){
 const i=html.indexOf('  function startMatch(perSide)');
 if(i<0)throw Error('WAR84');
 const end=html.indexOf('  function tickWar(dt)',i);
 let war=html.slice(i,end+500);
 war=war.replace("if (typeof ZID === 'string' && ZID !== 'city_center' && typeof warpTo", "if (!leg90()) enterFort91(); else if (typeof ZID === 'string' && ZID !== 'city_center' && typeof warpTo")
  .replace("ZID !== 'city_center') {","ZID !== (leg90()?'city_center':'war_fortress')) {")
  .replace('    return M.lastSummary;', "    if(!leg90()&&ZID==='war_fortress')warpTo(M.fromZone||'city_center','silent');\n    return M.lastSummary;");
 html=html.slice(0,i)+war+html.slice(end+500);
 html=html.replace('\n}\n</script>', '\n/* ACTIVITY91 */\ninstallActivities91();\n}\n</script>');
}
// Bind the embedded UI helpers once. 06s already installs both combat
// wrappers, so the old shell must not apply the same effects a second time.
if(!html.includes('/* LINK91 */')){
 html=html.replace(" if (typeof stepF === 'function') {\n var _sf86m = stepF;",` /* LINK91 */
 U86K.export({activeNgPas86,canCastOutOfGuard86,runWithoutAutoTierUnlock86,
   isCaravanFoe,isLfPlayer,shouldBypassSectNoFF,withSectNoFFOff,syncBuildingsAndGrid86});
 Object.defineProperty(U86K,'gcAtkTap86',{get(){return gcAtkTap86},set(value){gcAtkTap86=value}});
 if (typeof m87site_stepF!=='function'&&typeof stepF === 'function') {
 var _sf86m = stepF;`)
 .replace(" if (typeof hurt === 'function') {\n var _hu86 = hurt;"," if (typeof m87site_hurt!=='function'&&typeof hurt === 'function') {\n var _hu86 = hurt;");
 if(!html.includes('/* LINK91 */'))throw Error('Missing UI helper bindings');
}
html=html.replace(/<title>.*?<\/title>/,'<title>ยุทธภพพเนจร · v9.1</title>');
if(!html.includes('id="bR"')){
 html=html.replace('</head>','<style>#bR{right:98px;bottom:150px;--rc:#f79c62}body.pc #bR{order:5}</style></head>')
  .replace(/<button class="b" id="b3".*?<\/button>/,v=>v+'\n  <button class="b" id="bR" data-k="ult"><i></i><span>ท่าไม้ตาย</span><small class="rg">โทสะ</small><b></b><u>R</u></button>');
}
html=html.replace("if (isWarNow() && typeof ZID === 'string' && ZID !== 'city_center')","if (isWarNow() && typeof ZID === 'string' && ZID !== (leg90()?'city_center':'war_fortress'))");
html=html.replace('var bn = M.banners[i];\n        var col = bn.owner', 'var bn = M.banners[i];\n        if(!inView91(bn))continue;\n        var col = bn.owner');
// The preview lives on the same Pages origin as production. Keep saves separate.
if(!html.includes('/* PREVIEW91 */')){
 html=html.replace('<script>\n{','<script>\n{'+`
/* PREVIEW91 */
const localStorage={
 getItem(key){return window.localStorage.getItem(this.key91(key))},
 setItem(key,value){window.localStorage.setItem(this.key91(key),value)},
 removeItem(key){window.localStorage.removeItem(this.key91(key))},
 key91(key){return location.pathname.startsWith('/yuttapop/v91/')?'preview91:'+key:key}
};`);
}
html=html.replace(/(เซ็ตอุปกรณ์|โลก 16 แมพ|ระบบปราณ|ระบบวิชา|การฝึกพื้นฐาน|จิบิพาสเทล[^'\n]{1,180}?) 9Yin/g,'$1');
html=html.replace(/'แพตช์ระบบ v8\.6\.11[^']*'/,"'v9.1 · แผนที่กระชับ · M เปิดแผนที่'");
// Reuse visible label candidates, retaining the original placement algorithm.
if(!html.includes('const labelCandidates91=')){
 html=html.replace("function drawLabels(x0,y0,vw,vh){\n ctx.textAlign='center';const E=[];", "const labelCandidates91=[];\nfunction drawLabels(x0,y0,vw,vh){\n ctx.textAlign='center';const E=labelCandidates91;E.length=0;");
}
html=html.replaceAll('b.ai.wp = { x: bn.x, y: bn.y };','b.ai.wp = laneGoal91(b,bn);');
if(!html.includes('/* stagger initial scans */')){
 html=html.replace('b.ai.aggro = b.ai.aggro0 = 360;','b.ai.aggro = b.ai.aggro0 = 360;\n      if(!leg90())b.ai.think=(idx%15)/60; /* stagger initial scans */');
}
// The detailed paving painters live only in the embedded art module.
for(const kind of ['PATH','FLOOR']){
 const head='each((t,tx,ty,X,Y)=>{if(t!==T.'+kind+'||ptOf(t))return;';
 const start=html.indexOf(head,html.indexOf('function buildChunk34('));
 if(start<0)throw Error('Missing paving pass '+kind);
 const body=start+head.length;
 if(html.startsWith('pave91(',body))continue;
 const end=html.indexOf('g.restore()});',body);
 if(end<0)throw Error('Missing paving end '+kind);
 html=html.slice(0,body)+'pave91(g,t,tx,ty,X,Y,(g,tx,ty,X,Y)=>{'+html.slice(body,end)+'g.restore()});});'+html.slice(end+'g.restore()});'.length);
}
// Four costume renderers exist only in the embedded art modules.
// Preserve their palettes, seated poses and original legacy bodies.
for(const [name,boot,trim] of [
 ['drawEqPastelBody','bootC','trimC'],['drawSpecialHumanoid','P.boot','P.trim'],
 ['drawPastelTownNpc',"'#41354c'",'P0.trim'],['drawNpcRegaliaBody','P.boot','armT']
]){
 const start=html.indexOf('function '+name+'(');
 const end=html.indexOf('\n  function ',start+1);
 if(start<0||end<0)throw Error(name);
 let body=html.slice(start,end);
 if(body.includes('boots91('))continue;
 const town=name==='drawPastelTownNpc';
 const feet=body.indexOf(town?'      ctx.beginPath(); ctx.ellipse(-4.5, -2.8':'      var sw = Math.sin(wk), lp');
 const stop=body.indexOf('\n    }',feet);
 if(feet<0||stop<0)throw Error('Feet '+name);
 body=body.slice(0,feet)+'      if(!leg90())boots91('+(town?'null':'f')+','+boot+');else{\n'+body.slice(feet,stop)+'\n      }'+body.slice(stop);
 body=body.replace('var bot = sit ? -5 : -4;', 'var bot = sit ? -5 : leg90() ? -4 : -7.3;')
  .replace('var hy = top - 11.5','var hy = top - (leg90()?11.5:10.9)')
  .replace(/ctx\.save\(\);\s*ctx\.translate\(0, hy - 1\.5\);/,'if(!leg90())collar91(top,'+trim+');\n    ctx.save(); ctx.translate(0, hy - 1.5);');
 if(!body.includes('collar91('))throw Error('Collar '+name);
 html=html.slice(0,start)+body+html.slice(end);
}
if(!html.includes('const gripPose91=')){
 html=html.replace('    return { a: a, a0: a0, q: q, act: act, grd: grd, hx: hx, hy: hy, va: va };',
 `    if(!leg90()){
      const gripPose91=grip91(f,fx,hx,hy,bob||0);
      hx=gripPose91[0];hy=gripPose91[1];
    }
    return { a: a, a0: a0, q: q, act: act, grd: grd, hx: hx, hy: hy, va: va };`);
}
// Preserve 2B definitions and segmented artwork. Space the two hip
// pivots on standing humanoids only. Seated and fallen poses stay intact.
if(!html.includes('hipGap91')){
 const a=html.indexOf('/* 1. Far leg */',html.indexOf('function drawHumanoidRig2B'));
 const b=html.indexOf('/* 5. Torso',a);
 if(a<0||b<0)throw Error('2B joints');
 const section=html.slice(a,b).replace(/, -3.4, pose.hipY/g,', -3.4-hipGap91, pose.hipY')
  .replace(/, 3.6, 0.0, LEG_H/g,', 3.6+hipGap91, 0.0, LEG_H');
 html=html.slice(0,a)+'const hipGap91=leg90()||sit||isDeadH?0:1.2;\n    '+section+html.slice(b);
}
new Function(html.split('<script>')[1].split('</script>')[0]);
const latest=JSON.parse(read('LATEST.json'));
Object.assign(latest,{version:'v9.1',playVersion:'v9.1-pastel',updatedAt:html===read('index.html')&&latest.version==='v9.1'?latest.updatedAt:new Date().toISOString(),
 playUrl:'https://jaychemist22-alt.github.io/yuttapop/v91/',singleHtml:'index.html',modularFolder:'current-modular',
 has08fMerged:false,notes:'จิบิพาสเทล • ปรับท่วงท่า แสง กล้อง และ HUD'});
fs.writeFileSync('index.html',html);
fs.writeFileSync('LATEST.json',JSON.stringify(latest,null,2)+'\n');
