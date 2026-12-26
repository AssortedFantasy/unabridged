// Dream · Sleepers’ Exchange off veil. The public invitation is always open.
// Persistent dream:<choice> marks from day.mjs: send/seal, pass/touch,
// books/witness, lease/rail lead to waking visits at public hubs twelve hours later.
// dream:awake opens Outside at the Velvet Border after all four wake.
// dream:child restores Tam's memory. dream:town or dream:owner gives dmBook.
// dream:charter gives dmStamp (inn → dmHouse). dmDrop, dmWing, dmIvory,
// dmHinge are the four renewable objects. The rest of the save is private.
// band.mjs owns dreamStage. dream:reed gives dreamReed, dream:playbill
// opens a stage door to wakingStall, dream:whole enables duet swaps.
// To add a night interaction see thread.mjs and a sleeper module. top(f)
// is transient. Long-lived discoveries and unfulfilled promises belong to f.
import * as lin from './dream/lin.mjs'
import * as sash from './dream/sash.mjs'
import * as bram from './dream/bram.mjs'
import * as noon from './dream/noon.mjs'
import * as tam from './dream/tam.mjs'
import * as book from './dream/book.mjs'
import {lend,visit,guest} from './dream/held.mjs'
import {names,top,title,count,keys,figure} from './dream/thread.mjs'
import {overview,school,weave} from './dream/loom.mjs'
import {house,pension,agenda,wake,tick,contact} from './dream/day.mjs'
import tests from './dream/tests.mjs'
import {reed,stage,band,invite,reprise} from './dream/band.mjs'

const nights={R:lin,G:sash,T:bram,D:noon,X:tam}
const materials=[
  ['dmDrop','Make sea salt','salt','The drop falls onto the tile. When it has finished falling a little hard salt stands up in its place.'],
  ['dmWing','Unravel a bolt of silk','cloth','You take the feather apart barb by barb to make a length of first-rate sailcloth.'],
  ['dmIvory','Grind night ink','ink','Grind it as fine as you please, you will still find at least one word in it that you never intended to write.'],
  ['dmHinge','Recover the pin','iron','Against the anvil the pin gives a long sweet twang and comes straight as a needle.']
]
const tools=[
  ['dmKite','Make a kite cloak','dmWing','dmDrop','back',{rain:2,sail:1,speed:1},'cloth garment waterproof','Take the low gate with a crosswind. Useful on Sash’s course.'],
  ['dmApron','Stitch a carter’s apron','dmIvory','dmHinge','body',{haul:2,craft:1},'cloth garment tool','Two deep pockets. Carry the possessions of Chance House through ordinary doors.'],
  ['dmLoop','Make a glass for reading dreams','dmHinge','dmDrop','offhand',{sight:1,focus:2},'glass tool','A lens made of water. Read the tide at Lin’s rack.'],
  ['dmTongue','Pin a feather under the tongue','dmWing','dmIvory','charm',{speech:1,heart:1},'feather bone','Reminds you of a question you meant to ask. Hear the voice of a child at Bram’s table.']
]
const crafted=Object.fromEntries(tools.map(([id,,a,b,slot,traits,tags,desc],i)=>[id,{
  name:['Kite cloak','Carter’s apron','Glass for reading dreams','Feather tongue'][i],slot,traits,tags,desc
}]))
function bench(c,add) {
  const f=c.f
  if(!materials.some(([k])=>c.has(k)))return
  add('bench',f.work?'Put away the tools':'Work the missing things',{group:'Mrs Batt',hours:0,hint:'Trade dream objects for supplies or keep one of each for the fifth bed.'},()=>{
    f.work=!f.work;c.log(f.work?'You put down a little strip of leather and tip the contents of your pockets out onto it.':'You shake the filings into a tin box with the name of a much older workshop on it.')
  })
  if(f.work)for(const [key,label,item,text] of materials)if(c.has(key))add('make'+key,label,{group:'The missing things',cost:{[key]:1},hint:'Give up this dream object for 2 '+c.item(item).name.toLowerCase()+'.'},()=>{c.give(item,2);c.log(text)})
  if(f.work)for(const [key,label,a,b,slot,traits,tags,desc] of tools)if(!c.has(key))
    add('sew'+key,label,{group:'Mrs Batt’s patterns',cost:{[a]:1,[b]:1},hours:c.rank('craft')>=2?1:3,hint:desc+' '+Object.entries(traits).map(([k,v])=>'+'+v+' '+k).join(' · ')},()=>{
      c.give(key);c.xp('craft',2)
      c.log('When Mrs Batt was a girl she was taught to do this with her eyes closed. She keeps her hand over yours until you can feel the point where the two nights run together. The last knot you do on your own. You can wear the '+c.item(key).name.toLowerCase()+' now.')
    })
}

