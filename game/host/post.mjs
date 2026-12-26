import {map,names,keys,scenarios,simulate} from './signals.mjs'
// post is top-level so old host saves receive it. No clock action while
// drawing routes. Only dispatch awards a story, always at most once.
export const fresh=()=>({id:'',lines:[],sel:0,done:[]})
const birds=['Ink','Pepper','Cap']
const label=(s,i)=>birds[i]+' · '+[...s].join(' ')
const flight=p=>p.lines[p.sel]
const desc='F field · M marsh · H hall · B hill · L lock · P square · C cut · R Redoubt'
const stories=f=>Object.entries(scenarios(f)).filter(([k])=>!f.post.done.includes(k))
const more=(f,k)=>k==='fire'&&!f.post.done.length?'Complete one flight.':k==='mirror'&&!f.post.done.includes('relay')?'Deliver the lead egg.':k==='last'&&f.post.done.length<2?'Complete two flights.':''
export const items={
 hostFeather:{name:'Ladder feather',desc:'Its shadow touches the ground on both sides of the glass. Take to the Windward Steps.',slot:'offhand',traits:{sight:2,spirit:2},tags:'feather glass'},
 hostClock:{name:'Crow clock',desc:'It has eight hands and one hour. All the hands point home.',slot:'charm',traits:{focus:3,guile:1},tags:'tool metal'}
}
export function visit(c,add){
 if(!c.f.started)return
 add('loft','Climb the iron rookery',{group:'The black post',hours:0,hint:'Fly the same lost day with several birds. Win help for the campaign. Time in the rookery costs no watches.'},()=>{
   c.move('hostLoft')
   c.log('A crow brings in a little lead man in the act of surrender. The postmistress puts him gently on the stove to dry.')
 })
}
export function scene(c){
 const f=c.f,p=f.post
 if(!p.id)return '“King struck a day out of the calendar,” says Mistress Vine. “Eight hours of daylight. A bird can fly from dawn, come back and tell a second bird what to do at the same dawn. We get it right before I let them go.”\n\n'+p.done.length+' of six dispatched.'+(!f.end?' Settle the war for the final flight.':'')
 const q=scenarios(f)[p.id],{ok,report}=simulate(q,p.lines)
 return [q.name+' · '+q.duration+' hours\n'+q.goal,
   'Start then hours 1–'+q.duration+'. Short lines stay on their last perch.\n'+p.lines.map((s,i)=>(p.sel===i?'► ':'')+label(s,i)).join('\n'),
   report+(ok?'\nReady to dispatch.':''),desc].join('\n\n')
}
function finish(c,q){
 const f=c.f,p=f.post,k=p.id
 p.done.push(k)
 if(p.done.length===1)c.mark('flight','Sent a bird through the cancelled day')
 c.mark('post'+k,q.name)
 if(k==='mirror')c.give('hostFeather')
 if(k==='last')c.give('hostClock')
 c.xp(k==='hunt'?'wild':k==='last'?'heart':'lore',2)
 c.give('coin',3)
 c.log(q.result+'\n\n'+q.gift)
 p.lines=[];p.id=''
 if(p.done.length===6){
   c.mark('post','Delivered the last letter of yesterday')
   c.give('gem')
   c.log('The little lead men salute as the last bird comes in. Mistress Vine sits a long time looking at the place where they stood upon the stove.')
 }
}
function menu(c,add){
 const f=c.f,p=f.post
 for(const [k,q] of stories(f))add('fly'+k,q.name,{group:'The missing day',hours:0,hint:q.gift,disabled:more(f,k)},()=>{
   p.id=k;p.lines=[...q.start];p.sel=0;c.log(q.intro)
 })
 if(p.done.length)add('dispatches','Read the delivered post',{hours:0},()=>{
   const jobs=scenarios(f)
   c.log(p.done.map(k=>jobs[k].name+' · '+jobs[k].gift).join('\n'))
 })
}
export function actions(c,add){
 const f=c.f,p=f.post
 if(!p.id)return menu(c,add)
 const q=scenarios(f)[p.id],line=flight(p),i=p.sel,x=line.at(-1)
 const result=simulate(q,p.lines)
 if(result.ok)add('sendpost','Dispatch all birds',{hours:2,hint:q.gift},()=>finish(c,q))
 if(line.length<=q.duration){
   const targets=x+map[x]
   const extra=c.done('banner:bird')?'RCPLBHMF'[keys.indexOf(x)]:''
   for(const y of targets+(targets.includes(extra)?'':extra)){
     const next=p.lines.slice();next[i]+=y
     const peek=simulate(q,next)
     add('wing'+y,(y===x?'Wait at ':targets.includes(y)?'Fly to ':'Ride the gull to ')+names[y]+' · '+y,
       {group:birds[i]+' · hour '+line.length,hours:0,hint:peek.ok?'Ready to dispatch.':peek.report},()=>{
       p.lines=next;c.log(birds[i]+' · '+names[y]+' at hour '+line.length+'.')
     })
   }
 }
 for(const [j,s] of p.lines.entries())if(j!==i)add('bird'+j,'Plan for '+birds[j],{group:'Flight lines',hours:0,hint:label(s,j)},()=>{
   p.sel=j;c.log('Mistress Vine puts '+birds[j]+' on your glove.')
 })
 if(line.length>1){
   add('unfly','Undo '+birds[i]+'’s last hour',{group:'Flight lines',hours:0},()=>{p.lines[i]=line.slice(0,-1);c.log('One lead counter back in the pot.')})
   if(line.length>2)add('clearbird','Erase '+birds[i]+'’s whole line',{group:'Flight lines',hours:0},()=>{p.lines[i]=line[0];c.log('The chalk marks come away.')})
 }
 add('airmap','Read the roads',{group:'Flight lines',hours:0},()=>{
   c.log(keys.map(k=>k+' · '+names[k]+' → '+[...map[k]].join(', ')).join('\n')+'\n\nAll lines play at the same time. Unplanned hours stay on the last perch. The hound picks the first road in the list on a shortest path.'+(c.done('banner:bird')?' The Pear gull offers reflected roads too.':''))
 })
 add('dropflight','Put this letter back',{group:'Flight lines',hours:0,hint:'Erase this plan. Walking out instead keeps your place.'},()=>{
   p.id='';p.lines=[];c.log('Mistress Vine rubs out the lines with the edge of her sleeve.')
 })
}
// A line contains only the flight commands, without the initial perch.
const run=(name,...routes)=>['host:fly'+name,...routes.flatMap((s,i)=>[
 ...(i&&s?['host:bird'+i]:[]),...[...s].map(x=>'host:wing'+x)
]),'host:sendpost']
const lock=run('lock','MLMF','BBH'),hunt=run('hunt','MFFFML','FFFFML')
const relay=run('relay','MH','HHB','BBBCR')
const fire=run('fire','RP','LMHB')
const mirror=run('mirror','MHMMMMHM','HMLRRL')
const loft=['host:loft',lock,hunt]
const rescue=['11A1AD11D1','11222333DD','221A131DD1'].flatMap(path=>['host:stove',...[...path].map(x=>'host:grate'+x)])
export function replays(enter,siege,requisition,compact){
 return [
   {name:'three parcels saved for the homecomings',steps:[compact,'host:loft',lock,relay,fire,'host:down','go:court','go:free','go:quay','go:market','buy:wood','buy:ore','go:quay','go:free','go:court','go:hostYard','host:aidmarsh','host:aidmill','host:aidhill'],check:c=>c.has('hostToken')&&c.has('bread')},
   {name:'the kennel dog follows the missing',steps:[siege,'host:recall','host:loft',hunt,'host:down','go:hostTent','host:missingbow','host:trail'],check:c=>c.f.roll.recovered===1&&!c.f.wounds.bow},
   {name:'a kitchen army',steps:[enter,'host:loft',relay,mirror,'host:hob',rescue,'host:loftback','host:down','host:roster','host:hiretin','host:talk','host:bargainmill','host:takesquare','host:sendtin','host:sendhorse','host:sendbow','host:strikehold'],check:c=>c.has('hostTin')&&c.f.host.includes('tin')},
   {name:'three years in an hour',steps:[enter,loft,relay,fire,mirror,'host:down','host:talk','host:spylock','host:talk','host:spydig'],check:c=>c.f.papers.includes('dig')&&c.has('hostFeather')},
   {name:'roof of the paid towns',steps:[compact,loft,run('last','','MMFFHHP','HHBBCCR')],check:c=>c.has('hostClock')},
   {name:'night nursery',steps:[siege,'host:ward',loft,run('last','HHPPCCB','MMLLRRP','BBHHHHH')],check:c=>c.has('hostClock')},
   {name:'names exchanged',steps:[siege,'host:recall',loft,run('last','','FFMMLLR','HHPPCCP')],check:c=>c.has('hostClock')},
   {name:'a street out of time',steps:[requisition,loft,relay,fire,mirror,run('last','','LLMMFFH','RRCCBBH')],check:c=>c.done('host:post')}
 ]
}


