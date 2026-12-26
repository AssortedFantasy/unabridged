// Nine enclosures in a square. A management round is an attended open day.
// Food planning, public access and breeding happen on those days only.
// The wardens maintain conditions at all other times.
import {animals,all,forms,clip,habitats,ideal,niche,size} from './life.mjs'
import {weather} from '../weather/climate.mjs'
const keeper=['Bram','Livet','Kett','Odo','Maia','Pell','Rowan','Anna','Mab']
const corners=['Northwest','North','Northeast','West','Centre','East','Southwest','South','Southeast']
const around=i=>[i-3,i-1,i+1,i+3].filter(j=>j>=0&&j<9&&(Math.floor(i/3)===Math.floor(j/3)||i%3===j%3))
const near=(f,i)=>around(i).filter(j=>f.pens[i].gate&&f.pens[j].gate)
const members=p=>p.stock.reduce((n,q)=>n+q.n,0)
const share=(f,i)=>[i,...near(f,i)]
const occupied=p=>p.stock.reduce((n,q)=>n+animals[q.id].size*q.n,0)
const limit=p=>p.loft?24:14
const rank=(c,k)=>Math.floor(c.rank(k))
const foodnames={rot:'litter',live:'live prey',carrion:'scraps',scraps:'table scraps',leaf:'leaves',pollen:'nectar',seed:'seeds'}
const types={brush:['Brush piles','Small animals can hide from larger ones.'],water:['Water garden','Adds 2 water and shelter from heat.'],stage:['Viewing gallery','More visitors. Nervous animals need screening.'],bank:['Nesting bank','Breeding pairs have an extra youngster if space permits.']}
const identity=q=>animals[q.id].name+' ×'+q.n+' · '+forms[q.form]+(q.named?' · '+q.named:'')
const home=(c,q)=>c.place(animals[q.id].home).name
const description=(p,i)=>corners[i]+' · '+(p.open?(p.stock.length?p.stock.map(identity).join(' / '):'empty'):'unbuilt')
const parkland=p=>({water:clip(p.water+(p.feature==='water'?2:0)),cover:p.cover,soil:6})
const current=(p,i)=>description(p,i)+' · '+occupied(p)+'/'+limit(p)+' space. Cover '+p.cover+', water '+parkland(p).water+' · '+(p.feature?types[p.feature][0]:'no furnishing')+' · gate '+(p.gate?'open':'shut')+'.'
const neighbours=(f,i)=>share(f,i).flatMap(j=>f.pens[j].stock)
export function gate(c){
  const f=c.f
  if(!f.parkOpen){
    f.parkOpen=true
    f.pens=Array.from({length:9},(_,i)=>({open:i===4,water:5,cover:5,stock:[],feature:'',gate:false}))
    f.pen=4
    c.log('You walk the square with Maia. She came up through the drovers’ yards with a length of string in her pocket and a very good ear for the sound of an animal fretting. “They worry about reasonable things. Where is the door? Where did the sun go? Start with the door.”')
  }
}
function welfare(c,i,q){
  const f=c.f,p=f.pens[i],a=animals[q.id],land=parkland(p),l=neighbours(f,i)
  const tended=f.ear?.rounds===i
  const others=l.filter(v=>v!==q)
  const hunted=others.find(v=>animals[v.id].prey.includes(a.i)),protectedNow=p.feature==='brush'||q.form===1
  const pair=l.some(v=>v.id===q.id&&v!==q)||q.n>1
  const stress=q.form===1&&p.feature==='stage'&&!f.screen&&!tended
  const company=q.form===2&&l.reduce((s,k)=>s+k.n,0)>=3
  const care=rank(c,'heart')+c.trait('speech')>=4||f.screen||tended
  const heat=weather(c,'woods').heat&&p.feature!=='water'&&land.cover<4&&q.form!==3
  const fed=f.rations||['seed','leaf','pollen','rot'].includes(a.food)&&land.cover>=3||f.pond&&a.food!=='live'
  const harm=!!hunted&&!protectedNow
  const homebred=f.land[a.home].rooted?.[a.i]
  const score=clip(niche(a,land)+Number(!!fed)+Number(!!care)+Number(company)+Number(!!homebred)-Number(!!heat)-Number(stress)-3*Number(harm)-2*Number(!fed),8)
  const reason=[!fed?'needs '+foodnames[a.food]:null,harm?'afraid of '+animals[hunted.id].name:null,heat?'too hot':null,stress?'wary of gallery':null,pair?'can pair':'no mate',homebred?'release notes +1':null].filter(Boolean)
  return {score,reason:reason.join(' / '),birth:score>=6&&pair&&fed,visits:Math.max(0,score-2)+2*Number(p.feature==='stage')+Number(q.form!==0)}
}
function compatible(p,q){
  const found=p.stock.find(o=>o.id===q.id)
  return occupied(p)+animals[q.id].size*q.n<=limit(p)&&(found||p.stock.length<3)
}
function insert(p,q){
  const found=p.stock.find(o=>o.id===q.id)
  if(found){
    found.n+=q.n
    if(q.named)found.named=q.named
    if(q.form&&found.form!==q.form)found.form=q.form
  }
  else p.stock.push({...q})
}
const overview=f=>f.pens.filter(p=>p.open).length+' enclosures · '+f.pens.reduce((s,p)=>s+members(p),0)+' animals · '+size(f.breeds)+' species bred · '+f.guests+' visitors.'
// Breeding claims the remaining space in keeper order. Compute from the
// same snapshot for the individual pens, gate forecast and actual births.
function nursery(c,p,i){
  const space=limit(p)-occupied(p)
  let left=space
  return p.stock.map(q=>{
    const w=welfare(c,i,q),unit=animals[q.id].size
    const room=n=>w.birth?Math.min(Math.floor(n/unit),p.feature==='bank'?2:1):0
    const n=room(left)
    left-=n*unit
    return {i,q,w,n,first:room(space)}
  })
}
function plan(c){
  const f=c.f,records=f.pens.flatMap((p,i)=>nursery(c,p,i))
  const visitors=records.reduce((sum,r)=>sum+r.w.visits,0)*(f.tickets?1:2)
  return {records,visitors,reward:f.tickets?Math.min(20,Math.floor(visitors/4)):0}
}
function forecast(c){
  const {records,visitors,reward}=plan(c)
  if(!records.length)return 'Settle a group before opening.'
  return ['Next opening · '+visitors+' guests · '+reward+' coin.',
    ...records.map(({i,q,w,n,first})=>corners[i]+' · '+animals[q.id].name+' · '+w.score+'/8 · '+
      (w.score<3?'closes early · '+w.reason:n?'+'+n+' young':first?'another group takes the space':w.birth?'no room':w.reason))
  ].join('\n')
}
export function parkScene(c){
  const f=c.f,i=f.pen,p=f.pens[i]
  const a=[overview(f)]
  if(f.carrier)a.push('Carrier · '+identity(f.carrier)+'. Needs '+animals[f.carrier.id].size*f.carrier.n+' space.')
  if(f.parkPage==='yards')a.push(f.pens.map(description).join('\n'))
  else if(f.parkPage==='open')a.push('Fed pairs need welfare 6+ and room to breed. '+(f.pond?'Feeder pond stocked. It feeds all except live hunters. ':'')+(f.rations?'Trays ready for every enclosure this opening.':'Trays feed every enclosure for one opening.'),'Visitors pay '+(f.tickets?'1 coin for every four guests, up to 20 coin.':'nothing on free days. Twice as many come.'),forecast(c),f.daybook?'Last opening · '+f.daybook:'No public days yet.')
  else if(f.parkPage==='loans')a.push('Borrow a studied species with a mark, release notes, a photograph of quality 5+ or a live capture at the Long Kennel. No wild animals are removed.')
  else if(p.open){
    a.push(current(p,i))
    for(const {q,w,n,first} of nursery(c,p,i)){
      const b=ideal(animals[q.id])
      a.push(identity(q)+'. Wants cover '+b.cover+', water '+b.water+'. Welfare '+w.score+'/8 · '+w.reason+'. '+
        (n?'Room for '+n+' young.':first?'Another pair has first use of the space.':w.birth?'No room for young. Release or move animals, or raise a tier.':''))
    }
    if(p.gate)a.push('Sharing ground with '+(near(f,i).map(j=>corners[j]).join(', ')||'no neighbours')+'. Open gates on both sides for contact.')
    if(f.parkPage==='design')a.push('A furnishing replaces the previous one. An open pair of gates joins adjacent pens for breeding, company and predator stress. Hedges still contain the animals.')
  }else a.push(corners[i]+' is still a tangle of bramble and rusty iron. A blackbird is nesting on the head of the old pump.')
  return a.join('\n\n')
}
function event(c){
  const f=c.f
  const report=[],{records,visitors,reward}=plan(c)
  let disquiet=0,born=0
  for(const {i,q,w,n} of records){
    const a=animals[q.id]
    if(w.score<3){
      report.push(keeper[i]+' closed '+corners[i]+' early. '+a.name+' · '+w.reason+'.')
      disquiet++
    }
    if(n){
      q.n+=n;born+=n
      const mate=neighbours(f,i).find(g=>g!==q&&g.id===q.id&&g.form!==q.form)
      if(mate&&c.rand(2))q.form=mate.form
      else if(c.rand(6)===0)q.form=1+c.rand(5)
      f.breeds[q.id]=(f.breeds[q.id]||0)+n
      report.push(a.name+' · '+n+' young, '+forms[q.form]+' line.')
    }
  }
  f.guests+=visitors
  if(reward)c.give('coin',reward)
  f.daybook=visitors+' guests. '+reward+' coin. '+born+' young. '+report.slice(0,6).join(' ')
  c.log(f.daybook)
  f.rations=false
  if(visitors)c.xp('heart',disquiet?1:2)
  if(born&&c.mark('park','Bred a wild species in the Hartwood park'))c.give('wildsTrace')
  if(size(f.breeds)>=8&&c.mark('keeper','Bred eight different kinds of animal')){c.give('wildsCape');c.log('Maia leaves her old keeper’s cape on your hook. The pockets have the names of several very small patients stitched on the inside.')}
  if(!disquiet&&visitors>=50)c.mark('gate','Welcomed fifty people in a day without disturbing the animals')
  if(!f.screen&&!f.tickets&&visitors>=12&&!disquiet){
    f.screen=true;c.log('A school in the next village sends over a hurdle of peeled white rods. The animals can see straight out. The children need to be quiet to see in. All enclosures gain the benefit of screening.')
  }
}
function loans(c,add){
  const f=c.f,options=all.filter(a=>f.book[a.id]?.study&&(f.book[a.id].tag||f.land[a.home].rooted?.[a.i]||c.done('hunt:cradle')||f.book[a.id].plate>=5))
  const start=(f.loans||0)*6
  if(start>0)add('previous','Previous register page',{hours:0,group:'Ranger loans'},()=>{f.loans--;c.log('A page of claw marks.')})
  if(options.length>start+6)add('next','Next register page',{hours:0,group:'Ranger loans'},()=>{f.loans++;c.log('A page of seat fees and rations.')})
  for(const a of options.slice(start,start+6)){
    add('loan'+a.id,'Borrow '+a.name,{group:'Ranger loans',disabled:f.carrier?'Empty the carrier first.':'',cost:{coin:3},hint:'Two animals. Space '+(a.size*2)+'.'},()=>{
      f.carrier={id:a.id,n:2,form:f.land[a.home].form[a.i]}
      f.parkPage=''
      c.log('A ranger’s cart comes through the double gates at dusk. '+a.name+' · a pair in good condition. The loan terms allow a release back into the wild.')
    })
  }
}
function design(c,add,p){
  for(const [id,key,n] of [['raise','cover',2],['trim','cover',-2],['pond','water',2],['ditch','water',-2]]){
    if(clip(p[key]+n)!==p[key])add(id,(n>0?'Increase ':'Reduce ')+key+' to '+clip(p[key]+n),{group:'Ground',hint:'Water garden adds 2 on top of base water.'},()=>{
      p[key]=clip(p[key]+n);c.log(n>0?'You carry earth in a basket across the little bridge. It gives beneath your feet.':'You dig the cut deep enough to see the old field under the park.')
    })
  }
  if(!p.loft)add('loft','Raise a second tier',{group:'Ground',cost:{wood:2,rope:1},hint:'24 space instead of 14.'},()=>{
    p.loft=true;c.log('You test the little walkway on all fours. Behind you Maia lets out a peal of laughter.')
  })
  for(const [k,[name,hint]] of Object.entries(types))if(p.feature!==k){
    add('build'+k,name,{group:'Furnishing',hint,cost:rank(c,'craft')>=3?{}:{wood:1}},()=>{
      p.feature=k;c.log('A new '+name.toLowerCase()+'. Maia rubs a handful of litter from the old place all over the timbers.')
      c.xp('craft')
    })
  }
}
// A wild pair costs two stock and returns two. A loan or park birth
// contributes new stock. An individual mark travels with the group until
// the first release, including when we combine groups or send a crate home.
function returnAnimals(c,q,n){
  const f=c.f,a=animals[q.id],l=f.land[a.home],empty=!l.pop[a.i]
  const before=l.pop[a.i]
  l.pop[a.i]=clip(l.pop[a.i]+n);l.form[a.i]=q.form
  // Follow the population, never claim to know which animal bred. Further
  // returns join an active watch without restarting its clock.
  l.returns??={}
  if(!l.returns[a.i]||l.returns[a.i].counts.length===3)l.returns[a.i]={counts:[],born:0}
  c.log(a.name+' at '+home(c,q)+' · '+before+' → '+l.pop[a.i]+'/9. Check the field census there over three midnights. The ranger can lend a hand on the first two nights.')
  if(empty)c.mark('return','Restored a lost population')
  if(q.named){
    const b=f.book[q.id]
    delete b.away
    f.tags[a.home]=q.id
    b.last=c.day
    b.notes=['Day '+c.day+' · released from the park.',...b.notes||[]].slice(0,3)
    c.log('Maia reads the name off the crate. “'+q.named+'.” Out goes the animal with the little fleck of paint.')
    delete q.named
  }
}
function handle(c,add,p,q,j){
  const f=c.f,a=animals[q.id]
  if(!f.carrier)add('move'+j,'Move '+a.name,{group:'Rehouse',hours:0,hint:'Load the whole group to relocate.'},()=>{
    f.carrier={...q};p.stock.splice(j,1);c.log('Maia closes both gates before you open the carrier.')
  })
  add('free'+j,'Release '+(q.named||a.name),{group:'Return to the wild',hint:'Reinforce '+home(c,q)+' stock by one. Leave the remaining animals. Transfer the park trait.'},()=>{
    returnAnimals(c,q,1)
    q.n--
    if(!q.n)p.stock.splice(j,1)
    if(f.breeds[a.id]){
      f.releases++
      if(f.releases>=3)c.mark('nursery','Returned three animals from breeding groups to the wild')
    }
    c.xp('wild')
  })
}
export function park(c,add){
  if(c.has('wildsPurse')&&c.f.pens[c.f.pen]?.open&&c.f.ear.rounds!==c.f.pen){
    add('rounds','Put this yard on Doy’s rounds',{group:'Keepers',hint:'Give extra care and remove gallery stress. One yard at a time.'},()=>{
      c.f.ear.rounds=c.f.pen
      c.log('Doy turns the latch with her elbow. Both her hands are full of willow switches. Within the hour the whole place smells of green wood.')
    })
  }
  const f=c.f,i=f.pen,p=f.pens[i],view=f.parkPage
  const page=(id,name,target)=>add(id,name,{hours:0,group:'Keepers'},()=>{
    f.parkPage=target;c.log(name+'. '+keeper[f.pen]+' passes you the little slate.')
  })
  if(view)page('pen','Inspect '+corners[i],'')
  if(view==='yards'){
    f.pens.forEach((b,n)=>{
      if(n!==i)add('pen'+n,description(b,n),{hours:0,group:'Grounds'},()=>{f.pen=n;f.parkPage='';c.log(description(b,n)+'.')})
    })
    return
  }
  if(view==='open'){
    if(!f.rations){
      for(const id of ['fish','bread'])add('ration'+id,'Make trays from '+c.item(id).name,{group:'Visitors',cost:{[id]:1},hint:'Feed every animal for one open day.'},()=>{
        f.rations=true;c.log('You take your turn with the mincing knife. Maia mixes the chopped food with the parts of the morning catch nobody wanted.')
      })
    }
    if(!f.pond)add('ponds','Stock the feeder pond',{group:'Visitors',cost:{fish:2,herb:1},hint:'Feeds all except live hunters on every open day.'},()=>{
      f.pond=true;c.log('The little fry go down the channels through the water garden. For an hour the whole park is looking the same way.')
    })
    if(!f.pond&&c.state.bag.angFry)add('fry','Stock the pond with perch fry',{group:'Visitors',cost:{angFry:1},
      hint:'The fry from the Orr feed all except live hunters on every open day.'},()=>{
      f.pond=true;c.log('Maia floats the bucket until the water inside and outside feels the same. A quick silver turn and the whole school is gone.')
    })
    add('tickets',f.tickets?'Let everyone in free':'Charge admission',{group:'Visitors',hours:0},()=>{
      f.tickets=!f.tickets;c.log(f.tickets?'You put a wooden box on the gate post.':'You turn the admission board to the wall.')
    })
    add('welcome','Open the gates for a day',{group:'Visitors',hours:8,disabled:f.pens.some(k=>k.stock.length)?'':'Bring an animal to the park.',hint:f.rations?'Feeding trays ready.':'Check welfare before opening.'},()=>event(c))
    return
  }
  if(view==='loans')return loans(c,add)
  if(view==='design')return design(c,add,p)
  page('yards','Walk to another pen','yards')
  page('audience','Plan an open day','open')
  if(!f.carrier)page('loans','Review the loan book','loans')
  if(f.carrier){
    add('sendBack','Send carrier to the wild',{group:'Carrier',hint:'Return all animals to the home population.'},()=>{
      returnAnimals(c,f.carrier,f.carrier.n)
      f.carrier=null;c.log('The return crate goes out on the evening cart.')
    })
  }
  if(!p.open){
    add('clear','Convert this yard',{group:'Ground',cost:{wood:1},hours:2,hint:'Another enclosure with 14 space.'},()=>{
      p.open=true;c.xp('craft',2);c.log('You leave a broad ring of brush round the blackbird’s nest. '+keeper[i]+' brings a clean bucket for the well.')
    })
    return
  }
  if(f.carrier)add('settle','Settle '+identity(f.carrier),{group:'Carrier',disabled:compatible(p,f.carrier)?'':'Need more space or fewer species. Limit three.',hint:'Joining an existing group may change its prevailing trait.'},()=>{
    insert(p,f.carrier);f.carrier=null;c.log('The last thing you do is walk away. For a very long time there is nothing to see. Then a small movement by the gate.')
  })
  page('design','Shape the enclosure','design')
  for(const [j,{q,n,first}] of nursery(c,p,i).entries())if(first>n){
    const name=animals[q.id].name
    add('first'+j,'Give '+name+' first use of the nursery',{group:'Breeding',hours:0,
      hint:'Room for '+first+' young. The other pairs get the remaining space. Keeps this order.'},()=>{
      p.stock.splice(j,1);p.stock.unshift(q)
      c.log(keeper[i]+' moves the name of the '+name.toLowerCase()+' to the top of the breeding slate.')
    })
  }
  add('gate',p.gate?'Shut the connecting gate':'Open the connecting gate',{group:'Ground',hours:0},()=>{
    p.gate=!p.gate;c.log('A clean bar of iron goes through the hasp.')
  })
  p.stock.forEach((q,j)=>handle(c,add,p,q,j))
}


