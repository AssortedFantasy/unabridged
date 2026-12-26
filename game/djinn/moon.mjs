// The moon advances only on explicit flight inputs. Orbit height 0..6, drift -2..+2.
// Subjects are fixed in their sectors. Anchors are mooring sites at the same height.
// School of Cases quill and rescue bell are optional navigation aids, read only.
import {law,weave} from './words.mjs'
export const lunarItems={
  djinnSand:{name:'Sand of the moon',desc:'The black grit runs up the side of the jar towards the nearest open window. Write with it at the School of Cases.',tags:'sand glass mineral pigment'},
  djinnYoke:{name:'Yoke of silver',desc:'While you wear this, the second word you choose at the silver mill lives on your skin. Keep the lamp equipped too.',slot:'back',traits:{might:2,guard:1},tags:'silver'},
  djinnMantle:{name:'Grass cloak of the high herd',desc:'Feed it the warmth of a running body. Earn a lamp breath per far road. Doubles your drawing from the Deep sleeve.',slot:'back',traits:{wild:2,spirit:2},tags:'garment fiber'},
  djinnLens:{name:'Pupil of the moon',desc:'Hold the pupil over one eye to see through the roofs of stockades. The moon can lower a ladder to any of them.',slot:'head',traits:{sight:4,lore:1,focus:2},tags:'glass lens'}
}
export const lunarPlaces={
  djinnFly:{name:'The bridle path of the moon',links:[],desc:'A hundred thousand feet have worn a white stripe all the way round the sky. Below it the earth revolves, darkly luminous. Above, the stars hurt to look at.'},
  djinnMill:{name:'The silver mill',links:[],desc:'An old man with two silver arms stands at the centre of an endless walk. An enormous shaft comes down from the dark and passes into the floor just in front of his feet.'}
}
const sectors=[
  ['Mill','The silver doors at the foot of the shaft brush past you like the pages of a book.'],
  ['Hay','The grass is as high as a farmhouse. Fireflies in the grass neglect their duties to watch you go by.'],
  ['Well','A long cobbled yard. A huge old elephant is trying to lean far enough to see her own reflection.'],
  ['Colliery','The factory chimneys down in the Ninth Borough used to end here. Hundreds of nests cling to the broken ends.'],
  ['School','A girl in a blue smock, chalk on her nose. On the slate, a diagram of an animal with its four feet planted on four different continents.'],
  ['Pitch','A black sea, oily and flammable. Below the surface enormous lanterns sink one after the other.'],
  ['Tombs','Flat slabs of white stone. One for each life spent going round and round.'],
  ['Ferry','The oarsman looks up at you and taps his hat. A dozen little houses climb into the boat and settle on their haunches.']
]
const cattle={
  2:[3,'Grandmother','A night’s reflection, nine hundred years younger, waits on the other side of the water. The two trunks meet in the middle. Grandmother comes away trotting.','Grandmother bends one knee. You can now brake to a standstill on the spot.'],
  4:[5,'Blue','The elephant has been watching the little girl for a very long time. When you touch the buckle she pushes it back into place. You understand. The girl comes too.','The girl has chalked an extra notch on the throttle. You can now change drift by two.'],
  6:[1,'Latecomer','You feel for the ankle and find only a house-slipper. “I did die,” says a voice behind you, “but my sister is still going round, so I carry on to keep her company.”','A ghost can go through things. Pass through an edge of the sky to bounce one height back in.']
}
const sails={
  light:'Hold your height through any sector. Brake for free.',
  deep:'Fill the tank to twelve instead of eight when scooping fuel.',
  many:'Scoop twice the usual sand at the Colliery.',
  swift:'Skip the next sector and fly two steps in one.',
  true:'Reach a collar within one height of your course.',
  hush:'Slip past Hay and Pitch without their gusts.'
}
const name=i=>sectors[i][0]
const signed=n=>n>0?'+'+n:String(n)
const rescued=(f,k)=>f.freed.includes(k)
const limits=n=>Math.max(-2,Math.min(2,n))
const current=(f,i)=>f.seats.sail==='hush'?0:i===1?1:i===5?-1:0
const skyway=f=>sectors.map(([n],i)=>n+(current(f,i)?' ('+signed(current(f,i))+')':'')+(cattle[i]&&!rescued(f,i)?' at '+cattle[i][0]:'')).join(' → ')
const fuel=f=>f.seats.sail==='deep'?12:8
function canReach(f){
  const v=cattle[f.arc]
  return v&&!rescued(f,f.arc)&&Math.abs(v[0]-f.height)<=(f.seats.sail==='true'?1:0)&&Math.abs(f.drift)<2
}
const q=c=>c.state.flags.words?.bank?.quill||[0,0,0]
const learned=c=>c.state.bag.wdQuill&&c.done('words:student')
export const lunarInit=()=>({keeper:false,freed:[],orbit:false,arc:0,height:2,drift:0,tank:8,turns:0,choice:'',moons:[],lap:0})
export const needMoon=f=>!f.keeper?'Visit the keeper of Little Moon’s chain at the eye.':f.freed.length<3?'Cut the three collars on the bridle path. '+f.freed.length+'/3 free.':!f.choice?'Decide what will keep the moon in motion at the silver mill.':'The herd is free. Return to the silver mill by the great eye.'
export function moonScene(c){
  const f=c.f
  if(c.at==='djinnMill'){
    if(!f.choice)return (f.freed.length<3?'“I shall be very glad to stop,” says Arp. He has worn a hole in the floor with his toes. “But somebody must turn her. Else down she comes.” The collars are rusted tight. Launch from here and come up close, at drift −1, 0 or +1, to undo them.':'The last enormous foot has stepped off the path. Arp is holding up the moon by himself. “Have you a wish left?” he asks. “I should like to sit down.”')+'\n\n'+needMoon(f)+' Change the word on your sail here or in flight.'
    return {self:'At the centre of the room a second you goes round and round. When you blink it yawns. Now and then you swap.',herd:'Every evening a crowd gathers to take the moon out for a spin before supper. The elephants give rides to the very young.',road:'Each tiny flame is a stockade down below. One after another their people settle to the long, steady work of silver-making.'}[f.choice]+' The keeper sits with his back against the shaft, carving a little boat.'
  }
  if(c.at!=='djinnFly')return
  const t=cattle[f.arc]
  return name(f.arc)+' · height '+f.height+'/6 · drift '+signed(f.drift)+' · fuel '+f.tank+' · '+law(f.seats.sail)+' sail · '+f.freed.length+'/3 free.\n\n'+skyway(f)+'.\n\n'+
    (t&&!rescued(f,f.arc)?t[1]+(canReach(f)?' is within reach.':' needs height '+t[0]+' and drift −1 to +1. '):'')+'Each move adds thrust and the next gust to drift, then adds drift to height. Drift stops at ±2. Scoop in place for fuel. A tow home saves every rescue.'+
    (learned(c)?' Your School quill steers too. At 3 heat boost, 3 weight anchor, 3 voice hail.':'')
}
function sailMenu(c,add){
  const f=c.f,open=f.menu==='sail'
  add('sails',open?'Fold the sail':'Lend the sail a word · '+law(f.seats.sail),{hours:0},()=>{f.menu=open?'':'sail';c.log(open?'The sail folds neatly around you.':'You spread your sail across the floor. There are old burn marks here and here.')})
  if(open)weave(c,add,'sail',sails)
  return open
}
function decision(c,add){
  const f=c.f
  for(const [key,label,item,condition,hint,story] of [
    ['self','Split yourself in two and turn the moon','djinnYoke','','Wear the yoke with the lamp to live in two words at once.','It is very easy to divide yourself. You have done it every night of your life. Your dreaming self slips into the harness and you wake up with the most extraordinary headache. The other you waves.'],
    ['herd','Teach the calf to run for pleasure','djinnMantle',f.freed.length<3||Object.keys(f.wishes).length<3?'Grant all three wishes in Qes.':'','Wear the grass cloak to refill your breaths on far roads and double the Deep sleeve.','She sets off in quite the wrong direction. For a little while the moon runs backwards. Then a sort of dance gets going. It turns out that if you let the herd go where they want, they will always come back here to play.'],
    ['road','Distribute the work among the stockades','djinnLens',f.forts.length<2?'Build two stockades on your travels.':'','Open a ladder from the mill to every stockade. Gain the pupil of the moon.','All down the line a thousand little wheels go into motion, each one no heavier to turn than a hand mill. A small boy by a window grinds the moon up with his coffee.']
  ])add('pledge'+key,label,{group:'The fourth wish',hours:3,disabled:condition,hint:'Permanent. '+hint},()=>{
    f.choice=key;c.give(item);c.xp('heart',4);c.mark(key,'Set the moon turning again')
    c.log(story+'\n\nNobody sees Arp sit down. He has gone to the far side of the shaft to do it in private.')
  })
}
function mill(c,add){
  const f=c.f
  add('earth','Descend to the great eye',{hours:0},()=>{c.move('djinnEye');c.log('You slide down a trail of tears and land on a warm eyelid.')})
  if(sailMenu(c,add))return
  if(f.menu==='second'){
    add('cover','Cover the yoke',{hours:0},()=>{f.menu='';c.log('You feel the weight lift.')})
    weave(c,add,'second',{light:'Fly between the far crossroads.',deep:'Draw goods from your sleeve.',swift:'Faster day work. +1 craft and +2 speed.',true:'Gain Lore, sight and focus.',many:'Extra yield on day work.',hush:'Gain stealth, Guile and guard.'})
    return
  }
  if(f.freed.length===3&&!f.choice)decision(c,add)
  if(f.choice==='self')add('double','Choose a second word · '+law(f.seats.second),{hours:0,hint:'Wear the yoke and lamp together. Change the first word in Qes or at a far crossroads.'},()=>{f.menu='second';c.log('You and your double look at one another’s backs.')})
  if(f.choice==='road')for(const at of f.forts)add('ladder'+at,'Lower the ladder to '+c.place(at).name,{group:'League ladders',hint:'Leave the city where it is.'},()=>{
    c.move(at);c.log('The nearest thing to your foot is the gilt letter on top of a stockade flag. You slide down the pole.')
  })
  add('launch','Cast off from the mill',{hint:'Height 2. No drift. A fresh tank. Revisit for moon sand.'},()=>{
    Object.assign(f,{arc:0,height:2,drift:0,tank:fuel(f),lap:0});c.move('djinnFly')
    c.log('Arp puts one silver hand out of the door. For a moment you hang by his little finger. Then the moon starts rolling under you.')
  })
}
function flight(c,add){
  const f=c.f,k=f.seats.sail,i=f.arc
  add('tow','Take a tow back to the mill',{hint:'Keep every rescue. Relaunch with a fresh tank.'},()=>{
    c.move('djinnMill');c.log('Arp taps the shaft twice. A ladder lets itself down. You go up it backwards.')
  })
  if(sailMenu(c,add))return
  if(canReach(f)){
    const [,n,scene,help]=cattle[i]
    add('free'+i,'Open the collar of '+n,{group:'Herd',hint:help},()=>{
      f.freed.push(i);c.give('djinnSand',2);c.xp('wild',2);c.log(scene+' '+help+' You fill two jars with moon sand.')
      if(f.freed.length===3){c.mark('freed','Let the moon herd go');c.log('Arp is calling you home to the mill. The shaft is slowing.')}
    })
  }
  if(f.tank<fuel(f))add('scoop','Open the fuel scoop',{group:'Aloft',hours:c.done('words:graduate')?1:3,hint:'Stay in place and refill the tank. Drift stays the same.'},()=>{
    f.tank=fuel(f);c.log('The scoop fills with the hissing, seething stuff that comes off the back of the sun.')
  })
  if(i===3&&f.height<=2&&f.tank>=3)add('sand','Collect sand at the Colliery',{group:'Aloft',hint:'Spend 3 fuel for '+(k==='many'?4:2)+' jars of moon sand.'},()=>{
    f.tank-=3;c.give('djinnSand',k==='many'?4:2);c.log('At the mouth of an abandoned chimney a little whirlpool of black sand is turning very fast.')
  })
  const student=learned(c),[heat,weight,voice]=q(c)
  if((rescued(f,2)||student&&weight>=3)&&f.drift)add('brake','Drop the anchor',{group:'Aloft',hint:'Keep your place. Set drift to zero.'},()=>{
    f.drift=0;c.log('For a moment you and the moon are perfectly still.')
  })
  function move(id,label,dv,n,cost,flat=false){
    const j=(i+n)%8
    let v=flat?0:limits(f.drift+dv+current(f,j)),h=f.height+v,bounce=false
    if((h<0||h>6)&&rescued(f,6)){v=-v;h=h<0?1:5;bounce=true}
    const fail=h<0||h>6
    add(id,label+' → '+name(j),{group:'Fly',hint:'Height '+h+', drift '+signed(v)+', '+cost+' fuel.'+(bounce?' Bounce off the edge.':'')+(cattle[j]&&!rescued(f,j)?' '+cattle[j][1]+' at '+cattle[j][0]+'.':''),disabled:fail?'Beyond the edge. Level off or brake.':f.tank<cost?'Scoop fuel first.':''},()=>{
      f.arc=j;f.drift=v;f.height=h;f.tank-=cost;f.lap+=n
      c.log(sectors[j][1]+' Height '+h+', drift '+signed(v)+'.')
      if(canReach(f))c.log('You could slip a hand inside the collar now.')
    })
  }
  move('coast','Glide',0,1,0)
  move('thrust','Climb (+1)',1,1,1)
  move('dive','Dive (−1)',-1,1,1)
  move('level','Fly level',0,1,k==='light'?0:2,true)
  if(rescued(f,4)||student&&heat>=3){
    move('lift','Boost (+2)',2,1,2)
    move('fall','Plunge (−2)',-2,1,2)
  }
  if(k==='swift'||student&&voice>=3)move('skip','Ride a shout two sectors',0,2,1)
}
export function moonActions(c,add){
  const f=c.f
  if(c.at==='djinnEye'&&f.rescue&&!f.menu){
    add('keeper',f.keeper?'Return to the silver mill':'Step into the reflection of the keeper',{hint:'Follow the chain up to the moon.'},()=>{
      c.move('djinnMill')
      if(!f.keeper)c.log('The old man scoops you up in one silver hand. “She chewed the peg clean through. I kept telling them the calves can’t do twelve hours without a break.”\n\nBehind his back the moon opens out like the inside of a mill. Three elephants are still walking. On the shoulder of the eldest one you see the roofs of an abandoned city.')
      else c.log('A cold light on the far side of the eyelid.')
      f.keeper=true
    })
  }
  if(c.at==='djinnMill')mill(c,add)
  if(c.at==='djinnFly')flight(c,add)
}
