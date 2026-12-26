// Offcuts once served as the nerves in Ard’s spinning jennies. The names are
// remembered by the Hall, including the names of workers lost to friendly fire.
// A foe is [name, room, facing clockwise from north, spin, stitches, shot].
export const wards={
  pin:{
    name:'The pin house',you:'K',gate:'H',homes:'F',turns:3,free:1,
    foes:[['Purl','G',3,1],['Weft','D',3,-1]],
    text:'A small woman clad in all the odd gloves ever lost in the palace has run out screaming into the road. She calls herself Sedge. She has never owned a hand. “In there! Those are my sisters! The machines have got their fingers in their heads!”\n\nOn the floor of the pin house two women revolve slowly, each pointing a steel finger out in front of her. A red line along the boards shows you just where the needle will go.',
    hint:'Pick Purl, then push east to H. The gate strips off her machine. See if you can get Weft through as well. A loan body can walk diagonally.',
    close:k=>'Sedge lays out all her gloves on the front step. '+(k.saved.length===2?'There are enough matching pairs for the three sisters. Each slips a little house key into the thumb.':'She picks out one pair in a faded mustard colour and stuffs the right one with wool. “Here. Your own hand. You can keep it.”')
  },
  school:{
    name:'The school on casters',you:'F',gate:'A',homes:'CH',turns:4,keep:'Nib',kind:true,
    foes:[['Nib','J',0,1,3],['Pen','D',3,1,2],['Wash','K',3,-1,2]],
    text:'The children have run this school since before the river came. Their teacher is six separate boxes, with a human voice, and on wet days the locks swell shut. Her shortest pupil Nib is trapped in a spinning frame. Pen and Wash have started to copy him.',
    hint:'Bring Nib up through F or over through I. Move off the line after you send him. Pull a shooter off target by swapping places with it. Nib must escape, Pen and Wash only need to survive.',
    close:k=>'When the last drawer slides open the teacher lets out a great breath. Nib gives her his answer. “Seven,” he says. “You shall have a star,” she says. “I can’t remember the question.”'+(k.saved.includes('Pen')?' Pen takes down the whole lesson in an exquisite cursive.':'')
  },
  roof:{
    name:'Weather over the tall nest',you:'F',gate:'L',homes:'BG',turns:4,empty:true,wind:[1,2,1],
    foes:[['Sleet','C',3,-1],['Gale','E',1,1,2],['Dust','J',0,1,3]],
    text:'A coarse net moves across the roofs. The old pilots used it to catch falling houses. It has caught the weather workers instead, one in each of its three knots. You could break the knots. You could let the wind do the work.',
    hint:'Let Sleet drift east and then south. Dust can catch the first gust too. Clear a path for Gale by moving yourself out of F. The wind moves the leading edge first. You and the houses block it.',
    close:k=>'The net sags, then lifts. '+(k.saved.length===3?'A succession of fine days, running right through the rainy season. No one has the heart to call the workers down.':'It will rain all week in the upper part of the lung. The orchard people put their buckets out.')
  },
  oven:{
    name:'A walk through the kiln',you:'E',gate:'C',homes:'AG',turns:4,chimes:'BL',
    foes:[['Pot','D',2,1,2,2],['Coal','J',1,-1],['Milk','H',3,0,3]],
    text:'An old woman from Nine Chimneys wants to know whether you have ever made porcelain. She opens a door onto a long street of white men and women climbing one at a time into a fire. “Walk it both ways. Ring the two little bells. If the door won’t open pull the bell-pull a second time. It sticks.”',
    hint:'You must walk onto both bells yourself. Changing places with a shooter rings the bell too. A bell under a shooter is marked ♫. Pot’s gun hits for two. Milk never turns unless you make her.',
    close:k=>'The white people come out brown as new bread. At their feet lie the moulds they were poured into. '+(k.saved.includes('Milk')?'Milk chooses one in the shape of a goat and turns it into a lamp.':'“How long do we last now?” the first one asks. The old woman shrugs and holds out a plate of buns.')
  },
  mirror:{
    name:'The chapel of receipts',you:'G',gate:'E',homes:'DI',turns:5,free:2,jump:'BKFA',
    foes:[['Palm','A',2,1,3],['Heel','F',1,1],['Eye','K',0,-1,3],['Nose','L',0,0,2,2]],
    text:'A receipt is a long scarlet slip of paper given to a limb when someone claims the rest of its body. The chapel is so full of them that it has become a kind of forest. At every toll of the bell an ear opens briefly in another tree.',
    hint:'An opening gate takes anyone already there. Get Heel through E, then let Eye stay on K until it opens. Mind the long shot up the right hand wall.',
    close:k=>'The ears turn to listen. All over the city men and women who gave up looking for a lost part years ago begin to get very warm on one side. '+(k.saved.includes('Palm')?'Palm holds the ear open for another hour, long enough for the last petitioner.':'The forest is a little thinner now.')
  },
  loom:{
    name:'At the engine of belonging',you:'F',gate:'G',homes:'AJ',turns:5,keep:'Sedge',empty:true,wind:[3,0,1,2],
    foes:[['Sedge','L',3,1,3],['Lord','D',3,-1,2,2],['Coat','K',3,1],['Aunt','B',2,1,3]],
    text:'Sedge has asked the great jenny in the wall to make her a hand of her own. To judge by the blood on the treadle she has asked more than once. The old lord of the colony turns toward you on a pair of spindly legs. “What if we put the parts together all wrong?” he asks. His coat aims at your head.',
    hint:'Sedge goes west with the wind and north on the next gust. Keep G free. If you want a peaceful victory, use your own body on the gate to Trade places with one captive after another.',
    close:k=>'Sedge comes through the gate with one thing she never had before. An ordinary empty palm. She examines it from every angle. Somewhere in its lines there is a letter addressed to you.'+(k.saved.length===4?' The lord of the colony is trying to stand still. He feels he ought to give a speech, but the coat has gone home with all his notes.':'')
  },
  sunday:{
    name:'Seven bells in a week',you:'I',gate:'E',homes:'FL',turns:5,chimes:'ABCD',keep:'Pip',kind:true,jump:'GKJE',
    foes:[['Pip','H',0,1,3],['Spoon','B',2,1,3],['Crumb','D',3,-1,3],['Cup','G',1,0,3]],
    text:'At the foot of the chapel stairs there is a little door opening on a Sunday. Four new bells have been put up above it so that a visitor from a very small village can tell when to go home. Pip the hen has got in among the casts. The women have made her a very tall pair of legs.',
    hint:'The gate will move to J after three volleys. Lead Pip there or arrange a trade through the current gate. A springy body helps in reaching all four bells. No broken casts on a holiday.',
    close:()=> 'Pip comes home with a round white egg. Mardy examines it against the light. “Come along in, all of you. Breakfast is laid.” On the side of the egg someone has traced the shape of a little door.'
  }
}
export const chapters=['school','roof','oven','mirror']
export const firstCast=['bark','hooks','reed','thorn','bladder']
export const group='The unworn choir'
export const friends={
  haze:['Sedge’s glove','Block 4 damage to your cast this volley.'],
  hook:['Sunday daughter','Take one captive straight to the gate from anywhere.'],
  print:['The clockmaker','Stop all automatic turning for the rest of a fight.'],
  bell:['Nursery companion','Spin every gun half a turn.'],
  house:['Barge carpenters','Add 2 to the ward’s life.'],
  key:['Red riders','Gain an extra command this round.']
}

