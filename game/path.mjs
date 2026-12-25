// Learned ranks unlock professions, external boosts cannot unlock their own source.
// path:past, path:master. Techniques stay in Character → Training.
import {past,trees,trades} from './path/trades.mjs'
import {modify,after,activate,delivery} from './path/powers.mjs'
const goods={
  pathSickle:['Reaping hook','hand','blade tool',{wild:1,craft:1}],
  pathCalipers:['Brass calipers','tool','tool brass',{focus:2,craft:1}],
  pathRing:['Witness ring','charm','jewel silver',{speech:1,heart:1}],
  pathCoat:['Stranger’s coat','body','cloth wool garment',{warmth:1,stealth:2}],
  pathHelm:['Kettle helm','head','iron armor',{guard:1,might:1}],
  pathRule:['Folding rule','tool','tool wood',{lore:1,sight:1}],
  pathSeed:['Wayside seed',null,'seed grain food'],
  pathPaper:['Scrivener’s paper',null,'paper material']
}
for(const [id,extra] of Object.entries({blade:'might',craft:'focus',heart:'speech',guile:'stealth',lore:'spirit',wild:'sight'}))
  goods['pathOath'+id]=['Knot of '+id,'charm','cord charm',{[id]:2,[extra]:4}]
const describe=traits=>Object.entries(traits).map(([k,v])=>'+'+v+' '+k).join(', ')
const items=Object.fromEntries(Object.entries(goods).map(([id,[name,slot,tags,traits]])=>[id,{name,slot,tags,traits,desc:traits?'Equip on '+slot+' for '+describe(traits)+'.':'Small supplies from a working life.'}]))
const action=(add)=>(id,label,options,run)=>add(id,label,{group:'Training',hours:0,...options},run)
const clerk=job=>['path:past','path:pastcell','path:trainguile','path:take'+job]
function join(c,job){
  const f=c.f
  f.job=job;f.menu='';f.charge=0
  const t=trades[job]
  c.log('Your new calling is '+t.name.toLowerCase()+'. You gain '+describe(t.traits)+'.')
}
function options(c,add){
  const f=c.f,k=f.menu
  const button=action(add)
  const back=()=>{f.menu=''}
  if(k){
    button('back','Back to training',{},back)
    if(k==='past') {
      for(const [id,[label,skill,line,bag]] of Object.entries(past)){
        button('past'+id,label,{hint:line+' Gain 9 '+skill+' XP and '+bag.map(k=>c.item(k).name).join(', ')+'. This choice is permanent.'},()=>{
          f.past=id;back();c.log(line)
          c.xp(skill,9);for(const k of bag)c.give(k)
          c.mark('past',label)
        })
      }
    }else if(trees[k]){
      const rank=c.baseRank(k)
      for(const [id] of trees[k]){
        const t=trades[id]
        button('take'+id,(f.job===id?'Current · ':'Choose ')+t.name,{
          hint:describe(t.traits)+'. Rank 3 · '+t.hint+' Rank 6 · '+t.six+' Rank 9 · '+t.nine+' '+describe(t.master)+'.',
          disabled:!rank?'Learn rank 1 in '+k+'.':f.job===id?'Already practising.':f.job&&c.hour<f.change?'Change in '+(f.change-c.hour)+'h.':''
        },()=>{
          if(f.job)f.due=Math.max(c.hour+4,f.due)
          f.change=c.hour+12;join(c,id)
        })
      }
    }
    return
  }
  if(!f.past)button('past','Choose your past',{hint:'Gain an heirloom and 9 XP in one skill, enough for rank 3 from scratch.'},()=>{f.menu='past'})
  if(f.job){
    const t=trades[f.job],r=c.baseRank(t.skill)
    if(r>=3)activate(c,button,f.job,r)
    delivery(c,button)
    if(f.contract)button('settle','Buy out the company contract',{cost:{coin:f.balance},hint:'Keep the pay from your next job. You can take another advance when the technique is ready.'},()=>{
      f.contract=0
      c.log('The clerk holds your receipt up to the light. He puts a line through your name and lets you draw the second one.')
    })
    if(f.bandage)button('dress','Use a dressing · '+f.bandage,{disabled:c.hp===c.maxHp?'Uninjured':'',hint:'Recover health.'},()=>{
      f.bandage--;c.heal(f.job==='hand'&&r>=9?12:6);c.log('You tie the ends off with your teeth.')
    })
  }
  for(const [skill,list] of Object.entries(trees)){
    button('train'+skill,skill[0].toUpperCase()+skill.slice(1)+' · '+c.baseRank(skill),{hint:list.map(([id,name])=>name+(id===f.job?' (active)':'')).join(' · ')},()=>{f.menu=skill})
  }
}
export default {
  id:'path',title:'Past lives and callings',items,
  guide:{at:'inn',text:'Choose a past and take up one of eighteen trades in Character, under Training. You can do this anywhere.'},
  init:()=>({past:'',job:'',menu:'',due:0,change:0,charge:0,packet:null,delivered:false,promise:'',contract:0,balance:15,bandage:0,guard:0,
    roads:0,newPlaces:0,invites:[],thefts:{},practice:{},salvage:[],find:0,paid:0,saved:0}),
  actions:options,modify,after,
  bonuses(c){
    const f=c.f
    if(!f.job)return
    const t=trades[f.job],out={...t.traits}
    if(c.baseRank(t.skill)>=9)for(const [k,n] of Object.entries(t.master))out[k]=(out[k]||0)+n
    if(f.guard>c.hour)out.guard=(out.guard||0)+2
    return out
  },
  training(c){
    const f=c.f
    const a=[]
    if(f.past)a.push(past[f.past][0])
    if(f.job){
      const t=trades[f.job],r=c.baseRank(t.skill)
      a.push(t.name+' · '+t.skill+' rank '+r+(f.charge?' · '+f.charge+' charges':''))
      a.push(r<3?'At rank 3 · '+t.hint:r<6?'At rank 6 · '+t.six:r<9?t.six+' At rank 9 · '+t.nine:t.six+' '+t.nine)
      if(r>=3&&f.job==='palm')a.push('Try a new crowd for 2 Guile XP. Check Training after the first lift in each town.')
      if(r>=3&&f.job==='barter')a.push('Practise on a dearer deal or in a new place. Local discounts teach at 3, 6 and 12 coin before your reduction.')
      if(r>=3&&f.job==='salt')a.push('Earn Guile XP for a new destination or a better run there. Aim for 3, 6, 9 or 12 distinct stops.')
    }
    if(f.promise)a.push('Promised deed for '+f.promise+'.')
    if(f.contract)a.push('The company takes your earnings for '+f.contract+' more hours of paid work or '+f.balance+' coin, whichever comes first. This follows you if you change calling.')
    if(f.packet)a.push('Parcel from '+c.place(f.packet.from).name+' · '+f.packet.places.length+' of 12 paid stops. '+(f.packet.places.length?'Deliver at another settlement. Counted so far · '+f.packet.places.map(k=>c.place(k).name).join(', '):'Take a public road to start the run.'))
    if(f.menu==='past')a.push('Pick one past. You can leave this decision for later.')
    else if(!f.job||f.menu)a.push('One calling at a time. Change after 12 hours. Changing clears stored charges and delays the new technique for at least 4 hours.')
    return a.join('\n')
  },
  tests:[
    {name:'an advance is still outstanding after a holiday',steps:['path:past','path:pastsiege','path:trainblade','path:takeedge','path:use','rest','rest'],
      check:c=>{
        let reason
        activate(c,(id,_,options)=>{if(id==='use')reason=options.disabled},c.job,3)
        return c.hour>=c.f.due&&!!reason&&c.f.balance===15&&c.f.contract===12
      }},
    {name:'buy out after a change of trade',steps:['path:past','path:pastsiege','path:trainblade','path:takeedge','path:use','go:green','bake','rest','rest','path:trainheart','path:takehouse','spin','path:settle','bake'],
      check:c=>!c.f.contract&&c.count('coin')===20},
    {name:'the last penny buys back the sixth shift',steps:['path:past','path:pastsiege','path:trainblade','path:takeedge','path:use','go:green',Array(6).fill('bake')],
      check:c=>!c.f.contract&&c.count('coin')===30},
    {name:'master in service without changing jobs',steps:['path:past','path:pastcourt','path:trainheart','path:takehouse','go:green',Array(36).fill('bake')],
      check:c=>c.done('path:master')&&c.baseRank('heart')===9&&c.trait('heart')===1},
    {name:'from drill to watch',steps:['path:past','path:pastsiege','wear:pathHelm','path:trainblade','path:takeward','path:use','go:green','remove:pathHelm'],
      check:c=>c.f.charge===5&&c.trait('guard')===1&&c.maxHp===24},
    {name:'factor',steps:[clerk('barter'),'path:use','go:green','go:market','buy:rope'],
      check:c=>c.count('coin')===11&&c.f.charge===2&&c.state.xp.guile===10},
    {name:'a better deal after two identical sales',steps:[clerk('barter'),'path:use','go:green','go:market','buy:rope','sell:rope','buy:rope','sell:rope','buy:gem'],
      check:c=>c.count('coin')===3&&c.f.charge===0&&c.state.xp.guile===12},
    {name:'from a stolen buckle to a second coat',steps:[clerk('palm'),'path:use','path:pupil','rest','rest','go:green','path:use','path:pupil','rest','rest',
      'go:market','buy:cloth','path:use','path:pupil','rest','rest','path:use','rest','rest','go:quay','path:use','path:pupil','go:free','path:use'],
      check:c=>c.state.xp.guile===31&&c.baseRank('blade')===1&&c.hp===20&&c.f.thefts.market===1&&c.f.thefts.quay===2},
    {name:'a lesson waits after the crowd forgets',steps:[clerk('palm'),'path:use','go:green','helm','go:woods','cut:2','cut:1','wait','wait','wait','window','go:green','go:inn','path:pupil'],
      check:c=>c.done('core:window')&&c.state.xp.guile===14&&c.f.thefts.inn===2},
    {name:'better destination record despite backtracking',steps:[clerk('salt'),'path:use','go:green','path:drop','rest','rest','path:use','go:inn','path:drop','rest','rest',
      'path:use','go:green','go:woods','go:fen','go:woods','go:green','path:drop'],
      check:c=>c.state.xp.guile===12&&c.count('coin')===46},
    {name:'fuel',steps:['path:past','path:pastchart','path:trainlore','path:takeglass','path:use','go:green','go:market','buy:oil','sell:oil'],
      check:c=>c.f.charge===4&&c.has('oil',2)},
    {name:'carry the south parcel',steps:['path:past','path:pastcell','path:trainguile','path:takesalt','path:use','go:green','go:market','path:drop'],
      check:c=>!c.f.packet&&c.has('coin',25)},
    {name:'finish a last run as an apprentice outrider',steps:['path:past','path:pastcell','path:trainguile','path:takesalt','path:use',
      'go:green','helm','go:inn','rest','rest','path:trainblade','path:takewolf','go:green','go:market','path:drop'],
      check:c=>!c.f.packet&&c.job==='wolf'&&c.count('coin')===25&&c.state.xp.guile===9},
    {name:'two households leave four meals',steps:['path:past','path:pastcourt','path:trainheart','path:takehouse','go:green',Array(14).fill('bake'),
      'path:use','go:inn','rest','rest','path:use'],check:c=>c.f.charge===4},
    {name:'salvage',steps:['path:past','path:pastmill','path:traincraft','path:takewaste','go:green','go:market','sell:wood','path:use'],check:c=>c.has('wood')},
    {name:'new public roads',steps:['path:past','path:pastsiege','path:trainblade','path:takewolf','path:use','go:green','go:woods','go:fen','go:woods'],check:c=>c.hour===8&&c.f.charge===0},
    {name:'a hot stove',steps:['path:past','path:pastfield','path:trainwild','path:takebear','path:use','go:green'],check:c=>c.f.charge===8}
  ]
}
