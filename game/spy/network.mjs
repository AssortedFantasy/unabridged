import {tools,fingers,study,influence} from '../heist/ledger.mjs'
// A single watch is an explicit commitment. Six elapsed hours resolve it,
// wherever the player spends them. No silent consecutive watches while away.
// Forecast and resolution share the patrol model. A concealed double is the
// only thing omitted from the public forecast.
import {powers,posts,agents,faces,desk,ok,perk,note,raise,strain,fits,cool,flare,tension,boardLine} from './world.mjs'
import {mate,joins} from './fold.mjs'
import {castDouble} from './seventh.mjs'

const types={
  take:['Steal a file','Copy a secret belonging to the current holder. Leave it in the box. +1 noise.'],
  guard:['Escort the team','Cancel two dangers here. No arrest risk.'],
  lure:['Stage a diversion','Distract one patrol, including its search of the box. No arrest risk. +1 noise.'],
  tail:['Shadow the patrol','Bench the first active hunter here for one watch. Steal a private letter directly. Raises tension.'],
  rescue:['Open the cells','Go in after the arrests, even those made elsewhere this watch. Free captives of the owner and active patrols. A breakout raises tension.']
}
const canvass=t=>t.startsWith('for')
const side=t=>Number(t.slice(3))
const label=t=>canvass(t)?'Canvass for '+powers[side(t)].short:types[t][0]
const where=(f,i)=>f.people.flatMap((a,k)=>a.order?.at===i?[k]:[])
const sending=f=>f.people.filter(a=>a.order).length
const plan=f=>f.people.flatMap((a,k)=>a.order?[agents[k].name+' → '+posts[a.order.at].name+' · '+label(a.order.type)]:[])
const moving=f=>f.due>0
const held=f=>f.people.flatMap((a,k)=>a.held>=0?[agents[k].name+' held by '+powers[a.held].short]:[])
const stats=(f,k)=>{
 const a=f.people[k]
 if(a.home)return 'retired'
 if(!a.in)return 'at '+posts[k].name
 if(a.held>=0)return 'held by '+powers[a.held].short
 return 'Trust '+a.trust+'/3 · Strain '+a.stress+'/3'+(a.exposed&&a.owed>=0?' · Reports to '+powers[a.owed].short:a.owed>=0?' · Second pay packet':'')+(a.order?' · Assigned':'')
}

