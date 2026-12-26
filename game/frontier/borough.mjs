// A six-acre moving town. body is head-first. A module may move the player
// between rolls, so the Borough is parked unless its driver is at body[0].
// frontier:borough = opened a ring, :journey = unbroken gate crossing,
// :mobile, :haven and :market are alternative seventh-ward constitutions.
// Truce only exports marks. Never move an envoy or take an outside item.
import {adj,code,dirs,next,exit,house,open,you,mode,road,join,wet,plots,
  move,tab,spend,record,balance,give,loyal,elevated} from './basin.mjs'
import {sit} from './ground.mjs'
import {cease} from './front.mjs'

const wards=['Kitchen','Derrick','Throne','Washhouse','Forge','Steeple']
const terms=[
  'Grass, damsons, sedge or Mussel beds',
  'Raised ground (height 2+) or a road',
  'A foreign flag or old seasonal right',
  'Flooded ground, a canal, a spring or a border gate',
  'Scree, chalk, ochre, a salt pan or old works',
  'A black post, ruin or occupied acre'
]
const sponsors=['bridge','keel','keel','widows','widows','bridge']
const hometown=['Bit','Comb','Seat','Banner','Shoe','Bell']
const capitals=['Siv’s riders','The yard at Comb','Petrel’s clerks','Dal’s boat','The diving guild','The bridge infantry']
const lines=[
  'Ness sets a bowl on the school step and rings a triangle with a spoon. Boys waiting in the ditch come up the bank in order of height.',
  'Two hundred yards of rope, a pulley in a pear tree and a long afternoon. From up here your own road looks like a flaw in a pane of glass.',
  'The oldest woman in the acre climbs up onto the throne to receive you. She is a little annoyed at having been interrupted in the middle of her ironing.',
  'The winch at the back winds out a string of six hundred white flags. By evening all of them are hanging from doorposts again as shirts.',
  'There is a thin seam of red in the axle. The hammerman puts his finger on it. “First thing I made,” he says. “We had a house then.”',
  'An old name goes up into the bell and comes down altered. Three people start to argue over where the stress used to fall.'
]
const benefits=[
  '3 grain. Feed a home acre beneath the kitchen first.',
  'Join the next house by road on open land. Gain 2 cane.',
  'One voice and +1 faith with the local or former court.',
  'Treat sick settlers here. Gain 1 salt and refill 3 pull.',
  '1 ore and 1 shot. Mend a home wall here up to strength 3.',
  'Two clues. Recover 2 trust in a home acre.'
]
const keys=[0,1,2,3,4,5]
const carriage=(f,i)=>{
  const h=f.land[i]
  return [plots[h.kind][0],wet(f,i)?'wet':'height '+elevated(h),h.native?house(f,h.native)+' right':'',
    h.flag?house(f,h.flag):'',h.old?'ruin':'',h.wonder?'post':'',h.road.length?'road':''].filter(Boolean).join(' · ')
}
function fits(f,k,i){
  const h=f.land[i]
  switch(k){
    case 0:return ['turf','orchard','sedge','strand'].includes(h.kind)
    case 1:return elevated(h)>=2||!!h.road.length
    case 2:return !!(h.native||h.flag&&h.flag!==you)
    case 3:return !!(wet(f,i)||f.cuts[i]||f.springs.includes(i)||exit(i))
    case 4:return ['scree','chalk','ochre','brine'].includes(h.kind)||!!h.old
    case 5:return !!(h.wonder||h.old||h.flag||h.pop)
  }
}
const seat=(r,k)=>r.body[r.order.indexOf(k)]
const label=(r,k)=>wards[k]+(r.proof.includes(k)?' ✓':'')+' · '+(seat(r,k)==null?'folded':code(seat(r,k)))
const resident=(c,k)=>c.done('truce:rye'+k)
const patron=(c,k)=>c.done('truce:'+sponsors[k])
function hitch(c,k,i){
  const f=c.f,r=f.fair
  if(i==null)return 'No house on the ground.'
  if(r.work[k]===f.turn)return 'Already worked this roll.'
  if(fits(f,k,i))return ''
  if(resident(c,k))return ''
  if(patron(c,k)&&!r.borrow.includes(k))return ''
  return terms[k]+'.'
}
function stage(c,k,i){
  const f=c.f,r=f.fair,h=f.land[i]
  if(!fits(f,k,i)&&!resident(c,k)){r.borrow.push(k);c.log(capitals[k]+' meet you on the road with a little piece of '+hometown[k]+'.')}
  r.work[k]=f.turn
  if(!r.proof.includes(k)){
    r.proof.push(k)
    c.xp(k===2?'guile':'craft')
    if(r.proof.length===6)c.mark('houses','Set the six houses of Plover Basin to work')
  }
  let note=''
  switch(k){
    case 0:
      if(h.flag===you){h.stock+=3;note='The grain stays in the local barn.'}
      else give(f,{grain:3})
      break
    case 1:{
      const pos=r.order.indexOf(k),j=r.body[pos+1]??r.body[pos-1]
      if(j!=null&&open(f,i)&&open(f,j)&&!road(f,i,j)){
        join(f,i,j);note='New road · '+code(i)+'–'+code(j)+'.'
      }
      give(f,{cane:2});break
    }
    case 2:{
      const id=h.flag&&h.flag!==you?h.flag:h.native
      if(id){balance(f,id,1);note=house(f,id)+' · faith '+f.courts[id].faith+'.'}
      give(f,{voice:1});break
    }
    case 3:
      for(const p of f.people)if(!p.gone&&p.tile===i)p.sick=0
      give(f,{salt:1});r.pull=Math.min(16,r.pull+3);break
    case 4:
      if(h.flag===you&&h.wall<3)h.wall++
      give(f,{ore:1,shot:1});break
    case 5:
      if(h.flag===you)loyal(h,2)
      give(f,{clues:2})
  }
  c.log(lines[k]+(note?' '+note:'')+' '+r.proof.length+'/6 houses sworn.')
}

