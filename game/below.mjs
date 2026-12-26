// under ⇄ belowSlip. Items belowGlass, belowBell, belowBallast, belowBook.
// Deeds below:abyss, below:change, below:folio, below:patent, below:missing,
// below:breach, below:rescue, below:stitch, below:seal, below:flood, below:address.
// The little moons each run on a separate clock. Only turning one ages its reef.
// below:sluice and below:stretcher advance the Short Rope inquiry. below:isla
// and below:engine are permanent support for landship dispatches.
// belowPen via drydock; see below/crown for travelling populations and
// below/tenants for passages. below:moonmilk exports belowTooth to lantern.
// below:school / roving comes from birthdays. below:skyschool / schoolmates
// comes from opposite and changes the double's timing in lantern.
import {embark,forecast as mealForecast,arrive} from './below/crown.mjs'
import {pen,brief,underway,door,reefMeal,home,reminder,tenantItems} from './below/tenants.mjs'
import {notice,birthdays} from './below/birthdays.mjs'
import {launchTwin,crossing,moveTwin,twinScene,twinLand} from './below/opposite.mjs'
import {foundryItems,launch,reset,interior,capable,guard,opened,camera,chamber,instrument,provisions,watches,visitTyne,gauges,landTrain,trainHint} from './below/iron.mjs'
const yards='belowSlip'
const hulls={
  cup:['The Teacup',10,4,2,'Blue porcelain. You sit cross-legged, painted dragons swimming up your shins.'],
  fist:['The Fist',8,7,2,'A solid ball of old anchor chain beaten into submission. The hatch closes on your coat tails.'],
  kite:['The Kite',13,2,3,'Willow ribs stretched with waterproof vellum. In still water you can hear the world write on it.']
}
// Label, slot effect, cost to buy outright. The workshop lends the first four freely.
const fittings={
  lift:['Cork rocket','Return from any depth in 1 air.'],
  grab:['Narrow tongs','Recover delicate salvage.'],
  chest:['Specimen ark','Move living forms between reefs and stock from the refuge.'],
  lens:['Drawing mirror','Make field plates without spending air.'],
  ram:['Piston hammer','Break armoured salvage. Can clear the cable road.',{iron:2}],
  lung:['Second bladder','Carry 4 more air.',{cloth:1,rope:1}],
  band:['Tension ring','Add 2 to the pressure rating.',{belowBallast:1}],
  prism:['Moon fork','Set a reef clock forward up to three generations at once.',{belowGlass:1}]
}
// Name, pressure, passages, natural light (1 = dark), proportions out of six,
// stage directions and a salvage table. Salvage is secured only on landing.
const sites={
  Glade:['Button Wood',1,['Loom','Post'],0,[2,1,2],
    'The trees are old mooring posts. A small moon turns in the fork of a branch. Below it the fruit ripens and bursts before your eyes.',
    [
      ['Lost creel','hand',{fish:3,rope:1},'The catch has been in and out of the creel for years. The rope has grown a fine blond beard.'],
      ['Pearl of the first moon','grab',{belowGlass:1},'Held to the eye, the pearl shows your own hand, much older, holding it.'],
      ['Brass figurehead','ram',{iron:2,gem:1},'The carving of a pickpocket has very convincingly removed the nail from its own foot.']
    ]],
  Post:['Post Office',2,['Glade','Dam','Chime'],1,[5,3,1],
    'A forest of painted tubes dives off into the rock. Three hundred green shutters flap open and shut. Something is being delivered.',
    [
      ['Stone letter','hand',{belowBallast:1},'It would take a strong wrist to post this. A chisel has written, with some emphasis, KEEP.'],
      ['Sweets tin','grab',{coin:7,ink:2},'A portrait of the postmistress, in sugar, dissolves the instant you get the lid off.'],
      ['Sorters’ strongbox','ram',{coin:16},'The stamps have washed off. The change for a half crown is still there, rolled in a receipt.']
    ]],
  Loom:['The Loom',3,['Glade','Dam'],0,[3,4,2],
    'White threads thick as your leg draw the two sides of a rift together. In the light of the little moon you can see them fraying.',
    [
      ['Torn curtain','hand',{cloth:2,rope:1},'A hem of little lead fish keeps the great curtain hanging straight down.'],
      ['Shuttle comb','grab',{belowBallast:1,iron:1},'One of the teeth has a ring round it. A tiny inscription reads FOR SERVICE.'],
      ['Spindle on a swivel','ram',{belowBell:1,iron:2},'A bronze cap spins off the spindle and chimes against the teeth of the hammer.']
    ]],
  Dam:['The Water Stair',4,['Loom','Post','Cloud'],0,[2,2,1],
    'Seven downward steps. A streak of rusty water is running up them, as if anxious to get home. The bottom step has the town of Brackenford carved on it in miniature.',
    [
      ['Copper ladder','hand',{ore:3,iron:1},'The rungs are as soft as pastry. The bright patch at the top is still warm to the touch.'],
      ['Mayor’s chair','ram',{belowBallast:2,coin:9},'The chair comes bodily away from the model of the town hall. Something has nested in it.'],
      ['Silver sluice key','grab',{belowBell:1,gem:1},'You find it in the open mouth of a silver gargoyle. The long tooth is worn to a bright nub.']
    ]],
  Chime:['The Bell Pasture',5,['Post','Cloud'],1,[4,5,4],
    'The antlers of the grazing stags are visible a mile off. They walk on the underside of the sea. All six of their feet touch down together.',
    [
      ['Cast antler','hand',{belowBell:1},'You catch the antler by the root. Even through the glove you can feel the note trembling in it.'],
      ['Star nest','grab',{belowGlass:2},'The nest unfolds like a paper fortune teller. Two tiny moons fall out, both full.'],
      ['Fossil fetter','ram',{gem:2,salt:4},'A much older species had the same idea of keeping livestock here. It had hands a yard across.']
    ]],
  Cloud:['The Undersky',7,['Dam','Chime'],1,[1,2,5],
    'Beneath you, cirrus streaks and a bright blue sky. You watch a silver drop leave a cloud and begin to fall toward the roof. Halfway up it becomes a boulder.',
    [
      ['Blue rain','hand',{belowGlass:1,gem:1},'You spoon up a handful of the sky and put it in the dark. It sets almost at once.'],
      ['Flight recorder','grab',{ink:3,belowBell:1},'In a vibrating ring of ink the last flock is still wheeling.'],
      ['Broken weathervane','ram',{gem:3,iron:3},'The four letters come away easily. Three you recognise. The fourth is a little drawing of a trapdoor.']
    ]]
}
const all=Object.keys(sites)
const place=k=>'below'+k
const name=k=>sites[k][0]
const here=c=>c.at.slice(5)
const diving=c=>Object.hasOwn(sites,here(c))&&c.at===place(here(c))
const has=(f,k)=>f.fit.includes(k)
const air=f=>hulls[f.hull][1]+(has(f,'lung')?4:0)+(f.watch?.air||0)
const rating=f=>hulls[f.hull][2]+(has(f,'band')?2:0)+(f.end==='stitch'?1:0)+(f.watch?.pressure||0)
const bays=f=>hulls[f.hull][3]+(f.frame?1:0)
const towCost=f=>f.job==='rescue'?0:2
const ascent=(c,k=here(c))=>(has(c.f,'lift')?1:Math.ceil(sites[k][1]/2))+(c.f.towing?towCost(c.f):0)
const list=xs=>xs.join(' · ')
const plates=[
  ['Pearl lace','The bright fruit has six pips, each containing a picture of the same winter morning. Hold it up to the light and snow begins to fall.'],
  ['Ink lace','Dark fruit stains the mouth of anything that eats it. The stain travels with the eater, casting a small, portable shadow.'],
  ['Needle crabs','A needle crab picks out one pale pip, stretches it to a filament and stitches a little door in the rock. By dusk a whole street has grown.'],
  ['Shuttle crabs','It runs the dark thread out backwards between its feet. The young take a turn at the shuttle while their parents eat. A hole the size of a house closes in a minute.'],
  ['Hammer stags','They hammer the stone until the needle crabs show themselves. On the fourth beat even the compass needle sticks its head out.'],
  ['Felt stags','The fringe on the antlers is a net. The stag drifts through the web and comes up with a mouth full of shuttles. Here a herd can pass within inches of the glass without a sound.'],
  ['The running stitch','A needle crab stitches the shadow of a hammer stag to a rock. Its family escapes. In the morning the shadow is still there.'],
  ['Black snow','Ink lace, shuttles, felt stags. The loose threads collect beneath the herd into tiny black flakes. On the bottom the flakes open into fruiting trees.'],
  ['A world in a pearl','A year passes on one side of a scratch in the shell. On the other side the same young animal is still trying to get its front feet out.']
]
const kinds=['lace','crabs','stags']
const title=i=>plates[i][0]
const census=r=>list(r.n.map((v,i)=>title(2*i)+' '+(6-v)+' / '+title(2*i+1)+' '+v))
const family=(v,i)=>title(2*i+(v>3?1:0))
const initial=k=>({night:sites[k][3],n:[...sites[k][4]],age:0})
// Each cohort inherits the forms already present. The fruit follows light,
// then the grazers follow their preferred fruit and the stags their prey.
// At fixation, an absent form must be brought back from another moon.
function generation(r){
  const [fruit,crabs]=r.n, signs=[r.night?1:-1,Math.sign(fruit-3),Math.sign(crabs-3)]
  return r.n.map((v,i)=>(v===0||v===6)?v:v+signs[i])
}
function forecast(r){
  const next=generation(r)
  return list(next.map((v,i)=>v===r.n[i]?kinds[i]+' steady':title(i*2+(v>r.n[i]?1:0))+' +1'))
}
function age(c,count){
  const f=c.f,k=here(c),r=f.reefs[k]
  const start=r.n.slice()
  for(let i=0;i<count;i++) {
    r.n=generation(r)
    r.age++
  }
  c.log('The little moon comes round. '+census(r)+'.')
  for(let i=0;i<3;i++) if(start[i]!==r.n[i]&&[0,6].includes(r.n[i])){
    c.log('Every one of the new generation belongs to the same line. '+family(r.n[i],i)+' will breed true here until you bring the other form back.')
    if(!f.fixed.includes(k+i)) {
      f.fixed.push(k+i)
      c.xp('wild',2)
      c.mark('change','Watched a reef breed true')
    }
  }
}
function discoveries(c){
  const f=c.f,r=f.reefs[here(c)], available=[]
  const [a,b,d]=r.n
  for(let i=0;i<3;i++){
    if(r.n[i]<6) available.push(i*2)
    if(r.n[i]>0) available.push(i*2+1)
  }
  if(b<3&&d<3) available.push(6)
  if(a>3&&b>3&&d>3) available.push(7)
  if(r.n.some(v=>v===0||v===6)) available.push(8)
  return available.filter(i=>!f.book.includes(i)&&!f.roll.includes(i))
}
function reef(c,add){
  const f=c.f,k=here(c),r=f.reefs[k]
  const local=(id,label,opts,fn)=>add(id,label,{group:'Little moon',...opts},fn)
  local('shade',r.night?'Uncover the moon':'Shade the moon',{hint:'Bright favours pearl lace. Dark favours ink. Only turning the moon advances local time.'},()=>{
    r.night=1-r.night
    c.log(r.night?'You stretch an eclipse across the face of the moon. The ink berries open like eyes.':'A splash of white light. Under every leaf a tiny snowstorm.')
  })
  local('year','Turn the moon one year',{hint:'Next generation → '+forecast(r)+'.'},()=>age(c,1))
  if(has(f,'prism')) local('years','Turn the moon three years',{hint:'The fork carries the note for three revolutions.'},()=>age(c,3))
  if(!f.read) local('theory','Read the keeper’s field key',{hours:0},()=>{
    f.read=true
    c.log('“Six families of each animal under each moon. Watch for a majority. Needle crabs take after pearl fruit, shuttles after ink. Hammers follow needles, felt follows shuttles. Each generation one family gains ground. Once all six are alike you must bring in fresh stock. In such small worlds you may meet the end of a species in an afternoon.”')
  })
  for(const i of discoveries(c)){
    add('draw'+i,'Draw '+title(i),{group:i<6?'Field plates':'Rare sights',hours:camera(f)||f.etched||has(f,'lens')||(!f.roll.length&&c.done('sail:kinlake'))?0:1,hint:'Land safely to file this plate.'},()=>{
      f.roll.push(i)
      c.log(plates[i][1])
    })
  }
  if(has(f,'chest')){
    if(f.ark!=null){
      const j=f.ark,i=Math.floor(j/2)
      local('let','Release '+title(j),{hint:'Two families adopt the arriving form. Restores a lost line.'},()=>{
        r.n[i]=Math.min(6,Math.max(0,r.n[i]+(j%2?2:-2)))
        f.ark=null
        c.log('The ark opens. For the first time in a hundred local years these creatures can see a stranger. '+census(r)+'.')
      })
    } else {
      for(let i=0;i<6;i++) if(i%2?r.n[(i-1)/2]>0:r.n[i/2]<6)
        add('ark'+i,'Carry '+title(i),{group:'Specimen ark',hint:'Transport a cutting or a clutch. Leaves the parent families here.'},()=>{
          f.ark=i
          c.log('A whole tiny season fits in a spoon. You set the ark swinging to keep it asleep.')
        })
    }
  }
}

