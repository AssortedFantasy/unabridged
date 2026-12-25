// Sheet coordinates are part of a save, as are the public trailhead IDs.
// The river, tide flats, ice and drifting sands have their own crossing rules.
import {weather} from '../weather/climate.mjs'

export const sheets=[
  {
    id:'fold',name:'The Back Fold',climate:'woods',
    line:'A path through displaced farms above the Orr. A river divides the chalk country from the hazel woods. Look for the cut branches on the old charcoal road.',
    rule:'The Orr at column D rises in wet weather. The public bridge at D4 is always open.',
    map:[
      'hffrbhh',
      'fffrhhp',
      'fpprfpp',
      'ooooooo',
      'hfmrffp',
      'hfmrppp',
      'hhhrhpp',
    ],
    gates:{A4:'woods',G4:'green',B7:'fell',F1:'vine'},
    sites:{
      G4:['Ewe Gate','The last five letters of BRACKENFORD show white through the paint. Someone has left a broken pair of spectacles on the top rail.'],
      F4:['The found ring','The door of a sheepfold, standing alone in the grass. One of the hinges is warm.'],
      E2:['Cut orchard','A hundred pear trees, sawn through at the knee to give archers a clear field. One tree is putting up a new shoot.'],
      C2:['The old hearths','Saucers of earth, grubbed flat for burning charcoal. There are little black islands in the lichen where a hut once stood.'],
      A4:['Red Crossroads','A stone cross in the wood. The tar is still wet where men have painted out the name on it.'],
      B5:['Fly Wood','In a patch of thick timber somebody is hanging white scraps from every branch. The air is heavy with wood smoke.'],
      C6:['Dog sink','The ground falls away among a stand of blackthorn. Under the water a board with nails in it lifts and falls like an animal breathing.'],
      D4:['Hewers’ bridge','A hard wind off the river. In the two great arches of the bridge the swifts are laying a second brood.'],
      E6:['Dry rigg','From the chalk ridge you can see, one below the other, all the places where the river used to go.'],
      G7:['The stray garden','There are still lines in the grass where the walls came down. Half wild peas have climbed a hollow apple tree.'],
      F1:['The horse road','Two bands of soft earth where the men leading horses walk, and a deep channel full of white stones in between.'],
      B7:['Drover’s seat','Three flat slabs built into a little seat. Somebody has carved the local price of wool into the end of it.'],
    },
  },
  {
    id:'wash',name:'The Shoulder of the Sea',climate:'coast',
    line:'A broad flat estuary with river water sitting on top of salt. The families out on the banks lost the chain that used to work their gates.',
    rule:'Flats flood for six hours twice a day. High water slows you and soaks you. A raised gate takes the tide off its own bank.',
    map:[
      'bbtttmm',
      'httotmm',
      'httmtmw',
      'ptmommf',
      'ottttmo',
      'httotap',
      'baattpp',
    ],
    gates:{A5:'coast',G5:'fen',G1:'quay',A1:'rim'},
    sites:{
      A5:['The old shipway','A row of skids slimy with weed leads down to the wet sand. At the top of the way a boy is working hard with a caulking hammer.'],
      B2:['Western pawl','A wooden giant buried up to its ribs. The giant’s left arm is a sluice beam and its head is a basket of stones.'],
      D2:['The housetop','From this angle it looks like a little island. Then you see the pots on the chimney. A woman with a bandaged foot is turning over the slates.'],
      E5:['Eastern pawl','Somebody has run a line from the top of the sluice to the far shore. A white rag moves slowly along it.'],
      F4:['Thatch village','Houses on legs, each no larger than the space a man needs to work a long oar. Two families have had to share a ladder.'],
      D4:['The tally pole','Heights of floods, with the name of the man who took the mark. The topmost one is signed with a thumbprint.'],
      D6:['Ferry sill','A hard standing of grey shells. Boats still come out of the fog looking for the steps built up against it.'],
      G3:['The freshwater lens','A circle of pale water. Flies walk in a line all the way round the edge of it as if on a piece of string.'],
      G5:['The eel cut','Set nets hang out to dry like a row of huge black socks. Each bears a little silver label with the initials of its maker.'],
      G1:['Lower stages','A barge tugs against its cable. From the little wooden box on deck comes the splash of an oar being washed.'],
      A1:['Oyster wall','A bank of broken shell higher than a house. You come upon a plate, almost whole, fifteen feet up.'],
      C7:['Samphire school','The schoolmaster used the wet sand as a board. Crabs have gone over his sums and corrected a few.'],
    },
  },
  {
    id:'spine',name:'The Needleback',climate:'frost',
    line:'The quiet way over the ridge. A bell in the valley calls the roofers down at the first sign of loose snow. It has been ringing all day.',
    rule:'High ice chills and shear walls cost time and strain. Protection, a rope and daylight help. Make use of the rock shelters.',
    map:[
      'ggubggg',
      'gbubgbu',
      'bggugub',
      'obgbugo',
      'fbugbbh',
      'ffbubfh',
      'hfhohfp',
    ],
    gates:{A4:'frost',G4:'red',D7:'high',F1:'sky'},
    sites:{
      D7:['The cutter’s shed','The wedges lie ready for morning. A cup of tea has frozen with a piece of bread standing in it.'],
      B6:['Pine hospital','The two lowest limbs of every tree bear the scars of the old hammocks. One still has its ropes.'],
      E6:['The dressing floor','The mountain is split here into rectangles the size of a man’s back. One stone in the stack rings clear as glass if you touch it.'],
      C4:['Lip of the break','A field of snow blocks. Between two of them the end of a green scarf is fluttering with no wind.'],
      D4:['High shelter','A little black box of a house anchored to three rocks. A slate on the inside of the door gives the names of the last party up.'],
      E2:['Signal hump','Today you can see the tip of an iron chimney. The rest of the building is deep under the snow.'],
      B2:['Knife hole','You can reach through a hole in the ridge and feel the air above another country. Someone has left a handkerchief in it.'],
      F1:['The rigging','An ancient ladder runs up into the clouds. The lowest rung is twelve feet up. In the lee of a rock somebody is selling hot chestnuts.'],
      F5:['Cold gallery','The shaft runs level for fifty yards. Blue light penetrates through a hand’s breadth of ice above your head.'],
      G4:['Red foot','Warm ground at last and a wet smell of iron. A small stream is rapidly taking the path apart.'],
      A4:['The ice road','The road signs dangle from the high poles so the men still on the road can hear them at night.'],
      D1:['Old spike','The last inch of a cartographer’s survey rod points straight at the pole star. Below it lies the brass cover of his notebook.'],
    },
  },
  {
    id:'chalk',name:'The White Miles',climate:'sun',
    line:'A dry crossing once made in the shade of a thousand milling cattle. Find the herdspeople at A4. The air can play tricks on you above the pans.',
    rule:'Salt and sand cost extra water by day. In poor visibility a drift can carry you sideways. Survey ahead, set waymarks or wear a compass.',
    map:[
      'sbbadbs',
      'ssawdds',
      'saddaws',
      'osdbdao',
      'wsddads',
      'assdabs',
      'bassows',
    ],
    gates:{A4:'steppe',G4:'sun',E7:'jade',B1:'clock'},
    sites:{
      A4:['The weighing tree','Six dry branches. From the lowest a balance of two enormous hides is swinging with a kneeling calf on each side.'],
      A5:['The mother well','A girl is hauling up a leather bucket. She waits to tip it until the cows have their noses out of the trough.'],
      C2:['Blue cups','The great bowls of the sky burial ground are empty. Hills of red sand have started to form in their shadows.'],
      D2:['Tin well','The lid has the dents of a hundred hailstorms in it. A very old woman is teaching her grandson to use a windlass.'],
      D4:['The salt house','It took fifty men a month to drag the timbers here. Now if the wind blew a little harder it would take the house away in a day.'],
      D6:['Pacing stone','Someone has scratched a pattern of little arrows on this flat white slab. Each arrow has a number beside it.'],
      F3:['Twin wells','Two long troughs of green stone. A string of little birds lifts from one and settles on the rim of the other.'],
      G4:['The auction ring','Small bitter oranges for sale in a line along the rails. A man at the end of the line offers to peel them.'],
      E7:['The wet road','The dust under the leading hoof turns from white to a deep brown. Soon there are prints you can follow.'],
      B1:['The stone stairs','A man with a red flag swings it hard to and fro over his head. Something up in the sky changes direction.'],
      F7:['Last light','Three ruined pillars stand up among the tall cane. The water smells of fennel.'],
      A7:['Dead cart','A box of lenses under the bed of a cart untouched for a generation. Each one has been rubbed almost blind by the sand.'],
    },
  }
]
// Name, base walk hours, windbreak, water source, forage bag, sign.
const types={
  p:['Pasture',1,0,'brook','Apple Oats Sorrel Egg','hare'],
  f:['Timber',1,2,'brook','wood wood Fungus Nut Sorrel herb','deer'],
  h:['Heather',1,0,'seep','Heather Berry herb Stick','grouse'],
  m:['Reedbed',2,1,'bog','Reed Root herb Egg','duck'],
  r:['River',2,0,'brook','Reed Stick Root Salt','fish'],
  t:['Tide flat',1,0,'brine','Salt Weed Shell','fish'],
  g:['Ice',2,0,'snow','Moss Stick Ice','fox'],
  b:['Scree',2,1,'seep','Flint Moss herb Stick','goat'],
  u:['Shear wall',3,1,'snow','Flint Moss','goat'],
  s:['Grass',1,0,'seep','Oats Root Egg Stick','hare'],
  d:['Salt pan',1,0,'none','Salt Flint','lark'],
  a:['Sand',2,0,'none','Root Stick Date','lark'],
  w:['Spring',1,1,'spring','Date Root Reed herb','goat'],
  o:['Causeway',1,0,'brook','Stick Apple herb','grouse'],
  j:['Mangrove',2,2,'bog','Reed Fungus Egg Root','duck'],
  k:['Cave',1,3,'seep','Flint Moss Fungus','fish'],
  i:['Town',1,5,'well','',''],
  x:['Under cover',1,5,'none','',''],
}
export const terrain = Object.fromEntries(Object.entries(types).map(([key,[name,time,cover,water,bag,game]])=>
  [key,{key,name,time,cover,water,bag:bag?bag.split(' '):[],game}]))