// Closing a ring requires all six distinct neighbours of one unoccupied
// centre. A tight U or a rhombus does not count.
export function heart(body){
  if(body.length!==6)return -1
  return adj[body[0]].find(j=>adj[j].length===6&&body.every(i=>adj[j].includes(i)))??-1
}
const text=(r,b=r.body)=>b.map((i,n)=>wards[r.order[n]]+' '+code(i)).join(' → ')
const city=(f,r)=>r.centre<0?'':('Square at '+code(r.centre)+' · '+(r.law?{mobile:'Rolling road',haven:'Hearthright',market:'Open fair'}[r.law]:'unchartered'))
function load(c,j){
  const f=c.f,r=f.fair,h=f.land[j],i=r.body[0]
  const water=wet(f,j)&&!h.bridge&&!c.done('truce:widows')
  const steep=elevated(h)>elevated(f.land[i])+1&&!road(f,i,j)&&!c.done('truce:keel')
  const war=mode(f,h.flag)==='war'&&!c.done('truce:bridge')
  return 1+Number(water)+Number(steep)+Number(war)+Number(!!h.siege)
}
const fresh=i=>({body:[i],origin:i,order:[...keys],pull:16,work:keys.map(()=>-1),proof:[],borrow:[],
  centre:-1,law:'',short:false,stops:[],last:-1,aim:-1})
