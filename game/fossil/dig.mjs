import {ids,site,soil} from './land.mjs'
import {lower} from './run.mjs'

export const digInit=()=>({studies:[],front:false,back:false,ready:false,home:false,returned:false})
// Each underprint is also a switch in the migration. Revealing a bed
// leaves the surface active until the player explicitly turns the stone.
const observations=[
 ['Break a salt blister','A petal falls apart on your thumb. On the little tree marooned in this pocket of salt, seven years of annual rings and then one very narrow ring.'],
 ['Cast the deep gashes','There is a second claw inside each print, pointing the wrong way. A hinge for cutting. The hunter could take a whole school of fish out of the water and clip them off as they tried to swim between its toes.'],
 ['Candle an egg cap','A fine mesh of blood vessels penetrates the shell and then goes on into open air. You follow the line to another shell, still attached. A clutch of nine sharing one heart.','fossilLime',3],
 ['Separate a pair of tails','Seen close up the fish are a single animal turning again and again. Every move left a silver coat in the water. Only the very last coat has a mouth.'],
 ['Graft an old twig','You split a branch with your thumb and drive in the stone bud. A fine white dust blows out. All over the little tree the flowers begin to close.','herb',2],
 ['Lift the floor tiles','The family chose to live over a spring. A trap door with a tin cup hanging by it, a footstool to stand on, and far below a ghost of blue.'],
 ['Climb into the marrow','In the place where blood was made, the whites of a hundred eyes shine back at you. Stone beetles. You make your way through them shoulder first, very slowly.','gem',1],
 ['Pull on a black tooth','You brace a foot on either side of the jaw and heave. A print of the last thing it tasted comes up with the tooth. Plum blossom.','fossilTusk',1],
 ['Catch the blue grit','Little rings of skin glint in the sieve. These were once the floats on a long rope of weed. Pull them up onto the bank together and they still take a load.','fossilSpool',1],
 ['Hang below the flock','You strap yourself to a bird a little smaller than the others. With your eyes on the sun the wall becomes the ground, and something huge is coming down at you. You shut your eyes just in time.'],
 ['Follow a tube','All the galleries bend to the right. Deep in the brood comb you find a mason bee preserving a sphere of warm air between her forelegs. Outside, hard frost.','fossilPerfume',2],
 ['Strip a brick of its mortar','Between the kiln and the building site a set of boots kept pacing on these bricks. A young foot that grew two sizes in a building season.'],
 ['Measure the gate','The walls begin far enough apart for two bell cows abreast. By the time you reach the lip they are close enough to squeeze the milk out of one. This was a milking yard.'],
 ['Sieve the clouds','The hardest drops are still salt in the middle. The summer sea was boiling. Little eels sailed inside the drops and went wherever they fell.','salt',3],
 ['Go down the chimney','The heat takes the hair off your hands. Four feet down you touch a cold plate of bronze with the impression of fingers curling up out of it. Someone climbed out of here before you.','ore',3],
]
function prepare(c){
  const f=c.f
  if(f.front&&f.back&&!f.ready){
    f.ready=true
    c.log('The two floors meet. The shoe flies out of your hand and becomes a wet footprint on the eastern edge of the plain.\n\nTab runs out of the house and freezes there, one leg up. He needs a lift through all five rains. Take him to the west gate. Switch animals every rain or his skin will set. Bring rain from any summit.')
  }
}
function tab(c,add,i){
  const f=c.f
  if(i===5&&!f.front)add('shoe','Open the front door',{hint:'Search the other half of the house at Tallow Shed.'},()=>{
    f.front=true
    c.log('The door swings out over the quarry. There are four deep scratches in the threshold where someone has tried to stop the house going. Beside them a man’s shoe with a wad of rags stuffed into the toe.')
    prepare(c)
  })
  if(i===11&&!f.back)add('tab','Call for Tab',{hint:'The front of the house stands two terraces lower.'},()=>{
    f.back=true
    c.log('The coil of hair starts to shake. It rolls off the peg and lands barefoot in the kitchen. “Is Marit all right?”\n\nYou tell him. “She’s eleven,” he says. You go out to the edge together and look down. After a long time he asks if the old woman down there is her mother. Then he asks if he can keep your hand a bit longer.\n\nHe can move a few steps in the house. To get back to her he needs to get his other shoe on.')
    prepare(c)
  })
  if(i===-1&&f.home&&!f.returned)add('tea','Sit down with the sawyers',{hint:'Hear how long the house was gone.'},()=>{
    f.returned=true;c.give('coin',15);c.mark('tea','Shared the sawyers’ breakfast')
    c.log('There are two cups and three people. They keep passing you theirs. Tab is explaining to the woman forty years his senior that she must put the knife down before she waves her hand like that.\n\n“Forty-three years,” says Marit. “I had an older brother for eleven years and now I have a younger one. How long have I got you for this time?”\n\n“As long as you want.”\n\nThe answer doesn’t seem to take him any time at all.')
  })
  if(i===-1&&f.ready&&!f.home&&!f.post){
    const stone=!!c.state.bag.stoneFossil||c.done('history:calf')
    add('post','Make a stone for Tab to stand on',{hours:stone?1:4,hint:stone?'Copy the old cast. Once per run, rest instead of changing animals.':'Use two egg caps from Nine Cradles or copy a Ram’s horn stone or the first traveller’s track at the Cutting.',cost:stone?{}:{fossilLime:2}},()=>{
      f.post=true;c.log('The post leaves a clean dry spot even when the ground is wet. Set it where his foot comes down, and he can miss a stride.')
    })
    if(!stone&&f.studies.includes(2)&&!c.has('fossilLime',2))add('caps','Sift the spoil for egg caps',{hours:3},()=>{c.give('fossilLime',2);c.log('You find two capfuls of chalk among the chips.')})
  }
}
export function dig(c,add){
  const f=c.f,i=ids.indexOf(c.at)
  tab(c,add,i)
  if(i===-1)return
  const [label,text,item,n]=observations[i]
  const below=f.after.includes(i)
  if(!f.studies.includes(i)){
    const t=Math.max(1,3-Math.min(2,c.trait('dig')+Number(c.rank('lore')>=3)))
    add('study'+i,label,{hours:t,group:'Underprints',hint:'Expose an older bed of '+lower[i]+' beneath '+soil(i)+'. Digging gear and Lore 3 save time.'},()=>{
      f.studies.push(i);c.xp('lore');c.log(f.roof>=0&&i===5?'Below the empty footprint of the house you find the old well. There is still a beaten tin cup swinging on its chain.':f.roof>=0&&i===11?'The mortar carries the shadows of every boot that stepped on the wet bricks. A young foot grew two sizes in the course of one building season.':text)
      if(item)c.give(item,n)
      if(f.studies.length===15){
        c.mark('beds','Read both faces of the Running Wall')
        c.log('A footprint in every layer. One human foot, just putting its weight on the ball. Always the same missing toe. The tracks of the first farmer go all the way back to the fire.')
      }
    })
  }
  else add('flip'+i,'Turn '+(below?lower[i]:soil(i))+' to '+(below?soil(i):lower[i]),{group:'Underprints',hours:0,hint:'Changes this lane on future migrations. Reversible.'},()=>{
    f.after=below?f.after.filter(x=>x!==i):[...f.after,i]
    c.log('At '+site(i)+' the '+(below?soil(i):lower[i])+' bed faces out.')
  })
}
