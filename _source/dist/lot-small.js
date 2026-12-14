// Unattended records, packing cases and lost property. These models are
// instanced. All the wear and stock variation is a per-instance tint.
const both=[-1,1]
const {sin,cos,PI,abs,max,min,hypot}=Math
const tau=2*PI
const leather=['#7b3423','#41382b','#254342','#283545','#583321','#335633']
const cloth=['#64694c','#844234','#544845','#41566c','#976443','#a08861']
const board=['#bd8e62','#ab7f5a','#c2966a','#b59c76','#c9a477']
const paper=['#f0e2c5','#d9c8a9','#ede6d7','#d6cbba','#e3ded2']
const bright=['#af3726','#33608c','#257260','#c4974b','#923e2e','#295a56']
const dusk=['#2a2a27','#3f4146','#2c352f','#44383b','#3a3f45']
const shade=(c,w)=>[...c.slice(0,5),c[5]*w]
const ivory=g=>g.paint('#e8ddc6','paper')
const black=g=>g.paint('#211f1d','rubber')
const brass=g=>g.paint('#c8a86c','steel')
const steel=g=>g.paint('#b7b7ae','steel')
const tint=(g,finish='paper',ambient=1)=>g.paint('#ffffff',finish,1,ambient)
const solid=([w,d,h])=>[[0,0,h*.5,w,d,h]]

// Rectangular sheet helpers take their extents, fixed coordinate, finish
// and outward normal sign. Winding is the same on the reverse side.
function panel(g,a,b,c,d,coat,flip){
  if(flip)g.quad(d,c,b,a,coat)
  else g.quad(a,b,c,d,coat)
}
function top(g,l,r,b,f,z,c,s=1){
  panel(g,[l,b,z],[r,b,z],[r,f,z],[l,f,z],c,s<0)
}
function front(g,l,r,b,t,y,c,s=-1){
  panel(g,[l,y,b],[r,y,b],[r,y,t],[l,y,t],c,s>0)
}
function side(g,l,r,b,t,x,c,s=1){
  panel(g,[x,l,b],[x,r,b],[x,r,t],[x,l,t],c,s<0)
}
function cover(g,key,x,y,z,w,d,a=.9){
  const u=w*.5,v=d*.5
  g.print(key,[[x-u,y+v,z],[x+u,y+v,z],[x+u,y-v,z],[x-u,y-v,z]],a)
}
function reverse(g,key,x,y,z,w,d,a=.9){
  const u=w*.5,v=d*.5
  g.print(key,[[x+u,y+v,z],[x-u,y+v,z],[x-u,y-v,z],[x+u,y-v,z]],a)
}
function label(g,key,x,y,z,w,h,a=.9){
  const u=w*.5,v=h*.5
  g.print(key,[[x-u,y,z+v],[x+u,y,z+v],[x+u,y,z-v],[x-u,y,z-v]],a)
}

// The boards overhang a recessed page block on three edges. The fourth
// edge carries the binding. Turn the book over to see the back board.
function volume(id,size,mass,colors,style){
  const {key,soft,linen}=style
  const [w,d,h]=size
  return {id,kind:'book',size,mass,colors,cells:solid(size),draw(g,lod){
    const c=tint(g,soft?'print':linen?'fabric':'leather')
    const page=g.paint(soft?'#dbceb0':'#efe0c1','paper',0,.91)
    const x=w*.5,y=d*.5,b=soft?.00094:.00293
    const lip=!lod?(soft?.00107:.00345):0
    const amber=brass(g)
    if(key)cover(g,key,0,0,h,w,d)
    else top(g,-x,x,-y,y,!lod?h-.00042:h,c)
    const barcode=lod===0&&key==='lotDirectory'
    top(g,-x,x,-y,y,barcode?.00047:0,shade(c,.867),-1)
    if(barcode){
      reverse(g,'lotBarcode',-.051,-.086,0,.048,.0294)
      top(g,-x+.008,x-.007,-.06,-.059,.00012,ivory(g),-1)
    }
    side(g,-y,y,0,h,-x+(!lod?.00058:0),c,-1)
    const a=lod<2?b:0
    for(const s of both){
      front(g,-x,x-lip,a,h-a,(y-lip)*s,page,s)
      if(lod===2)continue
      front(g,-x,x,0,b,y*s,c,s)
      front(g,-x,x,h-b,h,y*s,c,s)
      if(lip){
        const lo=s>0?y-lip:-y,hi=s>0?y:lip-y
        top(g,-x,x,lo,hi,b,c)
        top(g,-x,x,lo,hi,h-b,shade(c,.62),-1)
      }
    }
    side(g,-y+lip,y-lip,a,h-a,x-lip,page)
    if(lod===2)return
    side(g,-y,y,0,b,x,c)
    side(g,-y,y,h-b,h,x,c)
    if(lod)return
    top(g,x-lip,x,lip-y,y-lip,b,c)
    top(g,x-lip,x,lip-y,y-lip,h-b,shade(c,.63),-1)
    // An edition label, raised headbands and a short gilt rule at the
    // tail. The tag is flush in a small step, never outside the binding.
    const tag=soft?ivory(g):amber
    if(!key){
      const l=-x+.008
      top(g,l,l+.004,-y+.0004,y-.0004,h-.00019,shade(c,.47))
      for(const s of both){
        const at=.69*y*s
        top(g,l+.009,x-.013,at-.00088,at+.00088,h,tag)
      }
    }
    for(const s of both){
      const at=s*.755*y
      side(g,at-.0029,at+.0029,.0019,h-.0019,-x,tag,-1)
    }
    side(g,-.235*y,.4*y,b*2,h-b*2,-x+.00025,tag,-1)
  }}
}

const books=[
  volume('cloth-book',[.157,.224,.036],.642,cloth,{linen:true}),
  volume('paperback',[.111,.176,.024],.225,bright,{soft:true}),
  volume('street-directory',[.174,.232,.038],.638,['#26365d','#284067','#193453','#29416b'],{key:'lotDirectory',soft:true}),
  volume('atlas',[.246,.328,.052],2.113,leather,{key:'lotAtlas'})
]

