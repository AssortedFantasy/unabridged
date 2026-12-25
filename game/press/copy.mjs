// Five returning wards. A positive seat votes for Ord, a negative one for Vetch.
// The named beat gets a free delivery. Each wire note adds a delivery of its own.
export const wards=[
  ['Bridle',1,'The counting houses. Their representative wears an eyeglass on a length of the gold thread used to sew up a poll.'],
  ['Heron',-2,'Low houses and big families. The Heron bench in Parliament is a plank with salt still on it.'],
  ['The Lamps',-1,'The fleet moored outside the light. They send someone ashore with a sack of letters every month and pull her straight back out again.'],
  ['Kitchens',2,'One hot dinner for every citizen of the Sounding. The member sits so close to the stove that her stockings are always smoking.'],
  ['The Tail',1,'A straggling arm of dry land below the wall where most of the old names are buried. The bell ringers here can swing a vote from one end to the other.']
]

// Straight reports leave the party balance alone. Replies come from readers
// who have reason to keep that particular cutting.
export const letters={
  votes:'A woman has sent us the soles of both her boots on the backs of two bills. “I was upstairs having a baby that day. Kindly send me word which way I went.”',
  flood:'The highest knot has been taken down. The family who sent it came together to explain. They had measured from the floor of the room. It was only when they went back for the stove that they saw the boards had floated up.',
  loan:'A reader in Lorn encloses the particulars of a sale and asks us to find the other buyer of her kitchen. She would like to know which days she can use it.',
  march:'Someone in the back row at the reading room has been tapping out the step on the floor. Sixteen beats, a pause, sixteen beats. A fitter gets up and tells him exactly which tooth has gone.',
  captain:'The barber writes to say that on the morning in question the Captain kept his beard. “I washed him and sat with him through two changes of the watch. It says shave in my book because there is no charge laid down for sitting.”',
  fleet:'“I am the carpenter who hung those doors. I have the keys to nine of them. Please do not give my address to any more people until I have heard from you.”',
  rights:'The schoolmistress sends a sheet of little palms in blue ink. The names underneath are in the hands of the mothers. “I’d like to put this somewhere it won’t get lost again.”',
  road:'Three readers dispute the name we gave the road. The oldest has drawn in a little turning, two trees and a trough for horses. You hold the scrap up to the light. In the fork of one tree he has put a swing.',
  type:'An envelope full of cuttings from this paper comes back to the office. In the fold of each is a penny. “My husband took a copy home every week for eleven years. How much of it am I to have back?”'
}

