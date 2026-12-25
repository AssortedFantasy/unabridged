import {goods,stores,buy,need,collect,has,gene,worker,loci,space,attacker,beastName,traitCount,missing} from './common.mjs'
import {bonus} from './aperture.mjs'

// Rules are first-match, top to bottom. Workers run in roll order.
// Within one watch the stores, semaphore and defence register are live.
const weather=['clear','rain','sun','dusk']
const jobs={
  dew:'Milk aphids',leaf:'Cut leaves',grit:'Mine grit',silk:'Spin silk',
  cap:'Garden · 1 dew + 2 leaf → 2 cap',pearl:'Distil · 1 cap + 1 grit + 1 silk → 1 pearl',
  patrol:'Guard the gate',signal:'Raise red flag',clear:'Lower red flag',idle:'Wait here'
}
const cond={
  any:['Always',()=>true],
  raid:['Raid due',f=>f.clock%4===3&&!!attacker(f)],
  weak:['Defence short',f=>f.clock%4===3&&!!attacker(f)&&strength(f)<danger(f)],
  bell:['Red flag up',f=>f.flag],
  noBell:['Red flag down',f=>!f.flag],
  wet:['In rain',f=>f.clock%4===1],
  clear:['In clear air',f=>f.clock%4===0],
  sun:['In sun',f=>f.clock%4===2],
  caps:['Can garden',f=>can(f,'cap')],
  pearls:['Can distil',f=>can(f,'pearl')],
  ...Object.fromEntries(goods.map(k=>[k,['Under 4 '+k,f=>f.bin[k]<4]])),
  ...Object.fromEntries(goods.map(k=>['full'+k,['At least 8 '+k,f=>f.bin[k]>=8]]))
}
const match=(w,f)=>w.rules.findIndex(([k])=>cond[k][1](f))
const recipe={cap:{dew:1,leaf:2},pearl:{cap:1,silk:1,grit:1}}
const can=(f,k)=>!missing(f,recipe[k]).length
const strength=f=>f.patrol+Number(!!f.buildings.wall)*2+Number(!!f.treaty)+Number(!!f.dog)+3*bonus(f,'resin')
const danger=f=>[3,4,5,6][['mason','loom','spear','dusk'].indexOf(attacker(f))]||0
const describe=([k,j])=>cond[k][0]+' → '+jobs[j]
const ruleList=w=>w.rules.map((r,i)=>(i+1)+'. '+describe(r)).join('\n')
const strain=w=>w.genes.map(gene).join(' + ')||'Smooth back'
const hint=w=>w.rest?'Resting one watch':w.load?'Returning with '+w.load.n+' '+w.load.k:strain(w)
function takeHome(f,w) {
  const {k,n}=w.load
  f.bin[k]+=n
  if(has(w,'lantern'))f.bin.dew++
  f.miles++
  w.load=null
  return 'in +'+n+' '+k
}
function order(f,w) {
  if(w.rest){ w.rest--; return 'rests' }
  if(w.load)return takeHome(f,w)
  const line=match(w,f)
  if(line===-1)return 'no match'
  const j=w.rules[line][1], tag='#'+(line+1)+' '
  if(j==='signal'||j==='clear'){
    f.flag=j==='signal'
    return tag+(f.flag?'flag up':'flag down')
  }
  if(j==='idle')return tag+'waits'
  if(j==='patrol'){
    const n=has(w,'sack')?1:2+Number(has(w,'iron'))*3
    f.patrol+=n
    return tag+'guard +'+n
  }
  if(j in recipe){
    if(!can(f,j))return tag+'short of '+missing(f,recipe[j]).join(', ')
    const n=(j==='cap'?2:1)+Number(has(w,'comb'))+Number(j==='cap'&&!!f.buildings.garden)+bonus(f,'pollen')
    collect(f,recipe[j],-1)
    f.bin[j]+=n
    return tag+'made '+n+' '+j
  }
  const i=goods.indexOf(j)
  const haul=2+2*Number(has(w,'sack'))-Number(has(w,'wing'))+Number(j==='grit'&&!!f.bridge)+Number(j==='dew'&&!!f.rose)
  const n=Math.min(haul+bonus(f,'fiber'),f.resources[i])
  f.resources[i]-=n
  const extra=Number(i>=2&&has(w,'drill'))
  if(!n&&!extra)return tag+j+' exhausted'
  w.load={k:j,n:n+extra}
  if(has(w,'iron'))f.patrol++
  if(((has(w,'wing')||bonus(f,'feather'))&&f.clock%4!==1)||bonus(f,'feather')===2||(j==='silk'&&f.ferry))return tag+takeHome(f,w)
  return tag+'out '+w.load.n+' '+j
}
export function pulse(f) {
  f.patrol=0
  if(bonus(f,'flower')&&f.plan.left===4)for(const k of goods.slice(0,4))f.bin[k]+=2*f.plan.rank
  const notes=f.workers.map(w=>w.name+' '+order(f,w))
  const predator=attacker(f)
  if(f.clock%4===3&&predator) {
    const a=strength(f), b=danger(f)
    if(a>=b){
      f.bin.grit+=2; f.wins=(f.wins||0)+1
      notes.push('Repelled '+beastName[predator]+' '+a+'/'+b+'. +2 grit.')
    }else{
      const key=goods.slice(0,4).sort((a,b)=>f.bin[b]-f.bin[a])[0]
      const n=Math.min(3,f.bin[key])
      f.bin[key]-=n
      const w=f.workers[f.alarm%f.workers.length]
      w.rest=1; f.alarm++
      notes.push(beastName[predator]+' breaks in '+a+'/'+b+'. Lost '+n+' '+key+'. '+w.name+' must rest.')
    }
  }
  if(f.brood && --f.brood.left===0){
    const {i,genes}=f.brood
    const w=f.workers[i]??worker(i,'silk')
    w.genes=genes; f.workers[i]=w
    notes.push(w.name+' molts · '+strain(w))
    f.brood=null
  }
  f.resources=f.resources.map((a,i)=>Math.min(8,a+(f.clock%4===i?4:1)+2*bonus(f,'seed')))
  if(f.plan&&!--f.plan.left){notes.push('Crew released.');f.plan=null}
  if(f.tribute&&f.clock%4===3){f.bin[f.tribute]++; notes.push('Caravan +1 '+f.tribute)}
  f.clock++; f.patrol=0
  const text='Watch '+f.clock+' · '+notes.join(' / ')
  f.record.unshift(text)
  f.record=f.record.slice(0,4)
  return text
}
const marchScene=f=>{
  const a=attacker(f)
  return 'Next watch '+(f.clock+1)+' · '+weather[f.clock%4]+' · red flag '+(f.flag?'up':'down')+'\n\n'+
  (a?beastName[a]+' in '+(4-f.clock%4)+' watches · '+strength(f)+' standing guard against '+danger(f)+' · defeat costs up to three raw stores and one worker rests.':'Quiet gates. All four trails are safe.')+
  '\n\nOn the trails · '+f.resources.map((n,i)=>n+' '+goods[i]).join(', ')
}
export function march(c,add) {
  const f=c.f
  for(const n of [1,4]) add('run'+n,n===1?'March one watch':'March four watches',{group:'Bell',hours:n,
    hint:n===1?'Look at the next watch for an exact forecast.':'Resolve through a raid. Read the watch book for details.'},()=>{
    const before={...f.bin}
    for(let i=0;i<n;i++)pulse(f)
    const delta=goods.filter(k=>before[k]!==f.bin[k]).map(k=>k+' '+(before[k]<f.bin[k]?'+':'')+(f.bin[k]-before[k])).join(', ')
    c.log((n===1?f.record[0]:f.record.slice(0,4).reverse().join('\n\n'))+'\n\n'+(delta||'No net change in stores.'))
    recordWatch(c)
  })
  add('forecast','Look at the next watch',{group:'Bell',hours:0},()=>{
    c.log('The queen closes her eyes. “Here is what I remember.”\n\n'+pulse(JSON.parse(JSON.stringify(f))))
  })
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
  for(const [page,label] of Object.entries(pages))add(page,label,{group:'Sixpence',hours:0,hint:{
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
      queen:'Her majesty tries to make room on her chair for you. “I knew how to do this yesterday.”'
    }[page])
  })
}
export function labScene(f){
  const w=f.workers[f.slot]
  if(['column','edit','test','job'].includes(f.menu))return w.name+' · '+hint(w)+'\n\n'+ruleList(w)+
    (f.menu==='job'?'\n\nIf '+cond[f.when][0].toLowerCase()+'…':'')
  if(f.menu==='orders')return 'First match runs. A trip uses two watches including return. The red flag persists between watches. Guard orders count only on the raid watch.\n\n'+marchScene(f)
  if(f.menu==='record')return f.record.join('\n\n')||'No watches yet. Ring the bell to send the columns out.'
  if(f.menu==='brood')return 'Pattern for '+namesFor(f,f.kid)+' · '+(f.crib.map(gene).join(' + ')||'no traits')+'. Choose up to '+traitCount(f)+'.'
  if(f.menu==='nursery')return f.brood?'In the nursery · '+namesFor(f,f.brood.i)+' in '+f.brood.left+' watches.':'Molting preserves a column’s rules. New columns start on silk. A double comb permits two traits.'
  return marchScene(f)+(f.brood?'\n\n'+namesFor(f,f.brood.i)+' molts in '+f.brood.left+' watches.':'')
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
    w.rules.forEach((r,i)=>turn('line'+i,(i+1)+'. '+describe(r),'edit','A dot of oil marks this line.',{},()=>f.row=i))
    if(w.rules.length<5)turn('more','Append a rule','test','Choose when this scent should be followed.',{},()=>f.row=w.rules.length)
    if(f.slot>0)turn('early','Move column up the roll','orders','The clerks move a peg one place towards the gate.',{},()=>{
      f.workers.splice(f.slot,1); f.workers.splice(f.slot-1,0,w)
      if(f.brood){
        if(f.brood.i===f.slot)f.brood.i--
        else if(f.brood.i===f.slot-1)f.brood.i++
      }
    })
    for(const k of goods)turn('auto'+k,'Always gather '+k,'orders','One straight trail. '+jobs[k]+'.',{group:'Replace all rules',hint:jobs[k]},()=>w.rules=[['any',k]])
    if(w.rules.length<5)turn('defend','Prepend a guard rule','orders','Whenever the gates are short, '+w.name+' will stand guard if at home.',{group:'Shortcuts',hint:'First priority when a raid is due and defence is short.'},()=>w.rules.unshift(['weak','patrol']))
  }
  if(f.menu==='edit'){
    turn('rewrite','Change condition and order','test','You clear a space to write.')
    if(f.row>0)turn('promote','Move rule up','column','A darker trail over the old one.',{},()=>w.rules.splice(f.row-1,0,...w.rules.splice(f.row,1)))
    turn('erase','Erase rule','column','The old scent evaporates.',{},()=>w.rules.splice(f.row,1))
    turn('cancel','Keep rule','column','The oil dries clear.')
  }
  if(f.menu==='test'){
    for(const [i,[k,v]] of Object.entries(cond).entries())turn('if'+k,v[0],'job','Choose the order.',{group:i<7?'Signals and weather':i<14?'Availability':'Stores'},()=>f.when=k)
  }
  if(f.menu==='job'){
    for(const [k,label] of Object.entries(jobs))turn('do'+k,label,'column','You set the scent. '+describe([f.when,k])+'.',{group:goods.includes(k)?'Work':'Signals and defence'},()=>{
      w.rules[f.row]=[f.when,k]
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
    pay('seal','Seal the cocoon',old?{cap:1,dew:1}:{dew:3,leaf:3,...(f.kid>3?{pearl:1}:{})},{group:'Brood',hint:'Hatches after two watches.'},()=>{
      f.brood={i:f.kid,genes:f.crib,left:2}; f.menu='home'
      c.log('A silk thread parts. Inside the cocoon '+namesFor(f,f.kid)+' is being patiently imagined.')
    })
  }
  if(f.menu==='works'){
    for(const k of ['cap','pearl'])pay('cook'+k,jobs[k],recipe[k],{group:'By hand'},()=>{
      const n=k==='cap'?2+Number(!!f.buildings.garden):1
      f.bin[k]+=n; c.xp('craft')
      c.log(k==='cap'?'A crop of little white parasols. You basket '+n+' caps.':'The last drop hardens into a brood pearl, faintly warm.')
    })
    for(const [id,label,price,hint,msg] of builds)if(!f.buildings[id])pay('build'+id,label,price,{group:'Excavate',hours:2,hint},()=>{
      f.buildings[id]=true; c.xp('craft',2); c.log(msg)
    })
  }
}