// A rectangular punched carry with a pressed-in flap, a folded overhang
// and contrasting paper bands like the striped 54 cm storage carton.
function archive(g,lod){
  const kraft=tint(g),edge=shade(kraft,.61),fold=shade(kraft,.82)
  const stripe=g.paint('#dfdac9','paper',0,.84),inside=g.paint('#271c14','paper',0,.48)
  const x=.2655,y=.1605,z=.322,slot=.045,low=.251,high=.28
  g.box([0,0,.351],[lod?.54:.538,.33,.058],kraft,!lod?.0018:0)
  if(!lod){
    top(g,-x,x,-y,-.0012,0,fold,-1)
    top(g,-x,x,.0012,y,0,fold,-1)
    top(g,-x,x,-.0013,.0013,.00072,inside,-1)
  }else top(g,-x,x,-y,y,0,fold,-1)
  for(const s of both){
    front(g,-x,x,0,z,s*y,kraft,s)
    for(let i=0;i<7;i++){
      const centre=.075*(i-3)
      front(g,centre-.0165,centre+.0165,.002,z,s*(y+.00076),stripe,s)
    }
    g.group([0,0,0],[0,0,PI*s*.5],()=>{
      const u=-x
      if(lod===2){
        front(g,-y,y,0,z,u,kraft)
        front(g,-slot,slot,low,high,u-.00176,inside)
      }else{
        front(g,-y,y,0,low,u,kraft)
        front(g,-y,y,high,z,u,kraft)
        for(const half of both){
          front(g,half<0?-y:slot,half<0?-slot:y,low,high,u,kraft)
          side(g,u,u+.031,low,high,slot*half,inside,-half)
        }
        front(g,-slot,slot,low,high,u+.031,inside)
        top(g,-slot,slot,u,u+.031,low,shade(kraft,.125))
        top(g,-slot,slot,u,u+.031,high,edge,-1)
        if(!lod)g.quad([slot,u,high],[-slot,u,high],[-slot,u+.02,high-.005],[slot,u+.02,high-.005],shade(edge,.57))
      }
      for(const i of [-3,-1,1,3]){
        const a=i*.0382
        if(abs(i)===1&&lod!==2){
          front(g,a-.0168,a+.0168,.002,low,u-.00076,stripe)
          front(g,a-.0168,a+.0168,high,z,u-.00076,stripe)
          front(g,i<0?a-.0168:slot,i<0?-slot:a+.0168,low,high,u-.00076,stripe)
        }else front(g,a-.0168,a+.0168,.002,z,u-.00076,stripe)
      }
      if(lod)return
      // Staple ends and mitred folds on each return of the cap.
      for(const j of both){
        const x0=j*.116
        g.quad([x0,-.26952,z],[x0+.0011,-.26952,z],[j*.163+.0011,-.26952,.375],[j*.163,-.26952,.375],edge)
        for(const level of [.335,.359])
          front(g,x0-.006,x0+.006,level-.00063,level+.00063,-.27,steel(g))
      }
    })
  }
  label(g,'lotCarton',-.041,-y-.00183,.164,.298,.183)
  if(lod===2)return
  // The collar's shadow falls in a band just under the lid.
  for(const s of both){
    side(g,-y,y,z-.007,z,(x+.0015)*s,edge,s)
    front(g,-x,x,z-.007,z,(y+.0015)*s,edge,s)
  }
}


// Apply a single seven-segment digit to a planar surface. The shoes'
// size is stamped in the same angular numerals as the old clock lens.
function numeral(g,n,x,y,z,h,w,c){
  const light=[119,36,93,109,46,107,123,37,127,111][n]
  const t=h*.074
  for(let i=0;i<7;i++){
    if(!(light&(1<<i)))continue
    if(i%3===0){
      const zz=z+h*(.5-i/6)
      front(g,x-w*.5+t*.45,x+w*.5-t*.45,zz-.5*t,zz+.5*t,y,c)
    }else{
      const k=x+(i%3===1?-.5:.5)*w,b=z+(i<3?.25:-.25)*h
      front(g,k-t*.5,k+t*.5,b-.25*h+t*.6,b+.25*h-t*.6,y,c)
    }
  }
}

function shoe(g,lod){
  const ink=tint(g,'print'),green=shade(ink,.55),size=ivory(g)
  const gold=g.paint('#ecd596','print'),tweed=black(g),rule=g.paint('#aa4b34','print')
  const x=.164,y=.1,h=.125,z=.067
  g.box([0,0,z*.5],[.32,.192,z],green,!lod?.0018:0)
  g.box([0,0,(z+h-.0007)*.5],[.328,.198,h-z-.0007],ink,!lod?.0012:0)
  // Three inclined silk-screen bars continue from the rear across the
  // lid, ending on the lip on the long side of the shoe carton.
  for(const [a,w] of [[-.028,.012],[-.008,.012],[.012,.035]]){
    const u=a+.042,b=a-.102
    g.quad([a,-.099,h],[a+w,-.099,h],[b+w,.099,h],[b,.099,h],gold)
    g.quad([u,-y,z],[u+w,-y,z],[a+w,-y,h],[a,-y,h],gold)
    g.quad([b+w-.026,.1,z],[b-.026,.1,z],[b,.1,h],[b+w,.1,h],gold)
  }
  if(lod<2){
    for(const s of both){
      g.group([0,0,0],[0,0,s*.5*PI],()=>{
        front(g,-.079,.024,.009,.057,-.1608,size)
        front(g,-.079,-.061,.009,.057,-.16142,rule)
        if(lod)return
        numeral(g,4,-.038,-.16156,.033,.026,.014,tweed)
        numeral(g,2,-.019,-.16156,.033,.026,.014,tweed)
        front(g,-.008,.016,.018,.019,-.16142,tweed)
        front(g,-.008,.016,.023,.024,-.16142,tweed)
        // Silver staples securing the pasteboard returns.
        for(const t of both){
          const a=t*.083
          front(g,a-.006,a+.006,.026,.027,-.16154,steel(g))
          front(g,a-.006,a+.006,.042,.043,-.16154,steel(g))
        }
      })
      front(g,-.159,.159,z-.0034,z,s*.097,shade(green,.42),s)
    }
  }
}

// Clear parcel tape over the slit between two individually folded flaps.
// Do the bottom as well: the parcel is often resting on its side.
function sealed(g,lod){
  const card=tint(g),edge=shade(card,.53),join=g.paint('#432f20','paper')
  const tape=g.paint('#bfa383','vinyl',.24,.94)
  const x=.202,y=.152,h=.258
  for(const s of both){
    const z=s>0?h:0
    front(g,-.201,.201,0,h,s>0?y:.001-y,card,s)
    side(g,.001-y,y,0,h,.201*s,card,s)
    top(g,-.201,.201,.001-y,-.026,z,card,s)
    top(g,-.201,.201,.025,y,z,card,s)
    if(lod===2)top(g,-x,x,-.026,.025,z,tape,s)
    else{
      top(g,-x,x,-.026,-.00095,z,tape,s)
      top(g,-x,x,.00095,.025,z,tape,s)
    }
    if(lod<2){
      top(g,-x+.001,x-.001,-.0012,.0012,z-.00045*s,join,s)
      for(const t of both){
        const p=t*x
        side(g,-.026,.025,s>0?h-.086:0,s>0?h:.052,p,tape,t)
        if(lod===0){
          side(g,.025,y,Math.abs(z-.0026),Math.abs(z-.0044),p-.0002*t,edge,-s*t)
          side(g,-y,-.026,Math.abs(z-.0026),Math.abs(z-.0044),p-.0002*t,edge,-s*t)
        }
      }
    }
  }
  label(g,'lotCartonB',.011,-y,.13,.245,.15)
}

