// External read-only hooks. After a player takes a survey book, look up
// c.state.flags.wilds?.land?.[atlasId]. cover and water 0–9, care and hunt
// 0–5, refuge and link booleans, pop 16 local abundance indices 0–9.
// One day is a generation of the little animals, a survey interval for all
// others. No draws from the adventure RNG, no write to another campaign.
import {sheets} from './low.mjs'
import {highSheets} from './high.mjs'
import {weather} from '../weather/climate.mjs'
export const habitats={
  green:['House margins',4,4,'Crumbs under the stable door, a dark place between two eaves and a little open ground by the pump. A cat has been round before you.'],
  woods:['Old coppice',7,5,'Sun on the cut stools of hazel. In the hollows of the old trees the air has a sweet smell, almost like pears.'],
  fen:['Floating reed bed',6,8,'One foot in the dark, then the other. Under the green mat a bubble of air follows you about.'],
  quay:['Orr gravel bars',4,7,'A screen of willow between the towpath and the water. In the middle of the channel the stones have a fresh white side where a boat has turned them over.'],
  coast:['Western wrack',3,6,'Wet weed on the beach in a great cursive hand. Beetles go in and out of the lumps of tar.'],
  jade:['Brackish forest',7,8,'A forest on stilts. Some of the flat marks in the mud are the prints of square-toed shoes.'],
  under:['Lamp shallows',4,8,'In the darkness the cave is loud as a clock shop. You can hear the things that crawl along the underside of the boat.'],
  red:['Steam meadows',3,4,'A white grass grows at the edge of each vent. A hollow under the belly of the grass runs right round the pool.'],
  fell:['Moving heath',4,4,'The grass on the downhill side of the wall lies flat to the ground. Something large went past before dawn.'],
  frost:['Pack ice',2,5,'A lacework of little blue streams. On the shady side of each ridge the wind has left a bank of very dry powder.'],
  high:['Wind-scoured ledges',2,3,'A strip of green the width of a shoe. The whole country has to pass this way to get to water.'],
  sky:['Cloud pasture',4,6,'The cloud is full of small moving shadows. Here and there a dark grain falls the length of your arm before the air takes it up again.'],
  sun:['Thorn country',2,2,'A small dune has eaten the track. The sand nearest the thorn clumps is as full of little holes as a loaf of bread.'],
  steppe:['Long grass',5,3,'Grass up to the waist and miles of nothing breaking the light. There are paths down here that lead right under the wheels of the wagons.'],
  orchard:['Quarters of the year',8,5,'The bird boxes face west. Their backs are rimed with ice. Something in one of them is working the latch.'],
  ruin:['Fallen masonry',4,3,'Down on your hands and knees you can see right through the bottom course of the wall. Something has lined the gap with hair.']
}
export const lands=Object.keys(habitats)
// Name, feeding niche, primary prey by slot, favoured cover, body weight
// (for enclosure space), useful residue. The guild is ecological, not taxonomic.
const guilds=[
  ['Flower visitor','pollen',[],4,1,'wildsDust'],
  ['Litter feeder','rot',[],7,1,'wildsCast'],
  ['Seed hoarder','seed',[],5,1,'wildsNut'],
  ['Leaf cutter','leaf',[],6,1,'wildsCast'],
  ['Small grazer','leaf',[],4,2,'wildsPelt'],
  ['Great browser','leaf',[],3,4,'wildsHorn'],
  ['Small insect hunter','live',[0,1,3],6,1,'wildsCast'],
  ['Pool hunter','live',[1,3,0],4,2,'wildsCast'],
  ['Seed cracker','seed',[],5,2,'wildsQuill'],
  ['Opportunist','scraps',[2,3,6],6,2,'wildsPelt'],
  ['Air hunter','live',[2,8,4],3,2,'wildsQuill'],
  ['Ground hunter','live',[4,2,7,8],6,3,'wildsPelt'],
  ['Top predator','live',[5,9,11,4],5,4,'wildsTooth'],
  ['Cleaner','carrion',[],3,2,'wildsCast'],
  ['Builder','rot',[],5,3,'wildsCast'],
  ['Passage flock','seed',[],3,2,'wildsQuill']
]
export const clocks={d:'day',t:'dawn and dusk',n:'night',a:'all hours'}
export const senses={v:'sight',s:'scent',h:'hearing',q:'vibration'}
export const defences={b:'bolts',c:'goes still',l:'decoys',r:'curls up',w:'gives warning',j:'mobs',f:'charges'}
export const forms=['ordinary','watchful','gregarious','stormproof','pale','wide-ranging']
export const animals={},local={},all=[]
const source={...sheets,...highSheets}
for(const [k,rows] of Object.entries(source)){
  local[k]=rows.trim().split('\n').map((row,i)=>{
    const [code,rest]=[row.slice(0,3),row.slice(4)]
    const [name,note]=rest.split('|')
    const [clock,sense,defence]=code
    if(!name||!note||!clocks[clock]||!senses[sense]||!defences[defence])throw Error('Bad field note '+k+i)
    const [guild,food,prey,cover,size,drop]=guilds[i]
    const id=k+i
    const a={home:k,i,id,name,note,clock,sense,defence,guild,food,prey,cover,size,drop,serial:all.length}
    animals[id]=a;all.push(a)
    return a
  })
  if(local[k].length!==16)throw Error(k+' needs sixteen rows')
}
export const clip=(v,x=9)=>Math.max(0,Math.min(x,v))
export const size=o=>Object.keys(o).length
export const rng=(seed,n,m)=>{
  let v=Math.imul((n+17)^seed,0x45d9f3b)
  v=Math.imul(v^(v>>>16),0x45d9f3b)
  return ((v^(v>>>16))>>>0)%m
}
export const next=(k,n=1)=>lands[(lands.indexOf(k)+lands.length+n)%lands.length]
export const stage=l=>['bare','short growth','scrub','mature'][Math.min(3,Math.floor(l.cover/2.5))]
export function start(c){
  const f=c.f
  f.signed=true
  for(const k of lands){
    const [,cover,water]=habitats[k],rows=local[k]
    f.land[k]={
      cover,water,soil:5,care:0,hunt:0,refuge:false,link:false,rot:3,shock:0,cut:0,
      pop:rows.map(a=>3+rng(c.state.seed,a.serial+40,5)),
      form:rows.map(a=>rng(c.state.seed,a.serial+80,6)),
      last:'No complete day observed.',works:{},seenDay:0,silt:0
    }
  }
}
export const active=(a,h)=>{
  const t=(h+24)%24
  return a.clock==='a'||(a.clock==='d'?t>=6&&t<19:a.clock==='n'?t>=18||t<7:t>=4&&t<9||t>=16&&t<21)
}
export function outsider(c,k){
  const f=c.f,w=weather(c,k),i=w.season==='autumn'||w.season==='winter'?-1:1,source=next(k,i)
  const l=f.land[k],p=f.land[source]
  return (l.link||p.link)&&p.pop[15]&&(!w.storm||p.form[15]===3)?local[source][15]:null
}
export function links(c,k){
  // Only actual changes in neighbours count. Inputs are all optional.
  const u=c.state.flags,q=u.hunt?.passage?.sites?.[k],p=u.plot,r=u.ranch
  const flora=u.flora?.sites?.[k]
  const farm=k==='green'||k==='woods'||k==='orchard'
  const sow=farm&&(p?.beds?.some(Boolean)||p?.grown?.length)
  const hens=farm&&p?.hens?.length
  const flock=(k==='high'||k==='fell'||k==='steppe')&&r?.herd?.length
  const fish=['quay','fen','coast'].includes(k)&&Object.keys(u.angle?.freed||{}).length
  const harm=(u.weather?.damage?.[weather(c,k).region]||0)>0
  const roots=flora&&Object.values(flora.bank||{}).some(n=>n<3)
  const bank=c.done('flora:common')&&!!flora||q?.habitat||k==='woods'&&c.done('plot:stay')
  const mess=k==='sky'&&c.done('kite:loft')||k==='frost'&&c.done('wyrm:crossing')
  const margin=c.f.shelter&&farm
  const human=Number(!!sow)+Number(!!hens)+Number(!!flock)+Number(!!margin)
  const threat=Number(!!roots)+Number(!!harm)+Number(!!q?.scars)
  const info=[sow?'planted beds':null,hens?'grain for hens':null,flock?'domestic grazers':null,fish?'released fish':null,
    roots?'exhausted flora':null,harm?'storm displacement':null,q?.scars?'old herd losses':null,bank?'protected margin':null,
    q?.visits?'travelling herds':null,mess?'safe passage':null,margin?'Sella’s margin':null].filter(Boolean)
  return {human,threat,bank:Number(!!bank),flock:Number(!!flock),fish:Number(!!fish),pass:Number(!!mess),herd:q||{},info}
}
export const level=l=>l.pop.filter(Boolean).length
export const healthy=l=>level(l)>=14&&l.soil>=4&&l.hunt<=1
const step=(v,target)=>v+Math.sign(target-v)
export function ideal(a){
  const [,base,water]=habitats[a.home]
  return {cover:clip(base+a.cover-5),water:clip(water+(a.i===7?1:a.i===2?-1:0))}
}
export function niche(a,l){
  const aim=ideal(a)
  return clip(5-Math.floor((Math.abs(aim.cover-l.cover)+Math.abs(aim.water-l.water))/2)+Number(l.soil>=7),6)
}
function daily(c,k,date,near,inputs){
  const f=c.f,l=f.land[k],p=l.pop,w=weather(c,k,date*24-9),night=weather(c,k,date*24-20)
  if((f.grant==='common'&&l.link)||(f.grant==='warden'&&local[k].every(a=>f.book[a.id]?.study)))l.refuge=true
  const h=inputs,old=level(l),base=habitats[k]
  const wet=Number(w.wet)+Number(night.wet),scorch=w.heat&&!wet,sick=w.storm||night.storm
  const seed=c.state.seed,N=date*1669+lands.indexOf(k)*47
  const random=(i,n)=>rng(seed,N+i,n)
  const note=[]
  const drought=scorch?2:0,dam=p[14]>=6?1:0
  const graze=p[4]+p[5]+p[3]+h.flock*4+(h.herd.grass!=null&&h.herd.grass<2?4:0)
  const rain=wet+(sick?1:0)+Number(!!l.works.pool)
  let water=step(l.water,base[2])+rain-drought-Number(l.works.drain||false)
  if(dam&&water<base[2])water++
  l.water=clip(water)
  l.soil=clip(step(l.soil,4+Math.floor((p[1]+p[13])/7)+h.bank)+Number(!!l.works.mulch)-Number(!l.water)-h.threat-Number(l.hunt>=4))
  const newCover=clip(base[1]+Number(l.soil>=6)+Number(w.season==='spring')+Number(!!l.works.hedge)*2-Number(!!l.works.meadow)*2-Number(w.season==='winter')-Number(graze>=19)*2-Number(!l.water)*2)
  if(date%2===0||l.care>=3)l.cover=step(l.cover,newCover)
  if((sick||scorch)&&random(30,4)===0&&!l.works.break){
    l.cover=clip(l.cover-2);l.shock=2
    note.push(sick?'Windthrow opened a strip of bare ground.':'Dry grass burned back to the roots.')
  }
  if(l.water>=9&&!l.works.drain&&base[2]<7)l.shock=2
  // Most predators substitute one of two to four prey. Mark pressure
  // against the pre-birth census to avoid resolving in array order.
  const killed=new Array(16).fill(0),fed=new Array(16).fill(0)
  for(const a of local[k]){
    if(!p[a.i]||!a.prey.length)continue
    const prey=a.prey.filter(j=>p[j]>killed[j]&&l.returns?.[j]?.aid!=='screen')
    if(!prey.length)continue
    const j=prey[random(a.i+1,prey.length)]
    fed[a.i]=Math.max(1,p[j]-killed[j])
    if(random(41+a.i,14)<p[a.i]&&p[j]-killed[j]>1){
      killed[j]++
      if(!note.length)note.push(a.name+' took '+local[k][j].name.toLowerCase()+'.')
    }
  }
  const carcasses=killed.reduce((x,y)=>x+y,0)
  const died=[]
  for(const a of local[k]){
    const i=a.i,form=l.form[i],pre=p[i],linked=l.link&&near[i]>=4
    const fit=niche(a,l),predator=a.prey.length>0
    const surplus=a.food==='seed'?Number(p[0]>=4)+h.human:
      a.food==='leaf'?Number(l.cover>=3)+Number(l.soil>=6)-h.flock:
      a.food==='rot'?Number(l.soil>=4)+Number(l.rot>1):
      a.food==='carrion'?Math.min(3,l.rot):
      a.food==='pollen'?Number(w.season==='spring')*2+h.bank:
      predator?Math.min(3,Math.floor(fed[i]/2))+(i===9?h.human:i===7?h.fish:0):0
    const migrants=(linked?1:0)+Number(i===15&&(h.pass||h.herd.birds>=3))
    const bonus=Number(l.refuge)+Number(l.care>=3)+Number(form===2&&pre>2)+Number(i===0&&h.herd.beetles>=3)+Number(!!f.smallWay&&i<4&&['woods','fen','quay','coast'].includes(k))
    const watch=l.returns?.[i],tray=watch?.aid==='tray'
    const hunger=Number(predator&&!fed[i]&&i!==9&&!tray)*3
    const stress=(form===3?0:l.shock)+h.threat+Number(!l.soil)+Math.floor(l.hunt/2)+Number(i===5&&h.herd.wolves>=3)+hunger
    const capacity=clip(fit+surplus+migrants+bonus-stress+(tray?2:0))
    let value=pre-killed[i],born=0
    if(pre===0){
      // Natural recolonisation needs a protected source or a disperser.
      if(capacity>=3&&(l.refuge||linked||form===5||i===15)&&random(71+i,4)===0){
        value=1;note.push('Fresh sign of '+a.name.toLowerCase()+'.')
      }
    }else{
      if(value<capacity&&random(91+i,4)!==0){born=1+Number(capacity-value>4);value+=born}
      if(value>capacity)value--
      if(stress>=5&&value&&random(i+121,3)===0)value--
      if((l.refuge||f.ear?.settled[k]===i)&&value<1)value=1
      if(!value)died.push(a.name)
      if(value&&value!==pre&&random(151+i,9)===0){
        l.form[i]=l.hunt>=2?1:l.shock?3:linked?5:value>=6?2:w.snow?4:random(181+i,6)
      }
    }
    p[i]=clip(value)
    if(watch&&watch.counts.length<3){
      watch.counts.push(p[i]);watch.born+=born
      delete watch.aid
      if(watch.counts.length===3&&watch.born&&p[i]){
        l.rooted??={}
        if(!l.rooted[i]){
          l.rooted[i]=true
          c.log('A pencilled scrap from '+habitats[k][0]+' · '+a.name+'. “Young in the wild. Sketched the sleeping places for Maia.” Ranger loans open. Park welfare +1 for this species.')
          c.mark('rooted','Saw new growth after a park release')
        }
      }
    }
  }
  if(died.length)note.push('Absent · '+died.join(', ')+'.')
  l.rot=clip(carcasses+died.length)
  l.shock=clip(l.shock-1)
  if(date%3===0||l.refuge||f.warn)l.hunt=clip(l.hunt-1,5)
  l.last='Day '+(date+1)+' · '+w.kind+'. '+(note.join(' ')||'No fresh losses.')+' Richness '+old+' → '+level(l)+'.'
}
export function turn(c,date){
  const f=c.f
  const old=Object.fromEntries(lands.map(k=>[k,[...f.land[k].pop]]))
  for(const k of lands)daily(c,k,date,old[next(k)],links(c,k))
}
