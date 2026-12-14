// The default recording uses Tape Lab's Fluorescent. Bare clean links
// and V still give a raw optical reference. An explicit stock can be
// combined with either output, including split comparisons in clean mode.
export function readFilm(q=new URLSearchParams(globalThis.location?.search||'')){
  const key=q.get('look')
  const look=['fluorescent','tungsten','original'].includes(key)?key:q.has('split')?'fluorescent':'auto'
  const value=q.get('strength')?.trim()
  const strength=value&&Number.isFinite(+value)?Math.min(1,Math.max(0,+value)):1
  const split=q.has('split')&&q.get('split')!=='0'&&look!=='original'
  const transfer=['copy','camera','direct'].includes(q.get('transfer'))?q.get('transfer'):'potato'
  const sound=q.get('tapeAudio')?.trim()
  const tapeAudio=sound&&Number.isFinite(+sound)?Math.min(1,Math.max(0,+sound)):1
  const shutter=['off','30','60','120'].includes(q.get('shutter'))?q.get('shutter'):'auto'
  return {look,strength,split,transfer,tapeAudio,shutter}
}
export function filmStock(film,clean){
  if(!film)return 'original'
  return film.look==='auto'?(clean?'original':'fluorescent'):film.look
}
export function filmSearch(q,film){
  if(!film)return
  if(film.shutter&&film.shutter!=='auto')q.set('shutter',film.shutter)
  if(film.look!=='auto')q.set('look',film.look)
  if(film.strength!==1)q.set('strength',film.strength)
  if(film.split&&film.look!=='original')q.set('split','1')
  if(film.transfer&&film.transfer!=='potato')q.set('transfer',film.transfer)
  if(film.tapeAudio!=null&&film.tapeAudio!==1)q.set('tapeAudio',film.tapeAudio)
}
