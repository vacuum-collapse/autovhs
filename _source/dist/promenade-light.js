// The lantern is an extended source. The circular gallery masks it
// independently at every sample. Along the streets each glazed section
// becomes a smaller area source, visible from the rake and handrail.
const {abs,min,max,sqrt,floor,cos,sin,PI,exp}=Math
const clip=t=>max(0,min(1,t))
const roll=t=>(t=clip(t),t*t*(3-2*t))
const cell=(x,y)=>floor(x*.3333333)+128*floor(y*.3333333)
const offsets=[[0,0],...Array.from({length:6},(_,i)=>[cos(i*PI/3)*.661,sin(i*PI/3)*.661])]
export function promenadeLight(room){
  const p=room.profile,c=room.custom
  const bounce=p.bounce??1,level=2**(1.38*(p.lighting-.5))
  const day=level*(.789+.393*c.day),warmth=c.warmth
  const lights=new Map()
  const centres=c.courts.map(t=>({...t,
    samples:offsets.map(([u,v])=>[t.x+u*t.sky,t.y+v*t.sky]),
    glassZ:t.cap+t.pitch*.421}))
  for(const l of room.emitters||[]){
    const sky=l.w>.9&&l.h>.9
    if(sky&&centres.some(t=>(t.x-l.x)**2+(t.y-l.y)**2<t.sky*t.sky))continue
    const radius=sky?10.4:6.42,key=cell(l.x,l.y)
    const lamp={...l,sky}
    const n=sky?4:3
    for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){
      const k=key+i+j*128
      const x=3*(floor(l.x/3)+i+.5),y=3*(floor(l.y/3)+j+.5)
      if((x-l.x)**2+(y-l.y)**2>(radius+2.128)**2)continue
      if(!lights.has(k))lights.set(k,[])
      lights.get(k).push(lamp)
    }
  }
  const slope=.181+.348*p.scale
  const sx=(p.seed&1?1:-1)*slope,sy=.168+.413*p.warmth
  const direct=level*roll((c.day-.586)/.386)/sqrt(1+sx*sx+sy*sy)
  return (point,n)=>{
    const nx=n[0],ny=n[1],nz=n[2]
    const x=point[0]+nx*.011,y=point[1]+ny*.011,z=point[2]+nz*.011
    const t=centres[y<c.centerY?0:1],outside=y<c.south||y>c.north
    const u=x-t.x,v=y-t.y,r=sqrt(u*u+v*v)
    const court=clip((t.r-r+1.91)*.384)
    const upper=t.mezz&&z>t.deck-.145
    const close=clip(1-abs(z-(upper?t.deck:0))*1.117)
    const tint=.057+.058*court
    const ambient=level*(.041+bounce*tint)*(.931+.112*max(0,nz))*(1-.319*close*(1-max(0,nz)))
    const amber=.948+.089*warmth
    let R=ambient*1.13,G=ambient,B=ambient*.847
    if(!outside&&r<t.r+2.66&&z<t.glassZ-.013){
      const cover=roll(.63+(t.r-r+1.18)*.361)
      const h=t.glassZ-z
      const plane=t.mezz?(t.soffit+.127-z)/h:0
      const diameter=t.sky*2
      let sky=0
      for(const sample of t.samples){
        const a=sample[0]-x,b=sample[1]-y
        let hole=1
        if(plane>0){
          const d=sqrt((u+a*plane)**2+(v+b*plane)**2)
          hole=roll(.5+(t.gallery-d)/(.461+.178*h))
          if(hole<.007)continue
        }
        const sq=a*a+b*b+h*h+.461,inv=1/sqrt(sq)
        const cosine=max(0,(nx*a+ny*b+nz*h)*inv)
        const projected=.013+.987*diameter*diameter/(.531*diameter*diameter+sq)
        sky+=hole*projected*(.058+cosine)*(.37+.63*h*inv)
      }
      sky*=cover*day*.142
      R+=sky*.854;G+=sky*.943;B+=sky*1.031
      if(direct>0){
        const X=u+h*sx,Y=v+h*sy
        const reach=t.sky-sqrt(X*X+Y*Y)
        let pass=roll(.5+reach/(.36+.127*h))
        if(plane>0){
          const a=u+sx*h*plane,b=v+sy*h*plane
          pass*=roll(.5+(t.gallery-sqrt(a*a+b*b))/(.32+.127*h*plane))
        }
        if(pass>.014){
          const incidence=max(0,nx*sx+ny*sy+nz)
          const light=direct*incidence*pass*cover*(.587+.516*p.lighting)
          R+=light*1.134;G+=light*1.012;B+=light*.856
        }
      }
    }else if(outside){
      const d=y<c.south?min(abs(y-1.71),abs(y-4.75)):min(abs(y-c.north-1.26),abs(y-c.north-4.29))
      const near=max(0,abs(x-c.centerX)-.49)
      const glow=level*(.107+.136*bounce)*exp(-2.87*(d*d+near*near)-2.369*abs(2.71-z))
      R+=glow;G+=glow*1.013;B+=glow*.991
    }
    const group=lights.get(cell(x,y))
    if(!group)return [R,G,B]
    for(const l of group){
      const a=l.x-x,b=l.y-y,h=l.z-z,d=a*a+b*b+h*h
      if(d>(l.sky?103.2:40.5))continue
      const I=1/sqrt(.106+d),cosine=max(0,(a*nx+b*ny+h*nz)*I)
      let pass=1
      if(t.mezz&&r<t.r+1.79&&(l.z-t.soffit)*(z-t.soffit)<0){
        const plane=(t.soffit-z)/h
        pass=roll(.5+(t.gallery-sqrt((u+a*plane)**2+(v+b*plane)**2))/.681)
      }
      if(l.sky){
        const source=(.046+.993*cosine)*(.18+.82*max(0,h)*I)
        const energy=pass*l.energy*source*(16.61/(5.278+d))*clip((103.2-d)*.032)*(c.day*.415+.799)
        R+=energy*.786;G+=energy*.906;B+=energy*1.094
      }else{
        const beam=l.z<2.31?.379+.621*abs(h)*I:.153+.847*max(0,h)*I
        const e=(.112+5.413*cosine)*beam*pass/(.264+d)
        const fill=(.121+.144*cosine)*bounce*(.076+.924*pass)/(1+.319*d)
        const power=l.energy*(e+fill)*clip((40.5-d)*.098)
        R+=power*l.r*amber;G+=power*l.g;B+=power*l.b
      }
    }
    return [R,G,B]
  }
}

