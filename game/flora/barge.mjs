// Root navigation is opt-in from Orr Ferry, Candle Fen or Jade, inside
// the existing margin. No off-screen movement or global travel modifiers.
import {family,land,pages,records,turn,range} from './book.mjs'
import {read,save} from './land.mjs'
import {exists,roads,name,plan,gains,growing,deckScene,deckActions,deckText,ripe,seedBank,unsuitable} from './keel.mjs'
import {swarmScene,swarmActions,hiveBeat,hiveHint} from './swarm.mjs'
import {trialScene,trialActions,record,logbook} from './run.mjs'
import {townScene,townActions,neighbours,arrival,houseHint} from './town.mjs'

export const bargeItems={
  floraBarge:{name:'Folding root barge',desc:'A tiny living tug. At the wreck in the Roof Sea it can carry timber along the grain.',tags:'wood boat tool',slot:'back',traits:{haul:2,sail:1},value:18},
  floraFeast:{name:'Journey honey',desc:'A taste of every field the bees have crossed. Lay it out to grow a single bed on the root barge.',tags:'honey food sugar luxury',value:9},
  floraWhistle:{name:'Seven-hole ferry whistle',desc:'The note changes with each leaf unfolding on the nearest branch.',tags:'instrument wood',slot:'charm',traits:{heart:1,wild:1,speech:1},value:17},
  floraKeys:{name:'Cottage key ring',desc:'The doors are likely to be in a different country by now.',tags:'key metal tool',slot:'tool',traits:{craft:2,haul:2},value:15}
}

