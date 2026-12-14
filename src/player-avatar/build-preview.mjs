// Inline local modules for file:// browsers that block relative module imports.
import fs from 'node:fs';
const read=name=>fs.readFileSync(new URL(name,import.meta.url),'utf8');
const sources=['EquipmentSchema','AvatarRig','PastelLayers','AvatarBaker','PlayerAvatarController']
 .map(name=>read(name+'.js').replace(/^import .*;$/gm,'').replace(/^export /gm,'')).join('\n');
const worker=sources+'\n'+read('BakeWorker.js').replace(/^import .*;$/gm,'');
const embedded=sources.replace("new URL('./BakeWorker.js',import.meta.url)",'workerURL')
  + '\nconst workerURL=URL.createObjectURL(new Blob(['+JSON.stringify(worker)+'],{type:"text/javascript"}));';
const html=read('preview.template.html').replace('/* MODULES */',()=>embedded)
 .replace('/* CATALOG */',()=>JSON.stringify(JSON.parse(read('equipment-catalog.json'))).replaceAll('<','\\u003c'));
fs.writeFileSync(new URL('../../player-equipment-preview.html',import.meta.url),html);
