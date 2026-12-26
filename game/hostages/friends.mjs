const wing='The hanging rooms'
const ground='The common ledge'
export function friends(c,add){
  const f=c.f
  if(!f.chatE)add('draw','Hold a measuring tape for Eren',{group:wing,hint:'Meet the heir to Kestel. Eren +1.'},()=>{
    f.chatE=true;f.E++
    c.log('Eren has chalked a line round the mountain at the height of the water in each of the last twelve years. Twelve lines would fit under your thumb. Between the last and today’s melt there is room for two men on horseback.\n\n“I think it’s running a fever. My mother did too, before she died. Here in Latch you can say things like that. At home they’d want to know whose side I thought the mountain was on.”')
  })
  else if(!f.lace&&!f.vowE)add('promiseE','Promise Eren her mother’s voice',{group:wing,hint:'Eren +1 now. On the staircase, take the cylinder instead of the royal spindle or lose 2 trust.'},()=>{
    f.E++;f.vowE=true;c.log('“What do I want to hear? Oh, my name. I know how to say it in five languages. I want to hear how she said it.”')
  })
  if(!f.chatB)add('forge','Help Bay move his bed',{group:wing,hint:'Meet the prince of Latch. Bay +1.'},()=>{
    f.chatB=true;f.B++;c.log('He has been taking down the bed he slept in as a boy, sawing away the little row of ducks. One has to duck oneself to get into Sol’s room over the forge.\n\n“We’ve looked up the law. It says a hostage must sleep under guard. Sol’s in the horse guard, isn’t he?”')
  })
  else if(!f.horse&&!f.vowB)add('promiseB','Promise Bay the wedding pass',{group:wing,hint:'Bay +1 now. On the ride, take the ring instead of the lance or lose 2 trust.'},()=>{
    f.B++;f.vowB=true;c.log('Bay goes red in the face. “I hadn’t got as far as asking him.” He shouts down a hole in the floor. A hammer comes back up through it. “That’s a yes.”')
  })
  if(!f.brace)add('bridle','Make a double bridle',{group:ground,hours:c.rank('craft')>=3?1:3,cost:{rope:1},hint:'Move both pilots together by one, once per flight.'},()=>{
    f.brace=true;c.xp('craft',1);c.log('The first time you twitch the new rein they both take a step forward on dry land.')
  })
  if(!f.fair)return
  if(!f.party){
    add('supper','Throw a party under the ice',{group:ground,cost:{bread:1},hint:'Friendship +1. Forgo the court receptions.'},()=>{
      f.party='ice';f.ties++
      c.log('The floor of the glacier shines like a ballroom ceiling. They have been meeting here since the very first exchange. They show you their two kingdoms, picked out in little stones. Only one town has a wall round it. “That’s the privy,” says Eren.')
    })
    add('reception','Present the pilots separately at court',{group:ground,hint:'Both courts +1. Forgo the party.'},()=>{
      f.party='court';f.L++;f.K++
      c.log('You walk down the same corridor twice. They change the carpet as you go. The herald on duty has his speech written on the inside of each cuff.')
    })
  }
  if(f.chatE&&f.lace&&!f.visitE&&!f.askE)add('askE','Ask Eren about the fever',{group:wing,hours:0,hint:'Open a field trip to the Windward Steps.'},()=>{
    f.askE=true;c.log('She hands you two little canvas buckets. “The thaw runs downhill into the Windward Steps. I need to know what it does in the sunshine.”')
  })
  if(f.chatB&&f.horse&&!f.visitB&&!f.askB)add('askB','Offer to carry a letter for Bay',{group:wing,hours:0,hint:'Open a visit to the Last Court.'},()=>{
    f.askB=true;c.log('“An ambassador of Latch has a seat at the Last Court. I want to know who inherits me when my mother goes. She’s a hundred and twelve. I won’t last that long.”')
  })
  if(f.visitE&&!f.debriefE)add('returnE','Show Eren the living sample',{group:wing,hint:'Eren +1. Learn how to shift weight on the mountain.'},()=>{
    f.debriefE=true;f.E++
    c.log('She warms the shaft of a white feather between her palms. It straightens and tips your bottle over. “They’ll all do that. All at once. If we can tip a house over onto the next feather just before it goes, we can move a whole street.”')
  })
  if(f.visitB&&!f.debriefB)add('returnB','Tell Bay what a ward inherits',{group:wing,hint:'Bay +1. '+(f.visitB==='charter'?'The charter checks the lancers.':'Kestel +1.')},()=>{
    f.debriefB=true;f.B++;if(f.visitB!=='charter')f.K++
    c.log(f.visitB==='charter'?'Bay takes a hammer from Sol’s bench and nails the charter to the door of the barracks. He keeps his cap on, as befits a senior officer.':'“Then I get the horses.” Bay looks cheerful for the first time in days. “That’s more family than most fellows get.”')
  })
  if(f.lace&&f.horse&&!f.compact){
    add('knives','Give the pilots your knife to share',{group:ground,hint:'Friendship +1. Lose a knife. Lets close friends tear up both warrants.',cost:{knife:1}},()=>{
      f.compact='knife';f.ties++;c.log('They cut a lock each from the other’s head, tie them together and burn them in the little silver dish for the incense of war. “I will get you out,” each tells the other.')
    })
    add('oath','Bind both pilots to their countries',{group:ground,hint:'Both courts +1. Friendship −1. No shared knife.'},()=>{
      f.compact='oath';f.ties--;f.K++;f.L++;c.log('They kiss the hilt and repeat the words their governors taught them. At supper they talk a very long time about the weather.')
    })
  }
}
export function errands(c,add){
  const f=c.f
  if(c.at==='high'&&f.askE&&!f.visitE)add('sample','Test Eren’s meltwater',{hours:c.trait('warmth')||c.rank('wild')>=3?1:3,hint:'Bring a sample back to the Two Pins.'},()=>{
    f.visitE=true;c.xp('wild',1)
    c.log('You put one pail in the snow, one in the sun. After a while the one in the sun begins to preen itself. A wing comes out, looks about for its bird and dives back in. You get a feather into the bottle.')
  })
  if(c.at==='court'&&f.askB&&!f.visitB){
    add('horses','Accept the ambassador’s horse rolls',{hint:'Back the marshal. Bring the rolls back to Bay.'},()=>{
      f.visitB='horses';c.log('The entire remount service of Kestel goes with the hostage, on the grounds that you cannot put a person of rank in irons and expect them to walk.')
    })
    add('charter','Look up the chain of command for Bay',{hours:c.rank('lore')>=3||c.done('atlas:finish')?1:6,hint:'Counter the marshal. Bring the charter back to Bay.'},()=>{
      f.visitB='charter';c.xp('lore',2);c.log('The horse guard is bound to obey the hostage they guard in all matters save his own escape. Three generations of marshals have neglected to explain this to the men.')
    })
  }
}