export function deliver(f,n){
  for(const k of f.board[n].pouch)f.sides[k].files++
  f.board[n].pouch=[]
}
function cover(f,i,real=false){
 const x=f.board[i], team=where(f,i)
 const patrol=f.rivals.flatMap((r,k)=>r.to===i&&!r.benched?[k]:[])
 let protection=Number(f.sides[2].rank&&x.owner===2)+Number(f.route.after==='open'&&team.length>0)
 const other=mate(f.sheet?.cellar,i)
 if((f.crease.widow==='line'&&other>=0)||(f.crease.widow==='home'&&i===1))protection++
 if(other>=0)for(const k of where(f,other)){
   if(f.people[k].order.type==='guard')protection+=2+Number(perk(f,0))
 }
 const support=f.support?.district===i?f.support.mode:''
 if(support==='escort')protection++
 let lures=Number(support==='stage')
 for(const k of team){
   const a=f.people[k]
   if(a.order.type==='guard')protection+=2+Number(perk(f,0))
   if(a.order.type==='lure')lures+=1+Number(k===3)
 }
 const live=[],fooled=[]
 for(const k of patrol){
   if(lures&&(perk(f,3)||support==='stage'||!f.sides[k].fooled)){
     fooled.push(k);lures--
   }else live.push(k)
 }
 const base=Number(x.noise>=3)+Number(f.alert===9)
 const informers=support==='screen'?[]:team.filter(k=>f.people[k].owed>=0&&(real||f.people[k].exposed))
 return {live,fooled,team,protection,base,informers,support,adjoining:other>=0?[f.board[other].owner]:[]}
}
// A second order of the same kind against the same hunter is anticipated.
function evaluate(f,k,g){
  const a=f.people[k],t=a.order.type
  if(t==='guard'||t==='lure')return {risk:0,read:false}
  const read=g.live.some(h=>f.rivals[h].last===t)
  const extra=Number(k===0&&t==='take'||k===5&&t==='rescue')
  let unguarded=g.base+g.live.length+Number(read)+g.informers.length-g.protection-extra
  const doubled=f.crease.role===k&&unguarded>=2
  return {risk:doubled?1:Math.max(0,unguarded),read,doubled}
}
function forecast(f,i){
 const g=cover(f,i)
 const list=g.team.map(k=>{
   const {risk,read,doubled}=evaluate(f,k,g)
   return agents[k].name+' '+(risk===0?'clear':doubled?'seen (double takes the arrest)':risk===1?'seen':'arrest by '+powers[g.live[0]??f.board[i].owner].short)+(read?' (anticipated)':'')+(risk>=2?'':target(f,i,g,k))
 })
 return 'Protection '+g.protection+' · '+g.live.length+' patrols · '+g.base+' extra from noise or blockade.'+(list.length?' '+list.join(', ')+'.':'')
}
const prisons=(holder,g)=>[...new Set([holder,...g.live,...g.adjoining])]
const capacity=k=>k===1?2:1
const searched=(g,x)=>g.live.length>g.protection&&x.pouch.length>0
function target(f,i,g,k){
 const type=f.people[k].order.type
 if(type==='rescue')return ' · cells of '+prisons(f.board[i].owner,g).map(h=>powers[h].short).join(' and ')
 if(type!=='take'&&type!=='tail')return ''
 // Resolution spends letters and patrols in source-book order, even
 // when the player sent the team out in a different order.
 const before=g.team.filter(n=>n<k&&f.people[n].order.type===type&&evaluate(f,n,g).risk<2)
 if(type==='tail'){
   const hunter=g.live[before.length]
   return hunter==null?' · no patrol to follow':' · follows '+powers[hunter].rival
 }
 const x=f.board[i],room=4-x.pouch.length+Number(searched(g,x))-before.reduce((sum,n)=>sum+capacity(n),0)
 const copies=Math.min(room,capacity(k))
 return copies<=0?' · box full':' · '+copies+' '+powers[x.owner].short+(copies===1?' file':' files')
}
export function transfer(c,i,k,amount,quiet=false){
 const f=c.f,x=f.board[i]
 if(x.owner===k){
   x.hold=Math.min(3,x.hold+amount)
   return
 }
 x.hold-=amount
 if(x.hold<=0){
   x.owner=k
   x.hold=Math.min(3,1-x.hold)
   const txt=posts[i].name+' changed hands. '+powers[k].name+' holds it.'
   note(c,txt)
   if(!quiet)c.log(txt+' '+posts[i].control)
 }
}
export function free(c,k){
 const a=c.f.people[k]
 a.held=-1
 a.stress=1
 a.trust=Math.min(3,a.trust+1)
 c.log(agents[k].name+' comes up the back stairs, carrying a pair of borrowed shoes. “I want breakfast. And a pencil.”')
}
function trace(f,i,txt){
 f.report.push(posts[i].name+' · '+txt)
}
function resolve(c,i,g,lock,raids){
 const f=c.f,x=f.board[i],p=posts[i],holder=x.owner
 let noise=-1, sweep=0
 if(g.fooled.length){
    f.foiled+=g.fooled.length
    trace(f,i,g.fooled.map(k=>powers[k].rival).join(' and ')+' took the bait.')
 }
 if(g.informers.length){
   for(const k of g.informers){
     const a=f.people[k]
     a.exposed=true
     trace(f,i,agents[k].name+' gave the meeting away to '+powers[a.owed].short+'.')
     if(!g.live.includes(a.owed))transfer(c,i,a.owed,1)
   }
 }
 if(searched(g,x)){
    x.pouch.shift()
    trace(f,i,'A patrol took the oldest letter.')
 }
 for(const k of g.live){
   const r=f.rivals[k]
   r.last=g.team.map(n=>f.people[n].order.type).find(t=>t!=='lure'&&t!=='guard')||''
   if(g.protection<=sweep)transfer(c,i,k,1)
   sweep++
 }
 for(const k of g.team){
   const a=f.people[k],t=a.order.type,s=agents[k]
   const {risk}=g.results[k]
   const record=text=>trace(f,i,s.name+' · '+text)
   if(risk>=2){
     const jail=g.live[0]??holder
     a.held=jail
     a.trust=Math.max(0,a.trust-1)
     if(a.trust<=1&&a.owed===-1){a.owed=jail;a.exposed=perk(f,5)}
     record('Arrested by '+powers[jail].short+'. Lost one trust.')
     flare(f)
     f.failed=i
     continue
   }
   const cost=(t==='tail'&&k===4?0:1)+Number(risk===1)
   a.stress=Math.min(3,a.stress+cost)
   if(risk===1){
     noise++
     record(g.results[k].doubled?'A double went into the van. Extra strain and noise.':'Seen. Extra strain and noise.')
   }
   if(t==='guard'){record('Escorted.');continue}
   if(t==='lure'){noise++;record('Drew attention.');continue}
   if(t==='take'){
     noise++
     const n=Math.min(4-x.pouch.length,capacity(k))
     for(let j=0;j<n;j++)x.pouch.push(holder)
     record(n?n+' '+powers[holder].short+(n===1?' file':' files')+' in box.':'Box already full.')
     if(!n)continue
     if(holder===s.side&&a.owed<0&&a.trust<2){
       a.owed=holder
       a.exposed=perk(f,5)
       record('A second envelope arrived.')
     }
   }
   if(canvass(t)){
     const b=side(t)
     const full=x.owner===b&&x.hold===3
     if(!perk(f,2))noise++
     transfer(c,i,b,(k===2?2:1)+Number(g.support==='union'))
     if(b===s.side)a.trust=Math.min(3,a.trust+1)
     if(holder===s.side&&b!==s.side){
       a.trust=Math.max(0,a.trust-1)
       if(a.trust===0&&a.owed<0){a.owed=s.side;a.exposed=perk(f,5)}
     }
     record('Argued for '+powers[b].short+'. Trust '+a.trust+'.')
     if(full)continue
   }
   if(t==='tail'){
     const h=g.live.find(v=>!lock[v])
     if(h===undefined){record('No patrol left to follow.');continue}
     lock[h]=true
     f.sides[h].files++
     flare(f)
     record('Found '+powers[h].rival+'’s room. A private letter in hand. They will miss a watch.')
     c.mark('tail','Followed a hunter home')
   }
   if(t==='rescue'){
     raids.push({i,k,offices:prisons(holder,g)})
     continue
   }
   f.success++
   x.work++
 }
 x.noise=Math.max(0,Math.min(4,x.noise+noise))
 if(g.team.length)x.seen=true
}

