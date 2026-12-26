// Field office index is stable in f.parishes. Each road grants a unique
// franchise to one house on the moving street. Both homes can be carried.
export const houses=[
  ['Smithy',3,'One more jack. A line of red-hot buckets hangs on hooks underneath.'],
  ['School',3,'The older girls take the survey. One extra lift still earns the pace award.'],
  ['Kitchen',2,'A picnic for the road. Five bread at the opening of a new parish.'],
  ['Belfry',1,'Ring for a call level with the cabin, without stepping on the pin.'],
  ['Surgery',2,'Heal the whole crew on landing. Carry a stretcher to the sick.'],
  ['Glasshouse',1,'Turn the wind round with a looking glass.'],
  ['Sail loft',0,'One more suspension. An entire blue sky folded up in the roof.'],
  ['Traveller',2,'Change its weight between zero, two and four on the move. Best on the front or rear.']
]
export const towns=[
  {
    title:'Hammer Row',at:'oxMill',end:5,gaps:['B3','R5'],wind:[0,0,1,0,-1,1],stops:['R3'],extra:'B5',pace:6,
    brief:'Drop the boys off at Red 3. They want their own keys to the works.',
    scene:'The mill boys have begun to wear tiny neckties, made of the oily waste in the bins. “For the interviews,” one of them explains. There is a small white handprint on his dark blue jacket.',
    choices:[
      [0,'Make the mill a cooperative','Unlock an extra portable jack for all walks.',
        'Each boy has made one key in his own time. They file the teeth in the square, passing the file from hand to hand until the last key fits the front door. Vel turns it over to them with an expression of profound relief.'],
      [1,'Open a night school','Another lift allowed on every street pace award.',
        'The boys ask to see the books. They come back after a night with the figures and offer to take charge of the works every second Wednesday in exchange for the weekends. In four years the weekends will be five days long.']
    ]
  },
  {
    title:'The dry mouth',at:'oxStep',end:6,gaps:['R3','B5'],wind:[0,0,-1,0,1,1,0],stops:['B3','R5'],extra:'R4',pace:7,
    brief:'Take the cook to Blue 3 and his old sweetheart to Red 5.',
    scene:'The houses by the dry lock have all come down to beg in the streets. They can just manage it, a door and a window at a time. Kitto shows them how to stand up straight.',
    choices:[
      [2,'Reopen the lock canteen','Free meals at the Long Stair.',
        'The cook puts a big empty pan down on the bottom of the lock. Everyone brings something to put in. The first dinner for a hundred households is a single magnificent soup. His sweetheart is still there in the morning, helping with the washing up.'],
      [4,'Plumb a district bath','Baths at the Long Stair heal all wounds in an hour.',
        'The two of them draw the hot water off the engine and let it steam in blue tiled baths. On the second day a man comes in with a very long beard and leaves with two daughters who were very small when he went off to war.']
    ]
  },
  {
    title:'Rope dancers',at:'oxRift',end:6,gaps:['B4','R6'],wind:[0,0,0,1,2,0,0],stops:['R3','B5'],extra:'B3',pace:7,
    brief:'Take the two ends of a rope to Red 3 and Blue 5.',
    scene:'A young woman walks by the edge of the cutting, eyes closed. “Practising,” says Kitto. “The moment she looks down they all start telling her how far it is to fall.”',
    choices:[
      [3,'Rig the theatre bells','One new coil of rope per hour at the Fetlock.',
        'For the opening night they ring one bell for each player about to step out onto the rope. The last bell rings for a good five minutes while a very small boy makes up his mind. At the end of it he goes home. The whole valley cheers him off.'],
      [0,'Build a safety net','Two extra crowns for all bridges.',
        'A hundred hands draw out wires at the forge as fine as the long white hairs on the ridge. You cannot see the finished net even when the first dancer lies down in it. You watch her sleeping in the air with one arm thrown over her face.']
    ]
  },
  {
    title:'The third platform',at:'oxLine',end:7,gaps:['R3','B5','R7'],wind:[0,0,0,-2,0,2,1,0],stops:['B4','R6'],extra:'R5',pace:8,
    brief:'Call at both ends of the long waiting room. No train has ever stopped here.',
    scene:'Every Monday the stationmaster opens up and lights the little round stove. He couples it to a truck, hangs a green flag on the door and waits with a book on his knee for somebody to need him.',
    choices:[
      [1,'Make the railway a college','Four new railway bonds.',
        'The waiting room takes on a blackboard and a classroom full of children. Kitto drops by to teach them the relative speeds of trains approaching one another on a line. By the end of the lesson no one can remember where the trains were going and no one cares.'],
      [5,'Fit the station with a double','Reverse the wind on any street, even without the glasshouse.',
        'An identical railway makes the return journey on the other side of the glass. At noon the two stationmasters pass each other a cup of tea and exchange their books. One day they pass through themselves, just for the afternoon.']
    ]
  },
  {
    title:'Half a star',at:'oxHorn',end:8,gaps:['B4','R6','R8'],wind:[0,0,-1,1,0,2,0,-1,0],stops:['B3','R5','B7'],extra:'B6',pace:9,
    brief:'Mount three new lenses on the end of a horn. The last one must be set with a foot on Blue 7 or a call from the bell.',
    scene:'A little girl has rung for a doctor at the observatory. She shows you the injured star. It is beating faintly in a cup of cold water.',
    choices:[
      [4,'Open a hospital for stars','Take away a little light at Horn Station.',
        'The first case recovers beautifully. It goes home to its constellation on a clear evening in June, escorted by an aeroplane made of shaving soap. They leave the window open on the ward.'],
      [3,'Call down a constellation','The belfry can call on all street crossings, even ashore.',
        'Six more lights come down to look after the first. You give them a basket to sleep in and a little milk. In the morning the newspapers report a new constellation in the shape of a saucer.']
    ]
  },
  {
    title:'Low summer',at:'oxFens',end:8,gaps:['B3','R5','B7','R8'],wind:[0,0,0,1,-1,2,0,0,-1],stops:['R4','B6','B8'],extra:'R7',pace:10,
    brief:'Collect a sample of each of three climates. The last one bites.',
    scene:'Here it is always just before the rainfall. The haymakers are very tired of standing with their hands held out, waiting for the first big drops.',
    choices:[
      [2,'Build a preserving kitchen','Turn two herbs into three bread at the terraces.',
        'The first jar opens at a neighbourhood supper in the middle of winter. There is one lovely long afternoon in it. You are walking back from the river in a wet bathing suit and nothing could be nicer than the smell of the hay.'],
      [5,'Give the town a second sun','Optionally draw one extra measure each season at the terraces.',
        'The sun in the mirror sets in the east. You dig a second ditch on the dark side of the hill. By morning it is full of dew and tiny white fish, each with its own little piece of the sun on its back.']
    ]
  },
  {
    title:'The hundred and twelfth hand',at:'machineLaundry',end:9,gaps:['R4','B5','B7','R9'],wind:[0,0,0,1,-2,2,1,0,-1,0],stops:['B4','R6','B8'],extra:'R7',pace:11,
    brief:'Find the rooms where Brin was taught to move. Carry the sail loft or the surgery.',
    scene:'A woman hangs sheets on the line and pats the top one. All up the avenue of poles, other women make the same gesture. The last one misses. She comes running down the street in her stocking feet to see what you want.',
    choices:[
      [6,'Move the school into the sky','Launch a different wing at the drying loft. A twin sail with a roundhouse underneath.',
        'You put the classroom at the end of the sail. The first exercise is a low turn over the sea. The second is a high turn over the stars. The third is to refuse an instruction. Twenty-six women go straight home.'],
      [4,'Open a room for mistakes','Gain another protected turn in the drying loft.',
        'The operating theatre goes up at the back of the shed. You can visit it for a lesson in doing things badly. On Mondays Brin demonstrates the removal of a stone from a boot with a long stick of celery. On Tuesdays the celery does it without her help.']
    ]
  }
]

