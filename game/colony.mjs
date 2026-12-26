// Sixpence off orchard. Crossovers via plot:first, colony:mint, :sisters,
// :city / :home (Ivet), :step / :shade (buck), :flight / :sting (wasp),
// :freight, :clear, :herd, :sail. :swarm rules out :sisters and further
// castes in exchange for double shifts. colonySkin is the discarded casing.
// Program semantics in colony/trails. The public directory is in common.
import {locations,start,small,stores,buy,need,blossom} from './colony/common.mjs'
import {open,lab,labScene,march,hatchTime} from './colony/trails.mjs'
import {encounters,challengeScene} from './colony/foes.mjs'
import {giants,giantScene} from './colony/giants.mjs'
import {acre,acreScene} from './colony/acre.mjs'
import {office,trade} from './colony/nest.mjs'
import tests from './colony/replays.mjs'
import {approach,underfoot,ground,baker} from './colony/senses.mjs'

function roads(c,add){
  const f=c.f, group='Travel'
  if(c.at==='orchard'){
    add('small',f.visited?'Return to Sixpence':'Try on the tiny shoe',{group:'The lost shoe',hint:'Shrink to the size of an ant. Return through the coin whenever you wish.'},()=>{
      if(!f.visited){
        c.mark('small','Went through a hole in sixpence')
        c.log(underfoot(c)+'\n\nTurn left. Turn left. Turn left.\n\nYou have been obeying the smell of a line in the soil. Each ant you meet runs her mouth against yours and adds something. Turn left. The last turn takes you under the coin.')
        if(c.done('flora:nectar')){
          c.f.bin.dew+=6
          c.log('There is already a trace of the honey grounds on your skin. Before you reach the first chamber they have taken six measures of it.')
        }
      }else c.log('The grass grows tall around you. On the other side of a pebble the traffic begins.')
      f.visited=true; f.menu='home';c.move('colonyNest')
    })
  }
  if(c.at==='colonyNest'){
    add('grow','Return to the Yearwood',{group},()=>{
      f.menu='home';c.move('orchard');c.log('You put your head through the hole in sixpence. The coin slides down one hair and falls into the grass.')
    })
    if(f.buildings.lamp||f.beasts.mason==='friend'||f.bells)add('below','Descend to the mint',{group},()=>{
      c.move('colonyDeep');c.log('Down through the roots to where the soil hums.')
    })
  }else if(small.includes(c.at)){
    add('thread','Follow the home scent',{group,hint:'Return directly to Sixpence. Leaving a duel or race forfeits that attempt.'},()=>{
      c.move('colonyNest'); f.menu='home';c.log('There is a little of your own smell in the line of scent that leads you home.')
    })
  }
}

