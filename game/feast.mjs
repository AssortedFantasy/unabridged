// The White Apron. vine > feastHouse > feastHearth > feastCellar, and feastOther.
// Exports feastFig, feastGrape, feastCurd, feastCap, feastRose, feastSnow,
// feastDate, feastPear, feastMussel, feastOnion, feastJam, feastBrine, feastSour,
// feastLunch (portable healing), feastStar. Accepts plot and pack produce and core staples.
// Marks feast:first, feast:host, feast:book, feast:blind, feast:door,
// feast:bridge OR feast:haven, feast:crown.
// feastHall takes five work crews (four core:work… and kin:rounds).
// All five unlock feast:crew and the wearable feastCup.
import {hatch,hall,localFood,localRecipes,hallScene,hallActions,crewOrder,crewFit,taste} from './feast/workers.mjs'
import {arrival,expectation,payStory,richService,titleScene} from './feast/reputation.mjs'
import {available,invite,offer,missing,recipient,gift,pack} from './feast/parcels.mjs'
import {flavour,basket} from './feast/basket.mjs'
import {stage,rangePlace,rangeItems,rangeScene,rangeActions} from './feast/range.mjs'
import {wheelTests} from './feast/wheeltests.mjs'
import {letters,letterScene,sign} from './feast/favours.mjs'
const desk='feastHouse', stove='feastHearth', cellar='feastCellar', other='feastOther'
const places={
  [stage]:rangePlace,
  [hatch]:hall,
  [desk]:{name:'The White Apron',links:['vine',stove],
    desc:'Six low tables, six white cloths. A grapevine has worked its way in through the beams. Small scissors hang by every bunch.'},
  [stove]:{name:'The Long Kitchen',links:[cellar],
    desc:'The table has a channel down the middle for running water. New cooks float their knives away at least once.'},
  [cellar]:{name:'The Counting Cellar',links:[],
    desc:'The casks are numbered in chalk. Seven, eight, nine, nine, nine. The last three each have a clean white plate underneath.'},
  [other]:{name:'The Far Dining Room',links:[],
    desc:'Here is the missing half of the long table. The stream runs through a bowl of live trout and out under an orchard of pears.'},
}
// Digits always in the order sweet / sharp / deep. Price means the
// ingredient is obtainable directly at the kitchen hatch.
const food={
  ...localFood,
  bread:['Rye bread','101',2],
  fish:['River fish','003',3],
  oil:['Oil','002',3],
  salt:['Salt','011',2],
  herb:['Bog mint','021',2],
  feastFig:['Black fig','310',2,'A dark fruit with small golden seeds.'],
  feastGrape:['Green grape','120',1,'Little sour grapes, cut before the birds can get at them.'],
  feastCurd:['Soft curd','102',2,'Sheep’s cheese drained overnight.'],
  feastCap:['Chestnut cap','012',2,'A plump brown mushroom, already peeled.'],
  feastRose:['Rose hip','230',0,'Red as the hounds’ tongues on Houndfell.'],
  feastSnow:['Snowmallow','300',0,'Blue petals that curl up like fists in a warm hand. From the Windward Steps.'],
  feastDate:['Ink date','401',0,'The black paste stains a finger for days. From Ibis Gate.'],
  feastPear:['Farewell pear','211',0,'Fruit from Stillwater. Best eaten in company.'],
  feastMussel:['Little lamp','004',0,'A Lantern Sea mussel whose shells do duty as nightlights.'],
  feastOnion:['Watch onion','031',0,'Twelve papery skins and a little silver heart. From the Meridian.'],
  feastJam:['Fig leather','500',0,'Cut this pressed sheet of fruit with sharp scissors.'],
  feastBrine:['Pickled cap','033',0,'As tight and crisp as a fresh apple.'],
  feastSour:['Widow vinegar','040',0,'A whole year’s grief in a spoonful.'],
  plotEgg:['Farm egg','103'], plotMilk:['Vine milk','210'],
  plotHoney:['Gourd honey','400'], plotPepper:['Fire pepper','022'],
  plotPie:['Raised pie','203'], plotCordial:['Honey cordial','320'],
  packMeat:['Cached meat','104'], packBiltong:['Smoked venison','014'],
}
const items={
  ...rangeItems,
  feastLunch:{name:'Apron lunch',tags:'food ration',value:7,desc:'A hot meal in a little hay chest. Eat anywhere for 8 health without spending an hour.'},
  feastStar:{name:'Eight-pointed trivet',tags:'tool metal silver',slot:'tool',traits:{heart:1,craft:1,fire:2},value:35,desc:'The White Apron has a place among the great kitchens. The trivet bears the signatures of eight regulars.'},
  feastCup:{name:'Five-handed cup',tags:'metal charm',slot:'charm',traits:{heart:2,speech:1,warmth:1},value:24,desc:'The work crews at the White Apron passed this cup until the handle fitted every hand.'},
}
const tags={feastFig:'fruit',feastGrape:'fruit',feastCurd:'cheese',feastCap:'fungus',feastRose:'berry fruit',feastSnow:'flower',
  feastDate:'fruit',feastPear:'fruit',feastMussel:'shell fish',feastOnion:'vegetable',feastJam:'fruit ration',feastBrine:'fungus',feastSour:'spice'}
