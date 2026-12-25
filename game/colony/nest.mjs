// freight office contracts inspect a single four-watch period. The initial
// position can be prepared at will. Each is an executable programming goal.
import {need,collect,buy,unlock} from './common.mjs'
import {pulse,recordWatch,project,preview} from './trails.mjs'
import {fieldTrade,outfit} from './aperture.mjs'
import {aftermath,signature,baker} from './senses.mjs'
const commissions=[
  ['Build the dry road','Bring back at least 6 grit in four watches.',{grit:6},{wood:4,rope:1},
    'The road opens with a race between two old men on sledges. A week later the winner is still trying to stop.'],
  ['A hospital in the rain','Add at least 4 caps without losing stores to raiders.',{cap:4,intact:1},{herb:5,cloth:3},
    'They hang the caps on their stalks from a beam over each bed. Even in a downpour the patients are dry.'],
  ['The widow’s dowry','Finish with the red flag raised. Add 3 silk and 2 dew.',{flag:1,silk:3,dew:2},{coin:12,ink:2},
    'The silk comes down in long bolts, each one of them marked with a little red flag. The widow will go into business for herself.'],
  ['The rolling kitchen','Add 2 pearls while keeping leaf and grit at or above their starting levels.',{pearl:2,leaf:0,grit:0},{iron:3,oil:3},
    'The camp kitchen travels on the back of a striped beetle. By order of the cooks, he eats first.'],
  ['A moving day','Make 8 loaded returns, keep the raiders out and finish with the red flag down.',{trips:8,safe:1,quiet:1},{gem:3},
    'One by one, the little houses go trundling by. There are hoots from every window. You have moved a whole town.']
]
function audit(f,i,draft){
  const values={safe:Number(draft.alarm===f.alarm),intact:Number(draft.plunder===f.plunder),flag:Number(draft.flag),quiet:Number(!draft.flag),trips:draft.miles-f.miles}
  return Object.entries(commissions[i][2]).map(([k,v])=>[k,values[k]??(draft.bin[k]-f.bin[k]),v])
}
function freight(c,add){
  const f=c.f, group='Four-watch runs'
  const draft=project(c,4)
  preview(c,add,draft)
  for(const [i,[name,goal,,reward,msg]] of commissions.entries())if(!f.jobs.includes(i)){
    const score=audit(f,i,draft)
    add('job'+i,name,{group,hours:4,hint:goal+' Earn '+Object.entries(reward).map(([k,n])=>n+' '+c.item(k).name).join(', ')+'.',
      disabled:need(score.some(([,n,t])=>n<t),'Forecast · '+score.map(([k,n,t])=>k+' '+n+'/'+t).join(', '))},()=>{
      for(let n=0;n<4;n++)pulse(f,c)
      recordWatch(c)
      f.jobs.push(i)
      for(const [k,n] of Object.entries(reward))c.give(k,n)
      c.xp('craft',2);c.log(msg)
      if(f.jobs.length===5){
        c.give('colonyChain'); c.mark('freight','Fulfilled the five carrier contracts')
        c.log('The office presents you with a chain of office, each link exactly one ant long. The clasp never quite stops moving.')
      }
    })
  }
  if(f.jobs.length===5)buy(c,add)('crossing','Send a shuttle to Brackenford',{dew:2,silk:2},{group,hint:'Collect 8 coin on the return trip.'},()=>{
    c.give('coin',8);c.log('A runner leaves your tip in a little pile of silver under the roof.')
  })
}
function sovereign(c,add){
  const f=c.f, group='On the throne'
  if(aftermath(c,add))return
  if(baker(f)){
    const left=(f.ovenDue??0)-f.clock
    buy(c,add)('bake','Help the baker raise a loaf',{cap:6},{group,hours:2,hint:'One full-sized loaf of bread. The oven needs four watches to cool.',disabled:need(left>0,'The oven needs '+left+' more '+(left===1?'watch.':'watches.'))},()=>{
      c.give('bread')
      f.ovenDue=f.clock+4
      c.log(f.baked?'The baker makes the long slash in the top. It takes three teams of carters to get him back to the start.':
        'He presses a wooden stamp into the dough. Two little birds. “They get the heels,” he says. “Always did.”\n\nAt the mouth of the oven a column is waiting with a stretcher. By the time you get the loaf to the gate both ends are gone.')
      f.baked=true
    })
    return
  }
  if(!f.origin)add('shoe','Ask for the other shoe',{group},()=>{
    f.origin=true
    c.log('“You found a shoe?” The queen turns up one of her feet, then the next, then the next. Only one of them has a shoe. “Oh. I was expecting another four.”\n\nShe gives you the small remaining boot. On the sole is the name Ivet, written in a child’s hand. “Go to the mint under the town,” she says. “Find out what I used to buy.”')
  })
  add('advice','Ask how to run the city',{group,hours:0},()=>{
    c.log('“Send the columns out for a watch. Send them home for another. Then dig rooms, grow caps, raise a fourth column for silk. A winged worker does it all in one watch if it doesn’t rain.”\n\nShe rubs a mark on your sleeve. “A red flag means exactly what you tell them it means. A fighter on the road can’t guard the gate. Look ahead before the fourth watch.”')
  })
  if(!f.memory)add('date','Ask about the date on the coin',{group,hours:0},()=>{
    c.log('“We had to cut it into four. Someone at the dairy wanted to ring it. Someone at the boatyard wanted to win it. A gentleman on the leaf took one to war and the engraver took the last one down into the roots.”')
  })
  if(f.memory&&!f.queenChoice)for(const [k,label,msg] of [
    ['city','Keep the crown in Sixpence','“My sister knows the way here now. I would quite like her to see the nursery.” The queen puts a twig through a fold in her dress to hold her train up. “It is a frightful mess.”'],
    ['home','Arrange a return to the bakery','“It has been years since I made anything with my own hands.” The queen measures her wrist against the hole in the coin. It fits through very easily. “Of course it will be smaller on the other side.”']
  ])add(k,label,{group,hint:'Permanent. Finish Ivet’s story in a tear on the buck’s eyelid. '+(k==='city'?'One extra pearl each dusk.':'Worker gardens make an extra cap per batch.')},()=>{
    f.queenChoice=k; c.mark(k,k==='city'?'Asked Ivet Lark to stay':'Found a road home for the queen')
    c.log('“Oh, I know who I was.” She looks up at the roof of her country. “I was going for a loaf. It was a new coin, still warm from the mint. There was a hole and a voice coming out of the hole. I put my eye to it.”\n\n'+msg)
  })
  if(f.queenChoice)add('address','Ask where to send the letter',{group,hours:0},()=>{
    c.log('“The young buck dreams of what might be. Go through the warm forest and tap on his ear. The way is quite clear from there.”')
  })
}
export function office(c,add){
  if(c.f.menu==='crew')outfit(c,add)
  if(c.f.menu==='contracts')freight(c,add)
  if(c.f.menu==='queen')sovereign(c,add)
}

