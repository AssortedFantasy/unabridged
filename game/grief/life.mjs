import {titles,option,remember,resolve,arrange,clear,bill,coins} from './common.mjs'
import {start} from './week.mjs'

export function stairs(c,add){
  const f=c.f
  const doIt=option(c,add,'The Pikes')
  if(!f.started) {
    doIt('knock','Answer the girl’s call','The girl has a line of blood round her thumb where she has been worrying a loose bit of skin. “My dad’s died,” she says, looking at your collar. “Drowned. We have to have a big board from the yard round the back. There’s one end I can get if you get the other. Will you? My name’s Nell.”')
    if(f.knock){
      doIt('carry','Take the heavy end','You go backwards up a little slope under the kitchen window. Nell takes a long time getting round the corner, well after there’s room to get through. Only when she is ready does she lift the latch.\n\nHer mother is putting a clean cloth over a dark head on the floor. The little boy on the step is drawing a boot in the ashes with a stick.',{hours:1,hint:'Help a family through a death and the two years after. You can come and go.'},()=>{
        start(c);c.move('grTable')
      })
      doIt('cash','Pay the yard boy to take the boards','When you arrive with him the girl is alone on the ramp and all the doors in the row are open. You hold the old wheelbarrow steady for the two of them to put the boards across. Inside a boy is drawing in the ashes. His mother looks up at you, very tired, as if you had made an appointment she had forgotten.',{cost:{coin:1},hint:'Stay and help the Pikes through the next two years.'},()=>{
        start(c);c.move('grTable')
      })
    }
    return
  }
  if(!f.finished){
    doIt('street','Find out whose chairs are whose','Most of the furniture in this row of houses has lived in at least two of them. One of the chairs the Pikes borrowed when Nell was born has grown little permanent places in the floor for its feet. You spend the afternoon returning six things for which people have in fact bought replacements.',{hours:3,hint:'Earn three for the house.'},()=>{f.bank+=3})
    if(f.ch>0&&!f.boarder&&!f.noRoom)doIt('let','Take in a second paying guest','Tib from the bleach field comes in with her wash bag and a folded newspaper. She has been sleeping with two other women in a little room over the carter’s. “I get the bed by the door,” she says. “I walk.”',{repeat:true,hours:1,hint:'Save two rent each sample week. You’ll lose the use of the room for paid sewing work. End the arrangement here.'},()=>{f.boarder=true})
    if(f.boarder)doIt('unlet','Help Tib move across the lane','She has the whole room measured up in a piece of thread before you have got the mattress off the bed. “I’m not walking in my sleep any more,” she says. “At least that I know of.”',{repeat:true,hours:2,hint:'Restore the back room. The two pennies of rent relief end.'},()=>{delete f.boarder})
  }
  if(f.finished&&f.lodging!=='room'){
    const invited=f.lodging==='friend'||f.doorKey
    doIt('settle','Bring your things to Penny Stairs',()=>(
      invited?'You start to ask Mara about the rent. She puts a finger to her lips. “Let me hear.” Upstairs, the unmistakable scrape of a heavy chest being dragged out of the way of a bed. “I thought so. He heard you coming.”':
      'You put down four pennies. Mara sets them out in a square. “One for each leg. Don’t say anything about the short one.” You find the fourth penny again that night, wedged under the foot of the bed.'
    )+'\n\nThere is a key in the lock. Tod shows you which way you have to lift the door.',{
      cost:invited?{}:{coin:4},hours:2,hint:'Keep the room under the eaves. Sleep there for full health and a hot roll once a day.'+(invited?'':' Free after you put your mark on the door.')
    },()=>{
      f.lodging='room';c.mark('lodger','A key to the house at Penny Stairs')
      remember(c,'Tod made room for the bed.')
    })
  }
  if(f.ch>=1&&!f.finished){
    if(!f.lodging) {
      doIt('lodge','Move into the room under the eaves','Mara looks up from the table. “A lodger’s a lodger. You’ll have your own key. If one of them goes through your things you’re to tell me straight away.” The small boy has the courage to look you in the eye. “Where will you keep the key?”',{cost:{coin:4},hours:2,hint:'Add four to the purse. A permanent room and a place for travelling friends. No further rent.'},()=>{
        f.bank+=4;f.lodging='room';c.mark('lodger','A key to the house at Penny Stairs')
      })
      doIt('near','Take a chair by the door instead','“I’ll be as glad to see you if you never bring another penny,” Mara says, and then thinks about it and says she could have worded that better. She has a good laugh at herself. Without fuss Nell hangs your mug on the hook at the end.',{hint:'Visit as a friend. Earn money for the house by letting the room to a night worker. You can move in later.'},()=>{
        f.lodging='friend';c.xp('heart')
      })
    }else if(f.lodging==='friend')doIt('stay','Put your things in the room after all','Your bag and boots make a rather forlorn little heap at the foot of the bed. At supper the boy comes to lean against the back of your chair. “Are you here when we get up?”',{hours:2,hint:'Become a lodger. Lose the occasional room fee.'},()=>{
      f.lodging='room';c.mark('lodger','A key to the house at Penny Stairs')
    })
  }
}

