import {read,voice,fast} from './bench.mjs'
import {title,route,send,depart,summary,onDay,relay} from './roads.mjs'

// Delivery is both legs of one transaction. Prices include the outward ticket.
// Optional staples are ordinary goods only, never unique quest keys.
const sheets=[
  ['market','Nan Crow · necessaries',[
    ['Two loaves',4,{bread:2}],['Hand line',4,{rope:1}],['Plain linen',3,{cloth:1}],['A little oil',3,{oil:1}],
    ['Belt knife',5,{knife:1}],['Ink horn',4,{ink:1}],['Spares for the road',8,{oil:1,wood:1,rope:1}]
  ]],
  ['mine','The spoil yard',[
    ['Thirtyweight',6,{ore:2}],['One bar',6,{iron:1}],['A glass cutter’s stone',12,{gem:1}],['Black coal',6,{exCoal:2}],
    ['Green copper',7,{exCopper:2}],['Cross pick',15,{exPick:1}],['Field tools',11,{iron:1,knife:1}]
  ]],
  ['coast','The beach cooper',[
    ['Gutted fish',6,{fish:2}],['Salt whistles',4,{salt:2}],['Aboard at dawn',9,{rope:1,fish:1,salt:1}],
    ['Caulking',6,{exTar:1}],['Pulley set',15,{exTackle:1}],['Full barrel',7,{exCure:1}]
  ]],
  ['woods','The forest cottage',[
    ['Straight timber',6,{wood:3}],['Herb garden',4,{herb:2}],['Dry wood and ink',7,{wood:2,ink:1}],
    ['Crew share',5,{rope:2},'core:home'],['A pocket of ink',5,{ink:2},'core:post'],
    ['Ship oak',9,{exOak:2}],['Cooking twigs',3,{wood:1}]
  ]],
  ['ink','Orla’s catalogue',[
    ['Wrapping sheets',3,{msgSheet:3}],['Red wafers',4,{msgWafer:3}],['Weatherproof cover',5,{msgCanvas:1}],
    ['Carrier’s string',3,{msgThread:3}],['Pounce for accounts',3,{msgSand:3}],['Black pigment',4,{msgBlack:3}],
    ['Six-hand parcel',9,{ink:2,oil:2,rope:1},'letter:web']
  ]],
  ['vine','Kitchen door',[
    ['Late supper',5,{fish:1,bread:1}],['Dairy',5,{exMilk:2}],['Orchard',6,{exGrape:2}],['Apron to go',5,{feastLunch:1},'feast:first'],
    ['Tastes of summer',8,{feastFig:2,feastCurd:1,feastGrape:1},'feast:first'],['Guest’s basket',11,{bread:3,herb:2,salt:1}]
  ]],
  ['steppe','The herd road',[
    ['Travelling pot',6,{salt:1,herb:2}],['Winter line',7,{rope:1,cloth:1}],['Heavy fleece',7,{exWool:2}],['Ox hide',5,{exHide:1}],
    ['Tent felt',7,{exFelt:1}],['Wagon',32,{exWagon:1}],['Riding boots',12,{exBoot:1}]
  ]],
  ['free','The street warehouse',[
    ['Knife and twine',6,{knife:1,msgThread:1}],['Half a bolt',9,{cloth:3}],['Comb wax',9,{exWax:2}],
    ['Blue dye',5,{exBlue:1}],['Flax strick',6,{exFlax:3}],['Reel house',6,{silkLace:1},'silk:union'],
    ['Watch coat',20,{exCoat:1}]
  ]]
]

