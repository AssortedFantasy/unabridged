// Each character in a position string is the window occupied by one parcel.
// Wheels permute windows. A run stores position, elapsed pulls, first splash,
// and at most eight undo points. Unlimited fresh attempts before release.
import {features,stats} from './loom.mjs'
export const windows=['Pike','Wash','Dye','Slip','May','Loft']
const rings=[
  ['left','Left clockwise','0143'],
  ['leftBack','Left back','3410'],
  ['right','Right clockwise','1254'],
  ['rightBack','Right back','4521'],
  ['swap','Exchange Wash and May','14'],
  ['black','Turn the long skirt','0253']
]
export function tools(c){
  const n=c.f.net,w=stats(n.cloth)
  const fly=c.done('bonfire:awake')
  const drive=c.f.launched||c.has('griefBrake')||c.state.bag.bonfireCradle
  return {extra:2*Number(w.strong)+Number(c.f.layout==='window'),cover:w.cover||c.wears('griefSleeve'),
    cross:w.cross,black:fly,drive:!!drive}
}
export const pulls=t=>rings.filter((_,i)=>i<4||i===4&&t.cross||i===5&&t.black)
export function rotate(p,ring){
  return [...p].map(k=>{
    const i=ring.indexOf(k)
    return i<0?k:ring[(i+1)%ring.length]
  }).join('')
}
export function send(p,wheel,tide,pull){
  const q=rotate(p,wheel)
  return tide&&pull%2===0?rotate(q,'14'):q
}
const wet=(r,t,pc)=>!t.cover&&r.dye&&pc[0]==='2'
const shift=(i,p)=>windows[p[i]]
function plan(p,route,t,now,tide,safe){
  const opts=pulls(t),queue=[[p,now,[]]],seen=new Set([p+':'+(now%2)])
  for(let i=0;i<queue.length;i++){
    const [q,k,a]=queue[i]
    if(q===route.to)return a
    for(const [id,,ring] of opts){
      const next=send(q,ring,tide,k+1)
      if(safe&&wet(route,t,next))continue
      const key=next+':'+(k+1)%2
      if(!seen.has(key)){
        seen.add(key)
        queue.push([next,k+1,[...a,id]])
      }
    }
  }
  return null
}
export function advice(r,t,pos=r.from,k=0,tide=r.tide,wetAlready=false){
  const plain=plan(pos,r,t,k,tide,false)
  if(!r.dye||t.cover||wetAlready)return plain
  return plan(pos,r,t,k,tide,true)||plain
}
export function cargo(r,p){
  return r.goods.map((name,i)=>name+' · '+shift(i,p)+(p[i]===r.to[i]?' ✓':' → '+shift(i,r.to))).join('\n')
}
const limits=(t,r)=>t.extra+r.par
const wind=(r,a)=>r.tide&&!a.braked
const format=p=>[...p].map(i=>windows[i]).join(' · ')
export function pulleyScene(c,r){
  const n=c.f.net,a=n.run,t=tools(c)
  return r.title+' · '+a.pulls+' of '+limits(t,r)+' pulls for full pay\nPike — Wash — Dye\nSlip — May — Loft\n\n'+cargo(r,a.pos)+'\n\n'+
    (a.pos===r.to?'All in place. Lower them together.':
      'Left wheel turns Pike, Wash, May, Slip. Right turns Wash, Dye, Loft, May. Back reverses a wheel. Lower everything together. You can go over the allowance.')+
    (r.dye&&!t.cover?'\n'+(a.splash?'The dye has splashed.':r.goods[0]+' must avoid Dye for full pay.'):'')+
    (wind(r,a)?'\nA gust exchanges Wash and May after every even pull.'+(a.pulls%2?' Gust on this pull.':'')+(r.alwaysWind?' Too strong for a check line.':''):'')+
    '\nRig · '+features(n.cloth)+(t.black?', long skirt':'')+(c.f.layout==='window'?', yard window gives one extra pull':'')+'.'
}
export function start(c,k,r){
  const n=c.f.net
  n.page='';n.run={key:k,pos:r.from,pulls:0,splash:false,braked:false,undo:[]}
  c.log(r.open+'\n\n'+cargo(r,r.from))
}
function reset(a,r){
  a.pos=r.from;a.pulls=0;a.splash=false;a.undo=[];a.call=''
}
export function pulleys(c,add,r,finish){
  const n=c.f.net,a=n.run,t=tools(c),z={hours:0}
  if(a.pos===r.to){
    const prize=a.pulls<=limits(t,r)&&!a.splash
    add('lower','Lower all the baskets',{hours:1,hint:(prize?'Full pay. ':'Reduced pay. ')+r.pay+' pennies'+(prize?' + 2 bonus.':'.')+' Decide the next part.'},()=>{
      const best=n.best[a.key]
      if(!best||a.pulls<best)n.best[a.key]=a.pulls
      const pay=r.pay+(prize?2:0)
      c.log('A quick dip at all six windows. The line comes back weightless. '+pay+' pennies for '+(c.f.finished?'your pocket.':'the house.'))
      n.run=null
      finish(c,a.key,r,pay)
    })
  }else for(const [id,label,ring] of pulls(t)){
    const next=send(a.pos,ring,wind(r,a),a.pulls+1)
    const splash=wet(r,t,next)
    const here=[...next].filter((k,i)=>k===r.to[i]).length
    add('pull'+id,(a.call===id?'Mara · ':'')+label,{hours:0,group:'Pull a wheel',hint:'In parcel order · '+format(next)+'. '+here+' in place.'+(splash?' Dye splash!':'')},()=>{
      a.undo.push([a.pos,a.splash])
      if(a.undo.length>8)a.undo.shift()
      a.pulls++; a.call='';a.pos=next
      if(splash)a.splash=true
      c.log((wind(r,a)&&a.pulls%2===0?'A gust takes the middle pair. ':'')+(splash?'A red spot blooms on the wrapping. ':'')+
        (here===next.length?'All hands out for the catch.':here+' of '+next.length+' in place.'))
    })
  }
  if(a.pos!==r.to)add('mapNet','Ask Mara for a pull',{hours:0,hint:'She looks for the shortest clean route first, then any route.'},()=>{
    const path=advice(r,t,a.pos,a.pulls,wind(r,a),a.splash)
    a.call=path?.[0]||''
    c.log(path?.length?'Mara turns a little model made of pins and cork. “'+path.length+' more from here. Start with this one.”':'Mara flicks a loop off her wrist. “Try from the start. We might need a different cloth.”')
  })
  if(a.undo.length)add('undoNet','Take back one pull',z,()=>{
    const [p,s]=a.undo.pop()
    a.pulls--;a.pos=p;a.splash=s;a.call=''
    c.log('The chalk is still fresh. You wipe off the last mark before anyone can put a hand out.')
  })
  if(a.pulls)add('resetNet','Wind back to the start',z,()=>{
    reset(a,r);c.log('Every basket goes home. A wet cloth takes care of the dye.')
  })
  if(t.drive&&r.tide&&!a.pulls&&!r.alwaysWind)add('brakeNet',a.braked?'Let the gusts through':'Set a check line',{hours:0,hint:'Switch the wind exchange on or off for this run.'},()=>{
    a.braked=!a.braked;a.call=''
    c.log(a.braked?'You set a heavy stone on the rope at the middle windows. The wind can do what it likes.':'You kick the stone free.')
  })
  add('cancelNet','Take the baskets down',{hours:0,hint:'Abandon this attempt. Keep the job.'},()=>{
    n.run=null;c.log('You coil the slack neatly into the patch of light beside the window.')
  })
}


