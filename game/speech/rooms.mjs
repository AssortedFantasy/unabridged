// Four language choices in each exchange: yard, porch, crossing, minutes.
// Digits award support to hands, parish, travellers and bench. A dash costs
// one. A marked line (fourth field) can be quoted back in the last hearing.
export const cases=[
  {
    title:'Before the bell',at:'speechRoom',chair:'Iven Rook, ferry lessee',
    open:'There was a queue of carts on the slip at five. A little before six the winch took the line on the wrong side of the drum. Two men went into the river and a third, Cott, had a hand caught between the turns. One of the men in the water was got out.\n\nThe ferry pays from the bell at six. This morning a clerk brought Cott a demand for the return of his advance.',
    brief:'Marn has eleven people in the next room who were there before six. Four were hoping for a place that day. Six were on the list. One was a girl sent out by her father to see what sort of day it was. Nobody can agree who told Cott to take hold.',
    motions:[
      ['Pay from first call',0,'Cover everybody called to wait, including casual hands. Two more coin on every day job.',
        'Put the first call in the book. If a man is free to walk away, put that in the book too. Until you do, he’s on your time.',
        'Rook goes straight to the back room and asks for the names of the eleven. He lets the girl go on the assurance of her father. There’s an argument about the four who were waiting for a place. Then you hear the scratch of his pen again.',
        'The waiting room has a slate at the door. A man with a raw place on his wrist chalks up the time somebody asked him to be there.'],
      ['Guarantee the named shift',3,'Guarantee pay to the list. Casual hands remain outside. One more coin on day work, three for baking and spinning.',
        'You had six names the night before. A name on that list buys a full day, whatever happens to the water.',
        'He signs at once. The six are given their pay in envelopes before they leave the building. Outside, four men ask Marn where she thinks they should stand in future. She tells them there’ll be a place marked out under the steps.',
        'Under the steps four men are standing very still, attending to the names as they come out.']
    ],
    settle:['Accept a private payment','Cott keeps his advance. The owner pays you 8 coin to drop the matter. Only fishing earns 2 extra coin.',
      'Rook writes “in personal consideration” across the head of the paper. Your eight coin are in a different purse from Cott’s money. Marn takes one look at the two purses, goes back to the ferry and gets on with loading.',
      'At the ferry the queue still forms an hour before the bell. A clerk is instructing a new hand where to put his fingers.'],
    turns:[
      ['Rook','“Mr Cott was on the slip early. So was my dog. What I need from you is some evidence that the man was working for me.”',[
        ['Name the job','3011','He had both hands on the line. He’d got a turn on the drum. What do you pay him to do after six?'],
        ['Ask about the visit','1300','Did you go to see him? Did you ask his wife what he was doing down there in the dark?'],
        ['Call the carter','1031','A man from the hills had the first cart. He saw you point to it and say, “Take her on.” He’s in the doorway.'],
        ['Read the hiring rule','0103','Clause five. Failure to attend for loading forfeits the day. What time did you require him to attend?']
      ]],
      ['Pell, on the waiting list','“Tell them about the other fellow too. The one in the water that you haven’t found yet. Was he on a list?”',[
        ['Stand up with Pell','302-','His name was Harrow. You’ll put his day down beside Cott’s, even if we have to keep the boats on this bank to see it done.',1],
        ['Allow the widow time','1310','His wife came out here to ask us to go on looking. Can one of you take over from her at the steps?'],
        ['Question the list','-130','Half the people on it answer to names somebody made up for them. We had to ask four different ways before his brother knew who we meant.'],
        ['Separate the claims','1-13','We’ll hear Harrow separately. If you put the missing and the injured in one claim, nothing is paid until a body is found.',2]
      ]],
      ['Widow Surn, holder of a share','“You propose to spend the winter mooring money. I live on that dividend. My late husband was a ferry hand for thirty years.”',[
        ['Open the books','3101','I’ve seen those boats moored. There’s an allowance for three men and a bit of rye cake in there. Whose dividend have they been paying?'],
        ['Find a floor','0302','Set a sum aside for a small holder with no other income. I’ll say it again when we come to find the money.'],
        ['Compare the charges','0131','A cart from the Cantons pays twice what a cart out of Brackenford pays. Did anybody tell you where the difference goes?'],
        ['Charge the lease','1013','If your income is at risk we have a bad lease. The security on it is worth four times this claim. Call it in.']
      ]],
      ['Rook','“If I lose the lease you’ll have a different man here tomorrow. He may prefer to take on people with both hands.”',[
        ['Answer the threat','320-','You’ll have the same gang tomorrow. We’ll take Cott up to the office with us when you call the names.'],
        ['Ask a practical question','1301','Cott read that demand out to me with the paper flat on his knee. Who’s keeping the tally at the upper gate these days?'],
        ['Offer the tally','1130','We’ll teach him the words the drovers use for short weight and bad footing. You can have a tally man who hears both sides.'],
        ['Specify reinstatement','1003','Put his name on the pay list for the next vacancy. If he refuses a suitable post you can bring the paper back here.']
      ]]
    ],
    evidence:['The altered bell book','You hold the page up against the pane. Two holes at the top, one at the bottom. Marn puts a call slip over it. Five o’clock. The holes match.','A porter called Fern took it out of the office. He sleeps on the premises.'],
    loss:'Fern comes up the lane with a blanket over his head. All the room he has left in the world is under that blanket.',
    amends:'You find a place for Fern above a chandler’s shop. For a long time afterwards he won’t sleep with a light on the stairs.',
    veto:'The lease has six weeks to run. Rook puts the papers in his coat. “Unless somebody here is authorised to sign for these people I’ll deal with them one at a time.”'
  },{
    title:'The communion list',at:'speechAlms',chair:'Sister Ane, keeper of alms',
    open:'Ane has a list of people who came to prayers on Sunday. Beside her a woman is weighing out dry beans. If your name is on the list you get a pint. A man in a blue cap says he attended the evening service in the lower town. The woman pours the beans back.\n\n“You can come up with your neighbours next week,” she says.',
    brief:'Ane began this kitchen with twelve cups, a barrel and a loan from her brother. This month the town has paid for two thirds of the food. The barrel is hers. Six families from over the pass have stayed away since she began asking them to kneel.',
    motions:[
      ['Make the kitchen public',1,'Feed by need. Move the store to town hands. Bread, fish and herbs cost 1 less.',
        'Keep the chapel door open. Put the food next door. One key to the woman weighing it, one to the people paying for it.',
        'Ane unlocks the door with a small black key. She opens the other hand and shows you the hole the teeth of it have made in her palm. “I used to take it to bed. Just in case.” She carries the empty barrel out on her back.',
        'The little room next to the chapel smells of soup. Ane has the old barrel out for rain at the end of her garden.'],
      ['Keep a parish kitchen',3,'Accept private visits in place of worship. The order keeps a list of visitors. Baking earns a meal token.',
        'Let any member of the house call on a family at their own door. A call made in good faith will stand for attendance.',
        'Ane draws a line down the middle of each page. The new column is headed “At home.” Brother Cleve starts at the end of the lane. At three doors he has to explain that it is quite enough for them to answer.',
        'The visitors go out two by two. Several houses have put a bench outside so nobody has to cross the threshold.']
    ],
    settle:['Buy the six families out','Pay 6 coin for a private supply. The attendance rule stands.',
      'The woman weighs out six parcels and fastens each with a piece of frayed twine. The seventh family in the queue takes off their hats and waits for the bell.',
      'People have learnt the safe thing. They come in late, stand near the door and go out together when the beans arrive.'],
    turns:[
      ['Ane','“I go and ask a merchant for a sack of peas. He gives it for the love of his maker. Are you going to ask me to deceive him?”',[
        ['Say who milled it','3110','There’s a woman here who sat up half the night drying those peas. Did you ask her what she thought should be done with them?'],
        ['Invite him to supper','1301','Let him come and sit next to the man in the blue cap. If he wants the peas back I’ll go down to the store myself.'],
        ['Give the other prayer','0130','Here’s how they say it over the pass. “Put a bowl between us and let him who is hungry eat.” I’ve heard that in this house too.'],
        ['Separate the gifts','0103','He can give what he likes with whatever conditions you accept. Let’s see how much of what’s in that bin came out of the rates.']
      ]],
      ['Brother Cleve','“A woman at the back is asking about children. Her husband won’t come in. Is she to bring them without him?”',[
        ['Start with breakfast','3100','She’s on the morning gang. If she has to bring them here at that hour somebody else will get her place.'],
        ['Put it to the room','0311','Would anybody here send a child to wake a father who’d said no the night before?'],
        ['Bring the woman in','-130','Ask her to come up here if she wants to. Let’s get through one of these questions without somebody telling us what the woman meant.'],
        ['Protect the child','0203','You’ll have to put it in the minute if the answer is yes. “We consider the conduct of the father when we feed the child.”',1]
      ]],
      ['A voice at the side door','“That family has a horse. My sister sold hers last winter. I’d like to know what good it does, being honest here.”',[
        ['Name the hire','3011','They’re paying a penny a mile on that horse. If it went lame tonight they’d have a collar to their name.'],
        ['Offer a private visit','1301','If your sister will let me in I’ll come round this evening. We won’t be asking about the horse in front of a room full of people.'],
        ['Refuse the comparison','113-','If you’d like to change places with that family I can take you up tomorrow morning to where the road fell in. Bring a spade.'],
        ['Agree to inspection','0-13','Open the register once a quarter. Let the ratepayers see where each measure went.',2]
      ]],
      ['Ane','“I put my name to the loan. I sat with them all through the fever. You’ll have a new scheme every winter. Where will you be in the spring?”',[
        ['Divide the rota','3101','There are fourteen of us here who know how to stir a pot. Give us two evenings each and take a month off.'],
        ['Give her the last word','0311','I’d like you to tell these people what it was like the night your brother brought the last sack in. Stay there, please. I’ll sit down.'],
        ['Open a second door','1031','They feed forty people a day at the post over the pass. I can bring you a woman from there who’ll be here in the spring.'],
        ['Underwrite the debt','0103','Put the balance against the next quarter. You’ll be out from under that loan in March.']
      ]]
    ],
    evidence:['Seven unissued portions','A girl from the weighing table has brought the cut ends of seven strings. Each one has a label on it. Seven full portions entered in the return. None went out.','Her name is Mel. Her place at the table pays for a bed in the dormitory.'],
    loss:'Mel’s things are in a flour sack on a step by the tradesmen’s door. It has begun to rain.',
    amends:'You walk up to the dormitory together. Ane gives the girl a dry shift and tells her to choose her own bed.',
    veto:'“The town’s money will last a month,” Ane says. “I can get you through the winter. Unless you’ve found somebody else, I think we know what we’re going to do.”'
  },{
    title:'The shed at the wall',at:'speechGate',chair:'Bailiff Sen',
    open:'The kennels have burnt down. Three people are hurt. A lad who was asleep in the shed with the dogs hasn’t come home. In the first hour after the fire somebody saw three families from the far cantons leaving by the vineyard path.\n\nBy evening the bailiff has an order drafted. Everyone born beyond the third wall must leave by noon.',
    brief:'Sima’s brother Abel was one of the men on the path. He has a little red book full of names of people who moved their goods into the kennels after the toll went up. He would like you to ask a very specific question about lamp oil.',
    motions:[
      ['Demand individual hearings',2,'Stay the removal. Let residents vouch for one another. Rope and cloth cost 1 less. Get an interpreter’s warrant.',
        'Give us a name and a complaint for every family you want removed. Let each answer in the language they know best.',
        'Sen turns the paper face down and holds the point of the pen on it until a dot comes through. Then he asks for an interpreter. The people at the back pull two benches apart to let Sima through.',
        'The orders for removal are still on the wall. Across each one a different hand has written the name of a neighbour.'],
      ['Licence the settled carriers',3,'Protect licensed households. Six without a cart must leave. Iron and ink cost 2 less.',
        'Guarantee a house to anyone who can produce last season’s bills of carriage. Take the toll at the gate and issue a licence there.',
        'The licensed carts go through first. A man runs back three times with altered papers before the watch lets his son follow. At noon six families go over the wall with what they can carry.',
        'A licence is painted on the bed of every cart. A few families are sleeping there now.']
    ],
    settle:['Escort the families out','All twenty households leave. You earn 12 coin as a guide.',
      'By noon a long line has formed at the top wall. When you reach the turn in the path a woman asks if she can look back. You notice, for the first time, that none of them has.',
      'It’s possible to walk the whole length of the market without hearing the accent from the far cantons. A new rate is posted every day.'],
    turns:[
      ['Sen','“They made off at the first sign of fire. I want somebody here to give me a reason for that.”',[
        ['Start with the shift','3020','The road gang leaves before dawn. Go down tomorrow and watch them go. Take the time.'],
        ['Look at the injured','1301','A boy at the infirmary has both his hands wrapped up. He can tell you the name of the woman who carried him there.'],
        ['Quote the warning','0131','I’ll give you the exact words of the watchman. “Get up. Get the children out. Take the path.”'],
        ['Fix the hour','0013','You’ve taken down that they left at four. Your man reported smoke at five past. Which clock was he using?']
      ]],
      ['The kennel master','“I’ve buried three good dogs. He can’t be bothered to come and look at them. I should like his name read out here.”',[
        ['Blame the store','301-','You put four barrels of oil against a plank wall. I was told to ask how much you made on the storage.'],
        ['Go with him','1300','We’ll go together after this. I’d like to know where that lad bedded down and how far it was to the door.'],
        ['Withhold the name','013-','You have my name. Until you can tell me what happens to a man whose name goes up on that wall, that’s the one you get.',1],
        ['Offer the book','0-23','There’s a list of the carriers and their goods. I’ll put it in the hands of the court under seal.',2]
      ]],
      ['A master carter','“I’ve taken half what I charged ten years ago just to keep the horses fed. They’ve got three generations under one roof. How’s a man to stand up to that?”',[
        ['Put a floor on haulage','311-','Name the least a man can work for. Then let every cart leaving this yard take that much or go home empty.'],
        ['Count the dependants','1301','Three generations. How many full fares, do you think, and how many people needing help to get up the stairs?'],
        ['Ask who cut the rate','1031','Last month I saw a notice in two languages. Same merchant. Two prices. Did you think it was the drivers who put it up?'],
        ['Inspect the tenders','1103','Let the clerk open the last six tenders. We’ll see if the lowest charge is being passed on to the customer.']
      ]],
      ['Sima, very quietly','“They’ve found the boy. He’s at the upper house. He won’t come down unless I give him my word that you won’t make him stay here.”',[
        ['Find a new place','3100','There’ll be a bench for him at the ferry. They want somebody who can work leather.'],
        ['Promise a room','0310','He can have the end room by the kitchen. Nobody has to know he’s there.'],
        ['Leave it to him','1031','Ask him to come as far as the wall. We’ll go up to him. He can go over it when he’s had his say.'],
        ['Take a deposition','0013','Two officers and an interpreter can go up to take his statement. There’s no power here to hold him.']
      ]]
    ],
    evidence:['The oil receipts','Three receipts, one for each member of the toll committee. The carriers paid for dry storage at the stone house. Six barrels of oil were sent to the kennels instead.','Abel signed for them. A man in the front row has just caught sight of the signature.'],
    loss:'Abel’s mare comes in alone that night with a belt round her neck and the cart gone. They find him in a ditch about halfway from the house.',
    amends:'A carter you spoke to at the hearing brings the wheels round at daybreak. By evening you have Abel’s cart back on the road. Sima sits beside him for the first journey.',
    veto:'Outside the hall a cart is being backed up to the door. The watch would like to know if the families are getting in under their own power.'
  },
  {
    title:'One chair for the valley',at:'speechChamber',chair:'Mayor Verran',
    open:'The mayors of six river towns have agreed to send one person to the annual court. A small fee on each ferry crossing will meet the cost. An election is to be held after dinner. The largest delegation present consists of people who have never paid a fee in their own name.',
    brief:'The mayors left two blank spaces on the instrument, each the length of a thumb. Any two instructions that fit in those spaces will bind the chair at court. The rest she may pursue on her own time.',
    motions:[
      ['Elect by residence',2,'Include lodgers and travelling households. Elect Sima. The committee pays the fare.',
        'Any person who slept on either bank through the last high water may cast one stone. The person with the most will carry our two instructions.',
        'It takes until dark to get through them. The little boy at the door goes to sleep on his feet. When the count is read Sima Darr gets up and asks them to do it again. Then she goes home and tells her mother.',
        'Every month Sima comes home with a packet for the speaking room. Every month a man in a very good coat comes in and asks to see her fare receipts.'],
      ['Elect by subscription',3,'Only paid members vote. Elect Holt. The merchants pay the fare and give you 15 coin for expenses.',
        'A vote belongs to each subscription, whoever pays it. Nothing in that form prevents a room of twenty people taking up twenty subscriptions.',
        'Holt is the first of the mayors’ candidates who can read a bill all the way through without stopping. He wins by an appreciable margin. He comes down to the well and asks you to sign for fifteen coin.',
        'Holt’s petitions are folded in thirds with the two instructions on the front. Subscriptions have gone up a penny.']
    ],
    settle:['Stop the election','No chair or charter. The mayors refund the ferry fees to the lessees.',
      'The little tin of voting stones goes back on the shelf. The mayors have asked you to thank the people who came in from the country for taking an interest.',
      'The annual court meets without the river towns. A board outside lists the business they may bring next year.'],
    turns:[
      ['Verran','“Do we have any reason to think the people outside care to spend good money on somebody to talk on their behalf?”',[
        ['Name a shift','3101','The coopers have offered a penny a week a head. They want to know who’ll be there when the new measure comes in.'],
        ['Open the letters','1310','I have twenty letters from people who can’t come. I’ll start with the shortest. “Do go. Don’t let them put it off again.”'],
        ['Open the doors','203-','They’ve paid to come all this way. Open the doors. Ask them.'],
        ['Ask for the receipt','0103','You’ve been taking the fee these last three months. I should like the treasurer to tell us what’s left of it.']
      ]],
      ['The rector of the lower parish','“The women in my cure have asked me to represent their interests. I can see no prospect of hearing each one separately.”',[
        ['Count out loud','3100','It took you half a minute to get from one end of that sentence to the other. We could have counted fifty women by now.'],
        ['Ask for his authority','0311','When they asked you, did you tell them they had a choice?'],
        ['Offer to carry the vote','1130','You can have their papers to this table by the end of the afternoon. I’ll send two people with you.'],
        ['Recognise a proxy','0-13','Take a mark before two witnesses, one of their choosing, and we’ll accept the paper.']
      ]],
      ['Holt','“Sooner or later somebody will have to disagree with us in public. What happens to this person when the first instruction costs people dear?”',[
        ['Give a right of recall','302-','The shift that sent you here can bring you back. Put that in writing too.'],
        ['Call for a hearing','1301','Give the people who lose by it a chance to be heard first. Somebody who’s going to pay deserves that much.'],
        ['Set the place','0131','Bring the chair down to the river once a month. I won’t have people paying to travel up there to tell her what she’s done.'],
        ['Enter a term','1013','One winter. No renewal without a fresh count. Nobody keeps a room at public expense for life.']
      ]],
      ['Sima','“If I go up there I have to leave the cart here. How much is this going to cost my family?”',[
        ['Pay the hire','3011','The daily hire of a cart and a horse. If you make a loss on the difference I’ll go down to the yard myself.'],
        ['Offer help at home','1302','There are people here who can take a turn at her house. Give us the dates.'],
        ['Speak of the distance','1031','A room on the road, feed, ferry both ways. Start leaving things off that list and you’ve already picked the only person who can go.'],
        ['Control expenses','1103','Bring the bills to the committee. They’ll be public, including any costs I happen to incur myself.']
      ]]
    ],
    evidence:['The second subscription book','The dues of thirteen persons have been paid by the same hand from the mayor’s account. All thirteen have given their vote to one man.','Holt took the copy after shutting time. The clerk of requests stands to lose his pension.'],
    loss:'The key to the grille is taken from Holt as he leaves. There’s nobody at the office in the morning to sign for his years of service.',
    amends:'You get his service entered in a duplicate book. The first payment is six weeks late, but it comes.',
    veto:'Verran lets the little tin slide from one hand into the other. There’s a good deal more noise from outside than in.'
  }
]
export const planks=[
  ['A penny on the day','Committee jobs earn 1 extra coin.','Every gang in the valley puts up the new rate. At the edge of town two old partners have decided to go on working with their own hands.'],
  ['Oil at cost','Oil costs 1 less at market.','The infirmary lamps burn until dawn. For the first winter in a long time there are no burns in the night ward.'],
  ['Road allowance','Letter delivery and paid work on Pith shores earn 2 extra coin.','A small printed table of distances now travels with each bag of letters. The entry for the Jade road has been corrected in red.'],
  ['Payment for public words','Signed editions and flytings won pay 2 extra coin.','The public reader takes her place beside the toll man. They have whittled a slot for her money in the same box.']
]
export const convert=code=>[...code].map(n=>n==='-'?-1:+n)
export const resultKey=[['day','roll','purse'],['town','visits','six'],['stay','licence','exile'],['resident','dues','vacant']]
export const result=(k,i)=>i===2?cases[k].settle[0]:cases[k].motions[i][0]
export const afterlife=(k,i)=>i===2?cases[k].settle[3]:cases[k].motions[i][5]
export const jobs=[
  {
    name:'Keep an early turn',act:['fish','spin','bake','ore','oil','salt','speech:rig'],days:2,
    say:'Tomorrow or the day after I’ll put in a turn with you. You can show me what I missed.',
    hint:'Work a shift at the ferry, oven, wheels, press, pans or mine.',
    kept:'A woman you didn’t know was watching holds your place for you while you go for a drink. “Well,” she says, “that’s once you came.”',
    broken:'The hands take their break in the lee of the shed. One of them puts a cup down at the empty place, waits a minute and pours it out.'
  },{
    name:'Bring a meal to the chapel',act:['speech:mealRun','silk:soup'],days:3,
    say:'There will be a meal here before the week turns. Come and fetch me if there isn’t.',
    hint:'Bring bread and fish to the alms room, or serve the Lorn strike kitchen.',
    kept:'At the back of the room they’ve put out a little dish of salt for each table. A man takes one home in a twist of paper.',
    broken:'Ane walks down to the lane at dusk and back again. When she gets in she takes her own supper off the stove and divides it in half.'
  },{
    name:'Give evidence in two languages',act:['speech:sign','deliver','stage:resident'],days:3,
    say:'I’ll carry the answer back myself. I won’t leave you waiting on an interpreter.',
    hint:'Translate a notice at the wall, deliver letters to Brackenford or found a resident theatre company.',
    kept:'Sima takes you round to meet the families. She pronounces each of their names twice, once for you and once the way they say it.',
    broken:'“He’ll have read the answer before I have,” says Sima’s brother. “I ought to be used to that by now.”'
  },{
    name:'Open your books',act:['speech:audit','press:defend','stage:print'],days:2,
    say:'My accounts on the table, two days from now. Every penny and the name of the person who gave it.',
    hint:'File accounts with Holt at the chamber, defend a newspaper report or put a play in cheap print.',
    kept:'There is a long and perfectly serious discussion of the cost of your dinner on the road. In the end the committee allows it.',
    broken:'Holt gets up from his supper to enter the delay in a book. His wife has asked him before about keeping a pen at table.'
  }
]
