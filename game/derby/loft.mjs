import {lofts,bells,card,gifts,read} from './flight.mjs'
import {bird} from './racing.mjs'

const names=['Soap','Coalie','Puff','Necklace','Ask Again','Mint','Trooper','Yellowlegs','Vice','Burr','Flypaper','Quarry','Salt','Turnip','Jackpot','Endpaper','Buttermilk','Speck','Maypole','Lentil']
const gates=['','','','Win the Opera.','Win the Opera.','Win the Blue Market.','Win the Blue Market.','Win Under the Clocks.','Win Under the Clocks.','Find Onion’s other home.']
const crossed=f=>[true,true,true,f.wins[1],f.wins[1],f.wins[2],f.wins[2],f.wins[3],f.wins[3],f.opened]
export const homeBirds=f=>lofts.slice(0,3).map((b,i)=>({...b,song:f.ours[i]})).concat(f.coop)
export const loftInit=()=>({hatched:0,pair:-1,keep:-1,pupil:false})
const rows=['01','02','03','12','13','23']
function hatch(f,index){
  const dam=bird(f),sire=lofts[f.pair],inherit=rows[index]
  const calls=Array.from(dam.song,(n,i)=>inherit.includes(i)?n:'')
  const others=Array.from(sire.song).filter(n=>!calls.includes(n))
  const name=names.find((_,i)=>i>=f.hatched%names.length&&!f.coop.some(b=>b.name===names[i]))||names.find(n=>!f.coop.some(b=>b.name===n))
  return {name,song:calls.map(n=>n||others.shift()).join(''),gift:f.pupil?dam.gift:sire.gift,
    line:(dam.line||0)+Number(Boolean(dam.wins)),generation:(dam.generation||0)+1,wins:0,
    desc:'From '+dam.name+' out of '+sire.name+'. '+(f.pupil?'Watched the home bird.':'Learned the ways of the visiting bird.')}
}
const next=f=>f.keep<0?'':hatch(f,f.keep)
export function loftScene(f){
  const b=bird(f), chick=next(f)
  return [b.name+' · '+card(b)+'. '+b.desc+(b.generation?' Generation '+b.generation+', '+b.wins+' wins. '+b.line+' winning ancestors.':''),
    'Calls always read iron / copper / silver / gold.',
    f.pair<0?'Choose your racer here. Cross a home bird with a visitor to make a new song. One bread per nest.'+(f.oven==='school kitchen'?' School uses oats first, then eggs.':'')+'':
      'Visitor '+lofts[f.pair].name+' · '+card(lofts[f.pair])+'. '+lofts[f.pair].desc+
      '\nKeep two calls from '+b.name+'. The other two moves come in the visitor’s order. The bird that teaches the chick passes on its gift.',
    chick?'Fledgling '+chick.name+' · '+card(chick)+'. '+(f.coop.length===3?'Give a grown bird to the school to make room.':''):''].filter(Boolean).join('\n\n')
}
export function loft(c,add){
  const f=c.f,b=bird(f)
  if(f.race)return
  if(f.pair<0){
    homeBirds(f).forEach((a,i)=>{
      if(i!==f.pick)add('basket'+i,'Basket '+a.name,{group:'Racers',hours:0,hint:card(a)},()=>{
        f.pick=i;c.log(a.name+' pecks twice at the wicker. '+a.desc)
      })
    })
    lofts.forEach((a,i)=>{
      if(b.name===a.name)return
      if(i===10&&!c.done('ranch:roof'))return
      add('pair'+i,'Pair with '+a.name,{hours:0,group:i<3?'Home pairs':'Guest pairs',disabled:i===10||crossed(f)[i]||c.done('derby:inside')?'':gates[i],hint:card(a)},()=>{
        f.pair=i;f.keep=-1;f.pupil=false;c.log(a.desc)
      })
    })
    if(!c.has('bread'))add('pan','Shell peas for bread',{group:'Kitchen'},()=>{
      c.give('bread');c.log('The school cook strokes the green stain on her thumb. “That one’s twenty years old.”')
    })
    return
  }
  rows.forEach((a,i)=>{
    const chick=hatch(f,i)
    add('keep'+i,'Keep '+bells[a[0]]+' and '+bells[a[1]],{group:'Home calls',hours:0,hint:read(chick.song)},()=>{
      f.keep=i;c.log(chick.name+' · '+card(chick)+'.')
    })
  })
  const teacher=f.pupil?lofts[f.pair]:b
  add('teach','Let '+teacher.name+' teach',{hours:0,group:'Nest',hint:'Change the gift to '+gifts[teacher.gift].join(' ')+'.'},()=>{
    f.pupil=!f.pupil;c.log(teacher.name+' claims both the egg and the saucer it sits in.')
  })
  if(next(f)){
    const chick=next(f)
    const options=f.coop.length<3?[f.coop.length]:[0,1,2]
    for(const slot of options){
      const old=f.coop[slot]
      const school=f.oven==='school kitchen', feed=school&&c.state.bag.ranchOats?'ranchOats':school&&c.state.bag.ranchEgg?'ranchEgg':'bread'
      add('rear'+slot,'Raise '+chick.name+(old?' in place of '+old.name:''),{group:'Nest',hours:school?1:6,cost:{[feed]:1},
        hint:(old?old.name+' goes to the school permanently. ':'')+'Basket the young bird.'},()=>{
        f.coop[slot]=chick;f.hatched++;f.pick=slot+3;f.pair=-1;f.keep=-1
        c.log((old?'A girl with pockets full of biscuit takes '+old.name+' down the fire escape. ':'')+'The heat off the ovens makes for a swift hatching. '+chick.name+' has a green neck already by the time the bread cools.')
        if(f.hatched===1)c.xp('wild',2)
      })
    }
  }
  add('unpair','Separate the pair',{hours:0,group:'Nest'},()=>{
    f.pair=-1;f.keep=-1;c.log('The visitor peels away over the sea of roofs.')
  })
}


