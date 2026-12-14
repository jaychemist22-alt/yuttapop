// Draw in cell coordinates. No gradients, filters or canvas state escape the bake.
const ink='#483828', skin='#ffe0c5', hair='#403449', shine='#68516a', cream='#fff4db';
const base=['#d9d6ca','#787587','#f4d493'];
const tau=2*Math.PI;
function fill(g,c,w=1.65,edge=ink){
  g.fillStyle=c;g.fill();
  if(w){g.lineWidth=w;g.strokeStyle=edge;g.stroke()}
}
function oval(g,x,y,w,h,c,line=1.65,rot=0){
  g.beginPath();g.ellipse(x,y,w,h,rot,0,tau);fill(g,c,line);
}
function shape(g,c,d,w=1.65){g.beginPath();d(g);g.closePath();fill(g,c,w)}
function line(g,c,w,...points){
  g.beginPath();g.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);
  g.lineWidth=w;g.strokeStyle=c;g.stroke();
}
function back(g,r,item){
  const [c,d,a]=item.colors;
  g.save();g.translate(r.cx,r.y-10);g.scale(r.sign,1);
  if(item.style==='cloak'){
    if(r.mounted)g.scale(.78,.65);
    shape(g,c,p=>{p.moveTo(-9,0);p.quadraticCurveTo(0,-6,9,0);p.lineTo(17,25);
      p.quadraticCurveTo(4,33,-19-r.step*2,26);p.quadraticCurveTo(-11,13,-9,0)});
    shape(g,d,p=>{p.moveTo(-9,2);p.lineTo(-17,25);p.lineTo(-8,26);p.lineTo(0,5)},0);
    line(g,a,1.5,-16,24,0,27,15,23);oval(g,0,4,3,3,a,1);
  }else if(item.style==='gourd'){
    line(g,d,2,0,0,-14,10);
    oval(g,-15,12,5,6,c);oval(g,-16,19,7,8,c);
    line(g,d,3,-19,14,-11,15);line(g,a,2,-19,18,-20,21);line(g,ink,3,-14,6,-13,3);
  }else if(item.style==='scabbard'){
    line(g,ink,7,-16,-10,15,27);line(g,d,4,-16,-10,15,27);
    line(g,a,2,-14,-2,-9,-6);line(g,c,2,-8,1,12,24);line(g,a,3,12,25,15,23);
  }else{
    for(let s of [-1,1]){
      const x=s*24+r.step*4;
      shape(g,c,p=>{p.moveTo(0,0);p.bezierCurveTo(s*24,2,s*8,18,x,25);
        p.lineTo(x-8*s,24);p.quadraticCurveTo(s*9,22,0,0)},1.3);
      line(g,a,1,s*12,16,x-5*s,23);
    }
  }
  g.restore();
}
function legs(g,r,pal){
  for(let i=0;i<2;i++){
    const s=i?1:-1,{x,y}=r.feet[i],knee=r.cx+s*(r.mounted?14:6);
    line(g,ink,10,r.cx+s*4,r.y+6,knee,y-12,x,y-4);
    line(g,pal[1],7,r.cx+s*4,r.y+6,knee,y-12,x,y-4);
    line(g,pal[2],1.8,x-2.8,y-9,x+2.8,y-9);
    oval(g,x+(r.side?r.sign*.9:s*.4),y-3.8,5.1,3.9,hair,1.6);
    line(g,'#d4bcc2',1.2,x-2,y-5,x+.5,y-5.6);
  }
}
function robe(g,r,item){
  const [c,d,a]=item?.colors||base;
  const skirt=item?.style==='hanfu', armor=item?.style==='armor';
  const b=r.mounted?10:skirt?17:14,w=skirt?17:14;
  g.save();g.translate(r.cx,r.y);
  shape(g,c,p=>{p.moveTo(-10,-10);p.quadraticCurveTo(0,-16,10,-10);p.lineTo(9,1);
    p.lineTo(w,b);p.quadraticCurveTo(0,b+5,-w,b);p.lineTo(-9,1)});
  shape(g,d,p=>{p.moveTo(-9,-9);p.lineTo(-5,1);p.lineTo(-8,b+.6);p.lineTo(-w+1,b-.5);p.lineTo(-8,0)},0);
  line(g,a,1.6,-w+2,b-1,-2,b+1,w-2,b-1);
  if(skirt){line(g,cream,2,-6,14,1,3,8,14);line(g,d,1,0,6,-2,14)}
  if(armor){
    for(let y=-8;y<=7;y+=5)line(g,d,3,-8,y,0,y+3,8,y);
    for(let s of [-1,1])oval(g,s*9,-9,5,3.6,a,1.4);
  }
  // A continuous collar overlaps both sleeve roots and the lower jaw.
  oval(g,0,-11,8,4,d,1);
  if(!r.up){line(g,cream,3,-7,-10,1,-3,6,-10);line(g,d,1.1,-6,-9,1,-2,7,-10)}
  line(g,ink,5.7,-9,1,9,1);line(g,d,3.5,-9,1,9,1);
  oval(g,1,1,2.8,2.5,a,1);
  g.restore();
}
function sleeve(g,r,h,item){
  const [c,d,a]=item?.colors||base,s=h.sign;
  const q=r.shoulders[s>0?1:0],elbow=q.x+s*3,ey=(h.y+q.y)*.5+2;
  const wide=item?.style==='hanfu';
  line(g,ink,11,q.x,q.y,elbow,ey,h.x,h.y);
  line(g,c,8,q.x,q.y,elbow,ey,h.x,h.y);
  line(g,cream,1.25,q.x-1,q.y-2,elbow-1,ey-1);
  oval(g,h.x,h.y-1,wide?6.3:4.6,wide?5:3.6,d,1.3);
  line(g,a,1.45,h.x-3,h.y-2,h.x+3,h.y-2);
}
function trinket(g,r,item){
  const [c,d,a]=item.colors;
  if(item.style==='bracers'){
    for(const h of [r.main,r.off]){
      oval(g,h.x,h.y-2,4.6,3.2,c,1.1);
      line(g,d,1.5,h.x-2,h.y-3,h.x+2,h.y-3);
    }
    return;
  }
  const x=r.cx-6*r.sign,y=r.y+2;
  line(g,d,1.5,x,y,x+r.step*2,y+9);
  if(item.style==='jade'){
    oval(g,x,y+8,3.7,4,c,1.25);oval(g,x,y+8,1.2,1.3,d,0);oval(g,x-1,y+6,1,.7,cream,0);
  }else{
    for(let j=-2;j<=2;j+=2)line(g,c,2,x,y+6,x+j+r.step*2,y+13);
    oval(g,x,y+5,2.6,2.6,a,1);
  }
}
function head(g,r){
  g.save();g.translate(r.head.x,r.head.y);
  const turn=r.side?r.sign*4:0;
  oval(g,0,-17,8,7,hair,1.8);
  oval(g,-1,-20,4.5,1.7,shine,0,-.2);
  line(g,'#e2a974',3,-6,-15,6,-15);
  oval(g,0,-1,18,18,hair,2);
  if(!r.up){
    for(const s of [-1,1])oval(g,s*15,5,3,4,skin,1.4);
    oval(g,turn*.47,2,15.7,15,skin,1.7);
    oval(g,turn*.4,11,9,3.6,'#ffd5b9',0);
    for(let s of [-1,1]){
      const x=turn+s*(r.side?5.1:6.4),y=5;
      oval(g,x+s*2,9,3,1.6,'#f6a69b',0);
      if(r.blink){
        g.beginPath();g.moveTo(x-2.6,y);g.quadraticCurveTo(x,y+2.6,x+2.6,y);
        g.strokeStyle=ink;g.lineWidth=1.7;g.stroke();
      }else{
        oval(g,x,y,3.1,4.1,hair,0);oval(g,x,y+1.7,2.1,1.7,'#996544',0);
        oval(g,x-1,y-1.4,1.32,1.4,'white',0);oval(g,x+1,y+1,.6,.6,cream,0);
      }
      line(g,ink,1.25,x-2,-1,x+1,-1.5);
    }
    g.beginPath();g.arc(turn,9,2,.3,Math.PI-.3);g.strokeStyle=ink;g.lineWidth=1.4;g.stroke();
    shape(g,hair,p=>{p.moveTo(-16,5);p.quadraticCurveTo(-22,-16,-2,-19);p.quadraticCurveTo(16,-20,17,1);
      p.quadraticCurveTo(9,-1,6,-8);p.lineTo(2,-3);p.lineTo(-3,-8);p.quadraticCurveTo(-12,1,-16,5)},1.5);
  }else{
    line(g,shine,2,-11,-8,-13,3,-9,10);
    line(g,shine,1,10,-6,12,5,8,12);
    line(g,'#bd7569',2,-8,-12,8,-12);
  }
  line(g,shine,3,-12,-9,-8,-13,-3,-14);
  line(g,'#b59aa3',1.4,-10,-10,-7,-12);
  g.restore();
}
function headwear(g,r,item){
  const [c,d,a]=item.colors;
  g.save();g.translate(r.head.x,r.head.y);g.scale(r.sign,1);
  switch(item.style){
    case 'hairpin':
      line(g,a,2,-20,-16,-6,-6);
      for(let i=0;i<5;i++)oval(g,-13+Math.cos(i*tau/5)*3,-11+Math.sin(i*tau/5)*3,2.7,2.7,c,.8);
      oval(g,-13,-11,2,2,a,.8);line(g,a,1,-17,-9,-19,0);oval(g,-19,0,1.7,2.3,c,.8);break;
    case 'ribbon':
      for(const s of [-1,1]){
        oval(g,s*6,-16,5.7,3.8,c,1.4,-s*.45);
        line(g,d,2,s*4,-14,s*11,-7);
      }
      oval(g,0,-15,3.3,3.3,a,1);break;
    case 'headband':
      line(g,d,6,-15,-6,0,-8,15,-6);line(g,c,3,-15,-6,0,-8,15,-6);
      oval(g,0,-8,3,3,a,1);break;
    case 'crown':
      shape(g,d,p=>{p.moveTo(-10,-15);p.lineTo(-8,-24);p.lineTo(0,-28);p.lineTo(8,-24);p.lineTo(10,-15)});
      line(g,a,2,-12,-17,12,-17);oval(g,0,-21,3,4,c,1);break;
    case 'hat':
      shape(g,c,p=>{p.moveTo(-25,-7);p.lineTo(-2,-26);p.lineTo(2,-26);p.lineTo(25,-7);p.quadraticCurveTo(0,-2,-25,-7)});
      line(g,d,2,-23,-7,23,-7);line(g,a,1.5,-14,-10,-1,-23,11,-11);break;
  }
  g.restore();
}
function weapon(g,h,item){
  const [c,d,a]=item.colors,k=item.style;
  g.save();g.translate(h.x,h.y);g.scale(h.sign,1);g.rotate(h.a);
  if(k==='staff'){
    line(g,ink,5,-13,0,30,0);line(g,c,3,-13,0,30,0);
    for(let j=-11;j<=29;j+=8)line(g,d,1.4,j,-1.6,j,1.6);
  }else if(k==='war_fan'){
    shape(g,c,p=>{p.moveTo(0,0);p.arc(0,0,24,-1,1)});
    for(let j=-3;j<=3;j++)line(g,d,1.25,0,0,23*Math.cos(j/3),23*Math.sin(j/3));
    g.beginPath();g.arc(0,0,20,-1,1);g.strokeStyle=a;g.lineWidth=2;g.stroke();
  }else{
    const len=k==='twin_blades'?22:29;
    line(g,ink,4,-6,0,6,0);line(g,d,2,-6,0,6,0);
    shape(g,c,p=>{p.moveTo(4,-2.6);
      if(k==='jian'){p.lineTo(len-5,-2);p.lineTo(len,0);p.lineTo(len-5,2)}
      else{p.quadraticCurveTo(len-6,-2,len,-7);p.quadraticCurveTo(len-2,2,10,3)}
      p.lineTo(4,2.6)});
    line(g,cream,1.1,7,-1,len-6,k==='jian'?-1:-2);
    oval(g,5,0,1.9,5,a,1.1);oval(g,-6,0,2,2,a,1);
  }
  g.restore();
}
export function paintCell(g,r,gear,drawPart){
  const pal=gear.outfit?.colors||base;
  const cape=()=>gear.back&&drawPart('back','back',()=>back(g,r,gear.back));
  const arm=h=>drawPart('outfit',h.sign<0?'leftSleeve':'rightSleeve',()=>sleeve(g,r,h,gear.outfit));
  const held=(h,part)=>{
    if(gear.weapon&&(part==='main'||gear.weapon.weaponClass==='twin_blades'))
      drawPart('weapon',part,()=>weapon(g,h,gear.weapon));
    oval(g,h.x,h.y+1,3.35,3.4,skin,1.45);
  };
  g.lineCap=g.lineJoin='round';
  if(!r.up)cape();
  legs(g,r,pal);
  if(r.behind&&gear.weapon)drawPart('weapon','main',()=>weapon(g,r.main,gear.weapon));
  if(r.side)arm(r.off);
  drawPart('outfit','robe',()=>robe(g,r,gear.outfit));
  if(!r.side)arm(r.off);
  arm(r.main);
  if(gear.accessory)drawPart('accessory','accessory',()=>trinket(g,r,gear.accessory));
  if(r.up)cape();
  head(g,r);
  if(gear.headgear)drawPart('headgear','headgear',()=>headwear(g,r,gear.headgear));
  held(r.off,'off');
  if(!r.behind)held(r.main,'main');else oval(g,r.main.x,r.main.y+1,3.35,3.4,skin,1.45);
}