for (const [id,[name,,price,desc]] of Object.entries(food)) if (desc) items[id]={name,desc,tags:'food '+tags[id],value:price||4}
const label=(k,c)=>food[k]?.[0]||c.item(k).name
const list=(ids,c)=>ids.map(id=>label(id,c)).join(' + ')
const tastes=['sweet','sharp','deep']
const profile=v=>v.map((n,i)=>n+' '+tastes[i]).join(', ')
const plus=(a,b)=>a.map((n,i)=>Math.max(0,n+Number(b[i])))
const raw=(ids,c)=>ids.reduce((v,id)=>plus(v,food[id]?.[1]||flavour(c,id)),[0,0,0])
const distance=(a,b)=>a.reduce((n,x,i)=>n+Math.abs(x-b[i]),0)
const methods={
  pot:['Stew',[-1,0,1],'Soft edges and a broth that clings to the spoon.'],
  fire:['Roast',[1,-1,2],'A thin crust breaks with a sound like a boot on river ice.'],
  ice:['Chill',[0,1,0],'A cold white coat of dew forms on the rim.'],
  foam:['Whisk',[2,1,-1],'The whisk stands upright in a cloud of bubbles.'],
  smoke:['Smoke',[0,-2,3],'Under the glass lid a last thread of smoke finds its way out.'],
  press:['Press',[-2,2,1],'You turn out a little jewel on a square of wet linen.'],
}
// Named recipes are exact matches in any order. A guest's tastes can be
// satisfied by completely different ingredients or an improvised third.
const fig='feastFig', grape='feastGrape', curd='feastCurd', cap='feastCap'
const recipes={
  ...localRecipes,
  slippers:['Vintner’s slippers','fire',['bread',curd],'Two long crusts full of molten cheese. A young couple eat one each on the morning of their first vintage.'],
  float:['Drowned orchard','ice',[fig,grape],'A fig turning very slowly in a glass of green juice. The last mouthful is a small mouthful of summer.'],
  bishop:['Bishop in the bath','pot',['fish','herb'],'Mint leaves stick to the fish’s brow in a severe green mitre.'],
  whistle:['Whistling pudding','foam',[grape,curd],'A child can play an air across the holes in the top. Adults are expected to wait for the second course.'],
  stag:['Poor man’s stag','fire',[cap,'herb'],'The cap drinks the mint butter. You set two bare sprigs in its head for antlers.'],
  scarf:['The long scarf','pot',[fig,'bread'],'A long spiral of fig and rye. The oldest guest cuts it into unequal parts and has last pick.'],
  button:['Silver buttons','ice',['fish',grape],'Little bright discs of fish, cloudy at the edges with sour juice.'],
  doll:['Cradle curds','foam',[fig,curd],'A dark fig stone rolls about inside a pale soft dumpling.'],
  boot:['The old boot','pot',[cap,'bread'],'Hot mushroom gravy seeps through a cleverly patched heel.'],
  silk:['Salt silk','foam',['salt','oil'],'Froth so fine you must lay it on the tongue with a brush.'],
  net:['Golden net','fire',[fig,'fish'],'You pass the fish through a net of caramel threads. It comes out dressed in gold.'],
  acre:['An acre under glass','ice',['herb',grape],'The grape skins cling to the glass in neat rows. A tiny field in rain.'],
  tower:['Two-storey pie','fire',[cap,curd],'A broad low room for the cheese. A domed upper chamber full of steam.'],
  alms:['A beggar’s purse','pot',[curd,grape],'You tie the curd cloth up with a strong hair from the vine. A green heart beats inside.'],
  ash:['Cinder grapes','fire',[grape,'salt'],'A druse of white crystals round a drop of hot sweet wine.'],
  elbow:['Elbow broth','pot',['fish',cap],'A dish to be eaten with elbows planted squarely on the table, eyes closed.'],
  train:['Black wedding train','smoke',['feastJam','bread'],'The fruit unwinds the length of the table. Every guest must take a bite at once.'],
  sour:['Twelve bells','press',['feastBrine','feastSour'],'A spoonful, and every tooth in your head rings out the hour.'],
  page:['The red page','ice',['feastJam','feastSour'],'An old canton treaty is written in vinegar across the fruit. You can taste the disputed boundary.'],
  cloud:['A hill in snow','foam',['feastSnow','feastRose'],'At the bottom of a pink snowdrift you find the very last red berry in the world.'],
  wick:['Lamps at noon','smoke',['feastMussel','feastDate'],'The little shells open and shut like eyes dazzled by the desert.'],
  watch:['The last hour','press',['feastOnion','feastPear'],'You can hear a lost friend coming up the stairs. Then the footsteps stop.'],
  moon:['Small yellow moon','ice',['plotEgg','plotMilk'],'The poached yolk trails a long reflection in milk.'],
  coal:['A bee in the forge','fire',['plotHoney','plotPepper'],'A small angry sound comes from the centre of a bubble of honey.'],
  birds:['Mallow picnic','press',['plotCordial','plotPie'],'Cold slices, each shaped like a bird in flight. The birds are flying home.'],
  dog:['A wolf at the door','pot',['packMeat','feastRose'],'The red sauce leaves a ring of small seeds round the bone, like so many watching eyes.'],
  ridge:['The long ridge','smoke',['packBiltong','feastSnow'],'A dark stripe of dried meat against the blue snow of the high pasture.'],
  captain:['The captain’s share','smoke',['fish','feastBrine',curd],'A whole salt ship under a square white sail.'],
  spring:['First thaw','pot',['feastSnow','feastOnion','plotEgg'],'You bring it to table just as the ice goes out. The ice goes out on all the lakes for miles.'],
  hour:['The thirteenth hour','press',['feastPear','feastDate','feastRose'],'A fruit that ripens in the time between the minute hand and its shadow.'],
}
const sameDish=(input,method,r)=>method===r[1] && input.slice().sort().join()===r[2].slice().sort().join()
function dish(input,method,c) {
  const key=Object.keys(recipes).find(k=>sameDish(input,method,recipes[k])) || ''
  const name=key ? recipes[key][0] : methods[method][0]+' · '+list(input,c)
  const p={key,name,input,method,v:plus(raw(input,c),methods[method][1])}
  if(c){
    p.fish=input.some(k=>c.item(k).tags.includes('fish'))
    p.bread=input.some(k=>k==='bread'||k==='marchBiscuit'||c.item(k).tags.includes('bread'))
  }
  return p
}
const recipe=k=>dish(recipes[k][2],recipes[k][1])
const origin={
  fell:['feastRose','Pick hips from the boundary hedge','Move with the hedge and you hardly notice how far you have walked.'],
  high:['feastSnow','Gather snowmallow','You catch the last blue flowers before the wind can blow them up into the sky.'],
  sun:['feastDate','Shake the ink palm','Dates rain onto a spread cloth, leaving the beginnings of a fine letter.'],
  still:['feastPear','Buy funeral pears','The seller cuts you a sample with the blade of a black fan.'],
  under:['feastMussel','Comb the black beach','You follow a long low line of lights to a little colony of mussels.'],
  clock:['feastOnion','Glean the station garden','The station master has gone to bed in the middle of the day. You dig quietly.'],
}

