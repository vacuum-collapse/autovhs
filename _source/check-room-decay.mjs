import assert from 'node:assert/strict'
import {random} from './dist/plan.js'
import {roomResponse,roomDecay} from './dist/reverb.js'

// Measure diffuse decay in two bands independently of delay taps,
// microphone EQ, compression, ambient sources and music.
function response(rate,rng,seconds,high,start,reserved=seconds){
  const n=Math.floor(rate*seconds)
  const data=[new Float32Array(n),new Float32Array(n)]
  roomResponse({getChannelData:i=>data[i]},rate,seconds,high,start,reserved,(a,b)=>a+(b-a)*rng())
  let energy=0,overlap=0
  for(let i=0;i<n;i++){
    const [l,r]=[data[0][i],data[1][i]]
    energy+=l*l+r*r
    overlap+=l*r
  }
  assert(Math.abs(2*overlap/energy)<.095)
  const scale=Math.sqrt(2*n/energy)
  for(const d of data)for(let i=0;i<n;i++)d[i]*=scale
  return data
}

function biquad(rate,hz,q,band){
  const w=2*Math.PI*hz/rate,a=Math.sin(w)/(2*q),b=Math.cos(w),k=1/(1+a)
  const g=band?a:(1-b)*.5
  const p=band?0:1-b,z=band?-a:g
  let x=0,y=0,u=0,v=0
  return input=>{
    const out=k*(g*input+p*x+z*y+2*b*u-(1-a)*v)
    y=x;x=input;v=u;u=out
    return out
  }
}

function t20(rate,short,long,profile,hz){
  const n=long[0].length,hop=Math.round(rate*.003)
  const sums=new Float64Array(Math.ceil(n/hop))
  for(let ear=0;ear<2;ear++){
    const low=biquad(rate,profile.high,.7071,false)
    const band=biquad(rate,hz,1.52,true)
    for(let i=0;i<n;i++){
      const v=band((short[ear][i]||0)*.83*profile.room+low(long[ear][i])*.86*profile.hall)
      sums[Math.floor(i/hop)]+=v*v
    }
  }
  for(let i=sums.length-2;i>=0;i--)sums[i]+=sums[i+1]
  const first=Math.round(rate*.053/hop)
  let x=0,y=0,xx=0,xy=0,used=0
  for(let i=first;i<sums.length;i++){
    const t=i*hop/rate,db=10*Math.log10(sums[i]/sums[first])
    if(db< -25)break
    if(db> -5)continue
    used++
    x+=t;y+=db;xx+=t*t;xy+=t*db
  }
  assert(used>40)
  return -60*(used*xx-x*x)/(used*xy-x*y)
}
for(const rate of [44100,48000]){
  const rng=random(2592^66741)
  const near=response(rate,rng,.924,4200,.014,1.48)
  const hall=response(rate,rng,5.18,2440,.043)
  const measure=(tail,tint)=>{
    const p=roomDecay(.47,tail,tint)
    return [1000,4000].map(hz=>+t20(rate,near,hall,p,hz).toFixed(2))
  }
  const lounge=measure(.022,.19),screen=measure(.055,.238)
  const office=measure(.103,.211),tiles=measure(.304,.889)
  console.log({rate,lounge,screen,office,tiles})
  assert(lounge[0]>.4&&lounge[0]<1)
  assert(screen[0]<1.24&&office[0]>screen[0])
  assert(tiles[0]>2.5&&tiles[0]<3.92&&tiles[1]<tiles[0]*.89)
  assert(office[0]<tiles[0]-.37)
}
for(const cell of [true,false]){
  let last
  for(let i=0;i<5021;i++){
    const p=roomDecay(.7,i*.0001,.74,cell)
    assert(Object.values(p).every(x=>Number.isFinite(x)&&x>=0))
    if(last){
      assert(p.hall>=last.hall&&p.hall-last.hall<.001)
      assert(Math.abs(last.room-p.room)<.001)
    }
    last=p
  }
}
