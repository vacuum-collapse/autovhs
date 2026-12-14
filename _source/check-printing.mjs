import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {press} from './dist/press.js'
import {printUV,officeKinds} from './dist/printing.js'
import {finishMask,hasPrinting} from './dist/palette.js'

// Check every independent crop in reading order. An inverted v can look
// plausible on wood grain and still put a poster upside down.
const artwork={
  sorting:'postStaff0 postStaff1 postStaff2 postStaff3 postStaff4 postStaff5 postOrder postLabel postBay17 postWayL postWayR postExitL postExitR postArrivals postOutward postPackets postParcels postSack0 postSack1 postEnv0 postEnv1 postEnv2 postEnv3 postEnv4 postEnv5 postEnv6 postEnv7 postClock postCard0 postCard1 postIn postOut postWalk0 postWalk1 postWalk2 postWalk3 postWalk4 postWalk5 postWalk6 postWalk7 postManifest postBalance postWarning postCase0 postCase1 postCase2 postCase3 postTag0 postTag1 postTag2 postTag3 postTie0 postTie1 postTie2 postTie3 postChuteHeader postDuties postOctober postRoute0 postRoute1 postRoute2 postRoute3 postRoute4 postRoute5 postRoute6 postRoute7 postRoute8 postRoute9 postRoute10 postRoute11 postRoute12 postRoute13 postRoute14 postRoute15 postRoute16 postRoute17 postRoute18 postRoute19 postRoute20 postRoute21 postRoute22 postRoute23 postSlot0 postSlot1 postSlot2 postSlot3 postSlot4 postSlot5 postSlot6 postSlot7 postSlot8 postSlot9 postSlot10 postSlot11 postSlot12 postSlot13 postSlot14 postSlot15',
  salon:'cadastre requisition depot volume lettre fiche plume tampon depotBound depotTable depot0 depot1 depot2 depot3 depot4 depot5',
  laundry:'washSafe washHouse washSort washTrade washWhite washBlue washLinen washFold washLeft washRight washUsed washClean washRate washWarn washStamp washID14 washID15 washID16 washID17 washID18 washID19 washID20 washID21 washStripe washMaker fresh5 whitener rinzo springSoft dosePanel lowFoam hydra40 hydra45',
  archive:'baggage0 baggage1 baggage2 baggage3 baggage4 baggage5 baggage6 baggage7 cromer address savings trail catalogue kestrel12 kestrel13 ream ivory folders ledger survey transfer memo register timecard case0 case1 case2 case3 case4 case5 stamp0 stamp1 stamp2 stamp3 tab0 tab1 tab2 tab3 tab4 tab5 reamEnd ivoryEnd foldersEnd catalogueEnd pencils clips staples system message parcel pencilsEnd clipsEnd staplesEnd dateDial dateLeaf ledgerEnd surveyEnd registryEnd ordersEnd runBinders runLedgers runCartons runFolders runIndex runPlans',
  mall:'tripLeft tripRight rideFare rideTour rideLogo rideMachine booth marquee logo collect price howto friends film furnishings books shoes tv travel gifts photo music glasses office clock print booksB shoesB tvB travelB giftsB photoB musicB glassesB officeB clockB printB booksC shoesC tvC travelC giftsC photoC musicC glassesC officeC clockC printC crescent westcross toLet closed sale autumn card0 card1 card2 card3 card4 card5',
  cinema:'cinema0 cinema1 cinema2 cinema3',
  concourse:'air0 air1 air2 air3 air4 air5',
  house:'lake portrait fresh envelope tvweek directory oats mint',
  overflow:'lot417 sold417 lot649 sold649 lot218 sold218 lotDirectory lotAtlas lotMagazine lotNews docket lotDanger borough collection lotCarton lotCartonB lotFile lotBarcode lotAdvert exMaths exScience exOrbit exOpen exCycle exEnglish clerKeys clerType clerLCD clerDrive clerPhone clerMinutes clerTape clerVCR clerRating clerSlip clerPass clerMessage clerTag',
  school:'school0 school1 school2 school3',
  classrooms:'class0 class1 class2 class3',
  tube:'visitorLog stillHere calendar training',
  municipal:'civic0 civic1 civic2 civic3 civicPanelA civicPanelB civicBadge civicPhone civicRepair civicHours',
  library:'history branch thursday friday northgate rules pressEvents pressNotices',
  pool:'pool0 pool1 pool2'
}
let id=0,loads=0,freed=0,selected
const gl=new Proxy({
  createTexture:()=>++id,deleteTexture:()=>freed++,bindTexture:(_,value)=>selected=value,
  activeTexture:u=>assert.equal(u,14),TEXTURE14:14,
  texImage2D(...params){
    const file=readFileSync(new URL(params.at(-1).src,import.meta.resolve('./dist/press.js')))
    assert.equal(file.subarray(0,4).toString(),'RIFF')
    assert.equal(file.subarray(8,12).toString(),'WEBP')
    assert(file.length>128)
  }
},{get:(v,k)=>k in v?v[k]:()=>{}})
globalThis.Image=class{
  async decode(){loads++}
}
const deck=press(gl,null,'blank')
assert.equal(deck.acquire('lobby'),undefined)
const stock=deck.acquire('maze')
for(const kind of officeKinds){
  const copy=deck.acquire(kind)
  assert.equal(copy,stock)
  copy.drop()
}
await stock.ready
stock.drop()
assert.equal(loads,1)
assert.equal(id,freed)
let n=0
for(const [kind,list] of Object.entries(artwork)){
  for(const name of list.split(' ')){
    const [x,y]=printUV(name,0,0),[a,b]=printUV(name,1,1)
    // Preserve the actual pixel budget of the 32-pixel office stamps
    // when the artwork grows below them. The 3-pixel inset is unchanged.
    const short=kind==='archive'&&/^(stamp\d|pencilsEnd|clipsEnd|staplesEnd)$/.test(name)
    assert(x>0&&y>0&&a<1&&b<1&&a-x>.015&&(short?Math.round((b-y)*2048)===26:b-y>.015),name)
    for(let i=0;i<9;i++){
      const u=i/8,v=1-u
      const [s,t]=printUV(name,u,v)
      assert(Math.abs(s-x-u*(a-x))<1e-6&&Math.abs(t-y-v*(b-y))<1e-6)
    }
    n++
  }
  const page=deck.acquire(kind),other=deck.acquire(kind)
  assert.equal(page,other)
  page.drop()
  await other.ready
  assert.equal(id,freed+1)
  deck.bind(other)
  assert.equal(selected,id)
  other.drop()
  assert.equal(id,freed)
}
const precinct=deck.acquire('promenade'),original=deck.acquire('mall')
assert.equal(precinct,original)
await precinct.ready
precinct.drop()
original.drop()
assert.equal(freed,id)
const cancelled=deck.acquire('mall')
cancelled.drop()
const replacement=deck.acquire('mall')
await Promise.all([cancelled.ready,replacement.ready])
assert(!cancelled.texture&&replacement.texture)
replacement.drop()
assert.equal(freed,id)
deck.bind()
assert.equal(selected,'blank')
assert.throws(()=>printUV('no-such-sheet',0,0))
for(const mat of [0,129,599,600,601,602,603]){
  const a=new Float32Array(12)
  a[6]=mat
  assert.equal(hasPrinting(finishMask(a)),mat>=600&&mat<=602)
}
console.log({artworks:n,loads,uploaded:id,retired:freed})
