// 0 is always the sleeper’s bed, 1 the missing hour and 2 a keepsake.
// Links work both ways. A colon introduces conditions on the arrival beat.
// Numbers require an echo there, !numbers require absence, E/O even/odd.
// Recorded walks persist as memories irrespective of later shutter changes.
export const dreams=[
  {
    title:'The other end of the rope',who:'Els Ink',hour:'the long interval',relic:'a skipping rope',beats:7,
    rooms:['Desk','Playground','Chest','Bell','Stair'],
    ways:'03 04 41:3 12',
    start:'Els lays her head on her arms. Behind the school the girls are chanting a long string of names and coming round to hers. “I used to be quite good. Then the teacher left and I took her place and there wasn’t any interval any more.”',
    find:'Someone is turning an invisible rope. For just a moment the girl about to jump and the old woman watching her have exactly the same expression.',
    trace:'Use the first walk to stand at Bell. Record it. Walk up Stair while your echo rings for playtime.',
    old:['There’s a place in the skipping rhyme where Els can put an ordinary name now.','Three tiny faces, pressed against the paper, watch from the margin of the school book.'],
    ask:'Someone has to start the rhyme again. Who should it be?',
    choices:[
      ['Give the hour to Els alone','For the first time in years there is no one in the schoolroom at dinner. Down on the grass the little girls are learning a very old rhyme with a rather rude ending.'],
      ['Let each teacher call for play','She pins a big blue button beside the door of each classroom. Some of the children walk twice as far home now, to call on the teachers who were their friends last year.']
    ],
    after:'A girl with a hot face asks for another go. You take the other end of the rope.'
  },{
    title:'Two different birthdays',who:'Fenner',hour:'the morning after',relic:'an uncut cake',beats:7,
    rooms:['Pillow','Dawn','Pantry','Pett','Cas','Saddle'],
    ways:'03 04 05:3+4 51 12',
    start:'Every time Fenner goes to bed he has to blow out eleven candles. “I should like to dream about being twelve,” he says. “I don’t suppose it’s very different. I’d like to see.” The two women stand at opposite ends of the horse.',
    find:'Twelve has exactly the same freckles as eleven, and a beautiful low whistle for calling dogs.',
    trace:'Leave a separate echo with each mother. They have to lift the saddle together.',
    old:['The little horse rolls of its own accord in the direction of the smell of cake.','Through the tiny door in the saddle you hear the sound of two women laughing.'],
    ask:'“Are they both there?” He stands up to see over the horse’s back.',
    choices:[
      ['Keep the morning for Fenner','Neither mother is there when he takes his first steps into the new year. They are outside, anxious, listening to him practise his whistle.'],
      ['Open the stable doors','They all come in. Cas starts telling him a story about the day he was born and Pett breaks in with, “That is absolutely not how it happened.” He looks wonderfully relieved.']
    ],
    after:'The boy learned that it was safe to leave something for tomorrow. You divide the cake into very small pieces and put the rest away.'
  },{
    title:'The bed at sea',who:'Heth Monday',hour:'a wedding night',relic:'a gold button',beats:8,
    rooms:['Deck','Cabin','Chest','Till','Port','Starboard','Skiff'],
    ways:'03 04 45:E 51:3 12:E 26 60:3+E',
    start:'“I love them all dearly,” says Heth. “Every last one. Nevertheless, I would have been very glad if the two of us could have gone away for just one night.” Port and Starboard swing together on even bells.',
    find:'Inside the cabin Wallis is holding up both ends of a sheet. At the sight of Heth he lets go of them.',
    trace:'Record a hand on Till. Go to Port on the first stroke. Leave through the skiff on the sixth.',
    old:['There’s a bright little buttonhole in the coverlet.','High on the mast a hoop shines like a whole moon.'],
    ask:'“Give them a destination,” says Bo. “Somewhere I can point to if people ask.”',
    choices:[
      ['Send them beyond the last chart','Where they went remains between them. They come back with a small bottle of water, bright pink and fizzing, which they will let visitors look at but never open.'],
      ['Put the crew ashore instead','On a dry bank upstream a few people learn to camp. Nobody bothers to go back for the next two nights. The two people asleep aboard miss them very much on the third.']
    ],
    after:'You help Bo pin the gold button to a new cap. The captain has no idea how it keeps reappearing in the laundry.'
  },{
    title:'The praise of a father',who:'Odo Six',hour:'the first reading',relic:'a strip of blue',beats:7,
    rooms:['Proof','Library','Drawer','Ink','Brass','Roller','Press'],
    ways:'03 34 05:3 51:4 12:!3 26:4 60:3',
    start:'Odo lies face down on a damp proof. “The first time Neri handed me his paper I told him the type was upside down. I had to say something quickly. But the look on his face.” Ink must be empty when you open the drawer.',
    find:'You catch sight of the boy just before he hands it over. Odo looks so young in his eyes.',
    trace:'Have one echo touch Ink, walk to Brass, wait there twice and return to Ink. Then go by Roller and come out through Press.',
    old:['Someone has set the word splendid at the head of a column of small complaints.','The library is shedding adjectives between the floorboards.'],
    ask:'The boy holds out his paper. This time Odo has plenty of time to think.',
    choices:[
      ['Close the door behind them','When Neri comes out he sets up a second chair by the press and never again sends the boy with the proofs. He takes them himself.'],
      ['Set the answer in type','The paper runs a column called My Father’s Corrections. They begin to get letters. One of them is eighteen feet long.']
    ],
    after:'Twice round the wrist, with a nice bow to come under the cuff. Odo wears a bit of his old coat to work.'
  },{
    title:'A night without a show',who:'Sil Reed',hour:'the evening off',relic:'a folded playbill',beats:8,
    rooms:['Mat','Kitchen','Pocket','Prompt','Wing','Trap','Drum','Flies'],
    ways:'03 04 36 47 05:3+4 51:6+7 12:!3+!4',
    start:'The company has never played an empty house. Now the seats are full to the roof and every single face out there is Sil’s. Somewhere backstage a woman is quietly making a stew.',
    find:'You take the spoon. “What a blessed silence,” says Sil. Out in the house the audience rustles contentedly.',
    trace:'Record Prompt to Drum and Wing to Flies. Wait three times at each far end, then return one step on the sixth beat. Enter Trap at once.',
    old:['From the oil in the lamps comes a murmur of encouragement.','Behind the glass a thousand actresses sit down for the first time.'],
    ask:'The house is getting restless. For once the leading lady would like to fall asleep before the end.',
    choices:[
      ['Sit beside her in the kitchen','The audience waits for a play that never starts. A few have brought their mending. One little old woman, on her own, puts on a very good show with a ball of wool.'],
      ['Put the audience on stage','Sil watches about five minutes of the most extraordinary play she will ever see. She falls asleep on a line about a horse and dreams of a warm stable.']
    ],
    after:'The small print at the bottom of the bill says Doors Open In Both Directions. You try it. It works.'
  },{
    title:'The relief clerk',who:'the clerk',hour:'the first sleep',relic:'a clean page',beats:9,
    rooms:['Cot','Dream','Page','North','South','Dawn','Night','Chime','Noon','Stars'],
    ways:'03 36 04:3 47 05:3+4 58:6+7 81:!3+!4 12:6+4 29:3+7 90:3+4',
    start:'The clerk has been writing up your visits as they happen. His hand is still moving when his forehead touches the desk. Under the collar of his shirt he has written a name and an address in case he ever falls asleep somewhere else.',
    find:'His name is Robin. He is standing in a field of hay, listening to the sound of his own name called from an upstairs window. The sound carries for miles.',
    trace:'First walk · North, wait, Night, wait twice, North. Second · South, wait, Chime, wait, South, Chime, South. Now wait one beat at Cot before going to Dawn. Come out by Stars.',
    ask:'“I wanted you to see what happens when I sleep,” says Robin. Every unslept hour in the Yearwood is coming down the path in pairs, holding hands.',
    choices:[
      ['Stand the night watch with Robin','You sit in turns by the window of the Travelling Surgery. The hours come in very quietly, tell you where they belong, and wait to be fetched.'],
      ['Open the great dormitory','Bed after bed goes into the long room. Everybody gets a turn to look after the hours. The very small ones, minutes mainly, sleep in drawers.']
    ],
    after:'On the very first page of his empty book Robin writes his full name. He lets you write yours underneath.'
  }
]
dreams.push({
  title:'The tenth square',who:'Damson Row',hour:'a Sunday you missed',relic:'a needle left in the quilt',beats:7,
  rooms:['Quilt','Sunday','Seam','Shed','Loft','Kitchen','Cradle','Den'],
  ways:'03 04 36 47 05:3+4 51:6+7 12:E 20:3+4+O',
  start:'Someone has drawn a door on the back of the Sunday quilt. On the other side is a house where the two children put themselves to bed for the first time.',
  find:'“Don’t wake them,” whispers Bena. “Sit a little while. There was so much I’d have liked to talk about that night.”',
  trace:'Record Shed, Cradle, wait twice, Shed. Then Loft, Den, wait twice, Loft. Go through Kitchen to Sunday, wait once, then come home through Seam.',
  ask:'One square of cloth left over. It’s too small for a new year. Perhaps it could hold a single day, to have as often as you please.',
  choices:[
    ['Give each a private Sunday','A narrow path opens on either side of the quilt. There is room for two to walk side by side, so long as they keep their arms around each other.'],
    ['Give the household a day together','The path is a little wider in this direction. Four sets of footprints come down to the edge and back, this time entirely on the same side of the line.']
  ],
  after:'One quick stitch and the corner lies flat at last.'
})
