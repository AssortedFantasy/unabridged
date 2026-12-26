import {current,active,count,sites,vacant,staffed,tile,title,hasAny,owned,mark,arr,sum,free,need,credit,nav,link,pages,
  residents,relate,leaseAt,clamp,reputation,households} from './base.mjs'
import {effects,comfort} from './design.mjs'
import {staff,first} from './people.mjs'
import {weather} from '../weather/climate.mjs'
import {allocation,setAside} from './common.mjs'

export const items={
  deedsRule:{name:'Joiner’s folding rule',desc:'The brass ends are set a thumb short. Unfold the last length to make it right.',slot:'tool',traits:{craft:1,focus:1},tags:'brass tool'},
  deedsBook:{name:'Pocket rent book',desc:'The names of four people willing to speak for you.',slot:'charm',traits:{speech:1,heart:1},tags:'book paper'},
  deedsLoaf:{name:'Four-notch loaf',desc:'A gift after four weeks of good relations. Eat at home for extra reserves.',tags:'grain food'},
  deedsBadge:{name:'Ward chain',desc:'A brass link for every street in the ward. Worn with a plain shirt.',tags:'metal brass',slot:'charm',traits:{speech:2,lore:1}},
  deedsWrit:{name:'Builder’s warrant',desc:'Leave to buy on credit without the initial deposit. The debt is still payable.',tags:'paper'},
  deedsPlan:{name:'Survey of the old channel',desc:'A rolled linen plan. Builds drains without the water board’s fee.',slot:'tool',traits:{dig:2,focus:2},tags:'linen paper'},
  deedsChair:{name:'Fireside chair',desc:'A wide seat padded with scraps from the tailor.',tags:'furnishing cushion textile',value:4},
  deedsBlind:{name:'Pleated blind',desc:'Keeps sawdust out of a bedroom. Soft enough to muffle a street.',tags:'furnishing curtain',value:5},
  deedsQuilt:{name:'Worker’s quilt',desc:'Two armfuls of ticking with a little wool inside.',tags:'furnishing bedding wool',value:7},
  deedsJars:{name:'Dispensary jars',desc:'A dozen squat jars with thick black lettering.',tags:'furnishing medicine ceramic',value:6},
  deedsLectern:{name:'Copyist’s desk',desc:'A sloping desk with a piece of slate and a sheaf of writing paper.',tags:'furnishing paper',value:7},
  deedsPress:{name:'Small bench vice',desc:'Fitted to a workbench or used on the road.',tags:'tool furnishing metal',slot:'tool',traits:{might:1,craft:1},value:9},
  deedsTile:{name:'Painted hearth tile',desc:'A barley field worked in coloured slips of clay.',tags:'art tile ceramic furnishing',value:7},
  deedsHarness:{name:'Pack saddle',desc:'Broad straps hold the load clear of a sore shoulder.',tags:'tool leather',slot:'back',traits:{haul:4,warmth:1},value:10},
  deedsFlask:{name:'Corked stone bottle',desc:'A rough flask for long journeys in the heat.',tags:'ceramic tool',slot:'offhand',traits:{fire:2,vigor:3},value:8},
  deedsShawl:{name:'Night nurse’s shawl',desc:'Wool held closed with a bone pin. Soft enough to sleep under.',tags:'wool cloth garment bedding',slot:'back',traits:{warmth:3,heart:1},value:11},
  deedsCoat:{name:'Road mender’s coat',desc:'Wax on the shoulders, a lining of tightly woven cloth and long pockets.',tags:'cloth garment',slot:'body',traits:{rain:3,guard:1},value:14},
  deedsCharter:{name:'Charter of the yards',desc:'A copy bearing the marks of the old tenants, good for a place on the board.',tags:'paper book'},
  deedsBundle:{name:'Surveyor’s satchel',desc:'Pegs, waxed string, a drawing of the small roads and a spare pair of socks.',tags:'tool bag leather',slot:'back',traits:{wild:1,sight:2,haul:2}}
}
// First ingredient is selectable. Secondary items are named to make pricing legible.
const patterns=[
  ['Chair','wood timber hardwood',{},0],
  ['Blind','fiber textile cloth reed',{wood:1},0],
  ['Quilt','wool fiber textile fur',{cloth:1},1],
  ['Jars','ceramic glass clay rock ore',{herb:1},1],
  ['Lectern','wood hardwood stone',{ink:1},1],
  ['Press','metal alloy iron ore',{wood:1},2],
  ['Tile','clay tile stone pigment ore',{ink:1},2],
  ['Harness','leather rope fiber',{iron:1},2],
  ['Flask','ceramic stone clay ore',{oil:1},3],
  ['Shawl','wool yarn cotton silk cloth',{cloth:1},3],
  ['Coat','wax resin leather oil',{cloth:2},4]
]
const hasFacility=(h,room)=>count(h,room)>0
const ingredients=(c,g)=>Object.keys(c.state.bag).filter(k=>k!=='key' && k!=='coin' && !c.wears(k)&&hasAny(c,k,g))
export function craftScene(c) {
  const f=c.f,h=current(c)
  if(f.menu==='ingredient') {
    const [name,list]=patterns[f.pattern]
    return title(c,'deeds'+name)+' · '+items['deeds'+name].desc+'\nChoose one loose ingredient with any of these tags: '+list+'. Materials and the listed supplies will be used up.'
  }
  return 'Household patterns · craft '+c.rank('craft')+' · '+(staffed(h,1)?'a smith helps':'working alone')+
    '\nChoose a pattern, then its main ingredient. Install furnishings in a room or take them with you. Any five different patterns earn a builder’s warrant.'
}
export function craft(c,add) {
  const f=c.f,h=current(c)
  if(f.menu==='ingredient') {
    const [name,allowed,more,rank]=patterns[f.pattern]
    pages(c,add,ingredients(c,allowed),k=>{
      const cost={...more,[k]:(more[k]||0)+1}
      add('make'+k,'Use '+title(c,k),{cost,hours:Math.max(2,6+rank-c.rank('craft')-Number(staffed(h,1))*2),group:'Main ingredient'},()=>{
        const id='deeds'+name
        c.give(id); c.xp('craft',2);c.log('You finish the '+title(c,id).toLowerCase()+'. The last task is to put away the tools.');nav(f,'patterns')
        if(!h.made.includes(id)) h.made.push(id)
        if(new Set(households(c).flatMap(x=>x.made)).size>=5 && mark(c,'builder','Made five different household goods')) {
          c.give('deedsWrit');c.log('The builders recognise your work and put their seal on your warrant.')
        }
      })
    })
  } else {
    patterns.forEach(([name,list,extra,rank],k)=>{
      const id='deeds'+name
      const size=ingredients(c,list).length
      add('pattern'+k,(h.made.includes(id)?'Repeat ':'')+title(c,id),{...free,group:k<7?'Indoor fittings':'Road kit',
        hint:items[id].desc+' Materials: '+list+'.'+Object.entries(extra).map(([a,n])=>' Also '+n+' '+title(c,a)+'.').join(''),
        disabled:c.rank('craft')+Number(staffed(h,1))<rank?'Need craft '+rank+' (smith adds 1)':!size?'No loose ingredient':''},()=>nav(f,'ingredient',{pattern:k}))
    })
  }
}

