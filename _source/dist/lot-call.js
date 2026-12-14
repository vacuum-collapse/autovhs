// The clerk only reads the painted inventory number. Each key is a
// measured point in time, not one pre-recorded word. Widening the
// lips and lowering the jaw move the resonances between those points.
const tau=2*Math.PI
const phones={
  // oral resonances, strength of each, nasal pole, air, sibilant
  oh:[491,909,2442,1,.61,.173,.01,.023,.013],
  or:[585,883,2499,1,.57,.181,.02,.031,.011],
  rr:[413,1193,1583,.94,.442,.361,.056,.091,.013],
  ww:[312,701,2097,.85,.39,.123,.039,.037,.017],
  uh:[647,1266,2542,1,.57,.226,.03,.042,.012],
  nn:[259,1314,2482,.31,.091,.149,1.21,.052,.007],
  eh:[561,1813,2572,.94,.653,.274,.05,.058,.013],
  ee:[311,2193,2814,.94,.769,.261,.03,.077,.014],
  ah:[734,1267,2491,1,.59,.216,.012,.074,.013],
  ih:[438,2013,2699,.987,.685,.282,.051,.041,.013],
  sh:[529,1489,2537,.963,.517,.213,.068,.054,.016],
  uu:[319,889,2204,1,.497,.174,.02,.043,.012],
  ff:[492,1428,2398,.012,.017,.041,.003,.98,.191],
  ss:[391,1592,2593,.008,.024,.047,.004,.67,.91],
  zz:[361,1606,2576,.237,.186,.126,.184,.284,.701],
  vv:[391,1367,2241,.407,.28,.138,.211,.56,.107],
  kk:[383,1647,2581,.023,.017,.027,.001,.773,.351],
  tt:[328,1811,2722,.011,.029,.041,.001,.517,1.27],
  yu:[349,1564,2523,.82,.657,.219,.07,.217,.015]
}
// Milliseconds, vowel or consonant, pressure, pitch in Hertz. Each
// digit occupies part of one breath. Pauses follow the same cadence.
const counts=[
  [[0,'zz',0,157],[32,'zz',.48,174],[87,'zz',.56,186],[137,'ee',.86,185],[226,'ee',.81,171],[297,'rr',.73,166],[367,'oh',.92,161],[418,'uu',.59,141],[481,'uu',0,136]],
  [[0,'ww',0,159],[48,'ww',.63,166],[74,'ww',.782,184],[168,'uh',1,188],[219,'uh',.913,173],[272,'nn',.66,157],[351,'nn',.49,143],[401,'nn',0,138]],
  [[0,'tt',0,166],[5,'tt',1.22,171],[19,'tt',.6,172],[46,'ff',.273,178],[79,'ff',.511,181],[103,'yu',.677,188],[169,'uu',1,193],[300,'uu',.93,169],[379,'uu',.601,151],[436,'uu',0,146]],
  [[0,'ff',0,151],[31,'ff',.43,154],[94,'ff',.41,175],[142,'rr',.71,183],[224,'ee',1,188],[319,'ee',.87,169],[397,'ee',.53,155],[457,'ee',0,146]],
  [[0,'ff',0,148],[41,'ff',.69,162],[116,'ff',.733,171],[147,'or',.861,178],[199,'or',1,191],[292,'or',.97,181],[381,'rr',.68,158],[431,'rr',.376,151],[466,'rr',0,141]],
  [[0,'ff',0,149],[32,'ff',.67,164],[97,'ff',.746,176],[141,'ah',.92,181],[194,'ah',1,188],[296,'ih',.873,166],[354,'ih',.69,153],[412,'vv',.61,146],[461,'vv',0,139]],
  [[0,'ss',0,164],[29,'ss',.59,165],[107,'ss',.54,174],[163,'ih',1,196],[231,'ih',.86,181],[259,'ih',0,157],[342,'kk',0,144],[353,'kk',.89,145],[389,'ss',.521,136],[454,'ss',.413,125],[501,'ss',0,126]],
  [[0,'ss',0,158],[37,'ss',.622,167],[131,'ss',.67,177],[169,'eh',.91,192],[219,'eh',1,190],[288,'eh',.881,166],[331,'vv',.43,151],[364,'vv',.541,147],[408,'sh',.803,152],[456,'nn',.531,143],[532,'nn',.35,127],[581,'nn',0,119]],
  [[0,'eh',0,166],[38,'eh',.94,181],[133,'eh',1,191],[245,'ih',.92,173],[318,'ee',.54,148],[362,'ee',0,138],[407,'ss',0,136],[412,'ss',.62,134],[439,'ss',.27,134],[469,'ss',0,134]],
  [[0,'nn',0,149],[52,'nn',.47,167],[96,'nn',.629,173],[179,'ah',.97,183],[222,'ah',1,177],[336,'ih',.73,164],[392,'nn',.62,147],[462,'nn',.436,138],[507,'nn',0,131]]
]
const smooth=v=>v*v*(3-2*v)
const interpolate=(a,b,u)=>a+(b-a)*u
function renderPlan(lot,rand){
  const out=[]
  let at=.021
  const base=.711+.061*rand()
  const digits=String(lot??417).replace(/\D/g,'').padStart(3,'0').slice(-3)
  for(const [index,digit] of [...digits].entries()){
    const tempo=.923+.106*rand()+.084*(index===2)
    const pitch=base*(1.021-.056*index)*(.981+.043*rand())
    for(const [ms,key,v,f] of counts[digit])out.push({at:at+.001*tempo*ms,shape:phones[key],v,hz:pitch*f})
    at=out.at(-1).at+.049+.102*rand()
  }
  return out
}
export function lotVoice(cue,n,rate,impulse,wave,rand){
  const keys=renderPlan(cue.lot,rand),scale=.974+.096*rand()
  const lo=Math.ceil(keys[0].at*rate),hi=Math.floor(keys.at(-1).at*rate)
  const pitch0=rand()*tau,pitch1=rand()*tau
  const bands=[76,99,144,211,97,2128,2730]
  const r=bands.map(w=>Math.exp(-Math.PI*w/rate)),b=r.map(x=>-x*x)
  const a=new Float64Array(7),k=new Float64Array(7)
  const y=new Float64Array(7),z=new Float64Array(7)
  const set=(i,hz,v)=>{
    const w=hz*tau/rate
    a[i]=2*r[i]*Math.cos(w)
    k[i]=(1-r[i])*Math.sin(w)*v
  }
  set(5,1864,1);set(6,3684,1)
  let index=1,phase=rand(),prev=0,heat=0,kick=1,jitter=1,soft=0
  let open=.48,closed=.61,fade=0,vol=0,air=0,hiss=0,step=0
  const update=offset=>{
    const t=offset/rate
    while(index<keys.length-1&&t>keys[index].at)index++
    const l=keys[index-1],h=keys[index]
    const u=smooth((t-l.at)/(h.at-l.at))
    const mix=j=>interpolate(l.shape[j],h.shape[j],u)
    set(0,mix(0)*scale,mix(3))
    set(1,mix(1)*scale,mix(4))
    set(2,mix(2)*scale,mix(5))
    set(3,3367*scale,.14*(mix(3)+.19*mix(7)))
    set(4,254,1.01*mix(6))
    const hz=interpolate(l.hz,h.hz,u)
    step=hz*(1+.013*Math.sin(28.1*t+pitch0)+.006*Math.sin(73.17*t+pitch1))/rate
    fade=(interpolate(l.v,h.v,u)-vol)/24
    air=mix(7)*.109
    hiss=mix(8)*.127
  }
  const emit=(first,last)=>{
    const end=Math.min(hi,last)
    for(let i=Math.max(first,lo);i<end;i++){
      if((i-lo)%24===0)update(i)
      phase+=step*jitter
      if(phase>=1){
        phase-=1
        kick=.91+.18*rand()
        open=.422+.101*rand();closed=.594+.09*rand()
        jitter=.988+.024*rand()
      }
      // Smooth opening and asymmetric closure at the glottis.
      let flow=0
      if(phase<open)flow=smooth(phase/open)
      else if(phase<closed){
        const t=(phase-open)/(closed-open),u=t*t
        flow=1-u*(1.2325-.2325*u)
      }
      const noise=rand()-.5
      heat+=.018*(noise-heat)
      const glottal=-(flow-prev+.0031*flow)*kick*(1+.38*heat)
      prev=flow
      const x=glottal+.0224*noise*(.339+.81*flow)
      let voice=0
      for(let j=0;j<7;j++){
        const s=a[j]*y[j]+b[j]*z[j]+k[j]*(j<5?x:noise)
        z[j]=y[j];y[j]=s
        if(j<5)voice+=s
      }
      vol+=fade
      const p=vol*(voice*16.1+y[5]*air+y[6]*hiss)
      soft+=.036*(p-soft)
      wave[i]=p-.69*soft
    }
  }
  return {emit,target:.029,modes:[]}
}
