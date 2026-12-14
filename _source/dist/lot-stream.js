import {lotModel,lotColor} from './lot-kit.js'
import {lotBasis} from './lot-basis.js'

// Each type contributes one copy of each mesh, then a short list of
// poses. A damaged lamp still needs just one transform for all its parts.
export function lotStream(lit=false){
  const stride=lit?44:28
  let tubes=false
  const entries=new Map(),swatches=new Map()
  const empty=[0,0,0,0]
  function place(item,origin,axes=lotBasis.identity,color,light=[1,1,1],id=0,shade=1,contacts=[],fittings=[],programme=empty){
    let rows=entries.get(item)
    if(!rows)entries.set(item,rows=[])
    let tint=color||item.colors?.[0]||'#ffffff'
    if(typeof tint==='string'){
      if(!swatches.has(tint))swatches.set(tint,lotColor(tint))
      tint=swatches.get(tint)
    }
    rows.push(...axes[0],origin[0],...axes[1],origin[1],...axes[2],origin[2],...tint,id,...light,shade,
      ...(contacts[0]||empty),...(contacts[1]||empty))
    if(lit)rows.push(...(fittings[0]||empty),...(fittings[1]||empty),...(light.banks||empty),...programme)
    if(programme[0]>0)tubes=true
  }
  function finish(){
    const groups=[],models=[]
    let count=0,nv=0,ni=0,printed=false
    for(const [item,data] of entries){
      const poses=new Float32Array(data)
      const radius=.5*Math.hypot(...item.size)
      const layers=[]
      for(let lod=0;lod<3;lod++){
        const mesh=lotModel(item,lod)
        if(!printed)for(let i=9;i<mesh.vertices.length;i+=12)if(mesh.vertices[i]===16){printed=true;break}
        layers.push({offset:ni*4,count:mesh.indices.length})
        models.push(mesh)
        nv+=mesh.vertices.length
        ni+=mesh.indices.length
      }
      const near=item.focus??Math.min(18,2.1+radius*8.15)
      const middle=item.middle??Math.min(51,5.2+radius*26.2)
      const far=item.far??Math.min(243,9+198*radius)
      groups.push({name:item.id,layers,poses,stride,radius,h:item.size[2]*.5,near,middle,far})
      count+=data.length/stride
    }
    const vertices=new Float32Array(nv),indices=new Uint32Array(ni)
    nv=0;ni=0
    for(const model of models){
      vertices.set(model.vertices,nv)
      for(let i=0;i<model.indices.length;i++)indices[ni++]=model.indices[i]+nv/12
      nv+=model.vertices.length
    }
    return {vertices,indices,groups,count,printed,stride,tubes}
  }
  return {place,finish}
}

export function lotBuffers(data){
  return data?[data.vertices.buffer,data.indices.buffer,...data.groups.map(g=>g.poses.buffer)]:[]
}
