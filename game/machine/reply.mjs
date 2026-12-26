import {contacts,letter} from './paper.mjs'

// Flight 8 follows the three ordinary postal jobs (7). The postmark travels
// with the turn history. The two delivery addresses only count on touchdown.
export const reply={
  title:'A year in hand',need:[16,5,4],hull:1,sky:['+25','-25','+3','+2','-14','+24','+36'],
  brief:'Brin has a year of paid leave folded inside her first pay packet. Pass it from C to B to A to E, one handoff per wind. Land with E touching D for the ward or F for the two Brins.'
}
const stamps='CBAE'
const addresses={
  D:['ward','Give the whole ward a day off','Twin cups on both sides (LL).',
    'One day for each of three hundred and sixty-five nurses. Brin chalks up the rota on the boiler. The first nurse to take her leave goes straight into hospital as a visitor. She has brought a pear.\n\nSoon there are pear trees right along the beach. The nurses save you the two halves of the first fruit, hollowed out and lined with tin.'],
  F:['ferry','Send the two Brins away together','Twin sail above, twin eye below (TA).',
    'The ferry takes them to a town on the other side of the year. They send postcards. Here we are on the promenade. Here we are getting out of a great deal of rain. Here we are having our first falling out.\n\nOn the last card the two women sit with their backs to the camera. A gull has just stolen a chip. Sew the card into a sail and the gull will go on eating forever.']
}
function touches(sheet,a,b){
  return contacts(sheet).some(pair=>pair.some(x=>letter(x)===a)&&pair.some(x=>letter(x)===b))
}
export function handoff(s,q,state,last){
  const i=s.stamp||0,from=stamps[i],to=stamps[i+1]
  state.stamp=i+Number(!!to&&touches(q.next,from,to))
  if(!last)return state.stamp>i?'Pass '+from+' → '+to+'.':'Stays at '+from+'.'
  state.doors=from==='E'?Object.keys(addresses).filter(d=>touches(q.next,from,d)):[]
  return state.doors.length?'Deliver to '+state.doors.join(' or ')+'.':'Misses both doors.'
}
export function slip(s){
  const i=s.stamp||0
  if(s.doors)return s.doors.length?'Address reached. Check the flight totals.':'No delivery. Reach E before the final wind and land with E touching D or F.'
  return 'Leave slip at '+stamps[i]+'. '+(i===3?'Finish with E touching D (ward, LL) or F (two Brins, TA).':
    'Bring '+[...stamps.slice(i)].join(' → ')+' together in order. One adjacent pair per wind, even on torn panels. Reach E before the last wind.')
}
export function deliver(c,add,s,controls){
  for(const d of s.doors){
    const [part,label,hint,story]=addresses[d]
    add('leave'+d,label,{...controls,hint:'Permanent. New panel. '+hint},()=>{
      c.f.trip=null;c.f.leave=part
      c.mark(part,label);c.xp('heart',3)
      c.log(story+'\n\nIn the rigging basket now. '+hint)
    })
  }
}
