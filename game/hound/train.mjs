import {roads,ends,known,pattern,symbol,witnessStory} from './roads.mjs'
import {passengers,helped,caravan,dividends} from './caravan.mjs'
import {stretchers} from './pursuit.mjs'
export const roadName=(c,k)=>c.place(k).name
// Old saves can contain the same rope tied in both directions. Show one
// crossing but keep both knots in the carriage so each rope can be recovered.
export function shortcuts(f,at){
  const targets=new Set()
  for(const {a,b} of f.lines)if(a===at||b===at)targets.add(a===at?b:a)
  return targets
}
const glyph=pair=>pair.map(symbol).join(' → ')
const countKnot=(f,p)=>p.joints.length-p.light - (f.people[1]===2?1:0)
function pieces(f){
  const cap=f.end==='trees'?7:f.people[3]===1?6:5
  return cap-f.road.length
}
const available=(c,key)=>!!c.state.seen[key]||known(c,key)
function adjusted(f){
  const p=pattern(f.road)
  if(f.ice!=null){
    const i=f.ice
    p.seq[2*i]=p.seq[2*i+1]=3
    p.joints=p.joints.map((_,i)=>p.seq[i*2+1]===p.seq[i*2+2])
    p.light=p.joints.filter(Boolean).length
    p.closed=p.seq.length>=4&&p.seq[0]===p.seq.at(-1)
  }
  return p
}
function map(c,add,p){
  const f=c.f,group='Lay the next road'
  if(pieces(f)>0){
    const keys=Object.keys(roads).filter(k=>available(c,k)&&!f.road.some(t=>t.k===k))
    const fit=k=>ends(roads[k]).includes(p.seq.at(-1))
    keys.sort((a,b)=>Number(fit(b))-Number(fit(a)))
    const i=Math.min(f.page,Math.max(0,Math.ceil(keys.length/8)-1))
    for(const key of keys.slice(i*8,i*8+8)){
      const pair=ends(roads[key])
      const r=pair[0]!==p.seq.at(-1)&&pair[1]===p.seq.at(-1)
      const label=roadName(c,key)
      add('lay'+key,label,{group,hours:0,hint:glyph(r?[...pair].reverse():pair)+(p.seq.length?(fit(key)?' · joins':' · gap'):'')+(known(c,key)?' · witness':'')+(f.paid[key]===c.day?' · paid today':'')},()=>{
        f.road.push({k:key,r})
        f.page=0
        c.log('Sail unrolls '+label+' in the grass. '+(p.seq.length&&fit(key)?'The ends pull together.':'Two little lamps come on.'))
      })
    }
    if(keys.length>8)add('more','Next roads · '+(i+1)+'/'+Math.ceil(keys.length/8),{group,hours:0},()=>{
      f.page=(i+1)%Math.ceil(keys.length/8)
    })
  }
  if(!f.road.length)return
  const edit='Adjust the route'
  const last=f.road.at(-1)
  add('flip','Turn the last road round',{group:edit,hint:roadName(c,last.k),hours:0},()=>{
    last.r=!last.r
    c.log('You pick up the little section of road and turn it round. The mice underneath have to scramble for cover.')
  })
  if(f.road.length>1&&f.people[1]===1)add('reverse','Reverse the entire route',{hours:0,group:edit},()=>{
    f.road.reverse().forEach(t=>t.r=!t.r)
    if(f.ice!=null)f.ice=f.road.length-1-f.ice
    c.log('The old men take a running leap with one end of the road in each hand.')
  })
  if(f.people[5]===2)add('freeze','Freeze both ends of the last road',{group:edit,hours:0,hint:'Only one road may be frozen.'},()=>{
    f.ice=f.road.length-1
    c.log('The fair pitches its tents in a straight hard frost.')
  })
  add('undo','Lift the last road',{group:edit,hours:0},()=>{
    const t=f.road.pop()
    if(f.ice>=f.road.length)f.ice=null
    f.page=0;c.log(roadName(c,t.k)+' rolls up neatly in the palm of your hand.')
  })
  if(f.road.length>1)add('clear','Clear the route',{group:edit,hours:0},()=>{
    f.road=[];f.ice=null;f.page=0;c.log('You fold the ways away in Sail’s collar.')
  })
}
function journey(c,add,p){
  const f=c.f
  if(!f.road.length)return
  const last=f.road.at(-1).k
  const gaps=Math.max(0,countKnot(f,p))
  const ink=f.end==='child'?0:Math.max(0,gaps-(c.rank('lore')>=4?1:0))
  const witnesses=new Set(f.road.filter(t=>known(c,t.k)).map(t=>t.k))
  const earnings=dividends(c,p,witnesses)
  const hours=Math.max(1,1+gaps*2+f.road.length-p.light-(c.rank('heart')>=4?1:0)-Math.floor(c.trait('speed')/2))
  const group='Walk the route'
  const pay=earnings.summary?'Collect '+earnings.summary+'.':p.closed?'No tolls left today.':'Match first and last lamps for a toll.'
  const hint='Finish at '+roadName(c,last)+'. '+witnesses.size+' witnesses. '+pay+' Each stop pays once a day. Visitors remain aboard.'
  add('ride','Travel to '+roadName(c,last),{group,hint,cost:ink?{ink}:{},hours},()=>{
    const seen=[]
    for(const {k} of f.road){
      const row=roads[k]
      if(!f.scent.includes(k)){
        f.scent.push(k);seen.push(row[1])
        c.xp('wild')
      }
      if(known(c,k)&&!f.visited.includes(k)){
        f.visited.push(k);seen.push(witnessStory(c,k));c.xp('heart',2)
      }
    }
    if(!p.joints.includes(false)&&p.light>=2)c.mark('knot','A continuous road')
    earnings.collect()
    f.home=last;f.trips++
    if(f.scent.length>=12)c.mark('twelve','A country by its smells')
    if(f.scent.length===Object.keys(roads).length)c.mark('every','All the roads of the Orr')
    if(earnings.summary)seen.push('Sail brings you the gatekeeper’s bag. '+earnings.summary+'.')
    c.log(seen.join('\n\n')||(p.closed?'The gatekeeper shows you today’s notch in the tally stick. Sail knows the way through.':'On the far side of a little stile you find your return ticket. It is in your own handwriting.'))
    c.move(last)
  })
  if(p.light>=2&&!p.joints.includes(false)&&last!==f.home&&f.lines.length<4){
    add('anchor','Fix a private shortcut',{group,hours:2,hint:'From '+roadName(c,f.home)+' to '+roadName(c,last)+'. Keep up to four two-way crossings.',cost:{rope:1},
      disabled:shortcuts(f,f.home).has(last)?'These stops already share a shortcut.':''},()=>{
      f.lines.push({a:f.home,b:last})
      c.log('You tie the ends together with a reef knot. Now you can use the road even when the dog is sleeping.')
    })
  }
}
export function draw(c){
  const f=c.f,p=adjusted(f)
  const lines=['You can step off at '+roadName(c,f.home)+'. '+helped(f)+' of 7 parties settled. '+f.scent.length+' of '+Object.keys(roads).length+' scents collected.']
  if(f.offer!=null)return passengers[f.offer][0]+' stands at a fork in the road. There’s only time to take one turning.'
  if(f.guest!=null)lines.push('Passenger · '+passengers[f.guest][0]+'. '+passengers[f.guest][1]+(passengers[f.guest][3](p)?' Ready to carry.':''))
  if(f.road.length)lines.push(f.road.map(({k},i)=>(i>0?(p.joints[i-1]?'Joined · ':'Gap · '):'')+roadName(c,k)+' · '+glyph(p.seq.slice(2*i,2*i+2))).join('\n')+'\n'+p.light+' joins'+(p.closed?' · closed':'')+' · room for '+pieces(f)+' more.')
  else lines.push('Lay roads from places you’ve visited. Each has two lamps. Matching ends join automatically. The last road can be turned over. A loop has the same sign at the very start and end.')
  return lines.join('\n\n')
}
export function train(c,add){
  const f=c.f,p=adjusted(f)
  if(f.offer!=null)return caravan(c,add,p)
  const tab=(id,label,hint)=>add(id,label,{hours:0,group:'The carriage',hint},()=>{f.tab=id;f.page=0})
  if(f.tab==='road'){
    if(f.guest!=null)caravan(c,add,p)
    else if(helped(f)<7)tab('folk','Choose a passenger','Look for the lost people of the Reversal.')
    map(c,add,p)
    stretchers(c,add,p)
    journey(c,add,p)
  }else if(f.tab==='folk'){
    caravan(c,add,p);tab('road','Arrange a road')
  }else{
    if(f.tab==='line')for(const [i,l] of f.lines.entries()){
      const label=roadName(c,l.a)+' ↔ '+roadName(c,l.b)
      add('cut'+i,'Untie '+label,{hours:0},()=>{
        f.lines.splice(i,1);c.give('rope');c.log('A mile or two of wilderness return to the map. You coil your rope.')
      })
    }
    if(f.tab==='help')add('read','Read the keeper’s book',{hours:0},()=>c.log('Making roads\n\nVisit a public stop in person first, or let a friend there vouch for you. Try the Fox → Green → Hartwood. Each neighbouring pair shares a lamp. You can carry a passenger as soon as their rules are met. Travel is a separate choice. It collects memories, crosses gaps for one ink each and puts you at the last stop.\n\nClosed routes pay coin. Three connected roads let you tie a permanent shortcut. Lore 4 waives one ink, Heart 4 shaves off an hour, Speed saves another hour for every two points.'))
    tab('road','Back to the route')
  }
  if(f.tab==='road'){
    if(f.lines.length)tab('line','Untie a shortcut','Recover the rope and free a space.')
    tab('help','Road keeper’s notes')
  }
  add('out','Step off at '+roadName(c,f.home),{hours:0,group:'Travel'},()=>{
    c.move(f.home); c.log('The great black dog jumps the ditch ahead of you.')
  })
}