// Footmarks work on the unreflected route when the two outer houses balance.
export const streetPlans=[
  'step3x4 ahead ahead lean2 step1x6 step0x2 lean1 step2x3 ahead ahead step0x5',
  'step3x4 ahead ahead lean2 step1x6 step2x2 step0x3 ahead lean1 step3x6 ahead step2x5 ahead',
  'step3x4 ahead step1x5 ahead step0x3 lean1 step2x3 ahead step3x7 ahead lean0 ahead',
  'step1x4 ahead ahead lean1 step3x6 step2x2 lean2 step0x3 ahead step1x7 ahead step2x5 step3x8 ahead step0x4 ahead',
  'step1x3 ahead lean1 step3x5 ahead step0x2 step2x4 lean0 ahead lean2 step1x7 ahead step0x6 lean1 ahead step3x9 ahead step2x5 lean0 ahead',
  'step3x4 ahead lean2 ahead step0x1 step1x6 step2x3 ahead step0x5 step3x7 ahead ahead step1x8 lean1 step2x6 ahead ahead',
  'step1x4 ahead step3x5 ahead step2x3 lean2 step0x3 ahead lean0 step3x7 ahead lean2 step1x8 ahead step0x6 lean1 step2x6 ahead lean0 step3x10 ahead ahead'
]
