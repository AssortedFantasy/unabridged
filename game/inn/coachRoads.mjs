// Stones are mile numbers. | stop cleanly, x pass without stopping,
// + lay-by, * public house. A marked fork is a compulsory stop.
export const roads=[
  {
    name:'The wash-day run',length:12,beats:7,min:2,
    map:{2:'+',4:'|',5:'x',7:'*',9:'+',10:'x'},
    open:'The horses lean forward. The old fox sign comes down in the shafts and trots alongside them. Nettle shows you the new arrangement. “We sent eight people to watch the Towers play on Saturday. Paid for eight beds and seventy drinks. I thought we might take the house.”',
    close:'On the last rise you see the tops of the towers go past below you. By the time you find a place to draw up it is half-time. You open the side of the coach. There is an instant queue.'
  },{
    name:'The winter herd',length:17,beats:8,min:2,stop:6,pair:['net','oat'],deed:'foxes',
    map:{2:'x',3:'+',5:'|',8:'x',9:'*',11:'+',13:'|',15:'*'},
    open:'Oates has taken to laying a fourth place for breakfast. He pours the milk in a dish. Behind the coach in the wet road are three parallel rows of little prints.',
    secret:'Nettle sets out a bowl beside his. This time, he tells her exactly what the hillside cost.',
    scene:'On the hill above the road a hundred white foxes stand perfectly still. The smallest has an antler through a buttonhole in a green hunting coat. The sleeve is slowly filling with snow. Behind you the hounds give tongue.',
    choices:[
      ['Draw the pack onto the coach','Spend 1 frame. Future trips start with a guard.',
        'You hang a twist of wet fur from the tailboard. They come up in twos and threes. Oates pitches a carved boar out the side and they scatter like pins.',
        'The little vixen has run all the way with you. Next time the hounds come she will take the fore seat, where she can help you pick a road.'],
      ['Give them the old sign','Lose 2 steam. Future trips start with 2 extra steam.',
        'The painted fox steps down. You watch it fold itself up small enough to slide inside the coat. Someone in green stands and blows the horn for home.',
        'Every spring a little company in green coats comes to paint the sign from memory. Each new fox has more legs than the last.']
    ]
  },{
    name:'The road under the water',length:18,beats:9,min:3,stop:7,pair:['lin','jaw'],deed:'bell',
    map:{1:'+',3:'x',4:'|',6:'*',9:'x',10:'|',12:'+',14:'x',16:'*'},
    open:'The West Span is underwater again. The low road runs dry underneath it, inside a round tube of air that shrinks a little each time somebody says something above a whisper.',
    secret:'Linnet and Jaw know the note that will open the air. He puts his mouth to the back of her head and she sings it for him.',
    scene:'A school of little bronze fish come up to the air. Some have the hair of horses, some the faces of people you know. With every breath one of them mouths a different word. Jaw recognises his own name in the shoal.',
    choices:[
      ['Pour your fuel on the water','Spend 2 steam. On future rides lay-bys also replace a guard.',
        'The oil makes a great round lens. On the other side an enormous woman holds her thumb and finger together. Through the gap you can see the whole bridge, very small.',
        'Nobody has to shout to be heard under the bridge now. On still days you can hear the baker three miles away counting out his change.'],
      ['Run the axle along the ribs','Take 1 frame damage. Gain one permanent frame.',
        'Thrum, thrum, thrum. As you scrape one side on the great ribs that hold up the river, a voice in the wood starts keeping the beat.',
        'On the return journey Jaw finds the end of a long rib on the step of the coach. He puts it under the seat to take the weight. He sits there the whole way home.']
    ]
  },{
    name:'The wrong birthday',length:19,beats:9,min:2,stop:5,pair:['ros','reed'],deed:'twins',
    map:{2:'*',3:'|',7:'x',8:'+',10:'|',12:'*',13:'x',15:'|',17:'+'},
    open:'A blast of toy trumpets at every mile. They have built a child’s palace out of sugar. Today an adult is to go inside and sit on a very little throne. There is some uncertainty as to which adult.',
    secret:'Somebody has already put two small chairs on the dais. Rosamund covers her mouth with a handkerchief to keep from spoiling it.',
    scene:'The road divides before the sugar gate. On one branch a long procession of stiff clothes, on the other the servants of Tern House having their one day off. Behind you the windows of the coach have steamed up from the inside. A finger draws a crown.',
    choices:[
      ['Break through the cake','Spend 1 frame. Future public houses give 2 extra coin.',
        'The coach goes through the white wall like a hot knife. Every child in the county comes down with a spoon. The people on the little thrones come down too.',
        'A new clause appears in the terms of service at Tern House. Once a year the entire staff may take the day off to destroy a palace.'],
      ['Lend the best clothes to the servants','Spend one beat. Future trips have an extra beat.',
        'For the next mile you drive through a rain of falling breeches and brass buttons. The two parties pass each other. A surprised footman is addressed as Your Majesty.',
        'A cook from the great house is made responsible for opening the gate on match days. He keeps it open till he sees the coach.']
    ]
  },{
    name:'The third oar',length:20,beats:10,min:3,stop:8,pair:['war','pet'],deed:'oar',
    map:{1:'x',3:'+',5:'*',6:'|',10:'x',11:'+',12:'|',14:'*',16:'x',17:'|',19:'+'},
    open:'A boat is keeping up with the coach. There is no river here. In each field the wheat folds neatly back as the prow comes through it, then straightens. There is an empty bench amidships.',
    secret:'Petrich and Warril sit side by side. They watch the seat go past. “I do miss the work,” says one. “God, so do I,” says the other.',
    scene:'The third oar is on the wrong side of the boat. Each time the oarsman pulls, a man in a different field turns round. All over the valley people are looking for the one person they used to work with.',
    choices:[
      ['Row the coach alongside','Spend 2 steam. Gain a free wash of both mugs per trip.',
        'The crew row hard together until both vehicles are at a standstill. The oarsman climbs aboard with his oar under one arm. “Well?” he asks. “Who’s willing to learn?”',
        'On winter nights the kitchen fills with people teaching one another the slow trades. Making a wicker fence. Holding a boat still.'],
      ['Build a little jetty in the field','Spend one beat. Galloping now costs 1 steam.',
        'You take up the footboards and run them out over the corn. A dozen old workmates step off the land into the boat. They pick up the long blades and get down to it.',
        'From now on the ploughmen leave a narrow strip unsown along the side of the road. In a good wind you can hear the oars of the evening boat pulling you along.']
    ]
  },{
    name:'The moving day',length:24,beats:11,min:3,stop:12,
    map:{2:'x',3:'+',5:'|',7:'*',8:'x',10:'|',13:'x',15:'+',16:'|',18:'*',20:'x',22:'|'},
    open:'The kitchen hearth comes away in one piece. Each person in the taproom takes hold of the leg of a chair or the corner of a table. At the back, where the floor used to end, a little country road unfolds.',
    scene:'Halfway there, the great sign turns of its own accord. Through the windows you see all the places you have been. Each contains an inn. At each door there is someone with their hand up to knock.',
    choices:[
      ['Take on the whole queue','Take 1 frame damage. Open a travelling kitchen.',
        'The passengers get smaller and smaller till there is room for all of them. Nettle starts cutting bread into little cubes. “Make me a pan of gravy as big as this table.”',
        'Now you can take a bit of the kitchen with you. If you lay the tablecloth just so the stove will still be alight in the middle of it.'],
      ['Set a table at every door','Spend a beat. Give the coach permanent beds.',
        'You send every table out, even the little one inside the privy. In one house a woman puts her head down on her arms and sleeps for the first time in days.',
        'Now in the quiet hour after lunch, wherever the coach is passing, you may see the shadow of a spare bed pull alongside.']
    ]
  },{
    name:'The away end',length:22,beats:10,min:3,stop:11,
    map:{2:'+',4:'|',6:'*',7:'x',9:'+',13:'x',14:'|',16:'*',18:'+',20:'|'},
    open:'The supporters have taken the roof off and laid it flat across the seats. You have to climb over nine rows of waving hats to get at the reins.',
    scene:'The other coach stands in the road. The front axle has driven up through the floor like a tusk. From the broken window a small boy politely asks how much further it is to the match.',
    choices:[
      ['Tow the opposing stand','Lose 2 steam. Both stands give you a fourth shout in away matches at Nine Shutters.',
        'The whole of the roof turns round to face backwards. For three miles they insult the folk behind them with great precision. Then everybody changes places and the other end gets a turn.',
        'They come by for supper after the match, six abreast. In the morning the two stands are still arm in arm.'],
      ['Play the deciding point here','Spend one beat. Change the serve twice per away match at Nine Shutters.',
        'A shutter is chalked on every wheel. A county rolls up its sleeves. The boy gets first serve, misses the coach entirely and hits the church.',
        'At the coach house there is a new rule. Any place the wheels stand still for long enough is home ground.']
    ]
  }
]
