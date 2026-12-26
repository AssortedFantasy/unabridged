// Walking routes through a living cloud. An arrow follows the intake.
// Only steps, breaths and calls advance the whale. The rooms remain after
// flight, accessible by a hanging stair at the whale hospital.
export const whalePlaces={
  kiteInside:{name:'Inside Kettle',desc:'The sky is pink, and rises and falls. The oldest houses have chimneys that telescope into themselves.'}
}
const rooms={
  beach:['The lip','A long spit of wet sand. The doctor keeps a rope round your middle and feeds it out a fathom at a time.'],
  chapel:['The penny chapel','A thousand thin brass discs hang from the vault. A bell rope made of anchor chain passes through a hole in the floor.'],
  letter:['Dead Letter Row','High on the wall, under layers of stamps, the old postmaster has written THE OUTSIDE IS STILL THERE.'],
  town:['The town of Under','On the square a woman sells hot peas in envelopes. A public pump dispenses clean air. Three little boys take it in turns to stand over the nozzle.'],
  mart:['The tooth market','A young man in a caulking apron sits backwards in a large chair. A saw hangs by its handle behind him.'],
  arch:['The long arcade','The arcade runs under a line of ivory arches, each packed with a different sort of shop. The very last man sells directions.'],
  pear:['The pear wood','A forest with roots like ships’ cables. Its fruit are lamps. A girl holds out an apron for the windfalls.'],
  ear:['The ivory theatre','The great horns of the speaking machine play a child crying for help over and over. Every time it starts, the whole town shivers.'],
  pier:['The tail jetty','Here the sky ends in a point. Wooden diving boards flex under the weight of two very fat pigeons.']
}
const streets=[
  ['beach','chapel'],['beach','letter'],['chapel','town'],['letter','town'],
  ['chapel','mart'],['town','mart'],['town','arch'],['letter','arch'],
  ['mart','pear'],['arch','ear'],['pear','pier'],['ear','pier'],['arch','pear']
]
const wind=[1,1,0,-1,-1,0]
const windName=t=>['Out','Still','In'][wind[t]+1]
const title=k=>rooms[k][0]
const where=t=>t.room
const next=t=>(t.phase+1)%6
const stops=b=>[b.chain,b.wood,b.song].filter(Boolean).length
const maximum=c=>9+Number(c.rank('wild')>=4)+2*Number(c.has('kiteCrab')||!!c.f.belly.bell)
const landing=(c,text)=>{
  c.f.trip=null
  c.move('kiteWard');c.log(text)
}
function reset(c){
  c.f.trip={room:'beach',air:maximum(c),phase:0,cargo:'',score:[]}
  c.move('kiteInside')
  c.log('The whole beach folds in half. You step over the crease.')
}
const patients={
  chain:'Free the chain in the penny chapel. Bring a glass leech from Inner 9 or borrow a saw at the tooth market.',
  wood:'Cut the pear wood loose. You can save its seedlings by carrying them back to the lip.',
  song:'Quiet the horns at the ivory theatre. The man at the arcade knows the call.'
}
export function wardText(c){
  const b=c.f.belly
  if(!b)return '“Kettle’s swallowed an umbrella or something,” says Doctor Pip. “Get me a doctor fish from Outer 6. Between here and the next spoke.”'
  return stops(b)===3?c.f.whale?'Kettle sends a stair of light down through the clouds to visit Doctor Pip.':'A mile of cloud shifts under Kettle. Under the sand something like a mountain is getting to its feet.':
    'Kettle · '+stops(b)+'/3 anchors free. '+Object.keys(patients).filter(k=>!b[k]).map(k=>patients[k]).join(' ')
}
function meet(c){
  c.f.belly={chain:'',song:false,wood:'',mail:[],clue:[],key:[0,1,2].map(()=>c.rand(3))}
  c.mark('inside','Found a town inside a whale')
  c.log('Pip catches the lip with a great white glove and folds it back. Out rolls a little iron cylinder. It contains a plea for assistance, dated ninety-three years ago, from a postmaster under the tongue.\n\nThree sets of drawings. A ship’s chain, a pear tree, a machine with horns. “Ah,” says Pip. “Rather more than an umbrella.”')
}
export function ward(c,add,wake){
  const f=c.f,b=f.belly,group='Kettle'
  if(!b){
    add('patient','Send a doctor fish to look',{group,cost:{kiteDoctor:1},hint:'Catch one in Outer 6. Enter the whale.'},()=>meet(c))
    if(c.done('gryphon:charterBW')||c.rank('wild')>=4)add('bellDive','Inspect the whale in a bell',{group,hint:'Use a salvage diver’s eye or experience at Brine–Wake.'},()=>meet(c))
    return
  }
  add('inside','Descend to the lip',{group,hours:0,hint:'Explore a town under the tongue. Free return from anywhere.'},()=>reset(c))
  if(!b.bell&&!c.has('kiteCrab'))add('bellRig','Make a portable air bell',{group,cost:{cloth:1,wood:1},hint:'Two extra air. Carrying a bubble crab from Outer 4 or 9 does the same.'},()=>{
    b.bell=true;c.log('Pip blows into the bag. It makes the noise of a very small goose.')
  })
  if(stops(b)===3&&!f.whale)add('wakeWhale','Give Kettle the sky',{group,hint:'Launch a wandering harbour. Keep access to Under.',disabled:f.race||f.rider||f.parcel?'Finish the race, rescue or delivery first.':''},()=>wake(c))
}
const notes=['low','middle','high']
const show=a=>a.map(i=>notes[i]).join(' · ')||'—'
const hint=t=>'Inward arrows follow the intake. A step costs 1 air with the wind or at rest, 3 against. Carrying a tree adds 1. A breath or a note costs 1. '+(t.room==='beach'||t.room==='town'?'There is air here.':'The town has air.')
export function insideText(c){
  const {belly:b,trip:t}=c.f,room=where(t)
  return [
    title(room)+' · '+t.air+' air · '+[0,1,2,3].map(i=>windName((t.phase+i)%6)).join(' → '),
    room==='ear'&&b.song?'There is a school orchestra practising very softly in the pit.':room==='pear'&&b.wood?'The last pears lie in the grass. One still has a little light in it.':rooms[room][1],
    t.cargo?'Carrying '+t.cargo+'. Get to the lip. Emergency return leaves it behind.':'',
    room==='ear'&&!b.song?'Last notes · '+show(t.score)+'\nWanted · '+(b.clue.length?show(b.key):'Ask in the long arcade or try by ear.')+' Inward wind raises one note, outward lowers one. High wraps to low.':'',
    room==='letter'?mailText(b):'',
    hint(t)
  ].filter(Boolean).join('\n')
}
function breathe(c,air,room){
  const t=c.f.trip
  t.phase=next(t);t.air-=air
  if(room)t.room=room
  if(!t.air&&t.room!=='beach'&&t.room!=='town'){
    landing(c,'Pip reels you in. The town goes by in a blur of pastry stalls. Anything loose stays behind.')
    return false
  }
  return true
}
function walk(c,add){
  const t=c.f.trip,here=t.room
  for(const [a,b] of streets)if(a===here||b===here){
    const inward=a===here,there=inward?b:a
    const air=(wind[t.phase]===(inward?-1:1)?3:1)+Number(t.cargo==='a pear tree')
    const dry=air===t.air&&there!=='town'&&there!=='beach'
    add('to'+there,(inward?'In · ':'Out · ')+title(there),{group:'Under',disabled:t.air<air?'Short of air.':dry?'Would run out of air.':'',hint:air+' air · '+windName(next(t))+' next'},()=>{
      breathe(c,air,there)
      c.log((air>=3?'Bent double, you beat into the teeth of the wind. ':'The houses float by on either hand. ')+title(there)+'.')
    })
  }
  if(here==='town'||here==='beach')add('pump','Fill up at the pump',{group:'Breathing',hint:maximum(c)+' air. Start at the beginning of an intake.'},()=>{
    t.air=maximum(c);t.phase=0;c.log('The valve blows a stream of bright soap bubbles. Somebody has been at the pump with the washing-up water.')
  })
  if(t.air>1)add('breath','Wait one breath',{group:'Breathing',hint:'1 air. Wind next · '+windName(next(t))},()=>{
    breathe(c,1);c.log('A shiver goes through the nearest roof tiles.')
  })
  add('cord','Signal Doctor Pip',{group:'Travel',hours:0,hint:'Back to the hospital. Leave anything carried here.'},()=>{
    landing(c,'Three pulls. The town recedes, hands waving out of every other window.')
  })
}
function chain(c,add){
  const f=c.f,b=f.belly,group='The penny chapel'
  const release=how=>{
    b.chain=how;c.xp('craft',2)
    c.log('The end of the broken chain lashes round the pulpit. The little discs lift from their hooks and fly up in a flock. A heavy penny lands in your boot.')
    c.give('kitePenny')
  }
  if(b.saw)add('saw','Saw through the anchor chain',{group},()=>release('saw'))
  if(f.verdict==='break'||c.has('kiteBell'))add('toll','Call the brass by its true name',{group,hint:'Use the secret of the mint. Gain a second penny.'},()=>{
    c.give('kitePenny');release('bell')
  })
  add('leech','Set a glass leech to work',{group,cost:{kiteLeech:1},hint:'Inner 9. Or seek the saw at the tooth market.'},()=>release('leech'))
}
function market(c,add){
  const f=c.f,b=f.belly,group='The tooth market'
  if(!b.saw&&!b.chain){
    const price=f.friend||f.settled||c.rank('heart')>=3?0:3
    add('rent','Borrow the fine saw',{group,cost:price?{coin:price}:{},hint:'Free for Linn’s friends, a loft settlement or heart 3.'},()=>{
      b.saw=true;c.log('“Mind the handle. Grandmother’s good leg.” It is carved with a little rose and the words BEND AT THE KNEE.')
    })
    add('shift','Work a shift for the saw',{group,hours:3,hint:'Tell the latest news from the Wheel.'},()=>{
      b.saw=true;c.xp('heart')
      c.log('Three generations take turns on the chair. When you get to the part about the flying nursery, a young woman excuses herself and goes into the back to cry.')
    })
  }
  if(!b.market)add('gossip','Ask about the woman who cried',{group,hours:0},()=>{
    b.market=true;c.log('“Did you tell her they were actors?” the young man asks, aghast. “She thinks you send your children up into the clouds. All along she thought babies came down the way she came down.” He points toward Dead Letter Row.')
  })
}
function wood(c,add){
  const f=c.f,b=f.belly,t=f.trip,group='The pear wood'
  if(b.wood||t.cargo)return
  add('liftTree','Pot a live pear tree',{group,hint:'Carry back to the lip. Each step costs +1 air. A bubble crab, Burel’s gryphons or haul 3 carries the tree for you.'},()=>{
    t.cargo=c.has('kiteCrab')||c.state.bag.gryphonWings||c.trait('haul')>=3?'a weightless pear tree':'a pear tree'
    c.log('The girl ties her apron around the root ball. “Wherever you are going, I hope there will be windows.”')
  })
  add('fellWood','Let the lamps go out',{group,hint:'Permanent. Free this anchor here. Save light for the harbour instead of the trees.'},()=>{
    b.wood='lamps';c.give('kiteGlass',2);c.xp('wild')
    c.log('You cut the taproot. Light drains into two long flutes of glass. The girl catches the last falling pear against her chest.')
  })
}
function ear(c,add){
  const b=c.f.belly,t=c.f.trip,group='Speaking machine'
  for(let key=0;key<3;key++){
    const i=(key+wind[t.phase]+3)%3
    const score=[...t.score,i].slice(-3)
    const win=score.join()===b.key.join()
    add('call'+key,'Pull the '+notes[key]+' horn',{group,hint:'Sounds '+notes[i]+' · 1 air. '+(t.air===1?'Emergency return.':''),disabled:!t.air?'Need air.':''},()=>{
      t.score=score
      if(win){
        b.song=true;c.xp('lore',2)
        c.log('A long arm comes out of the mechanism and lifts a wax cylinder off the spindle. The crying stops. Very far away a woman calls “Where did you get that? That’s my voice.”')
      }else{
        const match=[3,2,1].find(n=>score.slice(-n).length===n&&score.slice(-n).join()===b.key.slice(0,n).join())||0
        c.log('The horn sounds '+notes[i]+'. '+(match?'It echoes '+match+' good notes.':'A tuneless rattle.'))
      }
      breathe(c,1)
    })
  }
}
const letters={
  town:['the postmaster','“Somebody put me in a basket and pushed me out of a door in the air. Did you ever come to look?”'],
  mart:['the caulker’s daughter','“Dear rain, please collect me. I have tried to be very good.”'],
  pier:['the keeper of the pigeons','“Mother, they can fly even in here. I’ve been teaching them by hand.”']
}
const mailText=b=>b.mail.length===3?'Three letters. One address at the Apron.':'Letters found '+b.mail.length+'/3. Ask at '+Object.keys(letters).filter(k=>!b.mail.includes(k)).map(title).join(', ')+'.'
export function inside(c,add){
  const f=c.f,b=f.belly,t=f.trip,here=t.room
  if(here==='beach'&&t.cargo)add('plant','Take the tree out into the light',{hint:'Save the orchard and free the anchor.'},()=>{
    b.wood='tree';t.cargo='';c.give('kitePip');c.xp('wild',2)
    c.log('Its first leaf in the open air casts a square of darkness on the sand. Under it Doctor Pip takes off her hat. There is a nest of very small birds in her hair.')
  })
  if(here==='chapel'&&!b.chain)chain(c,add)
  if(here==='mart')market(c,add)
  if(here==='pear')wood(c,add)
  if(here==='ear'&&!b.song)ear(c,add)
  if(here==='arch'&&!b.clue.length)add('directions','Ask for directions to silence',{hours:0},()=>{
    b.clue=[...b.key];c.log('“Child’s voice to be taken off the spindle? '+show(b.key)+'. Mind the wind. You want to sound the right notes, whichever horns you use.”')
  })
  if(here==='letter'&&b.mail.length===3&&!b.bag)add('mailbag','Open the dispatch case',{hint:'Unlock an errand at the Apron. The letters travel safely with you.'},()=>{
    b.bag=true;c.log('Three hands, one return address. Room Eight, the Apron. Inside the case the postmaster has kept a lock of each child’s hair.')
  })
  if(letters[here]&&!b.mail.includes(here))add('askLetter','Ask '+letters[here][0]+' for a letter',{hours:0},()=>{
    b.mail.push(here);c.log(letters[here][1]+'\n\n'+mailText(b))
  })
  walk(c,add)
}
