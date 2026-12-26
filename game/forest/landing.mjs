import {port,river} from './river.mjs'

// A full-bore water lift is the quickest option. Other ways use a recording
// of the family or a mudded slide, so Skiff needn't make a second trip.
export function visits(c,add,i){
  const f=c.f, group='Pell and Iri'
  if(i===3&&!f.open){
    add('knock','Help Iri open the shaft',{group,disabled:f.croc===3?'':'Bring Skiff to Bell via Sago.',hint:'Sound the hatchling knock.'},()=>{
      f.open=true
      f.read=true
      c.mark('cap','Opened the shaft at Bell Orchard')
      c.give('forestMask')
      c.xp('wild',2)
      c.log('You tap the crust three times, very softly. A baby’s distress call. Skiff comes out of the water like a thrown knife and gently, gently, removes the top of the nest.\n\nA hatchling looks down at you, paddling its little feet. The others are still in the egg. There are scores. Above the eggs the water goes on and on. A school of fish crosses the sun.\n\n“There she is,” Iri says. “Seven years we were shut in here. We thought of her every nesting season.” She fits a diving mask around your ears. “You’ll want to go see what’s on the other side.”')
    })
  }
  if(f.open&&!f.family){
    if(i===3&&!f.letter)add('news','Ask why Iri stayed up here',{hours:0,group},()=>{
      f.letter=true
      c.log('“Stayed! Where were we to go? The Reversal dried the river. No water, no safe slide. We made this orchard with our own hands.” She sets a bowl of pudding down to cool, far from the rail. “I was going to go down when it came back. And then we had a boy. He’s nine weeks old.”\n\nShe puts a little strip of cloth in your hands. The ink prints of two feet. “Show my dad. Ask if he’d like to come up.”')
    })
    if(i===0&&f.letter&&!f.asked)add('prints','Show Pell the little footprints',{hours:0,group},()=>{
      f.asked=true
      c.log('Pell lays the strip of cloth against the sole of his own foot. His eyes water. “It’s a long way down from Bell.” He pulls out a canvas bag. “I’ll go in this if you’ll tie it up good and tight. My brother would haul me through the mill on the full river. Or … you think we could go up on the outside?”')
    })
    if(i===0&&f.asked){
      const lift=river(f).flow[3]===6
      const safe=f.choir||c.state.bag.wildsTrace
      const arrive=route=>{
        f.family=route
        c.move(port(3))
        c.mark('family','Brought three generations together above the estuary')
        c.xp('heart',3)
        c.log((route==='lift'?'Pell sings one long continuous note all the way up the mill race. The last handful of yards are silent. ':
          route==='slide'?'It takes five hours. He calls down to you every ten feet, “Still there?” ':
          'Inside a long green box with room for two, you play a hundred and ten games of knucklebones. ')+
          'He gets out on shaking legs. A dripping girl in red trousers hurtles into his arms.\n\nBy evening the baby has a name. Pell shows you the letters carved into his best fish knife. “Rill. Easier to holler up than down.” The family puts up a private hoist between Root and Bell and gives you a pull.')
      }
      add('lift','Run Pell up the full mill race',{group,disabled:lift?'':'Send all six streams through Sago to Bell.',hint:'Arrive at Bell by cable car. No surge.'},()=>arrive('lift'))
      add('outside','Take Pell up the outside',{group,hours:5,disabled:safe?'':'Call the slide crabs or bring a Keeper’s line from Hartwood.',hint:'Go hand over hand to Bell. No surge.'},()=>arrive('slide'))
      add('basket','Glaze the box car with snailglass',{group,hours:2,cost:{forestGlass:1},hint:'Pell rides up to Bell in a cabin of green light. No surge.'},()=>arrive('box'))
    }
  }
  if(i===0&&f.family)add('cab','Pull the family hoist to Bell',{group,hint:'Bypass the river. No surge.'},()=>{
    c.move(port(3));c.log('You rise through the rain in a chair that smells agreeably of soup.')
  })
  if(i===3&&f.family&&!f.supper)add('supper','Stay for the naming supper',{group,hours:2},()=>{
    f.supper=true
    c.give('forestComb')
    c.heal(18)
    c.log('Every guest has to eat a plum by the light of a single firefly. The room goes entirely dark except when somebody laughs. Pell gives you a baby’s comb, the first thing he bought for Iri, twenty-eight years ago. “Now the little nuisance is old enough to swallow you whole.”')
  })
}

