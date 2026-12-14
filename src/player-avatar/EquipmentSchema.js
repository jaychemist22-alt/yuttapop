export const styles = Object.freeze({
  weapon: ['jian','dao','staff','twin_blades','war_fan'],
  outfit: ['robe','hanfu','armor'],
  headgear: ['hairpin','ribbon','headband','crown','hat'],
  back: ['cloak','scabbard','gourd','sash'],
  accessory: ['jade','tassel','bracers']
});
export const slots = Object.freeze(Object.keys(styles));
export const parts = Object.freeze({
  weapon:['main','off'],outfit:['robe','leftSleeve','rightSleeve'],
  headgear:['headgear'],back:['back'],accessory:['accessory']
});
export const modifiers = ['attack','guard','maxQi','yang','yin','taiChi'];
export const orderRules = {weapon:'phase',outfit:'body',headgear:'aboveHair',back:'direction',accessory:'aboveRobe'};
const exact = (value,keys) => value && typeof value==='object' && !Array.isArray(value) &&
  Object.keys(value).length===keys.length && keys.every(k=>Object.hasOwn(value,k));
export function validateCatalog(data) {
  if(!exact(data,['version','items']) || data.version!==1 || !Array.isArray(data.items) || !data.items.length)
    throw new TypeError('Expected catalog version 1');
  const ids=new Set();
  for(const [i,item] of data.items.entries()){
    const fail=field=>{throw new TypeError('items['+i+'].'+field)};
    if(!exact(item,['id','slot','name','style','weaponClass','colors','anchor','order','stats','sheets']))fail('keys');
    const {slot,id,style,weaponClass,colors,anchor,stats,sheets}=item;
    if(typeof id!=='string'||!/^[a-z][a-z0-9_]{0,47}$/.test(id)||ids.has(id))fail('id');
    ids.add(id);
    if(typeof item.name!=='string'||!item.name.trim()||item.name.length>64)fail('name');
    if(!slots.includes(slot)||!styles[slot].includes(style))fail('style');
    if(weaponClass!==(slot==='weapon'?style:null)||item.order!==orderRules[slot])fail('weaponClass/order');
    if(!Array.isArray(colors)||colors.length!==3||colors.some(c=>typeof c!=='string'||!/^#[0-9a-f]{6}$/i.test(c)))fail('colors');
    if(!exact(anchor,['x','y'])||Object.values(anchor).some(x=>!Number.isInteger(x)||Math.abs(x)>4))fail('anchor');
    if(!exact(stats,modifiers)||Object.values(stats).some(x=>!Number.isFinite(x)||Math.abs(x)>10000))fail('stats');
    if(!sheets||typeof sheets!=='object'||Array.isArray(sheets))fail('sheets');
    for(const [part,path] of Object.entries(sheets)){
      if(!parts[slot].includes(part)||typeof path!=='string'||!/^[a-zA-Z0-9_-]+\.png$/.test(path)||
        (part==='off'&&style!=='twin_blades'))fail('sheets.'+part);
    }
  }
  return data;
}
export function validateLoadout(catalog,loadout){
  if(!exact(loadout,slots))throw new TypeError('Expected all five slots');
  for(const slot of slots)if(loadout[slot]!==null&&!catalog.items.some(i=>i.slot===slot&&i.id===loadout[slot]))
    throw new RangeError('Invalid '+slot+': '+loadout[slot]);
  return loadout;
}
