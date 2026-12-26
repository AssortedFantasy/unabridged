import {folk,roads,promises,provision,peopleIn,meetings} from './saltwich.mjs'
import {diveDoor} from './wrack.mjs'
import {returnScene,returnActions,cupboard} from './visits.mjs'

// Home, work and passage kept locally supply separate jobs below. An oath
// kept in the wider world instead opens an agency for the rest of that queue.
const agencies={H:'vine',W:'free',P:'rim'}
const site=k=>({H:'Red Cantons',W:'Free City of Lorn',P:'Rimhaven'})[k]
const place={H:'Find a room',W:'Arrange a trade',P:'Book a berth'}
const letter={H:'The rented house',W:'The new trade',P:'The outward ship'}
const office={H:'A room over a viner’s shop. Little beds, red and green grapes trained round the window, the sound of a cart climbing the hill.',
  W:'The first thing to make in the new workshop is a stamp. There are sixteen very small letters to cut round the edge.',
  P:'The captain makes up a berth on the east side. In the morning the sleeper can watch the last of the island go down.'}
const local={H:'An old couple on the hill have taken down their sign. In the morning a shirt hangs out of the high window and somebody is singing.',
  W:'The joiner takes a stranger’s hands and looks at them front and back. “That’s a trade if ever I saw one. Come in.”',
  P:'The little boat goes all the way down one bank of the river and back up the other. It takes a whole week to do the round.'}
