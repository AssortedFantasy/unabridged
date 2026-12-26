// pair:commons, :divide or :sale settle the feud. :duet gets Sella and Joa together.
// pair:sella, :moth, :joa, :friend or :single record a choice after supper.
// pair:home or :road after a long courtship. Current travelling companion in f.away (S/M/J).
// pair:firstChair invites a pilot-room passenger in cousins. :shores, :kept,
// :dry, :line, :vows and :reunions are the independent Saltwich deeds.
import {chairActions,chairScene} from './pair/chairs.mjs'
import {lightActions,lightNote,lightScene} from './pair/light.mjs'
import {begin,privateTime,labourDone,working,quarrel,reconcile,endnote,job} from './pair/private.mjs'
import {story} from '../story.mjs'

const opening = String.raw`
>pairHall vine|The Hall of the Two Wives|A wedding cake of a building. A little stone woman on each of its highest turrets, with a raised glass in her hand and a lightning rod growing out of her head.
>pairKitchen pairHall|The quarrelling kitchen|Two ranges back to back with one great roaring throat between them. From time to time a lad comes through the arch with a basket of crockery and counts it into a second basket under the eye of an armed man.
>pairLoft pairHall pairKitchen|The long wardrobe|The beams are so low you have to stoop. In the dusk a procession of headless brides goes softly back and forth with the rocking of the floor.
>pairSteps|The porter’s steps|Four boards in the open air. Between the cracks you can see a different shore.
>pairBelow|Over Saltwich|The little boat floats over a field of lit windows. Far below, something is still keeping the streets swept.
>pairLight|The summer post|A wicker basket on a rising wind. Three windows with black blinds. Every thread of sunlight that gets in pulls you closer to the ground.
+pairSun|A pound of daylight|In its black felt wrapper it weighs nothing. Open it and your wrist dips a little.
+pairTide|Porter’s watch|The face shows a little chair instead of a hand. Two extra air under Saltwich.
+pairSeal|Porter’s seal|Sixteen signatures in red wax, each a little drawing of a chair.
+pairInk|Wedding pen|Signs equally well in fresh water and salt. A gift from the people of Saltwich.
+pairLamp|Lamp of the brides|An underwater lamp with two little shadows on the glass.
+pairKey|Guest cupboard key|Open the cupboard at the porter’s steps for four gifts a day.
+pairFork|Fork of the extra guest|Silver. Two long fingers and a short, crooked one to beckon you over. A dinner invitation at the Hall of the Two Wives.
@pairHall
: !door|A woman comes down the steps with a heavy carved chair on her back. She takes one look at you and shouts “ANOTHER.” From the house a voice calls “Is it a big one?”
door +pairFork|Ask if there’s room at the wedding|“There was. Thirty years ago.” She puts the chair down under you. “I’m Fat Bell, proprietor. See the pretty one up there with the telescope? My ex-wife Petal Plover. Also proprietor. That’s the difficulty.”\n\nWhen they married here they swore to keep open house. When they divorced, each swore a solemn oath to drive the other out. Ever since the Reversal every promise made in the hall adds a chair to the wedding table and fetches a hungry stranger off a road somewhere.\n\n“You ought to have seen it the day we had the swearing in of the militia.”
: door !work|Two families have drawn up in lines on the floor. A man with jam on his cuffs is walking between them with a very small white flag.
: work !ready|Moth and Fat are looking after the bear in the kitchen. Sella and Petal are dressing for battle up in the wardrobe. Joa the bailiff is making a valuation of the hall.
jo work !ready|Help the bailiff count the spoons|Joa has one of those handsome faces that make it hard to guess a person’s age until they try to get up from a low seat. They get up in three goes. “Forty-eight. Including knees. Seven hundred and eleven spoons.” A wink. “Same question, usually.”\n\nThe crown will auction the hall if no better arrangement can be made. Joa hopes it comes to that. “I get one penny in twenty. I could buy a little boat. Get the hell away from furniture.”
swear jo !answer =answer ~guile:2|Promise Joa a boat, very loudly|A wet sailor materialises at the table and starts in at once on his grace. He was going down for the third time, he tells you later. Joa takes you aside. “What if we tried it at the scene of a great disaster? On a sinking island? Could we be sure of getting the right people?” You have to remind them repeatedly about the boat.
sober jo !answer =answer ~lore:2|Read Joa’s valuation upside down|Under the official figure you find an estimate for keeping the roof on, followed by a ludicrously detailed drawing of a houseboat. Little ducks in the margins. Joa turns it right side up. “Cabin for two. Here was to have been a place for the dog. She got old while I was thinking about it.”
@pairKitchen
: work !mo|Moth Plover has the bear up to its elbows in the washing. His aunt’s former wife holds a flounder just out of its reach.
mo work !ready|Dry for the bear|“Much the best man we’ve had on pots,” says Fat. Your dinner neighbour, Moth, is a broad, soft man of thirty with a good shirt and the sort of tidy but emphatic moustache they put on toys for babies to pull. He used to paint portraits for a living. These days he runs the kitchen garden and paints a head now and then in the winter.\n\n“Got a minute? I need a likeness of the bear for the staff wall. Has to be good enough for her to know herself.”
honey mo !portrait =portrait -bread ~wild:2|Sit behind the canvas with honey toast|“A little more to your left.” The bear takes another step. His brush flicks like a cow’s tail in the heat. “Tell me when you run out.” By the time you say something there’s a little picture of your hand and the very last crust reflected in each brown eye.
stand mo !portrait =portrait ~heart:1|Pose in the bear’s stead|Moth draws you big, with very small ears, in a great coat of fat and happiness. He pins it to the wall. The bear comes up and touches the paper with her nose. “Yes,” Moth says, in answer to a question you haven’t asked. “That’s how you look to me.”
fat portrait !ready =witness|Shell peas with Fat Bell|“Maliciously! Do you know why I keep buying milk on her account?” Fat digs her nail into the seam of a pod. “When there’s a debt against the property they can’t take it undisputed. It buys us time. Petal knows that. Taught me that. I’d like to tell her nephew. Any decent cook can tell you where the money goes.”\n\nShe starts a second bowl for the little round peas that roll away. “Our girl Sella’s my brother’s. Haven’t told her a thing. With Sella it would be on a handbill by teatime.”
@pairLoft
: work !se|Petal Plover has got halfway into a suit of armour. A fine thread of profanities issues from the open visor. A tall woman is making the necessary alterations with a cold chisel.
se work !ready|Hold the train of mail|“Lovely on the hip,” the tall woman says, “but you won’t want to sit down in it.” Petal takes off her helmet. Under it is a further, smaller helmet.\n\nThe fitter is Sella Bell, thirty-six, lately of the theatres of Lorn. They once paid her to dress the ghost of a gentleman for a part in which he appeared alive from the waist down. “Now we do this. Help me get her out of it?”
snip se !fitting =fitting ~craft:2|Cut through the laces at the back|“There goes the deposit.” Sella loops a broken lace into a bracelet for you and ties it with her teeth. “Take that straight to the pawnshop if you’re ever hard up for a bit of string.” Petal steps out of the heap in a plain plum gown, every inch a bride.
act se !fitting =fitting ~guile:2|Announce the arrival of the king|There is a white flash like a trout turning on its side. Petal is in a plum silk gown, standing on top of a heap of iron, with her hand extended for a kiss. “That’ll teach me,” she says, “to boast that nobody can get one over on a Plover.” Sella makes a note of the mechanism.
petal fitting !ready =witness|Wind Petal’s hair on rags|“You’ll hear a great deal about the bills. Let me tell you one thing. There’s money enough to keep this house if we take in paying guests. Every time I mention it to Fat she brings up our vows. Even the ones that are quite obviously off.”\n\nPetal shows you an old poster. Sella’s name on it in letters an inch high. “There’s your girl for selling tickets. I’d like a little word in her ear.”
@pairHall|Invitations
: answer witness:2 !ready|All six of you are acquainted now. Moth has a tray of almond paste ready to make your seating plan.
ready answer witness:2|Ask for a rehearsal|Moth bites a divot out of his own little almond head and sticks a crumb on each end for ears. “Round table. Put us where you like. Never seen these two behave the same for two minutes together, so let’s try a few first.”\n\nJoa knocks their pastry self flat on its back. “And we’ve time for a little fun first, if you fancy it. No strings. Last dance before the auction.”|Optional outings until you serve supper. You can go on all three.
: ready !fed !plan|Rehearse the seating here. For a little time alone, look for Moth in the kitchen, Sella upstairs or Joa here after dark. Speak to Sella and Joa on these outings to play matchmaker in the hall. Supper ends the invitations.
@pairLoft|Sella’s invitation
trunk ready !fed|Climb into Sella’s touring trunk|“Budge. I got six in here once. Only two of them dead.” Sella pulls a burnt lemon from her pocket and holds it to the keyhole. “See?”\n\nOn the lining opposite, upside down, a tiny Joa walks across the yard in a shower of bright dust. Sella’s breath catches. “Four years I did that walk with them. I always led by half a pace. One day I looked back and they’d stopped.”\n\nJoa kicks a stone. It flies up out of sight.
past trunk !fed !light =light|Ask if she wants Joa back|“About half the time. The other half I want the last word.” She makes a rabbit with two fingers. It hops after Joa. “They wouldn’t come on tour again. I said I’d be back in a month. All the way on the coach I was adding up how many times I’d said that.” The rabbit sits down to wait.
kissS trunk !fed !light =light =flirt ~heart:2|Ask for a kiss in the dark|“Good idea.” She puts her hand over the keyhole. You find her laughing in the dark. “It’s just, I’ve seen dozens of people do this, from out in the yard, and they always put their eye to the hole first. I never once thought to look out.” When you get out there’s a queue.
tour light !fed !show =show|Offer to be her new leading player|She makes you die five times. Once with a mouthful of pins. “We’ll need a wagon. A dog for sympathy. I’ve a piece all written about my aunt. No one local can see it till she’s gone, which could be another fifty years. Do you think you could lose the limp?” You’d just put it in for her.
repertory light !fed !show =show|Find her a stage here at home|The wardrobe has doors at either end for a farce and a perfectly good trap in the middle for a tragedy. “Bit small for my aunt,” she says. “As a subject. She’s positively royal in her vices.” By way of illustration Sella drops through the trap. A full breath later you hear her call up for the chair you’re sitting on.
@pairKitchen|Moth’s invitation
garden ready !fed|Let Moth draw you in the garden|A little house of beans. Moth sets your chair among the bees. “I’ve a request,” he says. “You may say no. Sit the way you would if you’d lived here a long time and knew me well and we’d had a big row at breakfast and hadn’t spoken since.”\n\nFor some reason it’s easy. He paints until the tops of your knees are filmed with yellow pollen.
row garden !fed !paint =paint|What did we quarrel about, Moth?|“I asked you to live here and you said of course. And you keep coming home in the middle of the night with something to show me in a box and bleeding on the doorstep. I have put a chair by the door so I can sit up. I am thirty, for pity’s sake.”\n\nHe turns the picture round. He’s painted a chair for himself, empty. “A little study of married life. You like it?”
kissM garden !fed !paint =paint =flirt ~heart:2|Ask him to kiss and make up|“On condition we call it a draw.” He smells pleasantly of wet earth and mint. There’s a little gasp from inside the bean house. “Aunt, I beg of you. If you’re going to come out would you kindly do so backwards? You have got quite a lot of my dinner in your hair.”
sit paint !fed !gift =gift|Paint him in return|You do him the honour of including all three of his chins. “Do you know what my father paid to have the third one taken out of the family group? You could have bought a dozen very good chins for the money.” He sits awhile with it in his lap. “Look how nicely I fit in here.”
wall paint !fed !gift =gift|Give the garden a door to the road|You swing the old hurdle on a pin in the post. From his chair Moth can now see right down the valley to the stretch of road where everyone stops to take in the view. He gives a very small wave. At least five hats go up.
@pairHall|Joa’s invitation
boat ready !fed !plan night|Steal a boat with Joa|It’s a hip bath stolen from the bridal suite. You launch it in the horse pond. With one stocking neatly rolled down, Joa trails a long brown foot in the water. “Out through the sluice there, under the road, down the stream to the Orr. You could get all the way to the Pearl Fisheries in this if you had someone to do the cooking.”\n\n“Do you have someone?”\n\n“No. Well. There’s someone I’d pluck my eyes out for but I don’t think I’d cook for her.”
name boat !fed !plan !bath =bath|Guess who. Start with the bear|“Getting warm. A big girl. A performer. Once went through three pounds of honey in one sitting. Said she’d been shorted at the fair and if she didn’t finish it in front of the man there was no way of bringing it home to him.” Joa wipes both eyes. “I should have bought her the scale weights for her birthday.”
kissJ boat !fed !plan !bath =bath =flirt ~heart:2|Ask Joa if the boat will stand a kiss|“Won’t. Shall we?” Halfway down you have the presence of mind to take a breath. The kiss goes on for quite some time. A horse comes to the edge to see who’s got into its drink and finds you both standing waist deep in the black water, holding the bath up over your heads like a hat.
owner bath !fed !plan !terms =terms|Offer to row if they steer|“Ah. A contract for services.” They specify a term of three days, renewable on sight of a suitable island. An equal share of the duties and the plunder. The first person to fall in love must say so at once. You initial the pond with a stick.
cook bath !fed !plan !terms =terms|Insist on taking turns at the stove|“Fair. You’ll eat worse than you’ve ever eaten in your life.” Joa describes a sort of boiled porridge made out of biscuits with all the weevils shaken loose first on a tray, picked over for the best and put back in. “I tell people this and they never believe it was the happiest time in my life.”
@pairHall|Old flames
note past name !fed !plan !match =match|Put Sella and Joa in the trunk together|“I think we might manage it ourselves from here,” says Joa. You leave. A few minutes later you hear a voice calling your name quite distinctly through the keyhole.\n\n“Turn us round. We want to see the pond.”|They’ll try again if seated together. That closes both romances.
meddle light bath !fed !plan !match !past =match|Offer to set Sella up with Joa|They consider this separately. They consider it again together, with a piece of paper between them on which Joa draws a little boat going upstream and Sella draws a horse pulling it. “Yes,” they tell you, taking turns to get in a word, “if you’ll contrive to get us next to one another at dinner.”|Seated together, they’ll try again. That closes both romances.
hintJ past kissJ !fed !plan !match =match|Ask Joa to talk to Sella again|“My dear, I did. She said I was in a very poor position to criticise her choice of headgear.” You learn quite a bit about their history in hats. They agree to talk over supper if you can sit them side by side.|Seated together, they’ll try again. That closes both romances.
`
const supper = String.raw`
@pairHall|The settlement
: fed !end|Moth lifts the lid on a wedding pie. Out of a little door in the crust steps an almond bride, followed by her wife. Moth removes them both with the tongs before either can speak.
commons fed inn !end =end ~heart:3 +coin:7|Open a theatre inn together|The milk bill goes up on the wall and Petal explains what she needs to clear it. Two hundred seats. Sixpence for a laugh, a shilling for a cry. Sella can do both in a single entrance. Moth reckons he can get four hundred dinners out of a bullock if nobody insists on anything in particular. Joa proves, by reference to an old law on imposture, that no oath sworn upon the stage has any force in common life.\n\n“Right, then,” says Fat, stepping onto the table. “I will love you till the day I die.” A great roar goes up. Nothing happens. It sells out for weeks.|Keep the whole household employed. Joa loses the boat money. Earn a share at performances.|The Two Wives, in repertory
divide fed halves !end =end ~craft:3 +cloth:3|Give each wife her half|The carpenter works his way straight down the middle of the building from the ridge to the cellar with a two-man saw. Fat and Petal take turns at the other end. The first night in their own houses, on either side of a gap about wide enough for an egg to fall through, neither can sleep.\n\nIt turns out that you can only swear an oath on the premises by standing with a foot on either side. Petal has a little gate put up at her end. In the morning there’s a bunch of grapes on it, still cool with dew.|Two households. Free room and board. Sella loses her stage.|A divorce by hand
trip fed close !end =end ~wild:3 +rope +oil|Send the wives to sea|“One last trip,” says Petal. “I don’t think it would count as a second honeymoon if we took a priest to keep us apart.”\n\nThey leave with a priest, three cabin boys and a bear in a striped shirt. The creditors accept a share in a very dangerous voyage. Until the cargo comes home you can pick up a little work in the kitchens. Moth has a fit at the prospect of a lifetime in charge of his aunt’s finances.|The household takes over the debt. Moth needs help.|The wives sail under separate flags
sale fed !end =end ~guile:3 +coin:12|Let Joa sell the lot|The new owner, a tall melancholy man who supplies recruits to the king’s army, watches the signing of the deed with a certain wistfulness. “Pity about the chairs. Could get a whole regiment out of a meeting of the guild of cobblers.”\n\nThe last chair goes to a soldier on his way to the wars. His orders say to remain at his post come what may. As nobody can repeat the experiment on the new premises he’s kept on as porter at double pay. Joa buys a boat. The Bells and Plovers have a month to clear their things out. It is a long month.|12 coin. Moth loses his garden. Buy seed for a new start if you want him to come along.|Going once, going twice
: duet end|Sella keeps turning up at breakfast in Joa’s good hat. The two of them are fitting out a floating theatre, at present mostly on paper.
: end !choice|The families would like to know your intentions. Speak to someone still single. Find Sella upstairs, Joa here or Moth in the kitchen. You can also leave alone.
solo end !choice =choice =single ~heart:2|Leave the wedding single|Two long lines of people stretching down to the road, all of them under the impression that they’ve come to see you off in tears. There’s a man in a tree prepared to drop quite a lot of confetti on you. You stop him with a raised hand.\n\n“Go on,” you tell him after a little thought. “I’ll have that.”\n\nDown the road at a trot, blowing bits of paper out of your mouth, to a shout of pure bewildered joy.||Caught your own bouquet
players* commons 3h +coin:6 ~guile|Go on as the militia|Six changes of hat. At the very end you come on as the bear and bring the house down.
board* divide +bread +heal:7 2h|Dine on the fault line|You stretch a napkin across the gap and eat two dinners, one of them with your left hand. There’s a little parcel to take away.
workshop* trip 3h +coin:4 +fish ~craft|Gut fish for the creditors|“Who lent her money on the strength of a cargo of these?” You open another fish. This one contains a smaller fish, which you pocket.
rent* sale 2h +coin:3 ~blade|Give the porter a fencing lesson|He stands on the chair and you make passes at his feet. By the terms of his commission he may jump as high as he likes so long as he comes down in the same place.
@pairKitchen|Moth and the future
: end !choice !gift !nearM|“I hardly know you,” Moth says. “We missed each other at dinner. Help me make the staff pictures up into a book?”
book end !choice !gift !nearM ~craft|Bind the book of faces|Here’s the boy who brought the chairs round, all jug ears and elbows. Here’s the bear. Here’s a study of someone’s hands, which you recognise suddenly as your own. “I do those first,” Moth says. “They’re the most you see of anyone in this line of work.”
seed sale !choice -coin:3|Rent Moth an allotment|“Good aspect,” he says, examining the tiny plot of land. “Funny to think I could have almost exactly this much of it for nothing if I was dead.” He gets the beans in. In a corner, a patch of white flowers that open at night.
ledger trip !choice 2h|Untangle the wives’ accounts|There is a long column of figures representing the running expenses of a bear at sea. You are able to reassure Moth that they’re in pence. He scrapes the bottom of the barrel for your supper. Quite a lot of good stuff down there.
: sale !choice !seed|Moth needs somewhere to plant his beans before he can think of anything else.
: trip !choice !ledger|Moth has disappeared beneath a great drift of bills.
@pairLoft|Sella and the future
: end !choice !duet !nearS !show|“Bit sudden, isn’t it? You over there at the table and me all the way over here. Let’s see how we get on in a small room first.”
shoes end !choice !duet !nearS !show ~craft|Make shoes for the back end of a horse|“Turn. Lift. Stamp. You do realise this is how I’m always going to think of you now?” By the time the horse can curtsey you’ve quarrelled, made it up and killed half a bottle of apricot brandy.
stage divide !choice !duet 2h|Build a stage over the gap|She will have to deliver the first half of every speech in one house and the second in the other. “Wherefore, O ye great and mighty gods,” she calls down from the first window, and there’s a conspiratorial noise of running feet, “is it so bloody draughty at the top?”
: divide !duet !choice !stage|Sella sits with her feet dangling over the crack. “Where the devil am I meant to put on a show?”
@pairHall|Joa and the future
: end !choice !duet !terms !nearJ|Joa wants a word about your preference in table companions. “It would have been nice to get to know you a bit better.”
walk end !choice !duet !terms !nearJ ~wild|Walk the length of the stream with Joa|It takes a long while. There’s a thriving colony of frogs at the source. Joa reaches in. “With the grain you get the idea they’re perfectly smooth, then you rub the other way and you find a small mountain range.” They slip the frog into your hand. “My first ambition was to be one of these.”
float commons !choice !duet -coin:4|Pool your money for the houseboat|It’s the stern half of a canal barge with a wall where the bow ought to be. You can’t take it far but it’s a beginning. Joa opens a little tin and takes out a dog’s collar. “Once round the capstan for luck, girl.” They leave it there.
: commons !choice !duet !float|Joa has a tiny balance left at the bank and a line on a very peculiar boat. Four more pennies would do it.
`

