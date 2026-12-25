// What the family believe about the guest is fixed when they hand over the flag.
// The three suitors form their own opinions, and take a second look after the first fight.
export const people={S:'Sella',M:'Moth',J:'Joa'}
function classOf(c){
  if(c.done('key:ride'))return 'army'
  if(c.fame>=24||c.done('lists:champion')||c.done('stage:house'))return 'public'
  if(c.count('coin')>=55||c.job==='barter')return 'rich'
  if(c.count('coin')<4||c.job==='waste')return 'poor'
  if(c.past==='court'||c.job==='oath')return 'singer'
  if(c.past==='cell'||['palm','salt'].includes(c.job))return 'suspect'
  if(c.past==='field'||c.job==='field')return 'hungry'
  if(c.past==='siege'||c.job==='edge')return 'fighter'
  if(c.past==='mill'||c.job==='join')return 'trade'
  if(c.past==='chart'||c.job==='folio')return 'scholar'
  return 'stranger'
}
const fee={rich:0,poor:6,suspect:1,singer:7,public:9,army:0}
const first={
 army:'“How many in your party?” asks the boy with the chairs. You explain about the two armies. He takes a moment to get his head round it. “If I bring you a jug, can you have them all go at the same time?”\n\nVery much later, when you’re sitting at the high table and being called a certain kind of person to your face, it will occur to you that this is the only courtesy you’ve been shown since you got here.',
 public:'The little white flag is considerably heavier than you’d have thought. There are sixteen men hanging on to the other end, each of them hoping to be seen in your company. When you get across the floor the man with the jam on his cuffs has your purse out and is picking the cinnamon out of the seams.\n\n“Damn. It’s you. I thought they’d hired a good likeness.”',
 rich:'“TAKE THE FLAGS IN. WE’VE GOT ONE.” The two lines close up behind you. Two sheets of paper arrive in a silver dish, one for each house, each twice as long as it needs to be to tell you they’re broke. The man with jam on his cuffs takes the sheets away and eats the little sugar cherub off the top. “For God’s sake don’t let either of them kiss you.”',
 poor:'The first act of hospitality is to take you round to the end of the table that’s still got food on it, sit you down facing the wall and put a hat on your head. “The chef looks to see how many hats,” the man with the flag explains. “If you’re in a hat you’re paid for. I spent sixpence of my own on that, I shall expect it back.”',
 singer:'A throat clears. A whole roomful of people sit up with that dreadful expression of mixed pleasure and alarm the instant before a person known to sing opens their mouth. “PLEASE GOD NO,” says the man relinquishing the flag. “We had the last fellow on three times and all he knew was I Will Come Again. Every bloody verse. Look at them all.”',
 suspect:'Something to do with the way you go through a door. Even before your hand touches the flag four different people have given you little parcels to take out past the bailiff. The man with jam on his cuffs makes you give them back. “I am so sorry. People from the other side have a very coarse idea of how these things are done.” He takes your hand. There’s a fifth one in it.',
 hungry:'Under each covered dish a little square of soldered lead. Put it there so that the waiters in the street will stagger under the weight. You were in a village once where the chaff on top of an empty grain cart was shaken out all over the road so people could see how much there was to spare. You exchange a look with the man carrying the flag. He knows you’ve seen it.',
 fighter:'“If you keep the white bit towards the enemy and the stick part towards my aunt I believe we may get to the end of the carpet.” You do. He’s a very big man to get bodily behind you and you feel every inch of the effort he makes.',
 trade:'“Will you have a look at that while you’re here?” Under the carpet there’s a beam that’s gone to black sponge at both ends. You could take a bar to it and have half the house down. “Be quick deciding,” says the man with the flag. “I can feel it breeding.”',
 scholar:'The fat man has marked out the floor in chalk. The passage down the middle is sufficiently wide for two people of equal birth to pass without either of them having to go first. Something wrong with the calculation. You both get home covered in chalk.',
 stranger:'“Oh, thank Christ, a person nobody’s slept with.” He thinks a moment. “Anybody want to correct me before I introduce us?”'
}
export function job(c,add){
  const f=c.f
  if(c.at!=='pairHall'||!f.door||f.work)return
  const role=classOf(c),pay=fee[role]??3
  add('work','Carry the flag for the man',{hint:(pay?pay+' coin. ':'They expect you to pay your own way. ')+'Seat six for supper. No deadline.'},()=>{
    f.work=1;f.guest=role
    if(pay)c.give('coin',pay)
    if(role==='poor')c.give('bread',2)
    if(role==='suspect')c.give('ink')
    c.log(first[role]+'\n\n“Moth Plover,” he says. “Painted portraits till I realised how many people actually look like that. I’m in charge of the garden now.”\n\nHis aunt Petal is bringing an action against Fat Bell for maliciously promising to pay the milkman on Plover credit. The Bells have retaliated with an undertaking to keep the peace, which has brought in a large bear.\n\n“Going under on Friday. Could you seat six before we go bust? My aunt, Fat, Sella Bell and me, you and the bailiff. We’ll hold off Friday till you get back.”')
  })
}

