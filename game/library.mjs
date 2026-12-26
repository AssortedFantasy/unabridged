// The West Bank Library, via still → libHall. No dependency on quest items.
// library:well, pear, dog, bowl, play, nest = cases proved and printed.
// Their verdicts: library:nursery|pump, watch|buoy, hospice|search, release|vow,
// stage|mask, lift|roost. library:editor (all six), library:founder (folio restored),
// library:reader (read all). libFolio grants a travelling reference collection.
// Each commission indexes eight books, one per shelf, in shelf order.
// A book supplies one independent fact (0–2), or fails as evidence (-1).
// Last string = editor’s marginal note after an attempted citation.

// library:private (first assigned monopoly), dealer, strandings, matches,
// doubt, laugh, blacksky. These replace the public outcome for that case.
// Public and private outcomes are marked on delivery, twelve hours after sale.
import {assignment,auction,hired} from './library/patrons.mjs'
const shelves = ['Acts & judgements','Letters','Poetry & the stage','The working shelf',
  'Histories','Private papers','Tales told aloud','Scraps & fragments']

const cases = {
  well: {
    title:'The Hare Penny', at:'green', mark:'core:window',
    plea:'“A penny of every ferry toll paid into a pot under the Green. How do we get it out? The council wants to drive a spike through the lid. If it takes all night I’ll sit on it.” — Kit, Knight of the Well',
    questions:['What opens the pot?', 'Who can draw?', 'When does it fill?'],
    field:'Take a rubbing of the pot',
    report:'Kit holds a piece of paper over the pot. You rub it with a burnt stick. A hand in a very small gauntlet gives a coin to a hand so wrinkled and large it takes up half the lid. You turn the rubbing a quarter turn. The coin is falling into the small hand.',
    fact:1,
    answer:'At first light the ferry money comes up through the ground. A child can open the pot with the ear of a bread hare. The ring under the paw is the mould for the next one.',
    versions:[
      ['nursery','Pay for a night nursery','On the Green, mind children for 6 coin and bread once a day.',
        'Beck moves two hurdles into the kitchen and fills the pen with clean straw. Nine babies sleep through the first rising of the dough. Their fathers sleep through the first ringing of the ferry bell, their fists still tight around invisible poles.',
        'Take the early shift','You spend a profitable hour pulling the same piece of blue ribbon through a knot in a board. By the end every head in the pen is turning like a sunflower.',{coin:6,bread:1},'heart'],
      ['pump','Raise a children’s pump','On the Green, pump healing water once a day. Full health and two herbs.',
        'Kit has the handle set low enough for the youngest knight. Grown folk must kneel to beg a drink. A patch of medicinal watercress comes up where the pump leaks and somebody has the good sense to knock a second hole.',
        'Ask the knights for a drink','Kit makes you swear to smite a dragon as soon as one can be found. The water is sweet, with a faint taste of pennies. Even your old scars have faded.',{herb:2},'blade',true]
    ],
    books:[
      [1,'Rights of the Very Small','Beadle Lout • digest for new officers',
        'Under the Old Toll the drawer shall lack one milk tooth at most. The losing of teeth by reason of a blow or the biting of an unripe nut shall not disqualify an infant.\n\nIt was urged before me in the celebrated case of Fink that the grantee, having attained the great age of ninety, lacked no milk teeth, having indeed no teeth at all. I ordered him weighed against his years. He came to less than a pound a year. I let him draw.',
        'Fink got away with it. The law clearly intends very young children.'],
      [2,'To my dearest Ofe','Ferry quarantine • winter of the red cough',
        'As to your worry for our little ones, I have the cabin here to myself. Nights I can see clean up the pipe under the Green by turning the shaving glass. Can you believe it they hollowed out an oak so the money could get there without touching earth. Every morning when the first of the sun hits the glass the pennies go up it in a twinkling like bubbles out of a drowned man. I pray you put the glass back when the guard is looking the other way. I want to see your eye again.',
        'First sunlight sends the pennies uphill.'],
      [0,'Short instructions for my successor','Anonymous • found in the flour bin',
        'Two barleycorns for eyes will do.\nNo need to bother with a tail.\nRoll out a sausage, pinch it through\nand turn the ends up like a snail.\n\nThe one ear goes into the lock.\nThe other ear’s the baker’s fee.\nIf there’s a little left in stock\nmake up a tiny one for me.\n\n[Below this a sketch of a sitting hare, with both ears crossed out and the word EATEN.]',
        'One ear of a baked hare goes in the lock.'],
      [-1,'Of locks in public places','Master Hen of Penny Fold • revised edition',
        'A door for a man must open inwards, that he may strike a negotiable attitude with a foot against it. A door for a horse must open outwards, for the horse will enter at a run. The common cash pot on Brackenford Green opens by a twist of the king’s proper key. I was obliged by my patron the comptroller to insert this passage at the expense of the very useful article on hatches for ducks.',
        'Hen tells you exactly who paid for that sentence. Has the comptroller ever opened it?'],
      [2,'A History of Late Rising','Brother Nut • chapter nine',
        'Our prior was the first man here to keep a cockerel and so could get down the hill in time to catch the money coming into the pot at break of day. Once he arrived before it and counted the minutes it took the great disc of the sun to come entirely free of the earth. He never again, he said, had to work hard at prayer. He had bank enough of it from those minutes for a lifetime of saying grace and a little to spend on the sick.',
        'An eyewitness to the dawn deposit, if a little out of breath.'],
      [1,'Small clients','Malk of the Silk Apron • tailor’s measurements',
        'Toll day. Sashes in blue for all bearers of the pot. Fit loose to leave room for growth.\n\nTom of Beck Lane, chest fourteen inches, speaks but little. Ed of the Red Wheel, eighteen inches, bites. Three unnamed at the breast in a handcart, a single band to go round the middle of the cart.\n\nUnder no circumstances send a bill to their people. Put your hand on the lid and say the amount very slowly. Wait until they understand it. The handprint will wash out.',
        'The paymasters travel by handcart and still nurse.'],
      [0,'The three sisters at the lock','Told by Hess • collected in Hartwood',
        'The first sister gave the iron pot a whole rabbit with its warm coat on and the pot sneezed. The second brought a rabbit stewed in beer and the pot wanted a nap. The littlest had only a crust in the shape of a hare’s ear and that went click. Out came all the pennies of the Orr. And what did she buy with them?\n\n[Here Hess would wait through extravagant guesses.]\n\nIt was the rabbit, alive again. For she liked it very well in its coat.',
        'A crust shaped like a hare’s ear does the trick even without a body.'],
      [-1,'Light duties','Notice in three inks • found pasted over the toll board',
        'WANTED, a lad of no fixed convictions to stand on the Green every noon and make a noise like falling money. The successful applicant will be furnished a small rattle. Apply at the back of the comptroller’s house.\n\nALREADY ENGAGED\n\nVACANCY AGAIN OPEN. We are in search of a lad who can be taught to recognise and avoid the approach of a priest.',
        'The noon noise is a diversion. A useful warning, but it can’t fix the real hour.']
    ]
  },
  pear:{
    title:'A lamp for Long Acre', at:'coast', mark:'sail:pilot',
    plea:'“The little light on Pear Head went out the day the old roads came back. I can see the boats looking for it from the upstairs bedroom. Sometimes I go to the window and wave a candle. I wish I knew if this helps.” — Widow Pale at Shingle Bay',
    questions:['What fed the flame?', 'What was the signal?', 'Which way did the light face?'],
    field:'Measure the sockets on Pear Head',
    report:'The great copper lamp is long gone. Its three feet have left deep verdigris cups in the paving. A line through the two front ones runs straight along the old coast road. You set your boots in them. The flat of your back faces the sea.',
    fact:2,
    answer:'Boil down the pears from Long Acre and burn the thick black treacle on a linen wick. Two short shutters, then a long one. The lamp faced inland to call up the boat crews sleeping in the fields.',
    versions:[
      ['watch','Call the field hands back to watch','At Shingle Bay, join a rescue once a day for rope and 5 coin.',
        'In bedrooms all along the coast people sit up and thump their bedfellows. “Do you see it too?” By the third flash the empty hooks in the boathouse have an oar apiece. Widow Pale leaves her candle in the window for those coming back.',
        'Row out with the watch','A late squall has blown a line of laundry out to sea. Something on it is waving with both arms. You pull a very grateful tailor aboard and take the wet line as salvage.',{rope:1,coin:5},'wild'],
      ['buoy','Turn a second light out to sea','At Shingle Bay, guide orchard ships once a day for 3 oil and fish.',
        'A mirror the size of a door, set at a very slight slant. To the field hands their old familiar summons. To the men in the ships a bright finger laid upon the water, trembling with the vibration of the pear trees leagues away.',
        'Guide a pear boat in','You polish the glass until the flame has a beard of little flames. The captain tosses you a net full of oil flasks for the next run. A haddock comes with them, his head through the mesh.',{oil:3,fish:1},'craft']
    ],
    books:[
      [-1,'Claim to a stranded light','Lorn Admiralty • House Pale v. the Sea',
        'The Sea having entered a plea at the lower steps, the hearing was removed to the seventh stair. Here I determined, both parties being heard, that the Sea might keep all such lights as faced her at the time of the seizure. Counsel for Pale then moved that my eyes be put out, as the lights in them so plainly fell under the order. I commended her wit and had her removed from the court.',
        'The judgement covers seaward lights in general. It never names Pear Head.'],
      [0,'What to do with a windfall','Bess to her brother on Long Acre',
        'I could hear your trees shaking all the way out to the Wick. Don’t you dare send those pears to Mother. I have promised the whole fall to the lamp on the Head. Give them a bed of straw in the hold and turn them once a day until they go brown. Have the juice well burnt in the pan. The dear old fool will think we have forgotten her again. I have put four perfect ones in my hat for her. If she asks you say I grew them myself.',
        'Burnt pear juice was already promised to the lamp.'],
      [1,'The house in the pear tree','A shadow play • Straw Roads',
        'MAN. There’s a little house on shore that wants to dance with you.\nWOMAN. I’d step on its feet.\nMAN. I’ll call the figure. [He lifts the paper cutout of Pear Head against the flame.] A wink, a wink, a good long stare.\nWOMAN. I think it’s in love with you.\nMAN. [Laying the house flat.] I think it’s gone to bed.\n\nThe rest of this scene was cut for the performance before the Fleet. It is exceptionally difficult to accomplish with only two hands.',
        'The stage lamp winks twice, then holds.'],
      [2,'Glazing by the sea','Oid of Kiln • apprenticeship book',
        'You can tell a shore light that faces the beach by the colour of the leading. Look to Pear Head. The leading at the front is still the glum blue of new lead after ninety winters facing the ploughlands. Run your thumb down the backplate where the spray has it and you will take off as much white as would paint a lady for the winter pageant. If you can do a lady’s face you will always find work ashore.',
        'Clear panes towards the ploughlands. Spray hits the backplate.'],
      [0,'Genealogies of the pear','Edla Pith • illustrated with thumbprints',
        'The Old Gunner bore two daughters. The one, a tree of no great stature, had eight thousand children, all good for eating, all to a pip named Dan. The other, a vigorous climber, had only one enormous fruit annually out of which, after the necessary reduction over a fire, was supplied the fuel of the Head. A marriage between the two lines having been contrived we may look forward to the improvement of the lights of the entire coast.',
        'One pear a year, cooked down, provided the fuel.'],
      [-1,'Notes from the lower bunk','Anonymous • salt-stiff notebook',
        'I had it again. Three lights, all equal and white as bone, just where the Head would be if the water went out. Between each pair of lights I live to a great age, have children, see them married. There’s a particular young man comes courting my eldest who takes the bark off the furniture with his teeth. I have had this dream so often I am getting to like him.',
        'A recurring dream will be cold comfort to the insurers.'],
      [2,'How the lighthouse got its neck','Recorded at Down by a girl in a glider',
        'Once upon a time old Pear Head was a very little fellow with his chin down in the grass. So he asked the women bringing in the oats if he could have a straw or two. They gave him a straw each and there were so many women working that fall that he could see every one of their houses over the hill. He looked toward them all his life. The last great storm took his neck from him and we have made our wings out of it.',
        'A long neck to look over the hill at the houses.'],
      [1,'For the hand at the shutter','Three pieces of whale ivory • in a frame',
        'The first two slides have stops the width of a toenail. The last runs the entire length of the frame. Under the ivory, in a place one can touch only when the light is completely shut away, a little picture of a boat with six men rowing and one holding a coat up for a sail. A groove runs along the top edge from years of fingernails having to find their way back to the start in the dark.',
        'Two short openings and a long one on the original shutter.']
    ]
  },
  dog:{
    title:'Pensions under Copper Delve', at:'mine', mark:'deep:atlas',
    plea:'“A roll of copper in the Kennel Office payable to sixty pensioners. No one here has a name like Pudding, except my uncle, who says he will come for the lot tomorrow.” — Sergeant Daub of the Lower Rescue',
    questions:['Whose names are these?', 'What work earned the pension?', 'What counts as a signature?'],
    field:'Test the soft copper roll',
    report:'It yields under the pressure of a thumbnail. All down one edge the names stand opposite sprays of tiny punctures. Daub brings you his uncle’s false teeth to try. They are far too broad and blunt. The longest holes are an exact fit for the points of a hound’s two upper canines.',
    fact:2,
    answer:'The rescue dogs of Dog Shelf received the whole wage of a sapper after their last descent to look for men. Each pensioner signed with a bite in soft copper. Pudding is still on the strength.',
    versions:[
      ['hospice','Build a home for old hounds','At Copper Delve, walk the pensioners once a day for full health and 4 coin.',
        'The first expenditure is for a little flight of carpeted steps up to the fire. Next comes a big purchase of hares to run very slowly around the yard on Sundays. Pudding appears from the tunnel with her muzzle white to the eyes.',
        'Walk the pensioners','You go a little way under the ground with a hound on each arm. When you come up the hill there is a great deal more air in your lungs than a moment ago.',{coin:4},'heart',true],
      ['search','Put the veterans in charge of rescue','At Copper Delve, train pups once a day for 3 ore and iron.',
        'They vote with a show of teeth to close the training shaft and teach on the job. By morning Pudding has brought up five lost deputies and a large iron box full of sausages. The deputies agree the latter will be very good for morale.',
        'Lie buried for the pups','You wait under the rubble with a piece of sausage tucked in your collar. They find it immediately. It takes some persuasion to make them take the rest of you as well.',{ore:3,iron:1},'wild']
    ],
    books:[
      [1,'A reckoning of lives','Clause of the covenant nailed to the adit',
        'For one man brought up alive one stripe to be cut upon the collar. For one brought up dead the same. To distinguish would occasion a monstrous haste among the cutters and moreover an indifference to the needs of the bereaved. A stripe for each journey down even if the man shall have reached the surface by his own means in the interval. The right to a pension accrues upon the first stripe.',
        'A descent in search of a miner suffices.'],
      [-1,'Dear Pudding','From an undelivered packet in the dead letter sale',
        'You’re a sweet liar and I hope you dance the soles off the yellow boots I sent you. I saw your uncle at the lists on Sunday with both his shadows. He had a big red mark on his chest where the sun had tried to put the one back inside him. I miss you so much I frequently have to go and stand behind a door. If the pension comes in time for the fair, come in your other boots, in case it rains.',
        'This Pudding has an uncle and at least two pairs of boots. We need a link to the roll.'],
      [2,'The autograph','A counting rhyme • sung to the copper beat',
        'How many teeth has Pudding?\nForty and two in her head.\nHow many scores on the pension?\nForty and two in a bed.\n\nFour for the handle, six for the blade,\ntwelve for the cut that the shovel made,\ntwenty for the men in the little black cage,\nbite down, Pudding, and take your wage.',
        'The rhyme tells Pudding to sign with her teeth.'],
      [0,'Breeding register','Mell of Tern • Dog Shelf',
        'Out of Patty by River, the litter of the long flood.\n\nPudding. Liver bitch with a torn ear. Of an obstinate character. Kennel roll 56.\n\nSoup. White dog. Has a singular liking for the inhabitants of Tern, which I find on closer observation to be owing to the presence of the second skeleton. He must be kept away from the married quarters at all costs. Roll 57.\n\nTea. Sold privately to a gentleman in the free city who wanted a nurse for a young wolf.',
        'The registry identifies Pudding by kennel number and parentage.'],
      [-1,'The Blind Benefactor','Lives of the Six Great Moles • royal school text',
        'The miner who first put a penny down the long well at Penny Drop was a blind man. He would wait to hear it strike and in the interval the others had license to look upon him unseen. In this fashion he paid a wage to the entire company, for a man at liberty to observe without being observed is as good as a prince of the blood.',
        'Penny Drop is a different fund. Also a poor place to wait for a sound.'],
      [1,'Things I might forget','Spoken by a retired timberman to his son',
        'The weight of the ceiling on my knees. The dust in my spit. How I could feel my trousers getting tight at the cuffs and I thought my feet were leaving me. Something cold on the cheek. Someone put a hand under my neck and kept me up out of the water till the props came in. Learn this one name. Pudding. There’ll be a collection at the end of the week for those that got me out. Tell them I want her on pension.',
        'Pudding earned a pension bringing out a trapped miner.'],
      [0,'The man who went down on all fours','A joke at the expense of Daub’s family',
        'To draw the wages of Pudding, a man of my acquaintance grew whiskers and studied barking under the best masters in Lorn. He got all the way to the pay box before he was found out. How?\n\n[Answers here include a failure to raise the leg and the absence of a tail.]\n\nThe clerk was a dog too and said something to him in the dialect of the Delve. His accent gave him away.',
        'The impersonator needs to pass for a dog.'],
      [2,'Instructions to a dentist','Wax tablet • four eye teeth embedded',
        'Please make me a top and bottom set to the pattern enclosed, with working hinges, to go round the edge of a piece of copper of about the thickness of a penny. I want to be able to make marks in it for the collection of my sister’s pay as she is suffering from an affliction of the jaw. Kindly wipe this after reading. Yours in expectation, B. Daub.',
        'Even the counterfeiters are trying to reproduce a bite.']
    ]
  },
  bowl:{
    title:'The untying of a household', at:'still', mark:'deep:divorce',
    plea:'“When I ask to be set free of my late husband they tell me the dead of the east bank can’t give consent. He says he’d be delighted to part. I’ve been saying that on his behalf for twenty years.” — Sal, who makes the green mourning gloves',
    questions:['What can carry the request?', 'How does the other spouse assent?', 'Where do you part?'],
    field:'Trace the route of a returned bowl',
    report:'You follow one of the returning bowls. The ferryman pushes it under the little bridge that joins the two halves of the island. Overhead, generations of couples have stood with the water running between their feet. The wood there is worn to the shape of toes.',
    fact:2,
    answer:'Send half a pear east in the bowl used for your wedding soup. If the bowl comes back mended in gold, you can go to the little island and stand on opposite halves of the bridge. A word from either will part the boards.',
    versions:[
      ['release','Print the forms for a free parting','At Stillwater, witness a parting once a day for cloth and 5 coin.',
        'The first new word on the bridge in twenty years is “Finally.” Sal’s husband takes his hat off and Sal throws a glove at him. He will be buried in it again on his wedding day. Across the island the women who collect the marriage tax are discussing retraining as ferrymen.',
        'Witness a parting','Two old men, so alike you wonder if it is the same man on either bank. They part with a terrific crash as the bridge divides. Both leave pockets full of sugared almonds.',{cloth:1,coin:5},'heart'],
      ['vow','Teach the rite to the goldsmiths','At Stillwater, mend wedding bowls once a day for 9 coin.',
        'The goldsmiths advertise a double service. Part at noon, marry again at one, an hour to put the house in order. A great many people try it. Sal and her husband part at noon and meet at one for soup as old friends.',
        'Mend a wedding bowl','A line of gold joins a hunting scene on one side of a bowl to the tail of a bright blue bird on the other. The hunters chase the bird round and round until you dip the bowl in cold water.',{coin:9},'craft']
    ],
    books:[
      [2,'Usage of the middle island','Compiled by the first surveyors of Stillwater',
        'The east half for him or her that is dead. The west half for him or her that lives. As to both being dead this is by appointment in winter. A board apiece shall take the full weight of the petitioner, who shall stand unshod and without any other person upon the bridge.\n\nNo toll upon the island for a party to a separation, however often he may have come in error to the wrong bank.',
        'Bare feet on the island bridge. A clause even covers pairs of ghosts.'],
      [1,'The repair','Miro, east bank • letter dictated into a closed fist',
        'Sal I’ve been saving for the gold for eighteen years, give us two more. The trade here is slow and I lose a day every week on account of being called on as somebody’s ancestor. That girl of yours who cooks for the court is always calling me up about a pudding. I swear to you the next bowl you send over with a crack in it goes back to you with a gold seam as sure as I want to be free.',
        'Miro promises a gold seam to signal his consent.'],
      [-1,'Sal and the willow','From the winter repertory of the glove guild',
        'SAL. Willow, willow, comb my hair.\nWILLOW. A fish is eating my feet.\nSAL. Willow, willow, cut me loose.\nWILLOW. I will if you give me meat.\n\n[Sal throws the groom into the river. The willow uproots itself and walks to the footlights. Here the boy inside must beg a penny for the relief of married women, being careful not to show his extremely recognisable feet.]',
        'Sal did write the play. The willow is her nephew Pim on a pair of stilts.'],
      [1,'Small commissions in gold','The smiths of the east bank • price list',
        'For a halo, according to merit and the size of the head. Bring a character from your employer.\n\nFor a bowl, according to the length of the crack without regard to the number of years you were married. We recommend a wide seam. Unwilling parties have been known to sand down the gold at the far end and claim that the broken vessel was returned without agreement. Please request a duplicate if you foresee difficulty.',
        'A wide gold seam proves assent even in a contested parting.'],
      [0,'A chronicle of wedding soup','Baroness Bittern • volume two, Cold Dishes',
        'No one has ever recovered the recipe of the soup served at the wedding of the king and the mudlark. We know it had a pear in it. When she sent back her half in the very bowl from which they had drunk, the king rose up in his grave and cried for the smith. By the end of the week he was free to marry again. This argues that the soup had been very bad indeed.',
        'A precedent for half a pear in the original wedding bowl.'],
      [2,'The accident book','Middle Island infirmary • page fourteen',
        'A run of splinters in the soles of elderly feet. Three faintings in the heat and one in the rain. A very bad case of the hiccups which resulted in the sudden parting of a couple still making up their minds in the middle of the bridge. At night I send my apprentice down with a plane and a pot of grease to see to the boards. I don’t know what to do about the hiccups.',
        'The boards of the island bridge respond even to an involuntary word.'],
      [-1,'The long widow of Tern','Recited by the boatmen on the Lantern Sea',
        'Once there was a woman of Tern who took a file and worked away first at the little finger, then at the ring finger and then at the middle finger of her inside husband. Every morning he grew them back. On the fourth morning she took him to a place where the water was fresh. And when she had finished her bath she put a saucepan on the fire and there was salt enough for all her days on the water.',
        'A Tern marriage is a salt matter. The practice here has a different history.'],
      [0,'Shopping for an end','A fragment of brown paper wrapped about a spoon',
        'Half a pear. Get the right half off Hobb who has the left on order for a wedding.\n\nThe old bowl we had the soup in. Try the pawnbrokers. He will have had the spoon too.\n\nGreen gloves for the walk to the boat. Three loaves and the little bottle from Lorn, in case he says yes. Two little bottles from Lorn, in case he says no.',
        'Half a pear and the soup bowl, right down to the side of the fruit.']
    ]
  },
  play:{
    title:'Who wrote The Second Face?', at:'free', mark:'heist:returned1',
    plea:'“The Last Court has come for our takings again. His Majesty once wrote a play in purple ink. They say we’ve been performing it for a hundred and ten years. The author must still be alive somewhere. We owe them an awful lot of money.” — Cress, stage door',
    questions:['Under what name did the author sign?', 'What became of the author?', 'How old is the play at least?'],
    field:'Strip the paper off the prompter’s box',
    report:'Cress lifts the bottom off the box. Inside, a line of chalk faces the darkness where the actor must have crouched. “I, Bird in Hand, made up every word of this play, and am sorely put out at having to remind you of them.”',
    fact:0,
    answer:'Bird in Hand signed the play at least three centuries ago. They were the shadow of an actor. When the company went bust at the Wick they bought the theatre in Lorn and have been living ever since in the black paint on the boards.',
    versions:[
      ['stage','Pay the shadow in lamplight','In Lorn, put on a shadow show once a day for 7 coin and ink. Bird can double a line on tour.',
        'Three hundred years in arrears. They agree to take payment in the form of a bright light burning at all hours on an empty stage. On the first night the new company of one performs a work in six acts called The Moth.',
        'Play opposite Bird','The play calls for a duel between a shadow and the man who cast it. You do surprisingly well until the death scene. The shadow rises to bow, and you have no way of getting up.',{coin:7,ink:1},'blade'],
      ['mask','Buy the shadow a seat at court','In Lorn, impersonate a courtier once a day for 10 coin. Bird can rearrange the audience on tour.',
        'Bird in Hand lifts themself from the boards like a piece of skin off hot milk. The usher to the royal box cuts a hole in the curtain for them. With a member of the company in the Last Court itself, there is a sudden improvement in the accuracy of the satires.',
        'Play the king’s double','On your cue you turn the young face of the royal penny towards the audience. Bird feeds you lines from the day’s proceedings until all seven stairs are full and a guard begs you to let the king go home.',{coin:10},'guile']
    ],
    books:[
      [1,'The performers v. the dark','Bankruptcy hearing • King’s Wick circuit',
        'I find that the shadow cast by the leading man enjoyed throughout the voyage a liberty unknown to the rest of the company, going ashore each evening long before the gangway could be lowered. As the author of the disputed comedy the shadow may bid for the property. Its offer of a place to lie down during the hottest hours being the sole bid, let the playhouse at Lorn be knocked down to it.',
        'The shadow won title to the Lorn playhouse.'],
      [2,'To my excellent friend in exile','Ambassador to the Longhair mares • dated 318 years before the Reversal',
        'The Second Face is all the rage here. The mares give it from the roofs, a line at a time, all along the street, so that one has the great convenience of turning back to hear a good line over again, provided one is prepared to run. A young mare called Fine Print plays the false queen with such a turn of the lip that I am afraid we may soon be recalled.',
        'A dated account of a full production more than three centuries ago.'],
      [0,'The Second Face','Prompt copy • the last surviving leaf',
        'QUEEN. Had I two faces, love, would I wear this one to a wedding?\nKING. Indeed I think you would, my love. It is the one you wore to mine.\n\n[Music. Leave the crowned heads facing the audience while the hands take off the rest of the clothes and walk away with them. A short pause before the heads realise.]\n\nThe End. By Bird in Hand.\n\n[In pencil.] Our heads have been sold to the tax office. Use the winter cabbages.',
        'Bird in Hand signs the prompt copy.'],
      [-1,'A method of dating ink','Lectures at Saint Orra’s Keep • unsigned',
        'I have dated the king’s purple copy of The Second Face to the third year of his reign by borrowing the weight of the ink and comparing it with that of a known supply of the same vintage. I was so pleased by this proof of its authenticity that I neglected to return the weight. The entire third act blew off the page and has had to be replaced from memory by a lady who slept through most of the original.',
        'Dates a copy. Even the third act is second-hand.'],
      [1,'A tour of the playhouses','Noll Tench • a guide for nervous people',
        'People are afraid of the black boards at Lorn, for under certain lights the paint will gather itself up like a long skirt and walk to the edge of the platform. When I enquire into the matter I am told it is only the author of The Second Face, formerly attached at the heels to a famous actor and now living peaceably in the paint. A good house for those of us whose principal fear is of the living.',
        'A former shadow now living in the floor paint.'],
      [0,'A little ledger of lost things','Cress the Elder • theatre property mistress',
        'One goose that could lay on cue. Look in dressing room of boy who plays clouds.\n\nOne crown. Recovered.\n\nOne receipt for four pounds of lampblack signed by Bird in Hand, the celebrated author of our comedy The Second Face, worth ten times its face value to a collector of autographs. When asked to sign another they pointed out that I had sold the last five. I did not know a person could count without fingers.',
        'The property mistress traded in Bird’s autograph.'],
      [-1,'The purple king','From the royal cradle book',
        'The king spat purple as a boy, having sucked the flowers before the bees were up. His nurse put a sheet of paper under his chin to save the linen and by evening it was covered with the very words of the best comedy in the whole kingdom. Thereafter he was kept well supplied with flowers of every hue but he never achieved anything quite so good again.',
        'A tale for the nursery without a title, signature or date.'],
      [2,'An apology for delay','Torn ticket sewn into a shoe • mint mark of the Flood Year, 341 years ago',
        'Admit one to The Second Face, first performance on dry land. The management regrets the loss of so many members of our audience on the former occasion and will accept this half for the remainder of the season in lieu of a fresh ticket. Please observe the blue line at the rear of the pit. Seats below it are reserved for those in possession of their own tubs.',
        'They had already played it on water 341 years ago.']
    ]
  },
  nest:{
    title:'The cold end of the Blue Stair', at:'sky', mark:'atlas:finish',
    plea:'“We’ve got nine stone eggs on the landing. One as big as a church and the others big enough to sit in a ring round it with their feet in the aisle, if they had feet. Lately there’s been a knocking. Should I send for a hammer?” — Mallow, piano carrier',
    questions:['What is growing inside?', 'What sets it free?', 'Where should the eggs go?'],
    field:'Listen through a piano',
    report:'You lay the instrument flat against the nearest shell and press the loud pedal. Every wire in the bass leaps up. Inside that great resonating chamber you hear, quite distinctly, a storm trying its first thunder. The swifts lift like a handful of filings from a magnet.',
    fact:0,
    answer:'These are the winter eggs of the western thunder. Roll them down into the sun on the warm side of the Windward Steps and let the shells cast no shadow. When the light has gone all the way through, they hatch.',
    versions:[
      ['lift','Recruit the thunder for the heavy lift','On the Blue Stair, run a freight lift once a day for 6 coin and iron.',
        'Mallow rolls the first egg into the light. Something with the voice of an iron cupboard falling downstairs comes out and follows him home. Within a week every piano on the Stair has its own private cloud. Business booms.',
        'Send a piano upstairs','A very small cloud takes the weight of the piano and cannonades up into the blue. The stool still has to be carried by hand. Mallow lets you keep the counterweight.',{coin:6,iron:1},'craft'],
      ['roost','Rear a free flock above the Orr','On the Blue Stair, ride a cloud to Brackenford or Stillwater in an instant.',
        'The first thing the young thunder sees is Mallow, with his arms spread wide to gather the pieces of shell. The whole flock adopts him. He can be seen of a morning leading his charges up and down above the valley in a pair of enormous rubber boots.',
        'Ride the thunder','There is a wonderful interval between seeing where you are going and hearing yourself arrive.',{},'wild']
    ],
    books:[
      [0,'In respect of the noise','Windward assizes • annual questions of liability',
        'Whilst the western thunder is in the egg it is the responsibility of the householder upon whose landing it is found. He may move it to such other house as will take it. On no account may he set it rolling indiscriminately downstairs as this will only multiply the claims. Once on the wing its acts are those of the weather and need not be answered for unless the householder is so unfortunate as to be the weather himself.',
        'A precise ruling on unhatched western thunder.'],
      [-1,'Mama, they’re back','A child’s hand • sent by swift',
        'The eggs are milk white again and Mag says that means the little moons are ripe and will fall off the stair and roll down our chimney as they did the year Papa was still Papa. I have put the fire out and have laid a towel over the grate. Please come home soon as I want you here for this and I have forgotten how to make it burn again.',
        'Little moons are Mag’s guess. A good reason to check on that fire.'],
      [2,'Directions to a stranger','A poem carved into the soles of a pilgrim’s shoes',
        'Walk on the snow till your left foot hurts.\nWalk on the sun till your right foot steams.\nWhere the tents have one peg in the earth\nand the other in somebody’s dreams\n\nturn into the light with your burden of stone.\nLeave it there on the warm side to lie.\nYou can go the rest of the distance alone.\nYou can watch it go past in the sky.',
        'Snow and sun side by side, one peg per tent. The warm side of the Steps.'],
      [1,'Candling the great eggs','Nurse Heth • second printing, with foldout',
        'Look at the ground under the egg. While a dark patch remains, keep turning the egg as if roasting a pig on a spit. The proper tool is provided in the back of this book. Do not strike at the shell. When you can read through the egg the occupant will strike for itself.\n\n[The foldout is missing. The librarian has drawn a very small lever in its place and marked the scale at fourteen thousand to one.]',
        'Keep turning until the whole egg admits light.'],
      [-1,'The hammer of the heavens','Commissioned by the smiths of the Last Court',
        'As his last labour the strong man of the north brought out the hammer of his fathers and struck the white shell that lay upon the stairway. A great sound was heard. Six towers fell in Lorn. Ever since that day we have maintained upon the royal payroll a smith competent to repeat this labour at need, and may we never have need of him.',
        'Six towers lost. A blow makes a noise, but where is the hatchling?'],
      [2,'A piano carrier’s day','Indentures of the Brothers of the Upper Air • loose page',
        'Two uprights and a bedstead before breakfast. An egg down to the warm half of the Steps by ten. Could have told them we’d need forty men on the ropes. Got away with thirty and a pair of oxen. Hatch at twelve. Back up with a gentleman’s billiard table and the gentleman himself on account of the thin air. Put the balls in a bag next time.',
        'They brought one to the warm half of the Steps and it hatched.'],
      [1,'The tailor and the egg','Windward story • told in the dark',
        'The tailor made a coat with nine pockets for the egg, thinking how hungry it must be lying on the snow. In one he put a plum. In the second he put the afternoon. And because there was still room he put the morning in too. Through the stone the light of all that day went in at once and out came the little one, loud enough to wake the people on the other side of the world. None of them has got back to sleep yet.',
        'Light passing through the stone brings the little one out.'],
      [0,'A label from the old railway','Found tied to a boulder by the Meridian',
        'Nine eggs of the western thunder, for the high landing, to travel in separate carriages on account of the effect of one egg knocking upon another. In case of a delay on the rails please turn down the day at both ends of the platform. Any sound heard after the departure of the train is at the risk of the consignee.\n\n[Stamped over the last sentence, hard enough to split the card.] REFUSED.',
        'A freight manifest for the entire clutch.']
    ]
  }
}

