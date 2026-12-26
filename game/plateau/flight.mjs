import {air,gate,port,town,ground,site,arrows,directions,ports,species,letters,lift,above,wind,neighbor,around,canBurn,unique,pilotBonus,flightReady,inSky,wingAt} from './table.mjs'
import {ignite,pulse,tide,map,legend,heat} from './burn.mjs'

export function leave(c){
  const f=c.f
  if(f.freight){
    c.log('The netters catch the parcel on its own little parachute. No fee this time.')
    f.freight=null
  }
  f.course=null;f.power=0;f.north=null;f.suit=null;
}
export function down(c,i,forced=false){
  const f=c.f
  const danger=f.fire[i]>0
  if(forced){
    const dmg=Math.max(0,(danger?6-Number(inSky(f,2)):3)-c.trait('guard')-c.trait('fire'))
    if(f.course)c.log('The judge drops her flag. A forced landing ends the race.')
    c.hurt(dmg)
    c.log('The needles turn edge on. Your feet come off the branch. For a long second the tree falls beside you, roots reaching for the same patch of ground. '+(dmg?'Lost '+dmg+' health.':'You land on your feet.'))
  }else c.log('You lean on the long tiller root until the world comes to meet it.')
  if(!danger&&f.land[i]!==5&&wingAt(f,i)<0){
    // Only ground the player actually lands on receives a whole crown.
    f.land[i]=f.kind
    f.black=f.black.filter(x=>x!==i)
    f.flowers=f.flowers.filter(x=>x!==i)
    f.breaks=f.breaks.filter(x=>x!==i)
    c.log('The '+species[f.kind]+' roots at '+site(i)+'. The grove can fly again.')
  }
  if(f.land[i]===5||wingAt(f,i)===2)f.jug=2
  c.move(ground(i));unique(f.visited,i)
  if(f.course&&!forced)finishCourse(c,i)
  leave(c)
}
export function retreat(c){
  c.f.frostRun=null;leave(c);c.move(gate)
  c.log('You reach back for the cord of the water cup. A wild ride over the Table, then the clatter of its little handle against the lip of the spring. Tin draws you in.')
}