const boxes=[
  {id:'archive-box',kind:'box',size:[.54,.33,.38],mass:9.3,colors:board,
    cells:[[0,0,.161,.531,.321,.322],[0,0,.351,.54,.33,.058]],draw:archive},
  {id:'shoe-box',kind:'box',size:[.328,.2,.125],mass:.82,colors:['#317a95','#425980','#a63825','#346154','#653336'],
    cells:[[0,0,.0335,.32,.192,.067],[0,0,.096,.328,.2,.058]],draw:shoe},
  {id:'parcel',kind:'box',size:[.404,.304,.258],mass:5.7,colors:board,
    cells:solid([.404,.304,.258]),draw:sealed}
]


// Long and upright ribs have no end caps where they meet a frame. Both
// walls are complete, allowing light through the punched-out channels.
function rib(g,l,r,b,t,y,d,ink,vertical=false){
  front(g,l,r,b,t,y,ink)
  front(g,l,r,b,t,y+d,shade(ink,.78),1)
  if(vertical){
    side(g,y,y+d,b,t,l,ink,-1)
    side(g,y,y+d,b,t,r,ink)
  }else{
    top(g,l,r,y,y+d,t,ink)
    top(g,l,r,y,y+d,b,shade(ink,.69),-1)
  }
}

function carrier(id,size,mass,colors,bottles){
  const [w,d,h]=size
  const x=w*.5,y=d*.5,B=.016,wall=.014,H=bottles?h:h-.043
  const cells=[[0,0,.008,w-.012,d-.012,B]]
  for(const s of both){
    cells.push([s*(x-.007),0,(B+h)*.5,wall,d,h-B])
    cells.push([0,s*(y-.007),(H+B)*.5,w-2*wall,wall,H-B])
  }
  if(bottles){
    for(const i of [-1,0,1])cells.push([i*(w-.028)/4,0,.071,.005,d-.028,.11])
    for(const s of both)cells.push([0,s*(d-.028)/6,.0705,w-.028,.005,.109])
  }
  return {id,kind:'crate',size,mass,colors,cells,com:[0,0,.44*h],draw(g,lod){
    const c=tint(g,'plastic'),web=shade(c,.78),low=shade(c,.58)
    if(!lod){
      // Underside stacking lip and drain ribs. No false flat bottom in
      // the close mesh, even with the whole crate upside down.
      g.box([0,0,.011],[w-.012,d-.012,.01],low)
      for(const s of both){
        rib(g,-x+.006,x-.006,0,.006,s*(y-.010)-.004,.008,web)
        g.group([0,0,0],[0,0,s*PI*.5],()=>rib(g,.014-y,y-.014,0,.006,.006-x,.008,web))
      }
      for(const i of [-1,0,1])
        rib(g,-x+.014,x-.014,0,.006,i*(d-.028)/4-.002,.004,web)
      for(const i of [-1,0,1]){
        const at=i*(w-.028)/4
        for(const s of both)side(g,.014-y,y-.014,.0003,.006,at+.002*s,web,s)
        top(g,at-.002,at+.002,.014-y,y-.014,.0003,web,-1)
      }
    }else g.box([0,0,.008],[w-.012,d-.012,.016],web)
    for(const a of [0,1,2,3]){
      const end=a%2===1,span=end?y:x-wall,Y=end?-x:-y,tall=end?h:H
      const inset=bottles?.039:.025,L=span-inset,post=tall-.025
      const lo=bottles?.124:.192
      const mid=bottles?lo:end?tall-.062:post
      g.group([0,0,0],[0,0,a*PI*.5],()=>{
        if(lod===2){
          if(!bottles){
            rib(g,-span,span,B,tall,Y,wall,web)
            if(end)for(const s of both)side(g,Y,Y+wall,B,tall,span*s,c,s)
            return
          }
          front(g,-span,span,B,lo,Y,web)
          top(g,-span,span,Y,Y+wall,lo,c)
          for(const s of both){
            const u=(span-.026)*s
            front(g,u-.026,u+.026,lo,post,Y,c)
          }
          rib(g,-span,span,post,tall,Y,wall,c)
          if(end)for(const s of both)side(g,Y,Y+wall,post,tall,span*s,c,s)
          return
        }
        // Rim, hand grip, two stacking shoulders and a pair of fluted
        // uprights in the wider openings on the bottle carrier.
        rib(g,-span,span,post,tall,lod?Y:Y+.00086,lod?wall:wall-.00086,c)
        for(const s of both){
          if(end)side(g,lod?Y:Y+.00086,Y+wall,post,tall,span*s,c,s)
          if(!bottles&&!end&&!lod){
            // The carry rises out of the side rail on two short gussets.
            const x=span*s,v=x-.027*s,u=Y+.0016,t=Y+wall-.001
            const f=q=>[v,q,H],a=q=>[x,q,H],b=q=>[x,q,h-.012]
            if(s>0){
              g.tri(f(u),a(u),b(u),c)
              g.tri(f(t),b(t),a(t),web)
            }else{
              g.tri(f(u),b(u),a(u),c)
              g.tri(f(t),a(t),b(t),web)
            }
            panel(g,f(u),b(u),b(t),f(t),c,s<0)
          }
          const l=s<0?-span:L,r=s<0?-L:span
          rib(g,l,r,B,post,Y+.0013,wall-.0013,c,true)
          if(!lod){
            for(const z of [B+.012,post-.035]){
              const u=s*(L+.5*inset)
              const pitch=.0024
              g.quad([u-.003,Y+.00082,z-pitch],[u+.003,Y+.00082,z-pitch],
                [u+.003,Y+.00082,z+pitch],[u-.003,Y+.00082,z+pitch],low)
            }
          }
        }
        if(bottles){
          rib(g,-L,L,B,lo,Y+.004,.007,web)
          for(const z of [B+.001,lo-.004]){
            if(!lod)rib(g,-L,L,z,z+.003,Y,.004,c)
          }
          if(!end)for(const s of both){
            const x=.075*s
            rib(g,x-.01,x+.01,lo,post,Y,wall,c,true)
          }
          if(!lod){
            // Raised moulding along both edges of the hand hold.
            for(const z of [post+.001,tall-.004])
              front(g,-L,L,z,z+.0025,Y,web)
            for(const s of both){
              const centre=s*(span-inset*.5)
              for(let i=0;i<5;i++){
                const u=centre+(i-2)*.0046
                front(g,u-.00085,u+.00085,.092,.13,Y+.00074,low)
              }
            }
          }
        }else{
          const edge=.026,n=end?(lod?8:11):(lod?13:19),pitch=2*L/n
          rib(g,-L,L,B,edge,Y,wall,web)
          rib(g,-L,L,lo,mid,Y,wall,c)
          if(end){
            if(lod)for(const s of both){
              front(g,s<0?-L:.055,s<0?-.055:L,mid,post,Y,c)
            }else{
              rib(g,-L,-.055,mid,post,Y,wall,c,true)
              rib(g,.055,L,mid,post,Y,wall,c,true)
              for(const s of both){
                for(const z of [mid,post]){
                  const x=.055*s,dz=z===mid?.008:-.008
                  const u=x-.009*s
                  if(s*dz>0)g.tri([x,Y,z],[x,Y,z+dz],[u,Y,z],c)
                  else g.tri([x,Y,z],[u,Y,z],[x,Y,z+dz],c)
                  panel(g,[u,Y,z],[x,Y,z+dz],[x,Y+wall,z+dz],[u,Y+wall,z],c,s*dz<0)
                }
              }
            }
          }
          for(let i=0;i<n;i++){
            const l=-L+pitch*(i+.22),r=l+.56*pitch
            if(!lod)rib(g,l,r,edge,lo,Y+.004,.0062,web,true)
            else front(g,l,r,edge,lo,Y+.004,web)
          }
          for(const z of [.076,.132]){
            if(!lod)rib(g,-L,L,z,z+.005,Y,.013,c)
            else front(g,-L,L,z,z+.006,Y,c)
          }
        }
      })
    }
    if(!bottles)return
    for(const a of cells.slice(5)){
      if(!lod)g.box(a.slice(0,3),a.slice(3),web)
      else if(a[3]<a[4]){
        side(g,-a[4]/2,a[4]/2,B,.126,a[0],web)
        if(lod===1)top(g,a[0]-.0025,a[0]+.0025,-a[4]/2,a[4]/2,.126,c)
      }else{
        front(g,-a[3]/2,a[3]/2,B,.125,a[1],web)
        if(lod===1)top(g,-a[3]/2,a[3]/2,a[1]-.0025,a[1]+.0025,.125,c)
      }
    }
  }}
}

