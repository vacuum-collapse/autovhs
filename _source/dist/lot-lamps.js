// Floor and table lamps, based on the silhouettes and inch measurements
// in the 1993 Sears Home lighting section. Small profiles are reused on
// the spindles but the necks, feet, sockets and shades differ by model.
const colours=['#af7c45','#dbab5b','#ada389','#cf904c','#ae9a69']
const glaze=['#24433f','#903c48','#f1e7c9','#667393','#594649','#86acaa','#333533']
const {PI,cos,sin}=Math
const both=[-1,1]
const foot=(d,z,Z,x=0)=>[x,0,.5*(z+Z),d,d,Z-z]
function lampKit(g,lod){
  const near=lod===0,mid=lod===1,far=lod===2
  const brass=g.paint('#d6a559','chrome',0,.91),lacquer=g.paint('#fff5d5','steel',1)
  const polished=g.paint('#f8dfac','chrome'),bakelite=g.paint('#352921','plastic')
  const shadow=g.paint('#4b3829','rubber',0,.59),glass=g.paint('#ede5d7','glass')
  const shade=g.paint('#ecd9b5','shade'),edging=g.paint('#b5976b','fabric')
  const enamel=g.paint('#fffafa','ceramic',1),lead=g.paint('#746457','rubber')
  const stem=(z,Z,r,p=brass,x=0)=>g.rod([x,0,z],[x,0,Z],r,p,near?10:6,false)
  function fitting(x,z){
    if(!near)return
    g.lathe([x,0,z],[[.009,0],[.018,.007],[.018,.029],[.019,.03],[.019,.046],[.014,.047]],bakelite,8)
    g.lathe([x,0,z],[[.014,.047],[.017,.057],[.03,.076],[.031,.091],[.024,.103],[0,.109]],glass,8)
    g.rod([x+.014,0,z+.023],[x+.038,0,z+.023],.004,shadow,6)
  }
  function footplate(x,width,h,coat=brass){
    const lathe=(profile,p,s=near?12:8)=>g.lathe([x,0,0],profile.map(([r,a])=>[r*width,a*h]),p,s)
    if(far)return lathe([[0,0],[1,.11],[1,.52],[.16,1],[0,1]],coat,6)
    if(mid)return lathe([[0,0],[1,0],[1,.27],[.78,.51],[.24,.79],[.14,1]],coat,8)
    lathe([[0,0],[.974,0],[.974,.111],[.829,.11]],shadow)
    lathe([[.94,.09],[1,.115],[1,.227],[.976,.247],[.889,.255],[.858,.38],[.673,.514],[.398,.593],[.352,.727],[.21,.763],[.206,.925],[.135,1],[0,1]],coat)
    // Thin turned inlay and a coiled length of flex tied to the foot.
    lathe([[.86,.373],[.85,.405]],polished)
    let a=[x,.037,h*.87]
    for(let i=0;i<11;i++){
      const phi=i*.58
      const b=[x+.33*width*cos(phi),width*(.43+.164*sin(phi)),h*(.913-.013*i)]
      g.rod(a,b,.0033,lead,5,false);a=b
    }
    g.box(a,[.024,.013,.012],bakelite,0,[0,0,.42])
  }
  function cloth(x,z,Z,r,R,outer=shade,knob=0){
    const n=near?16:mid?10:6
    // Open at the top and the bottom. A recessed liner and two beaded
    // seams catch the overhead light if the lamp is lying on its side.
    g.lathe([x,0,0],[[r,z],[R,Z]],outer,n)
    if(!far){
      g.lathe([x,0,0],[[R-.004,Z-.002],[r-.004,z+.002]],g.paint('#dfcba7','fabric',0,.59),n)
      if(near){
        g.lathe([x,0,0],[[r-.005,z+.004],[r+.001,z],[r+.0003,z+.006]],edging,n)
        g.lathe([x,0,0],[[R+.003,Z-.005],[R+.001,Z],[R-.005,Z]],edging,n)
        for(let i=0;i<3;i++){
          const phi=i*PI*2/3+.23
          g.rod([x,0,Z-.012],[x+(R-.002)*cos(phi),(R-.002)*sin(phi),Z-.006],.0014,brass,5,false)
        }
      }
      stem(z+.042,Z,.0037,brass,x)
    }
    if(knob)g.lathe([x,0,Z],[[.004,0],[.009,knob*.21],[.012,knob*.56],[.009,knob*.88],[0,knob]],brass,near?8:6)
  }
  return {near,mid,far,brass,lacquer,polished,bakelite,shadow,glass,shade,edging,enamel,stem,fitting,footplate,cloth}
}

