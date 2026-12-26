// Dedicated orders use the player's actual queue. Check every departure
// before releasing the brake. Signed trains escrow only their own output.
import {merge,missing,list,has} from './face.mjs'

const briefs={
  first:{
    name:'The milk round',fee:30,
    text:'Drums to the waterworks, piers to the ring, bars to the baths. Three different hills will do it.',
    calls:[[5,{B6:1,R6:1,C6:2}],[12,{B4:2,R4:2,C4:2}],[19,{B2:3,C2:3,R2:6}]],
    end:'A tin cup of milk comes round the wagons on a little tray. Tied to the handle is the silver whistle of a district carrier. Ivy can now take the highest paying load on each lift.'
  },
  steeple:{
    name:'Room for the steeple',fee:42,one:true,
    text:'Build three black staircases on one hill. Each takes a drum, a pier and a bar. Every pass must come up clean.',
    calls:[[10,{B6:1,B4:1,B2:1}],[20,{B6:1,B4:1,B2:1}],[30,{B6:1,B4:1,B2:1}]],
    end:'As the hill goes past, Col climbs the steps into the air and knocks at the belfry door. The bell is still there. In a hollow of the wall he finds a piece of charcoal as big as a thumb, and just where he left it, the beginning of a drawing of his brother.'
  },
  library:{
    name:'The book road',fee:48,exact:true,
    text:'Everything must go, down to the last pebble. First lay the high shelves. Finish the low shelves before the floor. No chips or surplus at the end.',
    calls:[[9,{B4:2,C4:2}],[18,{R4:2,B2:3,C2:3}],[32,{R2:6,B1:6,C1:12,R1:6}]],
    end:'The books have travelled in twelve sacks of wool. Not one has come to harm. Children lie on the new stone floor to read the big ones that will not open on a desk.'
  },
  silence:{
    name:'The silent delivery',fee:60,exact:true,
    text:'The ward needs a single spill of white stone in three sizes, followed by black and red. Use every square. The children sleep through a quick shift. You may want better equipment.',
    calls:[[6,{C6:2,C4:2,C2:2}],[12,{B6:2,R6:1,C6:1}],[17,{B6:1,R6:1,C6:2}]],
    end:'The new ward runs on stone wheels. On the day the old church comes past again, the nurses take the children out on the fell to watch. There are bananas for everybody, even the drivers.'
  }
}
function judge(f,order,runAt){
  const turn=f.turn.slice(),stock={}
  let hours=0
  if(f.active||f.pace)return 'Start with the brake on and no lift in progress.'
  for(const [i,[due,need]] of order.calls.entries()){
    const t=f.queue[i]
    const stop='Cart '+(i+1)+' · '
    if(!t)return stop+'queue a cutting order.'
    if(t.stop)return stop+'remove stock limits before queuing.'
    if(order.one&&t.bed!==f.queue[0].bed)return stop+'use the same hill.'
    const r=runAt(t,turn[t.bed]++)
    if(order.one&&r.goods.fill)return stop+'chips in the load.'
    hours+=r.time
    if(hours>due)return stop+'arrives at '+hours+'h, due at '+due+'h.'
    merge(stock,r.goods)
    if(!has(stock,need))return stop+'short '+list(missing(stock,need))+'.'
    merge(stock,need,-1)
  }
  if(f.queue.length!==order.calls.length)return 'Queue exactly three faces.'
  if(order.exact&&Object.values(stock).some(n=>n>0))return 'Surplus · '+list(stock)+'.'
  return ''
}
export function itinerary(f,runAt){
  const q=f.brief&&briefs[f.brief]
  if(!q||f.train)return ''
  const clock=f.turn.slice()
  let at=0
  const shifts=f.queue.slice(0,3).map(t=>{
    const r=runAt(t,clock[t.bed]++)
    at+=r.time
    return at+'h · '+list(r.goods)
  })
  return '\n\n'+q.name+' · '+q.calls.map(([h,need])=>h+'h · '+list(need)).join(' / ')+'.\n'+
    (shifts.length?'Queued · '+shifts.join(' / ')+'. ':'')+(judge(f,q,runAt)||'Ready to sign under Stone trains.')
}
export function trainText(f,runAt){
  const b=f.train
  if(b)return briefs[b.id].name+' · '+b.next+'/3 carts away. '+(f.active?'Running.':'Release the brake on the automatic line.')+' The yard and clerk remain separate until the last delivery.'
  return 'Queue exactly three cuts on the automatic line, brake on, no stock limits. The carts start empty. One leaves after each lift. Surplus rides on to the next stop. The hours shown are cumulative. Choose a contract here to check the whole schedule and sign.\n\n'+
    'Delivered · '+(f.trains.map(id=>briefs[id].name).join(', ')||'none')+'. '+f.trainNews+itinerary(f,runAt)
}
export function trainBoard(c,add,runAt){
  const f=c.f
  if(f.train)return
  for(const [id,order] of Object.entries(briefs)){
    if(f.trains.includes(id))continue
    add('brief'+id,(f.brief===id?'Unpin ':'Pin ')+order.name,{group:'Keep the timetable in view',hours:0,hint:'Compare your queued work with each departure from the drawing board.'},()=>{
      f.brief=f.brief===id?'':id
      c.log(f.brief?'Ivy hangs the timetable over the drawing board.':'You fold the timetable away.')
    })
    const fails=judge(f,order,runAt)
    add('sign'+id,order.name+' · '+order.fee+' coin',{hours:0,group:'Three carts',hint:order.text+' '+order.calls.map(([h,need])=>h+'h · '+list(need)).join(' / ')+'. Signing starts the line and commits all three orders.',disabled:fails},()=>{
      f.train={id,next:0,stock:{}}
      f.active=true;f.menu='queue';f.brief=''
      c.log('The carts couple with a series of thumps. You have signed for '+order.name+'. The bins are closed to the ordinary trade until unloading.')
      c.mark('train','Signed a through freight at the Cutaway')
    })
  }
  if(f.trainNews)add('news','Read the last waybill',{group:'Three carts',hours:0},()=>c.log(f.trainNews))
}
export function freight(f,goods){
  const b=f.train,order=briefs[b.id]
  merge(b.stock,goods)
  merge(b.stock,order.calls[b.next++][1],-1)
  if(b.next===order.calls.length){
    merge(f.bins,b.stock)
    f.till+=order.fee;f.loads+=b.next;f.trains.push(b.id)
    f.trainNews=order.end
    f.train=null
  }
}
