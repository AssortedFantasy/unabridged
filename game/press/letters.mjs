// The Sunday letters. Days are counted from the actual milestone, including
// milestones older than the player's acquisition of the paper. Never expire a
// dispatch. A local edition has to be taken to the people it concerns first.
// [mark, dateline, headline, first report, later correspondence, on delivery, gift]
const reports=[
  ['press:publisher','ink','A change of hand at this paper',
    'The desk of the Little Gull has been taken over. Enquiries regarding the late proprietor’s unpaid bills should be directed to the offices above the net shop. Readers who gave her money in advance for advertisements will oblige by calling with a description of the goods.',
    'Sir or Madam, a year ago I put money down with your predecessor to find my husband. I found him this morning, or what I take to be him, at the far end of the pier. May I put the money towards a death notice? I should most particularly like a space where he used to read the price of fish. — Jo Venn',
    'Jo gets you to cut out the little square of newsprint and lay it inside a tin where she keeps all her husband’s buttons. She is sorry to have been a bother. She says this three times on the way to the door.','fish'],
  ['core:home','green','A woman back at the oven after seven years',
    'A company of woodcutters was brought out of Hartwood by rope yesterday. The missing cutter Rue is back in the baker’s house at Brackenford. A man coming down for the second batch of loaves found her sitting outside while the oven came to heat.',
    'On Saturday the child was sick in the night and I went to her. She kept asking for the lady who comes. A woman I taught to roll pastry, she is so much younger than me. Well I sent for her and we got the child settled between us. I think of putting in a bed for her in the little room. There must be more than one way of coming home. — Rue',
    'Kit has pasted a notice on the little door. ONLY KNOCK IF REALLY ILL. Under this is a list of things that do not count. Hungry, frightened and awake have all been crossed off it.','bread'],
  ['core:post','woods','Royal franking asked for a letter out of time',
    'In the debate as to postage on the new Hartwood route the interesting point was raised that some of the people to whom bills are being sent have yet to be born.',
    'Dear Rue, after three hearings we have them down to a halfpenny a mile. They cannot say how many miles it is. I have a receipt here for a sum left blank. I hope you are getting some sleep. You forgot to tell Kit whether the boy had a sword to go with the challenge. She says she will make him one if necessary. — Beck',
    'There is an answering noise on the other side of the door, like the little puffs of breath a man makes when he is planing the thin edge of a sword for a very small hand.','wood'],
  ['key:house','inn','Barley in the beds',
    'Guests at the Fox and Firkin continue to find tiny grains of barley between the blankets and the under sheet. An industrious maid has collected enough to start a patch under the eaves.',
    'You want to know if the first crop was blood red. It was the ordinary straw colour. It gave two bowls of porridge and we ate it in the passage with the door open in case there was a little man wanting to join us. It was as silent in that room as a mouse asleep. — The girl who makes the beds',
    'On the dresser someone has laid out, between the jug and the lamp, a little brass spoon the size of a pin. The bowl is bright from use.','bread'],
  ['library:nursery','green','A night in the bakehouse',
    'A grant to the children of Brackenford has paid for half a dozen straw beds where the mothers of the night watch can leave their babies. The baker has invested in a small white dog that can be counted upon to come when kicked by accident.',
    'Our difficulty is getting men off the quay to understand what to put in a parcel for a baby. You might print this where they read the tide. A change of linen. Another change in case of a mistake. A thing already worn by somebody who loves the baby, tied up in the parcel so it will smell right. — Beck',
    'An old lighterman is lifting up a piece of his shirt and testing it with his nose. He asks you whether you think a baby could smell tobacco on a person.','cloth'],
  ['library:release','still','A revival of parting',
    'The road over Middle Island was held up on Thursday for a separation requiring seats on the bridge. One of the parties was a hundred and twelve and the other was beginning to lose count.',
    'All these years with a purse tied to my middle. In the bottom of it there was a nut he gave me before he died. I wanted to know whether it was still any good. It was. Now I can’t remember what it tasted like. All my married life I have had somebody to ask. I suppose I thought he would still know. — Sal',
    'Sal has taken to growing little nut trees in pots along her windowsill. When a friend goes by she opens the window and asks them if they want one.','herb'],
  ['library:hospice','mine','An old dog’s last shift',
    'Pudding of the Lower Rescue, so often reported dead, was seen at her new quarters with a piece of sacking round her neck and a bone of exceptional size.',
    'It came in on the wagon with my father. I kept it out of the burial without asking him. For a fortnight afterwards I couldn’t face going down to the hospice to see what she had done with it. Well, Pudding’s buried that bone beside the fire and put his handkerchief on top. You can tell people there is no need to send more. — A timberman’s son',
    'The fire is out and nobody is in the big chair. A folded piece of linen rises and falls with the breathing of the dog underneath it.','ore'],
  ['heist:returned1','free','The lost face on stage again',
    'Liska was recognised from the gallery before she had even taken off her hat. She has asked that the gentleman who used to draw her in profile at the steps should make himself known.',
    'If he is still at his old address I should like him to understand that I was wrong to make that remark about the chin. I do have two. It is the most extraordinary thing to stand at the mirror and know precisely where one left off growing old. The second one must have come in quietly, while I was away. — Liska',
    'The artist goes down on one knee in the wet and gives Liska her picture still fast to the board. There is a black thumbprint on her chin where he has tried to make up his mind.','ink'],
  ['deep:choir','under','Railway singers out on the black strand',
    'The released singers have obtained leave to sleep in the great shed. At night the breathing in unison was heard aboard two ships a mile off shore.',
    'The oldest of us had six mouths to feed and when it was time to sing she could do a whole part to herself. Here we have to get in line for our rations with a dish in the hand. I know that she needs six tickets. Is there any chance somebody else could point it out? She won’t allow me to say a word. — A bass',
    'The woman issuing tickets asks how many mouths a man has. “On average?” you ask. She considers. By the time you get to the back of the shed she has taken down the board.','fish'],
  ['fen:compact','fen','Where the young eels turn',
    'In the first days of the new order on the locks a visitor could approach to within six inches of the black mass in the lower chamber. Several boys are taking the morning off to look.',
    'I would be grateful to see a simple correction in these pages. My boys were working. I am having them count what goes through. I want a figure no higher than the truth and I won’t get one if the people who have an interest in the result are leaning over the wall calling out suggestions. — Nan of the lower gate',
    'On the wall each boy has drawn the thing he thinks of when the numbers run out. A tree, a barrel and a picture of the world as seen from directly underneath.','herb'],
  ['lists:commons','green','A master for anybody with an hour',
    'The new school of the lists is taking in people who have never had a sword in the house. Old sticks of the right weight are in demand as far away as the ferry.',
    'At the last lesson my boy struck at a girl smaller than him. She beat him so handsomely he has lain on the bed all week doing the thing over and over with his left arm. I am the mother of seven boys and I know a good school when I see one. Please find out her name for me. — Dyke, of the tanyard',
    'Her name is stamped in enormous letters on the soles of her boots. She likes to leave an impression in the wet ground by the ear of the man she’s laid on his back.','wood'],
  ['bar:charter','court','Who may speak in a borrowed voice',
    'A charter out of the Last Court has set several prisoners writing to their lawyers. One penniless man wrote in pencil on the back of his sleeve and sent his shirt by courier.',
    'I am the courier. He gave me the shirt in the morning. I gave it to the man’s lawyer at dinner. I have just come back this evening with a message written on the lining and he hasn’t been able to see it because the guard put the shirt on him with his hands still tied. I want somebody else there next time. — Bee',
    'This time the shirt comes back inside out. The man bends his head to his elbow and begins to read. The guard stands for a long while with one thumb under the knot.','cloth'],
  ['gaol:reform','court','Three new orders for the Hundredweight',
    'In the kitchens outside the prison there was cheering, then a good half hour’s washing up. The first women out of the meeting room were still in aprons.',
    'It used to be that my mother could tell which day it was by the soup. Since I got home she’s gone to some trouble to give me the things I’d missed. On Thursday I felt I ought to get a hot dish to the men who are still there. I can’t for the life of me tell you what we always had on a Thursday. — A former debtor',
    'The kitchen crew answer in chorus. “Whatever we had on Wednesday.” A woman at the sink puts down a pot and turns it over with a day of the week scratched neatly on the bottom.','bread'],
  ['rat:town','free','An address under the city',
    'A claim on the name of a thoroughfare in Lorn was lodged this morning by the new city below it. Neither party will at present agree to a prefix.',
    'Some of our parcels are rather small. I am a milliner. When I send a hat out I have only so much room on the box for the name of the lady to whom it belongs, let alone the length and breadth of her street. I should be glad if the bigger city took the longer name. — A trader underground',
    'There is a very small hat with a feather on the counter at the post office. Next to it a clerk is trying out a system of dots and pinholes on an old piece of leather.','cloth'],
  ['angle:folio','quay','A portrait of every fish',
    'A folio drawn from life on the Orr is reported complete. The drawings of particularly elusive specimens may be examined by the light of a candle through thin paper.',
    'I lent them a candle and a piece of paper. My sister, who can’t see clearly now, wanted to feel the scales with the flat of her hand. I marked them on the paper with the hot wax and let her have a go. She knew the fish from a patch as big as the end of my nose. Could there be an edition like that? — Small Bee',
    'The sisters have got a bit of spare glass off the ferry lamp and are drawing a school of translucent minnows across it. Their bodies appear on the ground as thin gold lines.','fish'],
  ['logic:hands','brass','A seat for the old hands',
    'The men and women who remember when the line was put in have secured a voice in its running. Their representative brought a box of worn parts along to the first meeting.',
    'One of those little wheels came off a carriage I pushed up to the shed on a wet night, the day old Denny died. To get my hands off the iron when I got there I spoke to each finger separately as if it were a child. When I saw that box I thought what a lot of those wheels they’d gone through in a lifetime and how few fingers. — Retired guard',
    'You find a woman on a chair in the shed oiling the joints of the men at the end of their shift. They are queuing politely to have it done, holding out their hands in front of them.','oil'],
  ['kin:charter','orchard','The practice will stay open',
    'The new practice in the Yearwood is preparing to see visitors from outside the circle of families. Persons with a history of losing time are asked to bring a friend along.',
    'For the record, when he goes in with me he will tell them everything. He is my husband and he is a good man. If the doctor would put him to some use outside, as it might be to hold a pony or fetch in some sticks, I should bless her for the chance of five minutes on my own. — Please leave out my name',
    'The doctor has hung up a card asking all companions to report to the shed on arrival. A grey pony stands in its stall high in straw, looking pleasantly surprised.','herb'],
  ['dream:charter','veil','A town for people dreamed in passing',
    'The first lamps are to be put up between the Exchange and the new town. At the first count several residents gave the same name and a different age.',
    'My father used to doze on the step in the late afternoon after work. A big red hand would come out of the dark and pull the quilt up to my chin. I am forty years of age and I want to go on a visit to that step. I shall know him by a little half moon of flour under each nail. — Your new neighbour',
    'At the end of the street a man has piled up a few bricks in the form of a step. A woman is sitting there holding her own hands lightly together under her chin.','bread'],
  ['winter:letter','frost','A letter from the Saint Noon',
    'A communication has been received from the ship. It is being passed round on the jetty in a dry cloth. The folds where the writing crosses the paper are beginning to wear.',
    'I was the man who sat on this end of the jetty till his eyebrows froze. Everybody asked if I could read the name at the bottom. I can’t. I did nine years aboard her and I could put her in between two plates of ice with an inch to spare. I can’t read a thing. Can I come in to the office? — His mark',
    'He chooses the name of the ship for his first word. The paint has stood proud of the wood wherever the salt got in underneath. He knows it as a pattern of small aches in the palm.','oil'],
  ['wyrm:family','frost','A young dragon in the coils',
    'Men coming off the ice say that a young dragon has been raised in the dance. One man brought us a piece of transparent stuff like the inside of an eggshell, which came apart at a touch.',
    'You printed the other day that we are not to go near. I have been near. It is like a field in summer when you’ve had your face to the fire for a long while and the air keeps going into your eyes. The little one looked through the skin of a white wing at me and we were both beautiful. — The youngest of the shore watch',
    'The shore watch have moved their little hut a way back on the ice. Over the door they have hung a white flag with a great lidless eye drawn on it in soot.','oil'],
  ['reef:city','jade','A city on twelve moorings',
    'A husband and wife arriving by sea said that at the business end of town the moorings were as tight as the strings of a fiddle. At the other end you could still put the tip of an oar between the houses.',
    'We have just learnt that we are to be neighbours. Before you print this kindly make plain that I like my neighbour and I like her children. I shall always be glad to see them. My one objection is that when they have a birthday party my house goes the long way round and I am sick over the rail. — Silk Street, fourth peg',
    'Over a short stretch of black water two women are having tea. When the water moves they have the habit of holding the cups quite still and letting the houses go through their little dance without them.','rope'],
  ['fire:city','red','Stoke puts its first street on the map',
    'The surveyors’ chalk would not take on the hot iron. They drew the outline of the smith city on a piece of whitewashed board and waited for the evening to lay it down.',
    'Kindly draw the first street going all the way to the ash pit. The man there does not appear in the list of ratepayers and was in consequence obliged to give up his seat at the founding supper. I don’t think you can properly call a man a stranger to a city when he has emptied the ash for every fire in it. — J. Low',
    'The ash man has a folding chair waiting for him outside the hall. Somebody has stencilled his number on the back of it and on the big double doors at the end of the street.','iron'],
  ['wheel:judge','rim','Pike unseated',
    'At Rimhaven, where it has been dangerous until quite recently to ask after the list of judges, there is now a great variety of opinions on display in the windows.',
    'My understanding is a man can get out of a chair and still have plenty of people on hand to keep it warm for him. I shall feel easier in my mind when I can see the chair upside down on the table like the rest of them at the end of an ordinary working day. — Keeper of a small inn near the course',
    'At closing time every man at the inn lifts his chair above his head and brings the seat down on the table. For a considerable time after the last one the glasses go on rattling.','salt'],
  ['spy:accord','court','An accord between three services',
    'The announcement was posted in three places and ran to six lines. Later in the day a man in a good hat came round to see whether anybody had written in the spaces.',
    'You don’t know me. I am the man who used to meet you at the east end of the colonnade with a packet of little cakes. We might meet there tomorrow for the last time and if you want to know what I actually do I will tell you. Or if you prefer it we might simply eat them. — As before',
    'The man in the good hat has got there first. For a moment you think the meeting has gone badly wrong. Then he gets up, takes the hat off and turns it over. It is full of little round cakes.','bread']
]
const local=id=>id.replace(':','_')
const byMark=Object.fromEntries(reports.map(r=>[r[0],r]))
const age=(c,id)=>c.hour-c.state.marks[id].hour
const available=(c,id)=>c.done(id)&&age(c,id)>=24
const score=c=>c.rank('heart')+c.trait('speech')
const gift=c=>c.f.letter&&byMark[c.f.letter]
const pending=(c,r)=>available(c,r[0])&&!c.f.returned[r[0]]
const issue=(c,r)=>[r[2],c.place(r[1]).name+' · day '+(1+Math.floor(c.state.marks[r[0]].hour/24)),r[3]].join('\n\n')
const reply=(c,r)=>'A letter to the Little Gull · '+c.place(r[1]).name+'\n\n'+r[4]
const post='Sunday letters'
export const lettersInit=()=>({returned:{},letter:'',papers:false,article:'',leaf:0})
export function lettersNote(c){
  const r=gift(c)
  if(r)return 'Take a reader’s letter to '+c.place(r[1]).name+' for the Little Gull.'
}
export function lettersScene(c){
  const f=c.f,a=byMark[f.article]
  if(c.at!=='pressRoom'||!f.papers||f.tab!=='desk')return
  if(a){
    const id=a[0]
    return a[2]+'. '+(f.returned[id]?'Letter delivered.':age(c,id)<96?'Reader’s letter due in '+(96-age(c,id))+'h.':'Reader’s letter received. Take an answer in person.')
  }
  const known=reports.filter(([id])=>c.done(id))
  return known.filter(r=>pending(c,r)).length+' reports awaiting an answer. Reports arrive one day after the event, letters three days later. '+known.filter(([id])=>!available(c,id)).length+' still in the post.'
}
export function letters(c,add){
  const f=c.f
  if(!f.start)return
  const carried=gift(c)
  if(carried&&carried[1]===c.at){
    const [id,,,,,line,item]=carried
    const help=score(c)>=4||c.done('archive:listeners')
    add('deliver','Answer the reader in person',{group:post,hours:help?1:3,hint:'Read together. Earn '+(help?'two units of ':'')+c.item(item).name.toLowerCase()+' and restore one trust. Heart and speech 4 or training at the archive saves two hours.'},()=>{
      f.returned[id]=c.hour
      f.letter=''
      f.trust=Math.min(6,f.trust+1)
      c.xp('heart',2)
      c.give(item,help?2:1)
      c.log(line+'\n\nThey leave '+(help?2:1)+' '+c.item(item).name.toLowerCase()+' in your bag for the return journey.')
      c.mark('letters','Answered a letter to the Little Gull')
      if(Object.keys(f.returned).length>=3&&c.mark('reader','Carried letters for three readers')){
        c.give('pressSatchel')
        c.log('Three different hands have worked the strap of your new bag. Under the flap somebody has put a small patch of leather for the bite of a dog.')
      }
    })
  }
  if(c.at!=='pressRoom'||f.tab!=='desk')return
  const act=(id,label,fn,hint='',disabled='')=>add(id,label,{group:post,hint,disabled,hours:0},fn)
  if(!f.papers){
    act('letters','Open the Sunday letters',()=>{
      f.papers=true
      f.article=''
      f.leaf=0
      c.log('The subscribers to the Little Gull take it in turns to bring the packets up from the boats. The names of the writers are on a strip of paper to be burnt after reading.')
    },'Read later news of people you’ve met and take an answer to a reader.')
    return
  }
  act('shut','Fold the Sunday supplement',()=>{
    f.papers=false
    c.log('Under the strip of wrapper you can make out the impression of a palm.')
  })
  if(carried)act('put','Leave your letter in the box',()=>{
    f.letter=''
    c.log('You put it in the box for letters awaiting an answer.')
  },'You can take it out again at any time.')
  if(f.article){
    const id=f.article,r=byMark[id]
    act('contents','See the other reports',()=>{
      f.article=''
      c.log('The papers are arranged in order of arrival, newest first.')
    })
    act('againnews','Read the report again',()=>c.log(issue(c,r)))
    if(age(c,id)>=96){
      act('reply','Read the reader’s letter',()=>c.log(reply(c,r)))
      if(f.returned[id])act('result','Read your notes on the visit',()=>c.log(r[5]))
      else if(!carried)act('carry','Take it to '+c.place(r[1]).name,()=>{
        f.letter=id
        f.papers=false
        c.log(reply(c,r)+'\n\nThe reader will meet you at '+c.place(r[1]).name+'.')
      })
    }
    return
  }
  const list=reports.filter(([id])=>available(c,id)).sort((a,b)=>age(c,a[0])-age(c,b[0]))
  const page=f.leaf
  if(list.length>5)act('turn','Turn the sheet',()=>{
    f.leaf=(page+1)%Math.ceil(list.length/5)
    c.log('A passage from the other side, in the wrong order, has come through the paper.')
  })
  for(const r of list.slice(page*5,page*5+5)){
    const id=r[0]
    act('news'+local(id),r[2],()=>{
      f.article=id
      c.log(issue(c,r))
    },c.place(r[1]).name+' · '+(f.returned[id]?'answered':age(c,id)<96?'letter coming':'letter enclosed'))
  }
}
