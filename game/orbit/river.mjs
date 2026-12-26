import {mouths} from './oceans.mjs'
import {voyages} from './rapids.mjs'
import {crewHint,helm,sail,boatScene} from './keel.mjs'
import {begin,fund,o,place,villages,opt} from './common.mjs'
import {pairOfSeas,fillUp} from './hold.mjs'
import {river} from './rapids.mjs'
import {boarding,manifest} from './guests.mjs'

const mistCrew=[begin,pairOfSeas,fillUp([2,3,7,11]),o('river mate2 mate7 mate11')]
const talk=i=>['orbit:reach'+i,...Array.from({length:river[i][2].length-1},(_,j)=>o('die'+(j%3)+' current'))]
const route=(leg,side)=>['orbit:leg'+leg,...[0,2,4].map(x=>talk(6*leg+x+side))]
const race=[begin,pairOfSeas,fillUp([2,3,10]),o('river mate1 mate3 mate10 leg0 reach0 die0 current die1 current')]

const families=['The singers','The ferrymen','The carpenters']
// The Green Linnet lands at three old wards. Which trade disembarks
// where is permanent, and a fresh civic right doubles their gift.
const grants=[
  [
    ['The rain takes lessons in plain speech. You hear it asking to come in.','orbitRain',2],
    ['A concert for a flock of sheep. The contralto is a little hoarse after the third encore.','cloth',2],
    ['There is a question in the pitch of the flame. The people on the terrace answer as one.','salt',3]
  ],[
    ['The ferrymen read a tide table drawn up by Ven. In the margin she has pencilled something about the moon.','fish',3],
    ['There are fifty boats in the treetops. The trick is to keep them facing into the wind.','rope',2],
    ['They bring the iron up in little boats. A boy dangles his feet over the edge to see them turn red.','iron',1]
  ],[
    ['The hulls in the boatyard have sprouted new leaves. The sound of saws over water.','wood',3],
    ['The council table stands on four perfectly matched walking legs. Each day at noon it takes a little trot around the orchard.','bread',4],
    ['A little wooden cradle for a baby made of fire. They have lined it with the stuff the sky is made of.','voidGlass',1]
  ]
]
const gift=(c,i,j)=>{
  const [,kind,n]=grants[i][j],amount=n*(c.f.citizens[j]==='right'?2:1)
  return {kind,amount,label:amount+' × '+c.item(kind).name}
}
function landing(c,add){
  const z=c.f.brine,j=z.coalition.length
  opt(c,add,'mooring','Go back to the cups',()=>{c.move('orbitMouth');c.log('The pilot is waiting with your boat.')},{group:'Back'})
  if(z.settled)return
  if(j<3)for(const [i,name] of families.entries())if(!z.coalition.includes(i))
    opt(c,add,'landFamily'+i,name+' → '+villages[j][2],()=>{
      z.coalition.push(i);c.log(grants[i][j][0])
    },{group:'Offer a berth',hint:'Daily '+gift(c,i,j).label+'.'})
  if(j)opt(c,add,'recallFamily','Call the last family back',()=>{
    z.coalition.pop();c.log('Down the ramp, up the ramp. The dogs are having a wonderful day.')
  })
  if(j===3)add('moor','Lower the permanent gangway',{hint:'Permanent. Collect supplies at each new address.'},()=>{
    z.settled=true;c.mark('berths','Resettled four hundred passengers of the Green Linnet')
    fund(c.f,6);c.xp('heart',4)
    c.log('Four hundred footsteps. When the last of them comes up into daylight the ship grows very small indeed. Ven keeps it on her windowsill. Every year on the anniversary of the sinking, she puts a candle inside.')
  })
}
function lobby(c,add){
  const z=c.f.brine
  if(z.routes.length===3)opt(c,add,'lin','Board the Green Linnet',()=>{
    c.move('orbitLinnet');c.log('The whistle blows, exactly the sound a kettle makes when it’s ready.')
  },{hint:z.settled?'Check the addresses.':'Give the survivors a place to live.'})
  for(const [i,n] of voyages.entries())if(i<=z.routes.length)opt(c,add,'leg'+i,'Launch · '+n,()=>{
    sail(c,i)
  },{group:'Upstream',disabled:z.crew.length<2?'Choose two or three crew.':'',hint:'Three reaches.'+(z.routes.includes(i)?' Crossed.':'')+(z.songs.includes(i)?' Pearl earned.':'')})
  for(const i of z.freed){
    const on=z.crew.includes(i)
    opt(c,add,'mate'+i,(on?'Leave ':'Board ')+mouths[i][0],()=>{
      if(on)z.crew=z.crew.filter(v=>v!==i)
      else{if(z.crew.length===3)z.crew.shift();z.crew.push(i)}
      c.log(z.remember.includes(i)?mouths[i][3]:mouths[i][2])
    },{group:i<6?'Near bank':'Far bank',hint:crewHint(c,i)})
  }
}
export default {
  places:{
    orbitMouth:place('Between two cups','A river climbing up the inside of the sea. The pilot has made a boat out of a tin spoon. She will steer if you can do the rowing.'),
    orbitLinnet:place('The Green Linnet','After so long in the dark everybody has come out on deck to see the sun. In one corner a small party is keeping count of the birds.')
  },
  items:{
    orbitKnocker:{name:'Speaking knocker',desc:'Knows the names of six people you cannot see. Fits a door of any size.',slot:'offhand',traits:{speech:3,spirit:2},tags:'brass metal instrument'}
  },
  tests:[
    {name:'Fey rides two currents',steps:[begin,pairOfSeas,fillUp([2,3,6]),o('river mate2 mate6 leg0 reach0 die0 current die1 current')],check:c=>c.f.brine.boat.miles===3&&c.f.brine.boat.block===9},
    {name:'Every answer',steps:[mistCrew,route(0,0),route(1,0),route(2,0),route(0,1),route(1,1),route(2,1),o('lin landFamily0 landFamily1 landFamily2 moor mooring bank deck out ward0 neighbours out saucer oar')],check:c=>c.done('orbit:conversations')&&c.has('orbitKnocker')&&c.has('voidPearl',3)&&c.f.brine.settled&&c.at==='orbitOar'},
    {name:'Hot stroke',steps:[race,o('reach2 turnDice die0 releaseDie die1 current die0 current die2 current reach4 die0 current die1 current die2 current')],check:c=>c.done('orbit:river0')&&!c.f.brine.friends.length}
  ],
  scene(c){
    const z=c.f.brine
    if(c.at==='orbitLinnet')return (z.settled?'Daily provisions.':'Assign each family a different berth. A personal right at a ward doubles the supplies.')+'\n\n'+villages.map((v,j)=>{
      const i=z.coalition[j]
      return v[2]+' · '+(i==null?'open':families[i]+' · '+gift(c,i,j).label)
    }).join('\n')
    if(c.at==='orbitMouth')return z.boat?boatScene(c):['Routes '+z.routes.length+'/3 · Friends '+z.friends.length+'/18 · Pearls '+z.songs.length+'/3.',
      'Crew · '+(z.crew.map(i=>mouths[i][0]).join(', ')||'empty')+'. Take two or three. A fourth replaces the first. The pilot fills any third seat.'+(boarding(c).length?'\n'+manifest(c,boarding(c)):''),
      'Each voice rolls one die per round. Spend it to row, shield, match a knock or use a current. Memories strengthen currents. A home for Ven and an escort from Oar each add two starting hull.'].join('\n\n')
  },
  actions(c,add){
    if(!c.f.landed)return
    const z=c.f.brine
    if(c.at==='orbitMouth'){
      if(z.boat)helm(c,add)
      else lobby(c,add)
      opt(c,add,'bank','Return to the ballast room',()=>{c.move('orbitHold');c.log('You step across the seam in the water.')},{group:'Back',hint:'Leave a voyage in progress.'})
    }
    if(c.at==='orbitLinnet')landing(c,add)
    if(c.at==='orbitWard'&&z.settled){
      const j=c.f.ward,i=z.coalition[j],g=gift(c,i,j)
      if(z.visits[j]!==c.day)add('neighbours','Visit the Linnet · '+families[i],{hint:g.label+' once a day.'},()=>{
        z.visits[j]=c.day;c.give(g.kind,g.amount);c.log(grants[i][j][0])
      })
    }
  }
}