function interest(c,k){
  const f=c.f
  if(c.state.flags.mirror?.vows?.hand)return 'married'
  if(k==='S'){
    if(f.kissJ||f.kissM&&f.kissS)return 'crowd'
    if(c.past==='court'||c.done('stage:company'))return 'rivals'
    if(c.job==='hand'||c.job==='house')return 'rest'
    if(c.count('coin')>=70||c.fame>=25)return 'money'
  }
  if(k==='J'){
    if(c.job==='palm'||c.job==='salt'||c.done('heist:quiet'))return 'wanted'
    if(c.job==='ford'||c.done('sail:charted'))return 'water'
    if(c.past==='cell'||c.done('bar:admitted'))return 'disgrace'
    if(c.count('coin')<=6||f.guest==='poor')return 'kept'
  }
  if(k==='M'){
    if(c.past==='field'||c.done('plot:fair'))return 'farm'
    if(c.past==='siege'||c.done('host:victory'))return 'war'
    if(c.job==='join'||c.job==='waste'||c.job==='field')return 'hands'
    if(c.fame>=18||c.count('coin')>=45)return 'show'
  }
  return 'open'
}
const trouble={
 married:'“What name does the other person use for you? The one in the wood. Because I’d sooner you told me straight out than I should find out by trying it on you one day.”',
 crowd:'“Was it nice?” Sella asks. “No. Sorry. Absolutely last thing I want to know. Was it much nicer?” She has your collar in one hand, getting a little crease out with the other. “Before you ask, yes. I am a jealous, limited, provincial little bitch. Can’t think why I’ve gone into the profession.”',
 rivals:'“You can tell me this. Have you ever spent a night with anyone you thought was better than you? On the boards I mean.” She doesn’t wait for an answer. “I did once and by the time I’d got my boots off I’d convinced myself it was because she had all the good lines.”',
 rest:'“You do realise there isn’t a sick room at the end of this passage? I haven’t come out of the theatre with a wasting disease. I like you. You can say you like me without having to feel my bloody forehead.”',
 money:'“You should know I’ve had that number in mind since we met. I know exactly how much I could do for the price of a night in your company. The minute you asked me I thought, there, that’s the bloody roof taken care of. And then I was pleased.” She looks murderously at the ceiling. “And now I’ve told you.”',
 wanted:'Joa sits with a finger under your chin, turning your face first one way, then the other. “I was quite sure. I’d have said it was you under oath. It’s the chin that’s different. I’m afraid to say you’ve put on a little since I got the description.”',
 water:'“There’s a life I’m very good at imagining in which I’m a person much more like you,” says Joa. “I haven’t been out of my depth for nearly eighteen years. If you tell me it comes back to one I shall go down to the pond and hold you under.”',
 disgrace:'“We’re liable to have been in a room together before, you and I. There’s a corner of the clerk’s table, down at the foot, where somebody has to sit and keep count of the strokes.” A long look. The little black square at the back of the room. Somebody had cried in there. You thought they’d been laughing.',
 kept:'“D’you mind very much if I pay?” They ask it several times in the course of the evening. At the end of the evening they ask you if you’d have stayed if they hadn’t. You can feel the whole arrangement beginning to sour between one word and the next.',
 farm:'“You know what it is I liked about you? There’s a place up at the end of the plot where the beans go absolutely mad. You asked me what it was under there. People tell me what a lovely bit of land I’ve got. You knew somebody had to have put something in it.”',
 war:'“I have a very definite picture of the two of us at night,” says Moth. “I’m in bed. You’re out somewhere. Eventually a man appears about halfway across the yard carrying your boots. He’s got one finger down each heel. It makes me terribly angry that he should have his finger in there.”',
 hands:'He opens your right hand very gently, finger by finger. “All the proper marks,” he says with satisfaction. “That means there’s a chance.”',
 show:'“Would you mind awfully not mentioning this to anybody? Least of all Petal.” Behind him on the wall are half a dozen portraits of yourself looking ravishing in the most astonishing variety of situations. Every one of them signed. Every one of them sold.'
}
export function begin(c,k,p,romance){
  const f=c.f
  f.interest=interest(c,k)
  f.firstMoney=c.count('coin')
  const why=trouble[f.interest]
  if(why&&romance){
    c.log(why+'\n\n'+({S:'“I want you to stay after I’ve said it,” she says. “That’s more or less the size of it.” You stay. In the early hours, when she gets up to stoke the fire, she comes back with a peppermint in her hand. You share it mouth to mouth.',J:'“Will you have me?” Joa says, wiping the middle of the desk bare with a single enormous sweep of an arm. “Furniture, luggage, bad habits, the lot?” It’s some time before anyone gets round to picking up the pieces.',M:'“If you’ll take me I’ll come.” He tugs you down beside him on the bench. It’s very warm where you touch and it takes an awfully long time for the sun to go in.'})[k])
  }else if(why&&f.interest!=='married'&&f.interest!=='crowd'&&f.interest!=='money'&&f.interest!=='rivals'&&!romance)c.log(why+'\n\n'+p.friend)
  else c.log(romance?p.memory(f)+'\n\n'+p.love:p.friend)
}

