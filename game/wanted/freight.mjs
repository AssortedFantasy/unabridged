import {ally,grudge} from '../heist/ledger.mjs'
import {wards,here,hub,ward,place,weight,cargo,hiding,local,heart,seen,work,study,foot,risk,influence,price,award,pager,tab,open,offer,value,issue,note,beat} from './law.mjs'

// Goods stay out of the general inventory only between explicit packing and
// delivery, seizure or unpacking. No global item or arbitrary gear can be lost.
const demand=[
  ['oil ink wax spice medicine tea','Ink, oil, wax, medicine, tea or spices','Reeve Moat’s sister has the sole licence to keep a lamp shop. Since oil for evening schools was put under seal the children have done their letters at the slaughterhouse.'],
  ['salt fish shell bait gem','Salt, fish, shell, bait or gems','Fill has a cousin at the brine works. They have torn the roof off the shed so the rain will spoil the pans first. No salt goes past except in barrels bearing the guild stamp.'],
  ['cloth textile silk linen garment wool','Cloth, silk, wool, linen or garments','The widows of the stamp makers have the dressing of the dead. Any cloth that crosses this boundary comes out grey and costs you twice what it did going in.'],
  ['food fruit grain spice honey meat','Food, fruit, grain, honey or spices','The upper posts pay their men half wages and make up the rest in sacks of weevilly meal from the winter store. No traveller may sell them anything fresher.'],
  ['wood iron metal fuel coal copper ore','Wood, iron, metals, fuel or ores','Brother Deck’s old shipyard buys every nail at first sound of the hammer. The boys at the little yards are using pegs and a man died at his bench in the rain.'],
  ['herb medicine dye crystal paper pigment ink','Herbs, medicine, dye, pigment, ink, crystal or paper','The new test for a medicine is to hold it up behind a sheet of paper. If it leaves a mark on the light it belongs to the tower surgeons.']
]
const demandSets=demand.map(([tags])=>tags.split(' '))
function accepts(c,k,i){
  const item=c.items[k]
  return k!=='coin'&&item?.value&&!item.slot&&!c.wears(k)&&!item.tags.some(t=>['proof','title','pass','badge','key','currency'].includes(t))&&
    item.tags.some(t=>demandSets[i].includes(t))
}
const demandDay=(f,i,now=f.now)=>((Math.floor(now/24)+i)%3===1)
const weightOf=(c,k)=>c.item(k).tags.some(t=>['metal','wood','ore','fuel','cloth'].includes(t))?2:1
const parcelName=(c,x)=>c.item(x.item).name+' → '+wards[x.dest].name
const rate=(c,l,now=c.f.now)=>{
  const f=c.f
  return l.estimate+Number(demandDay(f,l.dest,now))*3+(l.rush>=now?2:0)+
    (ally(c,3)?2:grudge(c,3)?-1:0)+Number(f.trust[l.dest]>=3)+Number(seen(c,'exWagon')&&c.wears('exWagon'))*2
}
function plan(c,k,i){
  return {item:k,origin:here(c),dest:i,bulk:weightOf(c,k),lined:false,rush:c.f.now+13,estimate:value(c,k)+2+Number(i===5||i===3)}
}
const send=(c,l,remote=false)=>{
  const f=c.f,i=l.dest,n=remote?l.pay:rate(c,l)
  f.earned+=n;c.give('coin',n);f.delivered.push(i)
  if(f.delivered.length>60){
    // Older routes persist in the trade register even if their receipts go.
    f.delivered.shift()
  }
  f.scores['run'+i]=true
  award(c,'runner','Ran unentered freight across a border','wantedWrap')
  if(wards.every((_,j)=>f.scores['run'+j]))award(c,'circuit','Supplied all six contraband markets','wantedStamp')
  if(!remote){
    const heat=1+Number(f.heat[i]>=4)
    risk(f,i,heat)
    if(f.heat[i]>=6)issue(c,i,'Trading without a stamp',1,hub(c))
    c.xp('guile');influence(f,i,1)
    c.log('The seal comes off in one piece. '+n+' coin, +'+heat+' local heat. '+(f.heat[i]>=6?'Someone saw.':'A pair of hands takes the parcel through a hatch in the floor.'))
  }else note(c,'A return packet brings '+n+' coin from '+wards[i].name+' for '+c.item(l.item).name+'.')
}
const stocks=f=>Object.keys(f.houses)
const direct=(f,i)=>stocks(f).find(k=>ward(k)===i)
const bag=f=>f.loads.reduce((sum,p)=>sum+Number(p.lined),0)
const support=(c,i)=>i===0?ally(c,0)||c.done('heist:common'):i===1?c.done('silk:union')||c.done('silk:board'):
  i===2?c.done('gaol:descent')||c.done('bar:charter'):i===3?c.done('host:peace')||c.done('road:courier'):
  i===4?c.done('sail:pilot')||c.done('exchange:six'):c.done('spy:welcome')||c.done('spy:law2')
