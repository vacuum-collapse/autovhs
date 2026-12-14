import {glyphSheet} from './glyphs.js'

// Recessed split-flap drums. The cap height stays constant on the narrower
// vanes. Pack the two glyph indices and each train's delay into the face.
const alphabet=' 0123456789:ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const [characters,across,rows,cell,scale,styles]=glyphSheet
const [cap,widths]=styles.bold
const vanes=Array.from(alphabet,ch=>{
  const id=characters.indexOf(ch),[,x,y,l,t,r,b]=widths[id]
  const u=(id%across+(x+(l+r)*.5)/(scale*cell))/across
  const v=(Math.floor(id/across)+(y+(t+b)*.5)/(scale*cell))/rows
  const w=Math.min(.658,.79*cap*scale/(r-l))
  return 'vec4('+[u,v,cap/(w*cell*across),-cap/(.684*cell*rows)].map(a=>a.toFixed(7)).join(',')+')'
}).join(',')

export const flapsShader=`
  }else if(kind>=85&&kind<=88){
    const highp vec4 typecase[38]=vec4[38](${vanes});
    int oldId=int(L.x+.5),newId=int(L.y+.5);
    float age=encounter-L.z;
    if(newId>=40){
      float minute=47.+floor(max(0.,seconds-encounter+1.8)/60.);
      float hour=1.+mod(22.+floor(minute/60.),12.);
      float val=newId<42?hour:mod(minute,60.);
      newId=1+int((newId==40||newId==42)?floor(val*.1):mod(val,10.));
    }
    bool motor=kind==87||kind==88;
    float spin=motor?clamp(age/.157,0.,6.):0.;
    int tick=int(spin);
    int a0=tick==0?oldId:(tick==6?newId:1+(oldId+tick*7)%37);
    int a1=tick>=5?newId:1+(oldId+(tick+1)*7)%37;
    float h=uv.y*2.-1.,fold=cos(3.141593*fract(spin));
    bool top=h>0.;
    int glyph=top?a1:a0;
    float lux=.93+.07*h,stretch=1.;
    if(h*fold>0.&&abs(h)<abs(fold)){
      stretch=1./max(.002,abs(fold));
      h*=stretch;
      glyph=top?a0:a1;
      lux*=.24+.76*abs(fold);
    }
    // Derivatives on the unbroken panel keep adjacent letter cells from
    // sampling the entire type case as the vane passes the spindle.
    vec4 entry=typecase[clamp(glyph,0,37)];
    vec2 at=entry.xy+vec2(uv.x-.5,.5*h)*entry.zw;
    vec2 size=entry.zw*vec2(1.,stretch);
    vec2 inkSample=textureGrad(glyphAtlas,at,dFdx(uv)*size,dFdy(uv)*size).rg;
    float px=length(fwidth(uv)*size*vec2(textureSize(glyphAtlas,0)));
    float aa=clamp(.06*px,.012,.39);
    float ink=mix(smoothstep(.5-aa,.5+aa,inkSample.g),inkSample.r,smoothstep(.45,1.42,px));
    if(glyph==0)ink=0.;
    vec3 ivory=vec3(.864,.855,.732),amber=vec3(1.11,.57,.086);
    vec3 pigment=(kind==85||kind==88)?ivory:amber;
    if(motor)pigment=mix(pigment,amber,smoothstep(.57,.94,age));
    float crack=1.-smoothstep(.004,.012+fwidth(uv.y)*.37,abs(uv.y-.5));
    float edge=1.-smoothstep(.004,.043,.5-max(box.x,box.y));
    float scuff=.936+.047*finish.b+.035*dirt.g;
    vec3 plastic=vec3(.024,.026,.031)*(.71+.31*finish.g+.22*float(top));
    c=mix(plastic,pigment,ink*scuff);
    irradiance=vec3(lux*(1.-.49*crack)*(1.-.54*edge));
    highlight(reflect(-v,n),.201,.043);
`
const paint=[.78,.768,.704],black=[.008,.011,.014]
export function buildFlaps(room,{face,box,tube,letter}){
  const {A,gate,frozen,scheme}=room.custom
  const n=[0,-1,0],rim=[.067,.073,.082],lip=[.101,.108,.122]
  const casework=(x,z,w,h,y,d,c,m=480)=>box(A+x-w/2,y,z,A+x+w/2,y+d,z+h,m,6,c)
  const cell=(x,z,w,h,m,a,b=a,delay=.5)=>face([A+x,18.69,z],[w,0,0],[0,0,h],n,m,4,[a,b,delay])
  const type=(x,z,t,h,c,max,y=18.677,opt={})=>letter(t,[A+x,y,z],n,h,c,max,{emissive:true,...opt})
  const front=(x,z,w,h,y,c,m=20)=>face([A+x-w/2,y,z],[w,0,0],[0,0,h],n,m,6,c)
  // Outer folded shell, rubber reveal, individually removable row covers.
  casework(0,1.661,4.59,.964,18.734,.166,rim)
  casework(0,1.693,4.54,.9,18.707,.039,black,20)
  for(const z of [1.667,2.589])casework(0,z,4.59,.033,18.645,.105,rim)
  for(const x of [-2.25,2.25]){
    casework(x,1.7,.079,.889,18.666,.072,rim)
    for(const z of [1.737,2.135,2.555])front(x,z,.009,.009,18.664,black)
  }
  for(const z of [1.671,2.596])front(0,z,4.56,.004,18.644,lip)
  casework(0,2.479,4.415,.107,18.68,.041,rim,481)
  for(const x of [-1.04,1.10]){
    tube([A+x,18.85,2.616],[A+x,18.85,2.752],.018,480,[.17,.18,.19],8)
    casework(x,2.725,.091,.031,18.811,.09,rim)
  }

  const cols=[5,9,2,8],origin=[-2.139,-1.408,.469,.817]
  const labels=['Time','Destination','Gate','Remarks','Flight']
  const small=[['Heure','Destination','Porte','Observations','Vol'],
    ['Ora','Destinazione','Uscita','Osservazioni','Volo'],
    ['Zeit','Reiseziel','Flugsteig','Hinweise','Flug']][scheme]
  for(let j=0;j<5;j++){
    const x=(origin[j]??-.17)+[.157,.422,.121,.326,.18][j]
    type(x,2.553,labels[j],.041,paint,[.28,.79,.212,.57,.32][j])
    type(x,2.505,small[j],.031,[.479,.493,.479],[.27,.806,.217,.59,.31][j],18.677,{font:'regular'})
  }
  const pitch=.128,flights=['PARIS','LONDON','AMSTERDAM','PRAGUE','MADRID']
  const messages=['CLOSED','DELAYED','WAIT','CLOSED','CLOSED']
  const plates=[[.054,.224,.394],[.475,.045,.02],[.025,.198,.227],[.565,.304,.071],[.126,.115,.298]]
  for(let i=0;i<5;i++){
    const z=2.337-i*.156
    casework(0,z-.015,4.414,.153,18.701,.017,rim,481)
    front(0,z+.135,4.41,.004,18.698,lip)
    for(let j=0;j<4;j++){
      const left=origin[j],str=['11:47',flights[i],String(gate),messages[i]][j]
      front(left+pitch*cols[j]/2,z-.005,pitch*cols[j]+.007,.143,18.698,black)
      for(let k=0;k<cols[j];k++){
        const a=alphabet.indexOf(str[k]||' ')
        let b=a,m=j===2?86:85,delay=.5
        if(!frozen&&i===2){
          if(j===0&&k!==2){b=40+k-(k>2?1:0);m=88;delay=.48+k*.059}
          if(j===3){b=alphabet.indexOf('BOARDING'[k]);m=87;delay=.77+k*.079}
        }
        cell(left+k*pitch+.002,z,pitch-.004,.131,m,a,b,delay)
      }
    }
    const y=18.693
    front(.091,z+.006,.526,.117,y,black)
    front(-.059,z+.011,.207,.106,y-.002,plates[i])
    type(-.059,z+.065,['BY','NV','VS','DT','RB'][i],.061,paint,.151,y-.004)
    type(.215,z+.065,['052','291','447','806','179'][i],.078,paint,.303,y-.004)
    // Jewelled telltales along the right margin with a black rubber seat.
    for(let k=0;k<2;k++){
      const x=1.966+.112*k
      front(x,z+.035,.061,.061,18.692,!frozen&&i===2&&!k?[.93,.074,.013]:[.189,.011,.008],484)
    }
  }
}
