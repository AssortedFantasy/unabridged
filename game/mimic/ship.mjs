import {lots,positions,rooms,pieces,ready,goods,stock} from './cargo.mjs'
import {forecast,accompany,second,enlist,unload} from './double.mjs'
import {applyTerms,shipTerms,pay} from './contract.mjs'

const patrol=[5,1,2,3,6,9,8,7,4]
const watch=(r,n=0)=>n===0&&r.call?r.call:patrol[(r.step+n)%9]
const forms=['boot','rug','cart','horse','glass']
const routes=[0,0,6,1,3]
function stride(a,b){
  const x=Math.abs((a-1)%3-(b-1)%3), y=Math.abs(Math.ceil(a/3)-Math.ceil(b/3))
  return Math.max(x,y)===1?x*y:2+Math.min(x,y)
}
const inside=r=>r.lots.reduce((n,i)=>n+lots[i].weight,0)+r.bag.length
const remaining=(r)=>r.limit-r.turn
const knows=(c,r,i)=>!i||c.f.saved[i]||r.lots.includes(i)||(i===3&&c.state.bag.sailLens)
const ids=(c,r)=>positions.filter(i=>i!==7&&!c.f.saved[i]&&!r.lots.includes(i))
const floor=r=>Object.keys(r.stock).map(i=>i+' '+goods[r.stock[i]]).join(' · ')
const room=i=>i===-1?'no search':i+' '+rooms[i]
function listed(c,r,i){
  const a=lots[i], w=watch(r)
  if(inside(r)+a.weight>r.size)return 'Not enough room inside.'
  if(i===1&&r.body!=='boot'||i===2&&w===2||i===3&&w!==3&&!c.state.bag.sailLens||i===4&&r.heat&&!c.has('fish')||i===5&&inside(r)<2||i===6&&r.body!=='rug')return a.rule
  return ''
}
export function begin(c,hard=false){
  const f=c.f
  f.run={
    hard,body:'boot',pos:7,step:f.trips?c.rand(9):0,turn:0,heat:0,
    limit:(hard?8:10)+(f.saved[8]?2:0)+(f.sleeper?1:0),
    size:4+(f.saved[4]?1:0)+(c.trait('haul')>0||f.net?1:0),
    max:(hard?3:4)+(c.rank('guile')>=4||c.trait('stealth')>=2?1:0),
    bag:[],lots:[],stock:stock(c),veil:false,used:false,called:false,call:0,seen:0
  }
  applyTerms(c,f.run)
  f.trips++
  c.move('mimicShip')
  c.log(hard?'Customs has put a man with a fork on the gangway. “Anything to declare?” You kick yourself under the rope.':'You set one foot on deck. Then you squeeze the rest of yourself into the foot and draw the laces tight.'+(f.trips===1?' Get to 8, copy the wedding bed and return to 7. The inspector checks your destination after each action. He loves seeing the same article twice.':''))
}
function predict(r,body,pos){
  const shift=body!==r.body, seen=watch(r)===pos
  const heat=Math.max(0,r.heat+(shift&&!r.veil?(seen?3:1):shift?0:seen||r.pos===pos?-2:-1))
  const lost=heat>=r.max?'Caught':remaining(r)===1&&pos!==7?'Ship leaves':''
  return {heat,lost,seen,shift}
}
function hint(r,body,pos){
  const {heat,lost,seen}=predict(r,body,pos)
  return (seen?'Inspected. ':'')+'Suspicion '+heat+'/'+r.max+(lost?' • '+lost+'!':'')+forecast(r,pos,watch(r))
}
function fail(c,msg){
  c.f.run=null;c.move('mimicBeach')
  c.log(msg+' The stevedores shake everything out of you, even the air. You blow ashore like a shirt. Your earlier deliveries are safe.')
}
function knock(c,body,pos,msg){
  const r=c.f.run,{shift,seen,heat,lost}=predict(r,body,pos)
  const extra=accompany(r,pos,watch(r))
  r.body=body;r.pos=pos;r.turn++;r.step++;r.heat=heat;r.call=0
  if(seen)r.seen++
  if(shift)r.veil=false
  c.log(msg+(seen?(shift&&heat&&!r.used?' The inspector puts a mark against your name.':' The inspector folds back a corner of his page.'):'')+extra)
  if(lost)fail(c,lost==='Caught'?'A finger finds your pulse.':'The Bank is casting off.')
}
const feet=[
 'You put your heel down just as the deck comes up to meet it.',
 'You unroll along a diagonal. For a moment the whole world walks on your back.',
 'All four wheels lock in the same direction and the wall comes racing up.',
 'A short canter and over the partition sideways. Out of habit you look back for a rider.',
 'Instead of a face, your glass gives back the room at the far corner. You pass into it.'
]
function finish(c){
  const f=c.f,r=f.run
  unload(c,r)
  const bulk=inside(r),newly=r.lots.length
  f.run=null;c.move('mimicBeach')
  if(!bulk){c.log('You drop overboard and put your limbs back where you like them.');return}
  c.log('You climb up on the beach and turn yourself inside out. The sand is hot, especially on the parts that usually don’t see the sun.')
  for(const i of r.lots){
    f.saved[i]=true
    c.log(lots[i].name+' • '+lots[i].land+'\n\n'+lots[i].power)
    c.mark('lot'+i,'Brought home the '+lots[i].name.toLowerCase())
  }
  for(const id of r.bag)c.give(id)
  if(r.bag.length){
    if(f.saved[9])c.give('coin',r.bag.length)
    c.log('Unpacked '+r.bag.map(k=>c.item(k).name).join(', ')+(f.saved[9]?' and '+r.bag.length+' coin.':'.'))
  }
  if(newly)c.xp('heart',newly)
  pay(c,r)
  c.xp('guile',r.hard?2:1)
  f.best=Math.max(f.best,bulk)
  if(r.hard&&f.order.every(k=>r.bag.includes(k))){
    const clean=!r.seen
    f.orders++;c.give('coin',clean?15:9)
    c.log('The dockers open all three parcels, then pay you '+(clean?'15 coin for an entirely invisible delivery.':'9 coin. “We couldn’t get those through customs for twice that.”'))
    c.mark('runner','Ran the furniture blockade')
    if(clean){c.mark('ghost','Made a delivery without a single inspection');if(!c.has('mimicSoles'))c.give('mimicSoles')}
    f.order=Object.values(stock(c)).slice(0,3)
  }
  if(pieces(f)===8&&!f.whole){
    f.whole=true;c.give('mimicClasp')
    c.log('The eight of them stand around you in the places where you found them. You are the ninth piece. The gangway. They fasten a little hinge at the nape of your neck to make the crossing easier.')
    c.mark('whole','Put the nine rooms back together')
  }
  if(ready(f)&&!f.open){
    f.open=true;f.order=Object.values(stock(c)).slice(0,3)
    c.log('A window opens in your side. From somewhere in the room behind it comes the soft splashing of a person treading water. You can now go to sea as a house.')
  }
}
export function shipScene(c){
  const r=c.f.run,i=r.pos
  const map=positions.map(j=>j+(j===7?' Exit':ids(c,r).includes(j)?' '+lots[j].name:' '+rooms[j])+(i===j?' ◀':'')+(j%3?'   /   ':'\n')).join('')
  return room(i)+' · '+r.body+' · '+remaining(r)+' knocks left · Suspicion '+r.heat+'/'+r.max+(r.veil?' (veiled)':'')+' · Inspecting '+[watch(r),...(knows(c,r,9)?[watch(r,1),watch(r,2)]:[])].map(room).join(' then ')+
    '\nBelly '+inside(r)+'/'+r.size+' · '+[...r.lots.map(n=>lots[n].name),...r.bag.map(k=>goods[k])].join(', ').concat(!inside(r)?'empty':'')+
    second(c,r)+'\n\n'+map+'Parcels · '+floor(r)+(r.hard?'\nOrder · '+c.f.order.map(k=>goods[k]).join(', ')+(r.seen?' · inspected':' · unseen'):'')+
    '\n\nChange shape +1 suspicion (+3 if inspected). Keep shape −1 (−2 if inspected or still). Reach the limit and lose this haul. Carry home from 7 before the ship leaves.'
}
export function ship(c,add){
  const f=c.f,r=f.run,i=r.pos,has=ids(c,r).includes(i)
  if(i===7)add('land','Step ashore with your haul',{hours:0,hint:r.friend?.pocket.length?'Leave your partner’s unshipped parcels behind.':'Finish this boarding. Keep everything inside you.'},()=>finish(c))
  if(remaining(r)){
    enlist(c,add,r)
    shipTerms(c,add,r)
    if(has){
      const a=lots[i]
      add('copy','Copy the '+a.name.toLowerCase()+' and take it inside',{cost:i===9&&!r.bag.length?{coin:1}:i===4&&r.heat?{fish:1}:{},
        disabled:listed(c,r,i),hint:a.weight+' weight. '+hint(r,a.body,i)+'. '+a.power},()=>{
        r.lots.push(i);knock(c,a.body,i,(i===3&&watch(r)!==3?'You put out the smoked lens like a hand. The glass catches hold of it.':a.meet)+' '+a.power)
      })
    }
    if(r.stock[i]){
      const k=r.stock[i]
      add('parcel','Swallow the '+goods[k],{hint:'1 weight. Become a packing case. '+hint(r,'case',i),disabled:inside(r)>=r.size?'Your belly is full.':''},()=>{
        ;(r.from??={})[k]=i
        r.bag.push(k);delete r.stock[i]
        knock(c,'case',i,'You grow corners and put the '+goods[k]+' away in the dark.')
      })
    }
    add('still','Keep still as '+(/^[aeiou]/.test(r.body)?'an ':'a ')+r.body,{hint:hint(r,r.body,i)+'. Spend one knock.'},()=>knock(c,r.body,i,'You settle into the small sounds that '+(r.body==='boot'?'leather makes when it dries.':'things make when no one is using them.')))
    if(knows(c,r,2)&&!r.used&&!r.veil)add('veil','Draw the veil over you',{hours:0,hint:'Your next change costs no suspicion, even if inspected. Once per trip.'},()=>{r.veil=true;r.used=true;c.log('A fall of night in the middle of the deck.')})
    if((knows(c,r,5)||c.state.bag.sailPeal)&&!r.called&&r.call!==-1)add('ring','Call the inspector here',{hours:0,hint:'Replace the next inspection with this room. Once per trip.'},()=>{r.call=i;r.called=true;c.log('Two little notes, the sound of dinner on every sea. Heavy shoes break into a run.')})
    if(r.bag.length&&r.heat)add('eat','Digest the '+goods[r.bag.at(-1)],{hours:0,hint:'Lose the last ordinary parcel to clear all suspicion.'},()=>{r.bag.pop();r.heat=0;c.log('A good square meal. You have the look of something bought and paid for.')})
    for(const j of positions)if(i!==j){
      const s=stride(i,j),body=forms[s]
      if(!knows(c,r,routes[s]))continue
      const lot=ids(c,r).includes(j)?lots[j]:null
      add('to'+j,room(j)+' by '+body,{group:'Cross the deck',hint:hint(r,body,j)+(lot?'. '+lot.name+' · '+lot.weight+' wt. '+lot.rule:'')},()=>knock(c,body,j,feet[s]))
    }
  }
  add('list','Read the sale catalogue',{hours:0,group:'Boarding',hint:'All remaining lots and how to take them.'},()=>c.log(ids(c,r).map(j=>room(j)+' · '+lots[j].name+' ('+lots[j].weight+'). '+lots[j].rule+' '+lots[j].power).join('\n')||'The only thing left in the catalogue is the cover.'))
  add('pause','Slip back to the beach',{hours:0,group:'Boarding',hint:'Pause this boarding. Leave your cargo aboard.'},()=>{c.move('mimicBeach');c.log('You send the two legs ashore and leave the rest of you on duty.')})
  if(i!==7)add('jump','Jump overboard',{hours:0,group:'Boarding',hint:'Abandon this haul.'},()=>fail(c,'You abandon the cargo.'))
}
