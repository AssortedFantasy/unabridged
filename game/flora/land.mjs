// All time passes in ordinary game hours. A site catches up lazily when
// inspected. Six-hour beats avoid per-site ticking and preserve sleep/reload.
import {missing,count,effort,costOf,annotate,imprint,lease} from './gaze.mjs'
import {weather} from '../weather/climate.mjs'
import {land,records,family,clip,living,byTag,ids,pages,turn,why,materials,localFlora} from './book.mjs'
export const moisture=['dry','drained','fresh','damp','flooded']
export const light=['open','sunny','speckled','shady','dark']
export const groups=Object.keys(family)
// Soil families are intentionally broad. Water and shade gate survival.
// Planting into earth like the donor's is a separate yield advantage.
const earth={
  loam:'loam',yard:'loam',loess:'loam',silt:'loam',
  peat:'peat','leaf mould':'peat',
  chalk:'chalk',limestone:'chalk',
  sand:'grit',shale:'grit',scree:'grit',cinder:'grit',gravel:'grit'
}
const dressings={
  loam:['leaf','clay','seaweed'],
  peat:['moss','bark'],
  chalk:['chalk','shell','limestone'],
  grit:['gravel','sand','rock','charcoal']
}
export const ground=(k,s)=>s.dressed||earth[land[k].soil]
const ideal=(d,k,s)=>d.keys.some(home=>earth[land[home].soil]===ground(k,s))
export const hiveCrops={
  field:['Clover run','floraCloverHoney','dew from pasture and crop edges'],
  blooms:['Flower run','floraRoseHoney','nectar under the hedges'],
  woody:['Tree run','floraForestHoney','honeydew in the canopy'],
  hedge:['Fruit run','floraFruitHoney','nectar in the orchards']
}
export const insects={
  bee:['Honey bees','Three or more sources in flower feed a fast hive.'],
  mason:['Mason bees','Improve seed crops and make pollen with no honey.'],
  worm:['Silkworms','Turn a tended leafy stand into silk.'],
  lac:['Lac scales','Take sap from trees and leave lac and crimson dye.']
}
export function fresh(k,t){
  const z=land[k]
  return {stamp:Math.floor(t/6),water:z.water,cover:z.cover,bank:Object.fromEntries(groups.map(k=>[k,6])),
    soil:6,ready:{},plots:[],work:{},brood:null,history:0,damage:0}
}
const maxBank=(site,g)=>6+2*Number(site.work.hedge&&['animal','blooms','hedge'].includes(g)||false)+2*Number(!!site.work.road)
export function niche(d,site){
  // The nearest source is the template, even when transplanting into another
  // country. Water control and a shade net can rescue a misplaced sapling.
  let min=10,where=''
  for(const k of d.keys){
    const z=land[k]
    const diff=Math.abs(site.water-z.water)+Math.abs(site.cover-z.cover)
    if(diff<min){min=diff;where=k}
  }
  return {distance:min,where,good:min<=(site.work.glass?4:2),close:min<=1}
}
const rainNeed=g=>['blooms','herbs','shade','field'].includes(g)
const humid=(site,w)=>w.wet||site.water>2||site.work.leat||site.work.bath
const stressed=(site,g,w)=>(w.heat&&!humid(site,w)&&rainNeed(g))||
  (w.frost&&!site.work.glass&&!['animal','woody','shade'].includes(g))
export const seasonal=(k,d,w)=>k==='orchard'||d.months.includes(w.season)
export const rooted=(site,p)=>p.grown>=p.wait
// Named runs need a living source at each six-hour collection. Stock
// collected before harvest or winter keeps its character in the box.
const standing=(s,p)=>rooted(s,p)&&niche(records[p.id],s).good
const wildSource=(k,s,w,id,hour)=>s.bank[records[id].group]>0&&(s.ready[id]||0)<=hour&&seasonal(k,records[id],w)
export const forage=(k,s,w,group,hour=s.stamp*6)=>localFlora(k,s).some(id=>records[id].group===group&&wildSource(k,s,w,id,hour))||
  s.plots.some(p=>p.group===group&&standing(s,p))
