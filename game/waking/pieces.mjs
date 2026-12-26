/*
 * A line and its optional undertone are simultaneous end conditions.
 * Uppercase scripts use the initials of that side’s verbs followed by compass
 * points. Both minds take instructions from the hand in a duet.
 */
export const pieces={
  sour:{
    title:'The salivary reflex', side:0,
    call:'A woman below the wall is selling lemons. Over and over she tosses one up into the hand of the thirteenth knight. Over and over it goes straight through.\n\nBe the urge to take it. Move Take south from the sun, straight down the Fair column to the tongue.',
    goal:{0:20}, path:'TS',
    tell:'I take the lemon.\n\nOnly now do I get a look at my hand. Enormous. With nests between the fingers.\n\nBelow, the woman is counting on her fingers. “Made it on the hundred and fifteenth! Thank you, sir. That’s the hole in the roof paid for.” A professional gambler. Several of the crowd begin to weep.\n\nUnobserved by anyone except yourself, the knight picks the purse of the next statue along.',
  },
  bath:{
    title:'Thief in the baths', side:0,
    call:'What a long way the hands are from the face. It’s possible they don’t even know each other.\n\nThe first thing I remember wanting is somebody else’s penny. Stop Take against another urge. Try moving Bite up into the light.',
    goal:{0:1}, path:'BN TE', extra:{1:6}, deep:'HW HS BN TE HN',
    tell:'I took his penny off the rim of the tub. It was a hot one, just come out of his hand. I was learning then. I sat sweating with the thing on my tongue in case he searched me.\n\nHe came looking. Set a mirror in front of me. On it he’d written in steam, HUSH. Ah! I thought. One of ours. I’d been needing a name.',
    below:'I put my finger under the tap. In the silence the big man says, “They come here for the price of a bath. For the price of a bath we can keep them here all day.” He opens his coat. COMING WINTER FAIR. THE INVISIBLE THIEF. A space beneath the printing, about my size.',
  },
  funeral:{
    title:'One fewer singer', side:0,
    call:'Do keep it down. It’s the one song he could never bear.\n\nThe hymn is an interior square. To hide it, you need a brake one square beyond.',
    goal:{1:7}, path:'TS GW GN HW HS', extra:{2:12}, deep:'BN TE TS HW HS HW HN GW GN',
    tell:'They’ve laid Box out in his good coat. I can still see the holes where he used to pin the notices. In sixty years he never got the hang of a tune but if I sing Keep the Road loud enough he’ll get up and walk out.\n\nI sing it into my hat. Now there. No harm in that.',
    below:'I slip my ring on his finger. Under his thumb, already, its twin. I pull them both off again. We had made Box a promise about those, in the event of any two of us outliving the third.',
  },
  quarry:{
    title:'Hunt through the roofs', side:0,
    call:'I used to know where I was by the heights of the chimneys. Get the taste of the hunt back into my mouth.',
    goal:{3:23}, path:'BS BE', extra:{0:8,1:13}, deep:'TE GN GW HS GE HN HW TS GS BS BE',
    tell:'Bit my cheek instead of my lip. Ruins the face a little. I catch sight of mine going by in a barber’s glass, a retired wolf with the mutton still on him.\n\nThe whole town gathered underneath the ladder. A little hush of appreciation as I put my foot on the bottom rung. Someone who thinks I’m a hundred if I’m a day begins to whistle.',
    below:'I steal the signal right out of the starter’s mouth. A bad habit of mine. In the other hand a thorn from the hedge tucked under my nail. A bad habit of hers. Otherwise I’ll forget which of my two feet works and fall off the bloody roof.',
  },
  hand:{
    title:'Hold this pose', side:0,
    call:'Keep the elbow up. Pay the bird and take a little sting for your trouble. Two lines at the same time.',
    goal:{2:4,3:14}, path:'HW GN BE', extra:{1:9}, deep:'TS GW GN BE HS GE',
    tell:'The model for the horse has gone home. Horse having been found too expensive, Sir Whoever will go into eternity on his feet.\n\nI stand in the pose till a bee gets into my mouth. I spit it up into the beak of a pigeon. “Gods, Hush, your face!” says the mason. “Go and have your dinner. I’ll put somebody else on the top.”\n\nI have a suggestion.',
    below:'I turn the clock face to the wall. For each hour I hold still we get one more foot of good deep earth above our boy. Between us we are going to get him all the way down.',
  },
  catch:{
    title:'The investigator', side:1,
    call:'Now you are the other end of the same enormous arm.\n\nEvery year I hunt one person through the fair. They hang my glove up on a string and fire the guns when I jump for it.',
    goal:{0:10}, path:'FN SW FS', extra:{1:11}, deep:'FN SE NS SW FS NW',
    tell:'The glove comes away so easily I overshoot the landing. It is done on purpose. First rule of the sport! Let him think he has a chance.\n\nI am Madam Rye of the Catch Office. When I can get it I take a week off work in winter. Never in all my days have I enjoyed a pursuit with a living to be got out of it.',
    below:'Hush’s scar. They took him off a hook by cutting through the meat of the arm. The butcher gave evidence. I laid my glove on the book and swore it had been over a penny and the magistrate turned the colour of bad milk.',
  },
  soup:{
    title:'An economy at the wake', side:1,
    call:'The next thing the mouth remembers doing is deeply ungrateful. Allow it.',
    goal:{3:22}, path:'NS NW SS SW', extra:{0:2}, deep:'NW SS FE FN NS SW',
    tell:'Out it comes, a mouthful of dishwater and grey peas. I am standing over the basin. On either side of me a boy in a paper hat is putting a shine on an already very shiny plate.\n\n“When the great Box dies,” he used to say, “there’ll be ten horses stewed in red wine.” We sold the lot to pay the doctor.',
    below:'I find the widow. It is me. In the black curve of the kettle there’s room just beside me for the widower. I take him the news about the rings. He is already wearing both.\n\n“Tomorrow,” we say together. Which is the closest we ever come to fixing a date.',
  },
  quarryFace:{
    title:'The old double beat', side:1,
    call:'With that face on it the heart ought to have packed up half a mile back. See if it can be persuaded to go a little further.',
    goal:{2:13}, path:'KE KS', extra:{1:8}, deep:'KE FN FE KS NW NS',
    tell:'I have him. By the pulse of all things. He went through a window and fell into bed and tried the old trick of playing asleep. My hand goes under the pillow.\n\nIt is a pleasant surprise to us both that he is still with us. After a minute I let him go. There are children down in the square who have never seen us jump the gap.',
    below:'“Whose poodle is that on the tiles?” I ask, a little piqued. It has kept up with us all afternoon. “Yours, Mother Rye,” says the old devil. “That’s the noise of your little old feet.”',
  },
  face:{
    title:'A likeness taken in lime', side:1,
    call:'My mouth is propped open for a shout of triumph. I would very much like to be sick.',
    goal:{0:4,3:24}, path:'FE NW FN SE SS', extra:{1:9}, deep:'FN NS FE FN NN SE SS',
    tell:'The mason presses his thumb in under my lower lip to get the plaster loose. For the first time in two hours I am free to look up.\n\nFifty feet above us a pair of rooks are passing a twig between them. Neither bird willing to let go and both flying. Oh I do hope it turns out well.',
    below:'I christen the chisel Pip. For my late husband. He was Box on the bills and Pip when we got him home and an absolute trial any time between. The chisel has been in the mason’s family for three hundred years and is glad of the change.',
  },
  turn:{
    title:'First movement of a stranger', side:2,
    call:'Keep the lemon in the hand. Bring the taste of lime into the mouth. The face takes your north and south, but swaps east with west. You can move against a wall to send just one impulse on its way.',
    goal:{0:20,4:24}, path:'TS TW', extra:{2:21}, deep:'TS TW GW',
    tell:'The lemon is small in my hand. The hand is small in my mouth. I could swallow it whole.\n\nFor a moment the knight looks as if he might do just that. Then in a voice that sounds like a wheel being dragged up a beach on its side he says, “Which of you is I?”\n\nIt seems a shame to tell him they’re both dead. You do it anyway. After a short interval he asks you to teach him how to steal.',
    below:'At the bottom of the lemon a few crystals of salt. An eye as wide as a pond blinks and little waves go out to the edges.',
  },
  lint:{
    title:'Pinch a bit of the plinth', side:2,
    call:'Lesson in concealment. Where can you hide something when the whole town is looking at you?',
    goal:{1:19,6:19}, path:'HS GW GS', extra:{3:14}, deep:'HS GW GS BE',
    tell:'Into the pocket. A residue of old mortar on one finger. Only the little boy watching from directly overhead notices anything and he’s too busy trying to fly a kite out of a belfry to talk.\n\n“I have got a bottomless pocket,” says the knight, with some satisfaction. You look. It goes right through to the other side.',
    below:'The bee comes round again, a great-great-granddaughter or something. The knight puts his hands together. Again the entire square stops to watch. When he opens them, a handful of sugar.',
  },
  toll:{
    title:'Steal the price of a bath', side:2,
    call:'Lesson in substitution. Take a coin. Find the mirror into which it can be spent a second time.',
    goal:{0:1,4:1}, path:'TW GS BN TE TN', extra:{7:24}, deep:'TS BS TW GS TE TN BW',
    tell:'All up the wall a cascade of little silver discs. The sun has got into the mason’s old hand glass. One trots across your cheek. The knight takes it between two fingers, closes a fist. Rattle.\n\nHe spends the coin on another lemon. For a second the woman at the stall has two shadows.',
    below:'The lime hits the mirror. In the sudden whiteout a detail slips past almost everyone. A little lemon tree growing on the other side of the glass.',
  },
  trick:{
    title:'Take the whistle out of noon', side:2,
    call:'Lesson in misdirection. A bird rises just as the mason strikes. Direct all eyes above the plinth.',
    goal:{0:4,5:9}, path:'HS TE GW HN', extra:{2:1}, deep:'TS HS GW TN TE HN GN',
    tell:'The pigeon folds its wings and drops a hundred feet into the open palm. Stone cracks like a gun. All three hundred people look up in time to see the little featherless creature hatch a second time.\n\nCasually, with the other hand, the knight steals the crowd.\n\nFrom here you can see across an empty square as far as the lighted windows of the poorhouse.',
    below:'The penny lands in the hat of a blind fiddler who is in fact a sighted fiddler and consequently the only person left out of the trick. He immediately begins composing the ballad.',
  }
}
export const sets=[
  ['sour'],['bath','funeral','quarry','hand'],['catch','soup','quarryFace','face'],
  ['turn'],['lint','toll'],['trick']
]
export const opened=f=>sets.findIndex(row=>row.some(key=>!f.solved[key]))
export const available=f=>{
  const stage=opened(f)
  return stage===-1?sets.flat():sets.slice(0,stage+1).flat()
}