// Air is real elapsed time. Navigation, waiting, sleep and other modules all
// pass through tick. The return journey is charged before the move to shore.
function land(c,crash=false){
  const f=c.f
  c.move(yards)
  f.page=''
  twinLand(c,crash)
  home(c,crash)
  if(crash){
    f.ark=null
    c.hurt(4)
    c.log('The keel drops away. You spend the ascent braced on your elbows as the hull remembers its old shape. Four bruises and a lost catch. Even the drawings have gone.')
    if(f.passenger){
      f.forwarded=true
      c.log('A sleeve brushes your cheek. Mallow is back in her capsule already, writing BELL PASTURE on the lid. “Next time I’ll leave the door on the latch.” The post takes her down again.')
    }
    if(f.pipe) c.log('The hose slips free. The winch takes it back to the Bell Pasture.')
    if(f.towing)c.log('The tow slips off the keel. The line to the Undersky takes the mail van safely back down.')
  } else {
    opened(c)
    const goods={}
    for(const [k,j] of f.haul){
      f.taken.push(k+j)
      for(const [item,n] of Object.entries(sites[k][6][j][2])){
        c.give(item,n)
        goods[item]=(goods[item]||0)+n
      }
    }
    const pay=2*f.roll.length
    if(pay){
      c.give('coin',pay)
      c.xp('lore',Math.min(3,f.roll.length))
      f.book.push(...f.roll)
    }
    c.log('The drydock boys pop the hatch with a bread knife.'+(pay?' '+f.roll.length+' plates accepted. The keeper pays '+pay+' coin.':'')+(f.haul.length?' Landed '+list(Object.entries(goods).map(([id,n])=>c.item(id).name+' ×'+n))+'.':''))
    if(f.passenger){
      f.missing=true
      c.mark('missing','Brought up the woman in the mail')
      c.give('belowBell')
      c.log('Mallow unfolds to her full six feet and two inches. Her father offers his hand. She takes him under both elbows and waltzes him to the end of the pier. In your hand she leaves her pilot’s bell.')
    }
    if(f.towing){
      c.mark('van','Brought the last post out of the iron rain')
      c.log('A little postman cuts the string. The first dozen people tumble out together, still clutching the same strap. From the back of the van there comes a great banging and a cry of “Other door, please. We have a piano.”')
      c.log(f.breach&&!f.rescue?'The families pitch their tents beside the ruined market. They can help rebuild it.':'By Sunday there is a stall selling hot bread on the pier. The families take payment in iron.')
    }
  }
  f.towing=false
  f.pipe=false
  f.passenger=false
  f.haul=[]
  f.roll=[]
  reset(c)
}
function helm(c,add){
  const k=here(c),f=c.f,back=ascent(c), legs=[...sites[k][2]]
  if(f.end==='flood'){
    if(k==='Glade') legs.push('Chime')
    if(k==='Chime') legs.push('Glade')
  }
  if(f.cable){
    if(k==='Glade') legs.push('Cloud')
    if(k==='Cloud') legs.push('Glade')
  }
  if(c.done('below:engine')){
    if(k==='Loom')legs.push('Cloud')
    if(k==='Cloud')legs.push('Loom')
  }
  const road=f.sling&&f.calf.road
  if(road&&road.includes(k)){
    const other=road.find(j=>j!==k)
    if(!legs.includes(other))legs.push(other)
  }
  const twin=crossing(c),portage=twin&&twin!==k&&!legs.includes(twin)?twin:''
  if(portage)legs.push(portage)
  for(const j of legs) {
    const pressure=Math.max(0,sites[j][1]-rating(f))
    const shield=Math.min(pressure,f.sling?.shield||0),damage=pressure-shield
    const ret=ascent(c,j)
    const hose=f.pipe?(f.pipe.at(-2)===j?'Reel in a length. ':f.pipe.length===4?'Lose the hose! ':'Pay out a length. '):''
    add('to'+j,(j===portage?'Shadow tow to ':'Steer to ')+name(j),{group:'Helm',
      hint:hose+'Pressure '+sites[j][1]+'. '+(shield?'Use '+shield+' shield. ':'')+(damage?'Lose '+damage+' hull. ':'')+'Ascent there costs '+ret+' air.'+(damage>=f.integrity?(f.watch?.reserve?' Receiver bell will catch you.':' Hull will fail!'):f.air<=ret?' Too little air to return directly.':'')+mealForecast(c,j)},()=>{
        f.integrity-=damage
        if(f.integrity<=0&&!guard(c)){
          c.log('A crack walks all the way round the glass.')
          land(c,true)
          return
        }
        c.move(place(j))
        if(f.pipe){
          if(f.pipe.at(-2)===j)f.pipe.pop()
          else if(f.pipe.length===4){
            f.pipe=false
            c.log('The last turn comes off the drum. The hose slips away and whistles back to the Bell Pasture.')
          }else f.pipe.push(j)
        }
        arrive(c,j,shield)
        moveTwin(c,j,j===portage)
        c.log('Water slides over the eye of the sphere.'+(damage?' The hull buckles under the strain.':' The gauge steadies.'))
        if(j==='Cloud'&&!f.abyss){
          f.abyss=true
          c.mark('abyss','Looked down into the sky')
          c.xp('wild',3)
          c.log('One of the clouds looks like a little cat. A century of depth soundings end here, on the back of a cat.')
        }
      })
  }
  add('home','Surface with the catch',{group:'Helm',hours:back,hint:trainHint(c,back),disabled:back>f.air?'Too little air. Look for a vent or drop the keel.':undefined},()=>{
    if(f.pipe)c.log('The hose goes back to the Bell Pasture as you rise.')
    f.air-=back
    land(c)
  })
  add('cut','Drop the keel',{group:'Helm',hours:1,hint:'Emergency return. Lose the catch, any passengers and drawings. Take 4 damage.'},()=>land(c,true))
  if(((k==='Loom'&&f.job!=='lead')||k==='Chime')&&!f.breathed.includes(k))
    add('vent','Tap a breathing stone',{group:'Helm',hours:0,hint:'Gain up to 4 air once here per dive.',disabled:f.air>=air(f)?'Already full':undefined},()=>{
      f.breathed.push(k)
      f.air=Math.min(air(f),f.air+4)
      c.log('The stone exhales on a sigh, lavender and hot sand. One long breath fills the upper bag.')
    })
  for(const [j,[thing,tool,,text]] of sites[k][6].entries()){
    if(f.taken.includes(k+j)||f.haul.some(([s,i])=>s===k&&i===j)) continue
    add('hook'+j,'Lift '+thing,{group:'Salvage',hint:'Secure by surfacing intact.',
      disabled:!capable(c,tool)?'Fit '+fittings[tool][0].toLowerCase()+' at the dock.':undefined},()=>{
        f.haul.push([k,j])
        c.log(text)
      })
  }
  if(!f.dredged.includes(k)) add('sift','Sift through the fall',{group:'Salvage',hours:2,hint:'Small finds go straight into your pocket. Once here per dive.'},()=>{
    f.dredged.push(k)
    const item=c.pick(k==='Cloud'?['gem','belowBallast','belowGlass']:k==='Chime'?['belowBell','oil','salt']:['ore','salt','iron','oil','ink'])
    c.give(item)
    c.log('In the fall of broken stone you spot a small prize. '+c.item(item).name+'.')
  })
}
function workbench(c,add){
  const f=c.f
  if(f.page==='watch')return
  const make=(id,label,opts,fn)=>add(id,label,{group:'Boatbuilder',...opts},fn)
  if(f.page==='fit'){
    for(const [k,[label,hint,cost]] of Object.entries(fittings)){
      const on=has(f,k)
      if((k==='lens'&&f.etched)||(cost&&!f.made.includes(k))) continue
      make('fit'+k,(on?'Remove ':'Fit ')+label,{hours:0,hint,disabled:!on&&f.fit.length>=bays(f)?'Remove a fitting first.':undefined},()=>{
        if(on) f.fit=f.fit.filter(x=>x!==k)
        else f.fit.push(k)
        c.log(on?'You hang the fitting up on its own brass hook.':'The nuts go on finger tight. The water will finish the job.')
      })
    }
    return
  }
  if(f.page==='forge'){
    for(const [k,[label,hint,cost]] of Object.entries(fittings)) if(cost&&!f.made.includes(k)){
      make('make'+k,'Build '+label,{cost,hours:2,hint},()=>{
        f.made.push(k)
        c.xp('craft',2)
        c.log('You stamp the part with a little fish and put it on the rack. Fit it before you dive.')
      })
    }
    if(!f.frame) make('frame','Add one socket to all hulls',{cost:{iron:2,belowBallast:1},hours:3},()=>{
      f.frame=true
      c.xp('craft',3)
      c.log('The three collars are cast in the same mould. You can just squeeze your head through the gap.')
    })
    if(!f.etched&&c.has('sailLens')) make('etch','Etch a smoked lens into the window',{cost:{sailLens:1},hint:'Free drawings without a mirror fitting.'},()=>{
      f.etched=true
      f.fit=f.fit.filter(k=>k!=='lens')
      c.log('You work the black glass into the outer pane. Images collect there like frost.')
    })
    if(!f.made.includes('band')&&c.has('sailScale')) make('scale','Roll a whale scale into a tension ring',{cost:{sailScale:1}},()=>{
      f.made.push('band')
      c.log('Through the rollers the plate stretches into a gleaming band, still warm to the touch.')
    })
    for(const [item,n] of [['belowBallast',4],['belowBell',6],['belowGlass',7]]) if(c.has(item))
      add('sell'+item,'Sell '+c.item(item).name+' for '+n+' coin',{group:'Broker',cost:{[item]:1}},()=>{
        c.give('coin',n)
        c.log('The second-hand man weighs it against a handful of teeth and makes good on his offer.')
      })
    return
  }
  if(f.page==='refuge'){
    for(let i=0;i<6;i++){
      if(!f.book.includes(i)&&f.press!=='folio') continue
      make('stock'+i,'Collect '+title(i),{hours:0,hint:'Replaces the current specimen. Fit an ark to release underwater.'},()=>{
        f.ark=i
        c.log('The keeper folds your specimen into a travelling moon the size of a hatpin.')
      })
    }
    return
  }
  if(f.page==='book'){
    for(const i of f.book) add('read'+i,'Read '+title(i),{group:i<6?'Field plates':'Rare sights',hours:0},()=>c.log(plates[i][1]))
    if(!f.press&&f.book.length>=6){
      make('patent','Lease the plates to the silk guild',{hint:'One-time advance of 35 coin. Guild takes the publication rights.'},()=>{
        f.press='patent'
        c.give('coin',35)
        c.mark('patent','Leased the rights to the little moons')
        c.log('The first thing the guild does is to give the shuttle crab a fetching little hat. A week later every mercer in the city has one painted on the door.')
      })
    }
    if(f.book.length===9&&!f.press) make('folio','Print the complete open field guide',{hint:'Gain a copy and a moon fork. All six lines available for free at the refuge.'},()=>{
      f.press='folio'
      c.give('belowBook')
      if(!f.made.includes('prism')) f.made.push('prism')
      c.mark('folio','Published the Small Almanac')
      c.log('You decide to print it on oilcloth. By the second edition the margins are full of new observations by children on the docks. One has drawn the same crab in all four seasons.')
    })
    return
  }
  for(const [k,[label,oxygen,limit,slots,text]] of Object.entries(hulls)){
    if(f.hull===k) continue
    make('hull'+k,'Borrow '+label,{hint:oxygen+' air · pressure '+limit+' · '+(slots+Number(f.frame))+' sockets. Transfers fittings in order.'},()=>{
      f.hull=k
      f.fit=f.fit.slice(0,bays(f))
      c.log(text)
    })
  }
  for(const [page,label] of [['fit','Change fittings'],['forge','Workshop and broker'],['book','Open the field book'],['refuge','Visit the specimen refuge']]){
    if(page==='refuge'&&!f.book.some(i=>i<6))continue
    make(page,label,{hours:0},()=>{
      f.page=page
      c.log({fit:'Take what you like from the rack. Put it back when you want a change.',forge:'Buy a part once and it fits any of the three boats.',book:'Nine spaces in a green leather album. File six plates to sell the rights or nine to publish freely.',refuge:'Miniature versions of every creature you have drawn live here beneath a bank of tiny moons.'}[page])
    })
  }
}
function dock(c,add){
  const f=c.f
  if(f.page) add('close','Return to launch rail',{hours:0,group:'Drydock'},()=>{
    f.page=''
    c.log('The winchman gives the rail a wipe with his sleeve.')
  })
  else {
    add('go','Launch into Button Wood',{group:'Drydock',hours:0,hint:'One air per hour below. Return before it runs out. Pressure above your rating damages the hull on entry.'},()=>{
      f.begun=true
      launch(c)
      embark(c)
      launchTwin(c)
      f.integrity=interior(f)
      f.air=air(f)
      f.dredged=[]
      f.breathed=[]
      c.move(place('Glade'))
      c.log('The winch unwinds. For a long moment you can see the boots of all the people on the pier. Then the trees close in.')
    })
    door(c,add)
    pier(c,add)
  }
  watches(c,add)
  workbench(c,add)
}

