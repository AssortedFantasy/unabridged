// Three digits of attack in room order. The letter is a rider at
// the end of this watch, except S which is a shell at the start.
export const storms=[
  [
    ['The first cold spark',11,4,['311','132','024A'],
      'The spark that would have lit the kiln circles your chimney, looking for a way in.',
      'A hairline of white runs down your chimney. The last spark is out.',
      'It slips into the grate beside the ordinary coals. In the morning the fire is already laid.'],
    ['The children of Tin',18,6,['041A','503','133S','315'],
      'Their school was dug up and put on display. They have had to do their lessons in front of a paying audience for three hundred years.',
      'The glass shatters. When the attendants arrive with brooms the long desks are empty.',
      'You draw the shutters on the museum and wheel a blackboard through the door. There is the usual argument over the chalk.'],
    ['Senn the auctioneer',24,8,['062S','414A','731','244H'],
      'In another life Senn made a fortune from the eggs. She comes alongside in a boat made of the glass drawers she kept them in. “I’d like to buy them back.”',
      'The boat goes over. Hundreds of golden price tags lie flat against the water like scales.',
      'Someone at the back of the room raises a hand. “One egg in exchange for learning where it came from.” The others start queuing up.']
  ],
  [
    ['Small rain going up',12,5,['203','132','310H'],
      'A shower starts in the cellar. Every drop tells a little lie as it goes by.',
      'Dry floorboards. Dead quiet. It takes a while to get used to.',
      'You put out a saucer to catch some of the news. After a while the rain begins correcting itself.'],
    ['Public opinion',16,7,['222C','430','303H','171'],
      'Every molecule of the sea has come to tell you what it would have done in Pip’s place.',
      'The waves cut off in mid-sentence. A long low pressure in the ears subsides.',
      '“One at a time.” To your surprise the sea takes you at your word. You are going to be here a while.'],
    ['The moon without a shore',23,9,['115H','044S','352C','740'],
      'A girl stands all alone on a new moon. She has kept the diving suit hung over a chair at supper to look like company.',
      'She jumps. The empty suit stays in its chair, watching as she swims down to the sea.',
      'The moon has hardly set foot inside the house when she asks to use your kitchen. She has always wanted to boil a kettle.']
  ],
  [
    ['The wrong foot',13,5,['400S','033','215'],
      'A large green boot strikes the roof. It is trying to get its foot back in.',
      'You lace the boot tight and cast it out into the dark. A little moon, and quite a useful one for telling the time.',
      'The boot curls up on the rug. From time to time the toes twitch.'],
    ['The sleeping shepherd',20,6,['602','053A','322H'],
      'A man as long as a road lies asleep across the only pass. His sheep have built a town on the small of his back.',
      'The sheep get down and join you on the other side. By touch, they say, the world feels like a lambing pen.',
      'You tuck the unfinished road in under his feet. A thousand windows light up on the mountainside.'],
    ['Quince in full stride',25,9,['802','080S','208','444'],
      'Nobody told her about the little folk. She takes a step and an entire dairy vanishes beneath the instep of the world.',
      'Her sole comes away neatly. A carpenter in the dairy pulls his hat out from under the heel.',
      'The whole planet lies down in the grass with her ear to the ground. The bells on the cows sound like whispers.']
  ],
  [
    ['The six o’clock whistle',12,4,['032A','520','043S'],
      'One of the pipes is blowing the factory whistle. A row of small wet footprints appears on the tiles.',
      'You drive a nail into the pipe and the whistle breaks up into little sobs.',
      'The whistle gets a cup of hot water for its throat. It admits that six o’clock came and went a long time ago.'],
    ['Ada at sixty',19,7,['250C','126','521A','333'],
      '“I took their wages. I was going to be sixty anyway.” She is knitting at such speed that a single sleeve has reached all the way from Loom.',
      'When the last stitch comes out, the hands that knit it are still.',
      'At the far end of the sleeve somebody pushes through a hand. Ada takes it.'],
    ['The shift without end',24,9,['333A','442C','066','622H'],
      'An intent young man keeps opening his watch and holding it to the ear of a much older man. The two of them have exactly the same face.',
      'You pull out the winder. Both men start to speak and then turn to one another, laughing.',
      'You lay two places for one man. At one end of the table he is eating his soup very slowly. At the other he has asked for a second helping.']
  ],
  [
    ['Something in the next room',17,6,['051','206','252S'],
      'All night it has been moving the furniture around on the other side of a wall that ought to open onto the stars.',
      'Behind the wall is an empty room with the chairs laid out for a funeral.',
      'It was making room for your luggage.'],
    ['A knight at the wrong inn',24,8,['514A','063S','153C','373'],
      '“I tried once to be in two places at once. I nearly made it.” The figure at the window puts a hand to the glass. A brass key hangs from a piece of string about their neck.',
      'The pane turns opaque, with the perfect impression of a hand pressed into it.',
      'You hold out your own key. For an instant both are hanging from the same piece of string.'],
    ['The house that stayed home',32,11,['535S','177','552A','363C','456'],
      'Number six, still on its foundations. All the beds made, all the lamps lit. The little house has waited a very long time to see the person who rented it.',
      'The windows go out. Behind them the starlight is very bright through the empty rooms.',
      '“He said you’d find us by the smoke.” The door swings open and you step across your own threshold for the first time.']
  ]
]
export const roads=['Cinder','Lilt','Quince','Loom','Black']
export const endings=[
  ['The school in the kiln','A wind smelling faintly of new exercise books blows through the parlour. Senn is still taking the register. Somewhere a child is trying very hard to remember how to spell her own name.'],
  ['The girl on the moon','In the scullery mirror a girl puts a flower in a bottle. For the rest of the crossing the little white flower can be seen from every room in the house.'],
  ['A footpath on the giant','The old man wakes on a green hill among his sheep. Far below, in the long grass, the planet shifts a little to let him get comfortable.'],
  ['Two birthdays a year','Someone has sent a cake with two rows of candles, burning down towards one another. Ada finds the knife and makes the first cut.'],
  ['Number six','No garden gate in any sky leads quite the same way twice. And still, right at the end of the track, there is the house and in the window a light left burning for you.']
]
// The decisions are read, never written. The weather can follow players
// who have not yet settled any of the four field expeditions.
export const decisions=[
  ['cinder',{
    school:['kilnGirl','Senn’s students bring the register aboard.'],
    sell:['kiln','A buyer lends you the keys to a kiln.'],
    ice:['gale','A case of ice arrives, still packed with wind.']
  }],
  ['lilt',{
    carry:['drop','Pip is home at the inn. A raindrop comes on the voyage instead.'],
    merge:['ear','The sea has lent you an ear.'],
    solo:['wave','The new moon sends her first tide.'],
    sell:['diver','The brass diver is back for another specimen.']
  }],
  ['quince',{
    tend:['shepherd','Dob leaves a crook over the mantelpiece.'],
    root:['stalk','One root has grown through the flagstones.'],
    wake:['orchard','Quince would like to come too.']
  }],
  ['loom',{
    own:['overtime','There is a blank time sheet on the desk.'],
    union:['strike','A delegation climbs aboard. They have brought sandwiches.'],
    break:['hours','The last hours on the belt are yours to use.']
  }],
  ['end',{
    kin:['twin','In the green doorway a second hand reaches out to help.'],
    roads:['wick','A whole school of little guides arrives at the kitchen door.'],
    free:['leap','A step shakes the other world.'],
    moor:['hatch','Under the still water a child opens its eyes.']
  }]
]
export const legacy=(f,i)=>decisions[i][1][f[decisions[i][0]]]