const topics = Object.keys(cases)
const key = (id,i) => id+i
const readCount = (f,id) => cases[id].books.filter((_,i)=>f.read.includes(key(id,i))).length
const count = o => Object.keys(o).length
const proved = (f,id) => count(f.pins[id] || {}) === 3
const edition = (f,id) => {
  const b=assignment(f,id)
  if(b)return [b.mark,b.name,b.work+' · '+b.take+' coin per day before premiums.',b.deal]
  return cases[id].versions.find(v=>v[0] === f.print[id])
}
const onLoan = c => ['inn','court','still'].includes(c.at) && c.has('libFolio')
const hall = 'libHall'
const page = (j,i) => j.books[i]
const badge = (f,id,i) => f.refuted.includes(key(id,i)) ? ' · rejected'
  : Object.values(f.pins[id] || {}).includes(i) ? ' · cited' : f.read.includes(key(id,i)) ? ' · read' : ''
const margin = 'The editor’s desk'
const issue = 'Open questions'
const black = 'The black folio'
const fieldName = (c,id) => c.place(cases[id].at).name
// library:report<case> is prior work at the Western College. A report
// collected after a book settles that line keeps the original citation.
const interpreters={well:'bank',pear:'sea',dog:'pit',bowl:'bank',play:'sea',nest:'pit'}
const credit={well:'Household physic',pear:'Land measure',dog:'The mineral art',bowl:'Hydraulics',play:'Diplomatic',nest:'The sidereal tables'}
const reported=(c,id)=>c.done('library:report'+id)
const reportHint=(c,id)=>(filed(c.f,id,cases[id].fact)?'Corroborate the citation for':'Supply proof for')+
  ' “'+cases[id].questions[cases[id].fact]+'” and earn Western College credit in '+credit[id]+'.'