export const promenadeVS=`
  if(kind==683||kind==684||kind==688||kind==699){
    // Position, enamel highlights and lettering all ride one eccentric.
    bool type=kind==688||kind==699;
    float code=type?floor((uv.y+40.)/80.):floor((uv.y+1.5)/4.);
    bool bulb=!type&&uv.x>1.;
    float depth=type?floor(uv.x)*.01:uv.x-(bulb?2.:0.);
    float turn=3.14159265*(type?(floor(uv.y)-code*80.)/32.:(uv.y-4.*code));
    float age=encounter-96.*code;
    float w=smoothstep(1.24,1.626,age)*(1.-smoothstep(4.774,5.16,age));
    if(bulb){
      float glow=smoothstep(.86,1.18,age)*(1.-smoothstep(5.08,5.51,age));
      L+=vec3(2.94,1.787,.771)*glow*(.94+.06*cos(12.754*age));
    }
    float ride=.045*w*sin(6.377*(age-1.24)-.271);
    vec2 axis=vec2(sin(turn),cos(turn));
    float a=sin(.718*ride),b=cos(.718*ride)-1.,h=P.z-.368;
    P.xy+=axis*(depth*b-h*a);
    P.z+=depth*a+h*b+.524*ride;
    float k=dot(N.xy,axis);
    N.xy+=axis*(b*k-a*N.z);
    N.z+=k*a+b*N.z;
    if(type){
      kind=kind==699?601:129;
      uv=fract(uv);
    }
  }
  if(kind==685||kind==686||kind==690){
    float code=floor((uv.y+2.)/4.);
    float age=encounter-96.*code;
    if(kind==685){
      float track=.795*smoothstep(1.47,2.92,age)*(1.-smoothstep(4.64,6.21,age));
      P.xy+=vec2(uv.x,uv.y-4.*code)*track;
    }else{
      float w=.38*smoothstep(1.03,2.21,age)*(1.-smoothstep(3.36,4.56,age));
      float k=max(0.,age-4.56);
      P.z+=w+.037*exp(-15.*k)*abs(sin(k*34.));
      if(kind==690)kind=330;
    }
  }
  if(kind==695){
    // All points on the model bus use the same signed distance of
    // the camera along the vitrine, even after a room origin shift.
    float turn=floor((uv.x+4.)*.125);
    vec2 axis=vec2(cos(turn/256.),-sin(turn/256.));
    float reach=dot(eye.xy-P.xy,axis)+(uv.x-turn*8.);
    float move=1.-smoothstep(-.311,4.257,reach);
    P.xy+=axis*(uv.y*move);
    kind=20;
    uv=vec2(0.);
  }
  if(kind==687){
    float metal=floor((uv.x+3.)/8.);
    float idx=mod(metal,4.);
    float age=encounter-96.*floor(metal*.25);
    float dir=floor((uv.y+2.)/4.);
    float t=seconds;
    if(age>=.81&&age<4.78)t+=.81+3.97*clamp((age-3.13)/1.65,0.,1.)-age;
    float elapsed=floor(t)+smoothstep(.871,1.,fract(t));
    float spin=6.28318530718*elapsed/(idx<.5?43200.:idx<1.5?3600.:60.);
    if(idx>2.5)spin=.191*sin(2.942*seconds+.58);
    vec2 rel=uv-vec2(metal*8.,dir*4.);
    vec2 motion=mat2(cos(spin),-sin(spin),sin(spin),cos(spin))*rel-rel;
    P.xyz+=vec3(cos(dir/512.)*motion.x,-sin(dir/512.)*motion.x,motion.y);
    kind=idx>2.5?330:20;
  }
`


