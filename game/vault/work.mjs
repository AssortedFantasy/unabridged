import { sky,extraLoads,skill } from './plant.mjs'
import { goods as sendGoods } from './littleroads.mjs'
import { row,pos,rock,plans,around,near,active,route,powered,list,need,spend,addAll,plus,workers,mood,buy,page } from './rules.mjs'

// A workplace takes one worker. Products stay on the floor until the hauling
// phase. Free hands try explicit orders before automatic jobs.
const trades = {
  garden:['soil','caps'], grove:['soil','wood','pitch'], pit:['pick','seam','blocks'],
  kitchen:['pot','meals','ale'], mill:['thread','silk','salve'],
  kiln:['fire','iron','glass'], shop:['wheel','gears','arms'],
  studio:['thread','cups','lace','crown'], library:['book','drawings','lessons']
}
export const fields={soil:'Growing',pick:'Mining',pot:'Cooking',thread:'Art',fire:'Smelting',wheel:'Mechanics',book:'Study',blade:'Guard'}
export const level=(p,skill)=>Math.min(4,Math.floor((p.skills[skill]||0)/3))
export const skills=p=>Object.entries(p.skills).map(([k])=>fields[k]+' '+level(p,k)).join(', ')
const names={
  runner:'Road captain',free:'Relief',guard:'Guard',carter:'Carter',idle:'Leave',scout:'Scout'
}
export const assignment=(f,p)=>names[p.job]||pos(p.job)+' '+plans[f.rooms[p.job].site][0]
// A captain can stand down in Dispatches until the next horn. Check
// for an actual team so an orphaned assignment cannot trap an old save.
export function roadDuty(f,p) {
  const b=p.job==='runner'&&f.line?.convoys.find(q=>q.hand===p.id)
  return b?'Convoy № '+b.serial+(b.appointed===f.watch?' · stand down in Dispatches':' · away until return or abandonment'):''
}
const practiced=(p,k)=>{if(level(p,k)<4)plus(p.skills,k)}
const title = (r,k)=>k==='seam'?rock[r.type][0]:k
function form(c,i,k,dist,on,p) {
  const f=c.f,w=sky(c)
  const r=f.rooms[i], skill=trades[r.site][0]
  const side=around(i).filter(j=>j in dist).map(j=>f.rooms[j])
  const steam=w.heat||r.type==='h'||side.some(n=>n.type==='h'||n.site==='kiln')||on.has(i)
  const damp=r.wet>0||r.type==='a'&&!r.plug||side.some(n=>n.wet>0||n.type==='a'&&!n.plug)
  const talent=p?level(p,skill)+(p.morale>=8?1:0):0
  const extra=(on.has(i)?skill(c,'craft')>=5?2:1:0)+(talent>=3?1:0)+(r.trim==='grapes'?1:0)
  const cheap=(k)=>on.has(i)||f.tech.lathe?{}:{[k]:1}
  const recipe=(bill,goods,why='')=>({bill,goods,skill,why})
  switch(k) {
    case 'caps': {
      const frozen=w.frost&&!steam&&!side.some(n=>n.site==='kitchen')&&i!==7
      const parched=w.heat&&!damp&&i!==7
      const problem=f.duty==='wild'?'':frozen?'Cold. Heat the beds or take gardener duty.':parched?'Heat. Irrigate or take gardener duty.':''
      return recipe({}, {caps:3+extra+Number(!!damp)+Number(side.some(n=>n.site==='garden'))+Number(!!f.tech.mulch)}, problem)
    }
    case 'wood':return recipe({}, {wood:2+extra+Number(!!damp)+(w.season==='autumn'?1:0)})
    case 'pitch':return recipe({}, {pitch:1+extra+Number(!!damp)})
    case 'blocks':return recipe({}, {blocks:3+extra+Number(row(i)>=5)})
    case 'seam': {
      const goods={...rock[r.type][1]}
      if(extra)plus(goods,Object.keys(goods)[0],extra)
      return recipe({},goods,r.vein?'':'Worked out. Switch to blocks.')
    }
    case 'meals':return recipe({caps:2},{meals:6+extra+Number(steam)+(f.tech.oven?2:0)})
    case 'ale':return recipe({caps:2},{ale:2+extra+Number(steam)})
    case 'silk':return recipe(r.type==='s'?{}:{caps:1},{silk:2+extra})
    case 'salve':return recipe({caps:1},{salve:1+extra})
    case 'glass':return recipe({blocks:2,...(steam?{}:{wood:1})},{glass:2+extra})
    case 'iron':return recipe({ore:2,...(steam?{}:{wood:1})},{iron:2+extra})
    case 'gears':return recipe({iron:1,...cheap('wood')},{gears:1+extra})
    case 'arms':return recipe({iron:1,...cheap('wood')},{arms:1+extra})
    case 'cups':return recipe({glass:2},{wares:2+extra+Number('mp'.includes(r.type))})
    case 'lace':return recipe({silk:2},{wares:2+extra+Number('mp'.includes(r.type))})
    case 'crown':return recipe({jewels:1,iron:1},{wares:5+extra+Number('mp'.includes(r.type))})
    case 'drawings':return recipe({}, {drawings:1+extra})
    case 'lessons':return recipe({}, {lessons:2+extra})
  }
}
const result=({bill,goods})=>(list(bill)?list(bill)+' → ':'')+list(goods)
const order=r=>r.order||trades[r.site][1]
const open=r=>trades[r.site]&&!r.off
export function appoint(f,p,job) {
  if(typeof job==='number')for(const other of f.people)if(other.job===job)other.job='free'
  p.job=job
}
export function orders(c,add,i) {
  const f=c.f,r=f.rooms[i],dist=route(f.rooms),on=powered(f)
  if(r.site==='pump') {
    add('valve',r.off?'Restart pump':'Stop pump',{hours:0,group:'Room'},()=>{r.off=!r.off;c.log('You swing the clutch over with a boot heel.')})
    return
  }
  if(!trades[r.site])return
  const p=workers(f).find(p=>p.job===i),skill=trades[r.site][0]
  if(f.page!=='orders') {
    const what=form(c,i,order(r),dist,on,p)
    page(add,f,'orders',(r.off?'Stopped':p?p.name:'Relief')+' · '+title(r,order(r)),
      result(what)+' per watch'+(what.why?' · '+what.why:'')+'. Change worker or recipe.','Room')
    return
  }
  for(const k of trades[r.site].slice(1)) {
    const what=form(c,i,k,dist,on,p)
    add('order'+k,'Make '+title(r,k),{group:'Production',hours:0,hint:result(what),disabled:what.why},()=>{
      r.order=k;r.off=false;c.log('A chalk drawing of '+title(r,k)+' goes up at '+pos(i)+'.')
    })
  }
  add('pause',r.off?'Resume work':'Suspend work',{group:'Production',hours:0},()=>{
    r.off=!r.off;c.log(r.off?'A rest for the hands.':'Shutters up again.')
  })
  if(p)add('release','Release '+p.name+' to relief',{group:'Production',hours:0},()=>{p.job='free';c.log('The job is open to anyone again.')})
  for(const q of workers(f)) if(p!==q)add('hire'+q.id,'Assign '+q.name+' · '+fields[skill]+' '+level(q,skill),
    {hours:0,group:'Appoint',disabled:roadDuty(f,q),hint:'From '+assignment(f,q)+'. '+result(form(c,i,order(r),dist,on,q))+(q.hurt?' after recovery.':'.')},()=>{
      appoint(f,q,i);r.off=false
      c.log(q.name+' hangs up a jacket by the door of '+pos(i)+'.')
    })
}
export const articles = {
  mulch:['Worm compost',2,'A larger cap harvest.'],
  oven:['Oven flues',3,'Two more meals per batch.'],
  arch:['Rib vaults',5,'One less strain on every roof.'],
  lathe:['Scrap lathe',4,'Arms and gears require no timber.'],
  axle:['Compound axle',4,'Six extra loads and free haul along powered rails.'],
  armour:['Hook armour',6,'Each armed defender counts double.'],
  crane:['Chain crane',8,'Carry any amount from all connected rooms.']
}
export function works(c,add) {
  const f=c.f,d=route(f.rooms),on=powered(f)
  if(f.page==='tech') {
    for(const [k,[title,price,hint]] of Object.entries(articles)) if(!f.tech[k])buy(c,add,'tech'+k,title,'Drawings',{drawings:price},hint,()=>{
      f.tech[k]=true;c.xp('lore',2)
      c.log('You send the designs down to the pattern room. '+hint)
    })
    return
  }
  for(const [i,r] of f.rooms.entries())if(trades[r.site]) {
    const p=workers(f).find(p=>p.job===i),what=form(c,i,order(r),d,on,p)
    const why=!(i in d)?'No path':r.off?'Stopped':p?.hurt?'Injured':what.why||need(f,what.bill)
    add('post'+pos(i),pos(i)+' · '+title(r,order(r))+' · '+(p?p.name:'relief'),
      {hours:0,hint:[why,result(what),list(r.pile)?'Waiting · '+list(r.pile):''].filter(Boolean).join(' / '),
        group:'Levels '+(row(i)<=3?'1–3':'4–7')},()=>{
        f.focus=i;f.page=i in d?'orders':'room'
      })
  }
  page(add,f,'tech','Study drawings',Object.keys(f.tech).map(k=>articles[k][0]).join(', ')||'Put a worker in a Design house to earn drawings.','Management')
  for(const [key,label] of [['supper','Feed everyone'],['raise','Raise walls'],['war','Prepare for war'],['sale','Supply orders']])
    if(key!==f.focusJob)add('mode'+key,label,{hours:0,group:'Management',hint:'Change relief and cart priorities.'},()=>{
      f.focusJob=key;c.log('The shift bosses reorder the job lists. '+label+'.')
    })
}
const priorities={
  supper:['meals','caps','ale','salve','wood'],raise:['blocks','wood','ore','iron','gears'],
  war:['arms','iron','ore','pitch','wood'],sale:['wares','silk','glass','jewels','ore']
}
const score=(f,k)=>{const n=priorities[f.focusJob].indexOf(k);return n<0?9:n}
export function loads(f,d) {
  return 10+active(f,'store',d).length*4+(f.tech.axle?6:0)+workers(f).filter(p=>p.job==='carter'&&!p.hurt).length*9
}
function haul(c,d,on) {
  const f=c.f
  const lifts=[...on].filter(i=>i in d&&f.rooms[i].rig==='lift')
  const waiting=[]
  for(const [i,r] of f.rooms.entries())if(i in d) {
    const direct=lifts.some(j=>j%5===i%5)||f.tech.crane||near(i).some(j=>j in d&&f.rooms[j].site==='store')||(f.tech.axle&&on.has(i))
    const price=direct?0:Math.ceil((1+Math.floor(d[i]/4))/(r.rails?2:1))
    for(const k of Object.keys(r.pile))if(r.pile[k])waiting.push({i,k,price})
  }
  waiting.sort((a,b)=>score(f,a.k)-score(f,b.k)||a.price-b.price)
  let left=loads(f,d)+extraLoads(c)
  const got={}
  for(const {i,k,price} of waiting) {
    const pile=f.rooms[i].pile,n=price?Math.min(pile[k],Math.floor(left/price)):pile[k]
    if(!n)continue
    left-=price*n;pile[k]-=n;plus(got,k,n)
  }
  addAll(f.stock,got)
  const behind=waiting.filter(({k,i})=>f.rooms[i].pile[k]).map(({i})=>pos(i))
  return [list(got)?'Delivered · '+list(got)+'.':'',behind.length?'Waiting at '+[...new Set(behind)].join(', ')+'. Send a carter or build a yard.':''].filter(Boolean).join(' ')
}
export function produce(c) {
  const f=c.f,d=route(f.rooms),on=powered(f),staff=workers(f).filter(p=>!p.hurt)
  for(const p of f.people)p.work=-1
  const free=staff.filter(p=>p.job==='free'),jobs=[],notes=[],miss=[]
  for(const [i,r] of f.rooms.entries()) if(i in d&&open(r)) {
    const p=workers(f).find(p=>p.job===i),k=order(r)
    const priority=score(f,Object.keys(form(c,i,k,d,on,p).goods)[0])
    jobs.push({i,r,p,k,priority})
  }
  jobs.sort((a,b)=>Number(!a.p)-Number(!b.p)||a.priority-b.priority)
  for(const {i,r,p,k} of jobs) {
    const skill=trades[r.site][0]
    const hand=p||free.sort((a,b)=>level(b,skill)-level(a,skill)||b.morale-a.morale)[0]
    const {bill,goods,why}=form(c,i,k,d,on,hand)
    const problem=why||need(f,bill)||(!hand?'no hand':hand.hurt?'injury':'')
    if(problem){miss.push(pos(i)+' '+problem.replace(/\.$/,''));continue}
    if(!p)free.shift()
    hand.work=i
    spend(f,bill)
    practiced(hand,skill)
    if(k==='seam')r.vein--
    if(k==='lessons') {
      for(const student of staff.filter(q=>q!==hand).sort((a,b)=>a.age-b.age).slice(0,goods.lessons)) {
        const target=typeof student.job==='number'?trades[f.rooms[student.job].site][0]:student.job==='guard'?'blade':student.best
        practiced(student,target);mood(student,1)
      }
      notes.push(hand.name+' teaches a class.')
    } else if(k==='drawings')plus(f.stock,'drawings',goods.drawings)
    else addAll(r.pile,goods)
  }
  for(const p of staff)if(p.job==='guard') {
    practiced(p,'blade')
    if(active(f,'keep',d).length)practiced(p,'blade')
  }
  sendGoods(c,notes)
  const cargo=haul(c,d,on)
  if(cargo)notes.push(cargo)
  if(miss.length)notes.push('Idle · '+miss.join(', ')+'.')
  return notes
}