// Prison vans arrive before any cell opens. Planning an extraction must work
// in both directions along the map, regardless of district or source order.
function breakout(c,{i,k,offices}){
 const f=c.f,released=[]
 f.people.forEach((a,j)=>{
   if(!offices.includes(a.held))return
   free(c,j)
   released.push(agents[j].name)
 })
 trace(f,i,agents[k].name+' · '+(released.length?'Freed '+released.join(', ')+'.':'Found the cells empty.'))
 if(!released.length)return
 f.success++
 f.board[i].work++
 flare(f)
 c.mark('cells','Broke the district cells')
 f.breakout=i
}

function choose(f,k,used){
 const h=f.rivals[k]
 const rank=f.board.map((x,i)=>{
   let score
   if(k===0)score=(i===f.breakout?60:0)+where(f,i).length*9+x.noise*2+x.work/1000
   if(k===1)score=x.pouch.length*10+(i===f.failed?7:0)+x.noise
   if(k===2)score=(x.owner!==k?20:0)+(3-x.hold)*6+Math.min(5,x.work)
   // Predictable ties walk forward along the route.
   return {i,score:score-(used.includes(i)?2:0)+((i-h.to+6)%6===1?.8:0)}
 })
 return rank.sort((a,b)=>b.score-a.score)[0].i
}
export function tick(c,from,to){
 const f=c.f
 if(!f.due||to<f.due)return
 const war=f.alert===9
 f.report=[]
 f.failed=f.breakout=-1
 const lock=[false,false,false]
 // Freeze patrols, masks and team estimates before the first district changes.
 const views=f.board.map((_,i)=>{
   const g=cover(f,i,true)
   g.results=Object.fromEntries(g.team.map(k=>[k,evaluate(f,k,g)]))
   return g
 })
 for(const a of f.people)if(ok(a)&&!a.order)a.stress=Math.max(0,a.stress-(perk(f,4)?2:1))
 const raids=[]
 views.forEach((g,i)=>resolve(c,i,g,lock,raids))
 raids.forEach(raid=>breakout(c,raid))
 f.support=null
 f.crease.role=-1
 f.round++
 f.due=0
 const used=[]
 f.rivals.forEach((h,k)=>{
   f.sides[k].fooled=views.some(g=>g.fooled.includes(k))
   h.to=choose(f,k,used)
   h.benched=lock[k]
   used.push(h.to)
 })
 if(war){
   const weakest=f.sides.map((s,k)=>({k,v:s.rep})).sort((a,b)=>a.v-b.v)[0].k
   f.alert=4
   f.blockades++
   c.log('A blockade. '+powers[weakest].wound+' Two of your office files go into the stove, if you have them.')
   for(let j=0;j<2;j++){
      const side=f.sides.find(s=>s.files>0)
      if(side)side.files--
   }
 }
 if(sending(f)===0)cool(f,2)
 for(const a of f.people)a.order=null
 if(!f.report.length)f.report.push('All quiet. The sleepers get some rest.')
 c.log('Watch '+f.round+' ended. '+f.report.slice(-5).join(' ')+' Full report at the map.')
 if(f.foiled>=6)c.mark('phantom','Misdirected six patrols')
 if(f.success>=12)c.mark('ring','Brought twelve operations home')
}

