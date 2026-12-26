import {seasons,project,fronts,grade,losses,evacuate,lift,end} from './fire.mjs'
import {country,home,here,name,route,nearby} from './country.mjs'
const stations=Object.keys(country)
export const crew={
 wet:['Bucket line','Cool a nest one shade, or soak the ground against all incoming sparks. A doused spark leaves a permanent break.'],
 cart:['Send the long cart','Carry out a whole district. The fields can burn but nobody is left behind.'],
 draw:['Strike the dinner gong','Pull the next flight towards one particular destination. It must share a road with a red or white nest.'],
 dam:['Open a sluice','Wash two shades away at any of the water stations.']
}
const water=['quay','coast','fen','under','still','rim','jade','bone','ink']
function spare(c,r){
 const f=c.f
 let n=1
 if(f.team.includes('pilot')&&r.n%3===0)n++
 if(f.bird?.adult&&f.bird.talents.includes('bell')&&r.n%2===0)n++
 if(c.wears('weatherSeal')&&r.n%3===1)n++
 return Math.max(0,n-r.orders.length)
}
function strong(c){
 return c.rank('wild')>=3||c.trait('fire')>=2||c.wears('summerGlove')||c.f.team.includes('resin')
}
function whiteCost(c){return c.trait('guard')>=2||c.wears('summerGlove')?0:c.f.bird?.talents.includes('spur')?2:4}
function color(c,k){return name(c,k)+' '+grade[c.f.run.fire[k]]}
function arrivals(c,p){return Object.keys(p.incoming).map(k=>name(c,k)+' '+grade[p.incoming[k]]).join(', ')}
function heatOrder(r){return fronts(r).sort((a,b)=>r.fire[b]-r.fire[a])}
export function headline(c){
 const r=c.f.run
 if(!r)return ''
 const threat=heatOrder(r)
 const white=threat.filter(k=>r.fire[k]===3&&!r.rescued[k])
 const next=white.length?'Evacuate '+white.slice(0,3).map(k=>name(c,k)).join(', ')+(white.length>3?' and '+(white.length-3)+' more':''):threat.slice(0,3).map(k=>color(c,k)).join(', ')+(threat.length>3?' + '+(threat.length-3):'')
 const signals=spare(c,r)
 return 'Flight '+(r.n+1)+'/'+seasons[r.id].n+' in '+(r.due-c.hour)+'h · '+signals+(signals===1?' signal':' signals')+' · '+next+'.'
}
export function scene(c){
 const f=c.f,r=f.run,k=here(c)
 if(!r||f.paused)return ''
 if(!f.menu)return headline(c)
 const p=project(c,r)
 let rows=[headline(c)]
 if(f.menu==='chart'){
  for(const {k,to,p:v,w} of p.flights){
    const d=to.map(j=>name(c,j)+(r.breaks[j]?' ×':'')).join(', ')
    const fate=v===3?'burns':grade[p.fire[k]]
    rows.push(name(c,k)+' · '+grade[v]+' → '+fate+(r.rescued[k]?' (empty)':'')+' · '+w.kind+' '+w.temp+'° '+w.direction+w.wind+' → '+(d||'no sparks'))
  }
  if(Object.keys(r.breaks).length)rows.push('Breaks · '+Object.keys(r.breaks).map(k=>name(c,k)).join(', '))
  if(Object.keys(r.burn).length)rows.push('Burned · '+Object.keys(r.burn).map(k=>name(c,k)).join(', '))
 }else{
  if(k)rows.push('Here · '+(r.burn[k]?'burnt ground':r.fire[k]?grade[r.fire[k]]+' nest':r.breaks[k]?'firebreak':'clear')+' · '+(r.rescued[k]?'evacuated':country[k].stake)+'.')
  if(p.burn.length)rows.push('Burns next · '+p.burn.map(k=>name(c,k)+(r.rescued[k]?' (empty)':'')).join(', '))
  if(p.guard.length)rows.push('Stopped · '+p.guard.map(j=>name(c,j)).join(', '))
 }
 if(Object.keys(p.incoming).length)rows.push('Sparks landing · '+arrivals(c,p))
 if(p.arrival){
   const k=p.arrival
   rows.push('Incoming flock at '+name(c,k)+(r.breaks[k]?' · stopped at the break':r.burn[k]||p.burn.includes(k)?' · no nest on burnt ground':'')+'.')
 }
 if(f.menu==='watch'&&r.n<2)rows.push('Spark → red → white → burnt. Red and white send out more sparks. A wet nest grows slowly. Stop all the nests to end the run.')
 rows.push('Lifted '+r.caught+' · lost '+losses(r).length+' · evacuated '+Object.keys(r.rescued).length+'.')
 return rows.join('\n')
}
function cool(r,k,n){
 r.fire[k]-=n
 if(r.fire[k]<=0){delete r.fire[k];r.breaks[k]=1}
}
function useCrew(c,key,k){
 const r=c.f.run
 r.orders.push(key)
 if(key==='cart')evacuate(c,r,k)
 else if(key==='draw')r.lure=k
 else if(r.fire[k])cool(r,k,key==='dam'?2:1)
 else r.breaks[k]=1
 if(key!=='cart')c.log(name(c,k)+' · '+(key==='draw'?'The gong is audible for miles.':r.fire[k]?'The nest cools to '+grade[r.fire[k]]+'.':'A clean strip of black earth. Nothing more will burn here this year.'))
 c.f.menu='watch'
 if(!fronts(r).length)end(c,r)
}
function targets(c,r,key){
 const src=heatOrder(r),p=project(c,r)
 const incoming=Object.keys(p.incoming)
 const shell=[...new Set(src.filter(k=>r.fire[k]>=2).flatMap(k=>nearby(c,k)))]
 if(key==='draw')return shell.filter(k=>!r.burn[k]&&k!==r.lure)
 const choices=[...new Set([...src,...incoming,...shell,p.arrival].filter(Boolean))].filter(k=>!r.burn[k])
 if(key==='cart')return choices.filter(k=>!r.rescued[k])
 return choices.filter(k=>!r.breaks[k]&&(key!=='dam'||water.includes(k)))
}
function orderMenu(c,add){
 const f=c.f,r=f.run,key=f.menu
 const [label,about]=crew[key]
 const list=targets(c,r,key),start=Math.min(f.page,Math.max(0,Math.floor((list.length-1)/7)*7))
 for(const k of list.slice(start,start+7)){
   const ground=r.fire[k]?grade[r.fire[k]]:r.breaks[k]?'break':'clear'
   let after=''
   if(key==='draw'){
     const {flights}=project(c,{...r,lure:k})
     const coming=flights.filter(a=>a.to.includes(k)).map(a=>name(c,a.k))
     after=coming.length?'Draws from '+coming.join(', ')+'.':'No flight reaches this road yet.'
   }else if(key==='wet'||key==='dam'){
     const left=(r.fire[k]||0)-(key==='dam'?2:1)
     after=left>0?'Cools to '+grade[left]+'.':'Makes a permanent firebreak.'+(r.fire[k]&&fronts(r).length===1?' Ends the run.':'')
   }
   add(key+k,name(c,k)+' · '+ground,{group:label,hours:0,hint:after||about},()=>useCrew(c,key,k))
 }
 if(list.length>7)add('next','More districts · '+(1+Math.floor(start/7))+'/'+Math.ceil(list.length/7),{hours:0},()=>{f.page=start+7<list.length?start+7:0})
 add('cancel','Cancel signal',{hours:0,group:label},()=>{f.menu='watch'})
}
function field(c,add,k){
 const f=c.f,r=f.run,v=r.fire[k],group='At the nest'
 if(v){
  const power=strong(c)?2:1
  const last=fronts(r).length===1
  add('quench','Beat it down with wet branches',{group,hours:1,hint:'Cool '+power+' shade'+(power>1?'s':'')+'. '+(v<=power?'Clear this ground.'+(last?' Ends the run.':''):'Keep the bird in the nest.')},()=>{
    cool(r,k,power)
    c.log('A bitter smell of green leaves. '+(r.fire[k]?'Small claws scratch in the kindling.':'You see a little stream of smoke running away through the grass.'))
    if(!fronts(r).length)end(c,r)
  })
  if(v>=2){
   const pain=v===3?whiteCost(c):0
   const tools=strong(c)||c.has('cloth')
   const cost=strong(c)?{}:{cloth:1}
   add('lift','Lift the '+grade[v]+' nest intact',{group,cost,hours:1,disabled:pain&&c.hp<=pain?'Too hurt to lift':!tools?'Bring cloth, Fire 2 or Wild 3':'',
    hint:'A firebreak and '+(v===3?'two feathers':'one feather')+' at settlement. '+(pain?'Up to '+pain+' damage. ':'')+(last?'Ends the run.':'')},()=>{
      lift(c,r,k)
      if(pain)c.hurt(pain)
      c.log('The nest is as heavy as a soaked coat. Inside the bird’s mouth you see a little landscape, and the sun coming up.')
      if(!fronts(r).length)end(c,r)
   })
  }
  if(v===1)add('fan','Feed a twist of dry grass',{group,hours:0,hint:'Turn the spark red so you can lift it. It can now spread.'},()=>{
    r.fire[k]=2;c.log('A red beak appears in the nest.')
  })
 }
 if(!r.rescued[k]&&!r.burn[k]&&!r.breaks[k]){
   const quick=c.rank('heart')>=3||c.f.team.includes('cart')
   add('evacuate','Lead out '+country[k].stake,{group,hours:quick?1:2,hint:'They leave at once. The land may still burn.'},()=>evacuate(c,r,k))
 }
 if(!r.burn[k]&&!v&&!r.breaks[k]){
   add('clear','Cut a bare ring at '+name(c,k),{group,hours:c.rank('craft')>=3||c.trait('might')>=2?1:2,hint:'Work begins immediately. No more sparks can land here.'},()=>{
     r.breaks[k]=1;c.log('A black circle wide enough for two men to wrestle in.')
   })
 }
 if(!r.burn[k]&&!r.breaks[k]&&!v&&c.has('oil')){
   add('backfire','Set a counterfire',{group,hours:1,cost:{oil:1},hint:'Light a red nest and lure flights to it. A dangerous way to divert a flock.'},()=>{
     r.fire[k]=2;r.lure=k;c.log('The fire goes out from you in a perfect fan. Far away heads turn.')
   })
 }
}
export function actions(c,add){
 const f=c.f,r=f.run,k=here(c)
 if(f.paused){
    if(k)add('resume','Resume the summer watch',{hours:0,hint:'The next flight is in '+(r.due-c.hour)+'h.'},()=>{f.paused=false;f.menu='watch'})
    return
 }
 if(!f.menu){add('open','Open the fire chart',{hours:0,hint:'Signal a crew or pause the migration.'},()=>{f.menu='watch'});return}
 if(crew[f.menu]&&spare(c,r)>0){orderMenu(c,add);return}
 if(f.menu==='march'){
   const from=k||'fell'
   for(const d of heatOrder(r).filter(d=>d!==k)){
     const path=route(c,from,d),road=path.map(z=>name(c,z)).join(' → ')
     const step=path[0]
     if(!step)continue
     add('step'+d,'Towards '+color(c,d),{group:'Fire roads',disabled:!k?'Rejoin the main roads':'',hint:road+' · ride one leg in 1h.'},()=>{
       c.move(step);c.log('You pass the red pennant at '+name(c,step)+'.')
     })
   }
   add('stay','Back to signals',{hours:0},()=>{f.menu='watch'})
   return
 }
 const group='Fire watch'
 if(k)field(c,add,k)
 if(spare(c,r)>0){
   for(const [id,[label,hint]] of Object.entries(crew)){
     if(id==='dam'&&!f.team.includes('river'))continue
     if((id==='draw'||id==='dam')&&r.orders.includes(id))continue
     if(!targets(c,r,id).length)continue
     add('call'+id,label,{group:'Signal a crew · '+spare(c,r)+' left',hours:0,hint},()=>{f.menu=id;f.page=0})
   }
 }
 const delay=r.due-c.hour
 if(k&&fronts(r).some(j=>j!==k))add('march','Ride towards a fire',{group,hours:0,hint:'See distances and ride one road.'},()=>{f.menu='march'})
 add('wait','Wait for flight '+(r.n+1),{scheduled:true,hours:delay,group,hint:'Due in '+delay+'h.'},()=>{c.log('The bells begin at the western edge of the world.')})
 const full=f.menu==='chart'
 add('detail',full?'Fold the wind chart':'Show every flight and wind',{group,hours:0},()=>{f.menu=full?'watch':'chart'})
 add('small','Put the chart away',{group,hours:0,hint:'Flights continue.'},()=>{f.menu=''})
 add('pause','Pause the migration',{group,hours:0,hint:'Freeze the whole watch. Resume at any of the 32 public stations.'},()=>{
   f.paused=true;c.log('Bee closes the shutters. The birds hang in the air like old clothes on a line.')
 })
}
