// An optional common-carrier service. The wagonway consumes EXCHANGE stock
// via exchange.after. Existing road choices and prices remain available.
const loads=[
  ['exWool','fleece','Greasy fleece'],
  ['exBrick','tiles','Fired brick'],
  ['rope','bowstrings','Rope'],
  ['salt','blue salt','Salt']
]
const posts=['roadFold','roadKilns','roadHair','roadPool']
const destinations=['roadKilns','roadHair','roadPool','roadFold']
const route=['The Red Kilns','Longhair','The Blue Pans','Penny Fold']
const trouble=[
  'The day a wheel came off at the pass, it tore through the tent where the little ones were eating. One of the drivers, a young woman called Dov, has the ruined wheel on a rope behind her cart. There are six different repair stamps on it. Nobody admits to setting the tyre.',
  'In the Red Kilns they knock the broken rim in two. There is scale packed into the joint. The man who made it says he was paid by the piece. He has made twenty a day for the last twelve years.',
  'In Longhair the mothers run a school above the road. Dov has come to ask who taught the wheelwrights to sign only with a number. The schoolmistress brings out a pad of old bills. The number is what each driver was docked for a repair.',
  'The last bill has a hoofprint in the corner. On the Blue Pans you find the mare whose mark it is. Every one of the rivets on her shoes has a little number. She offers her left hind foot for you to read.',
  'Dov has hung the tyre from the eaves over the Fold. It creaks in the wind while the drivers sit between the shafts of their carts. Someone brings tea for all the families.'
]
const handoffs=[
  ['Deliver a new tyre','exWheel','A new wheel will stand the road.','Dov loads it edgewise and ties a length of string round the ruined one as a measure.'],
  ['Obtain the shop rolls','exPaper','A roll of paper for a copy.','The foreman dips a finger in the soot and rubs. A whole summer’s wage records come off in reverse.'],
  ['Pay the school’s arrears','exFelt','A roll of tent felt buys the records.','The schoolmistress rolls the felt down the stairs. “I didn’t know,” she says. It is a long time before she says it again.'],
  ['Read the tiny figures','exClock','A chronometer has a good watch glass. Keep it.','A map of the road tax, in fractions too small to feel until someone drops a wheel. The largest fraction goes to whoever holds title to the Pass.']
]
export function warehouse(c,add,load,capacity,estimate){
  const f=c.f,t=c.at,stock=c.state.flags.exchange?.towns?.high
  if(!stock)return
  if(!f.depot){
    add('depot','Visit the carriers’ yard',{group:'Wagon yard',hours:0,hint:'Pack and break freight, run a through service or help Dov recover stolen wages.'},()=>{
      f.depot=true;c.log('The carriers hang tickets on a leather strap between two poles. The first ticket is black edged.')
    })
    return
  }
  const group='Common carriers'
  add('back','Return to the horse roads',{hours:0,group},()=>{
    f.depot=false;c.log('You pull the bells clear of the harness.')
  })
  const full=load(f)>=capacity(f)
  for(const [i,[key,label,bag]] of loads.entries()){
    if(f.cargo[i])add('break'+i,'Unpack '+label+' as '+bag,{group:'Break bulk',hint:'Turn one freight lot into one item.'},()=>{
      f.cargo[i]--; f.arrived[i]=Math.min(f.cargo[i],f.arrived[i]); c.give(key)
      c.log('Dov checks the weight before she cuts the seal. You bring away '+bag.toLowerCase()+'.')
    })
    if(c.has(key))add('pack'+i,'Load '+label+' from bag',{group:'Break bulk',cost:{[key]:1,coin:1},disabled:full?'No room':c.wears(key)&&c.count(key)<2?'Unequip it first':'',hint:'Load one domestic lot. Must travel before it counts as an import.'},()=>{
      f.cargo[i]++; c.log('The women who knit the seals take a penny. The new knot is the one for '+label+'.')
    })
  }
  if(c.has('exWagon')&&f.wheels<2)add('attach','Hitch the freight cart (+2 lots)',{group,cost:{exWagon:1},hint:'Permanently use the cart instead of buying one here.'},()=>{
    f.wheels++; c.log('A boy with a long iron pin connects the second cart to the first.')
  })
  const index=posts.indexOf(c.at)
  if(index<0)return
  if(f.bill){
    const b=f.bill
    if(t===destinations[b.i]){
      const rate=b.rate+(b.limit>=c.hour?6:0)
      add('discharge','Settle the freight bill · '+rate,{group,disabled:f.cargo[b.i]&&f.arrived[b.i]?'':'Need an imported lot of '+loads[b.i][1],hint:'Give one imported lot. Freight premium expires at the stated hour.'},()=>{
        f.cargo[b.i]--; f.arrived[b.i]--; f.bill=null; c.give('coin',rate); c.xp('heart')
        f.turns++; c.log('A small queue has formed by the time you get the covers off. Each customer has brought an empty sack and the exact money.')
        if(f.turns===3){c.mark('yard','Kept the common carriers on the road'); c.give('roadBell')}
      })
    }
    add('cancel','Cancel the freight bill',{group,hours:0,hint:'Lose the bond. Keep the freight.'},()=>{
      f.bill=null;c.log('The carrier tears your number off the bottom of the sheet.')
    })
  }else{
    const [key,label]=loads[index]
    const deficit=Math.max(0,7-(stock.stock[key]||0))
    const rate=9+deficit+Number(f.court==='drivers')*2
    add('bill','Supply '+label+' to '+route[index],{group,hours:0,cost:{coin:2},hint:'Bring an imported lot for '+rate+' coin, plus 6 within 16h. Terms fixed by Windward stock. No reservation of wagon space. '+estimate(c,destinations[index],c.hour+16)},()=>{
      f.bill={i:index,rate,limit:c.hour+16}
      c.log('Dov passes you a promise to pay '+rate+' coins for '+label+' delivered to '+route[index]+'.')
    })
  }
  if(!f.court&&f.hearing<4&&index===f.hearing){
    const [verb,key,hint,text]=handoffs[index]
    const rank=['craft','lore','heart','lore'][index],enough=c.rank(rank)>=3+Number(index===3)
    const alternate=enough||index===3&&c.has(key)||index===3&&c.trait('sight')>=2
    add('case',verb,{group:'Dov’s case',cost:alternate||index===3?{}:{[key]:1},disabled:index===3&&!alternate?'Need sight 2, lore 4 or a ship chronometer':'',hint:alternate?'Use your training or equipment.':'Bring supplies or use '+rank+' '+(index===3?'4':'3')+'. '+hint},()=>{
      f.hearing++; c.xp(rank,2);c.log(text)
    })
  }
  if(!f.court&&f.hearing===4&&index===0){
    add('union','Make the drivers owners',{group:'Dov’s case',hours:4,hint:'Permanent. Through bills gain 2 coin. Higher demand for wheels at Windward.'},()=>{
      f.court='drivers'; c.mark('union','Put the road in the hands of the drivers')
      c.log('No signatures this time. A great muddy line of bootprints marks the deed, from the driver who has run the road for forty years to the boy whose first day it is. Dov buys the old tyre for a penny. She is going to make a swing.')
    })
    add('fine','Collect the arrears in cash',{group:'Dov’s case',hours:4,hint:'Permanent. Take 36 coin and get permanent free oats on every crossing.'},()=>{
      f.court='arrears'; c.give('coin',36); c.mark('fine','Recovered the money owed to the carriers')
      c.log('The money takes a week to distribute. A driver takes a whole bag of it to the inn and gives it to his mother behind the counter. There is grain for every working cart on the road.')
    })
  }
}
export function billStatus(c,estimate){
  const b=c.f.bill
  if(!b)return ''
  const time=b.limit-c.hour
  return 'Bill for imported '+loads[b.i][1]+' at '+route[b.i]+' · '+b.rate+' coin. '+(time>=0?'+6 within '+time+'h.':'Premium expired.')+' '+estimate(c,destinations[b.i],time>=0?b.limit:null)
}
export function notes(c,estimate){
  const f=c.f,stock=c.state.flags.exchange?.towns?.high
  if(!f.depot||!stock)return ''
  return 'Windward stock · '+loads.map(([key,,label])=>label+' '+(stock.stock[key]||0)).join(', ')+'.'+
    (f.bill?'\n'+billStatus(c,estimate):'')+
    (!f.court?'\n\nNext hearing · '+c.place(posts[f.hearing%4]).name+'. '+trouble[f.hearing]:'')
}
