// Pool indexes run up the tree. A wedge is a maximum, never creates water.
// Flow and pulse are shared with the sea above. No simulated time offstage.
import {broodText,drift,tend,invite} from './brood.mjs'
export const names=['Root','Sago','Veil','Bell','Ink','Fan']
export const forks=[[1,2],[3,4],[4,5]]
const down=[[],[0],[0],[1],[1,2],[2]]
export const port=i=>'forest'+names[i]
export const pool=c=>names.findIndex(n=>c.at==='forest'+n)
export const places={
  forestRoot:{name:'Root Landing',links:['jade'],desc:'On the last stretch of red wall, the river turns straight up. You can walk behind it on slick black mud. A battered dugout goes by overhead, its two passengers taking turns to bail.'},
  forestSago:{name:'Sago Mill · 90 yards up',links:[],desc:'A whole island of palms in the fork of a tree. Two men in long white aprons work a grater the size of a barn door. The forest below gives off steam.'},
  forestVeil:{name:'The Veil · 130 yards up',links:[],desc:'A long green beard of aerial roots. White bats go to bed in little triangular tents made by biting through leaf ribs. Behind the roots somebody has strung a dozen red hammocks.'},
  forestBell:{name:'Bell Orchard · 400 yards up',links:[],desc:'Lime-green bells bigger than houses grow along the bough, mouths down. In each is a street with a handrail. The people carry little pots of yellow paint to touch up the rail where it wears thin.'},
  forestInk:{name:'Ink Well · 320 yards up',links:[],desc:'The hollow heart of the tree. Two hundred long-toed frogs stand on the water. Their toes make little pits in it, silver where they catch the light.'},
  forestFan:{name:'The Fan · 510 yards up',links:[],desc:'You come out above the forest into a white wind. This single leaf throws miles of shade. A campfire made of matchsticks burns in the lee of a vein.'}
}
export const initial=()=>({wedge:[3,1,2],shells:[0,2,2,3,2,0],croc:0,hold:false,lure:-1,panel:'',flood:0})
export function river(f,w=f.wedge){
  const [s,b,i]=w, v=6-s, bell=Math.min(s,b), ink=Math.min(v,i)
  return {split:[[s,v],[bell,s-bell],[ink,v-ink]],flow:[6,s,v,bell,s-bell+ink,v-ink]}
}
const pair=(p,[a,b])=>names[forks[p][0]]+' '+a+' / '+names[forks[p][1]]+' '+b
export const amounts=f=>river(f).flow.slice(3).map((n,k)=>names[k+3]+' '+n).join(' · ')
export function course(f,r=river(f)){
  const i=f.croc
  if(f.hold||i>=3)return i
  const arms=r.split[i], k=forks[i].indexOf(f.lure)
  if(k!==-1 && arms[k]>0)return f.lure
  if(Math.max(...arms)<2)return i
  return forks[i][+(arms[1]>arms[0])]
}
// Each reach has a living population, 0 bare to 4 crusted.
const grow=(n,v)=>Math.max(0,Math.min(4,v===0?n-1:v===1?Math.max(1,n):v>=4?n-2:n+1))
export function next(f,c){
  const r=river(f), to=course(f,r)
  const shells=f.shells.map((v,i)=>i?grow(v,r.flow[i]):0)
  const eaten=to===f.croc?0:shells[to]
  if(eaten)shells[to]=0
  tend(f,shells,names,c)
  return {to,shells,eaten}
}
const crossing=(f,n)=>n===f.croc?'stays at '+names[n]:names[f.croc]+' → '+names[n]
const levels=s=>s.slice(1).map((v,k)=>names[k+1]+' '+v).join(' · ')
const ringing=s=>s.slice(1).every(n=>n>0&&n<4)
const note=['','O','li','vro','']
export function choir(c){
  const f=c.f
  if(!ringing(f.shells)||f.choir)return
  f.choir=true
  c.mark('choir','Made the five branches sing together')
  c.log('All five snail beds are sounding. '+f.shells.slice(1).map(n=>note[n]).join(' ')+' … The millers let the grater fall still. A hundred little blue crabs climb the tree in step, each carrying a spoonful of mud on its head. They line the dry slides with it. You can climb them safely now.')
  c.xp('wild',3)
}
const eats=['',
  'She licks the glass beads off the root with a tongue like a paddle.',
  'A delicate movement of her jaws. Two thin jets of water shoot out behind her ears.',
  'She splits the colony down the middle and the buzzing stops.',
  'A noise like two roofs coming together. The pearl rolls down a length of split cane into your hand.']