const crates=[
  carrier('open-tote',[.543,.354,.278],1.21,['#b74a3b','#518357','#36698a','#af782b','#5b4434'],false),
  carrier('bottle-crate',[.41,.279,.24],1.57,['#9e3026','#21624c','#36599a','#b18521','#772321'],true)
]


// A hollow lever-arch file. Follow the steel loops through the lid's two
// keeper slots, or look into the empty file through the finger ring.
function archFile(g,lod){
  const c=g.paint('#f5eee4','fabric',.895,.9),spine=shade(tint(g,'vinyl'),.82)
  const liner=g.paint('#bab7aa','paper',0,.76)
  const metal=g.paint('#c8c8c4','chrome'),holes=black(g)
  const x=.036,y=.142,h=.318,inset=-.138
  const p=.0352,q=.0323,hole=.059,R=.014
  label(g,'lotFile',0,-y,.196,.041,.205)
  if(lod===2){
    g.box([0,-.1395,.159],[.072,.003,h],spine)
    for(const s of both)g.box([s*.0343,.002,.159],[.0034,.28,h],c)
    return
  }
  top(g,-x,x,-.1413,inset,h,spine)
  top(g,-x,x,-.1413,inset,0,spine,-1)
  for(const s of both){
    side(g,-.1413,inset,0,h,s*x,spine,s)
    const v=s<0?-.1413:inset,ink=s<0?spine:liner
    front(g,-x,x,0,hole-x,v,ink,s)
    front(g,-x,x,hole+x,h,v,ink,s)
    // Project the surrounding annulus onto a square. Its corners coincide
    // with multiples of 45 degrees at both retained levels of detail.
    const n=lod?8:16
    for(let i=0;i<n;i++){
      const a=i*tau/n,b=(i+1)*tau/n
      const on=(theta,j,r)=>[r*cos(theta),j,hole+r*sin(theta)]
      const out=t=>on(t,v,x/max(abs(cos(t)),abs(sin(t))))
      const A=on(a,v,R+.0027),B=on(b,v,R+.0027)
      const u=s<0?-y:inset
      panel(g,out(a),out(b),B,A,ink,s>0)
      panel(g,A,B,on(b,u,R),on(a,u,R),metal,s>0)
      if(s<0)g.quad(on(a,u,R),on(b,u,R),on(b,inset,R),on(a,inset,R),shade(metal,.47))
    }
    const vOut=s*p,vIn=s*q
    top(g,min(vOut,vIn),max(vOut,vIn),inset,y,h,c)
    top(g,min(vOut,vIn),max(vOut,vIn),inset,y,0,c,-1)
    front(g,min(vOut,vIn),max(vOut,vIn),0,h,y,c,1)
    if(s<0||lod){
      side(g,inset,y,0,h,vOut,c,s)
      side(g,inset,y,0,h,vIn,liner,-s)
    }else{
      const L=-.110,U=-.076
      for(const [x,ink,f] of [[p,c,1],[q,liner,-1]]){
        side(g,inset,L,0,h,x,ink,f)
        side(g,U,y,0,h,x,ink,f)
        for(const [b,t] of [[0,.115],[.123,.195],[.203,h]])side(g,L,U,b,t,x,ink,f)
      }
      for(const centre of [.119,.199]){
        const b=centre-.004,t=centre+.004
        top(g,q,p,L,U,b,metal)
        top(g,q,p,L,U,t,metal,-1)
        front(g,q,p,b,t,L,metal,1)
        front(g,q,p,b,t,U,metal)
        for(const k of both){
          const z=k>0?t:b,u=k>0?U:L
          side(g,L-.001,U+.001,z-.00092,z+.00092,.03583,metal)
          side(g,u-.001,u+.001,b+.00092,t-.00092,.03583,metal)
        }
      }
    }
    if(!lod)side(g,inset,inset+.006,0,h,s*.03576,spine,s)
  }
  g.box([-.0304,-.093,.159],[.0038,.044,.126],steel(g))
  for(const z of [.119,.199]){
    if(lod){
      g.box([.002,-.093,z],[.066,.026,.0044],metal)
      side(g,-.109,-.077,z-.004,z+.004,.03561,holes)
    }else{
      const arch=[[-.03,-.104],[.028,-.104],[.0316,-.102],[.0334,-.099],
        [.0334,-.087],[.0316,-.084],[.028,-.082],[-.03,-.082]]
      for(let i=1;i<arch.length;i++)
        g.rod([...arch[i-1],z],[...arch[i],z],.00176,metal,6,false)
      for(const u of [-.106,-.08])
        g.rod([-.03529,u,z],[-.03599,u,z],.0032,steel(g),8)
    }
  }
  if(lod)return
  g.box([-.024,-.093,.159],[.01,.028,.027],metal)
  g.rod([-.024,-.093,.159],[-.01,-.093,.078],.00186,metal,6,false)
  g.box([-.01,-.093,.074],[.006,.011,.022],holes,.001)
}