function report(c,id,translated){
  const j=cases[id]
  c.mark('report'+id,(translated?'Translated':'Collected')+' field evidence for “'+j.title+'”')
  if(!filed(c.f,id,j.fact))pin(c,id,j.fact,8)
  c.log((translated?'Tib brings out the packet of accounts from local readers. You translate the witness’s words for the file.\n\n':'')+j.report+
    '\n\nThe Western College accepts this report as prior work in '+credit[id]+'.')
}
function testimony(c,add,id){
  if(reported(c,id)){
    add('report'+id,'Review the field report',{group:'Correspondence',hours:0,hint:'Western College · '+credit[id]},()=>c.log(cases[id].report))
    return
  }
  if(!c.done('archive:'+interpreters[id]))return
  add('correspond'+id,'Translate a field report from '+fieldName(c,id),{group:'Correspondence',hours:c.rank('lore')>=5?0:1,
    hint:reportHint(c,id)+' Lore 5 saves the hour.'},()=>report(c,id,true))
}
const site = c => topics.find(id=>cases[id].at === c.at)
const catalog = 'Catalogue'
const delay = 12

// Black cloth from a rebinding survives in two unreliable texts per case.
// Six distinct shelves allow the letters at the heads of the strips to mesh.
const leaves = {
  well:'I. I am Laet of the Fox and Firkin, once a chambermaid. The first book that came into my hands was a list of spoons. The last spoon in the list had a hole in it and I turned every cupboard out to find it.',
  pear:'II. One day a guest asked me why the inn had a hole in the door. I told her they used to feed the sick through it. I made that up. It was for the cat. I was tired of the cat.',
  dog:'III. Three years later that same guest, grown famous for her knowledge of the valley, published a book about the great sickness and the hole in the door. It gave the names of the dead. I knew them all.',
  bowl:'IV. I crossed the river and asked the dead about it. All had a different account of the matter. One recalled with great affection the soup passed through the hole. He had been born fifty years before the building of the inn.',
  play:'V. On the west bank I opened a house to keep their several accounts in. The dead came through the windows the first night it opened and took the lot away to make corrections.',
  nest:'VI. I cut this confession up for hinges to hold my books together. I thought it best that one thing in this library should be entirely my own. The spoon by the way was on a nail, to the right of the cat hole, all the time.'
}
const stitched = f => topics.every(id=>Object.hasOwn(f.patch,id))
const assembled = f => topics.filter(id=>Object.hasOwn(f.patch,id)).map(id=>leaves[id]).join('\n\n')
const filed = (f,id,n) => f.pins[id]?.[n] != null
const clues = (f,id) => cases[id].questions.map((q,n)=>{
  if(!filed(f,id,n)) return q
  const b=f.pins[id][n]
  return '✓ '+q+' '+(b===8?'Field notes':page(cases[id],b)[1])
}).join(' · ')
const instruction = 'Open a book and cite it against the question it answers.'
const intro = '“I’m Tib, the penciller. Pick a letter. Three answers from three sources and I can get it under the press. I’ll show you what the readers say about your proofs.”'
const seek = (c,id) => c.f.print[id] ? (assignment(c.f,id)?fieldName(c,id)+' · ':'')+edition(c.f,id)[2]
  : proved(c.f,id) ? 'Return to the West Bank Library to choose an edition or hear a private offer.'
  : filed(c.f,id,cases[id].fact) ? 'Keep reading in the West Bank Library at Stillwater.'
  : 'For “'+cases[id].questions[cases[id].fact]+'” try '+fieldName(c,id)+' or a book.'