const trail=(r,j)=>[j,...r.body.slice(0,5)]
const direction=(r,j)=>dirs.find((d,k)=>next(r.body[0],k)===j)
const completion=(r,j)=>exit(j)&&r.origin!==j&&r.origin>=0&&r.body.length===6
function drive(c,j,n){
  const f=c.f,r=f.fair
  r.pull-=n
  r.body=trail(r,j)
  move(c,j);f.page='borough'
  if(completion(r,j)){
    if(!r.short&&!c.done('frontier:journey')){
      c.mark('journey','Crossed Plover Basin without unhitching')
      c.give('frontYoke');c.xp('wild',3)
      c.log('Through the second gate. The stork on the last chimney hasn’t once taken wing. The carriers give you a weightless yoke woven of the straw it dropped on the way.')
    }
    r.origin=j;r.short=false
  }
  const centre=heart(r.body)
  if(centre===r.aim)r.aim=-1
  c.log('The houses shift one place. '+text(r)+'.'+(centre>=0?' A perfect ring around '+code(centre)+'. Open the square.':''))
}
export function fairText(c){
  const f=c.f,r=f.fair
  if(!r)return 'Six riders are coming across the basin. Each bears on his shoulders a little house with lit windows. A stork on a chimney is asleep with its bill under its wing. The carters need a guide to drive the houses into a ring.\n\nStart at any gate. No settlement required. The procession waits when you leave.'
  const status=r.pull+'/16 pull · '+r.proof.length+'/6 houses sworn · '+(r.origin<0?'no gate':code(r.origin)+' start')+(r.short?' · rested':' · unbroken')+(r.law?' · '+city(f,r):'')
  const body=text(r)
  if(f.page==='legation')return legationText(c)
  if(f.page==='hitches')return [status,body,'Work each house once per roll on matching ground. Rotate the houses to line them up. The first job swears a house to your town.',r.body.map((i,n)=>code(i)+' '+wards[r.order[n]]+' · '+carriage(f,i)).join('\n')].join('\n\n')
  if(f.page==='cartbook')return [
    'Every step brings out another house, up to six. Every house follows the previous one. You may drive into the vacating tail. Only the head costs pull. A cart can turn any corner.',
    'One pull per step. Add one each for unbridged water, a climb of two or more off road, an enemy flag or a siege. Guide safely from inside the lead house. Reach another gate without resting or refolding for a prize.',
    'A camp or grain recovers pull. The Washhouse can recover three without breaking the crossing. To reverse a fully extended train, take the rear seat. Swap house positions with the windlass.',
    'Pass through all six neighbours of any interior acre in succession to open a square. Try the circuit H5 → H4 → G4 → F5 → F6 → G6 around G5. First jobs for six houses let you give the square a constitution. No roll needed.',
    'Visit the White Picket in the Sorrel Sea. Each embassy can cover one bad pitch per house and removes a terrain cost on the road. The Bow covers enemy ground, the Kite steep climbs and the Well water.'
  ].join('\n\n')
  if(f.page==='square')return squareText(c)
  if(r.body[0]!==f.i)return status+'\n\n'+body+'. Return to the driver at '+code(r.body[0])+' or fold the houses at a gate.'
  const centre=heart(r.body)
  const route=r.aim>=0?'Surveying '+code(r.aim)+' · '+adj[r.aim].map(i=>code(i)+(r.body.includes(i)?' ✓':'')).join(' → ')+'. Complete the ring in either direction.':'Trace the six neighbours of an acre in order. The carters’ book gives a circuit near I5.'
  return [status,body,centre>=0?'Perfect circuit · open a square at '+code(centre)+'.':route,
    'First jobs left · '+(keys.filter(k=>!r.proof.includes(k)).map(k=>wards[k]).join(', ')||'none')+'.'].join('\n\n')
}
function jobs(c,add){
  const f=c.f,r=f.fair
  for(const k of keys){
    const i=seat(r,k),back=i!=null&&!fits(f,k,i)&&patron(c,k)&&!r.borrow.includes(k)
    add('ply'+k,label(r,k),{hours:1,group:'House work',hint:(resident(c,k)?hometown[k]+' serves anywhere. ':back?capitals[k]+' substitute once. ':terms[k]+'. ')+benefits[k],disabled:hitch(c,k,i)},()=>stage(c,k,i))
  }
  for(const j of [1,-1])add('wind'+(j>0?'up':'down'),j>0?'Wind the front house to the rear':'Wind the rear house to the front',{
    group:'Windlass',hours:1,hint:'Rotate all six, including folded houses. '+wards[r.order[j>0?1:5]]+' will lead.'
  },()=>{
    if(j>0)r.order.push(r.order.shift())
    else r.order.unshift(r.order.pop())
    c.log('The cables clatter overhead. '+text(r)+'.')
  })
  tab(add,f,'borough','Back to the driver')
}
export function borough(c,add){
  const f=c.f,r=f.fair,i=f.i
  if(!r){
    add('unfold','Offer to drive the houses',{group:'The Walking Borough',disabled:exit(i)?'':'Start at E1, I5 or A5.'},()=>{
      f.fair=fresh(i);c.log('“We used to fit inside a wall,” says Ness, the cook. “We’ve lost the bit that went in the middle.” She puts you on the kitchen roof and hands you the reins. The stork wakes up. It knows the way.')
    });return
  }
  if(f.page==='hitches')return jobs(c,add)
  if(f.page==='square')return square(c,add)
  if(f.page==='legation')return legation(c,add)
  if(f.page==='cartbook'){tab(add,f,'borough','Back to the driver');return}
  tab(add,f,'cartbook','The carters’ book','How to open the square and cross between gates.','Procession')
  if(exit(i))add('refold','Refold the train here',{hours:4,group:'Procession',hint:'Move all six houses to this gate. Start a new crossing with full pull. Retain work and squares.'},()=>{
    Object.assign(r,{body:[i],origin:i,pull:16,aim:-1,short:false})
    c.log('Flat as a stack of napkins the houses come to your table. You turn the first one right side up.')
  })
  if(r.body[0]!==i)return
  if(f.page==='squares'){
    for(const j of adj[i])if(adj[j].length===6)add('aim'+code(j),'Survey '+code(j)+' · '+f.land[j].name,{hours:0,group:'Centre of the circuit',
      hint:adj[j].map(code).join(' → ')+'. '+house(f,f.land[j].flag)+'.'},()=>{
      r.aim=j;f.page='borough';c.log('The stork begins to circle '+code(j)+' in long even sweeps.')
    })
    tab(add,f,'borough','Back to the driver')
    return
  }
  tab(add,f,'hitches','Work or rotate the houses','Line up each house with suitable ground.','Procession')
  if(r.centre>=0)tab(add,f,'legation','Parliament on wheels','Collect a delegation from two different courts. Seat them in the next square.','Procession')
  if(r.aim>=0)add('untarget','Stop surveying '+code(r.aim),{hours:0,group:'Procession'},()=>{r.aim=-1;c.log('The stork comes home.')})
  else tab(add,f,'squares','Survey possible squares','Mark a neighbouring acre and see its circuit while driving.','Procession')
  if(heart(r.body)>=0)tab(add,f,'square','Open the square at '+code(heart(r.body)),'Raise a market or found a travelling constitution.','Procession')
  for(const j of adj[i]){
    const body=trail(r,j),centre=heart(body),n=load(c,j)
    const jobs=body.flatMap((x,k)=>!r.proof.includes(r.order[k])&&fits(f,r.order[k],x)?[wards[r.order[k]]]:[])
    add('haul'+code(j),direction(r,j)+' · '+code(j)+' · '+n+' pull'+(r.aim>=0&&adj[r.aim].includes(j)?' · circuit':''),{hours:2,group:'Drive',hint:carriage(f,j)+(centre>=0?' · ring around '+code(centre):'')+(completion(r,j)?' · second gate':'')+(jobs.length?' · new jobs '+jobs.join(', '):''),
      disabled:body.slice(1).includes(j)?'House in the way.':r.pull<n?'Feed the teams or camp.':''},()=>drive(c,j,n))
  }
  if(r.body.length===6)add('reverse','Take the rear seat at '+code(r.body[5]),{hours:1,group:'Procession',hint:'Reverse houses and direction. Keep the crossing intact.'},()=>{
    r.body.reverse();r.order.reverse();move(c,r.body[0]);f.page='borough';c.log('A small procession of schoolchildren goes up one side of you and down the other. The town has changed its mind.')
  })
  if(r.pull<16){
    const refill=()=>{r.pull=16;r.short=true;c.log('All six houses shut their eyes. When they open again the grass is trampled flat around them.')}
    spend(c,add,'oats','Feed the teams','Rest',{grain:2},'Full pull. Breaks an unbroken crossing.',refill)
    add('layover','Camp in the kitchen',{hours:8,group:'Rest',hint:'Full pull without grain. Breaks an unbroken crossing. No basin roll.'},refill)
  }
}