export function deskScene(c){
 const f=c.f
 const list=f.board.map((_,i)=>boardLine(f,i))
 const routes=f.rivals.map((r,k)=>powers[k].rival+' → '+(r.benched?'lying low':posts[r.to].name)+(r.last?' · reads '+label(r.last):'')+(f.sides[k].fooled&&!perk(f,3)?' · ignores decoy':''))
 let show=['Watch '+(f.round+1)+' · '+tension(f)+'. '+(moving(f)?(f.due-c.hour)+'h to go.':'Set orders, then start a six-hour watch. Unassigned people rest.')+(f.success<12?' Operations brought home '+f.success+'/12.':'')]
 if(f.map>=0){
   const i=f.map
   show.push(list[i],forecast(f,i))
   if(f.sender>=0)show.push(agents[f.sender].name+' · '+stats(f,f.sender)+'. '+agents[f.sender].skill)
 }else show.push(list.join('\n'))
 show.push(routes.join('\n'))
 if(f.sheet)show.push('Hob’s print · '+joins(f.sheet)+'. Cellars share escorts and open the adjoining owner’s cells.')
 if(f.crease.role>=0)show.push('Standing in for '+agents[f.crease.role].name+' this watch.')
 if(f.support)show.push('Prepared · '+f.support.title+' at '+posts[f.support.district].name+'.')
 if(sending(f))show.push(plan(f).join('\n'))
 if(held(f).length)show.push(held(f).join(' · '))
 return show.join('\n\n')
}

