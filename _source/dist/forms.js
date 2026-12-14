import {glyphSheet} from './glyphs.js'

// Forms and fittings shared between the cubicle banks. Codes are packed
// alongside the paper UV so the type and tint stay fixed to the page.
const front=[0,-1,0],up=[0,0,1],ink=[.052,.049,.043],dark=[.027,.023,.02]
const paper=[.84,.821,.762],stone=[.591,.578,.488],chrome=[.39,.38,.35]
const moss=[.137,.157,.13],steel=[.266,.267,.245],rust=[.247,.037,.019]
const scale=(c,k)=>[c[0]*k,c[1]*k,c[2]*k]
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]
const unit=a=>scale(a,1/Math.hypot(...a))
export function printedSurface(api,at,dir,dye){
  return (p,u,v,n,c,m,code=0)=>{
    const normal=dir(n),color=dye(c,m)
    const first=api.vert(at(...p),normal,m,code*2,0,color)
    api.vert(at(...add(p,u)),normal,m,code*2+1,0,color)
    api.vert(at(...add(p,v)),normal,m,code*2,1,color)
    api.vert(at(...add(add(p,v),u)),normal,m,code*2+1,1,color)
    api.quad(first,first+1,first+2,first+3)
  }
}
export function looseForm(print,u,v,z,a,c=paper,identity){
  const U=[.213*Math.cos(a),.213*Math.sin(a),0],V=[-.289*Math.sin(a),.289*Math.cos(a),0]
  const p=[u-(U[0]+V[0])/2,v-(U[1]+V[1])/2,z]
  const form=identity??(Math.abs(Math.floor(z*2212+u*177+v*113))%4)
  print(p,U,V,up,c,430,form)
}

// The worktop bullnose folds around the front edge. The two sides
// terminate against partitions, the back behind a cable raceway.
export function worktop({face,print},w){
  const length=w-.067,x=-length*.5,U=[length,0,0],D=[0,.673,0]
  print([x,-.715,.732],U,D,up,stone,433,length>1.8?1:0)
  const rows=[
    [-.715,.732,stone,20],[-.722,.729,scale(stone,.91),20],
    [-.725,.725,[.235,.108,.042],29],[-.725,.702,[.166,.084,.033],29],
    [-.722,.697,scale(stone,.57),20],[-.715,.694]
  ]
  for(let i=1;i<rows.length;i++){
    const [y,z,col,m]=rows[i-1],[v,h]=rows[i]
    face([x,y,z],U,[0,v-y,h-z],unit([0,h-z,y-v]),col,m)
  }
  face([x,-.715,.694],U,D,[0,0,-1],scale(stone,.32))
  for(const s of [-1,1])face([s*length*.5,-.715,.694],D,[0,0,.038],[s,0,0],scale(stone,.77))
  // Return flanges are integral to the fabric channel.
  face([-w*.5,-.056,.893],[w,0,0],[0,0,.042],front,steel,40)
  face([-w*.5,-.056,.935],[w,0,0],[0,.024,0],up,chrome,40)
  face([-w*.5,-.0566,.898],[w,0,0],[0,0,.009],front,dark)
}

// A pressed front with a metal index and a folded aluminium pull.
// Concealed interior walls and the underside never face the aisle.
export function pedestal({face,print}){
  for(let j=0;j<3;j++){
    const z=.062+j*.208,y=-.655,U=[.356,0,0],W=[0,0,.201]
    print([.332,y,z],U,W,front,stone,432,j)
    for(const s of [-1,1])face([.51+s*.178,y,z],[0,.023,0],W,[s,0,0],scale(steel,.613),40)
    face([.332,y,z+.201],U,[0,.023,0],up,steel,40)
    face([.448,y,z+.126],[.124,0,0],[0,-.021,-.007],unit([0,-1,3]),chrome,11)
    face([.448,y-.021,z+.11],[.124,0,0],[0,0,.009],front,chrome,11)
    face([.448,y-.021,z+.11],[.124,0,0],[0,.005,.006],[0,-.6,-.8],ink)
  }
}