const files=[
  {id:'ring-file',kind:'file',size:[.072,.284,.318],mass:.417,colors:[...dusk,'#b33a29','#334f75','#35745b'],
    com:[-.004,-.027,.158],cells:[
      [0,-.14,.159,.072,.004,.318],[-.0343,.002,.159,.0034,.28,.318],
      [.0343,.002,.159,.0034,.28,.318],[0,-.093,.156,.065,.044,.131],
      [-.012,-.093,.08,.011,.012,.036]
    ],draw:archFile}
]


// Folded A4 folder. The back covers a wider area than the front. Its
// index tab is part of the stock and peeks out beyond the loose sheets.
function manila(g,lod){
  const card=tint(g),edge=shade(card,.7),dark=shade(card,.32)
  const copy=ivory(g),filePaper=g.paint('#dbd6cd','paper')
  const x=.124,y=.166,l=.105,b=.00087
  g.box([-.0088,0,b*.5],[.2276,.332,b],edge)
  g.box([-.0123,0,lod?.0186:.01824],[.2206,.332,.0008],card)
  g.box([-.1233,0,.0095],[.0014,.332,.019],edge)
  // Die-cut step on the index tab.
  const at=[l,.049,.00086],a=[x,.054,.00086],p=[x,.152,.00086],q=[l,.157,.00086]
  g.quad(at,a,p,q,card)
  g.quad([l,.157,0],[x,.152,0],[x,.054,0],[l,.049,0],edge)
  if(lod===2){
    g.box([-.004,0,.0095],[.217,.316,.0171],copy)
    return
  }
  g.box([-.002,0,.0055],[.222,.317,.009],filePaper)
  g.box([-.005,.002,.0139],[.216,.314,.008],copy)
  if(lod)return
  side(g,.054,.152,0,b,x,edge)
  top(g,.108,.122,.061,.14,.00142,copy)
  for(const [a,b] of [[-.115,-.024],[-.015,.042]]){
    top(g,.101,.114,a,b,.012,g.paint(a<-.1?'#9d573c':'#5c865e','paper'))
  }
  top(g,.094,.108,-.161,.145,.016,g.paint('#d6d3c8','paper'))
  for(let i=0;i<4;i++){
    const u=-.118+i*.004
    top(g,u,u+.00095,-y,y,.019,dark)
  }
  // Old cotton treasury tag, with a metal bar at each end.
  for(const s of both){
    const u=-.084,v=s*.057
    g.rod([u,v,.01865],[u,v,.01883],.0035,dark,8)
    top(g,u-.009,u+.009,v-.0013,v+.0013,.019,steel(g))
  }
}

function bundle(id,size,mass,magazine){
  const [w,d,h]=size,key=magazine?'lotMagazine':'lotNews'
  const x=w*.5,y=d*.5
  return {id,kind:'paper',size,mass,colors:paper,cells:solid(size),draw(g,lod){
    const stock=tint(g),strap=g.paint('#c1af83','fabric'),ink=g.paint('#4b423b','print')
    const backs=['#5f735a','#b26451','#ecdecb','#6a8491','#b58968','#496276','#9a5148','#5f6b48','#956c49']
    const n=lod===2?1:lod===1?3:magazine?9:7
    const l=magazine?0:.0008
    for(let i=0;i<n;i++){
      const high=i===n-1
      const a=l+(h-2*l)*i/n,b=l+(h-2*l)*(i+1)/n-(high?0:.00006)
      const off=high||!i?0:[0,-.002,.003,-.003,.001,.0035,-.0017,-.002,.002][i]
      const f=abs(off),u=f?(i%2===0?f:-f):0
      const c=shade(stock,.99-(i%3)*.102)
      const left=-x+f+off,right=x-f+off,near=-y+f+u+l,far=y-f+u-l
      if(high)cover(g,key,0,0,b,w,d)
      else top(g,left,right,near,far,b,c)
      if(magazine&&!i&&lod<2){
        // A short house advert and subscription barcode on the reverse.
        top(g,left,right,near,far,.00051,stock,-1)
        reverse(g,'lotAdvert',0,.025,0,.19,.1772)
        reverse(g,'lotBarcode',.063,-.11,0,.046,.0282)
        for(const y of [-.076,.125])
          top(g,-.095,.095,y-.001,y+.001,.00012,g.paint('#8a4331','print'),-1)
      }else top(g,left,right,near,far,a,shade(c,.84),-1)
      side(g,near,far,a,b,right,c)
      front(g,left,right,a,b,far,c,1)
      if(magazine){
        const spine=g.paint(backs[i],'print')
        side(g,near,far,a,b,left+(!lod?.00046:0),spine,-1)
        front(g,left,right,a,b,near,c)
        if(!lod)for(const j of [1,2]){
          const v=y*(.92-.09*j)+u
          side(g,v-.005,v+.005,a+.00091,b-.00091,left,ink,-1)
        }
      }else{
        side(g,near,far,a,b,left,c,-1)
        if(lod)front(g,left,right,a,b,near,c)
        else{
          // Compress the folded edge of each issue beneath the ties.
          front(g,left,right,a,b-.0016,near,c)
          g.quad([left,near,b-.0016],[right,near,b-.0016],[right,near+.0014,b],
            [left,near+.0014,b],shade(c,.46))
        }
      }
    }
    if(!magazine){
      for(const s of both){
        const at=.073*s,r=.00155
        top(g,at-r,at+r,-y,y,h,strap)
        top(g,at-r,at+r,-y,y,0,strap,-1)
        for(const j of both)front(g,at-r,at+r,0,h,y*j,strap,j)
      }
    }
  }}
}

const paperLots=[
  {id:'paper-folder',kind:'file',size:[.248,.332,.019],mass:.724,colors:['#dcab5d','#996544','#868757','#b68e57','#e8bf7b'],
    cells:[
      [-.013,0,.0095,.222,.332,.019],[-.0088,0,.000435,.2276,.332,.00087],
      [.1145,.103,.00043,.019,.108,.00086],[-.002,0,.009,.222,.318,.017]
    ],draw:manila},
  bundle('broadsheet',[.306,.408,.036],1.66,false),
  bundle('magazine-bundle',[.21,.28,.072],2.65,true)
]


