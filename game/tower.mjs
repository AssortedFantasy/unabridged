import {yards,plan,settle,factoryText,factory} from './tower/guild.mjs'
import {works} from './wright/local.mjs'
// Places towerTell (enter from sun), towerRoof, towerTable. Items towerLens, towerSeed,
// towerCrown, towerBook. Milestones tower:city, split, accord0..2, babel, river, stars,
// diaspora, fourth, green, market, boat, host, alphabet. Reads road outcomes and roadFan.
const city='towerTell', roof='towerRoof', table='towerTable'
const ids=['NW','N','NE','W','E','SW','S','SE']
const slots=ids.map((_,i)=>i)
const soils=['ridge','loam','salt','loam','ridge','clay','clay','salt']
const sill=[2,0,1,0,2,1,1,0]
const near=[[1,3],[0,2],[1,4],[0,5],[2,7],[3,6],[5,7],[4,6]]
const spokes=[1,3,4,6]
const plots=['The lion','Seep','Boat hill','The button','Red slope','Reed bed','Old pit','Long mirror']
const trades={
  dates:['Grove',2,0,'5 grain when wet, 1 when dry. +2 on loam, +1 per adjacent court. Yield falls with salt.'],
  oven:['Kiln',2,1,'3 brick, +2 on clay, +1 when dry and +1 beside another kiln.'],
  court:['Court',4,-1,'Room for 3 more families. No workers needed. Feeds adjacent groves with compost.'],
  school:['School',3,2,'2 tablets, +1 on a ridge and +1 per adjacent court.'],
  shop:['Caravanserai',4,2,'2 coins, +2 on the salt pans and +1 per adjacent kiln. Bring a ford fan for 2 more.'],
  reed:['Reed marsh',2,0,'2 grain and 1 tablet when wet. A working wet marsh washes salt from itself and adjacent groves.']
}
const kinds=Object.keys(trades)
const people=['Ada the gardener','Tum the mason','Ket the scribe']
const types=['grain','brick','tablets','coin']
const count=(f,b)=>f.lots.filter(x=>x.use===b).length
const room=f=>4+(f.dorm?2:0)+3*count(f,'court')+(f.patron===2?1:0)+(f.end==='diaspora'?6:0)
const levels=[2,1,1,0,2,0]
const dialects=['Rush','Hammer','Curtain']
const names=['The Doe of Boundaries','Father Vessel','Noon at Dinner']
const joined=(a)=>a.join(' · ')
const list=(a)=>a.length?a.join(', '):'none'
const print=(obj)=>Object.entries(obj).filter(([,n])=>n).map(([k,n])=>n+' '+k).join(', ')
const need=(f,obj)=>{
  const lacking=Object.fromEntries(Object.entries(obj).map(([k,n])=>[k,Math.max(0,n-f[k])]))
  return print(lacking)?'Need '+print(lacking):''
}
function levy(f,obj){ for(const [k,n] of Object.entries(obj))f[k]-=n }
const sign=n=>n>0?'+'+n:String(n)
const turn=f=>f.pulse%levels.length
const flood=f=>Math.min(2,levels[turn(f)]+(f.fly?1:0)+(f.patron===0?1:0)+(f.pump?1:0)+(f.accord[0]===1?1:0)+(f.end==='river'?2:0))
function water(f){
  const wet=slots.map(()=>false)
  const queue=spokes.slice()
  const tide=flood(f)
  for(let i=0;i<queue.length;i++){
    const k=queue[i], p=f.lots[k]
    if(wet[k]||!p.cut||p.closed||p.sill>tide)continue
    wet[k]=true; queue.push(...near[k])
  }
  return wet
}
const tongue=f=>f.pulse%3
// An edict becomes redundant the moment the last guild has a translator.
// Old cities with all three dictionaries cease paying at their next harvest.
function finishEdict(c){
  const f=c.f
  if(f.pact&&f.lex.every(Boolean)){
    f.pact=''
    c.log('The last interpreter signs on. The clerk turns the edict over and gives the children the blank side. No more tablets go to enforcement.')
  }
}
const known=(f,g)=>g===-1||f.height<3||g===tongue(f)||f.lex[g]||f.pact==='edict'||f.end==='fourth'
function ledger(c){
  const f=c.f,wet=water(f)
  const workers=f.order.slice(0,f.pop)
  const flush=slots.filter(i=>workers.includes(i)&&wet[i]&&f.lots[i].use==='reed')
  const clean=slots.map(i=>(f.measure&&(i===1||i===3))||f.end==='river'||f.accord[0]===0||flush.some(j=>i===j||near[i].includes(j)))
  const totals={grain:0,brick:0,tablets:0,coin:0}
  const rows=f.lots.map(({use,salt},i)=>{
    if(!use)return 'vacant'
    if(use==='court')return '3 beds'
    if(!workers.includes(i))return 'idle'
    const local=b=>near[i].filter(j=>f.lots[j].use===b).length
    const gain={}
    switch(use){
      case 'dates':
        gain.grain=Math.max(0,(wet[i]?5:1)+(soils[i]==='loam'?2:0)+local('court')-salt*2)
        break
      case 'oven': gain.brick=3+(soils[i]==='clay'?2:0)+(wet[i]?0:1)+(local('oven')?1:0); break
      case 'school': gain.tablets=2+(soils[i]==='ridge'?1:0)+local('court'); break
      case 'shop': gain.coin=2+(soils[i]==='salt'?2:0)+local('oven')+(c.has('roadFan')?2:0)+(c.done('road:merchant')?1:0); break
      case 'reed': gain.grain=wet[i]?2:0; gain.tablets=wet[i]?1:0
    }
    const mismatch=!known(f,trades[use][2])
    for(const key in gain){
      if(mismatch)gain[key]=Math.floor(gain[key]/2)
      totals[key]+=gain[key]
    }
    return (print(gain)||'no yield')+(mismatch?' (half)':'')
  })
  if(f.patron===1)totals.brick+=2
  if(f.accord[1]===0)totals.brick+=4
  if(f.accord[1]===1)totals.grain+=4
  if(f.accord[2]===0)totals.tablets+=3
  if(f.accord[2]===1)totals.coin+=5
  if(f.host)totals.grain+=2
  if(f.boat)totals.coin+=2
  if(f.alphabet)totals.tablets++
  if(f.end==='stars')totals.brick+=6
  if(f.end==='diaspora')totals.coin+=count(f,'court')*3
  if(f.pact==='edict'&&!f.lex.every(Boolean))totals.tablets=Math.max(0,totals.tablets-1)
  const eat=f.pop+(f.pump?1:0)+(f.accord[1]===0?2:0)
  const run=plan(c,workers)
  const spare=f.grain+totals.grain-eat-(run?.open?run.price.grain||0:0)
  const growth=spare<0&&f.pop>2?-1:spare>=4&&f.pop<room(f)&&f.gates?1:0
  return {wet,clean,rows,totals,eat,growth,spare,workers,run}
}
function prospects(f,x){
  return joined(types.map(k=>sign(x.totals[k]-(k==='grain'?x.eat:0)-(x.run?.open?x.run.price[k]||0:0))+' '+k))+
    (x.spare<0?' · famine':'')+(x.growth?' · '+sign(x.growth)+' family':'')
}
const seasons=[
  'The little children go out with boxes to catch the first water. One comes in with a small green frog, which nobody here has a name for.',
  'A washing line floats straight out in the wind. The dresses on it seem to be swimming up the sky.',
  'Rough brown cakes dry at the street corners. You are invited to admire a baby whose skin smells very strongly of cumin.',
  'A line of grit gathers against every doorstep. In the quiet before dawn there are brooms going all up and down the street.',
  'For a brief, ridiculous hour a heron insists the town is hers. Two of the elders are inclined to agree.',
  'They load the night carts at dusk. Each donkey has a little moon drawn on its crupper to keep the next donkey from stumbling.'
]
function harvest(c,x){
  finishEdict(c)
  settle(c,x.run)
  const f=c.f
  for(const k of types){
    if(k==='coin'){ if(x.totals[k])c.give('coin',x.totals[k]) }
    else f[k]+=x.totals[k]
  }
  f.grain=Math.max(0,x.spare); f.pop+=x.growth
  for(const [i,p] of f.lots.entries()){
    if(x.clean[i]||!x.wet[i])p.salt=0
    else if(p.use==='dates'&&x.workers.includes(i))p.salt=Math.min(3,p.salt+1)
    // The survey above describes the crop coming in. Even a gate on
    // a dry channel changes position before the next water survey.
    if(p.swing)p.closed=!p.closed
  }
  c.log(seasons[turn(f)]+' '+prospects(f,x)+'.')
  if(x.spare<0)c.log(f.pop===2&&!x.growth?'The last two households eat seed from the emergency jars.':'One family leaves for Ibis Gate with a blanket full of pots.')
  if(x.growth>0)c.log(c.pick(['A family of ferrymen arrives on foot, still carrying the poles.','The woman who kept the inn at Mile Nine has come with the whole inn, in pieces.','A wheelwright rolls a pair of new wheels into town. Her children are hopping along inside.']))
  f.pump=false; f.pulse++
  if(f.pulse%2===0&&f.event<0){
    if(!f.deck.length)f.deck=events.map((_,i)=>i)
    f.event=f.deck.splice(c.rand(f.deck.length),1)[0]
    c.log(events[f.event][0])
  }
  if(x.wet.every(Boolean)&&!f.green){
    f.green=true; c.give('towerSeed'); c.mark('green','Brought the well to every district')
    c.log('The eight ditches meet. For the first time in twelve thousand years the lake bed flowers all at once. You save a seed the size of a duck egg.')
  }
}
const events=[
  ['A man in a leather boat sails out of the dunes. Far inland behind him is the sound of a large wave. “There’s still time to sell,” he says.',
    ['Buy his chart',{grain:2},{tablets:4},'He draws the sea at three depths, one of them well over your head.'],
    ['Sell him a landing',{brick:2},{grain:5},'He beaches the boat on the landing, sets a cloth and serves nine kinds of pickle.']],
  ['A row of children have tied themselves together at the wrists. They want a street with no carts on it.',
    ['Pave a street for play',{brick:3},{tablets:5},'Chalk letters spring up overnight. Ket copies them, including the more candid assessments of her teaching.'],
    ['Move the stalls outside',{}, {grain:3},'The grocers leave a pile of squash behind for the children to bowl with.']],
  ['The clay head of a king has turned up in a melon patch. His deep grumbling is spoiling the fruit.',
    ['Give him a funeral',{grain:3},{brick:6},'Three courtiers arrive to build a tomb. When the groaning stops they leave the bricks and go home.'],
    ['Ask him his name',{}, {tablets:2},'He was once the owner of an impressive number of sheep. The list takes most of the night.']],
  ['Ibis Gate wants a measure. If their barley and yours differ again a magistrate will have to come in person.',
    ['Standardise the jar',{tablets:2},{coin:9},'The magistrate buys her jars back at the new rate.'],
    ['Put it to the bakers',{}, {grain:4},'A loaf is a loaf. Four disinterested parties stay to test this assertion.']],
  ['Two bricklayers have boarded up the stairs. One had a dream of falling. The other is his mother.',
    ['Double the parapet',{brick:4},{tablets:4},'She leans on it quite hard and suggests several small improvements.'],
    ['Reassign both to the pits',{}, {brick:2},'They come up arguing about the risk of subsidence.']],
  ['A column of ants is taking the shortest route from well to storehouse. The surveyors are out with string.',
    ['Set them a feast',{grain:2},{brick:4,tablets:2},'The ants carry away half the spoil from the test boring.'],
    ['Map a road by their spoor',{}, {tablets:1},'From the tower the new road looks like a crack in a cup.']]
]
function incidents(c,add){
  const f=c.f,e=events[f.event]
  if(!e)return
  for(const [i,[label,price,grant,text]] of e.slice(1).entries()){
    add('event'+i,label,{group:'Petition',disabled:need(f,price),hint:(print(price)?'Spend '+print(price)+'. ':'')+'Receive '+print(grant)+'.'},()=>{
      levy(f,price)
      for(const [key,n] of Object.entries(grant))if(key==='coin')c.give('coin',n);else f[key]+=n
      c.log(text); f.event=-1
    })
  }
}
function site(c,add,x){
  const f=c.f,i=f.site,p=f.lots[i]
  const group='Earthworks'
  add('back','Return to the city plan',{hours:0,group},()=>{
    f.site=-1; c.log('You spread the plan over the lid of the well.')
  })
  const change=(id,label,price,hours,hint,act)=>add(id,label,{group,hint:(print(price)?print(price)+'. ':'')+hint,disabled:need(f,price),hours},()=>{
    levy(f,price); act()
  })
  if(!p.cut)change('cut','Cut a channel',{brick:1},2,'Admits water from any wet neighbour or the central well.',()=>{
    p.cut=true; c.log('Somebody has put a tiny model boat at the upper end to show which way the fall runs.')
  })
  else{
    if(p.closed)change('open','Reopen the channel',{},1,'Admit water at the existing sill. No brick needed.',()=>{
      p.closed=false; c.log(water(f)[i]?'A dozen small fish go through the gate backwards.':'You lift the gate. A lizard sits down where the water ought to be. Check the sills and gates all the way back to the well.')
    })
    else change('stop','Close the channel',{},1,'Dry ground clears salt at harvest. Downstream plots may dry too. Reopen without brick.',()=>{
      p.closed=true; c.log('You ram the stop gate home. The ditch stays in place.')
    })
    if(p.swing==null){
      const machinery=works(c,'lift')||works(c,'water')
      change('balance','Fit a counterweight',machinery?{}:{brick:2,tablets:1},3,
        (machinery?'The local Open Bench crew supplies the parts. ':'')+'The gate switches between open and closed after each harvest. Set it by hand or lock it to pause the cycle.',()=>{
          p.swing=true
          c.log('Tum hangs a clay lion over the channel by its tail. He gives you the end of the string. “When the harvest bell rings, pull.”\n\nA little girl with a gap in her teeth takes it from you. “I live here,” she explains.')
        })
    }else change('swing',p.swing?'Lock the gate in place':'Release the counterweight',{},0,
      p.swing?'Keep this setting through harvest.':'Reverse the gate after every harvest.',()=>{
        p.swing=!p.swing
        c.log(p.swing?'The pin comes out. The lion hangs free.':'You drive a pin through the wheel. The girl puts her hat on the lion.')
      })
  }
  if(p.sill>0)change('dig','Lower the sill',{},5,'Reduce the water level needed by 1. Recover 1 brick.',()=>{
    p.sill--; f.brick++; c.xp('craft')
    c.log(p.sill?'The pick brings up alternating bands of red and green clay.':'You hit a bed of fossil oysters. Even low water can pass this sill.')
  })
  if(p.salt)change('wash','Scrape off salt',{},3,'Recover 1 salt and restore the soil.',()=>{
    p.salt=0; c.give('salt'); c.log('The white crust comes away whole. A pie the size of a field.')
  })
  if(p.use){
    if(p.use!=='court'&&f.order[0]!==i)change('first','Staff this site first',{},0,'One family works each productive plot, in roster order.',()=>{
      f.order=[i,...f.order.filter(k=>k!==i)]; c.log('You shift a peg to the head of the board.')
    })
    add('clear','Dismantle '+trades[p.use][0],{group,hours:3,disabled:p.use==='court'&&room(f)-3<f.pop?'Families still live here':'',hint:'Recover 1 brick. Channels remain.'},()=>{
      f.order=f.order.filter(k=>k!==i); f.brick++; p.use=''
      c.log('A line of handcarts takes the soundest pieces back to the yard.')
    })
  }else for(const b of kinds){
    const [name,cost,g,hint]=trades[b]
    add('build'+b,'Build '+name+' · '+cost+' brick',{group:'District works',hours:3,disabled:need(f,{brick:cost}),hint:hint+(f.height>=3&&g>=0?' '+dialects[g]+' speakers.':'')},()=>{
      f.brick-=cost; p.use=b
      if(b!=='court')f.order.push(i)
      c.log([
        'Ada sets the first suckers at an angle and gives them little hats of woven rush.',
        'By nightfall the sky has a red lining.',
        'Three doorways around one pool of shade. The tenants have already planted a fig tree.',
        'Ket gives each pupil a cube of clay. They have until it dries to invent a letter.',
        'The water trough has a step at the end for short horses.',
        'One heron, then another. The reeds shake with arguments about fish.'
      ][kinds.indexOf(b)])
    })
  }
}
function commerce(c,add){
  const f=c.f
  const group='Provisioning'
  add('labour','Press bricks by hand',{group,hours:5,hint:'Make 2 brick, or 3 at craft rank 3.'},()=>{
    const n=c.rank('craft')>=3?3:2
    f.brick+=n; c.xp('craft'); c.log('You lift the mould by the ears. '+n+' brick for the yard.')
  })
  add('forage','Comb the dunes',{group,hours:5,hint:'Gather 3 grain, or 5 at wild rank 3.'},()=>{
    const n=c.rank('wild')>=3?5:3
    f.grain+=n; c.xp('wild'); c.log('A brittle little grass has rolled itself into a ball to travel. You thresh '+n+' grain out of it.')
  })
  if(f.brick<10)add('import','Import 5 brick',{group,cost:{coin:4}},()=>{
    f.brick+=5; c.log('The wagoner points out five thumbprints in the clay. Her children.')
  })
  add('ration','Empty a bread basket',{group,cost:{bread:1},hint:'Add 3 grain to city stores.'},()=>{
    f.grain+=3; c.log('Ada breaks the loaf into broth.')
  })
  if(f.grain>=6)add('mill','Mill 6 grain for the road',{group,hours:2,hint:'Bake 2 bread.'},()=>{
    f.grain-=6; c.give('bread',2); c.log('Two hot flat loaves, one for either hand.')
  })
  if(count(f,'shop')){
    const grant=c.done('road:queen')?14:c.done('road:canal')?12:9
    add('freight','Send 6 brick to the horse kingdoms',{group,hours:6,hint:'Earn '+grant+' coins. Lather pays extra for forts and the towns for canals.',disabled:need(f,{brick:6})},()=>{
      f.brick-=6; c.give('coin',grant); c.mark('market','Opened the horse road across the dunes')
      c.log(c.done('road:queen')?'A bay officer checks the brick against a diagram of a watchtower.':c.done('road:canal')?'The lock keepers take delivery at the Cup.':'An enormous grey gelding in a straw hat counts out the money with his lips.')
    })
    add('train','Take the freight train to Penny Fold',{group,hours:c.has('roadFan')?5:10,hint:'Opens a return route from Penny Fold.'},()=>{
      f.train=true; c.move('roadFold'); c.log('You wake in the smell of damp fleece, with a stamp on your forehead that says “This way up”.')
    })
  }
}
const stages=[
  [4,0,3,'The storey of rats','The tower begins with a little square of earth kept empty while the streets crowd in. Tum lays the first brick and lifts it again to let a beetle out. By sunset rats are living on the first floor.'],
  [6,1,4,'The storey of wind','The city sends up washing, singers, an old man with a kite. Tum sleeps on the edge with his bad ear to the wind and wakes up hearing music.'],
  [9,2,5,'The storey of tongues','Tum calls down for a basket of mortar. Ada sends up a bowl of fish. He calls again. She bursts into tears.\n\nBy the time you reach the ground there are three languages in the market. The little children have begun a fourth with their hands. The foreman’s staff will pass from guild to guild at harvest. Until someone translates, the other two will do half a day’s work trying to make out the orders.'],
  [11,3,6,'The storey of doors','Three door frames stand up in the night. The carpenters deny all knowledge of them. Through each one you can see a long table set for four. Someone keeps turning the empty chair to face you.'],
  [14,4,7,'The storey of dusk','At street level the lamps have come on. At your shoulder the sun is the size of a wagon wheel. You walk down the western stairs and see the same boy light the same lamp nine times.'],
  [18,6,8,'The storey of hands','Tum lays his trowel on the parapet. A hand comes out of the blue and takes it. For a long minute you can hear the scrape and tap of somebody laying a city on the other side. Then the trowel comes back.']
]
const support=f=>f.accord.filter(a=>a>=0).length+f.truss
function requirements(f){
  if(f.height>=stages.length)return ''
  const [brick,tablets,pop]=stages[f.height]
  return f.pop<pop?'Need '+pop+' families':f.height>=4&&support(f)<f.height-3?'Need '+(f.height-3)+' supports from trusses or divine accords':need(f,{brick,tablets})
}
function council(c,add){
  const f=c.f, group='Council'
  if(!f.host)add('host','Give Ada the spare keys',{group,disabled:!count(f,'court')?'Build a court':need(f,{grain:6}),hint:'Spend 6 grain to shelter refugees. They bring 2 grain each harvest.'},()=>{
    f.host=true; f.grain-=6; c.xp('heart',2); c.mark('host','Gave a courtyard to the people of the dust')
    c.log('“They told me to bring the people who could work,” says Ada. “So here are the people who could work.” Six old women sit down. They spend the afternoon sorting seeds by the sound they make in the bowl. One is Ada’s mother. They don’t speak until the others have gone.')
  })
  if(!f.boat)add('boat','Build Tum’s boat on Boat Hill',{group,disabled:!f.lots[2].cut||!water(f)[2]?'Run water to NE':need(f,{brick:5}),hint:'Spend 5 brick for a floating market. Earn 2 coins per harvest.'},()=>{
    f.boat=true; f.brick-=5; c.xp('craft',2); c.mark('boat','Launched a brick boat on the desert')
    c.log('For two days the boat sits quietly on the bottom. At noon on the third Tum remembers to take out the scaffolding. It comes up like a cork under a duck. “I promised my husband I’d build us a house that could follow the water.” He points out a pair of sandals set side by side in the stern.')
  })
  if(!f.alphabet)add('alphabet','Print Ket’s left-handed primer',{group,disabled:!count(f,'school')?'Build a school':f.height<3?'Raise the third storey':need(f,{tablets:4}),hint:'Spend 4 tablets. Earn one extra tablet per harvest.'},()=>{
    f.alphabet=true; f.tablets-=4; c.mark('alphabet','Learned the alphabet of gestures')
    c.log('The picture of a hand is a hand. The picture of two hands making the shape of a roof means “ours”. Ket teaches you to say it, then raises a finger in the space beneath the roof. “That’s the one who isn’t here yet.”')
  })
  if(f.host&&f.boat&&f.alphabet&&!f.secret)add('joint','Seat a fourth delegate',{group,hours:0},()=>{
    f.secret=true
    c.log('Ada’s mother, Tum’s husband and Ket’s class have something in common. None of them ever learned to read. They send a girl called Let who can tell the whole story of the tower in her hands. Her last gesture turns both hands palm outwards. “Nobody owns the roof.” '+(f.end?'The roof has been promised away. Let keeps her seat.':'A fourth future opens at the top of the tower.'))
  })
  if(c.done('road:wild')&&!f.pony)add('pony','Welcome the yellow stallion',{group,hours:0},()=>{
    f.pony=true; f.brick+=6; f.grain+=8
    c.log('The wild horses are travelling. Oto’s husband drops off a dozen panniers they found on the road. Six brick and eight grain, all marked with a little crown.')
  })
}
function town(c,add,x){
  const f=c.f
  if(f.site>=0)return site(c,add,x)
  if(f.menu){
    add('back','Return to the city plan',{hours:0},()=>{f.menu=''; c.log('The surveyor rolls the cords back onto the pegs.')})
    if(f.menu==='guild')return factory(c,add)
    if(f.menu==='trade')return commerce(c,add)
    if(f.menu==='council')return council(c,add)
    for(const i of slots){
      const p=f.lots[i]
      add('lot'+i,ids[i]+' · '+plots[i],{group:'Choose a district',hint:soils[i]+', sill '+p.sill+' · '+channel(p,x.wet[i])+' · '+(p.use?trades[p.use][0]+' · '+x.rows[i]:'vacant'),hours:0},()=>{
        f.site=i; f.menu=''; c.log('You stake out the boundaries of '+plots[i]+'.')
      })
    }
    return
  }
  const group='City plan'
  if(yards(c))add('guild','Gate workshops',{group,hours:0,hint:'Unload goods, start export production or equip the city.'},()=>{f.menu='guild';c.log('The workshop is built across the line where the paving gives out.')})
  add('harvest','Call harvest '+(f.pulse+1),{group,hours:12,hint:prospects(f,x)+'. With immigration open, a spare bed and 4 grain left over bring in a family. Only harvest advances city time.'},()=>harvest(c,x))
  for(const [key,label,hint] of [
    ['plan','Survey and build','Cut channels, till salt, set the work roster and develop the eight districts.'],
    ['trade','Supplies and caravans','Make brick or gather grain by hand. Trade at a caravanserai.'],
    ['council','Meet the founders',f.secret?'Let now holds the fourth seat.':'Help Ada, Tum and Ket.']
  ])add(key,label,{group,hint,hours:0},()=>{
    f.menu=key; c.log(key==='plan'?'North at the top. The well feeds N, W, E and S. Water runs between open channels sharing an edge, if both sills are at or below the flood level.':key==='trade'?'Ada blows the dust off the scales.':'The founders sit on the well curb with their feet dangling in the dark.')
  })
  add('climb',f.height?'Climb the Tower of Babel':'Lay out the Tower of Babel',{group,hours:1,hint:'Raise the six storeys overlooking the desert.'},()=>{
    c.move(roof); c.log(f.height?'The shadow of your city falls in stripes through the stairs.':'Tum marks the limits of the sky with a thread.')
  })
  if(!f.pump&&flood(f)<2)add('pump',f.fly?'Help the flywheel turn the screw':'Turn the water screw',{group,hours:2,hint:'Raise the water by 1 for this harvest. Workers need 1 extra grain.'},()=>{
    f.pump=true; c.log('A low groan from the well. A boy leaning over the lip takes off his hat and bows to it.')
  })
  add('gate',f.gates?'Close immigration':'Invite new families',{group,hours:0,hint:'Controls growth. Hungry families may still leave.'},()=>{
    f.gates=!f.gates; c.log(f.gates?'A blue flag goes up over the gates.':'A notice goes up at the last watering place.')
  })
  incidents(c,add)
}
const roots=[
  ['ul','va','si','dom','ri','tu'],
  ['kar','em','ut','bu','esh','ak'],
  ['sai','od','lu','na','fen','oe']
]
const gloss=['water','body','name','shelter','give','erase']
// Words zero to two are nouns. Hammer gives its verb first. Curtain reads backwards.
const sentences=[
  ['A jug marked UL and a birthcloth marked VA. On the stone, “si dom” under a genealogy. It says “shelter the name”. On a spout, “ul ri” invites you to give water. A scratched-out grave still reads “si tu”.',
   'Rush puts the thing first. ul water, va body, si name. dom shelter, ri give, tu erase.'],
  ['The potters chant “bu em” when they wrap up a body and “esh ut” when they give it a name. On the drain plug is a command to erase water, “ak kar”.',
   'Hammer starts with the deed. kar water, em body, ut name. bu shelter, esh give, ak erase.'],
  ['The cloth must be read from the far side. On the outside you see “na sai” for sheltering water, “fen od” for giving a body, “oe lu” for erasing a name. Speak the outside order at table.',
   'Curtain speaks the deed first at table. sai water, od body, lu name. na shelter, fen give, oe erase.']
]
const demands=[
  ['She has the face of a doe and the hands of a surveyor. Every sip she takes moves the table a little farther away. “I have measured every shore since the world began. Offer me rest. Shelter the water or erase the name.”',
   [0,3,{brick:5},'Protect the reservoir','Salt will never build up. Give up 5 brick for the lining.','The Doe unbuckles her measuring chain. You lay it in the wall. When the water tries to turn to salt it finds the boundaries so minutely described that it has nowhere to begin.'],
   [2,5,{tablets:3},'Remove the river’s name','All floods rise by 1. Surrender 3 tablets.','The river comes off the maps in long blue strings. Clouds begin to gather over the blank. The Doe goes home with ink on her hands.']],
  ['A warm brown pot fills the second chair. Inside, three hundred thousand feet patter on a floor. “I carry the people who will live here later. I need something to put them in. Give a body or shelter a name.”',
   [1,4,{grain:6},'Feed the unborn workers','Spend 6 grain. They make 4 brick and eat 2 extra grain each harvest.','The smell of fresh bread escapes the jar. Early tomorrow, in an alley nobody remembers building, a gang of children in oversized hats will set up their first brick mould.'],
   [2,3,{tablets:5},'Bind the family rolls','Spend 5 tablets. The fields of your descendants contribute 4 grain per harvest.','For every living person you leave room for a thousand more. The white spaces on the rolls begin to fill up with a close, fine writing like rows of wheat seen from a hill.']],
  ['A square of very bright sunlight rests on a plate. Its fork and knife keep cutting long after the food is gone. “Give me water to wash these things. Or erase my body, that I may never eat again.”',
   [0,4,{grain:8},'Pour the harvest beer','Spend 8 grain. Noon leaves 3 written prophecies every harvest.','When the plate is empty three rings of foam remain on the wood. Ket reads them aloud. “A dark man will come. A young woman will go. Beware of geese.” She has hopes for the next batch.'],
   [1,5,{brick:7},'Build an empty shrine','Spend 7 brick. Pilgrims leave 5 coins every harvest.','You build the shrine where shadow never falls. Noon steps inside. There is no change in the light. After a while you see that the knife and fork lie still.']]
]
function speak(c,add){
  const f=c.f,g=f.god
  add('rise','Leave the table',{hours:0},()=>{
    f.phrase=[]; f.offer=-1; f.god=-1; c.move(roof)
    c.log('The chair goes on talking to the tablecloth for a moment after you stand.')
  })
  if(g<0){
    for(const i of [0,1,2])add('guest'+i,names[i],{group:'Guests',hours:0,hint:dialects[i]+(f.accord[i]>=0?' · '+demands[i][1+f.accord[i]][3]:'')},()=>{
      f.god=i; c.log(demands[i][0])
    })
    return
  }
  const group=dialects[g]
  add('change','Change seats',{hours:0},()=>{
    f.god=-1; f.phrase=[]; f.offer=-1; c.log('The legs of the chair scrape the sky.')
  })
  if(f.accord[g]>=0)return
  if(f.offer>=0){
    const [,,price,title,hint,text]=demands[g][1+f.offer]
    add('seal',title,{group,disabled:need(f,price),hint},()=>{
      levy(f,price); f.accord[g]=f.offer; f.offer=-1; f.lex[g]=true; c.xp('lore',2)
      c.log(text+' You can now translate '+dialects[g]+'.'); c.mark('accord'+g,title); finishEdict(c)
    })
    add('no','Refuse the terms',{group,hours:0},()=>{
      f.offer=-1; c.log('Your host pours the wine back into the jug.')
    })
    return
  }
  if(f.phrase.length)add('undo','Start over',{hours:0,group},()=>{f.phrase=[]; c.log('You clear your throat.')})
  roots[g].forEach((word,i)=>add('say'+i,word,{hours:f.phrase.length?1:0,group,hint:f.lex[g]?gloss[i]:''},()=>{
    f.phrase.push(i)
    if(f.phrase.length<2){ c.log('“'+word+' …”'); return }
    const [noun,verb]=g?f.phrase.slice().reverse():f.phrase
    const match=demands[g].slice(1).findIndex(([n,v])=>n===noun&&v===verb)
    const spoken=f.phrase.map(k=>roots[g][k]).join(' ')
    f.phrase=[]
    if(match<0){
      c.log('“'+spoken+'.” '+(noun>2||verb<3?'The words catch in the wrong order.':'You offered to '+gloss[verb]+' the '+gloss[noun]+'.')+' Your host shakes a head, or something like a head.')
    }else{
      f.offer=match; c.log('“'+spoken+'.” A hand turns over a little card. '+demands[g][1+match][4])
    }
  }))
}
const futures={
  stars:['Hand over the city keys','Two divine accords. Gain 6 brick per harvest and open stairs to the Blue Stair.','towerCrown','The city above tips slowly over like a great ship turning turtle. Its streets fit between yours. Every man and woman in the city is met at the door by a god in working clothes. They will take it in turns to rule. Tum and his god sit for a long time in the doorway arguing over which of them is the more tired.'],
  river:['Turn the tower upside down','All eight channels wet at once. Permanent high flood, clean soil and an inland sea.','towerSeed','When you pull the peg the tower slides into the earth, one floor at a time, as gently as a finger into a bowl of flour. The people on the roof step off onto level ground. Then comes a noise like everyone who ever lived drawing breath at once.\n\nOut of the square hole in the desert comes a river. You are standing on an island in a lake. In the distance a little fleet of brick boats, each bravely lit, is coming in to take you home.'],
  diaspora:['Divide the stair among the nations','Raise two caravanserais. Gain six beds, 3 coins per court each harvest and a road to the Red Cantons.','towerLens','Your masons saw the stairs into forty pieces. Each of the forty companies takes one piece away. Whenever two pieces come near one another they grow steps between them. By the third year a road of red stone runs the length of the world, broken only where families have fallen out.'],
  fourth:['Give the roof to the children','Seat the fourth delegate and raise two mortal trusses. Everyone understands the work roster. Record the unwritten language.','towerBook','Let waves for silence. Slowly, in the space between her hands, she makes a place for every person here. You see a little cart for the woman with a lame foot, a stool for the very small, a lamp in the dark. The gods lean over to look.\n\nFor the first time in the history of the world, the gods ask to be taught something. The lesson begins with the gesture for “please”.']
}
function tower(c,add){
  const f=c.f
  add('down','Descend to the well',{hours:1},()=>{c.move(city); c.log('Ada catches you up on the latest quarrels.')})
  if(f.end==='stars')add('sky','Step onto the Blue Stair',{},()=>{
    c.move('sky'); c.log('The swifts nearly knock you off your feet.')
  })
  if(f.end==='diaspora')add('vine','Follow the steps to the Red Cantons',{hours:2},()=>{
    c.move('vine'); c.log('You walk from Hammer into the language of the dead.')
  })
  if(f.height<6){
    const [brick,tablets,pop,title,text]=stages[f.height]
    add('raise','Raise '+title.toLowerCase(),{hours:8,hint:brick+' brick, '+tablets+' tablets, '+pop+' families.'+(f.height>=4?' Requires '+(f.height-3)+' supports.':''),disabled:requirements(f)},()=>{
      levy(f,{brick,tablets}); f.height++; c.xp('craft',2); c.log(text)
      if(f.height===3)c.mark('split','Heard three tongues split from one')
      if(f.height===6)c.mark('babel','Raised the Tower of Babel')
    })
  }else if(!f.end){
    const limits={
      stars:f.accord.filter(a=>a>=0).length<2&&'Make two divine accords',
      river:!water(f).every(Boolean)&&'Connect and wet every channel',
      diaspora:count(f,'shop')<2&&'Build two caravanserais',
      fourth:!f.secret?'Seat a fourth delegate in council':f.truss<2&&'Build two trusses'
    }
    for(const [key,[title,hint,item,text]] of Object.entries(futures)){
      add(key,title,{group:'Fate of Babel',disabled:limits[key],hint:'Permanent. '+hint,hours:6},()=>{
        f.end=key; if(key==='fourth')f.pact=''; c.give(item); c.log(text); c.mark(key,title)
      })
    }
  }
  if(f.height>=4&&!f.end){
    add('dine','Dine with the gods',{hint:'Each signed accord supports one storey and translates one tongue.'},()=>{
      c.move(table); c.log('At your place they have set a knife, a lamp and a smaller table.')
    })
    if(f.truss<2)add('truss','Build a mortal truss',{hours:6,disabled:need(f,{brick:6,tablets:3}),hint:'Spend 6 brick and 3 tablets for one support without a god.'},()=>{
      f.truss++; levy(f,{brick:6,tablets:3})
      c.log('Tum shows you a triangle made of three drinking straws. By dawn a wedge of red masonry holds up the western sky.')
    })
  }
  if(f.height<3||f.end==='fourth')return
  const group='Translation'
  for(const g of [0,1,2])if(!f.lex[g]){
    const price={tablets:c.rank('lore')>=3?1:2}
    add('lex'+g,'Compile a '+dialects[g]+' dictionary',{group,disabled:need(f,price),hours:3,hint:print(price)+'. Restore full output and reveal word meanings at dinner.'},()=>{
      levy(f,price); f.lex[g]=true; c.xp('lore',2); c.log(sentences[g][1]); finishEdict(c)
    })
  }
  if(!f.pact&&!f.lex.every(Boolean))add('edict','Decree a common language',{group,hours:1,hint:'All guilds work at full output. Enforcement consumes up to 1 new tablet per harvest.'},()=>{
    f.pact='edict'; c.log('The children practise the prescribed sounds in class. At playtime, a great silence broken only by laughter.')
  })
  if(f.pact)add('repeal','Repeal the language edict',{group,hours:0},()=>{
    f.pact=''; c.log('In one corner of the square a single voice begins an auction in Rush.')
  })
}
function led(f){
  return joined([f.pop+'/'+room(f)+' families',f.grain+' grain',f.brick+' brick',f.tablets+' tablets',f.height+'/6 storeys'])
}
function channel(p,wet){
  return (!p.cut?'uncut':p.closed?'closed':wet?'wet':'dry')+(p.swing?(p.closed?' → open':' → closed'):'')
}
function district(f,x,i){
  const p=f.lots[i]
  return ids[i]+' '+(p.use?trades[p.use][0]:'—')+' ('+channel(p,x.wet[i])+', sill '+p.sill+(p.salt?', salt '+p.salt:'')+')'+(p.use?' '+x.rows[i]:'')
}
function scene(c){
  const {at,f}=c
  if(at===table){
    const g=f.god
    if(g<0)return led(f)+'\n\nA card at your place says “Choose a guest. Speak an offer in two words. You may decline the price.”'
    const hit=f.accord[g]>=0?f.accord[g]:f.offer
    return led(f)+'\n\n'+(f.accord[g]>=0?'Signed with '+names[g]+'.':demands[g][0])+'\n\n'+(hit>=0?demands[g][1+hit][4]:sentences[g][Number(f.lex[g])]+(f.phrase.length?' You said “'+roots[g][f.phrase[0]]+' …”':''))
  }
  if(at===roof)return led(f)+(f.height>=4?' · '+support(f)+' supports':'')+
    (f.end?'\n\n'+futures[f.end][1]:f.height>=4?'\n\nThe fifth floor needs one support. The sixth needs two. Bind a god to the work at dinner or raise your own trusses.':'')
  if(at!==city)return
  const x=ledger(c)
  const level='Flood '+flood(f)+'/2 · next base levels '+[1,2,3].map(n=>levels[(f.pulse+n)%levels.length]).join(', ')
  if(f.site>=0){
    const i=f.site,p=f.lots[i]
    return led(f)+'\n\n'+level+'\n'+plots[i]+', '+soils[i]+'. '+district(f,x,i)+'. Neighbours '+list(near[i].map(k=>ids[k]))+(spokes.includes(i)?' and well.':'.')+'\n\n'+
      (p.use?trades[p.use][3]+' ':'')+'Water crosses open channels at or below flood level. Each salt costs a grove 2 grain. After the crop comes in, a worked wet grove gains 1 salt, up to 3. A dry harvest or a working wet marsh next door clears the salt instead.'
  }
  const lines=[led(f)]
  if(f.menu==='guild')return lines[0]+'\n\n'+factoryText(c,x.run)
  if(f.menu==='trade')return lines[0]+'\n\nGroves feed the city, kilns make brick and schools write tablets. A caravanserai lets you sell brick or ride the train to Penny Fold.'
  if(f.menu==='council')return lines[0]+'\n\nFirst speaker · '+founding[f.patron][0]+'. '+founding[f.patron][1]+(f.pact?' Language edict in force, costing up to 1 tablet per harvest.':'')+f.accord.map((a,g)=>a<0?'':'\n'+names[g]+' · '+demands[g][1+a][3]+'. '+demands[g][1+a][4]).join('')+'\n\n'+list(people.map((p,i)=>p+([f.host,f.boat,f.alphabet][i]?' ✓':'')))+(f.secret?' and Let, speaking for those who do not write.':'.')
  lines.push(level+'\n'+[[0,1,2],[3,-1,4],[5,6,7]].map(row=>joined(row.map(i=>i<0?'Well':district(f,x,i)))).join('\n'))
  if(f.menu==='plan')lines.push('Water crosses shared edges through open channels with sills at or below flood level. Arrows show the next gate setting. One family per workplace, in this order · '+list(f.order.map(i=>ids[i]))+'.')
  else{
    lines.push('Harvest '+(f.pulse+1)+' after feeding '+x.eat+' grain · '+prospects(f,x)+(f.gates?'':' · immigration closed'))
    if(x.run)lines.push(x.run.label+(x.run.reason?' · '+x.run.reason:''))
    if(f.event>=0)lines.push(events[f.event][0])
  }
  if(f.height>=3&&f.pact)lines.push('Common tongue enforced · up to 1 tablet per harvest. Repeal at the tower.')
  if(f.height>=3&&!f.pact&&f.end!=='fourth')lines.push('Foreman speaks '+dialects[tongue(f)]+'. Untranslated guilds work at half yield. Dictionaries · '+list(dialects.filter((d,i)=>f.lex[i]))+'.')
  if(f.pulse===0&&!f.order.length)lines.push('Survey N or W and build a grove on the wet loam. A kiln on dry clay and a school on a ridge can supply the first tower floors.')
  return lines.join('\n\n')
}
const founding=[
  ['Ada','Raise every flood by 1.','Ada puts a palm stone in your hand. “A house is a good thing but it never has children.”'],
  ['Tum','Earn 2 extra brick each harvest.','Tum holds up his thumb. “This is the measure. If I die you are to keep it.”'],
  ['Ket','Room for one more family. Begin with 5 written tablets.','Ket stamps the dust with a little clay seal. The sign is a house on two feet. “So it can run if it has to.”']
]
export default {
  id:'tower',title:'The Tower of Babel',
  needs:['road'],
  guide:{at:'sun',text:'Dig channels in the desert, settle a city and build a tower high enough to dine with the gods.'},
  places:{
    [city]:{name:'The Well of Doors',links:[],desc:c=>c.f.end==='river'?'A fishing line hangs from the window of the school. The children have learned to read the lake by the colour of the nets.':'At the bottom of the well a door swings open once in a while to let the water out. The people who work it are too far down to see.'},
    [roof]:{name:'The Tower of Babel',links:[],desc:c=>c.f.end==='river'?'The parapet of the drowned tower makes an excellent quay.':c.f.height?stages[c.f.height-1][3]+'. The stair up the outside curls like a shaving of apple peel.':'A square of beaten earth and a very long thread.'},
    [table]:{name:'The fourth place',links:[],desc:'The table stands on three legs set so far apart that you cannot see where they touch ground.'}
  },
  items:{
    towerSeed:{tags:'seed plant',name:'Lake seed',desc:'From the greening of Babel. Break it at Ibis Gate for herbs and grain.'},
    towerLens:{slot:'tool',tags:'glass lens',traits:{sight:3},name:'Telescope of scattered kin',desc:'Look down the smallest side road and see a light burning in a familiar window.'},
    towerCrown:{slot:'head',tags:'crown gold',traits:{speech:2,spirit:1},name:'Crown of alternating days',desc:'On the inside, stamped in small letters, the hours the gods are available for consultation.'},
    towerBook:{slot:'offhand',tags:'book writing',traits:{heart:1,lore:1},name:'Book of moving hands',desc:'Turn the leaves quickly to see a child ask the gods to say please.'}
  },
  init:()=>({
    fly:false,dorm:false,measure:false,industry:'',pier:false,exported:0,patron:-1,site:-1,menu:'',pop:3,grain:12,brick:14,tablets:0,order:[],event:-1,deck:[],
    lots:slots.map(i=>({use:'',sill:sill[i],cut:i===1||i===3,salt:0})),
    pulse:0,gates:true,pump:false,host:false,boat:false,alphabet:false,green:false,secret:false,train:false,pony:false,
    height:0,truss:0,god:-1,phrase:[],offer:-1,accord:[-1,-1,-1],lex:[false,false,false],pact:'',end:''
  }),
  actions(c,add){
    const {f,at}=c
    if(at===city){
      town(c,add,ledger(c))
      add('out','Cross the dunes to Ibis Gate',{hours:2},()=>{
        f.menu='';f.site=-1; c.move('sun'); c.log('The red birds lift and the road comes into view.')
      })
    }else if(at===roof)tower(c,add)
    else if(at===table)speak(c,add)
    else if(at==='sun'&&f.patron<0){
      founding.forEach(([who,hint,text],i)=>add('found'+i,'Found Babel with '+who,{hours:6,hint:'Choose a permanent first speaker. '+hint},()=>{
        f.patron=i; if(i===2)f.tablets=5
        c.move(city); c.mark('city','Founded a city at the Well of Doors')
        c.log(text+'\n\nThree families follow you into the desert. By morning there are two ditches and a fence around the well. A child puts up a sign so the people who have yet to come will know where to stop.')
      }))
    }else if(f.patron>=0){
      if(at==='sun'||at==='roadFold'&&f.train||at==='sky'&&f.end==='stars'||at==='vine'&&f.end==='diaspora'){
        add('return','Return to Babel',{hours:at==='roadFold'?(c.has('roadFan')?5:10):2},()=>{
          c.move(city); c.log('A child has drawn the tower on the city gate. It takes up the entire height of the door.')
        })
      }
      if(at==='sun'&&c.has('towerSeed'))add('crack','Open the lake seed',{cost:{towerSeed:1},hint:'Gain 5 herbs and 10 city grain.'},()=>{
        c.give('herb',5); f.grain+=10; c.log('For a moment the desert smells of green things growing very fast.')
      })
    }
  },
  scene,
  journal(c){
    const f=c.f
    if(f.patron<0)return
    if(f.end)return 'Babel · '+futures[f.end][0]+'. '+f.pop+' families.'
    return 'Babel beyond Ibis Gate · '+led(f)+'. '+(f.height<6?'Next, '+stages[f.height][3].toLowerCase()+'. '+(requirements(f)||'Ready to raise.'):'Choose the fate of the tower on its roof.')
  },
  tests:replays()
}

