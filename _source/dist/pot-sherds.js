// Sections of stiff-glazed domestic ware. The white surface is cast
// separately from the clay revealed when the object broke. A plate
// carries its foot, raised shoulder, double stripe and rolled outer lip.
const {sin,cos,PI}=Math
const dyes=['#27427d','#3a6258','#93472e','#835072','#36606a']

function broken(id,size,weight,draw,com,cells){
  const [w,d,h]=size
  return {id,kind:'crockery',size,mass:weight,capacity:.11,colors:dyes,com:com||[0,0,h*.37],
    cells:cells||[[0,0,h*.5,w,d,h]],focus:2.9,middle:6,far:16,draw(g,lod){
      const clay=g.paint('#bc9c78','plaster'),slip=g.paint('#d6d3bc','ceramic')
      const stripe=g.paint('#ffffff','ceramic',1),glaze=g.paint('#efede4','ceramic')
      const rust=g.paint('#ae652d','ceramic')
      draw(g,lod,{clay,slip,stripe,glaze,rust})
    }}
}

function rim(i,span,inner,R){
  const k=R/.117
  const w=2*R*sin(span/2)+.0017,h=.025*k
  const ym=(R+inner*cos(.5*span))*.5
  const d=2*(R-ym)+.0031
  const ends=inner>.068
  return broken('rim-'+i,[w,d,h],.246*k*k*span/PI,(g,lod,{clay,slip,stripe,glaze,rust})=>{
    const foot=inner<.06,fang=ends?.0026:.007
    const base=inner/k
    const section=[
      [base,ends?0:.0035,slip],
      ...(foot?[[.052,.0035,slip],[.054,0,slip],[.057,0,clay],[.059,.0035,slip]]:[]),
      ...(!ends?[[.081,.0035,slip],[.092,.007,slip]]:[]),
      [.114,ends?.012:.0186,slip],[.117,ends?.016:.021,slip],
      [.1167,ends?.019:.025,glaze],[.113,ends?.018:.024,glaze],
      [.111,ends?.017:.023,stripe],[.107,ends?.014:.020,glaze],[.106,ends?.0135:.0195,rust],
      [.102,ends?.011:.017,glaze],[.1,ends?.010:.016,stripe],
      ...(!ends?[[.09,.0108,glaze],[.078,.009,glaze]]:[]),
      [base,ends?.005:.009,glaze]
    ]
    const n=lod===0?8:lod===1?4:2
    const rings=[]
    for(let j=0;j<=n;j++){
      const cut=sin(13*j+.617*i)*fang
      const ring=section.map(([r,z],m)=>{
        const radial=m===0||m===section.length-1
        const fresh=r*k+(radial?Math.max(0,cut):0)
        const alpha=span*(j/n-.5)
        const broken=(j===0||j===n)?-.139*alpha*Math.abs(sin(187.2*r+1.6*i)):0
        return [fresh*sin(alpha+broken),fresh*cos(alpha+broken)-ym,z*k]
      })
      rings.push(ring)
      if(!j)continue
      const prev=rings[j-1]
      for(let m=0;m<section.length;m++){
        const next=(m+1)%section.length
        if(lod===2&&m<3)continue
        g.quad(prev[m],prev[next],ring[next],ring[m],next===0?clay:section[next][2])
      }
    }
    // A fan of triangles around a point inside the original thickness.
    // Splitting the cross section here keeps its concave shape visible.
    for(const j of [0,n]){
      const ring=rings[j],last=ring.length-1
      function join(a,b,c){if(j)g.tri(ring[a],ring[b],ring[c],clay);else g.tri(ring[b],ring[a],ring[c],clay)}
      const split=foot?5:0
      if(foot)for(let a=1;a<5;a++)join(0,a,a+1)
      if(!ends){
        join(0,split+1,last);join(last,split+1,last-1)
        join(split+1,split+2,last-2);join(last-2,last-1,split+1)
        if(foot)join(split,split+1,0)
      }
      const pivot=ends?last:split+2
      if(ends)for(let a=0;a<last-1;a++)join(pivot,a,a+1)
      else for(let a=pivot+1;a<last-2;a++)join(pivot,a,a+1)
    }
  })
}
function cup(i){
  const height=i?.038:.082
  return broken('beaker-'+i,[.087,.087,height],.116,(g,lod,{clay,slip,stripe,glaze,rust})=>{
    const n=lod===0?25:lod===1?14:8
    const origin=[0,0,0]
    g.lathe(origin,[[0,.003],[.029,.003],[.03,0],[.034,0],[.035,.004],[.038,.006],[.039,.014]],slip,n)
    g.lathe(origin,[[.034,.014],[.032,.009],[0,.008]],glaze,n)
    const rings=[]
    for(let j=0;j<n;j++){
      const a=j*2*PI/n
      const f=sin(3.127-a+i)*.5+.5
      const top=.022+(height-.022)*Math.max(0,Math.min(1,.172+.614*f+.148*cos(6.221*j+2.318*i)+.092*sin(4.31*j)))
      const neck=.039+.004*top/height
      const pt=(r,z)=>[r*cos(a),r*sin(a),Math.max(z,.0149)]
      rings.push([[.039*cos(a),.039*sin(a),.014],
        pt(.0395,.016),pt(.0398,.017),pt(.0401,.019),pt(.0403,.0215),
        pt(neck,top),pt(neck-.0046,top-.0011),[.034*cos(a),.034*sin(a),.014]])
    }
    const finish=[glaze,rust,glaze,stripe,glaze,clay,glaze]
    for(let j=0;j<n;j++){
      const a=rings[j],b=rings[(j+1)%n]
      for(let m=0;m<a.length-1;m++)g.quad(a[m],b[m],b[m+1],a[m+1],finish[m])
    }
  },[0,0,.014])
}

const handle=broken('handle',[.038,.066,.013],.023,(g,lod,{clay,stripe,glaze})=>{
  const n=lod?8:17,m=lod?5:9
  const p=(j,k)=>{
    const a=PI*j/n,b=2*PI*k/m
    return [-.013+(.025+.0058*cos(b))*sin(a),(.026+.0058*cos(b))*cos(a),.0062+.006*sin(b)]
  }
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    const finish=i===0||i===n-1?clay:i===n-2?stripe:glaze
    g.quad(p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j),finish)
  }
  for(const k of [0,n])for(let j=1;j<m-1;j++)g.tri(p(k,0),p(k,j),p(k,j+1),clay)
})
export const potSherds=[
  rim(0,1.31,.026,.117),rim(1,.76,.032,.102),rim(2,.429,.073,.102),
  rim(3,.998,.022,.083),cup(0),cup(1),handle
]