export function houseScene(c) {
  const f=c.f
  if(!f.started)return 'Through the open door a girl on the steps gestures urgently at you. She is waiting at Penny Stairs.'
  if(f.finished)return f.supper?'Mugs for the lot of you within reach of the table. Washed and upside down except for one that is full and going cold.':'The two years are over. There’s still a meal to put together.'
  if(f.ready)return [
    'Someone has put a brick by the fire to warm. The door is off the hinges for getting him out.',
    'Nell turns her father’s cap over and over, trying to find the shape of his head in it.',
    'A little path in chalk marks out the room before any of the furniture has moved.',
    'Somebody is up all night folding and unfolding clothes at the foot of a bed.',
    'The boy has taken the pencil out to show the children in the next house.',
    'The old board is back from the yard and lying across the trestles where it lay before.',
    'A pair of very handsome stockings hangs over the back of a chair.',
    'The boy has his boots lined up with the soles to the fire for tomorrow.',
    'Mara stands for a minute to get the crick out of her back. Then everyone leans in and she cuts the first slice.'
  ][f.ch]
  return [
    'Arn Pike lies on the boards under the sheet. His wife Mara has drawn her chair up very close. There is another place beside her.',
    'In three days the flower jugs have started to stink. The first ordinary visitor is waiting on the step with his hat against his stomach.',
    'A single great wheel lies on the table. Mara has the little hammer in the hand she is using to point out the window.',
    'Nell, seventeen, is asleep with her face in the pattern book. There is an offer from a glazing shop in Lorn and a second one from the sail loft at Orr Ferry.',
    'On the table is a letter for Tod. Someone has read it to him and he is under the impression he owes a man in the city a hundred pounds.',
    'A year to the day that Arn didn’t come home. Or near enough. The first of the cards is wedged behind the glass in the cupboard.',
    'Mara has put on a pair of silver earrings and then taken one of them out again. She is studying her neck in the back of a spoon.',
    'A bundle of clothes and a heel of bread are missing. You can see where it started from the dirt that has come off a small pair of boots under the table.',
    'Two years. The children’s marks on the door have got so close to the split in the wood that soon you’ll have to start a new set. The table has developed a wobble.'
  ][f.ch]
}
export function chapters(c,add){
  const {f}=c
  const ask=option(c,add,titles[f.ch]),choose=option(c,add,'At the table')
  if(f.ready||f.finished)return
  switch(f.ch){
    case 0:{
      ask('sit','Sit down beside her','“My name is Mara. You’re whoever helped Nell with the board.” She holds her hand out over the sheet and you shake it. “He pulled a boy off the shoal at the far end of the pier. The boy’s all right. That’s what I know to tell people.”\n\nUnder the table her feet in their slippers rest on a piece of polished ash between the two wheels of her chair. One slipper has a hole in the toe.')
      if(!f.sit)break
      ask('small','Ask what the boy at the fire knows','“He knows he’s dead. He saw them bring him in. Nine last Tuesday, and we’ve gone and lost the money for his penny supper.” Tod stirs at the sound of his name and draws the two laces in. “He may ask you,” she says. “I can’t seem to make my mouth go round it today.”')
      ask('mick','Find out who else to tell','Nell is writing a list with great concentration. From time to time she consults the chalkboard her mother keeps for work. Last she puts “our Mick” and wants to rub it out. “Half of ours,” she says. “Dad had him before. He hasn’t been this side of the river in six years.”\n\nMara, from the sink, quite distinctly says “seven”.')
      if(f.small&&!f.told){
        choose('plain','Tell Tod his father drowned','You have to say quite a bit of it twice. The next question, from the look of him, will be difficult. “If they dry him?” You shake your head. “Even right in front of the fire?” When he understands you have told him all you know, he pushes his stick into your hand. You finish the boot together.',{},()=>{f.told='plain';remember(c,'Tod asked about drying him by the fire.');c.xp('heart',2)})
        choose('chair','Stay until Mara can tell him','You draw a seam on the boot and the little row of dots along it where the needle went through. She sits a good hour with an empty cup between her hands before she comes down on the hearth rug beside the boy and tells him the worst thing he’s ever heard. You mind the door.',{hours:1},()=>{f.told='wait';remember(c,'You kept the callers out while Mara spoke to Tod.');f.week.fire++})
      }
      if(f.mick&&!f.message){
        choose('send','Send for Mick at once','Nell leans out of the window for the yard boy. “Tell him Da’s here, if he wants to see him. Tell him to come round the front.” Mara reaches for the big jug. There are nine cups on the dresser and she needs a tenth.',{hint:'He’ll be here for the vigil.'},()=>{f.message='now';arrange(f,'mick')})
        choose('slow','Let Nell write to him afterwards','You give her the end of the stub of candle for melting the wax. “I’d rather he got it from me,” she says. “He’s my brother. There’s a face Dad used to make when he was looking at him and I know he’ll make it if he sees Dad.”',{hint:'He’ll miss the vigil. You can call on him later.'},()=>{f.message='later';arrange(f,'mick')})
      }
      if(f.told&&f.message){
        choose('crowd','Keep the front door open','Someone has laid a second cloth outside in the passage. A boy with his hair sticking up at the back is handing round the hot onions. The men from the boat take a corner each of the board. They leave the one on the right for the little boy, low enough for him to touch it with his hand.'+(f.message==='now'?' A man you don’t know has him by the coat for that dangerous little distance down the slope.':' As the board goes by Nell slips a very small envelope under the sheet.'),{hours:4,hint:'An open wake needs five meals. The crew will take work off the family’s hands.'},()=>{
          f.crew=true;resolve(c,'funeral','open');remember(c,'They lowered a corner of the board for Tod.');c.mark('wake','Kept watch at Penny Stairs')
        })
        choose('private','Let the boats go by','You close the shutters on a great loud scrubbing of boots. Mara puts two fingers under a loose lock of hair and turns it over the way she liked it.'+(f.message==='now'?' Mick has got as far inside as the rug. The boy stands on his feet and he walks him forward.':' Nell has tucked away one cuff link to give to Mick.')+' For a while, in the quiet, you can hear the work going on on the other side of the wall. Voices low and quite distinct through the thin brick. At the last Nell kisses him on the end of his nose.',{hours:4,hint:'A wake at home. Three meals. The family will have a little time to sort his things.'},()=>{
          f.private=true;resolve(c,'funeral','shut');remember(c,'Nell kissed him on the nose.');c.mark('wake','Kept watch at Penny Stairs')
        })
      }
      break
    }
    case 1:{
      ask('owner','Hear the ordinary visitor out','Bess Hamp has had the boat out of the water. She and Arn owned it between them down to the spare bung for the water barrel. “I’ll buy your half this minute. If you keep it, I need two a week off you for the berth till we get her back in.” She sucks her teeth. “I can’t go down to her by myself in the morning.”')
      if(!f.owner)break
      ask('sound','Find out what it would take to launch','A couple of new boards, the bottom to dress and someone else for Bess to take out with her. You could do the boards in the yard. She offers to show you the way with them if you come across to the quay.\n\n“Will you go in his place?” Mara says when the woman has gone. “Somebody is going to have to say it. I won’t put it to Nell.”')
      if(!f.sound)break
      choose('sell','Help Mara settle on a price','They get down to it in earnest. Bess offers eight for the boat and Mara, who sewed the seat cushions nineteen years ago and made a new set the spring before last, wants paying for both. They settle where you thought they would. Nell has been there through the whole of it holding her father’s cap against her knee.',{hint:'Sell the share. Add twelve now, plus two with Speech 1. The boat will go back to work with Bess.'},()=>{
        f.bank+=12+(c.trait('speech')?2:0);arrange(f,'bess');resolve(c,'boat','sold');remember(c,'They argued about the seat cushions.')
      })
      choose('retain','Offer to get her back on the water','Nell lets out a breath. Mara waits for her to leave the room. “I cannot do another season with somebody I love in that boat.” She lays the money for the berth on the dresser. “And I can’t bring myself to be done with it. I’m a pair of bloody fools.”',{hint:'Two extra due each sample week until you launch. Build the boards in the yard and find Bess at Orr Ferry. Repairs will earn a share.'},()=>{
        arrange(f,'bess');resolve(c,'boat','keep');remember(c,'Mara said she was a pair of bloody fools.')
      })
      break
    }
    case 2:{
      ask('wheel','Help Mara turn the wheel','“I’ll tell you where to put your hands. We’re going to listen for a bad spoke.” You give it a spin. There is a little damped note just once each revolution. She stops it with her palm and puts her thumb on the very spoke.\n\n“From when I was twenty-two I’ve been putting the wheels right on this thing. He lived here nineteen years and I could never get it through to him I wanted him to do something about the doors.”')
      if(!f.wheel)break
      ask('tour','Go round the house at her height','The daily course. From bed to chair by way of the blanket box. From the chair to the sink the whole way round by the coal scuttle because the irons are on the floor. From the table to the yard in warm weather only. She leans against the wall. “If you shove the table up to the window for me I could look out. That alone would change the day considerably.”',{},()=>arrange(f,'visit'))
      if(!f.tour)break
      choose('homeWork','Move the table into the yard window','You move the cooking things to the other wall. There’s room now to come alongside with either arm free. The first thing she makes at the window is a little rawhide loop to keep the little hammer from rolling away. She sits there a whole morning watching the movement of the hammer when she knocks the table with her knee.',{hint:'A workroom at home. Her net repairs earn two more each week. A clear path in the yard would make the whole place accessible.'},()=>{
        resolve(c,'layout','window');remember(c,'Mara watched her hammer roll to and fro.');c.mark('chair','The reach of Mara’s hands')
      })
      choose('ownRoom','Give her the room on the street','You move the table as far as the window with the good light. Then you take down the partition in the bedroom and put it up again on the other side of the bed. A square of sun falls across the white counterpane. “Get the latch for me.” When you have it just where she can get at it she tries it. There is a good long stretch in which you sit outside the room, hearing nothing, not required.',{hours:3,hint:'Privacy and a place to rest. Mara can offer another afternoon of her own without using up a family one.'},()=>{
        resolve(c,'layout','own');remember(c,'The first time she shut the door.');c.mark('chair','A room of Mara’s own')
      })
      break
    }
    case 3:{
      ask('letter','Look at Nell’s offer','A woman who does the lead work on church windows has seen a little piece Nell did in her break at the factory. She offers her a room in Lorn and pocket money enough to get by on. No food to speak of. The other offer is for carrying big rolls of sailcloth over the water where her father worked. Good money. She’s been adding it up against the left margin of the letter.')
      if(!f.letter)break
      ask('teen','Walk to the foot of the stairs with her','“I’ve had three letters. The first one I burned. The second I opened at work and then I had to work the whole day with a bit of paper down my neck.” She stops to rub the hollow just under her throat. “The third one I brought home to show my mum. You’ve heard what I want to do. What I want to know is who puts the little one to bed if she goes for a drink?”',{},()=>{if(!f.teacher)arrange(f,'master')})
      if(!f.teen)break
      choose('city','Work out how she could live in Lorn','You make a purse out of what you have to hand. It comes to so little that Nell bursts into tears. “The silly thing is he would have robbed somebody before he’d have sent me off with this.” She wipes her eyes and bursts out laughing. “He really would.”',{hint:'Nell leaves. Pay six from the purse now or arrange it at the Free City of Lorn. Her place at table will be empty.'},()=>{
        if(f.bank>=6||f.teacher){if(!f.teacher)f.bank-=6;f.kit=true}
        arrange(f,'nell');resolve(c,'school','town');remember(c,'For a moment stealing seemed like an excellent idea.')
      })
      choose('river','Ask the loft about one free morning','Nell takes the two rolls as far as the steps at the back of the yard. The first is about as long as her dad was tall. “If they’ll let me have Tuesdays I can carry on with the glass,” she says. They do. “Mind,” she says over her shoulder, “I’m not keeping house for anybody on Tuesdays.”',{hint:'Nell works at the ferry. The loft pays into the purse. Help her keep up the glasswork at the Cloth Market.'},()=>{
        arrange(f,'nell');resolve(c,'school','loft');remember(c,'Nobody is to trouble Nell on a Tuesday.')
      })
      break
    }
    case 4:{
      ask('sum','Read the hundred-pound letter','It is a hundred pennies. Someone has run the last curl of a capital through the tail of the last figure. A receipt to Arn Pike for a year of food, room and fire, at a place over the river. The hand at the bottom is Mick’s. The date is last spring.\n\n“Was there another house?” Mara asks. She and Nell have been going over the bit about the fire. She remembers last spring and a chair they sawed up for kindling.')
      if(!f.sum)break
      if(!f.mother)ask('answer','Get a message to Mick','He sends it by the driver of the bread cart. “It was for Mum. I can’t get in to see you on a working day. If he told you I’d taken her in, that was after he gave up coming to see her. If he didn’t tell you any of it I suppose I’m due a visit.”\n\nAt the foot of the page, “I don’t want the money again.” Tod has you read this out three times.',{hours:3},()=>{f.mother=true})
      if(!f.mother)break
      ask('wife','Stay up to put the cups away','Mara comes beside you with the dish. “I’d have given him half. She used to do my hair. When she couldn’t do it any more she showed me the way to get it up off my neck with just one pin.” She has the dish tilted over the sink. “Why would you want it to be a secret about you that you were kind?” A good part of the water goes over your feet.',{},()=>remember(c,'There was one hairpin that would do the lot.'))
      if(!f.wife)break
      choose('names','Help her put both houses in the book','You rule a line in the family book below Mara’s name and above Nell’s. On the line, in the hand that once measured a man for a coat by leaning close against him, she writes Ada. The ink dries before anybody asks how to spell the name of the street.',{hint:'Tell the children about the money. Mick and his mother get a standing invitation.'},()=>{
        resolve(c,'account','open');arrange(f,'ada');c.xp('heart',2)
      })
      choose('margin','Give Mara a clean page of her own','She enters the money in the left column and beside it lists the things she would have bought. The third item is one day out. She lays the book on its face to dry. In the morning it is in a drawer with the things she knows better than to lend.',{hint:'Keep the money between the adults. Call on Ada in private. Tod may ask again.'},()=>{
        resolve(c,'account','quiet');arrange(f,'ada');c.xp('lore',2)
      })
      break
    }
    case 5:{
      ask('morning','Put on the kettle','When you come in through the back with a twist of leaves there is a man on the steps in Arn’s coat. Your heart goes as hard as a stick. It’s a man come to measure the length for a new one for Nell. He takes the coat off. All day you are angry with the man. When it comes on to evening you’re angrier than ever and you have to put the cup down.',{},()=>remember(c,'That man on the steps in the wrong coat.'))
      if(!f.morning)break
      ask('low','Let somebody sit with you','The boy’s hand, sticky round the fingers from a hard sweet. “It’s when I think of something else,” he says, “and then I think of him again. That’s when it’s like it’s happened just this minute.” You thought you were going to say something, but after a while the feeling passes.',{},()=>arrange(f,'still'))
      if(!f.low)break
      choose('riverDay','Take the old board down to the water','The men turn it into a table by laying it across the sides of two empty boats. The river goes through the supper from one end to the other. It is an exact reproduction of a terrible meal a year ago except that this time someone insists on there being music.'+(f.boat==='sold'?' Bess has brought the proper boat. She says she had to put her hand over the name the first few times she took it out.':f.launched?' From the row of fresh nails in the gunwale Tod can tell which boat is which.':' The empty berth between the two boats is yours.'),{hours:4,hint:'Bring the boat hands round. Two meals will be covered. Tod can visit Stillwater with you.'},()=>{
        f.week.food+=2;resolve(c,'year','river');c.mark('year','Supper on the Orr')
      })
      choose('breakDay','Help them do something unrecognisable','You borrow a handcart and line it with blankets. Mara brings the chair and Tod, to his great delight, is the one who gets to ride. You go the wrong way up the river for a full afternoon. You find an old bathing place where the bottom is white sand. Mara floats on her back, shouting when you kick the water near her head. The two earrings she left on a towel are worth all the things you took with you put together.',{hours:6,hint:'Spend the day up river. The rest restores the whole party for an extra family afternoon.'},()=>{
        f.week.used--;resolve(c,'year','swim');c.mark('year','A long day at the baths');c.heal(c.maxHp)
      })
      break
    }
    case 6:{
      ask('hoop','Help find the other earring','It has rolled under the book. “I’ve a friend I used to dance with. Her name is Beryl. She’s in the room over the tap tonight. I told her I might come in if I could get up the stairs. And now I can go so far as the tap but I can’t get past the step. You know what I mean?”')
      if(!f.hoop)break
      ask('dance','Ask her to show you the step','One of you has to be quite good at stopping. The other does the fancy work. The first time you get it wrong and the wheel goes over your toe. The second time you get it wrong in a different place and she laughs so hard she bruises the back of her arm on the corner of the table. The third time is a dance.',{hours:1},()=>{arrange(f,'beryl');remember(c,'The third time was a dance.')})
      if(!f.dance)break
      if(!f.music)ask('supperNote','Invite Beryl here instead','She comes to the door in her blue party things and a pair of men’s boots. One of the neighbours stands at the window a good hour peering in over the sill. She can have seen very little of them from that angle but you make quite sure she sees you toasting them.',{hours:3,hint:'Hold a party here, or go to the Fox and Firkin to bring the dance downstairs.'},()=>{f.music=true;clear(f,'beryl')})
      if(!f.music)break
      ask('sunday','Wait for her to bring it up','“I’ve asked Beryl to stay on Sundays,” she says, putting two marks beside the same Sunday. “I know it’s a lot to ask you to make yourself scarce. Particularly as it’s your own home now if you want it to be.”\n\nShe puts the pencil down. “You can always say no to me. That’s been important.”')
      if(!f.sunday)break
      choose('space','Set aside a room on Sundays','There is a private conversation over some little difficulty about getting up in the night. After that you see a second set of stockings go up beside the first. The stockings are much longer and the little mends in the heel look nothing like Mara’s. You are surprised at the intensity of the moment.',{hint:'Beryl will pitch in for a family afternoon each week. Sundays in the house belong to the pair of them.'},()=>{
        resolve(c,'partner','invite')
      })
      choose('free','Take Sundays in the house yourself','“Fair enough. She’s got her own place a little way along the water. I was going to suggest the chairs would fit better in there.” You spend one wet Sunday taking all the pots off the stove, scouring it and putting them back where they ought to be. Nobody comes home to object.',{hint:'They’ll stay at Beryl’s. You’ll get a winter coat and the quiet of the house.'},()=>{
        c.give('grCoat');resolve(c,'partner','away')
      })
      break
    }
    case 7:{
      ask('boots','Follow the prints outside','Tod is in an old packing case in the yard. He is surprised to see you and disappointed at having been so easy to find. The bread is already eaten. “I’ve got a place on a boat,” he says, not looking at you. He’s got his father’s hat folded over to make it fit.'+(f.account==='quiet'?' “Has he got any more children besides us? I could go and meet them.”':' “Mick was helping his mum when he was the age I am.”'))
      if(!f.boots)break
      ask('pay','Ask who will pay him','“My dad was going to pay me. He was going to do it when I was eleven.” You loosen the band of the hat by one turn. “There’s plenty of people down there who’d give me something. You’d have to tell them eleven. I’d look eleven to somebody that didn’t know me.” He’s ten. You let that go by.'+(f.told==='plain'?' “How long do you have to be in the water for it to happen?”': ' “It’s not deep where I’d be.”'),{},()=>arrange(f,'print'))
      if(!f.pay)break
      ask('hands','Offer him the earnings of his own hands','The boy is indignant. Then, suspicious. “Will I have to be always going to work?” You explain the difference between selling something he’s made and selling his afternoons. Very deliberately he gives you the hat to mind, inside out with the good lining showing.',{},()=>remember(c,'He gave you the hat to mind.'))
      if(!f.hands)break
      if(f.mickFriend)choose('brothers','Ask Mick to hear Tod’s proposal','Mick goes into the packing case head first and stays so long you begin to doubt he can get out. At last a hand comes out sideways for a pencil. “I think we could have used this,” he says when you see the drawing. A board on the quay, one line for every boat that’s out. A space at the end to write the time she got in.\n\n“Only,” says Tod, “I don’t want it to be me that has to stand there waiting.”',{hint:'Help the brothers put up a board at Orr Ferry. Tod can practise his letters there, without taking a job on the boats.'},()=>{
        resolve(c,'boy','board');arrange(f,'board')
      })
      choose('cuts','Find work for a block and pencil','You set him up with the end of a plank and a very soft pencil. “A good picture they’ll buy twice. You can make it tell a story in one house and a different story in the other.” He puts so much of his tongue into the job of drawing a bird that you have to have yours out to look at it.',{hint:'Spend afternoons with Tod on pictures. A printer at Brackenford Green will lend a hand.'},()=>{
        resolve(c,'boy','cut')
      })
      choose('toy','Ask for a boat that will run on the street','He wants you to write the order down in front of him. A boat of ordinary size reduced to the length of a pencil. A road the width of two fingers. It occurs to you that this is very much how his father must have started. You put your name at the foot of the page.',{hint:'Make a painted punt in the yard for Tod or take him to the block printer on Brackenford Green.'},()=>{
        resolve(c,'boy','boat')
      })
      break
    }
    case 8:{
      ask('balance','Kneel down and look under the table','They’ve wedged it up with the edge of an old account book. In the underside of the board someone has cut a boat, a house and a very small pair of legs running up the steps between the two. It was the board he lay on. Nobody has said anything about it for two years.')
      if(!f.balance)break
      ask('family','Ask what they want done with it',()=>
        (f.school==='town'&&!f.homeward?'Nell has come in on the morning boat. She needs the fare back and a bed for tonight. ':'Nell is sitting on the table dangling her legs so as to get the full benefit of the wobble. ')+
        '“Get rid of the damn thing,” she says affectionately. “I’m tired of having every meal off Dad.”\n\nMara turns a piece of old string over her finger. “I had a fancy for making a bed of it,” she says. “A bed for the next person through the door.”\n\nTod, now eleven and up to your shoulder, wants very much to keep the carving.')
      if(!f.family)break
      choose('old','Leave a table for the next ones','You saw a finger’s breadth off the long leg and take the burr off with the sole of a shoe. Nell watches you do it. “You’ll be the one to come in and do that in twenty years,” she says. “It’ll be the other leg next time.” You turn the board back over. The carving, polished with fat, sits in a little pool of light on the spotless wood.',{hint:'Keep the family kitchen. Friends can visit for a meal after the two years.'},()=>{
        resolve(c,'table','kitchen');remember(c,'The carving came up bright as brass.')
      })
      choose('new','Make a bed for the next person','You get it cut for a bed end and there’s the thickness of a page of wood left for the picture. You put it under glass for Tod. They crowd into the back room. Someone gets onto it to show the others how it’s done and falls asleep. One by one they follow suit till you can hardly get the door shut for the feet.',{hours:4,hint:'Open a room at Penny Stairs for travellers. You can take in tired people after the two years.'},()=>{
        resolve(c,'table','bed');remember(c,'The short end of a board became the head of a bed.')
      })
      break
    }
  }
}
