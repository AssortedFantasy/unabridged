import {weather} from '../weather/climate.mjs'
import {nearby,country,along,name} from './country.mjs'

// Each nest sends its young down its hottest roads before growing old.
// A shared pure projection drives the board, journal and actual simulation.
export const seasons={
  first:{title:'The first kite',beat:4,n:6,fire:{fell:2},pay:12,
   story:'One small red kite is trapped in a fold of the hills. It is trying to hatch. You have four hours between flights. Try the bucket line, or unpick an old flag here to lift the nest intact.'},
  twins:{title:'The trotting fires',beat:3,n:9,fire:{pass:2,free:2},pay:26,
   story:'Two married birds come up the stairs of Lorn and over the pass. Their careless courtship has already burned three holes in the map. Every collision makes twins.'},
  deep:{title:'An oil sea',beat:3,n:10,fire:{under:3,coast:1,bone:2},pay:38,
   story:'A black bird hatches in the hold of an oil ship. A wet wing throws sparks farther. Look for the wake curling round towards the Jade Estuary.'},
  autumn:{title:'The blue molt',beat:2,n:12,fire:{orchard:2,clock:3,woods:2},pay:50,
   story:'The blue migrants only have a day to cross the world. If you clear the last nest the scattered birds will take heart and settle. Otherwise more blow in after flights three, six and nine.',surges:{3:'still',6:'vine',9:'red'}},
  mother:{title:'Mother of summers',beat:3,n:12,fire:{sky:3,spire:3,steppe:2,green:1},pay:72,
   story:'They are all coming home. The old bird will land on Houndfell after flight four and go up again after flight eight from the Meridian. To bring her down alive lift one of those nests when it is white.',surges:{4:'fell',8:'clock'}},
  wild:{title:'A wild year',beat:2,n:14,pay:84,story:'A new sky for every year. Four fires, three arrivals, and the bell every two hours.'}
}
export const grade=['','spark','red','white']
export const fronts=r=>Object.keys(r.fire)
export function openRun(c,id){
 const rule=seasons[id]
 let fire={...rule.fire},surges={...rule.surges}
 if(id==='wild'){
   const pool=Object.keys(country)
   const draw=()=>pool.splice(c.rand(pool.length),1)[0]
   for(let i=0;i<4;i++)fire[draw()]=i<2?3:2
   for(const n of [3,6,9])surges[n]=draw()
 }
 return {id,fire,surges,n:0,due:c.hour+rule.beat,burn:{},breaks:{},rescued:{},orders:[],lure:null,
  saved:0,caught:0,white:0,stopped:0,river:0,first:null,remark:'',mother:false,high:fronts({fire}).length}
}
const targets=(c,r,k,w)=>{
 const dirs=nearby(c,k).filter(d=>!r.burn[d])
 const rank=d=>100*Number(r.lure===d)+along(k,d,w.direction)*(1+w.wind)+
   (r.fire[d]?r.id==='twins'?7:-4:0)+(c.f.land[d]==='wild'?3:0)
 return dirs.sort((a,b)=>rank(b)-rank(a)||a.localeCompare(b,'en'))
}
export function project(c,r){
 const fire={},strikes={},incoming={},burn=[],guard=[],flights=[]
 const wave=r.n+1,rule=seasons[r.id]
 function hit(k,n){
   if(r.breaks[k]){guard.push(k);return}
   if(r.burn[k])return
   strikes[k]=(strikes[k]||0)+n
 }
 for(const [k,p] of Object.entries(r.fire)){
   const w=weather(c,k,r.due)
   const wet=w.wet&&r.id!=='deep'
   const growth=wet&&p<3?0:1
   const size=p===1?0:p-1+(w.heat||w.wind>=4||w.wet&&r.id==='deep'?1:0)-(wet?1:0)
   const to=targets(c,r,k,w).slice(0,Math.max(0,size))
   flights.push({k,p,to,w})
   for(const d of to)hit(d,1)
   if(p===3)burn.push(k)
   else fire[k]=p+growth
 }
 const arrival=r.surges[wave]
 if(arrival)hit(arrival,3)
 for(const [k,n] of Object.entries(strikes))if(!burn.includes(k)){
   const add=r.id==='twins'&&n>1?3:n
   const prev=fire[k]||0
   fire[k]=Math.min(3,prev+add)
   if(fire[k]!==prev)incoming[k]=fire[k]
 }
 return {flights,burn,incoming,fire,guard,arrival,final:wave>=rule.n||!Object.keys(fire).length}
}
// Weather pots and insurance wires can overlap several flights. Read only the
// open watch. Stop at the first changed nest, before our two skies diverge.
export function fireForecast(c,proposed,start,end){
 const f=c.state.flags.summer
 if(!f?.run||!f.menu||f.paused)return ''
 const now={state:c.state,f,place:c.place},next={...now,state:proposed}
 const r={...f.run,burn:{...f.run.burn}}
 while(r.due<end){
   const p=project(now,r)
   if(start<=r.due){
     const q=project(next,r)
     const diff=Object.keys({...p.fire,...q.fire}).filter(k=>p.fire[k]!==q.fire[k])
     if(diff.length){
       const labels=diff.slice(0,3).map(k=>name(c,k)+' '+(grade[p.fire[k]]||'clear')+' → '+(grade[q.fire[k]]||'clear'))
       return ' Without further orders, fire flight '+(r.n+1)+' · '+labels.join(', ')+(diff.length>3?' + '+(diff.length-3):'')+'.'
     }
   }
   if(p.final)break
   for(const k of p.burn)r.burn[k]=1
   r.n++;r.due+=seasons[r.id].beat;r.fire=p.fire;r.lure=null
 }
 return ''
}
export const losses=r=>Object.keys(r.burn).filter(k=>!r.rescued[k])
export const protectedCount=r=>Object.keys(r.burn).length-losses(r).length
export function evacuate(c,r,k){
 if(r.rescued[k])return
 r.rescued[k]=1
 c.log(country[k].save)
}
export function lift(c,r,k){
 const v=r.fire[k]
 delete r.fire[k]
 r.caught++
 if(v===3){
   r.white++
   if(r.id==='mother'&&((k==='fell'&&r.n>=4&&r.n<8)||(k==='clock'&&r.n>=8))){
     c.log('There is a hand inside the glove. It is holding yours. The oldest living summer looks at you through the gaps between your fingers.')
     r.mother=true
   }
 }
 r.first??=k
 r.breaks[k]=1
}
export function end(c,r){
 const f=c.f, lost=losses(r),safe=protectedCount(r),burned=Object.keys(r.burn).length
 const rule=seasons[r.id],out=!fronts(r).length
 for(const k of lost){
   if(!f.ruins[k])f.ruins[k]={year:f.year,was:f.land[k]||''}
   delete f.land[k]
 }
 for(const k of Object.keys(r.burn))if(r.rescued[k]&&!f.ruins[k]&&!f.land[k])f.land[k]='meadow'
 const wage=Math.max(0,Math.floor(rule.pay*(out?1:.5))-lost.length*5)+safe*2+r.caught*2
 const stars=Number(lost.length===0)+Number(out)+Number(lost.length===0&&burned===0&&out)
 const returned=Object.keys(r.rescued).length-safe
 const line=rule.title+' · '+(out?'contained':'migration passed')+' · '+burned+' burnt ('+safe+' evacuated, '+lost.length+' lost)'+(returned?' · '+returned+' evacuated and returned home':'')+' · '+r.caught+(r.caught===1?' nest':' nests')+' lifted · '+wage+' coin.'
 if(wage)c.give('coin',wage)
 if(safe)c.xp('heart',safe)
 if(out)c.xp('wild',2)
 if(r.caught)c.give('summerPin',r.caught+r.white)
 f.report={line,first:r.first,caught:r.caught,white:r.white,lost,safe,stars,year:f.year,id:r.id,mother:r.mother}
 f.best[r.id]=Math.max(f.best[r.id]||0,stars)
 f.lives+=safe;f.taken+=r.caught;f.totalLost+=lost.length
 f.run=null;f.menu='result';f.paused=false;f.next=c.hour+12
 c.log(line)
 if(out&&burned===0)c.mark('clean','Not a roof gone')
 if(safe)c.mark('escort','A crowd at the river')
 if(r.mother){f.mother=true;c.mark('hand','The hand in the glove')}
 if(!f.egg&&!f.bird&&r.first){
   f.egg={home:r.first,white:r.white>0,year:f.year}
   c.log('One last egg. It beats very slowly in your breast pocket. Bee has a warming drawer back at the watch house.')
 }
 if(lost.length)c.log('On the steps at '+name(c,lost[0])+', '+country[lost[0]].keeper+' chalks up a list of what is needed. You can go back.')
 if(!out)c.log('The leading bird turns in the air. The others rise after her. There is half a day of cold before the sun comes back.')
}
function flight(c,r){
 const {fire,burn,incoming,guard,arrival,final}=project(c,r)
 r.n++
 let events=[]
 for(const k of burn){
   r.burn[k]=1
   events.push(name(c,k)+(r.rescued[k]?' cleared':' lost'))
 }
 if(arrival)events.push('arrival at '+name(c,arrival))
 if(guard.length)events.push(guard.length+' sparks stopped')
 const lit=Object.entries(incoming).map(([k,n])=>name(c,k)+' '+grade[n])
 if(lit.length)events.push(lit.join(', '))
 r.stopped+=guard.length;r.fire=fire;r.high=Math.max(r.high,fronts(r).length)
 r.orders=[];r.lure=null
 r.remark='Flight '+r.n+' · '+(events.join(' · ')||'the fire thickens')+'.'
 r.due+=seasons[r.id].beat
 return final
}
export function tick(c,from,to){
 const f=c.f,r=f.run
 if(!r)return
 if(f.paused){r.due+=to-from;return}
 if(r.due>to)return
 const start=r.n+1,old=new Set(Object.keys(r.burn)),lines=[]
 let final=false
 while(!final&&r.due<=to){
   final=flight(c,r)
   lines.push(r.remark)
 }
 if(lines.length<=2)c.log(lines.join('\n'))
 else {
   const burned=Object.keys(r.burn).filter(k=>!old.has(k))
   const lost=burned.filter(k=>!r.rescued[k]),safe=burned.filter(k=>r.rescued[k])
   const list=keys=>keys.map(k=>name(c,k)).join(', ')
   const report=['Flights '+start+'–'+r.n+' while you were away.']
   if(lost.length)report.push('Lost · '+list(lost))
   if(safe.length)report.push('Burned after evacuation · '+list(safe))
   if(!burned.length)report.push(r.remark)
   c.log(report.join('\n'))
 }
 if(final){
   end(c,r)
   f.next=r.due-seasons[r.id].beat+12
 }else if(f.menu&&f.menu!=='chart'){
   f.menu='watch'
 }
}
