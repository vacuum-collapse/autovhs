// One sheet per location. UVs are given in reading order, with (0,0)
// at the upper left corner. Inset inside the bleed before filtering.
const blocks=new Map()
function block(name,x,y,w,h,W,H,pad=3){
  blocks.set(name,[(x+pad)/W,(y+pad)/H,(w-2*pad)/W,(h-2*pad)/H])
}
function grid(names,x,y,w,h,W,H,n){
  names.forEach((s,i)=>block(s,x+i%n*w,y+Math.floor(i/n)*h,w,h,W,H))
}
block('booth',0,0,690,920,2048,2048,5)
for(const [name,x,y,w,h] of [
  ['marquee',0,0,1536,154],['logo',2,0,861,150],
  ['collect',0,155,767,181],['price',769,155,766,181],
  ['howto',1,341,493,683],['friends',499,341,500,683],['film',1005,341,531,683]
])block(name,692+x*1356/1536,y*904/1024,w*1356/1536,h*904/1024,2048,2048)
const stores=['books','shoes','tv','travel','gifts','photo','music','glasses','office','clock','print']
grid(['furnishings',...stores],0,924,651,93,2048,2048,2)
grid([...stores.map(name=>name+'B'),'crescent'],0,1484,651,93,2048,2048,2)
const signs=[0,226,451,671,886,1089,1312]
for(const [i,key] of [...stores.map(name=>name+'C'),'westcross'].entries()){
  const j=i>>1
  block(key,1306+i%2*320,924+signs[j]*700/1312,320,(signs[j+1]-signs[j])*700/1312,2048,2048)
}
grid(['toLet','closed','sale','autumn'],1306,1626,240,160,2048,2048,2)
grid(['card0','card1','card2','card3','card4','card5'],1788,1626,86,129,2048,2048,3)
// Six small decals share the clear margins of the Westcross plate.
// The long vertical strip is laid out a quarter turn clockwise.
grid(['tripLeft','tripRight','rideFare'],1306,1949,224,98,2048,2048,3)
grid(['rideTour','rideLogo','rideMachine'],1949,924,98,224,2048,2048,1)
grid(['cinema0','cinema1','cinema2','cinema3'],0,0,512,768,1024,1536,2)
grid(['air0','air1','air2'],0,0,512,743,1536,1024,3)
grid(['air3','air4','air5'],0,743,512,281,1536,1024,3)
grid(['civic0','civic1','civic2','civic3'],0,0,527.5,745.5,1055,2048,2)
for(const [key,x,y,w,h] of [
  ['civicPanelA',0,0,720,211],['civicPanelB',0,211,720,260],
  ['civicBadge',0,471,360,86],['civicPhone',360,471,360,86],
  ['civicRepair',720,0,335,273],['civicHours',720,273,335,284]
])block(key,x,y+1491,w,h,1055,2048)
grid(['history','branch'],0,0,512,563,1024,2048,2)
grid(['thursday','friday'],0,563,512,484,1024,2048,2)
grid(['northgate','rules'],0,1047,512,489,1024,2048,2)
grid(['pressEvents','pressNotices'],0,1536,512,512,1024,2048,2)
grid(['pool0','pool1','pool2'],0,0,609,861,1827,861,3)
grid(['tvweek','directory','oats','mint'],0,0,512,760,2048,1784,4)
grid(['lake','portrait','fresh','envelope'],0,760,768,512,2048,1784,2)
grid(['lot417','sold417','docket','lotDanger'],0,0,576,384,2048,2048,2)
grid(['lot649','sold649','lot218','sold218'],1154,0,447,298,2048,2048,2)
grid(['lotDirectory','lotAtlas','lotNews','lotMagazine'],1154,600,447,596,2048,2048,2)
for(const [key,x,y,w,h] of [
  ['borough',0,0,1331,317],['collection',0,318,1331,294],
  ['lotCarton',0,613,666,411],['lotCartonB',666,613,665,411],
  ['lotFile',1338,0,198,1024]
])block(key,x*.75,772+y*.75,w*.75,h*.75,2048,2048)
block('lotBarcode',1614,1721,95,59,2048,2048,1)
block('lotAdvert',1606,1306,439,410,2048,2048,4)
grid(['exMaths','exScience','exOrbit','exOpen','exCycle','exEnglish'],0,1544,192,248,2048,2048,6)
for(const [key,x,y,w,h] of [
  ['clerKeys',0,0,692,256],['clerType',692,0,512,164],
  ['clerLCD',692,164,512,40],['clerDrive',692,204,512,52],
  ['clerPhone',1204,0,200,256],['clerMinutes',1404,0,192,256],
  ['clerTape',1596,0,192,162],['clerVCR',1596,162,192,46],
  ['clerRating',1596,208,192,48],['clerSlip',1788,0,260,128],
  ['clerPass',1788,128,140,84],['clerMessage',1928,128,120,128],
  ['clerTag',1788,212,140,44]
])block(key,x,1792+y,w,h,2048,2048)
// The generated offices share the same small stock room. Resolve the
// sheet on demand only if an actual printed vertex was emitted.
export const officeKinds=['islands','dogleg','reception','archive','switchback','columns','narrow','offices','gallery','blind','maze']
grid(['catalogue','kestrel12','kestrel13','ream','ivory','folders','ledger','survey'],0,0,384,512,1536,2048,4)
grid(['transfer','memo','register','timecard'],0,1024,256,320,1536,2048,4)
grid(['case0','case1','case2','case3','case4','case5'],1024,1024,256,96,1536,2048,2)
grid(['stamp0','stamp1','stamp2','stamp3'],1024,1312,128,32,1536,2048,4)
grid(['tab0','tab1','tab2','tab3','tab4','tab5'],0,1344,64,192,1536,2048,6)
grid(['reamEnd','ivoryEnd','foldersEnd','catalogueEnd'],384,1344,256,48,1536,2048,1)
grid(['pencils','clips','staples','system','message','parcel'],640,1344,160,96,1536,2048,3)
grid(['pencilsEnd','clipsEnd','staplesEnd'],1120,1344,160,32,1536,2048,1)
block('dateDial',1120,1440,96,96,1536,2048)
block('dateLeaf',1216,1440,64,96,1536,2048)
grid(['ledgerEnd','surveyEnd','registryEnd','ordersEnd'],1280,1344,256,48,1536,2048,1)
grid(['runBinders','runLedgers','runCartons','runFolders','runIndex','runPlans'],0,1536,256,96,1536,2048,6)
grid(['baggage0','baggage1','baggage2','baggage3','baggage4','baggage5','baggage6','baggage7'],0,1632,144,208,1536,2048,4)
grid(['cromer','address','savings','trail'],576,1632,480,208,1536,2048,2)
grid(['school0','school1','school2','school3'],0,0,512,768,1024,1536,2)
grid(['class0','class1','class2','class3'],0,0,768,512,1536,1024,2)
// Tube plates use the same normalized quadrant addressing as the CRT.
grid(['visitorLog','stillHere','calendar','training'],0,0,512,384,1024,768,2)
// The two archives share one cadastral sheet, ink certificates and lettering.
for(const [key,x,y,w,h] of [
  ['cadastre',0,0,1016,656],['requisition',1016,0,520,656],
  ['depot',0,656,1120,656],['volume',1120,656,416,554],
  ['lettre',0,1312,400,224],['fiche',400,1312,304,224],
  ['plume',704,1312,208,104],['tampon',704,1416,208,120]
])block(key,x,y,w,h,1536,1536)
grid(['depotBound','depotTable'],1120,1210,416,51,1536,1536,1)
grid(['depot0','depot1','depot2','depot3','depot4','depot5'],912,1312,208,112,1536,1536,3)
grid(['washSafe','washHouse','washSort','washTrade'],0,0,512,576,2048,2048,2)
grid(['washWhite','washBlue'],0,1152,512,384,2048,2048,2)
grid(['washLinen','washFold','washLeft','washRight'],1024,0,512,128,2048,2048,2)
grid(['washUsed','washClean'],1024,640,512,128,2048,2048,2)
grid(['washRate','washWarn','washStamp'],1024,256,1024/3,256,2048,2048,3)
grid(Array.from({length:8},(_,i)=>'washID'+(14+i)),1024,512,128,128,2048,2048,8)
grid(['washStripe','washMaker'],1024,768,512,84,2048,2048,2)
grid(['fresh5','whitener','rinzo','springSoft','dosePanel','lowFoam'],1024,852,1024/3,342,2048,2048,3)
grid(['hydra40','hydra45'],0,1536,2048,256,2048,2048,1)
grid(['postStaff0','postStaff1','postStaff2','postStaff3','postStaff4','postStaff5'],0,0,304,430,2048,1792,6)
grid(['postOrder','postLabel'],1824,0,224,215,2048,1792,1)
block('postBay17',0,430,464,320,2048,1792)
grid(['postWayL','postWayR','postExitL','postExitR'],464,430,400,160,2048,1792,2)
grid(['postArrivals','postOutward','postPackets','postParcels'],1264,430,392,160,2048,1792,2)
grid(['postSack0','postSack1'],0,750,512,360,2048,1792,2)
grid(Array.from({length:6},(_,i)=>'postEnv'+i),1024,750,256,180,2048,1792,4)
grid(['postEnv6','postEnv7'],1536,930,174,122,2048,1792,2)
grid(['postCard0','postCard1'],1536,1052,80,58,2048,1792,2)
grid(['postIn','postOut'],1696,1052,94,58,2048,1792,2)
block('postClock',1884,930,164,164,2048,1792)
grid(Array.from({length:8},(_,i)=>'postWalk'+i),0,1110,240,96,2048,1792,4)
block('postManifest',960,1110,128,192,2048,1792)
block('postBalance',1088,1110,192,192,2048,1792)
block('postWarning',1280,1110,256,192,2048,1792)
grid(['postCase0','postCase1','postCase2','postCase3'],1536,1110,256,96,2048,1792,2)
grid(['postTag0','postTag1','postTag2','postTag3'],0,1302,144,208,2048,1792,4)
grid(['postTie0','postTie1','postTie2','postTie3'],576,1302,128,208,2048,1792,4)
block('postChuteHeader',1088,1302,576,208,2048,1792)
block('postDuties',1664,1302,196,208,2048,1792)
block('postOctober',1860,1302,188,208,2048,1792)
grid(Array.from({length:24},(_,i)=>'postRoute'+i),0,1510,256,70,2048,1792,8)
grid(Array.from({length:16},(_,i)=>'postSlot'+i),0,1720,128,72,2048,1792,16)

export function printUV(name,u,v){
  const b=blocks.get(name)
  if(!b)throw Error('Missing artwork '+name)
  return [b[0]+u*b[2],b[1]+v*b[3]]
}