const people = {F:'Fat', P:'Petal', M:'Moth', S:'Sella', J:'Joa'}
function preview(f) {
  const ring = 'Y'+f.seats
  const near = (a,b)=>[1,5].includes(Math.abs(ring.indexOf(a)-ring.indexOf(b)))
  const across = (a,b)=>Math.abs(ring.indexOf(a)-ring.indexOf(b))===3
  const inn = near('F','M') && near('P','S') && across('Y','J')
  return {inn, halves:across('F','P'), close:near('F','P'), duet:!!f.match&&near('J','S'),
    nearS:near('Y','S'), nearM:near('Y','M'), nearJ:near('Y','J'),
    milk:near('F','M'), play:near('P','S'), law:across('Y','J')}
}
function seating(c,add) {
  const f=c.f
  if(c.at!=='pairHall'||!f.ready||f.fed)return
  const group='Almond rehearsal'
  if(!f.plan) {
    add('plan','Arrange the pastry figures',{group,hours:0},()=>{
      f.plan=1
      f.seats??=''
      c.log('You sit down at the head of a little round table. First to be placed sits on your left. The third faces you. The last will be on your right.')
    })
    return
  }
  for(const [id,name] of Object.entries(people)) if(!f.seats.includes(id))
    add('seat'+id,'Seat '+name+' at '+(f.seats.length+1),{group,hours:0},()=>{
      f.seats+=id
      c.log([
        'A little sugar hand finds yours under the table.',
        'An almond foot begins to tap.',
        'A pair of currant eyes stares you down.',
        'The table gives a little creak of anticipation.',
        'The six of you get to work on a little roast. Study the result before you call for the real thing.'
      ][f.seats.length-1])
    })
  if(f.seats)add('back','Lift '+people[f.seats.at(-1)],{group,hours:0},()=>{
    f.seats=f.seats.slice(0,-1)
    c.log('A sticky ring remains on the cloth.')
  })
  add('pause','Go back to the party',{group,hours:0},()=>{
    delete f.plan
    c.log('Moth puts a cover over the rehearsal to keep the mice out.')
  })
  if(f.seats.length<5)return
  add('serve','Serve the wedding supper',{group,hours:3,hint:'Commit the plan and end all three outings.'},()=>{
    Object.assign(f,preview(f),{fed:1})
    delete f.plan
    c.log('You hit the triangle. The feast begins with a sheaf of white asparagus served upright in the boot of the best man. The bear has the honour of presenting it.\n\n'+
      (f.milk?'Fat murmurs to Moth. He counts on his fingers and asks for a pencil. ':'Fat says something about the milk but Moth is too far away to hear. ')+
      (f.play?'Sella and Petal pass a handbill back and forth with little notes on the back. ':'Petal’s poster gets a good drenching in the sauce. ')+
      (f.law?'You catch Joa’s eye over the asparagus. They begin to recite the law on the licensing of theatres.':'Joa is giving a very good imitation of a pipe organ on the necks of several bottles.'))
    if(f.close)c.log('The wives get their heads together. You hear the words “a long way off” and “perfectly seaworthy”.')
    if(f.halves)c.log('The wives have a good look at each other across the table. Fat picks up her knife and brings it straight down through the middle of an empty dish. Two perfect halves. “There you are.”')
    if(f.duet){
      c.mark('duet','Got Sella and Joa back together')
      c.log('Joa turns to speak to Sella and she just opens her arms. After a long time you hear Joa, a little muffled. “I thought we might try going where you’re going, but slowly.”')
    }else if(f.match)c.log('Sella holds a hand up to Joa across the table and they return the salute. So much for getting back together.')
    for(const id of 'SMJ')if(f['near'+id]) c.log(({S:'Sella surreptitiously lets your belt out a notch before the pudding.',M:'Moth takes all your little onions and slips you a corner of his pie.',J:'Joa shows you where the cutlery was stolen from the palace.'})[id])
  })
}
function chart(f) {
  const order = Array.from(f.seats,x=>people[x])
  while(order.length<5)order.push('—')
  const text = ['Round the table from you · '+order.join(' · '),
    'For a theatre inn, sit Fat beside Moth, Petal beside Sella and Joa opposite you (3). Sit the wives opposite each other to divide the house or together to send them to sea. A sale is always possible.',
    'Your neighbours will know you better.'+(f.match?' Sella and Joa will try again if neighbours.':'')]
  if(f.seats.length===5) {
    const p=preview(f)
    text.push('Rehearsal · '+[p.inn&&'Theatre inn',p.halves&&'Divide',p.close&&'Voyage','Auction'].filter(Boolean).join(' or ')+'.'+(f.match?p.duet?' Sella and Joa reunite.':' They stay apart.':''))
  }
  return text.join('\n\n')
}

