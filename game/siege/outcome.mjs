// The result is a receipt. The estate module applies it to the affected
// house once, using only the property and resident IDs that were present.
import {sites} from '../deeds/base.mjs'
import {label,timer,activeJob,zero,inner,alive,noise,say,step,teeth} from './site.mjs'
import {beat} from './hunt.mjs'
import {weatherStep} from './air.mjs'
import {go} from './turn.mjs'
import {grade,endPractice} from './drills.mjs'

const scars={
  hand:['Two fingers stiffen. You can no longer bring them round the hilt.',{blade:-1,craft:-1}],
  smoke:['You cough every morning now. The taste comes back on stairs.',{wild:-1,speed:-1}],
  burn:['Your sleeve has to be cut wide to get over the scar.',{craft:-1,focus:-1}],
  leg:['You learn a shorter stride. The right boot wears through first.',{wild:-1,speed:-1}]
}
export function bonuses(c) {
  return scars[c.f.result?.scar]?.[1]
}
const adultStories=[
  'One of the boys comes for the planes. He leaves the sharpening stone.',
  'A cap floats against the ferry chain until the next boat puts out.',
  'The stool stands out in the rain. After two days somebody takes it in.',
  'They stop the press for half a shift.',
  'The mare stands all morning with her head over the lower door.',
  'The children wait in their seats. A woman from the yard comes in to tell them.',
  'The brothers come with a cart before it is quite light.',
  'The boots are there under the bed. The buckles are undone.',
  'Somebody goes round the hives. They have to be told.',
  'Sheets flap on the line. A man goes on counting them.',
  'The men from the company take the case away.',
  'A parcel of glass. One corner broken.',
  'It takes a long time to get the keys back.',
  'A man comes with a list of her tools.',
  'The stairs are swept to the landing.',
  'A pot still warm. A pinch of salt under a saucer.',
  'A stack of exercise books to give back.',
  'The bag is open on the step. A bottle rolls out.',
  'The market keeps a pitch empty for a day.',
  'They come to take him away in his own cart.'
]
function injury(g) {
  if(g.life>0) return ''
  if(g.choked) return 'smoke'
  if(g.scorched) return 'burn'
  return g.carriedOnce || !inner(g.at)?'leg':'hand'
}
export function impact(g) {
  return {
    home:g.home,elapsed:g.turn,dead:g.folk.filter(p=>p.dead).map(p=>p.id),
    folk:g.folk.map(({id,name,hp,dead,out})=>({id,name,hp,dead,out})),
    damage:g.map.slice(0,9).map(m=>m?.damage||0),spent:g.used,
    saved:g.saved,stopped:g.stopped,escaped:g.fled,scar:injury(g),blows:g.wounds,
    broken:g.doors.filter(e=>e.busted).length
  }
}
const describe=p=>p.dead?'dead':p.out?'out':p.hp?'alive':'carried out by the watch'
export function report(r) {
  const broken=r.damage.flatMap((n,i)=>n?[label(i)+(n>=3?' burnt through':' damaged')]:[])
  return sites[r.home][0]+' · '+timer(r.elapsed)+'\n'+r.folk.map(p=>p.name+' — '+describe(p)).join('\n')+
    '\n'+(broken.join(' · ')||'The walls stand.')+
    (r.scar?'\n'+scars[r.scar][0]+' Permanent: '+Object.keys(scars[r.scar][1]).map(k=>k+' −1').join(', ')+'.':'')
}
function finish(c,g) {
  const f=c.f,r=impact(g)
  if(g.drill)return grade(c,g,r)
  f.result=r;f.game=null
  c.mark('night','The night the pack came')
  if(r.dead.length) c.mark('gone','Lost someone in the house')
  else c.mark('alive','Every person lived through the night')
  if(r.scar) c.mark('scar','Still carry the wound')
  if(r.saved===r.folk.length) c.mark('outside','Got the whole household to shelter')
  if(r.stopped===g.pack.length) c.mark('pack','Left none of the pack moving')
  if(!r.broken&&!r.dead.length&&!r.blows) c.mark('closed','Kept the doors intact')
  if(!r.dead.length&&r.folk.length>=4) c.mark('full','Brought a crowded house through')
  c.log(g.fled?'You watch from the slit in the gate until the lamps come.':
    r.scar?'Someone lifts the door off you. It takes more than one try.':
    g.stopped===g.pack.length?'The last one stops kicking. You stand there with your arm still raised.':
    'Boots on the stones. Two lamps. A man shouting at the top of his voice. The things run.')
  for(const p of r.folk) if(p.dead) c.log(p.name+'. '+(adultStories[p.id]||'The neighbours come to identify the body.'))
  if(r.scar) c.log(scars[r.scar][0]+' Permanent: '+Object.keys(scars[r.scar][1]).map(k=>k+' −1').join(', ')+'.')
  if(r.damage.some(Boolean)) c.log('There will be repairs. Check the plan before you take rent.')
  // Wounds are assessed against the life available when the incident began.
  // A scar is lasting. The ordinary health cost is recoverable.
  if(g.wounds) c.hurt(Math.max(0,Math.min(c.hp-1,2*g.wounds)))
  if(c.at==='siegeNight') c.move('deedsYard')
}
export function advance(c,act,keepHidden=false) {
  const g=c.f.game
  if(g.drill)c.f.undo=JSON.parse(JSON.stringify(g))
  if(!keepHidden) {g.hidden=false;g.spotted=0}
  g.events=[]
  act()
  if(g.drill&&g.fled)g.drill.leftAt=g.turn+1
  go(g)
  beat(g,weatherStep)
  while(g.escaped&&!g.done) beat(g,weatherStep)
  g.last=g.events.slice()
  if(g.last.length) c.log(g.last.join(' '))
  if(g.done) finish(c,g)
}
function abandon(c) {
  if(c.f.game.drill){
    endPractice(c)
    c.log('The rehearsal ends. Nobody in the house is hurt.')
    return
  }
  advance(c,()=>{
    const g=c.f.game
    g.escaped=true;g.fled=true;g.carried=null
    say(g,'You lose track of the house.')
  })
}
// Timed outside actions must finish before the estate reads the result
// in after(), regardless of the order the two modules were loaded.
export function tick(c) {
  if(c.f.game) abandon(c)
}
export function after(c,a,old) {
  if(c.f.game && old.at==='siegeNight' && c.at!=='siegeNight') abandon(c)
}
export function modify(c) {
  if(!activeJob(c)) return
  return a=>{
    if(a.hours>0&&!a.id.startsWith('siege:')) a.hint=(c.f.game?.drill?'This ends your rehearsal. ':'You abandon the defence. Everyone inside faces the rest of the attack alone. ')+a.hint
  }
}