// A small-town postal service. Once a thing is addressed, the lake makes
// good on the promise, even if it has to move a mountain to do it.
const letters={
  Glade:['A letter in a tree','Ask after the mail carrier','The paper is dry. “Father, if I miss a tide, follow the cable through the post office. If I miss two, tell the men on the pier to go inland. Look at what the little moon does to a split stone. M.”'],
  Post:['The last collection','Open the outgoing ledger','One parcel accepted on the night of the Reversal. One mountain, marked DOWN. Sender: the old Council of Miners. Someone has written RETURN TO SENDER in a broad, new hand. Delivery suspended for want of a pilot.'],
  Loom:['Where the thread broke','Inspect the torn seam','A great rent held shut with white needle thread. The seam rips a little wider at every blow from the pasture. Here and there a patch of black shuttle silk holds fast. With enough shuttles here and a quiet herd at the bell pasture the split could mend itself.'],
  Chime:['A pilot in a bottle','Trace the clicking in the herd','The stags are batting a copper capsule back and forth. The woman inside proudly displays a red stamp on her nose. Behind the frost on the window you read PLEASE USE THE OFFICIAL KNOCK.'],
  Cloud:['The unposted country','Look for a return address','The clouds part. A whole country hangs head down, complete with towns and roads. Its highest peak is missing. On the bare stump a brass label says to send any misdirected mountains here by way of the Water Stair.']
}
const findings=f=>Object.keys(letters).filter(k=>f[k]).length
function pier(c,add){
  const f=c.f
  const say=(id,label,opts,fn)=>add(id,label,{group:'Pier head',...opts},fn)
  if(!f.father&&!f.missing) say('father','Ask why the winchman is listening',{},()=>{
    f.father=true
    c.log('“Our Mallow could hear a mislaid penny. She went down to find out why the mountain rings on a Monday. Two tides she’s missed.” He presses his ear to the rail again. “When she was eight she told me she was going to post herself to the seaside.”')
  })
  if(f.missing&&!f.talked) say('talk','Talk to Mallow about the stamp',{},()=>{
    f.talked=true
    c.log('“Well yes, it was me that wrote Return. They were going to send the whole mountain through the floor, to get the iron out as rain. I figured the right thing was to give it back. Now the post office wants to send it up through our pier. Must be hell when you get a letter with the same address on both sides.”')
    c.xp('heart',2)
  })
  if(!f.alarm&&!f.warned&&!f.end&&(f.Glade||f.missing)){
    say('warn','Evacuate the pier early',{hours:3,hint:'Saves the fish market if the delivery is late.'},()=>{
      f.warned=true
      c.log('The old men need convincing. Mallow’s father pulls a nail from the rail with his fingers and shows them how the tip has been pounded flat. By dusk they have the market up the hill, canvas roofs and all.')
    })
  }
  const van=c.done('below:van')
  if(f.breach&&!f.rescue) say('rescue','Rebuild the floating market',{hours:4,cost:van?{wood:1}:{wood:2,rope:1},hint:van?'The new families strip the timber and rope from the mail van.':'The merchants will return.'},()=>{
    f.rescue=true
    c.mark('rescue','Put the fish market back afloat')
    c.xp('craft',3)
    c.log('By happy accident the two halves fit together stern to stern. Nobody recognises the old streets. People take the long way round to see their neighbours, and for the first time in years the two fishmongers speak.')
  })
  if(f.end&&(!f.breach||f.rescue)&&f.sale!==c.day){
    if(van)say('loaves','Trade iron for two hot loaves',{cost:{iron:1},hint:'Once a day instead of buying fish.'},()=>{
      f.sale=c.day
      c.give('bread',2)
      c.log('They have taken the wheels off the van and set up a little oven. Your iron goes into the mould for a new set of keys. “Some of us would like to have a front door again.”')
    })
    say('market','Buy the morning catch',{cost:{coin:2},hint:'Three fish, once a day.'},()=>{
      f.sale=c.day
      c.give('fish',3)
      c.log('Two sprats and a very small pike. The seller throws in a story about the one that got away.')
    })
  }
  if(f.Post&&f.Cloud&&!f.mailDue&&!f.letter) say('write','Address a letter to the country below',{cost:{ink:1}},()=>{
    f.letter=true
    c.log('“Dear whoever has the other end of this road.” The rest comes easily. You offer to exchange weather reports. The winchman puts a dried daisy inside.')
  })
  if(f.mailDue&&c.hour>=f.mailDue&&!f.address) say('answer','Open the blue envelope',{hours:0},()=>{
    f.address=true
    c.mark('address','Exchanged letters with a country beneath the sky')
    c.give('belowGlass',2)
    c.log(f.end==='seal'?'“Dear other end. All further correspondence to the last mail van, under the clouds. There are forty of us aboard. We enclose the only two days of summer left.”':'“Dear other end. A very fine day here. Our records show you lost a parcel of summer on the eleventh of last frost. Kindly accept replacement in two parts.” Between your hands two hard blue days, warm as eggs.')
  })
}
function evidence(c,add){
  const k=here(c),f=c.f
  const act=(id,label,opts,fn)=>add(id,label,{group:'The missing post',...opts},fn)
  if(letters[k]&&!f[k]){
    const [title,label,text]=letters[k]
    act('trace',label,{},()=>{
      f[k]=true
      c.xp('lore')
      c.log(title+'. '+text)
    })
  }
  if(k==='Post'){
    if(!f.code) act('code','Ask a shutter for the official knock',{},()=>{
      f.code=true
      c.log('You hold up an imaginary letter. The shutter gives a noisy demonstration. Two knocks on the brass, one on the glass. Then it bites your fingers.')
    })
    if(f.letter) act('post','Post the weather letter',{},()=>{
      f.letter=false
      f.mailDue=c.hour+24
      c.log('A green mouth swallows it. On a slip of damp pink paper you receive a promise of a reply in one day.')
    })
  }
  if(k==='Chime'&&f.Chime&&!f.missing&&!f.passenger){
    const rescue=()=>{
      f.passenger=true
      f.knock=''
      c.log(f.forwarded?'Mallow has packed and repacked. This time she has a little bag of things she liked about the place. “Take it easy on the way up. There’s an egg in here.”':'The door swings in. A pair of boots walks up your chest. “Well, that was the worst first class I’ve ever had.” She straps herself to the ceiling. Bring the boat up intact.')
    }
    if(f.forwarded)act('latch','Open Mallow’s unlatched capsule',{hours:0,hint:'Bring her back aboard and surface intact.'},rescue)
    else if(c.has('sailPeal')) act('pipe','Pipe the old navy recall',{hours:0},rescue)
    if(!f.forwarded)for(const [id,label] of [['B','brass'],['G','glass']]) act(id,'Knock on the '+label,{hours:0,hint:'Three beats. Consult the shutters at the Post Office.'},()=>{
      f.knock+=id
      if(f.knock==='BBG') rescue()
      else if(f.knock.length===3){
        f.knock=''
        c.log('The capsule spits out a bill for excess postage. Try again.')
      }else c.log('The shell answers with an echo. '+f.knock)
    })
  }
  if(k==='Cloud'&&!f.cable) act('cable','Break the jammed cable free',{disabled:!capable(c,'ram')?'Fit a piston hammer or equip the deep grapnel.':undefined,hint:'Opens a direct passage between Button Wood and the Undersky.'},()=>{
    f.cable=true
    c.log('You beat at the rust until the cable leaps up through the slack. In one straight line it points the way back to Button Wood.')
  })
  if(k==='Dam') stair(c,act)
}
function stair(c,act){
  const f=c.f
  if(f.end) return
  if(!f.Dam) act('inspect','Read the address on the stairs',{},()=>{
    f.Dam=true
    c.log('Two destinations, both on fire. A manual test will give you one day to decide. If the stair goes unanswered it will fire a warning shot through the pier. Read the ledger at the Post Office and look below the clouds before you touch the lever.')
  })
  else if(!f.alarm){
    const start=act('start','Run the delivery test',{
      disabled:!f.Post||!f.Cloud?'Read the Post Office ledger and inspect the Undersky first.':undefined,
      hint:'Starts a 24-hour clock. You can evacuate the pier beforehand. Stitch requires at least five shuttles at the Loom and five felt stags at the Pasture. Other decisions need a stone letter or a pilot.'},()=>{
      f.alarm=c.hour+start.hours+24
      c.log('On the stair a bell smaller than your thumb starts to ring. A mile overhead a second bell answers and the entire staircase shudders. One day before the warning shot.')
    })
  }
  else {
    const end=(key,title,text)=>{
      f.end=key
      c.mark(key,title)
      c.log(text)
    }
    const b=f.reefs.Loom.n[1],d=f.reefs.Chime.n[2]
    act('stitch','Let the seam close over the postmark',{
      disabled:!f.Loom?'Inspect the seam at the Loom.':b<5||d<5?'Shuttles at Loom '+b+'/5. Felt stags at Pasture '+d+'/5.':undefined,
      hint:'Preserve both settlements, strand the mountain and end the ore rain.'},()=>{
      end('stitch','Sewed the mountain in place','For a minute you think nothing has happened. Then you realise the sound has gone. A dark thread runs through the last letter of the address, crosses itself and pulls tight. The mountain is a mountain again. Somewhere in the Undersky a band of travellers will have to walk the long way round.')
      c.give('belowGlass',3)
      c.xp('wild',3)
    })
    act('seal','Cancel the delivery with the stone letter',{cost:{belowBallast:1},hint:'Preserve the miners’ ore rain. Sacrifice the upside-down towns to the falling rock.'},()=>{
      end('seal','Kept the iron rain','The slot swallows the stone and says KEEP in a voice that carries all the way into the earth. Rusty water runs up the stair again. You watch it turn to gold. Far below, small groups of people on the road, leading animals.')
      c.give('coin',32)
      c.give('iron',4)
    })
    act('flood','Return the mountain to its owners',{disabled:!f.missing?'Rescue Mallow from the Bell Pasture first.':undefined,hint:'The lower sky gets its peak back. The old iron workings will flood.'},()=>{
      end('flood','Returned the missing peak','You ring the pilot’s bell. The false summit slides down through the stair like a foot through a stocking. From the country below a puff of steam, then a chain of signal fires all the way across the bright face of the world. Water pours into the empty workings.')
      c.give('gem',3)
      c.xp('heart',3)
    })
  }
}

