// Descriptive statistics for a short reference take. The high band
// rejects the ordinary mains and fan fundamentals so it can expose
// exact repetition in the noise itself.
const percentile=(v,p)=>{
  v.sort((a,b)=>a-b)
  return v.length?+v[Math.floor(p*(v.length-1))].toFixed(4):null
}
function pair(a,b,start=0,end=a.length,lag=0){
  let x=0,y=0,u=0,v=0,z=0
  for(let i=start;i<end;i++){
    const l=a[i],r=b[i+lag]
    x+=l;y+=r;u+=l*l;v+=r*r;z+=l*r
  }
  const n=end-start
  return (z-x*y/n)/Math.sqrt(Math.max(1e-21,(u-x*x/n)*(v-y*y/n)))
}
export function measures(L,R,rate,steps){
  const n=L.length,high=new Float32Array(n)
  const smooth=1-Math.exp(-2*Math.PI*1380/rate)
  const balances=[],window=Math.ceil(.2*rate)
  let a=0,b=0,c=0,v=0,z=0
  for(let i=0;i<n;i++){
    const l=L[i],r=R[i],x=.5*(l+r)
    v+=smooth*(x-v)
    z+=smooth*(x-v-z)
    high[i]=x-v-z
    a+=l*l;b+=r*r
    if(++c===window){
      balances.push(Math.abs(10*Math.log10((a+.000001)/(b+.000001))))
      a=b=c=0
    }
  }
  const stats={leftRightDbP95:percentile(balances,.95)}
  const lag=Math.round(5.03*rate)
  if(n>lag+2*rate)
    stats.airCorrelation503=+pair(high,high,Math.ceil(.71*rate),n-lag,lag).toFixed(4)
  const curves=[],peaks=[]
  const block=Math.round(.009*rate)
  for(const t of steps){
    const first=Math.round((t-.042)*rate)
    if(t<.24||t>n/rate-.37)continue
    const bands=[]
    for(let i=0;i<31;i++){
      const end=first+(i+1)*block
      let e=0
      for(let j=end-block;j<end;j++)e+=high[j]*high[j]
      bands.push(10*Math.log10(e/block+1e-14))
    }
    curves.push(bands)
    peaks.push(9*bands.indexOf(Math.max(...bands))-42)
  }
  if(peaks.length>=4){
    const pairs=[]
    for(let i=1;i<curves.length;i++)
      for(let j=0;j<i;j++)pairs.push(pair(curves[i],curves[j]))
    stats.steps=peaks.length
    stats.stepCorrelation=percentile(pairs,.5)
    stats.stepPeakMs=[.1,.5,.9].map(p=>percentile(peaks,p))
  }
  return stats
}