export function board(c,add){
 const f=c.f,i=f.map,k=f.sender
 castDouble(c,add)
 const ops='Night map'
 if(f.report.length)add('report','Read the last watch',{hours:0,group:ops},()=>c.log(f.report.join('\n')))
 if(moving(f)){
   add('wait','Wait for the runners',{scheduled:true,hours:f.due-c.hour,group:ops},()=>c.log('You sit up with a kettle and a heel of cheese.'))
   return
 }
 if(i===-1){
   f.board.forEach((x,n)=>add('post'+n,'Plan at '+posts[n].name,{group:'Dead drops',hours:0,hint:posts[n].box},()=>{
     f.map=n
     c.log(posts[n].box+' '+forecast(f,n))
   }))
   add('guide','Read the watch instructions',{group:ops,hours:0},()=>{
     c.log('Give each person one order. A patrol advances its own side by one point. Reduce a holder to zero to take the district. At an occupied box the hunters take the oldest file before your thieves arrive. Guards protect your mail too.')
     c.log('Each patrol adds one danger. Add one for repeating its marked tactic, one for noise at 3+, one at tension 9, one per double. A guard cancels two. At 1 you take extra strain. At 2 you go to prison. Guards and decoys are safe. Unidentified doubles can fool the forecast.')
     c.log('Strain caps at 3. At 3 you must rest. Idle people recover one. A watch with no orders also cools tension by two. At 9 a blockade hits the next watch and costs two office files. Only a watch you start will run.')
     c.log('Collect a file at its box or call a runner. Sell it to a rival at the baths. Win three districts and six standing for a charter. The common air stays open for business afterwards.')
     c.log('An operation counts when someone copies a file, catches a hunter, changes control or frees a prisoner. Rescue parties enter the cells after all arrests, wherever they happened.')
   })
   if(sending(f))add('forecast','Check every assignment',{group:ops,hours:0},()=>c.log(f.board.flatMap((_,j)=>where(f,j).length?[posts[j].name+' · '+forecast(f,j)]:[]).join('\n')))
   add('commit',sending(f)?'Start the watch':'Stand down for a watch',{group:ops,hours:0,hint:'Resolve in six hours. The map is locked until then.'},()=>{
     f.due=c.hour+6
     c.log('A little flame at each of the four corners of the board. The runners go down the stairs.')
   })
   return
 }
 add('map','Back to the whole map',{group:ops,hours:0},()=>{
   f.map=f.sender=-1
   c.log('You spread the wet chart across the table.')
 })
 if(k<0){
   if(!f.support){
      const prepare=(mode,title,hint,cost={})=>add('prep'+mode,title,{group:'One preparation per watch',hours:1,hint,cost},()=>{
         f.support={district:i,mode,title}
         c.log(title+' at '+posts[i].name+'. '+hint)
      })
      if(tools(c)>=3||c.done('wanted:guild')||c.has('wood'))prepare('escort','Fit a shelter behind the box','One extra protection here. Craft + focus 3 or a distribution guild saves the timber.',tools(c)>=3||c.done('wanted:guild')?{}:{wood:1})
      if(fingers(c)>=4||c.done('stage:house'))prepare('stage','Stage a public quarrel','Guile + stealth 4 or a theatre. One extra decoy. Hunters forget their last deception.')
      if(study(c)>=4||c.done('bar:law7'))prepare('screen','Screen the courier list','Lore + focus 4 or a court of review. Deprive doubles of their second address for one watch.')
      if(influence(c)>=4||c.done('silk:union'))prepare('union','Call a public meeting','Heart + speech 4 or the mill union. All canvass orders here gain one more point of control.')
   }
   f.people.forEach((a,m)=>{
     if(!a.in||a.home)return
     const hint=stats(f,m)+'. '+agents[m].skill
     if(a.order)add('cancel'+m,'Recall '+agents[m].name,{hours:0,group:'Sources',hint},()=>{
       a.order=null
       if(f.crease.role===m)f.crease.role=-1
       c.log('You catch the runner on the landing.')
     })
     else add('pick'+m,'Send '+agents[m].name,{hours:0,group:'Sources',hint,disabled:a.held!==-1?'In custody':a.stress>=3?'Let them rest for a watch.':undefined},()=>{
       f.sender=m
       c.log(agents[m].name+' · '+agents[m].skill+' Loyal to '+powers[agents[m].side].short+'.')
     })
   })
   return
 }
 const issue=(id,title,hint)=>{
   const future={...f,people:f.people.map((a,m)=>m===k?{...a,order:{at:i,type:id}}:a)}
   const g=cover(future,i),{risk}=evaluate(future,k,g)
   const cost=risk>1?'Arrest':risk?'Seen':'Clear'
   add('do'+id,title+' · '+cost+(risk>1?'':target(future,i,g,k)),{hours:0,group:'Orders',hint},()=>{
     f.people[k].order={at:i,type:id}
     f.sender=-1
     c.log(forecast(f,i))
   })
 }
 for(const [id,[title,hint]] of Object.entries(types))issue(id,title,hint)
 for(const [n,p] of powers.entries())issue('for'+n,'Canvass for '+p.short,'Push control one point. Gain trust for helping your source’s side, lose it for displacing them. +1 noise.')
}