export function banks(c,add,i){
  const f=c.f,group='Among the roots'
  if(!i){
    add('fish','Net a skipping fish',{group,hours:2,hint:'Bait for either arm of a fork.'},()=>{
      c.give('fish')
      c.log('You hold the net just clear of the water and wait for a heron to walk by. A terrified silver fish jumps straight in.')
    })
    if(c.has('forestPearl'))add('sell','Sell a canopy pearl to the ferryman',{cost:{forestPearl:1},group,hint:'12 coin. He keeps the grain of sand inside.'},()=>{
      c.give('coin',12)
      c.log('He sets the pearl on the end of his staff and holds it up to the light. “We used to measure the height of the flood by these.”')
    })
  }
  if(i===1){
    if(!c.has('rope'))add('plait','Twist a rope from palm waste',{group,hours:c.rank('craft')>=2?1:2,hint:'A safe ascent even on a dry slide.'},()=>{
      c.give('rope')
      c.log('Six bright lengths of fibre twist together under your palm. A miller trims the ends with a flick of the grater.')
    })
    if(c.has('forestGlass'))add('shape','Grind a snailglass edge',{cost:{forestGlass:1},group,hint:'A hooked tool for cutting lines and uprooting things under water.'},()=>{
      c.give('forestHook')
      c.log('The millers roll back the grater to expose a long, pale grindstone. Its middle has worn away to the shape of a waist.')
    })
  }
  if(i===2)add('sleep','Take a hammock beside the bat tents',{hours:2,group,hint:'Recover 6 health and gather an air seed.'},()=>{
    c.heal(6)
    c.give('forestSeed')
    c.log('You wake just as the boy in the next hammock pulls up a basket on a string. There is an air seed inside for you. “Don’t bite it. You’ll burp all night.”')
  })
  if(i===4){
    if(!f.ink)add('ink','Slip behind the long-toed frogs',{group,disabled:f.shells[i]&&!c.trait('stealth')?'Clear Ink’s snails or wear Stealth.':'',hint:'A quiet approach to the glint.'},()=>{
      f.ink=true
      c.xp('guile',2)
      c.give('forestLung')
      c.log('A shine of hammered copper. A pump is driving air up a long pipe through the tree. On its side an old diver has hung a collapsible lung. The mouthpiece has two sets of tooth marks. You add a third.')
    })
    else add('air','Catch a bubble from the pump',{group},()=>{
      c.give('forestSeed'); c.log('You put a skin of dried slime over the spigot. One chuff gives you a fine fat air seed.')
    })
  }
  if(i===5&&!f.fan){
    for(const [name,item] of [['your own cloth','cloth'],['a necklace of snailglass','forestGlass'],['a canopy pearl','forestPearl']]){
      add('fan'+item,f.lele?'Leave '+name+' for a pair of fins':'Offer '+name+' to the glider',{group,cost:{[item]:1},hint:item==='forestPearl'?'Keep a spare pair of fins, too.':f.lele?'Leave payment in the pocket.':'She needs a new suit of wings.'},()=>{
        f.fan=true
        c.give('forestFins',item==='forestPearl'?2:1)
        c.log(f.lele?'You leave payment in a pocket and fit the yellow skin to your boots.':'“This’ll buy me a new coat,” the old woman says. She slices the last two sound panels away from the yellow skin. “These’ll take you right past the sawfish. My name’s Lele. Tell them I’m still coming.”')
      })
    }
  }
}