// First and second calls have different orders. A perfect substitution counts.
// Entry fields: name, dishes, trade, request, tip, first and second stories.
const guests=[
  ['Nessa',['slippers','float'],'barrel maker','wood',curd,
   '“My father made the three nines downstairs. Identical, down to the wormholes. Each one was for a different inn.”',
   '“I was a cooper’s girl before the Reversal. The other two girls grew up to be me as well. We write on the insides of the barrels.”'],
  ['Orris',['bishop','whistle'],'river pilot','oil','fish',
   '“The fog rolls uphill from Stillwater every seventh year. Follow the smell of onions and you’ll find the living bank.”',
   '“My mother saw her own funeral procession last week. She was pleased with the horses. She has sent back the flowers.”'],
  ['Alix',['stag','scarf'],'march warden','rope',cap,
   '“My brother ran off across a wall into a country the size of his handkerchief. I could see him waving at me for miles.”',
   '“He came back in the post. You can’t imagine his indignation at being sent second class.”'],
  ['Mim',['button','doll'],'travelling dentist','cloth','salt',
   '“You learn a lot looking into mouths. A bit of seed behind a tooth can put a man in a particular orchard at a particular hour.”',
   '“Yes, I know who ate the judge’s prize fig. I am bound by my oath to the college.” She smiles, keeping her mouth quite shut.'],
  ['Tove',['boot','silk'],'toll keeper','ink','herb',
   '“One night a woman paid her toll in advance for the next hundred years. She had a table strapped to her back.”',
   '“She was wearing an apron exactly like yours. Red button inside the cuff. I only saw it when she reached for her purse.”'],
  ['Jules',['net','acre'],'bell founder','iron',fig,
   '“I cast the little bell in the kitchen. When you ring it you can hear another one answer from much farther off.”',
   '“I know the note. It’s the sound a bell makes just before I pour the metal in.”'],
  ['Sar',['tower','alms'],'vine surgeon','knife','oil',
   '“Take two vines, cut a little window in the bark of each, then bind them together. They’ll share a drink when the year goes dry.”',
   '“An inn can take a graft too. Find the same hurt in both houses and put the two hurts together.”'],
  ['Bette',['ash','elbow'],'retired queen','bread',grape,
   '“It cost me a province to have hot grapes at breakfast. I think the people there are rather happier now.”',
   '“Nobody ever brought me an end piece when I was queen. Look at this.” She holds the last dark scrap up to the light.'],
]
const order=(f,i)=>recipe(f.special&&f.guest===i?f.special[0]:guests[i][1][f.calls[i]%2])
const guestName=i=>guests[i][0]
const regulars=f=>f.calls.filter(n=>n>=2).length
const rooms=['The apple loft','The washhouse','The room behind the clock']
const freeBed=f=>f.beds.findIndex(b=>!b)
const fitting=(f,i)=>f.calls[i]===0 ? 'first visit' : f.calls[i]===1 ? 'second visit' : 'regular'
function request(f) {
  if (f.guest<0) return ''
  const i=f.guest
  const want=order(f,i)
  const note=(f.named||f.known.includes(want.key))?' '+want.name+' · '+methods[want.method][0]+' · '+list(want.input)+'.':''
  return guestName(i)+', '+guests[i][2]+' · '+fitting(f,i)+'. Wants '+profile(want.v)+'.'+note+(f.parcel?'\n'+offer(f):'')
}
function judge(f,p,parcel=false) {
  const target=order(f,f.guest).v
  const gap=parcel?0:distance(p.v,target)
  const bonus=(p.key?3:0)+(p.input.length===3?3:0)+(p.input.some(id=>!food[id]?.[2])?4:0)
  const big=f.big&&gap===0&&p.input.length===3?6:0
  const pay=((gap===0?14:gap===1?10:gap===2?7:3)+bonus+big)*(f.band?2:1)+(f.cups?4:0)
  const note=gap===0?'Perfect':gap===1?'Close':gap===2?'Fair':'Wide of the mark'
  return {gap,pay,note}
}
function score(c,p) {
  const f=c.f
  const crew=f.party<0?'':crewFit(c,p)?' · Crew order fits':' · Misses crew order'
  if (f.guest<0) return crew
  const r=judge(f,p)
  return ' · '+r.note+' ('+r.pay+' coin)'+(f.parcel&&!missing(f,p)?' · Parcel fits ('+judge(f,p,true).pay+' coin)':'')+crew
}
function serve(c,p,parcel=false) {
  const f=c.f,i=f.guest,g=guests[i],result=judge(f,p,parcel),n=f.calls[i]
  const wanted=order(f,i),r=f.special,show=f.band>0
  if (f.band) f.band--
  if (f.cups) f.cups--
  if (parcel) pack(c)
  f.parcel=null
  f.special=null
  f.guest=-1
  f.plate=null
  f.meals++
  c.give('coin',result.pay)
  c.xp(result.gap?'craft':'heart',result.gap?1:3)
  c.log(g[0]+' pays '+result.pay+' coin for '+p.name+'. '+result.note+'.')
  if (parcel) {
    f.renown+=2
    return
  }
  if (result.gap>1) {
    const delta=wanted.v.map((x,j)=>x-p.v[j])
    c.log('“Next time, try it with '+delta.map((d,j)=>d?(d>0?'more ':'less ')+['sugar','acid','depth'][j]:'').filter(Boolean).join(' and ')+'. I’ll come again.”')
    return
  }
  f.renown+=result.gap===0?2:1
  c.mark('first','Served a welcome dinner at the White Apron')
  if (result.gap===0) {
    f.calls[i]++
    if (r) payStory(c,r)
    else if (n<2) c.log(g[n+5])
    else c.log(g[0]+' turns the plate round and round, chasing the last few drops.')
    if (n===1) {
      c.give(g[4],3)
      c.log('A new regular. '+g[0]+' leaves 3 × '+label(g[4])+' at the hatch and will pay double for lodging.')
    }
    if (regulars(f)===8 && c.mark('crown','Earned all eight signatures at the White Apron')) {
      c.give('feastStar')
      c.give('coin',80)
      c.log('Eight people sit down at six tables. They have brought you a silver trivet and the entire contents of a very large hat. The children outside are drawing stars on the shutters.')
    }
  } else c.log(n<2?'One point off. A perfect meal will earn another story.':'One point off. “Have you changed the recipe?”')
  if (!show && (freeBed(f)>=0 || f.beds.some(b=>b?.dirty))) {
    f.linger=i
    c.log(g[0]+' would like to stay the night. Offer a bed at the front desk or send them on their way.')
  } else if (!show) c.log('No vacancies. '+g[0]+' takes the road while there’s still light in the windows.')
}

function lodging(c,add) {
  const f=c.f, group='Rooms'
  const rate=i=>(f.calls[i]>=2?10:5)+(freeBed(f)>=0&&freeBed(f)<f.sheeted?3:0)+(f.members?.includes(i)?4:0)
  function lodge(i) {
    const j=freeBed(f),g=guests[i]
    f.beds[j]={i,until:c.hour+12,extra:false,pay:rate(i)}
    f.linger=-1
    c.log(g[0]+' signs for '+rooms[j]+'. “If you can spare a little '+g[3]+', I’d be grateful.”')
  }
  if (f.linger>=0) {
    const i=f.linger,g=guests[i]
    add('bed','Lodge '+g[0],{group,hours:0,disabled:freeBed(f)<0?'Clean a room first.':'',hint:'12 hours · '+rate(i)+' coin. Bring 1 '+g[3]+' before checkout for a tip and supplies.'},()=>lodge(i))
    add('goodbye','See '+g[0]+' off',{group,hours:0},()=>{
      f.linger=-1
      c.log('A hand goes up in farewell where the road turns.')
    })
  }
  f.beds.forEach((b,j)=>{
    if (!b) return
    if (b.dirty) {
      add('turn'+j,'Clean '+rooms[j],{group,hours:1},()=>{
        f.beds[j]=null
        c.log('You shake out the bedding over the vine. A handful of crumbs and a feather flutter down.')
      })
    } else if (!b.extra) {
      const g=guests[b.i]
      add('favor'+j,'Supply '+g[0]+' with '+g[3],{group,hours:0,cost:{[g[3]]:1},hint:'At checkout, +7 coin and 2 × '+label(g[4])+'.'+(f.letter?.length?'':' Start a letter of credit.')},()=>sign(c,b,guests))
    }
  })
  const n=f.beds.length
  if (n<3) add('expand','Open '+rooms[n],{group,cost:n===1?{coin:12,wood:1}:{coin:22,cloth:1,iron:1},
    disabled:f.renown<2*n?'Need '+2*n+' renown.':'',hours:3,hint:'One more guest can stay at a time.'},()=>{
    f.beds.push(null)
    c.xp('craft',2)
    c.log('You carry a mattress up the narrow stairs, stand it on end, and discover a second, much wider staircase.')
  })
  letters(c,add,guests,lodge)
  if (!f.laundry && f.stays) add('laundry','Hire the washer twins',{group,cost:{coin:22},hint:'Reopen dirty rooms now and after every stay. The twins keep 1 coin per checkout.'},()=>{
    f.laundry=true
    f.beds=f.beds.map(b=>b?.dirty?null:b)
    c.log('Pell irons the left half of the sheets and Nell the right. Their mother taught them this way to put an end to the arguments.')
  })
}

