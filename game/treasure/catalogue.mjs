import { bread,pay } from './bread.mjs'
import { border,winter } from './frontier.mjs'
import { wall,reef } from './cities.mjs'
import { children,hunt } from './children.mjs'

// Stable keys. New families may be appended, but old case numbers are saved.
export const chains=[
  ['A','The thin loaves','Lis’s grandchildren','Clear a baker sentenced to the pillory for selling bread under weight.',bread],
  ['B','Thirteen pay packets','The widows’ club','Find out who drew a wage after the mine went up.',pay],
  ['C','A mile of country','The dispossessed','Look for a stolen strip of country on the royal maps.',border],
  ['D','The red winter','Wren’s patients','Find the woman who carried sick children over the mountains.',winter],
  ['E','A man in every wall','The porters','Find a missing regiment through the eyes of the masons who housed them.',wall],
  ['F','The Widow ran aground','The Widow’s crew','Trace the voyage of a ship after she broke up.',reef],
  ['G','The evening train','The other parents','Recover the addresses of children who rode a train before there were tracks.',children],
  ['H','Just one deer','The old hunt','Reconcile a hundred years of conflicting sightings of a white deer.',hunt]
].map(([id,name,claim,pitch,raw])=>({id,name,claim,pitch,raw}))
export const stories=Object.fromEntries(chains.map(x=>[x.id,x]))
export const titles={
  kin:'Family',work:'Work',food:'Food',law:'Law',faith:'Faith',war:'War',art:'Art',
  route:'Travel',body:'The body',play:'Play',wild:'Wild things'
}
const materials={
  silver:'metal precious',gold:'metal precious',brass:'metal alloy',bronze:'metal alloy',copper:'metal',
  iron:'metal',steel:'metal alloy',tin:'metal',lead:'metal',brick:'stone ceramic',granite:'stone rock',
  slate:'stone rock',onyx:'gem jewel luxury',flint:'stone',linen:'cloth textile fiber',fur:'hide',
  cloth:'textile fiber',wool:'textile fiber',silk:'cloth textile luxury',velvet:'cloth luxury',
  canvas:'cloth textile',oak:'wood hardwood',reed:'fiber',horn:'bone',shell:'mineral',coal:'fuel',
  leather:'hide',paper:'fiber',glass:'crystal',wax:'seal',ice:'water',salt:'mineral',ceramic:'pottery'
}
const gear={
  rule:['tool',{craft:1,focus:1}], scales:['tool',{guile:1,speech:1}],
  wedge:['tool',{might:1,dig:2}],mallet:['hand',{might:2,craft:1}],
  lamp:['offhand',{sight:2}],compass:['offhand',{wild:1,sight:1}],plumb:['tool',{focus:2,dig:1}],
  lens:['tool',{lore:1,sight:2}],pickaxe:['hand',{dig:3,might:1}],pick:['tool',{guile:1,stealth:2}],
  knife:['hand',{blade:1,craft:1}],bell:['charm',{heart:1,spirit:1}],
  pack:['back',{haul:3}],pulley:['tool',{haul:2,might:1}],spoon:['offhand',{heart:1,luck:1}],
  stylus:['tool',{lore:1,focus:2}],paddle:['hand',{sail:2,wild:1}],anchor:['offhand',{sail:2,guard:1}],
  boots:['feet',{speed:1,rain:1}],hood:['head',{rain:2,warmth:1}],mask:['head',{stealth:1,fire:1}],
  cape:['back',{guard:1,rain:1}],scarf:['charm',{warmth:2}],ring:['charm',{speech:2,luck:1}],
  shield:['offhand',{guard:2}],glove:['offhand',{fire:2,focus:1}],comb:['tool',{speech:1,heart:1}]
}
// Each material also gives equipment one affinity, including low-value pieces.
const affinities={
  wood:'wild',oak:'haul',iron:'might',brass:'luck',bronze:'spirit',steel:'guard',wool:'warmth',
  fur:'warmth',silver:'spirit',glass:'sight',gold:'speech',leather:'speed',linen:'stealth',
  silk:'focus',copper:'fire',flint:'blade',reed:'sail',bone:'luck',horn:'sight',slate:'dig',
  stone:'dig',onyx:'luck',canvas:'rain',velvet:'speech',cloth:'rain',ceramic:'fire'
}
export const items={},finds={},cases={},local={}
export const letters='abcd'
export const key=(site,i)=>'tr'+site+letters[i]
export const sheet=(f,k)=>f.files[k]
export const cleared=(f,k)=>!!sheet(f,k)?.read
export const discovered=(f,k)=>!!sheet(f,k)?.open
export const progress=(f,t)=>stories[t].list.filter(s=>cleared(f,s.id)).length
export const known=(f,k)=>!!(f.files[k]||!cases[k].n||discovered(f,k[0]+(cases[k].n-1))||f.tips.includes(k))
export const pinned=(f,k)=>!!(f.map.includes(k)||f.found[k])
export const location=(c,k)=>c.place(cases[k].at).name
export const records=f=>Object.keys(f.files).filter(k=>discovered(f,k))
export const title=f=>f.lead&&f.lead.length===2?cases[f.lead].name:''
export const next=(f,t)=>stories[t].list.find(s=>!discovered(f,s.id))?.id
export const countRead=f=>Object.values(f.files).filter(x=>x.read).length
export const exposure=(f,k)=>sheet(f,k)?.hurt||0
export const offended=(f,t)=>stories[t].list.filter(s=>sheet(f,s.id)?.debt?.length)
export const right=(f,id)=>!!sheet(f,finds[id].site)?.rights
export const stolen=(f,id)=>!!sheet(f,finds[id].site)?.debt?.includes(id)
export const rec=f=>Object.values(f.files).filter(s=>s.rights).length
export const possession=(c,id)=>c.has(id)||c.f.rooms.some(r=>r.objects.some(o=>o.id===id&&!o.copy))
export const stateOf=(c,id)=>{
  const f=c.f,s=f.files[finds[id].site]
  return c.has(id)?(stolen(f,id)?'disputed':'carried'):possession(c,id)?'on display':
    f.sold[id]?'at auction':s.taken.includes(id)?'spent':s.returned.includes(id)?'returned':'on site'
}

