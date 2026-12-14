// The silk screen is measured from the top left of an 8:1 blank. Keys
// and lens sit in actual cut-outs in front of it. Two different panels
// fit the same lower drum casting and starter pivots.
export function fascia(f,model,active,number){
  const {slab,spin,shell,label,pt,main,face,trim,tint}=f
  const nickel=[.83,.865,.868],bone=[.796,.704,.49],black=[.021,.025,.023],red=[.45,.039,.018]
  const tx=x=>(x-823)*.0008,tz=y=>1.605-y*.0008
  const front=[0,-1,0]
  slab(0,-.038,1.35,1.35,.067,.281,black)
  slab(0,-.042,1.36,1.341,.021,.259,[.145,.211,.193],40)
  slab(0,-.048,1.373,1.324,.023,.228,black)
  label(model?'hydra45':'hydra40',0,-.049,1.605-.2048,1.3168,.2048,601)
  // Two seams are folded out of the side moulding to seal the panel.
  for(const z of [1.389,1.611])slab(0,-.051,z,1.347,.029,.008,nickel,43)
  if(!model){
    const x=tx(630),z=tz(130),a=((active?7:number%6+1)-5)*.571598
    spin(x,z,43,nickel,[[.054,-.05,1,0],[.052,-.057,.81,-.59],[.045,-.06,.06,-1]],36)
    spin(x,z,862,black,[[.047,-.053,1,0],[.046,-.091,.97,-.23],
      [.043,-.102,.69,-.724],[.039,-.106,.02,-1],[0,-.106,0,-1]],48)
    spin(x,z,107,[.546,.548,.498],[[.029,-.106,.73,-.68],[.026,-.108,0,-1],[0,-.108,0,-1]],24)
    const s=Math.sin(a),c=Math.cos(a)
    for(const [d,b,h,col] of [[.009,-.109,.021,black],[.029,-.108,.014,bone]])
      face(pt([x+s*d-c*.002,b,z+c*d+s*.002]),[c*.004,0,-s*.004],[s*h,0,c*h],front,20,1,tint(main,col))
  }else{
    // Smoked polycarbonate over the LED. The trailing programme number
    // stays visible for as long as the red lock circuit has power.
    const a=tx(625),z=tz(177)
    for(const s of [-1,1]){
      slab(a+s*.13,-.061,z,.009,.014,.096,black)
      slab(a,-.061,z+.046+.047*s,.264,.014,.008,black)
    }
    if(active)f.display(a,-.057,z+.005,.229,.084)
  }
  for(let i=0;i<3;i++){
    const a=tx(1160+i*103),z=tz(136)
    const b=active&&i===1?-.065:-.075
    slab(a,-.06,z-.037,.062,.015,.074,black)
    shell(a,b,z-.032,.054,.022,.064,.005,i===2?red:i===1?[.089,.262,.13]:bone,40)
    trim(a,b-.0008,z+.013,.031,.003,i===2?bone:black)
  }
  const a=tx(1530),z=tz(127)
  spin(a,z,43,nickel,[[.036,-.049,1,0],[.035,-.068,.976,-.22],[.031,-.072,.39,-.92],
    [.028,-.072,-.67,-.742],[.025,-.068,-1,0]],28)
  spin(a,z,active?106:864,[.228,.065,.005],[[.026,-.068,.95,-.31],[.024,-.079,.54,-.84],
    [.016,-.085,.25,-.97],[0,-.087,0,-1]],24)
}
