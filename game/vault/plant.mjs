// Attachments survive a cave-in. Power and water can move through flooded
// rooms. Production bonuses require a walking route to the gate.
import { weather } from '../weather/climate.mjs'
import { active,workers,mood,plus,spend,addAll,list,need,powered,route,pos,intact } from './rules.mjs'

export const sky=c=>weather(c,'pass')
export const total=(c,skill,trait)=>Math.max(0,Math.floor(c.rank(skill)+c.trait(trait)))
export const duty={
  craft:['Pattern maker','focus','Supervise active workshops. A free gear for each three points of Craft and focus if a Turning shop runs. At 5+ all powered jobs gain an extra unit.'],
  lore:['Schoolmaster','sight','Earn one drawing per three Lore and sight with a Design house. At 4+ spot hidden pockets of ore when digging.'],
  heart:['Shop steward','speech','Lift the lowest spirits of one worker per two Heart and speech, by two. At 5+ help all injuries heal.'],
  wild:['Kitchen gardener','warmth','Add two caps per three Wild and warmth. Protect all surface crops from heat and frost.'],
  blade:['Drill officer','might','With at least one guard raise defence wherever they fight by one per three Blade and might. At 5+ drill a recruit.'],
  guile:['Factor','haul','Ship two more loads per two Guile and haul. At 5+ get an extra mark for completing an order.']
}
export function skill(c,key=c.f.duty) {
  return key&&key===c.f.duty?total(c,key,duty[key][1]):0
}
export const bonus=(c,key,step)=>Math.floor(skill(c,key)/step)
export const extraLoads=c=>bonus(c,'guile',2)*2+2*Math.max(0,Math.floor(c.trait('haul')))
export function digBonus(c,i) {
  const f=c.f,r=f.rooms[i]
  const gifts={}
  const power=Math.floor(Math.max(0,c.trait('dig')+c.trait('might')/2))
  if(power>0)gifts.blocks=Math.min(5,power)
  if(skill(c,'lore')>=4)gifts.ore=r.type==='g'?3:1
  if(total(c,'wild','sight')>=5&&['m','p'].includes(r.type))gifts.jewels=1
  if(list(gifts)){addAll(f.stock,gifts);c.log('You work round the back of the seam. Extra · '+list(gifts)+'.')}
}
export const fixtures={
  lift:['Inclined plane','Leaf','Rope','A balanced cart line. Carries all piles in this column if powered.'],
  vane:['Wind trunk','Cloth','Leaf','A windshaft to the pass. Drives power on its rails at wind 2 or more.'],
  cistern:['Thaw tank','Tile','Cloth','Banks water in rain and snow. Discharge to flood a room or supply a wheel.'],
  ice:['Cold chamber','Box','Tile','At frost or with power stretch two meals into four with preserved meat.'],
  horn:['Rescue pipe','Pin','Bell','Rings through the rock. Treat injuries after a collapse here and in adjacent rooms.'],
  ram:['Hydraulic ram','Pin','Rope','Pushes three water up one room before gravity. Put a weir in the room above. Works flooded.'],
  press:['Stamping press','Pin','Dial','With power, spend one iron here to make two wares every watch.'],
  mirror:['Signal station','Bell','Shutter','Powered, it guides one incoming surface convoy a step closer. Clear skies need no power.']
}
export function install(c,add,i) {
  const f=c.f,r=f.rooms[i]
  if(r.rig) {
    const [name,a,b,hint]=fixtures[r.rig]
    add('recover','Remove '+name,{group:'Plant',hint:hint+' Recover both parts.'},()=>{
      c.give('vault'+a);c.give('vault'+b)
      r.rig='';r.tank=0;r.lock=false
      c.log('A double line of holes in the wall shows where the '+name+' used to be.')
    })
    if(r.rig==='cistern'&&r.tank)add('releasewater','Flood this room with '+r.tank+' water',{group:'Plant',hours:0,hint:'At three the room closes. A wheel still runs.'},()=>{
      r.wet=Math.min(5,r.wet+r.tank);r.tank=0;f.page='room'
      c.log('The plug comes free and you are up to your thighs in a single breath.')
    })
    else if(['press','ram'].includes(r.rig))add('stoprig',r.lock?'Engage drive':'Disconnect drive',{group:'Plant',hours:0},()=>{
      r.lock=!r.lock;c.log('The man on the wheel signals back.')
    })
    return
  }
  for(const [kind,[name,a,b,hint]] of Object.entries(fixtures))
    add('rig'+kind,name,{group:'Plant',hint,cost:{['vault'+a]:1,['vault'+b]:1},hours:total(c,'craft','focus')>=4?1:3},()=>{
      r.rig=kind;r.tank=0;r.lock=false
      c.log('You take a set of brass templates down to the face. Each bolt seats exactly. '+name+' commissioned at '+pos(i)+'.')
      c.xp('craft',2);f.page='room'
    })
}
export function reports(c) {
  const f=c.f,w=sky(c)
  const effects=[
    w.frost&&'frost · cold chambers work, unheated beds outside C2 sleep',
    w.heat&&'heat · dry gardens outside C2 sleep, furnaces save fuel',
    w.storm&&'storm · springs surge',
    w.wet&&'precipitation fills tanks',
    w.wind>=2&&'wind trunks active',
    (w.fog||w.wet)&&'signal stations need power'
  ].filter(Boolean)
  return w.season+' · '+w.kind+' · '+w.temp+'° at the pass · wind '+w.direction+' '+w.wind+'. '+effects.join(' / ')+
    ' '+(f.duty?duty[f.duty][0]+' '+skill(c)+'.':'No personal duty.')
}
export function duties(c,add) {
  const f=c.f
  for(const [key,[name,trait,hint]] of Object.entries(duty))if(key!==f.duty)
    add('chief'+key,name+' · '+total(c,key,trait),{group:'Take a duty',hours:0,hint},()=>{
      f.duty=key;c.log('A chalk line through your old slot. Your job until further notice · '+name+'.')
    })
  if(f.duty)add('retire','Leave personal duty',{group:'Take a duty',hours:0},()=>{f.duty='';c.log('All six crews will supervise their own work.')})
}
export function climate(c) {
  const f=c.f,w=sky(c),out=[],d=route(f.rooms)
  f.wind=w.wind
  for(const [i,r] of f.rooms.entries())if(intact(r)&&r.rig&&!r.lock) {
    if(r.rig==='cistern'&&w.wet)r.tank=Math.min(4,r.tank+(w.storm?2:1))
    if(r.rig==='ram'&&i>=5&&intact(f.rooms[i-5])&&r.wet) {
      const moved=Math.min(3,r.wet,5-f.rooms[i-5].wet)
      r.wet-=moved;f.rooms[i-5].wet+=moved
    }
  }
  if(f.duty==='wild') {
    const n=bonus(c,'wild',3)*2
    plus(f.stock,'caps',n)
    if(n)out.push('Gardener · '+n+' caps.')
  }
  const n=bonus(c,'lore',3)
  if(n&&active(f,'library',d).length) {
    plus(f.stock,'drawings',n);out.push('School · '+n+' drawings.')
  }
  if(f.duty==='heart') {
    for(const p of workers(f).sort((a,b)=>a.morale-b.morale).slice(0,bonus(c,'heart',2)))mood(p,2)
    if(skill(c)>=5)for(const p of workers(f))if(p.hurt)p.hurt--
  }
  if(skill(c,'blade')>=5) {
    const p=workers(f).find(p=>!p.hurt&&p.job==='guard'&&(p.skills.blade||0)<12)
    if(p)plus(p.skills,'blade')
  }
  return out
}
export function utility(c) {
  const f=c.f,w=sky(c),d=route(f.rooms),on=powered(f),out=[]
  const gears=bonus(c,'craft',3)
  if(gears&&active(f,'shop',d).some(i=>workers(f).some(p=>p.work===i))) {
    plus(f.stock,'gears',gears);out.push('Patterns · '+gears+' gears.')
  }
  for(const [i,r] of f.rooms.entries())if(i in d&&r.rig&&!r.lock) {
    if(r.rig==='ice'&&(on.has(i)||w.frost)&&f.stock.meals>=2) {
      plus(f.stock,'meals',2);out.push('Cold meat at '+pos(i)+' · two meals saved.')
    }
    if(r.rig==='press'&&on.has(i)&&f.stock.iron) {
      f.stock.iron--;plus(f.stock,'wares',2);out.push('Press · two wares.')
    }
    if(r.rig==='mirror'&&(on.has(i)||!w.fog&&!w.wet)&&f.line) {
      const cart=f.line.convoys.find(q=>q.phase==='in'&&q.left>1)
      if(cart){cart.left--;out.push('Flashes from '+pos(i)+'. Return leg shortened.')}
    }
  }
  return out
}