export const promenadeFS=`
  }else if(kind==680||kind==681){
    // Blue and green precast aggregate, set in pairs round a darker
    // core. Newer galleries have circles in place of square borders.
    vec2 h=uv;
    float code=floor((h.x+16.)/32.);
    float dye=floor((h.y+32.)/64.);
    h-=vec2(32.*code,64.*dye);
    float rim=abs(h.x),r=length(h),joint=0.;
    float bronze=0.,tone=0.,accent=0.,ink=0.;
    if(kind==680){
      vec2 m=abs(h);
      float diamond=(m.x+m.y)*.7071068;
      float star=min(max(m.x,m.y),max(diamond,abs(m.x-m.y)*.7071068));
      float side=code==0.?max(m.x,m.y):code==2.?diamond:code==3.?star:r;
      float hem=abs(side-4.77);
      float ring=abs(r-2.182);
      bronze=max(line(hem-.279,.0126),line(ring-.143,.0096));
      tone=max(line(hem,.277),line(ring,.138));
      ink=max(line(hem-.219,.061),line(r-.921,.097));
      accent=max(line(r-1.026,.041),line(r-1.697,.047));
      float w=8.*abs(atan(h.y,h.x))/3.14159265;
      float points=abs(fract(w*.5+.5)-.5);
      float ray=(1.-smoothstep(.0,.018,points-.261*max(0.,1.-r*.562)));
      if(code!=0.)accent=max(accent,ray*(1.-smoothstep(.49,1.67,r)));
      if(code==1.||code==3.){
        float band=abs(1.-points*2.);
        tone=max(tone,.493*line(r-4.18+.239*band,.071));
      }
    }else{
      float trail=abs(rim-1.692);
      float piece=floor(h.y/.186);
      float repeat=abs(fract(h.y/2.97+.5)-.5);
      float border=line(trail,.277);
      tone=border;
      float key=line(trail-.211,.066);
      ink=key*step(.5,mod(piece,2.));
      accent=max(border*step(6.99,mod(piece,8.)),line(max(rim,2.97*repeat),.163));
      bronze=max(line(trail-.283,.009),line(rim-2.074,.008));
      if(code==1.){
        float square=abs(fract(h.y/.186+.5)-.5);
        float sides=max(abs(trail-.211),.186*square);
        tone=max(tone,line(rim-.522,.047));
        ink=max(ink,line(sides,.062)*step(.5,mod(piece,2.)));
      }
      if(code>=2.)accent=max(accent,line(trail-.421,.045));
      if(code==3.)tone*=.431;
    }
    vec2 size=vec2(.4572);
    vec2 parts=local.xy/size;
    vec2 seam=fract(parts+.5)-.5;
    joint=max(line(seam.x,.00291),line(seam.y,.0029));
    // The aggregate should break up under a grazing view, then settle
    // into the mean colour of each batch in a more distant shot.
    vec3 quartz=tex(ceiling,local.xy*vec2(.168,.181));
    vec3 dust=tex(carpet,local.xy*.173);
    vec3 strain=tex(patina,local.xy*.544);
    float aggregate=.31*quartz.g+.893*dust.g;
    float chips=smoothstep(.739,.817,aggregate)-1.51*(1.-smoothstep(.469,.612,aggregate));
    float grain=.558+.417*aggregate+.216*strain.g+.078*hash(floor(parts))+.249*chips;
    vec3 coat=dye==0.?vec3(.113,.409,.429):dye==1.?vec3(.204,.358,.576):
      dye==2.?vec3(.422,.212,.277):vec3(.601,.476,.309);
    vec3 ribbon=dye<1.?vec3(.557,.246,.158):dye<2.?vec3(.657,.256,.124):
      dye<3.?vec3(.142,.398,.462):vec3(.579,.143,.098);
    vec3 field=mix(vec3(1.126,1.229,1.201),coat,tone);
    if(kind==681&&dye==1.)field=mix(field,vec3(.203,.467,.379),line(abs(abs(rim-1.692)-.204),.064));
    field=mix(field,ribbon,accent);
    field=mix(field,vec3(.119,.135,.143),ink);
    c=mix(field,vec3(1.04,.692,.359),bronze)*grain;
    c*=1.-.497*joint-.157*finish.r-.34*muck;
    float buff=.082+.076*abrasion+.061*strain.r;
    polished=(.962-.397*joint-.52*finish.r)*(1.-.276*muck);
    highlight(reflect(-v,n),buff-.036*bronze,.319+.583*bronze);
    // Two small warm pools reach the floor at the nose of the ride.
    // The crimped reflectors move with the eccentric rather than the
    // platform. Both lights share the same warm-up as the filaments.
    if(gameBall.w>.86&&gameBall.w<5.51&&P.z<.1){
      float a=gameBall.w;
      vec2 axis=vec2(-sin(gameBall.z),-cos(gameBall.z)),delta=P.xy-gameBall.xy;
      float along=dot(delta,axis)-.696;
      if(along>0.&&along<2.61){
        float reach=smoothstep(.86,1.18,a)*(1.-smoothstep(5.08,5.51,a));
        float wobble=sin(6.377*(a-1.24)-.271)*smoothstep(1.24,1.626,a)*(1.-smoothstep(4.774,5.16,a));
        float lateral=abs(dot(delta,vec2(axis.y,-axis.x)));
        float spread=.081+.212*along;
        vec2 d=(lateral+vec2(-.225,.225))/spread;
        vec2 cones=exp(-d*d);
        float heel=.288+.034*wobble;
        float falloff=smoothstep(.154,heel+.19,along)/(1.+4.33*along*along);
        falloff*=1.-smoothstep(1.69,2.61,along);
        irradiance+=vec3(.409,.199,.061)*falloff*reach*(cones.x+cones.y)*polished;
      }
    }
  }else if(kind==682){
    // The laminate passes diffuse light. Between supports, the inside
    // of the cold overlap takes a thin streak of condensed water.
    vec2 sash=fract(uv+.5)-.5;
    float cap=min(abs(sash.x),abs(sash.y));
    float trim=max(line(sash.x,.0096),line(sash.y,.0084));
    vec3 stain=tex(wear,uv*vec2(.657,.131));
    vec3 trail=tex(patina,uv*vec2(.871,.089));
    vec3 haze=tex(plaster,local.xy*vec2(.114,.077));
    float edgeFog=(1.-smoothstep(.017,.146,cap))*(.296+.431*soil+.227*stain.r);
    float moss=(1.-smoothstep(.067,.144,cap))*smoothstep(.236,.693,trail.r)*soil;
    float grey=.427+.251*haze.g+.152*stain.g+.164*trail.b+.248*hash(floor(uv));
    float lap=.38*line(abs(sash.y)-.023,.007);
    c=mix(vec3(.821,.903,.886),vec3(1.029,1.,.959),smoothstep(.09,.79,facing));
    c*=grey*(1.-.792*trim-.636*edgeFog-.243*finish.r-.098*muck)*(1.-lap);
    c*=1.-moss*vec3(.42,.27,.39);
  }else if(kind==683||kind==684||kind==698){
    float metal=kind==684?1.:0.;
    vec3 fleck=tex(patina,plane*vec2(1.664,1.228));
    c=vec3(.91+.211*fleck.g-.162*finish.r-.137*muck);
    vec3 ray=reflect(-v,n);
    float beam=max(ray.z,0.);
    c+=metal*vec3(.277,.298,.321)*beam*beam;
    float white=1.-smoothstep(.013,.283,abs(ray.z-.79));
    float roof=1.-smoothstep(.036,.126,abs(ray.z-.485));
    float cap=1.-smoothstep(.037,.193,abs(ray.z-.089));
    float pin=abs(cos(atan(ray.x,ray.y)*8.));
    float rib=smoothstep(.924,.989,pin);
    vec3 sheenSky=vec3(.81,.914,1.)*white*(1.-.73*rib);
    // The shell has a glossy gel coat. Its white reflections are much
    // narrower than the highlights of the crimped aluminium bands.
    float flash=pow(max(0.,1.-abs(ray.z-.61)*10.77),2.)*(.46+.47*rib);
    float sheen=(kind==698?.044:.091)+.417*metal+.126*pow(1.-facing,3.);
    spec+=vec3(.39,.449,.507)*flash*(.26+.54*metal)*(1.-.37*abrasion);
    c*=1.-.086*soil*smoothstep(.56,.94,fleck.r);
    spec+=(sheenSky+.467*roof+.137*cap)*sheen*(1.-.47*finish.r-.34*muck);
    c*=1.-metal*.526*cap;
    spec+=vec3(.072,.081,.093)*(.258+.742*metal)*pow(1.-facing,3.);
    highlight(ray,.062+.087*abrasion+.045*fleck.r,.519+.585*metal);
  }else if(kind==685||kind==696){
    vec3 ray=reflect(-v,n);
    vec3 draw=tex(carpet,vec2(local.x+local.y,P.z)*vec2(.247,7.231));
    float brush=.641+.43*draw.r+.293*finish.g-.237*muck;
    float band=1.-smoothstep(.017,.186,abs(ray.z-.374));
    float welt=smoothstep(.05,.42,ray.z);
    c=vec3(brush*(.789+.349*welt+.427*band));
    spec+=vec3(.041,.052,.049)*(band+.618*welt);
    highlight(ray,.187+.049*abrasion,.588);
  }else if(kind==686){
    float course=local.z/.062;
    float rib=abs(fract(course+.5)-.5);
    float rf=line(rib,.031),rf2=line(rib-.147,.052);
    float grit=tex(patina,plane*vec2(.587,1.936)).g;
    c=vec3(.884+.231*grit-.689*rf+.147*rf2-.291*finish.r-.229*muck);
    highlight(reflect(-v,n),.153,.307);
  }else if(kind==692){
    float age=encounter-96.*floor(uv.y+.5);
    float away=smoothstep(1.33,1.39,age)*(1.-smoothstep(3.54,3.63,age));
    if(uv.x>1.5)away=0.;
    float on=abs(uv.x-1.)<.48?away:1.-away;
    c=vec3(.081+on,.039+.723*on,.04+.413*on);
  }else if(kind==689){
    // Three successive legends share the segments of the seven bar display.
    float age=encounter-96.*floor(uv.y+.5);
    float segment=floor(uv.x+.5);
    bool led=age<.293?segment!=0.&&segment!=3.:age<.812?segment==1.||segment==3.:segment!=6.;
    c=vec3(led?1.126:.068);
  }else if(kind==691){
    float code=floor((uv.y+.4)/4.);
    float age=encounter-96.*code;
    float w=smoothstep(1.03,2.21,age)*(1.-smoothstep(3.36,4.56,age));
    float l=clamp(uv.y-4.*code,0.,1.);
    float falloff=smoothstep(.0,.93,2.*min(uv.x,1.-uv.x));
    float bleed=falloff*smoothstep(.05,1.,l)*w;
    outColor=vec4(.914,.746,.511,.237*bleed);
    return;
  }else if(kind==693){
    // Slats and two tapes on each venetian blind. Filter the strips back
    // to the mean shade when their pitch becomes smaller than a pixel.
    float rep=P.z/.047;
    float lip=abs(fract(rep+.5)-.5);
    float slat=.711+.193*cos(6.283185*rep)-.297*line(lip,.089);
    float fade=smoothstep(.262,.817,fwidth(rep));
    float cord=line(abs(uv.x-.5)-.362,.008);
    c=vec3(mix(slat,.687,fade)+.104*cord);
    c*=1.-.197*muck-.114*finish.r;
    highlight(reflect(-v,n),.347,.126);
  }else if(kind==694){
    // Woven two-colour pennants above the court. A rising sun, four
    // folded petals and a double pinstripe recall the centre's identity.
    float design=floor((uv.x+.5)*.25);
    vec2 h=uv-vec2(4.*design+.5,.493);
    h.y*=2.;
    vec3 dye=design<.5?vec3(.046,.239,.211):design<1.5?vec3(.111,.213,.458):
      design<2.5?vec3(.421,.079,.186):vec3(.576,.216,.054);
    float inner=abs(h.x),margin=abs(h.y);
    float border=max(line(inner-.463,.009),line(margin-.941,.008));
    float low=1.-smoothstep(.0,.032,h.y+.227*h.x);
    vec2 shape=h-vec2(0.,-.157);
    float r=length(shape),turn=atan(shape.x,shape.y);
    vec2 curve=vec2(r,sin(turn*2.)*r);
    float sun=1.-smoothstep(.186,.192,r);
    float petal=1.-smoothstep(.34,.353,curve.x+.916*abs(curve.y));
    float wing=line(r-.371,.009);
    float ripple=line(abs(h.y-.569+.046*sin(8.81*h.x))-.096,.029);
    vec3 gold=vec3(.921,.672,.279);
    vec3 ivory=vec3(.836,.761,.532);
    c=dye*mix(.689,1.21,low);
    c=mix(c,ivory,max(wing,petal));
    c=mix(c,gold,max(sun,max(border,ripple)));
    c*=.77+.317*tex(carpet,uv*vec2(.71,1.419)).r-.168*finish.r-.154*muck;
  }else if(kind==697){
    // Narrow banded ceramic pier tiles and opening jambs.
    vec2 sheet=vec2((local.x+local.y)/.151,P.z/.151);
    vec2 g=fract(sheet+.5)-.5;
    float seam=max(line(g.x,.0094),line(g.y,.0094));
    float scuff=1.-smoothstep(.0,.497,P.z);
    c=vec3(.731+.246*finish.g+.127*hash(floor(sheet)));
    c*=1.-.267*seam-.25*finish.r-.319*muck-.231*soil*scuff;
    highlight(reflect(-v,n),.133+.045*abrasion,.421*(1.-seam));
`