function replays(){
  const t=s=>s.split(' ').map(k=>'tower:'+k)
  const lot=(i,s)=>t('plan lot'+i+' '+s+' back')
  const start=['go:green','go:market','go:pass','go:high','go:sun']
  const camp=[start,t('found1'),lot(1,'builddates'),lot(3,'builddates'),lot(5,'buildoven'),lot(0,'buildschool'),
    t('harvest'),lot(4,'buildcourt'),lot(7,'buildcourt'),lot(2,'cut dig buildreed'),
    t('council host back harvest harvest harvest harvest harvest')]
  const tower=[camp,t('climb raise raise raise edict down harvest harvest harvest climb raise')]
  const gods=[tower,t('dine guest0 say0 say3 seal change guest1 say4 say1 seal change guest2 say3 say0 say4 say0 seal rise')]
  const mortal=[tower,t('truss truss down harvest harvest harvest harvest climb raise raise')]
  const delta=[lot(0,'cut'),lot(4,'cut'),lot(5,'cut'),lot(6,'cut'),lot(7,'cut')]
  return [
    {name:'The dry loam pays for three mouths',steps:[start,t('found2 gate'),lot(7,'buildshop'),lot(6,'buildoven'),lot(3,'builddates stop'),t('harvest harvest harvest'),lot(3,'open')],check:c=>c.f.brick===24&&c.f.grain===12&&c.count('coin')===27&&water(c.f)[3]},
    {name:'Two groves sharing a harvest bell',steps:[start,t('found2 gate'),lot(1,'builddates balance'),lot(3,'stop balance builddates'),t('harvest harvest harvest'),lot(1,'swing'),t('harvest')],check:c=>c.f.grain===34&&c.f.brick===6&&c.f.tablets===3&&c.f.lots[1].closed&&c.f.lots[3].closed&&c.f.lots[3].salt===1&&!c.f.lots[1].salt},
    {name:'A gate upstream of Boat hill',steps:[start,t('found0'),lot(2,'cut buildreed'),lot(1,'stop'),t('harvest'),lot(1,'open'),t('harvest')],check:c=>c.f.tablets===1&&c.f.brick===11&&water(c.f)[2]},
    {name:'A loaf cannot feed itself',steps:[start,t('found2 trade mill ration ration')],check:c=>c.f.grain===12&&c.count('bread')===2},
    {name:'The decree outlives no interpreter',steps:gods,check:c=>!c.f.pact&&c.f.lex.every(Boolean)},
    {name:'Dictionaries replace the edict',steps:[tower,t('lex0 lex1 lex2')],check:c=>!c.f.pact&&c.f.lex.every(Boolean)},
    {name:'sky tenants',steps:[gods,t('down harvest harvest harvest harvest climb raise raise stars sky return')],check:c=>c.at===city&&c.has('towerCrown')&&c.f.accord.every(i=>i===0)},
    {name:'signs',steps:[mortal,t('down council boat alphabet joint back climb fourth')],check:c=>c.has('towerBook')},
    {name:'new sea',steps:[mortal,t('down'),delta,t('harvest harvest harvest harvest harvest climb river')],check:c=>c.f.end==='river'&&c.f.green},
    {name:'dispersal',steps:[mortal,t('down harvest harvest'),lot(6,'buildshop'),lot(3,'clear buildshop'),t('climb diaspora vine return trade freight train return')],check:c=>c.at===city&&c.has('towerLens')},
    {name:'alternate guests',steps:[tower,t('dine guest0 say2 say5 seal change guest1 say3 say2 seal change guest2 say5 say1 seal rise')],check:c=>c.f.accord.every(i=>i===1)},
    {name:'interpreters',steps:[tower,t('repeal lex0 lex1 lex2 down event1')],check:c=>c.f.lex.every(Boolean)&&c.f.event<0},
    {name:'salt and drought',steps:[start,t('found2'),lot(1,'builddates'),t('harvest harvest harvest pump'),lot(1,'wash stop'),t('harvest')],check:c=>c.has('salt')&&!c.f.lots[1].salt&&!c.f.pump},
    {name:'failed crop',steps:[start,t('found0 harvest harvest harvest harvest harvest harvest')],check:c=>c.f.pop===2}
  ]
}