export default {
  id:'colony',title:'Sixpence',needs:['plot','path'],
  guide:{at:'orchard',text:'Step into the little shoe to run an ant city, race across a hoofprint and speak to the sleeping buck.'},
  places:{...locations,colonyNest:{...locations.colonyNest,desc:ground}},
  items:{
    colonySkin:{name:'Empty queen',tags:'armor shell insect',slot:'body',traits:{guard:3,haul:3,spirit:2},value:32,desc:'Translucent between the plates. Much of the weight lies behind the hips.'},
    colonySting:{name:'Sun tax needle',tags:'tool gold',slot:'tool',traits:{craft:2,focus:2},value:22,desc:'A gold point for the finest work. Turn grit into a gem at the mint.'},
    colonyCrook:{name:'Rosewood crook',tags:'tool wood',slot:'hand',traits:{wild:1,heart:2},value:14,desc:'Sign of the dairy. Dew columns haul one more drop.'},
    colonyDrop:{name:'Bottled rose dew',tags:'medicine flower extract',value:6,desc:'Drink anywhere for 12 health.'},
    colonyKeel:{name:'Rain Sea trophy',tags:'token',slot:'charm',traits:{sail:3,luck:1},value:16,desc:'Proof of three victories. Exchange racing stories for fish at Orr Ferry.'},
    colonyHalf:{name:'The Larks’ halfpenny',tags:'token',slot:'charm',traits:{spirit:2,speech:2},value:12,desc:'A family keepsake. A letter from the tear opens a post at Mallow End.'},
    colonyPollen:{name:'Mason pollen',tags:'pollen flower',value:4,desc:'A tightly wrapped packet to take to Mallow End.'},
    colonyBox:{name:'Lens case',tags:'bag',slot:'back',traits:{sight:2,focus:2},value:12,desc:'In a very good light you can read the tiny signatures of the workers on the buckle.'},
    colonyChain:{name:'Carrier’s chain',tags:'token',slot:'charm',traits:{haul:3,speed:2},value:20,desc:'The insignia of a freight master. Send a shuttle from the Sixpence freight office.'}
  },
  init:()=>({...start(),grip:5}),
  scene(c){
    const f=c.f
    if(c.at==='orchard'&&!f.visited)return approach(c)
    if(!small.includes(c.at))return
    const note=challengeScene(f)||acreScene(c)||giantScene(c)||(c.at==='colonyNest'?labScene(c):'')
    const crew=f.plan&&f.plan.label+' · '+f.plan.left+' watches · '+f.plan.desc
    return [stores(f),crew,note].filter(Boolean).join('\n\n')
  },
  journal(c){
    const f=c.f
    if(!f.visited||f.gifted||f.queenChoice==='swarm')return
    if(!small.includes(c.at)&&!f.brood)return
    return 'Sixpence in the Yearwood · '+(f.brood?'Hatching in '+hatchTime(c)+'. ':'')+
      (f.parcels.length===3?'Send the sisters’ letter from the island in the tear.':f.queenChoice?'Cross the buck’s eyelid in the warm forest.':f.memory?'Bring the date to the queen.':f.minted?'Print the date under the city.':
        f.origin?'Collect impressions of the mint mark · '+f.stamp.length+'/4. Ask the queen for leads.':'Ring the bell to run the trails. Only marching and freight advance the colony.')
  },
  after(c,a,old){
    if(!small.includes(old.at))return
    if(old.at!==c.at){c.f.hunt=null;c.f.race=null;c.f.menu='home'}
    blossom(c)
  },
  actions(c,add){
    const f=c.f
    roads(c,add)
    if(c.has('colonyDrop')&&c.hp<c.maxHp)add('drink','Drink rose dew (+12 health)',{group:'Essentials',hours:0,cost:{colonyDrop:1}},()=>{
      c.heal(12);c.log('A little cold spring opens behind your teeth.')
    })
    if(c.at==='quay'&&c.has('colonyKeel'))add('story','Tell the ferryman about the Rain Sea',{hours:2,hint:'Earn a fish.'},()=>{
      c.give('fish');c.log('The ferryman has his doubts about the water striders. He gives you a fish anyway.')
    })
    if(c.at==='plotYard'&&f.gifted&&c.done('plot:first'))add('post','Collect the miniature post',{cost:{plotHoney:1},hint:'Trade honey for a gem and two ink.'},()=>{
      c.give('gem');c.give('ink',2);c.log('Maud has set aside a whole envelope for the little folk. Your name is picked out on it in garnets.')
    })
    if(!small.includes(c.at))return
    if(c.at==='colonyNest'){
      if(f.menu==='home'){
        march(c,add);open(c,add)
        add('trade','Bring in goods or make armour',{hours:0,group:'Sixpence'},()=>{f.menu='trade';c.log('A long line of carriers waits at the aperture.')})
      }else{
        add('back','Return to the coin gate',{group:'Sixpence',hours:0},()=>{
          f.menu='home';c.log(f.queenChoice==='swarm'?'In the hollow overhead the wind lifts one loose flap of skin.':baker(f)?'The smell of the ovens follows you all the way to the gate.':f.origin?'You can tell when the queen walks overhead. Six bare feet, one with a limp.':'In the hollow overhead you can hear the tapping of the queen’s one shoe.')
        })
        if(f.menu==='trade')trade(c,add)
        else {lab(c,add);office(c,add)}
      }
      return
    }
    if(c.at==='colonyDeep'&&c.has('colonySting'))buy(c,add)('cut','Cut a stone with the sun needle',{grit:6},{hours:3,hint:'Make one gem.'},()=>{
      c.give('gem'); c.log('The seventh facet catches the light and sends it all round the cellar.')
    })
    encounters(c,add)
    if(f.hunt)return
    acre(c,add)
    giants(c,add)
  },
  tests
}