const news = {
  nursery:'A row of little blankets is airing above the bakehouse.',
  pump:'A child is pumping water over the heads of three thirsty drovers.',
  watch:'The eyes of the ploughmen keep straying towards the lamp on Pear Head.',
  buoy:'A second sun shines on the sea from the new mirror on Pear Head.',
  hospice:'Grey muzzles on the rail of the pension house, sniffing for treats.',
  search:'Pudding has taken the whole class of puppies underground on a long rope.',
  release:'The little bridge on the island is just coming back together.',
  vow:'You can see two goldsmiths on the other shore practising a wedding dance.',
  stage:'A single lamp burns in the playhouse, even in the middle of the day.',
  mask:'The playhouse has the news from court posted up a full day ahead of the newspapers.',
  lift:'A piano rises slowly above the Stair. The noise it makes is a very long way below it.',
  roost:'Two young clouds are having a terrific scuffle over a bright piece of piano wire.'
}
function local(c,add) {
  const f=c.f, id=site(c)
  if(!id) return
  const j=cases[id], v=edition(f,id)
  if(id===f.active&&!reported(c,id)){
    const expert=c.done(j.mark)
    add('field'+id,j.field,{group:j.title,hours:expert?0:2,
      hint:reportHint(c,id)+(expert?' Your previous work here saves two hours.':'')},()=>report(c,id,false))
  }
  if(!v||f.due[id])return
  const patron=assignment(f,id)
  if(patron)return hired(c,add,id,patron)
  const [stamp,,hint,,label,log,gift,skill,heal]=v
  if(stamp==='roost'){
    for(const dest of ['green','still']){
      add('ride'+dest,label+' to '+c.place(dest).name,{group:j.title,hours:0},()=>{
        c.move(dest)
        c.log(log)
      })
    }
    return
  }
  if(f.last[id]===c.day)return
  add('work'+stamp,label,{group:j.title,hint},()=>{
    f.last[id]=c.day
    for(const [k,n] of Object.entries(gift)) c.give(k,n)
    if(heal)c.heal(c.maxHp)
    c.xp(skill)
    c.log(log+' You receive '+Object.entries(gift).map(([k,n])=>n+' '+c.item(k).name.toLowerCase()).join(' and ')+'.')
  })
}

