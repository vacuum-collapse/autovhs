// Hot and cold supplies, takeoffs and lever valves. Avoid constant
// light down the rails. A long piece is lit again at every hanger.
export function pipework(room,api){
  const {source:[c,y],sign,machines}=room.custom
  const X=u=>c+sign*u
  const brass=[.386,.242,.077],nickel=[.791,.807,.736],oxide=[.163,.144,.137]
  const hot=[.428,.04,.019],cold=[.045,.106,.183],porcelain=[.613,.643,.594]
  const front=[0,-1,0]
  function tint(q,n,color){
    const l=api.light(...q,n)
    const rgb=color.map((v,i)=>v*(.029+l[i]))
    rgb.banks=l.banks
    return rgb
  }
  function rod(a,b,r,color=nickel,m=865,N=12,n=front){
    const l=tint(a.map((v,i)=>(v+b[i])*.5),n,color)
    api.tube(a,b,r,m,l,N)
  }
  function pad(a,b,z,w,d,h,color=oxide,m=42,n=front){
    api.box(a-w*.5,b-d*.5,z-h*.5,a+w*.5,b+d*.5,z+h*.5,m,3,tint([a,b,z],n,color))
  }
  for(const h of [1.94,2.19]){
    const v=y+(h>2?1.04:.73),col=h>2?hot:cold
    for(let i=0;i<8;i++){
      const a=c-3.54+.885*i
      rod([a,v,h],[a+.885,v,h],.043,porcelain,867)
    }
    for(const s of [-1,1]){
      const x=c+s*3.54
      rod([x,v,h],[x,v,2.76],.045,porcelain,867)
      rod([x,v,h-.013],[x,v,h+.097],.054,nickel,43)
      rod([x,v,2.724],[x,v,2.76],.075,oxide,43)
      rod([x,v,h+.117],[x,v,h+.169],.0456,col,40)
    }
    for(const x of machines){
      const a=x+(h>2?.28:-.28)
      rod([a,v,h],[a,v,1.714],.024,nickel)
      rod([a-.063,v,h],[a+.063,v,h],.052,nickel)
      for(const s of [-1,1]){
        const b=a+s*.079
        rod([b-.012,v,h],[b+.012,v,h],.047,brass,42)
      }
      rod([a,v,h-.029],[a,v,h-.126],.037,brass,42,6)
      rod([a,v,h-.077],[a,v-.09,h-.077],.036,brass,42,6)
      rod([a,v-.075,h-.077],[a,v-.144,h-.077],.019,nickel,43,8)
      const handed=x<c?-1:1
      pad(a+.083*handed,v-.13,h-.077,.225,.028,.034,col,40)
      pad(a+.186*handed,v-.131,h-.077,.027,.039,.037,col,20)
      rod([a,v-.116,h-.077],[a,v-.156,h-.077],.026,nickel,43,6)
      pad(a,v-.155,h-.077,.038,.007,.039,nickel,43)
      pad(a,v-.16,h-.077,.022,.002,.003,oxide,20)
      for(const b of [1.721,1.746])rod([a,v,b],[a,v,b+.022],.042,brass,42,6)
    }
  }
  const link=(x,A,B,z,n)=>{
    const count=Math.ceil((B-A)/1.8)
    for(let i=0;i<count;i++){
      const a=A+(B-A)*i/count,b=A+(B-A)*(i+1)/count
      rod([x,a,z],[x,b,z],.032,nickel,865,12,n)
      rod([x,a,z],[x,a+.053,z],.036,oxide,867,10,n)
      const side=-n[0]
      pad(x+side*.053,a+.026,z,.119,.047,.046,oxide,42,n)
      pad(x+side*.111,a+.026,z,.021,.081,.157,porcelain,867,n)
      for(const t of [-1,1])pad(x+side*.098,a+.026,z+t*.06,.009,.017,.017,oxide,43,n)
    }
    for(const b of [A,B]){
      const s=b===A?1:-1
      rod([x,b,z],[x-n[0]*.118,b+.074*s,z],.032,nickel,865,10,n)
      rod([x,b,z],[x,b+.036*s,z],.035,nickel,43,10,n)
    }
  }
  for(const s of [-1,1]){
    const n=[-s*sign,0,0]
    for(const z of [.32,.64])link(X(6.82*s),3.79,22.37,z,n)
    link(X(1.224*s),22.78,(room.custom.annex?.start??room.depth)-.23,1.31,n)
    if(room.custom.annex)link(room.exit+sign*1.224*s,room.custom.annex.end+.18,room.depth-.23,1.31,n)
  }
}
