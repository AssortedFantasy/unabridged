// Maps read across A1–A4 then B, C, D. v soul, d sleeping skull, s guard,
// b bones, w dog, o gate, * gold, x pit, # wall, + latch opening all =.
export const vaults={
  per:{
    name:'The screw pit',map:['o...','##.*','....','..#d'],turns:9,
    hint:'Raise the skull, then take the soul north and west to the gate. Gold buys favours upstairs.',
    start:'A man lies on his side with a prop under one ear. Little folds of leather keep his other ear clear of the thread of the screw. Somebody took great care with this burial.',
    win:'His sister puts out a hand. Perrin lets her hold his fingers until she notices the picket flag in his ribs. “I went in to lay out nine hundred strikers. Took me about five minutes to join up.”\n\nHe shows you how to nail a single walker to the ground. The dog pits and the women’s infirmary lie open.',
    deed:'Perrin comes up on strike'
  },
  dog:{
    name:'The kennel drain',map:['...o','.w#.','bx#.','v..*'],turns:10,
    hint:'Dogs also obey. Every even beat they hunt again. Pin one or steer it into a pit.',
    start:'Silt was the black dog on the bottle label. At night she slept with her snout under the cot of the girl who took the fees. They put the girl on the cheaper labels.',
    win:'A small thump outside your head. Another, inside. It takes a little time to realise you have grown a tail in a place where you only used to keep thoughts. Silt has come through. Her howl can still a whole hunt.',
    deed:'Adopted the dog on the wine'
  },
  doc:{
    name:'Six beds to a room',map:['..=.','.#=o','*#=b','d.+v'],turns:12,
    hint:'Both souls must come home. Anyone can open the grilles at the latch. Try pinning one while moving the other.',
    start:'The doctor and her last patient lie up against opposite walls. Someone has drawn the grilles in charcoal on the plaster. The dead believe in them.',
    win:'The patient gets out, takes a long time over a glass of water and goes off up the hill in search of the sea. Doctor Dulcet holds out her tongue. There is a wax replica of a woman’s voice stuck to it. “I got it out,” she says. “Before he could use it again.” She teaches you to reduce walls to their constituents.',
    deed:'Opened the women’s infirmary'
  },
  lord:{
    name:'The master’s bath',map:['o#.w','.=.*','x=b.','s+.v'],turns:13,kill:1,
    hint:'Kill the bath dog as well. Run it into a pit or catch it against a guard.',
    start:'They laid the master down in a bath full of boiling water and rendered him into fifteen bottles of the very best. He is mostly sediment now. The dog is in excellent condition.',
    win:'A stain of a man stands in the road. “My name is Moss. I thought I had found a way for us to survive a bad year.” From behind him a hundred familiar voices answer. Your family. People you knew when you were little. Everyone who ever drank from this vineyard.\n\nMoss has a commission for your guards. Across the yard the door of the wine shop is bowing out.',
    deed:'Raised the master of the Marrow Press'
  },
  band:{
    name:'The field of shoulders',map:['b..o','..#.','x.wb','b..*'],turns:11,guards:3,
    hint:'Muster three guards through the gate. A slain dog leaves bones too.',
    start:'There are more than enough shoulders to carry the gates of this town through themselves. What you do not have is a single head.',
    win:'The first three ranks duck together and their thousand empty collars blow like flutes. They answer to the name Company. Silt finds a trail all the way to the Rib Roads. They can march for you now.',
    deed:'Gave a headless regiment its name'
  },
  mint:{
    name:'The soldiers’ dentist',map:['.*.w','x#s.','w.*b','..#*'],turns:12,gold:3,kill:2,
    hint:'Take all three teeth and put down both dogs. No souls here, so no hunt.',
    start:'Blacksmith’s tongs. Gilt filings on the floor. The two watchdogs have been fitted with all the molars of the old pike company.',
    win:'Under all that gold, a single ivory whistle on a bit of old cord. Guards will keep their feet at the sound of it and spear every dog in reach.',
    deed:'Learned the square of pikes'
  },
  seal:{
    name:'The bottle wall',map:['.*vo','=#==','v.wb','+x.d'],turns:15,
    hint:'Three souls. Open the return path from below while keeping the dog occupied.',
    start:'Each label carries the name of someone who has yet to take their first sip. Half the family names of the Red Cantons are in here. Three children, still warm, look at you out of three glass bellies.',
    win:'From somewhere on the other side of the vineyard comes the sound of three children crying at once. The labels peel away. Wine runs backwards into the buried streets.\n\nPerrin drives his picket into the floor. “Try something. Tell the town itself to stand.”',
    deed:'Broke the claim of the vineyard on the unborn'
  },
  roots:{
    name:'The vineyard’s back teeth',map:['o=w+','b=x.','*=#s','v..w'],turns:16,kill:2,guards:2,
    hint:'Bring the soul and two guards home after killing both dogs. Find the latch or lure a dog to it.',
    start:'There was a house here before the vines came. The house is still here. Under the shed a great creature turns over on a bed of old coats. It has grown two watchdogs of its own.',
    win:'An entire farmhouse stands on the hill. You can just see its pink toes under the foundation stones. Through the kitchen door a woman calls a long list of names to tea. All of the names are yours.',
    deed:'Woke a house older than the vineyard'
  }
}
