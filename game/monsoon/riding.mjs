import {rivers,lanes,rowText,laneName,site,person,relic} from './water.mjs'

const posts=[1,2,3,4,5]
export const pegLimit=f=>3+Number(f.shod)
export const airLimit=f=>3+Number(f.pod)
export const slack=f=>f.splice?3:2
const trailing=(f,r)=>f.herd&&!f.hatches[r]
const progress=b=>[b.drink?'water ✓':'needs water',b.fed?'fish ✓':'needs green fish'].join(', ')
export function launch(c,r) {
  const f=c.f
  f.run={r,s:0,door:3,pigeon:3,aim:3,air:airLimit(f),pegs:pegLimit(f),fish:0,pearls:0,strikes:0,green:0,
    helpers:f.tame?3:0,spread:false,drink:false,fed:false}
  f.seen[r]=true
  c.move('monsoonSpill')
  c.log(rivers[r].intro)
}
export function rideScene(c){
  const f=c.f,a=f.run,{r,s}=a,water=rivers[r].reaches
  const first=s===0&&!f.trips.some(Boolean)
  return rivers[r].name+' · '+(s+1)+'/'+water.length+' · '+water[s].name+
    '\n\nDoor '+a.door+' · Pigeon '+a.pigeon+(a.aim!==a.pigeon?' → '+a.aim:' (holding)')+' · pegs '+a.pegs+'/'+pegLimit(f)+' · breath '+a.air+'/'+airLimit(f)+
    '\n\nCross now → '+rowText(f,r,s)+
    (s+1<water.length?'\n\nNext → '+rowText(f,r,s+1):'\n\nLand on the far side.')+
    '\n\n'+(first?'Aim Pigeon first, then steer your door. Sweep anything strictly BETWEEN you. Try Pigeon 4 and door 2 for the borer.':'Straddle to sweep. Safe span '+slack(f)+'. Live cargo · '+f.mussels+' borers for salt lids, '+f.seeds+' figs for sand.')+
    (a.helpers?' Calves · '+a.helpers+(a.spread?' casting over both ends.':' ready.'):'')+
    (trailing(f,r)?'\n\nTortoise takes lane '+a.door+' here · '+progress(a)+'. Your door sets its NEXT lane.':'')+
    (a.pearls||a.fish?' Aboard · '+a.pearls+' pearls, '+a.fish+' fish.':'')
}
function rescue(c,r){
  const f=c.f
  f.helped[r]=true
  if(r===0){
    c.mark('ber','Swept a swimmer out of the Toll')
    c.log('The woman on the plank puts both feet through your line and comes aboard backwards. She is missing a forefinger and wears a heavy belt of stones. “Is that Pigeon? Turn around. Don’t let Tima see me.” Pigeon makes a noise like a rusty latch coming up.')
  }else if(r===1){
    c.mark('crabber','Brought the last crab catcher home')
    c.log('You catch his carrying pole. The baskets are full of people’s shoes. He was getting them back to their owners when he slipped. He gives you a pair of green reed sandals by way of salvage. “You are a narrow seven, I believe.”')
    c.give('monsoonShoes')
  }else{
    c.mark('mare','Rode uphill with a horse on the line')
    c.log('She’s half dead with the weight of the bells. You cut them off. She makes the bank with three long kicks and is away, shaking out her tail. For a moment the air under your feet is full of solemn music.')
    c.give('monsoonBell')
  }
  c.xp('heart',2)
}
function salvage(c,r) {
  c.f.relics[r]=true
  if(r===1){
    c.log('The box bears six impressions of an ear. Someone hid it in the magistrate’s steps before the stone set. On the lid, two words in an old salt hand. LISTEN WET. Open it at the Sink.')
    c.mark('ear','Fished a hearing out of the court')
  }else{
    c.log('The egg is warm. A crack runs round it like the line on a map where land runs out. Something inside is waiting to hear the water of the Blue Sink.')
    c.mark('egg','Swept an egg from the head of the rain')
  }
  c.xp('lore',2)
}

