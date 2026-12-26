import {skate,lineHint,cross} from './runners.mjs'
import {table,species,letters,site,ground,arrows,directions,neighbor,wind,canBurn,tall,wingAt,unique} from './table.mjs'
import {map,legend,pulse,tide,heat,beasts,animals,wildlifeHere,safety,ignite,refresh} from './burn.mjs'
import {launchOption} from './flight.mjs'

export function gateScene(c){
  const f=c.f
  if(!f.started)return 'Tin holds the trousers up to the wind. Beyond the spring a whole forest is ticking. “They’re ripe. Cut one loose with fire and climb on. Look up once you’re clear of the smoke. If there’s a dinner table up there, tell my sister I’ve still got her cup.”'
  const news=f.met&&!f.answer?'Tin is waiting to hear about Pen.':
    !f.coat&&f.visited.length===12?'Tin has finished your trousers.':
    f.coat||f.braids.length?'Shed forks '+f.braids.length+'/3.':'The white trousers are for someone who sees all twelve grounds.'
  return 'Dry spell '+f.year+' · '+f.visited.length+'/12 grounds · '+f.visits.length+'/4 harbours. '+news+'\n'+map(c)
}
export function atGate(c,add){
  const f=c.f
  add('walk',f.started?'Walk to I · Reeve’s Spring':'Take a firebrand to Reeve’s Spring',{hint:'Free equipment. Walk east to J for your first flying tree.'},()=>{
    c.move(ground(8));unique(f.visited,8)
    if(!f.started){
      f.started=true;c.give('plateauSeed',2)
      c.log('Tin gives you two seeds and a water skin. “There’s always a pine near the spring. Try east. If you lose the tree, tug this cord.” The other end of the cord is fastened to the handle of a battered tin cup.\n\nOnly steps, fire watches and flying advance the burn. You can always return here on the cord.')
    }else c.log('You fill the cup and put it down where it belongs.')
    f.jug=2
  })
  if(!f.started)return
  cross(c,add)
  if(f.visited.length===12&&!f.coat)add('trousers','Try on the white trousers',{hours:0},()=>{
    c.give('plateauMantle');f.coat=true;c.mark('trousers','Walked every corner of the Table')
    c.log('They are much too long. Tin turns down the waist until it fits. The old woman takes half a dozen needles out of her hair and sits down to begin another pair.')
  })
  if(f.braids.length===3&&!f.comb)add('comb','Fit the three shed forks together',{hours:2},()=>{
    c.give('plateauComb');f.comb=true;c.mark('forks','Followed the three slate does through the fire flowers')
    c.log('One branch from each fits into the two others. Tin fits the rack behind your ears. “They used to think we were their children. See if they still do.”')
  })
  if(!c.has('plateauSeed'))add('seeds','Winnow the old cones',{hours:2,hint:'Take two high pine seeds. Plant one on grass or ash.'},()=>{
    c.give('plateauSeed',2);c.log('You come away with two sound seeds and a large number of red ants.')
  })
  add('rains','Work through the rains',{hours:24,hint:'One day. Extinguish all fires and clear firebreaks. Browsed ash grows cup firs, other burns turn to grass. Tin replaces a nursery pine. Keep homes, shed forks and stories.'},()=>{
    refresh(f);c.log('On the third hour of rain the earth goes soft. The does kneel and let the lightning pass over them. A day later there is a perfect miniature forest on the Table. Already you can hear the first cracks of growth.')
  })
  if(!f.how)add('why','Ask about the cup',{hours:0},()=>{
    f.how=true
    c.log('“Pen and I used to play at going up together. Two steps on the ladder, then one of us would cry and the other could take her home. The day she kept going we were forty-three.\n\n“I spent seven years putting out her fires. Pines won’t rise if they don’t burn. Now look.” Tin opens her palms. The wool has worn two deep red cuts in them.')
  })
  if(f.met&&!f.answer)add('answer','Tell Tin who you found',{hours:1},()=>{
    f.answer=true;c.xp('heart',2);c.give('plateauPitch',2)
    c.log('Tin sits on her hands until you finish speaking. At last she says, “Well, there were people up there after all.” Under her weight two beads of pitch have come out of the ladder. “She went to get them down. If you can put my seat on the ground I’ll join her for dinner.”')
  })
  if(f.answer&&f.homes.every(x=>x!==-1)&&!f.reunion)add('reunion','Set two places by the spring',{hours:3},()=>{
    f.reunion=true;c.mark('reunion','Brought the Reeve sisters to the same table')
    const down=f.homes.filter(x=>x>=0).length
    c.log((down===6?'Pen walks in from the new town, an outrageous blue hat on her head.':down===0?'Pen slides down the cup line from the flying town. For the first time in seven years she puts a bare foot on the earth.':'A ladder comes down between the two halves of the village. Pen descends backwards carrying a dish of dumplings.')+'\n\nTin has set her own chair squarely on the ground. Pen’s chair is up on four stones. At dinner they get into an argument about the year their father’s mare won the grey race. You go to sleep to the sound of it. In the morning both chairs have four legs in the dirt.')
    c.give('plateauBell');c.heal(c.maxHp)
  })
}
export function landScene(c,i){
  const f=c.f,here=wildlifeHere(f,i)
  return letters[i]+' · '+(f.fire[i]?'Burning '+species[f.land[i]]+' for '+f.fire[i]+' more watches':(safety(f,i)||species[f.land[i]]))+' · water '+f.jug+'/2.'+(here.length?' Slate does · '+here.join(', ')+'.':'')+'\n'+map(c,i)+lineHint(f)+(f.tracking?'\n'+animals(f):'')+(!f.rises?(tall(f,9)&&!f.breaks.includes(9)?'\nFind a tree at J, east of I, and light it to fly. Downwind fire spreads after every step.':'\nLaunch from any uncut tree, or plant a seed on grass or ash.') :'')
}
function step(c,j){
  const f=c.f
  pulse(c);c.move(ground(j));unique(f.visited,j)
  c.log('You reach '+site(j)+'. '+(f.visited.length===12&&!f.coat?'Tin has finished your trousers.':''))
  if(f.land[j]===5||wingAt(f,j)===2)f.jug=2
  heat(c,j)
}
export function groundActions(c,add,i){
  const f=c.f,k=f.land[i],forecast=tide(f)
  if(skate(c,add,i,step))return
  launchOption(c,add,i)
  for(let d=0;d<4;d++){
    const j=neighbor(i,d)
    if(j<0)continue
    const msg=forecast[j]?'Fire on arrival. Up to 3 damage.':safety(f,j)||species[f.land[j]]
    add('walk'+arrows[d],directions[d]+' · '+site(j),{group:'Walk one watch',hint:msg+(f.visited.includes(j)?'':' · New ground')},()=>step(c,j))
  }
  add('watch','Let one watch pass',{group:'Walk one watch',hint:forecast[i]?'Fire here next watch. Up to 3 damage.':'Advance fire, herd and Wood.'},()=>{
    pulse(c);c.log('You trace the line of the smoke. Wind now blowing '+directions[wind(f)]+'.');heat(c,i)
  })
  if(f.birth&&f.antelope.includes(i))for(const j of new Set(f.antelope))if(i!==j)add('ride'+j,'Ride to the doe at '+letters[j],{group:'Walk one watch',hint:forecast[j]?'Fire on arrival. Up to 3 damage.':'One watch.'},()=>step(c,j))
  const group='Fire line'
  if(canBurn(f,i))add('torch','Start a ground fire here',{hours:0,group,hint:'No watch yet. Spread on your next step. Let the fire take for a watch for +2 launch lift.'},()=>{
    ignite(f,i);f.handFire=i;c.log('First a single blade glows at its tip. Then the whole square answers.')
  })
  if(canBurn(f,i))add('cut','Clear a firebreak',{hours:c.rank('craft')>=2||c.trait('dig')?1:2,group,hint:'Blocks fire and launch until the rains. Take wood from a tree.'},()=>{
    f.breaks.push(i);if(k<4)c.give('wood')
    c.log('A clean swathe to either hand. The moss rolls up like a carpet.')
  })
  const reach=[i,...[0,1,2,3].map(d=>neighbor(i,d)).filter(j=>j>=0)]
  for(const j of reach)if(f.fire[j])add('water'+j,'Douse the fire at '+letters[j],{hours:0,group,disabled:f.jug?'':'Refill at I or the ladder.',hint:'1 water. Leave a wet break.'},()=>{
    f.jug--;f.fire[j]=0;unique(f.breaks,j);c.log('A white cloud rises among the runners.')
  })
  if(f.land[i]===5&&f.jug<2)add('fill','Fill the water skin',{hours:0,group},()=>{f.jug=2;c.log('Cold to the touch.')})
  if(tall(f,i)&&!f.holds.includes(i)&&wingAt(f,i)<0)add('tap','Tap the '+species[k],{group,hours:1,hint:'Once per grove each dry spell. Take sky pitch for a flight.'},()=>{
    f.holds.push(i);c.give('plateauPitch');c.log('You stop the cut with your thumb as the last drop swells. It hardens on the nail.')
  })
  if((k===4||f.black.includes(i))&&!f.fire[i]&&wingAt(f,i)<0){
    for(const n of [0,1,2,3])if(n===0||f.visits.includes([0,0,3,1][n])||f.readWind)add('plant'+n,'Plant a '+species[n],{group:'Nursery',hours:c.rank('wild')>=3?1:2,cost:{plateauSeed:1},hint:['Cheap side winds.','Spill rain or boil pitch.','Three watches of fire. Highest lift.','Strong against the wind.'][n]},()=>{
      f.land[i]=n;f.black=f.black.filter(j=>j!==i);f.breaks=f.breaks.filter(j=>j!==i);f.flowers=f.flowers.filter(j=>j!==i);f.drawn=f.drawn.filter(j=>j!==i)
      c.log('The sprout winds round your leg. By the time you get it off you have a tree.')
    })
  }
  beasts(c,add,i)
  add('map','Read the wind chart',{group:'Table',hours:0},()=>legend(c))
}