// Elongated clock-radio case. The curve is in the extrusion, so the lens
// is still rounded and the cabinet still casts a proper edge when tipped.
function capsule(g,x,y,z,r,n,c,d=0,rear=null){
  const ring=[]
  for(const s of [1,-1]){
    for(let i=0;i<=n;i++){
      const a=PI*(i/n-.5)
      const normal=[s*cos(a),0,s*sin(a)]
      ring.push({p:[s*(x-r)+r*normal[0],y,z+r*normal[2]],normal})
    }
  }
  for(let i=0;i<ring.length;i++){
    const {p:a,normal:A}=ring[i],{p:b,normal:B}=ring[(i+1)%ring.length]
    g.tri([0,y,z],a,b,c)
    if(d){
      const u=[a[0],y+d,a[2]],v=[b[0],y+d,b[2]]
      g.quad(a,u,v,b,c,[A,A,B,B])
      g.tri([0,y+d,z],v,u,rear||c)
    }
  }
}

function grille(g,x,y,z,w,d,n,cut,lip){
  const step=d/n
  for(let i=0;i<n;i++){
    const u=y-d*.5+(i+.3)*step
    top(g,x-w*.5,x+w*.5,u,u+step*.397,z,cut)
  }
  if(lip){
    const tiles=Math.round(w/(step*1.1))
    for(let i=0;i<tiles;i++){
      const u=x-w*.5+(i+.21)*w/tiles
      top(g,u,u+w/tiles*.62,y-d*.5,y+d*.5,z+.00027,lip)
    }
  }
}

function band(g,fm,x,y,z,h,c){
  const line=(u,v,a,b)=>stroke(g,x+u*h,z+v*h,x+a*h,z+b*h,.138*h,y,c)
  line(0,0,0,1)
  line(0,1,.71,1)
  line(0,.52,fm?.5:.71,.52)
  if(!fm)line(.71,0,.71,1)
  line(1,0,1,1)
  line(1,1,1.42,.4)
  line(1.42,.4,1.84,1)
  line(1.84,1,1.84,0)
}

function clockRadio(g,lod){
  const c=tint(g,'plastic'),edge=shade(c,.74),buttons=shade(c,.97)
  const lens=g.paint('#151519','glass'),dial=g.paint('#ddd8cc','print')
  const plastic=black(g),ink=g.paint('#46393c','print'),keypad=g.paint('#959196','plastic')
  const dark=g.paint('#451f27','glass'),faint=g.paint('#814548','glass'),red=g.paint('#b33931','print')
  const n=lod===2?4:lod?6:10
  // Injection-moulded housing, chassis foot and smoke acrylic window.
  if(lod)g.box([0,0,.0015],[.15,.116,.003],plastic)
  else{
    g.box([0,0,.00185],[.15,.116,.0023],edge)
    for(const s of both)top(g,-.073,.073,.052*s-.004,.052*s+.004,0,plastic,-1)
    top(g,.008,.069,-.041,.035,.00032,keypad,-1)
    top(g,.034,.045,.029,.035,.00008,ink,-1)
    for(let i=0;i<11;i++){
      const y=-.034+i*.0066
      top(g,-.062,-.01,y,y+.002,.00029,ink,-1)
    }
  }
  capsule(g,.107,-.069,.033,.03,n,c,lod?.14:.138,edge)
  capsule(g,.1049,-.06973,.033,.02791,n,lens)
  front(g,-.085,-.009,.022,.044,-.07033,dark)
  front(g,.008,.088,.031,.035,-.07035,dial)
  front(g,.044,.048,.03,.036,-.071,red)
  g.box([0,-.025,.06466],[.144,.064,.00332],c,lod?0:.0015)
  if(lod===2){
    g.box([0,-.026,.06766],[.09,.038,.00268],buttons)
    return
  }
  // With no mains feed only the red filter and dormant segment faces
  // are visible. The mechanical clocks in this collection agree.
  for(const [x,n] of [[-.075,1],[-.059,2],[-.036,0],[-.02,4]])
    numeral(g,n,x,-.07097,.033,.0154,.0084,faint)
  for(const z of [.0295,.0365])front(g,-.0488,-.046,z-.001,z+.001,-.07097,faint)
  grille(g,0,.037,.06338,.121,.05,lod?8:19,shade(c,.48),lod?null:c)
  top(g,-.0713,.0713,-.041,.006,.06656,keypad)
  // Wide snooze paddle at the front edge, a four-position slide switch
  // and a row of individual recessed keys for setting clock and alarm.
  top(g,-.0425,.0425,-.055,-.0423,.06651,ink)
  g.box([0,-.04865,.0673],[.0835,.011,.00263],buttons)
  top(g,-.048,.048,-.035,-.024,.06689,plastic)
  g.box([.013,-.0295,.06759],[.038,.0095,.00222],c)
  g.box([-.037,-.0295,.06774],[.019,.0095,.00252],buttons)
  for(const x of [-.04,-.02,-.005,.016,.041]){
    if(lod)top(g,x-.004,x+.004,-.015,-.008,.0672,buttons)
    else{
      top(g,x-.0045,x+.0045,-.0155,-.0075,.06691,ink)
      g.box([x,-.0115,.06774],[.00776,.0068,.00252],buttons)
    }
  }
  if(lod)return
  for(let i=0;i<18;i++){
    const x=-.004+i*.00197
    top(g,x,x+.00085,-.0338,-.0252,.069,edge)
  }
  band(g,true,-.0046,-.07084,.0381,.006,dial)
  band(g,false,-.0046,-.07084,.0224,.006,dial)
  // AM tick scale below the carriage and FM frequency figures above.
  for(let i=0;i<=24;i++){
    const x=.009+i*.00318
    front(g,x-.00029,x+.00029,i%4?.0277:.025,.029,-.07075,dial)
  }
  for(const [u,label] of [[.013,'88'],[.033,'94'],[.053,'100'],[.076,'106']]){
    for(let i=0;i<label.length;i++)
      numeral(g,+label[i],u+.0041*(i-(label.length-1)*.5),-.07063,.0416,.0056,.00284,dial)
  }
  // The unglamorous side, visible when the radio falls towards the lens.
  front(g,-.041,.043,.018,.05,.0696,keypad,1)
  front(g,-.012,.013,.024,.044,.0703,plastic,1)
  for(const s of both){
    g.rod([s*.006,.07036,.034],[s*.006,.071,.034],.0021,steel(g),6)
    for(let i=0;i<6;i++){
      const z=.021+i*.0046
      front(g,s*.07-.017,s*.07+.017,z,z+.0014,.06974,ink,1)
    }
  }
}


