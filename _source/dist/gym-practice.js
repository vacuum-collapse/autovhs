// A fixed practice screen was put through the painted key. Its doors
// still use the old court and the branch bell is in the other half.
// Only the short upper blind moves. It leaves at least 2.7 m clear.
import {basket} from './gym-hall.js'
const {ceil}=Math
const pair=[-1,1]
export const practiceVS=`
  if(kind==995){
    float age=max(0.,background.w-.127);
    float motor=smoothstep(.04,2.638,age);
    float settle=max(0.,age-2.61);
    float h=.824*motor+.071*sin(14.*settle)*exp(-3.41*settle);
    P.z+=h*uv.y;
    P.y+=.018*uv.y*(sin(18.*age)*motor*exp(-2.39*settle)+sin(uv.x*4.697)*h);
    kind=404;
  }
`
export const practicePaint=`
      if(turned){
        float pitch=3.575+.198*mod(floor(courtCode/32.),8.);
        vec2 localKey=vec2(h.x*gameBall.z-pitch+.899,h.y+(courtCode>=4096.?7.51:-7.51));
        float block=max(abs(localKey.x+1.814)-2.656,abs(localKey.y)-1.81);
        float arc=length(localKey)-4.193;
        float rule=max(line(block,.024),line(arc,.022))*step(localKey.x,.868);
        c=mix(c,vec3(.961,.678,.219),rule*.781);
      }
`

function returnBlind(api,g,x,y,z,w,paint){
  const {vert,quad}=api,{tint,steel,ink}=g
  // The head is captive. The little laths pivot as their profile
  // collapses into the rail. Both hems and the steel strap keep pace.
  const hinge=(u,v,h,d,n,c)=>vert([x+u,y+v,z-h],n,995,u,d,c)
  const count=21,dx=.5*w
  for(let i=0;i<=count;i++){
    const t=i/count,v=(i%2)?.064:.021
    const n=[0,-.8,i%2?-.6:.6]
    for(const s of pair){
      const id=hinge(dx*s,-v,.049+.899*t,t,n,tint(paint,i%2?.593:.874))
      if(i&&s>0)quad(id-3,id-2,id-1,id)
    }
  }
  for(const [u,a,s,col] of [[0,dx,.914,steel],[0,dx,.965,ink],[-dx+.287,.081,.906,ink],[dx-.287,.081,.906,ink]]){
    for(let i=0;i<=1;i++)for(const k of pair){
      const id=hinge(u+a*k,-.078,s+.047*i,1,[0,-1,0],col)
      if(i&&k>0)quad(id-3,id-2,id-1,id)
    }
  }
}
export function dividePractice(room,api,g){
  const q=room.custom.campus,{split:f}=q
  const {x,y,h,runs,half,moving}=f
  const {tint,wallFrame,block,steel,ink,white,teal,light,rod,shadow}=g
  const rim=tint(steel,.527),cap=tint(steel,.886),dark=tint(ink,.458)
  const colour=[[.028,.137,.132],[.316,.064,.031],[.032,.094,.246],[.073,.176,.092]][room.custom.court.scheme]
  block(q.x0,y,6.132,26,.338,.12,rim,404)
  for(let i=-6;i<=6;i++)rod([q.x0+2*i,y,6.25],[q.x0+2*i,y,7.151],.022,rim,404,6)
  for(const [a,b] of runs){
    const w=b-a,n=ceil(w/.673)
    for(const s of pair){
      const t=wallFrame((a+b)*.5,y+s*.124,0,s)
      const l=light(...t.at(0,.14,1.951),t.normal)
      // Cold-rolled uprights protect the exposed edge between each bank
      // of padded wall panels and the grilles of the upper return.
      for(const k of pair){
        const u=(w*.5-.027)*k
        t.b(u,.044,.008,.072,.089,6.116,tint(cap,l),404)
        for(const z of [.286,.779,1.912,3.376,4.981,5.937])t.f(u,.091,z,.016,.016,rim,131)
      }
      t.b(0,.018,.126,w-.089,.05,1.941,dark,404)
      t.b(0,.045,2.042,w-.082,.091,.032,rim,131)
      for(let j=0;j<n;j++){
        const d=(w-.117)/n,u=d*(.5+j-n*.5)
        const face=tint(tint(colour,l),.828+.036*(j%3))
        t.b(u,.073,.14,d-.014,.084,1.879,face,406)
        t.f(u,.116,1.914,d-.021,.019,tint(white,.381),404)
      }
      const size=w-.29
      t.b(0,.028,5.231,size,.074,.647,rim,404)
      t.f(0,.067,5.273,size-.08,.557,dark,404)
      for(let k=0;k<6;k++)t.b(0,.08,5.296+k*.094,size-.073,.047,.034,tint(cap,l),404)
      for(let j=0;j<ceil(size/1.49);j++){
        const u=size*((j+.5)/ceil(size/1.49)-.5)
        t.b(u,.108,5.243,.031,.023,.613,rim,404)
      }
    }
    shadow((a+b)*.5,y,w+.27,.98)
  }
  if(f.lane){
    for(const s of pair){
      const t=wallFrame(f.side,y+s*.124,0,s)
      t.b(0,.018,2.379,2.267,.046,.048,rim,404)
      for(const k of pair)t.b(k*1.107,-.032,.003,.054,.184,2.381,cap,404)
      t.b(0,.027,2.514,1.07,.062,.197,ink,404)
      api.letter(s<0?'COURT 2':'COURT 1',t.at(0,.059,2.61),t.normal,.114,white,.924)
    }
  }
  const front=wallFrame(x,y-.124,0,-1)
  front.b(0,.094,h,2*half+.15,.241,.287,tint(teal,.793),404)
  front.b(0,.205,h+.072,2*half+.09,.046,.018,cap,131)
  front.b(0,.023,h+.358,1.574,.052,.271,dark,404)
  api.letter('PRACTICE',front.at(0,.051,h+.483),front.normal,.157,white,1.39,{tracking:.123})
  for(const u of pair){
    const d=u*(half-.024)
    front.b(d,-.059,0,.064,.249,h,cap,404)
    front.b(d,.074,h-1.071,.067,.067,1.162,dark,404)
    front.b(d,.086,h-1.023,.052,.082,.041,steel,131)
  }
  if(moving)returnBlind(api,g,x,y-.123,h,2*half-.092,tint(colour,1.36))
  else for(let j=0;j<4;j++)front.b(0,.052,h-.061*(j+1),2*half-.099,.068,.054,teal,404)
  // The extra hoop belongs to the practice key, so only the end ring
  // moves when a shot is heard on the main scoreboard circuit.
  const still={...api,vert:(p,n,m,u,v,l)=>api.vert(p,n,m===920?20:m,u,v,l)}
  basket(still,g,wallFrame(f.board,y-.124,0,-1),.403,colour,true)
}