export function freightScene(c){
  const f=c.f,i=here(c)
  if(f.page==='trade'){
    const line=f.loads.map((x,j)=>(j===0?'First searched · ':'')+parcelName(c,x)+' · '+x.bulk+' bulk'+(x.lined?' lined':'')+' · '+rate(c,x)+' coin').join('\n')
    return 'A parcel must cross into its district. Pack safely at home, deliver anywhere in that district. Each hand sale adds heat. At 6 a witness files a writ. On a failed inspection the first parcel goes into bond.\n\n'+
      'Packed '+weight(f)+'/'+cargo(c)+' bulk · '+bag(f)+' lined · receipts '+f.earned+' coin. Fast delivery within 12 hours of packing pays two extra. Local demand rotates every day on the roll.'+(line?'\n'+line:'')
  }
  if(f.page==='pack'){
    const d=f.target
    return wards[d].name+' · '+demand[d][1]+'. '+demand[d][2]+'\n\nOffer one appraised, unequipped item at a time. Appraisal counts up to 24 coin. The parcel leaves your pack until unpacked, redeemed or sold. A lining removes one from inspection strength.'
  }
  if(f.page==='houses')return 'Keep one refuge per district. A hidden door adds three cover on arrival. Store parcels here or, with a second refuge and a sworn rider, send them on ahead.\n\n'+
    (stocks(f).map(k=>place(c,k)+' · '+f.houses[k].cache.length+' stored'+(f.houses[k].desk?' · rider':'')).join('\n')||'No refuges yet.')+
    (f.remote.length?'\n\n'+f.remote.map(l=>parcelName(c,l)+' · '+(l.when-f.now)+'h, '+(l.hot?'interception expected':'quiet road')).join('\n'):'')
}
function trade(c,add){
  const f=c.f,i=here(c),act=offer(c,add,'Parcels')
  for(const [j,w] of wards.entries()){
    if(i===j)continue
    const held=Object.keys(c.state.bag).filter(k=>accepts(c,k,j)).length
    act('pack'+j,'Offer goods to '+w.name+(demandDay(f,j)?' · +3 coin':''),demand[j][1]+'. '+held+' kinds on hand.',()=>{
      f.target=j;open(f,'pack');c.log(demand[j][2])
    },{group:'At the receiving house',hours:0})
  }
  for(const [j,l] of f.loads.entries()){
    if(l.dest===i)act('hand'+j,'Deliver '+c.item(l.item).name+' · '+rate(c,l)+' coin','Check local heat. A sixth point brings a writ.',()=>{
      f.loads.splice(j,1);send(c,l)
    })
    else if(j)act('top'+j,'Put '+parcelName(c,l)+' on top','First taken in a search',()=>{
      f.loads.unshift(...f.loads.splice(j,1));c.log('The string is wound the same number of turns. The parcel underneath has changed.')
    },{hours:0})
  }
  if(f.loads.length){
    const l=f.loads[0]
    if(!l.lined)act('line','Line the top parcel','−1 inspection strength. Free with Craft + focus 3 or a wrapper equipped.',()=>{
      l.lined=true;c.xp('craft')
      c.log('A little mat of carded wool makes a shell in the shape of your back.')
    },{cost:work(c)>=3||c.wears('wantedWrap')?{}:{cloth:1}})
    act('open','Unpack '+parcelName(c,l),'Return your goods to the pack and cancel this delivery.',()=>{
      f.loads.shift();c.give(l.item)
      c.log('A pair of little horns where the cloth was tied up. You smooth them down and fold it away.')
    },{hours:0})
    act('declare','Pay the duty on the top parcel','Two coin. Replace the delivery with a crossing pass and return your goods.',()=>{
      f.loads.shift();f.cover++;c.give(l.item)
      c.log('It takes four people to collect two coins. The last to touch the money gives you an embossed ticket.')
    },{cost:{coin:2}})
  }
  if(f.impound.length){
    for(const [j,l] of f.impound.entries()){
      act('redeem'+j,'Redeem '+c.item(l.item).name,'At '+place(c,wards[l.court].seat)+'. Returns the item to your own pack.',()=>{
        f.impound.splice(j,1);c.give(l.item)
        c.log('Two pinholes through the wrapper where they hung it up to dry. Otherwise untouched.')
      },{cost:{coin:c.done('bar:law0')||study(c)>=4?1:3},disabled:hub(c)===wards[l.court].seat?'':'Wrong warehouse',group:'In bond'})
    }
  }
  tab(c,add,'houses','Refuges and carriers')
}
function pack(c,add){
  const f=c.f,i=f.target,act=offer(c,add,'On the scale')
  const held=Object.keys(c.state.bag).filter(k=>accepts(c,k,i))
  for(const k of pager(c,add,held)){
    const l=plan(c,k,i)
    act('wrap'+k,c.item(k).name+' · '+l.bulk+' bulk','Appraisal '+c.item(k).value+' · '+rate(c,l)+' coin on quick delivery at current prices.',()=>{
      f.loads.push(l)
      c.log('One '+c.item(k).name+' leaves your own bag for the freight. Sell at any public station in '+wards[i].name+'.')
    },{cost:{[k]:1},disabled:weight(f)+l.bulk>cargo(c)||f.loads.length>=5?'Maximum five parcels within your bulk limit':''})
  }
  tab(c,add,'trade','Other markets')
}
const houseScene=[
  'The house backs onto a dyer’s yard and all through the summer the sheets in the attic turn from one shade to another.',
  'The woman upstairs makes a solemn promise not to notice who’s snoring. There is a tournament of snoring in the lower town every spring.',
  'This was a room for taking messages from the judge to the jury at night. On the dado you can just read the old price list.',
  'The cattle come in first. You have to sleep very flat to keep the warmest spot in the place, under their throats.',
  'The floor is warped by the spring tides. In one corner an old anchor as bright as a nail. The children go to sleep with their heads on it.',
  'For a window you have the glass of a clock face. Every minute the light goes across the far wall a notch at a time.'
]
function houses(c,add){
  const f=c.f,i=here(c),k=hub(c),house=f.houses[k],existing=direct(f,i)
  const act=offer(c,add,'Safe addresses')
  if(!existing){
    const gifted=support(c,i)||f.trust[i]>=2||heart(c)>=4
    const establish=()=>{
      f.houses[k]={cache:[],desk:false}
      c.log(houseScene[i])
      award(c,'haven','Kept a door open for fugitives','wantedLatch')
    }
    act('key','Open a refuge in '+place(c,k),gifted?'An established friendship pays for the room.':'Wood, cloth and a little money. Heart + speech 4 or local friends waive the price.',establish,{cost:gifted?{}:{wood:1,cloth:1,coin:2},hours:3})
    act('lease','Work for your keep','Six hours for the same permanent room.',establish,{hours:6})
  }else if(!house)act('move','Move the door from '+place(c,existing),'Carry the staff and stores over.',()=>{
    f.houses[k]=f.houses[existing];delete f.houses[existing];c.log(houseScene[i])
  },{hours:3})
  if(house){
    if(!house.desk){
      act('rider','Swear in a carrier','Send sealed parcels to another refuge. Free with allied dockers or a passenger you protected.',()=>{
        house.desk=true;c.xp('heart');c.log('She reads the terms aloud to her son, who will be doing most of the running. He adds a clause about shoes.')
      },{cost:f.hosted.length||f.partners[i]?.mode==='club'||ally(c,0)?{}:{coin:4}})
    }
    if(f.loads.length){
      const l=f.loads[0],to=direct(f,l.dest)
      act('cache','Hide '+parcelName(c,l),'Keep off the road until you call for it.',()=>{
        house.cache.push(f.loads.shift());c.log('The hiding place has scarcely any dust in it. Somebody comes here to sweep.')
      },{hours:0,disabled:house.cache.length>=4?'Four parcels already here':''})
      if(to&&house.desk){
        const h=foot(c)>=2?4:6,hot=f.heat[l.dest]>=5||beat(l.dest,f.now+h).includes(to)&&!l.lined
        act('send','Dispatch '+parcelName(c,l),hot?'Road watched. It will be seized. Line the parcel or wait.':'Seal the sale for '+(rate(c,l,f.now+h)-2)+' coin in '+h+'h after the rider’s fee. No local heat.',()=>{
          f.loads.shift();f.remote.push({...l,when:f.now+h,hot,originDesk:k,pay:rate(c,l,f.now+h)-2})
          c.log('You turn away as the rider lifts the parcel. Until the knot is tied she can call it your goods.')
        },{disabled:f.remote.some(p=>ward(p.originDesk)===i)?'Rider on the road':'',hours:0})
      }
    }
    for(const [j,l] of house.cache.entries()){
      act('pickup'+j,'Recover '+parcelName(c,l),'Add to your freight',()=>{
        house.cache.splice(j,1);f.loads.push(l);c.log('You count the turns of the string and check the seal.')
      },{hours:0,disabled:f.loads.length>=5||weight(f)+l.bulk>cargo(c)?'No carrying room':''})
    }
    if(!c.done('wanted:guild')&&stocks(f).length>=3){
      act('charter','Bind the carriers by charter','Three staffed houses and three districts supplied. Earn the common saddle.',()=>{
        award(c,'guild','Joined three receiving houses by oath','wantedSaddle')
        c.log('They come together at dawn. Some of the team have run between two houses for thirty years and never seen the ground in daylight. They pay you in old hide, worked to a sheen by six generations of backsides.')
      },{disabled:stocks(f).filter(k=>f.houses[k].desk).length<3||wards.filter((_,j)=>f.scores['run'+j]).length<3?'Need riders in three districts and three different markets served':''})
    }
  }
  tab(c,add,'trade','Pack and deliver freight')
}
export function freight(c,add){
  if(c.f.page==='trade')trade(c,add)
  if(c.f.page==='pack')pack(c,add)
  if(c.f.page==='houses')houses(c,add)
}
export function arrive(c){
  const f=c.f
  if(!f.remote.length)return
  for(const l of f.remote.filter(p=>p.when<=f.now)){
    if(l.hot){
      if(f.impound.length>=6)note(c,'The warehouse auctions the oldest seizure, '+c.item(f.impound.shift().item).name+'.')
      f.impound.push({...l,court:l.dest})
      note(c,'Customs took '+c.item(l.item).name+' at '+place(c,wards[l.dest].seat)+'. Your rider got away.')
    }else send(c,l,true)
  }
  f.remote=f.remote.filter(p=>p.when>f.now)
}