// Short strokes in the plane of the clock. The light material is the
// painted luminous inset in each hand, never an emissive light source.
function stroke(g,x,z,u,v,t,y,c){
  const k=.5*t/hypot(v-z,u-x),a=k*(z-v),b=k*(u-x)
  g.quad([x-a,y,z-b],[u-a,y,v-b],[u+a,y,v+b],[x+a,y,z+b],c)
}
function roman(g,text,x,y,z,c){
  const w=.0044
  for(let i=0;i<text.length;i++){
    const u=x+w*(i-(text.length-1)*.5)
    switch(text[i]){
      case 'I':
        front(g,u-.00042,u+.00042,z-.003,z+.003,y,c)
        break
      case 'V':
        for(const s of both)stroke(g,u,z-.003,u+.00175*s,z+.003,.00077,y,c)
        break
      case 'X':
        for(const s of both)stroke(g,u-.00175*s,z-.003,u+.00175*s,z+.003,.00077,y,c)
        break
    }
  }
}

function travel(g,lod){
  const c=tint(g,'plastic'),inner=shade(c,.7),silver=steel(g),chrome=g.paint('#cdcac4','chrome')
  const cast=g.paint('#b6aca0','steel'),blackInk=black(g),red=g.paint('#aa2a24','print')
  const luminous=g.paint('#dfe7b2','print'),face=g.paint('#ebe2cf','print')
  const rim=g.paint('#8f7648','steel'),speaker=g.paint('#66615b','steel')
  const w=.174,d=.116,H=.137,B=.034,m=.086
  const b=lod?0:.0023
  g.box([0,0,B*.5],[w,d,B],c,b)
  g.box([0,.0436,(H+B)*.5],[w,.0272,H-B],c,b)
  // Brushed insert and black enamel lip surrounding the clock dial.
  front(g,-.079,.079,.041,.131,.02953,inner)
  top(g,-.077,.077,-.048,.024,.0345,inner)
  top(g,-.074,.074,-.046,.023,.0349,cast)
  top(g,-.073,.032,-.045,.022,.03519,silver)
  if(lod===2){
    front(g,-.075,.075,.044,.128,.0289,rim)
    front(g,-.073,.073,.046,.126,.02836,face)
    front(g,-.0012,.0012,m,m+.029,.027,blackInk)
    stroke(g,0,m,.009,m+.017,.0037,.0268,blackInk)
    return
  }
  g.box([0,.02726,.086],[.15,.00548,.084],rim)
  front(g,-.073,.073,.046,.126,.02406,face)
  const numbers=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']
  for(let i=0;i<12;i++){
    const a=sin(i*PI/6),b=cos(i*PI/6)
    stroke(g,a*.038,m+b*.0165,a*.051,m+b*.0227,.00071,.02334,blackInk)
    if(!lod)roman(g,numbers[i],a*.062,.02339,m+b*.032,blackInk)
  }
  if(!lod){
    for(let i=0;i<60;i++){
      if(i%5===0)continue
      const a=i*PI/30,x=.039*sin(a),z=m+.018*cos(a)
      front(g,x-.00046,x+.00046,z-.0005,z+.0005,.0234,blackInk)
    }
  }
  for(const [a,r,t,y] of [[PI/90,.017,.0048,.02283],[2*PI/15,.028,.0037,.02234]]){
    const u=sin(a)*r,v=cos(a)*r
    stroke(g,-u*.13,m-v*.13,u,m+v,t,y,blackInk)
    stroke(g,u*.3,m+v*.3,u*.88,m+v*.88,t*.46,y-.00024,luminous)
  }
  stroke(g,-.005,m+.002,.024,m-.012,.0013,.02183,red)
  g.rod([0,.0223,m],[0,.0214,m],.003,chrome,lod?5:8)
  // Alternating halves of the metal piano hinge. Keep the end barrels
  // visible as the case is turned.
  for(const x of [-.061,-.02,.02,.061])
    g.rod([x-.009,.027,.035],[x+.009,.027,.035],.0033,chrome,lod?5:8)
  for(const y of [-.029,.005]){
    g.rod([.054,y,.035],[.054,y,.036],.0116,blackInk,lod?6:10)
    if(!lod){
      g.rod([.054,y,.036],[.054,y,.0366],.01064,chrome,12)
      top(g,.0535,.0545,y+.001,y+.01,.037,blackInk)
      g.rod([.0775,y,.03462],[.0775,y,.0364],.0093,blackInk,10)
      for(let i=-2;i<=2;i++){
        const v=y+.00221*i
        top(g,.078,.085,v-.00036,v+.00036,.03665,speaker)
      }
      g.group([.034,y-.002,.0354],[-PI*.5,0,0],()=>band(g,y<0,0,0,0,.004,blackInk))
    }
  }
  grille(g,-.0205,-.0115,.03551,.101,.063,lod?7:22,speaker,lod?null:silver)
  if(lod)return
  top(g,.033,.074,-.0127,-.0116,.03552,blackInk)
  // Hasp and opposite latch, a small turning key in the rear battery
  // panel and the scored perimeter of the lid.
  g.box([0,.027,.129],[.013,.003,.0048],chrome)
  top(g,-.007,.007,-.054,-.05,.03455,blackInk)
  front(g,-.061,.061,.053,.117,.05754,inner,1)
  front(g,-.057,.057,.056,.114,.05788,c,1)
  g.rod([0,.05788,.085],[0,.05796,.085],.0058,rim,10)
  front(g,-.004,.004,.0845,.0855,.058,blackInk,1)
  for(const s of both){
    const x=.067*s
    g.rod([x,.0572,.085],[x,.05784,.085],.0023,chrome,6)
    front(g,x-.0015,x+.0015,.08465,.08535,.058,blackInk,1)
  }
}



// The drum clock has painted vanes, with a seam through the numbers.
// The outlines of the four characters follow the contact-printed style
// of the mechanical indicators, independent of the later LED segments.
function vane(g,n,x,z,y,paper){
  const w=.0031
  const path=ps=>{
    for(let i=1;i<ps.length;i++){
      const [u,v]=ps[i-1],[a,b]=ps[i]
      const f=.47/hypot(a-u,b-v)
      const dx=(a-u)*f,dz=(b-v)*f
      stroke(g,x+(u-dx)*.001,z+(v-dz)*.001,x+(a+dx)*.001,z+(b+dz)*.001,w,y,paper)
    }
  }
  if(n===1){
    path([[-4.5,6],[1,9.1],[1,-10]])
    path([[-4.5,-9.6],[5,-9.6]])
  }else if(n===2){
    path([[-6,5.6],[-4,9],[2.5,9.7],[5.1,8.2],[5.9,5.4],[5,1.3],[-5.7,-9.5],[6,-9.5]])
  }else if(n===0){
    for(let i=0;i<14;i++){
      const a=i*tau/14,b=(i+1)*tau/14
      const f=(t,r)=>[x+.0063*cos(t)*r,y,z+.0099*sin(t)*r]
      g.quad(f(a,1.11),f(b,1.11),f(b,.73),f(a,.73),paper)
    }
  }else{
    path([[3,-11],[3,10],[2,10],[-6.3,-4.2],[6.5,-4.2]])
  }
}

