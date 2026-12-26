import {charts,flight,fly,home} from './kite.mjs'
import {stars,gifts} from './stars.mjs'
import {loads,indexes,accounts} from './roll.mjs'
import {voices} from './libretto.mjs'
import {name,signed} from './song.mjs'
import {note} from './echo.mjs'

export const ocean=()=>({port:0,away:false,introduced:false,chart:-1,log:'',rig:-1,mask:charts.map(()=>0),both:[],known:[],menu:'',extra:false})
const place=(c,i)=>c.place(stars[i][0]).name
const day=a=>a.mask.slice(0,6).filter(Boolean).length
export function oceanLog(c){
  const a=c.f.air
  return 'Moored at '+place(c,a.port)+'. '+(day(a)<3?'Catch kite signals over three ports ('+day(a)+'/3).':a.both.length===7?'All seven pairs joined.':'Fly into the high sky. Pairs joined '+a.both.length+'/7.')
}
const xy=(x,h)=>signed(x)+' at height '+h
const budget=(f,a)=>14+(a.rig===5?2:0)+Number(a.extra)+Number(f.town.mem.length>=4)
const hands=a=>Array.from(a.log).filter(k=>k==='r'||k==='l').length
const rig=(f,i)=>f.town.board.includes(i)||f.air.known.includes(i)
const nameOf=i=>loads[i][0]
const busy=(f,k)=>f.air.log.includes(k)
const description=(a,k)=>k<0?'plain kite':gifts[k][0]
const detail=(a,i)=>stars[i].slice(2,3).concat(...[1,2].map(j=>a.mask[i]&j?[stars[i][j+2].join(' · ')]:[]),a.both.includes(i)?[stars[i][5]]:[]).join('\n\n')
const all=[...indexes,6]
function marks(c){
  const a=c.f.air
  return all.filter(i=>i<6||day(a)>=3).map(i=>(i===6?'High sky':place(c,i))+' · '+stars[i][1]+' · '+(a.both.includes(i)?'joined':!a.mask[i]?'unread':a.mask[i]===3?'both read':a.mask[i]===1?'first only':'second only')).join('\n')
}
function sky(c){
  const f=c.f,a=f.air,s=fly(a.chart,a.log),i=a.chart
  const signals=stars[i].slice(3,5).map(([x],j)=>(s.hit&(j+1)?'Caught · ':'')+x+' · '+xy(...charts[i][j+1]))
  const left=budget(f,a)-a.log.length
  return stars[i][1]+(a.log?'':'\n'+stars[i][2])+'\n\n'+
    'Wind from height 1 to 5 · '+charts[i][0].map(signed).join(' / ')+'\n'+signals.join('\n')+'\n\n'+
    'Kite · '+xy(s.x,s.y)+' · Speed '+signed(s.v)+' · Moves left '+left+' · '+description(a,a.rig)+'.\n'+
    (home(s)&&s.hit?'In reach. Land to read, or keep flying for the pair.':!left?'Out of line. Undo or try again.':
      'Catch either light. Bring it home to height 1 between −1 and +1. Return both together for a third message.')+
    (!a.log?'\n\nStart at 0. Rise, glide and descend add the new height’s wind to speed (limit ±2), then move. Tacking sets speed directly. Pulling shifts you one towards centre and stops you.':'')
}
const menuText={
  how:'The kite moves sideways from −6 on the left to +6 on the right. Height 1 is low, 5 is high. On a rise, descent or glide, the wind where you arrive changes your speed, then you move at that new speed. A speed of −2 means moving two places left every turn in still air.\n\nPull to stop and creep towards centre. Tack once to set speed to ±1 and move. The households offer special rigging. The Free State across Stillwater can hold you still for a rise or fall.\n\nFinish a move on a light to catch it. Land at height 1 and position −1, 0 or +1. Speed at landing doesn’t matter. You may undo all the way back to the deck.',
  work:'One rig at a time. Households aboard teach you on the ship. Find those ashore at their home ports and learn from them there. Once learnt, a rig travels with you.',
  survey:'The kites bring back writing from the night sky. Return from three different skies with a light to find the high road. Join the two lights in a single flight to read between them.'
}
export function street(c){
  const f=c.f,a=f.air
  if(a.menu)return menuText[a.menu]+(a.menu==='survey'?'\n\n'+marks(c):a.menu==='work'?'\n\n'+
    indexes.filter(i=>!rig(f,i)).map(i=>nameOf(i)+' · '+place(c,i)).join('\n'):'')
  if(a.chart>=0)return sky(c)
  return 'Moored at '+place(c,a.port)+' · '+description(a,a.rig)+' · '+budget(f,a)+' moves\n'+
    (a.introduced?'The girl waves at '+stars[a.port][1]+'. '+(day(a)<3?day(a)+' of 3 skies read.':'The high sky is open.')+' '+a.both.length+' joined pairs.':
    '“When a country gets big enough it has to write to the other countries,” says the girl with the kite. “There ought to be others. Do you think I’m the only girl on the back of a fish?”\n\nHer name is Pearl. You remember a great many Pearls. You ask her to show you how she flies.')+'\n\n'+accounts(f,f.town)
}
const controls={
  u:'Rise',g:'Glide',d:'Descend',t:'Pull to centre',l:'Tack left',r:'Tack right',
  s:'Take the fire escape',b:'Snap the hinge',j:'Ride the chimney',a:'Use the standpipe',p:'Hold and rise',q:'Hold and descend'
}
const danger=s=>s.hit===3?'Both lights aboard.':s.hit?'One light aboard.':''
function land(c,s){
  const f=c.f,a=f.air,i=a.chart,newBits=s.hit&~a.mask[i],firstPair=s.hit===3&&!a.both.includes(i)
  a.mask[i]|=s.hit
  const pages=[1,2].filter(j=>j&s.hit).map(j=>stars[i][2+j].join(' · '))
  if(newBits)c.xp(i%2?'lore':'wild',2)
  if(s.hit===3){
    pages.push(stars[i][5])
    if(firstPair){
      a.both.push(i);c.give(stars[i][6])
      pages.push('Caught in the knot · '+c.item(stars[i][6]).name+'.')
    }
  }
  c.log(pages.join('\n\n'))
  if(day(a)>=3&&!c.done('river:beacon')){
    c.mark('beacon','Found the road between three skies')
    c.log('Pearl ties three little slips of paper to the frame, one on each point. The kite takes a step straight up into the high sky. A man at a window on the other side of Stillwater makes a note of the time.')
  }
  if(firstPair&&i===6){
    c.mark('mother','Brought the living and the dead into one field of view')
    c.log('The apple has kept the print of the teeth. Pearl looks for a moment at the gap between your two front teeth, then she looks at the apple. “Oh,” she says. “It was you all that time.”')
  }
  if(a.both.length===7&&!c.done('river:atlas')){
    c.give('riverKite');c.mark('atlas','Read an atlas made entirely of weather')
    c.log('The last letter fits on the back of the kite. There is a sentence on it now that begins to make sense when you are far enough away. EVERYWHERE IS SOMEONE’S SHORE.')
  }
  a.chart=-1;a.log=''
}
function inFlight(c,add){
  const f=c.f,a=f.air,s=fly(a.chart,a.log)
  if(home(s)&&s.hit)add('land','Land with '+(s.hit===3?'both lights':'one light'),{hint:'Read the message. Keep it in the sky book.'},()=>land(c,s))
  const turn=(k,group,hint)=>{
    if(a.log.length>=budget(f,a))return
    const n=flight(a.chart,s,k)
    if(!n)return
    const extra=n.hit!==s.hit?'Catch '+stars[a.chart][2+(n.hit^s.hit)][0]+'.':home(n)&&n.hit?'Land here.':''
    add('fly'+k,controls[k]+' → '+xy(n.x,n.y),{group,hours:0,hint:'Speed '+signed(n.v)+'. '+(extra||hint)},()=>{
      a.log+=k;c.log(controls[k]+' · '+xy(n.x,n.y)+'. '+(extra||danger(n)))
    })
  }
  turn('u','Wind','Climb one height.')
  turn('g','Wind','Hold height.')
  turn('d','Wind','Drop one height.')
  if(s.y){
    if(s.v||s.x)turn('t','Wind','Move one towards centre, then stop.')
    if(hands(a)<1+Number(a.rig===0))for(const k of 'lr')turn(k,'Bridle','Set speed and move. Tacks left '+(1+Number(a.rig===0)-hands(a))+'.')
    const k=['','s','b','j','a',''][a.rig]
    if(k&&!busy(f,k))turn(k,'Bridle','Once per flight.')
    if(c.done('after:treaty')&&!/[pq]/.test(a.log))for(const k of 'pq')turn(k,'Free State','Once per flight. Stop without moving sideways.')
    add('unwind','Undo a move',{hours:0,group:'Line'},()=>{a.log=a.log.slice(0,-1);c.log('You take the last turn off the reel.')})
  }
  add('stop','Pack up the kite',{hours:0,group:'Line',hint:'Abandon this flight and anything still in the air.'},()=>{a.log='';a.chart=-1;c.log('Pearl winds the string round and round a little square of card.')})
  add('how','Wind and steering',{hours:0,group:'Line'},()=>{a.menu='how';c.log('A tail, a bit of chalk. A wet slate to practise on.')})
}
function rigging(c,add){
  const f=c.f,a=f.air
  const align=i=>{a.rig=i;a.menu='';c.log(gifts[i][2])}
  for(const i of indexes)if(rig(f,i)||a.port===i){
    add('rig'+i,gifts[i][0]+' · '+nameOf(i),{hours:0,hint:gifts[i][1]},()=>{
      if(!rig(f,i))a.known.push(i)
      align(i)
    })
  }
  if(!a.extra){
    const cut=c.rank('craft')>=4||c.state.bag.fenWax||c.done('after:inverted')
    add('splice','Splice an extra length',{hint:'Permanently add one move. Free with craft 4, Candle rush wax or a home for the underside.',cost:cut?{}:{rope:1}},()=>{
      a.extra=true;c.log('Pearl tests the splice by swinging from the top of a door.')
    })
  }
}
function moor(c,i){
  const a=c.f.air
  a.port=i
  c.log('The last land slips off the horizon. The next comes up on the opposite side. '+place(c,i)+'.\n\n'+stars[i][2])
}
export function sailingTown(c,add){
  const f=c.f,a=f.air
  if(a.menu){
    if(a.menu==='work')rigging(c,add)
    if(a.menu==='survey'){
      for(const i of all)if(a.mask[i])add('letter'+i,stars[i][1],{hours:0,group:'Sky book'},()=>c.log(detail(a,i)))
      for(const g of f.town.mem)add('dream'+g,'Remember '+name(f.history[g].heir),{hours:0,group:'Under the scales'},()=>c.log(voices[f.history[g].heir][6]+note(f.history[g])))
    }
    add('leaveBook','Close the book',{hours:0},()=>{a.menu='';c.log('The covers come together with a soft report.')})
    return
  }
  if(a.chart>=0)return inFlight(c,add)
  for(const i of [a.port,6]){
    if(i===6&&day(a)<3)continue
    add('kite'+i,i===6?'Fly into the high sky':'Fly Pearl’s kite',{hours:0,hint:stars[i][1]+(a.both.includes(i)?' · Already joined.':' · Catch the two lights.')},()=>{
      a.introduced=true;a.chart=i;a.log='';c.log(stars[i][2])
    })
  }
  add('work','Change the rigging',{hours:0,hint:'Use the skills of a household. Splice a longer line.'},()=>{a.menu='work';c.log('A book of little diagrams, each with a small red thumb in it to show you which way to turn.')})
  add('survey','Open the sky book',{hours:0,hint:'Ports, messages and memories.'},()=>{a.menu='survey';c.log('A narrow book bound in the skin of a cloud.')})
  for(const d of [1,-1]){
    const i=(a.port+d+6)%6
    const fast=c.trait('sail')>=2||c.done('after:sounding')
    add('sail'+i,'Sail to '+place(c,i),{group:'Voyage',hours:d>0?2:fast?2:4,hint:stars[i][1]+'. '+(!rig(f,i)?'Find '+nameOf(i)+' ashore.':'')},()=>moor(c,i))
  }
  add('landfall','Step ashore at '+place(c,a.port),{hours:0,group:'Travel',hint:'Come back here to board again. You can also call the ship to Stillwater from the Pitch House.'},()=>{
    a.away=true;c.move(stars[a.port][0]);c.log('You step down on the solid ground. It goes on heaving gently beneath your feet.')
  })
  if(!a.port)add('yard','Walk to the Pitch House',{hours:0,group:'Travel'},()=>{c.move('riverYard');c.log('A little clatter of feet on the gangway.')})
}
export function rejoin(c,add){
  const a=c.f.air
  if(c.at==='riverYard'){
    add('visit',a.port?'Call the fish from '+place(c,a.port):'Walk out on the fish',{hours:a.port?3:0,hint:a.port?'Bring the ship back to Stillwater and board.':''},()=>{
      a.port=0;a.away=false;c.move('riverTown');c.log('The ground moves slowly underfoot.')
    })
  }else if(a.away&&c.at===stars[a.port][0])add('board','Board the fish of the Min',{hours:0,group:'Travel'},()=>{
    a.away=false;c.move('riverTown');c.log('The boards dip under your feet.')
  })
}
