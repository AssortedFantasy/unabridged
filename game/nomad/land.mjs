import {fields,join,stocks,enough,describe,pay,grant,law,season,seasons,amount} from './camp.mjs'

// Columns are watershed lanes. The river moves one lane at flood. Stones,
// wells and seeded pasture survive descendants. The list is also the map key.
export const land=[
  ['Winter Wall',5,'stone','The oldest snow lies behind the wall, packed hard in oblongs where the builders took blocks to make houses. Voices travel along the cracks in it.'],
  ['Blue Spur',6,'rock','A strip of lapis runs along the ground. At the end of the ridge the stone is worn pale by the hands of people going over the edge.'],
  ['Goose Lake',8,'reed','From horseback the lake looks like a hole someone has blown in the clouds. Closer up there are eggs, blood and feathers all around it.'],
  ['The Antler Wood',6,'wood','The trees here lose their bark in spring. In the flakes you can read how high the deer have stood to reach the new buds.'],
  ['Nine Pots',7,'clay','Nine black cooking pots stand in a ring. Each is deep enough to cook a steer. Somebody has put out the spoons.'],
  ['Red Apron',9,'grass','A huge fold of red grass opens out below the hill. A path beaten flat as a floor goes down the middle, wide enough for two families to walk abreast.'],
  ['The Low Ford',8,'sand','The channels lie parallel like marks from a comb, some bright with water, some dry for a hundred years. In the lowest one a door has washed up.'],
  ['Mile of Bells',7,'grass','Once they hung a little bell here for every horse lost in the grass fires. The line glints away into the distance. Nobody thought to space them out.'],
  ['Blind Salt',4,'salt','With your eyes shut the glare goes on for a very long time. There are a dozen scarecrows on the salt with their faces turned in.'],
  ['Cloth City',5,'clay','A town embroidered on a vast sheet of white linen. As the wind passes under it a rise travels along the street and all the houses bow.'],
  ['Sedge Mouth',9,'reed','Reeds tall as a gate. In the green hush you can hear the little clicks of shells opening and closing in the stream.'],
  ['Horse Window',7,'rock','The far rim of the steppe has been cut out as neatly as a window in a wagon. If somebody stood in the next country you could shake hands with them.'],
  ['The land underneath',12,'ghost','The grass grows down and thickens in the air. Bones of departed animals come slowly overhead, leg after leg moving through the white roots.']
]
export const name=i=>land[i][0]
export const ordinary=land.slice(0,12).map((_,i)=>i)
const weather=['clear','dry wind','rain','snow','rain','lightning','clear','hard ice','mist','rain','long drought','snow','rain','locusts','rain','hard ice']
const storms=t=>weather[t%16]
const riverIndex=f=>[1,2,2,1,2,1,1,2][f.turn%8]
export const river=(f,i)=>i<12&&i%4===riverIndex(f)
const side=(f,i)=>i%4>=riverIndex(f)
function neighbours(f){
  const p=f.at
  if(p===12)return [f.last]
  const options=ordinary.filter(i=>Math.abs(Math.floor(i/4)-Math.floor(p/4))+Math.abs(i%4-p%4)===1)
  // River ferries, frost flats and clan tracks add edges without closing the exits.
  if(river(f,p))options.push(...ordinary.filter(i=>river(f,i)))
  if(season(f)===3&&p<4)options.push(0,3)
  if(f.flags.kites&&[1,7,9].includes(p))options.push(1,7,9)
  if(f.flags.loop&&[4,11].includes(p))options.push(4,11)
  if(f.flags.deep&&[0,6,8].includes(p))options.push(12)
  return [...new Set(options)].filter(i=>i!==p)
}
export const grassLimit=(f,i)=>land[i][1]+(f.wells.includes(i)?3:0)+(f.planted.includes(i)?3:0)
const zone=(f,i)=>{
  if(i===12)return 2
  const w=storms(f.turn), wet=river(f,i)
  let n=wet?2:0
  if(w==='rain')n++
  if((w==='dry wind'||w==='long drought')&&!wet&&!f.wells.includes(i))n-=w==='dry wind'?2:4
  if(w==='locusts'&&i>=4)n-=3
  if(w==='lightning'&&[5,7,11].includes(i)&&!f.flags.bells)n-=4
  if(season(f)===3&&!([0,3,9].includes(i)||f.sheds.includes(i)))n-=w==='snow'?2:4
  return n
}
export const grass=(f,i)=>Math.max(0,f.fields[i]+zone(f,i))
const numbers=f=>f.sheep+f.mares+f.oxen
const mouths=f=>Math.ceil(f.sheep/3)+Math.ceil(f.mares/2)+f.oxen
function weatherNote(f){
  return {
    clear:'Clear, warm nights.',rain:'Rain adds 1 grass.',snow:'Snow takes 2 grass outside shelter.',mist:'Mist lies low, the horses hold together.',
    'dry wind':'Dry wind takes 2 grass away from river and wells.','long drought':'Drought takes 4 grass away from river and wells.',
    'hard ice':'Hard ice takes 4 grass outside shelter.',locusts:'Locusts take 3 grass from the two southern rows.',
    lightning:f.flags.bells?'Bell riders are on fire watch.':'Lightning takes 4 grass at Red Apron, Mile of Bells and Horse Window.'
  }[storms(f.turn)]
}
export function crossing(f,i=f.at){
  const forage=grass(f,i)
  const eat=mouths(f)
  const available=forage+f.hay
  const used=Math.min(f.hay,Math.max(0,eat-forage))
  const lost=Math.min(numbers(f),Math.max(0,eat-available))
  const calves=f.focus==='oxen'?1:f.focus==='mares'?2:3
  const reward=lost===0&&f[f.focus]>=2&&f.turn%2===0?calves:0
  const milk=lost?0:Math.ceil(f.mares/2)+Math.min(f.oxen,2)
  const wool=lost?0:Math.ceil(f.sheep/3)
  return {eat,used,lost,reward,milk,wool,forage}
}
const verdict=(f,p)=>join([p.forage+' grass for '+p.eat+' mouths',p.used?p.used+' hay used':'',p.lost?'lose '+p.lost+' head':p.reward?'+'+amount(f.focus,p.reward):'safe'])
export function forecast(f){
  const x=crossing(f)
  return weatherNote(f)+' '+verdict(f,x)+'. '+(x.lost?'Protect the breeding herd first.':'Harvest '+x.milk+' milk and '+x.wool+' felt.')+
    ' Next, '+seasons[(f.turn+1)%4].toLowerCase()+', '+storms(f.turn+1)+'.'
}
export function moveHerd(c){
  const f=c.f
  const p=crossing(f)
  f.hay-=p.used
  const losses={}
  let missing=p.lost
  for(const k of ['sheep','mares','oxen'].filter(k=>k!==f.focus).concat(f.focus)){
    const n=Math.min(f[k],missing)
    if(n>0){
      f[k]-=n
      missing-=n; losses[k]=n
    }
  }
  f.milk+=p.milk; f.felt+=p.wool; f[f.focus]+=p.reward
  if(law(f,0))f.hay+=2
  if(f.flags.poles)f.hay+=2
  if(f.flags.hitch)f.hay+=Math.min(f.oxen,2)
  if(f.flags.cistern)f.milk+=2
  if(f.flags.fair&&p.lost===0)c.give('coin',3)
  if(f.flags.bellDebt&&f.milk>=3){ f.milk-=3; f.flags.bellDebt=false; c.log('Three pots go east in payment for the bell.') }
  if(f.flags.guard&&f.turn%4===3){ f.mares++; c.log('A remount comes home with a white patch under the saddle.') }
  if(f.flags.reedGift&&season(f)===0){ f.sheep+=2; c.log('Two russet lambs come out of the reeds to join you.') }
  for(const [i,x] of f.fields.entries()){
    const rest=2+(law(f,2)?2:0)+(river(f,i)?1:0)+(f.planted.includes(i)?1:0)
    const take=Math.min(p.eat,p.forage)
    f.fields[i]=i===f.at?Math.max(0,x-take):Math.min(grassLimit(f,i),x+rest)
  }
  f.grassCut=[]; f.visits=[]; f.hosted=[]; f.sport=[]
  const harvest=describe({milk:p.milk,felt:p.wool,[f.focus]:p.reward})
  c.log(p.lost?'A string of bare pickets in the morning. Missing from the tally · '+describe(losses)+'.':harvest?'The stock comes through. '+harvest+'.':'An empty fold at dawn. The ram keeper is still hiring hands.')
  if(numbers(f)>=28&&!f.flags.rich){
    f.flags.rich=true; c.mark('herd','Crossed the steppe with twenty-eight head'); c.give('nomadBell')
    c.log('The first animals arrive before the last ones have left. The smith makes you a big white bell to hang on the leading mare.')
  }
}
export function map(f){
  return [0,4,8].map(start=>join(ordinary.slice(start,start+4).map(i=>
    (i===f.at?'Here, ':'')+name(i)+' '+grass(f,i)+(river(f,i)?' ≈':'')
  ))).join('\n')+'\n\nNumbers give available grass. ≈ marks the river. Water runs north to south. You can follow it between all three rows. '+weatherNote(f)
}
export function ride(c,add){
  const f=c.f,p=f.at
  for(const i of neighbours(f)){
    const wet=i<12&&p<12&&side(f,p)!==side(f,i)&&season(f)!==3&&!f.flags.ford
    const cost=wet?3:0
    const hours=Math.max(1,3+cost+Math.max(0,f.oxen-2)-Number(law(f,1))-Number(c.done('road:wild'))-Number(f.talent==='scout'))
    const dx=i%4-p%4,dy=Math.floor(i/4)-Math.floor(p/4)
    const heading=i===12?'Below':p===12?'Up':Math.abs(dx)+Math.abs(dy)>1?'Trail':dx<0?'West':dx>0?'East':dy<0?'North':'South'
    add('to'+i,heading+' · '+name(i),{group:'On the move',hours,hint:verdict(f,crossing(f,i))+(cost?' · 3h for the ford':'')},()=>{
      f.at=i; f.last=p; f.page=''; f.seen[i]=true
      c.log(land[i][3])
      if(f.seen.every(Boolean)&&!f.flags.survey){
        f.flags.survey=true; c.mark('plain','Rode over and under the whole Sorrel Sea')
        c.give('nomadMap'); c.log('You sew the last patch onto your map under the flap where the sun will never find it.')
      }
    })
  }
}
export function herdText(f){
  return stocks(f)+'\n'+forecast(f)+'\n\nOne mouth per 3 sheep, 2 mares or 1 ox. Grazing consumes pasture, rested land recovers at least 2. Hay fills gaps. Mares and oxen give milk, sheep give felt. A pair in the chosen herd breeds at first grass and seedfall. Riding horses always travel separately.'
}
export function garden(c){
  if(c.f.planted.length>=6&&c.mark('garden','Drew a garden through half the steppe'))
    c.log('The bees can travel on your road now, a long stripe of dark purple from horizon to horizon.')
}
export function herd(c,add){
  const f=c.f,i=f.at
  for(const k of fields.slice(0,3))if(k!==f.focus)add('breed'+k,'Breed '+k,{group:'Breeding herd',hours:0,hint:'Lost last in a shortage. Gain '+(k==='mares'?2:k==='sheep'?3:1)+' at a safe spring or autumn crossing with a pair.'},()=>{
    f.focus=k; c.log('The herders move the '+k+' to the middle where the grass is longest.')
  })
  const group='Herds'
  if(i!==12&&!f.grassCut.includes(i))add('cut','Mow the hay meadow',{group,hours:3,disabled:f.fields[i]<2?'Need 2 standing grass':'',hint:'Take 2 grass now, gain 3 hay. Once per pasture this crossing.'},()=>{
    f.grassCut.push(i); f.fields[i]-=2; f.hay+=3
    c.log('At dusk you strip a handful of little green knives out of the seams of your trousers.')
  })
  add('weed','Dig up winter roots',{group,hours:4,hint:'Store 2 hay. Even the poorest household can do this.'},()=>{
    f.hay+=2; c.log('The mares will eat these if they have to. A small dog noses in beside you and chews one for pleasure.')
  })
  if(f.sheep<2)add('odd','Work for the ram keeper',{group,hours:6,hint:'Earn one sheep.'},()=>{
    f.sheep++; c.log('At the end of the day she sends an animal across with you. It has her expression.')
  })
  if(!f.wells.includes(i)&&i!==12)add('well','Dig a lined well',{group,hours:4,disabled:enough(f,{oxen:1,felt:2}),hint:'Need an ox. Spend 2 felt. Add 3 grass permanently and protect against drought.'},()=>{
    f.wells.push(i); f.felt-=2; f.fields[i]+=3; c.xp('craft',2)
    c.log('A hide bag comes up heavy on the third try. The boy on the rope is so excited he lets it go again.')
  })
  if(!f.planted.includes(i)&&i!==12)add('seed','Plant deep clover',{group,hours:2,disabled:enough(f,{milk:3}),hint:'3 milk for seed. Raise pasture limit by 3. Recover 1 more grass at rest.'},()=>{
    f.planted.push(i); f.milk-=3; c.xp('wild',2); c.log('The seed is small enough to stick in your fingerprints. You shake it out along the old paths.')
    garden(c)
  })
  if(!f.sheds.includes(i)&&![0,3,9,12].includes(i))add('shed','Raise a windbreak',{group,hours:2,disabled:enough(f,{felt:3}),hint:'Spend 3 felt. Permanent winter shelter.'},()=>{
    f.sheds.push(i); f.felt-=3; c.log('Three long fences, open south. A dog and her litter move in immediately.')
  })
  add('trade','Exchange livestock and supplies',{group,hours:0},()=>{
    f.page='market'; c.log('A man on a spotted donkey sets his sandglass on its end. You have until the last grain drops.')
  })
}
export function market(c,add){
  const f=c.f
  for(const [id,label,price,gifts,inventory,goods,text] of [
    ['mare','Buy a brood mare',{}, {mares:1},{coin:c.done('road:queen')?6:4},{},'She already knows the way to your camp.'],
    ['ox','Buy an ox',{}, {oxen:1},{coin:5},{},'It is a long time since the ox was a calf but he still has the same heavy curls.'],
    ['swap','Trade 3 sheep for 2 mares',{sheep:3},{mares:2},{},{},'Both mares are white behind the ears.'],
    ['yoke','Trade two mares for an ox',{mares:2},{oxen:1},{},{},'It takes some time to find a harness large enough.'],
    ['butter','Make travel bread',{milk:2},{},{},{bread:2},'You brush them with melted butter and slide them into a bag.'],
    ['cloth','Press a bolt of cloth',{felt:2},{},{},{cloth:1},'A length of soft grey as long as you are tall.'],
    ['hide','Sell a yearling',{mares:1},{},{},{coin:c.done('road:queen')?5:3},'You keep your hand on her neck while the count is made.'],
    ['pack','Pack dried fish',{}, {hay:4},{fish:1},{},'You feed the drovers the fish, and put their share of grain on the cart.']
  ]){
    const hint=[describe(price),describe(gifts)||describe(goods)].filter(Boolean).join(' → ')
    add(id,label,{group:'Barter',cost:inventory,disabled:enough(f,price),hint},()=>{
      pay(f,price); grant(f,gifts)
      for(const [k,n] of Object.entries(goods))c.give(k,n)
      c.log(text)
    })
  }
}
