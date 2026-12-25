// All company kit can move in either direction between the peg rail
// (assigned to companions from the roll) and the shared inventory.
// Traits grant no benefit to the player while the equipment is on loan.
import {gear,link,skills,traits,ready,pause} from './common.mjs'
const issue={
  pike:['hand','weapon polearm',{blade:1,might:1},8],
  boots:['feet','garment felt',{warmth:1,stealth:1},6],
  brace:['tool','tool drill',{dig:2,craft:1},9],
  seal:['charm','seal papers',{speech:2,guile:1},9],
  cross:['hand','weapon crossbow',{blade:2,sight:1,might:1},19],
  beetle:['tool','tool beetle',{haul:2,dig:1,sight:2},16],
  fist:['offhand','glove armour',{guard:1,might:2,speech:1},22],
  quill:['tool','pen tool',{lore:1,speech:2,focus:1},19],
  banner:['back','standard relic',{heart:2,spirit:2,vigor:6},50],
}
export const stockId=id=>'guild'+id.charAt(0).toUpperCase()+id.slice(1)
export const kitItems=Object.fromEntries(Object.entries(issue).map(([k,[slot,tags,values,value]])=>{
  const [name,,,line]=gear[k]
  return [stockId(k),{name,desc:line+' Return at the guild bench to issue to a companion.',slot,tags,traits:values,value}]
}))
export const kitTraits=id=>issue[id]?.[2]||{}
const fmt=stats=>Object.entries(stats).map(([k,v])=>'+'+v+' '+k).join(' · ')
export function rack(c,add){
  const f=c.f
  link(c,add,'kit','Back to the bench','kit')
  for(const [i,id] of Object.keys(issue).entries()){
    const item=stockId(id),def=kitItems[item]
    if(f.rail.includes(id))add('draw'+id,'Take '+def.name,{hours:0,group:'For yourself',hint:def.slot+' · '+fmt(def.traits)+'. Equip from Character.'},()=>{
      f.rail.splice(f.rail.indexOf(id),1);c.give(item)
      c.log('You write your name in the stores ledger and take the '+def.name+' down from the peg.')
    })
    if(c.has(item))add('peg'+id,'Return '+def.name,{hours:0,group:'For the company',cost:{[item]:1},hint:traits(gear[id][2])+(c.wears(item)?'. Removes it if this is your last one.':'')},()=>{
      f.rail.push(id);c.log('Another piece back on the rail. Avice tries to rub out your name. She really ought to have used pencil.')
    })
  }
}

// Drill notes capture the loadout AT THE LESSON, including dynamic
// bonuses from other games. Store results, never copy or sequester relics.
export const manuals={
  sling:{name:'Rigging a stretcher',skill:'craft',uses:['dig','haul','might'],station:1,index:2,
    line:'Cross the poles under the head. Test the thing with your own weight before you ask a stranger to trust it.'},
  track:{name:'Finding a living track',skill:'wild',uses:['sight','speed','sail'],station:0,index:1,
    line:'One person always walks a little further than the others before they sit down to wait. Work out who it is.'},
  listen:{name:'Questioning a crowd',skill:'guile',uses:['stealth','luck','speech'],station:0,index:3,
    line:'A crowd gives an answer at once. Go round one at a time and you’ll have six or seven different answers, all better.'},
  rear:{name:'Covering a retreat',skill:'blade',uses:['guard','might','fire'],station:1,index:0,
    line:'Make yourself a landmark. Give the last person through a way to find you in the smoke.'},
  refuge:{name:'Making room',skill:'heart',uses:['speech','warmth','rain'],station:2,index:3,
    line:'If you have six beds and seven people, turn out the mattresses and give everyone a dry place on the floor.'},
  ledger:{name:'Keeping a casualty roll',skill:'lore',uses:['focus','spirit','sight'],station:2,index:2,
    line:'Take down names as people give them. Never number the same person twice. Leave room on the page for the ones you haven’t found.'},
}
export const stations=['Search','Carry','Shelter']
export const trait=(c,k)=>Math.max(0,Math.floor(c.trait(k)))
export function grade(c,m){
  const x=m.uses.reduce((a,k)=>a+Math.min(4,trait(c,k)),0)
  const points=c.rank(m.skill)+x
  return {points,tier:1+Number(points>=5)+Number(points>=10)+Number(points>=16)}
}
export const learned=(c,k)=>c.f.manuals[k]
export const drill=(c,k,s)=>learned(c,k)?.station===s?learned(c,k).tier:0
export const qual=(c,k)=>learned(c,k)?.name||'No special drill'
export function lessonText(c,k){
  const m=learned(c,k)
  return !m?'No field notes for '+k+'.':m.name+' '+m.tier+' · +'+m.tier+' '+stations[m.station]+' in relief work, +'+Math.ceil(m.tier/2)+' '+skills[m.index]+' in the field.'
}
export function teach(c,add){
  const k=c.f.focus
  link(c,add,'return','Return to '+k,'member')
  for(const [id,m] of Object.entries(manuals)){
    const {points,tier}=grade(c,m)
    const hint=m.skill+' + '+m.uses.join(', ')+' = '+points+'. +'+tier+' '+stations[m.station]+' and +'+Math.ceil(tier/2)+' '+skills[m.index]+'.'
    add('note'+id,m.name+' · '+tier,{hours:2,cost:{ink:1},group:'Demonstrate to '+k,hint,
      disabled:!ready(c,k)?'Unavailable':learned(c,k)?.name===m.name&&learned(c,k).tier>=tier?'Already learned':''},()=>{
      c.f.manuals[k]={name:m.name,station:m.station,index:m.index,tier}
      c.xp(m.skill);pause(c,'member')
      c.log('“'+m.line+'”\n\n'+k+' practises with you until the movement comes naturally. They keep the page. '+lessonText(c,k))
    })
  }
}
