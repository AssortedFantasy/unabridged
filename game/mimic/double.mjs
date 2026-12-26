import {positions,goods,rooms} from './cargo.mjs'
// Buttons is the runaway adopted at treasure:buttons. After Pomfret, Marna
// can do the same work without the museum. Both understand its knock language.
const gap=(i,j)=>Math.abs(Math.ceil(i/3)-Math.ceil(j/3))+Math.abs((i-1)%3-(j-1)%3)
const name=b=>b.name
export function helper(c){
  return {name:c.done('treasure:buttons')?'Buttons':'Marna',mode:'pup',pos:7,pocket:[],safe:[],size:c.done('treasure:voyage0')?2:1,
    swap:c.done('treasure:guild'),fake:c.done('treasure:school')}
}
function where(b,j){
  if(b.mode==='hide')return b.pos
  const dir=b.mode==='pup'?1:-1
  let dest=b.pos
  for(const i of positions)if(gap(i,b.pos)===1&&dir*gap(i,j)<dir*gap(dest,j))dest=i
  return dest
}
export function forecast(r,j,inspector){
  const b=r.friend
  if(!b)return ''
  const d=where(b,j)
  return ' · '+name(b)+' → '+d+(d===inspector&&b.mode!=='hide'?' (inspected)':'')
}
export function accompany(r,j,inspector){
  const b=r.friend
  if(!b)return ''
  b.pos=where(b,j)
  if(b.mode!=='hide'&&b.pos===inspector){
    r.seen++
    if(b.fake){
      b.fake=false
      return ' '+name(b)+' hands over a paper copy instead.'
    }
    const lost=b.pocket.length
    for(const p of b.pocket)r.stock[p.i]=p.good
    b.pocket=[]
    return ' '+name(b)+' gets searched.'+(lost?' The parcels go back to their rooms.':'')
  }
  if(b.pos===7&&b.pocket.length){
    b.safe.push(...b.pocket.map(p=>p.good))
    b.pocket=[]
    return ' '+name(b)+' drops the goods in the boat.'
  }
  return ''
}
export function second(c,r){
  const b=r.friend
  if(!b)return ''
  return '\n'+name(b)+' · '+b.pos+' '+rooms[b.pos]+' · '+b.mode+' · pocket '+b.pocket.length+'/'+b.size+
    (b.pocket.length?' '+b.pocket.map(p=>goods[p.good]).join(', '):'')+
    ' · in boat '+(b.safe.map(k=>goods[k]).join(', ')||'nothing')+'.'
}
export function enlist(c,add,r){
  const f=c.f,b=r.friend
  const act=(id,name,hint,fn)=>add(id,name,{hours:0,hint,group:'Double act'},fn)
  if(!b){
    if(!r.turn&&(c.done('treasure:buttons')||f.home)){
      const crew=helper(c)
      act('double','Take '+name(crew)+' along','A second thief. Pocket parcels, lead them back to 7. A search spoils an unseen run.',()=>{
        r.friend=crew
        c.log(name(crew)+' drops through the skylight. “Pup walks a room closer to wherever you finish, Hare a room further away. Lowest number wins a tie. Hide to keep still and dodge a search. I can pocket a parcel for free. Meet me to pass me something you swallowed. Walk me to 7 before landing or leave it behind.”')
      })
    }
    return
  }
  const i=b.pos
  for(const [id,label,explain] of [
    ['pup','Come closer','One step closer to your destination.'],
    ['hare','Run away','One step farther from your destination.'],
    ['hide','Hide in place','Stay and avoid inspection.']
  ])if(b.mode!==id)act(id,name(b)+' · '+label,explain+' Applies to all further knocks until changed.',()=>{
    b.mode=id;c.log(name(b)+' takes the cue. '+explain)
  })
  if(r.stock[i]&&b.pocket.length<b.size)act('pocket','Pocket the '+goods[r.stock[i]]+' in '+i,'Separate pocket. Return to 7 before landing, avoid inspection.',()=>{
    b.pocket.push({i,good:r.stock[i]})
    c.log(name(b)+' makes off with the '+goods[r.stock[i]]+'.')
    delete r.stock[i]
  })
  // A parcel keeps its room ticket even when it changes hands elsewhere.
  const good=r.bag.at(-1)
  if(i===r.pos&&i!==7&&b.pocket.length<b.size&&r.from?.[good]){
    act('pass','Pass the '+goods[good]+' to '+name(b),'Free one space inside you. Your partner must get it back to 7.',()=>{
      b.pocket.push({i:r.from[good],good:r.bag.pop()})
      c.log('You cough once into '+name(b)+'’s pocket. “Very good,” whispers a voice from inside. “Now do it without the noise.”')
    })
  }
  if(b.swap&&i!==r.pos)act('swap','Trade places with '+name(b),'Porters’ guild. Once. No knock or search.',()=>{
    b.swap=false;b.pos=r.pos;r.pos=i
    if(b.pos===7){b.safe.push(...b.pocket.map(p=>p.good));b.pocket=[]}
    c.log('The night porters pull the strap and you are on the other end of it.')
  })
}
export function unload(c,r){
  const b=r.friend
  if(!b)return
  if(b.pocket.length)c.log(name(b)+' abandons the unshipped parcels.')
  if(b.safe.length){
    c.log(name(b)+' has stowed '+b.safe.map(k=>goods[k]).join(', ')+'.')
    r.bag.push(...b.safe)
    if(!c.done('mimic:debut')){
      c.mark('debut','Brought in a cargo with a second pair of feet')
      c.log('“We’ve got a good act,” says '+name(b)+'. “Ever tried playing the House of Small Things?” Inga’s night desk in Cloth Market takes bookings.')
    }
  }
}