const threshold={
 S:'She’s found a button out of a costume she wore in a comedy which ran eleven nights. “I was in love with the woman who did the lights,” she says, “and there was a very bad moment on the second night when I thought I’d married her. Do you ever get that, when you wake up, you’ve been dreaming and the worst bit carries on?”',
 M:'The little book he’s always writing figures in is open on a drawing you haven’t seen. Yourself from behind. Shirt hanging out, hand crooked to open a door. The door is to a room with a row of beds in it. On each bed the dry red print of somebody’s open palm.',
 J:'From the bottom of Joa’s pack comes a little parcel tied with so many strings and with so much unnecessary force that it takes you half the afternoon to open. A clean pair of drawers in a size you don’t believe either of you could ever have worn.'
}
function names(c,f){
 const pet=f.pet||c.name
 return f.friend?'As a friend, '+pet:pet
}
export function privateTime(c,add){
 const f=c.f,k=f.partner
 if(!k||!f.away||f.split||!f.visits?.length)return
 const n=people[k],group='The two of you'
 if(!f.private){
   add('private','Take an evening alone with '+n,{group,hours:3,hint:'A private conversation. No plans for tomorrow.'},()=>{
     f.private='first'
     let txt=threshold[k]
     if(k==='J'&&f.interest==='wanted')txt+=' In the waistband, pinned flat to the linen, is a drawing of a remarkably similar face to your own.'
     if(k==='M'&&f.interest==='farm')txt+=' The door has the very same handle as the door to the seed room at home.'
     if(k==='S'&&f.interest==='crowd')txt+=' She can’t seem to stop rolling the button up and down the inside of her wrist.'
     c.log(txt)
   })
   return
 }
 const scene=(id,line,txt,next,opts={})=>add(id,line,{group,...opts},answer=>{
   f[id]=answer||true
   f.private=next
   if(typeof txt==='function')c.log(txt(answer))
   else c.log(txt)
 })
 if(f.private==='first'){
   scene('direct','Ask for the unflattering version',({
     S:'“You want the unflattering version? I had an abortion that summer and she came every morning before work to see I was all right. And I thought, if I tell her I love her now she’ll have to say it back.” She slips the button under her tongue. “So I told her. And then when I was better I went to the summer company and I didn’t even write.”',
     M:'“They were measuring me up for the short bed at the end there. I’d got very fat all at once. I couldn’t reach my feet. It hurt like the devil and I was frightened.” He turns the page. The same room. This time there’s a bed overturned and a great, blue, disorderly mass in the corner. “I hit a man. He was trying to get a look at me. I broke his mouth.”',
     J:'“They belonged to my wife. We were taking a holiday when she went off. There was a very long letter when I got back from the beach. I wrapped up all the little things of hers I could find and I posted them to her one a week. I knew she’d have to walk past my father’s place to collect them.” They hold the thing out between finger and thumb. “Thirty years to make up my mind about the last pair.”'
   })[k],'answer')
   scene('tease','Tell a worse one about yourself',()=>{
      const fib=c.job==='oath'?'the time two complete strangers got married because you’d been up carousing all night and signed just above the line instead of below it':c.past==='siege'?'waking up in a straw mattress with a live cannonball in your arms and the wrong end of the war going on outside':c.past==='mill'?'the three days you spent looking for the piece of the mill that was supposed to stop it going round':c.past==='cell'?'a magnificent attempt to get into prison on false pretences':c.past==='field'?'the onion that won you your first serious admirer and the way you lost them both':c.past==='chart'?'the entire peninsula you made up to have something to say to an attractive person on a boat':c.past==='court'?'the wedding where, for want of an acceptable rhyme for Venus, you lost your situation':'the terrible occasion on which you had to carry the bishop of Lorn upstairs on your back'
      return 'You tell the story of '+fib+'.\n\n'+({S:'“Go on. Go on. I know how to get a whole evening out of that. I could actually earn my keep for once.” She has a good grip on your sleeve. You can feel her thumbnail through it.',M:'He protests that this is all quite beyond belief. Very soon you have to stop speaking so he can take a breath. He turns the book face down but he keeps a thumb in the place.',J:'“You have the reputation of a perfectly decent person. Who spreads those stories? Do you pay somebody?” You wake up twice late in the night to the sound of Joa breaking up with laughter.'})[k]
   },'answer',{hint:'Leave their own story unfinished.'})
   scene('quiet','Let the evening go by without asking',f.friend?'You sit one at either end of the bed until one of you gives way at the middle and the other one gets the whole blanket. There’s an extremely vulgar word for a person who does that. You hear it for the first time tonight.':
     ({S:'You come to on the rug a good while later with her cheek against your ankle. She gets a tight grip on you the minute you stir. “If I could always wake up like that,” she says, and then, as if you’d interrupted, “No, I know.”',M:'He wants to kiss the place at the side of your nose where you’ve just had your finger. There’s a whole interval of incredulity and laughter. Then he does. You keep very still for the rest of it with the breath of his nose ticking in your ear.',J:'You hold the starchy garment up to yourself and Joa makes a sound like a large dog trying not to bark. After a few minutes you put it away again, very neatly. “Now,” Joa says, “I should like to get a good look at the real thing.”'})[k],'answer')
 }else if(f.private==='answer'){
   scene('secret','Give them a name for you in private',answer=>{
     f.pet=answer||c.name
     return '“'+f.pet+'.” '+({J:'Joa moves their lips over the difficult bit. “Tell me straight away if I ever get that out of my mouth in front of anybody else. I shall have to go to sea.”',M:'Moth takes a very long time over it. He’s put it in the margin of a drawing of the heel of your hand, in a place where to anybody but you it looks like cross-hatching.',S:'She says it in her dreadful imitation of a man making a late entrance to an opera. She says it again in her little private voice, the one that only comes out of her when she’s got her head on the pillow.'})[k]
   },'close',{input:{label:'Private name',initial:c.name,limit:36},hint:'They will remember this on the road.'})
   scene('spare','Keep using your own name',k==='J'?'Joa looks intensely relieved. “I’ve been in a situation with people using private names. They were all variations on the same fruit.”':'You say each other’s names very carefully, as if you’d just been introduced at a dance.','close')
 }else if(f.private==='close'){
   if(!f.friend)scene('stayIn','Ask to stay the night',()=>{
     const lover=({S:'“Yes. Lie there. Wait for me.” You think she’s going out to fetch something. She’s standing just the other side of the door with a hand on her mouth. When she comes back in you can hear every step she takes towards you. “I hadn’t an idea,” she says into your hair, “how I should ever be the one coming into the room.”',M:'“Will you mind terribly if I take the light out?” You won’t. “And will you mind if we do this with me sitting down?” No. A long, sweet, astonishing hour later he has the lamp lit again and you can see yourself very small and perfectly naked in the brown of his eye.',J:'“I want breakfast too.” They’re so serious you have to ask whether you should go and see to it now. “In the morning. I want you there in the morning.” There’s a deep line, almost black by this light, where their belt has sat for twenty years. You put your fingertips in it. “Yes,” they say. “Oh, yes.”'})[k]
     return '“'+names(c,f)+'.”\n\n'+lover
   },'done',{hours:8,hint:'Pass eight hours. An affectionate night.'})
   scene('pal','Go out for a walk instead','“'+names(c,f)+',” '+n+' says. “If we run into anyone, can we say it’s my birthday?” Half an hour later three complete strangers are trying to remember the words to a song. You stand in the middle of them with your backs touching. Whatever part of the world you’re in, you’ll remember that pressure between the shoulder blades and the ludicrous, tuneless noise.','done',{hours:2})
 }
}
const fault={
 crowd:['The text of the play calls for a fourth person with a white flag to go round behind the set and knock on every door. “This is that evening again, isn’t it?” you say. Sella has given you only two lines. The line you had in the trunk now goes to somebody else.','“The sick part of it is I wanted to know everything. I wanted you to tell me about the mouth, the hands, was the water cold, could you touch bottom? I came all the way down there. I watched. And then I wrote down what I saw.”'],
 rivals:['One of the parts is marked for a professional. Your name is next to the other one.','“You have a dreadful way of saying the last word in a line. I know exactly where to give you a kiss to stop you doing it. I’ve never had to kiss an actor before for the good of the show.”'],
 money:['Your name appears twice on the handbill, once in the play and once underneath “By the generosity of”.','“I thought, even if I never actually ask, when something goes wrong here’s a person who could buy up my whole life before breakfast. I’d have to be dead not to be interested in that. I could be drunk and tell you different.”'],
 rest:['The playwright has made you a charity worker and Sella a woman with a gloriously incurable complaint.','“They’re going to come to see you do the kind things. I want them to have to sit through the ten minutes afterwards. The ten minutes where I lie there pretending I still can’t do it myself.”'],
 wanted:['In the lining of the coat, with the money, you find two letters from employers of Joa’s. The top one offers a price for you.','“Why didn’t I collect it? I liked your face. And they’d have searched my things. Now how much of this do I get to keep for having surprised us both?”'],
 water:['“I say, give it here when you’ve finished counting it. I want you to buy me some lessons.” Joa’s gone white to the lips.','“You think I’ve been saving up for a boat. I’ve had the boat. I want somebody to go into the water with me every morning and hold my head up until I can do it myself.”'],
 disgrace:['There’s a tab on the last coin. A length of green cord and the letters P F in somebody’s familiar, mean little hand.','“Punishment Fund. It’s the pay I took for counting. I was a child at the beginning. I wasn’t at the end.” They take the cord out from under your nose and tuck it back in with the money.'],
 kept:['You’re going to ask for something else and they know it. There is such a thing as having a very good memory for faces. Joa knows exactly what you look like when you want a little money.','“Can we go back to that night? You were perfectly bloody enchanting till the minute I said I’d pay. And then you got even better.”'],
 farm:['There are seed potatoes in the other side of the pack. A little root has pushed its way up through a stitch in the seam and died.','“I thought I was buying a person who’d know when to go home. I thought I’d only have to mention what week it was.” The last word comes out at such a pitch that you feel the shock of it in your spine.'],
 war:['There’s a pair of your old boots in the bag. The heels are new.','“One night I did go out to see what was keeping you. I went bloody miles. I was practising how to say, put them down there, don’t get the carpet dirty. I’m quite well aware this is the sort of thing people pay a lot of money to be helped with.”'],
 show:['An enormous flat packet has arrived. Each of the pictures in it is a study of your back, disappearing round a bend or through a door. The work is of a rare, malicious brilliance.','“I earned good money on them. Enough to pay for that damn chair and two more. The dealers loved the idea of how little of you I see.”'],
 hands:['He’s taken to bringing the mending out while he waits. The toes of your socks are sewn to look like little flowers. These are hours of somebody’s life you’ve got on your feet.','“I remember thinking you weren’t the kind of person who’d expect me to do that. The skin on your hands was hard. I thought we’d be good to one another.”'],
 married:['“I went all the way up to the glass with a loaf to get a look at the other one. If I’d liked the look of them I was going to say, you have to tell me when it began.”','“I got as far as having the thing out of the paper. Then I ate it sitting up on the wall and I came all the way back feeling like a complete arse.”']
}
export function quarrel(c,p){
 const f=c.f,k=f.partner,n=people[k]
 const own=fault[f.interest],money=c.count('coin'),power=money-(f.firstMoney??money)
 f.termsOfFight=f.unpaid?'work':f.interest==='married'?'other':power>=30?'profit':power<=-20?'loss':f.private==='done'&&f.direct?'heard':'usual'
 const opening=own?own.join('\n\n')+'\n\n':''
 const name=f.pet?'“'+f.pet+', listen.” ':'' 
 if(f.interest==='married'){
   f.custom=['Tell the truth about both of you','Ask for separate, private lives','It takes the best part of an hour. They want to know about the first time and the last and what you wore to meet a person who’d never seen a cotton shirt before. “Oh God. You wore that?”','You agree on a second name for the person in the glass, a name that neither of you will ever use for the other. There’s a great deal in that arrangement you’ll have to take on trust.']
   return name+opening+'“I do have to know what I have the right to ask.”'
 }
 if(f.interest==='water'){
   f.custom=['Practise together every morning','Buy the lessons out of the lining','You begin in water up to the ankles. It’s six mornings before they’ll take their socks off. The first time they go right out of sight they come up spitting and calling you every name under the sun.','The woman takes the money and asks you to go well out of sight. From the other side of the hedge you hear them laughing. You discover a quite unanticipated capacity for jealousy.']
   return name+opening
 }
 const line=({work:n+' takes out a folded bit of paper. “I began to write down every time I did something for you without a thank you. At the end I was writing them down even if you said it.”',profit:'“You’re up '+power+' pennies since we started. What am I up?”',loss:'“I used to think you could afford to be careless. We’ve lost '+(-power)+' pennies since that night.”',heard:'“I told you the worst thing first because I thought if you knew you might still choose me. I’m tired of trying to work out whether that was wise.”'})[f.termsOfFight]
 return name+(line?line+'\n\n':'')+p.row+(opening?'\n\n'+opening.trim():'')
}
export function reconcile(c,p,id){
 const f=c.f,k=f.partner
 let line=f.custom?f.custom[id==='keep'?2:3]:p[id==='keep'?'yes':'no']
 const changed=f.termsOfFight
 if(changed==='profit'&&id==='keep'){
    f.splitIncome=true
    line+='\n\nYou put down a line of coins. “Can’t you even get them to lie straight?” There’s a little riot of fingers and a decision to split the next few days’ takings. You’ll have more to sell when both of you work.'
 }else if(changed==='loss'&&id==='change'){
    f.backup=true
    line+='\n\nAt the end of the conversation a little parcel is put aside. The last time either of you finds yourself completely broke you’ll have the price of a night in the inn.'
 }else if(changed==='heard'){
    f.spoken=1
    line+='\n\n“Just one thing,” you say, before the moment gets away from you again. “Tell me when I get it wrong the first time. I don’t want to wait for it to be the twentieth.”'
 }else if(f.interest==='water'&&id==='keep')f.swim=true
 else if(k==='S'&&f.interest==='money'&&id==='change'){
   line+='\n\nShe strikes your name off the bill. “Put it where I can see it afterwards. On a postcard, for instance. From right outside the door.”'
 }
 c.log(line)
}
const labour={
 S:{
  statement:'“I’ve done it again, haven’t I? I’ve made a man of business a free suit of clothes because he knows my first name.” Sella’s rubbing the inside of her wrist. A bright little lump moves beneath the skin. “It was the same in Lorn. You tell them you need another girl and they tell you that that’s what you used to be.”',
  call:'Take the needle off her for the afternoon',
  reply:'You stand with a mouth full of pins while she picks fault with every seam. A seam the length of your thumb takes you nearly an hour. “And that,” she says in a voice like a little silver flute, “is the pace I am now going to work at.”',
  job:'Take an understudy the dress money',
  good:'For a very long time you pretend not to notice what’s gone on at the bottom of the bill. An extra wage every week. Sella knows you know. So does the girl.',
  skill:'craft',pay:{cloth:1}
 },
 M:{
  statement:'“You don’t even notice when we’re out. That’s how bloody good I am at feeding you.” He drops the bag on the table. Out of it very slowly comes a single ant and follows the grain of the wood into the crack at the end.',
  call:'Do all the cooking on the next leg',
  reply:'On the third attempt he comes up behind you, puts a pinch of salt in the pot, takes the spoon out of your hand and throws it over the hedge. “Enough. We shall have it like this or die. You can see I’m beginning to have a preference.”',
  job:'Order one cold dinner for the pair of you',
  good:'You carry the parcels up on a board and he gets through the whole of his without having to cut up a thing for anybody. He licks the corners of the paper.',
  skill:'wild',pay:{fish:1,bread:1}
 },
 J:{
  statement:'Joa puts both hands flat on the table. “Have you ever, even once, tried to sell anything to somebody who knew who your father was and what he did? Try it. I’ll even come along to see you get the full treatment.”',
  call:'Take the front of the stall yourself',
  reply:'You get two pennies for the whole lot and that mainly because of the look on Joa’s face when the man asks if you’ll guarantee it. He raises the offer to three if they’ll stop smiling.',
  job:'Return the last fee to a disappointed buyer',
  good:'“I don’t know,” says the man, “I feel I ought at least to return the goods.” Joa puts an arm round his shoulders. “My dear fellow. Have a good long look at this magnificent article and ask yourself who in the name of God would ever buy it again.”',
  skill:'guile',pay:{coin:3}
 }
}
export function working(c,add){
 const f=c.f,k=f.partner,l=labour[k],group='Something for the trouble'
 if(!f.unpaid)return true
 add('shareWork',l.call,{group,hours:c.rank(l.skill)>=4?1:4,hint:'Make time for their work. Help can resume.'},()=>{
   f.care=(f.care||0)+1;f.unpaid=false;f.jobs=0
   c.xp(l.skill,2);c.log(l.reply)
 })
 add('sharePay',l.job,{group,cost:l.pay,hint:'Pay for help with the job. Earn longer spells between breaks.'},()=>{
   f.paid=(f.paid||0)+1;f.unpaid=false;f.jobs=0
   c.log(l.good)
 })
 return false
}
export function labourDone(c){
 const f=c.f,k=f.partner
 f.jobs=(f.jobs||0)+1
 const trusted=f.spoken||f.private==='done'||f.care
 if(f.jobs>=(trusted?5:3)+(f.paid?2:0)){
   f.unpaid=true
   c.log(labour[k].statement+'\n\n'+people[k]+' needs a hand before taking any more work.')
 }
}
export function endnote(c){
 const f=c.f,k=f.partner
 if(f.backup&&c.count('coin')===0){f.backup=false;c.give('coin',6);c.log('At the very bottom of the bag you find the parcel you put away when things were bad. Six silver pennies.')}
 if(f.unpaid)return c.log('There’s a small matter neither of you mentioned in making all those plans. The work is still sitting there, in a bloody great heap on the floor between you.')
 if(f.friend)return c.log(({S:'She has a way of looking down her nose at a person who asks why you never married. You’ve got so you’ll go miles out of your way to have somebody ask the question.',M:'You play a game on wet days of who can go the longest without getting up to put the kettle on. He always wins. You always get the bigger cup.',J:'They leave you a key with a little loop of waxed twine instead of a fob. Your first key to anywhere that you were given by somebody who was still alive.'})[k])
 if(f.private==='done')c.log('“'+names(c,f)+'.” A little pressure from a hand low down in the middle of your back. You’re suddenly back at '+c.place(f.visits[0]).name+', absurdly excited by the thought of another night with the same person.')
}
