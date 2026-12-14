// The Clerks' Copy, 1536 px. A hand-drawn fictional cadastral plate,
// mortgage forms, spread, binding, labels and letters for both offices.
// Uses the URW Base 35 family. See SALON-REGISTRE.md for build steps.
import {writeFileSync} from 'node:fs'
const root=['<svg xmlns="http://www.w3.org/2000/svg" width="1536" height="1536" viewBox="0 0 1536 1536">']
let state=1896492
const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
const jitter=n=>(rand()-.5)*n*2,choose=a=>a[Math.floor(rand()*a.length)]
const ink='#473732',umber='#604a39',pink='#c5857c',carmine='#9d3e3a',red='#a12932',rose='#dab3a2',sage='#8a916a',blue='#253764',paper='#f7f3e5',olive='#57604b',buff='#f2e3bf',gold='#e6c682',wine='#682721',slate='#345669',green='#365953'
const faces=['Nimbus Sans Narrow','Nimbus Sans','Nimbus Roman','Nimbus Mono PS','URW Bookman','Z003']
const add=v=>root.push(v)
const shape=(d,c=ink,w=1,f='none',e='')=>add('<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="'+f+'" '+e+'/>')
const rule=(x,y,X,Y,c=ink,w=1,e='')=>shape('M'+x+' '+y+' L'+X+' '+Y,c,w,'none',e)
const rect=(x,y,w,h,f,c='none',k=0,e='')=>add('<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" stroke="'+c+'" stroke-width="'+k+'" fill="'+f+'" '+e+'/>')
const ellipse=(x,y,a,b,c=ink,w=1,f='none',e='')=>add('<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" stroke="'+c+'" stroke-width="'+w+'" fill="'+f+'" '+e+'/>')
const put=(s,x,y,sz,c=ink,key='2',anchor='middle',space=0,e='')=>add('<text x="'+x+'" y="'+y+'" style="font-family:'+faces[Number(key[0])]+';font-size:'+sz+'px;fill:'+c+';text-anchor:'+anchor+';letter-spacing:'+space+'px'+(key.includes('b')?';font-weight:bold':'')+(key.includes('i')?';font-style:italic':'')+'" '+e+'>'+s+'</text>')
const group=(x=0,y=0,deg=0,s=1,e='')=>add('<g transform="translate('+x+' '+y+') rotate('+deg+') scale('+s+')" '+e+'>')
const end=()=>add('</g>')
const sep=(x=0,y=0,a=1)=>group(x,y,0,1,'opacity="'+a+'"')
const typed=(s,x,y,sz,c=blue)=>put(s,x+jitter(.4),y+jitter(.38),sz,c,'3b','start',0,'opacity="'+(.84+.16*rand())+'"')
function edgeFold(x,y,l,deg,flip=1){
  group(x,y,deg)
  for(const [x0,w,c,a] of [[-2.5,6,ink,.028],[.7,1.3,'#fff',.52],[-.4,1.1,umber,.28],[-1.2,2.1,ink,.095],[2.5,2.4,'#fff',.093]])
    rule(x0*flip,0,(x0+jitter(.7))*flip,l,c,w,'opacity="'+a+'"')
  end()
}
// A bell instead of official arms, an invented clerk's mark above the gate.
function bell(x,y,s,c){
  group(x,y,0,s)
  for(const d of ['M-27 21 C-13 12 -23 -6 -11 -15 Q-8 -18 -3 -20 V-24 H3 V-20 Q7 -19 11 -15 C23 -6 13 12 27 21 Z','M-25 16 H25 M-15 -9 Q0 -11 15 -9 M-20 11 H20 M-15 7 Q-13 -2 -12 -6 M-10 7 L-9 -6 M11 7 L10 -6 M-9 -14 Q0 -18 9 -14','M-8 22 Q0 35 8 22 Z','M-3 -24 V-29 H3 V-24 M-10 -25 L-6 -30 M10 -25 L6 -30'])shape(d,c,1.65)
  end()
}
function rosette(x,y,n,r,c,w){
  group(x,y)
  for(let i=0;i<n;++i){
    group(0,0,i*(360/n))
    shape('M0 0 Q-'+r*.44+' -'+r*.71+' 0 -'+r+' Q'+r*.44+' -'+r*.71+' 0 0',c,w)
    end()
  }
  end()
}
function stamped(s,x,y,t,w,h,c=red){
  group(x,y,t,1,'opacity=".84"')
  rect(-w*.5,-h*.5,w,h,'none',c,2)
  rect(-w*.5+3,3-h*.5,w-6,h-6,'none',c,.75)
  put(s,0,.202*h,h*.565,c,'0b','middle',.9)
  for(let i=0;i<w*.46;i++)rect(jitter(w*.52),jitter(h*.49),.25+1.9*rand(),.35+.9*rand(),paper,'none',0,'opacity=".51"')
  end()
}
function seal(x,y,deg,s,c=slate,when='16 OCT. 96'){
  group(x,y,deg,s,'opacity=".83"')
  for(const [r,w] of [[47,2],[43,1.2],[32,1.7],[29,.6]])ellipse(0,0,r,r,c,w)
  const arc=(label,a,b,f)=>{
    for(let i=0;i<label.length;i++){
      group(0,0,a+(b-a)*i/(label.length-1))
      put(label[i],0,f,10,c,'0b','middle')
      end()
    }
  }
  arc('BUREAU DES INSCRIPTIONS',-103,103,-34)
  arc('QUATRE-PALIERS',65,-65,41)
  bell(0,-14,.34,c)
  rule(-28,0,28,0,c,.9)
  put(when,0,11,11,c,'0b')
  rule(-25,14,25,14,c,.9)
  put('17',0,24,10,c,'2b')
  for(let i=0;i<122;i++)rect(jitter(44),jitter(43),.36+1.56*rand(),.41+1.4*rand(),paper,'none',0,'opacity=".57"')
  end()
}
function stamp(x,y,deg,s,amount='8,00'){
  group(x,y,deg,s)
  rect(-43,-25,86,50,paper)
  for(let j=0;j<2;j++){
    for(let i=-42;i<43;i+=4)ellipse(i,(j?25:-25),1.2,1.2,umber,.4,buff)
    for(let i=-22;i<24;i+=4)ellipse((j?43:-43),i,1.2,1.2,umber,.4,buff)
  }
  for(let i=-20;i<=20;i+=1.3)rule(-38,i,38,i,'#7aacb0',.6)
  rect(-39,-21,78,42,'none',slate,.88)
  ellipse(-18,0,19,19,slate,1.7,'#e4f0e2')
  ellipse(-18,0,17,17,slate,.56)
  rosette(-18,0,18,16,slate,.33)
  ellipse(-18,0,12,12,slate,.6,'#e6f4f4')
  bell(-18,0,.36,slate)
  put('QUATRE-PALIERS',19,-12,5,blue,'0b')
  put('DROITS',19,-4,7,slate,'2b')
  put(amount,19,10,14,red,'2b')
  put('F R A N C S',19,17,5,red,'0b')
  end()
}
// Hand-rubbed vellum, flax inclusions, foxing and oil at the folds.
// Very small fibre detail is supplied at run time by the print shader.
function stock(w,h,c,wear){
  rect(0,0,w,h,c)
  for(let i=0;i<w*h*.0028*wear;i++){
    const a=rand(),u=rand()*w,v=rand()*h
    ellipse(u,v,.44+rand()*a*3.1,.38+rand()*a*1.7,'none',0,choose(['#fff',ink,'#fff',pink]),'opacity="'+(.12+.14*a)+'"')
  }
  for(let i=0;i<w*h*.00028*wear;i++){
    const radius=9+rand()*33
    ellipse(rand()*w,rand()*h,radius,radius*.7,'none',0,choose(['#fff',umber,'#ebc273']),'opacity="'+(.016+.048*rand())+'"')
  }
  for(let j=0;j<3;j++)rect(j*2.7,j*2.7,w-j*5.4,h-j*5.4,'none','#8d5832',5.5,'opacity="'+(.073-.021*j)*wear+'"')
}
function plate(name,x,y,w,h,col,age){
  group(x,y)
  add('<clipPath id="'+name+'"><rect width="'+w+'" height="'+h+'"/></clipPath><g clip-path="url(#'+name+')">')
  stock(w,h,col,age)
}
const closePlate=()=>{end();end()}