export function entry(c,add){
  if(!c.f.barge&&!['quay','jade','fen'].includes(c.at))return
  turn(c,add,'Field book')('barge',c.f.barge?'Call the root barge':'Meet the root ferrymen','barge',
    c.f.barge?'A loop of willow rises through the ground. You catch it before the deck breaks surface.':'The old woman cuts a length of turf off the bank. A jet of water spurts out of the wound. “That’s the way to the next field,” she says. “Been there longer than the road.”',
    {hint:'Travel by living plants. Carry stands, hives and a whole village.'})
}
const intro='A raft of earth, the grass still growing on it. Below, a tangle of live roots as thick as your leg.\n\n“I’m Doll, used to take the children over to school. We went by willow. You can follow a thing anywhere it still grows.” She puts a pole into your hand. “If you see Merrit, tell her we’re ready for the houses now.”'
const modules={bargeSwarm:swarmScene,bargeTrial:trialScene,bargeTown:townScene}
const guide=(c,b,path)=>b.goal?'For '+name(c,b.goal)+' · '+(path.map(k=>name(c,k)).join(' → ')||'no live route')+'.':''
const chartText='Follow any plant native to both banks. Spend one wild reserve of its group where you leave, or use a ripe stand from here or your deck for free. Ripe plants can also reach their native bank from anywhere. No walking required.'
export function bargeScene(c,s){
  const f=c.f,b=f.barge,p=f.panel
  if(!b)return intro
  if(modules[p])return modules[p](c,s)
  if(p==='bargeChart')return chartText+'\n\nPick a far bank to mark the shortest path. The chart uses your express exits now and wild ranges after that. It ignores empty reserves. You can replenish a bank by waiting.'
  if(p==='bargePin')return 'When several plants lead to one place, choose a favourite. The ferrymen still take another plant if your choice runs out. Unpinned, they look for a fresh plant on a trial, then a ripe stand, then the fullest reserve.'
  if(p!=='barge')return deckScene(c,s)
  const path=b.goal?plan(c,roads(c,s),b.goal):[]
  const head=[b.trips+(b.trips===1?' passage':' passages')+' · '+b.ports.length+(b.ports.length===1?' bank':' banks')+(b.pin?' · favour '+records[b.pin].name:''),guide(c,b,path),logbook(c),hiveHint(c),neighbours(c)].filter(Boolean).join('\n')
  return head+'\n\n'+(b.deck.length?deckText(b):chartText)
}
const deckPanels=['bargeBed','bargeLift','bargePlant','bargeDeck']
function navigation(c,add,s,go){
  const f=c.f,b=f.barge,options=roads(c,s)
  if(f.panel==='bargeChart'){
    pages(c,add,Object.keys(land).filter(k=>k!==c.at&&exists(c,k)),7,k=>{
      const path=plan(c,options,k)
      go('markBank'+k,name(c,k)+' · '+path.length+(path.length===1?' crossing':' crossings'),'barge','Doll puts a spot of yellow paint beside '+name(c,k)+'.',{group:'Root chart',hint:path.map(id=>name(c,id)).join(' → ')},()=>b.goal=k)
    })
    if(b.goal)go('unmark','Clear the route','barge','You rub the spot away.',{},()=>b.goal=null)
    return
  }
  if(f.panel==='bargePin'){
    const roots=[...new Set(options.flatMap(r=>r.roots))]
    pages(c,add,roots,7,id=>{
      const d=records[id],other=range(c,d).filter(k=>k!==c.at&&exists(c,k))
      go('pin'+id,'Favour '+d.name,'barge','A thread of gold marks the way by '+d.name.toLowerCase()+'.',{group:'Root choices',hint:family[d.group]+' · '+other.map(k=>name(c,k)).join(', ')},()=>b.pin=id)
    })
    if(b.pin)go('unpin','Let the ferrymen choose','barge','You wind up the thread.',{},()=>b.pin=null)
    return
  }
  const goal=b.goal?plan(c,options,b.goal)[0]:null
  if(goal)options.sort((a,d)=>Number(d.k===goal)-Number(a.k===goal))
  pages(c,add,options,6,o=>{
    const {k,id,d,free,blocked,cost,hours}=o
    const dest=f.sites[k]||land[k],gain=gains(b,dest,k)
    const hint=[free?family[d.group]+'. Ripe stand. No cost.':'One '+family[d.group].toLowerCase()+' reserve ('+s.bank[d.group]+' here).',
      growing(b,dest,k),hiveHint(c,k),logbook(c,k,id),houseHint(c,k,d)].filter(Boolean).join(' ')
    add('rootTo'+k,(k===goal?'→ ':'')+name(c,k)+' by '+d.name.toLowerCase(),{group:'Root passages',hours,hint,
      disabled:blocked?'Wait for the bank to recover.':''},()=>{
      if(cost){
        s.bank[d.group]-=cost
        save(c,s)
      }
      const from=c.at
      b.trips++
      if(!b.ports.includes(k))b.ports.push(k)
      f.offset=0
      if(b.goal===k)b.goal=null
      b.deck.forEach((p,i)=>p.grown+=gain[i])
      c.move(k)
      c.log((free?'The deck leans towards its old home. ':'The bow parts the roots of '+d.name.toLowerCase()+'. ')+
        'For a long moment there is only the smell of fresh earth. '+name(c,k)+'. '+land[k].note)
      record(c,from,k,id)
      hiveBeat(c,k,d)
      arrival(c,from,k,d)
      if(b.trips===1){
        c.mark('roots','Passed from one country to another by the roots')
        c.xp('wild',2)
      }
    })
  },'Root passages')
}
function visit(c,add){
  const b=c.f.barge
  if(b?.canopy!=='air'||!c.state.flags.forest?.cross)return
  add('liftSky','Rise through the Roof Sea to Sun',{group:'Air canopy',hours:2,hint:'Fare-free round trip. Pauses passages and any swarm or trial.'},()=>{
    b.dock=c.at
    c.move('forestSun')
    c.log('The boat climbs through a forest of hanging roots. At the bottom of the sea the canopy dips, then holds. Up you come in a shower of white spray between two yellow market sails.')
  })
}
export function skyReturn(c,add){
  const b=c.f.barge,k=b?.dock
  if(!k||!exists(c,k)||c.state.flags.forest?.boat)return
  if(b.deck.length){
    const wide=c.done('forest:rescue')
    const stops=wide&&b.line.length?b.line:[k]
    b.deck.forEach((p,i)=>{
      const d=records[p.id],lands=stops.filter(j=>exists(c,j)).map(j=>[j,read(c,j)])
      const targets=lands.filter(([j,s])=>!unsuitable(c,j,s,d,true))
      add('seedSky'+i,'Send '+d.name+' down in the rain',{group:'Cloud garden',hours:3,
        disabled:!ripe(p)?'Need a ripe bed.':!targets.length?'No suitable new bank.':'',
        hint:'Spend the crop, keep the bed. Seed wild plants within four climate steps at '+(targets.map(([j])=>name(c,j)).join(', ')||'no new stops')+'.'+(!wide?' Rescue the houses to use a whole school line.':'')},()=>{
        for(const [j,s] of targets)seedBank(c,j,s,d)
        p.grown=0
        c.log('You thresh the bed over the side. The seeds turn in the sky like little screws. A week’s rain falls in three hours over '+targets.map(([j])=>name(c,j)).join(', ')+'.')
        if(targets.length>=2)c.mark('shower','Raised a wild ferry route in a shower of rain')
      })
    })
  }
  add('downSky','Take the root barge to '+name(c,k),{hours:2,group:'Air canopy'},()=>{
    b.dock=null
    c.move(k)
    c.log('Doll opens a valve in the roof. You fall through an afternoon of cool green light.')
  })
}
export function bargeActions(c,add,s){
  const f=c.f,b=f.barge,p=f.panel,go=turn(c,add,'Ferry')
  if(!b){
    add('pole','Take Doll’s pole',{hours:0,hint:'A free ferry. You can call it at any field margin.'},()=>{
      f.barge={deck:[],ports:[c.at],trips:0,rooms:{},safe:[],line:[],wins:0}
      c.log('Doll helps you aboard. “Try the next bank. A ripe stand on deck or on shore can pull us there for free. Don’t worry if they’re too small, there’s always wild stock.”')
    })
    return
  }
  if(p!=='barge'){
    go('returnFerry','Back to the ferry','barge','You walk the plank back to the steersman.')
    if(deckPanels.includes(p)&&p!=='bargeDeck')go('deck','Back to the beds','bargeDeck','You take a step back.')
  }
  if(p==='bargeSwarm')return swarmActions(c,add,s)
  if(p==='bargeTrial')return trialActions(c,add,s)
  if(p==='bargeTown')return townActions(c,add,s)
  if(deckPanels.includes(p)){
    deckActions(c,add,s)
    if(p==='bargeBed'&&c.has('floraFeast')){
      const plant=b.deck[b.pick]
      if(plant&&plant.grown<plant.wait)add('pourHoney','Feed the bed journey honey',{group:'Deck garden',cost:{floraFeast:1},hint:'Bring this bed to maturity.'},()=>{
        plant.grown=plant.wait
        c.log('You rub one amber drop into the wood. The leaves open in a wave from bow to stern.')
      })
    }
    return
  }
  navigation(c,add,s,go)
  if(p!=='barge')return
  go('deck','Tend the deck garden','bargeDeck','Doll uncovers the beds.',{hint:'Grow samples on the move or load and unload entire stands.'})
  go('rootChart','Plot a route','bargeChart','You follow the grain of a plank with your finger.')
  go('chooseRoot','Choose a guiding plant','bargePin','The bow is trailing dozens of little white roots.')
  go('hiveDeck','Carry insects and follow the swarm','bargeSwarm','Something in the stern locker has begun to sing.')
  go('trial','Run a circuit','bargeTrial','You open the register and set a stone on the page to hold it flat.')
  go('village','Find room for the cottages','bargeTown','Doll lifts a flap of grass. You can see windows with curtains behind it.')
  visit(c,add)
}