function flood(c,dest){
  const f=c.f, {to,shells,eaten}=next(f,c)
  f.flood++
  if(dest!=null){
    c.move(port(dest))
    c.log(['','The water takes you through a flock of arrowbirds. Their long tail feathers stream up beside you.',
      'The roots shut behind you. In the dark your teeth chatter against the bamboo air tube.',
      'For a moment you hang over the entire estuary. The current bends across a lip and throws you onto wet grass.',
      'The river passes through a hole in the bark. Your feet leave the light last of all.',
      'The water flattens to a sheet. A line of geese goes up alongside you, walking.'][dest])
  }else c.log('You thump the pipe with the flat of your hand. A distant thump comes back and the clipped branches rise.')
  drift(c,river(f),names)
  if(to!==f.croc){
    c.log('Skiff reaches '+names[to]+'. '+(eats[eaten]||'There is nothing here for her to eat. She rolls on her back to scratch it.'))
    f.croc=to
    f.lure=-1
    if(eaten===4)c.give('forestPearl')
    if(to===3&&!f.open)c.log('Three taps on the white cap above Bell. Skiff raises her head. Iri’s going to need a hand with that hammer.')
  }
  f.shells=shells
  choir(c)
}
function gauge(f){
  const {split}=river(f), {to,eaten}=next(f)
  return 'Root feeds '+pair(0,split[0])+'. Sago feeds '+pair(1,split[1])+'. Veil feeds '+pair(2,split[2])+'.\nSkiff '+crossing(f,to)+(f.hold?' (tethered)':f.croc>=3?' (at the top)':f.lure>=0?' (bait at '+names[f.lure]+')':'')+(eaten?' · eats '+eaten+(eaten===4?' for a pearl':''):'')+' on the next surge.'
}
const stage=['Bare wood','Glass eggs','Singing shells','Blue adults','White crust']
export function riverScene(c,i){
  const f=c.f
  if(f.panel==='pipes'||f.panel.startsWith('wedge'))return gauge(f)+'\n\nThe tree lifts six streams. Set how many can go up the left arm of each fork. Any excess goes right. The pipes carry your signal instantly. Only a surge moves animals. Skiff takes the fuller arm (left at a tie), needing at least two streams, or one with bait.'
  if(f.panel==='beds')return 'Gold snails · 0–4\nNow · '+levels(f.shells)+'\nNext surge · '+levels(next(f).shells)+'\n\nDry beds lose one. One stream keeps a bed or starts eggs on bare wood. Two or three add one. Four or more scour off two. Then Skiff eats the whole bed where she arrives. A crust of four gives a pearl. Sound all five beds at once (1–3 each) to call in the slide crabs.'
  const scene=[gauge(f)]
  if(i)scene.push(stage[f.shells[i]]+' · snails '+f.shells[i]+'/4. '+[
    '',
    f.open?'A miller with flour in his eyebrows has a basket of yellow fruit from Bell in his lap. He is peeling each one in a single strip.':'A miller with flour in his eyebrows says the cap over Bell is hard enough to blunt an axe.',
    '“I get off at Fan,” says a small boy in a hammock. “If the water’s running. Otherwise I’m asleep.”',
    f.open?'A few white fragments still spin in the open shaft. “Watch the currents,” Iri says. “Two streams will take you straight through to the other side. If you lose your way, read the chart.”':'A woman in red trousers crouches on a great white lid, with a wooden mallet between her knees. “I’m Iri. Did you get the note? I need Skiff up here.”',
    f.ink?'The frogs have cleared a path down to the little pump.':'Behind the frogs, something shines in the black water.',
    f.lele?'A yellow skin hangs here for the next glider.':f.fan?'The wind cups your heels.':'The fire belongs to an old woman picking thorns out of a yellow skin.'
  ][i])
  else scene.unshift(!f.read?'A fisherman named Pell hands you a tag he cut from a fish. “My daughter’s hand. Seven years and now this.” The tag says SEND THE BIGGEST CROCODILE YOU CAN. ALIVE PLEASE. IRI, BELL ORCHARD. A board on the bank reads DO NOT FEED SKIFF. Below it, an exceptionally long crocodile has been drawn to scale.':
    !f.open?'Send Skiff up to Bell by way of Sago. Ride the river with her or work the pipes from here.':f.family?'Pell has given the fish stall to his nephews. They sell only heads on Tuesdays.':'Pell sews a red pocket on his best shirt. Every few stitches he looks up.')
  if(f.young)scene.push(broodText(f,river(f),names))
  return scene.join('\n\n')
}
function pipes(c,add){
  const f=c.f, group='Speaking pipes'
  if(f.panel==='pipes')forks.forEach((_,k)=>add('fork'+k,'Signal '+names[k]+' · '+pair(k,river(f).split[k]),{hours:0,group},()=>{
    f.panel='wedge'+k
    c.log('A voice from '+names[k]+' calls, “How far left?”')
  }))
  else{
    const k=+f.panel.slice(-1), water=river(f).flow[k]
    for(let a=0;a<=water;a++){
      const wedge=f.wedge.slice()
      wedge[k]=a
      const copy={...f,wedge}
      add('set'+k+'x'+a,pair(k,[a,water-a]),{hours:0,group,disabled:a===f.wedge[k]?'Current setting':'',
        hint:'Skiff '+crossing(f,course(copy))+' next surge. Canopy · '+amounts(copy)+'.'},()=>{
        f.wedge=wedge
        f.panel=''
        c.log('The wedge goes in. '+names[k]+' feeds '+pair(k,[a,water-a])+'.')
      })
    }
  }
}
function beds(c,add,i){
  const f=c.f,n=f.shells[i],group='Gold snails'
  if(!i)return
  invite(c,add,i)
  if(n)add('skim','Skim one layer · '+['','air seed','fish','snailglass','snailglass'][n],{group,hint:'Leaves '+(n-1)+'/4. '+
    ['','Trap a gulp of air for a dive.','Take the fish hunting among the shells.','The blue shell holds an edge.','Expose the adults.'][n]},()=>{
    f.shells[i]--
    c.give(['','forestSeed','fish','forestGlass','forestGlass'][n])
    c.log(['','You pinch off a leaf with a single crystal egg on it. The bubble inside goes on growing.',
      'You sweep the shell bed with a strip of net. A fish the length of your arm lashes the bough.',
      'The snails fold their sails away as you approach. You take the outer sheet in one piece.',
      'A long curved splinter comes away. Something on the underside sticks out its eyes to look at you.'][n])
    choir(c)
  })
  if(n<4)add('sow','Press an air seed into the wood',{group,cost:{forestSeed:1},hint:'Add one layer here.'},()=>{
    f.shells[i]++
    c.log('The egg sends out a sticky thread. Within an hour the first two whorls have hardened.')
    choir(c)
  })
}
export function riverActions(c,add,i){
  const f=c.f,{split}=river(f), panel=f.panel
  if(panel){
    add('close','Back to the river',{hours:0},()=>{f.panel='';c.log('You step back from the pipe.')})
    if(panel==='beds')beds(c,add,i)
    else pipes(c,add)
    return
  }
  const go=(id,label,options,effect)=>add(id,label,{group:'The climbing river',...options},effect)
  if(i===0&&!f.read)go('tag','Ask Pell about the crocodile',{hours:0},()=>{
    f.read=true
    c.log('Pell points to what appeared to be a canoe with a leak. “Skiff came to the sago pound for the snails before Iri could walk. She’ll follow the best water. Left if it’s even. Takes two streams to float her.”\n\n“Ride the surge to Sago with her. Signal the Sago fork to send two or three streams to Bell before you go on. The tree’ll do the lifting. Take the tube in your teeth.”')
  })
  for(const [k,j] of (forks[i]||[]).entries()){
    const n=split[i][k], safe=f.choir||c.has('rope')||c.trait('speed')||c.state.bag.wildsTrace
    if(n)go('up'+j,'Ride a surge to '+names[j]+' · '+n+(n===1?' stream':' streams'),{hint:'Advances snail beds. Skiff '+crossing(f,course(f))+'.'},()=>flood(c,j))
    else go('up'+j,'Climb the dry slide to '+names[j],{hours:2,hint:safe?'Safe ascent. No surge.':'Lose 2 health without rope or Speed. No surge.'},()=>{
      c.move(port(j))
      if(!safe)c.hurt(2)
      c.log(safe?'You go up hand over hand in a fall of dry flowers.':'You haul yourself up a ladder of thorns. They prick through your sleeves.')
    })
  }
  for(const j of down[i])if(j)go('down'+j,'Slide back to '+names[j],{hint:'No surge.'},()=>{
    c.move(port(j)); c.log('Halfway down you drop through a little bank of cloud.')
  })
  if(i)go('home','Take the long slide to Root',{hint:'Land by the Jade Estuary. No surge.'},()=>{
    c.move(port(0)); c.log('Red walls come up at you from below. You hit the mud feet first and plough a furrow to the ferry.')
  })
  go('pipes','Set the forks by speaking pipe',{hours:0,hint:'Choose which arms of the river get water.'},()=>{
    f.panel='pipes'; c.log('“Root here.” “Veil listening.” A sneeze from Sago.')
  })
  go('pulse','Call a surge and stay here',{hint:'Skiff '+crossing(f,course(f))+'. Next beds · '+levels(next(f).shells)+'.'},()=>flood(c))
  go('beds',f.homeward?'Manage keepers and snail beds':'Inspect or tend the snail beds',{hours:0,hint:'Next surge · '+levels(next(f).shells)+'.'},()=>{
    f.panel='beds'; c.log('You listen down a tube of polished horn. Each bed makes a different sound.')
  })
  const group='Skiff'
  if(f.croc>0)add('recall','Call Skiff back to Root',{group,hint:'The slide bypasses the beds. Clears bait and tether.'},()=>{
    f.croc=0; f.lure=-1; f.hold=false
    c.log('A length of hinged belly armour goes by a window in the slide. A little later the mud leaps up around Root Landing.')
  })
  if(f.croc<3){
    add('hold',f.hold?'Free Skiff':'Tether Skiff at '+names[f.croc],{hours:0,group,hint:'Keep her out of the snail beds while water runs.'},()=>{
      f.hold=!f.hold
      c.log(f.hold?'At your signal a ferryman hooks a noose over the old stump of a tooth.':'The line falls slack.')
    })
    const decoy=c.state.bag.wildsDecoy
    forks[f.croc].forEach((j,k)=>{
      if(f.lure===j||!split[f.croc][k])return
      add('lure'+j,'Bait the '+names[j]+' arm'+(decoy?' with the jointed decoy':''),{group,hours:0,cost:decoy?{}:{fish:1},
        hint:'Override her preference. One stream is enough. Frees any tether.'},()=>{
        f.hold=false; f.lure=j
        c.log(decoy?'You dispatch the jointed decoy on a thread. Even at a distance the thing kicks very convincingly.':'The fish goes up on a hook. Skiff’s eyelids come open one after the other.')
      })
    })
  }
}