function pin(c,id,n,i) {
  const f=c.f
  f.pins[id]??={}
  f.pins[id][n]=i
  c.xp('lore')
  if(proved(f,id)){
    c.log('Tib’s three ruled lines are full. '+cases[id].answer+'\n\nDecide which edition to print in the West Bank Library.')
  }
}
function registerRead(c,id,i){
  const f=c.f
  if(!f.read.includes(key(id,i)))f.read.push(key(id,i))
  if(f.read.length===topics.length*shelves.length && c.mark('reader','Read the entire West Bank collection')){
    c.give('ink',3)
    c.log(c.at===hall?'Tib writes your name across the foot of the catalogue. There’s a small drawing there of somebody asleep on a book. On the desk, a present of three horns of ink.':'On the last page your name appears in Tib’s hand. The book shuts with some difficulty. There are three little horns of ink in the spine.')
  }
}
function inspect(c,id,i){
  const f=c.f, [fact,title,by,text,note]=page(cases[id],i)
  f.open=i
  if(f.active!==id)f.rights=''
  f.active=id
  registerRead(c,id,i)
  const shown=f.refuted.includes(key(id,i))||f.pins[id]?.[fact]===i
  c.log(title+' · '+by+'\n\n'+text+(shown?'\n\nIn pencil — '+note:''))
}