// A miniature warehouse is also a convenient way to start without any cargo.
export function trade(c,add){
  const f=c.f, pay=buy(c,add), group='The aperture'
  fieldTrade(c,add)
  signature(c,add)
  if(c.has('bread'))add('crumb','Feed the city a crumb',{group,cost:{bread:1},hint:'Four leaf and two dew.'},()=>{
    collect(f,{leaf:4,dew:2});c.log('The crust falls slowly enough for two generations of weevils to watch it come down.')
  })
  if(c.done('plot:first')){
    for(const [id,name,reward] of [['plotHoney','Gourd honey',{dew:10}],['plotEgg','Farm egg',{cap:3}],['plotGlass','Gourd glass',{grit:6,silk:2}],['plotReed','Reed husk',{leaf:6,silk:3}]]){
      if(c.has(id))add('send'+id,'Lower '+name.toLowerCase(),{group,cost:{[id]:1},hint:Object.entries(reward).map(([k,n])=>n+' '+k).join(', ')},()=>{
        collect(f,reward);c.log('A family with a wheelbarrow comes to collect the '+name.toLowerCase()+'. The children are already asking for a taste.')
      })
    }
  }
  if(!f.armour)pay('armour','Wear a beetle cuirass',{grit:3,silk:1},{group,hint:'Four extra life in every leaf duel.'},()=>{
    f.armour=true; c.log('The tailor takes the surplus home to cover his well.')
  })
  pay('cloth','Export a bolt of silk',{silk:4},{group,hint:'Two cloth of human size.'},()=>{
    c.give('cloth',2);c.log('The bolt takes a long time to wind into a ball large enough to see.')
  })
  if(!f.strains.includes('comb')&&c.rank('wild')>=3)pay('wild','Teach the nurses forage signs',{leaf:3},{group},()=>{
    unlock(c,'comb');c.log('They bring a little of the white earth indoors. A garden grows where they have been walking.')
  })
}
