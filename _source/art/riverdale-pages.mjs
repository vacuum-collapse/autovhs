// Source for the two inside pages stored below the exhibits on print-library.
// The player uses only the packed WebP. This compositor runs at build time.
// node art/riverdale-pages.mjs > echo.svg
// inkscape --export-width=3072 --export-filename=echo.png echo.svg
// magick echo.png -filter Mitchell -resize 1024x512 echo-inside.png
//
// Uses Nimbus Roman and Nimbus Sans from URW Base 35.
import {readFileSync} from 'node:fs'

const faces=['NimbusRoman-Regular','NimbusRoman-Bold','NimbusRoman-Italic',
  'NimbusRoman-BoldItalic','NimbusSans-Bold','NimbusSans-Regular']
const widths=faces.map(font=>{
  const table=[]
  const metrics=readFileSync('/usr/share/fonts/type1/urw-base35/'+font+'.afm','utf8')
  for(const [,n,w] of metrics.matchAll(/^C (\d+) ; WX (\d+)/gm))table[+n]=Number(w)/1000
  return table
})
const roman=0,bold=1,italic=2,main=3,block=4,plain=5
const ink='#201a14',paper='#e9dcc0',half='#a29378',white='#f6ead1'
let source='<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="512" viewBox="0 0 1024 512">\n'
const write=t=>source+=t+'\n'
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;')
const width=(s,size,font=roman)=>[...s].reduce((x,c)=>x+(widths[font][c.charCodeAt(0)]||.5)*size,0)
function rect(x,y,w,h,fill=ink,stroke='none',weight=.6){
  write(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="${weight}" />`)
}
function rule(x,y,w,h=.55,col=ink){rect(x,y,w,h,col)}
function box(x,y,w,h,l=1,fill='none'){rect(x,y,w,h,fill,ink,l)}
function label(x,y,w,s,size,font=roman,align=0,paint=ink,spacing=0,expand=0){
  const family=font<4?'Nimbus Roman':'Nimbus Sans'
  const wt=[1,3,4].includes(font)?'bold':'normal',style=[2,3].includes(font)?'italic':'normal'
  const tw=width(s,size,font)+spacing*(s.length-1)
  const k=Math.min(w/tw,1+expand)
  const X=x+align*(w-tw*k)
  write(`<text transform="translate(${X} ${y}) scale(${k} 1)" font-family="${family}" font-size="${size}" font-style="${style}" font-weight="${wt}" letter-spacing="${spacing}" fill="${paint}">${esc(s)}</text>`)
}
const centre=(x,y,w,s,size,f=bold,paint=ink,space=0,spread=0)=>label(x,y,w,s,size,f,.5,paint,space,spread)
function column(x,y,w,copy,size=6.9,font=roman,step=7.21){
  const words=copy.split(' ')
  let row=''
  for(const word of words){
    if(row&&width(row+' '+word,size,font)>w){
      label(x,y,w,row,size,font,0,ink,0,.157)
      y+=step
      row=''
    }
    row+=row?' '+word:word
  }
  if(row)label(x,y,w,row,size,font)
  return y
}
function page(x,number,section){
  write(`<g transform="translate(${x} 0)">`)
  rect(0,0,512,512,paper)
  // Very slight paper colour variation between narrow runs of ink.
  for(let i=0;i<131;i++){
    const D=283.316*Math.sin(i*3.873)
    write(`<path d="M0,${Math.abs(D)+i*1.65}h512" fill="none" stroke="#ad9873" stroke-width=".431" opacity=".181" />`)
  }
  rule(13,11,486,.89)
  label(14,26,23,String(number),16,bold)
  label(34,26,118,'Riverdale Echo',17,main)
  centre(177,24,164,section,10,block,ink,.96)
  label(336,25,160,'THURSDAY 17 OCTOBER 1996',8,block,1,ink,.19)
  rule(13,30,486,1.3)
  rule(13,32,486,.54)
  rule(13,494,486,.73)
  label(14,502,169,'Printed in Riverdale on recycled paper',6.6,italic)
  label(182,502,315,'LETTERS TO THE EDITOR    •    ECHO HOUSE    •    OLD MARKET STREET    •    RIVERDALE',5.9,block,1)
}
function waves(x,y,w){
  for(let j=0;j<3;j++){
    const f=j===1?2.492:1.75
    write(`<path d="M${x},${y+j*4.2} q${w/8},-6 ${w/4},0 t${w/4},0 t${w/4},0 t${w/4},0" stroke="${ink}" stroke-width="${f}" fill="none" />`)
  }
}
function dates(x,y,w,title,entries){
  rect(x,y,w,15)
  label(x+3,y+11,w-6,title,11,block,0,white,.43)
  y+=25
  for(const [where,what] of entries){
    label(x+1,y,w-2,where,7.8,block)
    y=column(x+1,y+7.61,w-2,what,7.06,roman,7.83)
    rule(x,y+3.46,w,.52,half)
    y+=12.33
  }
  return y-9
}
page(0,14,'YOUR WEEK')
label(12,65,486,'The old baths go on show',39,bold,0,ink,-1.03,.102)
label(14,81,485,'Archive pictures bring the first municipal pool back to life',17,italic,0,ink,.043,.15)
rule(13,86,486,.72)

// A contemporary line drawing, the sort of tiny press cut used in
// a local history column or repeated on a ticket.
write('<g transform="translate(145 91)">')
const path=(d,fill='none',stroke=ink,w=.66)=>write(`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`)
rect(0,0,222,107,'#ddccac')
for(let i=0;i<36;i++)path(`M0 ${i*3+.4}h222`,'none',half,.3)
path('M0 104H222M11 101H211M18 98H204', 'none',ink,1.3)
for(const x of [24,139]){
  box(x,42,59,53,1.3,paper)
  path(`M${x-4} 42l13 -14h42l12 14Z`,ink)
  box(x-1,39,61,4,.9,paper)
  for(const z of [0,1,2,3,4,5,6,7,8,9,10])rule(x+1+5*z,43,3.8,1.4)
  for(const j of [0,1,2]){
    const a=x+7+16.5*j
    box(a,56,12,31,.91)
    path(`M${a} 57 v-4 a6 6 0 0 1 12 0v4z`,ink)
    rect(a+1.6,58,8.8,27,ink)
    for(const dy of [6,12,18,24])rule(a+1,56+dy,10,.64,paper)
    rule(a+5.64,55,.63,31,paper)
    rule(a-1,87,14,1.2)
  }
  for(const a of [x+1,x+54]){
    box(a,45,4,49,.86,paper)
    for(let i=0;i<10;i++)rule(a,46+i*4.8,4,.52)
  }
}
box(79,35,64,61,1.2,paper)
box(88,61,46,34,1.4,ink)
path('M88 61a23 23 0 0 1 46 0v5H88z',ink)
for(let j=0;j<13;j++){
  const t=Math.PI*j/12
  path(`M111 61l${20*Math.cos(t)} ${-20*Math.sin(t)}`,'none',paper,.92)
}
path('M101 61a10 10 0 0 1 20 0',ink,paper,1.6)
for(const x of [90,103,116]){
  box(x,63,12,30,1,paper)
  rect(x+1.8,65,8.3,17,ink)
  rect(x+1.8,84,8.3,7,ink)
}
box(79,27,64,12,.98,paper)
centre(82,36,58,'PUBLIC BATHS',8.4,bold)
for(const x of [80,137]){
  box(x,40,5,55,.94,paper)
  rule(x-1,94,7,1.4)
  for(let i=0;i<11;i++)rule(x,41+i*4.8,5,.51)
  rect(x+1,21,3,7)
}
path('M75 26L111 6l36 20Z',paper,ink,1.52)
path('M84 23l27 -14l27 14Z',paper)
centre(95,21,32,'1908',7.4,bold)
rule(26,96,171,.91)
write('</g>')
centre(145,207,222,'The municipal baths at Riverside in 1908',7.93,italic)
const sections=[
  column(14,101,123,'A SET of old glass plates discovered in a cupboard at the baths has gone on display this week. They show the opening ceremony, the tiled plunge and the ticket hall in Old Mill Lane. An early floor plan has also been found. The plan shows two shallow pools, a private wash house and a reading room. The last of these has not been traced. A former attendant has lent the original admissions ledger and several designs for the ornamental ironwork on the north entrance.',7.61,roman,8.17),
  column(375,101,122,'The pictures are part of a new exhibition in the library. Visitors who can identify any of the swimmers pictured at the first gala are asked to leave a note with the librarian. There is also a collection of swimming badges and a set of keys. The exhibition runs until the end of October and admission is free. A booklet of photographs taken at the baths and in the surrounding streets is on sale in the library shop at 65p. The proceeds will go to the appeal fund.',7.61,roman,8.17)
]
rule(13,217,486,1)
const eventBottom=[
  dates(13,222,157,'THIS WEEKEND',[
    ['A walk by the river','Meet outside Riverside Baths at ten on Saturday for a guided walk along the old towpath. Wear stout shoes. One mile each way.'],
    ['All the fun of the fair','St Stephen’s autumn fair opens at half past two in the school hall. Home-made cakes, plants, games and books. Admission 20p.'],
    ['Antiques morning','Bring a favourite object to the museum shop for an informal opinion on its age. Sunday, 10 am to noon.'],
    ['Local history','Northgate Library. A talk on the old wards with slides from the borough archives. Ask for a free ticket at the desk.'],
    ['Bring and buy','Riverdale South Guides are holding a sale on Sunday at the scout hut. Unwanted toys or books in good condition welcome from 9.30 am.']
  ]),
  dates(178,222,157,'CLUB NOTES',[
    ['Camera club','A practical evening on indoor colour photography. Members may bring a short film for discussion. Old Town Rooms, 7.30 pm.'],
    ['Table tennis','Teams of two are invited to enter the leisure centre league before the end of the month. Forms from reception.'],
    ['Model railway','The exhibition committee needs two more pairs of hands to set up the station canopy on Friday night.'],
    ['Dance band','The winter music season opens with a tea dance in the ballroom on Wednesday afternoon. Tickets include refreshments.'],
    ['Flower circle','Autumn colour in a small garden. A practical talk and seed swap in the community room at 8 pm on Monday. Non-members £1.']
  ]),
  dates(343,222,156,'AT THE PICTURES',[
    ['THE PLAZA   •   Screen one','The Last Tram (PG). A conductor remembers the route he worked on as a young man in the summer of 1931. Daily 2.15, 5.15, 8.15.'],
    ['THE PLAZA   •   Screen two','Over the Wall (U). An animated tale of a missing garden and a cat. Saturday morning club 10.30.'],
    ['OLD ASSEMBLY ROOMS','The Window Upstairs (12). A quiet chamber piece filmed in the old hotel. Friday only, 7.45.'],
    ['THE ARCHIVE','Watch a selection of newsreels in the museum gallery every hour from noon. Last showing at four.'],
    ['FILM SOCIETY','New members are welcome to watch a programme of short films about the county fair. A members’ meeting will follow the show on Thursday night. Bar opens at seven.']
  ])
]
if(Math.max(...sections)>212||Math.max(...eventBottom)>411)throw Error('Events pages overset')
centre(18,420,476,'LISTINGS REACH THE ECHO BY HAND OR BY POST.  PLEASE SEND YOUR EVENT DETAILS ONE WEEK IN ADVANCE.',6.4,block,ink,.193)
box(13,427,486,61,1.47)
box(16,430,480,55,.51)
waves(26,448,47)
label(82,454,194,'RIVERSIDE LEISURE',18.4,block,0,ink,.2)
label(82,474,195,'AUTUMN SWIM GALA',15.8,plain,0,ink,.701)
rule(288,437,.7,40)
centre(295,450,198,'Friday evening at the baths',13.5,bold)
centre(295,466,198,'Doors open 6 pm. First event 6.30.',10.6,roman)
centre(295,478,198,'Spectators £1    •    Concessions 50p',8.62,italic)
write('</g>')

page(512,2,'SMALL ADS')
label(13,65,278,'Classified',39,bold,0,ink,-1.03,.102)
label(246,50,253,'PLACE A SMALL ADVERTISEMENT',11,block,1,ink,.27)
label(246,63,253,'At the front counter in Old Market Street, 9 am to 5 pm.',8.8,roman,1)
rule(13,71,486,1.31)
const ads=[
  dates(13,76,151,'FOR SALE',[
    ['DINING ROOM SUITE','Oak table, leaf and four chairs with blue seats. House move forces sale. Buyer collects. £85 the lot. Box 128.'],
    ['COMPUTER DESK','Two drawers and pull-out keyboard shelf. Good condition. Can deliver within town. £30. Box 135.'],
    ['TYPEWRITER','Portable electric, some ribbons, case and instructions. Small mark on lid. £22. Box 142.'],
    ['CLOCK RADIO','Walnut finish, red digital display, two alarms, working perfectly. £8. Box 151.'],
    ['YOUNG READER','Complete set of children’s annuals from 1967. Only one owner. £15. Box 154.']
  ]),
  dates(172,76,148,'WANTED',[
    ['OLD PHOTOGRAPHS','Particularly views of Northgate, Old Mill Lane and the covered market before the alterations. Box 157.'],
    ['CARPET TILES','Small number of plain yellow tiles required to match existing office carpet. Box 163.'],
    ['HOME MOVIES','Club looking for films of local fêtes, parades, gala days and railway excursions. Will collect and return. Box 164.'],
    ['INDEX CABINET','We need a four-bay oak catalogue chest with rods and labels intact. Will consider single drawers. Box 170.'],
    ['DARKROOM','Amateur needs trays, tongs, timer, red light and a good paper safe. Box 172.']
  ])
]
// This panel sits nearest the fold once the reverse page lands.
box(329,76,169,150,1.31)
rect(332,79,163,19)
centre(335,93,157,'PUBLIC NOTICE',13,block,white,.881)
centre(334,116,159,'WESTCROSS',19,block,ink,.762)
centre(334,131,159,'DISTRICT COUNCIL.',13,block,ink,.487)
rule(345,138,137,.71)
centre(336,154,155,'Reception and visitor',13.5,bold)
centre(336,168,155,'training.',13.5,bold)
centre(336,187,155,'Late session 4.02 pm.',14.7,bold)
centre(336,208,155,'Use side door.',13.2,italic)
rule(350,216,127,1.46)
box(329,232,169,37,.9)
centre(332,245,163,'REPLYING TO A BOX?',9.9,block,ink,.446)
centre(332,256,163,'Mark your envelope with the box number.',7.61,roman)
centre(332,264,163,'Callers must bring their receipt.',7.61,roman)
if(Math.max(...ads)>250)throw Error('Classifieds overset')
rect(13,254,307,15)
centre(15,265,303,'SMALL ADS    •    UP TO TWELVE WORDS FOR £1.50',9,block,white,.264)
const notices=[
  dates(13,278,151,'LOST AND FOUND',[
    ['KEYS','Found on the gallery at The Precinct after closing. Blue plastic tag, brass ring, one small key. Apply to caretaker.'],
    ['LIBRARY BOOK','Street index left in the waiting room of the rates office on Monday. Please return to any library. No fine. Box 174.'],
    ['COAT','Raincoat, stone colour with initials inside left pocket. Left on a chair by the ticket machine. Reward offered for its return. Box 182.']
  ]),
  dates(172,278,148,'VACANCIES',[
    ['EVENING PORTER','Wanted at the ballroom. Help set tables for functions and lock up afterwards. Four evenings a week. Box 193.'],
    ['COUNTER ASSISTANT','Part time. Some knowledge of camera equipment an advantage. Ring the shop or enquire in person. Box 199.'],
    ['CLERICAL','Temporary filing work for two people. Must be familiar with street maps and records. References required. Apply in writing by the end of the month. Box 201.']
  ])
]
if(Math.max(...notices)>414)throw Error('Notices overset')
box(329,278,169,135,1.6)
box(332,281,163,129,.75)
centre(335,302,157,'THE PRECINCT',15.8,main)
rule(344,307,139,.86)
centre(335,320,157,'ONE HOUR',11,block,ink,1.56)
centre(335,338,157,'PHOTO FINISHING',15.7,block)
centre(335,353,157,'35 mm colour print film',10.7,italic)
rect(345,361,137,19)
centre(347,375,133,'24 EXP.  £3.99',13.9,block,white,.806)
centre(335,394,157,'LOWER MALL   •   UNIT 17',9,block)
centre(335,403,157,'Open until six from Monday to Saturday',7,roman)
rule(13,421,486,1.3)
label(13,439,483,'Public notices',18,bold,0,ink)
rule(119,433,380,1.62)
const footnote=[
  column(14,452,150,'RIVERDALE BOROUGH COUNCIL. Notice is given that the old pedestrian passage under the precinct will be closed from Monday for repairs. Access to the lower mall is available by the east stairs.',6.96,roman,7.43),
  column(172,452,148,'THE RATES OFFICE will open at noon on Friday for staff training. Please retain your numbered ticket. Callers with an appointment should make themselves known at the enquiry window. The door closes at four.',6.96,roman,7.43),
  column(329,452,169,'NORTHGATE LIBRARY. The local history collection and current newspapers may be consulted on the first floor. Readers who require a large map are asked to book a table in advance. Prints of the exhibition pictures will be available next week.',6.96,roman,7.43)
]
if(Math.max(...footnote)>490)throw Error('Footline overset')
write('</g></svg>')
process.stdout.write(source)

