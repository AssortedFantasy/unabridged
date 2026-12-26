// An optional circuit of live cloth counters. The garment is identified
// by number rather than just type, so a substituted copy can't stand in.
import {towns,roofOffer,roofFashion} from './market.mjs'
import {worn,book,brief} from './book.mjs'
import {takeoff,manoeuvres,advance,symbol} from './flight.mjs'
import {equip} from './airframe.mjs'

const origins=['market','quay','pass','free','sun','high','glass']
const works=c=>worn(c).filter(r=>r.hand&&r.number!=null)
const garment=(c,n)=>works(c).find(r=>r.number===n)
export function modelNotice(c,path){
  if(path.id!=='tour'||garment(c,path.number))return ''
  return 'The advertised '+(book[path.k]?.name||'garment')+' #'+path.number+' is missing. Put that copy back on before landing or no fashion will be set.\n\n'
}
const partners=t=>towns[t][5].split(' ')
function eligible(c,list){
  if(!list.length)return origins
  const t=list.at(-1),next=partners(t)
  if(c.done('cloth:returnwind')){
    for(const key of Object.keys(towns))if(partners(key).includes(t)&&!next.includes(key))next.push(key)
  }
  return next.filter(t=>!list.includes(t))
}
const sign=b=>b.target+(b.margin?'±'+b.margin:'')
function bill(c,r,t) {
  const b=roofOffer(c,r,t)
  return towns[t][0]+' · '+b.weather+' '+[...b.sky].map(symbol).join('')+' · height '+sign(b)+' · appeal '+b.appeal
}
export const showInit=()=>({bills:{pick:0,route:[],fans:[],last:[],full:0}})
export function plans(c){
  const b=c.f.bills,r=garment(c,b.pick)
  const text=[
    'Air fair · '+b.fans.length+' roofs reached · '+b.full+' complete circuits',
    'Model a hand-cut piece you’re wearing. Fly two to five connected cloth markets. At each fourth post, fly through the star to win one contact and set a local fashion. Grade plus local points of 4 or 7 widens the target by one or two. Each counter takes one showing per day.'
  ]
  if(r){
    text.push(brief(r))
    text.push(b.route.map((t,i)=>'Post '+(i*4+4)+' · '+c.place(t).name+' · '+bill(c,r,t)).join('\n')||'Choose the first roof.')
    if(b.route.length>1)text.push('Land in '+2*b.route.length+' moves for a 48-hour fashion. Slower flights set it for 24 hours.')
  }else text.push(works(c).length?'Choose a piece to model.':'Equip a hand-cut garment in Character first.')
  return text.join('\n\n')
}
function itinerary(c,r,list) {
  const course={id:'tour',name:'Air fair',tip:'',sky:'',gaps:{},rings:{},margin:{},speed:3,k:r.k,number:r.number,stops:[...list]}
  let x=0
  const signs=[]
  for(const t of list){
    const b=roofOffer(c,r,t)
    x+=4;course.sky+=b.sky;course.rings[x]=b.target;course.margin[x]=b.margin
    signs.push(x+' '+c.place(t).name)
  }
  course.tip=book[r.k].name+' #'+r.number+' · '+signs.join(' / ')+'. Land in '+2*list.length+' moves for the longer fashion.'
  return course
}
export function showChoices(c,add) {
  const b=c.f.bills,k=c.f.fly,r=garment(c,b.pick),z={hours:0}
  add('endbill','Close the air fair book',{...z,hint:'Keep the route.'},()=>{
    k.menu='';c.log('Kit puts a strip of yellow cloth between the pages.')
  })
  if(!r){
    for(const piece of works(c))add('model'+piece.number,'Model '+book[piece.k].name+' #'+piece.number,{...z,hint:brief(piece)},()=>{
      b.pick=piece.number;c.log('The pupils climb up on the ridgepole to see how the piece looks from far away.')
    })
    return
  }
  if(b.route.length>=2){
    const blocked=b.route.find(t=>roofOffer(c,r,t).stop)
    add('tour','Fly the circuit',{hint:'Keep wearing this exact piece on landing. Hit each roof to advertise there.',disabled:blocked?c.place(blocked).name+' · '+roofOffer(c,r,blocked).stop:''},()=>{
      const wing=equip(c),path=itinerary(c,r,b.route)
      k.air={path,wing,track:[takeoff(path,wing.lines)],history:[]};k.menu=''
      c.log('The porters take bets on which way the hem will blow.')
    })
  }
  add('unbill','Change the garment',{...z,hint:'Keep the route and check the fit again.'},()=>{
    b.pick=0;c.log('Kit leaves the little pins in the map.')
  })
  if(b.route.length)add('unplot','Remove the last roof',z,()=>{
    b.route.pop();c.log('You bring the tail of the line back one turn.')
  })
  if(b.route.length<5)for(const t of eligible(c,b.route)){
    const offer=roofOffer(c,r,t)
    add('plot'+t,'Add '+c.place(t).name,{...z,hint:bill(c,r,t),group:'Packet routes',disabled:offer.stop},()=>{
      b.route.push(t);c.log(towns[t][6])
    })
  }
}
export function announce(c,p,a){
  const s=a.path,b=c.f.bills,r=garment(c,s.number),fast=p.turns<=s.stops.length*2
  if(!r){c.log('The advertised piece was missing at the finish. The clerks put away their sample books. No fashion set.');return}
  const fans=[]
  for(let i=0;i<s.stops.length;i++){
    const t=s.stops[i]
    if(!p.rings.includes((i+1)*4)||!roofFashion(c,r,t,fast))continue
    fans.push(t)
    if(!b.fans.includes(t))b.fans.push(t)
  }
  b.last=fans
  if(fans.length){
    c.xp('heart',1)
    c.log('On the line · '+fans.map(t=>c.place(t).name).join(', ')+'. '+(fast?48:24)+' hours of fashion for '+book[r.k].style+' and the pattern of '+book[r.k].name+'. One contact per roof.')
  }else c.log('No orders this time. From the ground your figure is a small dark fleck in an enormous sky.')
  if(fans.length===s.stops.length){
    b.full++
    if(fans.length===5&&c.mark('returnwind','Showed one piece over five rooftops in a single flight')){
      c.give('clothStreamer')
      c.log('By the time you land, a ribbon in your colours has found its way back up the packet route. Kit marks the reverse journeys on the map. You can now follow packet routes in either direction at the air fair.')
    }
  }
  if(b.fans.length>=12&&c.mark('highfair','Set a fashion over twelve markets from the air')){
    c.give('clothAviator');c.log('The twelve merchants have clubbed together to make you a suit. Each sends a different measurement. By the clever use of gussets it very nearly fits.')
  }
}

// Kit plans only when asked. All edges move forward. For the same post,
// height, speed and remaining line, retain most stars then fewest moves.
export function lesson(a){
  const course=a.path,choices=manoeuvres(a.wing.extra)
  const q=Array.from({length:course.sky.length+1},()=>new Map())
  const better=(p,b)=>!b||p.rings.length>b.rings.length||p.rings.length===b.rings.length&&p.turns<b.turns
  let best
  const first=a.track.at(-1)
  q[first.x].set('',{p:first,steps:[]})
  for(const group of q)for(const {p,steps} of group.values())for(const move of choices){
    const {next:n,end}=advance(p,course,move)
    if(!n)continue
    const key=[n.v,n.y,n.lines].join('-')
    if(!better(n,q[n.x].get(key)?.p))continue
    const here={p:n,steps:steps.concat(move[1])}
    if(!end)q[n.x].set(key,here)
    else if(better(n,best?.p))best=here
  }
  return best?'From here · '+best.p.rings.length+' stars in '+best.p.turns+' moves total. '+best.steps.join(' → ')+'.':'No safe landing ahead. Wind back a move.'
}
