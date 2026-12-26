// Each row is a higher terrace of the wall. The migration reads these same
// outcrops as consecutive days of a journey. Keep the three sites in order.
const cliffs = [
 ['Pans','Salt Pans','Small round holes in the red rock, each with its own white lip. A tongue as broad as your front door has swept them clean in one pass.','salt'],
 ['Cut','Sawcut','Great paired furrows cut across the little round prints of a calf. A spray of chips caught in flight has turned to quartz.','thorn'],
 ['Nest','Nine Cradles','Nine pips in a long fruit. Whoever hatched out here crawled through the shell on its elbows and spent a while looking down.','flower'],
 ['Pool','Moon Pool','The moon in this pool is always full. The pale rim is a shoal of tiny fish, fossilised in a single turn.','pool'],
 ['Brake','Plum Brake','A wedge of soil supports a real orchard. You pick a plum and the branch comes up so far you can’t reach the next one.','flower'],
 ['House','The Split House','Half a brick floor stands on end here. A square of unweathered plaster marks the place where someone kept a picture.','ash'],
 ['Span','Widow’s Span','Three hundred feet of air between the two ends of a thigh bone. The marrow has come out, leaving a roof over a road.','salt'],
 ['Pitch','Pitch Gulch','A shoulder of muscle bulges out of the tar. Birds in every state of preservation stick to the sweet black surface.','tar'],
 ['Ice','The Blue Gutter','A mountain spring falls off into empty space. The wind brings the water back up again as a cloud of blue grit.','pool'],
 ['Kite','Kite Grave','The sky is printed on the underside of an overhang. A hundred long wings in strict formation. The one at the back is on fire.','ash'],
 ['Comb','The Honeycomb','Little tubes by the million, packed close enough to hold up a mountain. The smell is still strong after all this time. A kind of pepper.','flower'],
 ['Shed','Tallow Shed','The back half of a brick house. On three iron pegs a winter coat, a frying pan and a great coil of black hair.','thorn'],
 ['Gate','Gate of the Cows','A wide road up out of the world. On either side, great sharp rocks are worn smooth to the height of your head and half as much again.','salt'],
 ['Rain','Rain Head','Clouds flow over the edge in a great sheet. The heavy drops keep going up, very slowly.','pool'],
 ['Vent','The Red Chimney','Heat pouring up a thousand feet of stone throat. Even here the footprints go on, little bright oblongs full of molten glass.','ash'],
]

export const foot='fossilFoot'
export const ids=cliffs.map(r=>'fossil'+r[0])
export const site=i=>cliffs[i][1]
export const soil=i=>cliffs[i][3]
export const places={
  [foot]:{name:'Sawyers’ Lip',links:['bone'],desc:'A quarry at the foot of a mile of sheer red stone. Bare feet, claws, hooves, the print of a feather, all going straight up. A woman pours a cup of water into a track and steps quickly back.'},
  ...Object.fromEntries(cliffs.map((r,i)=>[ids[i],{name:r[1],links:[],desc:c=>c.f.roof>=0&&i===5?'The leading edge of the floor survives as a patch of brick dust. The house has come together again, leaving a square window in the air.':c.f.roof>=0&&i===11?'Three empty pegs beside the slots where the joists came out. You can hear the family at work a long way below.':r[2]}]))
}

export const beats=['Bell','Shears','Kite']
export const spring=i=>[3,8,10,13].includes(i)
export const height=i=>Math.floor(i/3)+1
// Outgoing routes indexed by Bell, Shears, Kite. The three complete lines
// coincide at the Pool and Comb. Mixed rides reach the rest of the beds.
const steps=['012','201','120','012','120','201','120','012','201','120','012','201']
export function next(i,k){
  return i<0?k:height(i)*3+Number(steps[i][k])
}
export const water=(i,k)=>[4,5,6,7,9,11].includes(i)&&k===0 ? 2 : 1
export const supplies=c=>4+Number(c.f.roof===1)+Number(c.f.skin)+Number(c.trait('haul')>0)
export const shore=['Gate','Rain','Vent']
export const cuts=['west','middle','east']
export const active=c=>c.at===foot||ids.includes(c.at)
export const summit=c=>ids.indexOf(c.at)>=12

export const items={
  fossilPad:{name:'Cowhide sole',desc:'A cast of the padded foot that took the mountain in five easy steps.',slot:'feet',traits:{haul:2,might:1},tags:'stone fossil footwear'},
  fossilFile:{name:'Shears’ palate',desc:'Rows of faceted stones so fine you can put an edge on a razor with them.',slot:'tool',traits:{craft:1,dig:2},tags:'stone fossil abrasive tool'},
  fossilCape:{name:'Soot mantle',desc:'Feather films cut free of the ash in long strips. They carry the wind like a solid thing.',slot:'back',traits:{speed:1,sail:2},tags:'fossil feather garment'},
  fossilLime:{name:'Herd chalk',desc:'A heavy white rock made up entirely of little egg caps. Pale yellow in the fire.',tags:'stone fossil chalk limestone lime white',value:3},
  fossilPerfume:{name:'Pepper comb',desc:'The workers have filled every cell with honey against a winter that never came.',tags:'food honey wax spice scent',value:6},
  fossilTusk:{name:'Chisel of jet',desc:'A black tooth found in tar. Works even the hardest shell.',slot:'hand',traits:{focus:1,dig:1},tags:'fossil bone tool black',value:10},
  fossilSpool:{name:'Line of bladder kelp',desc:'A complete rope of sun-dried weed. Buoyant enough to tow a load of stone through rapids.',slot:'offhand',traits:{sail:1,haul:1},tags:'fiber rope seaweed',value:9},
}
