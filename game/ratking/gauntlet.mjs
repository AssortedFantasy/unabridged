// A scare is simultaneous. Preview, live play and the solver in our local replays
// use the same pure step. A visitor's n is unique within that delegation.
import {stepShadow} from './understudy.mjs'
export const names = ['Chop','Slit','Grout','Widow','Moth','Kite']
export const jobs = ['cook','counterfeiter','mason','undertaker','actor','captain']
export const roles = {
  tin:'Tin hat stops one scare, including a mark. A hat can stop an expulsion.',
  cut:'Catcher cuts one pull if still first after a room.',
  hand:'Pickpocket takes back one silver each room they finish last.',
  balm:'Nurse adds 1 nerve to every companion after room three.',
  nail:'Once, hold at 1 nerve instead of fleeing.',
  drum:'Drummer gives everyone left 2 nerve on fleeing.',
  glass:'Glass bones. Everyone left loses 1 nerve on fleeing. Ignores hats.',
  hare:'Hare runs to the opposite end after each room, from any place.',
  shade:'A ghost is immune while unmarked. A mark lasts for one hit.',
  iron:'Breastplate subtracts 1 from each scare, after marks.',
}
export const visitor = ([n,h,p,k=''])=>({n,h,p,k,m:false})
export const line = q => q.length ? q.map(v=>v.n+' '+v.h+(v.m?'*':'')).join(' › ') : 'All fled'
export const details = q => q.map(v=>v.n+' '+v.h+(v.m?'*':'')+' ('+v.p+' silver)'+(v.k?' · '+roles[v.k]:'')).join('\n')
export const moves = [
  ['Bite first for 3','Clip last for 2 and take their purse','Seat first at supper, safe through the rest'],
  ['Mark both ends (+2 next scare)','Scare richest for 2 and mint 1 silver','Strip hats and mark everyone'],
  ['Drop a stone on second for 4','Scare all behind first for 2','All marked lose 3 before marks'],
  ['Scare last for 1 + number fled','Weep for first, take their purse, add 2 nerve','Lay everyone at 1 nerve to rest'],
  ['Howl for 1 at everyone','Scare first for 2, push them to last','Scare everyone with empty pockets for 3'],
  ['Scare weakest for 3','Strip hats, reverse line and mark new first','Scare all carrying silver for 3'],
]
const most = (q,score)=>q.reduce((a,b)=>score(b)>score(a)?b:a)
function shift(r,v) {
  r.q.splice(r.q.indexOf(v),1)
  r.q.push(v)
}
function purge(r) {
  // A drum and broken glass on the same beat cancel *before* the next check.
  while(r.q.some(v=>v.h<=0)){
    for(const v of r.q) if(v.h<=0 && v.k==='nail'){v.k='';v.h=1}
    const fled = r.q.filter(v=>v.h<=0)
    r.q = r.q.filter(v=>v.h>0)
    const echo = fled.reduce((n,v)=>n+(v.k==='glass'?-1:v.k==='drum'?2:0),0)
    for(const v of fled) {
      r.fled.push(v.n)
      r.cash+=v.p
    }
    for(const v of r.q)v.h+=echo
  }
}
export function play(r,move) {
  r={...r,seat:r.seat.slice(),links:r.links.slice(),q:r.q.map(v=>({...v})),fled:[...r.fled],acts:[...r.acts],merits:[...r.merits]}
  const {q,seat}=r, i=r.acts.length, rat=seat[i], first=q[0], last=q.at(-1)
  const richest=most(q,v=>v.p), weak=most(q,v=>-v.h)
  let hits=0, marked=0
  const scare=(v,n)=>{
    if(!v || v.n===r.safe || (v.k==='shade'&&!v.m))return
    if(v.m){n+=2;v.m=false;marked++}
    if(v.k==='tin'){v.k='';return}
    if(v.k==='iron')n--
    if(n>0){hits++;v.h-=n}
  }
  const purse=v=>{r.cash+=v.p;v.p=0}
  const hats=()=>q.forEach(v=>{if(v.k==='tin')v.k=''})
  const combo=(r.links[i]||r.free&&i>0) && move!==-1
  const start=r.fled.length, before=r.cash
  if(move!==-1)switch(rat*3+move){
    case 0: scare(first,3); break
    case 1: purse(last); scare(last,2); break
    case 2: r.guest=first.n; q.shift(); break
    case 3: first.m=last.m=true; break
    case 4: scare(richest,2);r.cash++;break
    case 5: hats(); q.forEach(v=>v.m=true); break
    case 6: scare(q[1],4);break
    case 7: q.slice(1).forEach(v=>scare(v,2));break
    case 8: q.filter(v=>v.m).forEach(v=>scare(v,3));break
    case 9: scare(last,1+start);break
    case 10: purse(first);first.h+=2;break
    case 11: q.filter(v=>v.h===1).forEach(v=>scare(v,2));break
    case 12: q.forEach(v=>scare(v,1));break
    case 13: scare(first,2); shift(r,first);break
    case 14: q.filter(v=>!v.p).forEach(v=>scare(v,3));break
    case 15: scare(weak,3);break
    case 16: hats();q.reverse(); q[0].m=true;break
    case 17: q.filter(v=>v.p).forEach(v=>scare(v,3));break
  }
  const leaving=q.slice()
  purge(r)
  for(const v of leaving)if(!r.q.includes(v)){
    if(v.k==='drum'&&r.song===0)r.pulls=Math.min(5,r.pulls+1)
    if(v.k==='glass'&&r.song===2)r.cash+=3
  }
  if(combo && start!==r.fled.length) r.pulls=Math.min(5,r.pulls+1)
  // Personal ambitions survive a brawl but not abandoning an audience.
  const did = [
    ()=>before<r.cash && r.q.some(v=>v.n===last.n&&v.p===0)&&move===1,
    ()=>marked>0 && move===1,
    ()=>hits>=2,
    ()=>start>=2 && r.fled.length>start && move===0,
    ()=>r.fled.length>=start+2,
    ()=>move===1&&q.length>1&&last.k===''&&last.m,
  ]
  if(move!==-1 && did[rat]()) r.merits[rat]=true
  r.safe=''
  r.acts.push(move)
  if(i+1<seat.length && r.q.length){
    const hare=r.q.find(v=>v.k==='hare')
    if(hare){
      if(r.q[0]===hare)shift(r,hare)
      else r.q.unshift(...r.q.splice(r.q.indexOf(hare),1))
    }
    if(r.q[0].k==='cut'&&r.pulls)r.pulls--
    const thief=r.q.at(-1)
    if(thief.k==='hand'&&r.cash){r.cash--;thief.p++}
    if(i===2&&r.q.some(v=>v.k==='balm'))for(const v of r.q)if(v.k!=='balm')v.h++
  }
  stepShadow(r,r.fled.length-start)
  return r
}
export const over = r=> !r.q.length || r.acts.length===r.seat.length
export const survivors = r=>[...r.q.map(v=>v.n),...r.guest?[r.guest]:[]]
export const preview = r=>{
  const rest=survivors(r)
  return (over(r) ? !rest.length?'Royal breath':rest.length>1?'Brawl':'Wish for '+rest[0] : line(r.q)+(r.guest?' + '+r.guest+' safe':''))+
    ' · '+r.cash+' silver · '+r.pulls+' pulls'
}
export const lines = [
  ['Chop cracks two beef knuckles on a table.','The blunt end of the cleaver slips into a belt.','“There’s always room for one.”'],
  ['A royal brand blooms under the skin.','Slit drops a hot penny down a collar.','The arrest warrants go up in a cloud of flour paste.'],
  ['One stone, chosen with exquisite care.','The flagstones kick up like the legs of a beetle.','Crossbows find their targets by the smell of the ink.'],
  ['The procession passes. One coffin more than you expected.','Widow winds a lock of hair around an empty money belt.','Tiny mutes meet the stragglers. Each carries a handful of freshly dug earth.'],
  ['Whole generations of cats sing in the flues.','A hand made of hands rises through the floor.','“Two pennies a ticket, sir. No way round it, sir.”'],
  ['Kite points. The long pikes go down.','The militia blocks the way behind. Where is the front now?','A magnet like a city gate descends.'],
]