// 66-inch flared-glass uplighter, 1 inch post on a three-tier foot.
const torch={
  id:'brass-uplighter',kind:'lamp',size:[.318,.318,1.6764],mass:6.35,com:[0,0,.545],
  colors:colours,cells:[foot(.292,0,.044),foot(.04,.044,1.43),foot(.106,1.43,1.512),
    foot(.169,1.512,1.609),foot(.251,1.609,1.656),foot(.318,1.656,1.6764)],
  draw(g,lod){
    const k=lampKit(g,lod)
    const {near,mid,far,brass,lacquer}=k
    k.footplate(0,.146,.069,lacquer)
    k.stem(.064,1.479,.0127,lacquer)
    const n=near?16:mid?10:6
    if(near){
      g.lathe([0,0,0],[[.014,1.385],[.025,1.395],[.021,1.414],[.044,1.435],[.045,1.461],[.052,1.475]],brass,12)
      k.fitting(0,1.451)
      k.stem(1.405,1.413,.022,k.shadow)
      k.stem(.083,.112,.0157,k.polished)
    }
    const bell=near?[[.046,1.459],[.06,1.528],[.085,1.581],[.119,1.633],[.159,1.67],[.157,1.6764],
      [.114,1.639],[.081,1.586],[.055,1.528],[.042,1.459]]:
      mid?[[.036,1.453],[.073,1.575],[.159,1.6764],[.151,1.6764],[.033,1.453]]:
      [[.033,1.465],[.159,1.6764]]
    g.lathe([0,0,0],bell,g.paint('#dce2e1','glass'),n)
  }
}

// Articulated arm folded back on the knuckle for storage.
const elbow={
  id:'swing-arm',kind:'lamp',size:[.388,.388,1.4224],mass:5.2,com:[-.031,0,.448],
  colors:colours,cells:[foot(.274,0,.057,-.052),foot(.033,.057,1.103,-.052),
    [.028,.019,1.078,.201,.081,.039],foot(.388,1.11,1.16),foot(.332,1.16,1.284),
    foot(.279,1.284,1.395),foot(.023,1.395,1.4224)],
  draw(g,lod){
    const k=lampKit(g,lod),{near,far,brass,lacquer}=k
    const x=-.052
    k.footplate(x,.137,.073,lacquer)
    k.stem(.068,1.084,.0127,lacquer,x)
    k.stem(1.071,1.201,.012,brass)
    if(!far){
      for(const z of [1.062,1.091]){
        g.rod([x,0,z],[.116,.046,z],.005,brass,6,false)
        g.rod([.116,.046,z],[0,0,z],.005,brass,6,false)
      }
      g.rod([.116,.046,1.054],[.116,.046,1.102],.009,brass,7)
    }else g.rod([x,0,1.076],[0,0,1.079],.009,brass,5,false)
    if(near){
      g.lathe([x,0,0],[[.013,1.004],[.024,1.027],[.026,1.035],[.015,1.048],[.016,1.063],[.016,1.096],[0,1.103]],brass,8)
      k.fitting(0,1.139)
    }
    k.cloth(0,1.11,1.395,.193,.126,k.shade,.0274)
  }
}