function cite(c,add,id,i){
  const f=c.f, j=cases[id], [fact,title,,,note]=page(j,i), ref=key(id,i)
  const evidence='Evaluate “'+title+'”'
  if(f.refuted.includes(ref)){
    if(!c.has('libFolio'))mount(c,add,id,i)
    return
  }
  if(f.pins[id]?.[fact]===i)return
  for(const [n,q] of j.questions.entries()){
    if(filed(f,id,n))continue
    add('cite'+n,q,{group:evidence,hours:0},()=>{
      if(fact===n){
        pin(c,id,n,i)
        c.log('Tib writes in the margin. “'+note+'”')
      }else if(fact===-1)reject(c,id,i)
      else c.log('“Look again. '+note+'” Tib points to a different line in your notes. “'+j.questions[fact]+'”')
    })
  }
  if(!c.has('libFolio'))add('reject','Challenge its reliability',{group:evidence,hours:0,
    hint:'Find the two rejected sources in each case. Their bindings contain parts of a lost book.'},()=>{
    if(fact===-1)reject(c,id,i)
    else c.log('“Keep it. '+note+'” Tib draws a line under “'+j.questions[fact]+'”')
  })
}
function reject(c,id,i){
  const f=c.f
  f.refuted.push(key(id,i))
  c.xp('guile')
  c.log('“'+page(cases[id],i)[4]+'”\n\nThe spine cracks as Tib shakes the book. A strip of black cloth slips out. '+(c.has('libFolio')?'“Another copy of that passage.” Tib holds it up to the light. “She must have been very sure of this bit.”':'“A piece of our founder’s confession! We can bind it again with one strip from each case. Use a different shelf for each hinge.”'))
}
function mount(c,add,id,i){
  const f=c.f
  if(f.patch[id]===i)return
  const conflict=topics.find(other=>f.patch[other]===i)
  const name=page(cases[id],i)[1]
  const hint=shelves[i]+'. '+(conflict?'Replaces the strip from '+cases[conflict].title+'. ':'')+
    (Object.hasOwn(f.patch,id)?'Replaces the current strip for this case.':'')
  add('mount'+key(id,i),'Bind “'+name+'”',{group:'Bind · '+cases[id].title,hours:0,hint},()=>{
    if(conflict)delete f.patch[conflict]
    f.patch[id]=i
    c.log(leaves[id]+(stitched(f)?'\n\nThe whole book hangs together. Bring it to Tib at the black folio.':''))
  })
}
function folio(c,add){
  const f=c.f
  if(count(f.patch))add('reread','Read the assembled leaves',{group:black,hours:0},()=>c.log(assembled(f)))
  if(c.has('libFolio'))return
  if(stitched(f))add('finish','Return Laet’s confession to print',{group:black,hours:2},()=>{
    c.mark('founder','Reassembled Laet’s confession')
    c.give('libFolio')
    c.xp('craft',3)
    c.log(assembled(f)+'\n\nA girl in the livery of the Fox and Firkin climbs in through the window. “There were two spoons with holes in. Correct that please.”\n\nYou hold the book well out of reach as Tib works the press. Your own copy has a slip in it made of thin black cloth. Open it at the inn, the Last Court or Stillwater to read any book in the collection.')
  })
  else for(const id of topics)for(const i of cases[id].books.keys()){
    if(f.refuted.includes(key(id,i)))mount(c,add,id,i)
  }
}