const habits=[
 ['Sleep a full night','', {vigor:4,focus:1},'All the doors are shut. Firelight moves once across the ceiling. When you open your eyes again it is the sound of the barrow going past.'],
 ['Pack a hot meal','stove',{warmth:2,vigor:6},'You wrap a bowl in an old shirt. Every so often on the road you will put a hand inside to see if it is still warm.'],
 ['Train in the yard','stable',{speed:1,wild:1,haul:2},'From the big gate to the water trough and back again. You finish the run at an easy pace and walk the horses down.'],
 ['Study by lamplight','class',{lore:1,focus:2},'The book opens naturally at the page the last reader found most difficult. You leave a scrap of paper in the gutter with a small worked example.'],
 ['Take the waters','bath',{heart:1,vigor:5},'You soak until every line of your clothes has vanished from your skin.'],
 ['Rehearse a speech','common',{speech:2,guile:1},'The best suggestion comes from the small boy under the table. You cut the first half altogether.'],
 ['Hone the tools','bench',{craft:1,blade:1},'A neighbour holds the lamp as you turn the stone. Little lengths of old wire go up in red sparks.'],
 ['Walk the garden','plot',{wild:1,sight:2},'Just before it gets light you can see the tracks in the wet earth. A badger, a pair of cats and bare human feet, very small.']
]
const stats=traits=>Object.entries(traits).map(([k,v])=>k+' +'+v).join(', ')
export function bonuses(c) {
  const b=c.f.benefit
  if(b.until>c.hour) return b.traits
}
export function restText(c) {
  const h=current(c),best=Math.max(0,...vacant(h).map(i=>comfort(c,h,i).n)),b=c.f.benefit
  return 'You need an empty, sound bedroom to stay. Comfort '+best+' gives '+(24+best*6)+' hours of preparation after sleeping. A new routine replaces your previous one.\n'+
    (b.until>c.hour?'In effect: '+b.name+' · '+stats(b.traits)+' · '+(b.until-c.hour)+'h.':'No routine in effect.')
}
export function routines(c,add) {
  const h=current(c),f=c.f,beds=vacant(h)
  const best=Math.max(0,...beds.map(i=>comfort(c,h,i).n))
  habits.forEach(([name,room,traits,story],i)=>{
    if(i && !hasFacility(h,room)) return
    const sleep=add('sleep'+i,name,{hours:8,group:'Stay here',hint:stats(traits)+'. Recover health.',
      disabled:beds.length?'':'No spare bedroom'},()=>{
      f.benefit={name,traits,until:c.hour+sleep.hours+24+best*6}
      c.heal(c.maxHp)
      mark(c,'home','Slept under a roof of your own')
      c.log(story)
      nav(f,'main')
    })
  })
  if(c.has('deedsLoaf')) add('loaf','Eat the four-notch loaf',{group:'For the road',cost:{deedsLoaf:1},hint:'Extends a routine by two days.',disabled:c.hour>=f.benefit.until?'Prepare a routine first':''},()=>{
    f.benefit.until+=48;c.log('The loaf is dense with fruit and the crust is thick enough to keep for days.')
  })
}

