import {habitats,local} from './life.mjs'
import {loftIntro,cabinet,cabinetScene,ringing} from './ear.mjs'
import {boardList,posts,rescue,rescueScene} from './rescue.mjs'
import {wardScene,ward,returnCabinet} from './ward.mjs'

export function loftScene(c){
  const e=c.f.ear
  if(!e.open)return 'Ro has one ear to a great round disc and the other to a length of copper wire.'
  if(e.room==='rescue')return rescueScene(c)
  if(e.room==='ward')return wardScene(c)
  if(e.room==='spools')return cabinetScene(c)
  if(e.room==='board')return 'Parent brings the young closer. Scratching diverts a hunter. Alarm drives both away. Your own recordings can give a double step or stop a hunter. Failed rescues are safe to retry.'
  const live=Object.entries(e.settled).map(([k,n])=>habitats[k][0]+' · '+local[k][n].name)
  return [Object.keys(e.voices).length+' species recorded · '+Object.keys(e.answers).length+' answered · '+Object.keys(e.won).length+' rescues. '+ringing(e)+'.',
    'On any animal trail, unfold the listening horn. The impression goes straight onto your spool. Load an old one here.',
    live.length?'Protected from last losses in the daily census\n'+live.join('\n'):''].filter(Boolean).join('\n\n')
}
export function loft(c,add){
  const e=c.f.ear,group='Wire Loft'
  if(!e.open)return loftIntro(c,add)
  if(e.room==='rescue')return rescue(c,add)
  if(e.room)add('loftDesk','Return to Ro’s bench',{hours:0,group},()=>{e.room=''})
  if(e.room==='spools')return cabinet(c,add)
  if(e.room==='board')return boardList(c,add)
  if(e.room==='ward')return ward(c,add)
  if(Object.keys(e.won).length>=2)add('oddWire','Listen to the wire from Pearcross',{group,hours:0,hint:'An old infirmary in the flood. Work alongside the sounds of your own movements.'},()=>{e.room='ward'})
  add('watchCrew','Join the night rescue crew',{hours:0,group,hint:'Choose a rescue and guide young animals with the horns.'},()=>{e.room='board'})
  add('spools','Open the wire library',{group,hours:0,hint:'Choose a voice for a trail or a rescue.'},()=>{e.room='spools'})
  posts(c,add)
  returnCabinet(c,add)
}
