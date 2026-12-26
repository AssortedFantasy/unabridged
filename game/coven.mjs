// Public deeds coven:apron / coven:found establish the circle.
// covenPin (charm) is the ONLY switch for work away from the pool.
// round.mjs owns passive magic, roost.mjs owns flight and goods.
import {crew,roundNote,stores,chairs,firstChairs,editRound,scores,after,modify,bonuses} from './coven/round.mjs'
import {outside,onWing,viewRoosts,roosts} from './coven/roost.mjs'
import {farbank,under,settled} from './coven/farbank.mjs'
import {hunt,huntState,invitation,legacy,rideItems} from './coven/hunt.mjs'
import {tests} from './coven/replay.mjs'

const names=['Aprons','Newcomers']
function welcome(c,add){
  const f=c.f
  if(!f.twin){
    add('name','Tell the shadow what to call itself',{hours:0,input:{label:'A name for your shadow',initial:'Pip',limit:24}},answer=>{
      f.twin=answer||'Pip'
      c.log('“'+f.twin+'.” Your shadow says it with your exact voice. “Oh, that sounds good.”\n\nYou straighten. It stays bent over the water for a long time, touching the bit of wet earth where the two of you are joined.\n\nTilda takes a tailor’s tape to the distance between your feet. “Well. You’ll have to be a witch now.”')
    })
    return
  }
  for(const i of [0,1])add('hear'+i,'Hear the '+names[i],{hours:0},()=>{
    c.log(i?'Jo and Gant have put a plank over two beer barrels for their table. Kiel, the ferryman, has brought a stool from home. “Never a vacancy until you die,” says Jo. “Well. We mean to have a circle now. You can have the big end of the table.”':
      '“When I was twelve the Yellow Earl cut down every tree in three parishes. Wanted a clean shot at the deer. It got very hot.” Tilda unrolls an apron on the bank. “We stood out in the sun from barley to wheat. We fed a hundred households off the shade.”')
    c.log(crew.slice(i*3,i*3+3).map(w=>w.name+', '+w.trade+' · '+w.help+' Or take the shape of the '+w.skin+'.').join('\n'))
  })
  for(const i of [0,1])add(i?'found':'join',i?'Found a coven':'Join the Black Aprons',{
    input:i?{label:'Name your coven',initial:'The Goslings',limit:32}:undefined,
    hint:i?'Permanent. Start with Jo, Gant and Kiel and an extra roost. Recruit the others later.':'Permanent. Start with Tilda, Yarrow and Bess, two tides and one extra life on each Yellow Hunt ride. Recruit the others later.'
  },answer=>{
    f.found=!!i;f.circle=i?(answer||'The Goslings'):'The Black Aprons'
    f.members=i?[3,4,5]:[0,1,2];f.chairs=firstChairs(i);f.tides=i?0:2
    c.give('covenPin');c.xp('lore',2);c.mark(i?'found':'apron',i?'Founded '+f.circle:'Tied on a black apron')
    c.log(i?'Kiel takes the first letter of each of your names and cuts them into a circle on the plank. You do the same on the underside for your shadows. “'+f.circle+',” says Jo, lifting the plank. “All together now, everybody spit.”':'Bess ties the strings so tightly you can feel your ribs. Yarrow tries to make you swear an oath in the old language. Halfway through, hungry, she settles for sharing a sandwich.')
    c.log('Three voices make a round. Start by equipping the Goose pin, then walk any ordinary road. Each signal heard calls one spell and passes the tune to the next chair. You may write new parts here at any time.')
  })
}
function pool(c,add){
  const f=c.f
  if(!f.circle)return welcome(c,add)
  if(f.menu==='roosts')return roosts(c,add)
  if(f.menu==='hunt')return hunt(c,add)
  if(f.menu)return editRound(c,add)
  invitation(c,add)
  if(c.done('brew:nightmilk')&&c.items.brewDown){
    if(!f.members.includes(6))add('doctor','Invite Mally to the circle',{hours:0,hint:'A seventh witch. Her spell harvests garden reagents along the pipes in the map room.'},()=>{
      f.members.push(6);c.mark('doctor','Seated a physician to countries')
      c.log('“No oath, thank you, I’m full.” Mally upends her bag, unfolds a town, steps across a bridge between two grains of sand and takes her seat. Change a singer in Write a round to hear her.')
    })
    else add('spoon','Ride the spoon to the map room',{hours:0,hint:'Go straight to Blue Pottle.'},()=>{
      c.move('brewMapRoom');c.log('“Hold on to the handle.” The water goes a very particular blue.')
    })
  }
  if(f.casts)add('dive','Follow the quill to Farbank',{hint:'Visit the streets under the pond. Meet the families of the shadows.'},()=>{
    c.move('covenUnder');c.log('Bite on the feather. A sudden taste of ink, and your feet meet cobbles.')
  })
  else add('teach','Practise the first spell',{hours:2,hint:'Learn the way beneath the pool without having to wear the pin.'},()=>{
    f.casts=1;c.log('A candle dances between the empty chairs. Your shadow spits out a goose quill with directions to the streets under the pool.')
  })
  if(!c.has('covenPin'))add('mend','Find another Goose pin',{},()=>{c.give('covenPin');c.log('Yarrow searches the mud with a rake.')})
  add('round','Write a round',{hours:0,hint:'Change signals, animal shapes and seats. Teach the goose to recognise a particular task.'},()=>{
    f.menu='round';c.log('Only one chair listens at a time. The chalk travels down the list, skipping the sleepers, then starts again. A single chair can sing alone.')
  })
  add('help','Ask how to work a spell',{hours:0},()=>{
    c.log('“Think of a catch sung round a table,” says Gant. “The first singer waits for you to do one particular thing. They cast a spell. Now the next waits. And round again.”\n\nWear the Goose pin for all magic in the open world. Removing it suspends the whole round, including stored gifts. Witchcraft, equipping and taking off gear never advance the round. Animal shapes and Jo’s hand count only timed turns with the pin on.')
    c.log('Ordinary goods, in order of copying, are iron, ink, oil, cloth, rope, ore, fish, bread, salt, herb and wood. Bess copies only net gains from timed actions. A lesson or copy can pay immediately. Wear the pin at the fen or an outdoor hub on the far roads to manage flights and posts.')
  })
  add('roosts','Tend the roosts',{hours:0,hint:'Fill tides. Fly to any of your outdoor posts.'},()=>{f.menu='roosts';c.log('Kiel takes you to the blind.')})
}
export default {
  id:'coven',title:'The Goose Witches',needs:['brew'],
  guide:{at:'fen',text:'At Gander Pool your shadow has come loose. Join the Black Aprons or found a coven of your own.'},
  places:{
    covenPool:{name:'Gander Pool',links:['fen'],desc:'A pond in the shape of a bent knee, foul with feathers. Out on the water six people tread round and round in a circle. Their shadows sit on the bank in a row, eating plums.'},
    covenUnder:{name:'Farbank',links:[],desc:'A narrow town at the bottom of Gander Pool. Any door opens if you stand on the right patch of shade in front of it. The inhabitants have been coming and going quietly for years.'}
  },
  items:{
    ...rideItems,
    covenPin:{name:'Goose pin',slot:'charm',tags:'silver relic',traits:{spirit:1},desc:'Equip to work the round. Open at outdoor stations for flight. Remove to suspend your spells.'},
    covenFeather:{name:'Farbank pinion',tags:'feather ink black',value:6,desc:'A black flight feather that writes with its own ink. A keepsake of a household under the pool.'},
    covenShoe:{name:'Shoes for two',tags:'leather',slot:'feet',traits:{stealth:2,speed:2,spirit:1},desc:'Laced from the inside. Each casts a shadow of its own.'},
    covenDawn:{name:'Lamp of Farbank',slot:'offhand',tags:'glass light',traits:{sight:3,lore:2,focus:2,assay:2},desc:'The wick is a braid of children’s hair. Hold it up to an egg to see what the chick will dream of.'}
  },
  init:()=>({
    twin:'',circle:'',found:false,members:[],chairs:[],pointer:0,beats:0,casts:0,bound:-1,
    menu:'',edit:0,page:0,listen:false,rubbing:null,model:'',hand:null,skin:null,
    leaps:0,tides:0,lessons:0,milk:0,blood:0,roosts:[],wing:'',fate:'',
    puzzle:null,bird:false,legacy:[null,null,null,null,null,null],dawn:'',streets:[],origin:'',source:0,
    playing:'',cover:'',herd:'',hunt:null,verdict:'',forage:0,rent:0,scores:[null,null,null]
  }),
  scene(c){
    const f=c.f
    if(c.at==='covenUnder')return under(c)
    if(c.at!=='covenPool')return outside(c)&&onWing(c)?(f.playing===c.at?huntState(c):viewRoosts(c)):undefined
    if(!f.twin)return 'Your shadow is picking its teeth with a goose feather. Your hands are down by your sides.'
    if(!f.circle)return f.twin+' waves at the witches. Two sets of three wave back. Join the old circle or found one with the newcomers.'
    if(f.menu==='roosts')return viewRoosts(c)
    if(f.menu==='hunt')return huntState(c)
    return [f.circle+' · '+(f.fate==='leave'?f.twin+' waves from the roosts.':f.twin+' at your heels.'),f.menu?chairs(f):roundNote(c),stores(c),f.listen?'Listening for a marked task.':''].filter(Boolean).join('\n')
  },
  journal(c){
    const f=c.f
    if(f.circle)return [f.circle+' at Gander Pool.',roundNote(c),stores(c),f.casts&&!f.dawn?'Visit Farbank under the pool. '+settled(f)+'/6 households.':'',
      f.hunt?'Yellow Hunt · '+c.place(f.hunt.at).name+'. Resume at the pool or open the pin at an outdoor station.':''].filter(Boolean).join(' ')
    if(f.twin)return 'Decide who to sit with at Gander Pool, off Candle Fen.'
  },
  actions(c,add){
    if(c.at==='covenUnder')return farbank(c,add)
    if(c.at==='covenPool')return pool(c,add)
    if(outside(c)){
      if(onWing(c)){
        if(c.f.playing===c.at)return hunt(c,add)
        invitation(c,add)
        scores(c,add)
        legacy(c,add,c.f.roosts.some(r=>r.at===c.at))
      }
      roosts(c,add)
    }
  },
  modify,after(c,a,p){
    if(c.at!==p.at&&c.f.circle){
      c.f.wing='';c.f.playing='';c.f.menu=''
      if(c.f.hunt)c.f.hunt.spell=-1
    }
    after(c,a,p)
  },bonuses,tests
}
