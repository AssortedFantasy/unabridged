// Only public roads. Navigation reads the actual bidirectional place links,
// filtered to places that a cart or an inland boat can serve. No sea legs.
// A river line is a local lighter service on an existing public connection.
import {weather} from '../weather/climate.mjs'
import {works} from '../wright/local.mjs'
import {ports,all,prices} from '../exchange/goods.mjs'
import {inspect} from '../exchange/local.mjs'

export const office='fleetHouse'
export const zone=[
 ['Lower Orr','quay market green inn woods fen coast'],
 ['Iron road','pass mine ruin high frost red glass'],
 ['City roads','free court still spire ink veil brass'],
 ['Uplands','vine orchard fell steppe sky clock'],
 ['Salt road','sun jade rim bone under']
].map(([name,s])=>({name,ids:s.split(' ')}))
export const stops=zone.flatMap(z=>z.ids)
export const centre=(c,k)=>c.place(k).name
export const date=h=>'D'+(1+Math.floor(h/24))+' '+String(h%24).padStart(2,'0')+'h'
export const modes={post:'Mail and seats',common:'Common carrier',own:'Private goods',job:'Delivery contract',revenue:'Unlicensed spirits',empty:'Run empty'}
export const pickUp={local:'Freight store',buy:'Buy wholesale',withdraw:'Exchange store'}
export const dropOff={local:'Freight store',sell:'Sell wholesale',store:'Exchange store',give:'Parish kitchen'}
export const sectors={
  inn:'Public rooms',green:'Parish',market:'Dry goods',quay:'Ferry landing',coast:'Salt and fish',woods:'Foresters',fen:'Medicinals',
  pass:'Drovers',mine:'Pit shops',ruin:'Masons',high:'Mountain post',frost:'Timber camps',red:'Smiths',glass:'Reflection glass',
  free:'Wholesale firms',court:'Royal post',still:'Burial lines',spire:'Waterworks',ink:'Printing trade',veil:'Border traffic',brass:'Foundries',
  vine:'Cellars',orchard:'Orchardists',fell:'Shepherds',steppe:'Horse lines',sky:'Sky mail',clock:'Timekeepers',
  sun:'Gate market',jade:'Dyers',rim:'Land ships',bone:'Ivory trade',under:'Lamp oil'
}
export const fleetItems={
 fleetReel:{name:'Five little paper horses',desc:'A roll of pictures from Bea’s vans. Open the drum on the Rise to make a clean copy.',tags:'paper art horse reel',value:10},
 fleetRelease:{name:'Signed release',desc:'One of Bea’s children has taken home the original scene. A brake for the Six Wagons.',tags:'paper letter',value:4},
 fleetBrake:{name:'Showman’s winding key',desc:'Fits the rotary cradle on the Sixpenny Rise. Bring to the boatyard.',tags:'metal brass tool',slot:'tool',traits:{craft:1,focus:1},value:14},
 fleetMoon:{name:'Moon on a string',desc:'Bea’s tin moon, turning round in the night air.',tags:'tin metal toy',slot:'charm',traits:{sight:2,heart:1},value:18},
 fleetPass:{name:'Coach chit',desc:'One place on any established coach route. Redeem it in the carrier’s office at the starting stop.',tags:'paper pass',value:4},
 fleetPlate:{name:'Common carrier’s plate',desc:'Wear while dispatching to save one loading coin on each commercial departure.',slot:'charm',traits:{speech:1,haul:1},tags:'metal brass badge',value:14},
 fleetCap:{name:'Tarred driving cap',desc:'A broad visor of thin ash under two layers of tarred flax. Cut to keep spray out of your eyes.',slot:'head',traits:{sight:1,rain:2},tags:'cloth waterproof',value:12},
 fleetHorse:{name:'Alder mare',desc:'A tall dark horse with one white knee. She knows her way home along the towpath in pitch darkness.',slot:'mount',traits:{speed:2,haul:3,wild:1},tags:'animal horse mount',value:42},
 fleetPaper:{name:'General waybill',desc:'An unused form on pink paper. Put one in a dispatch box to guarantee the next vacant common load.',tags:'paper',value:4},
 fleetBell:{name:'Two-tone harness bell',desc:'A new bell cast around the sound of a cracked one. The point at the end of each note carries a long way.',slot:'offhand',traits:{focus:1,speech:1},tags:'brass metal bell',value:18},
 fleetLedgers:{name:'Set of indemnity tables',desc:'Handwritten rates for every road and inland reach. The last column is the number of people never accounted for.',slot:'tool',traits:{lore:1,guile:1},tags:'paper book',value:19},
 fleetWheel:{name:'Spare wheel',desc:'Dry ash on a greased iron hub. A serviceable wheel or a ready repair for a carrier.',tags:'wood wheel material',value:7},
 fleetOilskin:{name:'Cut oilskin',desc:'A square of stout canvas with the grease worked into both sides. Suitable for a new hood.',tags:'canvas cloth waterproof',value:6},
 fleetScut:{name:'Boat hook',desc:'A shod pole with a small hook on the end for picking up the line of a moving boat.',slot:'hand',traits:{sail:2,might:1},tags:'tool metal wood',value:9},
 fleetHalf:{name:'Half a brass tally',desc:'Your copy of a missing consignment note. It fits the half that went into a shallow grave.',tags:'brass evidence',value:1}
}
export const models=[
 {name:'Spring cart',price:14,bulk:6,seats:2,river:false,pace:2,repair:3,life:15,cost:1,parts:{wood:3,rope:1,iron:1},use:'A light turnout, two folding seats. Edna lends you the first.'},
 {name:'Timber drag',price:26,bulk:14,seats:0,river:false,pace:3,repair:4,life:24,cost:2,parts:{wood:5,iron:2,rope:2},use:'No passengers. Stable even on dismantled roads. Ignores rough-ground delay.'},
 {name:'Royal mail',price:39,bulk:4,seats:7,river:false,pace:1,repair:6,life:18,cost:3,parts:{wood:4,iron:2,cloth:3,oil:2},use:'Seven seats. Fastest stage coach. Families pay a premium for a door that shuts.'},
 {name:'Tilt wagon',price:43,bulk:12,seats:3,river:false,pace:2,repair:5,life:20,cost:2,parts:{wood:5,iron:2,cloth:3,rope:2},use:'A built-in rain cover keeps food and delicate freight safe from wet weather.'},
 {name:'River punt',price:19,bulk:10,seats:3,river:true,pace:2,repair:3,life:25,cost:1,parts:{wood:4,rope:1,oil:2},use:'Shallow keel. One hour per quiet downstream reach. River links only.'},
 {name:'Barge and tow',price:48,bulk:22,seats:5,river:true,pace:3,repair:6,life:36,cost:3,parts:{wood:8,iron:2,rope:4,oil:3},use:'Run heavy over the inland cuts. Carries wagons, bridge stone and ore.'},
 {name:'Sleeper',price:62,bulk:9,seats:9,river:false,pace:2,repair:7,life:25,cost:4,parts:{wood:6,cloth:5,iron:3,oil:2},use:'A stove at the back. Runs without frost or snowfall penalties. Night passengers pay extra.'},
 {name:'Lock packet',price:54,bulk:7,seats:8,river:true,pace:1,repair:5,life:25,cost:3,parts:{wood:5,iron:3,cloth:2,oil:3},use:'Narrow and fast. Carries letters from the courts across both banks.'}
]
export const names=['Red Jenny','Cuckoo','Grey Lady','Noonday','Sister Anne','The Misprint','Cinder','Chalk','Long Sunday','Young Arthur','Quail','Harvest Home']
export const regions=[
 ['Orr','market quay coast'],['Lorn Branch','vine free quay'],
 ['Guild Cut','free court still'],['Ferry of Remembrance','ink still under'],
 ['Peat Cut','woods fen under'],['Deep Reach','under bone jade'],
 ['Estuary canals','sun jade rim'],['Tower Harbours','spire ink']
].map(([name,list])=>({name,list:list.split(' ')}))
export const link=(a,b)=>[a,b].sort().join('|')
const water={}
for(const {name,list} of regions)for(let i=1;i<list.length;i++){
  const a=list[i-1],b=list[i]
  water[link(a,b)]={name,down:b}
}
// The Fifth Cut adds one optional river edge. Existing orders keep their
// saved path. Only newly planned trips take the shortcut.
const fifth={name:'Fifth Cut',down:'free'}
export function reach(a,b,c){
  const k=link(a,b)
  return k==='free|spire'&&c?.done('canal:fifth')?fifth:water[k]
}
export const neighbours=(c,at,river=false)=>c.place(at).links.filter(k=>stops.includes(k)&&(!river||reach(at,k,c)))
export const rough=new Set(['ruin','mine','under','high','frost','red','sky','clock','glass','fell','bone'])
export const hub=k=>['market','free','quay','court','spire','brass','sun'].includes(k)
export const worksAt=(c,kind,at)=>works(c,kind,at)
export const paved=(c,a,b)=>Math.max(c.f.roads[link(a,b)]?.grade||0,works(c,'road',a),works(c,'road',b))
export const value=(c,k)=>prices[k]||c.items[k]?.value||1
export const tags=(c,k)=>c.items[k]?.tags||[]
export const hasTag=(c,k,...xs)=>xs.some(t=>tags(c,k).includes(t))
export function bulk(c,k){
  if(hasTag(c,k,'cart','vehicle'))return 4
  if(hasTag(c,k,'ore','stone','iron','brick','metal','glass','timber','bedding'))return 2
  return 1
}
export const delicate=(c,k)=>hasTag(c,k,'glass','fruit','fish','milk','medicine','berry','paper','flower','ceramic')
export const listed=(c,at,k)=>c.state.flags.exchange?.open&&ports.includes(at)&&all.includes(k)
export const sellable=(c,k)=>!!c.items[k]&&k!=='coin'&&!c.items[k].slot&&
  (all.includes(k)||hasTag(c,k,'material','ore','mineral','cloth','textile','leather','metal','wax','tar','wood','plant','food','herb','fiber','stone','oil','ink','paper','medicine','glass','salt','wool','fur','honey','fish','hardwood','powder','resin','feather','pigment','grain','wheel','brick','fuel','charcoal','hide','rope','fruit','reed','crystal','bone','flax','flower','bark','bait','luxury','spice'))
