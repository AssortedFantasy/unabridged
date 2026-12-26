import {hush,quarters,rooms,born,chooseDrive,driveScene,drive,birth,outside,valley,fieldNotes} from './calf.mjs'
import {ferry,walking,council,chamber,roomScene} from './ballot.mjs'
import {landScene,harbor,twin} from './harbours.mjs'
export const harbour=c=>c.f.calf&&c.at!=='fell'&&c.f.calf.port===c.at
export function calfScene(c){
  const f=c.f,b=f.calf
  if(harbour(c))return landScene(c)
  if(c.at===hush){
    if(!b)return fieldNotes(f)+' Come closer. There is a calf in the water. A green tuft at each knee, a tiny moving cloud on the black point of its nose.'
    if(b.course)return driveScene(c)
    if(!born(f))return b.name+' · '+b.map.length+'/3 runs. Get a piece of the old country into each new hill. You can run again to reshape it once it walks.'
    return council(c)+(b.marks.length>=3&&!b.twin.every(Boolean)?'\n\nThe twin has '+b.twin.filter(Boolean).length+'/3 families. Give it one from each district.':'')
  }
  if(rooms.includes(c.at))return roomScene(c,valley(c))
}
export function calfChoices(c,add){
  const f=c.f,b=f.calf
  if(harbour(c)){ferry(c,add);harbor(c,add);return}
  if(c.at===hush){
    outside(c,add)
    if(!b){birth(c,add);return}
    if(b.course){drive(c,add);return}
    if(born(f)){walking(c,add);twin(c,add)}
    chooseDrive(c,add)
  }else if(rooms.includes(c.at))chamber(c,add,valley(c))
}
export function dogs(c,add){
  const f=c.f,b=f.calf
  if(!b||b.tales.still!=='dogs'||b.lesson===f.generation)return
  for(const [k,g]of [['jaw','Split jaw'],['soft','Snow paws'],['lungs','Big heart']])if(!f.gifts.includes(k)){
    add('marquis'+k,'Learn '+g+' from the rat dogs',{group:'The marquis’s dogs',hint:'One lesson each lifetime.'},()=>{
      b.lesson=f.generation;f.gifts.push(k);c.log('Four old men with damp noses make you do it until you can do it right. You learn '+g+'.')
    })
  }
}
export const calfJournal=c=>{
  const f=c.f,b=f.calf
  if(!b)return ''
  if(!born(f))return ' Raise '+b.name+' under the ribs. '+b.map.length+'/3 drives.'
  if(b.marks.length===6)return ''
  return ' '+b.name+' at '+c.place(b.port).name+' · '+b.marks.length+'/6 seals. Board there or at the den.'
}