function reception(c,add) {
  const f=c.f
  if (!f.open) {
    add('sign','Take the inn for a penny',{cost:{coin:1},hint:'Run the kitchen, serve travellers and let rooms. Includes a basket of provisions.'},()=>{
      f.open=true
      for (const k of ['bread','herb','fish',curd,fig,cap,grape]) c.give(k,2)
      const note=arrival(c)
      if (note) c.log(note)
      c.log('The keeper, a lean woman called Wick, sets a hot penny on your palm. It burns right through the paper deed. “Good. Now you own the place.” She keeps your cold penny for the road.\n\n“Ask a traveller in, then make them a meal in the Long Kitchen. Get within one point of their tastes and they might stay. Get it exactly right and they’ll tell you a story.”')
    })
    return
  }
  if (f.guest<0 && f.linger<0) guests.forEach((g,i)=>{
    if (f.beds.some(b=>b?.i===i)) return
    const r=expectation(c,i)
    const note=[fitting(f,i),profile(r?recipe(r[0]).v:order(f,i).v),r&&'personal order',
      available(c,i)&&'seasonal parcel',f.replies[i]&&'news from the road'].filter(Boolean).join(' · ')
    add('seat'+i,'Invite '+g[0]+' · '+g[2],{group:'Dinner guests',hours:0,hint:note},()=>{
      f.guest=i
      invite(c,i)
      f.named=false
      f.big=c.done('core:mouth')
      f.special=r?.slice()||null
      if (r) c.log(r[2])
      c.log(request(f)+' You have all the time you need. The inn takes no second order until the first is served.')
    })
  })
  if (f.guest>=0) add('leave','Cancel the order',{group:'Dining room',hours:0,hint:'Keep any prepared food.'},()=>{
    f.guest=-1
    f.special=null
    f.parcel=null
    c.log('You send the traveller to the neighbouring inn with your apologies.')
  })
  lodging(c,add)
  richService(c,add)
  if (!f.oven && f.renown>=2) add('oven','Build a smoke cupboard',{cost:{coin:14,wood:1},hours:3,hint:'Smoke dishes and use up to three ingredients.'},()=>{
    f.oven=true
    c.log('A yellow leak of light follows the shape of the door. The fire has just enough air to keep it sulking.')
  })
  if (!f.press && f.renown>=2) add('pressboard','Buy the marble press',{cost:{coin:18},hours:2,hint:'Unlock pressing and a rack for one spare dish.'},()=>{
    f.press=true
    c.log('The press once flattened official documents. Read the underside of a pie and you will learn how the old duke died.')
  })
}

function tick(c,from,to) {
  const f=c.f
  f.beds.forEach((b,j)=>{
    if (!b || b.dirty || b.until>to) return
    const g=guests[b.i],pay=b.pay+(b.extra?7:0)-(f.laundry?1:0)
    c.give('coin',pay)
    if (b.extra) c.give(g[4],2)
    f.beds[j]=f.laundry?null:{dirty:true}
    f.stays++
    c.log(g[0]+' checks out of the White Apron. You receive '+pay+' coin'+(b.extra?' and 2 × '+label(g[4]):'')+'.')
    if (f.stays===3) c.mark('host','Saw three travellers safely through the night')
  })
}

// Only the ordered, revealed favourite has a fast path. Reserve anything
// already in the basket and show the full cash shortfall before buying.
// All guest recipes use goods sold at the hatch.
function mise(c,add) {
  const f=c.f
  if (f.guest<0||f.parts.length) return
  const want=order(f,f.guest)
  if (!f.named&&!f.known.includes(want.key)) return
  const cost={},short=[]
  for (const k of want.input) {
    if (c.has(k,(cost[k]||0)+1)) cost[k]=(cost[k]||0)+1
    else {
      if (!food[k][2]) return
      cost.coin=(cost.coin||0)+food[k][2]
      short.push(k)
    }
  }
  add('prepare','Set out '+want.name,{group:'Counter',hours:0,cost,
    hint:(short.length?'Buy '+list(short)+' at the hatch. ':'Use ingredients on hand. ')+methods[want.method][0]+' to finish.'},()=>{
    f.parts=want.input.slice()
    c.log('You lay the ingredients in a row. '+list(want.input)+'. '+methods[want.method][0]+' to finish, or try a different preparation.')
  })
}
function kitchen(c,add) {
  const f=c.f,p=f.plate
  if (f.shop) {
    add('close','Back to the counter',{hours:0,group:'Kitchen hatch'},()=>{
      f.shop=false
      c.log('The hatch swings shut on its little spring.')
    })
    for (const [k,[name,v,price]] of Object.entries(food)) if (price) {
      add('buy'+k,'Buy '+name.toLowerCase()+' ('+c.count(k)+' held)',{
        group:k.startsWith('feast')?'Canton produce':'Staples',hours:0,cost:{coin:price},hint:profile([...v]),
      },()=>{
        c.give(k)
        c.log('A hand passes you the '+name.toLowerCase()+' through the hatch.')
      })
    }
    return
  }
  const group='Counter'
  if (p) {
    taste(c,add,p,score)
    if (f.parcel) add('parcel','Pack for '+recipient(f),{group,disabled:missing(f,p),
      hint:judge(f,p,true).pay+' coin and '+c.item(gift(f)).name.toLowerCase()+'. Replaces dinner. No lodging. News next visit.'},()=>serve(c,p,true))
    if (f.guest>=0) add('serve','Serve '+guestName(f.guest),{group,
      hint:judge(f,p).gap<=1?'Earn renown.'+(f.calls[f.guest]<2?' A perfect match advances their story.':''):'No renown. You can invite this guest back.'},()=>serve(c,p))
    add('pack','Pack a road lunch',{group,hours:0,hint:'Convert the dish to portable food. Heals 8 anywhere.'},()=>{
      f.plate=null
      c.give('feastLunch')
      c.log('You nest the hot pot in a little bed of hay and close the lid.')
    })
  } else {
    const parts=f.parts
    mise(c,add)
    if (parts.length>=2) {
      for (const [m,[verb]] of Object.entries(methods)) {
        if ((m==='smoke'&&!f.oven)||(m==='press'&&!f.press)) continue
        const d=dish(parts,m,c)
        add('cook'+m,verb+(d.key?' · '+d.name:''),{group:'Finish the dish',hint:profile(d.v)+score(c,d)},()=>{
          f.parts=[]
          f.plate=d
          c.xp('craft')
          c.log(d.name+'. '+(d.key?recipes[d.key][3]:methods[m][2]))
          if (d.key && !f.known.includes(d.key)) {
            f.known.push(d.key)
            if (f.known.length===10) {
              c.mark('book','Recorded ten specialties in the kitchen book')
              c.give('coin',30)
              c.log('The printers of Lorn send you the first copy of your book and 30 coin against future sales.')
            }
          }
        })
      }
    }
    if (parts.length<(f.oven||c.done('core:mouth')?3:2)) {
      const want=f.guest>=0&&parts.length?order(f,f.guest).v:null
      const base=raw(parts,c)
      const compare=(id,v)=>{
        if(!want)return {gap:0,hint:''}
        const current=plus(base,v)
        let gap=Infinity,how=''
        for(const [method,[verb,delta]] of Object.entries(methods)){
          if((method==='smoke'&&!f.oven)||(method==='press'&&!f.press))continue
          const d=distance(plus(current,delta),want)
          if(d<gap){gap=d;how=verb}
        }
        return {gap,hint:' · '+how+' for '+(gap?gap+' off':'a perfect match')}
      }
      const place=(k,name,v,bin,hint=compare(k,v).hint)=>{
        add('add'+k,'Add '+name.toLowerCase()+' ×1',{hours:0,group:bin,
          cost:{[k]:1},hint:profile([...v])+' · '+c.count(k)+' held'+hint},()=>{
          parts.push(k);f.basket=0
          c.log('On the board, '+list(parts,c)+'.')
        })
      }
      for (const [k,[name,v,price]] of Object.entries(food)) {
        if (!c.state.bag[k]) continue
        const bin=price?'Pantry':k.startsWith('core')?(['coreBream','coreCure','coreEel','corePerch','coreFlake'].includes(k)?'From the shore':'From the bakehouse'):k.startsWith('feast')?'Field and cellar':'Guest produce'
        place(k,name,v,price&&k.startsWith('feast')?'Canton produce':bin)
      }
      basket(c,add,food,compare,place)
    }
    if (parts.length) add('undo','Take back '+label(parts.at(-1),c).toLowerCase(),{group,hours:0},()=>{
      const k=parts.pop()
      c.give(k);f.basket=0
      c.log(label(k,c)+' goes back in the basket.')
    })
    add('shop','Buy ingredients',{group,hours:0,hint:'Staples and local produce, 1–3 coin.'},()=>{
      f.shop=true
      c.log('You raise the hatch to the lane. The greengrocer and the cheesewoman are deep in a game of dice.')
    })
    if (f.guest>=0) add('ask','Ask for a favourite dish',{group,hours:0,hint:'Reveals one exact recipe for this order.'},()=>{
      const want=order(f,f.guest)
      f.named=true
      c.log('“'+want.name+'. '+methods[want.method][0]+' these together. '+list(want.input)+'. Of course, I’ll eat anything with the same balance.”')
    })
  }
  if (f.press && !f.parts.length && (p||f.rack)) add('rack',p?(f.rack?'Swap with '+f.rack.name:'Set dish on the rack'):'Take '+f.rack.name,
    {group,hours:0},()=>{
      f.plate=f.rack
      f.rack=p
      c.log('A silver lid keeps out both the flies and the passage of time.')
    })
  if (f.known.length) add('book','Read the kitchen book',{group,hours:0,hint:'Review your '+f.known.length+' discoveries.'},()=>{
    c.log(f.known.map(k=>{
      const d=recipe(k)
      return d.name+' — '+methods[d.method][0]+' · '+list(d.input)+' · '+profile(d.v)
    }).join('\n'))
  })
  add('notes','Read Wick’s shopping list',{group,hours:0,hint:'Where to find unusual produce and recipe pairs.'},()=>{
    c.log('Try hips from Houndfell with blue snowmallow from the Windward Steps. A mussel from the Lantern Sea with an Ibis Gate date. A farewell pear from Stillwater with an onion from the Meridian.\n\nAsk at Mallow End for eggs with vine milk, honey with peppers, cordial with raised pie. Houndfell game likes rose hips, dried game likes snowmallow.\n\nWith a bigger oven try fish, pickled cap and curd. Or mallow, onion and egg. Or pear, date and rose hip.')
  })
}