// Section C, third of five plates. The facades front the actual street.
// Each parcel narrows or widens independently towards its back boundary.
plate('cadastre',0,0,1016,656,'#eedbb2',1.09)
add('<defs><filter id="tremor"><feTurbulence type="fractalNoise" baseFrequency=".030 .071" numOctaves="3" seed="31" result="g"/><feDisplacementMap in="SourceGraphic" in2="g" scale="4.2" xChannelSelector="R" yChannelSelector="G"/></filter><pattern id="grass" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><path d="M1 0 V4" stroke="#718253" stroke-width="1.36"/></pattern></defs>')
add('<clipPath id="frame"><path d="M27 27 H989 V629 H27 Z"/></clipPath><g clip-path="url(#frame)">')
group(508,328,-9,1,'filter="url(#tremor)"')
group(-508,-328)
let number=113
function district(x,y,bx,by,X,Y,BX,BY,n,empty=.24){
  function parcel(t,v){
    const u=((x*(1-t)+bx*t)*(1-v)+(X*(1-t)+BX*t)*v)
    const z=((y*(1-t)+by*t)*(1-v)+(Y*(1-t)+BY*t)*v)
    return [u,z]
  }
  let t=0,T=0
  for(let i=0;i<n;i++){
    const g=i===n-1?1:(i+1+jitter(.2))/n,G=i===n-1?1:g+jitter(.115)/n
    const a=parcel(t,0),b=parcel(g,0),c=parcel(G,1),d=parcel(T,1)
    const inner=(u,v)=>parcel((t*(1-u)+g*u)*(1-v)+(T*(1-u)+G*u)*v,v)
    const garden=rand()<empty
    shape('M'+[a,b,c,d].join(' L')+' Z',umber,.8,garden?choose(['#aeb083','url(#grass)','none']):'none')
    const h=.14+rand()*.21
    if(!garden){
      const U=.42+.55*rand(),D=.34+rand()*.27
      let plan=rand()<.66?[a,b,inner(1,h),inner(U,h),inner(U,D),inner(U-.157,D),inner(U-.157,h),inner(0,h)]:[a,inner(U,0),inner(U,h),inner(0,h)]
      shape('M'+plan.join(' L')+' Z',ink,.8,choose([pink,'#d89281','#c18273','#d99c8b','#dbafa0']))
      if(rand()<.38)shape('M'+[d,inner(.57,1),inner(.57,.87),inner(0,.87)].join(' L')+' Z',ink,.78,rose)
    }
    const label=inner(.37+rand()*.22,.64+rand()*.18)
    group(label[0],label[1],jitter(6)+Math.atan2(d[1]-a[1],d[0]-a[0])*180/Math.PI)
    put(String(number++),0,3,11.3,ink,'2i')
    end()
    t=g;T=G
  }
}
function rue(txt,x,y,a,sz=18,spacing=.7){
  group(x,y,a)
  put(txt,0,0,sz,ink,'5','middle',spacing)
  end()
}
// A small town on a bend in the canal, its tax office occupying an island block.
district(-103,185,196,185,-92,6,197,-23,6,.47)
district(226,185,476,198,229,-25,516,-84,6,.49)
district(497,198,721,172,542,-88,699,-74,4,.65)
district(746,174,1087,157,729,-97,1130,-76,6,.67)
rue('Chemin    des     Clos',607,96,-53,17)
rue('Les   vignes',840,105,-17,20)
rue('Rue           Haute',357,211,4,19,1.9)
rue('de             la            Cloche',824,191,-4,19,1.5)
rue('Allée   des   Sablons',503,106,-81,14)
district(-88,216,190,216,-79,333,185,337,7)
district(-85,442,179,423,-79,333,185,337,8)
district(218,218,449,228,214,309,441,320,7)
district(433,427,206,420,441,320,214,309,5,.31)
rue('Rue    Basse',318,446,2,18)
rue('Rue    du    Four',208,315,-88,17)
district(745,207,1094,188,764,344,1086,323,9)
district(1113,443,782,412,1086,323,764,344,8)
rue('Passage  du  Retour',751,321,80,14)
rue('Rue des  Saules',902,449,5,17)
// Central registry, two paired courtyards, duplicated vestibules.
shape('M477 229 L714 204 L751 412 L462 429 Z',umber,1,'#ead5aa')
shape('M481 243 L559 235 L554 268 L505 273 L496 340 L475 343 Z',ink,.86,pink)
shape('M575 234 L696 221 L705 256 L623 262 L628 281 L610 282 L605 258 L578 262 Z',ink,.86,pink)
shape('M704 281 L725 280 L746 408 L682 411 L678 388 L720 386 Z',ink,.86,pink)
shape('M476 363 L504 360 L500 395 L568 392 L569 422 L471 429 Z',ink,.86,'url(#grass)')
group(597,328,-4)
for(const f of [-1,1]){
  add('<g transform="scale('+f+' 1)">')
  shape('M2 -37 H78 V-18 H62 V23 H78 V42 H2 V24 H14 V-19 H2 Z M24 -15 V18 H52 V-15 Z',ink,1.1,'#547477','fill-rule="evenodd"')
  end()
}
put('217',0,7,17,ink,'2i')
end()
rue('Bureau    des    Dépôts',626,392,-5,16)
for(const [x,y,t] of [[534,287,'214'],[560,278,'215'],[653,272,'216'],[696,369,'218'],[514,353,'219']])rue(t,x,y,jitter(13),14)
ellipse(598,335,106,82,carmine,2,'none','transform="rotate(-11 598 335)" opacity=".73"')
shape('M680 369 Q746 317 675 272',carmine,1.32)
rue('Place    des   Salles',461,344,-86,18)
rue('Rue  de  la Halle',606,214,-6,16)
district(-81,477,180,456,-68,669,153,666,6,.63)
district(209,455,428,461,187,721,365,716,6,.52)
district(458,462,745,441,433,560,736,534,7,.21)
district(785,442,1102,471,804,539,1087,571,6,.4)
rue('Fourcelles',196,499,-85,12)
rue('Rue          de          la         Maison           Commune',609,443,-4,17)
shape('M385 713 C475 554 522 659 693 604 Q883 555 1123 650 L1127 607 Q883 529 695 569 C531 613 477 518 385 713 Z','#506b60',1.2,'#90a59c')
shape('M400 695 C484 546 529 620 694 585 Q895 535 1120 628','#d2ddbf',.86)
rue('Canal   de    la    Basse    Ville',649,600,-13,17)
rue('aux     Pâtis',305,561,-3,23)
rue('Île       des         Moulins',656,643,-7,18)
end()
end()
end()
for(const [b,w] of [[22,2.1],[27,.9]])rect(b,b,1016-2*b,656-2*b,'none',ink,w)
rect(37,36,275,133,'#efddb7',ink,1.15)
rect(41,40,267,125,'none',umber,.71)
put('COMMUNE   DE',174,61,13,ink,'2b','middle',2.4)
put('QUATRE-PALIERS',174,90,25,ink,'2b','middle',1.3)
put('Section C, dite des Salles',174,119,23,ink,'5')
rule(62,126,287,126,ink,.68)
put('3ᵉ  Feuille.   Échelle de 1 à 1 250.',174,148,15,ink,'2i')
group(928,92,9)
ellipse(0,0,37,37,ink,.66,'#eeddb4')
for(let i=0;i<8;i++){
  group(0,0,45*i,i%2?.54:1)
  shape('M0 0 L-8 -8 L0 -47 L8 -8 Z',ink,.77,buff)
  shape('M0 0 L-8 -8 L0 -47 Z',ink,.77,ink)
  end()
}
put('N',0,-52,12,ink,'2b')
end()
rect(43,568,232,46,buff,umber,.92)
for(let i=0;i<10;i++)rect(59+i*20,580,20,7,i%2?buff:ink,ink,.7)
for(let i=0;i<=5;i++)put(String(i*20),59+i*40,604,13,ink,'2i')
put('1838',951,611,17,ink,'2i')
edgeFold(338,0,656,0)
edgeFold(678,0,656,0,-1)
edgeFold(0,328,1016,-90)
seal(839,548,-13,1.23,red,'12 MAI 72')
closePlate()


