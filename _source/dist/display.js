// Monospaced 7-line characters drawn at integer scanline positions.
const shapes={
'0':'0e11131519110e','1':'040c040404040e','2':'0e11010204081f','3':'1e01010e01011e','4':'02060a121f0202','5':'1f10101e01011e','6':'0e10101e11110e','7':'1f010204080808','8':'0e11110e11110e','9':'0e11110f01010e',
'R':'1e11111e141211','E':'1f10101e10101f','C':'0f10101010100f','O':'0e11111111110e','T':'1f040404040404','P':'1e11111e101010','A':'0e11111f111111','M':'111b1515111111','U':'1111111111110e','S':'0f10100e01011e',
':':'00040400040400','.':'00000000000c0c',' ':'00000000000000','F':'1f10101e101010','J':'0702020212120c','B':'1e11111e11111e','L':'1010101010101f','G':'0f10101711110e','Y':'11110a04040404','N':'11191915131311','V':'11111111110a04','D':'1e11111111111e'
}
function stamp(parent,s){
  if(parent.dataset.v===s)return
  parent.dataset.v=s
  const cv=parent.firstElementChild||document.createElement('canvas')
  const width=ch=>ch==='.'||ch===':'?3:ch===' '?4:6
  // Draw the dark keyline into the small stamp. Leave a gutter for it
  // so light walls don't wash out the first/last column or bottom row.
  const pad=4
  cv.width=([...s].reduce((w,c)=>w+width(c),0)-1)*6+2*pad;cv.height=7*6+2*pad
  const ctx=cv.getContext('2d')
  ctx.fillStyle='#fffef2'
  ctx.beginPath()
  let x=0
  for(const c of s){
    let shape=shapes[c]||shapes[' ']
    for(let i=0;i<7;i++){
      const mask=parseInt(shape.slice(i*2,i*2+2),16)
      for(let j=0;j<5;j++)if(mask&(16>>j))ctx.rect(pad+(x+j-(width(c)===3?1:0))*6,pad+i*6,7.7,6.6)
    }
    x+=width(c)
  }
  ctx.shadowColor='rgba(18,14,9,.78)'
  ctx.shadowBlur=2.8
  ctx.shadowOffsetX=1.2
  ctx.shadowOffsetY=1.8
  ctx.fill()
  ctx.shadowColor='transparent'
  ctx.globalCompositeOperation='source-atop'
  ctx.fillStyle='rgba(10,9,0,.1)'
  for(let i=0;i<42;i+=3)ctx.fillRect(0,pad+i,cv.width,.8)
  parent.replaceChildren(cv)
}
const pad=x=>String(x).padStart(2,'0')
const clock=document.getElementById('clock'),hour=document.getElementById('hour'),date=hour.nextElementSibling,status=document.querySelector('#status')
export function counter(t,paused){
  const sec=Math.floor(t),min=47+Math.floor(sec/60),h=23+Math.floor(min/60)
  stamp(clock,[Math.floor(sec/3600)%100,Math.floor(sec/60)%60,sec%60].map(pad).join(':'))
  stamp(hour,pad(h%12||12)+':'+pad(min%60)+(h%24>=12?' PM':' AM'))
  const d=new Date(Date.UTC(1996,9,17+Math.floor(h/24)))
  stamp(date,['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'][d.getUTCMonth()]+'. '+pad(d.getUTCDate())+' '+d.getUTCFullYear())
  stamp(status,paused?'PAUSE':'REC')
}
