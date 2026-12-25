// Keys beginning with ! are witnessed actions. Other keys are stable milestones.
// A memory enters the book once per person. Deeds can also be recounted much later.
import {affection,friend,cast} from './company.mjs'
const eyes={
 hester:{
  '!key:turn':'She gives the bow of the key a good hard rub on the underside of her sleeve. “Door of a house he had himself, do you think? Often wondered where they put themselves between wars.”',
  '!key:hush':'“I had to do that every night for a year with my second. Until one day he told me very politely that he’d got to the point where he’d rather just be left alone.”',
  '!helm':'“Don’t tell her what it is. Give a girl a hat and she’ll have a whole career in mind before you get round to taking it off her.”',
  '!bake':'Hester examines the belly of the bread hare for the little grey stripe that says the floor of Beck’s oven is going. She tells him to get it done before winter.',
  '!spin':'After the first ball she brings you a cushion to sit on and puts a safety pin through the last inch of your sleeve.',
  '!buy:cloth':'She tears a little bit off one corner and bites it to see how much the weft will give. “Did you see Nan watching me do that? We’d have got a better bit if she’d seen me coming.”',
  '!smelt':'“Stand aside now.” It’s a command from a person you haven’t met till this moment. The woman in charge of the furnace, her own hands covered in old burns.',
  '!core:post':'“I wouldn’t have done it. I’d have been through the door the first time that girl held out her hands. They could have found somebody else to carry the post.”',
  'core:home':'Hester uses the corner of her scarf on her nose. “He’s had seven years to learn how to make soup. I hope she says something to him about that.”',
  'core:post':'“Write down what she looked like today. The girl, I mean. Just a line or two about her boots or what she did with her hands. It’s so easy to forget to tell people things they can’t see themselves.”',
  'key:wake':'“Forty more for dinner, is it? I do wish I’d known. I could have got here in time to put another shelf up.”',
  'key:house':'“A village. Well, the luck I wish them is two doors to a house. A little fire can do a lot of harm when all you can do is head for the front of it.”',
  'key:ride':'She stares at your breastbone as though you’d gone out in your shirt. “You let me know if I start talking to them without going through you first.”',
  'deep:mill':'“They’ll have to pay by the sack. Get your own measure made. There’s a man at home earned a year’s feed for his pigs out of a false bottom in a bran bucket.”',
  'fen:afloat':'“Carry the stove out on a plank, it’ll break if you get a hand through that door. I’ve moved house eleven times. Twice I was having a baby.”',
  'silk:board':'“Show me the names. See that one?” She points with a very steady finger. “I used to take the children there when I had a rush on.”',
  'silk:union':'She’s been very quiet since she heard the news. In the end she spends a long time telling you, in earnest, how to arrange for fifty hot dinners at all hours in a place with no chimney.',
  'silk:buyout':'“Private, was it? Well, next time you see the rest of them you’ll have to go in through the same door.”',
  'silk:free':'“One of my sisters was a ninth once. The next year there was another baby and Mam had a set-to over which end you count from. Either way we never saw much of her again.”',
  'plot:first':'“Own work, own seed. There’s the pleasure of it. You can do what you like with the first one. I’d have it straight out of the ground.”',
  'plot:stay':'“Nice place to bring up a family. I mean it. Just a little too far off for anybody to hear you shouting when they leave the door open the fiftieth time.”',
  'feast:host':'“Leave a jug of water outside each door. People won’t ask for it when they’re staying over. My man used to spend half the night dying of thirst rather than go downstairs in a strange house.”',
  'after:line':'Hester repeats the name Malt a few times and tries to draw the mark the Ul potters used in the air with one thick finger. She’s signed a good many pieces the same way out of habit.',
  'after:raised':'“Well,” she says. “You got him back. Take it easy for the first bit. Everybody will want a piece of him and you were there first.”',
  'loop:witness':'“Go to the inquiry every day. Take your work with you if you can. They’ll tell you more in half a minute when they think you’ve gone than all the rest of the week.”',
  'school:graduate':'“There wasn’t any question of my going. I did put a mark in the family book every time I got one to sit still long enough to learn to write their name. A sort of qualification.”',
  'bond:teach':'“I’d have been proud to be asked. To see that they brought you back to give the lecture yourself after all that.”'
 },
 nico:{
  '!key:pin':'He presses his heel down where you can see the plate inside the leather. “Next time you try that, get a bit of iron under you. Nothing like a woman seeing you come home with her breakfast stuck out the end of your boot.”',
  '!key:talk':'“Keep the captains on talking terms. You lose those two and you’ll have to go and convince the men one at a time.”',
  '!key:bridge':'He gives the line a shake. “If I’d known we could get the bridging gear out of one of my back pockets I’d have asked about this game a long time ago.”',
  '!helm':'The old soldier gives Kit an absolutely correct salute. Afterwards he admits it’s the first time anyone has looked so pleased to get one.',
  '!wood':'Nico walks the length of the fallen tree with the head of his axe dragging on it. He’s listening for the change of note that would mean a hive.',
  '!ore':'His left foot finds the pace of a song you can’t hear. You realise it’s the rhythm the foreman keeps tapping on the door of the shed, travelling up through the soles of his boots.',
  '!forge':'“A good fit.” He gets you to close your hand quite hard on the hilt and tests to see how far he can turn the blade before the knuckles begin to slip.',
  '!oil':'He likes this work. When you come off the beam he stays awhile to feel the last bit of spring under his hands.',
  'key:house':'“Where did you put the guns? It’s no good getting them into houses if the captain can still get at the guns.”',
  'key:ride':'He sits down abruptly. “A whole lot of other people inside your head all shouting to be let out. If you find a way of getting them to sleep, tell me.”',
  'core:home':'“A good use for a length of line.” There’s a funny look about the corners of his mouth. “I’ll lay you a penny the first thing that lad did when he got up was hop to make sure.”',
  'core:post':'“Ask if they’ll carry a letter without a direction. Just put on the outside, to the first man who comes along the river with a bit of time on his hands.”',
  'deep:river':'“How high did she come up at the mouth? Don’t guess. Get a mark on a rock while you’ve a chance. I’ve had the level of the river go up through a whole flight of stairs while I was eating lunch.”',
  'deep:choir':'“Did they know which way to turn their heads when the sound came back? Some of the lads I knew went to pieces the first time they heard a woman singing in a room.”',
  'host:peace':'You ask him if he’d have taken terms. “There wasn’t a day the last six months I didn’t think how nice it would be to put my hand up and get it over with.”',
  'host:bloodless':'“When they write up the rolls they won’t count the ones who went home alive. There ought to be something you get to take home for that. A mark of honour for wasting the king’s powder.”',
  'host:victory':'“I know how you feel.” He looks away. “If it’s any use to you, I think everyone feels good for a little while at the top of a hill, even after what you had to do to get there.”',
  'host:pupils':'“Little enough chance I had of staying home once I started winning the junior bouts. Never tell a lad who can fight that you’ve got a job he’s just the man for.”',
  'lists:alone':'“The one standing there gets the worst of it. Think about how it feels under those boards when the crowd goes over.”',
  'lists:truce':'Nico turns so the underside of the bridge comes into view on his good side. He stays a long while listening for the next salute.',
  'lists:teacher':'“Teach the losing stroke ten times for every win. Most of them will go home at the end of their first match and have to live with how they did.”',
  'crag:patrol':'“Did they have your money ready when they gave you the papers? I sat two days waiting for a fellow to get over a bout of hiccups.”',
  'loop:returned':'He tries to get one day out of the Twenty-Eighth’s calendar quite clear in his head. “I don’t suppose time’s any good to a man unless he’s got the use of his legs in it.”',
  'sail:inquest':'Nico asks how they arranged the seating. When you ask what possible difference it could have made he points to his ear and waits.',
  'pack:war':'“You can get a pike over a high wall and still keep hold of the thing, but I’ve never known anyone to get a wolf to give it back.”',
  'mirror:union':'“Put the old ones on the watches together. Somebody else can break it up when they get into it. It’s the boys that’ll have to get used to each other.”',
  'bond:lease':'He’s already got a number of ideas for the night shift to make use of the empty yard. Oddly, most of them involve a very extensive dance floor.'
 },
 lua:{
  '!key:ask':'“Who signed for his room?” They try the greasy signature upside down and with their left hand, then ask what you think the chances are of getting the seven years’ rent back.',
  '!key:prints':'“Wasn’t any dancing allowed when I was at school. We had quite a complicated system of changing places when the master called the roll.”',
  '!bake':'They eat theirs standing up, like somebody who’s just heard the horn of a boat going out. “You can tell how often a person expects to be fed by the size of the first bite.”',
  '!fish':'Lua speaks to you in the low voice of the far bank. They want the other fishermen to know you’ve a bit of money on you, just in case there’s anything worth smuggling over.',
  '!salt':'They tell you about a boy they went to school with who kept a great block of salt on a string so he could always pretend to have been crying.',
  '!buy:ink':'“I can tell you the month you bought that in, if you come back to me in ten years. By the way the colour breaks at the bottom of the downstroke.”',
  '!atlas:sign':'“You know which way to hold your hand up? If they see the white of the palm, that’s an oath. If they see the back it’s an invitation to try and catch you.”',
  'atlas:finish':'“A person who knows six borders personally deserves some recognition. Let me have a little look at the links. I should like one of these for getting a girl past her uncle.”',
  'core:home':'They put both hands on the backs of their ears. “Can you hear? That’s the sound of the children on the green telling it to each other already. That girl will spend the rest of her life getting her story straight.”',
  'core:post':'“Take the first letter yourself. Show the girl the way her mother folded it. Fix some little thing between them that nobody will ever find written down.”',
  'key:wake':'“And suddenly there’s forty people in a room where there didn’t used to be any.” They give you a questioning look. “All with the same address on the papers?”',
  'key:ride':'“I should like to speak to a few of them in confidence. Can you be somewhere else for ten minutes?”',
  'fen:compact':'“Make a copy for the person who lives lowest down the river. Ten to one he’ll have been left off the list of people they sent the first lot to.”',
  'deep:divorce':'“I can separate most married people in an evening if you give me a good start. A city! You have my most unqualified admiration.”',
  'heist:quiet':'“You went by that room where they have the little green boxes? Oh, I was in there once. Under the impression I was being tried for something. Turned out they thought I was a witness to the sale of a mule.”',
  'heist:trial':'“See how many can hear it from outside. You can be tried in open court in Lorn with room in the court for one member of the public and his pet bird.”',
  'disgrace:accuse':'“It’s a lovely trick. You put a thing into somebody’s pocket and the name of a thief comes out of it.” Lua puts both hands in their own pockets. “I wonder if you’d mind showing me how to get the name back in.”',
  'disgrace:admit':'“It takes quite a bit of nerve to make a good confession. I’d do it a lot more if I could get away with it.”',
  'disgrace:recant':'Lua gives you the word for a retraction on the far bank. It turns out to be the noise the ferry makes going backwards against the chain.',
  'road:bride':'“Where there’s a single person entitled to say the marriage is good, there’s a single person who can make it very expensive. Always get the whole camp to stand up.”',
  'road:lover':'“People always ask me what you can get for a man who’s got two identities. It’s a woman with two wedding days I’d go out of my way to see.”',
  'road:courier':'“Carry a little bag of your own out where they can see it. Gives them something to take their minds off the one they’re being paid to watch.”',
  'sail:spoil':'“That list is still worth something to the people whose names were on it. I’d be careful where I went swimming for a while.”',
  'sail:inquest':'They repeat a few names from the list in their voice for the far bank. “When you say them like that you can hear they all came from the same village.”',
  'spy:bell':'“There’s a person in those baths will have heard the name I was born with. Leave word if you see somebody who won’t be parted from a particular piece of yellow soap.”',
  'bar:admitted':'“Here, I’ll do you.” One step forward, half back, a glance at the witness as if for the first time in your life you had found somebody worth falling in love with. “Near enough?”',
  'bar:charter':'“The interesting thing about a law is finding out where it stops working. I have a list of places I would like you to try.”',
  'pair:divide':'“Half a house apiece. I thought I’d seen every sort of property settlement and I still find that quite lovely.”',
  'pair:duet':'“Tell me which one got out of the trunk first. I’m collecting evidence for a little theory of mine.”',
  'mirror:split':'“A second person with your face! Oh, please come to the quay for an hour. Just the one hour. You needn’t even put on the coat.”'
 },
 sen:{
  '!key:up':'She’s made it to the top in time to see the sword go in through the doorway. “Violent motion long after separation from the principal body. I gave a paper on that once to three members of the public and a dog.”',
  '!key:talk':'“The next time I get a complaint about the state of the national health I shall ask the minister when he last took the trouble to find out how many people there are inside a man.”',
  '!helm':'“She has a very good wrist. No, really. The little bones on the thumb side are beautifully separated.”',
  '!herb':'The doctor is a great believer in getting as much of the ordinary mint as you can in the same bundle. “They don’t always tell me when it’s done them good. They always tell me when the taste is bad.”',
  '!wash':'“A clear stone that’s been that long out of the light deserves an hour at least where it can get a look at things.” She balances it on her palm.',
  'core:window':'“Before you say anything to the mother, tell her how old her daughter is. It’s very important that you get your figures in first. Else you’ll have a terrible time convincing her of it later.”',
  'core:home':'“You’d expect the poor woman to be glad enough to see her daughter at any age. But there’s a little one she’ll go on looking for. I wish somebody had thought of that when I came home.”',
  'core:post':'“I used to have a whole lecture on the things one might send through a slit of that size. Would you happen to know how much a stamp costs?”',
  'after:house':'“A place among the dead. I should be delighted to take tea there. You’ll have to introduce me as somebody else in case some of my old patients are about.”',
  'after:raised':'“Imagine coming back and finding out who came to your funeral. I’ve always felt you ought to be allowed that much.”',
  'below:missing':'“You’ve no idea how many of us would be glad to hear of a reliable way to post a person. Particularly if you could get a good price by weight.”',
  'below:folio':'Sen asks for a prospectus and offers to promote it among the medical men. “They’re very good for subscriptions. It’s so rare they have anything nice to look at.”',
  'fen:choir':'“What sort of voice does a person have after all that time spent with water on the chest?” She waits to hear your imitation and tries it herself, very softly.',
  'library:founder':'“A confession runs to several volumes if you’ve done a particularly bad thing or a particularly interesting bit of work. Sometimes it only takes a page to make it clear which.”',
  'library:editor':'“Be very nice to the people who put in the figures. They can turn you into an idiot at the drop of a decimal point.”',
  'school:graduate':'She does you the honour of standing to shake your hand. “Nobody can take away from you the things you found out in the first year. The rest is subject to correction.”',
  'monk:mirror':'“A chair by the window for the old one. I’d like that very much. With a bell so I can make a nuisance of myself at tea time.”',
  'pack:heir':'“Had you the use of the other set of legs all at once, or did it take some time? I shall die rather regretting I never had the chance to find out.”',
  'crag:spawn':'“If there’s an opening I should like to attend a birth. Perhaps there’s work there for an old woman with very steady hands.”',
  'deep:herdsman':'“My first professor used to say, don’t name anything till you’ve seen what it does on a hot day. A man with a fine reputation and an unfortunate tendency to go to sleep in the sun.”',
  'loop:reunion':'“I’ve been guilty of thinking a good many people lost because I didn’t get an answer the first time I knocked. Quite a risk you took going to find her.”',
  'bond:lease':'The doctor wants to know how many hours the workers will be awake in any twenty-four. You find her drawing up a prospectus for an evening course.'
 }
}
Object.assign(eyes,{
 sella:{
  '!spin':'“Leave the gap after the first word. It’s funnier when you give the married women just that little bit more time to guess it.”',
  '!key:up':'“From under the bed, do you think? There’s a man in Lorn can put a sword through an apple in the second row and you’ll never see him till the curtain call.”',
  'core:home':'“I was going to say how I’d do that on a stage. You’d never, would you? The girl asking for the very thing her mother had been making her. They’d laugh you off.”',
  'core:post':'“Let me do them a little curtain for the door. A thin one. Just so when the letter comes somebody has to pull it back.”',
  'stage:house':'She can tell you the instant it turned, the exact moment somebody out near the door drew in a breath and a whole audience wanted you to go on.',
  'stage:memoir':'“What a wonderful part, standing perfectly still listening to all the nice things everybody’s got to say about you.”',
  'silk:strike':'“When the mill was running hot in the summer you could see the light from the floor of the theatre. I used to go out and put my hand over it.”',
  'kite:found':'“Get the understudy a card of their own. There’s no knowing who’ll have to come and ask for the money if they disappear again.”',
  'mirror:dance':'“A whole room held up by ribbons. I wonder what it costs to get that much silk dyed the right shade of green.”'
 },
 moth:{
  '!bake':'“Have him show you how he gets the ears so very thin and the neck so thick. I tried it once at home and it came out a cat.”',
  '!wood':'Moth draws a quick line in the dust to show you how the great beech looked when it was standing. “I expect it was a little to this side really. I’m used to doing portraits.”',
  'core:home':'“Get somebody to draw the two of them. The first time I saw my father we were both in our best clothes. It would have been a fine thing to have, afterwards.”',
  'core:post':'“A garden on that side presumably gets you something like a thirty-year crop of beans in the time it takes to plant a row here. I wonder if she’d like some seeds.”',
  'plot:first':'He wants to know the colour of the soil before you disturbed it. “Where a bean does really well it’s the colour of an eggplant when you first take it off the stem.”',
  'plot:fair':'“Did you see how they had the entries arranged? Give anything orange a bit of green either side and you’re halfway to a prize.”',
  'plot:roam':'Moth takes out a clean sheet and draws up an application to travel with the kitchen. He gets as far as the estimate for expenses and draws a very good dog on it instead.',
  'feast:crown':'“All eight of them? I wouldn’t have taken odds on any two of those people enjoying the same dinner.”',
  'feast:blind':'“How could you tell? I don’t think I could decide whether a thing was fit for human consumption if I couldn’t see what the cook looked like.”'
 },
 joa:{
  '!fish':'“There’s a bit of silver in the corner of the jaw tells you how long it’s been at sea. If you’re prepared to believe a person who’s told a great many lies on the subject.”',
  '!key:ask':'“For seven years in advance you’re entitled to a settlement for all the days he was smaller than average.” Joa gets as far as three places of fractions before you see they’re enjoying themselves.',
  'core:post':'“I suppose she’s taken an oath about the contents of the envelopes. She’s a public servant now. We used to get very good funerals on the strength of it.”',
  'core:home':'“How far did the line pay out? Once I dropped a spent weight into the Orr and went through every inch on board before I thought to look down between the boats.”',
  'sail:hatch':'Joa holds both hands out with the fingers spread for a little thing to perch on. “I’ve been sailing all my life and I’m still the sort of fool who thinks it’ll know me.”',
  'sail:inquest':'“Did they read the names from the head down or from the foot up? Tells you all you need to know about who appointed the man reading.”',
  'sail:spoil':'“That’s a hard price to put on a man’s last half hour. I don’t think I could have taken the money. Not these days.”',
  'sail:charted':'“You’ll have to let me put one little thing on the chart in the margin. A note of where we put in the day the dog went missing.”',
  'deep:river':'“I know that turn. Every one of the old books tells you to watch your rudder at that bend and till now I never knew why.”'
 },
 linn:{
  '!helm':'Linn spends ten minutes correcting the arch of the little knight’s foot. By the end Kit is able to withstand a charge from a small dog without putting a hand down.',
  '!forge':'“A very nice edge. You’d have paid a great deal for a pair like that the day I first took the oath.”',
  'core:home':'She’d have had the ropes run round the trunks twice, a pair of men at each end. “Of course by then you’d got the whole lot out already.”',
  'key:ride':'“A whole army inside you and you’ve never had one ask you for the arrears of his pay? My love, they’re saving it all up for a very special day.”',
  'lists:champion':'Linn works the last pass out in the air with a little stick. She looks round to see whether you saw her get it wrong.',
  'host:bloodless':'She walks a good long way ahead of you. When you catch her up she says it must be quite a thing to have them all back for the evening count.',
  'host:victory':'“I’ve an idiot’s memory. I’ll remember where you stood and what you carried and how you held it. I shall forget the name of the place entirely.”',
  'bond:tell':'“He came back and said what he did. I expect he could have gone away and spent all his life arguing it with his pillow. There are worse men.”'
 },
 lace:{
  '!spin':'Lace fills in the missing words loudly and quite incorrectly, and leaves a roomful of women helpless with laughter.',
  '!bake':'The little hare reminds Lace of a bit of very good land that slipped through her fingers in a year when she was expecting her third child.',
  'core:post':'“That little girl will be writing back asking if she can pay a visit. I think they ought to have an answer for her before it comes to that.”',
  'core:home':'“You’d think there’d be something you could give her to pay her for those years. I can’t think of a single thing.”',
  'plot:first':'She goes over the first harvest with a critical eye and offers to send you the names of three men who won’t look down their noses at it just because you grew it yourself.',
  'road:bride':'“There’s a piece of music for that walk over the grass. When I get old I want them to play it at the foot of my bed to give me a good start on my way.”',
  'silk:union':'“How many had they got behind them when they finally went in to talk money? I always did think the young ones ought to have come out with us in the old days.”',
  'bond:mother':'“I worked for my mother twelve years and she never once put my name on a thing we sold. You may tell her from me she’s a good deal wiser than most.”'
 },
 viol:{
  '!buy:gem':'“Show me that under a different light. Yes, I thought so. Where did you say she keeps the other ones?”',
  '!key:ask':'Viol works out the value of seven years’ rent paid in advance. “If he’s dead you could make a reasonable claim to the interest. Didn’t you say you had a key?”',
  'core:home':'“Do you suppose they kept her wages all that time? I remember a time in the wood when we had them add it up every day in case the years went bad on us.”',
  'core:post':'He congratulates you on the establishment of a permanent line of credit to the past. For the rest of the day he tries to explain to you why you’re going to be rich.',
  'heist:trial':'“Some of my best friends came to me after a spot of trouble with the court. I ought to have you to dinner with a few of them.”',
  'road:merchant':'He offers to pay your fare for the next journey in the expectation of a share. Within five minutes you’ve learned more about his finances than you ever wanted to.',
  'after:house':'“There’s a part of me could rather do with a little place like that. It would be nice to think of somewhere the bank’s writ doesn’t run.”',
  'bond:shelter':'“I’m sorry to have to tell you that an awful lot of men who think very well of themselves got their start exactly the way he did.”'
 },
 tuesday:{
  '!key:turn':'“If I had one of those it would say HERE. I know I’ve had a lot of addresses in my time but they were all going to be very temporary.”',
  '!helm':'“Look at her. That’s the age I’d have picked to get started at. Big enough to tell somebody when you want them to stop doing something.”',
  '!ore':'Tuesday drops the stones one by one into the palm of their hand, waiting for the weight of each to make itself felt.',
  'core:window':'“Do you see anybody under there that looks at all like you? Go on. Have a good look. I’d like to know how many more of me to watch out for.”',
  'core:home':'“I didn’t think I cared what happened to them till you started pulling. Then I was frightened out of my wits.”',
  'core:post':'“You could make a habit of that. Leave a little slit in every wall you pass in case somebody’s got something else they meant to say.”',
  'lists:alone':'“A person should be allowed to give notice if they don’t want to follow you about any more. There ought to be a similar arrangement for staying behind.”',
  'key:ride':'They lean in close. “There’s a sweet place just under the third rib if any of you finds the main chamber a bit too crowded.”',
  'monk:mirror':'“Now that’s what I should have done. Demanded my own chair and a little table for the evenings and an equal share of any presents on my birthday.”',
  'loop:reunion':'“I should have thought once you got between the trains you’d be there forever. Did you get to see if there were many more in there with her?”'
 }
})
const bitter=new Set(['silk:buyout','host:pupils','sail:spoil','lists:alone','disgrace:accuse'])
export function past(c){
 const k=c.f.active,p=friend(c.f)
 return Object.keys(eyes[k]).filter(key=>key[0]!=='!'&&!p.memory[key]&&c.done(key))
}
export function remember(c,key,later=false){
 const k=c.f.active,p=friend(c.f)
 const txt=eyes[k][key],bad=bitter.has(key)
 p.memory[key]=c.hour
 p.insight=(p.insight||0)+1
 affection(p,bad?-1:1)
 if(bad){
   if(p.disagree)(p.moreObjections??=[]).push(key)
   else p.disagree=key
 }
 const prefix=later?'After you tell the story, '+cast[k].name+' sits a little while before answering.\n\n':cast[k].name+' · '
 c.log(prefix+txt+(bad?' You can talk it over later.':''))
}
export function witness(c,a,before){
 const f=c.f,p=friend(f),lines=eyes[f.active],id='!'+a.id
 if(lines[id]&&!p.memory[id]){remember(c,id);return}
 if(!a.id.includes(':')&&a.id!=='home'&&a.id!=='window'&&a.id!=='post')return
 const module=a.id.split(':')[0]
 if(!['home','post','window'].includes(a.id)&&!Object.keys(lines).some(s=>s.startsWith(module+':')))return
 for(const key of Object.keys(lines)){
   if(!p.memory[key]&&c.done(key)&&!before.marks[key]){remember(c,key);return}
 }
}
