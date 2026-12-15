// Service roofs between two hotel wings. All positions are relative to the
// lounge so the far building never gives a view through the next walk.
export function airside(room,api){
  const {face,box,tube}=api
  const {c,lobbyStart,lobbyEnd,win}=room.custom
  const lo=lobbyStart+.03,hi=lobbyEnd-.03,height=16,base=-5.4,end=23
  const coal=[.013,.018,.024],sky=[.036,.051,.081],slate=[.041,.056,.073]
  const sill=[.07,.093,.122],zinc=[.105,.129,.15],rim=[.132,.134,.118]
  const cool=[.77,1.12,1.31],sodium=[1.54,.668,.164],oxide=[.119,.061,.033]
  for(const s of [-1,1]){
    const fault=room.custom.anomaly
    if(fault?.kind==='crossFloor'&&fault.wall===s){
      for(const p of room.custom.windows)if(Math.sign(p.a)===s)crossFloor(room,api,p,s,fault.up)
      continue
    }
    const axis=c+s*(win-4.96)
    const p=(u,v,w)=>[axis+s*u,v,w]
    const panel=(a,b,h,col,n,m=20)=>face(p(...a),[s*b[0],b[1],0],[0,0,h],n,m,80,col)
    const deck=(u,v,w,U,V,col)=>face(p(u,v,w),[s*(U-u),0,0],[0,V-v,0],[0,0,w>10?-1:1],20,80,col)
    const block=(u,v,w,U,V,W,col,m=20)=>box(axis+s*(s>0?u:U),v,w,axis+s*(s>0?U:u),V,W,m,80,col)
    const rod=(a,b,r,col)=>tube(p(...a),p(...b),r,20,col,8)
    deck(5.22,lo,height,end,hi,sky)
    deck(5.22,lo,base,end,hi,slate)
    // Slabs, dark curtain walls and recessed offices. The end wings overlap
    // the facade at the corners so an oblique angle always has depth.
    function offices(u,v,du,dv,nx,ny,w,d,top,seed){
      const n=[s*nx,ny,0]
      function tile(t,z,b,h,col,inset=0,m=20){
        panel([u+t*du+inset*nx,v+t*dv+inset*ny,z],[b*du,b*dv],h,col,n,m)
      }
      tile(0,base,w,height-base,sky)
      tile(0,base,w,top-base,coal,.01)
      const count=Math.floor(w/1.53),step=w/count
      for(let j=0;j<3;j++){
        const z=top-.44-j*3.13
        tile(0,z,w,.263,sill,.11)
        tile(0,z-.53,w,.51,slate,.084)
        tile(0,z-.552,w,.028,zinc,.093)
        for(let i=0;i<count;i++){
          const a=i*step+.035,k=(seed+3*i+13*j+i*i*2+i*j*5)%17,lit=k<5
          tile(a,z-2.67,step-.07,2.079,lit?(k<2?[.173,.117,.059]:[.068,.111,.134]):[.023,.036,.053],.025)
          if(lit){
            tile(a+.104,z-.854,step-.31,.096,k<2?sodium:cool,.04,21)
            if(k===3)for(let y=0;y<8;y++)tile(a,z-1.6+y*.122,step-.078,.071,slate,.048)
            tile(a+.16,z-2.69,.67,.44,coal,.06)
          }
          tile(a-.032,z-2.88,.047,2.321,sill,.078)
          tile(a+step*.5,z-2.88,.032,2.321,coal,.077)
        }
        for(let i=1;i<count;i+=3){
          const a=i*step
          tile(a-.104,z-3.13,.174,3.126,slate,.14)
          tile(a-.108,z-3.13,.028,3.126,sill,.146)
        }
      }
      for(let i=1;i<count;i+=5)tile(i*step,top-.176,.115,.086,[1.49,.045,.009],.118,21)
      if(d>0){
        tile(0,base,d,top-base,slate,.021)
        for(let i=0;i<5;i++)tile(.036+i*.145,base,.032,top-base,sill,.049)
      }
    }
    const key=(room.seed%127)+room.id+7+s*4
    offices(end,lo,0,1,-1,0,hi-lo,0,s===1?4.7:6.42,key)
    offices(5.22,lo,1,0,0,1,end-5.22,.84,7.88,key+7)
    offices(5.22,hi,1,0,0,-1,end-5.22,.84,5.69,key+21)
    // Rooftop landing and edge protection. The unpainted patch between the
    // two pipes is a repair to the old tar membrane.
    block(5.22,lo+.21,base,12.41,hi-.21,-.673,slate)
    deck(5.22,lo+.21,-.67,12.41,hi-.21,[.062,.07,.08])
    block(11.98,lo+.21,-.673,12.24,hi-.21,-.24,coal)
    for(let i=0;i<=6;i++){
      const y=lo+.36+(hi-lo-.72)*i/6
      rod([12.1,y,-.244],[12.1,y,.769],.036,rim)
    }
    for(const z of [.286,.767])rod([12.1,lo+.36,z],[12.1,hi-.36,z],.038,rim)
    for(const x of [6.8,7.14]){
      rod([x,lo+.16,-.367],[x,hi-.16,-.367],.129,sill)
      for(let i=0;i<5;i++){
        const y=lo+.65+i*2.52
        block(x-.11,y,-.67,x+.11,y+.127,-.445,coal)
        rod([x,y,-.367],[x,y+.127,-.367],.153,zinc)
      }
    }
    // A louvred air handling unit and rising extract trunk. Its obstruction
    // light sits just above eye height on a separate galvanized frame.
    const y=s===1?hi-2.75:lo+2.55
    const a=8.05
    block(a-.12,y-1.34,-.67,a+2.64,y+1.34,-.434,coal)
    block(a,y-1.25,-.434,a+2.52,y+1.25,.84,sill)
    block(a-.045,y-1.29,.836,a+2.55,y+1.29,.912,zinc)
    block(a-.013,y-1.102,-.302,a+.019,y+1.102,.704,coal)
    for(let i=0;i<12;i++){
      const z=-.265+i*.077
      block(a-.065,y-1.064,z,a-.01,y+1.064,z+.037,slate)
    }
    for(const v of [-1.104,0,1.104])block(a-.07,y+v-.029,-.379,a,y+v+.029,.816,zinc)
    for(const side of [-1,1]){
      const v=y+side*.65
      block(a+.31,v-.453,.912,a+1.21,v+.453,1.203,slate)
      block(a+.22,v-.564,1.196,a+1.34,v+.564,1.283,sill)
      for(let i=0;i<4;i++)block(a+.289,v-.451,1.035+i*.047,a+.311,v+.451,1.054+i*.047,coal)
    }
    block(a+1.55,y-.454,.912,a+2.39,y+.454,2.16,sill)
    for(const z of [1.01,1.59,2.13])block(a+1.527,y-.474,z,a+2.41,y+.474,z+.041,zinc)
    rod([a-.19,y,-.666],[a-.19,y,1.82],.039,oxide)
    rod([a-.19,y,1.72],[a-.19,y,1.79],.112,coal)
    block(a-.284,y-.097,1.79,a-.096,y+.097,1.985,[2.52,.087,.015],21)
    rod([a-.19,y,1.984],[a-.19,y,2.026],.14,coal)
  }
}

