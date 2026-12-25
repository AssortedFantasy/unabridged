import {place} from './flight.mjs'
import {start,v} from './routes.mjs'

// In the Lilt language, the receiver is named before the giver. Speaker
// and hearer change with the direction of the call, even in quotations.
const nouns={
  sh:'the one listening', va:'the one speaking', im:'a new person', ur:'the sea or a world', ek:'the dark'
}
const verbs={io:'calls',am:'shelters',ut:'drives away',el:'becomes'}
const gloss={...nouns,...verbs}
function say([object,subject,verb]){
  return nouns[subject]+' '+verbs[verb]+' '+nouns[object]
}
const samples=[
  ['shell','Offer your ear to a shell',['sh','va','io'],'You put it down on the shingle. It gives the same cry and comes after you on its two scuttling lips. You put it to your ear. At once it is quiet.','The last sound is the act of calling. The listener comes first, then the caller. In this case the caller is also the speaker.'],
  ['storm','Watch the sea in a squall',['im','ur','am'],'A new bud blows out of a nest of yellow filaments. Immediately a great curl of sea goes up over its head. A swimmer narrates from the safety of the reef.','The swimmer draws the bud, the sea and the curve of a roof. Patient first. The one doing it in the middle.'],
  ['lamp','Turn a lamp on the nursery',['ek','sh','ut'],'At the cry of the children you swing the lamp out over the dark water. The shadow of the reef races away. They applaud by turning all their lights off and on again.','They are describing you, their listener, driving away the dark.'],
  ['moult','Follow a piece of drifting net',['ur','im','el'],'A bud, quite transparent, swims out of the mesh. A little way offshore its body begins to run. Where it was is only sea, carrying a little wave towards you like a smile.','First the end state, then the thing that changes, then the change itself. Here a child becomes the sea.']
]
function known(f,word){
  return f.calls.some(i=>samples[i][2].includes(word))
}
function show(f,w) {return w+(known(f,w)?' ('+gloss[w]+')':'')}
const complete=f=>f.calls.length===samples.length
const petitions=[
  ['im va am','Stand surety for the child','Take Pip aboard. Teach someone at home to hear a world.'],
  ['im ur am','Give Pip to the sea','Pip joins the common mind of Lilt. Consult the tide for other worlds’ memories.'],
  ['ur im el','Propose an independent world','Find a shell for Pip on Cinder.'],
  ['im ur ut','Banish Pip from Lilt','Sell the patent for a free voice. The diver takes Pip away.']
]
function response(c,words) {
  const f=c.f, phrase=words.join(' ')
  c.log('You signal '+phrase+'. '+(words.every(w=>known(f,w))?'In the swimmer’s language, “'+say(words)+'.”':''))
  const bad=msg=>{
    f.hiss=Math.min(3,f.hiss+1)
    c.log(msg+' The water level rises one step.')
  }
  if(!f.contact) {
    if(phrase==='sh va io'){
      f.contact=true; c.xp('heart',3)
      c.mark('contact','Held a conversation with the ocean of Lilt')
      c.log('The sea stands up. From the skirt of the nearest wave come two extremely long arms. You take one each. A third reaches out to steady you.\n\nA face comes into focus out of a thousand silver fish, all edging this way and that to get the nose right. “My name is All the Rain on Earth,” says the face, in your own voice. “What did you do to our child?” A bead of yellow light rolls off your cuff into a tide pool.')
    }else if(phrase==='va sh io')bad('Yes, the sea is calling you. It knows that. It is waiting for you to call it back.')
    else if(phrase==='va va io')bad('You answer yourself several times in an increasingly lonely voice.')
    else if(phrase==='sh va ut')bad('A whole acre of sea obediently withdraws. In the gap you catch a glimpse of a little pair of wet boots, still laced.')
    else bad('No reply. A shell on the beach scuttles over to demonstrate the proper way of calling a listener.')
    return
  }
  if(!f.heard) {
    if(phrase==='im sh am'){
      f.heard=true; c.xp('lore',2)
      c.log('You ask the sea to shelter its child. The water folds right over your head, leaving you in a dome of air with a bead of light and an old brass diving suit. A court is forming in the hollow of the wave. You may enter from the reef.')
    } else if(phrase==='im va am')bad('“I asked for my child. You are offering to keep it. Let me at least shelter it while we talk.”')
    else bad('The sea draws the sign of a roof, the tiny bud on your sleeve, then itself. “Ask me. Say that I may shelter the child.”')
    return
  }
  if(f.lilt){
    if(phrase==='sh va io')c.log('“I remember you.” The sea stands up all round the horizon. For a single impossible instant there is no sky.')
    else if(phrase==='ur va el') {
      f.dream=true; c.heal(6)
      c.log('You give the sea the use of your body. For an hour you have no edges, and no difficulty at all following the thoughts of a thousand fish. Long afterwards, in dreams, you still know which way the ice is moving.')
    }
    else if(phrase==='ek va ut') {
      f.hiss=0
      c.log('The sea lights up from below. Through the clear water you can see the skeleton of an enormous cottage, chimney pot and all.')
    }
    else c.log('A little wave rolls your sentence round its mouth before sending it back. Already the grammar is changing.')
    return
  }
  const verdict=petitions.findIndex(([p])=>p===phrase)
  if(verdict===-1){
    if(phrase==='im va io') {
      f.private=true
      c.log('Pip rolls up your sleeve, very hot. In your ear a sound like a kettle coming to the boil. “I’d like to be big. Is there a way of being big without being everybody?”')
    } else if(phrase==='ur va el'){
      f.dream=true; c.log('The court admits you for an instant into its thoughts. A whole moonlit ocean of voices. Beneath the shouting you hear a very small voice asking, “Will I still know which one is me?”')
    } else bad('The judge rocks from side to side. “Who will stand surety? Shall we exile the child? What kind of world do you propose?”')
    return
  }
  if(!f.trial || c.at!=='voidCourt')return c.log('“That is a matter for the court. Come into the hollow and hear the diver first.”')
  if(verdict===2&&!c.has('voidGlass'))return c.log('The judge taps a diagram of a pressure vessel. “Bring us glass from Cinder. Otherwise she will burst before she makes orbit.”')
  f.lilt=['carry','merge','solo','sell'][verdict]
  if(verdict===0)c.give('voidPip')
  if(verdict===1)c.give('voidEar')
  if(verdict===2){c.take('voidGlass');c.give('gem')}
  if(verdict===3)c.give('coin',25)
  c.mark('lilt','Argued the rights of a single drop of rain'); c.xp('guile',2)
  c.log([
    'You curl your hand into a little bowl. The light runs straight up your arm and into the hollow of your collarbone. You can feel her looking out. “Is there someone at your inn who sings?”',
    'The surface dimples. A yellow spiral turns and turns in the water until it is too faint to see. “I remember being small,” says the court. “How queer. I thought I’d be scared.” It leaves you an ear in the shape of a shell.',
    'The pressure glass swells until it holds the reflection of the sky. Pip gets in and shuts the lid. High above Lilt you can see a new and very little moon, flashing the signs for THANK YOU so fast she looks like a star. A tiny diamond falls into the palm of your hand.',
    'The diver weighs out the money. The last you see of Pip is her astonished face in the window of his helmet as he trudges down the beach. The water fills his tracks almost at once.'
  ][verdict])
}
const dialogue=(c,add)=>{
  const f=c.f, trial=c.at==='voidCourt'
  if(f.hiss>=3) {
    add('drain','Wait for the swell to subside',{hours:3},()=>{
      f.hiss=0; c.log('For a long while the sea sulks. At last it pokes you in the knee with a little cold wave.')
    })
    return
  }
  if(!f.heard || trial || f.lilt){
    const n=f.words.length
    const group=['Receiver or result','Doer','Action'][n]
    for(const word of Object.keys(n===2?verbs:nouns))add('word'+word,show(f,word),{group,hours:n===2?1:0,hint:n===2?'Send the call. Court judgments are final.':''},()=>{
      f.words.push(word)
      if(f.words.length===3){
        const words=f.words
        f.words=[]
        response(c,words)
      } else c.log('A yellow filament lights up under your thumb. '+f.words.join(' ')+' …')
    })
    if(n)add('unsay','Clear the filaments',{hours:0,group},()=>{f.words=[];c.log('The light runs back into the pool.')})
  }
}
const hello='shell storm lamp moult wordsh wordva wordio wordim wordsh wordam hearing diver'
const ask='wordim wordva wordio wordur wordva wordel'
export default {
  init:()=>({words:[],calls:[],hiss:0}),
  places:{
    voidChoir:place('Lilt • The swimming alphabet','A sea the colour of a jay’s wing. Yellow threads run from wave to wave, every one trembling with its own distinct pitch. Onshore the web thins to five strands tied round a bleached finger bone. The tide is coming in to the rhythm of your heart.'),
    voidCourt:place('The hollow of the wave','Above you a whole ocean hangs from its surface. A shoal of little fish, dressed in black with white bibs, hold a brass diving suit upright in the dock. Beside it a single drop of water is trying to keep very still.')
  },
  items:{
    voidChoirBell:{name:'Bell of the absent',desc:'A diver’s air bell containing several dozen voices. Try it at the Cloth Market.',tags:'brass metal',slot:'hand',traits:{speech:2,heart:1}},
    voidPip:{name:'Pip, a drop of rain',desc:'A young ocean in the hollow of your collarbone. Wants to hear someone sing at the Fox and Firkin.'},
    voidEar:{name:'Ear of Lilt',desc:'At the edge of a body of water you can hear what it remembers. Try Orr Ferry.'}
  },
  scene(c){
    const f=c.f
    if(c.at==='voidShip'&&f.lilt==='solo'&&f.orbit==='Lilt')return 'Pip rises in the east, hurriedly arranging her clouds to look like a face.'
    if(c.at!=='voidChoir'&&c.at!=='voidCourt')return
    let prompt=!f.contact?'A call from the sea · sh va io. Call the sea back. Watch and listen to learn the words.':
      !f.heard?'The sea asks for permission to shelter the child. Tell your listener to shelter it.':
      !f.lilt?(c.at==='voidChoir'?'A hearing is in progress.':!f.trial?'Hear the diver.':'The judge waits for a binding decision. You can also call the child first.\n\n'+petitions.map(([p,t,h])=>t+' · '+(complete(f)?p:p.split(' ').map(w=>known(f,w)?w:'?').join(' '))+'. '+h).join('\n')):
      'The court is adjourned. Try telling the sea that you become a world.'
    return prompt+'\n\nSignal · '+[...f.words,...Array(3-f.words.length).fill('—')].join(' ')+' · Swell '+f.hiss+'/3.'
  },
  actions(c,add){
    const f=c.f
    if(c.at==='voidChoir'){
      if((c.rank('heart')+c.trait('speech')>=3||c.done('tide:recall'))&&!f.heard){
        const phrase=f.contact?['im','sh','am']:['sh','va','io']
        add('reflect','Borrow a stranger’s eyes',{group:'Field notes',hint:'Read the intended reply and answer in kind. Needs Heart + Speech 3 or experience with the signal buoys.'},()=>{
          c.log('For a moment your place is in the water. You look up at the ungainly figure on the shore, pushing air back and forth through a tube in its face, and long to help it say the one easy thing.')
          f.words=[];f.hiss=0;response(c,phrase)
        })
      }
      for(const [i,[id,label,words,msg,g]] of samples.entries())add(id,label,{group:'Field notes',hours:f.calls.includes(i)?0:1,hint:f.calls.includes(i)?words.join(' '):''},()=>{
        if(!f.calls.includes(i)){f.calls.push(i); c.xp('lore')}
        c.log(words.join(' ')+'\n\n'+msg+'\n\n'+g)
      })
      if(f.heard&&!f.lilt)add('hearing','Enter the hollow',{},()=>{
        c.move('voidCourt'); c.log('The water closes behind you with a noise like two hands clapping.')
      })
      if(f.lilt==='merge')add('tide','Consult the collective memory',{hours:2},()=>{
        c.log(c.pick([
          'Once I lay at the bottom of a well on Cinder. Each morning the children sent down a tin cup. They lowered it very slowly so that I could change my mind.',
          'Once I lay on a leaf of Quince and looked into a thousand eyes. None looked back. The eyes of Quince look inwards. All that green is a thought it’s having.',
          'Once I lay in the crook of your knight’s elbow. We were late. The little brass key was still hot from the casting, and the roads were already starting to move.'
        ]))
      })
      dialogue(c,add)
    }
    if(c.at==='voidCourt'){
      if(f.trial&&!f.voices&&!f.lilt)add('voices','Ask the suit who is inside',{hint:'Find witnesses to the sale of other voices.',disabled:f.dream||c.rank('lore')>=3||c.trait('sight')>=2?'':'Lore 3, Sight 2 or become the sea'},()=>{
        f.voices=true;c.give('voidChoirBell');c.xp('heart',2)
        c.log('You bend until your lips touch the screw that admits air to the helmet. “Would anybody like to go home?”\n\n“Yes,” says a voice from a very great distance. And then in a quite ordinary tone, a little impatient, “If anyone could tell me where it is.”\n\nYou undo the screw. Thirty or forty voices come out into a little brass bell. You promise to try them in the market at Brackenford.')
      })
      add('shore','Return to the reef',{},()=>{c.move('voidChoir'); f.words=[]; c.log('The ceiling opens like an eyelid.')})
      if(!f.trial)add('diver','Hear the diver',{},()=>{
        f.trial=true
        c.log('The suit is empty. A little voice rattles about in the helmet. “I trade in voices. Ask if any of them were taken against their will.” A long pause. “You’ll have to do it one at a time.”\n\nThe judge tells you about Pip. At the first moult a child of this sea returns to the great body of rain and keeps a vote in it forever. Pip slipped away to the diver instead. He would keep her separate and sell copies of her voice on a thousand worlds. If neither can have her, the law allows a third party to offer shelter or provide for a sea of her own.\n\nThe court opens with an old formula. TURN THE TOOTH TOWARDS HOME. The diver says it used to open a door on a world called Black.')
      })
      dialogue(c,add)
    }
    if(c.at==='market'&&c.has('voidChoirBell')&&!f.voicesHome)add('chorus','Offer the voices a place to sing',{hours:2},()=>{
      f.voicesHome=true
      c.log('An auctioneer out with a sore throat hires the lot of them. You see him a week later on a little stool, silent and red in the face with happiness, forty people calling out bids through the same mouth. One has the very peculiar accent of your own mother.')
      c.give('coin',8);c.mark('choir','Found work in the Cloth Market for the voices of Lilt')
    })
    if(c.at==='inn'&&c.has('voidPip')&&!f.duet)add('duet','Introduce Pip to the potboy',{hours:2},()=>{
      f.duet=true; c.xp('heart',3); c.give('voidEar')
      c.log('The boy is singing as he works. A drop of water lands on the pot he has just dried. He wipes it away. It comes back singing the high part.\n\nBy supper the two of them have worked out a song for every dish in the house. Pip asks for a dish of her own. You leave her in a saucer on the sill with a view of the rain and take her gift, an ear to hear the river.')
      c.take('voidPip')
    })
    if(c.at==='quay'&&c.has('voidEar')&&!f.orr)add('river','Listen to the oldest water',{},()=>{
      f.orr=true; c.give('gem'); c.xp('lore',2)
      c.log('“Before they made me a river I was a crack,” says the Orr. “I ran right round the world. On the other side, where my mouth is now, a big hand was starting to peel it.” A milky stone rolls up the shingle to your foot.')
    })
  },
  tests:[
    {name:'the auctioneer finds a voice',steps:[start('Lilt'),v(hello+' '+ask+' voices wear:voidChoirBell wordim wordur wordut shore board lift go:fell go:woods go:green go:market chorus')],check:c=>c.done('void:choir')&&c.trait('speech')===2},
    {name:'rain in a saucer',steps:[start('Lilt'),v('wordva wordsh wordio wordva wordva wordio wordsh wordva wordut drain '+hello+' '+ask+' wordim wordva wordam shore board lift go:fell go:woods go:green go:inn duet go:green go:market go:quay river')],check:c=>c.f.orr&&c.f.duet&&!c.has('voidPip')},
    {name:'moon of her own',steps:[start('Cinder'),v('fuse board fill'),c=>'void:plotLilt',c=>'void:fly',v('land '+hello+' wordur wordim wordel shore board')],check:c=>c.f.lilt==='solo'},
    {name:'the price of a voice',steps:[start('Lilt'),v(hello+' wordek unsay wordim wordur wordut shore wordek wordva wordut')],check:c=>c.f.lilt==='sell'},
    {name:'one vote in a sea',steps:[start('Lilt'),v(hello+' wordim wordur wordam shore tide wordur wordva wordel')],check:c=>c.f.lilt==='merge' && c.f.dream}
  ]
}
