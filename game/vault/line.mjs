// A single private place keeps the long office menu off the public map. L.here
// records the physical branch, L.at the one under review. Route surveys start
// at the parent. Ordinary atlas arrivals can commission an alternative survey.
import { towns,ports,branches,trained,ready,modes,trust,chose,charter } from './offices.mjs'
import { climateAt,climateText,depart,crossingText,travel,length,loadLimit } from './road.mjs'
import { dispatch,fleet,capacity,fleetText,logistics,stoppage } from './freight.mjs'
import { politics,council } from './politics.mjs'
import { marketText,market,concession,localCase,civil,head } from './commerce.mjs'
import { list,buy,page } from './rules.mjs'
import { total } from './plant.mjs'

function show(add,L,id,label,hint='',group='Upper road') {
  add('line'+id,label,{group,hint,hours:0},()=>{L.page=id;L.focus=0})
}
function office(c,i) {
  const L=c.f.line
  L.here=i;L.at=i||1;L.page=i?'branch':'map';L.focus=0;c.move('vaultline')
}
export function foundOffice(c,add) {
  const f=c.f
  if(!f.line)add('signline','Open the surface office',{hours:1,group:'Surface office',hint:'Map trade roads, sell your work abroad and administer a company of your own.'},()=>{
    f.line=charter()
    office(c,0)
    c.log('There is an old road out of Smallbeer. Hired dwarves built the greater part of it before the famine. Long afterwards there were families in the town who remembered the names of the places at the far end. Bela brings you eighteen silver in a clay pot. “Subscriptions,” she says. “You can go and see for yourself.”')
    c.mark('line','Opened a road office at Smallbeer')
  })
  else add('line','Upper road · surface office',{hours:0,group:'Surface office',hint:f.line.money+' treasury · '+branches(f.line).length+'/7 offices · '+f.line.convoys.length+' on the road.'},()=>office(c,0))
}
export function enterOffice(c,add) {
  const L=c.f.line,h=ports.indexOf(c.at)
  if(!L||h<0)return
  if(h&&!ready(L,towns[h].parent))return
  add('office','Smallbeer · '+(h?towns[h].name:'road office'),{hours:0,group:'Smallbeer',
    hint:h&&L.stations[h].opened?'Trade, study local work and travel on the company roads.':'Visit the office of the upper road.'},()=>office(c,h))
}
function status(L,i) {
  const r=L.stations[i],t=towns[i]
  return r.opened?[modes[r.mode],'trust '+r.trust,'anger '+r.anger,'road '+r.road+'/3',r.supply+' reserve',r.trained?'trained':'',r.trips+' returns'].filter(Boolean).join(' · '):
    r.survey?'Survey complete. Open an office in person.':ready(L,t.parent)?'Survey from '+towns[t.parent].name+' or visit by atlas.':'First open '+towns[t.parent].name+'.'
}
export function roadText(c) {
  const f=c.f,L=f.line
  if(L.van)return crossingText(c)
  const i=L.at,t=towns[i],r=L.stations[i],w=climateAt(c,i)
  const summary='At '+towns[L.here].name+' · '+L.money+' treasury · '+L.convoys.length+'/'+capacity(f)+' convoys · assessment in '+(3-L.round%3)
  const prefix=t.name+' · '+status(L,i)
  let text
  switch(L.page) {
    case 'map':text=(!branches(L).length?towns[0].intro+'\n\nFirst survey Houndfell or the Red Cantons. Take the road party from Smallbeer or visit by ordinary atlas roads. The company clock advances only on the watch horn.':'Select an office to inspect. Travel there to trade and study, or dispatch freight from here. The horn at Smallbeer advances all routes.')+
      (L.log.length?'\n\n'+L.log.slice(0,2).join(' / '):'');break
    case 'branch':text=[prefix,climateText(w),head(L,i)+'. '+t.intro,
      r.opened?'Two silver wages per company office or four income per grant at assessment. A compact at four trust builds reserves. At six anger this route closes.':
      r.survey?'Compacts require local trust. Office rent comes out of the treasury. A Crown grant pays at once but is likely to provoke a strike.':
      'This route takes '+length(L,i)+' stages. Provisions per survey · '+loadLimit(c)+'.'].join('\n\n');break
    case 'book':text=[t.history,r.trained?t.lesson:'',r.case?t.choices.find(a=>a[2]===r.case).slice(3).join(' '):''].filter(Boolean).join('\n\n');break
    case 'dispatch':text=prefix+'\n\n'+logistics(c,i);break
    case 'fleet':text=fleetText(c);break
    case 'case':text=prefix+'\n\n'+t.case;break
    case 'market':text=prefix+'\n\n'+marketText(c);break
    case 'works':text=prefix+'\n\nEach road improvement reduces convoy risk. At level two the crossing shortens. At three the whole company can field one more team. A station has room for one building.';break
    case 'council':text=politics(c);break
    case 'ledger':text=L.log.slice(L.focus,L.focus+5).join('\n\n')||'No entries.';break
    case 'bank':text='Surveys and contracts take stock from C1. The treasury pays for dispatches, administration and wages. Receipts from a shipment are credited on return. Overdue wages bring pickets. Personal coin stays in your pocket unless you transfer it.';break
  }
  return [summary,text,['dispatch','works','branch','case'].includes(L.page)?'Gate · '+list(f.stock):''].filter(Boolean).join('\n\n')
}
function report(c,add) {
  const f=c.f,L=f.line,i=L.at,r=L.stations[i],t=towns[i],here=L.here===i
  const parent=ready(L,t.parent)
  if(!r.survey&&parent) {
    if(L.here===t.parent)
      buy(c,add,'depart','Survey the road to '+t.name,'Road party',{meals:3},
        'Lead a wagon from here. '+length(L,i)+' stages. Provisions '+loadLimit(c)+'.',()=>depart(c,i))
    if(here) {
      const expert=total(c,'lore','sight')>=5
      add('localmap','Commission a local survey',{group:'Road party',hours:expert?2:5,cost:expert?{}:{coin:5},
        hint:'Lore and sight at five waives the fee.'},()=>{
          r.survey=true;trust(r,1);c.xp('lore',2);c.mark('map'+i,'Mapped the high road to '+t.name)
          c.log('An afternoon of bearings from the top of the toll house. Near the pass you find the old route by the line of pale stones worn round on the uphill side.')
        })
    }
  }
  if(!r.opened&&here&&r.survey)concession(c,add)
  if(r.opened) {
    show(add,L,'dispatch','Dispatch freight','Send a company wagon.','Station')
    show(add,L,'works','Engineering','Roads, buildings, reform and strike settlement.','Station')
    if(here) {
      show(add,L,'market','Local exchange','Sell parts, apprentice or fill a district order.','Station')
      if(!r.case)show(add,L,'case','Hear the local case','A permanent decision.','Station')
    } else {
      const blocked=stoppage(L,i)
      add('passage','Take the stage to '+t.name,{group:'Travel',hours:r.road>=2?1:t.length,
        hint:'Board at this office. Costs one treasury silver.',disabled:blocked?'Picket at '+towns[blocked].name:!L.money?'Treasury empty':''},()=>{
          L.money--;office(c,i)
          c.log('The clerk holds the step for the last passenger. When the door opens again you can smell the fires of '+t.name+'.')
        })
    }
  }
  show(add,L,'book','Local history',t.head+' and '+t.nation+'.','Station')
  if(!here&&L.here!==t.parent&&t.parent&&parent&&!r.survey)
    add('uplink','Inspect parent · '+towns[t.parent].name,{group:'Station',hours:0},()=>{L.at=t.parent})
}
function bank(c,add) {
  const L=c.f.line
  for(const n of [1,10]) {
    add('deposit'+n,'Deposit '+n,{group:'Treasury',cost:{coin:n},hours:0},()=>{L.money+=n;c.log('Silver in the company box.')})
    add('draw'+n,'Draw '+n,{group:'Treasury',hours:0,disabled:L.money<n?'Treasury short':''},()=>{
      L.money-=n;c.give('coin',n);c.log('The clerk weighs the silver into your palm.')
    })
  }
  if(chose(L,'audit')&&L.audit!==L.round)add('audit','Audit the rents',{group:'Treasury',hours:2,hint:'Recover one treasury per office, once a watch.'},()=>{
    L.money+=branches(L).length;L.audit=L.round;c.log('A difference of exactly one silver on each rent roll. A curious coincidence.')
  })
}
export function lineActions(c,add) {
  const f=c.f,L=f.line
  if(L.van){travel(c,add);return}
  if(L.page!=='map')show(add,L,'map','Road map')
  if(['book','market','dispatch','works','case'].includes(L.page))show(add,L,'branch',towns[L.at].name+' office')
  if(L.page==='map') {
    for(let i=1;i<towns.length;i++)add('station'+i,towns[i].name+(stoppage(L,i)?' · blocked':''),{group:'Stations',hours:0,hint:status(L,i)},()=>{L.at=i;L.page='branch'})
    show(add,L,'council','Assembly',L.issue?'A case is waiting.':'Laws and constitutions.','Administration')
    show(add,L,'ledger','Road book','Last twenty dispatches.','Administration')
  }
  if(L.page!=='bank')show(add,L,'bank','Treasury')
  if(L.page!=='fleet'&&L.convoys.length)show(add,L,'fleet','Dispatches',L.convoys.some(b=>b.stuck)?'A team needs help.':'Appointments, risks and relief.')
  if(L.page==='ledger')for(let i=0;i<L.log.length;i+=5)
    add('entries'+i,'Entries '+(i+1)+'–'+Math.min(L.log.length,i+5),{hours:0,group:'Road book'},()=>{L.focus=i})
  if(L.page==='branch')report(c,add)
  if(L.page==='dispatch')dispatch(c,add)
  if(L.page==='works')civil(c,add)
  if(L.page==='market')market(c,add)
  if(L.page==='case')localCase(c,add)
  if(L.page==='bank')bank(c,add)
  if(L.page==='fleet')fleet(c,add)
  if(L.page==='council')council(c,add)
  if(L.here)add('outpost','Step out at '+towns[L.here].name,{group:'Travel',hours:0},()=>{
    c.move(towns[L.here].place);c.log('You come out in the middle of the morning change of teams.')
  })
  add('homeward',L.here?'Travel home to Smallbeer':'Back to Smallbeer',{group:'Travel',hours:L.here?towns[L.here].length:0},()=>{
    c.move('smallbeer');f.page='desk';L.here=0
    c.log('You cross the kitchen with a little parcel of letters under one arm.')
  })
}