const bands=[[.062,.109,.133],[.283,.034,.023],moss,[.234,.169,.041],ink,[.065,.048,.077]]
// Rows of lever-arch binders. The top leaf block sits below the cover
// edge. A last file can lean into its neighbour until their corners meet.
export function register({face,print,block,shadow},count,shade,disorder){
  if(!count)return
  const w=.051,D=.278,H=.315
  const x=-.802,y=-.068,z=.737,step=w+.0021
  const leaning=count>1?.021*disorder*(.4+shade):0
  const width=count*step+.019+leaning
  const center=x+.5*(width-.019)
  shadow(center,y-D*.52,width+.148,.452,.73251)
  block(center,y-D*.46,.732,width,.231,.005,ink,40)
  for(const s of [-1,1]){
    const end=center+s*(width*.5-.004)
    face([end,y-.216,z],[0,.176,0],[0,0,.159],[s,0,0],steel,40)
    face([end,y-.216,z+.159],[-s*.003,0,0],[0,.176,0],up,chrome,40)
  }
  for(let i=0;i<count;i++){
    const style=(Math.floor(shade*6)+i)%6
    const c=bands[style],lean=i===count-1?leaning:0
    const depth=y-.002-.016*disorder*(.5+.5*Math.sin(i*12.3+shade*67))
    const X=x+step*i+lean,Y=depth-D
    const h=H-.002*(i%3)
    const V=[-lean,0,h],N=unit([h,0,lean]),U=[w,0,0]
    print([X,Y,z],U,V,front,paper,429,style)
    if(i===0||lean)face([X,Y,z],[0,D,0],V,scale(N,-1),scale(c,.76),144)
    face([X+w,Y,z],[0,D,0],V,N,c,144)
    print([X-lean,Y,z+h-.004],U,[0,D,0],up,paper,431,style)
    if(i===count-1){
      for(const height of [.121,.209]){
        const left=X+w-lean*height/h+.00039
        face([left,Y+.031,z+height],[0,.027,0],[-lean*.009/h,0,.009],N,chrome,11)
        face([left+.00018,Y+.032,z+height+.001],[0,.025,0],[-lean*.007/h,0,.007],N,ink,422)
      }
    }
  }
}

export function bulletin({print,face},shade,disorder,addressed){
  const x=-.55+.968*shade
  const slope=.081*disorder*Math.sin(shade*27)
  const V=[slope*.29,.009,.29],U=[.212,0,-slope*.212]
  const base=[x-slope*.29,-.043,1.108+slope*.106]
  // Bottom lifts away from the felt, leaving a faint dark edge beneath.
  face([base[0]+.004,-.033,base[2]-.004],U,[V[0],0,V[2]],front,scale(steel,.72),30)
  print(base,U,V,unit([slope*.031,-1,.031]),scale(paper,.78),430,addressed?0:Math.floor(4*shade))
  face([x+.096,-.045,1.377],[.013,0,0],[0,0,.012],front,rust)
  face([x+.096,-.045,1.389],[.013,0,0],[0,.011,0],up,scale(rust,1.53))
  face([x+.096,-.045,1.377],[0,.011,0],[0,0,.012],[-1,0,0],scale(rust,.684))
}