// Resolve a sweep from left bank to right. A live catch can be put to work
// even on the same throw. Simulation and actual crossing share one plan.
function lineEffect(f,a,row,door,target){
  let low=Math.min(door,target),high=Math.max(door,target)
  let mussels=f.mussels,seeds=f.seeds,fish=0,pearls=0,green=0
  const changes=[],effects=[]
  let air=a.air,damage=0,wood=0
  const surface=row[door-1],bed=row[target-1]
  if(high-low>slack(f)){damage++;changes.push('long pull −1 peg')}
  if(/[tx]/.test(surface)){damage++;changes.push('strike −1 peg')}
  if(surface.includes('p'))wood++
  if(surface.includes('b'))wood++
  if(Math.abs(a.pigeon-target)===2)air--
  if(/[gx]/.test(bed))air-=2
  else if(target===a.pigeon)air++
  if(bed.includes('v'))air=airLimit(f)
  if(f.hatch==='cliff')air++
  if(/[fr]/.test(bed)){fish++;air+=2;changes.push('+fish')}
  if(bed.includes('r'))green++
  if(air<0){damage++;changes.push('short of air −1 peg');air=0}
  air=Math.min(airLimit(f),air)
  for(let i=low+(a.spread?0:1);i<high+Number(a.spread);i++){
    for(const bit of row[i-1]){
      switch(bit){
        case 'x': damage+=2;changes.push('line snags −2 pegs');break
        case 'm':mussels++;changes.push('+borer');break
        case 's':seeds++;changes.push('+fig');break
        case 'q':pearls++;changes.push('+pearl');break
        case 'n':
          if(seeds){seeds--;effects.push('n');changes.push('plant fig')}
          else changes.push('need a fig')
          break
        case 'o':
          if(mussels){mussels--;effects.push('o');changes.push('bore spring')}
          else changes.push('need a borer')
          break
        case 'h':effects.push('h');changes.push('rescue '+person[a.r]);break
        case 'j':effects.push('j');changes.push('take '+relic[a.r]);break
      }
    }
  }
  // One yard behind the line, in the previous door lane. A lid bored on
  // this throw is already running by the time the hatchling passes it.
  let drink=a.drink,fed=a.fed
  if(trailing(f,a.r)){
    const lane=row[a.door-1]
    if(!drink&&(lane.includes('v')||lane.includes('o')&&effects.includes('o'))){
      drink=true;changes.push('tortoise drinks')
    }
    if(!fed&&lane.includes('r')){
      fed=true;changes.push('tortoise feeds')
    }
  }
  if(wood)changes.push('+1 peg')
  const pegs=Math.min(pegLimit(f),a.pegs+wood-damage)
  const preview=(pegs<=0?'Wreck! ':'')+'Pegs '+Math.max(0,pegs)+' · breath '+air+(changes.length?' · '+changes.join(', '):'')
  return {damage,pegs,air,fish,green,pearls,mussels,seeds,effects,drink,fed,preview}
}
function finish(c,abandon){
  const f=c.f,a=f.run,r=a.r
  f.run=null
  if(abandon){
    c.move(r===2?'monsoonSink':'monsoonSlip')
    c.log((a.pegs<=0?'The last peg splits. The door comes apart under you.':'You let go. Pigeon slips the loop with a quick shrug of the head.')+' Tima picks you up on the lee side of the wave. Fish and pearls go overboard. The live panniers float, and anyone on your line gets ashore.')
    return
  }
  c.move(r===2?'monsoonSlip':'monsoonSink')
  if(trailing(f,r)&&a.drink&&a.fed){
    f.hatches[r]=true
    const n=f.hatches.filter(Boolean).length
    c.log([
      'Your passenger digs four little holes in the salt and settles in, one foot to a hole. By noon a dozen others have arrived on the same trail. The washerwoman takes her first day off in years.',
      'A second trail across the salt. The two processions meet under a fig tree. In a single afternoon the young have cleared the lower branches to the height of a man.',
      'Three good crossings. All night it goes on thundering, though the sky is perfectly clear. In the morning there are hills where yesterday was nothing. One by one the old females put their feet in the deep hollows in the salt and drink the rivers dry.\n\nThe youngest one, scarcely the size of a cottage, has taken a fancy to your boots. The washerwoman makes her a halter out of sheets.'
    ][n-1])
    c.xp('wild',2)
    if(n===3){c.mark('herd','Brought the marching hills back to the white desert');c.give('monsoonTortoise')}
  }else if(trailing(f,r))c.log('The little tortoise is still '+(a.drink?'hungry':'thirsty')+'. The washerwoman will try again next flood.')
  const first=!f.trips[r]++
  const coins=3*a.pearls+(first?5:0)
  if(a.fish)c.give('fish',a.fish)
  if(coins)c.give('coin',coins)
  if(a.green)c.give('monsoonScale',a.green)
  if(first){
    c.mark(['white','quarry','fall'][r],['Rode a door over the white desert','Ran the flooded quarries','Climbed the Standing Fall'][r])
    c.xp('wild',3)
  }
  c.log((first?[
    'Half a mile out on the salt your door goes aground. Pigeon presses her brow to a black crack. A little string of clicks. A very long wait. Then from somewhere under a hundred miles of hard white earth, an answer.',
    'On the horizon a grey island breaks into dust. The sound catches up with you as you land. The quarries are falling into the lake beneath them.',
    'Tima sets up the door. You knock and she opens it for you. “Did you have a good trip?” She is crying herself sick with laughter.'
  ][r]:'Another notch on the door frame.')+' Landed '+a.fish+' fish and '+a.pearls+' pearls. '+coins+' coin'+(a.green?', '+a.green+' green scales':'')+'.')
  if(!a.strikes&&!f.clean[r]){
    f.clean[r]=true
    c.give('rope');c.give('coin',4);c.xp('craft',2)
    c.log('Not a peg touched! The door maker pays four coin and a rope for the use of your name.')
    if(f.clean.every(Boolean)){
      c.mark('silk','Rode all three rivers without losing a peg')
      c.give('monsoonHinge')
      c.log('Three clean crossings. The maker takes a little hinge off the door to his own shop and fits it to the strap of your right shoulder. “For coming and going.”')
    }
  }
}
function cross(c,door,plan){
  const f=c.f,a=f.run,{r,s}=a
  c.log(rivers[r].reaches[s].text+' '+plan.preview+'.')
  a.drink=plan.drink;a.fed=plan.fed
  a.door=door;a.pigeon=a.aim
  if(a.spread){a.helpers--;a.spread=false}
  a.pegs=plan.pegs;a.air=plan.air;a.strikes+=plan.damage
  a.fish+=plan.fish;a.pearls+=plan.pearls;a.green+=plan.green
  f.seeds=plan.seeds;f.mussels=plan.mussels
  for(const event of plan.effects){
    if(event==='h')rescue(c,r)
    if(event==='j')salvage(c,r)
    if(event==='n'){
      f.figs.push(site(r,s));c.xp('wild')
      c.log('A fine root touches sand. It tightens with such force that you hear a snap. Next reach, same lane, the roots shelter green fish. On later rides the trunk gives a spare peg.')
      if(f.figs.length===6)c.mark('wood','Planted all six flood forests')
    }
    if(event==='o'){
      f.bores.push(site(r,s));c.xp('craft')
      c.log('The mussel sets its toothed foot to the lid and spins. A column of sweet water rises through the salt. Fresh air below, and fish and driftwood in the same lane just downstream.')
      if(f.bores.length===6)c.mark('water','Opened all six springs in the salt')
    }
  }
  a.s++
  if(a.pegs<=0||a.s===rivers[r].reaches.length)finish(c,a.pegs<=0)
}
export function ride(c,add){
  const f=c.f,a=f.run,{r,s}=a
  const row=lanes(f,r,s)
  if(a.helpers)add('spread',a.spread?'Call the calf back':'Send '+['Spoon','Dash','Pip'][a.helpers-1]+' round the ends',{
    group:'Aim Pigeon',hours:0,hint:'Sweep both your landing lanes as well as the gap. Watch pillars. Three throws per trip.'
  },()=>{
    a.spread=!a.spread
    c.log(a.spread?'A little pink bow wave races ahead. The next sweep includes both ends of the line.':'The calf waits beside Pigeon.')
  })
  for(const target of posts){
    let distance=Math.abs(target-a.pigeon)
    if(distance>2||target===a.aim)continue
    add('aim'+target,(distance===0?'Hold':distance===2?'Dive to':'Swim to')+' '+target+' · '+laneName(row[target-1],r),{
      hours:0,group:'Aim Pigeon',hint:(distance===2?'Costs 1 breath. ':'')+'Change her aim until you steer the door.'
    },()=>{
      a.aim=target;c.log('Pigeon tips one fin. Aiming for lane '+target+'.')
    })
  }
  for(const door of posts){
    const distance=Math.abs(door-a.door)
    const swing=distance===2&&a.aim===a.pigeon&&a.pigeon===(door+a.door)/2
    if(distance>1&&!swing)continue
    let span=Math.abs(door-a.aim)
    if(span>3)continue
    const plan=lineEffect(f,a,row,door,a.aim)
    add('door'+door,(swing?'Swing to ':distance?'Steer to ':'Stay at ')+door+' · '+laneName(row[door-1],r),{
      group:'Ride this reach',hint:'Pigeon '+a.aim+'. '+plan.preview+'.'
    },()=>cross(c,door,plan))
  }
  add('lesson','Read the marks on your door',{hours:0,group:'On the wave'},()=>c.log(
    'Door · Move one or stay. Swing two across Pigeon when she holds beside you. Thorn or pillar costs a peg. Plank or fig tree gives one. At zero you wash ashore.\n\nPigeon · Hold to regain one breath, move one free or dive two for one breath. Grass or pillar takes two instead of a rest. Fish gives two. Spring fills. Short of breath? Burn one peg.\n\nLine · A normal sweep takes only the lanes between you. A calf sent round the ends sweeps both landing lanes too. Each pillar swept costs two pegs. Span three costs '+(f.splice?'nothing with your splice.':'a peg.')+' Sweep a borer, then a salt lid for a permanent spring. A fig on sand grows a tree. These change what lies downstream.'))
  add('abort','Slip the line',{hours:0,group:'On the wave',hint:'Return to launch. Lose loose fish and pearls. Keep rescues, living cargo, changes to the river and finds.'},()=>finish(c,true))
}