export const openMarket=(c,k)=>all.includes(k)
export function priceAt(c,at,k,n,mode){
 return inspect(c.state,at,k,n,mode)
}
export const status=(f,v)=>v.active?(v.load?'en route':'queued'):v.note||'idle'
export const name=v=>v.nick||names[v.id]
export const model=v=>models[v.type]
export const driver=(f,v)=>f.staff[v.driver]
export const vehicle=(i,type,at,worker)=>({
  id:i,type,at,driver:worker,life:models[type].life,pieces:{},cover:'none',repair:true,
  line:[],index:0,due:0,active:false,left:0,load:null,note:'',times:0,wear:0,
  earned:0,spent:0,km:0,late:0,loss:0,claims:0,trip:0,delay:0,
  last:[],shield:false,wait:false,skip:false,seat:false
})
export const warehouse=(rank=1)=>({rank,stock:{},received:{},platform:0,goods:0,handled:0,post:0,relief:0,traffic:0,last:0})
export function consign(x,k,n){
 if(n===0)return
 const cnt=(x[k]||0)+n
 if(!Number.isSafeInteger(cnt)||cnt<0)throw Error('Invalid carrier stock')
 if(cnt)x[k]=cnt
 else delete x[k]
}
export const weight=(c,y)=>Object.entries(y.stock).reduce((sum,[k,n])=>sum+bulk(c,k)*n,0)
export const limit=(c,k)=>24*(c.f.yards[k]?.rank||0)+8*works(c,'lift',k)
export const here=(c)=>c.at===office?c.f.site:c.at
export const leg=(v,stop,path,from)=>({
    direct:path.length-1,from,to:stop,path,mode:model(v).seats?'post':'common',item:'bread',qty:1,buy:'local',sell:'local',
    start:0,delay:1,method:'next',limit:0,floor:0,tender:-1,partial:false,secure:false,via:'',fav:'short'
})
export const currentLeg=v=>v.line[v.index]
export const tail=v=>v.line.at(-1)?.to||v.at
export const closed=v=>v.line.length>1&&v.line[0].from===v.line.at(-1).to
export const fee=(c,v)=>Math.max(1,model(v).cost+driver(c.f,v).pay-Number(c.wears('fleetPlate')))
export const rated=(v,kind)=>Object.values(v.pieces).reduce((n,p)=>n+(p[kind]||0),0)
export const maxLoad=(c,v)=>model(v).bulk+rated(v,'load')+(driver(c.f,v).id===1?2:0)
export const seats=v=>model(v).seats+rated(v,'seats')
export const runAt=(h,l)=>{
 const ready=h+Math.max(1,l.delay)
 if(l.method==='next')return ready
 const gap=Number(l.method)
 return ready+(l.start-ready%gap+gap)%gap
}
// A canonical shortest route in the public graph. Alternatives price delays
// against the same roads, never a straight-line shortcut. Ties are stable.
export function routes(c,start,v,pref='short'){
 const river=model(v).river,seen=new Set(),cost={[start]:0},path={[start]:[start]}
 const queue=[start]
 while(queue.length){
   queue.sort((a,b)=>cost[b]-cost[a]||b.localeCompare(a))
   const u=queue.pop()
   if(seen.has(u))continue
   seen.add(u)
   for(const a of neighbours(c,u,river)){
     const surf=paved(c,u,a)
     const tow=river&&reach(u,a,c)?.down===a
     const toll=c.f.roads[link(u,a)]?.tariff
     const bias=pref==='fast'?Math.max(1,model(v).pace+Number(rough.has(a)&&!river)-surf-Number(tow)):
       pref==='safe'?1+Number(rough.has(a))*3+Number(toll==='high')*2+Number(!surf):1
     const alt=cost[u]+bias
     if(cost[a]===undefined||alt<cost[a]){
       cost[a]=alt;path[a]=[...path[u],a];queue.push(a)
     }
   }
 }
 return path
}
export function pathTo(c,v,l){
 const one=routes(c,l.from,v,l.fav)
 if(!l.via)return one[l.to]
 const a=one[l.via],b=routes(c,l.via,v,l.fav)[l.to]
 if(a&&b)return a.concat(b.slice(1))
}
export const ground=(c,v,a,b,h)=>{
 const f=c.f,m=model(v),w=weather(c,b,h),worker=driver(f,v)
 const road=f.roads[link(a,b)]
 const paving=paved(c,a,b),shed=works(c,'shelter',b)
 const runner=worker.id===0&&v.load?.order.mode==='post'
 const tow=m.river&&reach(a,b,c)?.down===b
 const ice=(w.snow||w.frost)&&v.type!==6&&!rated(v,'winter')&&!shed
 const mud=w.wet&&!m.river&&paving<1&&!rated(v,'wheel')
 const bad=rough.has(b)&&!m.river&&paving===0&&v.type!==1
 const signal=works(c,'signal',b)||rated(v,'signal')||worker.id===5
 const wait=Number(!!w.storm&&!shed)+Number(w.fog&&!signal)+Number(!!ice)+Number(mud)
 const toll=road?.tariff==='high'&&!signal&&!(m.river&&f.locks)
 const fast=Number(m.river&&c.job==='ford')+Number(tow)+Number(worker.id===2&&m.river)+Number(paving>=2||worker.level>=3)+rated(v,'pace')+Number(runner)
 const hours=Math.max(1,m.pace+Number(bad)-fast)+wait+Number(toll)
 const wear=1+Number(bad||w.storm&&paving===0)
 const exposed=!rated(v,'roof')&&!shed&&v.type!==3&&v.type!==6
 const risk=Math.max(0,3+Number(rough.has(b))*5+Number(h%24<6||h%24>=20)*3+Number(w.storm)*6+
     Number(road?.tariff==='high')*5+f.heat-Number(c.job==='wolf'||c.job==='ward')*3-2*paving-4*rated(v,'guard')-(worker.id===3?5:0)-worker.level)
 return {hours,wear,risk,wait,w,exposed,tow,road}
}
export const capacity=(c,v,k)=>Math.floor(maxLoad(c,v)/bulk(c,k))
// Run the same assessment on the survey desk and at the crossing.
// The still's advance warning and the clerk's seats are separate favours.
export function hazards(c,v,l,at,d){
 const f=c.f,r=driver(f,v)
 if(l.mode==='revenue'){
   const contacts=Number(f.cellar==='inside')+Number(f.story.run==='shadow')+Number(f.signal)
   const rate=Math.max(1,10+f.heat*2+(d.kind==='clear'?5:0)-rated(v,'hidden')*4-Number(r.id===6)*5-contacts*3-Number(c.job==='salt')*5-Number(l.secure)*5)
   return {rate,reason:'seizure'}
 }
 const breakable=(l.mode==='own'||l.mode==='job')&&delicate(c,l.item)
 const wet=breakable&&(d.wet&&d.exposed||d.hot&&!rated(v,'winter')&&!worksAt(c,'shelter',at))
 const rate=Math.max(0,d.risk+Number(r.tired>=4)*6+Number(wet)*15-Number(l.secure)*30-Number(f.convoy)*4-Number(f.outman)*2)
 return {rate,reason:wet?'incident including exposure':'incident',wet}
}
export const tripLength=(c,v,l,h)=>{
 let time=h
 const actual={...v,load:{order:l}}
 for(let i=1;i<l.path.length;i++)time+=ground(c,actual,l.path[i-1],l.path[i],time).hours
 return time-h
}
export function stationBonus(c,k){
 const x=c.f.yards[k]
 return (x?.platform||0)+Number(works(c,'lift',k)>0)+Number(works(c,'signal',k)>0)
}
export const trail=(c,l)=>l.path.map(k=>centre(c,k)).join(' → ')
export const cargoName=(c,l)=>l.mode==='own'?c.item(l.item).name+' ×'+l.qty:modes[l.mode]
export const total=f=>f.fleet.reduce((n,v)=>n+v.times,0)
export const ready=c=>c.f.cash
export const weatherText=(c,k,h=c.hour)=>{
 const w=weather(c,k,h)
 return w.kind+' '+w.temp+'° · wind '+w.direction+w.wind
}