function pollination(k,s,w,hour){
  // A tree run can live on honeydew alone, even when the last flower
  // has gone. A cut wild patch recovers on its own collection clock.
  const groups=['blooms','hedge','field']
  if(s.brood.route==='woody')groups.push('woody')
  const sources=localFlora(k,s).filter(id=>groups.includes(records[id].group)&&wildSource(k,s,w,id,hour))
  return Math.min(3,sources.length)+s.plots.filter(p=>standing(s,p)).length+Number(!!s.work.hedge)
}
function trees(s){return s.cover>=2||s.plots.some(p=>standing(s,p)&&['woody','hedge'].includes(records[p.id].group))}
function mulberry(s){
  return s.plots.some(p=>standing(s,p)&&(byTag(records[p.id],'leaf')||p.id==='Mulberry'))
}
export function apiary(k,s,w,hour=s.stamp*6){
  const b=s.brood
  if(!b)return
  if(b.stock>=6)return {n:0,note:'Full. Collect the brood’s work.'}
  if(s.soil<2)return {n:0,note:'The ground needs rest or mulch.'}
  if(b.type==='worm')return mulberry(s)||localFlora(k,s).includes('Mulberry')?
    {n:1,note:'Leaves ready.'}:{n:0,note:'Tend a leafy plant to maturity or find wild mulberry.'}
  if(b.type==='lac')return trees(s)?{n:1,note:'Sap rising.'}:{n:0,note:'Needs two shade levels or a mature tree.'}
  if(b.type==='bee'&&b.route&&!forage(k,s,w,b.route,hour))return {n:0,note:'Run paused. Let a patch recover, mature a matching stand or switch to mixed forage.'}
  if((w.storm||w.frost)&&!s.work.roof)return {n:0,note:'Storm or frost. Fit a covered stand.'}
  const n=pollination(k,s,w,hour)
  return {n:n>=3?2:n?1:0,note:n?'Forage '+n+'.':'No forage. Plant a stand or lay a hedge.'}
}
function beat(k,s,w){
  const g=s.bank
  s.soil=clip(s.soil+Number(s.stamp%2===0||s.work.compost===true),0,8)
  for(const id of groups){
    const thin=s.soil<=2
    let n=thin||stressed(s,id,w)?Number(s.stamp%2===0):1
    if(id==='shade'&&humid(s,w)&&s.cover>=2)n++
    if(id==='woody'&&s.cover>=3)n++
    if(id==='field'&&s.cover<=1&&s.water>=1&&s.water<=3)n++
    if(id==='animal'&&s.work.hedge)n++
    if((ground(k,s)==='peat'&&id==='shade')||(ground(k,s)==='loam'&&id==='field')||
      (ground(k,s)==='chalk'&&id==='blooms')||(ground(k,s)==='grit'&&id==='herbs'))n++
    if(nicheBonus(s,id))n++
    g[id]=Math.min(maxBank(s,id),g[id]+n)
  }
  if(s.damage>0)s.damage--
  for(const p of s.plots){
    const d=records[p.id]
    if(p.grown>=p.wait||!niche(d,s).good||s.soil<2)continue
    let n=1
    if((w.wet&&!w.frost||s.work.leat||s.work.bath)&&s.water<4)n++
    if(stressed(s,d.group,w)&&!s.work.glass)n=Number(s.stamp%2===0)
    p.grown=Math.min(p.wait,p.grown+n)
  }
  if(s.brood){
    const b=s.brood
    const {n}=apiary(k,s,w)
    b.stock=Math.min(6,b.stock+n)
  }
}
function nicheBonus(s,g){
  return s.plots.some(p=>rooted(s,p)&&p.group===g&&niche(records[p.id],s).good)
}
export function read(c,k=c.at,t=c.hour){
  const prev=c.f.sites[k]
  if(!prev)return fresh(k,t)
  const s={...prev,ready:{...prev.ready},bank:{...prev.bank},plots:prev.plots.map(p=>({...p})),work:{...prev.work},brood:prev.brood?{...prev.brood}:null}
  const target=Math.floor(t/6)
  // Even mixed forage can be dormant for three seasons. Keep a full year
  // of flowering windows beyond the allowance for growth and weather.
  const limit=s.brood&&s.brood.stock<6?96+4*14*4:96
  if(target-s.stamp>limit)s.stamp=target-limit
  while(s.stamp<target){
    s.stamp++
    beat(k,s,weather(c,k,s.stamp*6))
  }
  return s
}
export function save(c,s,where=c.at){
  c.f.sites[where]=s
  // Parish crews and field skills can finish the same jobs. A school,
  // oven or colony shares this record but can't replace a missing work.
  if(!c.done('flora:homestead')&&improvements.every(([id])=>s.work[id])){
    c.mark('homestead','Completed every improvement on a single holding')
  }
}
const workNames={hedge:'shelter hedge',leat:'feeder ditch',compost:'mulch bay',road:'cart track',roof:'covered stand',glass:'cold frame',wildHive:'wild hive'}
export function workReport(s){
  const keys=Object.keys(s.work)
  if(!keys.length)return ''
  return 'Permanent work '+improvements.filter(([id])=>s.work[id]).length+'/'+improvements.length+' · '+keys.map(k=>workNames[k]||k).join(', ')+'. '
}
export function summarize(s){
  return moisture[s.water]+' · '+light[s.cover]+' · soil '+s.soil+'/8 · '+s.plots.length+'/'+(s.work.glass?5:3)+' stands'+
    (s.brood?' · '+insects[s.brood.type][0]+' '+s.brood.stock+'/6':'')
}
const modeNames={hand:'Gather by hand',sweep:'Load the cart',study:'Study in place'}
export function mode(c,add){
  const f=c.f
  const site=f.sites[c.at]
  for(const [m,label] of Object.entries(modeNames))if(f.mode!==m){
    if((m==='sweep'&&site?.broken)||(m==='hand'&&site?.warrant))continue
    add('mode'+m,label,{group:'Method',hours:0,hint:{
      hand:'A small harvest. Preserve the soil and gather again sooner.',
      sweep:'Triple yield, taking up to four reserves and two soil. Stops at low fertility.',
      study:'Leave it growing. Record it for lore, with no cost to the land.'
    }[m]},()=>{
      f.mode=m;c.log({
        hand:'You sling the small basket on your arm.',
        sweep:'You set a broad plank across the barrow. Time to take a full load.',
        study:'You open the collecting book on a clean page. A smudge of wet charcoal will take the print of a vein.'
      }[m])
    })
  }
}
export function assess(c,s,d,w,t=c.hour){
  const f=c.f,k=c.at,g=d.group,amount=s.bank[g],lens=niche(d,s),season=seasonal(k,d,w)
  const study=f.mode==='study',cut=f.mode==='sweep',skill=c.rank('wild'),lore=c.rank('lore'),craft=c.rank('craft')
  const trained=skill>=3||lore>=4||c.trait('sight')>=2
  const tool=g==='woody'||g==='sap'?craft>=3||c.trait('might')>=2:
    g==='animal'?c.trait('stealth')>=2||skill>=4:
    g==='shade'?c.trait('sight')>=2||lore>=3:
    byTag(d,'root')?c.trait('dig')>0:skill>=5
  const refuge=s.refuges?.[d.id]
  const fair=refuge||!stressed(s,g,w)||s.work.roof
  const sheltered=!!s.work.glass
  const cost=costOf(c,d,cut)
  let n=1
  if(season&&amount>=3&&s.soil>=3)n++
  if(!!tool&&amount>=4)n++
  if(nicheBonus(s,g)&&amount>=3)n++
  if(s.brood?.type==='mason'&&(byTag(d,'seed')||g==='hedge')&&season)n++
  if(g==='shade'&&w.rain&&s.cover>1)n++
  if(cut)n=n*3+Math.min(2,Math.max(0,c.trait('haul')))
  if(!season&&!sheltered)n=clip(n-1,1,cut?5:2)
  if(!cut&&f.parish?.verdict==='common'&&s.soil>=6)n++
  if(!lens.good||!fair||s.soil<2)n=Math.max(1,Math.floor(n/2))
  n=count(c,s,d,cut,n,amount)
  let hours=1+Number(!season&&!sheltered)*(trained?1:3)+Number(cut)+Number(!refuge&&w.storm&&!c.trait('rain')&&!s.work.roof)
  if(g==='woody'&&!tool)hours++
  hours=effort(c,s,d,cut,hours)
  if(study)hours=lore>=3||c.job==='folio'?0:1
  const wait=(s.ready[d.id]||0)-t
  const reason=missing(c,d)||(study?why(f.book[d.id]?.study,'Already studied.'):why(cut&&s.broken,'No cart road since the breach.')||why(!cut&&s.warrant,'Carts only. Change method or study.')||why(wait>0,'Returns in '+wait+'h.')||
    why(!amount,'Let this group recover. Check at the next six-hour boundary.')||
    why(cut&&(amount<4||s.soil<3||s.damage),'Need four reserves, three soil and no recent heavy cutting.'))
  return {n,cost,hours,reason,cut,study,season,lens,amount,fair}
}
export function note(c,id,studied=false,n=0,where=c.at){
  const f=c.f
  const v=f.book[id]??={where,day:c.day,total:0}
  v.total+=n
  if(studied&&!v.study){v.study=true; f.studied++}
  const known=Object.keys(f.book).length
  if(known>=12)c.mark('twelve','Kept a dozen field records')
  if(known>=75)c.mark('shelf','Filled a shelf of local floras')
  if(known>=200)c.mark('flora','Surveyed two hundred natural materials')
  if(f.studied>=24&&!c.done('flora:glass')){
    c.mark('glass','Earned the naturalists’ hand lens')
    c.give('floraLens')
    c.log('A parcel left in your care. Inside, a linen thread and a small brass lens. One of the readers has been counting your field notes.')
  }
}
export function gather(c,add,s,w,d,group='Gather',extra=''){
  const f=c.f,id=d.id,g=d.group
  const {n,cost,hours,reason,cut,study,season,lens,amount,fair}=assess(c,s,d,w)
  const info=study?d.note:[d.tags.join(' '),(season?'in season':'out of season'),(!lens.good?'poor site':''),fair?'':'weather stress',amount+' reserves'].filter(Boolean).join(' · ')
  const pickup=add('pick'+id,(study?'Study ':cut?'Load ':'Gather ')+d.name+(study?'':' ×'+n),{group,hours,hint:[info,annotate(c,s,d,cut,study),extra].filter(Boolean).join(' · '),disabled:reason},()=>{
    const lesson=!study&&!cut&&s.work.school&&!f.book[id]?.study
    note(c,id,study||lesson,study?0:n)
    if(lesson){
      c.xp('lore',2)
      c.log('The children bring a slate for your field notes. '+d.name+' counts as a study.')
    }
    if(study){
      imprint(c,s,d,cut,true)
      if(c.past==='chart')save(c,s)
      c.xp('lore',2)
      c.log(d.name+'. '+d.note+' '+(d.months.length===4?'Found year round.':'Best in '+d.months.join(' and ')+'.')+' You press a careful record, leaving the patch intact.')
      return
    }
    c.give(d.item,n)
    s.bank[g]-=cost; s.history++
    s.ready[id]=c.hour+pickup.hours+(cut?24:c.rank('wild')>=4?4:7)
    if(cut){
      s.soil=Math.max(0,s.soil-(s.work.compost?1:2)+Number(c.f.parish?.verdict==='carriers')); s.damage=2
      if(g==='woody')s.cover=Math.max(0,s.cover-1)
    }
    imprint(c,s,d,cut,false)
    save(c,s)
    c.xp(g==='animal'?'guile':'wild',1)
    c.log(d.name+' ×'+n+'. '+d.note+(!season?' It took some looking to find a late lot.':'')+
      (cut?' You leave deep ruts in the margin.'+(g==='woody'?' More light gets in.':''):''))
  })
}