// Two rival leaders per file. Each needs a specific piece of evidence to stand.
// The file itself can also be published straight with any three points of evidence.
export const files={
  votes:{
    name:'The Bridle count', ward:0, evidence:['sole','bath','tally','mould'],
    heading:'116 heels on the same nail',
    intro:'A question of identity in the narrowest poll since the Reversal. We lay the impressions side by side and invite readers to bring their own to the counter.',
    sides:[
      ['tally','A CAPTAIN ELECTED BY ONE FOOT','Give the men and women of the Sounding a chance to walk their own votes home. We urge a change of command.',
        'A lady who lost her leg in the winter has had her shoe carried to Parliament on a cushion. “I should like to see how it votes before I make up my mind.”'],
      ['mould','WORKS ORDER FOUND · LOOK BELOW THE BRIDGE','A state contract has been traced to the right department at last. Better a captain with the authority to dismiss a crooked subordinate than a deck swept clean of experience.',
        'The staff of the Ministry of Works have bought the whole edition and pasted a copy on the desk of each of their superiors. They deny responsibility for the paste.']
    ]
  },
  flood:{
    name:'The loss of Heron',ward:1,evidence:['tide','gear','rain','bell'],
    heading:'Second tide in a single ward',
    intro:'The families at Heron have been sending this newspaper measurements in knotted string. We have hung them up on the side of our house.',
    sides:[
      ['bell','THE BELL NEVER RANG · THEY CUT THE ROPES','The next time Parliament wants a man to work on its walls let it send the commissioner down into the water himself. Put the fleet in charge.',
        'In Heron the children have begun to tie lengths of yellow ribbon to every bit of rope they can find. At a distance the whole place seems to be trembling.'],
      ['gear','WHO WOULD YOU HAVE FED IN THE MORNING?','Without the granaries every child on the coast would have gone hungry. Put the same hard question to the next candidate who promises us dry floors and a full belly.',
        'Our office has received, from a lady in Heron, a small bottle containing the amount of water she considers a fair exchange for a loaf. It has come in a very large box.']
    ]
  },
  loan:{
    name:'Houses for a penny',ward:3,evidence:['strand','bill','treaty','clerk'],
    heading:'Your house on the auction block',
    intro:'A sale in the Free City and a fresh examination of the prices paid for the homes in which the first settlers of Heron had expected to die.',
    sides:[
      ['bill','HE TOOK OUR HOUSES HOME IN HIS HAT','The commissioner ought to have been the last man allowed through those doors. The men who appointed him should go with him.',
        'A circle of heads in the pit turns to see the man in the hat come down the stairs. Sile comes in behind them, hatless, and makes a killing on lamp oil.'],
      ['treaty','THREE EMPTY STREETS FROM RUIN','More than a balance sheet hangs on our occupation of the drowned quarters. Ord’s people at Works have bought us time. Give them the means to put the houses back.',
        'The men of the loan office have offered to send out blankets. A deputation of widows has countered with an offer to receive them in the upstairs bedrooms of the loan office.']
    ]
  },
  march:{
    name:'March of the iron feet',ward:4,evidence:['spout','rows','clock','eye'],
    heading:'A second town below the tide',
    intro:'Our reporter went down through the floor of the pier to learn how a commonwealth of refugees has retained possession of its old shores.',
    sides:[
      ['clock','YOUR VOTE IS RUN BY CLOCKWORK','For the return of the old rights and liberties of the toes of the Sounding we call on the fleet to stop this machine.',
        'The watchmakers have stopped the big dial on the Tail at the instant of the last disputed poll. At twelve sharp a single iron foot appears in the little door normally occupied by a pigeon.'],
      ['rows','THE WATCH THAT NEVER SLEEPS','Our parents stood watch in the wet. Their children can go to bed. For this small measure of freedom we owe the present administration our gratitude.',
        'A delegation of children has gone down with candles to show the iron feet the way home. One small boot followed the lights all the way up to the door of the school.']
    ]
  },
  captain:{
    name:'What Ord knew',ward:0,evidence:['order','diary','key','aide'],
    heading:'The orders of Captain Ord',
    intro:'A copy of the Captain’s shaving schedule has come into our possession. It is, we are reliably informed, the nearest thing we have to a complete calendar of cabinet business.',
    sides:[
      ['aide','WILL IT BE ENOUGH, HE ASKED','Even in the privacy of his bath Captain Ord was putting the question of a majority above the safety of our homes. The shore deserves another captain.',
        'Barbers are conducting an enormous trade in baths in full public view. Several candidates have had to hire boys to hold up their speeches as the ink runs.'],
      ['diary','ORD LOCKED THE GATES HIMSELF','Had the Captain’s orders been carried out above and below ground there would have been a clean election. Bind him to the promise he made his wife.',
        'Four women from the old rescue party have lent Mrs Ord a boat in which she can cross the river and keep a closer watch on her husband. The boots are in the bow.']
    ]
  },
  fleet:{
    name:'The fleet’s bargain',ward:2,evidence:['offer','deeds','bank','kin'],
    heading:'Who has the key to the green door?',
    intro:'A house may be let twice in Lorn without injury to either tenant if it has two floors and a separate stair. Has anybody seen the plans for Heron?',
    sides:[
      ['offer','A DOOR OF YOUR OWN','Ask a man to give up the life of the boats for a berth in a lodging house and you may as well ask him to dismiss the sky. Vetch is offering a family the chance to sit down together.',
        'All along the moorings front doors have been hung on pieces of sailcloth. The children go round knocking on them with the solemnity of tax collectors.'],
      ['kin','NEW FLEET · SAME HARBOURMASTER','A man who can collect his salary from both sides is worth twice as much to the bank as he is to his employers. Keep Ord and order a public audit of the fleet.',
        'The button makers have brought out a coat for the commissioner. It has two fronts, each of which does up on the side proper to the party paying for the dinner.']
    ]
  },
  rights:{
    name:'The erased article',ward:4,evidence:['writ','fragment','proof','visitor'],
    heading:'A line left out of a country',
    intro:'Some readers put a hand in the margins of their papers to keep the sheets steady in a high wind. They may wish to leave it there a moment longer.',
    sides:[
      ['fragment','YOUR HAND WILL DO · SIGN FOR YOUR STREET','A government of boat people would have known what it meant to a traveller to leave something of herself behind. We stand with Vetch for the right of return.',
        'Wet hands are going up all over the fleet. One old man has signed with his elbow on the ground that it is the only part of him that ever gets a minute’s rest.'],
      ['proof','THE OLD CAPTAIN HAD IT IN WRITING','In all the excitement of the fight with the bank remember who brought us safe into harbour. Ord’s people wrote the first deed and we want them to defend it.',
        'A parcel of books has been left outside the parliamentary kitchens. The cook counted twelve whole copies of the treaty and a very long letter about a pea stone in the soup.']
    ]
  },
  road:{
    name:'The road under the sea',ward:2,evidence:['horns','track','diver','scale'],
    heading:'Another shore at the end of the pier',
    intro:'This office has received enough enquiries about the strip of white paving beyond the last posts to justify sending a pair of good boots out over the edge.',
    sides:[
      ['diver','THERE ARE CHILDREN ON THE ROAD','The people who have kept a boat ready all these years are entitled to finish the voyage. Let Vetch lead them out to the old anchorage.',
        'The lamps all the way up the breakwater have gone on. Across one of them the silhouette of a toy theatre plays out the rescue for everybody still too small to go.'],
      ['scale','A THIMBLEFUL SWEPT US AWAY','Do we threaten the homes of the living for the sake of a sound in a pipe? Trust the man who brought forty boats out of the last wreck.',
        'The shopkeepers have brought out all their little model houses and laid them on the tide line at the foot of the steps. They float remarkably well.']
    ]
  },
  type:{
    name:'Inside the Little Gull',ward:3,evidence:['cellar','partner','type','name'],
    heading:'The things we used to print',
    intro:'The following report concerns this newspaper. The people whose hands will put it through the machine have an interest in what it says. We invite comparison with the plates on display at our own door.',
    sides:[
      ['name','SILE SPEAKS · I DID IT FOR A SEAT','A chair for the man who sold us. Put it at the bottom of a boat and give the helm to the woman who knows how far from shore to leave him.',
        'Somebody has put a chair on the platform by the ministry. It has a cushion and an oilskin over the back to keep it dry. It has been nailed to the boards.'],
      ['type','A TRAITOR AT THE CAPTAIN’S TABLE','Perhaps it takes a printer to know a forged bill of health. We failed the people of the Sounding once. Let us help Captain Ord put his house and ours in order.',
        'A packet of lead letters spelling OUT has been left on the steps. It is addressed to the man with the brass ear and stamped at the office of the keeper of the kitchens.']
    ]
  }
}