// Sometimes the adjoining wing has been built on its side. A whole
// corridor extends out of each window. The door plates and fluorescent
// fittings have the same local up vector as their floor and skirting.
function crossFloor(room,{face,letter},window,side,up){
  const spin=side*up
  const p=(u,v,h)=>[window.x+side*u,window.y+up*(h-1.59),1.36+spin*v]
  const rot=([u,v,h])=>[side*u,up*h,spin*v]
  const wall=(o,a,b,n,m,rgb)=>face(p(...o),rot(a),rot(b),rot(n),m,80,rgb)
  const lamp=[2.19,1.991,1.214],metal=[.38,.214,.072],oak=[.212,.079,.031]
  const end=14.85,low=.041
  const strip=(u,v,h,w,d,m,col,n=1)=>wall([u,v,h],[w,0,0],[0,d,0],[0,0,n],m,col)
  const carpet=[[.119,.013,.024],[.054,.129,.085],[.14,.079,.023],[.111,.031,.081]][room.custom.decor.rug]
  strip(low,-1.132,0,end-low,2.264,212,carpet)
  strip(low,-1.132,3.18,end-low,2.264,20,[.34,.311,.256],-1)
  for(let i=0;i<6;i++)for(const s of [-1,1]){
    const x=low+(end-low)*i/6,step=(end-low)/6,y=s*1.132,u=x+step*.5
    const panel=(a,w,h,H,k,col,m=20)=>wall([a,y-k*s,h],[w,0,0],[0,0,H-h],[0,-s,0],m,col)
    const live=(i+(s>0?1:0)+room.custom.colour)%4!==2
    panel(x,step,0,3.18,0,live?[.46,.344,.242]:[.176,.123,.082])
    panel(x,step,.04,.731,.01,oak,210)
    panel(x,step,.724,.789,.023,metal,211)
    panel(x,step,.01,.101,.023,metal,211)
    panel(u-.594,1.191,0,2.32,.031,metal,211)
    panel(u-.541,1.082,.041,2.265,.046,[.034,.021,.015])
    panel(u-.519,1.038,.052,2.242,.05,oak,210)
    panel(u-.434,.868,1.369,2.131,.062,[.296,.113,.049],210)
    panel(u-.163,.326,1.762,1.886,.078,metal,211)
    panel(u+.338,.098,.913,1.156,.076,metal,211)
    panel(u+.202,.246,1,1.049,.091,metal,211)
    panel(u-.919,.199,1.421,1.852,.119,live?lamp:metal,live?21:211)
    strip(x,s*.754,.003,step,.03,211,metal)
    if(s===1){
      strip(u-.79,-.314,3.137,1.577,.628,20,oak,-1)
      strip(u-.727,-.274,3.117,1.451,.548,21,live?lamp:[.13,.124,.109],-1)
    }
  }
  wall([end,-1.132,0],[0,2.264,0],[0,0,3.18],[-1,0,0],210,oak)
  wall([end-.015,-.81,1.32],[0,1.62,0],[0,0,.616],[-1,0,0],20,[.022,.076,.054])
  letter('EXIT',p(end-.019,0,1.63),rot([-1,0,0]),.41,lamp,1.313,{up:rot([0,0,1])})
}