export default {
  id:'dream',title:'The Fifth Bed',needs:['path'],
  guide:{at:'veil',text:'At the Sleepers’ Exchange, learn to have someone else’s dream and change what happens in the morning.'},
  places:{
    dreamStage:{name:'The theatre on the thumb',links:[],desc:'A velvet curtain slides across a blade of grass. Beneath it a woman in a dark coat sits tuning an instrument no bigger than the full stop at the end of this sentence.'},
    dmHouse:{name:'Sleepers’ Exchange',links:['veil'],desc:'Four iron beds in the back room of a little dairy. Over each pillow a framed sampler. In the space between the beds the floor is scoured white by the passage of something heavy.'},
    dmNight:{name:'Inside a dream',desc:c=>{
      const k=top(c.f)?.id
      return k?title[k]+' · '+names[k]+'\n\n'+nights[k].intro:'A hanging sheet moves in a little wind.'
    }},
    dmTown:{name:'Book of possible lives',desc:'From here the streets are as small and clear as the lines on a palm. From inside them, as wide as the rivers of the plain.'}
  },
  items:{
    dreamReed:reed,
    dreamBaton:{name:'Eyelash in a silver case',desc:'Conduct a difficult room without raising your voice.',slot:'hand',tags:'silver instrument',traits:{focus:2,speech:2}},
    ...crafted,
    dmDrop:{name:'Missing raindrop',desc:'Work into salt at the exchange. Keep one for the fifth bed.'},
    dmWing:{name:'Gull feather of sleep',desc:'Use on Sash’s routes or work into cloth. Keep one for the fifth bed.'},
    dmIvory:{name:'Night tooth',desc:'Use at Bram’s free clinic or grind into ink. Keep one for the fifth bed.'},
    dmHinge:{name:'Pin of an absent door',desc:'Use on Noon’s train or work into iron. Keep one for the fifth bed.'},
    dmBook:{name:'Book of possible lives',slot:'offhand',traits:{lore:1,heart:1},desc:'Put a town together on paper at the Sleepers’ Exchange.'},
    dmStamp:{name:'Pillow stamp',desc:'Use at the Fox and Firkin for a short way back to the Sleepers’ Exchange.'}
  },
  init:()=>({nights:[],promises:{},days:{},visits:{},learned:{},post:{},gifts:{},shared:{},songs:{},halls:{}}),
  scene(c){
    const {f,at}=c
    if(at==='dmHouse')return house(c)
    if(at==='dreamStage')return stage(c)
    if(at==='dmTown')return book.scene(c)
    if(at!=='dmNight'||!top(f))return
    return overview(c)+'\n\n'+(f.page?school(c):f.hand?tam.stairText(f):nights[top(f).id].scene(c))
  },
  actions(c,add) {
    const {at,f}=c
    if(at==='inn'&&c.has('dmStamp'))add('stamp','Stamp the pillow for the exchange',{group:'Book of possible lives'},()=>{
      c.move('dmHouse');c.log('The stamp goes down, the mattress goes down with it, and a long roll of bed linen later you find yourself in the back of the dairy.')
    })
    if(at==='dmHouse'){
      pension(c,add)
      invite(c,add)
      visit(c,add)
      bench(c,add)
      if(c.has('dmBook'))add('map','Open the book of possible lives',{group:'Tam Pepper',hours:0},()=>{
        c.move('dmTown');c.log('You pull the ribbon through the pages. A line of buildings comes into focus.')
      })
    } else if(at==='dreamStage')band(c,add)
    else if(at==='dmTown')book.actions(c,add)
    else if(at==='dmNight'){
      if(top(f)){
        if(!f.page) {
          if(f.hand)tam.stairs(c,add,wake)
          else {
            nights[top(f).id].actions(c,add)
            lend(c,add);guest(c,add)
            reprise(c,add)
          }
        }
        weave(c,add)
      }
      const waking=add('wake','Wake at the exchange',{hours:7,group:'Leave the dream',hint:'Recover 10 health. Keep promises, discoveries and one missing thing. Reset local puzzles and all layers.'},()=>wake(c,waking.hours))
    } else if(Object.keys(f.post).length)contact(c,add)
  },
  journal(c) {
    const f=c.f
    const tour=f.band?'Mrs Batt’s needle at the Sleepers’ Exchange · '+f.band.route.length+'/5 shows.':''
    if(!Object.keys(f.visits).length)return tour||undefined
    const post=agenda(c)
    let text=''
    if(f.nights.length)text='Dreaming through '+f.nights.map(n=>names[n.id]).join(' / ')+'. '+(f.hand?'Take Tam up one broken law at a time.':Object.keys(f.promises).length?'Wake at the exchange to keep your promises.':'Use Practise to read the rules.')
    else if(f.owner||f.town)text=f.charter?'A town lives in Tam’s book.':'Build a town in the book at the exchange.'
    else if(!f.opened)text='Change two lives at the Sleepers’ Exchange by the Velvet Border. '+count(f)+'/2.'
    else text='In any dream use all four different beats in a row for the fifth bed. Lives '+count(f)+'/4. Childhood '+Object.keys(f.gifts).length+'/4.'
    return [text,post,tour].filter(Boolean).join(' ')
  },
  tick,tests
}
