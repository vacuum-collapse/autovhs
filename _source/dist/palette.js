// Fixed material families. A room can borrow from another wing without
// asking for every shader in that wing. The worker inspects the actual
// mesh, so old rooms inherit a new finish just by using its material.
const sets=[
  ['OFFICE',[926,748,749,750,751,754,755,756,757,752,753,740,741,742,743,744,745,746,747,0,1,27,33,34,35,36,37,38,45,47,50,51,52,61,62,63,111,112,113,127,128,...Array.from({length:26},(_,i)=>510+i),...Array.from({length:20},(_,i)=>720+i)]],
  ['POOLS',[996,997,998,999,22,23,24,114,115,...Array.from({length:20},(_,i)=>790+i),...Array.from({length:30},(_,i)=>540+i)]],
  ['HOTEL',[980,981,982,25,26,53,96,210,211,212,213,214,215,216,217,218,219]],
  ['GYM',[992,993,994,995,920,921,922,64,65,66,67,69,130,131,133,134,135,136,137,138,139,...Array.from({length:20},(_,i)=>400+i)]],
  ['ATRIUM',[984,985,70,72,73,74,75,76,100,101,102]],
  ['FREIGHT',[77,78,79,81,82,83,84,...Array.from({length:20},(_,i)=>835+i)]],
  ['STATION',[1000,1001,1010,1011,85,86,87,88,89,90,91,92,93,94,95,...Array.from({length:30},(_,i)=>480+i)]],
  ['WASH',[104,105,106,107,109,110,...Array.from({length:25},(_,i)=>855+i)]],
  ['LAMPS',[301,307],true],
  ['PLANTS',[380,388],true],
  ['AV',[116,117,260,261,262,263,...Array.from({length:10},(_,i)=>390+i),...Array.from({length:12},(_,i)=>308+i)]],
  ['DOMESTIC',[1002,1003,116,117,118,...Array.from({length:20},(_,i)=>260+i),...Array.from({length:12},(_,i)=>308+i),...Array.from({length:20},(_,i)=>360+i),...Array.from({length:20},(_,i)=>440+i),...Array.from({length:20},(_,i)=>570+i)]],
  // 157 is a dial in both the library and the civic hall. Each room
  // already requests its own clock movement with its structural materials.
  ['REGISTRY',[150,151,152,153,154,155,156,158,159,...Array.from({length:20},(_,i)=>700+i),...Array.from({length:6},(_,i)=>880+i)]],
  ['CLASSES',[1014,...Array.from({length:20},(_,i)=>640+i)]],
  ['LIBRARY',[240,259],true],
  ['STACKS',[760,789],true],
  ['BANQUET',[983,986,987,...Array.from({length:20},(_,i)=>280+i)]],
  ['MALL',[1018,...Array.from({length:20},(_,i)=>320+i)]],
  ['SALON',[988,989,990,991,...Array.from({length:26},(_,i)=>160+i),...Array.from({length:20},(_,i)=>810+i)]],
  ['CLOAK',[220,239],true],
  ['CINEMA',[460,479],true],
  ['SHOWROOM',[340,359],true],
  ['SURVEY',[190,204],true],
  ['EQUIPMENT',[420,439],true],
  ['OVERFLOW',[620,639],true],
  ['FLAT',[660,679],true],
  ['PROMENADE',[680,699],true],
  ['BOWLING',[590,591,592,593,900,901,902,903,904,905,906,907,908,909,923,924,925]],
  ['GLASSHOUSE',[910,919],true],
  ['PRINT',[600,601,602,673,699]],
  ['FERRY',[930,949],true],
  ['STUDIO',[950,979],true]
]
// All 32 bits are in use, including the sign bit. Never alias a new family to OFFICE.
if(sets.length>32)throw Error('Material mask overflow')
// Material numbers travel as binary16. Every integer in this table is
// exactly representable, including the second thousand.
export const materialCapacity=2048
const features=new Uint32Array(materialCapacity)
for(const [i,[name,kinds,range]] of sets.entries()){
  if(kinds.some(k=>!Number.isInteger(k)||k<0||k>=materialCapacity))throw Error('Invalid material in '+name)
  if(range){
    for(let n=kinds[0];n<=kinds[1];n++)features[n]|=1<<i
  }else for(const k of kinds)features[k]|=1<<i
}
export function finishMask(v){
  let active=0
  for(let i=6;i<v.length;i+=12)active|=features[v[i]]
  return active
}
export function hasPrinting(mask){
  return (mask&features[600])!==0
}
export function selectFinishes(mask,source){
  let preamble=''
  for(let i=0;i<sets.length;i++)if(mask&(1<<i))preamble+='#define NTW_'+sets[i][0]+'\n'
  return source.replace('#version 300 es\n','#version 300 es\n'+preamble)
}

// Do not send half a megabyte through the WebGL command buffer for a
// room that needs a handful of finishes. Index only self-contained
// #ifdef blocks. Leave nested directives, #else and compound conditions
// to the driver's preprocessor, with all line numbers preserved.
export function finishSource(source){
  const parts=[],blocks=[]
  let end=0
  for(const match of source.matchAll(/^#ifdef NTW_(\w+)\r?\n[^#]*^#endif[ \t]*$/gm)){
    const index=sets.findIndex(([name])=>name===match[1])
    if(index<0)continue
    const code=match[0]
    parts.push(source.slice(end,match.index),code)
    blocks.push({at:parts.length-1,bit:1<<index,code,blank:'\n'.repeat(code.split('\n').length-1)})
    end=match.index+code.length
  }
  parts.push(source.slice(end))
  return mask=>{
    for(const block of blocks)parts[block.at]=mask&block.bit?block.code:block.blank
    return selectFinishes(mask,parts.join(''))
  }
}
