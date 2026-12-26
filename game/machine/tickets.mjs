// Each ticket is a strip of rooms in alphabetic order. plan is a witness
// for rescue AND property, used by the creasing foot and by the replays.
export const tickets = [
  {
    title:'The breathing lesson', person:'Sen', part:'wing',
    story:'A woman in a yellow bath cap pounds on the glass of A. She blows a bubble and writes on the inside of it with her tongue. “PUT MY ROOM AGAINST THE WAY OUT.”',
    rooms:['Sen','piano','wall','exit'],ports:'+=.=',
    goals:['AD'],extra:'BD',plan:[1,1,1],
    tip:'The roof of A has a hatch. Put it on the roof of D. One fold over at 2 will do. The piano takes more work.',
    saved:'Sen comes out of the wringer at a run. There is a moment when her legs are full size and the rest of her fits in a tea glass. She spends rather a long time sitting on the flags afterwards. You rub her back with a towel.',
    property:'A little piano without keys. Put your cheek against the lid and remember a tune. A big, warm sound fills your skull.'
  },
  {
    title:'Separate wash',person:'Oro and Pip',part:'foil',
    story:'Two more passengers. Oro is a man made of oil. Pip is his wife, an open gas flame in a stone can. They used to meet at the dividing window of a quarantine ward. Keep their passages separate.',
    rooms:['Oro','Pip','wall','window','kiln','tank'],ports:'--.==-',
    goals:['AF','BE','A!B'],extra:'DE',plan:[-3,1],
    tip:'Tuck the left half under. Floors touch floors. The window can come along in the kiln.',
    saved:'Pip turns down to nothing until Oro is well clear. Then the whole room roars blue. Oro prints his palm on the dividing wall. On your side a soot print appears in exact agreement.',
    property:'You mount their old window in a hole between two changing booths. They take turns steaming up the glass and drawing one another’s faces.'
  },
  {
    title:'The bends',person:'Pell',part:'lung',
    story:'A diver made of bubbles. She was at work on the seabed when the world went flat. On her way to A she must pass the scrubber and THEN the pressure bath. Spare her one of those and she will go through you like buckshot.',
    rooms:['exit','squid','trap','bath','scrubber','Pell'],ports:'++====',
    goals:['FEDA'],extra:'BCF',plan:[2,-2,1],
    tip:'Passages read either way. Build little stacks before you join them. Watch which side of D faces out.',
    saved:'The bath winds down from a shriek to a kettle’s whistle. Pell settles on the wet floor in a single delicate mound. You fetch her a bowl. She asks you to empty it into the sea.',
    property:'On the way down the sluice, the squid busily checks its eight wristwatches. The least of them has lost only four million years.'
  },
  {
    title:'The ration thief',person:'Yal',part:'snare',
    story:'Yal occupies two rooms. His smaller half stole an egg in a famine year. They fitted a stomach to each half, put a distance of three miles between them and gave the larger half a job in the gaol. Bring the prisoner past the latch. Keep him off the live fence while you ground it.',
    rooms:['Yal','egg','nest','latch','earth','fence','warden'],ports:'--==++=',
    goals:['ADG','EF','A!F'],extra:'GCB',plan:[-2,3,1],
    tip:'Anchor the latch on the floor first. The prison eats current until earth touches fence.',
    saved:'The two halves exchange a stiff little bow and zip themselves together. They have had time to come to an arrangement about the egg. “Every second Wednesday,” says Yal. “Even in a short month.”',
    property:'A long crack runs down the egg. A good hundred little silver crabs scuttle out and make for the drains. Yal goes out after them on all fours, laughing.'
  },
  {
    title:'The crossing',person:'Grandmother Six',part:'motor',
    story:'The hull was alive. It let its passengers call it Grandmother Six. Piece together the blood vessel from F through the heart to E, and the voice from H through the reed to D. Keep the blood out of the reed.',
    rooms:['heart','vein','reed','mouth','gill','blood','pipe','voice'],ports:'===+++=-',
    goals:['FAE','HCD','A!C'],extra:'G=C',plan:[-1,2,-4,2],
    tip:'A single wall can have a hatch above and below. The pipe has to touch the reed directly for music.',
    saved:'“Oh, YOU,” she says. Grandmother Six recognises the laundrywoman’s scalded hands. “You came to put snow on my engines.” The laundrywoman, born thirty years ago in Copper Delve, begins to shake.',
    property:'Six sounds her departure call. From somewhere among the flues a whole line of sisters answers, each in a slightly different key.'
  },
  {
    title:'Night school',person:'Tack',part:'scope',
    story:'A pair of night schools ran classes for the stars. The light of their pupils is still coming in. Give each school its own telescope. The younger pupils need an open sky to study iron. The older stars can have their lesson in dying indoors, but Tack would like one last look at them.',
    rooms:['old','scope','iron','pointer','scope','young','bell','death'],ports:'++==++==',
    goals:['AHB','FCE','A!C','^E'],extra:'^B',plan:[4,-3,1],
    tip:'An upward view means last in its stack. The arrow on the room only shows which way its roof points.',
    saved:'A figure in a heavy lead coat steps through the wet sheets. “We had a little trouble with the last class,” says Tack. “Three of them have gone out early.” There are sunspots all over his hands.',
    property:'Tack’s pointer is thin enough to slip between the letters of a book. Run it down a paragraph to let in a little daylight.'
  },
  {
    title:'Ballast',person:'Aunt Ok',part:'keel',
    story:'The ballast has the right to a trial. Bring its defence through the interpreter. Send the sentence through the appeal chamber, on a separate line. The accused weighs more than the Eastern Range. Keep it underneath everything in its stack.',
    rooms:['key','gate','oath','defence','lock','appeal','sentence','interpreter','Ok'],ports:'=-=-====-',
    goals:['IHD','GFB','G!I','_I'],extra:'G=A',plan:[-3,2,-1,-2,1],
    tip:'The interpreter can speak through the oath room. Get the ballast under the interpreter with the last tuck.',
    saved:'Aunt Ok wins release on the grounds that she is already free. You watch the loose change and scraps of iron start sliding in long loops around the black pebble in the judge’s tray.',
    property:'The key comes out on a long tether. Ok sends it round and round and round at the end of the string. “I have always wanted a moon.”'
  },
  {
    title:'Hot and cold',person:'Din',part:'prism',
    story:'Din used to pour the sea back into the world after repairs. He has a hot pipe and a cold pipe. Both taps must be out on top. Bring the hot water by way of the pump and still, the cold through the ice. A short between the two could cook a species.',
    rooms:['ice','filter','pump','hot tap','still','boiler','cold tap','snow','brine'],ports:'===-==---',
    goals:['ICED','HAG','H!I','^D','^G'],extra:'H=A',plan:[-4,-3,1],
    tip:'Fold four rooms underneath first. Leave yourself two stacks with taps on the upper surfaces.',
    saved:'Din comes through the rollers in a blue paper suit. He offers you his hand. You take it. For a moment your wrist is in the Atlantic of a planet that has never been here.',
    property:'Snow goes straight into the ice shed. Din takes a little in his hand and shakes it into the boiler. It rattles, spits a wet screw onto the tiles and begins to make rain. Black grit washes off the windows. You can see all the way to the bottom of the sky.'
  }
]
