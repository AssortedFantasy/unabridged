import {keys,ready,name,hands,friend,hired,trust,weather,fronts,load,cap,watchText,addHeat,settled,awayBill,thaw} from './base.mjs'

const sites={
  Camp:['The Oatcake','What was the best cabin lies on its side. Everything small and precious has rolled into the deep end. A length of stovepipe comes out of the captain’s window.'],
  Yard:['The Jawbone Yard','At first you take them for ships, ribs in the air. Then you see the teeth. Six sets of sledge tracks circle the yard, getting steadily closer to the middle.'],
  Gulf:['The Open Gulf','Beyond a very definite line there is dark moving water. On the far side of it you can see a low church spire travelling west at a good walking pace.'],
  Garden:['Garden of the Beam','A waist-high jungle in a strip twenty feet across. The leaves are green on one side and white on the other. As the light passes they close up like so many little purses.'],
  Tooth:['Split Tooth','At the top of this sharp ridge somebody has lowered a brass wire through a mile of ice. A stone knife has been left in the cut to keep it open.'],
  Sill:['The Still Forest','The bottoms of a million tree trunks, cut off level at the knee. Between them the ice is perfectly clear and the tops of the same trees can be seen waving in a little wind a long way down.'],
  Tower:['The Wick House','A great white cylinder with a dark band spiralling up its side. You put your foot on the first tread and a warm breeze comes down the winding stair to meet you.'],
}
export const places=Object.fromEntries(Object.entries(sites).map(([id,[name,desc]])=>['winter'+id,{name,desc,links:[]}]))
const graph=[
  ['Camp','Yard',2,'Between the broken bows and the first arch of bone you cross a long strip of ice swept clean of snow. Under it you can see all the plates that fell off the rack.'],
  ['Camp','Garden',2,'Halfway along the trail the smell of flowers and the smell of boiled cabbage are equally strong.'],
  ['Yard','Gulf',3,'Water springs up in the hollows left by your feet. You lengthen your stride. The little fountains keep pace.'],
  ['Garden','Tooth',3,'A few last trailing roots stick out through the snow almost to the crest of the ridge.'],
  ['Garden','Tower',4,'Every hundred paces there is a stone seat where you can turn your back to the wind and get your breath.'],
  ['Tooth','Sill',3,'The horizon splits. The lower of the two runs very close under your feet.'],
  ['Sill','Tower',2,'The weight of the tower has pressed a ring a little way into the forest floor.'],
  ['Sill','Gulf',4,'You step round a patch of ice with a face in it. Then another and another. For the last quarter mile you go sideways on your toes.'],
  ['Yard','Tooth',3,'With a good rope across the cut you are able to haul the whole sledge up on its side.','cross'],
  ['Tower','Camp',1,'The lamp catches you up. You land with a bump and spend some time rubbing your eyes.','beam'],
  ['Gulf','Camp',1,'A little sled ferry runs up and down the old channel, drawn by a sail the size of a bedsheet.','lane'],
]
const goods={blocks:'blocks',scrap:'scrap',grub:'food',canvas:'sailcloth'}
const capacity=(f,mate)=>6+Number(f.runner)*5+Number(f.dogs)*3+Number(Boolean(mate))*2
const size=f=>capacity(f,f.mate)
const count=(f,k)=>f.bag[k]||0
const empty=f=>Math.max(0,size(f)-load(f))
const take=(f,k,n=1)=>{f.bag[k]=count(f,k)-n}
const fill=(f,k,n)=>{const m=Math.min(n,empty(f));f.bag[k]=count(f,k)+m;return m}
const cargo=(k,n)=>k==='blocks'&&n===1?'block':goods[k]
const loadText=bag=>Object.entries(bag).filter(([,v])=>v>0).map(([k,n])=>n+' '+cargo(k,n)).join(', ')
const total=bag=>Object.values(bag).reduce((a,b)=>a+b,0)
export function cacheText(c){
  const caches=Object.entries(c.f.stashes).filter(([,bag])=>total(bag)>0)
  return caches.length?'Tagged stores · '+caches.map(([at,bag])=>c.place(at).name+' ('+loadText(bag)+')').join(' · ')+'.':''
}
const MAX=22
export const fieldText=c=>{
  const f=c.f
  if(c.at==='winterCamp')return [
    'Draw '+f.packing+' heat on departure. '+(f.escort?name(f.escort)+' will come.':'Travelling alone.')+' Warmth 2 saves one per crossing.'+(f.dogs?'':' Take food for the dogs.'),
    'Packed '+load(f)+'/6 · '+(loadText(f.bag)||'empty')+' · capacity on ice '+capacity(f,f.escort)+'.',
    awayBill(f,true),
    cacheText(c),
    f.tuned.length<3?'Sight from the summit above the Garden and at open water beyond the Yard.':'',
  ].filter(Boolean).join('\n')
  const cache=f.stashes[c.at]
  return watchText(f)+'\nSledge '+load(f)+'/'+size(f)+' · '+(loadText(f.bag)||'empty')+' · '+f.warmth+'/'+MAX+' warmth'+(f.mate?' · '+name(f.mate):'')+(f.dogs?' · six dogs':'')+(cache&&total(cache)?'\nOn the ice: '+loadText(cache):'')+'\nAt camp: '+f.heat+' heat, '+f.blocks+' blocks, '+f.grub+' food.'+(settled(f)?'':'\n'+awayBill(f,false))+(f.line&&c.at==='winterGulf'?'\n'+lineText(f.line):'')
}
const here=c=>c.at.slice(6)
export function unload(c,panic=false) {
  const f=c.f
  if(panic){
    const s=f.stashes[c.at]??={}
    for(const [k,n] of Object.entries(f.bag))s[k]=(s[k]||0)+n
    c.log('You mark the spot with a wooden tag and leave the load on the ice. The rescue line has a knot every hundred yards. For most of a watch you count them through your mittens. Your hand closes on a warm knot. The next one is inside the ship.')
  }else{
    for(const [k,n] of Object.entries(f.bag))f[k]+=n
    if(f.tank)addHeat(f,f.warmth)
    c.log('Home with '+(loadText(f.bag)||'an empty sledge')+'. '+(f.tank?'You bleed the heat back into the tank.':'The stones give up their last warmth to the snow.'))
    if(f.mate&&f.walks>=3)trust(f,f.mate)
  }
  f.mate='';f.bag={};f.warmth=0;f.walks=0;f.page='hearth';f.escort=''
  c.move('winterCamp')
}
function pack(c,add){
  const f=c.f, group='Sledge party'
  for(const n of [6,12,18]) if(n!==f.packing) add('pack'+n,'Plan for '+n+' heat',{group,hours:0,hint:'Withdraw when you set out. Up to 22 warmth with equipment.'},()=>{
    f.packing=n;c.log('You lay out '+n+' spaces on the warming rack.')
  })
  if(f.escort)add('alone','Travel alone',{group,hours:0},()=>{f.escort='';c.log('You put the spare harness back on the wall.')})
  for(const k of keys) if(k!==f.escort&&ready(f,k))add('invite'+k,'Ask '+name(k)+' to join you',{group,hint:hands[k].trade+' Off duty until you return.',hours:0,disabled:f.crew[k].trust<0?'Restore trust first':''},()=>{
    f.escort=k;c.log(name(k)+' puts on an extra pair of socks.')
  })
  for(const k of ['grub','blocks','scrap']) {
    if(count(f,k)<3)add('load'+k,'Pack one '+cargo(k,1),{group:'Sledge load',hours:0,disabled:!f[k]?'Out of stock':load(f)>=6?'Pack the rest on the ice':'',hint:k==='blocks'?'Burn for 4 warmth.':k==='grub'?'Bribe dogs or share for 1 warmth.':'Build a bridge or repair the lamp.'},()=>{
      f[k]--;fill(f,k,1);c.log('Packed: '+loadText(f.bag)+'.')
    })
  }
  if(load(f))add('clear','Unpack the sledge',{group:'Sledge load',hours:0},()=>{
    for(const [k,n] of Object.entries(f.bag))f[k]+=n
    f.bag={};c.log('All the stores go back into the mess.')
  })
}
function move(c,add){
  const f=c.f, point=here(c), start=point==='Camp',mate=start?f.escort:f.mate
  if(f.deep?.charter==='crew')for(const dest of start?Object.keys(sites).slice(1):['Camp']){
    const disabled=start?(mate&&(!ready(f,mate)||f.crew[mate].trust<0)?'Change companion':f.heat<f.packing?'Heat the stove or take less':''):''
    add('fly'+dest,'Fly to '+sites[dest][0],{group:'Pilots of the new countries',hours:1,disabled,hint:start?'Draw '+f.packing+' heat. No warmth lost on the flight.':'Keep all supplies and unload normally.'},()=>{
      c.log('Three stars at the end of a wing. The dogs go quiet as you lift off.')
      if(start){
        f.mate=mate;f.heat-=f.packing;f.warmth=Math.min(MAX,f.packing+(mate==='bell'?3:0)+Number(c.has('winterPin'))*2)
        if(!f.known.includes(dest))f.known.push(dest)
        c.move('winter'+dest)
      }else unload(c)
    })
  }
  for(const [a,b,base,text,gate] of graph){
    if(gate&&!f[gate]||(a!==point&&b!==point))continue
    const dest=a===point?b:a
    const storm=['storm','cut'].includes(weather(f))
    const gulf=[a,b].includes('Gulf')&&weather(f)==='tide'
    const path=f.cairns.includes(dest)&&f.cairns.includes(point)
    const cost=Math.max(1,base+Number(storm&&mate!=='noll')+Number(gulf)-Number(c.trait('warmth')>=2)-Number(f.insulated)-Number(f.dogs)-Number(path)-Number(c.done('crag:home')&&!gate&&[a,b].includes('Tooth')))
    const hours=gate==='beam'||f.dogs||(path&&f.runner)?1:2
    const disabled=start?(f.escort&&(!ready(f,f.escort)||f.crew[f.escort].trust<0)?'Change companion':f.heat<f.packing?'Heat the stove or take less':''):f.warmth<cost?'Not enough warmth':''
    add('to'+dest,sites[dest][0]+' · −'+cost+' warmth',{group:'Cross the ice',hours,disabled,
      hint:(start?'Draw '+f.packing+' heat. ':'')+(gulf?'Flooded edge. ':'')+(path?'Marked route. ':'')+(storm?'Biting wind. ':'')+(gate?'Shortcut.':'')},()=>{
      if(start){
        f.mate=f.escort;f.heat-=f.packing;f.warmth=Math.min(MAX,f.packing+(mate==='bell'?3:0)+Number(c.has('winterPin'))*2)
      }
      f.warmth-=cost;f.walks++
      if(!f.known.includes(dest)){f.known.push(dest);c.xp('wild')}
      c.log(text)
      if(dest==='Camp')unload(c)
      else c.move('winter'+dest)
    })
  }
}
function trail(c,add){
  const f=c.f,group='On the ice',p=here(c)
  if(!f.cairns.includes(p))add('flag','Mark the trail',{group,hint:'Cross between two marked points for 1 less warmth. Camp is marked.'},()=>{
    f.cairns.push(p);c.log('You raise a little standard of red cloth and tamp the snow till it stands stiff.')
  })
  if(f.warmth<MAX){
    for(const [k,n] of [['blocks',4],['grub',1]])if(count(f,k))add('use'+k,k==='grub'?'Eat a serving':'Burn a block',{group,hours:0,hint:'Recover '+n+' warmth.'},()=>{
      take(f,k);f.warmth=Math.min(MAX,f.warmth+n);c.log('The feeling begins to come back into your toes.')
    })
    if(c.has('oil'))add('oil','Use lamp oil',{group,hours:0,cost:{oil:1},hint:'Recover 7 warmth.'},()=>{
      f.warmth=Math.min(MAX,f.warmth+7);c.log('For a moment you are at the centre of a small and very hot world.')
    })
  }
  const s=f.stashes[c.at]
  if(s&&total(s))add('fetch','Recover cached stores',{group,hours:0,disabled:empty(f)?'':'Sledge full',hint:'Take up to '+empty(f)+' goods. The rest stay here.'},()=>{
    for(const [k,n] of Object.entries(s))s[k]-=fill(f,k,n)
    c.log('The tags lead you straight to the cache. On board: '+loadText(f.bag)+'.')
  })
  if(s&&empty(f)&&total(s)>empty(f)&&Object.values(s).filter(Boolean).length>1){
    for(const [k,n] of Object.entries(s))if(n)add('fetch'+k,'Recover only '+goods[k]+' · '+Math.min(n,empty(f)),{group:'Tagged stores',hours:0},()=>{
      s[k]-=fill(f,k,n)
      c.log('You lash the bundle to the runners. On board: '+loadText(f.bag)+'.')
    })
  }
  if(load(f))add('cache','Cache the whole load',{group,hours:0,hint:'Leave the goods here until you need them.'},()=>{
    const s=f.stashes[c.at]??={}
    for(const [k,n] of Object.entries(f.bag))s[k]=(s[k]||0)+n
    f.bag={};c.log('You mark the cache with a wooden tag.')
  })
  add('rope','Follow the rescue line home',{group,hours:5,hint:'No warmth required. Leave the load here for a later trip. The watch clock keeps running.'},()=>unload(c,true))
}
function yard(c,add) {
  const f=c.f
  if(!f.dogs){
    const cost=hired(f,'rem')||c.rank('wild')>=3?1:2
    add('dogs','Feed the team',{disabled:count(f,'grub')<cost?'Pack '+cost+' food':'',hint:'Travel in 1 hour. Save 1 warmth. Three more spaces.'},()=>{
      take(f,'grub',cost);f.dogs=true
      c.log('Six gaunt dogs arrange themselves in front of your sledge. One by one, as if they had rehearsed it, they lift their left forelegs to go into harness. The leader’s collar says SUNDAY and on the other side, in smaller letters, ALSO ANSWERS TO DUMPLING.')
      c.mark('team','Took on Sunday and her five')
    })
  }
  if(empty(f)>0)add('bone','Saw the old bone',{hours:2,hint:'Pack up to 4 blocks.'},()=>{
    const n=fill(f,'blocks',4);c.log('The bone is porous and full of oil. '+n+' blocks. Your saw hits a harpoon head with somebody’s initials still clear on the shaft.')
  })
  if(!f.cross){
    const cost=hired(f,'oss')?1:2
    add('cross','String the rope bridge',{hint:'Open a shortcut to Split Tooth.',disabled:!c.has('rope')&&count(f,'scrap')<cost?'Bring a rope or '+cost+' scrap':'',hours:2},()=>{
      if(count(f,'scrap')>=cost)take(f,'scrap',cost)
      else c.take('rope')
      f.cross=true;c.log('You sink one end into a great canine tooth. The other goes round a horn of rock which is much the same size and colour.')
    })
  }
  if(f.dogs&&!f.copper)add('kennel','Let Sunday lead',{hint:'Look for the old kennel. Any stores that won’t fit stay tagged here.'},()=>{
    f.copper=true
    c.log('Three times round the yard and straight down a hole. There is a brass wheel in here, a little frozen rug with LEVEN on it, and food enough to last one dog a year. The wheel will drive the horizon glass at camp.')
    const left=5-fill(f,'grub',5)
    if(left){
      const cache=f.stashes[c.at]??={}
      cache.grub=(cache.grub||0)+left
      c.log('You tag '+left+' spare servings and leave them under the brass wheel’s old cover.')
    }
  })
}
function garden(c,add) {
  const f=c.f
  if(empty(f)>0)add('crop','Pick bell roots',{hours:2,hint:'Up to 3 food. Twice that while the beam passes here every fourth watch.'},()=>{
    const n=fill(f,'grub',f.watch%4===0?6:3);c.log('There is a little seed inside each root which really does ring when you shake it. '+n+' servings.')
  })
  if(!f.seedlings)add('cutting','Take a winter cutting',{hint:'Carry the living root to the Still Forest.'},()=>{
    f.seedlings=1;c.log('As you cut the stem a thread of brilliant green runs down under the ice and away towards the trees. You wrap the root in a sock.')
  })
  if(f.warmth<MAX&&(f.watch%4===0||f.beam))add('bask','Stand in the beam',{hint:'Recover 6 warmth.'},()=>{
    f.warmth=Math.min(MAX,f.warmth+6);c.log('A green tendril wraps itself round your wrist and for a moment a whole row of leaves opens along your arm.')
  })
  if(!f.honey&&f.calf)add('bee','Wait for the black bees',{hours:2},()=>{
    f.honey=true;c.give('winterHoney',2);c.mark('spring','Watched the black bees return')
    c.log('A cloud of insects comes pouring out of the gulf. They ride the warm air from a single great breath. Before the light swings away you get two plugs of soft black honey. The little hollows fill up before your eyes.')
  })
}
function tooth(c,add) {
  const f=c.f
  if(!f.soundings)add('sound','Draw up the wire',{hours:2},()=>{
    f.soundings=true
    c.log('The wire leads to a little box of lead. The last soundings of the Saint Noon, by Leven Kirke. One figure is underlined again and again. In a year the bottom had come up a thousand fathoms. “Father, please sail your usual course. I’ll show the light to bring you round.”')
    if(hired(f,'noll')) {trust(f,'noll');c.log('Noll turns the page over. There is a smear of pink on it. “She used to do her figures in beetroot juice. I could smell her homework across the house.”')}
  })
  if(empty(f)>0)add('salvage','Split the wreck of the mast',{hours:2,hint:'Pack 2 scrap, then 2 sailcloth if there’s room.'},()=>{
    const n=fill(f,'scrap',2),m=fill(f,'canvas',2);c.log('The canvas comes off the buried spar like the skin of a boiled onion. '+n+' scrap, '+m+' sailcloth.')
  })
  if(!f.shout&&f.dogs)add('howl','Answer the team’s howl',{},()=>{
    f.shout=true
    c.log('There should be an echo. Instead you hear a girl say, very distinctly, “Will somebody take those dogs out of the kitchen?” The sound comes from the thin red star over the open water.')
  })
}
function sill(c,add){
  const f=c.f
  if(!f.chip&&!f.prism)add('chip','Break off a flake of old sky',{hint:'Make a night prism at the workshop.'},()=>{
    f.chip++;c.log('The first inch of the ice contains a little weather of its own. Tiny flecks of snow rise to a blue ceiling and turn into swans.')
  })
  if(f.seedlings===1)add('plant','Fit the cutting to a stump',{hint:'Spend 3 warmth.',disabled:f.warmth<3?'Too cold':''},()=>{
    f.warmth-=3;f.seedlings=2;c.mark('wood','Joined the two halves of a forest')
    c.log('The leaves fold. A hand comes up through the ice and holds the two cut surfaces together until they take. When it goes away you see a whole party of people standing in the branches below you, dressed for an outing. One has a basket of spoons.\n\nThe forest is growing in two skies. Judging by the years on the wood, it has been doing this for three million summers.')
  })
  if(f.seedlings===2&&empty(f))add('bough','Lower the sledge into the branches',{hours:2,hint:'Trade with the other sky for 3 blocks and 2 food.'},()=>{
    fill(f,'blocks',3);fill(f,'grub',2);c.log('They have been wanting a close look at the sledge for a long time. For the loan of it they put on a little kindling and a bag of fruit.')
  })
  if(f.seedlings===2&&!f.spoons)add('spoons','Ask the picnickers about Bell',{},()=>{
    f.spoons=true;f.dial=true
    c.log('They pass up the handle of a thistle spoon. It has a dial engraved along its back. “Her brother showed us how to use it,” they explain. “Keep it pointing at the red lamp. That’s his kitchen.” You can read any pair of star sights now.')
  })
}
function tower(c,add){
  const f=c.f
  if(!f.keeper)add('keeper','Climb to the lamp room',{},()=>{
    f.keeper=true
    c.log('The keeper is sitting on a stool with her back to you. You are halfway through an apology when you realise you can see the window latch through her. There is a baby sleeping in a hood of amber under the lamp. A clay bird stirs on the sill.\n\n“Saint Noon, seventeen souls,” it says in a woman’s voice. “Transferred into the red kitchen ahead of the ice. Baby too young to take the light. Please advise my apprentice I have made a very grave error in the order of operations.”')
    if(hired(f,'oss')){trust(f,'oss');c.log('Oss takes the keeper’s shawl off the back of the door and folds it once, twice and again until it fits in his pocket.')}
  })
  if(f.keeper&&!f.beam){
    const n=hired(f,'oss')||c.rank('craft')>=3?0:1
    add('wick','Refocus the revolving lamp',{hours:2,disabled:count(f,'scrap')<n?'Bring a scrap (or Oss)':f.warmth<4?'Need 4 warmth':'',hint:n+' scrap and 4 warmth. Open the channel and a shortcut home.'},()=>{
      take(f,'scrap',n);f.warmth-=4;f.beam=true;c.mark('beam','Turned the lamp on the sea')
      c.log('A piece of white metal holds the shutters apart. The beam goes out over the gulf and the ice opens like a fan. You see the whole way home in an instant. At the very end of the arc a little green shoot opens and closes its mouth.')
    })
  }
  if(f.beam&&!f.nurse)add('nurse','Take the baby to the ship',{hint:'Requires two food on the sledge.',disabled:count(f,'grub')<2?'Pack two food':''},()=>{
    take(f,'grub',2);f.nurse=true;trust(f,'bell')
    if(f.dispute==='name')f.heard=false
    c.log('On the third spoonful the baby wakes. By the fourth she has decided what she thinks of bell roots. You send her straight down the beam in her basket. The cry comes back to you a moment later from camp.')
  })
  if(f.beam&&f.sparkKey&&!f.woman&&c.has('winterFlame'))add('woman','Pour in the keeper’s last minute',{hours:2,hint:'Use the travelling flame.'},()=>{
    f.woman=true;c.take('winterFlame');c.mark('woman','Returned a keeper to her post')
    if(['theft','case'].includes(f.dispute))f.heard=false
    c.log('The trick is to get the last drop of flame in before the first drop knows it’s home. The keeper leans back on her stool. “I left the gas on,” she says in horror. Then she sees the date. For a long time she watches the light go round.')
    trust(f,'oss',2)
  })
}
// A pull closes the net and increases tension. The calf surges in a
// four-beat cycle. Leaving a line tied off preserves progress.
const beat=[1,-2,2,-1]
const signed=n=>n>0?'+'+n:String(n)
const lineText=l=>'Calf '+l.left+' fathoms out · tension '+l.tension+'/5 · next surges '+[0,1,2].map(i=>signed(beat[(l.turn+i)%4])).join(', ')+'. Land each pull between 1 and 5 tension.'
// The whale's village can reach the wreck even while the sledge is stranded.
// One shared breath per two local watches. A thaw doesn't undo a lost watch.
function belfry(c,add){
  const f=c.f,group='Parish of the Deep'
  if(!f.lung)return
  if(!f.belfry){
    add('belfry','Answer the submerged bell',{group,hours:2,hint:'Melt the cable free with 8 sledge warmth. The parish can send heat to either end or wake a sleeper.',disabled:f.warmth<8?'Need 8 warmth':''},()=>{
      f.warmth-=8;f.belfry=true;c.mark('belfry','Heard the parish under the sea')
      c.log('The cable round the calf had a bell rope inside it. You thaw it out by inches and put your mitten against the frayed end. Somebody gives you three sharp tugs.\n\nAn old woman comes up in a barrel. Her hat is full of steam. “We’ve been trying to get through to the ship. Lovely pipe you’ve got in the captain’s window.” She can put one breath up it every other watch. A little heat anywhere along the line, or name somebody sleeping in amber and the whole parish will sing them up.')
    })
    return
  }
  const next=f.nextBreath??0
  if(next>f.watch){
    const hours=6*(next-f.watch)-f.hour
    add('breath','Wait for the mother to surface',{group,hours,hint:'Another breath on watch '+(next+1)+'. The Oatcake still burns food and fuel unless relieved.'},()=>{
      c.log('At first it looks like a black hill coming out of the sea. Washing flaps on the hill. Someone on it is waving a hat.')
    })
    return
  }
  const ring=(id,label,hint,disabled,run)=>add(id,label,{group,hours:0,hint:hint+' One breath shared. Next on watch '+(f.watch+3)+'.',disabled},()=>{
    f.nextBreath=f.watch+2
    run()
  })
  ring('pipe','Blow steam up the stovepipe','Add 8 heat at camp.',f.heat>=cap(f)?'Camp heat full':'',()=>{
    addHeat(f,8)
    c.log('A small white mushroom goes up over the Oatcake. “How can you tell whether it’s worked?” you ask. “You wait for the swearing.”')
  })
  ring('barrel','Hold your stones over the barrel','Recover 8 sledge warmth.',f.warmth>=MAX?'Stones hot already':'',()=>{
    f.warmth=Math.min(MAX,f.warmth+8)
    c.log('The stones come out smelling of lavender. “It’s washday,” says the old woman.')
  })
  for(const k of keys)if(f.crew[k].still)ring('ring'+k,'Ring for '+name(k),'Wake '+name(k)+' at camp for 6 sledge warmth. No food.',f.warmth<6?'Need 6 warmth':'',()=>{
    f.warmth-=6
    c.log('The old woman hums the name into the barrel. By the time it comes up through the stove at the Oatcake a hundred people are singing it.')
    thaw(c,k)
  })
}
function gulf(c,add){
  const f=c.f,l=f.line
  if(!f.lane)add('sail','Scout an open lead',{hours:3,disabled:weather(f)!=='tide'&&!hired(f,'noll')?'Wait for flood or bring Noll':'',hint:'Open a route for the launch, and a shortcut back.'},()=>{
    f.lane=true;c.log('You stake a route through the pressure ridges with blackened bones. A dead straight road, if you happen to be looking at it from underwater.')
  })
  if(!l&&!f.calf)add('throw','Catch the line round the calf',{hint:'Free a young chimney whale caught in a cable. 2 warmth.',disabled:f.warmth<2?'Need two warmth':''},()=>{
    f.warmth-=2;f.line={tension:2,left:8,turn:0}
    c.log('It is as long as the ship with a fine plume of smoke rising from a little hole above its eyes. A barbed cable has got round the base of the tail. You’ll need it within reach of your knife. Keep the line taut through each surge. Too tight and you have to start over.')
  })
  if(l){
    for(const [id,label,delta,reach] of [
      ['pull','Haul hard',2,3],['hand','Take a turn',1,2],['hold','Brace',0,0],['give','Pay out',-2,-1],
      ...(f.dogs||hired(f,'noll')?[['team','Pull together',1,3]]:[]),
    ]){
      const n=l.tension+delta+beat[l.turn%4]
      add(id,label,{group:'Whale line',hint:'Tension → '+n+'. '+(n<1?'Slack. Lose a fathom.':n>5?'The line will snap.':signed(reach)+' progress.')},()=>{
        l.turn++
        if(n>5){f.line=null;c.log('For the briefest instant the rope hums like a bowstring. Then it’s in the air. You will have to catch it again.');return}
        if(n<1){l.left++;l.tension=1;c.log('The calf dives through a loop. You lose a fathom getting it free.');return}
        l.left-=reach;l.tension=n
        if(l.left>0){
          const pull=l.left<=2?'For the first time you can see the knot. There is a little red thread running through each strand.':'The line runs into the little V between your heels. You can feel the great heart through the soles of your boots.'
          c.log((id==='give'?'You let a fathom run through your gloves. The calf takes it all in a single gulp.':id==='hold'?'You lie down full length on the ice. The rope raises you by the shoulders.':n===5?'The rope sings. One of the strands pops out white as a tooth.':pull)+' '+l.left+' fathoms out.')
          return
        }
        f.calf=true;f.line=null;c.xp('wild',3);c.mark('breath','Freed the chimney whale')
        c.log('With one cut you slip the cable off the tail. The whale rolls over. Miles and miles away in the night its mother rolls too. The heat of their breath reaches you a minute later, laden with the smell of hot bread. The cold will be one less every watch. Watch the Garden for bees.')
      })
    }
  }
  if(f.calf&&!f.lung)add('lung','Listen at the breathing hole',{hours:2},()=>{
    f.lung=true;f.warmth=MAX
    c.log('One breath. The little chimney on the horizon leans over. On the next breath you see the cross on the church spire going down into the sea. A village has been growing there on the mother’s back. Its bells come through the ice like a pulse. Your stones are white hot.')
  })
  belfry(c,add)
  if(f.letter&&!f.people&&f.nurse)add('landing','Bring the basket to the gulf',{hours:2},()=>{
    f.people=7;c.mark('landing','Seven of seventeen')
    // A dock meeting before this landing was by shadow, including old saves.
    if(f.reunion)f.shadowOnly=true
    if(f.dispute==='name')f.heard=false
    c.log('The baby’s first cry brings a woman running through the underside of the ice. She stops with her feet against yours and her hands out. The ice goes clear as air and the next thing you know you are standing knee deep in a warm kitchen passing the baby to her mother. Six people follow her up. Ten send letters. Leven wants very much to see the sea again.')
  })
}
const scenes={Yard:yard,Gulf:gulf,Tooth:tooth,Garden:garden,Sill:sill,Tower:tower}
export function field(c,add){
  const base=c.at==='winterCamp'
  if(base)pack(c,add)
  else scenes[here(c)](c,add)
  move(c,add)
  if(!base)trail(c,add)
}