const company = {
 S:{
  where:'pairLoft',id:'sella',ready:f=>f.show||f.nearS||f.shoes, needs:f=>!f.divide||f.stage,
  memory:f=>f.kissS?'She covers your eyes with the flat of her hand. For an instant you’re back inside the trunk.':f.past?'“I’d like you to know,” she says, “that I got the last word, and it didn’t do me any good.”':'Sella gives you a short measuring look. “Just the right height.”',
  love:'“For me?” You confirm it. “I have to ask. Once I said yes to a proposal of marriage intended for a girl behind me.” She pulls a ladder over, climbs the first step, picks up the skirt of her dress and plants a kiss on your forehead. “By the powers vested in me I declare us a going concern. You can tell me the lines I’m meant to say in the morning.”',
  friend:'Sella tugs on a cord and out of the rafters comes a vast painted sea. “Room for a pair of friends out there, I imagine.”',
  talent:'Dress the part with Sella',benefit:'1 cloth into 2 ink. Guile practice.',cost:{cloth:1},give:'ink',xp:'guile',
  trick:'She boils the colour out of the lining. Two bottles of ink and a most becoming pallor.',
  special:{
   free:'She takes you by the hand down an alley behind the theatres. In the wall a tiny revolving door, just big enough for a pot of coffee. “One winter we did the whole of the Siege of Crown through here. You couldn’t pay them enough to come in out of the snow. They’d just lost a real war.”',
   court:'Under the arcade Sella finds a very distinguished man asleep on his feet. “The original.” She produces from her pocket a bill for the life of one King Ansel, in which he is played by a woman in scarlet tights. “Rather better legs on this one.”',
   woods:'You find her with her ear to a birch. A woodpecker gives a long roll. “They used to do that for me in the cheap seats. Just the sticks against the backs of the benches. My God, the way you could keep going up there.”'
  },
  trips:[
   'She walks ahead of you for a while, a little stiff through the back. Presently you realise she’s doing you. It’s an excellent likeness.',
   'Light fades over the little cloth town on her lap. She is doing the streets of her childhood. A needle stuck in the square for the whipping post, its shadow now as long as the day her brother was put there.',
   'Sella has been asking everyone you meet for their earliest memory of love. “A black kitten,” she reads. “My own feet. A yard of yellow silk hanging out a window when I had the fever. Now you.”'
  ],
  row:'There is a part for you in the new play. On page twenty a stranger comes down out of the vines and sits in a chair. On page twenty-one the stranger says something you distinctly remember saying to Sella in private. “Oh,” she says. “Would it help if I put it in the mouth of the bear?”',
  keep:'Ask to read the rest together',yes:'There are good bits. Parts where you laugh before you get to the end of the line. At last she gives you the pen. You cut a whole scene and write a very good speech for the bear.',
  change:'Keep your life off the stage',no:'In the night you hear the long rip of paper. “Oh, come along,” she says. “Don’t look like that. Look, a whole clean page. Let’s have a ship come in.”',
  home:'Sella opens a school in the loft. The first lesson is how to shut a door so the audience knows you’re going to listen behind it. You sleep better with the sound of all those doors.',
  road:'You buy a wagon with a little stage that folds down at the back. The dog you get for sympathy is a hideous beast. The minute it puts its head out of the curtain the money comes down like rain.'
 },
 M:{
  where:'pairKitchen',id:'moth',ready:f=>f.gift||f.nearM||f.book, needs:f=>(!f.sale||f.seed)&&(!f.trip||f.ledger),
  memory:f=>f.kissM?'He looks under the table for his aunt.':f.row?'“Breakfast first,” he says. “Let’s find out how we do over breakfast.”':'Moth takes his hands out of a bowl of dough and wipes them carefully on his shirt.',
  love:'“I want a square table big enough to get a whole paper on. And a good view of a road. And I was rather hoping for someone who had already seen a bit of the world and might care to show me round before we got down to it.” A warm, floury hand in yours. “Come up and see the thing I did of you in the garden in my head before we ever spoke.”',
  friend:'“Oh, good. I’ve always wanted a friend with a knife.” He cuts the loaf of friendship very much in your favour.',
  talent:'Pack lunch with Moth',benefit:'Turn a herb into two loaves and heal 5. Wild practice.',cost:{herb:1},give:'bread',xp:'wild',
  trick:'A little oil to bring up the flavour. You eat the crusts and save two loaves for the road.',
  special:{
   green:'He buys a large paper of yellow plums and splits them with Kit. She takes the stones and puts them carefully into her pocket. “That one,” he says, “will go far. Some people can plant an orchard without ever getting up.”',
   fen:'Moth’s reflection executes a perfect bow and invites yours onto the floor. You both stand perfectly still on the bank until the dance is over. Yours doesn’t want to come up.',
   sky:'Moth gets up on his toes to see over the edge of the moon. “That patch, right there, is my garden.” You say something about the scale. “Yes. Do you think I could mistake my own green for anyone else’s?”'
  },
  trips:[
   'Moth draws the weather coming on. He’s quick but the weather is quicker. The page turns translucent and the charcoal runs down his sleeve.',
   'You split a pear. Moth puts the price of it down in a little book and under that an estimate for founding a town near here and calling it Pear.',
   'He can tell by the sound of your step when to let up on the whistling. You can tell by the angle of his hat when he needs you to take his pack.'
  ],
  row:'A chair has found its way into Moth’s pack. A little folding thing, very cunningly made. “For when you take off on your own,” he says. “Two hours I sat on a stump last time you saw something interesting over a wall.” He unfolds it with a savage snap. “I’m getting awfully good at waiting.”',
  keep:'Make a second chair. Wait for each other',yes:'The first time he stops to draw a cow you sit down and watch. It takes half the afternoon. At the end you notice that you’ve had a very good day.',
  change:'Ask what he’d do if he went on ahead',no:'The next town over he gets his own room over a shop. You arrive to find a large party in progress and a deputation from the local artists’ society coming down the steps to fetch more wine.',
  home:'You get the table. It has a long scratch on the underside which Moth assures you is the mark of a dragon. You get home at all hours, often with a box. He’ll have a look after breakfast.',
  road:'You commission a folding studio with a high seat at either end and a big square table in the middle. The view of the road is excellent. Moth paints it from both ends.'
 },
 J:{
  where:'pairHall',id:'joa',ready:f=>f.terms||f.nearJ||f.walk, needs:f=>!f.commons||f.float,
  memory:f=>f.owner?'“In accordance with the terms of the agreement,” says Joa, very fast, “I am in love with you.”':f.kissJ?'“This time,” Joa says, “somewhere we can stand up.”':f.swear?'“I was promised a boat,” says Joa. “I begin to see the attraction of the crew.”':'Joa pushes the ledger away and puts both elbows on the desk.',
  love:'“You’ll have to say it again.” You do. “I’m sorry,” they say, head down. “Been a long time since I had that said to me. Just getting used to the sensation.” You say it a third time and get no further than the first word before they come round the desk. Somewhere between you the seal of the crown comes off on a piece of warm skin.',
  friend:'Joa puts out a hand. “They say you ought never go into business with a friend. Would you say we were there yet or could we fit in a small cargo of contraband?”',
  talent:'Appraise a find with Joa',benefit:'Trade 1 ore for 5 coin. Lore practice.',cost:{ore:1},give:'coin',xp:'lore',
  trick:'“I can see why you’d think it was worthless,” Joa says. By the time they’ve finished the buyer thinks it was his idea to pay five.',
  special:{
   quay:'Joa asks the river which way it’s going today. Down, says the river, in a very tired voice. They sit with it until it feels a little better.',
   under:'“It’s here.” Joa palms a pebble, a round white thing. “Where the drowned come out. First ship I was on we went down off a lee shore and came up with a hold full of these. They were eggs. Had to leave them to hatch in the dark.”',
   inn:'They call the hound over, very quietly. After a few minutes on its back with its eyes rolling round in its head, the hound puts its big paw very gently on Joa’s knee.'
  },
  trips:[
   'Joa prices the trees, a parcel of cloud and your good opinion. The last is the only one they put down as beyond their means.',
   'A man falls in beside you to ask if you’ve had word of a certain bailiff. “Terrible business,” says Joa, extending a hand palm down to indicate the height of the stone over their grave.',
   'You wake to find Joa halfway through a low song in a language you don’t know. “To keep the ropes from fouling,” they whisper. “Sometimes I can feel it happening in my sleep.”'
  ],
  row:'Inside the lining of Joa’s coat is a small fortune, all in gold. “The next time someone left I was going to be able to go too,” they tell you. “Now look at me. Still carrying it round. And here you are.” They set the pile on a stone between you. “Who gets to decide what happens to this?”',
  keep:'Leave it in Joa’s keeping',yes:'You thread the needle and they stitch the coins back in. The coat fits better afterwards. “Wish I’d thought of spreading them out like that,” says Joa.',
  change:'Spend it on a journey together',no:'You get out a map and a straight stick. There’s a country a very long way off where they say in the summer the light has weight. By the time the sun comes up you’ve bought passage there and home again.',
  home:'There’s a bed under the skylight and a spare key hidden in the deep crack in the step. Joa has acquired a very small dog that you can see growing under your hand.',
  road:'From now on whenever you strike running water you stop and put your boat in it. More than once this has involved a long and increasingly public scrape down the middle of a street.'
 }
}

