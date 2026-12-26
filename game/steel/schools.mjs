// Importing this file creates no dependency on the optional adventures.
// Recovered and improvised weapons carry a school tag. We preserve the
// original slot and traits wherever these exist.
import {schools,kinds,spells,lessons,requirements,kits} from './arms.mjs'
const traditions={
  furnacesBell:['hammer','tool','well'],furnacesPlane:['axe','tool','root'],
  steelJack:['hammer','tool','iron'],steelCrank:['shield','offhand','iron'],
  // School, slot, individual battle property. The latter never grants a
  // global stat. Any gear with a recognised weapon tag also works.
  knife:['knife','hand'],coreRod:['staff','tool','well'],
  listsSword:['sword','hand','oath'],listsPole:['spear','hand','well'],
  fireSabre:['sword','hand','coal'],fireChain:['chain','back','coal'],fireSledge:['hammer','tool','coal'],fireKnife:['knife','offhand','well'],
  hostBaton:['staff','offhand','oath'],hostDrum:['hammer','offhand','oath'],
  vaultMitt:['hand','hand','iron'],vaultShield:['shield','offhand','iron'],
  dmIvory:['knife','hand','cold'],dmHinge:['knife','offhand','veil'],
  reefTooth:['spear','hand','well'],reefScion:['staff','hand','root'],
  gaolFile:['knife','tool','iron'],gaolLink:['chain','offhand','iron'],
  belowHook:['chain','tool','well'],belowChalk:['staff','tool','veil'],belowBell:['hammer','offhand','oath'],
  deepMallet:['hammer','hand','iron'],fenGauge:['chain','tool','root'],
  sailTin:['shield','offhand'],sailTackle:['chain','tool','well'],sailFlare:['staff','offhand','coal'],
  cragPlumb:['chain','tool','cold'],afterCandle:['hand','offhand','veil'],
  towerLens:['staff','tool','veil'],arenaLadle:['hammer','hand','oath'],
  wdQuill:['knife','offhand','iron'],heistGlove:['hand','hand','veil'],heistRule:['axe','tool','iron'],
  roadFan:['sword','hand','well'],pairFork:['knife','offhand','oath'],kiteGlass:['staff','hand','storm'],
  packAntler:['axe','hand','root'],scType:['hand','offhand','iron'],scBox:['shield','offhand'],
  feastStar:['axe','hand','coal'],hallLatch:['knife','offhand','veil'],hallMitts:['hand','hand','coal'],
  silkRule:['sword','tool','root'],lpPunch:['hand','tool','veil'],
  huntHorn:['staff','hand','oath'],huntShell:['shield','offhand','coal'],
  colonySting:['knife','hand','root'],colonyCrook:['staff','hand','root'],
  // Keep the fork in Void’s tool slot even when Steel enriches it first.
  voidFork:['spear','tool','veil'],voidChoirBell:['hammer','offhand','veil'],
  shMolar:['knife','offhand','well'],shConch:['shield','offhand','well'],villageStick:['staff','tool','oath'],
  wheelRatchet:['hammer','tool','iron'],wheelPlate:['shield','offhand','iron'],
  oxRule:['staff','tool','iron'],songComb:['hand','offhand','well'],songRope:['chain','back','well'],songTongue:['knife','offhand','oath'],
  wyrmPin:['knife','hand','cold'],wyrmCup:['hand','offhand','cold'],ranchString:['bow','hand','root'],
  ranchMitten:['hand','offhand','iron'],mkShell:['shield','offhand','veil'],mkBoat:['spear','tool','well'],
  mrLatch:['chain','offhand','root'],mrHome:['chain','back','root'],miDart:['spear','hand','veil'],
  tidePalm:['hand','offhand','storm'],angNeedle:['knife','tool','well'],innGloves:['hand','offhand','iron'],
  pathSickle:['axe','hand','root'],pathCalipers:['knife','tool','iron'],pressDie:['hammer','hand','iron'],
  vaultPin:['knife','hand','iron'],
  crownFang:['knife','hand','coal'],crownDouble:['sword','hand','veil'],
  frontRod:['hammer','hand','iron'],guildPike:['spear','hand'],
  guildCross:['bow','hand'],marchSling:['bow','hand'],
  ctWhisk:['knife','hand','well'],ratkingAxe:['axe','hand'],
  royalSwitch:['sword','hand','root'],trB4a:['hammer','hand'],
}
export const enrich=Object.fromEntries(Object.entries(traditions).map(([k,[kind,slot]])=>[k,{tags:kind==='shield'?'shield':'weapon '+(kind==='hand'?'fist':kind),slot}]))
const aliases={knife:'knife',sword:'sword',axe:'axe',spear:'spear',pole:'spear',hammer:'hammer',mace:'hammer',bow:'bow',chain:'chain',hook:'chain',fist:'hand',staff:'staff',wand:'staff',blade:'sword'}
const property={
  coal:'Heat. Add 2 to a burning target.',iron:'Iron. Pierce 1 armour.',cold:'Rime. +2 to pinned targets.',
  root:'Sap. First wound poisons.',well:'Tide. +2 against wet targets.',oath:'Oath. +2 with honour 3.',
  veil:'Veil. +2 at night.',storm:'Storm. +2 during rain, snow or thunder.',
}
function arm(c,id){
  const item=c.item(id),tags=item.tags
  if(tags.includes('shield')) return
  const kind=traditions[id]?.[0]||Object.keys(aliases).map(k=>tags.includes(k)&&aliases[k]).find(Boolean)
  if(!kind) return
  const effect=traditions[id]?.[2]||Object.keys(property).find(k=>tags.includes('edge'+k))||''
  return {kind,id,name:item.name,effect}
}
export const bare={kind:'hand',id:'',name:'Bare hands',effect:''}
export function available(c){
  return [...Object.values(c.state.gear).filter(k=>c.wears(k)).map(id=>arm(c,id)).filter(Boolean),bare]
}
export function wield(c){
  const options=available(c)
  const preferred=c.f.bout?.weapon??c.f.prefer
  return options.find(a=>a.id===preferred)||options[0]
}
export function detail(a){
  return a.name+' · '+schools[a.kind].name+(a.effect?' · '+property[a.effect]:'')
}
export function feature(c,tag){
  return Object.values(c.state.gear).some(id=>c.wears(id)&&c.item(id).tags.includes(tag))
}
export function proficiency(f,k){
  const n=f.practised[k]||0
  const q=f.proofs?.[k]
  if(n<5||!q||q.kinds.length<2) return n>=3?3:n>=1?2:1
  if(n<8||!q.feat||!q.fierce) return 4
  return n>=12&&q.great?6:5
}
export const feats={
  knife:'Hit from behind. Duck under, then strike.',
  sword:'Land a counter against a close attack.',
  axe:'Strip the last point of armour.',
  spear:'Catch an advance on a planted point.',
  hammer:'Slam a target against a boundary.',
  bow:'Damage a called part from four or more paces.',
  chain:'Pull a target two or more paces in one stroke.',
  hand:'Spare a beaten foe after winning in the open hand school.',
  staff:'Strike with the staff and follow with a damaging spell.',
}
function goals(f,k){
  const q=f.proofs?.[k]||{kinds:[]}
  return 'Field proofs · '+Math.min(2,q.kinds.length)+'/2 enemies. '+(q.feat?'Feat earned.':'Feat · '+feats[k])+' '+(q.fierce?'Veteran earned.':'Veteran · defeat 18+ life.')+' '+(q.great?'Apex earned.':'Apex · defeat 28+ life.')
}
export function techniques(f,k){
  const path=f.path[k]||0,p=proficiency(f,k)
  return [0,1,...(p>1?[path?4:2]:[]),...(p>2?[path?5:3]:[]),...(p>4?[path?2:4]:[]),...(p>5?[path?3:5]:[])]
}
export const crown=(f,k)=>proficiency(f,k)>=4?f.path[k]||0:-1
// A familiar easy target can still supply a new field feat after training.
export function earnsCredit(f,k,b){
  return (f.practised[k]||0)<5||b.max>=18||!f.proofs[k]?.kinds.includes(b.id)
}
export function record(c,k,b=null){
  const f=c.f,stage=proficiency(f,k)
  if(!k){c.log('No weapon found its mark. A weapon hit or counter earns school credit.');return}
  const credit=!b||earnsCredit(f,k,b)
  if(b){
    const q=f.proofs[k]??={kinds:[],fierce:false,great:false,feat:false}
    if(!q.kinds.includes(b.id)) q.kinds.push(b.id)
    if(b.max>=18) q.fierce=true
    if(b.max>=28) q.great=true
    if(!q.feat&&(b.feats[k]||k==='hand'&&b.resolution==='spare')){
      q.feat=true
      c.log('Field proof for '+schools[k].name+'. '+feats[k])
    }
  }
  if(credit) f.practised[k]=Math.min(12,(f.practised[k]||0)+1)
  else if(f.practised[k]<12) c.log('No more '+schools[k].name+' credit here. Try unfamiliar prey or a foe with at least 18 life.')
  // One proof may unlock several banked ranks. Recover missing braids from
  // older saves on the next victory in that school, once per milestone.
  const rank=proficiency(f,k),s=schools[k]
  if(rank>stage){
    const cap=stage<4&&rank>=4?'You earn the '+s.crowns[f.path[k]||0][0]+' capstone. ':''
    c.log(s.name+' · mastery '+rank+'. '+cap+'Check your techniques at the post or between road fights.')
  }
  if(rank===6&&c.mark(k,'Mastered the '+s.name.toLowerCase()+' school')){
    c.give('steelBraid')
    c.log('The keeper knots a strand of the rank cord around your wrist.')
  }
  if(kinds.every(id=>proficiency(f,id)===6)&&c.mark('nine','Carried the nine weapons to mastery')){
    c.give('steelMaster')
    c.log('You look down at the pattern of calluses on your palms. A small hard knot for every grip, every cord, every edge. The masters unbolt the first sword from the rafters and hand it to you.')
  }
}
export function schoolScene(c){
  const f=c.f,s=f.study
  if(s==='spells') return 'Prepare three spells. Once learned, a spell stays in the book. Learn from skills, equipment and deeds. At the start of a fight you have a little spark. Take aim or use a staff to gather more.\n\nPrepared · '+(f.book.map(k=>spells[k].name).join(', ')||'nothing')+'.'
  if(s==='buy') return 'Once you own a weapon, equip it through Character. Equip more than one in different slots to switch between blows. A tool, hook or pole from another trade may serve.'
  if(!s) return 'In hand · '+detail(wield(c))+'\n\nEach first victory with a school opens a branch. Choose either line here between fights. At mastery 4 you earn its capstone. Mastery 5 and 6 open the other line’s techniques too.\n\n'+kinds.map(k=>schools[k].name+' '+proficiency(f,k)).join(' · ')
  const h=schools[s],p=proficiency(f,s),path=f.path[s]||0
  return h.name+' · mastery '+p+'/6 · '+(f.practised[s]||0)+' credits. '+h.desc+' Uses '+h.stat+'.\n\n'+h.crowns.map(([name,text],i)=>(path===i?'Active · ':'')+name+' · '+h.moves[2+i*2].name+' → '+h.moves[3+i*2].name+'. At mastery 4 · '+text).join('\n')+
  '\n\nTechniques · '+techniques(f,s).map(i=>h.moves[i].name).join(', ')+'. Mastery rises at 1, 3, 5, 8 and 12 credits. Drill the first three at the post. After five, seek new prey or foes with 18+ life. Rank 4 needs two enemy types, 5 adds the feat and veteran proof, 6 adds apex.\n'+goals(f,s)
}
export function choose(c,add,combat=false){
  const f=c.f,b=f.bout
  for(const a of available(c)){
    if(a.id===wield(c).id) continue
    add('pick'+(a.id||'fist'),'Use '+a.name,{hours:0,group:'Grip',hint:detail(a)},()=>{
      if(combat) {b.weapon=a.id; b.tab=''}
      else f.prefer=a.id
      c.log('You change your grip. '+detail(a))
    })
  }
}
const purchase=['knife',...Object.keys(kits)]
export function schoolActions(c,add,post){
  const f=c.f,s=f.study
  if(s){
    add('schools','See all schools',{hours:0,group:'Weapons'},()=>{f.study='';c.log('The weapons lie in order from shortest to longest.')})
    if(s==='buy'){
      for(const id of purchase){
        const obj=c.item(id),price=kits[id]?.[5]||5
        add('buy'+id,obj.name,{cost:{coin:price},group:id==='steelBoss'||id==='knife'?'Sundries':'Arms',hint:obj.desc},()=>{
          c.give(id)
          c.log('The armourer strops a maker’s number off the grip. Equip through Character.')
        })
      }
      return
    }
    if(s==='spells'){
      for(const [k,move] of Object.entries(spells)){
        const ready=f.book.includes(k),known=f.known.includes(k)||requirements[k](c)
        add('learn'+k,(ready?'Forget ':'Prepare ')+move.name,{group:ready?'Prepared':known?'Spellbook':'To learn',hours:0,
          disabled:!known?lessons[k]:!ready&&f.book.length>=3?'Put one spell away first.':'',hint:move.text},()=>{
          if(!f.known.includes(k)) f.known.push(k)
          if(ready) f.book=f.book.filter(a=>a!==k)
          else f.book.push(k)
          c.log(ready?'You smooth the paper flat. The words stay in your head.':'You score the sign of '+move.name+' into the heel of your hand.')
        })
      }
      return
    }
    const h=schools[s],other=1-(f.path[s]||0)
    add('branch','Follow '+h.crowns[other][0],{hours:0,group:'Practice',hint:'Swap your branch and capstone. You can switch again between fights.'},()=>{
      f.path[s]=other
      c.log('You turn the practice dummy on its post and try the other side.')
    })
    if(post&&(f.practised[s]||0)<3) add('drill','Drill with '+h.name.toLowerCase(),{hours:3,group:'Practice',hint:'Learn one credit. Practice weapons provided.'},()=>{
      c.log('You step in and out on a line eight hundred times. Someone has drawn a fresh chalk line for you to wear through tomorrow.')
      c.xp(s==='staff'?'lore':'blade')
      record(c,s)
    })
    return
  }
  choose(c,add)
  for(const k of kinds) add('study'+k,schools[k].name+' · '+proficiency(f,k),{hours:0,group:k==='staff'?'Arts':'Schools',hint:schools[k].desc},()=>{
    f.study=k
    c.log('You trace the footholds of the '+schools[k].name.toLowerCase()+' school.')
  })
  add('magic','Prepare spells',{hours:0,group:'Arts',hint:'Choose three spells.'},()=>{f.study='spells';c.log('You turn the pages slowly. Some of them bite.')})
  if(post) add('shop','Buy arms',{hours:0,group:'Arts'},()=>{f.study='buy';c.log('The keeper rolls the blanket back from her stock.')})
}