// The Square is anchored to the last circuit proclaimed. Its effects persist
// if you walk away. Every charter can relocate it to another complete circuit.
const law={
  mobile:['Rolling road','Lay permanent roads from the square to each open neighbour and bridge the centre if open. Move the road works to a new ring once per roll.',
    'They build a doorway without a house and carry it to the next acre. The first person through meets the last person in the town they have just left.'],
  haven:['Hearthright','At the square, invite a free acre into your holdings without orders, or add a family and supplies to a home acre. May serve a fresh square once per roll.',
    'Out of the door of the kitchen comes a little red step. The first threshold they ever owned. Ness turns the good side up.'],
  market:['Open fair','Hear all courts with a flag or seasonal right in the ring. Each gains 1 faith, even during a war. Gain 2 silver per court. May sit in a new ring once per roll.',
    'The seventh house is an inn. Half its customers come in one door to get a look at the men coming in the other. Nobody can remember which side ordered the round.']
}
const minds=(f,j)=>[...new Set([j,...adj[j]].flatMap(i=>[f.land[i].flag,f.land[i].native]).filter(k=>k>0&&k<you))]
const zone=(f,r)=>r.law&&r.centre>=0?[r.centre,...adj[r.centre]]:[]
export function fairRoll(f){
  const r=f.fair
  if(!r)return []
  for(const pair of r.leagues||[]){
    if(pair.ids.some(id=>mode(f,id)==='war'))continue
    const visited=pair.ids.filter(id=>r.body.some(i=>[f.land[i].flag,f.land[i].native].includes(id)))
    if(!visited.length)continue
    if(pair.pact==='customs')for(const id of visited)give(f,tokens[id])
    if(pair.pact==='safe'){
      for(const i of r.body)if(f.land[i].flag===you){
        f.land[i].stock+=visited.length;loyal(f.land[i],1)
      }
    }
  }
  if(!r.law)return []
  const own=zone(f,r).filter(i=>f.land[i].flag===you)
  if(r.law==='haven')for(const i of own){f.land[i].stock++;loyal(f.land[i],1)}
  if(r.law==='mobile'&&own.length)give(f,{cane:1,grain:1})
  if(r.law==='market'&&minds(f,r.centre).length>=2)give(f,{voice:1,silver:1})
  return []
}
const dividend={mobile:'Gain 1 grain and 1 cane each roll with a holding in this district.',haven:'Each home acre in the district recovers 1 stock and 1 trust per roll.',market:'At least two courts in the district bring 1 voice and 1 silver per roll.'}
function squareText(c){
  const f=c.f,r=f.fair,j=heart(r.body)
  if(j<0)return 'The houses have moved on.'
  const h=f.land[j],delegates=minds(f,j)
  return [
    code(j)+' '+h.name+' · '+house(f,h.flag)+' · '+h.pop+' households. Courts · '+(delegates.map(id=>house(f,id)).join(', ')||'none')+'.',
    r.centre<0?'The stork steps down from the chimney and paces off the distance from one doorstep to the next. In the grass you see the six vacant sockets of a house too large to carry.':'The charter covers the centre and its six neighbours. '+city(f,r)+'.',
    r.law?law[r.law][1]+' '+dividend[r.law]:r.proof.length+'/6 houses sworn. Work every house once before choosing a permanent constitution. You may return in a fresh ring.',
    r.stops.length?'Past squares · '+r.stops.map(code).join(', ')+'. Each acre can receive works only once.':''
  ].filter(Boolean).join('\n\n')
}
function square(c,add){
  const f=c.f,r=f.fair,j=heart(r.body)
  tab(add,f,'borough','Back to the driver')
  if(j<0)return
  const h=f.land[j]
  if(r.centre<0){
    add('firstFair','Lower the seventh house',{hours:2,group:'The square',hint:'Recover the original charter. Gain 3 voice and a brass house key.'},()=>{
      r.centre=j;record(f,'The seventh house stood at '+code(j)+'.',j);c.give('frontLatch');give(f,{voice:3})
      c.mark('borough','Found the missing heart of the Walking Borough')
      c.log('You open the six doors together. The missing walls are standing on the inside of them. A choice of six kitchens, six staircases, a common table and someone’s breakfast, still hot.\n\nNess goes upstairs to put her mother to bed. When she comes down she is carrying the charter of a town that could assemble itself anywhere it was needed. There are six spaces for witnesses.')
    })
    return
  }
  if(!r.law){
    for(const [k,[title,hint,story]] of Object.entries(law)){
      add('law'+k,'Adopt '+title,{hours:2,group:'The seventh ward',hint:hint+' '+dividend[k]+' Permanent choice.',
        disabled:r.proof.length<6?'Swear all six houses by working them.':''},()=>{
        r.law=k;r.centre=j;c.mark(k,'Gave the Walking Borough '+title);c.xp('heart',3)
        record(f,title+' was proclaimed at '+code(j)+'.',j);c.log(story+' Your first public works can begin here or in any new ring.')
      })
    }
    return
  }
  const courts=minds(f,j),own=h.flag===you
  const blocked=r.stops.includes(j)?'Works already completed here.':r.last===f.turn?'One project per roll.':
    r.law==='haven'&&(h.siege||h.flag&&!own)?'Find a free or home acre out of siege.':
    r.law==='market'&&!courts.length?'No local or former court.':
    r.law==='mobile'&&(!open(f,j)||!adj[j].some(i=>open(f,i)))?'Need an open centre and neighbour.':''
  const plan={
    mobile:'Build spokes at '+code(j),
    haven:own?'Bring a family to '+code(j):'Offer a charter to '+code(j),
    market:'Open stalls for '+courts.length+' courts'
  }
  add('project',plan[r.law],{hours:3,group:'The square',hint:'Relocate the district to '+code(j)+'. '+law[r.law][1],disabled:blocked},()=>{
    r.centre=j;r.stops.push(j);r.last=f.turn
    if(r.law==='mobile'){
      for(const i of adj[j])if(open(f,i))join(f,i,j)
      h.bridge=true
      c.log('Six companies march out of the same inn. New roads · '+adj[j].filter(i=>open(f,i)).map(code).join(', ')+'. A causeway holds the middle.')
    }else if(r.law==='haven'){
      if(!own)sit(c,j,!c.done('frontier:camp'))
      else{h.pop++;if(f.refugees)f.refugees--}
      h.stock+=4;loyal(h,2)
      c.log('You follow a trail of ashes from the old grate to the new. '+h.name+' has '+h.pop+' households, '+h.stock+' grain and '+h.loyal+' trust.')
    }else{
      for(const k of courts)balance(f,k,1)
      give(f,{silver:2*courts.length})
      c.log('The market closes with '+2*courts.length+' silver. '+courts.map(k=>house(f,k)+' · '+f.courts[k].faith).join('. ')+'.')
    }
    record(f,law[r.law][0]+' came to '+h.name+'.',j)
    if(r.stops.length===3){c.mark('circuit','Took the seventh ward to three squares');c.give('frontStork');c.log('The stork has taken a new house. It seems to be your hat.')}
  })
}
export const fairItems={
  frontMantle:{name:'Coat of four linings',slot:'body',traits:{speech:2,warmth:2,rain:2},tags:'cloth garment',desc:'An embassy sewn into each pocket. Never turn it inside out in a public place.'},
  frontLatch:{name:'Key to the seventh house',tags:'metal brass tool',slot:'charm',traits:{speech:1,focus:1},desc:'Warm with the heat of six kitchen fires.'},
  frontYoke:{name:'Stork’s yoke',tags:'fiber tool',slot:'back',traits:{haul:3,speed:1},desc:'Six houses could hang from these wisps of straw.'},
  frontStork:{name:'Chimney stork',slot:'head',traits:{sight:3,wild:1},desc:'Keeps one eye on the next town and one on the weather. Takes off as soon as the hat comes off.'}
}