// An invented mill on smooth laid stock. The mould's two chain wires
// frame a bell with wire curls like the old French hand-moulded papers.
function water(x,y,deg,s){
  group(x,y,deg,s)
  for(const [color,dx,a] of [[slate,.75,.10],['#fff',-.86,.45]]){
    sep(dx,dx,a)
    for(let i=-5;i<=5;i++)rule(i*48,-167,i*48,152,color,.9)
    for(const f of [-1,1]){
      add('<g transform="scale('+f+' 1)">')
      shape('M0 -88 C2 -84 19 -76 8 -67 C13 -66 24 -71 18 -77 Q8 -83 16 -86 Q30 -88 30 -73 Q32 -83 39 -80 Q33 -57 6 -60 C2 -48 25 7 47 28 Q20 23 0 25 M6 -64 Q34 -70 21 -83 M47 27 L47 33 Q26 28 0 32',color,2.4)
      end()
    }
    ellipse(0,39,7,9,color,2)
    put('Q • P',0,81,27,color,'2b','middle',2)
    put('XVII',0,117,15,color,'2i','middle',1)
    end()
  }
  end()
}
plate('request',1016,0,520,656,'#f9f8ed',.33)
water(258,322,-7,.99)
const ridge='#314e6c'
rect(22,23,476,57,'none',ridge,1.58)
rect(28,29,60,45,ridge)
bell(58,51,.65,paper)
put('CONSERVATION DES HYPOTHÈQUES',264,49,18,ridge,'0b','middle',.74)
put('1er BUREAU   •   QUATRE-PALIERS',264,67,13,ridge,'1b')
rule(433,23,433,81,ridge,1.43)
put('Q 14',466,49,19,ridge,'1b')
put('MOD. 92',466,67,10,ridge,'0')
put('DEMANDE DE RENSEIGNEMENTS',260,105,19,ridge,'1b','middle',.4)
put('hors formalité de publicité foncière',260,121,13,ridge,'2i')
rule(22,132,498,132,ridge,2.3)
function entry(x,y,w,title,body=''){
  put(title,x,y,10,ridge,'0b','start',.5)
  rule(x,y+21,x+w,y+21,ridge,.65,'stroke-dasharray="2,2"')
  typed(body,x+3,y+17,14)
}
entry(23,150,178,'RÉQUÉRANT','Bureau des dépôts')
entry(208,150,164,'RÉFÉRENCE DU DOSSIER','96 P   017-217')
entry(23,189,349,'ADRESSE','4, place des Salles')
entry(23,228,349,'COMMUNE','QUATRE-PALIERS')
rect(384,142,114,110,'none',ridge,1)
put('DROITS PERÇUS',441,156,10,ridge,'0b')
stamp(441,198,-3,.96,'30,00')
seal(400,216,12,.87,ridge,'16 OCT. 96')
rect(22,266,476,20,ridge)
put('IDENTIFICATION DES IMMEUBLES',260,281,13,paper,'0b','middle',1.18)
rect(22,286,476,124,'none',ridge,1.35)
for(const [x,w,s] of [[22,52,'Section'],[74,60,'N° de plan'],[134,165,'Lieudit ou voie'],[299,32,'N°'],[331,86,'Contenance'],[417,81,'N° de lot']]){
  rule(x,286,x,410,ridge,.74)
  put(s,x+w/2,300,11,ridge,'0')
}
for(let j=0;j<5;j++)rule(22,305+j*21,498,305+j*21,ridge,j?.52:1)
for(let i=0;i<2;i++)for(const [x,s] of [[39,'C'],[89,'217'],[143,'PLACE DES SALLES'],[308,'4'],[343,'0 24 11'],[449,'17']])typed(s,x,321+i*21,13)
stamped('DUPLICATA',357,371,-11,140,35)
entry(23,427,193,'PÉRIODE DE RECHERCHE DU','01.01.1956')
entry(237,427,249,'AU JOUR DE LA DEMANDE','16.10.1996')
put('Nature des documents à délivrer',23,468,12,ridge,'0b','start')
for(let i=0;i<3;i++){
  const y=476+18*i
  rect(27,y,10,10,'none',ridge,.94)
  if(i!==1)shape('M25 '+(y+3)+' l7 6 8 -13',blue,1.8)
  put(['Extrait du fichier immobilier','Relevé des inscriptions','Copie du plan désigné ci-dessus'][i],47,y+9,11,ridge,'0','start')
}
rule(23,535,498,535,ridge,1.2)
rule(258,535,258,622,ridge,1.2)
put('OBSERVATIONS',23,547,9,ridge,'0b','start',.8)
put('SIGNATURE ET CACHET',266,547,9,ridge,'0b','start',.8)
typed('Joindre les deux copies.',27,565,13)
typed('Retour bureau 17.',27,583,13)
seal(296,585,14,.67,red)
group(374,591,-12)
put('G. Perlance',0,0,28,blue,'5')
shape('M-42 9 Q85 -9 36 -21 C-24 -35 -42 25 64 4 T54 11 Q105 6 18 2',blue,1.35)
end()
rule(23,622,498,622,ridge,.92)
put('FORMULAIRE À ÉTABLIR EN DOUBLE EXEMPLAIRE       •       QUATRE-PALIERS     –     IMPRIMERIE DES SALLES',260,635,7.9,ridge,'0')
edgeFold(0,218,520,-90)
edgeFold(0,437,520,-90,-1)
closePlate()


