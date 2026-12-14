import {AvatarBaker} from './AvatarBaker.js';
// The owning page transfers copies of PNGs once. This worker never touches the DOM.
const workerBaker=new AvatarBaker();
self.onmessage=({data})=>{
  if(data.sheets){workerBaker.sheets=new Map(data.sheets);return}
  const start=performance.now();
  workerBaker.schedule(data.gear);
  workerBaker.pump(Infinity);
  const bitmap=workerBaker.atlas;
  self.postMessage({serial:data.serial,bitmap,ms:performance.now()-start},[bitmap]);
};
