// Indices are permanent. Names, trades, two favourites, one refusal, first evenings.
export const folk=[
 ['Ando','boatwright with twins','soft smoke','sharp','Two babies sleep nose to nose in the basket under his chair. He eats standing up and sways.','“Their mother builds the boats now. I keep making little things for the boats. Doors for the cupboards. Doors for the doors.”'],
 ['Bina','lamplighter','smoke crisp','green','Her cuffs are shiny to the elbow. She claims the seat from which she can keep an eye on three different flames.','“There’s an old beggar at the Water Steps who can put out all the lamps down his side of the street in one long breath. Been asking for lessons.”'],
 ['Cor','printer’s devil','crisp sweet','rich','He rolls his cuffs to show off a new tattoo of a lower-case g. The elegant tail turns at the wrist.','“Every year I give my mother a dreadful novel for her birthday. I have to bind it myself. The pages they let me have are all loose.”'],
 ['Dulcie','retired bath attendant','sweet soft','crisp','She wears a bathing cap embroidered with glass carp. A cup of very hot water eases her hands.','“The great ladies used to say I had wonderful hands. They’d ask me to rub their feet on the way home, in the cart, off the clock.”'],
 ['Ebb','toll lawyer','sharp rich','soft','Her casebook props up the short leg of the table. She knows exactly where Sefe used to keep the clean towels.','“When we were little we thought the black seeds in a water pear were someone’s teeth. I’ll still pick them out. You?”'],
 ['Fara','oyster seller','green sharp','smoke','White scars ladder both thumbs. She has come straight from work with a purse full of tiny violet crabs.','“I carry them round till the tide turns. Chuck them in too soon, they’re back in the baskets by morning.”'],
 ['Gil','shadow player','rich spice','sweet','He brings a white glove for the hand that works the queen. All the soldiers come from the other one.','“I used to work with my wife. Now she plays all the paying houses. The children throw apple cores at me in the park but it keeps my eye in.”'],
 ['Hedd','landlady and potter','spice green','rich','She travels the whole length of the room touching the walls with the flat of her hand. Checking for damp.','“Sometimes I go round with an empty rent bag just to have someone to talk to. People keep finding reasons to be out.”']
]
export const ids=folk.map((_,i)=>i)
export const name=i=>folk[i][0]
export const names=a=>a.map(name).join(', ')
export const key=(i,j)=>i<j?''+i+j:''+j+i
export const taste=i=>folk[i][2].replace(' ',' or ')+', skips '+folk[i][3]
export const cords={
 '01':['How to get the twins to sleep','Bina has a lamp that takes an hour to go out. Ando builds her a little turntable for it. Across two low ceilings the same slow school of fish goes swimming.'],
 '02':['A book for babies','Cor brings his blocks in a sack. The twins get as far as R before putting one in a mouth. R is a fine letter to cut a first tooth on.'],
 '03':['An offer of help','“I’d love to hold a baby,” says Dulcie. “I can’t lift one.” They settle it. Every time Ando wants a bath he’ll bring a baby down and lay it in her lap.'],
 '04':['The ferry exemption','Ando shows Ebb his bill for taking the babies over the water. She keeps it. According to the ferryman’s own schedule, anything that travels two to a basket is eggs.'],
 '05':['What the boats cost','Fara sketches the curve of a little oyster boat in the spilled salt. Ando prices every bit of it. She smooths out the salt. “Do it again without the paint.”'],
 '06':['Hands behind a screen','Gil shows Ando how to make a great black wolf on the wall with just the one hand. For the dark hour between feeds.'],
 '07':['Water coming through','Hedd has been blaming the twins’ washing for the leak. Ando gets her to feel the fine spray coming from a pinhole in the pipe. She puts his next rent back in his pocket.'],
 '12':['A bit of night work','Cor borrows a street lantern for the all-night print run. Next morning every lamp in the court has a clean little paper collar with directions to the privy.'],
 '13':['A long walk back','Bina learns where the bath women go after work. She moves a lamp from outside the mayor’s stable to the narrow turn above the water.'],
 '14':['Unpaid oil','Ebb reads the small words at the foot of Bina’s contract. “They pay for the oil. They owe you seven years of oil.” The lamp on your table burns all night.'],
 '15':['The shell lamp','Fara produces an oyster as big as a shoe. Tilt it so and the nacre throws the light all the way up the chimney. Bina takes it home wrapped in her scarf.'],
 '16':['A cheap moon','Bina punches a waning moon through a scrap of tin. Gil tries it out on the wall. His queen takes off her crown and goes for a swim.'],
 '17':['Up on the roof','They were lovers once. You learn this from a dispute about which of them it was who dropped the other one’s best boots down a chimney.'],
 '23':['The borrowed ending','Cor is missing the last leaf of a novel. Dulcie, who read every word of it over a client’s shoulder, dictates the wedding scene in full.'],
 '24':['The wrong king','Ebb spots an extra numeral in a new proclamation. “You’ve just killed the king, lad.” Cor runs back to the shop with a napkin full of supper.'],
 '25':['An announcement','Fara wants a hundred bills printed for her first stall. Cor needs a hundred oyster shells for mixing colour. They count backwards from a hundred together.'],
 '26':['A clean sheet','Cor has printed Gil’s name on a playbill in type even bigger than the title. Gil folds it so the name stays on the outside.'],
 '27':['Kiln news','Cor suggests putting the news of the day on the cheaper mugs. Hedd knows how little news there is. They settle on the tides for the coming year.'],
 '34':['A very old fee','The woman in charge of the baths used to dock the women for soap. Ebb listens for a long time. “I’d like to come with you next time you go in.”'],
 '35':['A pair of hands','Dulcie rubs oil into the white ladders on Fara’s thumbs. Fara goes still as a little animal at a stream. “I can pay,” she says. “You can come again,” says Dulcie.'],
 '36':['A song from the baths','Gil knows all the words to a song Dulcie hasn’t heard for forty years. There is a silence after the verse about the bishop. They both start laughing at once.'],
 '37':['A low bath','Hedd sketches a little seated bath in the wet ring under her cup. Dulcie corrects the height of the seat with the edge of a spoon.'],
 '45':['Two girls from the flats','They grew up across a ditch from one another. Neither knew the other had come this far until they got to talking about the peculiar taste of the water.'],
 '46':['A divorce in two hands','Gil’s glove wants to keep the royal barge. The bare hand would like to see the little princes on Sundays. Ebb makes them shake on it.'],
 '47':['The rent roll','Ebb asks what would happen to the leases if Hedd died. Half a cup later Hedd asks her to bring a pen round in the morning.'],
 '56':['A real monster','Fara lends Gil a crab. Magnified a hundred times, it stalks the palace and very nearly gets the queen. It goes back in salt water to a round of applause.'],
 '57':['Purple ware','Ground shell turns Hedd’s trial glaze a cloudy lavender. Every jug sold pays for another handful of shell. Fara has a customer for what used to go in the street.'],
 '67':['The teapot theatre','Hedd makes a queen with a spout for a nose. Gil finds room in her belly for a candle and the whole of the standing army.']
}
