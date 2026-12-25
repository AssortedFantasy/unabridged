// Shared by the three workshops (Rusk, Nell, Merel). Inputs which use a tag
// are ALWAYS chosen explicitly. No worn item or named key can be selected.
// Catalog groups and selections stay local to the owning adventure.
// Pattern [product ID, fixed supplies, accepted tags, prose, minimum craft].
// Optional linings add traits to that product for the owner, including spare
// copies. Keep these local via bonuses; never write to the item database.
export const stock=(name,desc,tags,value,slot,traits)=>({name,desc,tags,value,...(slot?{slot,traits}:{})})
export const benchInit=()=>({cut:'',clothPage:0,swatch:'',lining:{},needle:false})
const extras=[
  ['silk','stealth',2,'Quiet stitching'],
  ['leather','guard',1,'Heavy backing'],
  ['wool','warmth',2,'Winter lining'],
  ['copper','focus',2,'Copper balance'],
  ['glass','sight',2,'Glass sight'],
  ['gem','spirit',1,'Stone setting'],
  ['rope','haul',1,'Extra ties'],
  ['cloth','vigor',2,'Quilted backing'],
  ['metal','might',1,'Reinforcement'],
  ['resin','rain',2,'Resin seal'],
  ['wood','dig',1,'Long handle'],
  ['mineral','fire',1,'Chalk wash']
]
function held(c,tags) {
  return [...new Set(tags.flatMap(t=>c.tagged(t)))].filter(id=>!c.wears(id) && !c.item(id).tags.includes('key'))
}
export function tailoring(c) {
  const score={}
  for(const id of Object.values(c.state.gear)) {
    const fit=c.f.lining[id]
    if(fit) score[fit[0]]=(score[fit[0]]||0)+fit[1]
  }
  return score
}
export function extrasFor(f,id) {
  const fit=f.lining[id]
  return fit?' · '+fit[2]+' +'+fit[1]+' '+fit[0]:''
}
export const showStats=t=>Object.entries(t||{}).map(([k,v])=>'+'+v+' '+k).join(', ')
const reset=f=>{f.cut=''; f.swatch='';f.clothPage=0}
export function bench(c,add,patterns,shop) {
  const f=c.f,choose=(key,label,hint,act,opts={})=>add(key,label,{group:shop,hours:0,hint,...opts},act)
  choose('bench',f.needle?'Put the tools away':'Open '+shop,'Choose a design and the exact material to spend. Equipped items are protected.',()=>{
    f.needle=!f.needle
    reset(f)
    c.log(f.needle?'You spread the patterns out on the counter.':'You gather the scraps into a basket under the counter.')
  })
  if(!f.needle) return
  const current=patterns.find(row=>row[0]===f.cut)
  if(!current) {
    for(const [id,supply,tags,,rank=0] of patterns) {
      const x=c.item(id)
      add('cut'+id,x.name,{group:'Patterns',hours:0,hint:x.slot+' · '+showStats(x.traits)+extrasFor(f,id)+'. '+[...Object.entries(supply).map(([k,n])=>n+' × '+c.item(k).name),'one of '+tags.join('/')].join(', ')+'.'+(rank?' Craft '+rank+'.':'')},()=>{
        reset(f)
        f.cut=id
        c.log(x.name+' · '+x.desc+' '+showStats(x.traits)+'. Choose one '+tags.join('/')+' to finish. Craft 2 lets you choose a separate lining.')
      })
    }
    return
  }
  const [id,supply,tags,line,rank=0]=current,product=c.item(id)
  choose('patterns','Choose another design','',()=>{
    reset(f); c.log('A turn of the page.')
  })
  const available=held(c,tags)
  if(!f.swatch || !available.includes(f.swatch)) {
    const pages=Math.max(1,Math.ceil(available.length/6))
    const page=f.clothPage%pages
    if(!available.length) choose('missing','Find material for '+product.name,'',()=>{}, {disabled:'Bring an unequipped '+tags.join('/')})
    for(const material of available.slice(page*6,page*6+6)) {
      const item=c.item(material)
      add('material'+material,'Use '+item.name,{group:'Material for '+product.name,hours:0,hint:'Select one. Nothing spent until you make the item.'},()=>{
        f.swatch=material;f.clothPage=0
        c.log(item.name+' laid aside. Confirm on the plain pattern or select a finish. Each new finish replaces the last for all copies of this design.')
      })
    }
    if(pages>1) choose('clothNext','More materials · '+(page+1)+'/'+pages,'',()=>{
      f.clothPage=(page+1)%pages;c.log('You go through the next tray.')
    })
    return
  }
  const make=(lining,extra)=>{
    const cost={...supply}
    for(const material of [f.swatch,extra]) if(material) cost[material]=(cost[material]||0)+1
    const need=lining?Math.max(2,rank):rank
    const blocked=Object.keys(cost).find(k=>c.wears(k) && c.count(k)<=cost[k])
    const [,skill,n,title]=lining||[]
    const label=lining?title+' · '+c.item(extra).name:'Make '+product.name
    add(lining?'finish'+extra:'make',label,{group:lining?'Custom finish':'Assembly',cost,hours:c.rank('craft')>=5?1:3,
      hint:(lining?'Replace finish. +'+n+' '+skill+'. ':'Keep existing finish. ')+showStats(product.traits),
      disabled:blocked?'Unequip '+c.item(blocked).name+' or bring a spare':c.rank('craft')<need?'Need craft '+need:''},()=>{
      if(lining) f.lining[id]=[skill,n,title]
      c.give(id)
      c.xp('craft',lining?3:2)
      c.log(line+' Made '+product.name+extrasFor(f,id)+'. Equip it from Character.')
      reset(f)
    })
  }
  make()
  choose('again','Pick another material','',()=>{
    f.swatch='';f.clothPage=0;c.log('You put the swatch back.')
  })
  if(c.rank('craft')<2) return
  const options=held(c,extras.map(x=>x[0])).filter(k=>!c.item(k).slot)
  const pages=Math.max(1,Math.ceil(options.length/6)),index=f.clothPage%pages
  for(const k of options.slice(index*6,index*6+6)) make(extras.find(x=>c.item(k).tags.includes(x[0])),k)
  if(pages>1) choose('clothNext','More finishes · '+(index+1)+'/'+pages,'',()=>{
    f.clothPage=(index+1)%pages;c.log('You lay out another sample book.')
  })
}
