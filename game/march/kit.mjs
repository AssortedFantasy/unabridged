import {camp,ground,housed,heat,openCamp,local,supplies,ingredients,clamp,town,waterSource} from './fields.mjs'
import {food,raw,fmt,label,rations} from './stores.mjs'
import {capacity,room,meal,variety} from './life.mjs'

export function button(add,key,label,hint,fn,opts={}) {
  add(key,label,{hours:0,group:'Road pack',hint,...opts},fn)
}
export function nav(c,add,to,label,hint='',group,offset=0) {
  button(add,'view'+to+offset,label,hint,()=>{
    c.f.panel=to
    c.f.offset=offset
    c.log(to==='closed'?'You shoulder the pack.':'You turn to '+label.toLowerCase()+'.')
  },{group:group??'Road pack'})
}
export function page(c,add,ids,callback) {
  const start=Math.min(c.f.offset,Math.max(0,Math.floor((ids.length-1)/7)*7))
  if (start) nav(c,add,c.f.panel,'Previous page','','Browse',start-7)
  if (start+7<ids.length) nav(c,add,c.f.panel,'More choices · '+(start+8)+'–'+Math.min(ids.length,start+14)+' of '+ids.length,'','Browse',start+7)
  for (const id of ids.slice(start,start+7)) callback(id)
}

function water(c,add) {
  const f=c.f,b=f.body,p=camp(c),w=local(c)
  const source=waterSource(c)
  const volume=room(c)
  const refill=(key,title,n,clean,hours,explain,disabled='')=>{
    const amount=Math.min(n,volume)
    button(add,key,title+(amount?' · '+amount:''),explain,()=>{
      if (clean) b.cups+=amount
      else {
        b.dirty+=amount
        if (source==='bog') b.foul=true
      }
      if (key==='thaw') b.chill=clamp(b.chill+15)
      c.log(clean?'The stopper goes home with a satisfying squeak.':'You tie a twist of rush round each stopper. These will need treating.')
    },{hours,group:'Collect water',disabled:disabled||(!amount?'Both sides of the flask are full.':'')})
  }
  // The Long End debits the boat's reserve in giant.after.
  if(c.at==='giantDeep'&&c.state.flags.giant?.boat){
    const left=c.state.flags.giant.boat.water-c.hour
    refill('decant','Draw from the boat’s keg',99,true,0,'Fill the flasks. Costs one day of water on station.'+(left<120?' Leave four days for the crossing home.':''),left<=24?'Less than a full day to spare.':'')
  }
  if (['well','spring'].includes(source)) {
    refill('fill','Fill with clean water',99,true,0,'Fill every free measure.')
    if (b.water<100) button(add,'well','Drink at the spout','Restore water to 100.',()=>{
      b.water=100
      c.log('You take your time, your hands propped on the cool lip of the basin.')
    },{group:'Collect water'})
  } else if (source==='brine'||source==='snow') {
    refill('distil',source==='brine'?'Distil sea water':'Melt snow',source==='brine'?2:4,true,1,'Requires a black kettle and heat.',
      !c.has('marchPot')?'Need a black kettle.':!heat(c)?'Light a fire first.':'')
    if (source==='snow') refill('thaw','Thaw snow in your coat',1,true,1,'One measure. Costs 15 warmth in chill.','')
  } else if (source!=='none') {
    const clean=source==='seep'&&c.rank('lore')>=3
    refill('draw',clean?'Find a clean seam':'Draw from the '+source,source==='seep'?2:5,clean,source==='brook'?0:1,
      clean?'Lore 3. The seam lies under the gravel.':'Raw. Boil, filter or risk a bad gut.')
  }
  if (!housed(c)&&w.wet) refill('catch','Catch the weather',p?.roof?6:2,true,1,'A tent catches more than a tin cup.')
  if (b.dirty) {
    button(add,'boil','Boil all raw water','Move every raw measure to the clean side.',()=>{
      b.cups+=b.dirty;b.dirty=0;b.foul=false
      c.log('A white deposit hardens round the rim of the pot.')
    },{hours:1,disabled:heat(c)?'':'Needs a fire or an indoor hearth.'})
    if (c.has('marchFilter')) button(add,'filter','Strain up to four measures','Uses the ceramic filter.',()=>{
      const n=Math.min(4,b.dirty);b.dirty-=n;b.cups+=n
      if (!b.dirty) b.foul=false
      c.log('You tap the mud out against the heel of your boot.')
    })
    button(add,'dirty','Drink untreated water','+45 water. Bad gut is certain from bogs, otherwise 1 in 3. Gut costs extra water.',()=>{
      b.dirty--
      b.water=clamp(b.water+45)
      if (b.foul || !c.rand(3)) {
        b.gut=clamp(b.gut+36)
        c.log('It goes down cold. The cramping starts some way down the line.')
      } else c.log('An unpleasant taste, quickly forgotten.')
      if (!b.dirty) b.foul=false
    })
    button(add,'tip','Empty the raw side','Keep clean water.',()=>{
      b.dirty=0;b.foul=false
      c.log('You shake out the last black drop.')
    })
  }
  if (c.has('marchIce') && volume && heat(c)) button(add,'ice','Melt clean ice','One measure.',()=>{
    b.cups++
    c.log('The little block turns on its side with a click.')
  },{cost:{marchIce:1}})
  if (!housed(c) && !w.wet && source==='none') {
    const skilled=c.rank('wild')>=3||c.trait('dig')>=2
    button(add,'dew','Dig a dew pit','Collect a little clean water. Faster with Wild 3 or Dig 2. The pit stays.',()=>{
      const pit=openCamp(c)
      pit.dew=true
      pit.refill=c.hour+12
      b.cups+=Math.min(skilled?2:1,room(c))
      c.log('You sink a bowl in the cool gravel and pile stones over it.')
    },{hours:skilled?1:3,disabled:!volume?'No space.':p?.dew?'The pit is already here.':''})
  }
  if (p?.dew && c.hour>=p.refill && volume) button(add,'pit','Empty the dew pit','Collect up to two clean measures every twelve hours.',()=>{
    b.cups+=Math.min(2,room(c));p.refill=c.hour+12
    c.log('The night air has left you a drink.')
  })
}

