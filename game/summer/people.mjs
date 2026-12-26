import {country,name,here,nearby,home} from './country.mjs'

// Town specialists are drawn from the places the player actually saved.
// A crew's contacts and its refugees persist even if you leave the watch.
const aid={
 pilot:['The bell pilot','One extra signal on flights 1, 4, 7, 10 and 13.',c=>c.f.lives>=2||c.done('atlas:finish'),'Evacuate two districts that burn or finish the King’s Survey.','There is a very old woman who runs from bell to bell over the roofs of Houndfell. She can remember all the paths the fires used to take. She is as quick as ever.'],
 resin:['The resin boys','Beat down two shades by hand and lift nests without cloth.',c=>c.f.taken>=2||c.done('fire:master'),'Lift two nests or become a master of the Stoke fires.','The boys arrive carrying the calcined bones of a pine forest in brown bottles. They paint your hands with the sticky substance.'],
 river:['The tide miller','Signal a two-shade sluice at any water station.',c=>c.f.totalLost>=1||c.done('sail:charted')||c.done('key:house'),'Lose a district, survey the seven landings, or shelter the little armies at the keep.','The miller has made a model of every river on the continent out of the bent tines of old forks. He has been waiting for this.'],
 cart:['The long cart','Evacuate in an hour even without Heart 3. Travellers between fire years can carry two families.',c=>c.f.repaired>=1||c.done('key:wake'),'Restore one district or bring the little armies home to Brackenford.','The old company have tied four wagons together with handkerchiefs. Only the first has a driver.']
}
export function hire(c,add){
 const f=c.f
 for(const [i,[title,hint,test,need,text]] of Object.entries(aid)){
   if(!test(c)&&!f.team.includes(i))continue
   const on=f.team.includes(i)
   add('hire'+i,(on?'Stand down ':'Bring along ')+title,{group:'The night shift · '+f.team.length+'/2',hours:0,
    disabled:!on&&f.team.length>=2?'Stand down another crew first':'',hint},()=>{
     if(on)f.team=f.team.filter(k=>k!==i)
     else f.team.push(i)
     c.log(on?'They go off for a spell in the sun.':text)
   })
 }
 const future=Object.values(aid).filter(([, ,test])=>!test(c))
 if(future.length)add('askwork','Find more hands',{hours:0,group:'Night shift'},()=>c.log(future.map(([title,hint,,need])=>title+' · '+hint+' '+need).join('\n')))
}
export const landName={town:'stone village',wild:'fire garden',meadow:'summer meadow',camp:'new quarter'}
export const openWork=c=>c.f.on&&here(c)&&!c.f.run
export function district(c,k=here(c)){
 const f=c.f,land=f.land[k],ruin=f.ruins[k],p=country[k]
 if(!p)return ''
 if(ruin)return p.loss+' '+p.keeper+' is sleeping rough with the people from '+p.stake+'.'
 if(land==='town')return p.renew
 if(land==='meadow')return 'Where '+p.stake+' stood before the fire, new grass grows deep enough for a dog to disappear in it.'
 if(land==='camp')return 'A second village, entirely made of red and white tents. One of the bigger tents is on a stone foundation.'
 if(land==='wild')return 'This close to the fire garden you can hear the seeds exploding on the ends of the stalks.'
 return ''
}
function settle(c,k,type){
 const f=c.f
 f.land[k]=type;delete f.ruins[k]
 f.repaired++;c.xp(type==='town'?'craft':'wild',3)
 if(type==='town'){
  c.log(country[k].renew)
  c.mark('town','People of the new streets')
 }else{
  c.log('They come back at night with paper lanterns. They plant each light in a different hole. In the spring the garden will call to the birds for miles.')
  c.mark('wild','A light planted in the earth')
 }
}
export function benefit(c){
 if(!c.f.on)return
 const land=c.f.land[here(c)]
 if(!land)return
 if(land==='town')return a=>{
   if(a.hours>=2&&a.module!=='summer'&&(a.cost.wood||a.cost.iron||a.cost.ore))a.hours--
 }
 if(land==='camp')return a=>{
   if(a.id==='rest'&&a.hours>4)a.hours=4
 }
}
export function bonus(c){
 const f=c.f
 if(!f.on)return
 if(f.land[here(c)]==='wild')return {fire:2,wild:1}
 if(f.land[here(c)]==='meadow')return {heart:1}
}
export function relief(c,add){
 const f=c.f,k=here(c),group='After the run'
 if(!k||f.run||!f.on)return
 const p=country[k],ruin=f.ruins[k],land=f.land[k],pool=f.carried
 const spots=Object.keys(f.ruins)
 const canSettle=pool.length&&!ruin&&!land
 if(!ruin&&!land&&!canSettle)return
 if(f.menu!=='aid'+k){
  add('aid',ruin?'Visit the ruins with '+p.keeper:canSettle?'Find ground for the families':'Visit the '+landName[land],{group,hours:0,hint:ruin?p.loss:district(c,k)},()=>{
    f.menu='aid'+k
    c.log(district(c,k)||'The path beside the spring has not been used in years. The families wait on the road while you try it.')
  })
  return
 }
 const close=()=>{f.menu=''}
 add('leave','Back to the road',{hours:0,group},close)
 if(ruin||land==='meadow'){
   add('rebuild','Rebuild with a bucket staircase',{group,cost:{wood:2,ore:1},hours:5,hint:'Local work using timber, ore or iron runs an hour faster, down to one hour.'},()=>{settle(c,k,'town');close()})
   add('garden','Raise a garden of fire flowers',{group,cost:{herb:1,salt:1},hours:3,hint:'Gain Wild 1 and Fire 2 here. Attract more birds on future runs.'},()=>{settle(c,k,'wild');close()})
   if(ruin){
     const seats=f.team.includes('cart')?2:1
     add('eviction','Take the families on the road',{group,hours:2,disabled:pool.length>=seats||pool.includes(k)?'Find the last families a home first':'',hint:'Settle at a different station. Those left here gain a meadow.'},()=>{
       pool.push(k);delete f.ruins[k];f.land[k]='meadow';close()
       c.log('They take the doors off their hinges. '+p.keeper+' explains that a door can also be a table and a raft and, just once, a bed of the right size.')
     })
     if(!ruin.salvaged)add('salvage','Clear a path through the wreckage',{group,hours:3,hint:'Enough wood and ore to make a start here.'},()=>{
       ruin.salvaged=true;c.give('wood',2);c.give('ore')
       c.log(p.keeper+' lifts the other end of the beam. The two of you go through what is left of a wall.')
     })
   }
 }
 if(canSettle)for(const from of pool){
   const old=country[from]
   add('place'+from,'Stake out a new quarter for '+old.keeper,{group,hours:4,hint:'A four-hour rest at '+name(c,k)+'. You leave a lasting community here.'},()=>{
     f.carried=pool.filter(v=>v!==from);f.land[k]='camp';f.camps[k]=from;f.repaired++
     c.log('The whole street arrives in the same order in which it used to stand. '+old.keeper+' hangs a door on two poles. The first visitor knocks.')
     c.mark('quarter','A street that walked');c.xp('heart',4);close()
   })
 }
 if(land==='camp'){
   const old=country[f.camps[k]]
   add('news','Visit '+old.keeper+' in the red tent',{group,hours:1,hint:'News from '+name(c,f.camps[k])+'. Rest here in at most four hours.'},()=>{
     c.log('They call the settlement Little '+name(c,f.camps[k])+'. '+old.keeper+' says, “I know every house on this street by the sound the latch makes.”\n\n'+(district(c,f.camps[k])||old.renew))
     c.heal(3)
   })
 }
 if(land&&!ruin&&land!=='camp'){
   const loot={town:'iron',wild:'summerPin',meadow:'herb'}[land]
   add('reap','Collect the '+landName[land]+' share',{group,hours:1,
     disabled:f.harvest[k]===c.day?'Taken today':'',hint:'One '+c.item(loot).name+' each day. '+(land==='meadow'?'+1 Heart here.':land==='wild'?'+1 Wild and +2 Fire here.':'Quicker work with wood, ore or iron.')},()=>{
      f.harvest[k]=c.day;c.give(loot);c.log(p.keeper+' lifts a corner of a cloth. “We put a bit aside for you.”')
   })
 }
 if(spots.length>1&&c.has('summerPin'))for(const d of nearby(c,k).filter(d=>f.ruins[d])){
   add('lift'+d,'Fly supplies to '+country[d].keeper,{group,hours:2,cost:{summerPin:1,iron:1,wood:1},hint:'Rebuild nearby '+name(c,d)+' in stone.'},()=>settle(c,d,'town'))
 }
}
export function ledger(c){
 const f=c.f
 const rows=[]
 for(const k of Object.keys(f.ruins))rows.push(name(c,k)+' · '+country[k].keeper+' · '+country[k].stake+' lost in run '+f.ruins[k].year)
 for(const [k,v] of Object.entries(f.land))rows.push(name(c,k)+' · '+landName[v]+(v==='camp'?' from '+name(c,f.camps[k]):''))
 return rows.join('\n')||'All the districts have their old names. Nothing has burned.'
}
