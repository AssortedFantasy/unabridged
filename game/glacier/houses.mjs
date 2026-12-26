// Each house needs a particular journey. Destinations are player-chosen and
// recorded in f.houses as route numbers, also used for the annual procession.
export const houses=[
  {
    name:'Baths',rule:'At most 3 daylight beats',
    fit:r=>r.sun<=3,
    want:'The pool keeps a little of the first winter at the bottom of it. If you take it too far into daylight you lose the cold. “We’ll go with it,” says the attendant. She is ninety and has never seen a star.',
    land:'The pool comes ashore with a breeze blowing across it and a film of frost over the attendant’s glasses. When she looks up at the sky you hear a cluck of disapproval.',
    life:['An ice bath behind the bread oven. The baker goes in still hot and very red.','The steam shoots out through the bellows in perfect rings.','A chain of bathers lies out on the shingle to reach the salt water.']
  },
  {
    name:'Conservatory',rule:'At least 7 daylight beats',
    fit:r=>r.sun>=7,
    want:'The children’s orange trees have been waiting for light all their lives. They must leaf out before their roots touch shore. Otherwise they will find it impossible to believe this is spring.',
    land:'A treetop, and then a hundred more, rise through the paper roof like green flames. People stand ankle deep in the scent.',
    life:['Loaves go out wrapped in leaves.','The boys put peel in the bellows.','The orchard moves inland at about an inch a day. The first tree has got almost all the way into a bedroom.']
  },
  {
    name:'Mourning house',rule:'Exactly 3 turns over the lip',
    fit:r=>r.flips===3,
    want:'The mourners wish to come back once more, if only for an instant, to look at the water going over their old neighbourhood. Promise them light, darkness and light again.',
    land:'Dozens of silk ribbons, wet at both ends, trail after the hearse. Out from the coffin steps a very tall pale man. “One more,” he says. “I’d like to see that again.”',
    life:['The mourners bake each other’s names into buns while there’s time.','An old woman on the whistler’s staff sends long reports down to the dead between beats.','Every morning the pale man goes to look for a particular five seconds on the beach.']
  },
  {
    name:'School',rule:'Arrive by beat 9',
    fit:r=>r.e<=9,
    want:'“We can let them miss double sums.” The woman in the gold mask hands you the timetable. “They’ve missed five months of dancing. Try to get them there by noon.”',
    land:'Without saying a word the children form two long lines. They are good. They hardly touch the ground. The fiddler plays through tears.',
    life:['The baker teaches fractions with a wet dough knife.','The school has got the bellows down to three boys and a pair of mules.','On the beach the children have caught and eaten two generations of the jumping clam.']
  },
  {
    name:'Surgery',rule:'At most 6 beats in transit',
    fit:r=>r.e-r.a<=6,
    want:'An operation goes on behind screens. You have six beats before the powder wears off. The surgeon holds her wrist out for you to count the pulse of her patient through her fingers.',
    land:'In the silence after the runners stop, someone behind the screens sneezes. A bucket clatters to the ground. The surgeon leans out and gives you a terrible bloodstained smile.',
    life:['The surgeon makes her own hot poultices here. They smell of aniseed.','A new pipe from the bellows keeps a chest moving up and down on the table.','The surgeon’s apprentices go out ankle deep and bring up their forceps full of pearls.']
  },
  {
    name:'Old Treasury',rule:'At least 8 cave beats',
    fit:r=>r.night>=8,
    want:'Eight beats in the dark to get the lead seals off a thousand sacks of coin. “What did you think? We were going to take the old taxes with us?” The porter passes round a bottle of something very sharp.',
    land:'The coffers wash up empty. Coe shows you her fist. Between the little fingers you can see a glimmer of gold.',
    life:['The porter is teaching the bakers to count in flour instead of pence.','In a hut beside the bellows a tiny girl signs for her share of the common fortune.','The beachcombers are digging up rotten sacks. Nobody wants to pay for what is in them.']
  },
  {
    name:'Pigeons',rule:'Launch at beat 7 or later',
    fit:r=>r.a>=7,
    want:'There is one bird still out. It carries a wedding present for the keeper of the press and his new husband. A thin ring of brown paper with all the names of the neighbours written on it.',
    land:'Almost every bird gets up at once and goes round and round the keeper. On the ground two young men read something together in silence.',
    life:['Fat pigeons watch the griddle.','The loft can feel the bellows fill before you can hear it. The whole roof empties at once.','The keeper throws crumbs on the water and the birds go out to meet them like little ships.']
  },
  {
    name:'Cable gang',rule:'Cross Horse in a single beat',
    fit:r=>r.d===r.b+1,
    want:'The men who took down the iron sun have only an arm’s length of chain between them. Pull hard and you might get the whole crew across the fast current in one go.',
    land:'The iron sun hits the shore, bounces once and comes to rest in a cradle of crossed boots. A chorus of very deep voices rises from the ice.',
    life:['A loaf the size of a door is turning slowly under the sun.','They’ve put the sun on wheels. The works starts up before daybreak now.','The iron sun is down on the beach drying out nets.']
  },
  {
    name:'Coe’s caravan',rule:'Stay on Cloud at least 4 beats',
    fit:r=>r.b-r.a>=4,
    want:'Coe wants to be on the slow ice long enough to walk down the line of caravans and shake hands with her father. It is four years since he sent her to work.',
    land:'The little caravan rolls to a stop with one hand hanging out of the window. Coe takes it in her own two hands, lifts it gently and puts it back inside.',
    life:['Her father has taught her the trick of sleeping on a cooling oven.','Coe goes to school with the whistlers. She has a small bellows of her own.','On the shore Coe has set up her own business painting the names on boats.']
  }
]
