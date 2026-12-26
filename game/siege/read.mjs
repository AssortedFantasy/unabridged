import {inner,here,either,step,door,teeth,alive,residents,noise,label,name,zero,clamp,breeds,
  seq,building,estate,audible,outside,backgrounds,jobHint,timer} from './site.mjs'
import {aim} from './hunt.mjs'
import {selected,burden} from './turn.mjs'
import {sites} from '../deeds/base.mjs'
import {connections,description} from '../deeds/routes.mjs'
import {draft} from './air.mjs'

export function warning(c) {
  const h=building(c)
  const roster=h.plan.filter(r=>r?.lease).length+h.staff.filter(i=>!h.backpay[i]).length
  const trade=backgrounds(c)
  return 'The carter saw a pack running low in the hedges. She counted the legs twice.\n\n'+
    'One attack per save. You can still walk away. Starting it puts '+sites[h.at][0]+' and '+(roster?roster+' adults in your household':'a neighbour at your door')+' at risk. '+
    'People can die permanently. Their tenancies or jobs and unfinished business end. A badly burnt room closes and drops to strength 1. Furniture survives. '+
    'If your strength reaches zero you carry a permanent penalty to two skills or traits. Your character survives.\n\n'+
    'Every move takes six seconds inside the house. No real timer. The pack hunts by sound. Move people out or hold until help arrives. Wait, Rest and other outside actions that cost time abandon everyone inside.\n\n'+
    'Preparation: '+c.hp+' health. The house, paid staff, household goodwill and equipped traits count as they stand when you begin. Bring wood, cord, food, cloth and remedies. '+
    (trade.length?trade.join(' '):'')+
    '\n'+(connections(h).length?'Alterations: '+connections(h).map(v=>description(v)+(v.refuge?' (refuge)':'')).join(' · '):
      'You can arrange a refuge beforehand. On the room plan, fit an outside landing and agree on a meeting place.')
}
function sign(g,i) {
  const m=g.map[i]
  if(!m) return '—'
  const n=teeth(g,i).length
  const folk=residents(g,i)
  return (g.at===i?'*':'')+label(i)+' '+m.name+
    (folk.length?' +'+folk.length:'')+(n&&audible(g,i)?' !'+n:'')+
    (m.fire?' FIRE'+m.fire:'')+(m.smoke?' smoke'+m.smoke:'')+
    (i===g.escape?' EXIT':'')
}
function plan(g) {
  const lines=seq(3,y=>seq(3,x=>sign(g,y*3+x)).join(' | '))
  const edges=g.doors.filter(e=>e.b>=9&&e.a<9).map(e=>label(e.a)+'–'+label(e.b)+' '+(e.hp||'open'))
  return lines.join('\n')+'\n'+outside.map(i=>sign(g,i)).join(' · ')+'\n'+
    'Outside openings: '+edges.join(', ')+'. No path '+g.cut.map(label).join('–')+'.\n* you · + people · ! beasts in earshot'
}
function next(g,b) {
  const m=aim(g,b)
  if(m.action==='bite') return 'bite '+(m.target==='you'?'you':m.target.name)
  return m.action+(m.at!==b.at?' '+label(m.at):'')
}
function tracks(g,detail) {
  const early=g.past.includes('hunter')
  const lines=[]
  for(const b of g.pack) {
    if(b.at===-2) continue
    if(b.at===-1) {
      if(early||b.seen) lines.push(label(b.from)+' · '+b.name+' in '+(b.due-g.turn))
    } else if(audible(g,b.at)) {
      const reads=g.skills.sight>=1||g.skills.wild>=2||g.skills.lore>=3||b.at===g.at||early
      lines.push(label(b.at)+' · '+b.name+' ('+b.hp+')'+(reads?' → '+next(g,b):'')+
        (detail?' · '+breeds[b.type].desc:''))
    } else if(detail&&b.seen) lines.push('Last heard at '+label(b.last)+' · '+b.name)
  }
  return lines.join(detail?'\n':' · ')||'Nothing you can place.'
}
function people(g) {
  return alive(g).map(p=>p.name+' '+label(p.at)+' '+(p.id===g.carried?'carried':
    p.down?'DOWN '+p.down:p.hp+'/'+p.max+' '+p.order+(p.bleed?' bleeding':''))).join(' · ')||
    (g.saved===g.folk.length?'Everyone else is at the shelter.':'Nobody left to reach.')
}
function resources(m) {
  const supplies=[]
  for(const [key,label] of [['water','water'],['rag','cloth'],['aid','dressing'],['spare','scrap'],['chairs','furniture'],['loot','crockery']])
    if(m[key]) supplies.push(label+' '+m[key])
  if(m.hide) supplies.push('cover')
  if(m.bell) supplies.push('metal alarm')
  if(m.hot) supplies.push('hot poker')
  if(m.light) supplies.push('light')
  if(m.scent) supplies.push('bait '+m.scent)
  if(m.shards) supplies.push('broken glass')
  return supplies.join(' · ')||'Nothing loose.'
}
function detail(g,m) {
  const v=g.menu
  if(v==='map') return plan(g)+'\n'+g.doors.filter(e=>e.hp&&inner(e.b)).map(e=>label(e.a)+'–'+label(e.b)+' '+e.hp+(e.bolted?' barred':'')).join(' · ')+
    '\n'+g.weather+' · wind '+g.direction+' '+g.wind+'. '+(g.wet?'Rain can damp a fire by an open window.':'')
  if(v==='pack') return tracks(g,true)+'\nPredictions assume nobody moves. Gaunts hear a dropped plate from the other side of a house. Put a door between you and the sound.'
  if(v==='person') {
    const p=selected(g)
    return p.name+' · '+name(g,p.at)+' · '+p.hp+'/'+p.max+' strength · '+(p.trust>=2?'loyal':p.trust<0?'distrustful':'willing')+'\n'+jobHint(p.job)+
      (p.down?' Down. '+p.down+' beats. Reach them to stop the bleeding.':'')+(p.scared?' Frozen.':'')
  }
  if(v==='people') return people(g)+'\nA brace stops people as well as beasts. Run for '+label(g.escape)+'. Doors can be opened, one per beat. Runners can pass a staggered beast. Join them at the gate to get them past one recovering from a bite. Downed people need help.'
  if(v==='edge') {
    const i=g.focus,e=door(g,g.at,i)
    return label(g.at)+'–'+label(i)+' · '+e.kind+' · '+(e.hp?e.hp+' strength':'open')+(e.bolted?' · bolted':'')+(e.busted?' · broken':'')+(e.seal?' · sealed':'')+(e.trap?' · line':'')+'\n'+
      sign(g,i)+' · '+resources(g.map[i])+'\nHere at '+label(g.at)+' · '+resources(m)+'\nA brace blocks both sides. Remove it before crossing.'
  }
  if(v==='edges') return 'Openings at '+name(g,g.at)+'. Shut or brace a door, set a line, reach through or throw a noise.\n'+resources(m)
  if(v==='kit'||v==='spend') return 'Every pack item you use is consumed. Worn items are not listed.\nEstate stores: '+g.food+' meals · '+g.stock+' goods · '+g.kit+' remedies.'
  if(v==='tools') return resources(m)+'\nUse loose objects without losing installed furnishings.'
  if(v==='push') return 'Choose the beast and the open route to push it down.'
  if(v==='signal') return (g.alarm?'The alarm has gone.':'One call for help. A kitchen, schoolroom, metal fitting or travelling bell makes it carry.')+' Loud sounds draw the pack.'
  const downwind=g.past.includes('pilot') && g.wind>=3 &&
    step(g,g.at).some(i=>inner(i)&&g.map[i].fire&&draft(g,i,g.at)&&!door(g,i,g.at).hp)
  return plan(g)+'\n'+people(g)+'\n'+tracks(g,false)+'\n'+resources(m)+
    (downwind?'\nPilot’s warning: you’re downwind of open flame.':'')
}
export function read(c) {
  const g=c.f.game
  if(!g) return
  const m=g.map[g.at]
  return timer(g.turn)+' · '+name(g,g.at)+' · '+g.life+'/'+g.max+' strength · '+g.breath+'/'+g.lung+' breath'+
    (g.hidden?' · hidden':'')+(g.bleed?' · bleeding '+g.bleed:'')+(g.pail?' · water':'')+(g.mask?' · mask '+g.mask:'')+
    '\nHelp in '+(g.limit-g.turn)+' beats · shelter '+label(g.escape)+' · '+g.exitName+
    g.doors.filter(e=>e.post?.blocks).map(e=>'\nWinter guard · '+label(either(e,e.post.room))+' → '+label(e.post.room)+' · '+e.post.blocks+' stands left').join('')+
    '\n'+detail(g,m)
}
