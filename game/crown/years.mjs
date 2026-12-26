import {fight,watch,campaign,warPreview,gateOrders,riders} from './war.mjs'
import {lands,goods,gifts,idName,person,adult,living,kinAt,ruler,reign,describe,addGoods,spend,status,free,summary,quiet,sub,back,grant,treasury} from './common.mjs'
import {skills,years,succession} from './house.mjs'

const hunt=[
  ['The horn',0,'All along the sky the geese have wheeled about and fled into the summer. The first of the white riders sounds a horn. Somewhere in a nursery a child takes up the tune.'],
  ['Hounds',4,'A loose tooth, a taste for cherries, a fear of the dark. As each hound leaps the hedge someone in the kingdom loses one more thing from childhood.'],
  ['Bowmen',5,'There is time between the bowstring and the arrow for a soldier to grow a considerable beard. A boy on the wall comes down to his mother as old as she is.'],
  ['The White Sisters',6,'With terrific cries the sisters let down their hair. Across the field stands a wood of white thorn with a horse caught in every fork.'],
  ['Bridal host',7,'The torches burn by daylight. A great company in wedding dress comes laughing over the hill. Under every bridal veil is the white face of a hart.'],
  ['Vanguard',8,'All morning a glove on the point of a spear goes up and down, up and down. A hundred years away on the other side of the field a boy reaches for it from a tree.'],
  ['Moon cavalry',9,'The white horses are so tall the riders stand to duck under the moon. They carry their little sons and daughters before them in the saddle.'],
  ['The King of the Hunt',11,'For the first time you see the king in the boughs above the battle. The great tree sprouts an antler. The antler sprouts a thousand little gardens. In one of them a bride is looking up.']
]
const clashes=[
  ['On the far side of the river the golden heads begin to nod. The farmers pull their sickles through the last strip of standing corn and the hidden cavalry burst from it into sunlight.',
   'The men of the harvest lay down a path of sheaves for their new king. A horn sounds and all the wheat bends east.'],
  ['The shield wall opens at a whistle. A little mare with a cream mane comes down the pass alone. Behind her the cliff comes down in a terrible cloud of dust.',
   'The pass is gone. From this distance you can see a little stream of ants trailing down through the rock. Each ant is a knight in full armour.'],
  ['The sea draws back so far you can see the towers of the first city shining under the broken boats. Then the sea comes home.',
   'A party of men in shaggy white hides boards the flagship. The last thing you see of the admiral is a hand throwing his cap into the air.'],
  ['All through the charge the singers hold their breath. At the first note the riders go down like corn in the wind.',
   'The hunt rides through the east window. Hundreds of little pieces of the first sunrise lie shining in the yard.']
]
// A fief gives one base yield and each distinct adult art once per span.
// A new workshop raises all base yields there. Its second stage is regional.
export function income(f,i){
  const d=f.fiefs[i],a=[0,0,0,0]
  if(!free(f,i))return a
  a[i]=2+Number(d.work>0)
  for(const g of new Set(kinAt(f,i).filter(adult).flatMap(skills)))a[g]++
  if(d.work===2)a[(i+1)%4]+=2
  if(f.cities[2]===1&&i!==2&&free(f,2))a[2]+=f.fiefs[2].work
  if(d.law==='commons')a[i]++
  return a
}
const order=[0,1,2,3]
export function target(f){
  if(f.turn===0||f.turn>=8)return -1
  const eligible=order.filter(i=>free(f,i))
  return eligible.sort((a,b)=>f.fiefs[a].years-f.fiefs[b].years||(a+4-f.turn%4)%4-(b+4-f.turn%4)%4)[0]??-1
}
export function guard(f,i){
  const d=f.fiefs[i]
  return d.wall*2+kinAt(f,i).filter(adult).length*(f.cities[1]===1?2:1)+2*Number(reign(f,1))+2*Number(d.law==='guard')+
    Number(f.watch&&f.fiefs.some((q,j)=>i!==j&&free(f,j)&&q.wall>0))
}
export function warning(f){
  const h=hunt[f.turn]
  if(f.war.stage===2)return campaign(f)
  return !h?(f.fiefs.some(d=>d.taken)?'The Hunt has stopped. Its garrisons still hold land. Visit to reclaim it.':'The white riders are gone. The years are yours to give.'):
    f.turn===0?'First council · no battle. Thereafter the Hunt strikes the free fief with fewest years after tribute.':
    'Council '+(f.turn+1)+'/8 · '+h[0]+' '+h[1]+'. They strike the youngest free fief after tribute. Ties start at '+lands[f.turn%4]+' and go down the roll.'
}
export function districts(f){
  return lands.map((s,i)=>{
    const d=f.fiefs[i]
    return s+' · '+d.years+' years · '+(free(f,i)?describe(income(f,i))+' · guard '+guard(f,i):status(f,i))+
      (kinAt(f,i).length?' · '+kinAt(f,i).map(p=>p.name+' '+p.age).join(', '):'')
  }).join('\n')
}
function attack(f,report){
  const [type,strength,prose]=hunt[f.turn]
  const i=target(f)
  if(i<0)return f.turn===0?'No battle this council.':'No free fief. The Hunt rides unopposed.'
  const passive=guard(f,i),gap=Math.max(0,strength-passive)
  const maxKnights=Math.min(f.stock[1],reign(f,0)?40:f.stock[0]*2)
  const stars=f.tactic==='stars'?Math.min(f.stock[3],Math.ceil(gap/2)):0
  const charge=f.tactic==='hold'?0:Math.min(maxKnights,Math.max(0,gap-2*stars))
  const win=passive+2*stars+charge>=strength
  const cost=[reign(f,0)?0:Math.ceil(charge/2),charge,0,stars]
  let outcome=lands[i]+' · '+type+' '+strength+' against guard '+passive+'. '
  if(win){
    spend(f,cost,0)
    f.wins++;f.horns++
    for(const p of kinAt(f,i).filter(adult))p.veteran=true
    outcome+='Hold'+(gap?' for '+describe(cost):' without losses')+'. Gain one antler.'
  }else{
    f.fiefs[i].taken=true
    outcome+='Falls to the Hunt. Spend nothing. Visit to reclaim it.'
  }
  report.push(clashes[i][Number(!win)])
  return outcome
}
// Apply to a private copy for previews. Dependency-free and deterministic,
// including mid-plan changes of dynasty and one-time calendar interventions.
export function forecast(src){
  const f=JSON.parse(JSON.stringify(src)), report=[], notes=[]
  for(const i of f.plan){
    const d=f.fiefs[i],a=income(f,i)
    const before=f.stock.slice()
    addGoods(f,a)
    notes.push(lands[i]+' +6 · '+describe(f.stock.map((n,j)=>n-before[j])))
    d.years+=6
    years(f,i,report)
    succession(f,report)
  }
  // Keep initial characters, living kin, twelve tombs, and their direct relatives.
  const keep=new Set([1,2,3,4,5,6,...f.war.houses.map(h=>h.id),f.ghost,...f.burials,...living(f).map(p=>p.id)])
  for(const p of f.kin.filter(q=>keep.has(q.id))){keep.add(p.parent);keep.add(p.ward)}
  f.kin=f.kin.filter(q=>keep.has(q.id))
  const event=hunt[f.turn],story=event?.[2]||''
  const battle=event&&f.plan.length===2?attack(f,notes):''
  if(f.plan.length===2)fight(f,src,report)
  f.turn++;f.retired=false;f.imported=false
  f.orders=2+Number(f.elected)+Number(reign(f,2))+Number(f.ending==='The children have the ladder.')
  quiet(f)
  return {f,battle,story,notes,report}
}
export function planScene(f){
  if(f.plan.length<2)return (f.plan.length?'Six years to '+lands[f.plan[0]]+'. Pick the second span.':'Give two spans of six years. The same fief may have both. Everyone elsewhere stands still.')+'\n\n'+districts(f.plan.length?forecast(f).f:f)
  const p=forecast(f)
  const next=p.f,changes=[]
  for(const q of living(f)){
    const future=person(next,q.id)
    if(future.age>=70)changes.push(q.name+' dies at 70')
    else if(future.age!==q.age){
      const adultNow=adult(future)&&!adult(q)
      const learned=future.second!==q.second?' · learns '+gifts[future.second]:''
      changes.push(q.name+' → '+future.age+(adultNow?' · comes of age':'')+learned)
    }
  }
  if(next.king!==f.king)changes.push(idName(next,next.king)+' takes the throne')
  for(const [i,q] of next.fiefs.entries()){
    if(q.rebel&&q.rebel!==f.fiefs[i].rebel)changes.push(lands[i]+' secedes with '+idName(next,q.rebel))
    if(!q.rebel&&f.fiefs[i].rebel)changes.push(lands[i]+' rejoins')
  }
  return ['Preview · '+p.notes.slice(0,2).join(' / '),changes.join('\n'),p.battle,warPreview(f,next), 'After the council · '+treasury(next)+' · '+next.orders+' orders'].filter(Boolean).join('\n\n')
}
export function resolve(c){
  const f=c.f,rev=f.reigns,p=forecast(f),gate=riders(f)
  Object.assign(f,p.f)
  c.log(['Council '+f.turn+' · '+p.notes.slice(0,2).join(' / '),...p.report,p.story,p.battle,p.notes[2]].filter(Boolean).join('\n\n'))
  if(f.war.stage===3&&!f.war.rewarded){watch(c);f.war.rewarded=true}
  if(gate>=0)grant(c,'sortie','Turned the White Hunt on the eater of the sun')
  if(f.reigns>rev)grant(c,'succession','Set the next sovereign on the throne of the Yearwood')
  if(f.turn===1)grant(c,'years','Dealt twelve years between the four fiefs')
  if(f.wins>=4)grant(c,'horns','Won four fields against the White Hunt','crownHorn')
  if(f.turn===8){
    grant(c,'winter','Lived through the eight councils of the White Hunt')
    const held=f.fiefs.filter(d=>d.taken).length
    const home=held===4?'He tries each of the four windows. At every one a horse puts its head in to have its nose rubbed. “I seem to have brought the whole stable home.”':held?'He whistles. Somewhere out in the kingdom a horse answers. “They’ll go on holding the roads till someone comes to turn them out.”':''
    c.log(['All over the kingdom the horses put their heads down and begin to crop the grass. Only the little wicket in the trunk of the tree remains white.','Something scrapes against the wood. A thin man comes through sideways, easing one antler after the other through the little door. His wedding ring hangs loose on his hand.\n\n“My name is Oren,” he says. “I came down for a ladder.”',home,'Beyond the wicket lies the kingdom that grew up in the years you passed over. Speak to Oren at the high table.'].filter(Boolean).join('\n\n'))
  }
}
export function calendar(c,add){
  const f=c.f
  back(c,add,'back','Cancel the division')
  if(f.plan.length)sub(add,'undo','Take back six years','No time has passed.',()=>{f.plan.pop();f.war.gate=-1;c.log('The branch springs back.')})
  if(f.plan.length<2){
    const now=f.plan.length?forecast(f).f:f
    for(let i=0;i<4;i++){
      const d=now.fiefs[i],q=kinAt(now,i)
      sub(add,'year'+i,'Six years to '+lands[i]+' · '+d.years+' → '+(d.years+6),
        (free(now,i)?'Collect '+describe(income(now,i)):status(now,i))+
        (q.length?'. '+q.map(p=>p.name+' '+(p.age+6>=70?'dies':p.age+6)).join(', '):'')+'.',()=>{
          f.plan.push(i);c.log(planScene(f))
        },f.plan.length?'Second span':'First span')
    }
    return
  }
  const p=forecast(f)
  gateOrders(c,add,planScene)
  if(f.turn>0&&f.turn<8){
    for(const [id,label,hint] of [
      ['ride','Send the cavalry','Pay a knight per missing guard and one grain per pair, rounded up.'],
      ['stars','Call down stars first','Spend stars worth two guard each, then cavalry.'],
      ['hold','Keep the reserve','Use only the standing guard.']
    ])if(f.tactic!==id)sub(add,'use'+id,label,hint+' '+forecast({...f,tactic:id}).battle,()=>{
      f.tactic=id;c.log(planScene(f))
    },'Standing orders')
  }
  add('pass','Let the twelve years pass',{hours:1,group:'Decision',hint:p.battle+' Unused orders lapse. Death and succession are permanent.'},()=>resolve(c))
}
