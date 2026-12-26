// Weather below decks. Outbound contract for planet: currents[i] is a
// bitmask of ways through the storm (1 welcomed, 2 blown out).
// Inbound readings live in contacts(). No writes to another adventure.
import {basic,shelves,cards,name,label,mix,mend} from './weatherCards.mjs'
import {legacy,roads,endings,storms} from './weatherBook.mjs'
import {begin,battleActions,battleScene} from './weatherFight.mjs'
import {place,bodies,plot} from './flight.mjs'

const people=['Flames','Loam','Nets','Long Ice']
const available=(f,i)=>i===0||f.flown.includes(roads[i])||i===4&&f.solved||f.currents.filter(Boolean).length>=(i===4?2:1)
const contacts=c=>c.state.flags.planet?.friends||[]
const have=(c,i)=>!!c.state.flags.planet?.lodgers?.includes(i)
const rank=f=>f.currents.filter(Boolean).length
const fitted=f=>f.keel.kept.map(name).join(', ')||'none'
const fitting=(f,i)=>f.flown.includes(roads[i])?shelves[i===4?5:i][0]:null
const bits=i=>['','guests','wind','guests and wind'][i]
const weatherKit=[
  ['loft','Sleeping loft','Begin each watch with six fittings instead of five.'],
  ['bell','Extra bell','Begin each encounter with one extra beat.'],
  ['door','Shifting door','2 automatic guard each watch, cycling from porch to attic.'],
  ['iron','Iron keel','5 extra hull, stronger repairs between encounters.']
]
function intro(c){
  const f=c.f,k=f.keel
  if(k.menu==='keep')return 'Pick up to two recovered fittings for every new crossing. Current choices · '+fitted(f)+'.'
  if(k.menu==='seat')return 'Which part of the Small Mercy should come to life below decks? Current · '+weatherKit.find(([id])=>id===k.seat)[1]+'.'
  if(k.menu==='letters')return 'In the warmth of the lamp, little hands have written you letters. Carry one into every crossing. It goes into the first hand in place of a random fitting.'
  return [
    !rank(f)?'A lodger with a cleft chin is clearing water out of the floor with a tea strainer. “The lives you don’t live, where do you think they go? Straight up under the eaves. They come down as weather.”':
    'A tiny child is asleep in the old ship’s bell. The lodger pushes it gently with the tip of one finger. “Don’t wake him. He’s my dad.”',
    'Three encounters per crossing. Fight through the weather or give it a home. Hull carries over. Sink or walk away and you can try again with a fresh deck.',
    'Refit · '+weatherKit.find(([id])=>id===k.seat)[1]+' · recovered fittings aboard · '+fitted(f)+'.'+(k.letter?' Letter · '+name(k.letter)+'.':''),
    rank(f)?'Chart · '+roads.flatMap((w,i)=>f.currents[i]?[w+' ('+bits(f.currents[i])+')']:[]).join(' · ')+'.':'Try Cinder. More crossings open as you visit worlds or survive storms.',
    k.hard?'High water · enemies gain 6 strength, require two extra welcome and hit every room one harder.':''
  ].filter(Boolean).join('\n\n')
}
function chooseKit(c,add){
  const f=c.f,k=f.keel,group='Fit out'
  if(k.menu){
    add('fitted','Close the locker',{hours:0},()=>{k.menu=''})
    if(k.menu==='seat')for(const [id,title,hint] of weatherKit)if(id!==k.seat)add('seat'+id,title,{hours:0,hint},()=>{
      k.seat=id;k.menu='';c.log('The old timbers shift under you. '+hint)
    })
    if(k.menu==='keep')for(const id of k.unlocked){
      const on=k.kept.includes(id)
      add('take'+id,(on?'Leave ':'Pack ')+label(id),{hours:0,group:cards[id].r===0?'Porch':cards[id].r===1?'Parlour':'Attic',hint:cards[id].text,disabled:!on&&k.kept.length===2?'Leave one behind first.':''},()=>{
        k.kept=on?k.kept.filter(i=>i!==id):[...k.kept,id]
        c.log('For the next crossing · '+fitted(f)+'.')
      })
    }
    if(k.menu==='letters'){
      for(const i of contacts(c)){
        const id=shelves[6][i]
        add('note'+i,people[i]+' · '+name(id),{hours:0,hint:cards[id].text},()=>{
          k.letter=id;k.menu='';c.log('You fold the letter in four and slip it into your sleeve.')
        })
      }
      if(k.letter)add('noNote','Put away the letter',{hours:0},()=>{k.letter='';k.menu=''})
    }
    return
  }
  add('refitKeel','Choose a living room',{group,hours:0,hint:'Change your advantage for the next crossing.'},()=>{k.menu='seat'})
  if(k.unlocked.length)add('locker','Pack recovered fittings',{group,hours:0,hint:'Add up to two to every starting deck.'},()=>{k.menu='keep'})
  if(contacts(c).length)add('notes','Read letters from the lamp',{group,hours:0,hint:'Add a fitting from a friendly people.'},()=>{k.menu='letters'})
  if(rank(f))add('chop',k.hard?'Sail ordinary weather':'Sail at high water',{group,hours:0,hint:'Raise the difficulty. Win first at high water on each route for a gem.'},()=>{k.hard=!k.hard})
  for(const [i,title] of roads.entries()){
    const help=legacy(f,i),supply=fitting(f,i),open=available(f,i)
    add('storm'+i,'Cross '+title+' weather',{group:'Crossing',disabled:open?'':'Visit '+title+' or finish '+(i===4?'two other crossings.':'one crossing.'),hint:[
      storms[i][2][0]+'.',supply?'Local passage · '+name(supply)+'.':'',help?help[1]:'',have(c,i)?'A lodger from your lamp will take a watch.':''
    ].filter(Boolean).join(' ')},()=>{
      const deck=[...basic,...k.kept]
      if(help)deck.push(help[0])
      if(supply)deck.push(supply)
      if(k.letter)deck.push(k.letter)
      const cap=k.seat==='iron'?21:16
      k.run={road:i,stage:0,hull:cap,cap,hard:k.hard,seat:k.seat,deck,rescued:[],letter:k.letter,stack:false,about:false,lodger:have(c,i)}
      if(help)c.log(help[1])
      begin(c,k.run)
    })
  }
}
function harbour(c,r){
  const f=c.f,k=f.keel,i=r.road
  const friendly=r.rescued.filter(Boolean).length>=2,bit=friendly?1:2
  const [title,line]=endings[i]
  const first=!(f.currents[i]&bit)
  f.currents[i]|=bit
  c.log(title+'. '+line+'\n\n'+(friendly?'A majority came aboard. The guests can carry you between '+roads[i]+' and the Arch in three hours once you have flown there.':'A majority broke. Ride the broken wind to '+roads[i]+' from another orbit, half flight time for two jars, once you have flown there.'))
  if(first){
    c.xp(friendly?'heart':'blade',3)
    c.give(['voidGlass','fish','voidSpore','voidPearl','gem'][i],i===1?4:1)
  }
  if(r.hard&&!k.gales.includes(i)){
    k.gales.push(i);c.give('gem')
    if(k.gales.length===5)c.mark('highwater','Weathered all five storms at high water')
  }
  if(i===4&&!c.done('void:otherHouse')){
    c.give('voidWindow');c.mark('otherHouse','Saw the house that stayed home')
    c.log('In the window a square of golden light comes loose. The lodger folds it up for you.')
  }
  if(rank(f)===5&&!c.done('void:season')){
    c.give('voidStormcoat');c.mark('season','Brought the Small Mercy through five weathers')
    c.log('The lodger comes up behind you and drops a coat on your shoulders. “You can’t expect to go out in that without a coat.”')
  }
  c.mark('weather','Crossed the weather beneath March')
  k.run=null
}
function draft(c,r){
  if(r.stage===2){harbour(c,r);return}
  const w=r.road===4?5:r.road
  const shelf=mix(c,shelves[w])
  const other=mix(c,[...shelves[4],...shelves.flatMap((v,i)=>i===w||i>=4?[]:v)])
  r.offer=[shelf[0],shelf[1],other[0]]
  if(r.rescued.at(-1))r.offer.push(other[1])
  else mend(r,3)
  c.log(r.rescued.at(-1)?'A guest gives you an extra choice of fittings.':'The broken wind hammers your hull back into shape. Repair 3.')
}
const yard=r=>[
  'Hull '+r.hull+'/'+r.cap+'. Next · '+storms[r.road][r.stage+1][0]+'.',
  'Pick a new fitting and keep a copy in your locker, take a repair or remove a fitting. A single use lasts one encounter. Every choice starts the next watch.',
  'Aboard · '+r.deck.map(name).join(', ')+'.'
].join('\n\n')
function dryDock(c,add,r){
  const resume=()=>{
    r.offer=[];r.stage++;r.cut=false;begin(c,r)
  }
  if(r.cut){
    add('cutBack','Leave the deck alone',{hours:0},()=>{r.cut=false})
    for(const id of new Set(r.deck))if(id!==r.letter)add('scrap'+id,'Remove '+name(id),{hours:0,group:['Porch','Parlour','Attic'][cards[id].r],hint:cards[id].text},()=>{
      r.deck.splice(r.deck.indexOf(id),1);resume()
    })
    return
  }
  for(const id of r.offer)add('gain'+id,label(id),{group:'Salvage',hours:0,hint:cards[id].text},()=>{
    r.deck.push(id)
    const k=c.f.keel
    if(!k.unlocked.includes(id))k.unlocked.push(id)
    resume()
  })
  const points=r.seat==='iron'?10:7
  add('patch','Repair '+points+' hull',{group:'Salvage',hours:0},()=>{mend(r,points);resume()})
  add('throw','Remove a fitting',{group:'Salvage',hours:0},()=>{r.cut=true})
}
const lessons='Spend beats on fittings from your hand in any order. The number in brackets is their cost. A blow reduces storm strength. A guard protects its own room this watch. Attacks land when you end the watch. Above zero hull, keep going. At zero the crossing ends safely in the cellar.\n\nUse a fitting in all three rooms in the same watch to open the speaking tube for one free order. Win by reducing strength to zero or reaching the welcome target. Ending a watch without taking damage or striking earns 2 welcome. If you do both at once, welcome wins.\n\nThe majority of three encounters decides whether you carry guests home to the Arch or harness the wind for fast one-way travel. You can win both in separate crossings. Surviving a storm has no effect on decisions in the waking worlds.'
function under(c,add){
  const f=c.f,k=f.keel,r=k.run
  if(!r)chooseKit(c,add)
  else if(r.about){
    add('resumeKeel','Continue the crossing',{hours:0},()=>{r.about=false})
    add('quitKeel','Abandon this crossing',{hours:0,hint:'Keep all locker fittings and previous victories.'},()=>{
      k.run=null;c.log('You shake the salt water out of your shoes. In the next room it is still raining.')
    })
    return
  }else if(r.battle)battleActions(c,add,r,()=>draft(c,r),()=>{
    k.run=null;k.losses++
    c.log('A wave comes over the chimney. When it recedes you are standing in the cellar, holding the teapot. All recovered fittings are safe. Pack them for another attempt.')
  })
  else dryDock(c,add,r)
  add('keelHelp','Read the night orders',{group:'Crossing log',hours:0},()=>c.log(lessons))
  if(r)add('abandonKeel','Stop this crossing…',{group:'Crossing log',hours:0},()=>{r.about=true})
  add('upKeel','Climb back aboard',{group:'Crossing log',hours:0,hint:'Suspend the crossing. Resume below decks anywhere.'},()=>{
    c.move('voidShip');c.log('On the other side of the hatch, your real sail is drawing steadily.')
  })
}
function steer(c,add){
  const f=c.f
  if(f.book||f.flown.length)add('keel','Lift the hatch below the stove',{hours:0,group:'Small Mercy',hint:f.keel.run?'Resume the weather crossing.':'Take on a storm with a deck of household fittings.'},()=>{
    c.move('voidKeel');c.log('Under the stove is another stove. Above its chimney the cottage hangs head down over a strange sea.')
  })
  if(!rank(f))return
  for(const [i,id] of roads.entries()){
    if(!f.flown.includes(id)||id==='Black'&&!f.solved)continue
    const old=f.orbit,guest=f.currents[i]&1,wind=f.currents[i]&2
    const ride=(type,label,w,h,cost)=>add('weather'+type+i,label,{group:'Weather passages',hours:h,disabled:f.fuel<cost?'Need two jars.':'',hint:'Arrive in '+w+' orbit. '+(cost?'Costs 2 jars.':'Free passage.')},()=>{
      f.orbit=w;f.dest='';f.windows='';f.fuel-=cost
      c.log((cost?'The foresail fills with the smell of a thunderstorm.':'A hand on the other side of the glass gives your cottage a push.')+' '+bodies[w][3])
    })
    if(guest&&(old==='Arch'||old===id))ride('Guests','Take the guests’ line to '+(old===id?'the Arch':id),old===id?'Arch':id,3,0)
    if(wind&&old!==id)ride('Wind','Run before the wind to '+id,id,Math.ceil(plot(old,id,c.hour).hours/2),2)
  }
}
export default {
  places:{voidKeel:place('The cellar of the Small Mercy','On the far side of the ceiling, three little rooms are filling up with night.')},
  items:{
    voidWindow:{name:'Square of lamplight',desc:'Folded away from the window of a house that never left port.',slot:'offhand',traits:{focus:2,spirit:2},tags:'light'},
    voidStormcoat:{name:'The lodger’s storm coat',desc:'Smells faintly of fennel and hot iron. Never quite still.',slot:'body',traits:{rain:3,sail:2,guard:2},tags:'cloth garment waterproof'}
  },
  init:()=>({currents:[0,0,0,0,0],keel:{seat:'loft',letter:'',menu:'',kept:[],unlocked:[],run:null,hard:false,gales:[],losses:0}}),
  scene(c){
    if(c.at!=='voidKeel')return
    const r=c.f.keel.run
    if(!r)return intro(c)
    if(r.about)return 'Stop this crossing? You can leave it suspended below decks by climbing back aboard instead.'
    return r.battle?battleScene(r):yard(r)
  },
  actions(c,add){
    if(c.at==='voidShip')steer(c,add)
    if(c.at==='voidKeel')under(c,add)
  }
}