const atlas={
  inn:'i',green:'i',market:'i',quay:'i',coast:'t',woods:'f',fen:'m',mine:'k',pass:'b',ruin:'h',
  free:'i',vine:'p',high:'u',sun:'a',fell:'h',under:'k',court:'i',sky:'g',still:'m',clock:'b',
  rim:'i',jade:'j',steppe:'s',frost:'g',red:'b',glass:'p',spire:'i',ink:'t',bone:'b',orchard:'f',
  veil:'i',brass:'i',ratYard:'i',
}
// Unknown private interiors have no free forest or well. Their clocks still
// count for hunger and exertion. Outdoor campaigns share regional exposure.
const campaigns=[
  [/^(crag|winter|wyrm)/,'g'],[/^(nomad|pack)/,'s'],[/^(sail|tide|reef)/,'t'],
  [/^(ang|fen)/,'m'],[/^(kite|weather)/,'b'],[/^(deep|below)/,'k'],[/^(plot|hunt|loop)/,'f'],
]
export const directions=[['N',0,-1],['E',1,0],['S',0,1],['W',-1,0]]
export const coord=(x,y)=>x<0||x>=7||y<0||y>=7?'':String.fromCharCode(x+65)+(y+1)
export const point=id=>[id.charCodeAt(0)-65,+id[1]-1]
export const move=(id,d)=>{ const [x,y]=point(id),[,dx,dy]=directions[d];return coord(x+dx,y+dy) }
export const key=(i,id)=>i+'-'+id
export const land=(i,id)=>sheets[i].map[+id[1]-1][id.charCodeAt(0)-65]
export const atGate=at=>sheets.flatMap((s,i)=>Object.keys(s.gates).filter(k=>s.gates[k]===at).map(id=>[i,id]))
export function ground(c,at=c.at,walk=c.f.walk) {
  if (at==='marchPath' && walk) return terrain[land(walk.i,walk.id)]
  return terrain[atlas[at] ?? campaigns.find(([re])=>re.test(at))?.[1] ?? 'x']
}
export const site=(c,at=c.at,walk=c.f.walk)=>at==='marchPath'&&walk?key(walk.i,walk.id):at
export const local=(c,hour=c.hour,at=c.at,walk=c.f.walk)=>
  weather(c,at==='marchPath'&&walk?sheets[walk.i].climate:at,hour)
