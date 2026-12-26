// The breathing bridge uses local time only. History stores tiny bridge
// snapshots so the player can undo any bell or start a new rescue attempt.
// Pulpit at 2B2 remains usable after success for later salvage attempts.
import {page,fort} from './base.mjs'
import {here} from './atlas.mjs'

const crew=[
  ['Pel',1,1,'The lamp boy.'],
  ['Bree',2,1,'She has run a needle through his sleeve to keep him close.'],
  ['Loy',4,2,'Keeps both books pressed to her ribs.'],
  ['Iss',7,3,'An iron brace holds the left leg straight.'],
  ['Pearl snails',3,1,'A wet box of mouths that eat the cracks in bronze.'],
  ['Archive',6,3,'The foundation plans. Some are still damp.']
]
export const jawStart=()=>({rescue:[],nearPick:-1,props:false,fuel:false,trove:[],counter:[]})
const initial=()=>({far:[],lamp:0,cost:0,sang:false,threw:false})
const state=f=>f.rescue.at(-1)||initial()
const who=list=>list.map(i=>crew[i][0]).join(', ')||'—'
const bank=(s,far)=>crew.map((_,i)=>i).filter(i=>s.far.includes(i)===!!far)
const allowed=(s,i)=>s.far.includes(i)===!!s.lamp
const all=s=>[0,1,2,3].every(i=>s.far.includes(i))
const total=(f,field)=>16+(f.fuel?6:0)+(field[21].water?3:0)+(field[21].sun?2:0)
const cap=f=>f.props?6:4
const delay=(c,i)=>i===1&&c.done('maze:class')?1:crew[i][1]
const info=(c,i)=>delay(c,i)+' beats · load '+crew[i][2]
export function jawText(c,field){
  const f=c.f,s=state(f)
  return [
   'Under the bridge a wall of red flesh begins to rise. Four people and two boxes on one side. Only one lamp. When the jaw closes I can try again.',
   'Near '+(s.lamp?'':'(lamp) ')+who(bank(s,false))+'\nFar '+(s.lamp?'(lamp) ':'')+who(s.far),
   (total(f,field)-s.cost)+' beats left · max load '+cap(f)+(f.nearPick>=0?' · '+crew[f.nearPick][0]+' has the lamp':''),
   'Get Pel, Bree, Loy and Iss to the far side. Take one or two at a time. The slower sets the pace. Keep sending someone back with the lamp. Boxes are optional and can be recovered later.',
   f.trove.length?'Saved from below · '+who(f.trove):''
  ].filter(Boolean).join('\n')
}
function board(c,s,newState,line){
  const f=c.f
  if(f.rescue.length===0)f.rescue.push(s)
  f.rescue.push(newState)
  f.nearPick=-1
  c.log(line)
}
const section={hours:0,group:'The lamp'}
function finish(c,s){
  const f=c.f
  if(!c.done('crypt:jaw')){
    c.mark('jaw','Lifted the road from a living bridge')
    c.give('cryptPeg');c.xp('craft',3)
    fort(f,21).cot=true
    c.log('Pel cups a hand over the lamp. Darkness. An awful noise like the sliding of wheels on a steep hill.\n\nFirst one end of the road, then the other, comes to rest on Loy’s new foundations. Something pale goes past in the dark beneath the bridge. The four of them together are hardly the size of one ear.\n\nI have a bed at the bridge now and a peg from the works. Iss says the old jaw went west, toward the Glass Marches.')
  }else c.log('Another breath. The bridge stands up to it.')
  if(s.far.includes(4)&&!f.trove.includes(4)){
    f.trove.push(4);c.give('cryptSnail')
    c.mark('snails','Rescued the pearl snails')
    c.log('Loy shows me how to pick a single snail off its bed. It has eaten a pattern of beads right through the lid. I can use it to open a copper door.')
  }
  if(s.far.includes(5)&&!f.trove.includes(5)){
    f.trove.push(5);c.mark('plans','Saved the foundation plans')
    c.log('On the foundation plan a faint double line in ink. The shape of a second stair. When I build a new crossing I can keep the previous one standing.')
  }
  if(s.far.length===6&&!c.done('crypt:wholeJaw')){
    c.mark('wholeJaw','Took everything across in one breath')
    c.give('gem',2);c.log('A pearl in the hinge of each box. I have earned the right to pry them out.')
  }
  f.rescue=[];f.nearPick=-1;f.panel=''
}
export function jaw(c,add,field){
  const f=c.f,s=state(f),t=total(f,field)-s.cost,a=f.nearPick
  if(all(s))add('braceJaw','Set the new bridge down',{disabled:t<0?'Restore your daylight or water, or recover time.':'',hint:'Finish the rescue. You can come back for missed boxes.'},()=>finish(c,s))
  if(a===-1){
    for(let i=0;i<4;i++)if(allowed(s,i))add('bear'+i,'Lamp to '+crew[i][0],{...section,hint:info(c,i)},()=>{
      f.nearPick=i;c.log(crew[i][3]+' Choose a companion or cross alone.')
    })
    if(s.lamp&&!s.threw&&c.state.bag.mazeBell)add('recallLamp','Call the lamp back with the well bell',section,()=>{
      board(c,s,{...s,threw:true,lamp:0},'The lamp hangs a moment and then falls toward my hand.')
    })
    if(!s.sang&&c.has('cryptBowl')&&s.cost>=4)add('takeBreath','Sing four beats back',section,()=>{
      board(c,s,{...s,sang:true,cost:s.cost-4},'Twelve voices and the clink of an empty bowl. The jaw relaxes.')
    })
  }else{
    for(const i of bank(s,s.lamp)){
      const list=i===a?[a]:[a,i]
      const mass=list.reduce((v,j)=>v+crew[j][2],0)
      const beats=Math.max(...list.map(j=>delay(c,j)))
      const label=(s.lamp?'Return ':'Send ')+who(list)
      add('crossJaw'+i,label,{...section,hint:beats+' beats · load '+mass,
        disabled:mass>cap(f)?'Too heavy. Fit a prop.':beats>t?'The jaw will close. Undo or buy time.':''},()=>{
        const far=s.lamp?s.far.filter(j=>!list.includes(j)):[...s.far,...list]
        board(c,s,{...s,far,lamp:1-s.lamp,cost:s.cost+beats},label+'. '+beats+' beats. The lamp is '+(s.lamp?'back.':'across.'))
      })
    }
    add('setDown','Put the lamp down',section,()=>{f.nearPick=-1;c.log('I let the wick down a little.')})
  }
  const tools={group:'Shoring'}
  if(!f.props)add('jawProp','Prop the decking',{...tools,cost:{ctBlock:1},hint:'Max load 6 permanently. Get ashlar by digging.'},()=>{
    f.props=true;c.log('One square block under the middle and the ringing stops.')
  })
  if(!f.fuel)add('jawFire','Build a smoke pot',{...tools,cost:{wood:1},hint:'Six more beats per attempt. Local daylight gives two, water three.'},()=>{
    f.fuel=true;c.log('The slow blue smoke pools at the bottom of the stair.')
  })
  if(f.rescue.length>1){
    add('jawUndo','Undo the last crossing',{...tools,hours:0},()=>{
      f.rescue.pop();f.nearPick=-1;c.log('I draw back the red shutter.')
    })
    add('jawReset','Start the next breath',{...tools,hours:0},()=>{
      f.rescue=[];f.nearPick=-1;c.log('A long inhalation. I can see the far bank again.')
    })
  }
}
export function jawMenu(c,add){
  if(here(c)!==21)return
  const known=c.done('crypt:jaw')
  if(c.done('crypt:flights'))add('underJaw',known?'Recover more from under the bridge':'Go under the breathing bridge',{group:'Twin flights',hours:0,
    hint:'Take the lamp across before the jaws close. You can always retry.'},()=>page(c,'jaw','A bridge of teeth held together for centuries by the long patience of an animal. One deep breath and I shall have to move very fast.'))
  else add('underJaw','Look under the breathing bridge',{hours:0,group:'Twin flights'},()=>c.log('An open mouth. Four figures and a lamp on the black tongue. I can call the builders by ringing all six scores on the Cut Stair.'))
  if(known&&c.done('maze:mouth')&&c.items.mazeBell)add('toMadder','Follow the jaw to Whalebone Common',{group:'Twin flights'},()=>{
    c.move('mazeTrain');c.log('The tongue slides out and the first warm wash of daylight brings me the sound of dishes being cleared away.')
  })
}
