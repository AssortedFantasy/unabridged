// The council's old third echo is a second village. Wards can be won by a
// bout or helped by using the real spell bank. Both approaches may coexist.
// Candidates take their seats in the house only when the player invites them.
export const bouts={
  gate:{
    label:'The gate school',enemy:['hen','egg','fox'],reward:'hound',
    ask:'Three children have been given the whole defence of the town. They are playing under the gate in the dirt, each child attached to a figure by a long woollen cord. “If we lose,” says the eldest, “you have to take us home.”',
    win:'The children lead you home in a pack. Beyond the tollgate the whole village of Stint stretches out under a hot yellow sun. Where the mill stood there is a foundry. Where the school stood there is a theatre. The same names over entirely different doors.\n\n“Had she kept quiet, this might have been us,” says Lark. In an upstairs window a boy with her face is combing his hair. “Where’s my mother?” she calls. “Who are you?” he calls back.'
  },
  tax:{
    label:'The tax farm',enemy:['book','sword','hound'],reward:'book',
    ask:'The clerk holds up a cuckoo clock like a hen at auction. “Three hours out of every four go to keep the summer going. We collect at the door. It used to be one in four.” Behind him farmers are bringing in whole sheaves of minutes.',
    win:'The clerk pushes the big book away and goes straight to sleep, right there on the clock. Lark writes a string of noughts beside his name. Time starts to drip out of the end of her pen.'
  },
  river:{
    label:'The river under the river',enemy:['pike','thorn','mill'],reward:'mill',
    ask:'Down by the millrace a river is trying to come up through the river, like a cat under a rug. The weir keeper has ordered a hundred pairs of iron boots to walk it down. The first pair has already gone through.',
    win:'The mill backs up and the river beneath the river rolls over. For a moment you look down a green, glassy throat into another Stint, this one knee-deep in buttercups. The women there are looking down at you.'
  },
  feast:{
    label:'The wedding kitchen',enemy:['ember','sallow','doctor'],reward:'doctor',
    ask:'The chairs in the kitchen are laid for a wedding, each with a plate and a knife. There is no room for the guests. “He’ll be along directly,” says a woman in an apron, “as soon as he decides which of us he married.”',
    win:'Under a platter you find a photograph of Sallow in a wreath of paper flowers, a much younger woman than you know. Pate has signed the back. He asks whoever finds the picture to look after the bride.'
  },
  pate:{
    label:'Pate’s table',enemy:['rook','boy','word'],reward:'boy',
    ask:'A man your teacher’s age is cutting sandwiches into triangles. “People ask why I don’t just go up to see her,” he says. “She’s had seven years to learn how to be without me. I’ve had seven years of never having married her. We’d both have to start over.”',
    win:'Pate turns his little wooden self over and runs a finger along a dent in its nose. “Would you be kind enough to announce me?”\n\nSallow comes down one stair at a time. He has to look away when he sees the grey in her hair. She says, “Oh, you got the bad knee after all.”'
  },
  trial:{
    label:'A collision of two summers',enemy:['mirror','word','bell'],reward:'mirror',
    ask:'The ground on either side of the well is starting to rise. There is another patch of snow in it and another summer underneath. The only thing stopping one Stint from rising straight up through the other is the sound of the game.',
    win:'A little fissure travels across the schoolyard, as fine as the crack in a cup. Your three pieces lie down on either side, reach their hands across and pull. The two seasons hang on one another, like a pair of scales.'
  },
  letter:{
    label:'An answer from the sea',enemy:['goose','mole','pike'],reward:'pike',
    ask:'A long white line of kerchiefs on the horizon. Mole’s father in this summer has a daughter. She builds ships. She has sent a fleet to ask your Mole if he would care to come out and play.',
    win:'The two boats arrive at the beach from opposite sides of the paper. Both are flying on the same string. The girl and Mole swap penknives and go away to look for a tree to cut down.'
  },
  bell:{
    label:'The embassy from Qes',enemy:['bell','lamp','calf'],reward:'bell',
    ask:'A deputation of riders on painted elephants, each no bigger than a bee, has come out of your lamp. The ambassador bows. “We have been wishing for a school.” Her footmen are already unpacking their chalk.',
    win:'An elephant sketches a triangle on a slate with the very tip of her trunk. The third vertex lies at the bottom of a well. Sallow squeezes ink into the well, the ink comes out of your lamp and the first school report reaches Qes.'
  }
}
export const wards=['tax','river','feast']
export const projects={
  tax:{
    label:'Put the tax on the clock itself',needs:[['bell',2,5],['stove',0,2]],friend:'sword',
    line:'The clerk stares at the new column. “But what if the clocks get into arrears?” They never do. A baker comes in and asks for the morning off. It is already his.',
    effect:'Take 6 coin. Your right figure starts each fight with two more heat.'
  },
  river:{
    label:'Give the second river its own bed',needs:[['snow',1,5],['bell',1,1]],friend:'thorn',
    line:'You lift a little white hump out of the snow. Lark puts a mitten over the hole it leaves until the water begins to tickle. Soon there are two rivers running in opposite directions, like a pair of shoelaces.',
    effect:'A wet moat. Your left figure starts each fight with two more weight.'
  },
  feast:{
    label:'Give the guests a turn at the table',needs:[['stove',1,3],['quill',2,3]],friend:'sallow',
    line:'The plates skid from the chairs to the guests. Pate serves one dish with his own hands, standing in a crowd of women who might have been his wife. Then he goes out for air.',
    effect:'A chair to rest in. Your centre figure heals two life after each round it survives.'
  }
}
// Shared names index: these gear pieces double as diplomatic papers in Qes.
export const exports={
  wordsChess:{name:'A very small black dog',tags:'wood toy',slot:'offhand',traits:{guard:1,sight:1},desc:'A wooden piece so well carved it barks at the door. At school, send the little pieces out through the field book.'},
  wordsCup:{name:'The cup between two summers',tags:'silver vessel',slot:'charm',traits:{heart:2,focus:2},desc:'Turn the cup over and put it to your ear. Inside, a man and a woman are getting to know each other. Wear with Ek to cast Ur.'},
  wordsCharter:{name:'Charter for a school in Qes',tags:'paper book',slot:'tool',traits:{lore:2,speech:1},desc:'A school report in the shape of an elephant. Take it to the square inside the lamp.'},
  wordsFuture:{name:'Future imperfect',tags:'book paper',slot:'offhand',traits:{guile:2,lore:1},desc:'A book of events that might still take place. Keep it for an extra rehearsal before a bout.'},
  wordsInk:{name:'Ink of the conditional',tags:'ink dye',desc:'Enough unreal ink to restore one quality of the quill or print a page for a child in Qes.'}
}