// A particular item is also the evidence of where to find propagation
// material. A turned plank is never planted as a seedling.
export function plotScene(s){
  return s.plots.map(p=>{
    const d=records[p.id]
    return d.name+' · '+(!niche(d,s).good?'out of range':rooted(s,p)?'ripe':p.grown+'/'+p.wait+' growth')
  }).join('\n')
}
export function standYield(s,k,p,w){
  const d=records[p.id],lens=niche(d,s)
  const pollinated=s.work.wildHive||s.brood?.type==='mason'||s.brood?.type==='bee'
  return 2+Number(lens.close)+Number(seasonal(k,d,w))+Number(s.soil>5)+Number(!!pollinated&&['hedge','blooms','field'].includes(d.group))+Number(ideal(d,k,s))
}
export function stands(c,add,s,w){
  const f=c.f,go=turn(c,add),group='Managed stands',cap=s.work.glass?5:3
  if(f.panel==='plant'){
    const stock=ids(c).filter(id=>living(records[id])&&!s.plots.some(p=>p.id===id))
    go('resume','Back to the stands','stands','You refold the nursery list.')
    pages(c,add,stock,6,id=>{
      const d=records[id],lens=niche(d,s),z=land[lens.where]
      const wait=Math.max(2,(d.group==='woody'?8:d.group==='hedge'?6:4)-Number(c.rank('wild')>=4)-Number(c.rank('lore')>=5))
      add('plant'+id,'Establish '+d.name,{group,cost:{[d.item]:1},hours:2,hint:wait+' growth. '+(lens.close?'Good conditions.':'Nearest habitat · '+moisture[z.water]+', '+light[z.cover]+'.')+
        (ideal(d,c.at,s)?' Native soil bonus.':' Dress for '+earth[z.soil]+' for a larger crop.'),
        disabled:why(!lens.good,'Try '+moisture[z.water]+' and '+light[z.cover]+', or use glass.')||why(s.plots.length>=cap,'No unoccupied stand.')},()=>{
        s.plots.push({id,group:d.group,grown:0,wait})
        save(c,s); f.panel='stands'; f.offset=0
        c.xp('wild',2)
        c.log('You use the sample to get planting stock from a grower and set it in a line above the margin. Leave the marker in place until the roots take.')
        if(!d.keys.includes(c.at))c.mark('move','Established a crop beyond its old range')
      })
    })
    return
  }
  if(f.panel==='uproot'){
    go('resume','Leave everything standing','stands','You put the spade away.')
    s.plots.forEach((p,i)=>add('uproot'+i,'Remove '+records[p.id].name,{group,hint:'Clear this stand permanently. The cuttings become mulch.'},()=>{
      s.plots.splice(i,1);s.soil=Math.min(8,s.soil+2);save(c,s);f.panel='stands'
      c.log('You smooth over the old hole. A blackbird comes to inspect the result.')
    }))
    return
  }
  if(s.plots.length<cap)go('plant','Start a stand','plant','Select a natural sample. Pay the local nursery with it for suitable planting stock.',{
    group,hint:'Use a plant sample from any country.',
    disabled:why(!ids(c).some(id=>living(records[id])&&!s.plots.some(p=>p.id===id)),'Gather a different tree, herb, crop, fruit or flower first.')
  })
  s.plots.forEach((p,i)=>{
    const d=records[p.id],lens=niche(d,s),z=land[lens.where]
    const n=standYield(s,c.at,p,w)
    add('reap'+i,'Harvest '+d.name+' ×'+n,{group,disabled:why(!lens.good,'Restore '+moisture[z.water]+' and '+light[z.cover]+' or use glass.')||
      why(s.soil<2,'Thin soil. Mulch or rest.')||why(!rooted(s,p),'Needs '+(p.wait-p.grown)+' growth.'),
      hint:'Perennial. Costs one soil. Regrows after harvest. Likes '+[...new Set(d.keys.map(k=>earth[land[k].soil]))].join(' or ')+'.'},()=>{
      p.grown=0; s.soil=Math.max(0,s.soil-1)
      note(c,p.id,false,n); c.give(d.item,n);save(c,s);c.xp('wild',1)
      if(s.work.oven){c.give('bread');c.log('The baker adds a warm loaf to your basket.')}
      c.log('You tie the last bundle, leaving a share at the foot of the stand for next year. '+d.name+' ×'+n+'.')
      if(s.plots.length>=3)c.mark('strip','Brought in a crop from a mixed margin')
    })
  })
  if(s.plots.length)go('uproot','Clear a stand…','uproot','You fetch a spade.',{group})
  if(c.has('floraGraft')&&s.plots.some(p=>!rooted(s,p)&&niche(records[p.id],s).good))add('bud','Seal the young stock',{group:'Grafting',cost:{floraGraft:1},hint:'Add two growth to every suitable young stand.'},()=>{
    for(const p of s.plots)if(niche(records[p.id],s).good)p.grown=Math.min(p.wait,p.grown+2)
    save(c,s); c.log('You rub each cut with a little wax. The buds fill out in the warmth of your fingers.')
  })
}

