// A set of 12 m transfer beams on fire-painted I sections. A whole
// elevation of the shed uses one copy of each mesh at each distance.
const paint=['#466356','#796447','#58676d','#735044']
export function shedKit(c){
  const upright={id:'stanchion',size:[.47,.47,c.h],colors:paint,focus:15,middle:75,far:1500,
    draw(g,lod){
      const coat=g.paint('#ffffff','section',1),web=g.paint('#ccd0cb','section',1,.687)
      const base=g.paint('#40403b','steel'),nut=g.paint('#997c5c','steel'),guard=g.paint('#d29831','section')
      if(lod===2){
        g.box([0,0,c.h*.5],[.218,.268,c.h],coat)
        return
      }
      g.box([0,0,c.h*.5],[.019,.238,c.h],web)
      for(const s of [-1,1])g.box([0,s*.128,c.h*.5],[.216,.022,c.h],coat)
      g.box([0,0,.026],[.445,.458,.052],base)
      g.box([0,0,c.h-1.159],[.334,.419,.068],web)
      for(const s of [-1,1])g.box([s*.181,0,.414],[.05,.369,.802],guard)
      if(lod===0){
        for(const x of [-.173,.173])for(const y of [-.165,.165]){
          g.rod([x,y,.052],[x,y,.089],.024,nut,6)
          g.rod([x,y,.084],[x,y,.098],.013,base,7)
        }
        for(const x of [-.18,.18])for(const z of [.287,.528])g.box([x,0,z],[.056,.373,.122],base)
        for(const y of [-.151,.151]){
          g.box([0,y,2.565],[.182,.035,.23],base,.007)
          g.box([0,y*1.14,2.565],[.149,.013,.201],web)
          g.rod([0,y*1.076,2.64],[0,y*1.076,c.h-1.42],.012,base,6,false)
        }
        for(const z of [.173,.77,1.128,3.54,6.102])g.box([0,0,z],[.168,.233,.014],web)
      }
    }}
  const truss={id:'truss',size:[.223,12,1.079],colors:paint,focus:25,middle:90,far:1500,
    draw(g,lod){
      const coat=g.paint('#e3ebe5','section',1),plate=g.paint('#eef4e2','steel',1,.731),rib=g.paint('#849087','steel')
      for(const z of [.063,1.016]){
        if(lod===2)g.box([0,0,z],[.167,12,.121],coat)
        else{
          g.box([0,0,z],[.015,12,.103],plate)
          for(const s of [-1,1])g.box([0,0,z+s*.054],[.176,12,.018],coat)
        }
      }
      const n=lod===2?6:12
      const interval=12/n
      for(let j=0;j<n;j++){
        const y=-6+j*interval,a=[0,y,j%2?.978:.101],b=[0,y+interval,j%2?.101:.978]
        if(lod===2)g.rod(a,b,.044,plate,3,false)
        else g.box([0,y+interval*.5,.5395],[.062,Math.hypot(interval,.877),.071],plate,0,
          [Math.atan2(j%2?-.877:.877,interval),0,0])
        if(lod===0){
          const z=j%2?.944:.136
          for(const s of [-1,1]){
            g.box([s*.04,y,z],[.011,.252,.114],plate)
            for(const dy of [-.085,.085])g.rod([s*.046,y+dy,z],[s*.055,y+dy,z],.017,rib,6,false)
          }
        }
      }
      if(lod===0)g.box([.092,0,.251],[.047,12,.091],rib)
    }}
  const highBay={id:'high-bay',size:[.642,.642,1.727],colors:['#ffffff'],focus:20,middle:59,far:1350,
    draw(g,lod){
      const near=lod===0,mid=lod===1,far=lod===2
      const reflector=g.paint('#b1b8aa','steel',0,.47),black=g.paint('#343836','rubber')
      const ceramic=g.paint('#cfc9a8','ceramic',0,.61),glass=g.paint('#fffdf2','light',1)
      const band=g.paint('#878476','steel',0,.63),n=near?12:mid?8:5
      if(!far){
        g.rod([0,0,.479],[0,0,1.727],.014,black,6,false)
        g.box([0,0,.413],[.166,.164,.177],ceramic,near?.016:0)
        g.box([0,0,.351],[.21,.21,.023],black)
        if(near){
          for(const z of [.378,.405,.432,.459])g.box([0,0,z],[.174,.17,.009],band)
          g.rod([-.077,.012,.421],[-.092,0,.606],.006,black,5,false)
          g.rod([-.092,0,.606],[0,0,.787],.006,black,5,false)
          g.rod([0,0,.467],[0,0,.537],.041,black,8)
          g.rod([0,0,.513],[0,0,.556],.023,ceramic,8)
        }
      }
      g.lathe([0,0,0],near?[[.32,.031],[.31,.074],[.225,.244],[.127,.318],[.094,.333],[0,.333]]:
        [[.318,.032],[.112,.329],[0,.329]],reflector,n)
      if(!far)g.lathe([0,0,0],[[.31,.014],[.321,.019],[.321,.041],[.318,.047]],band,n)
      g.lathe([0,0,0],[[0,0],[.151,.001],[.308,.017],[.312,.044]],glass,n)
      if(near){
        for(let k=0;k<4;k++){
          const phi=k*Math.PI*.5+.243
          g.box([.303*Math.cos(phi),.303*Math.sin(phi),.037],[.035,.04,.063],black,0,[0,0,phi])
        }
      }
    }}
  return {upright,truss,highBay}
}

// Compress a distant pile into adjacent silhouettes. Heights and mean
// colours are measured from the actual stack. No view of a close stack
// ever switches between this proxy and the physical instance group.
export function lotProfile(stack,id){
  const bins=Array.from({length:6},()=>({h:0,b:0,id:null}))
  let max=0
  for(const a of stack){
    if(a.item.kind==='lamp')continue
    const n=(a.o[1]<0?0:3)+(a.o[0]<-.66?0:a.o[0]>.66?2:1)
    const p=bins[n]
    if(a.Z>p.h){p.h=a.Z;p.id=a.item}
    p.b++
    max=Math.max(max,a.Z)
  }
  if(!(max>.18))return null
  return {id:'row-'+id,colors:['#ffffff'],size:[4.37,3.61,max],focus:0,middle:0,far:1300,
    draw(g){
      for(let i=0;i<6;i++)if(bins[i].b){
        const {id,h,b}=bins[i]
        const u=(i%3-1)*1.436,v=i<3?-.864:.864
        const coat=g.paint(id.colors[b%id.colors.length],'stock',0,.62)
        g.box([u,v,h*.5],[1.401,1.68,h],coat)
      }
    }}
}
