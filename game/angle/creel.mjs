// Whole catch travels in the shared inventory. The ID follows the river
// book's species key. Counts, rather than catch lengths, govern filleting.
import {bank,fish,lane,runs} from './river.mjs'
import {weather} from '../weather/climate.mjs'

export const whole=x=>'angWhole'+x.id
const cut=x=>Math.ceil(x.sz/45)
const oil=x=>x.swim===2||runs.includes(x.id)||x.i>=7
const goods=Object.fromEntries(Object.values(fish).map(x=>[whole(x),{
  name:x.name+' (whole)',desc:'From the Orr. '+x.text+' Take to the gutting board at any reach.',
  tags:'fish meat food bait catch '+(oil(x)?'oily ':'')+(x.i>6?'seafood':'freshwater'),
  value:x.diff+cut(x)
}]))
export const stockItems={
  ...goods,
  angKipper:{name:'A brace of kippers',tags:'food meat fish salt ration smoked',value:5,desc:'Eat cold for 6 health anywhere. With bread at the gutting board, heal 12 and chum the next cast.'},
  angBladder:{name:'Isinglass',tags:'glue resin extract material',value:4,desc:'Thin cloudy leaves made by simmering swim bladders. Takes the haze out of beer.'},
  angSkin:{name:'Brushed fish leather',tags:'leather hide waterproof material',value:5,desc:'Without the scales the rows of little pockets catch the light like damask.'},
  angRoe:{name:'Potted roe',tags:'food egg fish luxury bait',value:7,desc:'Waxed jar filled to the lip with pink grains.'},
  angNeedle:{name:'Fish spine bodkin',tags:'bone needle tool',slot:'tool',traits:{focus:2,craft:1},value:9,desc:'The first thing a sailmaker takes abroad. Fine enough to pick out a bird’s nest on the spool.'},
  angFry:{name:'Perch fry in a bucket',tags:'fish live fry bait animal',value:4,desc:'From a brush shelter on the Orr. Stock a pond or offer as live bait.'},
  angWader:{name:'Oilskin waders',tags:'garment leather waterproof',slot:'feet',traits:{rain:3,warmth:1},value:16,desc:'Keep the river out up to the waist. Wade the Orr without spending health.'},
  angBone:{name:'Comb of fish bones',tags:'bone material',value:1,desc:'Cleaned and tied with a blade of grass. The long bones will take a point.'},
  angApron:{name:'Net maker’s apron',tags:'cloth garment',slot:'body',traits:{craft:1,focus:1,haul:2},value:17,desc:'Long front pockets, a loop for the netting needle and a little trough for the twine.'}
}
export function sky(c,i=bank(c),h=c.hour){
  return weather(c,['high','high','pass','green','quay','woods','fen','coast','coast'][i],h)
}
function craft(c,add){
  for(const [id,name,cost,text] of [
    ['angWader','Sew waders',{angSkin:2,oil:1},'You leave them full of water all night. Dry floor in the morning.'],
    ['angNeedle','Polish a bodkin',{angBone:2},'You cut the eye with a needle, which you break in doing so.'],
    ['angApron','Stitch a net maker’s apron',{cloth:2,rope:1,angBladder:1},'The glue sets hard in the trough. You can wind with both hands now.']
  ])add('sew'+id,name,{cost,group:'Fish crafts',hours:c.rank('craft')>=4?1:2,hint:stockItems[id].desc},()=>{
    c.give(id);c.xp('craft',2);c.log(text)
  })
  if(c.has('angKipper'))add('tray','Serve kippers with bread',{cost:{angKipper:1,bread:1},group:'Fish crafts',hint:'Restore 12 health. Keep a strip of skin for bait.'},()=>{
    c.heal(12);c.f.broth=c.hour+13;c.log('Butter and smoke run down to your wrist. The heads make fine chum. +12% size on the next cast within 12h.')
  })
}
function price(c,x){
  const i=bank(c)
  return goods[whole(x)].value+Math.floor(Math.abs(x.i-i)/2)+Number(c.rank('guile')>=4)+Number(c.trait('speech')>=3)
}
const order=c=>(c.day+bank(c))%3
export function soupOrder(c){
  if(c.f.soup===c.day)return 'Ferry crew fed today.'
  return 'Ferry soup · '+lane[order(c)]+' fish and 1 herb. Whole sale price plus 4 coin and 2 bread.'+
    (c.time===23?' The order changes at midnight.':'')
}
// Soup can go straight from the net to the pot. A boarded fish was
// recorded at landing already. Only charge the whole item on that path.
export function soup(c,add,x,land,points=''){
  const f=c.f,pricePaid=price(c,x)+4
  const disabled=f.soup===c.day?'Served today':x.swim!==order(c)?'Today’s order needs a fish from the '+lane[order(c)]:''
  if(land&&disabled)return
  add('cooksoup','Make soup for the ferry',{hours:1,group:land?'Orr':'On the board',
    cost:land?{herb:1}:{[whole(x)]:1,herb:1},disabled,
    hint:pricePaid+' coin and 2 bread.'+(land?' Cooks this catch and spooks the shoal.':'')+points},()=>{
    if(land)land()
    else f.tab='board'
    f.soup=c.day;c.give('coin',pricePaid);c.give('bread',2);c.xp('heart')
    c.log('A thick smell of onions. The workers put down their poles and gather round you. You take home '+pricePaid+' coin and two loaves.')
  })
}
const list=c=>Object.values(fish).filter(x=>c.has(whole(x)))
export function offer(c,x){
  const id=whole(x)
  return x.name+' · '+c.count(id)+' in creel · '+price(c,x)+' coin or '+cut(x)+' fish'+(oil(x)?' · oily':'')
}
export function board(c,add){
  const f=c.f,i=bank(c),xs=list(c)
  if(f.tab==='board'){
    if(f.beds[i])add('scoop','Scoop a bucket of fry',{hint:'Once per day across the river. Stock the pond at Cross Sticks or the Hartwood Collection.',disabled:f.fryDay===c.day?'Leave the fry in peace until tomorrow.':''},()=>{
      f.fryDay=c.day;c.give('angFry');c.log('A few peppercorns with tails. They make for the shadow of your thumb on the surface of the water.')
    })
    const start=xs.length<=f.cutPage?0:f.cutPage
    for(const x of xs.slice(start,start+6))add('pick'+x.id,x.name,{hours:0,group:'Whole catch',hint:offer(c,x)},()=>{
      f.cutting=x.id;f.tab='cut';c.log('You lay the '+x.name+' down on the sloping board.')
    })
    if(xs.length>6)add('nextcatch','More fish',{group:'Whole catch',hours:0},()=>{
      f.cutPage=start+6>=xs.length?0:start+6;c.log('You lift out the next tray of ice.')
    })
    craft(c,add)
    return
  }
  const x=fish[f.cutting]
  if(!x||!c.has(whole(x)))return
  const pay=price(c,x)
  const use=(id,label,cost,payout,skill,text,disabled='')=>{
    add('cook'+id,label,{cost:{[whole(x)]:1,...cost},hours:id==='sell'?0:1,group:'On the board',hint:Object.entries(payout).map(([k,v])=>v+' '+c.item(k).name).join(', ')+'.',disabled},()=>{
      for(const [k,n] of Object.entries(payout))c.give(k,n)
      c.log(text);c.xp(skill)
      f.tab='board'
      if(id==='sell'){
        f.houses[i]=true
        if(Object.keys(f.houses).length===9&&c.mark('hawker','Sold a whole fish at every port')){
          c.give('angApron');c.log('All nine fishwives put a stitch in the pocket of your apron. The last one puts in a handful of nails for luck.')
        }
      }
    })
  }
  use('sell','Sell whole',{}, {coin:pay},'guile','A buyer lifts one gill, takes a long sniff and weighs out the coins.')
  use('fillet','Bone and fillet',{}, {fish:cut(x),angBone:1,...(x.sz>=50||c.rank('blade')>=5?{angSkin:1}:{})},'blade','You hold the knife still and pull the fish towards it. The clatter of bones on wood brings the cats.')
  use('smoke','Split for the smokehouse',{wood:1,salt:1},{angKipper:Math.ceil(cut(x)/2),angBone:1},'craft','You run the smoke under a low bank and up through a tent of wet reeds. A long walk away the washing smells of fish.')
  use('glue','Reduce the bladder',{}, {angBladder:1,...(oil(x)?{oil:1}:{})},'lore','Steam makes the little stove shake. When it stops you peel the pale film off the inside of the pot.')
  if(runs.includes(x.id)||x.diff>=4)use('roe','Pack roe',{salt:1},{angRoe:1,fish:1},'craft','You salt the eggs down with the flat of your hand, until you can see the little moons through the glass.')
  if(x.id==='needleback'||x.id==='tusk')use('point','Shape an eye in the spine',{}, {angNeedle:1,angBone:1},'craft','The enamel just behind the head is just the thickness of a finger nail.')
  soup(c,add,x)
}