const grounds = ['pairHall','pairLoft','pairKitchen']
function court(c,add) {
  const f=c.f
  if(!f.end||f.solo)return
  if(!f.choice){
    for(const [k,p] of Object.entries(company)){
      if(p.where!==c.at||!p.ready(f)||!p.needs(f)||(f.duet&&k!=='M'))continue
      const n=people[k]
      for(const romance of [true,false]){
        const id=romance?p.id:'friend'
        add(id,romance?'Tell '+n+' you’re in love':'Ask '+n+' to travel as friends',{group:'Your answer',hint:'Choose one companion here. This ends the other invitations.'},()=>{
          f.choice=1
          f.partner=k
          f.away=k
          f.together=c.hour
          f.visits=[]
          f[id]=1
          c.mark(id,romance?'Fell in love with '+n:'Took to the road with '+n)
          begin(c,k,p,romance)
        })
      }
    }
    return
  }
  const k=f.partner,p=company[k],n=people[k],here=c.at==='pairHall',group=n
  if(f.split)return
  if(here) {
    if(!f.away)add('join','Set out with '+n,{group},()=>{
      f.away=k
      f.join=1; c.log(n+' has a bag packed. There’s a letter on the mantelpiece addressed to the pair of you. It contains nothing but an itemised bill for your last stay.')
    })
    else add('stay','Ask '+n+' to stay here a while',{group,hours:0},()=>{
      delete f.away
      c.log(n+' waves you off from the steps. Come back here when you want company.')
    })
    const cottage=c.state.flags.village?.other
    add('part','Say goodbye to '+n+' for good',{group,hint:'Permanently end the partnership and travel alone.'+
      (f.backup?' Leave the emergency parcel with '+n+'.':'')+
      (cottage===n||cottage==='your companion'?' '+n+' returns the Long Cottage key. Your children and any expected birth stay with you.':'')},()=>{
      delete f.away
      f.backup=false
      f.split=1
      c.log(({S:'She says it’s been a pleasure working with you and then kicks the door hard enough to put a hole in it. “Sorry. I wanted to say something a bit better than that.”',M:'“I’ve made you sandwiches for the journey,” says Moth. “It’s the last batch you’ll get from me.” He’s put the crusts in too.',J:'Joa walks you to the road in silence. At the very last moment they give you a long, hard hug and turn back up the hill, taking the steps two at a time.'})[k])
    })
  }
  if(!f.away)return
  if(f.backup&&!c.has('coin'))add('parcel','Open the emergency parcel',{group,hours:0,hint:'Take the six coin you put by together. Once only.'},()=>{
    f.backup=false;c.give('coin',6)
    c.log('The paper has worn through on one side. You tease six silver pennies out of the seam of the bag. “You see?” says '+n+'. “We were rich all along.”')
  })
  if(f.lesson&&['quay','coast'].includes(c.at))add('swim','Give Joa a swimming lesson',{group,hours:3,hint:'Practise Wild. A turn at Joa’s work lengthens the time between breaks.'},()=>{
    f.lesson=false;f.care=(f.care||0)+1;f.unpaid=false;f.jobs=0;c.xp('wild',3)
    c.mark('swim','Taught Joa to swim')
    c.log('“In the event of my death,” says Joa. “Oh, be quiet,” you say.\n\nFor the best part of an hour you’re holding a wet coat and watching them take one step out, one step back. Then, so quietly you nearly miss it, “Now.” You take your hand away.\n\nThey swim past you on the way in. They come back out to fetch you.')
  })
  privateTime(c,add)
  if(working(c,add)&&f.lastJob!==c.day)add('help',p.talent,{group,cost:p.cost,hint:p.benefit+(f.splitIncome?' Shared takings add 1 '+c.item(p.give).name+'.':'')+' Once a day.'},()=>{
    c.give(p.give,(k==='J'?5:2)+(f.splitIncome?1:0))
    c.xp(p.xp,2)
    if(k==='M')c.heal(5)
    f.lastJob=c.day
    c.log(p.trick)
    labourDone(c)
  })
  const count=f.visits.length
  if(!grounds.includes(c.at)&&!f.visits.includes(c.at)&&(count<3||p.special[c.at])){
    add('stop','Explore together with '+n,{group,hint:'Share a memory and recover 4 health.'},()=>{
      c.log(p.special[c.at]||p.trips[count])
      f.visits.push(c.at)
      c.heal(4)
      c.xp('heart')
    })
  }
  if(count>=3&&c.hour>=f.together+48&&!f.talk){
    add('talk','Find out what’s troubling '+n,{group},()=>{
      f.talk=1
      f.scene=quarrel(c,p)
      c.log(f.scene)
    })
  }
  if(f.talk&&!f.peace){
    for(const id of ['keep','change'])add(id,f.custom?f.custom[id==='keep'?0:1]:p[id],{group},()=>{
      f[id]=1
      f.peace=1
      reconcile(c,p,id)
      if(lightNote(f))c.log(lightNote(f))
    })
    add('recall','Go back over the trouble',{group,hours:0},()=>c.log(f.scene||p.row))
  }
  if(f.peace&&!f.future&&c.hour>=f.together+168&&here){
    for(const id of ['home','road'])add(id,id==='home'?'Keep house together':'Make a life on the road',{group,hours:6,hint:'Choose a future. You can still travel together.'},()=>{
      f[id]=1
      f.future=1
      c.mark(id,(id==='home'?'Kept house with ':'Took to the road for good with ')+n)
      c.log((f.friend?'Friends for life. You shake hands on it in the yard, out of earshot of the chairs.':'On the steps, safely outside the hall, you make your promises to one another. The two little stone brides look on.')+'\n\n'+p[id])
      endnote(c)
    })
  }
}
const first = '@green @vine @pairHall door work jo sober @pairKitchen mo stand fat @pairLoft se act petal @pairHall ready'
const date = 'boat kissJ owner @pairLoft trunk kissS tour @pairKitchen garden row sit @pairHall'
const inn = 'plan seatF seatM seatJ seatS seatP serve commons'
const week = 'rest '.repeat(22)
const tickets=first+' plan seatF seatM seatP seatJ seatS serve sale walk friend @vine stop @green stop @market stop '+week+'talk change @quay @coast boardLight'
const evacuation = first+' '+inn+' chairs chairsReal oathH chairsBoost oathP oathP chairsHall oathP oathH oathH oathW oathP oathH oathP oathH oathW'
const care = Array.from({length:16},(_,i)=>(i&&i%4===0?'chairsRoad'+(i>>2)+' ':'')+'chairsSee'+i+' chairsLocal chairsDesk').join(' ')
const bringTogether = [0,1,2,3,4,5,7,10].map(i=>(i%4===0||i===10?'chairsRoad'+(i>>2)+' ':'')+'chairsSee'+i+' chairsMeet chairsDesk').join(' ')
const line = '210112321233032'.split('').map(j=>'swim'+j).join(' ')
const returnVisits='invitations dinner0 dinnerAnswer0 dinnerDuty moreVisits dinner1 dinnerAnswer1 dinnerGoods moreVisits dinner2 dinnerAnswer0 dinnerDuty moreVisits dinner3 dinnerAnswer1 dinnerDuty visitDesk cupboard'
export default story('pair','The Wedding Breakfast',opening+supper+`
? solo|You left single, by choice. There’s still work at the hall.
? split|You parted at the Hall of the Two Wives.
? end|Choose a companion or leave alone. Find Moth in the kitchen, Sella in the wardrobe and Joa in the hall. Reunited lovers are spoken for.
? fed|Settle the future of the hall over the wedding pie.
? ready|Rehearse the seating at the Hall of the Two Wives. Before serving, optional outings in the kitchen, the wardrobe and the hall after dark.
? work|Get to know Joa in the hall, Moth and Fat in the kitchen, Sella and Petal in the wardrobe. Meet in the hall to plan supper.
? door|Take the flag in the Hall of the Two Wives in the Red Cantons.
%cloak path:past path:pastcell path:trainguile path:takesalt ${first} ${date} ${inn} float joa @vine stop private direct secret stayIn @green stop @market stop ${week} talk keep @green @vine @pairHall road|A face on a poster|#pair:road stayIn
%fair path:past path:pastcourt ${first} plan seatM seatF seatJ seatS seatP serve divide @pairKitchen moth @pairHall @vine @green @market buy:herb buy:herb buy:herb help rest rest rest help rest rest rest help shareWork|A turn in the kitchen|!unpaid care
%duet ${first} boat name cook @pairLoft trunk past repertory @pairHall note ${inn} @pairKitchen book moth|Floating theatre|#pair:duet #pair:commons #pair:moth
%road ${first} ${date} ${inn} float joa @vine @green @market @quay stop @market @green stop @inn stop ${week} talk recall keep @green @vine @pairHall road stay join|Houseboat|#pair:road #pair:joa join
%home ${first} ${date} plan seatM seatF seatJ seatS seatP serve divide board @pairLoft stage sella @pairHall @vine stop @free stop @court stop ${week} talk change @free @vine @pairHall home help|The school|#pair:home +ink:2
%trip ${first} plan seatF back pause plan seatF seatP seatS seatJ seatM serve trip workshop @pairKitchen ledger friend @pairHall part|An amicable parting|#pair:friend split
%sale ${first} plan seatS seatM seatF seatJ seatP serve sale rent @pairKitchen seed book moth|New garden|#pair:sale #pair:moth
%solo @green @vine @pairHall door work jo swear @pairKitchen mo honey fat @pairLoft se snip petal @pairHall ready boat kissJ cook @pairLoft trunk past tour @pairKitchen garden kissM wall @pairHall hintJ plan seatS seatM seatF seatJ seatP serve sale solo|Unattached|#pair:solo !duet
%meddle ${first} ${date} meddle ${inn} players @pairKitchen moth @pairHall @vine stop @green stop @woods stop ${week} talk keep @green @vine @pairHall home|The second chair|#pair:home #pair:duet #pair:moth
%friend ${first} plan seatF seatM seatP seatJ seatS serve sale walk friend|The frog|#pair:friend
%reserve ${first} plan seatF seatM seatP seatJ seatS serve sale walk friend @vine stop @green stop @market stop buy:gem buy:gem ${week} talk change buy:ore parcel|Last six pennies|+coin:6 !backup
%summer ${tickets} blind1 blind2 leaveLight boardLight blind1 blind4 blind2 blind2 allMail postboat part postboat|All three letters|#pair:light #pair:post +pairSun @coast split
%wage ${tickets} blind1 trim blind0 blind4 blind0 blind2 blind2 blind2 takeSun|A paid holiday|#pair:light !#pair:post +pairSun @coast
%lessons path:past path:pastfield path:trainwild path:takeford ${first} plan seatF seatM seatP seatJ seatS serve sale walk friend @vine stop @green stop @market stop ${week} talk change|A private instructor|#pair:swim !lesson
%chairs ${evacuation} ${care} ${bringTogether} ${returnVisits}|Reunite eight pairs|#pair:reunions #pair:kept #pair:dry +pairInk +pairSeal +pairKey #pair:returns
%visits ${evacuation} ${care} chairsBack float walk joa chairs ${returnVisits}|Badger’s invitation|care #pair:returns
%lamp ${evacuation} chairsDive rigpump rigpump dive0 ${line} tieLine oldBrides vowsreturn chairsShore wicker wicker|A pair of stone women|#pair:line #pair:vows @pairSteps
%late ${first} plan seatS seatM seatF seatJ seatP serve sale solo chairs chairsTry oathH chairsRetry chairsReal oathH oathP oathP oathP oathH oathH oathW oathP oathH oathP oathH oathW chairsDive dive2 raise surface chairsShore|Recover Fife’s wheel|#pair:shores !#pair:dry
%agency ${evacuation} chairsSee1 chairsForward chairsBack @vine @green @market @quay @coast @rim saltwichOffice|A boat out of Rimhaven|#pair:firstChair
`,{
  enrich:{
    pairSun:{tags:'light sun',slot:'offhand',traits:{warmth:3,sight:3},value:32},
    pairFork:{tags:'silver metal tool',slot:'offhand',traits:{heart:1,speech:1}},
    pairTide:{tags:'metal watch',slot:'charm',traits:{focus:2,sail:2},value:24},
    pairSeal:{tags:'wax seal',slot:'charm',traits:{speech:2,heart:2},value:21},
    pairInk:{tags:'metal pen tool',slot:'tool',traits:{lore:2,focus:3},value:32},
    pairLamp:{tags:'glass lamp light',slot:'offhand',traits:{sight:3,sail:3,spirit:1},value:28}
  },
  guide:{at:'vine',text:'Set a table for six at the Hall of the Two Wives. A family feud and several private invitations await.'},
  needs:['path'],
  after(c,a){
    if(a.id!=='bond:work'||!c.f.away)return
    if(c.state.flags.bond?.active===({S:'sella',M:'moth',J:'joa'})[c.f.away])labourDone(c)
  },
  actions(c,add){job(c,add);seating(c,add);court(c,add);chairActions(c,add);lightActions(c,add)},
  scene(c){
    const f=c.f
    if(c.at==='pairLight')return lightScene(c)
    if(c.at==='pairSteps'||c.at==='pairBelow')return chairScene(c)
    if(c.at==='pairHall'&&f.plan)return chart(f)
    if(f.talk&&!f.peace&&f.away)return people[f.partner]+' is waiting for your answer.'
  },
  journal(c){
    const f=c.f
    if(f.chair&&!f.chair.trial&&!f.chair.vows&&!f.away)return 'Saltwich · '+Object.keys(f.chair.orders).length+'/16 guests, '+f.chair.done.length+' promises kept. Return to the porter’s steps at the Hall of the Two Wives.'
    if(!f.partner||f.split)return
    const n=people[f.partner]
    if(!f.away)return n+' is waiting in the Hall of the Two Wives.'
    const us=(f.friend?'Travelling with your friend ':'Travelling with ')+n+'. '+(lightNote(f)?lightNote(f)+' ':'')
    if(f.lesson)return us+'Practise swimming with Joa at Orr Ferry or Shingle Bay.'
    if(f.backup&&!c.has('coin'))return us+'You have six coin in the emergency parcel.'
    if(f.unpaid)return us+'Help with the work before asking for more.'
    if(f.future)return us+(f.home?'You keep house together.':'You live on the road.')
    if(f.visits.length<3)return us+'Explore together in three places outside the hall ('+f.visits.length+'/3).'
    const wait=f.together+(f.peace?168:48)-c.hour
    if(wait>0)return us+'Make time for each other in '+wait+' hours.'
    if(f.peace)return us+'Return to the hall to plan your future.'
    return us+'Talk through what’s wrong.'
  }
})
