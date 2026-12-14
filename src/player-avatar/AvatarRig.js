export const directions=['down','left','right','up'];
// Each sequence owns contiguous columns. Durations are seconds per cell.
export const timing={
  idle:[1.35,.38,.12,1.55],walk:[.125,.125,.125,.125],
  attack:[.10,.07,.07,.09,.12,.09],defend:[.09,.32,.09,.13],
  skill:[.14,.13,.14,.10,.13,.15],mounted:[1.35,.38,.12,1.55]
};
export const frames=Object.entries(timing).flatMap(([state,delays])=>delays.map((_,frame)=>({state,frame})));
export const CELL=128, FOOT=104, WIDTH=CELL*frames.length, HEIGHT=CELL*directions.length;
const swings={
  jian: [[12,-7,-65],[14,-5,-38],[20,-1,0],[17,3,35],[13,4,62],[11,3,42]],
  dao: [[12,-8,-78],[15,-6,-56],[18,-3,-15],[18,4,46],[12,6,77],[11,3,42]],
  staff: [[14,-5,-76],[15,-4,-48],[19,-1,0],[17,0,12],[14,3,47],[12,3,66]],
  twin_blades:[[12,1,58],[14,-5,5],[17,-5,-48],[16,0,0],[12,6,77],[11,3,42]],
  war_fan:[[10,0,72],[13,-3,32],[17,-4,-14],[18,-1,10],[15,3,36],[11,3,42]]
};
// Hand targets use an outward-facing local x axis. Angles are in degrees.
export function pose(state,dir,frame,weapon='jian'){
  if(weapon!=null&&!Object.hasOwn(swings,weapon))throw new RangeError('Unknown weapon');
  if(!directions.includes(dir)||!Object.hasOwn(timing,state)||!Number.isInteger(frame)||!timing[state][frame])
    throw new RangeError('Unknown pose');
  const side=dir==='left'||dir==='right', sign=dir==='left'||dir==='up'?-1:1;
  const up=dir==='up',mounted=state==='mounted',walking=state==='walk';
  const attack=state==='attack',skill=state==='skill',defend=state==='defend';
  const step=walking?[1,0,-1,0][frame]:0;
  const bob=walking?[0,-2,0,-2][frame]:attack?[1,2,0,1,1,0][frame]:
    skill?[3,2,-2,-1,0,0][frame]:defend?[1,2,3,1][frame]:[0,-1,-1,0][frame];
  const root=mounted?-10:0;
  const cx=64+(attack?[0,-1,3,2,1,0][frame]*sign:0),y=73+root+bob;
  const p=attack?swings[weapon||'jian'][frame]:defend?[[12,1,15],[15,-4,-67],[12,-2,-54],[12,1,22]][frame]:
    skill?[[11,4,59],[13,0,0],[13,-7,-70],[20,-3,-12],[18,0,15],[11,3,42]][frame]:
    [12,3+step*2,weapon==='staff'?62:38];
  const fan=weapon==='war_fan';
  const main={x:cx+sign*(p[0]+(fan?2:0)),y:y+p[1],a:(fan?Math.max(-32,Math.min(20,p[2])):p[2])*Math.PI/180,sign};
  const off={x:cx-sign*(skill&&frame===3?18:12),y:y+3-step*3-(attack?frame%3*3:0),
    a:(attack?[20,-30,25,60,35,40][frame]:48)*Math.PI/180,sign:-sign};
  const feet=[-1,1].map(s=>({x:64+s*(mounted?13:6.4+step*.9),y:FOOT+root-
    (mounted?10:Math.max(0,step*s)*4)+(side&&s===sign?0:-1)}));
  const shoulders=[-1,1].map(s=>({x:cx+8*s,y:y-9}));
  return {cx,y,side,up,sign,mounted,step,feet,shoulders,main,off,frame,state,dir,
    head:{x:cx+(side?sign*2:0),y:y-29},blink:(state==='idle'||mounted)&&frame===2,
    behind:attack?(up?frame>=2&&frame<=3:frame<2):up&&state!=='defend',
    seat:{x:64,y:root+86}};
}