function printing(c,add,id){
  const f=c.f,j=cases[id]
  if(!proved(f,id)||f.print[id])return
  auction(c,add,id,j.title,delay)
  for(const [stamp,label,hint] of j.versions){
    const print=add('print'+stamp,label,{group:'Print one edition',hint:hint+' Arrives in '+delay+' hours. Permanent choice.',hours:2},()=>{
      f.print[id]=stamp
      f.rights=''
      f.due[id]=c.hour+print.hours+delay
      c.give('coin',5)
      c.mark(id,'Published “'+j.title+'”')
      c.xp('heart',2)
      c.log('“'+j.title+'”\n\n'+j.answer+'\n\n'+label+'. Tib lays the type face down and hands you your share of the advance, five coin. A packet leaves for '+fieldName(c,id)+'.')
      if(count(f.print)===topics.length){
        c.mark('editor','Edited the six volumes of the West Bank Reports')
        c.give('gem')
        c.log('Tib takes a little hard stone from the toe of his shoe. “For scoring the lines on the plate. Mine used to be as big as my fist.” He signs the last volume with both your names.')
      }
    })
  }
}

function scene(c){
  const f=c.f
  if(c.at!==hall){
    const id=site(c)
    const text=f.print[id]&&!f.due[id]?(assignment(f,id)?.view||news[f.print[id]]):''
    if(onLoan(c)&&f.loan===c.at)return [text,'Laet’s little book lies open at '+shelves[f.shelf]+'.'].filter(Boolean).join(' ')
    return text||undefined
  }
  if(f.mode==='folio'){
    const base='The confession of Laet · '+count(f.patch)+'/6 hinges. '
    if(c.has('libFolio'))return 'Laet’s confession is in print. Your copy opens the stacks at the inn, Stillwater and court.'
    return base+'Challenge doubtful books from the reading desk to find strips. Use one from each case and at most one from each shelf. Replacing a strip puts it back in the box.\n\n'+topics.map(id=>cases[id].title+' — '+(shelves[f.patch[id]]||'missing')).join(' · ')
  }
  if(f.mode==='case'){
    const id=f.active,j=cases[id]
    const delivery=f.due[id]?'Delivery to '+fieldName(c,id)+' in '+(f.due[id]-c.hour)+'h. ':''
    const context=f.print[id]?edition(f,id)[1]+'. '+delivery+seek(c,id):proved(f,id)?'Choose a single edition below.':instruction
    const field=reported(c,id)?'':' Field notes from '+fieldName(c,id)+' '+(filed(f,id,j.fact)?'': 'answer “'+j.questions[j.fact]+'” and ')+'count towards '+credit[id]+' at the Western College.'
    return j.plea+'\n\n'+clues(f,id)+'\n\n'+(proved(f,id)?j.answer+' ':'')+context+field
  }
  if(f.mode==='shelf')return shelves[f.shelf]+'. Open any volume to see the letter it might help answer.'
  const welcome=c.done('library:editor')?'Tib has hung the six letters from a string above his desk. “I know where each one goes by the way it’s folded. You can always tell the people who’ve had a long think before they posted it.”':intro
  return welcome+'\n\n'+f.read.length+' of '+topics.length*shelves.length+' read · '+count(f.print)+' of '+topics.length+' published. '+(c.done('library:reader')?'You can reread the entire collection for free.':'First readings take an hour. Return to any text for free.')
}