const ferments=[
  [fig,'feastJam',6,'The fruit peels away in one long sheet. A little bit of your thumbprint goes with it.'],
  [cap,'feastBrine',12,'The weight rises on a chain of tiny bubbles. The caps squeak against each other.'],
  [grape,'feastSour',18,'You pull a cork and the sharp air makes your eyes run. Somewhere a woman has stopped crying.'],
]
function crocks(c,add) {
  const f=c.f,group='Stone crocks'
  if (f.jars.length<2) for (const [id,out,hours] of ferments) {
    add('start'+id,'Make '+label(out).toLowerCase(),{group,hours:0,cost:{[id]:1},
      hint:hours+' hours to mature. Double yield for the first '+(f.seals?24:6)+' hours, then one portion indefinitely.'},()=>{
      f.jars.push({id,due:c.hour+hours})
      c.log('You set the '+label(id).toLowerCase()+' under a heavy white stone and scratch the hour on the lid.')
    })
  }
  f.jars.forEach(({id,due},i)=>{
    const [,out,,line]=ferments.find(r=>r[0]===id),age=c.hour-due,window=f.seals?24:6,yielded=age<window?2:1
    add('jar'+i,'Lift crock '+(i+1)+' · '+label(out),{group,hours:0,
      disabled:age<0?'Ready in '+(-age)+' hours.':'',hint:age<0?'Still working.':yielded===2?'2 portions for '+(window-age)+' more hours.':'1 concentrated portion.'},()=>{
      f.jars.splice(i,1)
      c.give(out,yielded)
      c.xp('craft')
      c.log(line+' You collect '+yielded+' × '+label(out)+'.')
    })
  })
}

// A lost ticket at each of the casks. Every signature in a flight is
// distinguishable by the printed taste, method and surviving ingredient.
const cases=[
  {keys:['slippers','stag','net','tower'],face:'The cask facing the vines',
    clue:'A white scorch on the tile, a broken spit and four little heaps of ash.',
    reveal:'A woman in a white apron sits on the other side of the cask. She dips a little finger into your dish. “Yes,” she says. “That’s the supper I made for the surveyors. They came round with a chain to measure the border.” She vanishes, leaving a hot penny behind.'},
  {keys:['float','button','acre','doll'],face:'The cask facing the river',
    clue:'A clean tide mark high up the stave. A single drop rolls back up to it from the floor.',
    reveal:'A dining room lurches into view. At a long table sit six surveyors sawing busily through a tablecloth. The one at the head says, “In this canton the house belongs to the keeper. In that one the keeper belongs to the house.”'},
  {keys:['bishop','scarf','boot','alms','elbow'],face:'The cask facing the wall',
    clue:'A long wooden spoon. The handle has been worn thin by two large hands and one small one.',
    reveal:'Wick, very young, sits under a table with her mother. “Hold on tight,” says the woman. A wedge of daylight opens between them. The little girl catches at her mother’s cuff. Just one red button comes away.\n\nYou feel for the button inside your own cuff. A latch lifts in the wall.'},
]
function evidence(f) {
  const a=f.case,d=recipe(a.key)
  const details=['Trace of '+label(d.input[0]).toLowerCase(),profile(d.v)]
  if (a.method) details.push('Tool marks · '+methods[d.method][0])
  if (a.answer) details.push('Second ingredient · '+label(d.input[1]))
  return cases[f.solved].face+'. '+details.join('. ')+'.'
}
function mystery(c,add) {
  const f=c.f,group='The three nines'
  if (f.solved===3) {
    add('through','Enter the far dining room',{group,hours:0},()=>{
      c.move(other)
      c.log('You pass through the little door sideways, as a plate goes between two hands.')
    })
    return
  }
  const trial=cases[f.solved]
  if (!f.case) {
    add('taste','Taste the drops under cask '+(f.solved+1),{group,disabled:f.meals?'':'First serve a traveller upstairs.',
      hint:'Identify a lost meal and cook it again. Three meals, three memories.'},()=>{
      f.case={key:c.pick(trial.keys),method:false,answer:false}
      c.log(trial.clue+' The drops on the plate taste of a whole meal. Find both ingredients and the method. All the supplies you need are for sale upstairs.\n\n'+evidence(f))
    })
    return
  }
  const a=f.case,d=recipe(a.key)
  if (!a.method) add('marks','Inspect the tool marks',{group},()=>{
    a.method=true
    c.log('You take a rubbing with a burnt stick. '+evidence(f))
  })
  else if (!a.answer) add('scrape','Sift for the second ingredient',{group,hours:2,hint:'Reveal the last ingredient and forgo the blind tasting bonus.'},()=>{
    a.answer=true
    c.log('With a fine pair of tweezers you lift one recognizable scrap from a crack in the boards. '+evidence(f))
  })
  if (f.plate) add('match','Set '+f.plate.name+' under the cask',{group,
    hint:'A mismatch leaves your dish intact. Only the original pair and method will do.'},()=>{
    const p=f.plate
    if (p.dressed) {
      c.log('The last adjustment has changed the taste. Bring an unaltered plate for the comparison.')
      return
    }
    if (a.key!==p.key) {
      const common=p.input.filter((v,j)=>p.input.indexOf(v)===j && d.input.includes(v)).length
      c.log('The reflection does not match. Correct ingredients · '+common+' of 2. '+(p.method===d.method?'The tool marks agree.':'The cooking method differs.')+' You keep the dish.')
      return
    }
    if (!a.answer) {
      c.mark('blind','Restored a lost menu by taste')
      c.give('coin',8)
    }
    c.give('coin',12)
    c.xp('lore',3)
    f.plate=null
    f.case=null
    f.solved++
    c.log(trial.reveal+' You find '+(a.answer?12:20)+' coin inside the cask.')
    if (f.solved===3) c.mark('door','Found the other half of the White Apron')
  })
}