export function drinkButton(c,add) {
  const b=c.f.body
  if (b.cups && b.water<100) button(add,'drink','Drink · '+b.cups+' left','Restore 58 water.',()=>{
    b.water=clamp(b.water+58);b.cups--
    c.log('The leather has given the water a taste like a new saddle.')
  })
}
function eat(c,add) {
  const b=c.f.body
  const ids=Object.keys(c.state.bag).filter(id=>!c.wears(id)&&food(c,id))
  page(c,add,ids,id=>{
    const d=food(c,id), risky=raw(c,id), cooked=risky&&heat(c)
    const [n,w,g,e]=d
    const hint=[g,fmt(n)+' food',w&&fmt(w)+' water',e&&fmt(e)+' energy',risky&&!cooked&&'Raw. +25 gut unless you cook by a fire.'].filter(Boolean).join(' · ')
    button(add,'eat'+id,(cooked?'Cook ':'Eat ')+c.item(id).name+' ×'+c.count(id),hint,()=>{
      meal(b,d)
      if (risky&&!cooked) b.gut=clamp(b.gut+25)
      c.log('You finish the '+c.item(id).name.toLowerCase()+(risky&&!cooked?' and wish you had waited for a fire.':'.')+' '+variety(b)+' kinds of food in your last four meals.')
    },{cost:{[id]:1},hours:cooked?1:0,group:'Food'})
  })
}