function actions(c,add){
  const f=c.f
  const menu=(id,label,fn,hint='',group=catalog)=>add(id,label,{hours:0,hint,group},fn)
  function stack(loan){
    const i=f.shelf
    for(const id of topics){
      const [,name,by,text]=page(cases[id],i)
      if(loan)menu('loan'+key(id,i),name+badge(f,id,i),()=>{
        registerRead(c,id,i)
        c.log(name+' · '+by+'\n\n'+text)
      },by,shelves[i])
      else book(id,i,shelves[i])
    }
    for(const [n,name] of shelves.entries())if(i!==n)menu('shelf'+n,name,()=>{
      f.shelf=n
      c.log('You turn to '+name+'.')
    },'','Other shelves')
  }
  if(c.at!==hall){
    local(c,add)
    if(onLoan(c)){
      if(f.loan===c.at){
        menu('shut','Close the travelling folio',()=>{f.loan='';c.log('You tuck the slip back into the binding.')})
        stack(true)
      }else menu('loan','Open the travelling folio',()=>{f.loan=c.at;c.log('The shelf stands just inside the page.')},'Read the West Bank collection here.')
    }
    return
  }
  function book(id,i,group){
    const [,title,by]=page(cases[id],i)
    add('read'+key(id,i),title+badge(f,id,i),{hours:f.read.includes(key(id,i))?0:1,
      hint:by+' · '+(f.mode==='shelf'?cases[id].title:shelves[i]),group},()=>{
      f.mode='case'
      inspect(c,id,i)
    })
  }
  const home=()=>{f.mode='desk';f.rights='';c.log('Tib pushes the letters across the desk.')}
  if(f.mode==='desk'){
    for(const id of topics){
      const j=cases[id]
      const progress=f.print[id]?'published':proved(f,id)?'ready for press':count(f.pins[id]||{})+'/3'
      menu('case'+id,j.title+' · '+progress,()=>{
        f.active=id
        f.mode='case'
        f.open=-1
        c.log('Tib unfolds the letter from '+fieldName(c,id)+'.')
      },fieldName(c,id)+' · '+readCount(f,id)+' of 8 read.',issue)
    }
    for(const [i,name] of shelves.entries())menu('shelf'+i,name,()=>{
      f.mode='shelf'
      f.shelf=i
      c.log('Tib rolls the ladder over to '+name+'.')
    },topics.filter(id=>f.read.includes(key(id,i))).length+' of 6 read.','Browse by shelf')
  }else menu('desk','Return to the letters',home)
  if(f.mode==='shelf')stack(false)
  if(f.mode==='case'){
    const id=f.active,j=cases[id]
    printing(c,add,id)
    testimony(c,add,id)
    if(f.open!==-1){
      const i=f.open
      cite(c,add,id,i)
      menu('neighbours','Browse “'+shelves[i]+'”',()=>{
        f.shelf=i
        f.mode='shelf'
        c.log('You follow the shelf mark back to the stacks.')
      })
    }
    for(const i of j.books.keys())book(id,i,j.title)
  }
  if(f.mode==='folio')folio(c,add)
  else menu('folio','Examine the black folio · '+count(f.patch)+'/6',()=>{
    f.mode='folio'
    c.log(c.has('libFolio')?'In the catalogue under Laet, a second hand has added “See also Spoons, domestic.”':stitched(f)?'Tib bends the cover back until it touches the desk. All six hinges hold. “Shall I get the type out?”':'“Our founder’s whole book was cut up and used to mend the least reliable works on the shelves. Challenge a source you doubt. I’ll help you look inside the binding.”')
  },c.has('libFolio')?'Reread Laet’s confession.':stitched(f)?'Read the assembled leaves or take them to press.':'A lost book hidden in dubious sources.',margin)
  if(f.active)menu('putaway','Set aside the active letter',()=>{
    f.active=''
    home()
  },'Clear the research lead from your journal. All notes are kept.',margin)
}

const route = s=>s.split(' ').map(id=>'go:'+id)
const library = route('green woods fen under still libHall')
const trips = {
  well:'still under fen woods green',
  pear:'still court free quay coast',
  dog:'still under mine',
  bowl:'still',
  play:'still court free',
  nest:'still under fen woods fell sky'
}
const act = id=>'library:'+id
const letter = id=>act('case'+id)
const read = (id,i)=>act('read'+key(id,i))
const issueTests=topics.flatMap(id=>{
  const j=cases[id]
  const paths=route(trips[id])
  return j.versions.map(([stamp],index)=>{
    const excursion=index?[paths,act('field'+id),[...paths].reverse().slice(1),'go:libHall']:[]
    const proof=[0,1,2].flatMap(fact=>{
      if(index&&fact===j.fact)return []
      const i=j.books.map(b=>b[0])[index?'lastIndexOf':'indexOf'](fact)
      return [read(id,i),act('cite'+fact)]
    })
    return {name:stamp+' edition',steps:[library,letter(id),excursion,proof,act('print'+stamp),
      paths,'rest','rest',stamp==='roost'?[act('ridestill'),paths.slice(1),act('ridegreen')]:act('work'+stamp)],
      check:c=>c.done('library:'+id)&&c.done('library:'+stamp)&&(stamp==='roost'?c.at==='green':!!c.f.last[id])}
  })
})
const all=topics.flatMap((id,n)=>[
  n?[act('desk')]:[],letter(id),
  cases[id].books.flatMap(([fact],i)=>[
    read(id,i),
    fact===-1?[act('reject')]:i===cases[id].books.findIndex(b=>b[0]===fact)?[act('cite'+fact)]:[]
  ]),
  act('print'+cases[id].versions[0][0])
])

export default {
  id:'library',title:'West Bank Library',
  guide:{at:'still',text:'Find evidence in a river library and publish answers to six letters from across the valley.'},
  places:{libHall:{name:'West Bank Library',links:['still'],
    desc:'Two long desks and a press in a grove of pear trees. The dead are allowed in through the windows. At the far desk a man is sharpening pencils with an extraordinarily fine little axe.'}},
  items:{libFolio:{name:'Laet’s travelling folio',desc:'Open at the inn, Stillwater or the Last Court to read the West Bank collection. Read instantly in the archive.',slot:'offhand',traits:{lore:1,focus:1},tags:'paper cloth'}},
  init:()=>({active:'',open:-1,mode:'desk',shelf:0,pins:{},print:{},due:{},last:{},read:[],refuted:[],patch:{},loan:'',rights:'',known:{}}),
  scene, actions,
  tick(c,from,to){
    const f=c.f
    for(const [id,hour] of Object.entries(f.due)){
      if(hour>to)continue
      const [stamp,label,hint,report]=edition(f,id)
      c.mark(stamp,label)
      delete f.due[id]
      c.log('News from '+fieldName(c,id)+'\n\n'+report+'\n\n'+hint)
    }
  },
  journal(c){
    const f=c.f,id=f.active
    const pending=Object.entries(f.due).map(([x,h])=>'Delivery to '+fieldName(c,x)+' in '+(h-c.hour)+'h.')
    if(id&&!f.due[id])pending.push(cases[id].title+' · '+seek(c,id))
    if(pending.length)return pending.join(' ')
  },
  tests:[
    {name:'Finish reading at the inn',steps:[library,
      ['well7','pear0','dog1','bowl2','play6','nest4'].map((k,i)=>[
        i?act('desk'):[],letter(k.slice(0,-1)),act('read'+k),act('reject'),act('mount'+k)]),
      act('folio'),act('finish'),route('still under fen woods green inn'),act('loan'),
      shelves.flatMap((_,i)=>[i?[act('shelf'+i)]:[],topics.map(id=>act('loan'+key(id,i)))])],
      check:c=>c.done('library:reader')&&c.count('ink')===3&&c.f.active==='nest'&&c.f.read.length===48},
    ...issueTests,
    ...topics.map(id=>({
      name:'Monopoly · '+id,steps:[library,letter(id),[0,1,2].map(n=>[
        read(id,cases[id].books.findIndex(([a])=>a===n)),act('cite'+n)]),
        act('offer'+id),act('auction'+id),c=>{
          if(c.done('library:'+c.f.print[id])||c.f.due[id]!==c.hour+12)throw Error('Sale became public before delivery')
          return 'go:still'
        },route(trips[id]).slice(1),'rest','rest',act('rent'+id)],
      check:c=>c.done('library:private')&&c.done('library:'+c.f.print[id])&&c.f.last[id]>0
    })),
    {name:'Correction and reshelving',steps:[library,act('shelf0'),read('well',0),act('cite0'),act('reject'),act('cite1'),
      act('neighbours'),act('shelf3'),read('well',3),act('cite0'),act('mountwell3'),act('putaway')],
      check:c=>!c.f.active&&c.f.patch.well===3&&c.f.pins.well[1]===0},
    {name:'Six reports and a confession',steps:[library,all,act('folio'),
      ['well3','play3','play6','well3','well7','pear5','pear0','dog4','nest1','bowl6','play6','dog1','bowl2','nest4'].map(k=>act('mount'+k)),
      act('reread'),act('finish'),'go:still',act('loan'),
      shelves.flatMap((_,i)=>[i?[act('shelf'+i)]:[],topics.map(id=>act('loan'+key(id,i)))]),act('shut')],
      check:c=>c.has('libFolio')&&c.done('library:editor')&&c.done('library:reader')&&c.done('library:founder')},
  ]
}
