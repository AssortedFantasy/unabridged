// Three populations vote by direction relative to the district they inhabit.
// One sleeping reserve per species. Forecast and crossing use the same ration table.
import {landing} from './harbours.mjs'
import {animals,quarters,district,rooms,born,hush,landsOf} from './calf.mjs'
const ways=['here','next','previous']
const toName=(c,i)=>c.place(landing(c.f,i).at).name
const leadership=f=>f.calf.decree?20:2+Number(f.end==='toll')+Number(f.calf.guest==='bird')+Number(f.calf.tales.vine==='platform')
const occupied=(b,k)=>b.herds.includes(k)
const capacity=b=>b.tales.high==='cache'?6:4
const districtLine=(c,i)=>{
  const f=c.f,b=f.calf,k=b.herds[i],a=animals[k],to=(i+a.way)%3
  return quarters[i]+' · '+a.name+' ×'+b.sizes[k]+' vote for '+toName(c,to)+'. '+b.stores[i]+' stored.'
}
export function council(c){
  const f=c.f,b=f.calf,port=c.place(b.port).name
  return b.name+' · crossing '+(b.round+1)+' · at '+port+' · '+b.marks.length+'/6 harbour seals.'+
    (b.guest?' '+helpers[b.guest].name+' aboard.':'')+
    '\n\n'+quarters.map((_,i)=>districtLine(c,i)).join('\n')+
    '\n\nEach head has one vote. You bring '+leadership(f)+' votes and break ties. Preview the result before you set out. Spare grass grows a family. A shortage costs one head, never the last. At most four in a family.'
}
export function roomScene(c,i){
  const f=c.f,b=f.calf,a=animals[b.herds[i]]
  return district(f,i).room+' · '+districtLine(c,i)+'\n\n'+a.name+' always vote for the '+['local','next','previous'][a.way]+' harbour in the circle Withers → Throat → Brow → Withers. A fed family gives '+a.n+' '+c.item(a.item).name.toLowerCase()+'. '+(district(f,i).kin===b.herds[i]?'Native here. One extra grass.':'')+
    '\n\nSwap families to change the vote. Those in reserve sleep safely. To invite others, get a firm hold on a hunt in the moving hills and turn your teeth aside.'
}
export function forecast(f,paw){
  const b=f.calf
  const votes=[0,0,0]
  b.herds.forEach((k,i)=>{votes[(animals[k].way+i)%3]+=b.sizes[k]})
  if(b.tales.sky==='union'){
    const sizes=b.herds.map(k=>b.sizes[k]),i=sizes.indexOf(Math.min(...sizes))
    votes[(animals[b.herds[i]].way+i)%3]++
  }
  votes[paw]+=leadership(f)
  const biggest=Math.max(...votes)
  const win=votes[paw]===biggest?paw:votes.indexOf(biggest)
  const rows=b.herds.map((k,i)=>{
    const n=b.sizes[k],a=animals[k]
    const grass=([3,1,2][(i+3-win)%3])+Number(district(f,i).kin===k)+Number(b.guest==='pike')+
      Number(f.end==='law'&&i===1)+Number(b.tales.under==='spring'&&i===1)+Number(k==='fish'&&f.kin[0].bond>=2)
    const extra=Number(i===0&&b.tales.high==='shelf')+Number(i===2&&b.tales.sky==='roost')
    const use=Math.min(b.stores[i],Math.max(0,n-grass-extra))
    const net=grass+extra+use-n
    const next=Math.max(1,Math.min(4,n+Math.sign(net)))
    return {k,n,grass:grass+extra,use,next,fed:net>=0,item:a.item,qty:a.n+Number(f.end==='cross'&&net>0)+Number(k==='sow'&&b.tales.red==='pit')}
  })
  return {win,votes,rows}
}
function summary(c,r){
  return r.votes.join(' / ')+' votes → '+toName(c,r.win)+'. '+r.rows.map(({k,n,grass,use,fed,next,item,qty})=>
    animals[k].name+' '+n+' → '+next+' ('+grass+' grass'+(use?' + '+use+' stored':'')+(fed?', '+qty+' '+c.item(item).name.toLowerCase():', hungry')+')').join('. ')+'.'
}
function cross(c,r){
  const f=c.f,b=f.calf,site=landing(f,r.win),gifts=[]
  b.round++;b.port=site.at;b.paw=r.win;b.shore=false
  r.rows.forEach(({k,next,use,fed,item,qty},i)=>{
    b.stores[i]-=use;b.sizes[k]=next
    if(fed){c.give(item,qty);gifts.push(animals[k].line)}
  })
  if(b.port==='vine'&&b.tales.vine==='flock')b.stores[1]=Math.min(capacity(b),b.stores[1]+1)
  if(b.port==='still'&&b.tales.still==='house'){f.echo++;gifts.push('A memory of the marquis settles in your throat.')}
  if(b.tales.red==='forge'&&b.port==='red'){c.give('iron');gifts.push('The furnace hands stow an iron bar under the hide.')}
  c.xp('wild');c.log(b.name+' gets up. The first time the horizon goes down is the worst. The second time you are ready for it.\n\n'+summary(c,r)+'\n\n'+gifts.join(' '))
  if(!b.marks.includes(b.port))c.log('Climb down at '+c.place(b.port).name+' and visit the landing party for a harbour seal.')
}
export function chamber(c,add,i){
  const b=c.f.calf,k=b.herds[i]
  add('heart','Back to the heartbeat',{group:'Travel',hours:0},()=>{c.move(hush);c.log('You lean against the ribs for a moment to get your balance.')})
  for(const id of Object.keys(b.sizes))if(k!==id){
    const other=b.herds.indexOf(id),to=(animals[id].way+i)%3
    add('settle'+id,'Bring in '+animals[id].name.toLowerCase()+' ×'+b.sizes[id],{group:'Change neighbours',hours:0,hint:(other===-1?'Send '+animals[k].name.toLowerCase()+' to the reserve.':'Swap with '+quarters[other]+'.')+' New vote for '+toName(c,to)+'.'},()=>{
      if(other>=0)b.herds[other]=k
      b.herds[i]=id;c.log('A little shoving and sniffing. '+districtLine(c,i))
    })
  }
  if(b.stores[i]<capacity(b))for(const key of ['packMeat','bread','fish','herb']){
    if(key!=='packMeat'&&!c.has(key))continue
    const food=Math.min(capacity(b)-b.stores[i],key==='herb'?1:2)
    add('put'+key,'Store '+c.item(key).name.toLowerCase(),{group:'Lay in food',cost:{[key]:1},hours:0,hint:'Bank '+food+' rations here. They cover a shortfall, never growth.'},()=>{
      b.stores[i]+=food;c.log('Under a cold stone. '+b.stores[i]+' rations in the '+quarters[i].toLowerCase()+'.')
    })
  }
  if(b.sizes[k]>1)add('scatter','Release one animal · '+animals[k].name,{group:'Tending',hint:'Reduce this vote by one. Add a trail and a mark to '+district(c.f,i).name+' if there is room.'},()=>{
    const h=c.f.hills[b.map[i]]
    b.sizes[k]--;h.mark=Math.min(3,h.mark+1)
    h.stock=Math.min(c.f.end==='empty'&&b.map[i]===2?1:3,h.stock+1)
    if(c.f.hills.filter(h=>h.mark>0).length>=3)c.mark('claim','Signed three hills in wolf script')
    c.log('One shape slips away, taking your scent with it. '+district(c.f,i).name+' has '+h.stock+' trails and '+h.mark+' marks.')
  })
}
const helpers={
  hare:{name:'Hinge hare',role:'Each crossing takes one hour instead of four.'},
  bird:{name:'Undertaker’s pie',role:'Repeat one of your votes.'},
  pike:{name:'Well pike',role:'Irrigate every district for one more grass.'}
}
export function walking(c,add){
  const f=c.f,b=f.calf
  for(let i=0;i<3;i++){
    const r=forecast(f,i)
    add('vote'+i,'Vote for '+toName(c,i),{group:'Crossing',hours:b.guest==='hare'?1:4,hint:summary(c,r)},()=>cross(c,r))
    add('room'+i,'Visit the '+quarters[i].toLowerCase(),{group:'On the calf',hours:0,hint:district(f,i).room+'. Move families or lay in food.'},()=>{
      c.move(rooms[i]);c.log(districtLine(c,i))
    })
  }
  if(b.port!=='fell')add('land','Climb down at '+c.place(b.port).name,{group:'Travel',hours:0,hint:'The calf stays here until your next crossing.'},()=>{
    c.move(b.port);c.log('You slide down several hundred feet of warm grass. Your last two steps are upright.')
  })
  for(const [id,v]of Object.entries(helpers))if(c.done('familiars:'+id)&&b.guest!==id){
    add('sail'+id,'Invite the '+v.name.toLowerCase(),{group:'A place for a spell',hint:v.role+' Replaces the guest until changed.',hours:0},()=>{
      b.guest=id;c.log(v.name+' aboard. '+v.role)
    })
  }
  if(b.guest)add('beach','Let the spell go ashore',{hours:0,group:'A place for a spell'},()=>{b.guest='';c.log('Four feet, two feet or no feet. The country can feel the difference.')})
}
export function invite(c,add,finish,contact){
  const f=c.f,b=f.calf,k=f.track.id,a=animals[k]
  if(!born(f)||!a||(b.sizes[k]||0)>=4||f.track.gap>1||f.track.exile)return
  const {miss,hurt}=contact(f)
  add('invite','Turn your teeth aside',{group:'A country of your own',hint:'Send one of the '+a.name.toLowerCase()+' to '+b.name+'. Use this trail without a kill, loot or feud.'+(hurt?' Lose '+hurt+' health before guard.':''),disabled:miss>2?'Get a firmer hold.':''},()=>{
    b.sizes[k]=(b.sizes[k]||0)+1
    finish(c,'live')
    c.log(a.name+' ×'+b.sizes[k]+(occupied(b,k)?' on the calf.':' now in reserve. Visit any district to bring them in.'))
    if(hurt)c.hurt(hurt)
    c.mark('guide','Put a hunt across the border alive')
  })
}
export function ferry(c,add){
  const b=c.f.calf
  add('board','Climb aboard '+b.name,{hours:0,group:'Travel',hint:'Reach the calf’s council or step into the rib den.'},()=>{
    c.move(hush);b.shore=false;c.log('A long slow incline and then the familiar double beat.')
  })
}
// Charter converts grown emigrants into extra trails on their old hills.
// Never reintroduce hunted sheep where settlement no longer permits it.
export function trailFromCalf(c,add,begin){
  const f=c.f,b=f.calf
  if(!b||b.marks.length<3)return
  const i=b.map.indexOf(f.i)
  if(i===-1)return
  const id=b.herds[i],h=f.hills[f.i]
  if(h.returned===f.turn||b.sizes[id]<2||id==='ram'&&f.end&&f.end!=='toll')return
  add('migrant','Trail a migrant from '+b.name,{group:'Spoor',hint:'Take one from '+animals[id].name.toLowerCase()+'. Free extra trail, once here each season. Lose the member even if you break off.'},()=>{
    h.returned=f.turn;b.sizes[id]--;begin(c,id);f.track.exile=true
    c.log('This animal has walked twice as far as any on the fell. The light of another country is still in its eyes.')
  })
}
