// Plover Basin. Pointy-top hexes in axial coordinates with E5 at the origin.
// Each index is also an engine place. The row length grows from five to nine,
// then shrinks to five. Only setup uses the private, seed-derived dice stream.
import { weather } from '../weather/climate.mjs'
export const hexes=[]
for(let r=-4;r<=4;r++)for(let q=-4;q<=4;q++)if(Math.abs(q+r)<=4)
  hexes.push({q,r,key:'ABCDEFGHI'[q+4]+(r+5)})
export const ix=key=>hexes.findIndex(h=>h.key===key)
export const code=i=>hexes[i].key
export const pid=i=>'plover'+code(i)
export const toIndex=Object.fromEntries(hexes.map((h,i)=>[pid(i),i]))
export const gates={frost:ix('E1'),red:ix('A5'),steppe:ix('I5')}
export const exit=i=>Object.keys(gates).find(k=>gates[k]===i)
export const dirs=['E','SE','SW','W','NW','NE']
const vectors=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]]
export const next=(i,j)=>{
  const {q,r}=hexes[i],[x,y]=vectors[j]
  return hexes.findIndex(h=>h.q===q+x&&h.r===r+y)
}
export const adj=hexes.map((h,i)=>dirs.map((_,j)=>next(i,j)).filter(k=>k>=0))
export const dist=(i,j)=>{
  const q=hexes[i].q-hexes[j].q,r=hexes[i].r-hexes[j].r
  return (Math.abs(q)+Math.abs(r)+Math.abs(q+r))/2
}
export const centre=ix('E5')
export const you=5
export const sides=[1,2,3,4]
export const polities=['Common land','Osel fishing houses','Patrol of Ten','The Peat Diet','Convent of Ward','Your banner']
export const house=(f,id)=>id===you?f.name||'Wayfarers':polities[id]
export const name=(f,i)=>code(i)+' '+f.land[i].name
export const clip=(n,min=0,max=9)=>Math.max(min,Math.min(n,max))
export const world=c=>c.f.land[c.f.i]
export const balance=(f,id,n)=>{if(id>0&&id<you)f.courts[id].faith=clip(f.courts[id].faith+n,-9,9)}
export const count=(f,id=you)=>f.land.filter(h=>h.flag===id).length
export const mode=(f,id)=>id===you?'home':id===0?'free':f.courts[id].terms
export const pool=(f,id)=>f.people.filter(p=>p.tile===id&&!p.gone)
export const hand=(f,i,role)=>pool(f,i).filter(p=>p.role===role&&p.sick===0).length
export const road=(f,i,j)=>f.land[i].road.includes(j)
export function join(f,i,j,yes=true) {
  for(const [a,b] of [[i,j],[j,i]]) {
    const r=f.land[a].road
    if(yes&&!r.includes(b))r.push(b)
    else if(!yes&&r.includes(b))r.splice(r.indexOf(b),1)
  }
}
export const region=i=>hexes[i].r<-1?'frost':hexes[i].q<0?'red':'steppe'
export const local=(c,i=c.f.i,h=c.hour)=>weather(c,region(i),h)
export const tides=[0,1,2,2,1,0,0,0]
export const tide=(f,delay=0)=>clip(tides[(f.turn+f.offset+delay)%8]+f.sluice,0,3)
export const elevated=h=>h.z+Number(h.banks)+Number(h.site==='tower')
export const wet=(f,i,delay=0)=>{
  const h=f.land[i],r=f.cuts?.[i],level=tide(f,delay)
  return !!(!delay&&r?.breach)||elevated(h)<level&&!(r?.house==='sink'&&h.banks&&level<=2)
}
export const speed=(c,k,t)=>Math.max(0,Math.floor(c.rank(k)+c.trait(t)))
export const job=c=>c.state.flags.path?.job||''
export const loyal=(h,n)=>h.loyal=clip(h.loyal+n)
export const plus=(a,b,n=1)=>a[b]=(a[b]||0)+n
export const give=(f,bag)=>{for(const [k,n] of Object.entries(bag))plus(f.bag,k,n)}
export const list=bag=>Object.entries(bag).filter(([,v])=>v>0).map(([k,v])=>v+' '+k).join(', ')
export const need=(f,bag)=>{
  const short={}
  for(const [k,n] of Object.entries(bag))if(f.bag[k]<n)short[k]=n-f.bag[k]
  return list(short)?'Need '+list(short):''
}
export const pay=(f,bag)=>{for(const [k,n] of Object.entries(bag))f.bag[k]-=n}
export function spend(c,add,key,label,group,bill,hint,fn,options={}) {
  add(key,label,{group,hours:1,...options,disabled:options.disabled||need(c.f,bill),
    hint:[list(bill),hint].filter(Boolean).join(' · ')},()=>{pay(c.f,bill);fn()})
}
export function tab(add,f,key,label,hint='',group='Plover Basin',changes={}) {
  add(key,label,{hours:0,group,hint},()=>{f.page=key;Object.assign(f,changes)})
}
export function record(f,text,i=-1) {
  const line='Roll '+f.turn+' · '+text
  f.annals.unshift(line);f.annals.length=Math.min(40,f.annals.length)
  if(i>=0)memory(f.land[i],line)
}
export function memory(h,line) {
  h.past.unshift(line)
  if(h.past.length>8)h.past.splice(5,1) // preserve earliest strata
}
export function spread(from,allow) {
  const d={[from]:0},q=[from]
  for(const i of q)for(const j of adj[i])if(!(j in d)&&allow(i,j)) {
    d[j]=d[i]+1;q.push(j)
  }
  return d
}
export const open=(f,j)=>[0,you].includes(f.land[j].flag)||['friend','union'].includes(mode(f,f.land[j].flag))
export const net=f=>f.home<0||f.land[f.home].flag!==you?{}:spread(f.home,(i,j)=>
  road(f,i,j)&&open(f,j)&&(!wet(f,j)||f.land[j].bridge)&&!f.land[j].siege)