const cooked=[
  ['Cake','Trail cakes',[['grain'],['fruit|berry|honey|sugar']],2,'A flat stone under the pan keeps the bottom from catching.'],
  ['Paste','Fruit leather',[['fruit|berry',2]],2,'The fruit has boiled down to a dark shining sheet. You roll it up in its own leaf.'],
  ['Pouch','Green parcels',[['vegetable|seaweed',2]],2,'A little dark liquor runs out where the leaves clasp one another.'],
  ['Jerky','Dry strips',[['meat|fish'],['salt']],2,'The salt stings in a little cut on your thumb.'],
  ['Biscuit','Toast watch bread',[['bread']],1,'You keep it just shy of black. The tin snaps shut on it.'],
]
function cook(c,add) {
  const b=c.f.body, hot=heat(c)
  for (const [id,title,req,n,text] of cooked) {
    const cost=ingredients(c,rations,...req)
    const d=food(c,'march'+id)
    button(add,'make'+id,title+' ×'+n,'Automatic ration. '+d[0]+' food each · '+d[2]+'.',()=>{
      c.give('march'+id,n+(id!=='Biscuit'&&c.rank('craft')>=4?1:0))
      c.xp('craft')
      c.log(text)
    },{group:'Road food',...cost,hours:1,disabled:cost.disabled||(!hot?'Need a fire or an indoor hearth.':'')})
  }
  const recipes=[
    ['hash','Skillet hash',[['vegetable|root'],['meat|fish']], [86,15,'feast',14,25],'The hot fat spits on the coals. You eat out of the pan.'],
    ['stew','Kettle stew',[['grain'],['meat|fish|nut'],['vegetable|herb']], [100,46,'feast',28,52],'For the first time in a long while you undo the top button of your trousers.'],
    ['milk','Sweet porridge',[['grain'],['fruit|honey|milk']], [72,25,'feast',24,20],'You scrape the crust off the sides and give the rest of the pan a polish with your finger.'],
    ['broth','Clear broth',[['fungus|seaweed|herb'],['salt']], [26,52,'greens',8,28],'A little warmth reaches the ends of your fingers.'],
  ]
  for (const [id,title,req,d,text] of recipes) {
    const price=supplies(c,...req)
    button(add,id,title,'Eat now · +'+d[0]+' food, +'+d[1]+' water, +'+d[3]+' energy, −'+d[4]+' chill.'+(id==='hash'?'':' Uses a measure of water.'),()=>{
      if (id!=='hash') b.cups--
      meal(b,d)
      c.heal(3)
      c.xp('craft',2)
      c.log(text)
    },{group:'Hot meals',...price,hours:1,disabled:price.disabled||(!hot?'Need heat.':id==='hash'?'':!c.has('marchPot')?'Need the black kettle.':!b.cups?'Need drinking water.':'')})
  }
}
function care(c,add) {
  const b=c.f.body
  const blood=c.rank('lore')>=3||c.rank('heart')>=4
  const less=blood?60:35
  const aid=(id,title,text,hint,req,fn,hours=0)=>{
    const cost=supplies(c,...req)
    button(add,id,title,hint,()=>{
      fn()
      c.log(text)
    },{...cost,hours,group:'Road medicine'})
  }
  if (b.injury) {
    aid('dress','Bind the joint','A turn round the ankle, two across the instep.','−'+less+' strain.',[['marchCompress']],()=>{b.injury=clamp(b.injury-less);c.heal(3)})
    aid('rub','Rub in salve','The sharp scent follows you for miles.','−40 strain and −15 fever.',[['marchBalm']],()=>{b.injury=clamp(b.injury-40);b.fever=clamp(b.fever-15)})
    aid('splint','Splint with a stick','The limb feels lighter as soon as the last knot is tied.','−25 strain.',[['stick|wood'],['fiber|cloth']],()=>{b.injury=clamp(b.injury-25)},1)
  }
  if (b.gut) aid('clay','Take bitter leaves','The bitter juice makes your eyes water.','−'+less+' gut.',[['medicine|herb']],()=>{b.gut=clamp(b.gut-less)})
  const price=supplies(c,['tea|herb|medicine'])
  button(add,'tea','Brew a hot draught','One measure. −'+less+' fever, −20 gut, −26 chill, +35 water, +14 energy.',()=>{
    b.cups--
    b.water=clamp(b.water+35);b.energy=clamp(b.energy+14)
    b.fever=clamp(b.fever-less);b.chill=clamp(b.chill-26);b.gut=clamp(b.gut-20)
    c.log('The first mouthful is too hot. You have to sit still a moment before you take the second.')
  },{...price,hours:1,disabled:price.disabled||(!heat(c)?'Need heat.':!b.cups?'Need clean water.':'')})
  if (town(c) && (b.gut||b.injury||b.fever)) {
    const fee=Math.max(1,6-Math.floor(c.rank('heart')/2))
    button(add,'nurse','See a bonesetter','Clear all three conditions. Heart lowers the fee.',()=>{
      b.gut=0;b.injury=0;b.fever=0
      c.heal(6)
      c.log('She holds the clean pad against your skin until the fire goes out of it.')
    },{cost:{coin:fee},hours:2})
  }
  if (b.wet||b.chill) button(add,'dry','Dry out','At a hearth or in direct sun. Lose 60 wet and 45 chill.',()=>{
    b.wet=clamp(b.wet-60);b.chill=clamp(b.chill-45)
    c.log('You get your shirt back over your head just as someone comes round the corner.')
  },{hours:1,disabled:!heat(c)&&(local(c).kind!=='clear'||c.time<6||c.time>=19)?'Wait for sun or find heat.':''})
  button(add,'nap','Catch your breath','Regain 16 energy in two hours. Food and water still matter.',()=>{
    c.log('You set your stick down and let the world pass you by.')
  },{hours:2})
}
export function wrap(c,add) {
  const b=c.f.body
  if (b.chill<50 && b.wet<60) return
  const price=supplies(c,['cloth|wool|fur'])
  button(add,'wrap','Tear up a dry wrap','Use it now before the next tick of the clock. −50 chill, −60 wet.',()=>{
    b.chill=clamp(b.chill-50)
    b.wet=clamp(b.wet-60)
    c.log('You tear a strip long enough to go down inside your shirt and across your back. Your fingers have started to hurt again.')
  },{...price,group:'Outdoors'})
}
// Rank thresholds can be met by equipped tools, apprenticeship or material
// shortcuts. Basic equipment never requires a skill gate.
const recipes={
  sew:[
    ['Coat',0,['reed',2],['fiber']],['Fur',2,['fur|hide|wool',2],['cloth|fiber']],
    ['Veil',0,['cloth']],['Hood',1,['cloth'],['oil|wax']],
    ['Shoe',1,['hide|leather'],['fiber']],['Blanket',1,['wool|fur|cloth',2]],
    ['Bag',2,['wood'],['rope'],['leather|cloth']],['Sheet',2,['cloth|canvas',2],['wax|oil|resin']],
  ],
  metal:[
    ['Cleat',2,['iron|steel'],['rope|leather']],['Pot',0,['iron|metal']],
    ['Compass',3,['iron'],['crystal|gem|glass']],['Lamp',1,['oil'],['metal|glass']],
    ['Pin',0,['iron|metal']],['Filter',2,['ceramic|clay|stone'],['charcoal|coal']],
    ['Flask',1,['leather|clay|cloth'],['wax|oil|resin']],
  ],
  bush:[
    ['Clogs',0,['wood'],['fiber']],['Sling',0,['rope|fiber'],['leather|cloth']],
    ['Staff',0,['wood']],['Trap',0,['fiber'],['stick|wood']],
    ['Throw',1,['rope'],['stone|ore']],['Compress',0,['moss|herb'],['cloth|fiber']],
    ['Balm',0,['herb|medicine'],['oil|fat|wax']],['Board',0,['wood']],
  ],
}
// A plank can become a staff and an iron dog a kettle. Refitting that gear
// back into materials must not multiply the original stock or train forever.
const roadGear=new Set(Object.values(recipes).flat().map(([id])=>'march'+id))
function work(c,add,group) {
  for (const [id,skill,...req] of recipes[group]) {
    const price=ingredients(c,['march'+id],...req)
    const bench=group==='metal'
    const bonus=(town(c)||camp(c)?.post?1:0)+(c.done('rat:town')?1:0)
    const reused=Object.keys(price.cost).filter(k=>roadGear.has(k))
    const yieldCount=!reused.length&&['Board','Pin','Compress'].includes(id)?2:1
    const hint=reused.length?'Refit '+reused.map(k=>c.item(k).name).join(', ')+'. One item, no Craft experience. ':''
    button(add,'craft'+id,(reused.length?'Refit into ':'Make ')+label('march'+id)+(yieldCount>1?' ×2':''),hint+c.item('march'+id).desc,()=>{
      if(!reused.length)c.xp('craft',skill>=2?2:1)
      c.give('march'+id,yieldCount)
      c.log((reused.length?'You work around the old joints. Only enough left for one. ':'The last rough place comes off under the knife. ')+c.item('march'+id).desc)
    },{hours:skill>1?2:1,...price,group:'Make',
      disabled:price.disabled||(bench&&!heat(c)?'Need a fire or a hearth.':c.rank('craft')+bonus<skill?'Need Craft '+skill+' (towns and posts give +1).':'')})
  }
}
export function shop(c,add) {
  const price=Math.max(0,Math.floor((c.rank('heart')+c.trait('speech'))/3))
  for (const [id,n,fee] of [['Biscuit',3,4],['Jerky',2,5],['Paste',2,4],['Pouch',2,4],['Flask',1,7],['Filter',1,9],['Pot',1,6],['Blanket',1,7]]) {
    button(add,'buy'+id,label('march'+id)+(n>1?' ×'+n:''),c.item('march'+id).desc,()=>{
      c.give('march'+id,n)
      c.log('They pack it up for you in a sheet of yesterday’s news.')
    },{cost:{coin:Math.max(2,fee-price)},group:'Outfitter'})
  }
  if (c.has('marchPass')) {
    button(add,'commons','Draw on the warrant','One free meal and water every day.',()=>{
      c.f.free=c.day
      c.f.body.cups=Math.max(capacity(c)-c.f.body.dirty,c.f.body.cups)
      meal(c.f.body,[90,100,'feast',20,35])
      c.log('The cook reads the warrant from end to end. “Stay as long as you like. Let me bring you clean linen.”')
    },{disabled:c.f.free===c.day?'Already fed today.':''})
  }
}
export function kitchen(c,add,panel) {
  if (panel==='water') {drinkButton(c,add);water(c,add)}
  if (panel==='eat') eat(c,add)
  if (panel==='cook') cook(c,add)
  if (panel==='care') care(c,add)
  if (panel==='shop'&&town(c)) shop(c,add)
  if (panel in recipes) work(c,add,panel)
  if (panel==='work') {
    nav(c,add,'sew','Sew clothes and bedding','Coats, hood, boots, pack, blanket and tent cloth.')
    nav(c,add,'metal','Work at a fire','Creepers, kettle, compass, lamp, iron dogs and water gear.')
    nav(c,add,'bush','Make field gear','Mud shoes, sling, staff, trap, line, dressings, salve and planks.')
  }
}
