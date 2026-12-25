// Only this file defines kit, facilities and party arithmetic. Company members
// are keyed by their short names. Unassigned gear lives on the peg rail.
export const hall='guildHouse', field='guildReach'
export const skills=['steel','trail','tools','tongue']
export const study=['blade','wild','craft','heart']
export const traits=v=>v.map((s,i)=>skills[i]+' '+s).join(' · ')
export const list=a=>a.join(', ')||'none'
export const pause=(c,page,extra={})=>Object.assign(c.f,{page},extra)
export const link=(c,add,id,label,page,hint='',group='Guild',extra={})=>
  add(id,label,{hint,group,hours:0},()=>pause(c,page,extra))
export const has=(c,k)=>Boolean(c.state.bag[k])
export const famous=(c,...keys)=>keys.some(k=>c.done(k))
export const goods=b=>Object.entries(b).map(([k,v])=>v+' '+k).join(', ')
export const grant=(c,b)=>{for(const [k,v] of Object.entries(b))c.give(k,v)}

export const rooms={
  yard:['Shield yard',{wood:2},'Drill steel or trail past 3. By the school, any drill gives two steps.'],
  school:['Night school',{cloth:1,ink:1},'Drill tools or tongue past 3. By the yard, any drill gives two steps.'],
  beds:['Feather ward',{herb:2,cloth:1},'Halve recovery on return. By the still, treat everyone together for free.'],
  still:['Stillroom',{herb:1,oil:1},'Distil three doses of field medicine. By the pantry, they cost one herb instead of two.'],
  forge:['Locksmith',{ore:2,wood:1},'Make advanced kit. By the still, salvage a bar of iron from any successful job.'],
  birds:['Pigeon loft',{wood:1,bread:2},'Send new orders from anywhere. By the lamps, each party gets one free reroll of a miss.'],
  lamps:['Signal lamps',{oil:2},'Subtract one hour per leg. By the press, all parties gain 1 trail.'],
  press:['Chart press',{ink:1,wood:1},'See all dice before dispatch. By the stage, chart a shortcut in every deep ruin.'],
  stage:['Little theatre',{cloth:2},'Put on a benefit. By the pantry, host a feast to bring the entire household closer.'],
  pantry:['Smokehouse',{salt:2,fish:1},'Successful parties bring back bread. By the forge, pack double provisions at the same price.'],
  chapel:['Way chapel',{gem:1},'Grants each ruin party one reprieve. By the ward, the first wound on each contract is spared.'],
  stables:['Mule court',{rope:1,wood:2},'Send a fourth adventurer on a job. By the loft, run three parties at once instead of two.'],
}
export const sites=['North','Library corner','East','Brewery corner','South','Garden corner','West','Street corner']
export const built=(c,id)=>c.f.ring.includes(id)
export const near=(c,id,b)=>{
  const i=c.f.ring.indexOf(id)
  return i>=0 && [c.f.ring[(i+7)%8],c.f.ring[(i+1)%8]].includes(b)
}
export const roomsHere=c=>c.f.ring.filter(Boolean).length
// A single piece can carry both a bonus and a field use.
export const gear={
  pike:['Forked pike',{knife:1,wood:1},[2,0,0,0],'Its long haft keeps a charging boar well out of your lap.'],
  boots:['Felt boots',{cloth:1,salt:1},[0,2,0,0],'Fresh wool cut to the shape of the sole, even around the corns.'],
  brace:['Brace and bit',{ore:1,rope:1},[0,0,2,0],'A bit for every material up to and including solid prejudice.'],
  seal:['Court seals',{ink:1,cloth:1},[0,0,0,2],'A dozen countries, each stamp engraved with the heraldic device for public works.'],
  cross:['Drum crossbow',{iron:2,rope:1},[3,1,0,0],'Can sound the charge and shoot over a wall in the same motion.'],
  beetle:['Brass beetle',{iron:1,oil:2},[0,2,2,0],'Send it under a door on its belly. It can pull a grown man through a snowdrift.'],
  fist:['Ambassador’s glove',{iron:1,gem:1},[2,0,0,2],'Left hand for sincerity, right for force.'],
  quill:['Witness pen',{gem:1,ink:1},[0,0,1,3],'It asks the witness to sign, in a voice rich with long acquaintance.'],
  banner:['Pennant of the Old House',{},[2,2,2,2],'Bears the embroidered portrait of a single open door.'],
}
export const advanced=['cross','beetle','fist','quill']
export const bonus=(c,id,i)=>{
  const h=c.f.people[id],m=c.f.manuals[id]
  return h.v[i]+(h.kit?gear[h.kit][2][i]:0)+(m?.index===i?Math.ceil(m.tier/2):0)
}
export const squad=(c,ids)=>skills.map((_,i)=>ids.reduce((a,k)=>a+bonus(c,k,i),0))
export const named=c=>Object.keys(c.f.people)
export const busy=(c,id)=>c.f.jobs.find(j=>j.ids.includes(id))
export const status=(c,id)=>{
  const f=c.f, h=f.people[id], j=busy(c,id)
  if(f.watch?.crew.includes(id))return 'on relief duty'
  if(f.leave[id]>c.hour)return 'on leave for '+(f.leave[id]-c.hour)+'h'
  if(j)return j.result?'awaiting debrief':'on assignment'
  if(f.run?.ids.includes(id))return 'in the ruins'
  if(h.until>c.hour)return 'hurt for '+(h.until-c.hour)+'h'
  if(f.walk.includes(id))return 'travelling with you'
  if(f.picks.includes(id))return 'mustered'
  return ''
}
export const free=c=>named(c).filter(id=>!status(c,id))
export const bond=(c,id,n=1)=>{
  const h=c.f.people[id], was=h.bond
  h.bond=Math.min(6,h.bond+n)
  if(was<2&&h.bond>=2)c.log(id+' trusts you with a private errand. Check their entry in the roll.')
}
export const bedrest=(c,id,n)=>{
  const h=c.f.people[id]
  h.until=Math.max(c.hour,h.until)+Math.ceil(n/(built(c,'beds')?2:1))
}
export const jobLimit=c=>near(c,'birds','stables')?3:2
export const partyLimit=c=>built(c,'stables')?4:3
export const ready=(c,id)=>!status(c,id)||c.f.walk.includes(id)
export const known=(c,id)=>Boolean(c.f.people[id])