export const plots={
  sedge:['Sedge','A curlew starts up underfoot, nearly knocking you over. Its cry comes round the hill a little later.',{grain:3,cane:1},0],
  chalk:['Chalk','A white scar in the turf. The track winds along the very edge for half a mile.',{lime:3},1],
  spruce:['Spruce','The stumps bleed golden resin. Someone has blazed two straight lines on every seventh tree.',{cane:3},1],
  scree:['Scree','Small grey stones part under your feet and keep running long after you stop.',{ore:2,lime:1},2],
  brine:['Salt pan','The wind has taken most of the whiteness off the pan. Long blisters of grey salt remain.',{salt:3},0],
  orchard:['Damson brake','Even the thorn bushes here carry damsons. The air smells of fruit left in a pocket for a month.',{grain:2,cane:2},1],
  strand:['Mussel beds','Last year’s high water leaves a collar of little black shells, exact to the thickness of a hair.',{grain:2,salt:1},0],
  turf:['Horse grass','A cloud of tiny butterflies follows you along the ridge. Whenever you stop they settle on you.',{grain:3},0],
  ochre:['Ochre','The orange spring throws up bubbles that crack dry against your stockings.',{ore:3},1]
}
export const ruins=['','beached boat','covered way','peat cutter','stone orchard','abandoned works']
export const artefacts=['chalk spindle','bone harpoon','sling bullet','notched weight','cloister tile','broken buckle']
export const strong=h=>plots[h.kind][3]+h.wall+(h.site==='tower'?2:0)+Number(h.old>0)
export const suffixes=['Bank','Cross','Stairs','Hill','Mound','End','Close','Law','Bay','End','West','Port','Ford','Pit','Camp','Seat']
const starts=[
 ['Adder','Hemp','Fallow','Marsh','Clover','Penny','Tern','Slate','Chalk','Crane'],
 ['Esma','Lull','Hoa','Sull','Fish','Water','Nol','Pene','Wade','Kull'],
 ['Ark','Birch','Kestral','Horse','Straw','North','Old Drum','Rider','Blue','Belt'],
 ['Brick','Heath','Haddock','Rusk','Finn','Shear','White','Plough','Dig','Trench'],
 ['Blessing','Salve','Cress','Grey','Nun','Lamb','Saint','Gold','Garden','Star']
]
const age=[
  ['Year of the Sisters','Two young women cut a channel between the upper lakes. They have been credited with draining the Mere ever since, though their own account book mentions only the price of eels.'],
  ['Century of Salt','Salt pressed into square bricks once changed hands as money. The old wall bonds measure the exact breadth of a penny.'],
  ['Summer without Noon','The year the sun went dim, mothers carried embers in clay jars. The families who kept the fires alight were granted one load of peat in every ten.'],
  ['Red Calving','An ice wall came down in the north. For seven days the water went up over the heads of the tallest trees. The roads on the old maps still turn aside for the fallen trunks.'],
  ['Seven Famines','Every other year the ice came early. The last year it never went away. When a farm passed to a new owner the deed listed the living sheep first, then the people.'],
  ['Peace of Plates','A banquet was held on the sand at low water. By custom the first one to stand up was responsible for the cost. They were still sitting there when the lake came in.']
]
const relicLines=[
  'Their houses were pulled down for the winter fuel.',
  'A cook pot in the midden holds the small claws of a dog.',
  'Flat charcoal graves lie under the track.',
  'Someone cut out the wet plaster round a window to take it with them.',
  'The land register has been rubbed blank in the column for rents.',
  'The last bale still wears a lead customs tag.'
]
export function generate(c) {
  const f=c.f
  let s=(c.state.seed^0xb3b10f)>>>0
  const roll=n=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return Math.floor(s*n/4294967296)}
  const pick=a=>a[roll(a.length)]
  function shuffled(a){a=[...a];for(let i=a.length-1;i>0;i--){const n=roll(i+1);[a[n],a[i]]=[a[i],a[n]]}return a}
  f.eras=shuffled(age).slice(0,3)
  f.offset=roll(8)
  const mouth=pick([ix('D5'),ix('F4'),ix('E6'),centre])
  const courses=shuffled(sides)
  const spurs=shuffled([ix('G2'),ix('G6'),ix('C8'),ix('B5')])
  f.courts=[null,...sides.map((id,n)=>({
    seat:spurs[n],faith:roll(4)-1,terms:'peace',goal:courses[n],
    plan:null,oath:'',stage:0,loss:0,strength:5+roll(4)
  }))]
  // Broad shelves radiate from a different low point in each world. Clumps
  // of related soils and a buried river give the dry tiles a readable shape.
  const soil=shuffled(['orchard','scree','turf','ochre','chalk','spruce'])
  const rocks=soil.map((kind,n)=>({kind,i:roll(hexes.length)}))
  f.land=hexes.map(({q,r},i)=>{
    const z=exit(i)||spurs.includes(i)?3:clip(dist(i,mouth)-1+roll(3)-1,0,3)
    const nearest=[...rocks].sort((a,b)=>dist(a.i,i)-dist(b.i,i))[0]
    const kind=exit(i)?'turf':z===0?pick(['brine','strand','sedge']):z===1?pick(['sedge','turf',nearest.kind]):roll(4)?nearest.kind:pick(soil)
    return {name:'',kind,z,road:[],old:0,site:'',banks:false,bridge:false,wonder:'',past:[],flag:0,
      native:0,wall:0,pop:0,loyal:5,unit:0,siege:null,scar:0,loss:0,
      seen:false,known:false,gather:-1,last:-1,stock:2,find:0,claim:0,order:'',year:0,tools:0,post:0,
      refugee:0,prayer:'',lastStory:-1}
  })
  const order=shuffled(f.land.map((_,i)=>i).filter(i=>!exit(i)&&!spurs.includes(i)))
  // Three occupation layers. Later states sometimes inherit roads and walls
  // from rivals, with a concrete prior claim visible in the archives.
  for(const [era,j] of f.eras.map((e,i)=>[e,i])) {
    const origins=shuffled(order).slice(0,4)
    for(const i of order) {
      const h=f.land[i],d=sides.map(id=>dist(origins[id-1],i))
      const near=Math.min(...d),id=d.indexOf(near)+1
      if(near>1+roll(3)||h.z===0&&era[0]==='Red Calving')continue
      if(h.native&&h.native!==id&&roll(2)) {
        h.old=h.native;h.scar++
        memory(h,era[0]+' · '+house(f,id)+' drove out '+house(f,h.native)+'. '+pick(relicLines))
      } else if(near===0) {
        h.old=id
        memory(h,era[0]+' · A seat of the '+house(f,id)+'. '+pick(relicLines))
      }
      h.native=id
      if(near<=1&&roll(3))join(f,i,pick(adj[i]))
    }
  }
  for(const id of sides) {
    const i=f.courts[id].seat,h=f.land[i]
    h.flag=id;h.native=id;h.pop=5;h.wall=2;h.unit=3;h.site='hall'
    for(const j of shuffled(adj[i].filter(j=>!exit(j)&&!spurs.includes(j))).slice(0,2)) {
      const v=f.land[j]
      if(v.flag)continue
      v.flag=id;v.pop=2+roll(2);v.unit=1;v.wall=roll(2);v.site=pick(['garden','pit','yard'])
      join(f,i,j)
    }
  }
  f.springs=order.slice(10,14)
  for(const [a,wonder] of ['bells','mouth','fur','vault','white','port','skin','boat','oven','noon'].entries())
    f.land[order[a]].wonder=wonder
  const used=new Set()
  for(const [i,h] of f.land.entries()) {
    if(exit(i)) {
      h.name=({red:'Brick Ferry',frost:'The Glass Hinge',steppe:'Rye Gate'})[exit(i)]
      h.kind='turf';h.native=0;h.pop=1
    } else {
      do {h.name=pick(starts[h.native])+' '+pick(suffixes)}while(used.has(h.name))
      if(!h.flag&&roll(5)===0)h.pop=1
    }
    if(!h.past.length)memory(h,'On the oldest rolls · '+(h.native?house(f,h.native)+' held the seasonal right.':'Open grazing from first ice to last.'))
    used.add(h.name)
  }
}
export function reveal(f,i) {
  const h=f.land[i]
  h.seen=h.known=true
  for(const j of adj[i])f.land[j].known=true
}
export function move(c,i) {
  const f=c.f,h=f.land[i],newLand=!h.seen
  c.move(pid(i));f.i=i;f.page='field'
  reveal(f,i)
  if(newLand) {
    c.log('First sight of '+h.name+'. '+plots[h.kind][1])
    if(h.wonder)c.log('A black and white post at the roadside. There is something here worth investigating.')
    const n=f.land.filter(r=>r.seen).length
    if(n%6===0)c.xp('wild',2)
    if(n===hexes.length){c.mark('atlas','Walked the sixty-one acres of Plover Basin');c.give('frontAtlas');c.log('The blank has gone from the middle of the page. You fold the map away with a feeling of loss.')}
  }
}