for(const t of chains) {
  let site
  t.list=[]
  for(const row of t.raw.trim().split('\n')){
    if(!row)continue
    if(row.startsWith('>')) {
      const [header,name,lead,story,question]=row.slice(1).split('|')
      const [at,soil,digit]=header.split(' '),n=t.list.length,id=t.id+n
      if(!question||!/[0-3]/.test(digit))throw Error('Bad treasure note '+id)
      site={id,n,t:t.id,at,soil,answer:Number(digit),name,lead,story,question,ids:[]}
      t.list.push(site)
      ;(local[at]??=[]).push(site)
      cases[id]=site
    }else{
      const [type,name,detail]=row.split('|')
      const [mat,theme,style]=type.split(' ')
      const id=key(site.id,site.ids.length)
      if(!titles[theme]||!detail||style&&!gear[style])throw Error('Bad treasure entry '+row)
      const tags=['treasure','artifact',theme,mat,materials[mat]||'']
      if(style)tags.push(style,'tool')
      const value=(tags[4].includes('precious')?17:tags[4].includes('luxury')?12:style?8:5)+site.n
      const item={name,desc:detail+' · '+site.name+'.',tags:tags.join(' '),value}
      if(style){
        const [slot,traits]=gear[style],stat=affinities[mat]||'luck'
        item.slot=slot;item.traits={...traits,[stat]:(traits[stat]||0)+1}
      }
      items[id]=item
      finds[id]={id,mat,theme,style,site:site.id,track:t.id,detail}
      site.ids.push(id)
    }
  }
  if(t.list.length!==8||t.list.some(s=>s.ids.length!==4))throw Error('Incomplete treasure story '+t.id)
  delete t.raw
}