// Identical figures in the two final rows are deliberate. The day and folio
// match both copies of the request and both registries seen by the operator.
plate('register',0,656,1120,656,'#f3edda',.72)
for(let p=0;p<2;p++)water(280+p*560,328,-5+p*9,1.3)
const pens=['#233457','#263e71','#294b7b','#334770','#2e4371','#1c2952']
const hand=(s,x,y,sz=19,f=choose(pens),a='middle')=>{
  group(x+jitter(2),y+jitter(2.4),jitter(4.1),1+jitter(.049))
  add('<g transform="skewX('+jitter(7)+')">')
  put(s,0,0,sz,f,'5',a,jitter(.16))
  end()
  end()
}
const titles=[[30,45,'N° de','dépôt'],[75,68,'Date de','réception'],[143,140,'Désignation des actes','ou documents'],[283,132,'Service ou étude','requérante'],[415,109,'Situation des biens','Commune'],[596,57,'Section','N° plan'],[653,81,'N° de','formalité'],[734,69,'Droits','perçus'],[803,69,'Salaire du','conservateur'],[872,69,'Total','Francs'],[941,149,'Émargement','et observations']]
for(let i=0;i<2;i++){
  const x=i===0?30:596,y=95,w=494
  put(i===0?'REGISTRE DES DÉPÔTS':'DÉCOMPTE DES DROITS',x+w*.5,49,22,ink,'2b','middle',1.8)
  put(i===0?'CONSERVATION DES HYPOTHÈQUES':'ENCAISSEMENTS ET DÉLIVRANCES',x+w*.5,72,12,ink,'2','middle',1.27)
  put(i===0?'Année':'Volume',x,44,12,ink,'2i','start')
  hand(i===0?'1996':'96 P',x+17,68,22)
  put('Folio',x+w-34,44,12,ink,'2i','start')
  hand(String(216+i),x+w-17,67,22)
  rect(x,y,w,482,'none',green,1.1)
  for(const yy of [91,140,144,573,577])rule(x,yy,x+w,yy,green,1.22)
  for(let k=1;k<16;k++)rule(x,y+49+k*27,x+w,y+49+k*27,'#667d76',.8)
  for(const a of [-1,1])rule(x+1.6*a,y,x+1.6*a,y+482,red,.74)
}
for(const [x,w,s,t] of titles){
  rule(x,95,x,577,carmine,1.18)
  if([143,415,734,941].includes(x))rule(x-2.7,95,x-2.7,577,carmine,.81)
  put(s,x+w/2,112,12,green,'2b')
  put(t,x+w/2,129,12,green,'2i')
}
for(let j=0;j<14;j++){
  const y=164+j*27,t=choose(pens),dup=j>=12
  const cause=dup?'Copie de plan':choose(['Vente','Titre','Quittance','Copie de plan','Rectification','Bail','Hypothèque','Inscription'])
  const service=dup?'Dépôts':choose(['Cabinet Méridet','Archives','G. Perlance','Domaine','Dépôts','Étude du Clos'])
  const quartier=dup?'Quatre-Paliers':choose(['Fourcelles','Quatre-Paliers','Quatre-Paliers','Les Saules','Saint-Pont'])
  const lot=dup?'C 217':choose(['A','B','C','F','G'])+' '+Math.round(17+311*rand())
  const amt=dup?30:25+Math.floor(rand()*18)*5
  hand(String(567+Math.min(j,12)),53,y,20,t)
  hand(j===0?'15 oct.':j===4?'16 oct.':'»',109,y,19,t)
  hand(cause,209,y,22,t)
  hand(service,348,y,20,t)
  hand(quartier,469,y,17,t)
  hand(lot,623,y,19,t)
  hand('96 P '+String(5+Math.min(j,12)),693,y,18,t)
  hand(amt+',00',767,y,20,t)
  hand('5,00',839,y,19,t)
  hand((amt+5)+',00',905,y,20,t)
  if(j===1||j===5||j===9||dup){
    const remark=dup?'Délivré':choose(['Radié','Renvoyé','Erratum'])
    hand(remark,977,y,21,red)
    hand('G. P.',1048,y+1,19,t)
    group(1048+jitter(3),y-6,jitter(16),1+jitter(.3))
    shape('M-16 13 Q40 -10 8 -14 C-8 -18 -29 17 20 7 T19 14 Q55 12 11 8',t,1.15)
    end()
  }
}
for(const y of [216,350])rule(155,y,261,y-8,red,1.44)
put('Arrêté par nous le',35,606,15,ink,'2i','start')
hand('16 octobre',221,607,23)
put('19',278,606,15,ink,'2i')
hand('96',297,607,20)
put('Le conservateur,',409,604,15,ink,'2i')
hand('G. Perlance',433,630,24)
put('Report',671,562,17,ink,'2i')
for(const x of [761,831,899])hand('«',x,564,20)
stamped('DUPLICATA',218,492,-16,173,42,'#a32f28')
seal(963,571,10,.98,'#80465c')
seal(130,551,-14,.86,'#583b77')
put('IMPRIMERIE DES SALLES   •   QUATRE-PALIERS',826,631,9,green,'0','middle',.5)
for(let j=0;j<6;j++)rect(556-j*2.4,0,8+j*4.8,656,ink,'none',0,'opacity="'+(.032-j*.003)+'"')
closePlate()