// The short headings use the same atlas as the room signs. The body
// is a filtered field of individual type marks, margins and punched holes.
const headers=['CALL REGISTER','INTEROFFICE MEMO','CONTINUATION','PRINT LOG']
const titles=headers.flatMap(str=>Array.from({length:4},(_,j)=>{
  let word=0
  for(let k=0;k<4;k++)word|=glyphSheet[0].indexOf(str[4*j+k]||' ')<<(8*k)
  return (word>>>0)+'u'
})).join(',')
const copy=[
  'Date     24 OCT 96       Ref    402',
  'From     Records         Room    04',
  'To       Switchboard',
  'TIME     FROM           EXT    RESULT',
  '08:41    RECEPTION      402    HELD',
  '09:14    RECORDS        402    NO REPLY',
  '09:32    STORES         402    ENGAGED',
  '09:46    RECEPTION      402    RETURNED',
  'Please leave a line after each entry.',
  'Initial the counterfoil before filing.',
  'Return the completed book to Records.',
  'Copy     Counter file'
]
const typescript=copy.flatMap(str=>Array.from({length:10},(_,j)=>{
  let word=0
  for(let k=0;k<4;k++)word|=glyphSheet[0].indexOf(str[4*j+k]||' ')<<(8*k)
  return (word>>>0)+'u'
})).join(',')
export const formsShader=`
  }else if(kind>=429&&kind<=433){
    float choice=floor(uv.x*.5);
    vec2 p=uv-vec2(choice*2.,0.);
    vec2 border=.5-abs(p-.5);
    vec3 surface=tex(patina,plane*vec2(2.64,2.12));
    float speck=.863+.21*surface.b+.061*surface.g;
    float age=upkeep.y;
    if(kind==429||kind==431){
      const vec3 cover[6]=vec3[6](vec3(.061,.108,.133),vec3(.283,.034,.023),
        vec3(.137,.157,.13),vec3(.234,.169,.041),vec3(.052,.049,.043),vec3(.065,.048,.077));
      vec3 cloth=cover[clamp(int(choice),0,5)]*1.23;
      float marbling=tex(carpet,plane*1.38).b;
      cloth*=speck*(.47+1.23*marbling+.19*surface.g);
      c=cloth;
      if(kind==429){
        // A darkened cover fold, ruled insert and rolled metal eyelet.
        vec2 card=.5-abs((p-vec2(.5,.584))/vec2(.864,.684));
        float d=edge(card);
        float label=smoothstep(-.012,.003,d);
        vec3 stock=vec3(.907,.891,.827)*speck;
        float rule=fract((p.y-.245)*8.);
        float lines=line(rule-.5,.013)*step(p.y,.783);
        float stripe=step(.766,p.y)*step(p.y,.871);
        float edgeInk=line(p.y-.881,.006)+line(p.y-.756,.006)+line(p.y-.272,.005);
        stock*=1.-.53*lines-.82*edgeInk;
        stock*=mix(vec3(1.),.043+cloth*2.18,stripe);
        vec2 cell=(p-vec2(.15,.691))*vec2(10.2,-28.);
        vec2 stepSize=vec2(${glyphSheet[1]}.,${glyphSheet[2]}.);
        int ix=clamp(int(floor(cell.x)),0,6);
        int id=ix==3?${glyphSheet[0].indexOf('-')}:(ix==0?4:(ix<3?int(choice)+ix:(ix-4)*3+1));
        vec2 g=(vec2(id%${glyphSheet[1]},id/${glyphSheet[1]})+.5+(fract(cell)-.5)*.81)/stepSize;
        float digits=textureGrad(glyphAtlas,g,dFdx(cell)*.81/stepSize,dFdy(cell)*.81/stepSize).r;
        stock*=1.-.953*digits*step(.0,cell.x)*step(cell.x,7.)*step(.0,cell.y)*step(cell.y,1.);
        c=mix(cloth,stock,label);
        c*=.77+.23*smoothstep(.0,.067,border.x)+.331*line(border.x-.059,.018);
        c*=1.-.28*line(d+.012,.011);
        vec2 hole=(p-vec2(.5,.151))*vec2(1.,6.15);
        float radius=length(hole);
        float steel=line(radius-.259,.027);
        float bore=1.-smoothstep(.214,.239,radius);
        c*=1.-.96*bore;
        c=mix(c,vec3(.34+.22*cos(hole.y*15.+hole.x*3.1)),steel);
        c*=1.-.207*line(radius-.296,.016);
        c*=.69+.31*smoothstep(.0,.056,border.y);
        highlight(reflect(-v,n),.094+.061*surface.r,.073+.473*steel);
      }else{
        float d=edge(border*vec2(.177,1.));
        float grain=p.x*23.+.27*sin(p.y*6.);
        float leaves=sin(grain*6.283)*(1.-smoothstep(.2,.8,fwidth(grain)));
        float ridge=smoothstep(.006,.013,d);
        float skive=smoothstep(.022,.031,d);
        float hollow=1.-.71*smoothstep(.713,.872,p.y);
        vec3 pages=vec3(.615,.577,.481)*speck*(.732+.139*leaves)*hollow;
        c=mix(cloth,vec3(.014),ridge);
        c=mix(c,pages,skive);
      }
    }else if(kind==430){
      // A typewritten note or ruled multipart form. Preserve the density
      // of the page as the pin, letterhead and fine print fall below a pixel.
      vec2 cell=(p-vec2(.153,.917))*vec2(23.,-21.);
      vec2 grid=vec2(${glyphSheet[1]}.,${glyphSheet[2]}.);
      const highp uint title[16]=uint[16](${titles});
      int column=clamp(int(floor(cell.x)),0,15);
      highp uint chars=title[clamp(int(choice),0,3)*4+column/4];
      int id=int((chars>>uint(8*(column%4)))&255u);
      vec2 k=(vec2(id%${glyphSheet[1]},id/${glyphSheet[1]})+.5+(fract(cell)-.5)*.743)/grid;
      float mark=textureGrad(glyphAtlas,k,dFdx(cell)*.743/grid,dFdy(cell)*.743/grid).r;
      mark*=step(.0,cell.x)*step(cell.x,16.)*step(.0,cell.y)*step(cell.y,1.);
      float margin=step(.116,p.x)*step(p.x,.92);
      float rule=margin*(line(p.y-.848,.003)+line(p.y-.837,.001)+line(p.y-.091,.001));
      float ruled=1.-step(.5,mod(choice,2.));
      vec2 typed=(p-vec2(.132,.821))*vec2(51.,-33.);
      int row=int(floor(typed.y));
      int index=clamp(int(floor(typed.x)),0,39);
      int which=row<3?row:row==5?3:row==7?4:row==9?5:row==11?6:row==13?7:-1;
      if(ruled<.5&&row>=3)which=row==6?8:row==7?9:row==9?10:row==16?11:-1;
      // The four calls are also present on the carbon copy. A second
      // sheet carries the corresponding instructions to Switchboard.
      const highp uint copy[120]=uint[120](${typescript});
      highp uint word=copy[clamp(which,0,11)*10+index/4];
      int glyph=int((word>>uint(8*(index%4)))&255u);
      vec2 glyphUV=(vec2(glyph%${glyphSheet[1]},glyph/${glyphSheet[1]})+.5+(fract(typed)-.5)*.711)/grid;
      float type=textureGrad(glyphAtlas,glyphUV,dFdx(typed)*.711/grid,dFdy(typed)*.711/grid).r;
      float text=which>=0&&typed.x>=0.&&typed.x<40.?type*.938:0.;
      float fields=line(p.x-.286,.001)+line(p.x-.579,.001)+line(p.x-.716,.001);
      float form=step(.108,p.y)*step(p.y,.671)*margin*ruled;
      float under=line(fract(typed.y*.5)-.116,.016);
      under=mix(under,.032,smoothstep(.363,1.64,fwidth(typed.y)));
      float guide=((fields+under)*form+line(p.y-.665,.002)*margin);
      float stamp=line(length((p-vec2(.819,.202))*vec2(1.,1.35))-.076,.004);
      stamp*=step(choice,.5);
      float holes=length(vec2(p.x-.041,mod(p.y-.177,.277)-.083));
      float edgeDist=edge(border);
      float crease=exp(-134.*abs(p.y-.42-.063*p.x));
      float stock=speck*(.908+.096*finish.g+.093*surface.r-.065*crease*age);
      c=vec3(stock)*(1.-.17*line(edgeDist,.004));
      c*=1.-vec3(.037,.042,.101)*age-vec3(.13,.21,.234)*soil*surface.r;
      c*=1.-vec3(.891,.872,.804)*min(1.,.959*mark+.84*rule+.519*guide+text);
      c*=1.-vec3(.023,.66,.68)*stamp;
      if(holes<.009&&ruled>.5&&p.y>.11&&p.y<.89)discard;
    }else if(kind==432){
      // Pressed steel face and a recessed aluminium ticket frame.
      float edgeDist=edge(border*vec2(1.76,1.));
      float bevel=line(edgeDist-.016,.008);
      vec2 name=vec2(.158,.088)-abs(p-vec2(.5,.821));
      float tag=edge(name);
      float rim=line(tag-.013,.012);
      float tab=smoothstep(.022,.033,tag);
      float shadow=exp(-39.*max(.0,length(max(abs(p-vec2(.5,.54))-vec2(.157,.017),vec2(0.)))-.012));
      float pull=line(p.y-.52,.003)*step(abs(p.x-.5),.18);
      float catchRadius=length((p-vec2(.842,.817))*vec2(1.76,1.));
      float catchEdge=line(catchRadius-.038,.007)*step(1.5,choice);
      float slot=line(p.x-.842,.003)*step(catchRadius,.02)*step(1.5,choice);
      c=vec3(.446*speck*(.57+.43*smoothstep(.0,.021,edgeDist)+.151*bevel));
      c*=.762+.238*smoothstep(.0,.21,p.y);
      c*=1.-.622*shadow-.29*pull;
      c*=1.-.32*line(tag+.003,.007);
      c+=vec3(.326*rim+.311*catchEdge);
      c=mix(c,vec3(.874,.857,.69)*speck,tab);
      c*=1.-.91*slot-.772*tab*line(p.y-.824,.006)*step(abs(p.x-.47),.069);
      c*=1.-.24*muck-.081*age;
      highlight(reflect(-v,n),.14+.073*finish.g,.079+.212*rim);
    }else{
      // Worn laminate with reflected fabric colour at the divider.
      float width=mix(1.735,1.919,choice);
      float edgeDist=min(width*border.x,.673*(1.-p.y));
      float wall=.479*exp(-19.*edgeDist)+.212*exp(-7.*edgeDist);
      float lip=exp(-138.*p.y);
      float stain=soil*surface.r*.222+.294*muck;
      float rubbed=smoothstep(.16,.88,surface.b)*upkeep.z;
      c=vec3(speck*(.944+.074*finish.b+.044*lip)*(1.-wall));
      c*=1.-vec3(.638,.807,.918)*stain;
      c*=1.-.36*line(edgeDist-.002,.0017);
      highlight(reflect(-v,n),.149+.074*surface.g-.047*rubbed,.091*(1.-wall));
    }
`
