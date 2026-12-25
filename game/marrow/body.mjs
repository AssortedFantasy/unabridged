import {inborn,active} from './work.mjs'
import {showStats} from './kit.mjs'
import {organs,grafts,qualities,stats,bulk,cap,has,list,menu,warm,unsafe} from './common.mjs'

export const startBody=()=>({
  parts:Array(5).fill(''),known:Object.keys(grafts).filter(id=>grafts[id][4]==='starter'),
  slot:-1,panel:false,imprints:[null,null,null],abroad:false,visits:0,fever:0,offset:0,
  clicks:0,script:[],study:false
})
export const partNames=parts=>list(parts.map(id=>id && grafts[id][1]),'Ordinary human')
const rating=part=>list([...part[3]].map((v,i)=>v==='0'?'':qualities[i]+' '+v))
function summary(f) {
  const s=stats(f)
  return partNames(f.parts)+' · '+bulk(f.parts)+'/'+cap(f)+' bulk\n'+qualities.map(k=>k+' '+s[k]).join(' · ')+(s.bonds.length?' · '+s.bonds.join(', '):'')
}
const hints=[
  'Pair bark with a weather flower, velvet with horns, or a mantle with hooks.',
  'Stone mitts pair with a ram brow, fans with gills, wings with a bill.',
  'Try a drum under chapel mouths, or grow a hearth under an oil throat.',
  'Match a witness eye to mirror scales, or a diadem to a second heart.',
  'Keep a pod under a roof of teeth, or wear a mourning veil over a still organ.'
]
export function bodyText(f) {
  if(!f.panel) return ''
  let line=summary(f)+(bulk(f.parts)?'\n'+(f.abroad?'Active traits':'Available at the Rib Roads')+' · '+showStats(active(f)):'')
  if(f.slot===-1) return line+'\n\nOne part per region. Pair certain parts for extra ratings. Regrow any known shape for free, one hour at a time. For extra capacity, fit out a barge, win pilot wings, settle the palace or plant the nursery.'
  if(f.slot===5) return line+'\n\n'+f.imprints.map((p,i)=>(i+1)+' · '+(p?partNames(p):'blank')).join('\n')
  const missing=Object.entries(grafts).filter(([k,p])=>p[0]===f.slot && !f.known.includes(k))
  return line+'\n\n'+hints[f.slot]+(missing.length?'\nUndiscovered · '+missing.map(([,p])=>p[1]+' at '+p[4]).join(' / '):'')
}
function grow(c,parts,line) {
  const f=c.f
  f.parts=[...parts]
  f.clicks++
  c.log(line)
  const s=stats(f)
  if(s.bonds.length) c.log('Paired shapes · '+s.bonds.join(', ')+'.')
  if(f.parts.every(Boolean)) c.mark('whole','Grew a body from crown to core')
  if(s.bonds.length>=2) c.mark('pairs','Held two pairs of resonant shapes')
  if(!bulk(f.parts)) f.abroad=false
}
export function body(c,add) {
  const f=c.f
  if(unsafe(f)) return
  const shape=menu(c,add,'Borrowed body')
  const turn=i=>{f.slot=i; c.log(i===-1?'Five regions, a single skin.':i===5?'You lay three soft wax faces under your hand.':'You feel for the seam at your '+organs[i]+'.')}
  shape('body',f.panel?'Finish changing':'Change shape',summary(f).replace('\n',' · '),()=>{
    f.panel=!f.panel
    f.slot=-1
    c.log(f.panel?'You pull the red thread taut. Each region of your body can take a different shape.':'You wind the thread back around your thumb.')
  },{hours:0})
  if(!f.panel) return
  if(f.slot===-1) {
    organs.forEach((k,i)=>shape('slot'+i,'Change '+k,f.parts[i]?grafts[f.parts[i]][1]:'Human',()=>turn(i),{hours:0}))
    shape('faces','Keep or recall a whole body','Three reusable imprints.',()=>turn(5),{hours:0})
    if(bulk(f.parts)) shape('human','Return to human form','Keep your knowledge. End outside adaptations.',()=>grow(c,Array(5).fill(''),'An old freckle returns to the back of your hand.'))
    return
  }
  shape('back','All regions','',()=>turn(-1),{hours:0})
  if(f.slot===5) {
    f.imprints.forEach((p,i)=>{
      shape('save'+i,(p?'Overwrite':'Make')+' imprint '+(i+1),partNames(f.parts),()=>{
        f.imprints[i]=[...f.parts]
        c.log('The wax cools against your cheek.')
      },{hours:0})
      if(p) shape('wear'+i,'Recall imprint '+(i+1),partNames(p),()=>grow(c,p,'An old arrangement of bones and muscle comes back to you.'))
    })
    return
  }
  const i=f.slot
  if(f.parts[i]) shape('clear','Restore human '+organs[i],'Free this part’s bulk.',()=>{
    const next=[...f.parts];next[i]=''
    grow(c,next,'Slowly the old shape comes back.')
  })
  for(const id of f.known) {
    const part=grafts[id]
    if(part[0]!==i || f.parts[i]===id) continue
    const next=[...f.parts];next[i]=id
    const label=part[1]+' · '+part[2]+' bulk'
    shape('grow'+id,label,rating(part)+'. '+part[5]+' Awakened · '+showStats(inborn[id]),()=>grow(c,next,part[6]),{
      disabled:bulk(next)>cap(f)?'Need '+(bulk(next)-cap(f))+' more capacity':''
    })
  }
}
export function outside(c,add) {
  const f=c.f
  if(!bulk(f.parts)) return
  const use=menu(c,add,'Borrowed body')
  if(c.at==='bone' || c.at==='mrRib') use('abroad',f.abroad?'Put the outside body to sleep':'Keep adaptations outside Ard','World traits · '+showStats(active(f))+'. Also extra harvests and work. Toggle here. Changing shape updates these traits.',()=>{
    f.abroad=!f.abroad
    c.log(f.abroad?'You bind your shadow to the new shape. You can put it to sleep at the Rib Roads or the stitcher’s.':'What the god lent you will sleep while you are out in the world.')
  },{hours:0})
  if(!f.abroad) return
  const s=stats(f)
  if(c.at==='woods' && s.sight>=3) use('spore','Find a buried moon','Distill two ink and an herb.',()=>{
    c.give('ink',2); c.give('herb')
    c.log('The white glow in the soil is the size of a plum. By the time you lift it clear it is raining indigo drops.')
    c.xp('wild')
  },{hours:2})
  if(c.at==='mine' && s.fang>=4) use('split','Split a seam with your body','Break out three ore. Take two damage unless armored (2).',()=>{
    c.give('ore',3)
    c.log('You find the fault by taste. Three flat plates of copper slide out at a touch.')
    if(s.armor<2) c.hurt(2)
  },{hours:2})
  if(c.at==='quay' && s.spring>=3) use('roll','Race the surge boats','Earn 4 coin.',()=>{
    c.give('coin',4)
    c.log('You go under the boat on the inside turn. By the time the men have put their oars back in the water you are lying on the bank.')
    c.xp('wild')
  },{hours:2})
  if(c.at==='green' && s.song>=3) use('sing','Perform a duet alone','Earn 6 coin.',()=>{
    c.give('coin',6)
    c.log('A child puts a penny in each of your hands. “Which one of you is older?”')
    c.xp('heart')
  },{hours:3})
  if(c.at==='inn' && s.armor>=3 && c.hp<c.maxHp) use('plates','Shed the old plates','Recover six health and a scrap of iron.',()=>{
    c.give('iron')
    c.heal(6)
    c.log('The discarded plates rise in the bath like ships. The pot boy rescues one with a fork.')
  })
}
export function harvest(c,a) {
  const f=c.f
  if(!f.abroad) return
  const part={fish:['fins','fish'],herb:['rose','herb'],wood:['scythe','wood'],ore:['fists','ore'],salt:['gill','salt']}[a.id]
  if(part && has(f,part[0])) {
    c.give(part[1])
    c.log('Your '+grafts[part[0]][1].toLowerCase()+' bring in an extra '+c.item(part[1]).name.toLowerCase()+'.')
  }
}