// Three pairs make a circuit. The two new flavours must share the
// unused ingredient of the previous course, closing on the first plate.
function need(f,c) {
  const [a,b]=f.table
  if (!a) return 'Start with two different ingredients. Deep must be the strongest taste.'
  if (!b) return 'Sweet must lead. Reuse one of '+list(a.input,c)+' with a new ingredient.'
  return 'Sharp must lead. Close the circle with '+list([...a.input,...b.input].filter(k=>a.input.includes(k)!==b.input.includes(k)),c)+'.'
}
function fault(f) {
  const p=f.plate
  if (!p) return 'Bring a plate from the kitchen.'
  if (new Set(p.input).size!==2 || p.input.length!==2) return 'Use two different ingredients.'
  const axis=[2,0,1][f.table.length]
  if (p.v.some((v,j)=>j!==axis && v>=p.v[axis])) return 'Make '+tastes[axis]+' the strongest taste.'
  if (f.table.some(d=>d.input.filter(k=>p.input.includes(k)).length!==1)) return 'Share exactly one ingredient with each course.'
  if (f.table.length===2 && new Set(f.table.concat(p).flatMap(d=>d.input)).size!==3) return 'Use only ingredients already on the table.'
  return ''
}
function farRoom(c,add) {
  const f=c.f
  add('back','Return to the cellar',{group:'Travel',hours:0},()=>{
    c.move(cellar)
    c.log('For a moment on the way through, the inn is a single room.')
  })
  if (!f.spoken) {
    add('mother','Ask the keeper her name',{},()=>{
      f.spoken=true
      c.log('“Wick,” she says. “Named my daughter after myself. A bad habit in our family. The surveyors found three deeds to this house and three keepers with the same name. So they cut the place in thirds.”\n\nShe slides two cold pennies up against your hot one. “Here’s how you join a family. Three plates, three ingredients. Every two plates must have one thing in common. First the depth of the root, then the sweetness of the fruit, then the sharp bite that parts the two.”')
    })
  } else if (f.end) {
    if (f.lastDay!==c.day) add('purse',f.end==='haven'?'Share a meal with the guests':'Collect the kitchen toll',{hint:'Once each day.'},()=>{
      f.lastDay=c.day
      if (f.end==='haven') {
        c.give('feastLunch',3)
        c.heal(c.maxHp)
        c.log('You sit down at the table with three families who have come in out of the rain. When you rise, quite restored, they have packed you three lunches.')
      } else {
        c.give('coin',12)
        c.give('feastPear',2)
        c.log('The toll cup fills with twelve pennies, each stamped with a different face of the king. Wick adds two pears.')
      }
    })
  } else if (f.table.length<3) {
    add('course','Lay course '+(f.table.length+1),{disabled:fault(f),hint:need(f,c)},()=>{
      f.table.push(f.plate)
      f.plate=null
      c.log([
        'A small girl appears under the table. Her hand is closed hard round a red button.',
        'The vine above your head puts out a whole new branch. A woman on a ladder reaches through the leaves to cut a bunch.',
        'The two women and the girl all reach for the plate. “Here comes the difficult bit,” says the eldest. “There’s a road where our kitchen used to be. Shall we build a bridge over it? Or tear up the road and make a house big enough for the whole village?”',
      ][f.table.length-1])
    })
    if (f.table.length) add('clear','Clear the table',{hint:'Pack each laid course as a lunch and start again.'},()=>{
      c.give('feastLunch',f.table.length)
      f.table=[]
      c.log('You wrap up the uneaten food and shake the cloth out into the orchard.')
    })
    add('help','Ask for a sample menu',{hours:0},()=>{
      c.log('“Roast bread and soft curd. Whisk curd with green grape. Chill grape with bread. A very simple family supper.”')
    })
  } else {
    for (const [id,title,hint,mark,msg] of [
      ['bridge','Span the road','Keep the border crossing. Collect 12 coin and two pears here each day.','Joined three kitchens over the old road',
        'The three of them lay their spoons across the gap. A bridge grows from one end of the kitchen to the other. Under it the night mail hurtles by, coach lamps bright as sparks. The little girl leans out to wave with both hands.'],
      ['haven','Lift the paving stones','Open a refuge. Eat here each day for full health and three road lunches.','Made a house for the whole village',
        'The first stone comes up with a sucking sound. Under it a small cold fire is still waiting for the kettle. By the time you have lifted the last stone there are pots on all the fires and people in all the chairs. Somebody has gone for more chairs.'],
    ]) add(id,title,{hint},()=>{
      f.end=id
      c.mark(id,mark)
      c.xp('heart',3)
      c.log(msg+' Wick holds out an apron. Her mother fastens it at the back. The little girl does up the button inside the cuff.')
    })
  }
}

