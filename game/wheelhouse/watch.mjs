import {shuffle,games,signed} from './bank.mjs'
import {landing,welcome,ports,cargo,list,spot,benefits,missing,rescueText,rescue} from './buoys.mjs'
import {start,back,page} from './floor.mjs'

// [regular, house wins on, take, liability, favourite, encounter]
// A regular at a favourite table raises the threshold. Each sits once.
const patrons=[
  ['Nail',3,1,2,0,'Nail stakes a packet of wire hooks straight from the line.'],
  ['the Cloak',5,5,2,2,'The only sign of an occupant is a slow expansion under the velvet.'],
  ['Mam Rue',3,2,3,1,'She knows which of the naval boys are due back on watch.'],
  ['Pip',2,1,2,1,'He carries a purse made out of a sailor’s cuff.'],
  ['Tam',4,3,2,2,'Her foot jiggles the trestle. The glasses are ringing.'],
  ['the Brass Man',4,4,4,0,'On the Brass Man’s wrist is a little tally of whole houses.'],
  ['Evie',2,2,4,2,'There’s a blonde curl pinned to her collar. It keeps trying to get away.'],
  ['Glum',3,2,2,1,'Glum checks the pillars for cracks before he sits.'],
  ['Salter',5,6,3,0,'A white thumbprint on the face of every coin.'],
  ['Mr Moon',4,3,3,2,'Half the room is watching the actor. The other half is pretending not to.'],
  ['Tick',2,1,1,0,'Tick counts the other patrons in and out, very quietly.'],
  ['Croft',3,3,4,1,'Sister Croft looks as fresh as if she hadn’t spent last night in a tree.']
]
const unit=(i,n)=>[2,1,3][i]*(n.reverse?-1:1)
const move=(n,d)=>(n.at+d+12)%12
const count=(n,i)=>patrons[n.guests[i]]
function ticket(n,i){
  const [name,p,take,pay,fav,desc]=count(n,i)
  return {name,limit:p+Number(i===fav),take,pay:n.guard?0:pay,desc}
}
function castOff(c){
  const f=c.f
  const start=7+Number(c.done('wheel:judge'))+Number(f.charter==='trust')
  f.night={
    at:0,bank:start,initial:start,cap:f.saved.includes(9)?3:2,mail:0,hold:[],bond:false,phase:'sail',
    deck:shuffle(c,[1,2,3,4,5,6]),guests:shuffle(c,patrons.map((_,i)=>i)),
    ropes:1+Number(f.saved.includes(1))+Number(!!c.state.bag.wheelCart),rotates:0,
    guard:false,peek:false,reverse:false,guardLeft:1+Number(f.trained[0]),peekLeft:1+Number(f.trained[2])+Number(!!c.state.bag.wheelDog),reverseLeft:1+Number(f.trained[1]),
    pipe:f.saved.includes(7),dog:f.saved.includes(5),sub:false,spareHand:!!c.state.bag.wheelhouseGavel
  }
  page(c,'watch','Vale strikes the warm brass bell. An answering note rises under your feet. The floor appears to be six feet above your head.')
}
function finish(c){
  const f=c.f,n=f.night
  const wage=Math.max(0,n.bank-n.initial)+n.mail
  f.night=null
  f.page='office'
  if(n.bank<=0){
    c.log('The house cannot cover the bet. One tiny pressure like the prick of an ear, and the water is gone. The passengers are back at their buoys. You owe nothing.')
    return
  }
  if(!f.shifts)c.mark('dawn','Kept the Loose Axle solvent through a night on the sound')
  f.shifts++
  f.record=Math.max(f.record,n.bank-n.initial)
  c.give('coin',wage)
  if(n.bank>n.initial)c.xp('guile')
  c.log('Back on the boards. You keep '+wage+' coin in profit and mail fees. Vale counts out the float.')
  welcome(c,n)
  if(n.bond&&!f.claim){
    f.claim=true
    c.mark('bond','Put up the surety for the Prize')
    c.log('The owner pushes three empty chairs into the office. “Double or nothing,” she says. Vale sets out the games.')
  }
}
function chartText(f){
  const hints={1:'Bring two shells or a way to lift a hatch.',3:'Two bunks, or bring cloth.',5:'Bring bread. No berth needed.',7:'Try arriving on a loss.',9:'Bring Ginger or the articles.',11:'Two bunks, or bring ink.'}
  return 'Vale’s chart · positions wrap from 11 back to 0. A covered loss still moves the cutter. Each dealer you train with can help twice instead of once.\n\n'+missing.map(i=>i+' '+ports[i]+' · '+(f.saved.includes(i)?'safe':f.night?.hold.some(r=>r.id===i)?'aboard':hints[i])+' · '+benefits[i]).join('\n')+'\n\n'+chart+'. A rescue site becomes a lamp worth one shell once you pick up its passengers.'
}
function chartAction(c,add){
  add('chart',c.f.chart?'Put down the chart':'Study Vale’s rescue chart',{group:'Counting room',hours:0,hint:'Berths, hints and rewards for each buoy.'},()=>{
    c.f.chart=!c.f.chart
    c.log(c.f.chart?'Vale turns the map to face you.':'You slip the map back in its case.')
  })
}
export function officeView(f){
  if(f.chart)return chartText(f)
  const free=f.saved.includes(11)&&f.saved.length>=3
  return '“Seven years here,” Vale says, “six hours under the carpet. When the Prize went down, our bell caught her last watch. Play on top and she moves underneath. All these years we’ve been passing people in the dark.”\n\nOne card each from 1 to 6, shuffled. Seat one gambler per bell. High card wins shells for the house and moves clockwise, low pays out and moves back. Land on odd buoys to find passengers. Stay above zero through six bells or dock at 0. Only the house risks money. You keep profit.\n\nSafe ashore · '+list(f.saved)+'. Shifts '+f.shifts+' · best profit '+f.record+'.\n'+(f.charter?'The Prize sails under '+(f.charter==='trust'?'the crew’s charter.':'your colours.'):f.claim?'The owner is waiting at the big table.':free?'At buoy 6 stand surety for four shells to board the Prize.':'Find the articles at 11 and save two others to board the Prize at 6.')
}
export function officeActions(c,add){chartAction(c,add);if(c.f.chart)return
  add('shift','Start a six-bell watch',{hours:0,hint:'Free house float. Land on the odd buoys. Keep profits and mail fees.'},()=>castOff(c))
  back(c,add)
}
function rules(n){
  const free=n.cap-cargo(n)
  return 'Bell '+Math.min(6,7-n.deck.length)+' of 6 · position '+n.at+' · float '+n.bank+' (start '+n.initial+') · ropes '+n.ropes+'\n'+free+' free berths · aboard '+list(n.hold.map(r=>r.id))+(n.bond?' · surety':'')+(n.mail?' · mail '+n.mail:'')+'.'
}
const chart='0 Steps (dock) · 2 Windlass (+rope) · 4 Reef (−2 shells) · 6 Prize (+2 or board) · 8 Mail (+2 coin) · 10 Eatery (+guard)'
function known(c){
  const n=c.f.night
  return n.peek||n.deck.length===1||n.deck.length===6&&c.f.saved.includes(3)
}
export function nightView(c){
  if(c.f.chart)return chartText(c.f)
  const f=c.f,n=f.night
  const header=rules(n)+'\n\n'
  if(n.phase==='land')return header+'The house '+(n.won?'won':'lost')+'. The cutter is heading to '+spot(f,n.dest)+'. Use a rope to shift by one before landing.\n'+chart
  if(n.phase==='rescue'||n.phase==='claim')return header+rescueText(f)
  if(n.phase==='result')return header+'Your hand '+(n.result>0?'won.':n.result===0?'drew. The cutter stays here.':'lost.')+' Take the result to the floor.'
  if(n.phase==='sub')return header+'Take the house side at one table. Play its ordinary rules with no coin. A positive return after the ante wins, a loss pays the customer. A draw uses the bell without moving.'
  if(!n.deck.length)return header+'The last bell. The carpet comes down over you.'
  const bottom=ports.map((x,i)=>i%2?spot(f,i):'').filter(Boolean).join(' · ')
  return header+'Cards left '+n.deck.slice().sort().join(' ')+(known(c)?' · next '+n.deck[0]:'')+(n.guard?' · loss covered':'')+(n.reverse?' · reversed':'')+'. Pick one table. Meet its number to win. The other two patrons wait.\n\n'+bottom+'\n'+chart+'. Lamps pay 1.'
}
function playTicket(c,i,result){
  const f=c.f,n=f.night,t=ticket(n,i),card=n.deck.shift()
  const win=result==null?card>=t.limit:result>0
  const d=win?t.take:-t.pay
  n.guests.splice(i,1)
  if(n.reverse)n.reverseLeft--
  if(n.guard)n.guardLeft--
  if(n.peek)n.peekLeft--
  if(result===0){
    n.phase='sail';n.guard=n.reverse=n.peek=false;n.rotates=0
    c.log('A draw. The '+card+' goes into the discard. The cutter holds position.')
    return
  }
  c.log(t.desc+' '+(result==null?'Card '+card+' against '+t.limit+'.':'Card '+card+' discarded.')+' House '+(win?'wins':'loses')+' · '+signed(d)+' shells.')
  n.bank+=d
  if(!win&&n.dog){
    n.bank++;n.dog=false
    c.log('Ginger drops a shell in the tray.')
  }
  if(n.bank<=0)return finish(c)
  n.won=win
  n.dest=move(n,unit(i,n)*(win?1:-1))
  n.phase='land'
}
function seats(c,add,manual){
  const f=c.f,n=f.night
  for(let i=0;i<3;i++){
    const t=ticket(n,i),d=unit(i,n)
    const odds=n.deck.filter(x=>x>=t.limit).length
    const tip='Win +'+t.take+' → '+spot(f,move(n,d))+'. Lose −'+t.pay+' → '+spot(f,move(n,-d))+'.'
    const forecast=known(c)?(n.deck[0]>=t.limit?'win':'loss'):odds+'/'+n.deck.length+' wins'
    add((manual?'cover':'seat')+i,games[i]+' · '+t.name+(manual?'':' · '+t.limit+'+ ('+forecast+')'),{hint:tip},()=>{
      if(!manual)return playTicket(c,i,null)
      if(n.spareHand)n.spareHand=false
      else n.sub=true
      n.seat=i
      start(c,i,0,'stand')
    })
  }
}
function crew(c,add){
  const n=c.f.night
  const act=(id,t,hint,fn)=>add(id,t,{hours:0,group:'Crew',hint},fn)
  if(n.guardLeft)act('guard',(n.guard?'Release Brick':'Brick · insure the hand')+' ('+n.guardLeft+')','A loss still moves the cutter but costs nothing.',()=>{
    n.guard=!n.guard;c.log(n.guard?'Brick props a wooden shoe under the cash drawer.':'Brick retrieves his shoe.')
  })
  if(n.reverseLeft)act('reverse',(n.reverse?'Cancel reversal':'Liv · reverse course')+' ('+n.reverseLeft+')','Swap win and loss destinations.',()=>{
    n.reverse=!n.reverse;c.log('Liv swaps the white and black lanterns.')
  })
  if(n.peekLeft&&!known(c))act('peek','Inge · show the card ('+n.peekLeft+')','See the next card before seating a guest.',()=>{
    n.peek=true;c.log('Inge hangs a shirt with '+n.deck[0]+' buttons.')
  })
  if(n.pipe&&n.deck.length>1)act('pipe','Piper · bury the card','Move the next card to the bottom. Once per shift.',()=>{
    n.pipe=false;n.deck.push(n.deck.shift())
    c.log('One high, piercing note. The dealer misses a card.')
  })
  if(n.rotates<2&&n.bank>1)act('rotate','Move the patrons · 1 shell','Shift all three guests to the next table. Favourites add one to the threshold.',()=>{
    n.rotates++;n.bank--;n.guests.unshift(...n.guests.splice(2,1))
    c.log('The house calls a change of seats.')
  })
  if(!n.sub)act('sub','Play a hand for the house ('+(n.spareHand?2:1)+')','Replace a card result with a real game.',()=>{
    n.phase='sub';c.log('Vale finds you the dealer’s spare visor.')
  })
}
export function nightActions(c,add){
  chartAction(c,add);if(c.f.chart)return
  const f=c.f,n=f.night
  if(n.phase==='land'){
    for(const d of n.ropes?[0,-1,1]:[0]){
      const i=(n.dest+d+12)%12
      add('land'+(d+1),(d?'Rope to ':'Land at ')+spot(f,i),{hours:0,hint:(d?'Spend 1 rope. ':'')+(i===4&&n.bank<=2?'The reef will sink you.':'')},()=>{
        if(d)n.ropes--
        landing(c,i)
        if(n.bank<=0)finish(c)
      })
    }
    return
  }
  if(n.phase==='claim'||n.phase==='rescue')return rescue(c,add)
  if(n.phase==='sub'){
    seats(c,add,true)
    add('cancelSub','Let the dealer play',{hours:0},()=>{n.phase='sail';c.log('You hand back the visor.')})
    return
  }
  if(n.phase==='result'){
    add('post','Post the result',{hours:0},()=>playTicket(c,n.seat,n.result))
    return
  }
  if(!n.deck.length||n.at===0&&n.deck.length<6)add('dock','Moor with your passengers',{hours:0,hint:'Keep '+(Math.max(0,n.bank-n.initial)+n.mail)+' coin.'},()=>finish(c))
  if(!n.deck.length)return
  seats(c,add,false)
  crew(c,add)
}