function flipRadio(g,lod){
  const c=tint(g,'wood'),chrome=steel(g),dial=g.paint('#4b515a','glass')
  const border=g.paint('#565660','plastic'),screen=g.paint('#5d565e','glass')
  const pale=g.paint('#f0ead9','print'),ink=black(g),red=g.paint('#cf6046','print')
  const back=g.paint('#ae8658','paper')
  for(const s of both)g.box([s*.105,.003,.0035],[.022,.112,.007],ink)
  g.box([0,.004,.0555],[.283,.136,.097],c,lod?0:.0035)
  front(g,-.138,.138,.01,.101,-.06475,chrome)
  front(g,-.134,.134,.015,.098,-.0651,ink)
  front(g,-.126,.013,.024,.091,-.06562,screen)
  front(g,-.135,.135,.012,.1,lod?.074:.0727,back,1)
  if(lod===2){
    g.box([.036,-.0695,.055],[.022,.009,.022],border)
    g.box([.108,-.014,.106],[.036,.023,.004],chrome)
    return
  }
  // Two metal operating pins beside the slatted top loudspeaker.
  grille(g,-.039,.004,.10452,.178,.105,lod?7:17,ink)
  top(g,.074,.129,-.039,.032,.10455,ink)
  top(g,.078,.125,-.036,.025,.10485,chrome)
  for(const x of [.09,.113])
    g.rod([x,-.014,.10485],[x,-.014,.108],.00359,chrome,lod?5:8)
  for(const [x,n] of [[-.108,1],[-.084,2],[-.051,0],[-.027,4]]){
    front(g,x-.011,x+.011,.043,.073,-.066,ink)
    if(lod)numeral(g,n,x,-.0665,.058,.019,.0116,pale)
    else vane(g,n,x,.058,-.0663,pale)
  }
  for(const z of [.054,.062])front(g,-.0692,-.066,z-.0015,z+.0015,-.0665,pale)
  front(g,-.119,-.015,.05734,.05866,-.06677,ink)
  for(let i=0;i<5;i++){
    const x=-.009+i*.004
    front(g,x,x+.00147,.049,.067,-.066,ink)
  }
  g.rod([.036,-.0651,.055],[.036,lod?-.074:-.07358,.055],.011,border,lod?6:12)
  // The round tuning screen has an independent station cursor.
  g.rod([.094,-.0651,.056],[.094,-.06576,.056],.034,dial,lod?8:18)
  stroke(g,.094,.056,.099,.088,.00104,-.06671,pale)
  if(lod)return
  for(let i=0;i<27;i++){
    const t=(i-13)*.173,a=sin(t),b=cos(t)
    const r=i%4?.027:.0245
    stroke(g,.094+a*r,.056+b*r,.094+.03*a,.056+.03*b,.00093,-.0661,chrome)
  }
  for(const [a,frequency] of [[-1.6,'88'],[-.7,'94'],[.46,'100'],[1.47,'108']]){
    const x=.094+sin(a)*.018,z=.056+cos(a)*.018
    for(let i=0;i<frequency.length;i++)
      numeral(g,+frequency[i],x+.0038*(i-.5*(frequency.length-1)),-.06644,z,.0049,.0026,pale)
  }
  band(g,true,.088,-.06633,.054,.0055,pale)
  band(g,false,.088,-.06633,.046,.0055,pale)
  for(let i=0;i<13;i++){
    const a=sin((i-6)*.364),b=cos((i-6)*.364)
    stroke(g,.036+.0146*a,.055+.0146*b,.036+.017*a,.055+.017*b,.00091,-.06559,chrome)
  }
  stroke(g,.033,.059,.03,.063,.00155,-.074,red)
  // Rear panel with two staggered rows of punched vents. The fibreboard
  // is inset enough to leave room for the screws and clipped lead.
  for(const z of [.045,.061]){
    for(let i=0;i<7;i++){
      const x=-.04+i*.014+(z>.05?.007:0)
      for(let j=0;j<6;j++){
        const at=t=>[x+.0032*sin(t),.07363,z+.0032*cos(t)]
        g.tri([x,.07363,z],at(j*tau/6),at((j+1)*tau/6),ink)
      }
    }
  }
  for(const s of both)g.rod([s*.128,.0727,.055],[s*.128,.074,.055],.00286,chrome,6)
  front(g,-.067,.011,.078,.092,.07361,pale,1)
  g.group([0,0,0],[0,0,PI],()=>{
    for(const [i,n] of [1,2,0,4].entries())
      numeral(g,n,.026+.008*i,-.07395,.085,.008,.0046,ink)
  })
  g.rod([.01,.0722,.021],[.039,.0722,.016],.00176,ink,6,false)
  g.rod([.039,.0722,.016],[.091,.0722,.017],.00176,ink,6,false)
  g.rod([.091,.0722,.017],[.116,.0722,.021],.00176,ink,6)
  front(g,.006,.02,.018,.025,.07395,ink,1)
}

const flipLot={
  id:'flip-radio',kind:'clock',size:[.283,.148,.108],mass:1.415,
  colors:['#74513a','#906248','#684b32','#4b3b31','#654639'],
  com:[-.014,.002,.048],cells:[
    [0,.004,.0555,.283,.14,.097],[-.105,.003,.0035,.022,.112,.007],
    [.105,.003,.0035,.022,.112,.007],[.036,-.0695,.055,.022,.009,.022],
    [.1015,-.014,.106,.031,.008,.004]
  ],draw:flipRadio
}

const clocks=[
  flipLot,

  {id:'travel-alarm',kind:'clock',size:[.174,.116,.137],mass:.46,
    colors:['#e4deca','#ccc29d','#85735b','#d5c9b9','#47565a'],
    com:[0,.018,.052],cells:[
      [0,0,.017,.174,.116,.034],[0,.044,.0855,.174,.028,.103],
      [0,.0255,.086,.15,.009,.084]
    ],draw:travel},
  {id:'clock-radio',kind:'clock',size:[.214,.142,.069],mass:.687,
    colors:['#ddd8c9','#c5c6b7','#e4dfd6','#b6c1bd','#847e7a'],
    com:[0,.006,.03],cells:[
      [0,0,.0015,.15,.116,.003],[0,0,.033,.162,.142,.06],
      [0,0,.033,.195,.142,.051],[0,0,.033,.214,.142,.027],
      [0,-.025,.0645,.144,.064,.003],[0,-.027,.0675,.093,.052,.003]
    ],draw:clockRadio}
]

export const smallLots=[...books,...boxes,...crates,...files,...paperLots,...clocks]