function scene(c) {
  if(c.at===stage)return rangeScene(c)
  if (c.at===hatch) return hallScene(c)
  const f=c.f
  if (![desk,stove,cellar,other].includes(c.at)) return
  if (!f.open) return 'Wick is selling the White Apron. Speak to her in the front room.'
  const ready=f.plate?'Ready · '+f.plate.name+' · '+profile(f.plate.v)+score(c,f.plate):''
  if (c.at===desk) return [
    titleScene(c),
    f.renown+' renown · '+f.meals+' meals · '+regulars(f)+'/8 regulars · '+f.stays+' stays.',
    request(f)|| (f.linger>=0?guestName(f.linger)+' is waiting by the stairs.':'Two perfect meals for a guest make them a regular.'),
    f.beds.map((b,i)=>rooms[i]+' · '+(!b?'free':b.dirty?'needs cleaning':guestName(b.i)+', '+(b.until-c.hour)+' h left'+(b.extra?', supplied':''))).join('. '),
    letterScene(f,guests),
    ready,
  ].filter(Boolean).join('\n')
  if (c.at===stove) return [
    crewOrder(f),
    request(f),ready,
    f.linger>=0?guestName(f.linger)+' is waiting at the front desk.':'',
    f.parts.length?list(f.parts,c)+' · '+profile(raw(f.parts,c)):!f.plate?'Combine two ingredients'+(f.oven||c.done('core:mouth')?' or three':'')+'. Preview the finished tastes before you cook.':'',
    f.rack?'On the rack · '+f.rack.name:'',
    f.case?evidence(f):'',
    f.spoken&&!f.end&&f.table.length<3?need(f,c):'',
  ].filter(Boolean).join('\n')
  if (c.at===cellar) return [
    'Recovered '+f.solved+'/3 lost meals.'+(f.case?' '+evidence(f):''),ready,
  ].filter(Boolean).join('\n')
  if (f.end) return f.end==='bridge'?'The kitchen hangs high above the road.':'The whole village has room here.'
  if (!f.spoken) return 'A woman in a white apron is trying to fit three pennies into one hole.'
  return [f.table.map((d,i)=>(i+1)+'. '+d.name).join(' · '),f.table.length<3?need(f,c):'All three Wicks have come home.',ready].filter(Boolean).join('\n')
}
function journal(c) {
  const f=c.f
  if (!f.open) return
  const clues=[
    f.play?'A rehearsal waits at the Revolving Range.':f.cards.length?f.cards.length+'/3 plates on your bill at the Revolving Range.':'',
    request(f),f.linger>=0?guestName(f.linger)+' is waiting for a room.':'',
    f.case?evidence(f):!f.end&&f.solved===3?'Visit the far dining room through the Counting Cellar.':'',
    f.spoken&&!f.end&&f.table.length<3?need(f,c):'',
    f.jars.map(j=>label(j.id)+' crock · '+(j.due>c.hour?'ready in '+(j.due-c.hour)+' h':'ready')).join(', '),
    ...f.beds.filter(b=>b?.until&&!b.extra).map(b=>guestName(b.i)+' wants '+guests[b.i][3]+' within '+(b.until-c.hour)+' h.'),
    letterScene(f,guests),
  ].filter(Boolean)
  if (clues.length) return 'White Apron, Red Cantons. '+clues.join(' ')
  if (!f.end) return (f.meals?'Investigate the three numbered casks at the White Apron in the Red Cantons. ':'Serve a guest in the Red Cantons, then investigate the three numbered casks. ')+f.solved+'/3 restored.'
}
function actions(c,add) {
  const f=c.f
  if(c.has('feastSeat')&&c.hp<c.maxHp)add('eatSeat','Eat a round loaf (+6 health)',{group:'Essentials',hours:0,cost:{feastSeat:1}},()=>{c.heal(6);c.log('You break a seat into four warm quarters.')})
  if(c.at===stage)return rangeActions(c,add)
  if (c.hp<c.maxHp && c.has('feastLunch')) add('eat','Eat an apron lunch (+8 health)',{group:'Essentials',hours:0,cost:{feastLunch:1}},()=>{
    c.heal(8)
    c.log('The hay has kept the little pot just hot enough. Even the last spoonful warms your hands.')
  })
  if (c.at===desk) return reception(c,add)
  if (!f.open) return
  if (c.at===hatch) return hallActions(c,add)
  if (c.at===stove) return kitchen(c,add)
  if (c.at===cellar) {
    mystery(c,add)
    crocks(c,add)
  }
  if (c.at===other) return farRoom(c,add)
  const trip=origin[c.at]
  if (trip) {
    const [k,verb,line]=trip
    add('find'+k,verb,{group:'White Apron',hours:2,hint:'Gather 2 × '+label(k)+'.',cost:c.at==='still'?{coin:2}:{}},()=>{
      c.give(k,2)
      c.xp('wild',2)
      c.log(line+' You pack two portions of '+label(k).toLowerCase()+'.')
    })
  }
}
const init=()=>({
  letter:[],members:[],sentByHand:false,
  play:null,bills:[],cards:[],compose:false,premiere:null,showTitle:'',bakeDay:0,
  parcel:null,sent:guests.map(()=>-1),replies:guests.map(()=>false),
  special:null,named:false,big:false,cups:0,band:0,
  groups:[0,0,0,0,0],party:-1,banquets:0,fed:0,sheeted:0,seals:false,
  open:false,guest:-1,linger:-1,calls:guests.map(()=>0),beds:[null],renown:0,meals:0,stays:0,
  laundry:false,oven:false,press:false,shop:false,parts:[],known:[],plate:null,rack:null,
  jars:[],solved:0,case:null,spoken:false,table:[],end:'',lastDay:0,
})

const start=['go:green','go:vine','go:'+desk,'feast:sign']
const up='go:'+desk,k='go:'+stove,down='go:'+cellar
const buy=(...ids)=>['feast:shop',ids.map(id=>'feast:buy'+id),'feast:close']
const cook=(m,...ids)=>[ids.map(id=>'feast:add'+id),'feast:cook'+m]
const first=[start,'feast:seat0',k,cook('fire','bread',curd),'feast:serve']
const restore=hint=>['feast:taste','feast:marks',...(hint?['feast:scrape']:[]),k,
  'feast:shop',...[0,1].map(j=>c=>'feast:buy'+recipe(c.f.case.key).input[j]),'feast:close',
  ...[0,1].map(j=>c=>'feast:add'+recipe(c.f.case.key).input[j]),
  c=>'feast:cook'+recipe(c.f.case.key).method,down,'feast:match']
const course=(m,a,b)=>['feast:back',k,buy(a,b),cook(m,a,b),down,'feast:through','feast:course']
const family=[first,down,restore(false),restore(true),restore(false),'feast:through','feast:mother',
  course('fire','bread',curd),course('foam',curd,grape),course('ice',grape,'bread')]
