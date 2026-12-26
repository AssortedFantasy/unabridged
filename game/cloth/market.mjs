import {weather,season} from '../weather/climate.mjs'
import {quoted,sold} from './stairs.mjs'
import {matchStandard,standard} from './wear.mjs'
import {book,row,id,wardrobe,worn,picks,pager,taste,study,brief,consume,spare} from './book.mjs'

// Neighbours refer to other selling places, not travel connections. A fashion
// travels with the packet boat or drove herd of that market, never by radius.
// Styles are local associations rather than hard requirements.
export const towns={
  market:['Nan Crow','plain','linen','check','blue','vine quay','The stallholders buy by feel, rubbing a corner between thumb and knuckle. A square of blue check cut from a dead man’s shirt is still the standard for a fair price.'],
  vine:['Milla of Carron','feast','cotton','leaf','rust','market free','The pickers take their pay in two parts. One goes home in a folded envelope. The second goes straight on their backs for the dance after pressing.'],
  quay:['Tem Oar','work','hemp','stripe','brown','coast free','There is a stripe on every ferry coat. If the coat goes into the river you can count from the boat which man is missing.'],
  coast:['Els Lanthorn','coast','wool','wave','blue','rim fenRafts','The sorting loft stands open all year. A woollen shirt dripping with spray still earns its keep. A closed cuff full of sand can skin a wrist in a day.'],
  rim:['Pavel Marr','travel','hemp','border','black','jade coast','A black hem is proper on the return voyage. The old boats came ashore on runners brushed with tar and everyone had a shoulder under the keel.'],
  fenRafts:['Ibb','coast','nettle','wave','green','jade market','The reed cutters prefer a tightly bound edge. They can mend it in the dark. Ibb will ask to see the inside before she looks at the face.'],
  jade:['Patience Ko','coast','cotton','leaf','white','sun rim','A damp collar can breed a sore before supper. The harbour women change wraps at noon and wash the morning’s linen in the first reach above the tide.'],
  free:['Gable Venn','work','silk','diamond','blue','spire quay','The factors take samples home in a pocket. A broken thread on a black ground is enough to start a rumour of bad credit.'],
  spire:['Mistress Tum','formal','silk','border','purple','court ink','At the top of the hill the cost of taking up a train exceeds the cost of making one below. Here a plain edge can be a public declaration of debt.'],
  court:['Vennick','formal','silk','solid','black','still free','The ushers wear the same sleeve as the judges. The narrow band at the wrist tells you who is allowed to touch the papers.'],
  still:['Besse','plain','linen','border','white','ink court','Before a body crosses the river the family cuts a border off the winding sheet. When you have buried enough people you can bind a quilt with the names.'],
  ink:['Hadri','formal','linen','stripe','blue','spire veil','The scribes leave an inch of undyed cloth at the hem. They test their pens there while they wait for the tide.'],
  veil:['Yvette Mal','feast','silk','diamond','red','ink sky','Both sides of the curtain have a market in clothes made for an arrival. The lining must look as good as the outside.'],
  pass:['Harl','hill','wool','check','red','fell high','Red on the shoulder shows through driving rain. A dropped mitten can be found by following the dog.'],
  fell:['Madra Pell','hill','hair','stripe','brown','pass red','Flocks move at different hours. A girl can recognise a cousin by the stripes on the blanket roll long before she sees a face.'],
  high:['Cater','travel','wool','border','green','frost sun','The carriers pay for a garment by trying it under a full load. A seam across the shoulder is worth a penny less.'],
  frost:['Esch','hill','hair','check','blue','high red','At each rest house the outside coat hangs in the passage. The seams must lie flat enough to sleep on.'],
  red:['Brass Sal','work','hemp','solid','rust','fell glass','The foremen dislike pale cloth and loose cuffs. A clean spot on an apron means someone has spent an hour away from the fire.'],
  glass:['Noll','feast','nettle','diamond','yellow','red orchard','When a couple set up house, their friends hang the brightest cloth they own at the door. The colour is said to last as long as the first roof.'],
  orchard:['Mador','plain','linen','leaf','green','vine glass','The cutters here keep stitching outside a basket’s reach of the orchard. A windfall on white linen can cost two days’ work.'],
  sun:['Alth','travel','cotton','stripe','yellow','steppe jade','The camelmen wash in a long ditch twice a month. A fast yellow has to stand up to hot sand between wash days.'],
  steppe:['Yar','hill','wool','diamond','red','sun vine','In a moving house the rug is a guest list. A narrow border for those passing through. A deep red field for those who stay.'],
  sky:['Rennet','travel','silk','wave','purple','high veil','Rope burns show white against the carriers’ sleeves. Someone discovered that a wavy pattern hides them.']
}
const seasonal={
  spring:['green','yellow','blue'],summer:['white','rust','red'],autumn:['rust','brown','purple'],winter:['black','red','blue']
}
const pigment=r=>r.stripe!=='natural'&&r.ground==='natural'?r.stripe:r.ground
const influence=(f,t,h)=>f.current[t]?.until>h?f.current[t]:null
const cuts=k=>book[k].style
const company=(f,t)=>f.friends[t]||0
const welcome=(f,t)=>company(f,t)>=3
const matching=(r,t)=>r.ground===t||r.stripe===t
const belongs=(r,k)=>r.warp===k||r.weft===k
const repeat=(c,r,t=c.at)=>Math.max(0,36-(c.hour-(c.f.sold[t+r.k]??-100)))
const weatherproof=(r)=>r.edge==='wax'||['Cape','Cap','Gaiters'].includes(r.k)
export function marketInit(){
  return {fair:'',fairAt:'',shelfPage:0,stockPage:0,friends:{},sold:{},current:{},introduced:[],sales:0,fairday:{},route:[],sample:'',licence:false}
}
function warm(r){return r.edge==='quilt'||r.fit==='lined'||belongs(r,'wool')||belongs(r,'hair')}
function points(c,r,t=c.at) {
  const [who,cut,material,motif,color]=towns[t],w=weather(c,t)
  const craze=influence(c.f,t,c.hour)
  const plus=[]
  if(cuts(r.k)===cut)plus.push('local cut', 'familiar shape')
  if(belongs(r,material))plus.push('fibre')
  if(r.motif===motif)plus.push('repeat')
  if(matchStandard(c.f,t,r))plus.push('local example',standard(c.f,t)[1])
  if(matching(r,color))plus.push('regional colour')
  if(seasonal[w.season].some(k=>matching(r,k)))plus.push('season')
  if(w.wet&&weatherproof(r))plus.push('wet weather')
  if((w.temp<7&&warm(r))||(w.temp>=23&&(belongs(r,'cotton')||belongs(r,'linen'))))plus.push('temperature')
  if(craze) {
    if(craze.style===cuts(r.k))plus.push('fashion')
    if(craze.motif===r.motif&&matching(r,craze.hue))plus.push('signature','colours')
  }
  if(t==='fenRafts'&&r.edge==='welt'||t==='free'&&r.fast||t==='veil'&&r.fit==='lined')plus.push('finish')
  return plus
}
function quote(c,r,t=c.at) {
  const reasons=points(c,r,t)
  const price=book[r.k].price
  const pay=Math.floor(price*(0.48+0.09*r.grade+0.09*reasons.length))
  const bonus=Number(taste(c)>=4)+Number(taste(c)>=8)+Number(welcome(c.f,t))
  const terms=quoted(c,r,t)
  const gross=Math.max(1,Math.floor((pay+bonus)*(repeat(c,r,t)?0.5:1))+terms.plus)
  const withheld=Math.min(gross,terms.loan)
  return {value:gross-withheld,reasons,withheld,...terms}
}
export function network(c,t,gain=1) {
  const f=c.f,friend=company(f,t)
  f.friends[t]=Math.min(6,friend+gain)
  if(friend<3&&welcome(f,t)) {
    c.log(towns[t][0]+' leaves a line open in the daybook for your next delivery. From now on they’ll give you an extra coin and introduce your work without a sitting.')
    if(Object.values(f.friends).filter(n=>n>=3).length>=4)c.mark('road','Earned the confidence of four cloth houses')
  }
}
// An aerial showing advertises only the rooftops actually visited. Share
// the market's existing premium, cooldown, family restrictions and contacts.
export function roofOffer(c,r,t) {
  const [,style]=towns[t],w=weather(c,t),appeal=r.grade+points(c,r,t).length
  const target=({coast:3,work:4,plain:4,travel:5,feast:5,hill:6,formal:6})[style]
  const sky=w.storm?'~-+.':w.wet||w.snow?'-.+.':w.fog?'~...':w.heat?'++-.':
    w.wind>=3?'.+-.':'.-+.'
  const terms=quoted(c,r,t)
  const stop=terms.stop||(terms.warning?'They recognise a replaced mark here.':'')||
    ((c.f.fairday[t]||0)>c.hour?'Counter closed to shows for '+(c.f.fairday[t]-c.hour)+'h.':'')
  return {target,sky,weather:w.kind,appeal,margin:appeal>=7?2:appeal>=4?1:0,stop}
}
export function roofFashion(c,r,t,fast) {
  const f=c.f
  if(roofOffer(c,r,t).stop)return false
  f.current[t]={style:cuts(r.k),hue:pigment(r),motif:r.motif,until:c.hour+(fast?48:24),author:t}
  f.fairday[t]=c.hour+24
  network(c,t)
  return true
}
function headline(c,r) {
  const f=c.f,t=c.at,[name,,,,,routes]=towns[t]
  const hours=48+Math.min(48,6*study(c))+Number(f.licence)*48
  const record={style:cuts(r.k),hue:pigment(r),motif:r.motif,until:c.hour+hours,author:t}
  const to=[t,...routes.split(' ')]
  for(const k of to)f.current[k]={...record}
  if(!f.introduced.includes(t))f.introduced.push(t)
  if(f.introduced.length>=3)c.mark('taste','Set the fashion on three routes')
  f.fairday[t]=c.hour+24
  network(c,t);c.xp('heart',2)
  c.log(name+' sets a sample in the window with the price written small. The next packet carries your '+record.hue+' '+r.motif+' to '+to.slice(1).map(k=>c.place(k).name).join(' and ')+'. The '+record.style+' cut earns a premium in all three markets for '+hours+' hours.')
}
export function localScene(c) {
  const f=c.f,t=c.at,info=towns[t]
  if(!info||f.fairAt!==t||!f.fair)return
  const [name,cut,material,motif,color,,text]=info
  const now=influence(f,t,c.hour)
  return text+'\n\n'+name+' · acquaintance '+company(f,t)+'/6 · '+cut+' · '+material+' · '+color+' '+motif+'. Seasonal colours — '+seasonal[season(c)].join(', ')+'.'+
    (standard(f,t)?' Local example · '+standard(f,t)[1]+' (+2).':'')+
    (now?' New fashion from '+c.place(now.author).name+' · '+now.style+' · '+now.hue+' '+now.motif+' · '+(now.until-c.hour)+'h left.':'')
}
function sales(c,add) {
  const f=c.f,sale=row(add,'Sell one finished piece')
  const p=picks(wardrobe(c,true),f.stockPage)
  if(!p.entries.length)sale('none','No goods left','Cut more goods at the yard.',()=>{},'Nothing to sell.')
  for(const r of p.entries) {
    const {value,reasons,withheld,warning,stop}=quote(c,r)
    const debt=withheld?' '+withheld+' coin against your debt.':''
    sale('sell'+r.k,book[r.k].name+' · '+value+' coin'+(withheld?' + '+withheld+' to lender':''),brief(r)+'. '+(reasons.join(', ')||'No local premium')+(repeat(c,r)?'. Repeat price for '+repeat(c,r)+'h.':'')+' '+warning+debt,()=>{
      consume(c,r)
      f.sales++;f.sold[c.at+r.k]=c.hour
      if(value)c.give('coin',value)
      c.xp('guile')
      if(r.hand&&reasons.length>=2)network(c,c.at)
      sold(c,r,withheld)
      c.log(towns[c.at][0]+' checks the seams on the inside first. '+value+' coin to you for the '+book[r.k].name.toLowerCase()+'.'+debt+' The same cut will bring half price here for 36 hours.')
    },c.wears(id(r.k))&&!spare(c,id(r.k))?'Remove this piece before selling it.':stop)
  }
  pager(c,sale,'stockPage',p)
}
function show(c,add) {
  const f=c.f,expo=row(add,'Set a fashion')
  const pieces=worn(c)
  const ready=pieces.length>=2||welcome(f,c.at)
  if(!pieces.length)expo('model','Wear something from your own table','Equip a hand-cut piece in Character.',()=>{},'Nothing to show.')
  for(const r of pieces) {
    const why=!r.hand?'Only original work.':!ready?'Wear two tailored pieces or earn three acquaintance.':
      (f.fairday[c.at]||0)>c.hour?'Return in '+(f.fairday[c.at]-c.hour)+'h.':r.grade+taste(c)+points(c,r).length<6?'Need 6 combined grade, local points, Heart and speech.':''
    expo('show'+r.k,'Show the '+book[r.k].name.toLowerCase(),r.grade+' grade + '+points(c,r).length+' local + '+taste(c)+' social. Carry this cut to '+towns[c.at][5].split(' ').map(t=>c.place(t).name).join(' and ')+'.',()=>headline(c,r),why,2)
  }
}
export function markets(c,add) {
  const f=c.f,t=c.at
  if(!towns[t]||!f.number&&!Object.keys(f.friends).length)return
  const act=row(add,'Travelling draper')
  if(f.fairAt!==t||!f.fair) {
    act('fair','Visit '+towns[t][0]+'’s cloth counter','Inspect regional tastes, sell work or start a fashion.',()=>{
      f.fair='sell';f.fairAt=t;f.stockPage=0
      c.log(towns[t][6])
    },'',0)
    return
  }
  act('endfair','Leave the counter','',()=>{
    f.fairAt=f.fair=''
    c.log('You lift the bundle off the scale and tie the pack.')
  },'',0)
  for(const [k,name] of [['sell','Sell pieces'],['show','Model your own work']])if(f.fair!==k)act('at'+k,name,'',()=>{
    f.fair=k;c.log(k==='show'?'The clerk brings out a freestanding mirror.':'The ledger is open at the day’s date.')
  },'',0)
  if(f.fair==='show')show(c,add)
  else sales(c,add)
}
export function fairExit(c,prev) {
  if(c.at!==prev.at)c.f.fairAt=c.f.fair=''
}
// Use the same labelled copy and deductions as the destination counter.
// Distant quotes are snapshots. Neither a price nor a garment is reserved.
function comparison(c,r){
  const f=c.f
  const rows=(f.route.length?f.route:Object.keys(towns)).map(t=>({t,...quote(c,r,t)}))
  rows.sort((a,b)=>Number(!!a.stop)-Number(!!b.stop)||b.value-a.value||b.reasons.length-a.reasons.length)
  const list=rows.slice(0,f.route.length||3).map(({t,value,withheld,stop,reasons,warning})=>{
    const wait=repeat(c,r,t)
    return c.place(t).name+' · '+(stop?'counter closed':value+' coin'+(withheld?' + '+withheld+' to lender':'')+(wait?' · half price '+wait+'h':'')+
      ' · '+(reasons.join(', ')||'no premium')+(warning?' · '+warning:''))
  })
  return brief(r)+(c.wears(id(r.k))&&!spare(c,id(r.k))?' · wearing':'')+'\n'+
    (f.route.length?'On this road':'Best current offers')+' · prices can change during travel.\n'+list.join('\n')
}
export function catwalkScene(c) {
  if(c.at!=='clothRoad')return
  const f=c.f
  const current=Object.entries(f.current).filter(([,r])=>r.until>c.hour)
  const r=wardrobe(c,true).find(r=>r.k===f.swatch)
  return f.sales+' sales · '+f.introduced.length+' fashions launched · '+Object.values(f.friends).filter(n=>n>=3).length+' regular houses.'+
    (r?'\n\n'+comparison(c,r):'')+
    (current.length?'\n\nIn fashion — '+current.map(([k,r])=>c.place(k).name+' ('+r.hue+' '+r.motif+', '+r.style+')').join(' · ')+'.':'')+
    (f.sample?'\n\n'+c.place(f.sample).name+' · '+towns[f.sample].slice(1,5).join(' · ')+'. '+towns[f.sample][6]:'')
}
export function routes(c,add) {
  if(c.at!=='clothRoad')return
  const f=c.f,act=row(add,'Travelling samples')
  if(f.introduced.length>=3&&!f.licence)act('licence','Sign the packet agreement','Patterns stay in demand for two days longer.',()=>{
    f.licence=true
    c.log('You sign in the gap at the foot of the sheet. There are six names above yours, including a woman who has not left her bed in four years and runs the coast trade by letter.')
  })
  if(f.route.length) {
    const townsHere=f.route
    for(const t of townsHere)act('index'+t,c.place(t).name,towns[t].slice(1,5).join(' · ')+(standard(f,t)?' · '+standard(f,t)[1]+' (+2)':''),()=>{
      f.sample=t
      c.log(towns[t][6]+' Sell a piece with two local points to build acquaintance. At three, one worn piece suffices to launch a fashion.')
    },'',0)
    act('closeguide','Fold the guide','',()=>{f.route=[];f.sample='';c.log('You fold the packet list along its old creases.')},'',0)
  } else {
    for(const [title,keys] of [['Low road','market vine quay coast rim'],['Sea wall','fenRafts jade free spire court'],['Eastern ports','still ink veil sun steppe sky'],['High road','pass fell high frost red glass orchard']])
      act('index'+keys.split(' ')[0]+'s',title,'Read the house preferences on this road.',()=>{
        f.route=keys.split(' ');c.log('The price guide has a set of little coloured tabs sewn into its spine.')
      },'',0)
  }
  const swatches=picks(wardrobe(c,true),f.shelfPage)
  const compare=row(add,'Compare prices')
  for(const r of swatches.entries)compare('swatch'+r.k,(f.swatch===r.k?'Put away ':'Compare ')+book[r.k].name.toLowerCase(),brief(r),()=>{
    f.swatch=f.swatch===r.k?'':r.k
    c.log(f.swatch?'The clerk reads you the latest bids. Open a road for all its counters.':'You close the sample book.')
  },'',0)
  pager(c,compare,'shelfPage',swatches)
}
