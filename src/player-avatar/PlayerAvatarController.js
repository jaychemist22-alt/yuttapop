import {slots,validateCatalog,validateLoadout,modifiers} from './EquipmentSchema.js';
import {CELL,FOOT,directions,frames,timing} from './AvatarRig.js';
import {AvatarBaker,loadSheet} from './AvatarBaker.js';
const offsets=Object.fromEntries(Object.keys(timing).map(k=>[k,frames.findIndex(f=>f.state===k)]));
const cycles=Object.fromEntries(Object.entries(timing).map(([k,t])=>[k,t.reduce((a,b)=>a+b,0)]));
const emptyGear=Object.fromEntries(slots.map(s=>[s,null]));
export class PlayerAvatarController {
  static async load({catalogURL=new URL('./equipment-catalog.json',import.meta.url),
    layerURL=new URL('../../assets/player-layers/',import.meta.url),white=false,loadout}={}){
    const get=async url=>{
      const response=await fetch(url);
      if(!response.ok)throw new Error('Avatar file '+url+' '+response.status);
      return response;
    };
    const catalog=validateCatalog(await (await get(catalogURL)).json());
    const sheets=new Map();
    for(const item of catalog.items)for(const file of Object.values(item.sheets)){
      if(!sheets.has(file))sheets.set(file,await loadSheet(await (await get(new URL(file,layerURL))).blob(),{white}));
    }
    return new PlayerAvatarController(catalog,{sheets,loadout});
  }
  constructor(catalog,{sheets,loadout=emptyGear}={}){
    this.catalog=validateCatalog(JSON.parse(JSON.stringify(validateCatalog(catalog))));
    this.baker=new AvatarBaker(sheets);
    this.state='idle';this.dir='down';this.frame=0;this.time=0;
    this.setLoadout(loadout);this.flush();
    if(typeof Worker==='function'&&typeof OffscreenCanvas==='function')this.baker.startWorker();
  }
  setLoadout(next){
    validateLoadout(this.catalog,next);
    if(this.loadout&&slots.every(k=>next[k]===this.loadout[k]))return false;
    if(this.displayed&&slots.every(k=>next[k]===this.displayed[k])){
      this.baker.cancel();this.loadout=this.displayed;
      return true;
    }
    const gear=Object.fromEntries(slots.map(k=>[k,this.catalog.items.find(i=>i.id===next[k])||null]));
    this.baker.schedule(gear);
    this.loadout=Object.freeze({...next});
    return true;
  }
  equip(slot,itemId){
    if(!slots.includes(slot)||typeof itemId!=='string')throw new TypeError('Invalid slot or item');
    return this.setLoadout({...this.loadout,[slot]:itemId});
  }
  unequip(slot){
    if(!slots.includes(slot))throw new RangeError('Unknown slot');
    return this.setLoadout({...this.loadout,[slot]:null});
  }
  dispose(){this.baker.dispose()}
  async exportPNG(){
    this.flush();
    const image=this.baker.atlas;
    const c=document.createElement('canvas');
    c.width=image.width;c.height=image.height;
    c.getContext('2d').drawImage(image,0,0);
    return new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error('PNG export failed'))));
  }
  get pending(){return !!this.baker.job}
  get stats(){
    const result=Object.fromEntries(modifiers.map(k=>[k,0]));
    for(const i of this.catalog.items)if(this.loadout[i.slot]===i.id)
      for(const k of modifiers)result[k]+=i.stats[k];
    return result;
  }
  flush(){
    if(this.baker.pump(Infinity))this.displayed=this.loadout;
  }
  setState(state,dir=this.dir){
    if(!Object.hasOwn(timing,state)||!directions.includes(dir))throw new RangeError('Unknown animation');
    if(this.state!==state){this.frame=0;this.time=0}
    this.state=state;this.dir=dir;
  }
  // Optional authoritative phase for attack timing, held guard and replay.
  seek(frame){
    if(!Number.isInteger(frame)||!timing[this.state][frame])throw new RangeError('Invalid frame');
    this.frame=frame;this.time=0;
  }
  update(dt){
    if(!Number.isFinite(dt)||dt<0)throw new RangeError('Expected seconds');
    if(this.baker.pump())this.displayed=this.loadout;
    const seq=timing[this.state];
    this.time+=dt%cycles[this.state];
    while(this.time>=seq[this.frame]){
      this.time-=seq[this.frame];this.frame=(this.frame+1)%seq.length;
    }
  }
  render(ctx,x,y,zoom=1){
    const col=offsets[this.state]+this.frame;
    ctx.drawImage(this.baker.atlas,col*CELL,directions.indexOf(this.dir)*CELL,CELL,CELL,
      x-CELL*zoom/2,y-FOOT*zoom,CELL*zoom,CELL*zoom);
  }
}
