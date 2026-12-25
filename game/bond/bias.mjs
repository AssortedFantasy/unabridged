// First impressions persist when someone changes jobs. The present job and old
// loyalties may pull in opposite directions when you meet their people.
import {friend,cast,affection} from './company.mjs'
import {termsAt,owed,giveTime} from './promise.mjs'
export function hiring(c,k){
 const p=friend(c.f,k),job=c.job,past=c.past
 p.hiredAs=job||past||'guest'
 p.employer=job==='barter'||c.count('coin')>=40
 p.hadNothing=c.count('coin')<3
 if(k==='hester'){
   if(p.employer)return '“Show me the inside of your hands,” says the woman in the good coat. She looks at one, carefully, then both together. “I thought so. All your money’s got somebody else’s fingerprints on it.”\n\nIt turns out Hester Treen, potter of no fixed address, is having a little trouble about a legacy in the Ninth Borough. “I shall be much easier about the whole thing if you do the talking.” You point out that you’ve hardly got in a word. “Can’t say I’ve ever had trouble getting money to talk when I want it to.”'
   if(past==='mill'||['join','waste','clock'].includes(job)){
     p.shop=true
     return 'She’s made out your trade from the shape of the white marks under your nails. You make out hers from the sound of the bowl she taps each time someone passes the table. You talk about the price of fuel and the health of your respective employers. “There’s a little dried turd of a man up in the Ninth Borough I should like to see about a firing,” she says. “Do you want to come? I’ve got my daughter up there. You’ll never eat better in your life than you will off my Cely.”\n\nShe puts her hand through your arm to go out. She has to grip quite hard to get her legs under her.'
   }
   if(past==='field'||p.hadNothing){
     c.give('bread')
     return '“I know that look. One’d think Beck’s was the only oven left in the world.” The woman with the blue pot takes a parcel out of her lap. Enough for a man or two women and a child. When you get up she gets up too. “If it comes to it I don’t know that I can walk all the way to the Ninth Borough on my own. What if I haven’t got enough left in me to get up those stairs? You’ll never meet a woman of my size get more fucking stairs to go up.”'
   }
 }
 if(k==='nico'){
   if(c.done('host:victory')||past==='siege'||['ward','edge','wolf'].includes(job)){
     p.hadOrders=true
     return '“Sir.” He has to make an effort to get back on his feet. A long white line runs from his chin to his ear, a little off centre where the chin has got since the work was done. “I was up at the keep. Building bridges for you bastards to fall off.”\n\nIt’s the old problem. Does he know you? Does he know somebody you know? You wait for him to put his hand out. He takes the little half step that says he’s with you now and will be with you as far as the next billet, and then he asks you to walk on the right. He can’t hear you through the thin white ear.'
   }
   if(job==='join'||job==='ford'||past==='mill'){
     p.trade=true
     return 'He’s on his feet in a moment, asking where the gang’s been moved to and how things are with the new roadway. You have to explain twice. You aren’t here to ask him to come back and work on the bridges. It’s the first time you’ve been through this part of the pass in his company.\n\n“I can hear you,” he says after the second time. “This bloody thing works. It’s the other one that’s gone.” He offers you a walk to the keep to see something of his that’s still standing.'
   }
 }
 if(k==='lua'){
   if(job==='salt'||job==='ford'||c.done('road:courier')){
     p.partner=true
     return 'The lad at the bottom of the ramp is selling the seats on the boat two and three times over and you’re quite interested in how he’s doing it. Half a word to one customer in their own language. The next half of the word finishes the bargain with the people above. You go along and try it yourself.\n\nThe lad’s a person of about thirty with three rings and a long, bitter mouth. “My name’s Lua,” they say quietly as the last boat pulls out. “You try that in Lorn I’ll have your arse in the water before the words are out of it. Come along if you’re interested.”'
   }
   if(past==='cell'||job==='oath'){
     p.knows=true
     return '“I remember you. You stood in a doorway in Pearl Street and asked me my name and when I told you you laughed and said you wanted the long one. I want you to think about how many men could have given you money for the long one.”\n\nIt’s entirely possible. Lua is thirty-two, has been married for at least half their life in four different countries and is wanted by two of the most powerful families in Lorn. You’d have been expected to ask. With what seems to you extraordinary generosity they offer you a job.'
   }
 }
 if(k==='sen'){
   if(job==='hand'||c.done('school:graduate')){
     p.employee=1
     return '“Next.” You look round for a patient who hasn’t come. “I said next. Whoever made up the list put you next after the idiot in the green coat with the nice reference from his father.”\n\nThe old doctor takes your chin between two fingers and turns your head round till you’re looking at yourself in a steel plate. “Say who you are.” You do. “Well, '+c.name+', that’s a better start than he made. I shall require you to fetch a case of something of mine from the wood.”'
   }
   if(past==='chart'||job==='oracle'||job==='glass'){
     p.equal=true
     return 'Sen has seen your sort before. “You’ll draw the head of a river a hundred times before you ask a person living in the neighbourhood why he pisses blood at one end of it and good clear water at the other.” It’s going to be a very long afternoon. There are leaflets to look at, and photographs of the unfortunate individual passing water in both locations. By the end of it she’s got you to agree to come to the woods to see something more interesting still.'
   }
 }
 return cast[k].enter
}
export function storm(c,p){
 const mother=p.employer?'Hester cuts you off with an arm across your chest when you try to go up. “Are you coming with me or are you offering to buy it?”':'Hester comes out of the yard with two big sticks and holds one out. “All we want is to put the fear of God up him.”'
 p.angle=c.job==='glass'||p.shop||c.past==='mill'?'heat':c.job==='edge'||c.done('silk:strike')?'lock':p.employer?'bought':p.shout?'mouth':'wine'
 return mother+'\n\n'+({
   heat:'To a person who has been close to a furnace there’s a very obvious thing missing from this one. The least trace of draught at the door. In another hour the roof will smoke like a pipe and then they’ll have to leave the yard. You find out where the old man’s daughter sleeps and send word up by a boy. She comes down faster than any woman alive and has the last two men out through the grating by the time her father gets his beard alight.',
   lock:'You know where to stand so nobody gets by you without having to make a decision about your health. The crew come out and lock the gate and go off to eat. The owner is left on the wrong side with the keys to his house and a very great need to go to the lavatory.',
   bought:'The owner lets you have his chair. Offers to split it with you straight down the middle. Says the fat one can have her money, the daughter’s a different proposition and you’ll understand he was hoping to get more for the use of the girl. He’s saying this to you quite in confidence. You will have to decide how much of it to tell her.',
   mouth:'The foreman has told everyone in the town about the two shillings. A whole queue outside the gate, men and women who have kept their mouths shut for years. They have a day off without permission and tell each other the worst things they’ve ever seen here until the boss comes personally to ask for the terms.',
   wine:'You find the man in the little room on the other side of the furnace. At this time of day he is extremely drunk. “Seeing double,” he says when the two of you come in. Hester turns the key, takes the piss pot off him and stays there till she has her terms. She says afterwards it was the smell of his shaving soap that nearly did for her.'
 })[p.angle]+'\n\nHe gives her the machine or its price in cash, whichever she wants, and a promise of a job if she’ll keep everybody off him for the rest of the year. Cely writes you a note. “Meet me at the Towers. Alone.”'
}
export function kilns(c,p,id){
 const owns=p.rate&&p.mould&&p.mail
 if(id==='dividend'){
   if(p.angle==='bought'){
     c.give('coin',4)
     return 'The man sends you an extra four pennies in a private envelope. The messenger drops it at Hester’s feet. “For the use of the girl,” she reads out. She has to sit down. She knows what that phrase costs a potter, a week of a pair of hands at the wheel. She takes it another way entirely.\n\n“Who was talking about my girl that way? Which one of you?” She keeps the paper. You get the money.'
   }
   if(!owns){
     c.give('bread',2)
     return 'Christmas week is everything they ever dreamed of. Food to waste. You eat an entire bird in one sitting and throw the bones at the boss’s window one at a time.\n\nBy the third week a queue forms along the wall. To get the furnace hot takes a day’s fuel. Hester looks at you over the heads of the men as the one who’s been out longest starts pleading for them to light it again.'
   }
   return 'Two months of sleep in their own beds. At the first midnight you are standing in a roomful of naked strangers shaking hands with a man who used to come out of work so black that you couldn’t see his mouth. There’s a proper bath now, with a great sheet of grey glass in the roof. When the steam clears the whole company can see the missing star.'
 }
 if(id==='lease')return (p.angle==='heat'?'Cely burns a crease in the palm of her right hand getting the last great valve over. Hester turns it to the light and nods once. The women have a line on each hand now just the same length.':'You’re as surprised as any of them that the proprietor honours his word. That night the last one out is a girl who has to run a little at the end to get clear before the gate closes.')+'\n\nIt takes three days for the kiln to cool. A jagged crack appears in the foot. The old man must have known. Hester strips off and puts her hair up with a pen. “I’ll tell you how many bricks. See what you can do to get them.”'
 if(p.angle==='bought')return '“Is it true about the offer?” asks Cely. Hester never hears the answer. She’s just come back with the tea. There’s a little too much noise with the tray.\n\nFor the rest of the year the two of them have an arrangement by which Hester comes in when her daughter goes out and the day’s figures change hands through a slot in the wall.'
 return 'Cely owns the nights. She gets down inside the cold hopper with a mop and comes out with a streak of black right down her crack. Her mother gets the yard washed, the stove mended, three months’ wages out of a man they all thought dead and a little chair to sit on at the top of the stairs.\n\n“Can you tell her,” Cely asks you one very long afternoon, “that I know how to make a bloody pot?”'
}
export function kitchen(c,p){
 if(p.hadOrders||c.done('host:peace')){
  p.recognised=true
  return '“You.” A very small woman in the mess apron gets hold of your collar. The last time you saw her she was sending out little rolls of wire in the pocket of her own big coat, under the noses of the pickets. “Did you come to see me?”\n\n“Nobody came to see you, Ida,” Nico says. “We’re here to see the back of your cupboard.” She lets you go the moment he speaks, turns round and drives the heel of her hand into his nose. There are a lot of men eating. They all go on eating.'
 }
 return 'There are other conversations going on, an argument at the stove over a mutton chop, a suggestion from the end of the table that a man of rank had better get his thumb out of a particular part of himself and put the tea on. A woman in a mess apron pushes past. When she sees the man you’ve brought she stops dead. “Oh no you don’t. You aren’t to have any of it off me. It’s all I’ve got left of him.”'
}
export function confession(c,p){
 let recipient=p.stranger?'In the passage is a man with a long parcel. He’s come from Kettle Country with his spyglass done up in a shawl. He’s made the trip on the strength of an invitation neither of you remembers giving.':'You find Ida putting her fingers through the chain on the inside of the cupboard door. Behind it there’s a man’s coat just visible, hung up over the shoulders of a wooden box like somebody in a hurry to be away.'
 if(p.recognised)recipient='You stand with Ida at the sink while Nico sits on a stool with a wet cloth tied round his nose. She asks you very pleasantly how often you’ve been paid in full since the fighting ended. “I had to buy back my brother’s body in six separate pieces. Only five of them belonged to him.”'
 const line=p.proof?'“I had two minutes,” he says. “I ordered it down before they were across. I looked at the face of the first one in the water because he was very like a man I knew and it turned out he was.”':'“We might have had time. I never could measure it.” One of his legs won’t be still. “I’ve had a lot of it since.”'
 const after=p.law?'In the coat there’s the thing he sent you for. A narrow strip of money sewn together along one edge. In the pocket a letter addressed to a person who’ll never read it. Nico takes the first and leaves the second, without opening it, on the step.':'You hear the spoon hit the side of the kettle in the kitchen over and over. A stupid ordinary little sound. Nico looks at your mouth when you tell him to get going and then you realise he can’t hear you at all. He’s alone with the whole of it.'
 return recipient+'\n\n'+line+'\n\n'+after
}
export function walk(c,p){
 if(p.statement)return 'Ida has been out before anyone else this morning. The names run from one end of the handrail to the other. On the last post a space. “That’s for the ones nobody here knew,” she says. You find Nico there, counting the empty inches with his thumb.\n\nHis sister comes over with the sow, at a little run, one either side of the line of studs. “She likes the sound,” says Nico. He’s looking straight at you when he says it.'
 const text=p.deaf?'He puts you in front where he can see what you do with your hands. It’s half a year before he ever again lets you walk on his good side.':p.recognised?'Ida goes first. At about the place the other bridge gave she turns and puts the clot of cotton back under Nico’s nose. Then she sees how unsteady he is and gets just close enough to catch him if he goes.':p.trade?'He has you check the joint on the downstream side a second time. A third. You know as well as he does it will hold. You take him down underneath where the work is clean and ask him to look you in the eye and tell you who did it. It’s you. He’s trusted his life to a piece of your work for the first time in his life.':'He walks a very long way ahead of you. Where the old one gave he turns and comes back. The first of his fingers to take hold of yours is going white before you can tell him he doesn’t have to do it alone.'
 return text+'\n\nThere’s a sow waiting on the other side that has needed a shit for some time. Right in the middle, in full view of the people who’ve come along to help, she stands and delivers. His sister puts up a hand to stop any attempt to move her.\n\n“Now,” she shouts to you, “if you’ll remember what I actually asked for.”'
}
const asks={
 hester:[
   '“What would it cost you to sit over there with a book and let me have my tea without making me tell you anything about my daughter?” She sees your face. “No, I meant for an hour. I mean, I’m not used to having a person sit still when I say something.”',
   '“Walking’s a different matter for you. You’ve the money for a room with a basin and a piece of soap in it. I look at you of a morning and wish I’d brought a girl to tidy me up for you.”',
   '“You put that look away. That’s my bowl. I threw it and I fired it and I’m going to be the one to take it to the man and sell it. Tell me how many of these you’re properly dressed to eat out of and what you’ll want for your cut.”',
   'She tells you about a pair of red boots she bought when she was young enough to go running in them. She wore them once to a dance and then she cut them into pieces to make soles for the little ones. The heels are at home still. “They were such stupid things. I thought if I threw them out I’d forget how well I could do stupid.”'
 ],
 nico:[
   '“Were you intending to do that every time? When someone asks me a thing and I don’t answer the first minute?” He’s gripping one of his sticks so hard you can see the split travelling up under his thumb. “I can stand here a long time before losing interest in exactly what somebody thinks they can get me to do.”',
   '“I expect it’s on the account somewhere.” He hasn’t taken his hand off the top of the mug since you sat down. “I don’t have a great deal to put against it if you’re keeping one. I’d have to owe you.”',
   '“We’ve eaten everything in the pack that I’d give a name to. There’s a man by this road would let me work a shift for the price of a bit of bread and a knock-up in a clean room with a woman who doesn’t ask me what I used to do for a living.”',
   'He puts his feet up on the next chair and rests his good ear on your shoulder. For a moment you realise exactly how quiet it must be in there. He has trusted you to tell him when it’s time to lift his head and be alive in the world again.'
 ],
 lua:[
   '“When I first met you I thought, lovely. A person who doesn’t ask for any of the long words translated. Now it appears to me that you’ve been writing down the short ones.”',
   'They go into the person on the far bank, the one with the summer house. “You and I,” they say, “will go a very long way together.” Then in the voice on the near bank, “If you knew what I was saying to you the whole way on the boat when you first arrived, you’d have me in the stocks.”',
   '“You’re a bit cheap to be going around on your own.” They watch you very carefully over the rim of the cup. “I was wondering if we might try a day of pretending I owned you. I wouldn’t say that to everybody. There’s a person I know on the strength of it that’s got himself a good big place out beyond Lorn.”',
   '“I’ll tell you what my first name was. Don’t make a face like that. I know what people say. You won’t be able to get anything for it.” They whisper a long and thoroughly beautiful name into the little space behind your ear. You’ll never be able to tell anybody how good it was to hear.'
 ],
 sen:[
   '“It used to seem to me, before we met, that I could be worth a good deal to a person like you.” One glance at the place on the table where you’ve laid your hand. “Now when you hold something out to me I think, there goes another morning with my ring finger numb.”',
   '“You have my congratulations.” For what? “It takes some achievement to get to your time of life and believe that money can put a grown woman to bed and wheel her out again in the morning neatly done up with a little bow round her neck.”',
   '“I’m not lending you anything more than this.” She takes out her false teeth. Four gold pivots underneath, laid bare on a white cloth. “My boy always said before I had them done I could eat to break the bank. This way I seem to be rather better at putting something by.”',
   'The first letter the doctor ever had was written on the bottom of a little paper house. She read it so often it came away from the walls. “I think if I could have made it to the front of that room to tell her I knew it was her handwriting I should never have had to be a doctor.”'
 ]
}
const fallbacks={
 sella:'“It’s funny how easily you can get yourself a friend to do a job a perfectly respectable person would have to be paid to do.” She laughs, shrill and close to your ear. “I mean me. I do it all the time.”',
 moth:'“I can remember precisely which day we first went out together that you didn’t ask me to cook. I’d like to know whether it was the soup.”',
 joa:'“In the interests of honesty, which I think we’re agreed do come up occasionally in our line of work, just what is it you’d have to pay somebody else to put up with this?”',
 linn:'She takes a fold of your coat between her finger and thumb. “What rank did you have in mind for me at the end of this job?” There’s quite a nasty edge on her voice.',
 lace:'“I keep thinking I’ll get up in the morning and tell you precisely how you can feed yourself in my absence. I’ve quite a good idea where you can put that knife.”',
 viol:'“I was going over my books this morning, darling. I make it out that you owe me considerably more than the last person I had thrown into a lazaretto.”',
 tuesday:'“You have only to draw the outline of a person on a clean piece of paper. See? And the other person, the one you want to have along with you all the time, is everything round the edges.”'
}
export function doubt(c,add){
 const f=c.f,k=f.active,p=friend(f),n=cast[k].name,group='The things you owe'
 giveTime(c,add)
 // Clearing your name with a workmate and correcting the story you told
 // about his hearing are separate promises, in either order.
 const lie=k==='nico'&&p.deaf&&!p.hearing
 if(lie)add('statement','Withdraw your story in front of Ida',{group,hours:3,disabled:c.at==='ruin'?'':'Return to Saint Orra’s Keep with Nico.',hint:'Speak for yourself. Nico decides what else gets said. Gain 2 trust.'+(p.law?' Give Ida the cupboard key.':'')},()=>{
    p.statement=p.hearing=true;p.broke=p.answer==='no'&&!p.sorry
    affection(p,2)
    c.log('“I told you he hadn’t heard. I made it up.”\n\nIda folds her arms and waits for the rest of it. You have to sit on both hands to keep them still.\n\n'+(p.proof?'Nico takes the stick of charcoal she uses to keep the count of dinners. He writes two minutes on the wall in figures big enough for the men at the far end of the table to read.':'“I was the one gave the word,” Nico says. “I can give you the names of the men who were there. Some of them.”')+'\n\n'+(p.law?'You give her the cupboard key. She turns it twice. “You can have the cost of the wood,” she says when she comes back. “I’ll pay the timber yard myself.”':'Ida brings a book with a strip of red wool down the middle. She and Nico go through the names. You take over the dinners.'))
    c.mark('statement','Withdrew a lie about Nico before the mess')
 })
 if(p.broke){
   if(lie){
     add('undo','Apologise to Nico in private',{group,hours:c.rank('heart')>=4?1:4,input:{label:'What do you owe Nico?',limit:90},hint:'Make peace with Nico alone. Leave your account with Ida uncorrected.'},answer=>{
       p.hearing=answer||'I had no right to answer for you'
       p.broke=p.answer==='no'&&!p.sorry
       c.log('“You went and told her I couldn’t hear.” It’s as if you’d had your conversation with Ida only a second ago.\n\n“'+p.hearing+'.”\n\nNico watches the movement of your lips very carefully. “I had it from you the first time. You could have saved your breath.” He’s made you a new pair of heel plates. One for getting about on the damp stones and the other one with his initials inside where you’ll have them stamped on your foot all summer.')
     })
     return
   }
   add('undo','Apologise for refusing new terms',{group,hours:c.rank('heart')>=4?1:4,input:{label:'What do you owe '+n+'?',limit:90},hint:'Settle the argument over work. The breach stays in the book.'},answer=>{
     p.broke=false
     p.sorry=answer||'An apology'
     c.log('“If you wanted something that would always do what it was told you could have got a bad horse. About the same price.”\n\n“'+p.sorry+'.”\n\nYou wait a long time to see if they’ll take it. There’s no answer except that after a while the bit of the morning that belongs to both of you begins again.')
   })
   return
 }
 if(p.question&&!p.answer){
   const work=p.question!==4
   if(work)add('cut','Give them the next day’s money',{group,cost:{coin:5},hint:'They take the job on their own terms. Learn what work they’re good at.'},()=>{
      p.answer='paid';p.worker=1
      c.log(n+' takes the five without counting. The bit you never get used to is how fast the arm comes back out again for a handshake. “Now then. Is there anything else you’ve been wanting that you thought I’d do for the pleasure of it?”')
   })
   add('guilty',work?'Promise a turn at their work':'Tell them one thing you’ve never told anybody',{group,hours:2,input:{label:work?'Your promise to '+n:'A confidence',limit:90},hint:'Gain two memories.'+(work?' Before their next job, give time in return. '+termsAt(c)+'.':'')},word=>{
      p.answer='promise'
      p.promised=word||(work?'My turn next':'I didn’t want to come back')
      p.insight=(p.insight||0)+2
      c.log('“'+p.promised+'.” You didn’t think it would come out quite so easily.\n\n'+(({hester:'“Well thank you,” she says, in the tone of one who’s just been told the absolute last thing she wanted to hear. Then she turns her head and you see her trying desperately hard not to smile.',lua:'“Out of interest, have you ever said that to a man or woman in a position to put you in jail?” They move along so you can sit down. “No, neither have I.”',sen:'“Do you know, that hadn’t occurred to me. I’ve had a great many young people on the stool in the consulting room with a perfectly different story to tell me. I wonder how many of them meant what you just said.”',nico:'He blows between two fingers to get a noise like a very small bird calling across the water to another one. “You could learn how to do that,” he says, “if you wanted something to answer you back.”'})[k]||'The answer is an outstretched hand. A small, almost painful twist of the fingers round yours, then the hand disappears back into a pocket.'))
      if(work){p.returnDue='owed';c.log(owed(c))}
      c.xp('heart',2)
   })
   if(work)add('refuse','Tell them the deal stands as it is',{group,hours:0,hint:'Keep the money. Lose their advanced talents until you make it right.'},()=>{
     p.answer='no';p.broke=true
     c.log('“Right.” The word comes out as a small, very flat stone between your feet. Neither of you could get a good stride over it if you had the rest of the day.')
   })
   return
 }
 if(p.stops.length<2||p.answer)return
 add('owe','Ask what you mean to '+n,{group,hint:'They have a question for you too.'},()=>{
   const i=p.employer||c.count('coin')>=50?1:p.hadNothing||c.count('coin')<3?2:p.trust>=6?3:0
   p.question=asks[k]?i+1:1
   p.words=asks[k]?.[i]||fallbacks[k]
   c.log(p.words)
 })
}