// Each of the four courts can be sworn to exactly one compact. A court's
// former land suffices even in exile. Late arrivals from Rye qualify as
// substitute chambers and can work on any terrain while on the procession.
const benches=[-1,0,1,4,5]
const tokens=[null,{grain:3},{silver:2},{ore:2},{voice:2}]
const officials=[
  '',
  'Sath-of-Pans climbs aboard with a live mussel in an enamel basin. She has promised to keep her people’s feet in the water throughout the deliberations.',
  'A rider leads his own horse in. The patrol has insisted there be two representatives. One must have pulled a plough.',
  'A retired brick turner arrives with a small loaf of peat still hot from the oven. She cuts it into four visiting cards.',
  'Ennit brings a stool low enough to sit on when the train goes over a bump. In the evenings you can hear the sisters singing to her from inside the wood.'
]
const clauses={
  road:['Peace and passage','Lift your sieges with both courts and grant friendship and road rights immediately. Associations stand.'],
  customs:['A customs circuit','Gain goods each roll for each member whose flag or old right lies beneath the houses. War suspends the pair.'],
  safe:['A travelling granary','Pass through either member’s territory to feed all your holdings under the train each roll. +1 stock per member present, +1 trust. War suspends the pair.']
}
const polities=[1,2,3,4]
const represented=r=>(r.leagues||[]).flatMap(p=>p.ids)
const goods=id=>Object.entries(tokens[id]).map(([k,v])=>v+' '+k).join(', ')
const rollCall=(f,ids)=>ids.map(id=>house(f,id)).join(' + ')
function room(c,id){
  const f=c.f,r=f.fair
  return r.body.findIndex((i,n)=>{
    const k=r.order[n]
    return [f.land[i].flag,f.land[i].native].includes(id)&&(benches[id]===k||resident(c,k))
  })
}
function legationText(c){
  const f=c.f,r=f.fair
  const council=(r.leagues||[]).map(p=>rollCall(f,p.ids)+' · '+clauses[p.pact][0]+(p.ids.some(id=>mode(f,id)==='war')?' · at war':'')).join('\n')
  const envoys=keys.filter(k=>resident(c,k))
  return [text(r),council,represented(r).length<4?'Receive each court with its chamber standing on that court’s flag or former land. Take two to any complete ring. The pairing and pact are permanent. Further wars can still break road rights.':'All four chambers have been received.',
    envoys.length?'From Rye · '+envoys.map(k=>wards[k]).join(', ')+'. Either can receive any court.':'A town settled at Rye Gate can host any delegation from its house.',
    'Aboard · '+(rollCall(f,r.riders||[])||'none')+'.',
    polities.filter(id=>!represented(r).includes(id)).map(id=>house(f,id)+' · '+wards[benches[id]]+' · '+goods(id)+' per customs roll').join('\n')
  ].filter(Boolean).join('\n\n')
}
function legation(c,add){
  const f=c.f,r=f.fair,a=r.riders||[]
  tab(add,f,'borough','Back to the driver')
  tab(add,f,'hitches','Work or rotate the houses')
  for(const id of polities){
    if(represented(r).includes(id))continue
    const n=room(c,id)
    if(a.includes(id))add('release'+id,'Release '+house(f,id),{hours:0,group:'Carriages',hint:'Give up this seat. You can collect them again.'},()=>{
      r.riders=a.filter(x=>x!==id);c.log('A small gig draws up beside the last house. The delegates make their way out.')
    })
    else if(a.length<2)add('board'+id,'Receive '+house(f,id),{hours:1,group:'Carriages',
      hint:'Use '+wards[benches[id]]+' or a Rye emigrant. '+(n>=0?wards[r.order[n]]+' can receive them at '+code(r.body[n])+'.':''),
      disabled:n<0?'Line up a chamber with this flag or old right.':''},()=>{
      r.riders=[...a,id];c.log(officials[id])
    })
  }
  if(a.length===2)for(const [k,[name,hint]] of Object.entries(clauses)){
    const j=heart(r.body)
    add('pact'+k,'Sign · '+name,{hours:2,group:'Parliament on wheels',hint:hint+' Permanent for this pair.',disabled:j<0?'Complete a ring.':''},()=>{
      r.leagues??=[];r.leagues.push({ids:a,pact:k});r.riders=[]
      for(const id of a){
        const q=f.courts[id]
        if(k==='road'&&q.terms!=='union'){
          if(q.terms==='war')cease(f,id)
          q.terms='friend';q.faith=Math.max(2,q.faith);q.plan=null
        }else balance(f,id,2)
      }
      record(f,rollCall(f,a)+' · '+name+'.',j);c.xp('guile',2)
      c.log('Every door in the square opens together. '+rollCall(f,a)+' enter their names on the lintel. '+name+' enters into force.')
      if(r.leagues.length===2){c.mark('parliament','Paired four courts in the Parliament on Wheels');c.give('frontMantle');c.log('The four courts disagree over nearly everything but the weather. They send you a coat.')}
    })
  }
}
