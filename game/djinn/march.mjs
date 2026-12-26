import {weather} from '../weather/climate.mjs'
import {law,weave} from './words.mjs'
import {rim,land,roads,around,goods,names,hints,stories} from './roads.mjs'
import {flyAfterMarch} from './academy.mjs'
import {needMoon} from './moon.mjs'
const held=f=>f.cargo.length
const hold=f=>2+(f.clues.includes('debt')?1:0)+(f.seats.heart==='many'?2:0)
const cap={water:12,food:12,guard:6}
export function gain(f,what,n){f[what]=Math.min(cap[what],f[what]+n)}
export const stock=f=>'Food '+f.food+'/12 · water '+f.water+'/12 · guard '+f.guard+'/6 · toll seals '+f.seals
const title=(c,at)=>c.place(at).name
const circle=f=>rim[f.flee]
const next=f=>f.stuck||f.seats.feet==='hush'?circle(f):around(f.flee+1)
const cargo=f=>f.cargo.map(id=>goods[id][0]).join(', ')||'empty'
export function race(c){
  const f=c.f
  if(!f.awake)return 'The elephant beneath Qes has been lying here for nine hundred years. Wake her at the eye.'
  if(f.flee<0)return Object.entries(stories).filter(([k])=>!f.clues.includes(k)).map(([,v])=>v.goal).join('. ')+'.'
  if(f.rescue)return needMoon(f)
  if(f.walk===circle(f))return 'You are abreast of Little Moon. Ride out on the end of the trunk before marching again.'
  return 'Little Moon at '+title(c,circle(f))+(f.stuck?' · held for '+f.stuck+' more marches':'')+'. Next march → '+title(c,next(f))+'. '+(f.bell?'Bell at '+title(c,f.bell)+'. ':'')+'Catch up at the end of a march. Shortcuts, Silent feet or a roadside bell will help.'
}
function hunt(c){
  const f=c.f
  if(f.flee<0||f.rescue)return
  if(f.stuck)f.stuck--
  else if(f.seats.feet!=='hush')f.flee=(f.flee+1)%rim.length
  if(circle(f)===f.bell){
    f.stuck=f.seats.tusk==='true'?5:3;f.bell=''
    c.log('You hear the far-off ringing. Little Moon has stopped to listen, for '+f.stuck+' more marches.')
  }
  if(circle(f)===f.walk)c.log('Her mother lets out a call so low the windows bend inwards. There she is. Little Moon. Step out on the trunk.')
}
function price(c,to){
  const f=c.f,{feet,heart,tusk}=f.seats,{tower,net,tomb}=f.wishes
  const [fod,water,watch]=land[to]
  const w=weather(c,to),fort=f.forts.includes(to)
  const bad=w.storm&&heart!=='hush'
  const food=Math.max(0,fod+(w.frost?1:0)-(net==='island'?1:0)-(feet==='many'?2:0)-(heart==='light'?1:0)-(fort?1:0))
  const drink=Math.max(0,water+(w.heat?1:0)-(net==='spring'?1:0)-(heart==='deep'?2:0)-(w.wet?1:0)-(fort?1:0))
  let guard=Math.max(0,watch+(bad?1:0)-(tower==='rack'?1:0)-(tusk==='light'?2:0)-(fort?1:0))
  if(heart==='hush')guard=Math.floor(guard/2)
  if(tusk==='hush')guard=0
  const hours=Math.max(1,6+(bad?2:0)-(feet==='swift'?2:0)-(heart==='swift'?2:0)-(f.clues.includes('star')?1:0)-(tomb==='face'?1:0)-(fort?1:0))
  return {food,water:drink,guard,hours,weather:w.kind}
}
function legs(f){
  const i=rim.indexOf(f.walk)
  return [...new Set([...roads[f.walk],...(f.seats.feet==='light'?[around(i+2),around(i-2)]:f.seats.feet==='true'?f.forts:[])])].filter(o=>o!==f.walk)
}
const freightText=f=>held(f)+'/'+hold(f)+' · '+cargo(f)
const payment=f=>f.seats.heart==='true'?12:6
export function marchScene(c){
  const f=c.f
  if(!f.awake)return race(c)
  const at=f.walk, [, , ,offered,wanted]=land[at]
  let line=title(c,at)+' · '+weather(c,at).kind+(f.forts.includes(at)?' · stockade':'')+'. '+stock(f)+'.\n\n'
  if(f.menu==='rig')return line+Object.entries(names).map(([key,n])=>n+' · '+law(f.seats[key])+' — '+(hints[key][f.seats[key]]||'choose a word')).join('\n')
  if(f.menu==='trade')return line+'Selling '+goods[offered][0]+', buying '+goods[wanted][0]+'. Freight '+freightText(f)+'. Each basket delivered pays a toll seal and '+payment(f)+' coin. Two seals found a stockade. Each stockade reduces all march costs to that stop by one and gives free supplies on site.'
  if(f.menu==='map')return line+'Little Moon’s path, in order, then back to Ibis Gate. You can walk it in either direction or take a shortcut. Only marches advance the runaway.\n\n'+rim.map(o=>title(c,o)+' buys '+goods[land[o][4]][0]+(f.walk===o?' (you)':'')+(f.flee>=0&&!f.rescue&&circle(f)===o?' (calf)':'')).join(' → ')
  return line+race(c)+'\n\n'+Object.keys(names).map(key=>names[key]+' '+law(f.seats[key])).join(' · ')+'. Freight '+freightText(f)+'.'
}
function trade(c,add){
  const f=c.f,at=f.walk,[,,,sells,buys]=land[at],{tomb}=f.wishes
  const nm=goods[sells][0],out=goods[buys][0],unit=goods[buys][1]
  const n=Math.min(hold(f)-held(f),f.seats.tusk==='many'||tomb==='child'?2:1)
  add('load','Load '+Math.max(n,1)+' of '+nm,{cost:{coin:2},disabled:n<1?'Hold full. Deliver freight or discharge a basket.':'',hint:'Sell at '+rim.filter(v=>land[v][4]===sells).map(o=>title(c,o)).join(', ')+'.'},()=>{
    for(let i=0;i<n;i++)f.cargo.push(sells)
    c.log('Up goes the rope in an arc, up go the baskets. The heaviest ride between the shoulder blades.')
  })
  const pay=payment(f)
  if(f.cargo.includes(buys))add('sell','Sell one basket of '+out,{hint:'Earn '+pay+' coin, a toll seal and '+c.item(unit).name.toLowerCase()+'.'},()=>{
    f.cargo.splice(f.cargo.indexOf(buys),1);f.seals++;f.sales++;c.give('coin',pay);c.give(unit);c.xp('guile',1)
    c.log('The buyer picks a sample from right at the bottom. They hand you a brass seal on a thong and '+pay+' coin, and return the sample.')
    c.mark('trade','Brought a cargo to market on elephant back')
  })
  if(!f.forts.includes(at))add('fort','Build a stockade at '+title(c,at),{hours:4,hint:'Spend two seals. Reduce all march costs here. A target for True feet.',disabled:f.seals<2?'Sell freight to earn two toll seals.':''},()=>{
    f.seals-=2;f.forts.push(at);c.log('The fence goes up in a great circle with room for one elephant. Someone puts the kettle on.')
    if(f.forts.length===3){c.mark('league','Founded the league of walking cities');c.give('djinnFlag');c.log('Three stockades. Among the kettle ropes a long silk flag unrolls, showing all your roads in gold.')}
  })
  for(const g of new Set(f.cargo))add('jettison'+g,'Discharge one basket of '+goods[g][0],{group:'Barter',hint:'Receive 2 food and 2 water instead of coin or a seal.'},()=>{
    gain(f,'food',2);gain(f,'water',2);f.cargo.splice(f.cargo.indexOf(g),1);c.log('You part with the freight. In return, two barrels go into the stores.')
  })
}
function provision(c,add){
  const f=c.f
  const fort=f.forts.includes(f.walk)
  add('replenish',fort?'Eat in the stockade':'Make a long camp',{hours:fort?1:8,hint:'Fill food, guard and water. The quarry moves only on a march.'},()=>{
    Object.assign(f,cap);c.log(fort?'Every kettle in the place has been singing for an hour.':'All afternoon people come home in little groups with armfuls of grass and wood. In the evening the first watch comes back with the last of the water.')
  })
  for(const [id,label,cost,which] of [
    ['feed','Cut up loaves for the elephant',{bread:1},'food'],
    ['fruit','Feed flying apricots',{djinnApricot:1},'food'],
    ['melt','Melt ice out of the air',{oil:1},'water'],
    ['staff','Arm the furniture',{knife:1},'guard']
  ]){
    if(f[which]===cap[which]||id==='fruit'&&!c.has('djinnApricot'))continue
    add(id,label,{cost,hours:0,hint:'Fill '+which+'.'},()=>{
      f[which]=cap[which];c.log(which==='guard'?'Table legs make very decent spearmen.':'Somewhere between your hand and her mouth a handful has become a wagonload.')
    })
  }
}
function steering(c,add){
  const f=c.f
  for(const to of legs(f)){
    const p=price(c,to)
    const trail=Object.entries(stories).find(([k,v])=>!f.clues.includes(k)&&v.at[to])
    const chase=!f.rescue&&f.flee>=0&&next(f)===to
    const missing=['food','water','guard'].filter(k=>f[k]<p[k])
    const buys=land[to][4]
    add('march'+to,'March to '+title(c,to)+(chase?' · meet the calf':trail?' · clue':''),{hours:p.hours,group:'Great strides',disabled:missing.length?'Camp or replenish '+missing.join(', ')+'.':'',hint:p.food+' food, '+p.water+' water, '+p.guard+' guard. '+p.weather+'. Buys '+goods[buys][0]+(f.cargo.includes(buys)?' (aboard).':'.')},()=>{
      f.walk=to;f.food-=p.food;f.water-=p.water;f.guard-=p.guard;f.marches++
      if(f.seats.feet==='deep')gain(f,'water',2)
      if(f.seats.tusk==='deep')gain(f,'food',2)
      if(f.seats.tusk==='swift')gain(f,'guard',2)
      if(f.wishes.tower==='parley')gain(f,'guard',1)
      if(f.wishes.tomb==='account')gain(f,'food',1)
      c.log(land[to][5]);flyAfterMarch(c);hunt(c)
    })
  }
}
export function march(c,add){
  const f=c.f,at=f.walk
  if(!f.awake){
    add('wake','Reach up and lift the eyelid',{hours:1,input:{label:'A travelling name for the elephant',initial:'Tamar',limit:26},hint:'Wake Qes. The city starts at Ibis Gate. Your lamp stays where you left it.'},name=>{
      f.awake=true;f.mount=name||'Tamar';Object.assign(f,cap)
      c.log('There is another sun under the lid. For a moment it looks directly at you. Then your city rolls to one side as the elephant gets her feet under her. The two great roads to the southeast lift into the air, trailing gardens, dogs and plaster. Tusks.\n\n“My calf,” says '+f.mount+'. “She was beside me when I went to sleep.”')
      c.mark('awake','Woke the elephant carrying Qes');c.give('djinnHowdah')
    })
    return
  }
  if(f.menu){
    add('back','Back to the road',{hours:0},()=>{f.menu='';c.log('The wind has changed. You can smell the orchards on the back of her head.')})
    if(f.menu==='rig'){
      for(const [k,label] of Object.entries(names))add('rig'+k,label+' · '+law(f.seats[k]),{hours:0,hint:'Lend or recall a word.'},()=>{f.menu=k;c.log('Each word has its own weight. Set one down and it slips away from its previous owner.')})
    }
    if(Object.hasOwn(names,f.menu))weave(c,add,f.menu,hints[f.menu])
    if(f.menu==='trade')trade(c,add)
    if(f.menu==='camp')provision(c,add)
    return
  }
  for(const [key,v] of Object.entries(stories)){
    if(!v.at[at]||f.clues.includes(key))continue
    const [label,text]=v.at[at]
    add('clue'+key,label,{group:'Little Moon',hint:v.boon},()=>{
      f.clues.push(key);c.log(text+' '+v.boon);c.xp('lore',2)
      if(f.clues.length===3){
        f.flee=(rim.indexOf(at)+3)%rim.length
        c.mark('trail','Found the runaway moon calf')
        c.log('The whole city is pointing. There at '+title(c,circle(f))+', dragging the bright remains of her ankle chain behind her. Keep pace or take a shortcut. Her keeper is not far away.')
      }
    })
  }
  if(f.flee>=0&&!f.rescue){
    if(at===circle(f)){
      add('meet','Run along the trunk to Little Moon',{group:'Little Moon',hint:'Bring the calf in. Gain her broken chain.'},()=>{
        f.rescue=true;f.bell='';c.give('djinnLink')
        c.log('You run through the golden hairs and drop onto a smaller head. When you look round, the city has put out all its washing as flags. The calf puts the end of her trunk in your pocket. You can walk from one elephant to the other now.\n\nIn the black of the great eye there is a new reflection. Someone has followed her down from the moon.')
        c.mark('calf','Brought Little Moon alongside')
      })
    }else if(f.bell!==at)add('bell','Hang a bell here',{group:'Little Moon',hours:f.wishes.tower?1:3,hint:'When she gets here she will stop for three marches, five with True tusks. Replaces any earlier bell.'},()=>{
      f.bell=at;c.log('You roll one of the cracked city bells down the hill into a dip in the road. A small brass cloud rises to the rim and settles there.')
    })
  }
  steering(c,add)
  for(const [id,label,hint] of [
    ['rig','Lend words to '+f.mount,'Change the journey, trade or the chase.'],
    ['camp','Make camp or use stores','Fill food, water and guard for free or exchange supplies.'],
    ['trade','Freight and stockades','Buy '+goods[land[at][3]][0]+', sell '+goods[land[at][4]][0]+'.'],
    ['map','Unroll the moon chart','See all destinations and buyers in order.']
  ])add(id,label,{hours:0,group:'Howdah',hint},()=>{f.menu=id;c.log(hint)})
}