// Fluted glazed ceramic table lamp, 23 inches including the ball top.
const ambassador={
  id:'ceramic-column',kind:'tableLamp',size:[.378,.378,.5842],mass:3.18,com:[0,0,.167],
  colors:glaze,cells:[foot(.158,0,.037),foot(.136,.037,.106),foot(.162,.106,.266),foot(.099,.266,.346),
    foot(.378,.319,.366),foot(.337,.366,.449),foot(.284,.449,.561),foot(.024,.561,.5842)],
  draw(g,lod){
    const k=lampKit(g,lod),{brass,enamel,near,mid,far}=k
    const n=near?16:mid?10:6
    const p=(profile,coat)=>g.lathe([0,0,0],profile,coat,n)
    if(near)p([[0,0],[.076,0],[.079,.004],[.079,.012],[.074,.015],[.072,.022],[.061,.026],[.061,.039]],brass)
    else p([[0,0],[.079,0],[.064,.035]],brass)
    p(near?[[.06,.023],[.064,.064],[.077,.137],[.081,.202],[.076,.234],[.069,.252],[.053,.266],
      [.032,.273],[.024,.288],[.031,.301],[.031,.306],[0,.306]]:
      mid?[[.06,.029],[.081,.173],[.074,.248],[.026,.285],[.026,.309],[0,.309]]:
      [[.061,.029],[.081,.211],[.02,.29]],enamel)
    if(!far){
      k.stem(.304,.36,.011,brass);k.fitting(0,.337)
      if(near)p([[.029,.302],[.033,.307],[.022,.314],[.012,.319]],brass)
    }
    k.cloth(0,.319,.561,.188,.128,g.paint('#efe8d5','fabric',.112),.0232)
  }
}
const melon={
  id:'melon',kind:'tableLamp',size:[.348,.348,.4572],mass:3.17,com:[0,0,.124],
  colors:glaze,cells:[foot(.15,0,.065),foot(.21,.065,.187),foot(.109,.187,.241),
    foot(.348,.232,.287),foot(.311,.287,.361),foot(.257,.361,.438),foot(.023,.438,.4572)],
  draw(g,lod){
    const k=lampKit(g,lod),{near,mid,brass,enamel}=k
    g.lathe([0,0,0],near?[[0,0],[.073,0],[.075,.008],[.072,.014],[.077,.046],[.094,.083],[.105,.142],
      [.098,.17],[.082,.184],[.046,.197],[.029,.213],[.038,.222],[.036,.228],[0,.228]]:
      mid?[[0,0],[.073,0],[.088,.061],[.105,.144],[.086,.181],[.032,.22],[0,.22]]:
      [[0,0],[.074,0],[.105,.131],[.035,.229]],enamel,near?16:mid?10:6)
    if(!k.far){k.stem(.219,.279,.0117,brass);k.fitting(0,.238)}
    k.cloth(0,.232,.438,.173,.1,g.paint('#fff3e1','shade',.14),.0192)
  }
}
// A 14 inch pull-chain bank lamp. Dark leaf glass and milk-white liner
// are separate profiles, so a toppled shade shows its bulb and its rim.
const banker={
  id:'bank-lamp',kind:'tableLamp',size:[.298,.188,.3556],mass:3.17,com:[0,.008,.113],
  colors:['#184832','#1f604c','#509180','#f3e8c6','#a44132'],
  cells:[foot(.188,0,.049),foot(.041,.049,.218),[0,0,.209,.242,.043,.039],
    [0,0,.271,.298,.137,.079],[0,0,.333,.273,.114,.0452]],
  draw(g,lod){
    const k=lampKit(g,lod),{near,mid,far,brass}=k
    k.footplate(0,.094,.051)
    k.stem(.043,.211,.0126,brass)
    g.rod([-.128,0,.204],[.128,0,.204],.009,brass,near?8:5,false)
    for(const s of both){
      g.rod([s*.127,0,.204],[s*.142,0,.285],.007,brass,near?8:5,false)
      if(!far)g.rod([s*.116,0,.289],[s*.149,0,.289],.013,brass,near?10:6)
      if(near)g.rod([s*.142,0,.284],[s*.142,0,.311],.006,k.bakelite,7)
    }
    if(near){
      g.rod([.109,0,.292],[-.046,0,.292],.022,k.glass,10)
      g.rod([-.055,0,.292],[-.109,0,.292],.024,k.bakelite,10)
      g.rod([-.085,-.021,.285],[-.085,-.021,.137],.0015,brass,5,false)
      g.rod([-.085,-.021,.139],[-.085,-.021,.124],.004,brass,6)
      g.lathe([0,0,0],[[.013,.129],[.021,.163],[.021,.182],[.014,.193],[.014,.21],[0,.219]],brass,10)
    }
    const bottle=g.paint('#ffffff','glass',1),pale=g.paint('#d2cdc0','ceramic',0,.66)
    const n=near?14:mid?8:4
    function arc(i,side,d){
      const angle=i*PI/n
      const x=side*(.136-d-.008*sin(angle))
      return [x,(.071-d)*cos(angle),.239+(.1166-d)*sin(angle)]
    }
    for(let i=0;i<n;i++){
      const a=arc(i,-1,0),b=arc(i,1,0),c=arc(i+1,1,0),d=arc(i+1,-1,0)
      g.quad(a,b,c,d,bottle)
      if(near)g.quad(arc(i,-1,.004),arc(i+1,-1,.004),arc(i+1,1,.004),arc(i,1,.004),pale)
      for(const s of both){
        const A=arc(i,s,0),B=arc(i+1,s,0)
        g.tri([s*.135,0,.239],s>0?A:B,s>0?B:A,bottle)
        if(near)g.rod(A,B,.0021,k.brass,5,false)
      }
    }
    if(near||mid)for(const i of [0,n])g.rod(arc(i,-1,0),arc(i,1,0),.0025,k.polished,6)
  }
}
export const lampLots=[torch,elbow,ambassador,melon,banker]
