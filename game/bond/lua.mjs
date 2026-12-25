import {chapter,friend,owned} from './company.mjs'

export function leadLua(c,p){
  const left=p.due-c.hour
  return [
    'On the road with Lua, ask how much it costs to get married.',
    'Meet the other witness in the Free City of Lorn.',
    'Get the conditions of the marriage straight with Lua.',
    'Find a pair of papers in Lorn. Choose a household, acquire a character and make arrangements for the trip.',
    p.due?(left>0?'Reach the Velvet Border in '+left+'h or less to keep ahead of the warrant.':'The warrant went ahead. You can still reach the Velvet Border.')+' Go there by way of Twelve Towers and the Lettered Coast.':'Travel to the Velvet Border via Twelve Towers and the Lettered Coast.',
    'Hear the bride’s demand at the Velvet Border.',
    'Find the spare key at the inn in Brackenford. Ask the porter about the woman in mourning.',
    'Meet Lua’s first customer at Orr Ferry.',
    'Tell the bride what you’ve decided at the Velvet Border.',
    'Celebrate at the Fox and Firkin, the Velvet Border or the Red Cantons.',
    'Ask Lua about the next crossing at the Velvet Border.'
  ][p.story]
}
const labels=['Name','Address','Purpose','Attendant']
const passports={
 rented:['Sirs and madams of the eastern circuit, solicitors in wool','2, Bread Steps','To make a settlement for the widow Orris','One personal servant, unpaid'],
 race:['The two smallest jockeys of Wormwood Park','Stalls 1 and 2 at the end of the lane','To look at a mare for possible purchase','A groom with experience of mares'],
 lute:['The Orchard Quartet, currently three','Apple Tree, Red Cantons','To play at a wedding','A lady adept on the big string bass']
}
const roads={
 rented:'The wool agents are in mourning. You’ll need some ink for the cuffs and someone who knows the law.',
 race:'The jockeys travel light. They eat only apples on a day when they’re riding.',
 lute:'The musicians are two brothers in a terrible quarrel and a woman who plays the bass.'
}
function papers(c,act,p){
  const house=p.papers
  if(!house){
    for(const [id,label,line] of [
      ['rented','Pose as a pair of wool agents','A widow served her own papers on her husband three days before he died. You read that part carefully. It will be your job to explain it.'],
      ['race','Ride as the jockeys of Wormwood','The portraits are very young and very thin. You guide the point of the pen slowly over the jaw of the one with the wider face and give it some of the fullness of your own.'],
      ['lute','Join a touring quartet','“You take the feet and I’ll have the other end,” says Lua. Between you, one end each of a case for a double bass quite large enough to smuggle a family through a door.']
    ])act(id,label,line+'\n\n'+roads[id],null,{hint:roads[id],run:()=>p.papers=id})
    return
  }
  if(!p.read)act('read','Read the credentials aloud',labels.map((l,i)=>l+' · '+passports[house][i]).join('\n')+'\n\n“Now,” says Lua. “Something to make them remember your face and forget to check your hands.”',null,{hours:0,trust:0})
  if(!p.colour){
    const a=house==='rented',b=house==='race'
    const art=a?owned(c,'pigment','ink'):b?owned(c,'fruit','bread'):owned(c,'string','rope')
    const adept=a?c.done('bar:silk')||c.rank('lore')>=3:b?c.done('road:courier')||c.rank('wild')>=3:c.done('stage:house')||c.rank('heart')>=3
    act('paint',a?'Blacken your cuffs':b?'Get down to racing weight':'Put a string on the case',a?'You get the colour up to your elbows in the end. Lua tells you the story is you went in after the papers when the widow threw them in the ink pot.':b?'A very small breakfast. An apple rubbed briskly on the sleeve to give the impression you’ve been up since dawn a-horse.':'“All we need is the one. Show him where they’ve taken the others for rent.” You make an excellent sound of desolation on the box.',null,{cost:{[art]:1},trust:0,hint:'Build a disguise.',run:()=>p.colour=1})
    if(adept)act('craft',a?'Recite the inheritance law':b?'Practise the jockey’s walk':'Pick a fight in harmony',a?'You demand satisfaction in the upper court. Three people overhear you and offer to settle then and there.':b?'A little stiffness on the turn. The thumb and two fingers bent round a missing strap. Your legs hurt after half a mile.':'“You flatter him, he’s flat!” The performance brings the house down. You get an offer for a full season.',null,{trust:0,hint:'Professional experience. Two marks of credibility.',run:()=>p.colour=2})
    if(c.rank('guile')>=5)act('mess','Spend an hour getting the documents dirty','You put them in the pocket you usually use for your tobacco and an hour later they’ve got a delicate trace of your whole adult life in the top right corner. Lua holds them to the light and sighs.',null,{trust:0,run:()=>p.colour=2})
  }
  const set=n=>()=>p.due=c.hour+n
  const good=!!p.colour&&(p.read||c.rank('guile')>=4)
  act('dash','Give the signal to leave','The porter at the outer door whistles. The whistle comes back to him in three separate echoes, each a little fainter and a little farther away. Lua looks up and down the street. “Right. Any money we spend from here on will be out of our own pockets.”',4,{hours:0,test:good,require:'Choose a disguise and read the papers (or Guile 4).',hint:'Four hours before the warrant. A late crossing is harder, never fatal.',run:set(4)})
  act('slow','Send the porters to supper','At the mention of a round of drinks the porter gives you a wonderful old smile and takes the whistle out from between his lips. “They’ll have plenty to say to me about this. If they ever find out.”',4,{cost:{coin:3},hours:0,hint:'Eight hours before pursuit. Leave without preparations.',run:set(8)})
}
export function lua(c,add){
  const p=friend(c.f),here=c.at,act=chapter(c,add,'Good character')
  if(!p.story){
    act('vows','Ask Lua what a marriage goes for','“In Lorn? A morning’s work. In the border country? Everything you’ve got.”\n\nIn a court in the south a woman may be restored to her own name, her own wages and the keeping of her own children after her marriage ends. If her husband can be found. Lua specialises in husbands who can never be found again.\n\n“A mistake in the law. Very useful to a certain class of customer. But I’ve a note here from a man claiming I married him to his wife. He’s coming all the way to Lorn to thank me in person. I’d like you to stand on my right at the interview.”',1)
  }else if(p.story===1&&here==='free'){
    act('match','Stand on Lua’s right at the interview','He’s a thin young man with the greenish cheeks of a clerk who works by lamplight. He thanks Lua with the flat of his hand. As he starts on the return stroke you catch his wrist.\n\n“The very first time I get a letter,” he says, “a perfectly ordinary letter addressed to my wife by name, she runs out of the house in her shift. My first thought was fire.”\n\nHis name is Ulen. He has a daughter of five by this woman, known to him as Dove, who has gone across the velvet line to find her first husband. “She said I was to give you that. Did I hit you very hard?”',2)
  }else if(p.story===2){
    act('wife','Ask what Dove signed up for','“A man at the gate,” says Lua. “She’d already been married twice. She wanted somebody to stand at a door and say yes, I let her pass, she’s gone, don’t trouble me again. After that she could go where she liked.”\n\n“Who was it?”\n\nLua puts a thumb to the split in their lip. “I did all my own work in those days.”',3,{run:()=>p.know=1})
    act('writ','Get a warrant for the missing man','Ulen is willing to swear to almost anything to get the sheriffs moving. For an extra fee he has the warrant made returnable to the three of you. Neither you nor Ulen can understand why Lua starts to laugh when the clerk asks if anybody in the room could give him some idea of the size of the man.',3,{cost:{coin:2},hint:'A legal safeguard for the party that crosses second.',run:()=>p.legal=1})
    act('wing','Tell Ulen to look after his little girl','“Have you got children?” he asks you sharply. He offers you something smelling very strongly of milk. It’s a knitted bonnet. “Find a head about that size. She came in two days ago from the waste, on her own. That’s the child I want you to look out for.”',3,{trust:0,hint:'A second question for Dove.',run:()=>p.cap=1})
  }else if(p.story===3&&here==='free')papers(c,act,p)
  else if(p.story===4&&here==='veil'){
    const seen=c.fame>=20||c.done('lists:champion')||c.done('stage:memoir')
    const hired=p.partner||c.job==='salt'||c.job==='ford'
    const danger=p.knows||seen
    const score=Number(c.hour<=p.due)+Number(!!p.read)+(p.colour||0)+(hired?2:0)-(danger?1:0)
    const hitch=seen?'“But that’s '+c.name+' going through. Look at the ears on it. Where the hell do you think they’d get a double with a set of ears like that?” Somebody’s been to a performance. Somebody else has a little picture. ':
      p.knows?'“I had my breakfast in your company once,” says the woman with the paper stamp. “You wouldn’t remember. You had the egg. I was in chains at the other end of the table.” ':
      hired?'You take the signal as it comes from a woman in a little cap down at the mouth of the lane. If you’re going to be ill on board the boat she’d very much like you to do it out of the window on the left. The search is on the right. ':''
    const clean=score>=3
    const fee=score===2&&c.count('coin')>=2
    const special=clean&&hired?'By the time somebody on that side thinks of asking you a question you’re on the bank enjoying a bite of very hot sausage. Lua takes one off the plate in passing. “Half in everything, that was our deal.”':'You have about thirty paces of looking absolutely convincing in you today. At twenty-nine the man turns round and waves you along with the back of his hand.'
    act('front','Take the middle gate',()=>hitch+(clean?special:fee?'It costs you your best two coins, the ones you put aside for a night at the theatre.':'You spend a day behind a barred door. When they let you out at last, they’ve got your whole party up on a board to show what badly forged papers look like.')+'\n\nThe woman coming up the steps stops short at the sight of Lua. “There’s my husband,” she says, in the tone of voice people use when a very late train has at last come in.',5,{hours:clean||fee?1:24,cost:fee?{coin:2}:{},hint:(danger?'A face here may remember you. ':'')+(hired?'You know the boats. ':'')+(clean?'Clean passage.':fee?'Pay two coins.':'Detained a day. You can go on.'),run:()=>{p.clear=clean}})
    act('turn','Give the officer your true names','Lua offers a hand for the iron. The officer, glancing down at his paper, makes a note of the shape of the wrist instead. “We had one in here not an hour ago. Five years I’ve sat at this desk and now we get two in an afternoon.”\n\nYou see them side by side under the heavy curtain, the woman you’ve come to find and a very accurate copy of Lua in a black coat, with a child on one hip.',5,{hours:3,hint:'Drop the disguise and go on record. Someone else got there first.',run:()=>p.second=1})
  }else if(p.story===5&&here==='veil'){
    act('child','Ask Dove what she wants',(p.cap?'“My little boy back. Let me see that.” She almost pulls the bonnet to pieces getting it over her fist.':'“I’d like you to tell me who has my little boy.”')+'\n\nYears ago Lua stood in a doorway for her and sent her up to Lorn a free woman. When she went back to ask for the child she’d had to leave behind there was somebody else at the door, a man in a black coat with a warrant in Lua’s name. He’d sell her the right to make the journey once a year.\n\n“That’s my first customer,” Lua says, quite calmly. “He paid me a great deal to show him how it was done. I can tell you where he keeps his books.”',6)
  }else if(p.story===6&&here==='inn'){
    act('widow','Ask the porter about the widow in mourning','“Still grieving. Black from head to foot, right down to the stitching on her shoes.” The porter can’t bring himself to take her name off the slate. She’s been sending him a valentine five years running. You lift the key while he’s fetching the cards.\n\nUpstairs in the empty room there’s a coffin on a trestle, filled to the brim with case files. On the lid, worked in copper nails, the name DOVE.',7,{xp:'guile'})
    if(c.rank('lore')>=4||c.done('library:reader'))act('index','Ask the porter for the index of the dead','He’s very apologetic. She was such a nice-looking woman, always very particular over her black, he quite forgot to charge her for the coffin. Now her signature is where that of the deceased ought to be, over and over again on the same line. You take off a very good impression of the hand.',7,{hint:'Use the index to prove a second name.',run:()=>p.legal=1})
  }else if(p.story===7&&here==='quay'){
    act('husband','Stop the first customer boarding',()=> (p.knows?'“What did you do with the list?” Lua asks you. “Because I gave you the long name that day and I’ve never been able to use it again.” You look up at the face coming down the ramp. You’d have taken money from that face, once. You might even have done it.\n\n':p.partner?'“Watch his feet.” A very slight hitch in the walk of a man who’s used to having nothing patted down below the knees. Lua lifts an extremely long, thin purse out of the left boot and hands it to you with a look of profound mischievous delight.\n\n':'')+'He’s the widow. He’s the father, too. A man can take off a great many things on a hot day, but in that heat, by the quay, there’s no taking off the tiny ferocious hand clamped round one ear.\n\n“Speak your piece,” he says.\n\nThe child says, in Lua’s young voice, “I want to see my sister.”',8,{give:p.partner?{coin:7}:{}})
  }else if(p.story===8&&here==='veil'){
    act('shelter','Use the files to end the extortion','Dove takes the receipt books to the women who pump out the boat at night. She asks each of them to look for her own signature on the back of the bill. The very next morning the man in black is found nailed to a red door by the sleeves of his coat. “I know who it was,” he keeps shouting. “If you’d let me see the receipts I could tell you.” The women do not. Lua gets the children through the back way.\n\nThe people behind them are asked only to give the name of a person who’ll meet them on the far side.',9,{mark:'Opened the velvet line to divided families',test:p.clear||p.legal||c.done('bar:counsel')||c.rank('lore')>=5,require:'Clean passage, legal papers, a barrister’s reputation or Lore 5.',give:{boLetter:1}})
    act('home','Get the children home quietly','It takes seven changes of clothes and one of name. Lua sits with the first customer until both children and their mother are clear of the district. Ulen leaves his job without collecting his last month’s pay. You get a postcard once from a high pasture with both children on the back of a very small horse. Nobody will tell you where.',9,{mark:'Stood witness to Dove’s last crossing',hint:'The network will still be there. The family is safe.'})
    act('door','Have Lua stand in the door again','“Yes, I let her pass. She’s gone. Don’t trouble me again.” Lua gives the same reply to every question. When the officer asks whom the child belongs to they sweep their great coat open and let him step out. Neither of his parents moves until he makes his own choice.\n\nHe asks to go to Lorn with the clerk who makes up little arithmetic puzzles for him at breakfast. “Ulen?” asks Dove in astonishment. The boy says yes.',9,{mark:'Let a child choose the way through',test:p.know||p.cap||p.second||c.rank('heart')>=3,require:'Know the parties personally or Heart 3.',trust:2})
  }else if(p.story===9&&['inn','veil','vine'].includes(here)){
    act('cheers','Propose a toast to Lua',({inn:'They’re a little unsteady on their feet, standing on the table in the Fox and Firkin. It’s been an interesting evening and there’s a great deal of beer yet to come.',veil:'The orchestra consists of a man who can hum through his teeth. The curtain goes up for the third time today.',vine:'It’s barely past the hour of the church bells. There’s a man in a vineyard throwing small bunches over the wall in the direction of the noise.'})[here]+'\n\n“I hear there’s a widow over the river in need of a husband,” says Lua when you ask what’s next. “I thought I might send her a very good friend of mine who’s just given up the profession.” They catch your eye over the rim of the glass. “It’s me.”',10,{give:{boRings:1},hint:'Lua’s travelling earrings.'})
  }else if(p.story===10&&here==='veil'&&p.last!==c.day){
    act('porters','Walk a family over the line','The boy keeps dropping back at the very last moment. You turn your back to him, put your hands together under his knees and stand up. On the other side of the curtain he gets down and bows.',null,{hours:2,give:{coin:p.shelter?6:4},trust:0,run:()=>{p.last=c.day;c.xp('heart')}})
  }
}
