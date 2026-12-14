// Coordinated decorating ranges. The paint, broadloom and smaller
// laminated or enamelled parts come from separate swatches. Values
// here are diffuse reflectances in the renderer's working space.
export const dyeBook={
  red:     [[.628,.138,.151],[.343,.045,.064],[.208,.034,.052]],
  blue:    [[.143,.335,.687],[.058,.159,.389],[.039,.078,.199]],
  green:   [[.167,.498,.296],[.067,.229,.149],[.032,.121,.092]],
  plum:    [[.446,.229,.451],[.241,.106,.236],[.104,.061,.123]],
  apricot: [[.823,.427,.268],[.511,.215,.169],[.285,.098,.067]],
  gold:    [[.766,.539,.106],[.443,.249,.045],[.244,.151,.039]],
  aqua:    [[.239,.591,.591],[.091,.364,.326],[.043,.184,.167]]
}
export const hueNames=['auto','neutral',...Object.keys(dyeBook)]

export function dyeOrder(controls,base,local,weirdness,consistency){
  const asked=controls.hue
  const chosen=asked&&dyeBook[asked]
  // When matching the rest of the building, repeat the colour across
  // sections but let the quantity of material ordered vary by tenancy.
  const index=Math.floor(7*(local(1411)<consistency?base(718):local(566)))
  const taste=hueNames[2+index]
  const localJob=local(2821)<.072+.151*weirdness
  const contract=base(538)<.14+.16*weirdness&&local(2322)<.39+.61*consistency
  const vary=!controls.classic&&(localJob||contract)
  const colour=asked==='neutral'?0:controls.colour??(chosen?.94:vary?.53+.47*local(998):0)
  return {hue:colour>0||chosen?chosen?asked:taste:'neutral',colour,paintRun:Math.floor(local(579)*4)}
}

// Do not stain the camera or light sources. New pigment belongs to
// individual materials and can return light to adjacent neutral surfaces.
export function officeDyes(room){
  const p=room.profile
  if(!p?.colour||room.custom||room.sight||!room.id||room.kind==='below')return
  const set=dyeBook[p.hue]
  if(!set)return
  const [chroma,floor,rail]=set
  const [cover,tint,trim]=[
    [.72,.88,.95], // coordinated range
    [.26,.99,1],   // dark floor below pale walls
    [.94,.59,.79], // intense wall emulsion
    [.91,.98,1]    // all surfaces from a single book
  ][p.paintRun||0]
  const wall=chroma.map((v,i)=>.762+(v-.762)*cover)
  const velvet=floor.map((v,i)=>.323+(v-.323)*tint)
  return {wall,floor:velvet,rail,cover,trim,strength:p.colour}
}

// Colour is applied to the diffuse layer before highlights, incident
// light, reflections or the camcorder. Use the existing paper relief,
// wear, texture, joint and pile luminance to carry the new surface dye.
export const dyeFS=`
  if(wallDye.a>0.){
    bool sheet=kind==0||kind==38;
    bool porcelain=stock.y>3.5;
    bool parquet=stock.y>2.5&&stock.y<3.5;
    float luma=dot(c,vec3(.236,.632,.132));
    float strength=wallDye.a;
    if((sheet&&abs(n.z)<.5)||kind==740){
      float y=max(.015,luma);
      vec3 newColour=wallDye.rgb*(y/(parquet?.604:stock.y>1.5?.661:.532));
      // Ink in the velour roll sits over the new stock. It still has
      // its own colour and catches specular light independently.
      if(parquet){
        float ink=1.-smoothstep(.143,.41,y);
        newColour=mix(newColour,railDye.rgb*(1.9*y+.33),.62*ink);
      }
      // The decorator left old caulk, damage and grout unpainted.
      float chip=max(.0,upkeep.z*2.-1.)*smoothstep(.701,.832,finish.b);
      if(porcelain){
        vec2 join=fract(plane/.1524);
        float grout=line(edge(.5-abs(join-.5)),.014);
        newColour=mix(newColour,vec3(y),grout*.69);
      }
      c=mix(c,newColour,strength*(1.-.49*chip));
    }else if(kind==1){
      if(!parquet){
        vec3 pile=floorDye.rgb*clamp(luma/.295,.02,1.76);
        if(stock.y>1.5){
          // Keep the glazed squares paler than wall-to-wall broadloom
          // and cut the inlaid stripe out of the matching dark laminate.
          vec3 tile=mix(railDye.rgb,wallDye.rgb,smoothstep(.135,.429,luma));
          pile=mix(tile,vec3(.61,.597,.574),.133)*(.46+1.09*luma);
        }
        c=mix(c,pile,strength);
      }
    }else if(kind==3||kind==4||kind==128||kind==741||kind==742){
      float base=kind==3?.089:kind==4?.181:kind==128?.155:kind==741?.186:.651;
      vec3 cladding=railDye.rgb*clamp(luma/base,.09,2.4);
      if(kind==742)cladding+=.105*wallDye.rgb;
      c=mix(c,cladding,railDye.a*strength);
    }else if(kind==127){
      c=mix(c,mix(wallDye.rgb,vec3(.798,.79,.764),.56)*(luma/.68),.85*strength);
    }
  }
`