const services={
 inn:['Take overnight lodgers','A kitchen and spare bed bring in fees. Customers come and go in a night.'],
 hospital:['Open a free surgery','At least two care each week. Raise your reputation.'],
 college:['Collect school fees','At least two teaching strength. Earn one coin per two points, rounded up.']
}
// Osa's yard school (household 5, second settlement) travels with her.
// A delegation she has already taught stays to finish its local business.
const yardSchool=(c,h)=>c.f.cases[5]===2&&leaseAt(h,5)>=0
const sheltered=h=>count(h,'common')||count(h,'class')
const badWeather=(c,h)=>{const w=weather(c,h.at);return w.wet||w.storm}
export function useScene(c) {
  const h=current(c),e=effects(c,h)
  return 'Public use: '+(services[h.venue]?.[0]||'private household')+'. Operate one at a time. Visitors do not stay between rent days.\n'+
    'Spare beds '+vacant(h).length+' · care '+e.care+' · teaching '+e.study+' · goods '+h.stock+' · lessons saved '+h.train+
    '\nLodgers served '+h.served+' · patients helped '+h.saved+' · pupils taught '+h.merits+
    (yardSchool(c,h)?'\nOsa’s rope walk class · '+(sheltered(h)?'room indoors':badWeather(c,h)?'yard too wet to write in':'handcart set up in the yard')+'.':'')
}
export function use(c,add) {
  const f=c.f,h=current(c),e=effects(c,h)
  for(const [key,[label,hint]] of Object.entries(services)) {
    if(h.venue===key) continue
    const disabled={inn:!count(h,'stove')||!vacant(h).length?'Kitchen and spare bed required':'',hospital:e.care<2?'Need 2 care':'',college:e.study<2?'Need 2 teaching':''}
    add('run'+key,label,{group:'Open to the public',disabled:disabled[key],hint},()=>{
      h.venue=key; c.log('You have the front step scrubbed and a notice put up at the corner.')
    })
  }
  if(h.venue) add('private','Return to private use',{...free,group:'Open to the public'},()=>{h.venue=''})
  if(count(h,'bench')) link(c,add,'patterns','Make furniture and gear','patterns','Choose materials from your pack.','Household trades')
  if(count(h,'stove')||count(h,'plot')) {
    for(const [id,k,cost] of [['bread','food',2],['herb','medicine',1]]) add('pack'+id,'Pack '+title(c,id).toLowerCase(),{group:'Household trades',disabled:h[k]<cost?'Need '+cost+' in stores':'',
      hint:'Use '+cost+' '+k+' from the estate.'},()=>{
      h[k]-=cost;c.give(id);c.log('You tie a little parcel with string.')
    })
  }
  if(count(h,'sick')) add('treat','Offer a day of care',{hours:5,cost:{herb:1},group:'Household trades',hint:'Clear illness among all residents. Earn 2 heart XP.'},()=>{
    for(const p of residents(h)) h.plan[leaseAt(h,p)].lease.hurt=0
    c.xp('heart',2);c.log('A parade of throats and elbows, a few deep bruises that will not heal and a man who wants to sit for a minute and tell you about his wife.')
  })
  if(count(h,'common') && residents(h).length) add('meal','Put supper on the table',{hours:2,group:'Household trades',
    disabled:h.food<residents(h).length?'Need a stored meal per household':'',hint:'Feed every resident, earn goodwill and reduce anger.'},()=>{
    h.food-=residents(h).length
    for(const p of residents(h)) {
      relate(c,p,1); const l=h.plan[leaseAt(h,p)].lease;l.anger=Math.max(0,l.anger-1)
    }
    h.strife=Math.max(0,h.strife-1)
    c.log('You have to find another bench. Two people stay on to talk after you have put the table away.')
  })
  if(yardSchool(c,h)&&!h.deputies) add('deputies','Help the children petition the ward',{group:'Household trades',hours:3,
    disabled:h.train<1?'Need one saved lesson. Osa teaches on rent day.':!sheltered(h)&&badWeather(c,h)?'Wait for dry weather or provide a parlour or schoolroom.':'',
    hint:'Spend one lesson. The children get one vote until a motion passes. They back every improvement except paving their play street.'},()=>{
    h.train--;h.deputies=true
    c.log('Osa writes “We, the undersigned” across the top. By supper the children have drawn the lane in charcoal, with a cross for every place a cart has knocked one of them down. They elect the girl with the broken arm to take it in.')
  })
  if(count(h,'class')||yardSchool(c,h)) link(c,add,'lesson','Hold a class','lesson','Spend saved lessons. Long-serving workers can teach.', 'Household trades')
  if(e.stock||h.stock||f.errand)link(c,add,'orders',f.errand?'Review the delivery':'Take a delivery contract','orders',f.errand?'Check the deadline or return the goods.':'Sell workshop goods in another town.','Household trades')
}
const classes=['craft','craft','heart','wild','lore','heart','guile','blade']
export function study(c,add) {
  const f=c.f,h=current(c)
  const damp=!sheltered(h)&&badWeather(c,h)?'Wait for dry weather or provide a parlour or schoolroom.':''
  for(const k of h.staff) if(count(h,'class')&&staffed(h,k) && f.staffXP[k]>=4) add('mentor'+k,'Learn '+classes[k]+' from '+staff[k][0],{hours:4,group:'Lessons',
    hint:'Three lessons for 4 XP. Once per worker.',disabled:f.trained.includes(k)?'Already learned':h.train<3?'Need 3 lessons':''},()=>{
    h.train-=3;f.trained.push(k);c.xp(classes[k],4)
    c.log(staff[k][0]+' arrives with the tools of the trade and a small bundle of mistakes to look over.')
    if(f.trained.length>=3) mark(c,'student','Learned from three members of the household')
  })
  for(const skill of ['lore','heart','craft']) add('teach'+skill,'Lead a '+skill+' class',{hours:3,group:'Lessons',disabled:damp||(h.train<2?'Need 2 lessons':''),
    hint:'Spend two stored lessons. Earn 2 XP.'},()=>{
    h.train-=2;c.xp(skill,2);c.log('You learn a great deal by trying to explain it to a roomful of other people.')
  })
}

