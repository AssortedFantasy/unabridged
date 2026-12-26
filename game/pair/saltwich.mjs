// Four roads, in order from the water to the crest. The second letter of an
// address is a second oath the passenger is willing to accept. Order is stable.
export const roads=[
  ['The Strand',3,'Shore','A long row of coloured bathing huts comes off its moorings and sails in single file out of the bay.'],
  ['Soap Lane',6,'Lane','More lather than water, rising now between the trees. A flock of very clean ducks goes past.'],
  ['The Walk',9,'Walk','All the ropes on the long walk stand up on end like harp strings. For a moment you hear a great foolish music.'],
  ['Lamp Hill',11,'Hill','The water rises over the top of the lamp. It stays alight. Half the fish in the sea have gathered to look at it.']
].map(([name,limit,short,surge],i)=>({name,limit,short,surge,i}))
export const promises={H:'a home',W:'work',P:'passage'}
export const provision={H:'wood',W:'cloth',P:'rope'}
// Each recovered trunk has its owner's story, an export and a partner to find.
export const folk=[
  ['Dot','HW','the bathing woman','the ticket roll','cloth',6,
    'A broad woman arrives with a floating chair round her middle. “Do I have to give mine back now?”',
    'Dot is the last person alive to know which hut was turned to face the sea the day King Alec went bathing. She checks the number on the ticket.'],
  ['King','P','the runner','a brass shoe','iron',8,
    'He comes running up the table so fast that he reaches the other end before he realises he’s dry.',
    'King used to run the mail along the beach. The shoe on the left foot made a noise you could hear all the way inland. “Somebody loves you,” people used to say when it went past.'],
  ['Fife','WP','the knife grinder','a wheel of blue stone','ore',14,
    'Fife is clutching an enormous pair of scissors. “Hold still,” she says, and cuts herself a breathing hole in the tablecloth.',
    'A promise to sharpen anything for a penny almost ruined her when the navy came in. Now she keeps a careful list of exceptions. Ships. Icebergs. The wit of fools.'],
  ['Neddy','H','the sand artist','a mould of a sleeping face','salt',11,
    'A child made of yellow sand sits in the chair. It sneezes. Underneath, a middle-aged gentleman is apologising for the mess.',
    'The model never came back to see the finished work. Neddy kept it smooth for forty summers by starting again every day at low water.'],
  ['March','H','the keeper of the bath','a copper tap','ore',15,
    'A slight woman in wooden shoes takes down the names of everybody present. “Anybody know whose afternoon it is to have a bath?”',
    'The hot tap in that bathhouse ran cold for twelve years. Nobody complained. March heated towels behind the stove and wrapped the bathers like babies.'],
  ['Samphire','PW','the dyer','a book of recipes','ink',12,
    'A blue hand comes out of the air and prints a mark on your chest. “Sorry. I’ve been holding on to the bottom of a vat.”',
    'Six generations of women have tried to write down the colour of a fresh bruise. Samphire thinks she has it at last. The trick is not to put it in sunlight.'],
  ['Willow','W','the umbrella mender','a rib of whalebone','wood',0,
    'Rain comes in with Willow. It stops very suddenly as he turns his hat inside out.',
    'A royal commission for an umbrella that could cover two people, neither of whom must be seen, was paid for with a purse of very old gold. Willow spent it on a pair of wedding rings.'],
  ['Hester','PH','the soap widow','a clockwork heart','oil',9,
    'The room fills with a very expensive smell. “A lady came into the works last week and said it brought her out in hives. Will I see her again?”',
    'Hester lent a travelling showman a tub of soft soap. He left her a mechanical heart against his debts. She has kept it wound ever since.'],
  ['Badger','W','the rigger','a wooden leg','wood',1,
    'A man with one bare foot comes down on a chair. “Stone me, I think I’ve left the other one behind.”',
    'Badger had the sea routes cut in relief on the calf of his spare leg. In bad weather he would sit up on the bench and let the men learn them with their fingers.'],
  ['Gil','WH','the singer','a judge’s wig','cloth',7,
    'Gil is holding the last note of a song. Everybody waits to see how long he can manage. It is quite a while.',
    'After the trial Gil gave up the law and sang comic songs on the docks. During the last verse the crowd would demand he put the wig on backwards.'],
  ['Ora','P','the bookmaker','a purse of oyster shells','salt',13,
    '“New odds,” says Ora. “Three to two against that chimney still being there in the morning.” She looks out of the window. “Five to one.”',
    'Ora will still honour a wager settled in shells. She knows the valuable ones by the very small letters scratched on the inside of the hinge.'],
  ['Pens','HW','the rope spinner','a letter in a bottle','ink',3,
    'An old woman falls out of three hundred yards of tarred hemp and points accusingly at the nearest man. “Where have you been?”',
    'Pens made ropes for the bathers to hang on to. She knows by the cut of your hands whether you’re frightened of deep water.'],
  ['Gwen','PW','the glass maker','a dark lens','ore',5,
    'A little round woman sets down a blowpipe, takes a tremendous breath and sneezes a never-ending shower of green stars.',
    'The lens lets you see a town from further away than its light travels. It is scratched exactly where a woman with blue hands is waving.'],
  ['Cap','H','the bell boy','a list of debts','ink',10,
    'An elderly gentleman in a tight red jacket takes off his hat. There are three eggs under it, each a different size.',
    'Three kinds of interest, three kinds of debt. The only one Cap refuses to forgive is a very small wager on a bird that came home without its tail.'],
  ['Prune','HP','the school cook','a great wooden spoon','bread',2,
    'Prune stands up very straight and says “Dinner is served.” She sits down again. The catching in her throat gets worse and then better.',
    'On the bottom of the spoon is a mark for every child who learnt to cook at that long table. You can just make out an F, cut with a very sharp knife.'],
  ['Adair','W','the lamp man','a jar of hot coals','oil',4,
    'An elderly sailor sits back in the chair and shuts his eyes. “If you’re here to tell me the light’s out, I know.”',
    'A man who tended a flame for fifty years said he never wanted to see fire again. What he actually did when he retired was put his hands above a warm red glow and fall fast asleep.']
].map(([name,accept,trade,trunk,item,pal,arrival,story],i)=>({name,accept,trade,trunk,item,pal,arrival,story,i,lane:i>>2}))
export const meetings={
  0:'Dot and Willow check the numbers on the tickets and on the umbrella. “He paid us twice,” says Dot. Willow gets out a little bag. “That’s why I’ve got two more rings.”',
  1:'King guides Badger’s hand over a map. Wet sand, hard sand, road, water. They run a finger over the place where the road breaks off.',
  2:'“I told you to eat the parings,” says Prune. “I did,” says Fife. “I wouldn’t have come back for seconds if you didn’t make me.”',
  3:'“You were asleep,” says Neddy. Pens shows him the letter in the bottle. It begins, I AM PERFECTLY AWARE THAT YOU ARE LOOKING AT ME.',
  4:'Adair says he tried to get a pipe through from the lamp to the bathhouse. March takes off her wooden shoes and warms her cold feet under his coat.',
  5:'The two women spend a morning trying to get a blue thumbprint out of a sheet. At noon they turn the sheet round and put a green star in the other corner.',
  7:'Gil gives Hester a purse full of copper. “For the soap.” She hands it back again. “For the next song.”',
  10:'Cap reaches up, removes a feather from Ora’s bonnet and compares it with one in his pocket. “You raced the same bird coming and going.” She holds out her hands for the cuffs.'
}
export const peopleIn=ids=>ids.map(i=>folk[i].name).join(', ')