export const name=(i,id)=>sheets[i].sites[id]?.[0]??terrain[land(i,id)].name
export const camp=c=>c.f.camps[site(c)]
export const inside=t=>['i','x'].includes(t.key)
export const highTide=h=>Math.floor((h+2)/6)%2===0
export const bank=id=>id[0]<'D'?0:1
export const dryFlat=(f,id,h)=>!highTide(h)||f.gates[bank(id)]
export const daylight=h=>h%24>=6&&h%24<19
export const clamp=(n,limit=100)=>Math.max(0,Math.min(limit,Math.floor(n)))
export const aid=c=>c.f.cabins.includes(site(c))||!!(c.f.law==='host'&&camp(c)?.post)
export const waterSource=c=>aid(c)||camp(c)?.post?'well':ground(c).water
export const housed=c=>inside(ground(c))||aid(c)
export const heat=c=>housed(c)||(camp(c)?.fire??0)>c.hour
export function openCamp(c) {
  return c.f.camps[site(c)]??={fire:0,wall:'',mat:false,roof:0,rack:null,snare:null,stone:false,post:false}
}
export const town=c=>ground(c).key==='i'
export function sheltered(c) {
  const p=camp(c)
  return housed(c)||p?.roof===2||ground(c).key==='k'
}

// Select actual held ingredients, preferring mundane stock. Every selected
// ID goes through the normal cost UI. Never auto-spend something worn.
export function supplies(c,...lines) {
  return ingredients(c,[],...lines)
}
export function ingredients(c,exclude,...lines) {
  const cost={}, missing=[]
  for (const [type,n=1] of lines) {
    const tags=type.split('|')
    const ids=Object.keys(c.state.bag).filter(k=>!exclude.includes(k)&&!c.wears(k)&&
      tags.some(t=>t===k||c.item(k).tags.includes(t))&&!c.item(k).tags.includes('poison'))
    const worth=id=>id===tags[0]?0:(c.item(id).value??50)+(c.item(id).slot?100:0)
    ids.sort((a,b)=>worth(a)-worth(b))
    let left=n
    for (const id of ids) {
      const use=Math.min(left,c.count(id)-(cost[id]??0))
      if (use>0) {cost[id]=(cost[id]??0)+use;left-=use}
      if (!left) break
    }
    if (left) missing.push(left+' '+tags.join(' or '))
  }
  return {cost,disabled:missing.length?'Need '+missing.join(', ')+' (unequipped).':''}
}
