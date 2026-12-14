// The symbol on Riverdale's printed leaflets is continued on the
// branch metalwork. Two strokes of water are painted beneath the bird.
const front=[0,-1,0]
export function riverdaleMark(f,x,y,z,w,ink){
  const at=(u,v)=>[x+w*(u-.5),y,z+w*(v-.5)]
  const tone=f.lit([x,y,z],front,ink)
  const shape=points=>{
    let last
    for(const [u,t,b] of points){
      const a=f.vertex(at(u,b),front,20,0,0,ink,1,tone)
      const q=f.vertex(at(u,t),front,20,0,0,ink,1,tone)
      if(last)f.api.quad(last[0],a,last[1],q)
      last=[a,q]
    }
  }
  shape([[0,.368,.362],[.041,.41,.37],[.184,.471,.398],[.338,.558,.451],
    [.431,.574,.482],[.58,.535,.489],[.643,.544,.514],[.699,.618,.566],
    [.752,.655,.622],[.821,.661,.633],[.997,.631,.628]])
  shape([[.099,.948,.946],[.167,.932,.889],[.268,.893,.748],[.349,.876,.506],
    [.434,.798,.482],[.551,.612,.49],[.604,.541,.515]])
  for(const height of [.152,.241]){
    const wave=[]
    for(let i=0;i<19;i++){
      const a=i/18,u=.157+.599*a,v=height+.023*Math.sin(a*14.64)
      const r=.021*Math.min(1,.32+Math.min(i,18-i)*.51)
      wave.push([u,v+r,v-r])
    }
    shape(wave)
  }
}