const improvements=[
  ['hedge','Lay a shelter hedge',{wood:2,rope:1},'Two extra reserves for blossom, fruit and animals. More nectar.','The woven stems give under your boot and spring halfway back. A thrush tries them out before the morning is over.'],
  ['leat','Cut a feeder ditch',{wood:2,iron:1},'Water young stands. Improve dry ground against heat.','A little brown water runs into the cut. By the time it reaches the bend it has gone clear.'],
  ['compost','Build a mulch bay',{wood:3},'Fertility recovers twice as fast. Heavy loads cost one soil.','You throw a burden of leaves over the low wall and pack the corners down.'],
  ['road','Lay a cart track',{wood:3,ore:2},'Two extra reserves in every group.','Flat stones go under the ruts. The cart goes by with a new sound.'],
  ['roof','Cover a working stand',{cloth:2,rope:1},'Keep out storms and protect pollinators from frost.','You can hear every drop of rain that hits the new roof.'],
  ['glass','Build a cold frame',{gem:1,wood:4,iron:1},'Widen planting tolerance by two. Five stands. Ignore the off-season harvest penalty.','The hinged panes close over a little warm space. On a clear morning they can be seen from the next ridge.']
]
export function works(c,add,s){
  const group='Water and shade'
  if(c.f.panel==='soil'){
    for(const [k,tags] of Object.entries(dressings)){
      if(k===ground(c.at,s))continue
      const material=tags.flatMap(tag=>c.tagged(tag)).filter(id=>!c.item(id).slot&&!c.item(id).tags.includes('poison'))
        .sort((a,b)=>(c.item(a).value??10)-(c.item(b).value??10))[0]
      const matches=s.plots.filter(p=>records[p.id].keys.some(id=>earth[land[id].soil]===k)).length
      const bonus={loam:'crops',peat:'fungi',chalk:'flowers',grit:'herbs'}[k]
      add('dress'+k,'Prepare '+k+' ground',{group:'Soil dressing',hours:c.trait('dig')>=2?1:3,
        cost:material?{[material]:1}:{},disabled:why(!material,'Bring '+tags.join(' or ')+'.'),
        hint:'Boost '+matches+' planted stands. Recover '+bonus+' faster. Replaces any previous dressing.'},()=>{
        s.dressed=k;save(c,s);c.xp('wild')
        c.log('You dig in a narrow band around the crop roots. '+bonus[0].toUpperCase()+bonus.slice(1)+' will return sooner.')
      })
    }
    if(s.dressed)add('bare','Restore native ground',{group:'Soil dressing',hours:2},()=>{
      delete s.dressed;save(c,s)
      c.log('You move the top dressing into the ditch. The old ground shows through. '+land[c.at].soil+'.')
    })
    turn(c,add)('works','Back to earthworks','works','You knock the dirt from your boots.')
    return
  }
  lease(c,add,s,save)
  turn(c,add)('soil','Choose a soil dressing','soil','You fold back a square of turf and pinch some of the earth between finger and thumb.',{group,hint:'Bring organic matter, clay, chalk or grit. Match transplanted stock to its native soil for an extra unit.'})
  for(const [id,key,d,text] of [
    ['drain','water',-1,'Open a drain'],['bank','water',1,'Raise a bank'],['thin','cover',-1,'Admit more sun'],['screen','cover',1,'Plant a screen']
  ]){
    const n=s[key]+d,water=key==='water'
    if(n<0||n>4)continue
    const trained=c.rank('craft')+c.trait('dig')>=4
    add(id,text+' · '+(water?moisture:light)[n],{group,hours:trained?1:3,hint:'Affects all stands here. Costs one soil.',disabled:why(!s.soil,'Ground needs rest.')},()=>{
      s[key]=n;s.soil--;save(c,s);c.xp('craft')
      c.log(water?'You mend the edge of the ditch with your heel and wait to see which way the water settles.':'The pattern of light on the ground is different now.')
    })
  }
  for(const [id,label,cost,hint,msg] of improvements){
    if(s.work[id]||id==='road'&&s.broken)continue
    const rank=c.rank('craft'),price={...cost}
    if(rank>=4&&price.wood>1)price.wood--
    if(rank>=6&&price.iron)delete price.iron
    add(id,label,{group:'Permanent work',cost:price,hours:rank>=3?2:4,hint},()=>{
      s.work[id]=true; save(c,s);c.log(msg);c.xp('craft',2)
    })
  }
  if(s.soil<8){
    const mulch=ids(c).map(id=>records[id]).filter(d=>!byTag(d,'poison')&&['leaf','fiber','moss','seaweed'].some(k=>byTag(d,k))).sort((a,b)=>a.value-b.value)[0]
    if(mulch)add('mulch','Mulch with '+mulch.name,{group,cost:{[mulch.item]:1},hint:'Restore three soil. Ease recent heavy cutting.'},()=>{
      s.soil=Math.min(8,s.soil+3);s.damage=0;save(c,s)
      c.log('Under the mat of fibres the bare earth holds its moisture again.')
    })
  }
}
