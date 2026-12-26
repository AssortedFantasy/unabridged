import {launch,pegLimit,slack} from './riding.mjs'
import {rivers,rowText} from './water.mjs'

export const places={
  monsoonSlip:{name:'The Door Market',links:['sun'],desc:'The desert beyond Ibis Gate ends in a white precipice. At its foot a thousand people are taking their doors off the hinges. From the close, dark mountains comes the smell of wet leaves.'},
  monsoonSpill:{name:'The day sea',links:[],desc:'You ride a door on the leading edge of the monsoon. A pink river dolphin called Pigeon has the other end of your line.'},
  monsoonSink:{name:'The Blue Sink',links:[],desc:'A disk of cold water in a field of salt. The footprints on the shore are as big as swimming pools. In one a woman scrubs a pillowcase up and down her bare leg.'}
}
export const items={
  monsoonTortoise:{name:'Marching tortoise',tags:'living animal shell',slot:'mount',traits:{haul:3,guard:2,rain:2},value:42,desc:'Has learned the way across the salt. Leans on you affectionately whenever it rains. Mind your feet.'},
  monsoonShoes:{name:'Crab catcher’s sandals',tags:'reed fiber garment',slot:'feet',traits:{speed:1,rain:2},value:9,desc:'The soles open out on mud like the feet of a marsh hen.'},
  monsoonBell:{name:'Neck bell of the high road',tags:'bell brass metal',slot:'charm',traits:{sail:2,sight:1},value:15,desc:'Warns a boatman of an adverse current by ringing in its sleep.'},
  monsoonScale:{name:'Green sickle scale',tags:'scale green dye shell',value:4,desc:'From a fish native to young fig roots. Grows fast enough to put a green edge on anything. Take to Finch’s Garden Wheel or the Door Market.'},
  monsoonHinge:{name:'The door maker’s hinge',tags:'tool brass metal',slot:'back',traits:{haul:2,speed:2,craft:1},value:28,desc:'You can slip through a gap in a wall with your arms folded full of parcels.'},
  monsoonPulley:{name:'Wheel of scales',tags:'tool green shell',slot:'tool',traits:{craft:2,haul:2},value:14,desc:'Finch has caught the natural curve of each scale in a wheel no bigger than a thumbnail. Take to the Door Market for a free line splice.'}
}
const boat=f=>'Live panniers · '+f.mussels+' borers, '+f.seeds+' figs. On the door · '+pegLimit(f)+' pegs, safe span '+slack(f)+'.'
export function shoreScene(c) {
  const f=c.f
  if(c.at==='monsoonSlip'&&!f.seen[0])return 'A river dolphin hangs in a wet sling under a trestle, beating her flukes against the market bell. Tima needs someone to ride with her to the Blue Sink. The way there is sand until the rain breaks.'
  return boat(f)+' '+f.bores.length+'/6 springs open · '+f.figs.length+'/6 forests rooted.'+
    (c.at==='monsoonSink'&&!f.pod?' Pigeon keeps darting under the white ledge and back to you. There are other voices down there.':'')+
    (f.helped[0]&&!f.talk?' Ber has her back to the water. Tima keeps looking at the belt of stones.':!f.helped[0]?' On every flood, a woman wearing a stone belt dives near the Toll on the White Run. See if you can bring her in.':'')
}
export function chart(f,r){
  return rivers[r].reaches.map((row,i)=>row.name+' · '+rowText(f,r,i)).join('\n\n')
}
export function crossing(c,add){
  const f=c.f
  if(c.at!=='reefWheel'||!f.figs.length||c.has('monsoonPulley'))return
  add('wheel','Fit green scales to Finch’s wheel',{cost:{monsoonScale:1},hint:'Make a tool for heavy work and a free line splice at the Door Market.'},()=>{
    c.give('monsoonPulley')
    c.log('The scale curls into a little spiral. Finch puts it on the end of a spindle and runs a wet string through it. “Now pull.” Very slowly the whole garden comes round, and Finch with it, waving his knife.')
  })
}
export function shore(c,add) {
  const f=c.f,slip=c.at==='monsoonSlip'
  if(!slip&&!f.herd&&(f.figs.length||f.bores.length))add('print','Step into a footprint with the washerwoman',{group:'Tracks',hint:'Let marching tortoises follow your crossings. No danger to riders.'},()=>{
    f.herd=true
    c.log('The washerwoman lifts the pillowcase off an island. The island has eyes.\n\n“I was keeping this one wet. The eggs can wait a hundred years in salt. But once there’s water under them, they’re coming out. We used to have good country here for the little ones. Spring water to drink. Green fish under the figs.”\n\nShe sets a baby tortoise on your door. It weighs as much as a pig. “This one will follow a yard behind you. Put your door in the right lane one reach ahead. Get one through on each river and their mothers will come.”')
  })
  if(f.herd&&!f.hatches.every(Boolean))add('mother','Check the tortoise trails',{group:'Tracks',hours:0,hint:'A hatchling follows the previous door lane. Get it to a spring and green fish on one crossing.'},()=>{
    c.log(rivers.map((v,i)=>v.name+' · '+(f.hatches[i]?'crossed':(f.bores.some(k=>k.startsWith(i+'-'))?'spring open':'need a spring')+', '+(f.figs.some(k=>k.startsWith(i+'-'))?'green fish present':'need a fig tree'))).join('\n\n')+'\n\nHatchlings join automatically on unfinished rivers. They need a spring and green fish, in either order, and a safe landing. A washout brings them safely back.')
  })
  if(slip){
    if(!f.intro)add('tima','Meet Tima and Pigeon',{hours:0},()=>{
      f.intro=true
      c.log('“Door’s yours. I’ve got plenty. Every house in this street has a front and a back.” Tima lowers the sling. A pink beak investigates your knees.\n\n“Pigeon here comes from under the salt. When she was little she could slip through a hole no bigger than my hand. This year she was too big to go home. I’ll follow on the second wave with the pots and pans. Can you get her to the deep water?”')
    })
    for(let r of f.trips[0]?[0,1]:[0]){
      add('ride'+r,'Ride '+rivers[r].name,{group:'First water',hint:r?'Eight reaches. Look for a crab catcher, a copper box and two salt lids.':'Free door, seven reaches. Aim your dolphin, then steer. Sweep finds between you.'},()=>launch(c,r))
    }
    if(f.trips[0])add('hike','Take the dry road to the Sink',{hours:3,group:'First water',hint:'Walk straight back to the pool.'},()=>{
      c.move('monsoonSink');c.log('You walk in the tracks left by the washerwomen with their high loads of clean linen.')
    })
    if(!f.shod)add('shoe','Shoe the door in iron',{cost:{iron:1},group:'Door maker',hint:'An extra peg on every crossing. The maker also fits replacement doors.'},()=>{
      f.shod=true;c.xp('craft',2);c.log('At the first stroke of the hammer every dolphin in the market puts its nose under water. Four pegs from now on.')
    })
    if(!f.splice){
      const gear=c.has('monsoonPulley'),cotton=c.state.bag.reefCotton,skilled=c.rank('craft')>=3
      const splice=()=>{
        f.splice=true;c.xp('craft',2);c.log('The splice runs out between your hands. Pull as hard as you like and there’s still a finger of give. You can now span three lanes without losing a peg.')
      }
      add('splice',gear?'Splice with the Wheel of scales':'Splice a longer line',{cost:gear?{}:skilled?{rope:1}:{rope:2},group:'Door maker',hint:'Span three at no loss. Craft 3 halves the rope. Finch can turn a green scale into a tool at his Garden Wheel.'},splice)
      if(cotton&&!gear)add('lint','Splice with boat cotton',{cost:{reefCotton:1},group:'Door maker',hint:'Span three at no loss.'},splice)
    }
    if(c.has('monsoonScale'))add('polish','Sell a scale to the door maker',{group:'Door maker',cost:{monsoonScale:1},hint:'5 coin. Keep one for Finch in the Jade Estuary.'},()=>{
      c.give('coin',5);c.log('He polishes a little green crescent into the door post. “For a house where somebody is coming back.”')
    })
  }else{
    if(f.pod)add('ride2','Ride the Standing Fall',{hint:'Climb the returning water to the Door Market. Nine reaches. Sweep the mare and a white egg.'},()=>launch(c,2))
    add('back','Take the laundry cart to the Door Market',{hours:2,group:'Overland',hint:'Come back any time on the dry road.'},()=>{
      c.move('monsoonSlip');c.log('The cart creaks to a stop at the market. Damp sheets flap against your face as you climb down.')
    })
  }
  if(f.seen[0]){
    for(let r of [0,1,2]){
      if(!f.seen[r]&&!(r===1&&f.trips[0]||r===2&&f.pod))continue
      add('chart'+r,'Scout '+rivers[r].name,{hours:0,group:'Flood charts',hint:'Plan a crossing. '+f.trips[r]+' landings.'+(f.clean[r]?' Clean run won.':' Lose no pegs for a prize.')},()=>c.log(chart(f,r)))
    }
  }
}
