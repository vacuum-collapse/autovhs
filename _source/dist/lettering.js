import {glyphSheet} from './glyphs.js'

// Apply type like cut vinyl. Keep the cap line level across labels of
// different lengths. Preserve height and condense horizontally to fit.
export function signPainter({light,vert,decals}){
  const [characters,across,rows,cell,scale,styles]=glyphSheet
  const cross=([x,y,z],[X,Y,Z])=>[y*Z-z*Y,z*X-x*Z,x*Y-y*X]
  const unit=a=>{const s=Math.hypot(...a);return a.map(v=>v/s)}
  return (value,center,normal,height,ink,maxWidth=Infinity,
    {tracking=.07,font='bold',up=[0,0,1],emissive=false,material=129}={})=>{
    if(!value&&value!==0||height<=0||maxWidth<=0)return 0
    const style=Object.hasOwn(styles,font)?font:'bold'
    const [cap,widths,kern]=styles[style]
    const base=Object.keys(styles).indexOf(style)*characters.length
    const n=unit(normal)
    if(Math.abs(n[2])>.9999&&Math.abs(up[2])>.9999)up=[0,1,0]
    const right=unit(cross(up,n)),top=unit(cross(n,right))
    let previous='',cursor=0
    const line=[]
    for(const c of String(value)){
      const id=characters.indexOf(c)
      if(id<0)continue
      const [width,x,y,l,t,r,b]=widths[id]
      if(previous)cursor+=(kern[previous+c]||0)+tracking*cap
      if(c!==' ')line.push({id:id+base,cursor,x:x/scale,y:y/scale,l:l/scale,t:t/scale,r:r/scale,b:b/scale})
      cursor+=width
      previous=c
    }
    const sy=height/cap,sx=Math.min(sy,maxWidth/Math.max(.001,cursor))
    for(const g of line){
      const U=g.id%across,V=Math.floor(g.id/across)
      let last
      for(const j of [g.b+2,g.t-2])for(const i of [g.l-2,g.r+2]){
        const a=(g.cursor+i-.5*cursor)*sx,b=-(j+cap*.5)*sy
        const at=center.map((k,index)=>k+a*right[index]+b*top[index])
        const illumination=emissive?null:light(...at,n)
        const paint=illumination?ink.map((v,k)=>v*illumination[k]):ink
        if(illumination)paint.banks=illumination.banks
        last=vert(at,n,material,(U+(g.x+i)/cell)/across,(V+(g.y+j)/cell)/rows,paint)
      }
      decals.push(last-3,last-2,last-1,last-2,last,last-1)
    }
    return cursor*sx
  }
}