function status(f){
  return list([hulls[f.hull][0],air(f)+' air','pressure '+rating(f),f.fit.length+'/'+bays(f)+' sockets'])+
    '. '+(list(f.fit.map(k=>fittings[k][0]))||'No fittings')+'.'+(f.etched?' Etched window.':'')+(f.ark!=null?' Ark holds '+title(f.ark)+'.':'')
}
const bookHints=[
  ...Array(6).fill('Look for each kind of lace, crab and stag.'),
  'More needles than shuttles, more hammers than felt.',
  'More ink, shuttles and felt than their counterparts.',
  'Find a moon where one line has taken all six places.'
]
const outcome={
  seal:'Iron rain feeds the mine. Search the Water Stair for iron.',
  stitch:'The seam holds. The silk web cushions your boat (+1 pressure).',
  flood:'The peak has gone home. The empty galleries form a shortcut to the pasture.'
}
// After the flood, string the colliery hose from Chime through Glade.
// Only the fitted valve persists between dives. Reel position belongs to the dive.
function colliery(c,add){
  const f=c.f,k=here(c)
  const tap=(id,label,hint,fn,hours=0)=>add(id,label,{group:'The flooded mine',hours,hint},fn)
  if(k==='Chime'&&!f.valve&&!f.pipe)tap('hose','Take the colliery hose','Lay through Button Wood first. Two more lengths reach any reef with the right roads. Fit the valve for an air or hull stop each dive.',()=>{
    f.pipe=['Chime']
    c.log('Where the gallery opens on the pasture a dozen men are playing dominoes. “You took our mountain. Find us a job.” A little engine down there still pumps good air. They couple a long red hose to the keel.')
  })
  if(f.pipe){
    if(f.pipe[1]==='Glade'&&k!=='Chime')tap('bolt','Fit the valve at '+name(k),'One stop per dive here. +4 air or +2 hull. Permanent until you send the hose back.',()=>{
      f.valve=k;f.pipe=false
      c.mark('colliery','Found work for the colliery crew')
      c.log('Three short tugs. A miner comes up the line hand over hand, a pot of tea balanced on his helmet. Until the first customer he proposes to take in mending.')
    },1)
    tap('rewind','Send the hose back','Reel it in at the Bell Pasture.',()=>{
      f.pipe=false;c.log('The red hose comes off like the skin of an apple.')
    })
  }
  if(f.valve!==k)return
  if(!f.breathed.includes('valve')){
    const use=()=>f.breathed.push('valve')
    if(f.air<air(f))tap('pump','Call for air','Up to 4 air. Uses this dive’s stop.',()=>{
      use();f.air=Math.min(air(f),f.air+4)
      c.log('The engineer blows a little flour into the pipe to show you which way the wind’s going. You spend the next minute sneezing.')
    })
    if(f.integrity<interior(f))tap('jack','Call for the air jack','Repair up to 2 hull. Uses this dive’s stop.',()=>{
      use();f.integrity=Math.min(interior(f),f.integrity+2)
      c.log('The bellows strain inside the frame. With a noise like a bung coming out of a barrel, the dent in the floor goes away.')
    })
  }
  tap('unbolt','Move the valve back to the pasture','Lay a fresh line from the Bell Pasture. Keeps the same stop limit this dive.',()=>{
    f.valve='';c.log('The engineer folds his stool and rides the valve home like a bicycle.')
  },1)
}
function aftermath(c,add){
  const f=c.f
  if(f.end==='flood')colliery(c,add)
  // The blue envelope identifies the van. As with Mallow, only landing
  // completes below:van. A lost load can be picked up on a later dive.
  if(f.end==='seal'&&f.address&&!c.done('below:van')){
    if(f.towing)add('slip','Send the mail van back down',{hours:0,hint:'The van returns to the Undersky. You can come back for it.'},()=>{
      f.towing=false
      c.log('Along the length of the fine wire a little procession of lights drops away into the dark.')
    })
    else if(here(c)==='Cloud')add('tow','Hitch the last mail van to the keel',{hours:0,hint:'Bring forty people out of the iron rain. Surfacing here with the van costs '+(ascent(c)+towCost(f))+' air. A Receiver watch waives the two extra air.'},()=>{
      f.towing=true
      c.log('There it is, the blue of your envelope, in the lee of a black hill. Hands come out of the letter slot to catch your rope. A thin wire runs back to the sorting office in case you have to let go.')
    })
  }
  if(here(c)==='Dam'&&f.end==='seal'&&f.ore!==c.day)
    add('ore','Skim the iron rain',{hint:'Collect two iron once a day.'},()=>{
      f.ore=c.day
      c.give('iron',2)
      c.log('A few drops cling to the outside of the window. They flatten out into shapes very like people running.')
    })
}
function elapsed(c,from,to){
  const f=c.f
  if(f.alarm&&!f.end&&!f.breach&&!f.warned&&to>=f.alarm){
    f.breach=true
    c.mark('breach','Heard the mountain knock')
    c.log('A single knock travels through the bones of the country. At the Lantern Sea the pier splits end to end. The market slips into black water. The boats fish everyone out, but the merchants will need help rebuilding.')
  }
  if(f.alarm&&!f.end&&f.warned&&from<f.alarm&&to>=f.alarm)
    c.log('A great report from the Lantern Sea. The empty pier has split down the middle. From high above the water the fishmongers cheer.')
  if(f.mailDue&&from<f.mailDue&&to>=f.mailDue)c.log('A bright blue envelope has arrived at the Lantern Sea drydock.')
  if(!diving(c))return
  f.air-=to-from
  if(f.air<=0){
    c.log('The bellows flop once, empty.')
    land(c,true)
  } else if(f.air<=ascent(c)) c.log(f.air===ascent(c)?'Just enough air left to surface.':'Air below ascent minimum. Find a vent or drop the keel.')
}
function note(c){
  const f=c.f
  if(!f.begun&&!f.father&&!f.calf) return
  const reminders=[]
  if(f.calf)reminders.push(reminder(c))
  if(!f.missing) reminders.push(f.passenger?'Surface to land Mallow.':f.forwarded?'Mallow waits in the unlatched capsule at the Bell Pasture.':!f.Glade&&!f.Chime?'Search Button Wood for the missing pilot.':'Missing pilot at the Bell Pasture.'+(f.code?' Knock brass, brass, glass.':' Ask a shutter in the Post Office.'))
  if(f.end) reminders.push(outcome[f.end])
  else if(f.alarm){
    reminders.push('Decide at the Water Stair.'+(f.alarm>c.hour?' Warning shot in '+(f.alarm-c.hour)+'h.':' The warning has sounded.')+
    ' For a stitch, at least five shuttles at the Loom and five felt stags at the Bell Pasture.')
  } else reminders.push('Read the Post Office ledger and inspect the Undersky. Test delivery at the Water Stair. '+findings(f)+'/5 clues.')
  if(f.breach&&!f.rescue) reminders.push('Rebuild the market at the drydock.')
  if(f.end==='flood')reminders.push(f.valve?'Colliery stop at '+name(f.valve)+'.':f.pipe?'Fit the hose after crossing from the Bell Pasture to Button Wood.':'Pick up the colliery hose at the Bell Pasture.')
  if(f.end==='seal'&&!c.done('below:van')){
    if(f.address)reminders.push(f.towing?'Surface intact with the last mail van.':'Find the last mail van in the Undersky.')
    else if(!f.letter&&!f.mailDue)reminders.push('Send word to the displaced families. Address a letter at the drydock.')
  }
  if(f.letter) reminders.push('Post the weather letter.')
  if(f.mailDue&&!f.address) reminders.push(f.mailDue>c.hour?'Mail in '+(f.mailDue-c.hour)+'h.':'Mail at drydock.')
  if(!f.press) reminders.push(f.book.length+'/9 plates landed.')
  return reminders.join(' ')
}
const places={
  belowSchool:{name:'The Little Equator',links:[],desc:'A schoolroom above a goat pen on the seventh moon. Six birthdays, ten local years apart. The school clock stops when you look away.'},
  belowPen:{name:'The Moon Pen',links:[],desc:'A fenced corner under the drydock. Salt water trickles out between the boards. The keeper’s boots are full of fresh grass.'},
  [yards]:{name:'Thimble Drydock',links:['under'],desc:c=>'Three bathyspheres hang like fruit above the black water. '+(c.f.missing?'Mallow has taken over the winch. Her father supervises from a folding chair.':'The winchman has his ear pressed to the rail.')+' A keeper is turning the pages of a book with a gloved finger.'}
}
for(const k of all) places[place(k)]={name:name(k),links:[],desc:sites[k][5]}
const path=['go:green','go:woods','go:fen','go:under','go:belowSlip']
const buy=(...items)=>['go:green','go:market',items.map(x=>'buy:'+x),'go:pass','go:mine','go:under','go:belowSlip']
const route=s=>s.split(' ').map(x=>['rest','wait'].includes(x)?x:'below:'+x)
const platesTrip=route('fit fitgrab fitlens close go draw0 draw1 draw2 draw3 draw4 draw5 draw6 year draw8 toPost toChime draw7 home')
const meet=route('hullfist go toPost code toChime vent trace B B G home talk')
const address=route('go toPost trace hook0 toChime vent toCloud trace home')
const launchTest=route('go toPost toDam inspect start')
const van=[buy('ink','wood'),route('hullfist'),address,launchTest,route('home rest rest rest go toLoom toDam seal home write go toPost post home rest rest rest answer go toPost toChime toCloud tow')]
const rigging=['sail:stores','sail:counterbuy',...Array(3).fill('sail:buysailTackle'),'sail:shut']
const nurse=route('pen namecalf rail go mooneat toLoom moonwest mooneat home')
const brood=route('go toPost toChime mooneggs home')
const pupils=route('pen carrypost rail go toPost mooneat toChime mooneast mooneast mooneat home')
const firstTwin=[path,nurse,brood,pupils,route('pen other twinChime twinPost twinGlade twinon rail go toPost toDam toLoom home')]
export default {
  id:'below',title:'The Small Almanac',places,
  needs:['sail'],guide:{at:'under',text:'Launch a bathysphere at Thimble Drydock. Keep a field book, follow the mail under a mountain or raise a little moon.'},
  items:{
    ...foundryItems,
    ...tenantItems,
    belowLife:{name:'Six Saturdays',desc:'Kit Pike’s account of the long decades between visits from her friend by the lake.',slot:'offhand',traits:{heart:2,lore:2},tags:'book paper',value:23},
    belowGlass:{name:'Moon glass',desc:'A marble containing a single day. Powers a moon fork at Thimble Drydock.',tags:'glass light',value:7},
    belowBell:{name:'Pilot’s bell',desc:'A bronze cup with a note the size of a mountain. The drydock broker buys these.',tags:'bronze metal bell',value:6,slot:'offhand',traits:{spirit:1,sail:1}},
    belowBallast:{name:'Stone letter',desc:'Useful at the Water Stair or rolled into a tension ring at Thimble Drydock.',tags:'stone letter',value:4},
    belowBook:{name:'The Small Almanac',desc:'Nine drawings on oilcloth. The bottom of every page says, in tiny type, PLEASE ADD TO THIS.',tags:'book guide',value:18,slot:'offhand',traits:{lore:2,wild:1}}
  },
  init:()=>({
    hull:'cup',fit:['lift','grab'],made:[],frame:false,haul:[],taken:[],roll:[],book:[],fixed:[],knock:'',page:'',ark:null,
    reefs:Object.fromEntries(all.map(k=>[k,initial(k)])),job:'normal',payload:[],lock:'',gauges:gauges(),calf:null,sling:null,birthday:null,school:null
  }),
  scene(c){
    const f=c.f
    if(c.at==='belowPen')return brief(c)
    if(c.at==='belowSchool')return notice(c)
    if(c.at===yards){
      let text='Base rig · '+status(f)+' Watch · '+f.job+'.'
      if(f.page==='book') text+='\n\n'+f.book.length+'/9 plates filed. '+[...new Set(bookHints.filter((_,i)=>!f.book.includes(i)))].join(' ')
      else if(f.page==='forge') text+='\n\n'+(f.made.length?'Built '+list(f.made.map(k=>fittings[k][0]))+'. ':'')+'Use Change fittings to install a part.'
      else if(!f.page) text+='\n\nButton Wood (1) branches to the Post Office (2) and Loom (3). Both reach the Water Stair (4). The post road also leads to the Bell Pasture (5). Stair and pasture meet at the Undersky (7). Air vents at Loom and Pasture.'
      if(!f.page&&f.calf)text+='\n\n'+f.calf.name+(f.calf.awake?' hitched. ':' ashore. ')+reminder(c)
      return text
    }
    if(!diving(c))return
    const k=here(c),r=f.reefs[k]
    return (instrument(c)?instrument(c)+'\n':'')+list(['Air '+f.air+'/'+air(f),'return '+ascent(c),'hull '+f.integrity+'/'+interior(f),'pressure '+sites[k][1]+'/'+rating(f),f.haul.length+' finds',f.roll.length+' plates'])+
      (f.passenger?' · Mallow aboard':'')+(f.towing?' · Mail van in tow':'')+
      (f.pipe?'\nHose · '+f.pipe.map(name).join(' → ')+' · '+(4-f.pipe.length)+' lengths left'+(f.pipe[1]!=='Glade'?' · start through Button Wood':''):f.valve?'\nColliery · '+name(f.valve)+(f.breathed.includes('valve')?' · spent':' · air or repair'):'')+
      '\n\nYear '+r.age+' · '+(r.night?'dark':'bright')+'. '+census(r)+'.'+underway(c,k)+twinScene(c)
  },
  actions(c,add){
    if(c.at==='belowPen')return pen(c,add,k=>sites[k][2])
    if(c.at==='belowSchool')return birthdays(c,add)
    if(c.at==='wheelYard')visitTyne(c,add)
    if(c.at===yards)return dock(c,add)
    if(!diving(c))return
    provisions(c,add,air(c.f))
    if(chamber(c,add,here(c),()=>land(c,true)))return
    helm(c,add)
    reefMeal(c,add,here(c),air(c.f),interior(c.f))
    evidence(c,add)
    aftermath(c,add)
    reef(c,add)
  },
  tick:elapsed,
  after:landTrain,
  defeat(c,at){
    if(!all.some(k=>place(k)===at))return
    const f=c.f
    reset(c)
    f.sling=null
    f.ark=null
    f.roll=[]
    f.haul=[]
    f.passenger=false
    f.towing=false
    f.pipe=false
    c.log('The empty sphere rises under its own steam.')
  },
  journal:note,
  tests:[
    {name:'three lengths from the pasture',steps:[path,meet,address,launchTest,route('flood home go toChime hose toGlade toPost toGlade toLoom toDam bolt pump home go toPost toDam pump home')],check:c=>c.f.valve==='Dam'&&c.f.air===7&&c.done('below:colliery')},
    {name:'a return address for Mallow',steps:[path,route('hullfist go toPost toChime trace B B G cut go toPost toChime latch home')],check:c=>c.f.missing&&c.has('belowBell')&&c.hp===16},
    {name:'the sky learns to read',steps:[firstTwin,route('pen other twinChime twinPost twinDam twinDam twinCloud twinon rail hullfist go toLoom toDam toPost toChime toCloud home')],check:c=>c.done('below:skyschool')},
    {name:'both at the desk',steps:[firstTwin,route('pen other twinChime twinPost twinDam twinLoom twinGlade twinon rail go toLoom toDam toPost toDam toLoom toGlade home')],check:c=>c.done('below:schoolmates')},
    {name:'black horses',steps:[path,nurse,brood,route('pen carryspindle rail go toPost toChime mooneast mooneast mooneat toPost mooneat toGlade moonwest mooneat home')],check:c=>c.has('belowWeather')},
    {name:'a roof in the rain',steps:[path,route('hullfist'),address,launchTest,route('seal home'),nurse,route('pen carryseal rail go toLoom toDam toCloud moonwest mooneat toDam moonwest mooneat home')],check:c=>c.done('below:moonseal')},
    {name:'the long way round',steps:[path,route('hullfist'),address,route('go toLoom trace shade year year vent year home go toPost toChime year home'),launchTest,route('stitch home pen namecalf rail go mooneat toLoom mooneast mooneat home'),brood,route('pen carrystitch rail go toLoom mooneat toDam toCloud mooneat toDam mooneat home')],check:c=>c.done('below:moonstitch')},
    {name:'six Saturdays',steps:[path,nurse,brood,pupils,route('pen mini walk2 decide0 walk2 decide1 walk2 decide1 walk2 decide1 walk2 decide0 walk2 decide1 goodbye rail go schoolbag class3')],check:c=>c.done('below:school')&&c.has('belowLife')&&c.f.reefs.Glade.n[1]===3},
    {name:'milk teeth',steps:[path,nurse],check:c=>c.has('belowTooth')&&c.f.calf.amber===2},
    {name:'two reefs touch',steps:[path,nurse,brood,pupils,route('pen carryvows rail go toLoom moonwest mooneat toDam moonwest mooneat home pen map pinGlade pinCloud rail go toCloud home')],check:c=>c.done('below:moonvows')&&c.done('below:abyss')},
    {name:'the drowned shift',steps:[path,meet,address,launchTest,route('flood home'),nurse,brood,route('pen carryflood rail go toChime mooneast mooneat toCloud mooneat home')],check:c=>c.done('below:moonflood')},
    {name:'catch slips, calf stays',steps:[path,nurse,route('go toPost toChime mooneggs cut')],check:c=>c.f.calf.ring[3]===-1&&!c.f.sling},
    {name:'whale bone steel',steps:['go:green','go:market','go:quay','go:coast',
      'board W W tapN tapE tapW W W N N bone tow'.split(' ').map(id=>'sail:'+id),
      'go:quay','go:market','go:pass','go:mine','go:under','go:belowSlip',
      route('forge scale close fit fitgrab fitband close go toPost toChime toCloud home')
    ],check:c=>c.done('sail:bones')&&c.done('below:abyss')&&c.f.integrity===3&&c.at===yards},
    {name:'extended frame',steps:[buy('iron','iron'),route('go toLoom hook0 toDam toPost hook0 home forge frame makelung close fit fitlung close go rest home')],check:c=>air(c.f)===14&&bays(c.f)===3},
    {name:'nine illustrations',steps:[path,platesTrip,route('book folio read8')],check:c=>c.has('belowBook')&&c.done('below:change')},
    {name:'the silk guild',steps:[path,platesTrip,route('book patent')],check:c=>c.done('below:patent')&&c.count('coin')===65},
    {name:'the passenger',steps:[path,meet],check:c=>c.done('below:missing')&&c.has('belowBell')},
    {name:'stamp returned',steps:[path,meet,address,launchTest,route('flood home go toChime home')],check:c=>c.done('below:flood')},
    {name:'the price of ore',steps:[path,route('hullfist'),address,launchTest,route('seal ore home')],check:c=>c.done('below:seal')&&c.has('iron',6)},
    {name:'stitch',steps:[path,route('hullfist'),address,
      route('go toLoom trace shade year year vent year home go toPost toChime year home'),
      launchTest,route('stitch home')],check:c=>c.done('below:stitch')&&!c.f.breach},
    {name:'warning shot',steps:[buy('rope','wood','wood'),route('hullfist'),address,launchTest,
      route('home rest rest rest rescue go toLoom toDam seal home')],check:c=>c.f.breach&&c.f.rescue&&c.done('below:seal')},
    {name:'evacuation',steps:[path,route('go trace home warn hullfist'),address,launchTest,
      route('home rest rest rest go toPost toDam seal home market')],check:c=>!c.f.breach&&c.has('fish',3)},
    {name:'blue letter',steps:[buy('ink'),route('hullfist'),address,route('write go toPost post home rest rest rest answer')],check:c=>c.done('below:address')},
    {name:'mail van at the air limit',steps:[van,route('wait wait home rescue loaves')],check:c=>c.done('below:van')&&c.f.air===0&&c.done('below:rescue')&&c.has('bread',4)&&c.hp===20},
    {name:'slip and recover the van',steps:[van,route('slip tow cut watch jobrescue go toPost toChime toCloud tow home')],check:c=>c.done('below:van')&&c.f.air===5&&c.hp===16},
    {name:'grapnel on the cable',steps:[['go:green',...Array(3).fill('bake'),'go:woods','go:fen','go:under','go:belowSlip'],rigging,route('hullfist go toPost toChime lock draw draw draw strap home tyne fee'),rigging,route('go toPost toDam toCloud lock draw draw draw strap home'),'wear:belowHook',route('go toLoom toCloud cable home go toCloud home')],check:c=>c.f.cable&&c.wears('belowHook')&&!has(c.f,'ram')},
    {name:'overpressure',steps:[path,route('hullkite go hook0 toPost toChime toCloud')],check:c=>c.at===yards&&c.hp===16&&!c.has('fish')},
    {name:'spent air',steps:[path,route('go draw0 hook0 rest')],check:c=>c.at===yards&&c.hp===16&&!c.f.book.length&&!c.f.taken.length},
    {name:'transfer',steps:[path,route('fit fitgrab fitchest close go ark3 toPost let home')],check:c=>c.f.reefs.Post.n[1]===5&&c.f.ark==null},
    {name:'stock a lost line',steps:[path,platesTrip,route('refuge stock3 close fit fitlens fitchest close go let home')],check:c=>c.f.reefs.Glade.n[1]===2},
    {name:'cable',steps:[buy('iron','iron'),route('hullfist forge makeram close fit fitgrab fitram close go toPost toChime vent toCloud cable hook2 home go toCloud sift home')],check:c=>c.f.cable&&c.has('gem',3)},
    {name:'refit',steps:[path,route('go hook1 toPost hook0 home forge makeprism makeband close fit fitlift fitgrab fitprism fitband close go years home')],check:c=>rating(c.f)===6&&c.f.reefs.Glade.age===3}
  ]
}