const eligible=(c,[,,goods,mark])=>(!mark||c.done(mark))&&Object.keys(goods).every(k=>k in c.items)
const offer=(c,i,j)=>{
  const [at,seller,lots]=sheets[i], [name,base,goods]=lots[j]
  const stock=c.state.flags.exchange?.towns?.[at]?.stock
  const plenty=stock&&Object.keys(goods).every(k=>stock[k]>=10)
  const rebate=Number(plenty||false)+Number(c.f.wires[at]>c.hour)+Number(c.rank('guile')>=5)+Number(c.f.copies[at]?.mode==='private')
  const charge=voice(c)>=4||relay(c,at)||c.done('letter:gold')?0:1
  return {at,seller,name,goods,price:Math.max(2,base+charge-rebate),base,rebate,charge}
}
const maxOrders=c=>2+Number(read(c)>=4)+Number(voice(c)>=6)+Number(c.done('letter:office'))
const orders=c=>c.f.mail.filter(b=>b.kind==='order'||b.kind==='goods').length
export function purchased(c,b,h) {
  b.kind='goods'
  depart(c,b,b.dst,b.returnTo,h,b.swift)
}
export function tradeScene(c) {
  const f=c.f
  if(f.page==='supplies'||f.page==='supplier')return 'Mail order · '+orders(c)+'/'+maxOrders(c)+' open orders. Return address '+title(c,f.home)+'.\n\nPay when ordering. The carrier takes your request to the supplier and brings the goods to your address. A relay at the shop, Heart + speech 4 or a gold travelling sheet saves the 1 coin fee. Guile 5, fresh road reports and a glut at the Twelve Yards each save 1 more. Minimum 2 coin.'
  if(f.page!=='order')return
  const {at,seller,name,goods,price,base,rebate,charge}=offer(c,f.seller,f.lot)
  const swift=fast(c),out=Math.max(1,route(c,c.at,at,c.hour,swift).hours),back=route(c,at,f.home,c.hour+out,swift).hours
  return seller+' · '+name+'\n\n'+summary(c,goods)+' · '+base+' coin + '+charge+' fee − '+rebate+' rebate = '+price+' coin. Collect at '+title(c,f.home)+'. Estimated round trip about '+(out+back)+'h.'+
    '\n\n'+Object.keys(goods).map(k=>c.item(k).desc).join('\n')
}
export function shop(c,add,show) {
  const f=c.f
  if(f.page==='supplies') {
    sheets.forEach(([at,titleText,goods],i)=>add('seller'+i,titleText,{group:'Mail order',hours:0,hint:title(c,at)+' · '+goods.filter(r=>eligible(c,r)).map(x=>x[0]).join(', ')},()=>{
      f.seller=i
      show('supplier','The prices are written over yesterday’s in heavy ink.')
    }))
  } else if(f.page==='supplier') {
    const [,seller,goods]=sheets[f.seller]
    goods.forEach((r,j)=>{
      if(!eligible(c,r))return
      const o=offer(c,f.seller,j)
      add('lot'+j,o.name+' · '+o.price+' coin',{group:seller,hours:0,hint:summary(c,o.goods)},()=>{
        f.lot=j
        show('order','A sample card shows what is included.')
      })
    })
    add('supplies','See other suppliers',{group:'Mail order',hours:0},()=>show('supplies','Eight catalogues on a ribbon.'))
  } else if(f.page==='order') {
    const o=offer(c,f.seller,f.lot),disabled=orders(c)>=maxOrders(c)?'Collect a parcel first':''
    const order=(cost,swift,id,label)=>add(id,label,{hours:0,group:'Order',cost,disabled},()=>{
      send(c,{kind:'order',name:o.name,goods:o.goods,returnTo:f.home},c.at,o.at,swift)
      show('book','The runner tears off a counterfoil. Your parcel of '+summary(c,o.goods)+' is addressed to '+title(c,f.home)+'.')
    })
    order({coin:o.price},fast(c),'buy',fast(c)?'Order with free express':'Order by ordinary post')
    if(!fast(c))order({coin:o.price,msgWafer:1},true,'rush','Order by express')
    if(o.base<=5)order({msgWaybill:1},true,'warrant','Use a warrant instead of coin')
    add('supplier','Back to the catalogue',{hours:0,group:'Mail order'},()=>show('supplier','You slip the sample card back.'))
  }
}
