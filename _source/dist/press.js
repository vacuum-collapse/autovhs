import {sheetReader,stageSheet} from './staging.js'
import {officeKinds} from './printing.js'
// The tape deck and the scene alternate use of unit 14. A location can
// be visible in the mirrors and the CCTV feed before the main camera
// crosses the threshold. Give each resident mesh a share of its sheet.
const pages={sorting:'post',laundry:'wash',library:'library',salon:'registre',tube:'tube',promenade:'mall',classrooms:'class',municipal:'civic',overflow:'overflow',mall:'mall',cinema:'cinema',concourse:'air',pool:'pool',house:'home',enfilade:'home'}
pages.school='school'
for(const kind of officeKinds)pages[kind]='office'
export function press(gl,aniso,blank,amount=aniso&&Math.min(8,gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)),stage){
  const live=new Map(),target=gl.TEXTURE_2D,readSheet=sheetReader()
  function acquire(kind,after,background){
    const key=pages[kind]
    if(!key)return
    let page=live.get(key)
    if(page){
      page.count++
      if(!background)page.background=false
      // A hidden forecast may become visible during the opening build.
      if(!after)page.begin?.()
      return page
    }
    page={count:1,background}
    live.set(key,page)
    page.ready=(async()=>{
      // Hidden sheets must not compete with the ten essential maps on
      // a cold connection. Their meshes can still finish in parallel.
      if(after){
        await new Promise((begin,reject)=>{page.begin=begin;after.then(begin,reject)})
        page.begin=null
        if(!page.count)return
      }
      const src='./print-'+key+'.webp'
      const pixels=stage&&page.background&&await readSheet(page,src)
      if(!page.count)return
      let im
      if(!pixels){
        im=new Image()
        im.src=src
        await im.decode()
        if(!page.count)return
      }
      const texture=gl.createTexture()
      if(pixels){
        try{await stage(stageSheet(gl,page,pixels,texture))}
        catch(error){gl.deleteTexture(texture);throw error}
        if(!page.count){gl.deleteTexture(texture);return}
      }
      gl.activeTexture(gl.TEXTURE14)
      gl.bindTexture(target,texture)
      if(!pixels)gl.texImage2D(target,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im)
      for(const field of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(target,field,gl.CLAMP_TO_EDGE)
      gl.generateMipmap(target)
      gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
      if(aniso)gl.texParameterf(target,aniso.TEXTURE_MAX_ANISOTROPY_EXT,amount)
      page.texture=texture
    })()
    page.drop=()=>{
      if(--page.count)return
      page.begin?.()
      page.cancel?.()
      if(page.texture)gl.deleteTexture(page.texture)
      live.delete(key)
    }
    return page
  }
  function bind(page){
    gl.activeTexture(gl.TEXTURE14)
    gl.bindTexture(target,page?.texture||blank)
  }
  // Develop a known location's print alongside the opening build. Sparse
  // offices can be entirely paperless, so wait for their actual finish mask.
  function warm(kind){
    if(!pages[kind]||pages[kind]==='office')return
    const page=acquire(kind)
    // An unused sheet is optional. upload() observes the original promise
    // and reports decode errors when an actual mesh uses this page.
    page.ready.catch(()=>{})
    return page.drop
  }
  return {acquire,bind,warm}
}

// Pigment density, paper yellowing and thin cover glass. L contains
// light reaching the sheet, or a separately sampled fluorescent box.
export const pressShader=`
  if(kind>=600&&kind<=602){
    vec3 plate=texture(printed,uv).rgb;
    float old=upkeep.y,scrub=upkeep.z;
    vec3 paper=vec3(1.,.992-.028*old,.976-.1*old);
    vec3 ink=pow(max(plate,vec3(.025)),vec3(2.13));
    float fade=(.07*old+.065*scrub)*(.58+.84*finish.r);
    float gloss=kind==600?.12:kind==601?.73:1.;
    c=paper*mix(.009+.94*ink,vec3(.21,.189,.151),fade);
    c*=(.961+.06*finish.g-.28*muck)*(kind==602?1.32:1.);
    c+=vec3(.017,.024,.026)*gloss*(.08+pow(1.-facing,3.));
    float polish=gloss*(.068+.202*pow(1.-facing,3.));
    highlight(reflect(-v,n),.225-.172*gloss+.066*old+.044*muck,polish);
  }`
