import {breeds,traits,draft,room,active,rank,page,go,ready,items,tagged} from './base.mjs'
import {adopt,terms} from './stock.mjs'
import {weather} from '../weather/climate.mjs'
import {watchMenu} from './wild.mjs'

const fairs=[
  ['green','kitchen','The Cross parish cook is taking shares in a winter kitchen. She tastes your salt from the tip of a very small spoon.'],
  ['quay','harness','Bargemen take the hides home wet. They like to do the stretching while the wind is up.'],
  ['rim','dairy','A Rimhaven whaler’s clerk is buying the whole winter’s butter in one sitting. He isn’t getting up till it’s done.'],
  ['jade','coat','The feather men want something warm to pack round their little green birds in transit.'],
  ['steppe','harness','The judges look over the seams from a great height. They seem to prefer an extra row of double stitching.'],
  ['high','kitchen','Left of the ice steps, a family sells stew. The queue goes round the mountain, nearly to the back door.'],
  ['frost','coat','The workmen in their long aprons are bidding for anything that will keep their feet warm.'],
  ['court','dairy','An old rule at court. All the cheese served at the king’s table must come in from the four corners of the realm.']
]
const goods={
  dairy:'Milk Cream Whey Wheel Blue Butter Curds Honey Egg',
  coat:'Fleece Hair Pelt Kemp Goose Cap Wrap Cloak Boot Mitten',
  kitchen:'Meat Liver Bone Kipper Bacon Sausage Broth Tallow Perch Mush',
  harness:'Horn Raw Hide HideRoll Glue Bag Saddle Draft Lash String Comb Quill Scope Kid Nest Brush Stick Pipes'
}
export const routes=[
  ['The chalk cart','mine','green',3,11,8,'chalk','The school hasn’t got two inches of chalk left. A hundredweight for the new schoolhouse.',
    'The children have been writing with the ends of burnt sticks. They come out to draw all over the cart, little swooping white birds.'],
  ['Milk for the wards','market','free',2,8,11,'milk','A fever house in Lorn. They can pay on delivery if the milk comes sweet.',
    'The sisters stir a little into the porridge. At the foot of the stairs a girl asks you to put an extra cup aside for the orderly.'],
  ['Warm wool','fell','frost',4,14,16,'blankets','Sledging crews bivouacked at the light. Blankets in rolls and bales. No open fires.',
    'You help unroll the first blanket and wrap it round a man who’s been holding a window open all night. A sleigh is about to come through.'],
  ['Singing glass','spire','still',3,15,18,'glass','A glass cage for the dead. Must keep the slats from rattling together.',
    'Two voices go into the cage and one comes out, drifting towards the unpacking shed. The carter takes off her cap. “Well, Dad.”'],
  ['A house on wheels','steppe','rim',5,18,24,'walls','A family whose house has proved too heavy for the road. Carry the kitchen and one wall to the sea.',
    'You set a wall down on the foreshore and for the first time in her life a woman of the plains looks at the sea through her own window.'],
  ['Full water skins','sun','jade',6,12,24,'water','Sweet water for a silted village. Load as much as the animal can carry.',
    'The first water goes into the cracked clay of the old well. The next into a dozen waiting mouths. Men hurry out to make new bricks.'],
  ['Bells on the road','red','court',6,20,27,'bells','The regent’s bells are brass and top heavy. She wants them in time for the vote.',
    'Nobody rings them. The vote takes place in absolute silence. But when word of the result comes out the entire square starts jumping up and down.'],
  ['Burial timber','under','glass',7,20,32,'timber','A whole grove needs burying on the other side of the mountains. Their owners will be standing in line.',
    'The holes are all ready. Through each they slip a length of wood, the size of a coffin lid, and stand back to wait for the new growth.']
]
const titles={kitchen:'Food',harness:'Leather and tools',coat:'Coats and fibre',dairy:'Milk and eggs'}
const category=id=>Object.keys(goods).find(k=>goods[k].split(' ').includes(id.slice(5)))
const fair=c=>fairs[Math.floor((c.day-1)/2)%fairs.length]
const work={
  mine:['Pull the ore tram','ore',4,'You put her between the shafts and show her how the bell rope works. She rings it all the way down.'],
  woods:['Skid the windfalls','wood',5,'A trunk comes out of the thicket with half the brambles in the country trailing behind it.'],
  coast:['Drag the salt rake','salt',5,'The salt cakes round her feet like little white shoes. You wash them carefully in a rock pool.'],
  pass:['Press oil seed','oil',4,'It takes two circuits of the floor for the first drop to hit the pan.'],
  green:['Plough the long acre','bread',5,'A wake of small black birds behind the plough. Beck brings out a basket for you.'],
  quay:['Wind a barge in','rope',2,'An enormous weight follows you up the bank as docile as a lamb.'],
  market:['Turn the fulling stocks','cloth',3,'The rough weave comes up clean and thick as a felt blanket.'],
  fen:['Drag the mint sledge','herb',6,'All day the smell of mint on the water. Homeward bound you smell of it yourself.'],
  ruin:['Lift fallen masonry','iron',1,'You wind the capstan round and round until a cracked lid comes up into the light. Below it is another lid.'],
  brass:['Work a trip hammer','iron',2,'For once you’re working in time with the other animals on the floor. The smith never looks up.'],
  vine:['Walk the wine press','coin',9,'At dusk your hands are purple all the way to the elbow.'],
  still:['Pull the flower boat','gem',1,'Halfway across, a man in the water raises his oar to point to something at your feet. A stone with a piece of red light caught in it.']
}
const towns=new Set([...Object.values(breeds).map(x=>x.place),...fairs.map(row=>row[0]),...routes.flatMap(row=>row.slice(1,3)),...Object.keys(work)])
export function whereFair(c){
  const [at,k]=fair(c)
  return 'Fair · '+c.place(at).name+' · '+titles[k]+'. '+(48-c.hour%48)+'h left.'
}
const atHome=c=>c.at==='ranchYard'
function buyer(c,k){
  const f=c.f,[at,wants]=fair(c),id=category(k)
  const top=at===c.at&&id===wants
  const n=c.item(k).value||1
  const count=f.prices[c.at]?.day===c.day?f.prices[c.at].sold[id]||0:0
  const local=atHome(c)?0:id==='coat'&&weather(c).frost?3:id==='dairy'&&weather(c).heat?2:1
  return Math.max(1,n+local+(top?5:0)+Math.floor(rank(c,'guile','speech')/4)-count*2)
}
function sales(c,add){
  const f=c.f
  const xs=Object.keys(c.state.bag).filter(k=>Object.hasOwn(items,k)&&category(k)&&!c.wears(k))
  const n=f.salePage>=xs.length?0:f.salePage
  for(const k of xs.slice(n,n+7)){
    const unit=buyer(c,k)
    const sale=(lots,pay)=>{
      if(f.prices[c.at]?.day!==c.day)f.prices[c.at]={day:c.day,sold:{}}
      const sold=f.prices[c.at].sold,key=category(k)
      sold[key]=(sold[key]||0)+lots;c.give('coin',pay)
      const [at,wants,text]=fair(c)
      if(at===c.at&&key===wants){
        f.traded[at]=true;c.log(text+' '+pay+' coin.')
        if(Object.keys(f.traded).length===fairs.length&&c.mark('circuit','Sold to all eight travelling fairs')){
          c.give('gem',3);c.log('The last fairwoman counts back eight stops on a string. At every other knot there’s a hard blue chip. Three of them come off whole.')
        }
      }else c.log('You shake on '+pay+' coin. The buyer rubs a little chalk off the bottom figure on the door.')
    }
    add('trade'+k,c.item(k).name+' · '+unit+' coin',{cost:{[k]:1},hours:0,group:'Unworn wares',hint:titles[category(k)]+'. Each sale lowers the local offer for this group by two until tomorrow.'},()=>sale(1,unit))
    if(c.count(k)>=3&&!c.item(k).slot){
      const lots=Math.min(5+c.trait('haul'),c.count(k))
      let total=0
      for(let i=0;i<lots;i++)total+=Math.max(1,unit-i*2)
      add('bundle'+k,'Sell '+lots+' '+c.item(k).name+' · '+total+' coin',{cost:{[k]:lots},hours:0,group:'Cart lots',hint:'Paid at the same falling rate as selling one by one. Carry five plus Haul.'},()=>sale(lots,total))
    }
  }
  if(xs.length>7)add('nextsale','More wares',{group:'Unworn wares',hours:0},()=>{f.salePage=n+7>=xs.length?0:n+7;c.log('You untie the next bundle.')})
  add('prices','Read the fair circuit',{hours:0,hint:whereFair(c)},()=>{
    c.log(fairs.map(([id,k],i)=>(f.traded[id]?'✓ ':'')+c.place(id).name+' · '+titles[k]+' · days '+(i*2+1)+'–'+(i*2+2)).join('\n')+'\n\nEvery sixteen days. Farm buyers take stock products and gear. Fairs pay five extra for the named group. Cold raises coat prices, heat raises dairy. Guile and speech help everywhere.')
  })
}
const burden=(c,a)=>a&&draft(a)?traits(a)[0]+Math.floor(c.trait('haul')/2)+Number(c.state.bag.roadFan>0)+Number(c.done('road:merchant')):0
const workHint='Carts need Muscle 2 or more on a grazing animal. Birds, rabbits and pigs have smaller jobs.'
const smallJobs={
  rabbit:[
    [['mine','ruin'],'Run a line through the rubble','ore',2,'A loop of thread on the harness. Half a minute later the men on the far side whistle. You draw a cord through after the thread, then a rope thick as your wrist. The first basket up is yours.'],
    [['green','pass','woods'],'Find a patch of sweet clover','herb',2,'The children put their heads down at rabbit height. From here you can see half a dozen little roads through the grass, all leading to the same white flowers.']
  ],
  bird:[
    [['green','market','pass'],'Clear the mill yard of weevils','ranchOats',3,'When the last sack is lifted, the children in the mill have a penny on which side the beetles will run. Nobody has a penny on the bird standing still with her mouth open.'],
    [['fen','quay','coast'],'Hunt the tide line for water moths','ranchFly',2,'The bird wades in after the grubs. All you have to do is follow the splash and collect the empty cases before the next wave lifts them.']
  ],
  pig:[
    [['green','vine','woods','pass'],'Hunt for truffles','ranchMush',3,'A low grunt, the violent tearing of roots and a small black lump. You let her eat the first one. She has no intention of letting you see where the second one is.']
  ],
  sheep:[
    [['green','pass','vine'],'Graze the steep bank','ranchHay',4,'The scythemen watch her pick her way down the face of a bank they haven’t cut in six years. They let you take the sweepings of the lower field.']
  ]
}
const horse=c=>c.wears('ranchTally')&&active(c.f)
// Quote and settle the same rate. Weather and lateness apply at delivery.
const rate=(c,pay,rush=false)=>pay+(rush?6:0)+(c.has('ranchTicket')?3:0)
export function waybill(c,now=c.hour){
  const t=c.f.freight
  if(!t)return ''
  const [title,from,to]=routes[t.k]
  return title+' · '+(t.loaded?'Deliver to '+c.place(to).name+' in '+Math.max(0,t.end-now)+'h.':'Load at '+c.place(from).name+'.')+(t.loaded&&now>t.end?' Late pays half.':'')
}
function hauls(c,add){
  const f=c.f,a=horse(c),t=f.freight
  if(!t){
    for(const [k,[title,from,to,weight,hours,pay,goods,story]] of routes.entries()){
      add('book'+k,title+' · '+rate(c,pay)+' coin',{hours:0,group:'Waybills',hint:c.place(from).name+' → '+c.place(to).name+'. Capacity '+weight+', '+hours+'h from loading. '+story,disabled:!a?'Equip the stock farm halter first.':!ready(a)||a.preg?'Needs fit stock, not expecting.':!draft(a)?workHint:burden(c,a)<weight?'Capacity '+burden(c,a)+' of '+weight+' required.':''},()=>{
        f.freight={id:a.id,k,loaded:false}
        go(c,'',story+' '+waybill(c)+' Use Stock agents at the stop.')
      })
    }
    return
  }
  const [title,from,to,weight,hours,pay,goods,story,finish]=routes[t.k]
  const p=f.herd.find(x=>x.id===t.id)
  if(!t.loaded&&c.at===from){
    for(const fast of [false,true]){
      const time=fast?hours-3:hours
      const load=add(fast?'rush':'load',fast?'Take the express rate':'Load the cart',{hours:1,hint:time+' hours after loading. '+rate(c,pay,fast)+' coin before weather and late fees. Carry to '+c.place(to).name+'.',disabled:!a||a.id!==t.id?'Bring '+p.name+' on the halter.':!ready(a)?'Rest and feed your partner.':burden(c,a)<weight?'Capacity has fallen below '+weight+'.':fast&&traits(p)[3]+c.trait('speed')<5?'Need foot and speed totalling 5.':''},()=>{
        Object.assign(t,{loaded:true,end:c.hour+load.hours+time,rush:fast})
        c.log('You line the cart with clean straw and tie down the '+goods+'. '+waybill(c,c.hour+load.hours))
      })
    }
  }
  if(t.loaded&&c.at===to){
    const w=weather(c),hard=w.wet||w.heat||w.frost
    const careful=traits(p)[2]+Math.floor(rank(c,'heart','speech')/2)>=5||c.done('nomad:four')
    const base=rate(c,pay,t.rush)
    const late=c.hour>t.end
    for(const slow of [false,true]){
      const fee=Math.max(1,(late?Math.floor(base/2):base)+(hard&&careful?4:0)-(hard&&!careful&&!slow?5:0))
      add(slow?'porters':'unload',slow?'Bring up the porters':'Unlash the load',{hours:slow?3:1,hint:fee+' coin.'+(hard?' Bad weather. Nerve plus half Heart and speech 5 brings hazard pay. Porters avoid damage.':''),disabled:!a||a.id!==t.id?'Fit '+p.name+'’s halter.':''},()=>{
        c.give('coin',fee);p.shape=Math.max(1,p.shape-1);p.trust=Math.min(6,p.trust+1)
        f.lots[t.k]=true;f.freight=null;c.xp('heart',2)
        c.log(finish+' '+fee+' coin. '+p.name+' · condition '+p.shape+'/6 · trust '+p.trust+'/6.')
        if(Object.keys(f.lots).length===4&&c.mark('carrier','Carried four kinds of freight over the high roads')){c.give('ranchTicket');c.log('A customs man takes the fourth waybill and gives you back a stamped warrant. Three extra pennies on every booking.')}
        if(Object.keys(f.lots).length===8&&c.mark('road','All eight high road consignments')){
          c.give('ranchSaddle');c.give('gem',3);c.log('The creditors of the old stock yard have sent a delegation, carrying a new saddle full of hard little packets. At last the old debts are paid.')
        }
      })
    }
  }
  if(p.shape<4||p.ail)add('careteam','Rest '+p.name,{hours:2,cost:{bread:1},hint:'Restore condition and clear ailments on the road.'},()=>{
    p.shape=5;p.ail='';c.log('A dry corner under the awning. The bread goes in with a double handful of bran.')
  })
  add('retirebill','Hand on the waybill',{hours:0,hint:'Cancel without pay. '+waybill(c)},()=>{f.freight=null;c.log('You write down the stage you’ve reached and put your mark against it. Someone else can finish the job.')})
}
function team(c,add){
  const f=c.f,a=horse(c)
  if(!a||f.freight)return
  const cart=draft(a),tasks=smallJobs[breeds[a.breed].kind]||[]
  const local=tasks.find(([places])=>places.includes(c.at))
  const job=cart?work[c.at]:local?.slice(1)
  if(a.shape<5)add('feedteam','Feed the team',{cost:{[tagged(c,'feed grain','bread')]:1},hint:'Restore three condition.'},()=>{
    a.shape=Math.min(6,a.shape+3);c.log('A turn of the nosebag to bring the last of the oats within reach.')
  })
  if(!job)return
  const [title,k,n,line]=job
  const strong=cart?burden(c,a)>=6:a.trust>=4,good=traits(a)[2]>=4
  const qty=n+Number(strong&&n>1)
  add('team',title+' with '+a.name,{group:cart?'Draft work':'Stock work',hours:strong?1:2,hint:qty+' '+c.item(k).name+'. Costs one condition. '+(cart?'':'Trust 4 saves an hour and earns one more. ')+(good?'Steady animal works through storms.':''),disabled:a.shape<2||!ready(a)?'Rest first.':a.preg?'Awaiting young.':weather(c).storm&&!good?'Need nerve 4 in a storm.':f.work[c.at]===c.day?'Finished here today.':''},()=>{
    a.shape--;f.work[c.at]=c.day;c.give(k,qty);c.xp('wild',2);c.log(line+' You take '+qty+' '+c.item(k).name+'.')
  })
}
export function tradeScene(c){
  const f=c.f,a=horse(c)
  if(f.tab==='sales')return whereFair(c)+' Buyers take unworn farm goods. Local prices recover at midnight.'
  if(f.tab==='hauls')return waybill(c)||(a?draft(a)?a.name+' · capacity '+burden(c,a)+' from muscle, gear and trade.':workHint:'Assign an adult in the stock book and equip the halter to take a waybill.')
  if(f.tab==='agents')return [whereFair(c),waybill(c)].filter(Boolean).join(' ')
}
export function agents(c,add,field=false){
  const f=c.f
  if(!f.started)return
  if(field&&!towns.has(c.at))return
  if(!['agents','sales','hauls'].includes(f.tab)){
    page(c,add,'agents','Stock agents',waybill(c)||whereFair(c),'Cross Sticks')
    return
  }
  if(f.tab==='sales')sales(c,add)
  if(f.tab==='hauls')hauls(c,add)
  if(f.tab==='agents'){
    watchMenu(c,add)
    const special=f.freight
    if(special)hauls(c,add)
    else if(!f.round)page(c,add,'hauls','Take a waybill','Carry freight on the roads. Equip the halter first.')
    page(c,add,'sales','Sell farm goods',whereFair(c))
    team(c,add)
    for(const [k,b] of Object.entries(breeds)){
      if(b.place!==c.at||k==='mule')continue
      const save=Number(c.rank('heart')>=4)+Number(c.done('hunt:cradle'))+Number(fair(c)[0]===c.at)*2
      const paid=Math.max(1,b.price-save)
      add('local'+k,'Buy '+b.name,{group:'Local breed',cost:{coin:paid},hint:b.text+' Send to Cross Sticks. Muscle, yield, nerve, foot · '+b.stats.join('/')+'. '+terms,disabled:room(f)?'':'No stall free.'},()=>{
        adopt(c,k,{paid});f.tab='agents';c.log('You send '+chosenName(f)+' home with a boy who knows the gates.')
      })
    }
    if(field&&c.has('ranchTicket'))add('ride','Take the empty cart home',{hours:2,hint:'Travel to Cross Sticks.'},()=>{
      c.move('ranchYard');c.log('The carters find you a dry seat in the straw.')
    })
  }
  if(field)add('back','Leave stock agents',{hours:0},()=>go(c,'','A gavel falls behind you.'))
}
const chosenName=f=>f.herd.at(-1).name