const houseCall=(i,n=0)=>['feast:seat'+i,k,'feast:ask','feast:prepare','feast:cook'+recipe(guests[i][1][n]).method,'feast:serve',up]
const royalLetter=[start,houseCall(7),'feast:bed','feast:favor0','rest','rest']
const tests=[
  {name:'Eight wrists and a key',steps:[royalLetter,'feast:ledger','feast:laundry',
    [0,1,2,3,4,6,5,7].map(i=>[houseCall(i,i===7?1:0),'feast:bed','feast:pledge'+i,'rest','rest']),'feast:reserve1'],
    check:c=>c.done('feast:eight')&&c.f.members.length===8&&!c.f.letter.length&&c.f.beds[0].i===1&&c.f.beds[0].pay===9},
  {name:'A queen waits for fresh linen',steps:[royalLetter,houseCall(7,1),'feast:laundry','feast:bed','rest','rest',
    [4,6].map(i=>[houseCall(i),'feast:bed','feast:pledge'+i,'rest','rest']),
    k,cook('pot','herb','herb'),'feast:pack',up,'feast:reserve7','feast:pledge7','rest','rest','feast:seat7'],
    check:c=>c.done('feast:round')&&!c.done('feast:eight')&&!c.has('feastLunch')&&c.f.stays===5&&c.f.members.length===3},
  {name:'A letter folded round a parcel',steps:[royalLetter,'feast:turn0',houseCall(4),'feast:bed','feast:pledge4','feast:settle'],
    check:c=>!c.f.letter.length&&c.has('herb',4)&&c.f.beds[0].extra},
  ...wheelTests,
  {name:'A whole perch for Orris',steps:['go:green','go:market','go:quay','go:angChair','angle:begin','angle:pagecast','angle:hookcork',
    'angle:wind','angle:true','angle:ice','go:quay','go:market','go:green','go:vine',up,'feast:sign','feast:seat1',k,
    'feast:addangWholecork','feast:undo',cook('pot','herb','angWholecork'),'feast:serve'],
    check:c=>c.f.calls[1]===1&&c.count('coin')===29&&!c.has('angWholecork')&&c.has('fish',2)},
  {name:'Watch bread at the inn',steps:['go:green','march:ask','march:start','go:vine',up,'feast:sign','feast:seat0',k,
    cook('fire','marchBiscuit',curd),'feast:serve'],
    check:c=>c.count('marchBiscuit')===1&&c.f.calls[0]===1&&c.f.renown===2},
  {name:'A parcel instead of a third supper',steps:[first,up,'feast:goodbye','feast:seat0',k,cook('ice',fig,grape),
    'feast:serve',up,'feast:goodbye','feast:seat0',k,cook('ice','herb','herb'),'feast:parcel',up,'feast:seat0'],
    check:c=>c.f.meals===3&&c.f.renown===6&&c.f.calls[0]===2&&c.f.sent[0]===0&&c.has('feastBrine')&&!c.f.parcel&&!c.f.replies[0]},
  {name:'Spring orders keep until summer',steps:[first,up,'feast:goodbye','feast:seat0',k,cook('ice',fig,grape),
    'feast:serve',up,'feast:goodbye','feast:seat0',k,Array(40).fill('rest'),cook('pot','herb','herb'),'feast:parcel',up,'feast:seat0'],
    check:c=>c.f.sent[0]===0&&c.f.parcel?.season==='summer'&&c.f.parcel.period===1},
  {name:'A personal order at an empty hatch',steps:['path:past','path:pastcell',start,'feast:seat0',k,'feast:ask','feast:prepare',
    'feast:undo','feast:undo','feast:prepare','feast:cookfoam','feast:serve'],check:c=>c.has('coreWax')&&c.f.calls[0]===1&&c.count('coin')===24},
  {name:'Fruit at the bottom of a full pack',steps:[start,'go:vine','go:green','go:market','go:pass','go:high','go:sun',
    'feast:findfeastDate','go:high','go:pass','go:market','go:green','go:coreOven','oven:startbread','job:nextcoreHoney','oven:fruitfeastGrape',
    'oven:shape0',Array(4).fill('oven:lip'),'oven:out'],check:c=>c.has('coreHare',3)&&c.count('feastGrape')===1},
  {name:'The innkeeper reserves a room for a waiting guest',steps:[
    'go:coreBoar','boar:name','boar:seatkiss','boar:meet','go:inn','go:green','boar:ask','boar:labour','go:market',
    'boar:ask','boar:labour','go:green','go:inn','go:coreBoar','boar:toast','boar:rooms','go:inn',
    first,up,'feast:short','feast:turn0','feast:bed'],
    check:c=>c.f.beds[0].i===0&&c.f.linger<0},
  {name:'Beer from the main with dinner',steps:['go:coreBoar','boar:name','boar:seattun','boar:start','go:inn',
    'go:green','boar:show','boar:duty','go:market','boar:show','boar:duty','go:quay','boar:show','boar:duty',
    'go:market','go:green','go:inn','go:coreBoar','boar:cash','go:inn',start,'feast:broach','feast:seat0',k,cook('fire','bread',curd),'feast:serve'],
    check:c=>c.f.cups===3&&c.f.calls[0]===1},
  {name:'A singer orders the wedding grapes',steps:['path:past','path:pastcourt',start,'feast:seat0',k,buy('salt'),cook('fire',grape,'salt'),'feast:serve'],check:c=>c.has('coreSheet')&&c.f.calls[0]===1},
  {name:'Nessa meets an old soldier',steps:['path:past','path:pastsiege',start,'feast:seat0',k,cook('pot','fish',cap),'feast:serve'],check:c=>c.has('coreSteel')&&c.f.calls[0]===1},
  {name:'A long shift and a hot meal',steps:['go:green','go:coreOven','oven:startbread','oven:shape0',Array(4).fill('oven:lip'),'oven:out',
    'go:green','go:vine',up,'feast:sign','go:feastHall','feast:crew0',up,k,cook('fire','coreHare',curd),up,'go:feastHall','feast:feedswap'],
    check:c=>c.f.groups[0]===1&&c.has('coreSteel')&&c.has('coreNail',2)},
  {name:'A circuit of all six gathering grounds',steps:[first,up,'feast:goodbye','feast:pressboard','go:vine','go:green','go:woods','go:fell','feast:findfeastRose',
    'go:sky','go:high','feast:findfeastSnow','go:sun','feast:findfeastDate','go:clock','feast:findfeastOnion',
    'go:sky','go:fell','go:woods','go:fen','go:under','feast:findfeastMussel','go:still','feast:findfeastPear',
    'go:court','go:free','go:vine',up,k,'feast:notes',cook('press','feastOnion','feastPear'),'feast:rack',
    'feast:addfeastDate','feast:undo',cook('foam','feastRose','feastSnow'),'feast:rack','feast:book'],
    check:c=>c.f.plate.key==='watch'&&c.f.rack.key==='cloud'&&c.has('feastDate',2)},
  {name:'Lost service and concentrated vinegar',steps:[start,'feast:seat0',k,'feast:ask',cook('ice','fish','fish'),'feast:serve',
    down,'feast:start'+grape,'rest','rest','rest','feast:jar0',k,cook('pot','feastSour',fig),'feast:pack',
    up,'feast:seat0','feast:leave'],check:c=>!c.f.renown&&c.has('feastLunch')&&!c.has('feastSour')},
  {name:'A bridge over the mail road',steps:[family,'feast:bridge','feast:purse','feast:back',k,up],
    check:c=>c.done('feast:bridge')&&c.done('feast:blind')&&c.has('feastPear',2)},
  {name:'A refuge for the lost',seed:92,steps:[family,'feast:haven','feast:purse'],
    check:c=>c.done('feast:haven')&&c.has('feastLunch',3)},
  {name:'Each guest twice',steps:[start,guests.flatMap((g,i)=>g[1].map(key=>{
    const d=recipe(key)
    return ['feast:seat'+i,k,buy(...d.input),cook(d.method,...d.input),'feast:serve',up,'feast:goodbye']
  }))],check:c=>c.has('feastStar')&&c.done('feast:book')&&c.f.renown===32},
  {name:'Fresh linen and a full house',steps:['go:green','go:market','buy:wood','buy:wood','go:green','go:vine','go:'+desk,'feast:sign',
    'feast:seat0',k,cook('fire','bread',curd),'feast:serve',up,'feast:expand','feast:bed','feast:favor0',
    'feast:seat1',k,cook('pot','fish','herb'),'feast:serve',up,'feast:bed','rest','rest','feast:turn0','feast:turn1','feast:laundry',
    'feast:seat2',k,cook('fire',cap,'herb'),'feast:serve',up,'feast:bed','rest','rest'],
    check:c=>c.done('feast:host')&&c.f.beds.every(b=>b===null)&&c.f.laundry},
  {name:'Crocks and the smoke cupboard',steps:['go:green','go:market','buy:wood','go:green','go:vine','go:'+desk,'feast:sign',
    'feast:seat0',k,cook('fire','bread',curd),'feast:serve',up,'feast:oven',k,down,'feast:start'+cap,'feast:start'+fig,'rest','feast:jar1','rest','feast:jar0',
    k,cook('smoke','fish','feastBrine',curd),'feast:pack'],check:c=>c.has('feastJam',2)&&c.has('feastBrine')&&c.has('feastLunch')&&c.f.known.includes('captain')},
]
export default {id:'feast',title:'The White Apron',needs:['path','angle','march'],guide:{at:'vine',text:'Buy the White Apron for a penny, serve the valley and taste three lost meals.'},places,items,init,scene,actions,journal,tick,tests}