// Dispatches: milestone, district, headline, local copy. Deliberately use deeds,
// not possession, so a gift given away or a weapon sold does not change the past.
export const wires=[
  ['core:window',1,'Seven years for a saucepan','In Hartwood an axe woman learnt that the child she had left at the breast was old enough to come after her under arms. The little knight asked the first question of consequence. Had her mother any freckles?'],
  ['core:home',3,'A hot meal for the men of the old wood','A boy was carried clear of the oaks on a coat. The real test of a rescue begins now for the households of the returned. Above the bakehouse a woman is learning how much soup a seven-year-old can put away.'],
  ['core:post',4,'A country on the other side of an envelope','A thin piece of iron keeps the postal road open to the lost people in the wood. Travellers are advised to put the year above the address.'],
  ['atlas:finish',4,'A Survey link under a lens','In each link of the chain now out on the roads our engraver found a whole mile lying on its side. He asks that travellers think of him when passing a small man at a bench in the middle of a field.'],
  ['library:founder',0,'Chambermaid corrects the record','A book sewn out of the binding cloth of six others gives the origins of the West Bank Library. The keeper of spoons has already disputed the arithmetic.'],
  ['library:reader',3,'Forty-eight books and still awake','The librarian at Stillwater has drawn a portrait at the foot of his catalogue of a reader who finished the lot. We have agreed to run it should a likeness be wanted on a larger scale.'],
  ['library:buoy',2,'Pear light at sea','At Shingle Bay they have got the old lamp working on both sides of the glass. Look for the bright line running all the way out to Long Acre.'],
  ['library:release',1,'A sharp report in the middle of the water','Married couples can once again go their separate ways across the little bridge at Stillwater. The goldsmiths ask that intending couples save the bowl.'],
  ['library:stage',0,'One lamp, one player','The author of The Second Face is earning a living on the boards in Lorn. The player can be seen most clearly in a strong sidelight.'],
  ['key:wake',3,'The inn remembers a knight','Letters concerning the late Sir Pim continue to arrive at the Fox and Firkin. Several appear to be in his own hand and all ask the price of supper for a very large party.'],
  ['deep:river',2,'Silver under the ferry','Boatmen on the Orr report a change in the fishing following work at the bottom of the drowned railway. They advise a second basket even if you only plan to stay a minute.'],
  ['deep:choir',3,'Seats for the choir','Railway singers have been seen outside their cages. A public collection has begun for a building where people pay to hear them sing and the door can be opened from the inside.'],
  ['deep:divorce',1,'What to do with an extra skeleton','Reports of a mass divorce in Tern have thrown the price of household salt into confusion. We have asked our correspondent for an explanation in plain language.'],
  ['fen:compact',2,'The eel passage','A fresh agreement from Candle Fen is being studied closely by the owners of fish stairs. The eels themselves remain, as always, hard to interview.'],
  ['heist:returned1',0,'Understudy in the looking glass','Liska has got her face back. Our portrait artist has been asked to go over the proof again, paying particular attention to a small mole.'],
  ['heist:returned0',3,'Pike up and walking','Two young assistants who used to have charge of a leg apiece are now looking for another line of work. The new arrival at home should keep their former employer on his feet.'],
  ['sail:charted',2,'A fair copy for the boats','A fresh set of soundings from Shingle Bay. Captains may apply for a sheet on oilcloth, folded so that the difficult parts of the passage come on the outside.'],
  ['sail:circuit',3,'Out and home with the pears','News of a full circuit brings a run on Kiln tiles and the sort of stout quilts that do duty for wings at Down.'],
  ['silk:union',3,'A shop full of voices','The workers in the Exchange at Lorn have organised. Employers sending letters are asked to address the whole floor and leave room on the back for a reply.'],
  ['lists:champion',0,'A blade at the well','The new champion of Brackenford has received a challenge from an unnamed knight carrying a saucepan. Local lawyers point out the difficulty of meeting the age limit.'],
  ['plot:book',3,'A book with seeds in it','The cooks at Hartwood have got their work into print. We have requested a copy of the book and any ingredients that may prove difficult to get here by the sea.'],
  ['road:queen',4,'Audience at the Cup','A rider has reached the last queen in the great bowl beyond the Pans. Even in the audience chamber the lamplighters are obliged to go on horseback.'],
  ['bar:admitted',4,'Another voice at court','A new advocate takes the bench under the eyes of the three judges. We should like an opinion on the law as it stands on the subject of cold breakfast served to the press.'],
  ['host:peace',1,'Quiet at the colonnade','A settlement at the Last Court. A local woman tells us she knew as soon as the traffic on the road began to run both ways.'],
  ['loop:tomorrow',4,'Tomorrow at last','For the first time in the memory of many passengers at Little Sunday a notice has gone up announcing the departure of a train on another day.'],
  ['crag:first',4,'A message from the summit','Beyond the Windward Steps a traveller has gone all the way up. The first communication to reach this office was a thread of snow on the back of a glove.'],
  ['stage:company',1,'Please send the ladder','A company of travelling players is taking shape. Readers who own a hall with a tall ceiling and a patch of good floor are asked to consider an invitation.'],
  ['tower:city',0,'An arrival at Ibis Gate','A city is stirring in the desert. There is a rumour among merchants that the alphabet, formerly carried free of duty, may have to travel as general cargo.'],
  ['void:flight',2,'Another departure overhead','Several captains have called at this office to put down their names for a commission beyond the moon. One has asked whether the ordinary rules of salvage apply.'],
  ['hall:drift',1,'House on the move','A family at Houndfell have made an experiment in living on the road without leaving home. We ask our readers to give the building room to turn.'],
  ['pack:kin',1,'Relations on the fell','Wolves have received a traveller as kin. A district meeting to determine the proper form of address for a visiting relative was adjourned at moonrise.'],
  ['words:graduate',0,'A degree in small exchanges','At the school near the Keep a new graduate has learnt to carry heat, voice and weight from one thing to another. It is believed this may prove of use to the hard of hearing at the back of public meetings.']
]
