import {CELL,WIDTH,HEIGHT,frames,directions,pose} from './AvatarRig.js';
import {paintCell} from './PastelLayers.js';

function surface(w,h){
  if(typeof OffscreenCanvas==='function')return new OffscreenCanvas(w,h);
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  return canvas;
}
// Remove edge-connected white only, so enclosed eye and fabric highlights survive.
export function keyWhite(canvas,threshold=250){
  if(!Number.isInteger(threshold)||threshold<1||threshold>255)throw new RangeError('threshold');
  if(canvas.width%CELL||canvas.height%CELL)throw new RangeError('Expected complete cells');
  const {width:w,height:h}=canvas,g=canvas.getContext('2d');
  const image=g.getImageData(0,0,w,h),p=image.data;
  const queue=new Uint32Array(w*h),seen=new Uint8Array(w*h);
  let n=0;
  function visit(i){
    if(seen[i])return;
    seen[i]=1;
    const j=i*4;
    if(p[j+3]&&(p[j]<threshold||p[j+1]<threshold||p[j+2]<threshold))return;
    p[j+3]=0;queue[n++]=i;
  }
  for(let y=0;y<h;y+=CELL)for(let x=0;x<w;x+=CELL){
    for(let k=0;k<CELL;k++){
      visit(y*w+x+k);visit((y+CELL-1)*w+x+k);
      visit((y+k)*w+x);visit((y+k)*w+x+CELL-1);
    }
  }
  for(let k=0;k<n;k++){
    const i=queue[k];
    if(i%w)visit(i-1);
    if(i%w!==w-1)visit(i+1);
    if(i>=w)visit(i-w);
    if(i+w<w*h)visit(i+w);
  }
  g.putImageData(image,0,0);
  return canvas;
}
export async function loadSheet(blob,{white=false,threshold=250}={}){
  if(!(blob instanceof Blob)||blob.type!=='image/png')throw new TypeError('Expected PNG');
  const bmp=await createImageBitmap(blob);
  try{
    if(bmp.width!==WIDTH||bmp.height!==HEIGHT)throw new RangeError('Expected '+WIDTH+' × '+HEIGHT);
    const c=surface(WIDTH,HEIGHT);
    c.getContext('2d').drawImage(bmp,0,0);
    return white?keyWhite(c,threshold):c;
  }finally{bmp.close()}
}
export class AvatarBaker {
  constructor(sheets=new Map()){
    this.sheets=new Map(sheets);
    // Flush vector rasterization in cell-sized batches. A large deferred
    // display list would otherwise be charged to the first visible blit.
    this.cell=surface(CELL,CELL).getContext('2d',{willReadFrequently:true});
    this.serial=0;this.worker=null;this.busy=false;this.failed=false;
    this.atlas=null;this.job=null;this.spare=null;this.count=0;this.lastMs=0;
  }
  schedule(gear){
    for(const item of Object.values(gear))if(item)for(const name of Object.values(item.sheets)){
      const image=this.sheets.get(name);
      if(image?.width!==WIDTH||image.height!==HEIGHT)throw new Error('Missing or invalid sheet '+name);
    }
    this.cancel();
    this.job={gear,serial:++this.serial,index:0,cpu:0};
  }
  cancel(){
    this.job?.bitmap?.close();
    this.job=null;
  }
  dispose(){
    this.cancel();this.worker?.terminate();this.worker=null;
    this.atlas?.close?.();this.atlas=this.spare=null;
  }
  startWorker(){
    const fail=()=>{
      this.failed=true;this.worker?.terminate();this.worker=null;this.busy=false;
    };
    try{
      const w=new Worker(new URL('./BakeWorker.js',import.meta.url),{type:'module'});
      this.worker=w;
      w.onerror=e=>{e.preventDefault();fail()};
      w.onmessageerror=fail;
      w.onmessage=({data})=>{
        this.busy=false;
        if(data.serial!==this.job?.serial){data.bitmap.close();return}
        this.job.bitmap=data.bitmap;
        this.job.cpu=data.ms;
      };
      if(this.sheets.size){
        this.busy=true;
        Promise.all([...this.sheets].map(async ([key,image])=>[key,await createImageBitmap(image)]))
          .then(list=>{
            if(this.worker!==w){for(const [,image] of list)image.close();return}
            w.postMessage({sheets:list},list.map(pair=>pair[1]));
            this.busy=false;
          }).catch(fail);
      }
    }catch{fail()}
  }
  commit(image,ms){
    if(this.atlas?.close)this.atlas.close();
    else if(this.atlas)this.spare=this.atlas;
    this.atlas=image;this.lastMs=ms;this.count++;this.job=null;
    return true;
  }
  pump(budget=1.7){
    const j=this.job;
    if(!j)return false;
    if(j.bitmap)return this.commit(j.bitmap,j.cpu);
    // Defer swaps to a worker. Explicit flush(), startup and restricted
    // browsers retain the exact same painter without requiring a worker.
    if(budget!==Infinity&&!this.failed&&typeof Worker==='function'&&typeof OffscreenCanvas==='function'){
      if(!this.worker)this.startWorker();
      if(this.worker){
        if(!this.busy){
          this.busy=true;
          this.worker.postMessage({gear:j.gear,serial:j.serial});
        }
        return false;
      }
    }
    if(!j.canvas){
      j.canvas=this.spare||surface(WIDTH,HEIGHT);this.spare=null;
      j.atlas=j.canvas.getContext('2d',{willReadFrequently:true});
    }
    const start=performance.now(),cols=frames.length,direct=budget===Infinity;
    do{
      const col=j.index%cols,row=Math.floor(j.index/cols),{state,frame}=frames[col];
      const x=col*CELL,y=row*CELL,g=direct?j.atlas:this.cell,gear=j.gear;
      const r=pose(state,directions[row],frame,gear.weapon?.weaponClass);
      g.save();
      try{
        if(direct)g.translate(x,y);
        g.clearRect(0,0,CELL,CELL);
        g.beginPath();g.rect(0,0,CELL,CELL);g.clip();
        paintCell(g,r,gear,(slot,part,draw)=>{
          const item=gear[slot],file=item?.sheets[part];
          g.save();
          try{
            if(item)g.translate(item.anchor.x*r.sign,item.anchor.y);
            if(file)g.drawImage(this.sheets.get(file),x,y,CELL,CELL,0,0,CELL,CELL);
            else draw();
          }finally{g.restore()}
        });
      }finally{g.restore()}
      if(!direct)j.atlas.putImageData(g.getImageData(0,0,CELL,CELL),x,y);
      j.index++;
    }while(j.index<cols*directions.length&&performance.now()-start<budget);
    // Force completion here on the worker (or during explicit loading).
    // Materialize all tiles, including the first atlas before any gameplay.
    // A single-pixel read leaves deferred tiles in Chromium's display list.
    if(direct&&j.canvas.transferToImageBitmap){
      const image=j.canvas.transferToImageBitmap();
      // Resolve lazy image decoding during initial load, before swapping.
      if(typeof document!=='undefined'){
        this.cell.drawImage(image,0,0,CELL,CELL,0,0,CELL,CELL);
        this.cell.getImageData(0,0,1,1);
      }
      this.spare=j.canvas;
      return this.commit(image,j.cpu+performance.now()-start);
    }
    j.cpu+=performance.now()-start;
    if(j.index<cols*directions.length)return false;
    return this.commit(j.canvas,j.cpu);
  }
}