function launchPower(c,k,i){
  const f=c.f
  return lift[k]+pilotBonus(c)+Number(inSky(f,0))+Number(f.homes[0]===i)*3+(f.fire[i]&&f.handFire!==i?2:0)+Math.min(2,around(i).filter(j=>f.fire[j]).length)
}
function resetTricks(f){
  f.skim=false;f.feather=false;f.flared=false;f.turned=false;f.poured=false;f.called=false;f.cupped=false;f.thrown=false
}
export function launchOption(c,add,i){
  const f=c.f,k=f.land[i]
  const hangar=wingAt(f,i)===0
  if(!hangar&&(k>=4||f.black.includes(i)||f.breaks.includes(i)||wingAt(f,i)>=0||f.drawn.includes(i)&&f.fire[i]))return
  const kind=hangar?0:k,power=launchPower(c,kind,i)
  add('launch',hangar?'Unfold the sawmill glider':f.fire[i]?'Ride the burning crown':'Light a '+species[k]+' and ride it up',{group:'Take wing',hint:power+' lift. '+(hangar?'The mill is safe.':'One watch of fire. Reach any edge and fly on to find a landing.')},()=>{
    if(!f.fire[i]&&!hangar)ignite(f,i)
    unique(f.drawn,i)
    f.kind=kind;f.pos=i;f.power=power;f.rises++;f.course=null
    resetTricks(f)
    pulse(c);c.move(air)
    if(f.rises===1){
      c.mark('rise','Rode a tree out of a grass fire')
      c.log('At first it is just as Tin said. The sap in the roots boils. The trunk begins to rise in its socket. Then the whole of the Table falls away at once.\n\nYou can see beyond its edges now. Four little harbours hang in the air. And above you something else, so large you took it for the blue of the sky.')
      c.xp('wild',2)
    }else c.log('The crown climbs clear with '+power+' lift. Wind blowing '+directions[wind(f)]+'.')
  })
}
export function sailing(c){
  const f=c.f
  return 'Over '+site(f.pos)+' · '+f.power+' lift'+(f.freight?' · '+f.freight.name+' for '+ports[f.freight.to]+' ('+f.freight.left+' legs)':'')+(f.course?' · '+courseText(f):'')+'.\n'+map(c,f.pos)+'\nFly off any edge for its haven. N Rill · E Heron · S Nets · W Palace. Spend lift to steer before gaining up to 4 from fire. Zero lift forces a landing over the Table. A haven catches you safely.'
}
function force(f,d){
  const angle=(d-wind(f)+4)%4
  if(!angle)return 1
  if(angle===2)return f.kind===3?2:3
  return f.kind===0||f.bird&&!f.turned?1:2
}
function boost(f,i){
  if(i<0||f.drawn.includes(i)||!f.fire[i])return 0
  return 2+Math.min(2,f.fire[i])
}
export function arrival(c,d,i){
  const f=c.f
  f.edge=i
  c.move(port(d))
  if(!f.visits.includes(d)){
    f.visits.push(d);c.xp('guile',2)
    if(f.visits.length===1){
      c.mark('harbour','Found a harbour for flying trees')
      c.log('The mooring clerk presses your ear to the bell rope. Overhead you can hear knives and forks. “The Wandering Wood. We set our dinner hour by it. Draw alongside over the letter on your chart and climb up. They’ve been asking about the woman at the ladder.”')
    }
    if(f.visits.length===2)c.log('A child with a white flag is waving from the Bent Hectare. Take a tree over J to enter the crown races.')
    if(f.visits.length===4){
      c.mark('compass','Made all four harbours of the upper air')
      c.give('plateauSkein');c.log('Four pilots tie off their ends of a single rope. Under the pull it goes white as milk. You take a new coil of air flax.')
    }
  }
  if(f.freight&&f.freight.to===d){
    const job=f.freight
    const amount=job.left>=0?job.price:3
    c.give('coin',amount);unique(f.dispatch,d)
    c.log('You hand over '+job.name+'. '+job.note+' '+amount+' coin'+(job.left<0?' for a late delivery.':'.'))
    f.freight=null
    if(f.dispatch.length===3){c.mark('relay','Served all three outlying harbours');f.relay=true}
  }
}
// A bird-assisted crossing is free but still goes through the ring and
// catches a thermal. Only a timed leg advances the wind and spends a flare.
function leg(c,d,j,cost,bonus,birds=false){
  const f=c.f
  const i=f.pos
  if(f.bird&&!f.turned&&f.kind!==0&&d!==wind(f)&&d!==(wind(f)+2)%4)f.turned=true
  f.power=Math.min(18,f.power-cost+bonus)
  if(!birds){
    if(f.freight)f.freight.left--
    if(f.course){f.course.moves++;f.course.lit=false}
  }
  if(bonus){
    if(f.course)f.course.fires++
    unique(f.drawn,j)
    c.log('The roots curl tight as fists in the heat. +'+bonus+' lift.')
    if(f.kind===1&&!f.cupped){f.cupped=true;c.give('plateauPitch');c.log('Under the boiling water in the cups you find a bead of sky pitch.')}
    if(!f.triedFire){f.triedFire=true;c.xp('wild',2)}
  }
  if(!birds)pulse(c)
  if(j<0){
    if(f.course){
      c.log('A red flag on the last gate. You have flown out of the race.')
      f.course=null
    }
    c.log('The last strut clears the rim. A man goes past you on the return wind, trailing a white handkerchief.')
    arrival(c,d,i);return
  }
  f.pos=j
  if(f.power<=0){down(c,j,true);return}
  c.log(site(j)+'. '+f.power+' lift left.')
  if(f.course&&f.course.gates[f.course.hit]===j){
    f.course.hit++
    c.log(f.course.hit===f.course.gates.length?'All gates. Set down at '+site(f.course.home)+'.':'You pass through the ring. The next hangs over '+site(f.course.gates[f.course.hit])+'.')
  }
}
export function fly(c,add){
  const f=c.f,i=f.pos
  if(flightReady(f)&&above(f)===i&&!f.course&&!f.freight)add('board','Catch the roots of the Wandering Wood',{group:'Overhead',hours:0,hint:'Your tree stays tied up. The Wood carries you with it as it drifts.'},()=>{
    c.move(town)
    if(!f.met){
      f.met=true;c.mark('wood','Sat down to dinner above the weather')
      c.log('You pull yourself over the lip of a vast wicker basket. A child takes your hand without surprise. “I’ll show you the gap where our old orchard was.”\n\nThat gap goes all the way down. Six enormous trees strain at each other around it. At the supper table stands a woman with Tin’s face and a great white head of hair. “How many years,” she asks, “has my sister been putting off that fire?”')
    }else c.log('The table tips to take your weight. Someone makes room on the bench.')
  })
  for(let d=0;d<4;d++){
    const j=neighbor(i,d),cost=force(f,d),bonus=boost(f,j),left=Math.min(18,f.power-cost+bonus)
    const to=j<0?ports[d]:site(j)
    const warning=left===0&&j>=0?'Forced landing. '+(tide(f)[j]?6-Number(inSky(f,2)):3)+' damage before gear.':''
    const outcome=cost>f.power?'':warning?' · forced landing':j<0&&f.course?' · leave race':' · '+left+' lift left'
    add('fly'+arrows[d],directions[d]+' · '+to+outcome,{group:'Fly one watch',disabled:cost>f.power?'Need '+cost+' lift to steer.':'',
      hint:'Spend '+cost+(bonus?', gain '+bonus+' from fire':'')+'. '+(warning||(j<0?'Safe mooring.':above(f,1)===j&&flightReady(f)&&!f.course&&!f.freight?'Meet the Wood.':''))},()=>leg(c,d,j,cost,bonus))
  }
  add('land','Set down at '+letters[i],{group:'Fly one watch',hours:0,disabled:f.fire[i]?'Fire below.':'',hint:f.land[i]===5||wingAt(f,i)>=0?'Leave the tree on a mooring.':'Replace this grove or break with a '+species[f.kind]+'.'},()=>down(c,i))
  if(f.power>1)add('circle','Circle above '+letters[i],{group:'Fly one watch',hint:'Spend 1 lift to advance one watch.'},()=>{
    f.power--;if(f.freight)f.freight.left--;if(f.course){f.course.moves++;f.course.lit=false}
    pulse(c);c.log('The wind changes in the high branches. '+f.power+' lift.')
  })
  if(f.course&&f.course.matches>0&&!f.course.lit){
    for(const j of around(i))if(canBurn(f,j))add('cast'+letters[j],'Throw a flare onto '+letters[j],{group:'Race flares · '+f.course.matches+' left',hours:0,hint:'Set the next thermal. One flare before each leg.'},()=>{
      f.course.matches--;f.course.lit=true;ignite(f,j)
      c.log('A red patch opens in the country ahead. Aim for it on your next leg.')
    })
  }
  const group='In the branches'
  if(f.road?.includes(i)&&!f.skim)add('skim','Skim the winter road',{group,hours:0,hint:'+3 lift, once per flight.'},()=>{
    f.skim=true;f.power=Math.min(18,f.power+3);c.log('The runners throw up beautiful wings of snow. '+f.power+' lift.')
  })
  if(!f.flared)add('flare','Burn a bead of pitch',{group,cost:{plateauPitch:1},hours:0,hint:'+3 lift once per flight, up to 18.'},()=>{
    f.flared=true;f.power=Math.min(18,f.power+3);c.log('Three quick kicks, like a foal. '+f.power+' lift.')
  })
  const row=i-i%4
  if(!f.poured&&(f.kind===1||inSky(f,2)||f.rill)&&f.fire.slice(row,row+4).some(Boolean))add('pour','Spill rain along the row',{group,hours:0,hint:'Douse all fires east and west of you, including this square. Once per flight.'},()=>{
    for(let j=row;j<row+4;j++)if(f.fire[j]){f.fire[j]=0;unique(f.breaks,j)}
    f.poured=true;c.log('A shadow runs right across the Table. At its heels come the white egrets.')
  })
  if(!f.called&&(f.bellows||c.state.bag.kiteBell||inSky(f,5)))add('up','Ring for a rising wind',{group,hours:0,hint:'Once per flight. +2 lift, up to 18.'},()=>{
    f.called=true;f.power=Math.min(18,f.power+2);c.log('The bass note has a rim of cold air round it. '+f.power+' lift.')
  })
  if(canBurn(f,i)&&!f.thrown){
    for(const id of ['plateauBolt','kiteGlass'])if(c.state.bag[id])add('strike'+id,'Strike '+letters[i]+' with '+c.item(id).name,{group,hours:0,cost:{[id]:1},hint:'Ignite below and take 4 lift now. Once per flight.'},()=>{
      ignite(f,i);f.thrown=true;unique(f.drawn,i);f.power=Math.min(18,f.power+4)
      c.log('The little blue track of the lightning holds in your eyes for a mile.')
    })
  }
  if(inSky(f,4)&&!f.feather){
    const d=wind(f),j=neighbor(i,d)
    add('slip','Follow Dapple’s birds'+(j<0?'':' to '+letters[j]),{group,hours:0,hint:'Shift one square with the wind without time or lift. Once per flight.',disabled:j<0?'Beyond the edge.':''},()=>{
      f.feather=true;c.log('Thousands of feet take your tree up and set it down again.')
      leg(c,d,j,0,boost(f,j),true)
    })
  }
  add('map','Read the wind chart',{group,hours:0},()=>legend(c))
}
export function unmoor(c,add,d){
  const f=c.f,i=f.edge
  const power=Math.max(f.power,6+Number(!!f.relay)+Number(f.homes[1]===-2))
  add('back','Unmoor over '+site(i),{group:'Mooring',hours:1,hint:'Leave with '+power+' lift. Advances one watch.'},()=>{
    f.power=power;f.pos=i;pulse(c);c.move(air)
    c.log('A long arm thrusts you away from the pier.')
  })
}
const courses=[
  ['The brewer’s turn',[5,6,10],9,7,0],
  ['The long line',[0,3,11],8,12,1],
  ['The dragon’s teeth',[2,7,4,10],9,14,3],
]
const courseText=f=>{
  const x=f.course
  return 'Gates '+x.gates.map((j,n)=>(n<x.hit?'✓':'')+letters[j]).join(' → ')+' → land '+letters[x.home]+'. Legs '+x.moves+'/'+x.limit+' · fires '+x.fires+'/'+x.min
}
function finishCourse(c,i){
  const f=c.f,x=f.course
  if(x.hit!==x.gates.length||x.home!==i||x.moves>x.limit||x.fires<x.min){c.log('The judge folds her flag. '+courseText(f)+'.');return}
  if(!f.records)f.records={}
  const prior=f.records[x.race]
  const prize=prior?2:8+6*x.race
  c.give('coin',prize);c.xp('wild',2)
  if(!prior||prior>x.moves)f.records[x.race]=x.moves
  c.log('The little girl with the white flag jumps up and down in a storm of needles. '+prize+' coin. Best run '+f.records[x.race]+' legs.')
  if(!f.bellows&&Object.keys(f.records).length===3){c.mark('racer','Flew the dragon’s teeth in a living tree');f.bellows=true;c.log('The judges let you keep the starting horn. Ring it for two lift once per flight.')}
}
export function races(c,add){
  const f=c.f
  if(f.pos!==9||f.course||f.freight||f.visits.length<2)return
  courses.forEach(([name,gates,home,limit,min],race)=>{
    add('course'+race,name,{group:'J · Crown races',hours:0,hint:'Fly '+gates.map(j=>letters[j]).join(' → ')+', land '+letters[home]+' in '+limit+' legs. Catch '+min+' fires en route. Includes '+(min+1)+' flares. No harbours.'+(f.records?.[race]?' Best '+f.records[race]+'.':'')},()=>{
      f.course={race,matches:min+1,gates,home,limit,min,moves:0,hit:0,fires:0}
      c.log('The girl on the starter’s platform pulls the lanyard with her teeth. '+courseText(f)+'.')
    })
  })
}