const pulse=q=>Object.keys(q.orders).length===16
const pair=i=>Math.min(i,folk[i].pal)
const ready=(q,i)=>[i,folk[i].pal].every(j=>q.done.includes(j)&&q.trunks.includes(j))
const unfinished=(q,k)=>folk.filter(p=>q.orders[p.i]===k&&!q.done.includes(p.i))
const homeCount=(q,k)=>q.done.filter(i=>q.orders[i]===k&&!q.away.includes(i)).length
const extra=(c,k)=>k==='P'?c.done('cousins:launch'):c.done('cousins:school')
const crew=(q,k)=>Math.min(3,Math.ceil(homeCount(q,k)/2))
function supply(c,p,away=false){
  const q=c.f.chair,k=q.orders[p.i]
  q.done.push(p.i)
  if(q.forward===p.i)q.forward=null
  if(away)q.away.push(p.i)
  c.log(p.name+' · '+promises[k]+'. '+(away?office[k]:local[k]))
  if(q.done.length===16){
    c.mark('kept','Kept sixteen promises to Saltwich')
    c.give('pairSeal')
    c.log('Joa draws a line under the last entry and turns the register over. On the back are sixteen drawings of the same chair seen from sixteen different places. They give you the porter’s seal.')
  }
}
function unpack(c,p){
  const q=c.f.chair
  if(q.opened.includes(p.i))return
  q.opened.push(p.i)
  c.give(p.item,2)
  c.log(p.name+' opens the trunk. '+p.story+' A gift · 2 '+c.item(p.item).name+'.')
}
export function visitAgency(c,add){
  const q=c.f.chair
  if(!q||q.trial||!pulse(q))return
  const k=Object.keys(agencies).find(j=>agencies[j]===c.at)
  if(!k||!unfinished(q,k).length)return
  const i=q.forward
  if(i==null||q.orders[i]!==k||q.done.includes(i))return
  const guests=unfinished(q,k)
  add('saltwichOffice',place[k]+' for '+folk[i].name,{group:'People of Saltwich',hours:2,hint:'Keep '+guests.length+' promises here, gain '+guests.length*2+' coin. These guests will live away and won’t crew dives.'},()=>{
    for(const p of guests)supply(c,p,true)
    c.give('coin',guests.length*2);c.xp('heart',2)
    c.log('The desk at '+site(k)+' has passed all the names on the list. An agency fee of '+guests.length*2+' coin.')
    q.forward=null
  })
}
const profile=(q,i)=>[
  folk[i].name+', '+folk[i].trade+' · '+promises[q.orders[i]]+(q.done.includes(i)?q.away.includes(i)?' at '+site(q.orders[i]):' here':' owed'),
  (q.trunks.includes(i)?q.opened.includes(i)?'Opened':'Saved':'Under water')+' · '+folk[i].trunk,
  'Find '+folk[folk[i].pal].name+(ready(q,i)?q.met.includes(pair(i))?' · met':' · ready':'')
].join('. ')
function route(q,i){
  q.page='person';q.person=i;q.desk=folk[i].lane
}
const list=(q,lane)=>folk.filter(p=>p.lane===lane)
export function innScene(c){
  const q=c.f.chair
  if(q.page==='visits')return returnScene(c)
  if(q.page==='person'){
    const p=folk[q.person],k=q.orders[p.i],parts=[
      profile(q,p.i),p.arrival,
      !q.done.includes(p.i)?'Keep the promise here to get help diving for trunks. Or take the whole '+promises[k]+' list to '+site(k)+' for coin.':q.away.includes(p.i)?office[k]:local[k],
      q.opened.includes(p.i)?p.story:q.trunks.includes(p.i)?'Open the trunk or bring both people and their trunks together.':'A dive can recover this trunk. Go back to the register and go below.',
      q.met.includes(pair(p.i))?meetings[pair(p.i)]:profile(q,p.pal)
    ]
    return parts.join('\n\n')
  }
  return [
    'Saltwich · '+q.done.length+'/16 promises kept · '+q.trunks.length+'/16 trunks here · '+q.met.length+'/8 reunions. '+q.dry+' came through dry.',
    'Find a guest to keep a promise, unpack or bring two people together. Bring the rest of a list to a town for coin. Keep promises locally to support dives. Each pair of local helpers gives one point, rounded up, up to three.',
    'Dive crew · home '+crew(q,'H')+' hold · work '+crew(q,'W')+' tools · passage '+crew(q,'P')+' air.',
    q.forward!=null?'Carry the '+promises[q.orders[q.forward]]+' list to '+site(q.orders[q.forward])+' on behalf of '+folk[q.forward].name+'.':'',
    'Ready to reunite · '+(folk.filter(p=>p.i<p.pal&&ready(q,p.i)&&!q.met.includes(p.i)).map(p=>p.name+' & '+folk[p.pal].name).join(', ')||'none'),
    roads[q.desk].name+' · '+list(q,q.desk).map(p=>p.name+' '+q.orders[p.i]+(q.done.includes(p.i)?' kept':' owed')).join(' · ')
  ].filter(Boolean).join('\n\n')
}
function reunion(c,i){
  const q=c.f.chair,j=folk[i].pal,n=pair(i)
  unpack(c,folk[i]);unpack(c,folk[j])
  q.met.push(n)
  c.xp('heart',2);c.log(meetings[n])
  if(q.orders[i]===q.orders[j]){
    c.give('coin',6)
    c.log('Both came on the same promise. They share the cost and return six coin.')
  }else{
    q.goodwill+=2
    c.log('Two different promises open two doors. Gain two introductions for other promises or supplies for dives.')
  }
  if(q.met.length===8){
    c.mark('reunions','Put Saltwich back together in pairs')
    c.give('pairInk')
    c.log('It is decided to have a wedding. Nobody in particular wants to get married. In the end the old town is formally wedded to the new one, forever, on a sheet of paper with a little gold border. They give you the pen.')
  }
}
function person(c,add){
  const f=c.f,q=f.chair,i=q.person,p=folk[i],k=q.orders[i],j=p.pal,met=q.met.includes(pair(i))
  add('chairsDesk','Return to the register',{hours:0},()=>{q.page='desk'})
  add('chairsOther','See '+folk[j].name,{hours:0,hint:profile(q,j)},()=>route(q,j))
  if(!q.done.includes(i)){
    const group=letter[k],fast=(f.away===({H:'M',W:'S',P:'J'})[k])||c.rank(({H:'craft',W:'heart',P:'wild'})[k])>=4
    const id=provision[k]
    add('chairsLocal',place[k]+' here',{group,hours:fast?1:3,hint:'Keep this promise. Local help for dives.'},()=>{
      c.xp(({H:'craft',W:'heart',P:'wild'})[k],1)
      supply(c,p)
    })
    const guests=unfinished(q,k).filter(a=>a.i!==i)
    if(guests.length){
      const next=guests.slice(0,extra(c,k)?3:1)
      add('chairsSupply',place[k]+' for a group',{group,cost:{[id]:1},hint:'Here with '+peopleIn(next.map(a=>a.i))+'.'+(extra(c,k)?' The Nocks can take four.':'')},()=>{
        supply(c,p);for(const a of next)supply(c,a)
      })
    }
    if(q.goodwill>0&&guests.length)add('chairsFavour','Spend an introduction',{group,hint:'Keep the whole list here · '+(guests.length+1)+' guests.'},()=>{
      q.goodwill--;supply(c,p);for(const a of guests)supply(c,a)
    })
    if(q.forward!==i)add('chairsForward','Address the list to '+site(k),{group,hours:0,hint:'Deliver in person to settle the remaining '+unfinished(q,k).length+' there. Replaces any unposted list.'},()=>{
      q.forward=i
      c.log('A new list addressed to '+site(k)+'. Deliver at any time. Anyone you help before then comes off the list.')
    })
  }
  if(!q.opened.includes(i)&&q.trunks.includes(i))add('chairsOpen','Open the trunk',{hint:'Learn the story of '+p.trunk+' and get two '+c.item(p.item).name+'.'},()=>unpack(c,p))
  if(!met)add('chairsMeet','Bring '+p.name+' and '+folk[j].name+' together',{hours:2,disabled:ready(q,i)?'':'Keep both promises and have both trunks here.',hint:q.orders[i]===q.orders[j]?'Save six coin.':'Two introductions.'},()=>reunion(c,i))
}
export function innActions(c,add){
  const q=c.f.chair
  if(q.page==='person')return person(c,add)
  returnActions(c,add)
  if(q.page==='visits')return
  cupboard(c,add)
  for(const p of list(q,q.desk))add('chairsSee'+p.i,'Visit '+p.name,{group:roads[p.lane].name,hours:0,hint:profile(q,p.i)},()=>route(q,p.i))
  for(const r of roads)if(r.i!==q.desk)add('chairsRoad'+r.i,r.name,{group:'Register',hours:0,hint:peopleIn(list(q,r.i).map(p=>p.i))},()=>{q.desk=r.i})
  diveDoor(c,add)
}