// The clerk's calf-bound book and two narrow bands for different cloth spines.
plate('bond',1120,656,416,554,wine,.45)
for(const [i,w] of [[20,1],[25,3],[32,1.4],[36,.7],[54,1.69],[58,.7]])rect(i,i,416-i*2,554-2*i,'none',gold,w)
for(const x of [45,371])for(const y of [45,509]){
  ellipse(x,y,11.5,11.5,gold,1,wine)
  rosette(x,y,12,10,gold,.78)
}
for(let j=0;j<19;j++)for(const x of [45,371])rosette(x,72+j*23,6,6,gold,.56)
for(let j=0;j<13;j++)for(const y of [45,509])rosette(70+j*23,y,8,6,gold,.65)
for(const f of [-1,1]){
  group(208,277,f===1?0:180)
  for(const s of [-1,1]){
    add('<g transform="scale('+s+' 1)">')
    shape('M-125 -197 Q-92 -172 -59 -189 C-28 -204 -17 -171 -42 -170 Q-65 -176 -32 -197 Q-14 -207 0 -190 M-88 -194 Q-58 -162 -79 -162 C-100 -162 -86 -175 -80 -164 M-124 -195 Q-92 -178 -126 -154 Q-96 -173 -96 -149 Q-97 -137 -108 -144 Q-114 -153 -100 -153',gold,1.7)
    end()
  }
  end()
}
put('QUATRE-PALIERS',208,152,16,gold,'2b','middle',2)
rule(124,172,292,172,gold,2.1)
put('REGISTRE',208,218,35,gold,'2b','middle',1.6)
put('DES',208,244,14,gold,'2','middle',2)
put('DÉPÔTS',208,286,40,gold,'2b','middle',2.4)
rule(124,307,292,307,gold,1.39)
put('1996',208,355,36,gold,'2b','middle',3)
rect(125,381,166,43,buff)
put('Vol.   96 P    •    XVII',208,409,18,ink,'2b')
closePlate()
for(const [i,s,c] of [[0,'DÉPÔTS      •      VOL. 96 P',wine],[1,'TABLES     I – XVII',green]]){
  plate('band'+i,1120,1210+i*51,416,51,c,.45)
  for(const y of [7,44])rule(10,y,406,y,gold,1.32)
  for(const x of [22,29,387,394])rule(x,6,x,45,gold,1.77)
  for(const x of [52,364])rosette(x,25,11,11,gold,.89)
  put(s,208,34,21,gold,'2b','middle',1.8)
  closePlate()
}


