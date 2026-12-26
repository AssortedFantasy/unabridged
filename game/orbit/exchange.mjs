import {weather,season} from '../weather/climate.mjs'
import {choices,materials} from '../void/stock.mjs'
import {begin,o,cost,earned,accounts,friends,fund,known,leave,March,Knife,opt,place} from './common.mjs'

export const lanes=[
  // Port, outbound, inbound, minimum outward journey, season of high prices.
  ['Cinder','voidRim','Scarves','cloth wool silk textile',['cloth'],'voidGlass',18,'winter'],
  ['Lilt','voidChoir','Barrel staves','wood bark hardwood stick',['wood'],'orbitRain',25,'spring'],
  ['Quince','voidPith','Salt','salt mineral chalk',['salt','ore'],'voidSpore',42,'autumn'],
  ['Loom','voidSpoke','Meal','food grain fruit',['bread','fish'],'voidPearl',54,'summer']
]
const manifests=[
  'RECEIVED 1 scarf. Kindly transmit our thanks to the maker. We have tied it between two peaks to give a little cover to those crossing at noon.',
  'YOUR GOODS arrived upside down though undamaged. Your representative insists they are to be bent and used to restrain water. We are prepared to refrain from mentioning this to the water in question.',
  'TEARS, artificial. Coarse grade, fit for use. Applied one pinch at the going away of the young ones. They were gratified. Returning, under separate cover, the first step of the eldest.',
  'MOTHER STILL OUT AT WORK. PLEASE KEEP IT WARM. The rest of the letter is a drawing of a little black kettle on a string, hanging down from a star.'
]
const answers=[
  'School has broken up. Along the approach to the station, hundreds of grey children lie singing in the dust. Your load will be in pieces by the end of the afternoon. Each child gets a strip for a sash.',
  'On the net a little moon is signalling a request for the shavings. She is building a boat for her ocean.',
  'Above the landing a shepherd is crouched in the wet grass hand-feeding a lost foot with grains of salt. You make a small pile beside him and leave him to it.',
  'A girl with a crooked front tooth brings a book and stamps the bill. FREE CARRIAGE FOR THE WORKERS. She tears off the yellow strip at the bottom for you to keep.'
]
const market=c=>c.f
const hub=c=>lanes.findIndex(([,p])=>c.at===p)
const special=(c,i)=>[March(c).cinder==='school',March(c).lilt==='solo',March(c).quince==='tend',March(c).loom==='union'][i]
const cap=c=>2+Number(earned(c,'craft','haul')>=4)+Number(!!Knife(c).flag)+Number(c.done('sail:charted'))
const customers=f=>f.sales.filter(n=>n>0).length
const last=(f,i)=>f.lastSale[i]
function quote(c,i){
  const f=c.f,sea=season(c),w=weather(c,'sky')
  const [,,,,,,hours,hi]=lanes[i]
  const storm=w.storm?16:w.wet?6:0
  const cover=Math.min(16,4*(c.trait('sail')+c.trait('rain'))+c.rank('wild'))
  const protection=Knife(c).line?.length||0
  const tariff=Math.max(0,3-Math.floor(earned(c,'guile','speech')/2)-protection-Number(c.done('orbit:charter')))
  const paid=sea===hi?4:2
  const price=paid+(special(c,i)?2:0)+(c.hour-last(f,i)>=48?3:0)
  const transit=Math.max(8,hours-2*protection+Math.max(0,storm-cover))
  return {transit,tariff,price,storm}
}
const title=(c,i)=>lanes[i][0]+' · '+lanes[i][2]+' for '+c.item(lanes[i][5]).name
const ledger=c=>lanes.map(([name,,, ,,, ,season],i)=>{
  const q=quote(c,i)
  const cool=48+last(c.f,i)-c.hour
  return name+' · '+q.price+' coin direct · '+q.tariff+' carriage · '+q.transit+'h · high in '+season+' · '+(cool>0?'premium in '+cool+'h':'premium included')
}).join('\n')
export const tracking=c=>c.f.parcels.map(({i,eta,direct,goods})=>{
  const [name,port]=lanes[i]
  if(direct)return 'Deliver '+c.item(goods).name+' at '+c.place(port).name+'.'
  return name+' post · '+(eta<=c.hour?'ready at the Cloth Market.':eta-c.hour+'h to the Cloth Market.')
}).join(' ')
const rates=c=>accounts(c.f)+'\n'+c.f.parcels.length+'/'+cap(c)+' lots in transit · '+customers(c.f)+'/4 buyers supplied. Sky weather · '+weather(c,'sky').kind+'.'
function sales(c,i,payout,personal){
  const f=c.f,id=lanes[i][5]
  c.give(id)
  if(payout)c.give('coin',payout)
  fund(f,personal?3:1)
  f.sales[i]++
  if(personal){f.lastSale[i]=c.hour;f.direct[i]=true}
  c.log((personal&&special(c,i)?answers[i]:manifests[i])+'\n\nReceived '+c.item(id).name+', '+payout+' coin and '+(personal?3:1)+' in the common purse.')
  if(f.sales[i]===1)c.xp('guile',2)
  if(customers(f)===4)c.mark('routes','Brought every port of March into the Cloth Market')
  if(f.direct.every(Boolean)&&!c.done('orbit:supercargo')){
    c.give('orbitSling')
    c.mark('supercargo','Went as supercargo to all four islands of March')
    c.log('The carriers have made you a present. A sling with a shoulder at either end. It will carry anything, provided you can persuade someone at the destination to lift first.')
  }
}
function commission(c,add){
  const f=c.f,i=f.order,[name,,cargo,tags,base]=lanes[i],{transit,tariff,price}=quote(c,i)
  const opts=materials(c,tags,base).filter(k=>!['voidSpore','voidGlass','voidPearl','orbitRain'].includes(k))
  for(const direct of [true,false]) {
    const hint=direct?'Personally deliver at '+name+'. Receive import plus local price and 3 for the purse.':'Pay '+tariff+' coin now. Collect here after '+transit+'h for an import, '+Math.floor(price/2)+' coin and 1 for the purse.'
    choices(c,add,{id:direct?'carry':'ship',label:direct?'Take aboard':'Send by post',options:opts,group:direct?'Deliver yourself':'Post to March',cost:direct?{}:{coin:tariff},hint,disabled:f.parcels.length>=cap(c)?'Finish another delivery':'',effect:(id,item)=>{
      f.parcels.push({i,direct,eta:c.hour+transit,coin:Math.floor(price/2),goods:id})
      // Post locks its rate at dispatch. Collection order cannot extend
      // demand or claim the same premium twice. Carried lots are unpriced.
      if(!direct)f.lastSale[i]=c.hour
      f.order=-1
      c.log(direct?'You chalk '+name+' on the top of the bale. Leave it at the landing there.':'A clerk weighs the '+item.toLowerCase()+' and slips a blank sheet between the folds. By the time it comes back it will be full of news.')
    }})
  }
  opt(c,add,'undoOrder','Back to the rate sheet',()=>{f.order=-1;c.log('The broker smooths the sheet with a flatiron.')})
}
function office(c,add){
  const f=c.f
  leave(c,add,'market','Leave the exchange','You step over a small river of letters pouring through the door.')
  if(f.order>=0)return commission(c,add)
  for(const [i,lane] of lanes.entries()){
    if(!c.items[lane[5]])continue
    opt(c,add,'order'+i,title(c,i),()=>{
      f.order=i;c.log('The broker accepts '+lane[3].split(' ').join(', ')+'.')
    },{group:'Rate sheet',hint:'Bring '+lane[3].split(' ').join(', ')+'.'})
  }
  f.parcels.forEach(({i,eta,direct,coin,goods},j)=>{
    if(!direct){
      add('collect'+j,'Collect '+lanes[i][0]+' lot '+(j+1),{group:'Parcels',hours:0,disabled:eta>c.hour?(eta-c.hour)+'h left in transit':'',hint:coin+' coin, one import and one for the common purse.'},()=>{
        f.parcels.splice(j,1);sales(c,i,coin,false)
      })
    } else add('cancel'+j,'Unpack '+lanes[i][0]+' lot '+(j+1),{group:'Parcels',hint:'Cancel your personal delivery. Recover the goods.'},()=>{
      c.give(goods);f.parcels.splice(j,1)
      c.log('You cut the string. The goods have come to no harm.')
    })
  })
  const pending=f.parcels.filter(p=>!p.direct&&p.eta>c.hour)
  if(pending.length){
    const hours=Math.min(...pending.map(x=>x.eta))-c.hour
    add('waitPost','Wait for the next parcel',{scheduled:true,hours,group:'Parcels'},()=>{
      c.log('You watch a patient horse file its front teeth against the edge of a signboard. The bells ring out for the arrival of the post.')
    })
  }
  if(customers(f)>=2&&!f.manifest)add('manifest','Ask about the fifth address',{},()=>{
    f.manifest=true
    c.log('On the back of the rate sheet, faint as a watermark. A place called Oar. The broker looks down at the page with a little sigh.\n\n“Everything we sent there came back. We paid the carriage both ways. We stopped sending. Here’s the last letter.”\n\nWE ARE DEAF FROM THE GUNS. WHEN YOU COME DO NOT CALL. COME UP TO THE WINDOW AND PUT YOUR HAND AGAINST THE GLASS.\n\nAt the barge you can ask for a passage to the batteries.')
  })
}
export const post=[begin,o('out go:market buy:cloth buy:wood exchange order0 shipcloth order1 shipwood waitPost collect0 waitPost collect0 manifest')]
export default {
  init:()=>({sales:[0,0,0,0],direct:[false,false,false,false],parcels:[],order:-1,lastSale:[-48,-48,-48,-48]}),
  items:{orbitSling:{name:'Double-ended sling',desc:'Both ends of the journey take the strain. A tool of the March trade.',tags:'cloth tool',slot:'back',traits:{haul:4,sail:2,craft:1}}},
  places:{orbitExchange:place('The outland exchange','Two carefully ruled columns take up the whole shop window. This side, wool. That side, years. There is a third column in a hand so small and crabbed it takes you a while to read the heading. DEAD LETTERS.')},
  scene(c){
    const f=c.f
    if(c.at==='orbitExchange')return rates(c)+'\n\n'+(f.order>=0?title(c,f.order)+' · bring '+lanes[f.order][3].split(' ').join(', ')+'.':ledger(c))+'\n\nCarriage falls with Guile, Speech and escorts. Bad sky weather slows the post. A buyer adds 3 to the quote after 48h without a dispatch or hand delivery.'
    if(c.at==='market'&&f.parcels.some(p=>!p.direct&&p.eta<=c.hour))return 'There is a parcel for you at the outland exchange.'
  },
  actions(c,add){
    const f=c.f
    if(!f.landed)return
    if(c.at==='market')opt(c,add,'exchange','Trade with March',()=>{
      f.order=-1;c.move('orbitExchange')
      c.log('The broker squints at you through a lens chipped away to half a circle. “What are you sending?”')
    })
    if(c.at==='orbitExchange')office(c,add)
    const i=hub(c)
    if(i<0)return
    const j=f.parcels.findIndex(p=>p.i===i&&p.direct)
    if(j>=0)add('deliver'+i,'Deliver '+lanes[i][2].toLowerCase()+' from home',{hint:'Receive '+quote(c,i).price+' coins, an import and 3 for the purse.'},()=>{
      f.parcels.splice(j,1);sales(c,i,quote(c,i).price,true)
    })
  },
  tests:[
    {name:'One premium for two lots of bread',steps:[begin,o('out go:market exchange order3 shipbread order3 shipbread waitPost waitPost collect1')],check:c=>c.f.lastSale[3]<=c.hour-48&&c.f.parcels[0].coin===2&&c.count('coin')===7},
    {name:'the dead letters',steps:post,check:c=>c.has('voidGlass')&&c.has('orbitRain')&&c.f.manifest},
    {name:'return passage',steps:[begin,o('out go:market buy:wood exchange order1 carrywood out go:green go:woods go:fell go:sky go:voidArch void:cross void:board void:plotLilt void:fly void:land deliver1')],check:c=>c.has('orbitRain')&&c.f.direct[1]}
  ]
}