const freight=[
 ['quay','Six shutters for the ferry',2,5],['mine','Ladders for the cutting',3,8],['free','A set of packing cases',4,12],
 ['high','Shoring for an ice cellar',4,14],['still','A chest of drawers',5,18],['spire','Bell frames for the tower',5,20]
]
export const delivery=c=>c.f.errand
const payment=(c,e)=>c.hour<=e.deadline?e.fee:Math.floor(e.fee/2)
export function orderNote(c){
  const e=delivery(c),fee=payment(c,e),share=allocation(c.f.houses[e.from],fee)
  return 'Deliver to '+c.place(e.at).name+' · '+(fee-share)+' coin to you'+(share?', '+share+' to tenants':'')+' · '+(c.hour>e.deadline?'late, half fee':(e.deadline-c.hour)+'h left')+'.'
}
export function orderScene(c) {
  const e=delivery(c)
  if(e) return e.name+' · '+orderNote(c)+(c.hour<=e.deadline?' Late deliveries earn half.':'')
  return 'Available stock '+current(c).stock+'. Carry one commission at a time. Deliver at the named public place within 48h. Late work earns half.'
}
export function orders(c,add) {
  const f=c.f,h=current(c)
  if(f.errand) {
    add('cancel','Return the consignment',{group:'Deliveries',disabled:h.at!==f.errand.from?'Return to '+sites[f.errand.from][0]:'',
      hint:'Return goods to stores. Any excess over twelve is lost.'},()=>{
      h.stock=Math.min(12,h.stock+f.errand.qty);f.errand=null;c.log('The cases go back to the yard.')
    })
    return
  }
  freight.forEach(([at,name,qty,fee],i)=>{
    if(at===h.at) return
    const order=add('order'+i,name,{group:'Deliveries',disabled:h.stock<qty?'Need '+qty+' goods':'',
      hint:qty+' goods · '+c.place(at).name+' · '+fee+' coin.'+(h.tenure==='trust'?' Split with the tenants on delivery.':'')},()=>{
      h.stock-=qty; f.errand={name,at,qty,fee,from:h.at,deadline:c.hour+order.hours+48}
      c.log('The cases are roped and the address written out twice. Deliver at '+c.place(at).name+'.')
    })
  })
}
export function handover(c,add) {
  const f=c.f,o=f.errand
  if(!o || c.at!==o.at) return
  const fee=payment(c,o)
  const h=f.houses[o.from],share=allocation(h,fee)
  add('deliver','Deliver to '+c.place(o.at).name,{hint:o.name+' · '+(fee-share)+' coin to your purse.'+(share?' Tenants’ box gets '+share+'.':'')},()=>{
    setAside(h,fee);c.give('coin',fee-share);f.errand=null;c.xp('craft',1)
    c.log('The buyer runs a thumb along the edge of a joint, counts out '+fee+' coin and asks how soon you can make another set.'+(share?' You send '+share+' to the tenants.':''))
    if(!f.badges.includes(o.at)) f.badges.push(o.at)
    if(f.badges.length>=3 && mark(c,'trade','Supplied goods to three towns')) c.give('deedsBundle')
  })
}
