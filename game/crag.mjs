import {loom,loomLoad,loomNote,unload} from './crag/loom.mjs'
import {flock,flockNote} from './crag/herd.mjs'
// crag off high via cragHut. crag:first (summit), crag:home (round trip),
// crag:gate / crag:well / crag:spring (water settlement), crag:school,
// crag:kin, crag:spawn. cragPlumb, cragLace, cragBook, cragPearl.
import {dogActions,dogScene,dogInit,dogNote,dogItems,dogPlaces} from './crag/patrol.mjs'
import {patrolTests} from './crag/replays.mjs'
const roster = {
  you: {name:'You', intro:'You have the last word on this rope.'},
  sef: {
    name:'Sef', skill:'rock', title:'Sef Dey, church thief',
    intro:'“Professional removal of redundant saints.” Sef can shin up a church on the mortar joints. He carries a pair of boots two sizes too small in his pack. “For my sister. First woman on top, I’ll lay odds. They gave us the rest of her things when they called off the search.”',
    wish:'Find Eda’s last bivouac on the fifth ledge.',
    talk:[
      '“She was the good one. I used to break into the offertory and leave a penny stolen from the last church behind and she’d go around topping up the difference. Made me terrible particular what I took in the end.”',
      'Sef pulls up a bit of rope and twists it under your nose until the strands open. “See the red one inside? Her idea. If you can see red on the outside it’s time to buy another rope. Churches use theirs until there’s a death.”',
      '“Once I got as far as the bottom of the last tower before I realised it was a real man I’d got in the sack. Those new contemplative orders are still as the grave.”',
    ],
    slip:'Sef comes off in a shower of little stones. He tries to make the sign against sudden death but he has hold of the rope with both hands.',
    catch:'Sef checks every buckle twice. “I see why they put so many wings on those things.”',
  },
  vel: {
    name:'Vel', skill:'air', title:'Vel Pike, retired roofer',
    intro:'A small woman with a braid as thick as an arm. She pegs an invoice to the air with a knife, waits for a lull and catches both on the way down. “I want to start a school for guides. Give us the first three pitches with a fixed rope all the way and I’ll teach up there for free.”',
    wish:'Fix lines up the first three pitches. Inspect them together on ledge three.',
    talk:[
      '“The secret is to have people on the ground who know exactly how fast you can come down. Dead easy to find chaps who’ll drag a man through a blizzard. Try getting somebody to stay home and count hours for you.”',
      'Vel shows you where she wrote her first lesson on her palm. WHAT IF THE TEACHER FALLS? “I’m getting on. Want to know for my own sake.”',
      '“I married for his eyes. Knew a rotten beam at sixty paces. When the sickness took him I stayed on roofs for a whole season. Went from one to the next on a plank. Had half the city lowering their cats to me.”',
    ],
    slip:'The wind gets the hood over Vel’s eyes. Even as she slips out of sight her voice is carrying up the cliff, clear and furious. “Brake hand DOWN!”',
    catch:'Vel gets her hair loose from the buckle. She wants to know exactly what you did so she can put it in the book.',
  },
  pip: {
    name:'Pip', skill:'ice', title:'Sir Pip of the Upper Orr',
    intro:'An otter in a mail shirt has come on behalf of a fish. “The last glass loaches in the Orr are all old females. You will notice a blue speck in each eye. The bucks used to come down with the melt. I’d like to follow the ice up and see what’s keeping them.”',
    wish:'Cut a sample from the blue ice on ledge two. Take it to the lake on six.',
    talk:[
      'Pip was knighted for pulling a baron out of a salmon weir. “Of course I was the one that put him in it. We’d been at war all spring. He remembered nothing but the rescue so I let bygones be bygones.”',
      '“Count the stones between here and the river. Allow a day for each stone. That’s what it costs a loach to come home.” Pip leans far out over the drop. “There, that one with the white stripe. I remember that one.”',
      'Sir Pip takes a pebble out of a little pocket behind his foreleg and rubs it against his cheek. It is time, he explains, for evening services.',
    ],
    slip:'Pip goes over backwards, feet still going. A sharp wet whistle comes from under the lip.',
    catch:'Pip bites the rope very hard. After a while he lets go and gets out a needle to mend it.',
  },
}
const people = Object.keys(roster)
const names = key => roster[key].name
const goals = {
  race:['Win the red stocking', 'Back from the top in 24 hours. The winner gets the purse of 30 coin inside. Fixed ropes allowed.'],
  map:['Survey all eight pitches', 'Take a bearing at each ledge, including the top, then come back for a survey tool and 16 coin. Bearings survive retreats.'],
  rescue:['Recover the lost patrol', 'Find the patrol’s copper nameplates on ledges 1, 4 and 7 and return to the hut. No summit required. 12 coin and their captain’s field book.'],
}
const stops = [
  ['Broom Hut', 'The rafters are heavy with drying socks. Seven years ago the peak of Mount Tod poked through a cloud and stayed there. Every few hours something rings against the rock, high up. Vel has ruled out bells.'],
  ['The Horse', 'A smooth saddle big enough to pitch a tent on. Below the pommel wild bees go about their business in a split oak. They must fly a quarter mile straight down for nectar.'],
  ['Blue Larder', 'Every summer a clear blue pane comes into the daylight here. Things suspended in it this season include a fish, an apple core and half of a very expensive comb.'],
  ['The Schoolroom', 'Two walls and a ceiling of stone. Scraps of chalk in a dry hollow. From here all the mistakes on the first three pitches are beautifully apparent.'],
  ['Camp Kettle', 'The old iron kettle is still on a hook in the overhang. A slow drip fills it. On the rock behind it somebody has drawn the whole mountain the wrong way up.'],
  ['Eda’s Nest', 'A cradle of curved ash, slung from two hooks that look too small for it, sways by a thin little waterfall. Under the waterfall the stone has put on a coat of white enamel.'],
  ['The Standing Lake', 'A surface of dark water stands vertically between two walls like a door. At the bottom it dwindles to a trickle feeding the falls. A pair of green eyes swim up to inspect your feet.'],
  ['Slippery Acre', 'You step out of the shade onto what looks very much like common land. The grass grows straight out sideways. A cow pat, dry as paper, tumbles away towards the stars.'],
  ['The Last Inch', 'Your axe meets brick. The round patch of sky overhead has a chain hanging through its middle. There are little pink worms crawling in the mortar.'],
]
// Two lines for each pitch. The harder side is often the easier descent.
// [name, discipline, grade, descent adjustment, description]
const pitches = [
  [
    ['Bee crack','rock',3,1,'Wedge a fist in the split and turn until it sticks. The bees clean the honey off your knuckles as you go.'],
    ['Flag traverse','air',4,-1,'A white flag on a pole shows where to let go with your feet. For six long strides the flag is level with your eyes.'],
  ],[
    ['Frozen beck','ice',4,0,'The water under the ice runs in little leaps, like the pulse in your thumb.'],
    ['The Chimney','rock',4,-1,'Back against one wall and knees against the other. The smell of wood smoke in here is a trick of the mind.'],
  ],[
    ['Narrow Jack','air',4,0,'Jack is as wide as your boot and about as steady. A mile of sunlit ground opens between your legs.'],
    ['The Organ','ice',5,-1,'Putting your weight on one pipe sets off a singing in the others. A sharp rap with the axe brings them all into tune.'],
  ],[
    ['Shepherd’s back','rock',5,0,'A slab bare of holds. Cling with the whole sole of the foot and throw the hips away from the slope.'],
    ['Crooked ladder','air',5,-1,'The first three rungs have rotted through. After that the wood is sound but the ladder develops opinions about which way to go.'],
  ],[
    ['The Barber','ice',6,-2,'A beard of icicles hangs over the crux. Take a small one by the middle and pull straight down.'],
    ['Two pennies','rock',5,1,'Two old coins hammered into a seam. Just enough metal showing to take the very edge of a nail.'],
  ],[
    ['Petticoat','air',5,0,'Catch a gust under your coat. When it fills the sleeves you can float right over the bad bit.'],
    ['Eel run','ice',6,-1,'Something black flashes past in the ice. For a moment you can see the bones inside it perfectly.'],
  ],[
    ['Old tusk','rock',6,-1,'A spiral of pale limestone, brittle at the tip. Break off bits of the mountain and toss them up. They stay there.'],
    ['Milk path','ice',6,0,'Small round white stones roll under the glaze, each in its own pocket. You go carefully from one to another.'],
  ],[
    ['The Inversion','air',7,-2,'A long swing out, a moment with the whole world turning under your fingers, a long swing in.'],
    ['Brick teeth','rock',6,0,'Nine great blocks, precisely laid. The distance between courses gets smaller as you near the middle.'],
  ],
]
const fronts = [
  ['frost',0,0,-1,'The air sparkles. Each frozen step will take a nail.'],
  ['sun',-1,0,1,'The rock is warm enough for bare hands. Ice is beginning to sweat.'],
  ['thaw',1,-1,2,'The mountain sheds a skin. The air is perfectly still.'],
  ['gale',0,2,0,'Loose ends snap like whips.'],
  ['sleet',2,1,0,'Water runs in sheets over the holds.'],
  ['mist',0,-1,1,'You can see your own little shadow walking about in the air.'],
]
const columns = {rock:1,air:2,ice:3}
const weather = (c,h=0) => fronts[Math.floor((c.hour+h+c.f.shift)/3)%fronts.length]
const eta = c => 3-(c.hour+c.f.shift)%3
const signed = n => n>0?'+'+n:String(n)
const level = c => c.f.path.length
const allFixed = (f,n) => Array.from({length:n},(_,i)=>f.lines[i]).every(Boolean)
const load = f => f.food+f.iron+Number(f.mail)+loomLoad(f)
const cached=(f,h)=>['food','iron'].map(k=>f.cache[k+h]?f.cache[k+h]+' '+(k==='food'?'supper':'iron')+(f.cache[k+h]===1?'':'s'):'').filter(Boolean).join(', ')
const stock=f=>Array.from({length:7},(_,i)=>cached(f,i+1)?(i+1)+' · '+cached(f,i+1):'').filter(Boolean).join(' / ')
const drag = f => Math.max(0,Math.ceil((load(f)-5)/3))
const stamina = (f,key) => f.energy[key]
const status = f => f.team.map(k=>names(k)+' '+stamina(f,k)+'/5'+(f.injury.includes(k)?' hurt':'')+(k===f.lead?' leads':'')).join(' · ')
const fatigue = (f,k,n) => {f.energy[k]=Math.max(0,Math.min(5,stamina(f,k)-n))}
const revive = (f,n) => f.team.forEach(k=>fatigue(f,k,-n))
const trained = (c,k,t) => k==='you' ? Math.min(2,Math.floor(c.rank({air:'guile',rock:'craft',ice:'wild'}[t])/2)) : Number(roster[k].skill===t)*2
const rating = (c,k,t) => 2 + trained(c,k,t) + Number(c.f.trust.includes(k)) - Math.max(0,3-stamina(c.f,k)) - Number(c.f.injury.includes(k))
const tag = (f,k) => k==='you'?'your':names(k)+'’s'
function friend(c,k) {
  if (!c.f.trust.includes(k)) {
    c.f.trust.push(k)
    c.xp('heart',2)
    c.log(names(k)+' now trusts your calls. +1 on every lead.')
  }
}
const plack = {
  1:'YOLE, H., medic. Her plate hangs on a bit of twine round the neck of a hive. Somebody has made an annual offering of fresh flowers here, most recently an hour ago.',
  4:'MUSK, L., sapper. Wedged under the heel of the kettle to level it. Under it you find a whole stack of coarse paper, each sheet a new attempt at a drawing of the same little dog.',
  7:'WEEK, O., captain. Dented in the middle. You turn it over. “We voted three to none. Fed up of being given orders by men with all their toes. If found send back pay to the Horse. Look after my dog.”',
}
function reset(f) {
  f.woven=f.web=false
  if(f.lash)f.lash=[]
  f.doeRide=false;f.sled=null;f.dogTea=false;f.dogRations=false
  Object.assign(f,{energy:{you:5,sef:5,vel:5,pip:5},injury:[],path:[],fall:null,style:'free',lead:'you',top:false,mail:false})
}
function pack(f) {
  return f.food+' suppers · '+f.iron+' irons'+(f.mail?' · postbag':'')+(f.web?' · net set':'')+(f.lash?.length?' · loom +'+loomLoad(f):'')+' · load '+load(f)+'/12 (difficulty '+signed(drag(f))+')'
}
function plan(f) {
  return f.goal==='race'?'24h race':f.goal==='map'?'Bearings '+f.bearings.length+'/8':'Nameplates '+f.plates.length+'/3'
}
function home(c,bail) {
  const f=c.f
  const summit = f.top
  c.move('cragHut')
  c.log(bail?'You pull the red cord of the rescue kite. A pair of great canvas wings springs out and the lot of you go skimming down to the hayfield. Someone else will have to fetch the gear.':'You step off the rock. Soft ground comes as a frightful shock. There are people clapping, and you have to be told what for.')
  if (!bail) {
    if (summit) {
      if (c.mark('home','Up and down Mount Tod')) {
        c.give('cragLace')
        c.log('The other guides take one bright lace from each of your boots and knot them into the Tod braid. Wear it on ice.')
      }
      if (f.mail) {
        c.give('coin',6)
        c.log('You shake a dozen little packets out of the postbag. Each contains a seed and a painting of the tree to which it aspires. Six coin in postage.')
        f.posts++
      }
    }
    if (f.plates.length===3 && !f.paid.includes('rescue') && f.goal==='rescue') {
      f.paid.push('rescue'); c.give('coin',12); c.give('cragBook')
      c.mark('patrol','Honourably discharged')
      c.log('The corporal looks at the plates, turns the last one over, and is silent for quite a long time. “Killed in action,” she says firmly, making three crosses. “Did you happen to see which hive?” She hands you the captain’s field book. It’s full of drawings of dogs. A folded contour map falls out of the back.')
    }
    if (summit && !f.paid.includes(f.goal)) {
      if (f.goal==='map' && f.bearings.length===8) {
        f.paid.push('map'); c.give('coin',16); c.give('cragPlumb')
        c.mark('chart','Mapped both sides of up')
        c.log('They put your chart in the schoolhouse on a spindle. Geography lessons now conclude with a brisk spin. You get sixteen coin and a plummet that can find either down.')
      }
    }
    if (summit && f.letter && !f.kin) {
      f.kin=true; c.mark('kin','Two pairs of boots')
      c.log('A pair of boots stands beside the fire. Next to them, a much smaller pair, wet with well water. Sef tips a letter out of the toe. “She says she wants to get to know me again. That’s what I wanted too. Only I thought I’d be saying it to a heap of stones.”')
    }
  }
  reset(f)
  f.active=false
  f.food=4; f.iron=4
  if (f.paid.includes(f.goal)) f.goal=''
}
// Judge the actual finish time after the last pitch, including slow climbing
// and any changes to travel time from the rest of the world.
function finish(c,a,previous) {
  const f=c.f
  if (c.at==='crag4') unload(c) // includes a sled returning from the Acre
  if (c.at!=='cragHut' || f.goal!=='race' || !a.id.startsWith('crag:down') || !previous.flags.crag.top) return
  const over=c.hour-f.start-24
  if (over>0) return c.log('The last grain of sand fell '+over+'h ago. Vel’s neighbours have been keeping your soup hot.')
  f.paid.push('race'); f.goal=''; c.give('coin',30); c.mark('race','Won the red stocking')
  c.log('A great cheer! You break the worsted thread with the egg clock still running. The stocking contains thirty coin and a little note from the previous champion. “It comes out of the wash that colour.”')
}
function arrive(c,i,down,route,when=c.hour) {
  const f=c.f
  if (down) f.path.pop()
  else f.path.push({route,when})
  f.style='free'
  if (level(c)===0) return home(c,false)
  c.move('crag'+level(c))
  if (level(c)===4) unload(c) // even when following ropes straight through
  if (level(c)===8) {
    f.top=true
    if(f.letter&&!f.kin)c.log('A dry envelope is waiting under a stone at the well. This time carry Eda’s letter down on foot to Broom Hut.')
    if (c.mark('first','Reached the bottom of the highest well')) {
      c.xp('wild',3)
      c.log('A bucket shoots up past your face. It hits the sky with the noise that rings the length of Mount Tod. A very small girl peers down the shaft at you. “Mother,” she shouts. “There’s people in our well!”\n\nYou put a hand through the circle of bricks and your blood goes the other way. Above the cloud is another country. Every drop coming through this well leaves a little stone behind. You’ve spent all this time climbing a stalactite.')
    } else if(f.end==='spring')c.log('No one at the rim. The wind through the hole in a broken roof tile makes a noise like a cat asking to be let in.')
    else c.log('A crowd of faces at the rim. Someone tosses you an apple and it comes to rest in the middle of the air.')
  }
  if (!down && f.lines[i] && f.lines[i]!==route+1) c.log('You can take the other line down on the fixed rope.')
}
const styles = {
  free:['Climb free','One hour. On a slip you’ll have to rescue the leader.'],
  slow:['Cut steps and holds','+2 to the roll, two hours, costs 2 stamina. Check the weather in one hour.'],
  piton:['Drive a fixed line','Spend one iron for +2. Arrest any slip. Success opens a permanent safe route both ways.'],
  haul:['Haul on the rope','Spend 2 stamina from each companion to add +1 per helper. Cancels pack weight.'],
}
function climbs(c,add) {
  const f=c.f, h=level(c), k=f.lead
  const help=f.team.filter(x=>x!==k)
  for (const [id,[label,hint]] of Object.entries(styles)) {
    if (id!==f.style) add('stance'+id,label,{group:'Technique',hours:0,hint,
      disabled:id==='piton'&&!f.iron?'Out of irons':id==='haul'&&help.some(x=>stamina(f,x)<2)?'Helpers need 2 stamina each':''},()=>{
      f.style=id
      c.log(label+'. '+hint)
    })
  }
  function pitch(i,down) {
    const dir=down?'down':'up'
    const group=(down?'Descend to ':'Climb to ')+stops[down?i:i+1][0]
    const line=f.lines[i]
    if (line) {
      add(dir+'rope','Follow fixed rope · '+pitches[i][line-1][0],{group,hint:'Safe passage. No stamina cost.'},()=>{
        c.log('Hand over hand. The little loops of rope come up wet, then dry, then wet again.')
        arrive(c,i,down,line-1)
      })
      const step=down?-1:1
      let end=h
      while(f.lines[down?end-1:end]) end+=step
      const hours=Math.abs(end-h)
      const follow=(key,to,duration,hint)=>add(dir+key,'Follow the ropes to '+stops[to][0],{group:'Fixed ropes',hours:duration,hint},()=>{
        c.log('You count the knots as they run through your fist. '+duration+' pitches to '+stops[to][0]+'.')
        for(let n=0;n<duration;n++) {
          const j=i+n*step
          arrive(c,j,down,f.lines[j]-1,c.hour+n)
        }
      })
      if(hours>1)follow('through',end,hours,'Pass '+(hours-1)+' intermediate '+(hours===2?'ledge':'ledges')+' without stopping. One hour per pitch, no stamina cost.')
      for(let n=2;n<hours;n++){
        const to=h+n*step
        if(cached(f,to)){
          follow('cache',to,n,'Stop at your cache on ledge '+to+' · '+cached(f,to)+'.')
          break
        }
      }
    }
    const {style}=f, slow=style==='slow', haul=style==='haul', fix=style==='piton'
    const w=weather(c,Number(slow))
    pitches[i].forEach(([name,t,g,d,prose],j)=>{
      if (line===j+1) return
      // A thaw can erase the steps cut on the way up. The warm front
      // starts six hours into each eighteen-hour cycle and lasts three.
      const trail=f.path[i]
      const same=down && trail.route===j
      const sinceThaw=(c.hour+Number(slow)+f.shift+12)%18
      const melted=same && t==='ice' && (sinceThaw<3 || c.hour+Number(slow)-trail.when>=sinceThaw)
      const grade=g+(down?d:0)+(melted?1:same?-1:0)
      const kit=Number((t==='ice'&&c.trait('warmth')>=2)||(t==='rock'&&c.trait('dig')>=2)||(t==='air'&&c.trait('focus')>=2))
      const rapport=Number(k!=='you'&&f.trust.includes(k)&&c.rank('heart')>=4)
      const gear=kit+rapport+(t==='ice'?(f.end==='spring'?1:f.end==='well'?-1:0):0)+Number(t==='ice'&&c.has('cragLace'))+Number(i>=6&&c.has('cragPlumb'))+Number(i<4&&c.has('cragBook'))
      const weight=haul?0:drag(f)
      const bonus=haul?help.length:(slow||fix?2:0)
      const need=grade+w[columns[t]]+weight-rating(c,k,t)-bonus-gear
      const odds=Math.min(6,Math.max(0,7-need))
      const cost=slow?2:1
      const disabled=stamina(f,k)<cost?'Change leaders or recover':fix&&line?'One rope per pitch':fix&&!f.iron?'Out of irons':haul&&help.some(x=>stamina(f,x)<2)?'Helpers need 2 stamina each':''
      const hint=(melted?'Your steps melted (+1). ':same?'Retrace your line (−1). ':'')+'Grade '+grade+' '+t+' · '+w[0]+' '+signed(w[columns[t]])+' · pack +'+weight+' vs '+names(k)+' '+rating(c,k,t)+' + technique '+bonus+' + kit & trust '+gear+'. '+cost+' stamina.'+(odds<6?' Roll '+need+' or more on a six-sided die.':'')
      add(dir+j,name+' · '+odds+'/6',{group,hint,disabled,hours:slow?2:1},()=>{
        fatigue(f,k,cost)
        if (haul) help.forEach(x=>fatigue(f,x,2))
        if (fix) f.iron--
        const roll=1+c.rand(6)
        f.style='free'
        c.log(prose+' '+names(k)+' rolled '+roll+'.')
        if (roll>=need) {
          if (fix) {
            f.lines[i]=j+1
            c.log('You fix a rope through the eye of the iron. It’ll be here next time.')
          }
          if (!f.climbed.includes(name)) {
            f.climbed.push(name); c.xp(({rock:'craft',ice:'wild',air:'guile'})[t],2)
            if (f.climbed.length===16) {
              c.mark('all','Every line on Mount Tod'); c.give('gem',2)
              c.log('You unpick the two crystal eyes of the little stone hare left for the last of the sixteen lines.')
            }
          }
          arrive(c,i,down,j)
        } else if (fix) {
          c.log('The iron bends into a fishhook and holds. You all get back to the ledge. The iron stays where it is.')
        } else if (f.web) {
          f.web=false
          c.log('The new net sags almost to the next ledge. '+(k==='you'?'You land':names(k)+' lands')+' gently on a ladder of knots. It takes a knife to get you all free. The net is spent.')
        } else {
          f.fall={key:k,tension:Math.min(6,1+need-roll+weight),terrain:t}
          c.log(k==='you'?'First you lose the wall. Then you lose the air out of your lungs. There is a jerk and the two halves of the cliff close round you like a book.':roster[k].slip)
        }
      })
    })
  }
  if (h<8) pitch(h,false)
  if (h>0) pitch(h-1,true)
}
function rescue(c,add) {
  const f=c.f,{key:k,tension:t,terrain}=f.fall
  function land(hurt) {
    f.fall=null
    if (hurt && !f.injury.includes(k)) f.injury.push(k)
    if (hurt) c.log('The pendulum slams '+(k==='you'?'you':names(k))+' into the rock. Bruised ribs (−1 on leads until treated).')
    else c.log(k==='you'?'You crawl over the lip, make a fist in the grit and hold on. A hand comes to rest on the back of your head.':roster[k].catch)
    if (hurt && k==='you') c.hurt(4)
    if (hurt) fatigue(f,k,5)
  }
  for (const x of f.team.filter(x=>x!==k)) {
    const power=1+stamina(f,x)+trained(c,x,terrain)
    const n=Math.max(1,t-1-trained(c,x,terrain))
    add('lift'+x,'Haul with '+names(x)+' · strength '+power,{disabled:power<t||!stamina(f,x)?'Too tired to lift':null,hint:'Spend '+n+' stamina to recover the leader safely.'},()=>{
      fatigue(f,x,n); c.log('Heel against a nub of rock, a deep breath before every pull. The rope comes in a hand at a time.'); land(false)
    })
  }
  if (t>1 && f.food) add('dump','Drop a supper',{hours:0,hint:'Reduce tension by 2.'},()=>{
    f.food--; f.fall.tension=Math.max(1,t-2)
    c.log('A round of cheese rolls along the wall beside you, accelerating steadily until it takes flight.')
  })
  if (f.iron) add('brake','Set an iron brake',{hint:'Spend an iron to end the fall safely.'},()=>{
    f.iron--; c.log('You take the load on the iron and slip in a second loop to stand in.'); land(false)
  })
  add('swing','Swing into the wall',{hint:'Bruises the leader. Lose 4 health if it’s you.'},()=>{
    c.log('“Give it slack!”'); land(true)
  })
}
function bivouac(c,add) {
  const f=c.f, h=level(c)
  const group='Bivouac'
  for (const k of f.team) if (k!==f.lead) add('lead'+k,'Let '+names(k)+' lead',{group:'Rope order',hours:0,hint:'Rock '+rating(c,k,'rock')+' · air '+rating(c,k,'air')+' · ice '+rating(c,k,'ice')+'. Resets technique.'},()=>{
    f.lead=k; f.style='free'
    c.log(k==='you'?'You take the sharp end.':names(k)+' takes the sharp end.')
  })
  if (f.team.some(k=>stamina(f,k)<5)) {
    add('camp','Share a hot supper',{group,disabled:!f.food?'No suppers left':'',hours:2,hint:'Spend one supper. Fully restore stamina.'},()=>{
      revive(f,5); f.food--
      const visitors=f.team.filter(k=>k!=='you')
      const k=visitors[f.meals%visitors.length]
      const n=f.talk[k]||0
      c.log(roster[k].talk[n%3]); f.talk[k]=n+1; f.meals++
    })
    add('cold','Make a cold camp',{group,hours:5,hint:'Restore 3 stamina each. Ordinary rest only heals health.'},()=>{
      revive(f,3)
      c.log('You sit in a row under a scrap of oiled silk. Whoever sits in the middle gets a little sleep.')
    })
  }
  if (f.injury.length) add('splint','Bind '+tag(f,f.injury[0])+' ribs',{group,hours:2,hint:'Treat one injury. Restore 2 stamina to the patient.'},()=>{
    fatigue(f,f.injury.shift(),-2)
    c.log('A long strip of linen and a gentle hand take the edge off the pain.')
  })
  if (load(f)<12 && c.has('bread')) add('bread','Pack a loaf for supper',{group,cost:{bread:1},hours:0},()=>{
    f.food++; c.log('You wrap the loaf in a woollen sock to keep it soft.')
  })
  if (load(f)<12 && c.has('iron')) add('forge','File a new piton',{group,cost:{iron:1}},()=>{
    f.iron++; c.log('You sharpen one end, crook the other and put it on the rack.')
  })
  const steel=c.tagged('steel').find(id=>!c.item(id).slot)
  if (steel&&load(f)<=10) add('steel','Forge two steel pitons',{group,cost:{[steel]:1},hours:c.rank('craft')>=3?1:2},()=>{
    f.iron+=2;c.log('Two long slivers with a slight spring to them. In a pinch you could drive one through the eye of the other.')
  })
  if (h>0 && h<8) {
    for (const kind of ['food','iron']) {
      const key=kind+h, n=f.cache[key]||0
      const noun=kind==='food'?'supper':'iron'
      if (f[kind]) add('stash'+kind,'Cache one '+noun,{group:'Ledge cache',hours:0,hint:'Lighten the pack. Supplies stay between attempts.'},()=>{
        f[kind]--; f.cache[key]=n+1
        c.log('You wedge the '+noun+' under a flat stone and scratch your sign on it.')
      })
      if (n && load(f)<12) add('take'+kind,'Collect '+noun+' ('+n+')',{group:'Ledge cache',hours:0},()=>{
        f.cache[key]--; f[kind]++
        c.log('A mouse has made an ambitious start on the stone. The '+noun+' is safe.')
      })
    }
  }
}
function ledge(c,add) {
  const f=c.f, h=level(c), has=k=>f.team.includes(k)
  if (h && !f.bearings.includes(h)) add('map','Take a bearing ('+f.bearings.length+'/8)',{},()=>{
    f.bearings.push(h)
    c.log([
      'The chimney of Broom Hut is exactly in line with the church at the pass.',
      'The point of the shadow falls on the blue pane, however high the sun climbs.',
      'Call down a number. The echo comes back a little higher every time.',
      'Your bead of mercury divides in two and creeps to the ends of the rule.',
      'Plumb and level disagree by a good fifteen degrees. You draw both versions.',
      'The compass points into the water. There is a small whirlpool at the spot.',
      'You measure the great circle drawn by a single flying ant. It is not very great.',
      'Using an old inscription as a benchmark, you work out exactly how much taller Mount Tod has grown this year. Three bricks and a worm.',
    ][h-1])
  })
  if (plack[h] && !f.plates.includes(h)) add('plate','Retrieve a copper nameplate',{},()=>{
    f.plates.push(h); c.log(plack[h])
  })
  if (h===2 && has('pip') && !f.sample) add('sample','Excavate the fish with Pip',{},()=>{
    f.sample=true
    c.log('It’s a buck all right. Under a lens the blue speck resolves into a little bunch of eggs. “They take turns,” says Pip. “We were wrong about the females.” He puts the eggs under his tongue.')
  })
  if (h===3 && has('vel') && !f.school) add('school','Sit Vel’s examination',{disabled:!allFixed(f,3)?'Fix ropes on pitches 1–3 first':'',hours:2},()=>{
    c.log('“What if the teacher falls?” Vel asks, and steps backwards off the lip. You belay her on the fixed rope. She climbs up, brushes herself off and does it again from the next ledge. At the bottom somebody has already put a hand up to ask a question.\n\nBy the time she gets back there are seven names on the roll. The pupils will keep Camp Kettle stocked.')
    f.school=true; c.mark('school','Founded the School of Falling'); friend(c,'vel')
  })
  if (h===4 && f.school && !f.supply) add('soup','Collect the class provisions',{disabled:load(f)>9?'Need three spaces':'',hint:'Two suppers and an iron, once per expedition.'},()=>{
    f.supply=true; f.food+=2; f.iron++
    c.log('Two little covered dishes. On the lid of one, in very good writing, “In emergency break gravy.” There is a spare iron under the plates.')
  })
  if (h===5 && has('sef') && !f.clue) add('nest','Unpick the ash cradle',{},()=>{
    f.clue=true
    c.log('Sef eases a strip of ash out and holds it up to the light. Someone has ruled it in inches. “She’s measured a child on here. Look, at three months, at six months. At a year.” The last notch is dated yesterday. “Eda?” he calls, very quietly.')
  })
  if (h===6 && has('pip') && f.sample && !f.spawn) add('spawn','Have Pip sound the lake',{},()=>{
    f.spawn=true
    c.log('He swims off into the wall. Dawn breaks in there, a bright bar of gold moving down through the dark, and suddenly it’s full of fish. He comes back with an egg under each eyelid. “They need us to let the water down once a year. Even a bucket a minute, so long as it’s the right minute.”')
    friend(c,'pip'); c.mark('spawn','Found the glass nursery')
  })
  if (h===8) crown(c,add)
  loom(c,add,h,load(f))
}
const settlements = {
  well:['Set the white plug','A full well for the village. The lake will shrink and the ice routes get harder. Collect cloth at the well.',
    'You set a pale disc of stone in the throat of the spring. The line of damp creeps up the wall and after a little while the bucket comes down and goes up full. Through the bricks you hear the first splash of somebody emptying a tub into the street, just for the pleasure of it. Down on the mountain a silver thread snaps.'],
  spring:['Break out the sill','A permanent spawning run. The villagers must move. Ice holds better. Take glass loaches at Orr Ferry.',
    'The chisel goes in easily. When the sill drops the whole column moves under your feet like a swallow taking off. The bucket rattles down empty. At its mouth the houses of the village are coming apart, roof tiles going into little stacks on carts. A mile below, in a great fan of spray, the first fish come home.'],
  gate:['Build a tilting sluice','Use two irons. Preserve the village and the run. The school must staff the gate every spring. Both trades open.',
    'Two irons for pivots. Vel’s pupils to ride the counterweight, a marked strip of ash for a gauge and the exact minute from a fish’s eye. The bucket tips. A single thin stream breaks in two across the blade. The people on each end of the rope see their share arrive.\n\nThere will be early thaws. People will get old and die and somebody will have to remember why the little line on the stick matters. The first watch goes on duty this afternoon.'],
}
function crown(c,add) {
  const f=c.f
  if (!f.council) add('council','Climb into the bucket',{},()=>{
    f.council=true
    c.log('They wind you into a square full of sheeted looms. The washing flaps towards the ground. A woman introduces herself as Eda Dey, elected keeper of the well of Little Furlong. She is the only one in the square who can look at you without crossing her eyes.\n\n“Before the roads came back our water ran one way in spring and the other way the rest of the year. Now it just sits there between us. We’ve had the last of the flax. Another year and we’ll have to move.”\n\nShe can give you the tools to tip the balance either way. To restore the old rhythm she’d need someone below to tell her when, someone up here for the gauge and some very good rope workers.')
  })
  if (!f.council) return
  if (f.team.includes('sef') && f.clue && !f.letter) add('boots','Hand over the little boots',{},()=>{
    f.letter=true
    if(f.end==='spring')c.log('As you hold the boots over the dark shaft, a voice from a tent made of sailcloth calls out, “Don’t you dare.” Eda lifts the flap. “First you lose me, Sef. Now you’re going to lose my boots.” He goes down on his knees to help her put them on.\n\nHer daughter Joan laces up the other one. They’ve stayed behind to mind the last of the furniture. Eda asks you to carry a letter down on foot. “If you take the kite it’ll blow away.”')
    else c.log('Eda turns them over and over in her hands. “You’ve had these all this time?” Sef nods. “You owe me six years’ rent on those boots.” She opens her arms and he goes into them like a little boy.\n\nThe little girl in the square is her daughter, Joan. Eda’s been taking her halfway down the mountain on fine days to see where her uncle lives. She’ll send a letter down the old way. “You’ll have to go home for it. Don’t you dare go out on the kite.”')
    friend(c,'sef')
  })
  if (!f.end) for (const [id,[label,hint,story]] of Object.entries(settlements)) {
    const missing=[!f.spawn&&'Pip’s timing',!f.school&&'Vel’s school',!f.letter&&'Sef’s reunion',f.iron<2&&'two irons'].filter(Boolean)
    add(id,label,{group:'Water rights',hint:hint+' Permanent.',disabled:id==='gate'&&missing.length?'Need '+missing.join(', '):'',hours:2},()=>{
      if (id==='gate') f.iron-=2
      f.end=id
      c.mark(id,label); c.xp(id==='gate'?'craft':'heart',3)
      c.log(story)
      if (id==='well' && f.team.includes('pip')) c.log('Sir Pip puts his helmet on over his eyes. “I’m going to need a bigger pocket,” he says after a while. “A lot of eggs to carry.”')
      if (id==='spring' && f.team.includes('sef')) c.log('Sef offers to carry a loom down. Eda laughs. “You haven’t tried carrying one across a room.”')
    })
  }
  if (f.end && f.end!=='spring' && !f.linen) add('linen','Help the weavers dress the loom',{hours:2,hint:'Receive three cloth once per expedition.'},()=>{
    f.linen=true; c.give('cloth',3)
    c.log('They sit you under the loom to pass up the ends of the warp. The cloth they give you for the work falls up round your ears until you get it out of the square.')
  })
  if (!f.mail) add('mail','Take the downhill post',{disabled:load(f)>=12?'Full pack':'',hint:'One space. Come down on foot for six coin.'},()=>{
    f.mail=true
    c.log(f.end==='spring'?'Inside the empty well house, on a nail above the high water mark, a waxed postbag. In a child’s hand on the flap, “Forward all replies to the camp below.”':'Joan gives you a waxed bag. “If you fall, hold it above your head.” She thinks this over. “Or under your feet.”')
  })
}
function hut(c,add) {
  const f=c.f
  for (const k of people.slice(1)) {
    const r=roster[k], member=f.team.includes(k)
    add('hire'+k,(member?'Stand down ':'Recruit ')+r.title,{hours:0,group:'Choose two partners',hint:r.skill+' specialist. '+r.wish,disabled:!member&&f.team.length===3?'Stand down a partner first':''},()=>{
      if (member) {
        f.team.splice(f.team.indexOf(k),1)
        c.log(r.name+' takes a turn minding the hut.')
      } else {
        f.team.push(k)
        if(k==='sef'&&f.letter)c.log('Sef is ready at the door with a pair of new boots on a string. “She sent measurements. These are for Joan.”')
        else if(k==='pip'&&f.spawn)c.log('Pip shuts the lid of a tiny silver watch. “In another minute we’d have had to call it tomorrow.”')
        else c.log(r.intro)
      }
    })
  }
  for (const [id,[label,hint]] of Object.entries(goals)) if (id!==f.goal && !f.paid.includes(id)) {
    add('job'+id,label,{group:'Optional contracts',hours:0,hint},()=>{
      f.goal=id; c.log('You sign in pencil. '+hint)
    })
  }
  const group='Outfit'
  if (load(f)<8) {
    for (const id of ['food','iron']) add('pack'+id,'Add one '+(id==='food'?'supper':'iron'),{group,hours:0},()=>{
      f[id]++; c.log('You pull the straps tight.')
    })
  }
  for (const id of ['food','iron']) if (f[id]) add('drop'+id,'Leave one '+(id==='food'?'supper':'iron'),{group,hours:0},()=>{
    f[id]--; c.log('You leave it for the next party.')
  })
  add('out','Tie in below Mount Tod',{group,hours:0,disabled:f.team.length!==3?'Choose two partners':'',hint:'Eight pitches up, eight down. The hut lends eight supplies per attempt. Technique resets after each pitch.'},()=>{
    reset(f); f.lead=f.team[1]; f.start=c.hour; f.active=true; f.supply=false; f.linen=false
    c.move('crag0')
    c.log('You count the knots in the rope, all three of you, separately. '+names(f.lead)+' will take the first lead.\n\nChoose a technique, then a route. Six in six is sure. Steady hands matter below three stamina. Rock rewards craft, ice rewards wild skill, air rewards guile. For every three supplies over five, add one difficulty. For another point use warmth 2 on ice, dig 2 on rock or focus 2 in air. At heart 4 trusted partners gain a point too. Camp to restore stamina.')
  })
}
const places={cragHut:{name:stops[0][0],desc:stops[0][1],links:['high']}}
stops.forEach(([name,desc],i)=>{
  places['crag'+i]={name:i?name:'The foot of Mount Tod',desc:i?desc:'The first pitch throws a long grey shadow over the meadow. A little of the grass is white with wax.'}
})
const on = c=>c.at==='crag'+level(c)
const approach=['go:green','go:market','go:pass','go:high','go:cragHut']
const run=s=>s.split(' ').map(a=>'crag:'+a)
const opening=[approach,run('hirevel hirepip jobmap dropfood dropfood dropfood dropfood packiron packiron packiron packiron out')]
const fixed=Array(8).fill('crag:downrope')
const tour=[opening,run('leadpip stancepiton up1 map stancepiton up0 map leadvel stancepiton up0 map school stancepiton up1 map soup camp stashfood takefood plate leadpip stancepiton up0 map stancepiton up1 map stancepiton up1 map leadvel stancepiton up0 map council mail'),fixed]
export default {
  id:'crag',title:'Mount Tod',needs:['plateau'],
  guide:{at:'high',text:'At Broom Hut, choose two rope partners. Climb eight pitches and find your own way down.'},
  places:{...places,...dogPlaces},after:finish,
  items:{
    ...dogItems,
    cragLace:{name:'Tod braid',tags:'rope charm',slot:'charm',traits:{warmth:2},desc:'The laces of a returning party. +1 on ice at Mount Tod.'},
    cragPlumb:{name:'Double plummet',tags:'tool survey',slot:'tool',traits:{focus:2,sight:1},desc:'It points in two directions at once. +1 on the last two pitches of Mount Tod.'},
    cragBook:{name:'Week’s field book',tags:'book map',slot:'offhand',traits:{sight:2},desc:'Four very good maps of lower Tod. +1 on the first four pitches.'},
    cragPearl:{name:'Glass loach pearl',tags:'pearl gem white',value:4,desc:'A little stone the fish grows round the first grain of sand it ever swallowed. Pip’s people use these for windows.'},
  },
  init:()=>({dogs:dogInit(),sled:null,path:[],team:['you'],lead:'you',food:4,iron:4,mail:false,injury:[],energy:{you:5},trust:[],style:'free',top:false,active:false,lines:{},cache:{},talk:{},meals:0,climbed:[],goal:'',bearings:[],plates:[],paid:[],posts:0,start:0,shift:0,end:'',fall:null,catchDay:0}),
  scene(c){
    const dog=dogScene(c);if(dog)return dog
    const f=c.f
    if (c.at==='cragHut') return 'Rope party: '+f.team.map(names).join(', ')+'. '+pack(f)+'. Fixed pitches: '+(Object.keys(f.lines).map(i=>1+Number(i)).join(', ')||'none')+'.'+(f.goal?' '+goals[f.goal][0]+'. '+goals[f.goal][1]:'')
    if (!on(c)) return
    if (f.fall) return names(f.fall.key)+' hanging free · tension '+f.fall.tension+'. Match tension to haul safely.\n\n'+status(f)+'\n'+pack(f)
    const w=weather(c)
    return 'Ledge '+level(c)+'/8 · '+(c.hour-f.start)+'h'+(f.goal?' · '+plan(f):'')+' · '+styles[f.style][0]+'\n'+status(f)+'\n'+pack(f)+'\n\n'+w[0].toUpperCase()+' · rock '+signed(w[1])+' · air '+signed(w[2])+' · ice '+signed(w[3])+'. '+w[4]+' Next: '+weather(c,eta(c))[0]+' in '+eta(c)+'h, then '+weather(c,eta(c)+3)[0]+'.'+(f.end?'\n'+settlements[f.end][1]:'')+(f.loom&&!f.mill?'\n'+loomNote(f):'')
  },
  journal(c){
    const f=c.f
    const note=f.letter&&!f.kin?'Bring Eda’s letter from the summit to Broom Hut on foot.':''
    const supply=stock(f)
    const task=f.active?'Mount Tod '+level(c)+'/8 · '+(f.goal?goals[f.goal][1]:f.top?'Come down on foot.':'Climb to the well.')+' '+f.team.slice(1).filter(k=>!f.trust.includes(k)).map(k=>roster[k].wish).join(' '):
      f.goal?'Broom Hut, Windward Steps. '+goals[f.goal][1]+' '+plan(f)+'.':
      f.council && !f.end?'Atop Mount Tod, decide the water rights. To share the water, help all three partners and bring two irons.':
      f.end && !c.done('crag:home')?'Return from Mount Tod on foot for the Tod braid.':''
    return [task,dogNote(c),flockNote(c),loomNote(f),note,supply?'Ledge caches · '+supply+'.':''].filter(Boolean).join(' ')
  },
  actions(c,add){
    if(dogActions(c,add))return
    const f=c.f
    if (c.at==='quay' && f.end && f.end!=='well' && f.catchDay<c.day) add('fish','Net the glass loaches',{hint:'Two fish and a pearl, once a day.'},()=>{
      f.catchDay=c.day; c.give('fish',2); c.give('cragPearl')
      c.log('You let the ones with blue eyes out of the net. Of the others you keep two and find a pearl in the bottom of the creel.')
    })
    if (c.at==='market' && c.has('cragPearl')) add('sell','Sell a loach pearl',{cost:{cragPearl:1},hint:'Four coin.'},()=>{
      c.give('coin',4); c.log('A maker of dolls’ houses holds the pearl against a window frame and counts out four coin.')
    })
    if (c.at==='cragHut') return hut(c,add)
    if (!on(c)) return
    if (f.fall) rescue(c,add)
    else {
      flock(c,add,level(c),pitches)
      ledge(c,add)
      climbs(c,add)
      bivouac(c,add)
    }
    add('kite','Abandon the expedition',{group:'Retreat',hint:'Return to the hut. Keep fixed ropes, caches and discoveries. Forfeit the post and return rewards.'},()=>home(c,true))
  },
  defeat(c){
    if (c.f.active) {
      reset(c.f); c.f.active=false; c.f.food=4; c.f.iron=4
      c.log('The other two get you off the face by rescue kite. The next time you climb, meet them at Broom Hut.')
    }
  },
  tests:[
    ...patrolTests,
    {name:'A kite cannot deliver Eda’s letter',steps:[tour,run('hirevel hiresef out uprope uprope uprope uprope uprope stashiron nest upthrough boots kite hiresef hirevel out uprope downrope')],check:c=>!c.f.kin&&c.f.letter},
    {name:'The spare iron and the dry envelope',steps:[tour,run('hirevel hiresef out uprope uprope uprope uprope uprope stashiron nest upthrough boots kite hiresef hirevel out upcache takeiron upthrough downthrough')],check:c=>c.f.kin&&!c.f.cache.iron5},
    {name:'Red stocking on the last grain',steps:[tour,run('jobrace out upthrough'),'rest','crag:downthrough'],check:c=>c.hour-c.f.start===24&&c.done('crag:race')&&c.at==='cragHut'&&c.state.marks['crag:race'].hour===c.hour},
    {name:'Slow last pitch misses by an hour',steps:[tour,run('jobrace out upthrough'),fixed.slice(1),'rest',run('stanceslow down0')],check:c=>c.hour-c.f.start===25&&!c.done('crag:race')&&c.at==='cragHut'&&c.f.goal==='race'},
    {name:'Meet Eda and share the source',steps:[tour,run('hirevel hiresef jobrace out uprope uprope sample uprope uprope uprope nest uprope spawn uprope uprope boots gate linen'),fixed,'go:high','go:pass','go:market','go:quay','crag:fish','go:market','crag:sell'],check:c=>c.f.end==='gate'&&c.done('crag:kin')&&c.done('crag:race')&&c.has('cloth',3)&&c.has('fish',2)},
    {name:'Return the patrol tags and drain the well',steps:[tour,run('jobrescue out uprope plate uprope uprope uprope uprope uprope uprope plate uprope spring'),fixed],check:c=>c.has('cragBook')&&c.done('crag:spring')},
    {name:'Relay the loom through a kite retreat',steps:[tour,run('hirevel hiresef out upthrough spring dismantle lash1 downrope secure1 kite dropiron dropiron dropiron out upthrough lash0 lash2 downrope stashfood stashfood stashfood lash1 downthrough out uprope uprope uprope uprope mill weave up1 uprope up0')],check:c=>c.done('crag:mill')&&c.at==='crag6'&&c.f.woven&&!c.f.web&&!c.f.fall&&!c.f.lash.length},
    {name:'The village looms',steps:[tour,run('out'),Array(8).fill('crag:uprope'),run('well linen kite')],check:c=>c.done('crag:well')&&c.has('cloth',3)&&!c.f.active},
    {name:'Fall in sleet',steps:[approach,run('hirevel hirepip out up0 up1 dump liftpip kite')],check:c=>!c.f.active&&c.at==='cragHut'},
    {name:'Unprotected retreat',steps:[approach,run('hirevel hirepip out up0 up1 swing splint cold stancehaul down1')],check:c=>!c.f.active&&c.at==='cragHut'},
    {name:'Map and secure the whole mountain',steps:tour,check:c=>c.has('cragPlumb')&&c.f.school&&c.f.posts===1},
  ],
}



