import {goods,stores,buy,need,collect,has,gene,worker,loci,space,attacker,beastName,traitCount,missing} from './common.mjs'
import {bonus} from './aperture.mjs'
import {trip,waiting,senses,baker} from './senses.mjs'

// Rules are first-match, top to bottom. Workers run in roll order.
// Within one watch the stores, semaphore and defence register are live.
const weather=['clear','rain','sun','dusk']
const jobs={
  dew:'Milk aphids',leaf:'Cut leaves',grit:'Mine grit',silk:'Spin silk',
  cap:'Garden caps from dew and leaf',pearl:'Distil pearls from caps, grit and silk',
  relay:'Take a later column’s load',patrol:'Guard the gate',signal:'Raise red flag',clear:'Lower red flag',idle:'Wait here'
}
// A porter may meet a column yet to act on this pass. Earlier departures
// are out of reach. The returning column still gets its turn in roll order.
const inbound=(f,w)=>f.workers.find((v,i)=>v.load&&i>f.workers.indexOf(w))
const cond={
  any:['Always',()=>true],
  raid:['Raid due',f=>f.clock%4===3&&!!attacker(f)],
  weak:['Defence short',f=>f.clock%4===3&&!!attacker(f)&&strength(f)<danger(f)],
  bell:['Red flag up',f=>f.flag],
  noBell:['Red flag down',f=>!f.flag],
  wet:['In rain',f=>f.clock%4===1],
  clear:['In clear air',f=>f.clock%4===0],
  sun:['In sun',f=>f.clock%4===2],
  eve:['One watch before a raid',f=>f.clock%4===2&&!!attacker(f)],
  inbound:['A later column has cargo',(f,t,w)=>inbound(f,w)],
  caps:['Can garden',(f,t)=>can(f,'cap',t)],
  pearls:['Can distil',f=>can(f,'pearl')],
  ...Object.fromEntries(goods.map(k=>[k,['Under 4 '+k,f=>f.bin[k]<4]])),
  ...Object.fromEntries(goods.map(k=>['full'+k,['At least 8 '+k,f=>f.bin[k]>=8]]))
}
const match=(w,f,t)=>w.rules.findIndex(([k])=>cond[k][1](f,t,w))
const recipe={cap:{dew:1,leaf:2},pearl:{cap:1,silk:1,grit:1}}
const bill=(k,t)=>k==='cap'&&t?.job==='join'?{dew:1,leaf:1}:recipe[k]
const can=(f,k,t)=>!missing(f,bill(k,t)).length
const strength=f=>f.patrol+Number(!!f.buildings.wall)*2+Number(!!f.treaty)+Number(!!f.dog)+3*bonus(f,'resin')
const danger=f=>[3,4,5,6][['mason','loom','spear','dusk'].indexOf(attacker(f))]||0
const describe=([k,j])=>cond[k][0]+' → '+jobs[j]
const ruleList=w=>w.rules.map((r,i)=>(i+1)+'. '+describe(r)+(w.rules.slice(0,i).some(([k])=>k==='any')?' · blocked by Always':'')).join('\n')
export const hatchTime=c=>c.job==='clock'||c.f.brood.left===1?'1 watch':c.f.brood.left+' watches'
const strain=w=>w.genes.map(gene).join(' + ')||'Smooth back'
const hint=w=>w.rest?'Resting one watch':w.load?'Returning with '+w.load.n+' '+w.load.k:strain(w)
function takeHome(f,w,t) {
  const {k,n}=w.load
  f.bin[k]+=n
  trip(f,t,k)
  if(has(w,'lantern'))f.bin.dew++
  f.miles++
  w.load=null
  return 'in +'+n+' '+k
}
function order(f,w,t) {
  if(w.rest){ w.rest--; return 'rests' }
  if(w.load)return takeHome(f,w,t)
  const line=match(w,f,t)
  if(line===-1)return 'no match'
  const j=w.rules[line][1], tag='#'+(line+1)+' '
  if(j==='relay'){
    const v=inbound(f,w)
    return tag+(v?'met '+v.name+' · '+takeHome(f,v,t):'no load to meet')
  }
  if(j==='signal'||j==='clear'){
    f.flag=j==='signal'
    if(f.flag&&t.job==='folio'&&!t.ink){t.ink=true;f.bin.silk++;return tag+'flag up +1 silk'}
    return tag+(f.flag?'flag up':'flag down')
  }
  if(j==='idle')return tag+waiting(f,t)
  if(j==='patrol'){
    let n=has(w,'sack')?1:2+Number(has(w,'iron'))*3
    if(t.job==='ward')n=Math.max(3,n)
    if(f.flag&&t.job==='oath')n+=2
    if(t.past==='siege'&&!t.guard)n+=2
    t.guard=true
    f.patrol+=n
    return tag+'guard +'+n
  }
  if(j in recipe){
    if(!can(f,j,t))return tag+'short of '+missing(f,bill(j,t)).join(', ')
    let n=(j==='cap'?2:1)+Number(has(w,'comb'))+Number(j==='cap'&&!!f.buildings.garden)+bonus(f,'pollen')
    if(t.past==='mill'&&t.guard&&!t.power){t.power=true;n++}
    if(j==='cap'&&f.queenChoice==='home')n++
    collect(f,bill(j,t),-1)
    f.bin[j]+=n
    return tag+'made '+n+' '+j
  }
  const i=goods.indexOf(j)
  const haul=2+2*Number(has(w,'sack'))-Number(has(w,'wing'))+Number(j==='grit'&&!!f.bridge)+Number(j==='dew'&&!!f.rose)
  const n=Math.min(haul+bonus(f,'fiber'),f.resources[i])
  f.resources[i]-=n
  let extra=Number(i>=2&&has(w,'drill'))
  if(!n&&t.job==='waste'&&!t.scrap){t.scrap=true;extra++}
  if(!n&&!extra)return tag+j+' exhausted'
  w.load={k:j,n:n+extra}
  if(has(w,'iron'))f.patrol++
  if(t.job==='glass'&&has(w,'wing')&&f.clock%4!==1)f.bin.dew++
  const direct=(t.job==='wolf'&&f.clock%4===0&&!t.outward)||(t.job==='ford'&&f.clock%4===1)
  t.outward=true
  if(direct||((has(w,'wing')||bonus(f,'feather'))&&f.clock%4!==1)||bonus(f,'feather')===2||(j==='silk'&&f.ferry))return tag+takeHome(f,w,t)
  return tag+'out '+w.load.n+' '+j
}
export function pulse(f,c) {
  const t={job:c.job,past:c.past,inward:0}
  f.patrol=0
  if(bonus(f,'flower')&&f.plan.left===4)for(const k of goods.slice(0,4))f.bin[k]+=2*f.plan.rank
  const notes=f.workers.map(w=>w.name+' '+order(f,w,t))
  if(f.queenChoice==='swarm')notes.push(...f.workers.map(w=>w.name+' '+order(f,w,t)))
  const predator=attacker(f)
  if(f.clock%4===3&&predator) {
    const a=strength(f), b=danger(f)
    if(a>=b){
      f.bin.grit+=2; f.wins=(f.wins||0)+1
      if(t.job==='edge'){f.bin.pearl++;notes.push('Prize of war +1 pearl.')}
      notes.push('Repelled '+beastName[predator]+' '+a+'/'+b+'. +2 grit.')
    }else{
      const key=goods.slice(0,4).sort((a,b)=>f.bin[b]-f.bin[a])[0]
      const n=t.past==='cell'&&f.flag?0:Math.min(3,f.bin[key])
      f.bin[key]-=n
      f.plunder+=n
      const w=f.workers[f.alarm%f.workers.length]
      if(t.job!=='hand')w.rest=1
      f.alarm++
      if(t.job==='oracle'){f.bin.pearl++;notes.push('Read the remains +1 pearl.')}
      notes.push(beastName[predator]+' breaks in '+a+'/'+b+'. Lost '+n+' '+key+'. '+(t.job==='hand'?'All wounds bound.':w.name+' must rest.'))
    }
  }
  if(f.brood && (--f.brood.left===0||t.job==='clock')){
    const {i,genes}=f.brood
    const w=f.workers[i]??worker(i,'silk')
    w.genes=genes; f.workers[i]=w
    notes.push(w.name+' molts · '+strain(w))
    f.brood=null
  }
  f.resources=f.resources.map((a,i)=>Math.min(8,a+(f.clock%4===i?4:1)+2*bonus(f,'seed')))
  if(f.plan&&!--f.plan.left){notes.push('Crew released.');f.plan=null}
  if(f.tribute&&f.clock%4===3){f.bin[f.tribute]++; notes.push('Caravan +1 '+f.tribute)}
  if(f.queenChoice==='city'&&f.clock%4===3){f.bin.pearl++;notes.push('Royal brood +1 pearl.')}
  f.clock++; f.patrol=0
  const text='Watch '+f.clock+' · '+notes.join(' / ')
  f.record.unshift(text)
  f.record=f.record.slice(0,4)
  return text
}
const marchScene=f=>{
  const a=attacker(f)
  return 'Next watch '+(f.clock+1)+' · '+weather[f.clock%4]+' · red flag '+(f.flag?'up':'down')+'\n\n'+
  (a?beastName[a]+' in '+(4-f.clock%4)+(f.clock%4===3?' watch':' watches')+' · '+strength(f)+' standing guard against '+danger(f)+' · defeat costs up to three raw stores and one worker rests.':'Quiet gates. All four trails are safe.')+
  '\n\nOn the trails · '+f.resources.map((n,i)=>n+' '+goods[i]).join(', ')
}
export function project(c,n){
  const draft=structuredClone(c.f)
  for(let i=0;i<n;i++)pulse(draft,c)
  return draft
}
export function preview(c,add,draft){
  add('forecast4','Read the next four watches',{group:'Four-watch runs',hours:0,hint:'See the orders that will run and the stores left after the raid. No time passes.'},()=>{
    const end=draft??project(c,4)
    c.log(end.record.slice().reverse().join('\n\n')+'\n\nForecast stores · '+stores(end))
  })
}
export function march(c,add) {
  const f=c.f
  if(f.fameScent)add('flag',(f.flag?'Lower':'Raise')+' the flag in your own name',{group:'Bell',hours:0},()=>{
    f.flag=!f.flag;c.log(f.flag?'The line of red lifts all the way to the far wall.':'Every flag goes down together.')
  })
  for(const n of [1,4]) add('run'+n,n===1?'March one watch':'March four watches',{group:'Bell',hours:n,
    hint:n===1?'Look at the next watch for an exact forecast.':'Resolve through a raid. Read the watch book for details.'},()=>{
    const before={...f.bin}
    for(let i=0;i<n;i++)pulse(f,c)
    const delta=goods.filter(k=>before[k]!==f.bin[k]).map(k=>k+' '+(before[k]<f.bin[k]?'+':'')+(f.bin[k]-before[k])).join(', ')
    c.log((n===1?f.record[0]:f.record.slice(0,4).reverse().join('\n\n'))+'\n\n'+(delta||'No net change in stores.'))
    recordWatch(c)
  })
  add('forecast','Look at the next watch',{group:'Bell',hours:0},()=>{
    const end=project(c,1)
    c.log(end.record[0]+'\n\nForecast stores · '+stores(end))
  })
  if(f.menu==='orders')preview(c,add)
}
export function recordWatch(c){
  const f=c.f
  if(f.miles>=20)c.mark('roads','Ran twenty loaded trails through Sixpence')
  if(f.wins)c.mark('watch','Turned back a raid at the coin gate')
  if(f.workers.length===6)c.mark('six','Raised all six columns')
}
const pages={
  orders:'Lay scent trails',nursery:'Tend the nursery',works:'Dig rooms',record:'Read the watch book',
  contracts:'Open the freight office',queen:'Speak with the queen'
}
export function open(c,add){
  const f=c.f
  const sections={...pages}
  if(f.queenChoice==='swarm'){delete sections.nursery;sections.queen='Inspect the casing'}
  if(baker(f))sections.queen='Visit the baker'
  for(const [page,label] of Object.entries(sections))add(page,label,{group:'Sixpence',hours:0,hint:{
    orders:'Inspect and program each column. The first three gather dew, leaf and grit.',
    nursery:'Hatch a fourth column or change a caste. Visits to the acre yield new patterns.',
    works:'Grow caps, make brood pearls and expand the nest.',
    contracts:'Send caravans around the acre. Earn goods of human size.'
  }[page]},()=>{
    f.menu=page
    c.log({
      orders:'You unstopper the six scents. Columns execute from top to bottom. Each chooses its first matching rule unless on the way home.',
      nursery:'The cocoon nurses offer you a tray of little wax models. They have already made one of you.',
      works:'Dill draws the city in condensation on the roof. Your thumbprint would flatten all of it.',
      record:'The pages are beating wings. You can still hear the last few orders.',
      contracts:'They deliver the post on a single hair wound round a spool.',
      queen:f.queenChoice==='swarm'?'The hole has been scraped quite clean.':baker(f)?'He still gets up in the dark to start the ovens. The nurses have had to move the throne.':'The smell that tells you to let her live is very strong up close. Every foot in the room is moving.'
    }[page])
  })
}
export function labScene(c){
  const f=c.f
  const w=f.workers[f.slot]
  if(['column','edit','test','job','copy'].includes(f.menu))return w.name+' · '+hint(w)+'\n\n'+ruleList(w)+
    (f.menu==='job'?'\n\nIf '+cond[f.when][0].toLowerCase()+'…':'')
  if(f.menu==='orders')return 'First match runs. A trip uses two actions including return. The red flag persists between watches. Guard orders count only on the raid watch.\n\n'+marchScene(f)
  if(f.menu==='record')return f.record.join('\n\n')||'No watches yet. Ring the bell to send the columns out.'
  if(f.menu==='brood')return 'Pattern for '+namesFor(f,f.kid)+' · '+(f.crib.map(gene).join(' + ')||'no traits')+'. Choose up to '+traitCount(f)+'.'
  if(f.menu==='nursery')return f.brood?'In the nursery · '+namesFor(f,f.brood.i)+' in '+hatchTime(c)+'.':'Molting preserves a column’s rules. New columns start on silk. A double comb permits two traits.'
  return [marchScene(f),senses(c),f.queenChoice==='swarm'?'Two actions per worker. Castes fixed.':'',f.brood?namesFor(f,f.brood.i)+' molts in '+hatchTime(c)+'.':''].filter(Boolean).join('\n\n')
}
const namesFor=(f,i)=>f.workers[i]?.name||worker(i,'silk').name
const builds=[
  ['wall','Brace the coin gate',{grit:4,leaf:3},'+2 defence in every raid.','Six apprentices hammer a brass nail in shifts until it lies across the whole width of the street.'],
  ['arc','Vault the outer galleries',{grit:6,cap:2,silk:3},'Space for six columns.','You stand on the scaffolding and watch the masons lay the keystone, a single sand grain flat on both faces.'],
  ['garden','Heat the mushroom rooms',{grit:3,leaf:6,dew:4},'One extra cap per batch.','The south wall goes up against a sleeping snail. Soon there is sweat on the nursery windows.'],
  ['comb','Raise the double comb',{silk:5,pearl:2,grit:4},'Two hereditary traits per column.','The two halves lock together like the fingers of a giant hand. A nurse tries it first on herself.'],
  ['lamp','Light the deep road',{cap:3,silk:3,dew:4},'Open the cicada cellars beneath the coin.','Down below, someone starts winding a clock. A single turn of the key takes all afternoon.']
]
export function lab(c,add){
  const f=c.f, pay=buy(c,add), w=f.workers[f.slot], group='Scent orders'
  const turn=(id,label,menu,text,opts={},fn)=>add(id,label,{group,hours:0,...opts},()=>{fn?.(); f.menu=menu; c.log(text)})
  if(f.menu==='orders'){
    f.workers.forEach((v,i)=>turn('col'+i,(i+1)+' · '+v.name+' · '+hint(v),'column','You run a finger along '+v.name+'’s line.',{hint:ruleList(v)},()=>f.slot=i))
    march(c,add)
  }
  if(f.menu==='column'){
    turn('all','All columns','orders','The order of work is the order of the roll.')
    turn('copy','Copy another column’s rules','copy','Whose trail should '+w.name+' follow?',{hint:'Review a whole program before replacing this one. Loads and traits stay with each worker.'})
    w.rules.forEach((r,i)=>turn('line'+i,(i+1)+'. '+describe(r),'edit','A dot of oil marks this line.',{},()=>f.row=i))
    if(w.rules.length<5){
      if(w.rules.length)turn('first','Add a rule at the top','test','Choose a higher priority scent.',{hint:'Check this before all existing rules.'},()=>f.row=-1)
      turn('more','Append a rule','test','Choose when this scent should be followed.',{hint:w.rules.some(([k])=>k==='any')?'An earlier Always will block this rule until you move it up.':''},()=>f.row=w.rules.length)
    }
    if(f.slot>0)turn('early','Move column up the roll','orders','The clerks move a peg one place towards the gate.',{},()=>{
      f.workers.splice(f.slot,1); f.workers.splice(f.slot-1,0,w)
      if(f.brood){
        if(f.brood.i===f.slot)f.brood.i--
        else if(f.brood.i===f.slot-1)f.brood.i++
      }
    })
    for(const k of goods)turn('auto'+k,'Always gather '+k,'orders','One straight trail. '+jobs[k]+'.',{group:'Replace all rules',hint:jobs[k]},()=>w.rules=[['any',k]])
    const guarding=w.rules[0]?.join('/')==='weak/patrol'
    if(!guarding&&w.rules.length<5)turn('defend','Prepend a guard rule','orders','Whenever the gates are short, '+w.name+' will stand guard if at home.',{group:'Shortcuts',hint:'Guard only if free on the raid watch. Returning workers skip orders.'},()=>w.rules.unshift(['weak','patrol']))
    if(w.rules.length<=(guarding?4:3)&&w.rules[0]?.[0]!=='eve')turn('reserve','Hold back for a raid','orders',w.name+' will stay by the gate in the last of the sun. At dusk the guard counts heads.',{group:'Shortcuts',hint:'Wait one watch before each raid. Guard if short at dusk. '+(guarding?'Keep your guard rule.':'Adds two rules.')},()=>{
      if(!guarding)w.rules.unshift(['weak','patrol'])
      w.rules.unshift(['eve','idle'])
    })
  }
  if(f.menu==='copy'){
    turn('keep','Keep current rules','column','The trail stays as it is.')
    f.workers.forEach((v,i)=>{
      if(i!==f.slot)turn('from'+i,'Replace with '+v.name+'’s rules','column',w.name+' follows a separate copy of '+v.name+'’s trail.',{hint:ruleList(v)||'No rules. This column will wait.'},()=>{w.rules=structuredClone(v.rules)})
    })
  }
  if(f.menu==='edit'){
    turn('rewrite','Change condition and order','test','You clear a space to write.')
    if(f.row>0)turn('promote','Move rule up','column','A darker trail over the old one.',{},()=>w.rules.splice(f.row-1,0,...w.rules.splice(f.row,1)))
    turn('erase','Erase rule','column','The old scent evaporates.',{},()=>w.rules.splice(f.row,1))
    turn('cancel','Keep rule','column','The oil dries clear.')
  }
  if(f.menu==='test'){
    for(const [k,v] of Object.entries(cond))turn('if'+k,v[0],'job','Choose the order.',{group:['inbound','caps','pearls'].includes(k)?'Availability':goods.includes(k)||k.startsWith('full')?'Stores':'Signals and weather'},()=>f.when=k)
  }
  if(f.menu==='job'){
    for(const [k,label] of Object.entries(jobs))turn('do'+k,label,'column','You set the scent. '+describe([f.when,k])+'.',{group:goods.includes(k)||k==='relay'?'Work':'Signals and defence',hint:k==='relay'?'Deliver the first load further down the roll. That worker can act this pass. If no load is coming, this turn is lost.':''},()=>{
      if(f.row===-1)w.rules.unshift([f.when,k])
      else w.rules[f.row]=[f.when,k]
      c.mark('code','Wrote a rule in the scent language')
    })
  }
  if(f.menu==='nursery'&&!f.brood){
    for(let i=0;i<Math.min(space(f),f.workers.length+1);i++){
      const v=f.workers[i]
      turn('kid'+i,(v?'Molt ':'Hatch ')+namesFor(f,i),'brood','You put down a little clay tablet for the pattern.',{group:'Brood',hint:v?strain(v):'First hatch needs 3 dew and 3 leaf. Later hatches need a pearl too.'},()=>{
        f.kid=i; f.crib=[]
      })
    }
  }
  if(f.menu==='brood'){
    for(const id of f.strains){
      const picked=f.crib.includes(id)
      turn('gene'+id,(picked?'Remove ':'Add ')+gene(id),'brood','The nurse recites the new order of traits.',{group:'Patterns',hint:loci.find(a=>a[0]===id)[2],disabled:need(!picked&&f.crib.length>=traitCount(f),'Remove a trait first.')},()=>{
        if(picked)f.crib=f.crib.filter(k=>k!==id)
        else f.crib.push(id)
      })
    }
    const old=!!f.workers[f.kid]
    pay('seal','Seal the cocoon',old?{cap:1,dew:1}:{dew:3,leaf:3,...(f.kid>3?{pearl:1}:{})},{group:'Brood',hint:c.job==='clock'?'Hatches on your next watch as a clockmaker.':'Hatches after two watches.'},()=>{
      f.brood={i:f.kid,genes:f.crib,left:2}; f.menu='home'
      c.log('A silk thread parts. Inside the cocoon '+namesFor(f,f.kid)+' is being patiently imagined.')
    })
  }
  if(f.menu==='works'){
    for(const k of ['cap','pearl'])pay('cook'+k,jobs[k],bill(k,c),{group:'By hand',hint:k==='cap'?1+' dew and '+bill(k,c).leaf+' leaf for '+(2+Number(!!f.buildings.garden))+' caps.':'One of each ingredient gives a pearl.'},()=>{
      const n=k==='cap'?2+Number(!!f.buildings.garden):1
      f.bin[k]+=n; c.xp('craft')
      c.log(k==='cap'?'A crop of little white parasols. You basket '+n+' caps.':'The last drop hardens into a brood pearl, faintly warm.')
    })
    for(const [id,label,price,hint,msg] of builds)if(!f.buildings[id])pay('build'+id,label,price,{group:'Excavate',hours:2,hint},()=>{
      f.buildings[id]=true; c.xp('craft',2); c.log(msg)
    })
  }
}
