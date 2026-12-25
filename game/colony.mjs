// Sixpence off orchard. Crossovers via plot:first, colony:mint, :sisters,
// :city / :home (Ivet), :step / :shade (buck), :flight / :sting (wasp),
// :freight, :clear, :herd, :sail. Colony changes are local to the acre.
// Program semantics in colony/trails. The public directory is in common.
import {locations,start,small,stores,buy,need,blossom} from './colony/common.mjs'
import {open,lab,labScene,march} from './colony/trails.mjs'
import {encounters,challengeScene} from './colony/foes.mjs'
import {giants,giantScene} from './colony/giants.mjs'
import {acre,acreScene} from './colony/acre.mjs'
import {office,trade} from './colony/nest.mjs'
import tests from './colony/replays.mjs'

function roads(c,add){
  const f=c.f, group='Travel'
  if(c.at==='orchard'){
    add('small',f.visited?'Return to Sixpence':'Try on the tiny shoe',{group:'The lost shoe',hint:'Shrink to the size of an ant. Return through the coin whenever you wish.'},()=>{
      if(!f.visited){
        c.mark('small','Went through a hole in sixpence')
        c.log('The shoe ought to fit a doll. Then it ought to fit a small child. Then you are standing in it, wondering what happened to the other one.\n\nAn ant with a leather dispatch case is waiting by your toe. “Her majesty sends her apologies. She forgets about feet. We have plenty of vacancies if you’re looking for work.”\n\nThe coin in the grass is a great round roof now. Your guide leads you down into the city beneath it.')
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
  id:'colony',title:'Sixpence',needs:['plot'],
  guide:{at:'orchard',text:'Step into the little shoe to run an ant city, race across a hoofprint and speak to the sleeping buck.'},
  places:locations,
  items:{
    colonySting:{name:'Sun tax needle',desc:'A gold point for the finest work. Turn grit into a gem at the mint.'},
    colonyCrook:{name:'Rosewood crook',desc:'Sign of the dairy. Dew columns haul one more drop.'},
    colonyDrop:{name:'Bottled rose dew',desc:'Drink anywhere for 12 health.'},
    colonyKeel:{name:'Rain Sea trophy',desc:'Proof of three victories. Exchange racing stories for fish at Orr Ferry.'},
    colonyHalf:{name:'The Larks’ halfpenny',desc:'A family keepsake. A letter from the tear opens a post at Mallow End.'},
    colonyChain:{name:'Carrier’s chain',desc:'The insignia of a freight master. Send a shuttle from the Sixpence freight office.'}
  },
  init:()=>({...start(),grip:5}),
  scene(c){
    const f=c.f
    if(c.at==='orchard'&&!f.visited)return 'A little left shoe by a silver coin. An ant keeps polishing it with a rag.'
    if(!small.includes(c.at))return
    const note=challengeScene(f)||acreScene(c)||giantScene(c)||(c.at==='colonyNest'?labScene(f):'')
    return [stores(f),note].filter(Boolean).join('\n\n')
  },
  journal(c){
    const f=c.f
    if(!f.visited||f.gifted)return
    if(!small.includes(c.at)&&!f.brood)return
    return 'Sixpence in the Yearwood · '+(f.brood?'Hatching in '+f.brood.left+' watches. ':'')+
      (f.queenChoice?'Cross the buck’s eyelid in the warm forest.':f.memory?'Bring the date to the queen.':f.minted?'Print the date under the city.':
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
          f.menu='home';c.log('In the hollow overhead you can hear the tapping of the queen’s one shoe.')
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
