/* Grid indices run A..L in reading order. Burn watches are decisions,
 * independent of clock time. Hub follows circuit, even on the ground.
 * groves 0–3 are pine species, 4 is grass, 5 spring. No unbounded logs. */
export const table = [
  ['The Bleached Cape',1,'The oldest pines have roots as high as flying buttresses. A fringe of little teeth left by the browsing moths runs along each rib.'],
  ['Washday',0,'A row of washboards scatters the light off the northern sky. Voices of women beating shirts on stone. Underfoot, a mile of dry rock.'],
  ['The Double Chimney',2,'Two cracks in the red plain, each wide enough to take a cart. A swallow goes into one. Its shadow comes out of the other.'],
  ['Goose Horn',3,'The point of the Table is so thin the last hundred yards are always in motion. A flock of geese stands on one leg apiece, flexing in time.'],
  ['St Anna’s Jump',4,'A flight of worn stairs runs clean off the west lip. The very first step has a flat place for leaving your shoes.'],
  ['The Red Stools',2,'A circle of stumps wide as dancing floors. Little iron rings knocked into the wood once held the four legs of a house.'],
  ['Prisoner’s Furrow',0,'Two feet below the level of the country lies an old road. A child could draw it on the map with one sweep of a ruler.'],
  ['Greengage',1,'There is a taste of plum to the air here. A thorn hedge along the drop has filled with feathers on the wrong side.'],
  ['Reeve’s Spring',5,'Tin has hung a cup over the water on an endless cord. Somebody from far above pulls it up. Five minutes later the cup comes swinging back.'],
  ['The Bent Hectare',0,'The ground climbs in low waves. A drift of pale snails with their mouths sealed against the drought lies caught in a trough.'],
  ['Church Window',4,'A thin plate of coloured stone stands across the prairie. Sunlight goes through it and lays a quilt over the grass.'],
  ['The Calving Stone',3,'A thousand names on the great slab. A second hand has come along and cut each one out into the likeness of a four-footed beast.'],
]
export const species=['sail pine','cup fir','tar larch','flute cedar','grass','spring']
export const marks=['p','u','t','c','g','~']
export const lift=[8,7,10,7]
export const ports=['The Hanging Rill','Heron Ward','The South Nets','The Palace of Strokes']
export const directions=['north','east','south','west']
export const arrows='NESW'
export const letters='ABCDEFGHIJKL'
export const circuit=[8,4,0,1,2,3,7,11,10,6,5,9]
export const gusts='EENWWSSENEWS'
export const ground=i=>'plateau'+letters[i]
export const port=i=>'plateauPort'+arrows[i]
export const gate='plateauSteps', air='plateauFlight', town='plateauTown'
export const site=i=>letters[i]+' '+table[i][0]
export const tree=i=>species[i]
export const square=c=>c.at.startsWith('plateau')&&c.at.length===8?letters.indexOf(c.at[7]):-1
export const haven=c=>c.at.startsWith('plateauPort')?arrows.indexOf(c.at[11]):-1
export const wind=(f,n=0)=>arrows.indexOf(gusts[(f.beat+n)%gusts.length])
export const above=(f,n=0)=>circuit[(f.beat+n)%12]
export const neighbor=(i,d)=>[i<4?-1:i-4,i%4===3?-1:i+1,i>=8?-1:i+4,i%4===0?-1:i-1][d]
export const around=i=>[0,1,2,3].map(d=>neighbor(i,d)).filter(n=>n>=0)
export const wingAt=(f,i)=>f.homes.indexOf(i)
export const cold=(f,i)=>f.land[i]===5||f.breaks.includes(i)||wingAt(f,i)>=0
export const canBurn=(f,i)=>i>=0&&!f.fire[i]&&!f.black.includes(i)&&!cold(f,i)
export const tall=(f,i)=>f.land[i]<4&&!f.black.includes(i)&&!f.fire[i]
export const life=k=>k===4?1:k===2?3:2
export function unique(a,x){if(!a.includes(x))a.push(x)}
export const row=(a,sep='  ')=>[0,4,8].map(i=>a.slice(i,i+4).join(sep)).join(' / ')
export const clouds=f=>f.land.map((k,i)=>f.fire[i]?letters[i]+'×'+f.fire[i]:'').filter(Boolean)
export const inSky=(f,k)=>f.homes[k]===-2
export const portsText=f=>f.visits.map(x=>ports[x]).join(', ')
export const chartered=f=>!f.homes.includes(-1)
export const over=f=>f.pos
export const settled=f=>f.homes.filter(i=>i!==-1).length
export const flightReady=f=>f.visits.length>0
export const pilotBonus=c=>Math.min(2,Math.floor((c.rank('wild')+c.trait('sail'))/4))+(c.state.bag.kiteBone?1:0)
export const highSight=c=>!!(c.state.bag.wildsGlass||c.trait('sight')>=1||c.rank('lore')>=3||c.f.readWind)
export const grass=(f,i)=>f.land[i]===4&&!f.black.includes(i)&&!f.fire[i]
export const homeNames=['Sawmill','School','Baths','Dairy','Aviary','Bell foundry']
export const people=['Osto','Catt','Mena','Boy','Dapple','Ferran']
export const paces=['Lilt','Brief','Merry']
export function init(){
  return {
    year:1,beat:0,land:table.map(x=>x[1]),black:[],breaks:[],fire:Array(12).fill(0),
    jug:2,visited:[],visits:[],seen:[],rises:0,pos:8,kind:0,power:0,drawn:[],pods:[],edge:0,
    antelope:[4,10,11],calves:[0,0,0],flowers:[],taste:[],watched:[],prong:[],braids:[],
    homes:Array(6).fill(-1),trim:0,ready:[],dinner:[],tales:[],feasts:[],deeds:[],holds:[],
    studied:[],camera:[],messages:[],bands:[],dispatch:[],seed:[],prepped:[],
  }
}
export const places={
  [gate]:{name:'Reeve’s Ladder',links:['steppe'],desc:'Rungs of sheep bone run up a cliff all the way from the Sorrel Sea to the Table. On the last rung sits a large old woman in a white wool suit, knitting a pair of fireproof trousers.'},
  ...Object.fromEntries(table.map(([name,,desc],i)=>[ground(i),{name,links:[],desc}])),
  [air]:{name:'In a flying tree',links:[],desc:c=>[
    'The sail pine opens its boughs into the shape of a bowl. Light comes through in long green strips.',
    'The cups of the fir are collecting dew. At each change of course you hear the little rush of water.',
    'Golden tears of pitch go up past your face, burning with a clean, nearly invisible flame.',
    'Wind plays the holes in the cedar. From so high up the Table looks like a little garden with a path of ants.'
  ][c.f.kind]},
  [port(0)]:{name:ports[0],links:[],desc:'A river stands on its end. Fat pink trout hold station above your head. The ferrier Imbet ties your tree to a buoy and offers you a pair of heavy boots.'},
  [port(1)]:{name:ports[1],links:[],desc:'An old heron has built a nest round a rock spire. There are houses in it. Amongst the young birds moves a woman on stilts with a pair of spoons.'},
  [port(2)]:{name:ports[2],links:[],desc:'Taut brown nets in the gap between two mountains. Underfoot a river of clouds parts to show the floor of a great city in abandoned kitchens and roof beams. A catcher lifts something out with tongs.'},
  [port(3)]:{name:ports[3],links:[],desc:'The palace is made entirely of trees which have died standing up. Their silver veins extend into a most unquiet sky. There is a bed against each trunk.'},
  [town]:{name:'The Wandering Wood',links:[],desc:'Six crowns of impossible age bound together with living roots. At the point where they meet stands the dinner table. Far below, the ground slides past the holes in the wicker.'},
}
export const items={
  plateauPitch:{name:'Sky pitch',tags:'fuel resin oil amber',value:4,desc:'A bead of fuel. Burn one in the air for three lift once per flight.'},
  plateauMantle:{name:'Tin’s white trousers',tags:'wool garment felt',slot:'body',traits:{warmth:2,fire:3},value:14,desc:'Knitted from the belly wool of an animal that sleeps on embers.'},
  plateauSeed:{name:'High pine seed',tags:'seed nut food',value:3,desc:'A handful of winged seeds. Replant dry grass or blackened ground on the Table.'},
  plateauBough:{name:'Rill coral',tags:'stone gem coral',slot:'offhand',traits:{sail:2,dig:2},value:18,desc:'A piece of solid water, heavy or light according to the way you hold it.'},
  plateauFeather:{name:'Nest quill',tags:'feather tool',slot:'tool',traits:{sight:2,focus:2},value:15,desc:'Splits at the tip to make a fine pair of dividers.'},
  plateauBolt:{name:'Sleeping bolt',tags:'lightning glass storm',value:5,desc:'Call a second column of fire under a flying tree. Use over fresh ground.'},
  plateauComb:{name:'Slate antler',tags:'bone horn',slot:'head',traits:{guard:1,wild:1,fire:2},value:18,desc:'The outer branches of three shed horns interlock across the temples.'},
  plateauBell:{name:'Bell of six mouths',tags:'instrument metal bell',slot:'charm',traits:{heart:2,speech:2,sail:1},value:30,desc:'Six little bells cast together, one inside another. Shake it to call people to a meal.'},
  plateauSkein:{name:'Air flax',tags:'fiber textile rope',slot:'back',traits:{speed:2,haul:2},value:16,desc:'Rope spun under the weight of an entire city.'},
}