// Duplicate correspondence, filing note and two cheaply printed label stocks.
plate('letter',0,1312,400,224,'#ece4ca',.52)
rect(17,19,132,34,'none',red,1.43)
put('R',34,45,24,red,'1b')
rule(49,19,49,53,red,1.51)
put('QUATRE-PALIERS',99,32,9,red,'0b')
typed('Q 017217',62,47,12)
stamp(335,48,3,1.13,'5,00')
for(let j=0;j<4;j++)shape('M211 '+(33+j*8)+' q20 -8 40 0 t40 0 40 0',ink,1.06)
seal(296,49,-7,.89,ink,'16 - 10 - 96')
typed('BUREAU DES DÉPÔTS',140,121,15)
typed('4 PLACE DES SALLES',140,145,15)
typed('QUATRE-PALIERS',140,169,15)
stamped('RECOMMANDÉ',76,82,-4,120,25)
for(let i=0;i<76;i++)rule(167+i*2.7,210,167+i*2.7,205-Math.round(rand()*2)*4,carmine,rand()<.4?1.67:.8)
closePlate()
plate('note',400,1312,304,224,'#f6deb1',.84)
for(let i=0;i<7;i++)rule(11,63+i*23,293,63+i*23,'#839692',.89)
rule(43,15,43,217,'#c4857e',1.18)
typed('N° 017 / 217',17,39,22)
hand('Conserver les',139,87,27)
hand('deux exemplaires.',152,112,27)
hand('Ne rien renvoyer.',151,157,25)
hand('16 / 10',212,201,23)
shape('M50 163 Q152 154 243 161',red,1.32)
closePlate()
plate('inkwell',704,1312,208,104,'#333f69',.55)
rect(8,10,192,84,'none',gold,1.5)
rect(16,16,176,72,'none',gold,.6)
put('LA  PLUME',104,46,24,gold,'2b','middle',.9)
put('DE  LA  POSTE',104,61,11,paper,'0b','middle',2)
put('BLEU-NOIR    50 ml',104,81,12,paper,'0b','middle',.9)
closePlate()
plate('pad',704,1416,208,120,'#881d2a',.51)
rect(12,12,184,96,'none',paper,1.4)
put('TAMPON',104,41,20,paper,'1b','middle',2.4)
put('N° 17',104,77,32,paper,'2b','middle',3)
put('ENCRE ROUGE',104,98,11,paper,'0b','middle',1.4)
closePlate()
for(const [i,s] of ['Archives','Dépôts','Ventes','Rue Haute','Bureau 17','Octobre 96'].entries()){
  plate('tab'+i,912+(i%3)*208,1312+112*Math.floor(i/3),208,112,choose([buff,'#e1dbbe','#e9dcb6']),.48)
  for(const y of [22,89])rule(10,y,198,y,green,1.29)
  rect(25,33,12,40,i===1||i===4?carmine:olive)
  if(i===2||i===3||i===5)hand(s,118,69,32)
  else put(s,118,65,i===4?22:26,ink,'3b')
  closePlate()
}
writeFileSync(process.argv[2]||'registre.svg',root.join('\n')+'</svg>\n')

