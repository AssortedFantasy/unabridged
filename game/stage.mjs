// The Borrowed Ladder • public stages free inn vine mine court still.
// Items stageTicket (travel), stageMask (a speaking likeness), stageBook (first edition).
// Marks stage:company, stage:house, stage:memoir, stage:press, stage:friend0/1/2,
// stage:<place id> (resident company), stage:commons, stage:patent or stage:wick.
// Any milestone outside stage can be adapted. Only its title and date go into the script.
// stage:report0..3 (a public performance of actual committee minutes).
// The Second Face (library:stage/mask/laugh) changes the live performance.
// stage:whitewash records a successful show with an entire scene struck out.
import {cases} from './speech/rooms.mjs'
import {projection,trained} from './speech/voice.mjs'
// stage:lantern gives another walking step at the Yacht. stage:lamp0..5
// record double projections, stage:clear all six clean. See stage/plates.mjs.
import {count,glassBook,glassKey,glassBill,glassLocal,lanternScene,lanternActions,photos,guestCue,pairs,newLantern,stageGear,trail} from './stage/lantern.mjs'
import {caseFile,caseScene,reboot,onFire,take} from './stage/rescue.mjs'
import {writeDesk,writeActions,handwritten,customLines,inkKey,signature} from './stage/original.mjs'
import {birthday,soloScene,soloActions} from './stage/dobbin.mjs'

const mood = ['wit','grief','fire']
const sign = ['W','G','F']
const seats = ['Pit','Boxes','Gods']
const indices = [0,1,2]
const houses = {
  free: {
    spot:'The seventh stair', crowd:['Lamp boys','Oil factors','Chimney sweeps'],
    wants:['001212','110202','220101'], need:[6,7,7],
    listen:'At each turning of the stairs a boy puts a spoon of oil in a lamp. Sixth, seventh. Then another spoon goes down a hole. “For the people under the stairs.” He shows you a little underground town going about its business by the light of his spoon.',
    project:'Free the eighth spoon', goods:'oil',
    change:'The boys take up the stones. Under every light in Lorn a pool of oil has gathered, with a little cone of blue flame on top. Everyone goes down with cups. A family of six can heat a room for the price of a walk.',
    after:'The women who live under the seventh stair have put a reading desk out by the common flame.'
  },
  inn: {
    spot:'The settle', crowd:['Ostlers','Winter lodgers','Children in the rafters'],
    wants:['012012','120102','002211'], need:[6,6,6],
    listen:'A serving girl has sewn two sleeves into the hem of her apron. She reaches down, like this, and stirs a little fire in the grate while her real hands go on pouring beer. “You should have seen the things they made us do the night the knight died.”',
    project:'Win a bed for night staff', goods:'bread',
    change:'The landlord says he cannot afford to put up a serving girl. The winter lodgers have subscribed for a double room. He can charge for it by the arm if he likes. Tonight you get the little trundle, warm from somebody’s feet.',
    after:'Behind the bar, a small brass bell has been stuffed with the corner of a nightdress.'
  },
  vine: {
    spot:'The treading vat', crowd:['Pickers','Widowers','Interpreters'],
    wants:['201021','111020','020212'], need:[7,7,6],
    listen:'A groom goes over the wall, comes back and finds his bride has been married forty years. “Try it again,” she says. “You ought to see the grandchildren.” The older women take you aside. Nothing to do with time, all done with the hats.',
    project:'Give the pickers an interpreter', goods:'cloth',
    change:'A girl with a good clear voice goes down the row ahead of the paymaster. She has a hat for each wall and reads out the wages twice. For the first time in years the number in the last field is the same as in the first.',
    after:'At the end of the vineyard the pickers are arguing about pennies in four languages.'
  },
  mine: {
    spot:'The winding cage', crowd:['Cutters','Club stewards','Cage tenders'],
    wants:['022012','211200','100121'], need:[8,6,7],
    listen:'In the Copper Delve they used to pay a widow only if there was a body. So whenever the roof came down on a man the cutters carried an extra man out, quite stiff, powdered white, with his eyes shut. Nobody has ever found out where the extra men came from.',
    project:'Break the body rule', goods:'ore',
    change:'The widows wheel in six barrows of stone. “You wanted the bodies. Here, pick them out.” The club votes to accept a witness in place of a corpse. Half a mile below ground someone rolls over in his sleep.',
    after:'The list of dependants on the wall of the pay hut is long enough to paper a bedroom.'
  },
  court: {
    spot:'The whispering arch', crowd:['Petitioners','Dead kings','Living pages'],
    wants:['212001','102112','021220'], need:[7,9,7],
    listen:'Grandfather sends a petition back to the king for the third time. “Who taught you to write a capital R?” The king sends it to his father. The father goes a quarter mile along the colonnade and puts it in Grandfather’s hand.',
    project:'Get the pages a hearing', goods:'ink',
    change:'A page learns the peculiar flourish of the old royal R. By evening all the petitions of small people bear this mark. The ancestors have been delighted to find a relation with such a sense of duty.',
    after:'The petitioners have brought low stools so that the boy judge can see them properly.'
  },
  still: {
    spot:'The borrowed barge', crowd:['Mourners','Bowl lenders','Swimmers'],
    wants:['110212','201110','022001'], need:[8,7,8],
    listen:'The woman who rows you out has been dead for eleven years. She wants to know if a plum tree on the other side is still bearing. “We can borrow a bowl over here. The difficulty is getting anything into it.”',
    project:'Open a fruit ferry', goods:'herb',
    change:'The first boatload goes over before the paint on your sign is dry. At the water’s edge a man who has forgotten the word for pear puts two hands together in the shape of one.',
    after:'A little boat goes back and forth over the dark water, piled high with pears.'
  }
}

// Each line of data is one playable couplet. The two figures are the
// underlying intentions in the text, independent of the actor’s delivery.
const folios = {
  free: {
    name:'A Little Lower', roles:['The lamplighter','Her apprentice'],
    curtain:'A lamp high up on a pole. A trap below. A very small hand comes out of it, holding a spoon.',
    scenes:[
      ['00 Count the spoons|One for the council. One for the stairs. One for the rats.|Madam, the rats have sent theirs back. They’re on whale already.',
       '12 Recognise a hand|I knew a boy with that finger missing.|So did I. And I know the machine that took it.',
       '21 Shut the trap|Tread on it. This is the third hand this week.|If you make me do that, you’ll have to hold the lamp.'],
      ['02 Read the ordinance|No light shall be provided for a person under six feet.|Ha! That means in the ground. I helped them measure.',
       '11 Trim the wick|My mother did it like this, between finger and thumb.|How well I remember the smell of your mother.',
       '20 Challenge the dark|Who’s there? In the name of the Free City of Lorn!|Better ask who’s here. We’ll be done by breakfast.'],
      ['01 Lower the whole pole|There. We’ll see how they like having a moon.|Already there’s a man sitting by himself under it.',
       '10 Lend the light|My boy, I have only seven spoons.|You hold the lamp steady. I’ll make you a fork.',
       '22 Pour it all out|There’s half a barrel on my back.|Tip it. If they want a city down there they’ll need a dawn.']
    ]
  },
  inn: {
    name:'Breakfast for Four', roles:['The maid','A pair of boots'],
    curtain:'One dead knight under a sheet. At the foot of the bed a pair of boots walks up and down like a father in a lying-in room.',
    scenes:[
      ['02 Offer breakfast|Another egg, sir? The first one seems to have got rather cold.|He’s finished. Bring us a charger of oats.',
       '10 Wash the face|How young he looks without the road on him.|You should have seen what he looked like underneath the horse.',
       '21 Strip the bed|Sheets off! Come on. The gentleman’s booked for the nine o’clock grave.|Won’t you let him have five minutes more?'],
      ['00 Discuss the bill|Two for the bed. Three for the fire. Four for the hot bath.|Put us down for two small beers. In the heels, please.',
       '12 Count the holes|I’ve been turning him over. Seven in front and two behind.|Count again. Two behind were there when we went in.',
       '20 Demand a tip|I was up all night. All night! Don’t you turn your backs on me.|Impossible, my dear. We’ve only got the one between us.'],
      ['01 Steal a march|I’ve tried you on. I think you’re my size.|If you feel us heading home you’ll know to turn around.',
       '11 Stay to the end|All right. I’ll sit with him until the cart comes.|We’ll stand.',
       '22 Declare a holiday|Nobody’s going to work this morning!|Out of our way. We’ve a great many doors to kick in.']
    ]
  },
  vine: {
    name:'The Wrong Hat', roles:['A young groom','His old bride'],
    curtain:'One wall. The bride sits on the high side with an enormous straw hat on. A fly is caught between the two layers of her veil.',
    scenes:[
      ['00 Flatter her|You look remarkably well for the grandmother of my children.|I have been spared a great deal of married life.',
       '11 Show the ring|I could swear I bought it only yesterday.|For years it went round my little finger. Try it on the thumb.',
       '20 Call for the priest|Who gave you away?|I could ask the same of you.'],
      ['01 Inquire after the family|Do we still keep the cow?|The children took her into town. I had a letter once.',
       '12 Try a caress|My dear, I hardly know where to begin.|Begin by taking off that idiot hat.',
       '22 Accuse her|That fly! It’s the very fly I saw this morning!|Be careful what you swear to. We have a short season here.'],
      ['00 Exchange hats|My knees! My poor old knees!|Come along, grandfather. And hold your belly in.',
       '10 Climb the wall|If I come over, will you still be there?|Yes. You may have to wait for me to be born.',
       '21 Pull the wall down|All hands to the stones! Our sweethearts are on the other side!|Slowly, please. I have three of them there.']
    ]
  },
  mine: {
    name:'The Extra Man', roles:['A widow','The substitute corpse'],
    curtain:'A white man on a board under a low roof. The widow sits on the end of the board to keep it level.',
    scenes:[
      ['01 Conduct an inventory|One head. One neck. Two legs. We’re a leg to the good.|They never tell us these things in advance.',
       '12 Address the dead|His mouth was a little like yours.|It was my mouth he had in his last hour. I was breathing into him.',
       '20 Demand the truth|Sit up, you fraud!|Get off my coat.'],
      ['02 Examine his hands|I ought to be able to tell by the dirt.|All that earth and they can’t spare a foot of it to bury us in.',
       '11 Ask about the fall|How long was it before the dark came down?|We played out a hand. Nobody wanted to look at the cards.',
       '21 Forbid another death|You are never to go down there again. Do you hear me?|That’s just how my wife says it.'],
      ['00 Submit a claim|Can you do Thursday as well? My sister’s had a loss.|Thursday I’m a bishop. Have you anything next week?',
       '10 Make room|Lie over. I haven’t slept in a fortnight.|We’ll have to take turns being stiff.',
       '22 Call the club together|Look at this dead man. Look what he can do!|Stand up, the lot of you. Hands off the roof!']
    ]
  },
  court: {
    name:'In a Fair Hand', roles:['The king','His grandfather'],
    curtain:'A quill long enough to be held at both ends. Behind a curtain an invisible petitioner clears her throat.',
    scenes:[
      ['00 Beg a favour|May I have the kingdom this afternoon?|Only as far as the bridge. And mind you’re in by six.',
       '11 Produce a copybook|I have kept every word you ever wrote to me.|There’s a blot on the last one. They were taking the bed away.',
       '21 Insist on an answer|This woman has been waiting for a judgment since Pentecost.|I know. I can hear her little cough from my grave.'],
      ['02 Read her petition|She asks permission to go on breathing.|In my day we’d have had that in triplicate.',
       '10 Offer the pen|I used to guide your hand at dinner.|Did you? I thought it was my guardian angel after the peas.',
       '22 Break the nib|You held me back! You wanted me to spoil it!|Your R, you little bastard, looks like a man fleeing the field.'],
      ['01 Make a flourish|There! A running man with a very pretty leg.|That’s how your father ran the day I lost him.',
       '12 Take dictation|Tell me what to say and I’ll say it.|Give her air! Take down those filthy curtains!',
       '20 Refuse the crown|Let the lady sign for herself!|A good hand. I should have had her for a grandson.']
    ]
  },
  still: {
    name:'Plum Season', roles:['The ferryman','A dead woman'],
    curtain:'A boat in the middle of the river. The ferryman spits into the water. The spit hangs in the air for the length of a prayer.',
    scenes:[
      ['02 Ask for the fare|Half price for children and the late lamented.|I went over at full price. You owe me change.',
       '11 Identify a passenger|I’ve had you in the boat before.|My feet stuck out over the end. It was snowing.',
       '20 Turn back|Get out! I won’t have another of you aboard.|How about a little less of me? I could let a foot trail.'],
      ['00 Compare provisions|What have you got over there to put on bread?|A second piece of bread. And sometimes a third.',
       '12 Describe the orchard|The boughs hang so low you have to crawl.|Pick them then! Don’t let them drop in the grass!',
       '21 Cast off|It’s my boat. I’ll go where I please.|I only asked you to tell me what colour they were.'],
      ['01 Pay in fruit|Here. That ought to settle the account.|How small the stone is. I remember having to spit it out in two goes.',
       '10 Give her a cutting|You’ll want a bit of my bank to root it in.|That’s a good idea. Give me the bit with the house on it.',
       '22 Throw the oars away|Come on then, you swine! Come and collect your rent!|We’ll plant the river end to end and walk across the blossom!']
    ]
  },
  deed: {
    name:'As Witness My Hand', roles:['You, in person','Your public monument'],
    curtain:'The mason has gone to dinner. A sheet slips down, revealing your most famous deed cut deep into a plinth.',
    scenes:[
      ['00 Inspect the likeness|I don’t remember having such a powerful chin.|You will do. I’m due to be the standard from next week.',
       '11 Ask for a correction|There ought to be another name up there beside mine.|Put your fingers where the chisel slipped. You can still feel the beginning of it.',
       '21 Repudiate the inscription|Who gave you leave to say I did that?|You did. The day you let the first man tell it twice.'],
      ['02 Bargain over the wording|I’ll give you a penny to leave the date off.|I’ve held that day up on my back for nothing!',
       '10 Confide your doubts|I have thought about it every night since.|So have I. In the company of a very affectionate pigeon.',
       '22 Strike the stone|I can do it all again. I can do it better!|Do it then. All I have to do is stay here.'],
      ['01 Trade places|I’ll take the next watch. Leave me the chin.|If anyone asks, the mason was my father.',
       '12 Take a rubbing|I’d like to have something to show them when I get home.|Stand still. Give me the paper. I want the shape of you.',
       '20 Pull it down|A rope! A rope and a hundred willing hands!|All this for me? You did it with a good deal less.']
    ]
  },
  trial: {
    name:'The Licence to Smoke', roles:['A street player','The model city of Lorn'],
    curtain:'A model city smokes in a tobacconist’s window. At each puff a street player outside the window opens her mouth. No sound comes out.',
    scenes:[
      ['00 Diagnose a sore throat|I’m a little hoarse.|Put a penny in my slot and I’ll give you a little stable.',
       '12 Plead for a voice|When I shut my eyes I can hear my mother calling.|That’s me. She sold me that call for fourpence.',
       '21 Break the glass|Give me my next word!|I’d like to. It’s caught in one of my chimneys.'],
      ['02 Read the terms|Every word spoken for money in Lorn belongs to this delightful toy.|And every unlicensed mouth shall be stopped with soot.',
       '11 Remember the fire|They built you out of the houses they couldn’t save.|In that window there, see? A little hot bed with a little hot child asleep in it.',
       '20 Refuse payment|You can’t touch me now. I’ve given it all back.|Have you? I distinctly heard a cough in the cheap seats.'],
      ['01 Pass the toy round|Who wants to be mayor for a minute?|A little gentler, please. There are people in here.',
       '10 Take out a patent|One voice. Just one voice I can count on for the rest of my life.|You may have the town crier. Half days on Sundays.',
       '22 Pull out the wick|One breath now. All together!|I AM THE CITY OF LORN AND I AM GOING OUT.']
    ]
  }
}

const endings = [
  ['commons','A city in common','The model goes round on its little velvet cushion. Between shows the youngest child present is to keep it. That first winter there are seven new words for snow.','Every house starts with 1 favour in each bank.'],
  ['patent','A patent in perpetuity','On a lead seal you see your own tongue in high relief. A hawker tries to sell oranges outside. For one terrible second you can taste the fruit. Then Orris takes the seal away and puts it in the cashbox.','Double your share of every gate.'],
  ['wick','The city goes out','All the soot comes out of all the chimneys in a single ball. For a moment there is a second sun over Lorn, a small dark one that remembers everything anybody has ever said. Then it rains for three days.','Every performance starts with two extra breaths.']
]
const actors = [
  {
    name:'Orris', trade:'Orris, a carpenter with stage fright', cue:'Drop the scenery',
    entry:'“I can do a perfectly good old man from the ankles down.” Orris steps behind a screen. When the feet come out again they’re feeling for a pair of bedroom slippers in a house that burned down fifty years ago.',
    wish:'Win the pit with Orris at the inn.',
    reward:'All three banks hear wit as well as your delivery, once per show.',
    story:'At the inn somebody calls out “Dad?” The big feet stop. “I was waiting,” says Orris, quite clearly, “until I could send something home.” A fat ostler walks across the room and puts his head in the old man’s lap. Later they work out a way of dropping the whole set on top of you without doing you any harm.',
    play:'Orris leans one elbow on a perfectly solid wall. In a series of small and very deliberate stages the house falls in.'
  },{
    name:'Hip', trade:'Hip, a retired mourner', cue:'Lend you a breath',
    entry:'Hip carries a little book of names. “Twenty years of paid mourning. I put in a tick by anyone who made me cry on my own account. I’ve promised myself I’ll do a play for every tick.” There are two.',
    wish:'Win the boxes with Hip at Stillwater.',
    reward:'Take three extra breaths once per show.',
    story:'One of the two is down by the landing. Hip points. “You bought me an apple. I was nine years old. I’d lost my way in town.” The dead woman nods. They keep it up for a long time, each remembering her own little kindness to the other. When Hip comes back she teaches you to speak on the intake of breath.',
    play:'Hip stands so close that the little breath she takes seems to fill your own lungs.'
  },{
    name:'Sedge', trade:'Sedge, a boy who plays queens', cue:'Order an ovation',
    entry:'Sedge can put a whole court of people in the wrong by the way he eats a boiled egg. It takes him half an hour to do it. His ambition is to play an egg and have the audience supply the queen.',
    wish:'Win the gods with Sedge at court.',
    reward:'Give the least convinced bank 4 favour once per show.',
    story:'The pages peel Sedge. Under the white cloth is a yellow doublet, and under the doublet the hairless, pathetically folded wings of a new bird. One page puts out a finger for him to perch on. From the end of the colonnade comes the unmistakable sound of the queen blowing her nose.',
    play:'A slow turn of the head from Sedge. The holdouts leap to their feet as if a hot iron had touched the bench.'
  }
]
const gestures = [
  ['You wait for the last possible moment to discover your own nose.','You turn confidentially to an empty chair.','You let the audience see the lie before your partner does.'],
  ['You find a loose thread and wind it round one finger until it hurts.','You try to clear your throat and fail.','You reach across the little space between you and stop an inch short.'],
  ['You put one foot on the rail, claiming the whole house.','You speak very softly, with both hands flat on the table.','You pitch the last word at the furthest beam in the roof.']
]
const responses = [
  ['A short bark of laughter. Then a second one, much louder.','Someone has to sit on the boards and hold his sides.','A fan snaps shut on a runaway snort.'],
  ['A hand goes to a mouth.','Somebody helps a stranger find a handkerchief.','You can hear the little wet clicks of people swallowing.'],
  ['Three hard knocks on the rail.','A shout goes up. “Go on!”','A woman takes out one hatpin and holds it like a dagger.']
]
const split = str=>({notes:[+str[0],+str[1]], parts:str.slice(3).split('|')})
function reportBook(p) {
  const q=cases[p.district],scenes=q.turns.flatMap(([who,question,answers],i)=>{
    if(i===p.omit)return []
    const pair='|'+question.replace(/^“|”$/g,'')+'|'+answers[p.answers[i]][2]
    return [['02 Play the absurdity'+pair,'11 Let them hear the cost'+pair,'20 Force an admission'+pair]]
  })
  return {name:'As entered · '+q.title,roles:['Question','Your words'],scenes,
    curtain:'A desk and a tin jug. The actors put on their coats in view of the audience. The clerk rises to read the minutes. '+q.open}
}
const script = p=>p.source==='report'?reportBook(p):p.source==='glass'?glassBook(p):p.source==='original'?handwritten(p):folios[p.source]
const title = p=>script(p).name+(p.deed?' — '+p.deed.title:'')
// A few deeds supply eyewitness accounts. Other milestones use the
// inscription and the stock lines, so new adventures work out of the box.
const witnesses = {
  'core:window':[
    'Rue only went out to cut a tree.',
    'Kit was seven. Rue still thought she had a baby.',
    'I opened the door in the wood once.'
  ],
  'core:home':[
    'The woodcutters could have split you into kindling.',
    'The woodcutters came home. Why can’t I?',
    'Give me an axe. I’ll bring you home in pieces.'
  ],
  'atlas:finish':[
    'At which end of a mile would you say I stood?',
    'I measured all that country. I couldn’t tell you now how far it was to my own door.',
    'Pass me the chain. I’ll show you a way to pull the sky down.'
  ],
  'heist:returned1':[
    'Liska could have played me, you know. Quite the face for it.',
    'I’d forgotten what a face costs until I saw hers coming back.',
    'Look at the marks where they fixed your face on! I know what they’re worth.'
  ],
  'heist:sold1':[
    'I know a fellow who’ll pay good money for that face.',
    'Sometimes I see through your head the way I could through Liska’s.',
    'I sold one face already. What makes you think I’ll spare yours?'
  ]
}
function couplet(p,i,k) {
  if(p.source==='original')return customLines(p,i)
  const pair=split(script(p).scenes[i][k])
  if(p.deed && i===1 && witnesses[p.key]) pair.parts[1]=witnesses[p.key][k]+' '+pair.parts[1]
  return pair
}
const passage = (p,i)=>couplet(p,i,p.cuts[i])
const copyLines=p=>indices.flatMap(i=>{
  const {notes,parts}=passage(p,i)
  return notes.map((k,j)=>[k,parts[j+1].slice(0,120)])
})
const lines = p=>p.cuts.flatMap((_,i)=>{
  const {notes,parts}=passage(p,i)
  return notes.map((note,k)=>{
    const who=p.source==='report'&&!k?cases[p.district].turns[i+Number(i>=p.omit)][0]:script(p).roles[k]
    const cue=p.directions&&!k?'['+p.directions[i]+'] ':''
    return {note,text:cue+who+' — “'+parts[k+1]+'”'}
  })
})
const read = p=>[title(p),script(p).curtain,...lines(p).map(l=>l.text)].join('\n\n')
const register = f=>Object.keys(f.residents)
const success = (g,i)=>g.scores[i]>=g.targets[i]
const wins = g=>indices.filter(i=>success(g,i))
const low = g=>indices.reduce((a,b)=>g.scores[a]-g.targets[a]<=g.scores[b]-g.targets[b]?a:b)
const stamp = g=>g.site===g.play.source || ['deed','report'].includes(g.play.source)||glassLocal(g)||(g.play.source==='original'&&g.play.town===g.site)
// Each town keeps a prompt book for its last success with each story.
// Memoirs share a script even if the inscription changes. For minutes the
// omitted exchange can shift later scenes. Store only scene and cue numbers.
const bill = (site,p)=>site+':'+p.source+(p.source==='report'?p.district:glassBill(p))
const sceneKey = (p,i)=>p.source==='original'?inkKey(p,i):p.source==='glass'?glassKey(p,i):String(i+Number(p.source==='report'&&i>=p.omit))+p.cuts[i]
function remembered(f,site,p){
  const last=f.books?.[bill(site,p)]
  if(!last)return []
  return p.cuts.flatMap((_,i)=>last[i][0]===sceneKey(p,i)?last[i].slice(1):['',''])
}
const voice = tones=>[...tones].map(k=>mood[k]).join(' over ')
const scoreLine = notes=>notes.map(n=>n?[...n].map(k=>sign[k]).join(''):'–').join(' ')
const leading = f=>actors[f.actor]
const list = c=>Object.entries(c.state.marks).filter(([k])=>!k.startsWith('stage:')).reverse()
const group = 'The Borrowed Ladder'
const edit = 'Writing table'
const act = 'On stage'
const places = Object.keys(houses)
const route = 'Company wagon'
const start = ['go:green','go:market','go:quay','go:free','stage:found']
const S = (...keys)=>keys.map(k=>'stage:'+k)
const compose = (name,a,b,d)=>S('write',name,'cut'+a,'cut'+b,'cut'+d)

function open(c,solo=false) {
  const f=c.f, h=houses[c.at], play=f.play
  const g=f.live={
    site:c.at,play,actor:f.actor,beat:0,used:false,armed:false,
    breath:3+(f.rehearsed?2:0)+(f.ruling===2?2:0)+(c.rank('heart')>=4?1:0)+Math.min(2,projection(c)),
    scores:indices.map(i=>(f.ruling===0?1:0)+(f.invite===i?2:0)),
    wants:h.wants.map(row=>row.split('').map(Number)), targets:[...h.need], log:[],
    known:remembered(f,c.at,play)
  }
  // Only one seat goes off book. All six requests are visible up front.
  const i=c.rand(3), j=c.rand(6)
  g.wants[i][j]=(g.wants[i][j]+1+c.rand(2))%3
  if(stamp(g)) g.scores=g.scores.map(n=>n+1)
  if(play.source==='trial') g.targets=g.targets.map(n=>n+2)
  if(play.source==='report')g.targets=g.targets.map(n=>n+1)
  if(solo){
    g.solo=true;g.hats=0;g.actor=-1
  }else if(f.residents[c.at])g.scores[g.actor]++
  f.invite=null
  if(!solo)f.rehearsed=false
  f.menu=''
  if(solo){
    c.log(title(play)+' · Dobbin in both parts. '+script(play).curtain+'\n\n“The trick is to come on while I’m still going off.” Dobbin sets three hats on the legs of an upturned stool. “You do the hats. Mind the pins. I shall be coming at you quite fast.”')
    return
  }
  c.log(title(play)+' with '+leading(f).name+' at '+h.spot.toLowerCase()+'. '+script(play).curtain+
    (play.deed?'\n\n“'+play.deed.title+'.” Day '+(1+Math.floor(play.deed.hour/24))+'. The mason has put in every letter.':'')+
    '\n\nA party of '+h.crowd[i].toLowerCase()+' have arrived in a curious mood. Watch them on line '+(j+1)+'.'+
    (g.known.some(Boolean)?'\n\n'+(f.sold?.[bill(g.site,play)]?'The agent’s daughter has brought her own stool. She knows both parts.':'Half the front row have brought copies.')+' Repeat a familiar delivery to let them carry the line. You recover a breath but earn only 1 base favour on a match.':''))
}

function review(c,g) {
  const f=c.f, h=houses[g.site], won=wins(g), n=won.length
  const partner=actors[g.actor], memoir=g.play.source==='deed'
  const gate=([0,2,6,10][n]+(memoir&&n>=2?2:0))*(f.ruling===1?2:1)+(g.cut&&n>=2?8:0)
  f.live=null
  f.last={...g,gate}
  if(n>=2){
    f.books??={}
    f.books[bill(g.site,g.play)]=indices.map(i=>[sceneKey(g.play,i),...g.log.slice(2*i,2*i+2).map(l=>l.tones.join(''))])
  }
  f.runs++
  c.give('coin',gate)
  c.xp(n>1?'heart':'guile',n||1)
  c.log(['A chair scrapes. The sound of a man counting chairs. That is the whole of your applause.',
    'Your admirers have brought you a loaf. There’s a thumbprint in the crust for every one of them. “You’ll have to eat it yourself,” says the baker. “There was some talk of having it framed.”',
    'A man in the aisle has been trying to leave for the last five minutes. Every time you come out to take another bow they pick him up and carry him back.',
    'One great roar. In the middle of it you notice a woman still sitting, very still, on the edge of her seat. She’s waiting to see what you’ll do next.'][n]+
    '\n\n'+indices.map(i=>h.crowd[i]+' '+g.scores[i]+'/'+g.targets[i]).join(' · ')+'. Your share after wages is '+gate+' coin.')
  if(n===1) c.give('bread')
  if(g.solo){
    if(n>=2){
      c.log('Dobbin comes out to take a bow. Half the house are still calling for the other girl. She goes off and comes back holding her own hand.')
      if(c.mark('solo','Put Dobbin on in both parts'))c.log('“I’ve left you a copy of mine,” she says. “Mind you give the girls the same size writing on the bill.” Look for Eleven on Thursday at the writing table.')
    }else c.log('Dobbin counts the hats on the stool. “Three,” she says. “Well, at least we’ve got everybody out.”')
  }
  if(g.cut){
    if(n>=2)c.mark('whitewash','Made a success of the censor’s four-line play')
    c.log(n>=2?'Eight coin of that came from the two men with the brushes. Outside, a child who saw the rehearsal is doing the missing scene alone on the steps.':'The two men with the brushes leave at the interval. There is no fee for a play nobody wants to see.')
  }
  if(n===3) {
    c.give('stageTicket')
    c.mark('house','Brought down the house at '+c.place(g.site).name)
    c.log('All three banks stand. A carter offers you a free ride to any stage on the circuit.')
  }
  if(n>=2 && memoir) {
    c.give('stageBook')
    c.mark('memoir','Played opposite your own monument')
    c.log('A bookseller offers you the first copy, still damp in the folds. Sell it to a different audience or put it in a cheaper edition.')
  }
  if(n>=2&&g.play.source==='report'){
    const k=g.play.district
    c.mark('report','Brought the district minutes to the public stage')
    if(c.mark('report'+k,'Read the public record of '+cases[k].title)){
      c.log('Halfway down the aisle a man is still on his feet. “You left out the bit with '+cases[k].turns[g.play.omit][0]+'. I was there.” The clerk takes his name while the rest make room for him to sit down. You have a second record for the public examination.')
      c.give('stageBook')
    }
  }
  if(!g.solo && success(g,g.actor) && ['inn','still','court'][g.actor]===g.site && !f.friends[g.actor]){
    f.friends[g.actor]=true
    c.mark('friend'+g.actor,'Earned '+partner.name+'’s trust')
    c.log(partner.story+' '+partner.reward)
  }
  if(n>=2 && !f.residents[g.site] && stamp(g)) {
    f.offer=g.site
    c.log(f.sold?.[bill(g.site,g.play)]?'Dobbin is at the stage door taking names on the seat of her stool. “They want a company of their own. I’ve got three people for every part except the back legs of a horse. How long can you stay?”':
      'You ask the crowd at the stage door what they’d put on if they had a company of their own. Somebody turns your bill over and writes “'+h.project+'”. By the time you get it back it’s a petition. You can help them put it into effect or sell the rights to the play.')
  }
  if(g.play.source==='trial' && n>=2 && f.ruling===null) {
    const [key,name,story,benefit]=endings[g.play.cuts[2]]
    f.ruling=g.play.cuts[2]
    c.mark(key,name)
    c.give('stageMask')
    c.log('The little model in the tobacconist’s window turns to watch the curtain call. The magistrate’s clerk has taken down your last scene word for word. By the old law of Lorn a public judgment on the seventh stair must be put into effect.\n\n'+story+' '+benefit+'\n\nIn the morning there’s a mask of your face in the window, still talking.')
  }
}

// Preview and payment share the same rule, including all one-line interventions.
function plan(g,tones) {
  const note=lines(g.play)[g.beat].note
  const natural=tones.length===1 && tones[0]===note
  const familiar=g.known?.[g.beat]===tones.join('')
  const spend=familiar?-1:natural||g.prompt==='pass'?0:tones.length
  const hits=[...tones,...(g.armed?[0]:[]),...(g.shadow||[]),...(g.overture||[]),...(g.hand||[])]
  const gain=indices.map(i=>hits.includes(g.wants[i][g.beat])
    ? (familiar?1:2+Number(natural))+Number(g.actor===i && g.beat%2===1)+Number(g.prompt==='carry'):0)
  return {spend,gain,note}
}
function perform(c,tones) {
  const g=c.f.live,{gain,spend,note}=plan(g,tones),h=houses[g.site]
  const i=g.beat, partner=actors[g.actor].name
  const gesture=c.pick(gestures[tones[0]])
  const direction=spend<0?'The audience starts half a beat early. You let them finish and take a breath.':i%2?partner+' takes your cue. '+gesture:gesture
  const hit=indices.filter(k=>gain[k])
  let text=direction+(tones.length>1?' Underneath it the '+mood[tones[1]]+' comes through.':'')+
    '\n\n'+lines(g.play)[i].text+'\n\n'
  if(g.shadow)text+='On the wall Bird plays the line before it, a fraction out of time. '
  if(g.hand){text+='Dobbin signs in '+voice(g.hand)+'. ';g.hand=null}
  if(g.overture?.length)text+='A borrowed '+voice(g.overture)+' from the Yacht. '
  if(g.picture){g.overture=g.coda;g.coda=[]}
  if(hit.length) {
    text+=hit.map(k=>h.crowd[k]+' +'+gain[k]).join(' · ')+'. '+c.pick(responses[g.wants[hit[0]][i]])
  } else text+=c.pick(['The cheap seats have begun to count the candles.','From the darkness a small voice asks when it starts.','A long, leisurely search for a dropped coin.'])
  g.log.push({tones,note,gain,shadow:g.shadow||null})
  g.shadow=null
  g.scores=g.scores.map((v,k)=>v+gain[k])
  g.breath-=spend
  g.armed=false
  g.prompt=''
  g.beat++
  c.log(text)
  if(g.beat===6) review(c,g)
}

function secondFace(c,add,g){
  const group='The Second Face'
  if(g.bird)return
  if(c.done('library:stage')&&g.beat){
    const tones=g.log.at(-1).tones
    add('shadow','Give Bird the previous line',{group,hours:0,cost:g.site==='free'?{}:{oil:1},
      hint:'Add '+voice(tones)+' to the next delivery for matching, even across scenes. Once per show. The lamp in Lorn is free.'},()=>{
      g.bird=true
      g.shadow=tones
      c.log('The shadow at your feet puts a finger to its lips. It has the last words all ready in its mouth.')
    })
  }
  if(c.done('library:mask')){
    for(const i of [0,2])add('seats'+i,'Exchange the boxes with the '+seats[i].toLowerCase(),{group,hours:0,
      hint:'Bird slips the usher a royal order. Swap all remaining tastes between these rows, keeping favour and targets in place. Once per show.'},()=>{
      g.bird=true
      for(let j=g.beat;j<6;j++){
        const old=g.wants[i][j]
        g.wants[i][j]=g.wants[1][j]
        g.wants[1][j]=old
      }
      c.log('Bird tips a crown sideways at the usher. A great scraping of feet in the dark. When the lights come back a man who paid for a very good seat is sharing a bench with a basket of onions.')
    })
  }
  if(g.beat===2&&c.done('library:laugh')&&!c.state.flags.library?.due?.play&&!['trial','report'].includes(g.play.source)&&!g.armed&&!g.prompt&&!g.overture?.length&&!g.hand){
    add('whitewash','Let the censor strike the middle scene',{group,hours:0,
      hint:'Skip both lines for no breath or favour. Still win two rows and the censor adds 8 coin to the gate.'},()=>{
      g.cut=true
      for(const line of lines(g.play).slice(2,4))g.log.push({tones:[],note:line.note,gain:[0,0,0]})
      g.beat=4
      c.log('They put a white cross on each of the two pages. It takes the paint a moment to soak in. You can see the desk through the paper where the names of the speakers used to be.')
    })
  }
}

function stageActions(c,add) {
  const f=c.f,g=f.live
  if(g.solo&&g.site===c.at){
    signature(c,add,g)
    soloActions(c,add,g,lines(g.play),mood,seats,plan,review)
  }else if(g.site===c.at) {
    signature(c,add,g)
    guestCue(c,add,g)
    secondFace(c,add,g)
    for(const tones of [[0],[1],[2],[0,1],[1,2],[2,0]]) {
      const {gain,spend}=plan(g,tones)
      const hint=(spend<0?'Audience joins in. +1 breath. ':spend?spend+' breath. ':g.prompt==='pass'?'Free. ':'As written. ')+indices.map(i=>seats[i]+' +'+gain[i]).join(' · ')
      add('play'+tones.join(''),(g.beat%2?'Cue ':'Play ')+tones.map(i=>mood[i]).join(' over '),
        {group:act,hint,hours:0,disabled:spend>g.breath?'Short of breath':''},()=>perform(c,tones))
    }
    const actor=actors[g.actor]
    if(!g.lesson){
      const direct=(id,label,hint,fn)=>add(id,label,{group:'Working the house',hours:0,hint:hint+' One intervention per show.'},()=>{
        g.lesson=true
        fn()
      })
      if(c.rank('heart')>=3||trained(c,1)||c.done('heist:returned2')) direct('quiet','Wait for silence','Add 1 to every match on this line.',()=>{
        g.prompt='carry'
        c.log('A baby cries in the pit. You take a seat on the edge of the boards and wait. Nobody has the heart to tell the mother to go outside. When the baby has finished, you have them.')
      })
      if(c.rank('guile')>=3||trained(c,2)||c.done('mask:mile')) direct('pass','Pass the line down','Deliver the next line in any style for no breath.',()=>{
        g.prompt='pass'
        c.log('You let one of the apprentices in the front row catch you moving your lips. He fills in the missing words with considerable satisfaction.')
      })
      if(c.rank('lore')>=4||trained(c,3)||c.done('school:graduate')) direct('prompt','Go back to the source','All three banks now want this line as written.',()=>{
        g.prompt='source'
        const l=lines(g.play)[g.beat]
        for(const row of g.wants)row[g.beat]=l.note
        c.log('You tell them what was happening to the person who first said these words. Somebody repeats the last bit for the people in the passage. They want to hear the line again in the original voice.')
      })
      if(g.beat&&g.log.at(-1).tones.length&&!g.log.at(-1).gain.some(Boolean)&&(projection(c)||trained(c,0)))direct('throw','Call out the lost line','Reclaim a complete miss. Add 2 to every bank.',()=>{
        g.scores=g.scores.map(n=>n+2)
        c.log('This time the far wall throws it back. Two heads turn in the passage. You have their attention again.')
      })
    }
    if(!g.used&&f.friends[g.actor]) add('trick',actor.cue,{group:act,hours:0,hint:actor.reward},()=>{
      g.used=true
      if(!g.actor) g.armed=true
      if(g.actor===1) g.breath+=3
      if(g.actor===2) g.scores[low(g)]+=4
      c.log(actor.play)
    })
  }
  add('abandon','Cancel the performance',{group:act,hours:0,hint:'Lose the gate. Keep the script.'},()=>{
    f.live=null
    c.log('They lower the curtain on the empty stage. Somebody in the front row asks for his onion back.')
  })
}

function book(c,play) {
  const f=c.f
  f.play=play
  f.rehearsed=false
  f.menu='desk'
  f.draft=null
  c.log(read(play))
}

function backstage(c,add) {
  const f=c.f, p=f.play, venue=houses[c.at]
  if(f.menu==='reels'||f.menu==='inquest')return onFire(c,add)
  const option=(id,label,fn,hint='',disabled='',section=group)=>add(id,label,{hours:0,hint,disabled,group:section},fn)
  const page=(id,label,menu,hint='',section=group)=>option(id,label,()=>{
    f.menu=menu
    c.log(hint||label+'.')
  },hint,'',section)
  if(f.menu!=='desk') page('back','Back to company','desk','Return to the booking desk.',edit)
  if(f.menu==='studies'){
    for(const [i,p] of Object.entries(c.state.flags.playhouse?.books||{})){
      option('study'+i,p.name+' · '+p.roles[1],()=>book(c,structuredClone(p)),read(p),'','Understudies')
    }
    return
  }
  if(f.menu==='writeOwn')return writeActions(c,add,book,copyLines)
  if(['lamp','glassShelf','guests'].includes(f.menu))return lanternActions(c,add,book)
  if(f.menu==='sources') {
    if(venue&&(c.done('stage:solo')||f.lastFire>=0)){
      const play=birthday(f,c.at)
      option('birthday','Eleven on Thursday · Dobbin’s own play',()=>book(c,play),read(play)+'\n\nA complete original. Local here. Replaces the working copy.','',edit)
    }
    for(const k of places) if(f.sources[k]) option(k,folios[k].name,()=>{
      f.draft={source:k,cuts:[]}
      f.menu='cut'
      c.log(folios[k].curtain)
    },c.place(k).name+'. '+folios[k].curtain,'',edit)
    page('memoir','Adapt one of your deeds','deeds','Choose a deed from your journal. A true story counts as local anywhere.',edit)
    c.state.flags.speech?.ledger?.forEach((record,district)=>{
      if(record?.length===4)option('minutes'+district,cases[district].title,()=>{
        f.draft={source:'report',district,answers:[...record],cuts:[],omit:0}
        f.menu='minutes'
        c.log('Three exchanges will fit on the bill. Choose the one to leave out. You play the questioners. Your partner will speak the very words you used at the meeting.')
      },'Stage your own answers. Every bank needs one more favour. A successful show helps at the inquiry.','','Minutes of the day committee')
    })
    if(register(f).length>=3&&f.ruling===null) option('trial',folios.trial.name,()=>{
      f.draft={source:'trial',cuts:[]}
      f.menu='cut'
      c.log('A writ from the tobacconist. The model city claims the rights to every paid performance in Lorn. Three resident companies have applied for a hearing by play. The magistrate will accept a verdict from two banks on the seventh stair. Your last scene will become law.')
    },'Challenge the model’s monopoly in Lorn. The last scene decides the new law.','','Public hearing')
    return
  }
  if(f.menu==='minutes'){
    cases[f.draft.district].turns.forEach(([who,q],i)=>option('omit'+i,'Omit '+(i+1)+' · '+who,()=>{
      f.draft.omit=i
      f.menu='cut'
      c.log(script(f.draft).curtain)
    },q,'',edit))
    return
  }
  if(f.menu==='deeds') {
    const entries=list(c)
    entries.slice(f.offset,f.offset+5).forEach(([key,deed],i)=>option('deed'+i,deed.title,()=>{
      f.draft={source:'deed',deed:{title:deed.title,hour:deed.hour},key,cuts:[]}
      f.menu='cut'
      c.log(folios.deed.curtain+' “'+deed.title+'.”')
    },'Day '+(1+Math.floor(deed.hour/24))+'.','','Book of deeds'))
    if(f.offset>0) option('newer','Newer deeds',()=>{f.offset-=5;c.log('You turn back five places.')})
    if(f.offset+5<entries.length) option('older','Older deeds',()=>{f.offset+=5;c.log('You turn to an earlier leaf.')})
    return
  }
  if(f.menu==='cut') {
    const d=f.draft, i=d.cuts.length
    indices.forEach(k=>{
      const {notes,parts}=couplet(d,i,k)
      const verdict=d.source==='trial'&&i===2?' '+endings[k][1]+'. '+endings[k][3]:''
      const old=venue&&remembered(f,c.at,{...d,cuts:[...d.cuts,k]}).slice(-2)
      add('cut'+k,parts[0]+' ('+notes.map(n=>sign[n]).join(' ')+')',{group:edit,hours:i===2?1:0,
        hint:'“'+parts[1]+'” / “'+parts[2]+'”'+verdict+(old?.some(Boolean)?' They remember '+scoreLine(old)+' here.':'')},()=>{
        d.cuts.push(k)
        if(i===2) {
          book(c,d)
          c.xp('lore')
        } else c.log('“'+parts[1]+'”\n\n“'+parts[2]+'”')
      })
    })
    if(i) option('undo','Strike the last scene',()=>{d.cuts.pop();c.log('Orris draws a line through the offending passage.')},'','',edit)
    return
  }
  if(f.menu==='cast') {
    actors.forEach((a,i)=>option('cast'+i,a.trade,()=>{
      f.actor=i
      f.menu='desk'
      c.log(a.entry+' '+(f.friends[i]?a.reward:a.wish))
    },seats[i]+' +1 on every reply that lands. '+(f.friends[i]?a.reward:a.wish),'','Casting'))
    return
  }
  if(f.menu==='shelf') {
    if(f.last) option('review','Read the last prompt book',()=>{
      const g=f.last
      c.log(title(g.play)+' at '+c.place(g.site).name+' · '+g.gate+' coin\n\n'+
        lines(g.play).map(({text},i)=>{
          const {tones,note,gain,shadow}=g.log[i]
          if(!tones.length)return text+'\nStruck by the censor.'
          return text+'\n'+mood[note]+' → '+voice(tones)+(shadow?' with Bird’s '+voice(shadow):'')+' · '+indices.map(k=>seats[k]+' +'+gain[k]).join(', ')
        }).join('\n\n'))
    },'Compare the script with the deliveries and favour earned.','','Repertory')
    indices.forEach(i=>{
      const old=f.shelf[i]
      if(p) option('save'+i,'File in slot '+(i+1),()=>{
        f.shelf[i]=structuredClone(p)
        f.menu='desk'
        c.log('Hip puts a ribbon round the leaves and writes the title on the spine.')
      },old?'Replaces '+title(old)+'.':'Empty slot.','','Repertory')
      if(old) option('load'+i,'Read '+(i+1)+'. '+title(old),()=>book(c,structuredClone(old)),'Replaces the working copy.','','Repertory')
    })
    return
  }
  if(f.menu==='road') {
    for(const k of places) if(c.at!==k) add('ride'+k,c.place(k).name,{group:route,cost:{stageTicket:1},hours:1},()=>{
      c.move(k)
      f.menu='desk'
      c.log('You hold the moon on your lap all the way to '+c.place(k).name+'. Two little stagehands sleep in the hollow of it.')
    })
    return
  }
  page('pack','Pack up the desk','','Put the sides away. Your working copy travels with you.')
  option('write',p?'Write a replacement play':'Write a play',()=>{
    f.menu='sources'
    f.offset=0
    c.log('Choose a story. You’ll write three scenes, two lines apiece. Each letter costs you nothing to play as written. W for wit, G for grief, F for fire. You can change delivery on the night.')
  },'Choose a local story or dramatise a deed. File the current play first if you want to keep it.')
  page('players','Cast the second part','cast','Your partner can win over one bank more easily. You always take the first part.')
  if(f.runs||c.done('playhouse:farce'))page('lamp','Join Dobbin at the double lantern','lamp','Thread six glass pictures for two audiences. Each reads a different poem, one backwards through the strip.','The agent’s daughter')
  if(f.lit)option('reels','Reconstruct the theatre fire',()=>reboot(c),'Rewind three lives separately. Get the players onto the roof of the first theatre.','','The agent’s daughter')
  if(c.done('stage:rescue')&&(venue||f.document||f.play?.source==='original'))page('writeOwn','Write an original play','writeOwn','Name the players, write their speeches and direct each line.','The agent’s daughter')
  if(photos(c))page('guests','Cast a pair from the Yacht','guests','Use a night photograph to bring two guest players on for two lines.', 'The agent’s daughter')
  if(Object.keys(c.state.flags.playhouse?.books||{}).length)page('studies','Stage an understudy’s notebook','studies','Replace the working copy with a play written on the road. Local in Lorn.','The agent’s daughter')
  if(p||f.shelf.some(Boolean)) page('shelf','Manage repertory','shelf','Store up to three plays. Reading one puts it on the bill.')
  if(p) {
    option('read','Read the working copy',()=>c.log(read(p)))
    if(!f.rehearsed) add('practice','Rehearse the crossings',{group,hours:2,hint:'Two extra breaths on opening. Rewriting loses rehearsal.'},()=>{
      f.rehearsed=true
      c.log('One of you has to cross the stage, turn and sit just as the other rises. On the fifth attempt it comes off and you can feel the air move between you.')
    })
  }
  if(c.has('stageTicket')) page('road','Hire the company wagon','road','A ticket buys a ride to any stage.')
  if(venue) {
    const booking=venue.spot
    if(!f.sources[c.at]) add('listen','Collect the local story',{group:booking,hint:'Learn '+folios[c.at].name+'. Local plays start with 1 favour everywhere in this house.'},()=>{
      f.sources[c.at]=true
      c.log(venue.listen+'\n\nA title occurs to you. '+folios[c.at].name+'.')
    })
    if(p) {
      const trial=p.source==='trial'
      if(p.dobbin||f.sold?.[bill(c.at,p)]||p.source==='original'&&f.lastFire>=0)
        add('solo','Give Dobbin both parts',{group:booking,hours:2,
          hint:'Play three pairs of lines using three hats. Uses planted friends. Saves rehearsal. No regular partner, breath or company tricks.'},()=>open(c,true))
      add('open',trial?'Call the public hearing':'Raise the curtain',{group:booking,hours:2,
        disabled:trial?(f.ruling!==null?'The law is settled.':c.at!=='free'?'The hearing must be in Lorn.':''):'',
        hint:'Play six lines. Win two banks to succeed, all three for free passage. '+(trial?'Each bank needs 2 more favour.':!f.residents[c.at]?'A local success or memoir can found a resident company.':'Your residents cheer for '+leading(f).name+'.')},()=>open(c))
      if(f.invite===null) for(const i of indices) add('invite'+i,'Plant friends in the '+seats[i].toLowerCase(),
        {group:booking,cost:{coin:2},hours:0,hint:'Start the next show with 2 extra favour there.'},()=>{
          f.invite=i
          c.log('Two old hands at the game, each with a different hat for every town. They’ll be there whenever you open.')
        })
    }
    if(f.residents[c.at]&&c.hour>=f.residents[c.at].due) add('share','Take the local dividend',{group:booking,
      hint:'One '+c.item(venue.goods).name.toLowerCase()+' and a wagon ticket every three days. No stockpiling.'},()=>{
        f.residents[c.at].due=c.hour+72
        c.give(venue.goods)
        c.give('stageTicket')
        c.log('The amateurs insist on paying you in kind. '+venue.after)
      })
    if(c.has('stageBook')&&c.at!==f.printedAt) add('sell','Sell a signed first edition',{group:booking,cost:{stageBook:1},hint:'6 coin. Another town will buy the next one.'},()=>{
      f.printedAt=c.at
      c.give('coin',6)
      c.log('They ask you to put “To my dearest enemy” on the flyleaf. Six coin and a request for discretion.')
    })
    if(c.has('stageBook')&&!f.print) add('print','Set the book in cheap type',{group:booking,cost:{stageBook:1,ink:1},
      hint:'Ten coin and a wagon ticket in one day.'},()=>{
        f.print={site:c.at,due:c.hour+24}
        c.log('The printer wants to know if you can knock a couple of letters off your name. She’s short of capitals.')
      })
  }
}

function usual(h){
  return h.spot+'. Usual tastes by line (one letter will change). W wit, G grief, F fire.\n'+indices.map(i=>seats[i]+' · '+h.crowd[i]+' · '+[...h.wants[i]].map(n=>sign[+n]).join(' ')+' · need '+h.need[i]).join('\n')
}
function companyScene(c) {
  const f=c.f,h=houses[c.at],g=f.live
  if(g) {
    if(c.at!==g.site) return
    if(g.solo){
      const score='Script · '+lines(g.play).slice(g.beat).map(l=>sign[l.note]).join(' ')+
        (g.known?.some(Boolean)?'\nRemembered · '+scoreLine(g.known.slice(g.beat)):'')+
        '\n'+indices.map(i=>seats[i]+' · '+h.crowd[i]+' '+g.scores[i]+'/'+g.targets[i]+(success(g,i)?' ✓':'')+' · '+g.wants[i].slice(g.beat).map(k=>sign[k]).join(' ')).join('\n')
      return soloScene(g,lines(g.play),mood,score)
    }
    const cue=lines(g.play)[g.beat]
    return title(g.play)+' · '+(g.beat+1)+'/6 · '+(g.beat%2?actors[g.actor].name:'You')+' · '+g.breath+' breath'+(g.armed?' · wit added':'')+(g.shadow?' · Bird adds '+voice(g.shadow):'')+
      '\n\n'+cue.text+' ('+mood[cue.note]+')\n\nScript · '+lines(g.play).slice(g.beat).map(l=>sign[l.note]).join(' ')+'\n'+indices.map(i=>seats[i]+' · '+h.crowd[i]+' '+g.scores[i]+'/'+g.targets[i]+(success(g,i)?' ✓':'')+' · '+g.wants[i].slice(g.beat).map(k=>sign[k]).join(' ')).join('\n')+
      (g.known?.[g.beat]?'\nThey remember '+voice(g.known[g.beat])+'. Repeat it for 1 base favour per match and recover a breath.':'')+
      '\n\nEach row wants the leftmost letter next. W wit, G grief, F fire. Fresh matches give 2 favour, 3 as written. '+actors[g.actor].name+' adds 1 on a matching reply in the '+seats[g.actor].toLowerCase()+'. Win two rows.'
  }
  if(f.offer) return c.at===f.offer?'The cast are waiting on your decision. A resident company will supply '+c.item(houses[f.offer].goods).name.toLowerCase()+' and passage every three days.':undefined
  if(['lamp','glassShelf','guests'].includes(f.menu))return lanternScene(c)
  if(f.menu==='reels'||f.menu==='inquest')return caseScene(c)
  if(f.menu==='writeOwn')return writeDesk(c)
  if(f.menu==='deeds'&&!list(c).length) return 'You have no recorded deeds yet. Earn a milestone outside the company to write your first memoir.'
  if(f.menu==='cut') {
    const p=f.draft
    return read(p)+'\n\nChoose scene '+(p.cuts.length+1)+' of 3. Your partner speaks second.\n'+(h?usual(h):'W wit, G grief, F fire.')
  }
  if(f.menu==='desk') {
    const known=h&&f.play?remembered(f,c.at,f.play):[]
    return [
      (f.play?title(f.play)+' · '+lines(f.play).map(l=>sign[l.note]).join(' '):'Nothing on the bill')+' · with '+leading(f).name+(f.rehearsed?' · rehearsed':'')+(f.invite===null?'':' · friends in the '+seats[f.invite].toLowerCase()),
      h?usual(h):'Book a performance at the inn, Lorn, the Red Cantons, Copper Delve, the Last Court or Stillwater.',
      f.showcase>=0?'Guests · '+pairs[f.showcase]+' from the Yacht.':'',
      known.some(Boolean)?'Remembered deliveries · '+scoreLine(known)+'. Repeat one for +1 breath and only 1 base favour per match. Change the delivery or rewrite a scene for full favour.':'',
      h&&!f.sources[c.at]?'Listen here to learn the local play.':'',
      h&&f.residents[c.at]?'Next dividend in '+Math.max(0,f.residents[c.at].due-c.hour)+' hours.':''
    ].filter(Boolean).join('\n\n')
  }
  if(f.residents[c.at]) return h.after
}

// In replays, search legal deliveries to win as many rows as possible.
// Zero-breath deliveries first, so a search usually stops very early.
function nextCue(c) {
  const g=c.f.live, notes=lines(g.play).map(l=>l.note)
  const choices=notes.map((n,j)=>{
    const cue=j===g.beat?g:{...g,beat:j,armed:false,prompt:''}
    return [...new Set([String(n),'0','1','2','01','12','20'])].map(tone=>({tone,...plan(cue,[...tone].map(Number))}))
  })
  let best=-1, choice
  function search(j,left,scores,first) {
    if(best===3) return
    if(j===6) {
      const n=indices.filter(i=>scores[i]>=g.targets[i]).length
      if(n>best){best=n;choice=first}
      return
    }
    for(const {tone,spend,gain} of choices[j]) {
      if(spend>left) continue
      search(j+1,left-spend,scores.map((x,i)=>x+gain[i]),first||tone)
    }
  }
  search(g.beat,g.breath,g.scores,'')
  return 'stage:play'+choice
}
const premiere = (i,trick=false)=>[S('invite'+i,'practice','open'),trick?S('trick'):[],Array(6).fill(nextCue)]
const straight=S('play0','play0','play0','play2','play0','play1')
const revival=[start,compose('free',0,0,0),S('open'),straight,S('rights','desk','open')]
const travel = k=>S('resident','share','road','ride'+k,'listen')
const hearing = [
  start,compose('free',0,0,0),S('shelf','save2'),premiere(2),
  travel('inn'),compose('inn',1,1,1),premiere(1),
  travel('vine'),compose('vine',2,1,0),premiere(2,true),
  S('resident','share','road','ridefree')
]
const bird=decision=>[
  'go:green','go:woods','go:fen','go:under','go:still','go:libHall','library:caseplay',
  'library:readplay2','library:cite0','library:readplay0','library:cite1','library:readplay1','library:cite2',
  decision==='censor'?['library:offerplay','library:auctionplay']:'library:print'+decision,
  'go:still','go:court','go:free','rest','rest',S('found'),compose('free',0,0,0),S('invite1','practice','open')
]

export default {
  id:'stage',title:group,needs:['library'],
  guide:{at:'free',text:'Found a touring company, adapt your deeds and run a double lantern for six different houses.'},
  items:{
    ...stageGear,
    stageSplice:{name:'Splicing knife',slot:'tool',tags:'metal tool knife',traits:{focus:2,craft:1},value:10,desc:'Holds two frames of a life together.'},
    stageCarbon:{name:'Strip of smoke',slot:'charm',tags:'art',traits:{fire:3,voice:1,stealth:2},value:22,desc:'A little square of roof. Three heads looking over the wall.'},
    stageTicket:{name:'Wagon ticket',tags:'paper',desc:'One ride to any stage. Book at the company desk.'},
    stageMask:{name:'Speaking likeness',slot:'head',tags:'art voice',traits:{speech:1,voice:2},desc:'Repeats the last scene of the hearing in Lorn in your voice. The lips are warm.'},
    stageBook:{name:'First edition',slot:'tool',tags:'paper art',traits:{lore:1,voice:1},value:6,desc:'Your exploits in six lines. Sell a signed copy or print a cheap edition at a touring stage.'}
  },
  init:()=>({sources:{},residents:{},friends:[false,false,false],runs:0,menu:'',shelf:[null,null,null],actor:0,ruling:null,invite:null,...newLantern(),...caseFile()}),
  scene:companyScene,
  actions(c,add) {
    const f=c.f
    if(!f.founded) {
      if(c.at==='free') add('found','Found a touring company',{hours:1,hint:'Write and act six-line plays. Take them to six stages or put your own deeds on the bill.'},()=>{
        f.founded=true
        f.menu='desk'
        f.sources.free=true
        c.mark('company','Founded the Borrowed Ladder')
        c.log('The old theatre on the seventh stair has burned down, the door is still locked and three actors are on the wrong side of it. You borrow a ladder. By the time the last of them is down you have a name for the company. Orris the carpenter will take the second part until you recast.\n\n'+houses.free.listen+'\n\nYou can write A Little Lower at the desk.')
      })
      return
    }
    if(f.live) return stageActions(c,add)
    if(f.offer) {
      const k=f.offer,h=houses[k]
      if(c.at===k) add('resident',h.project,{hint:'Found a resident company. Earn local goods and wagon tickets. Three companies can challenge Lorn’s theatre law.'},()=>{
        f.residents[k]={due:c.hour}
        f.offer=null
        f.menu='desk'
        c.mark(k,'The Borrowed Ladder at '+c.place(k).name)
        c.log(h.change+(register(f).length===3?'\n\nThe magistrate calls for a public hearing! Write The Licence to Smoke and put it on in Lorn.':''))
      })
      const key=bill(k,f.last.play)
      if(f.sold?.[key])add('defer','Leave the company for another night',{hours:0,hint:'The rights here are already sold. Another local success will renew the invitation.'},()=>{
        f.offer=null
        c.log('She folds up her stool. “Next time, then.”')
      })
      else add('rights','Sell the local rights',{hours:0,hint:'8 coin once per story in this town. Let Dobbin play both parts here. A later show can still found a company.'},()=>{
        f.offer=null
        f.sold??={}
        f.sold[key]=true
        c.give('coin',8)
        c.log((f.lastFire>=0?'Dobbin puts eight coin in your hand. “From my own takings,” she says. “I’ve bought both parts.”':'An agent in a very good coat gives you eight coin for the right to cast his daughter in both parts. “I’m Dobbin,” she says. “Have you got a stool?”')+' You can give her this story at the local desk.')
      })
      return
    }
    if(f.menu) return backstage(c,add)
    if(houses[c.at]) add('desk','Open the company desk',{hours:0,hint:'Write, rehearse or perform at '+houses[c.at].spot.toLowerCase()+'.'},()=>{
      f.menu='desk'
      c.log('Hip opens the little desk with a hairpin. She keeps the key in it for safety.')
    })
  },
  tick(c,from,to) {
    const f=c.f
    if(f.print && to>=f.print.due) {
      const k=f.print.site
      f.print=null
      c.give('coin',10)
      c.give('stageTicket')
      c.mark('press','The penny edition went into a second printing')
      c.log('A packet from '+c.place(k).name+'. Ten coin in royalties and a wagon ticket. A child has drawn spectacles on your portrait. All the copies are like that now.')
    }
  },
  journal(c) {
    const f=c.f
    if(!f.founded) return
    const n=register(f).length
    return [
      f.live?'Finish '+title(f.live.play)+' at '+c.place(f.live.site).name+'.':f.offer?'Settle the rights at '+c.place(f.offer).name+'.':'Stages at Lorn, the inn, the Red Cantons, Copper Delve, the Last Court and Stillwater.',
      f.ruling===null?n<3?n+'/3 resident companies. Win two banks with the local play or a memoir to found one.':'Write The Licence to Smoke and win two banks in Lorn.':endings[f.ruling][1]+'. '+endings[f.ruling][3],
      f.lastFire>=0?'Sign a line of your original plays for free.':f.lit?'Reconstruct the fire at the desk. '+count(f.witness)+'/6 witnesses recovered.':f.runs?'Dobbin is waiting by the double lantern.':'',
      f.print?'Royalties in '+(f.print.due-c.hour)+' hours.':''
    ].filter(Boolean).join(' ')
  },
  tests:[
    {name:'the fourth hand',steps:[start,compose('free',0,0,0),S('open'),straight,S('resident','lamp'),trail(0),'go:vine',trail(2),'go:green','go:inn',trail(1),'go:green','go:market','go:pass','go:mine',trail(3),
       'go:under','go:still',trail(5),'go:court',trail(4),S('back','reels'),take,S('rescue','verdict2','write','birthday','solo','signature','hat10','abandon','desk','writeOwn','title','word0','word1','word2','word1','word2'),{id:'stage:word0',answer:'Yes | no, possibly.'},S('puton','open','signature'),Array(6).fill(nextCue)],
       check:c=>c.done('stage:single')&&c.f.witness===63&&c.f.last.play.text[5][1]==='Yes | no, possibly.'&&c.f.last.signed},
    {name:'six lanterns',steps:[start,compose('free',0,0,0),S('open'),straight,S('resident','lamp'),
      trail(0),'go:vine',trail(2),'go:green','go:inn',trail(1),'go:green','go:market','go:pass','go:mine',trail(3),
      'go:under','go:still',trail(5),'go:court',trail(4),S('screens','glass9','open'),Array(6).fill(nextCue)],
      check:c=>c.done('stage:clear')&&c.f.last.play.source==='glass'&&c.f.last.play.town===4},
    {name:'Two actors and a shadow',steps:[bird('stage'),S('play01','shadow','play2')],
      check:c=>c.f.live.log[1].gain.every(n=>n>0)&&c.f.live.breath===2&&!c.f.live.shadow},
    {name:'The royal box',steps:[bird('mask'),S('play0','seats2','play2')],
      check:c=>c.f.live.log[1].gain[1]>0&&c.f.live.log[1].gain[2]===0},
    {name:'The four-line play',steps:[bird('censor'),S('play01','play01','whitewash','play0','play1','rights','desk','shelf','review')],
      check:c=>c.done('stage:whitewash')&&c.f.last.gate>=14&&c.f.last.log[2].tones.length===0},
    {name:'The girl on the stool',steps:[start,compose('free',0,0,0),S('open'),straight,
      S('rights','desk','practice','invite1','solo','hat01','hat11'),'go:vine','go:free',
      S('hat11','resident','write','birthday','solo','hat00','hat11','hat22')],
      check:c=>c.done('stage:solo')&&c.done('stage:free')&&c.f.last.play.dobbin&&c.f.last.log.length===6},
    {name:'Everyone knows the words',steps:[revival,straight],
      check:c=>c.f.runs===2&&c.f.last.breath===9&&c.f.last.gate<=2&&!c.f.offer},
    {name:'The agent’s daughter',steps:[revival,S('play0','play01','play01','play2','play0','play12','defer','desk'),compose('free',1,0,0),S('open')],
      check:c=>c.f.last.gate>=6&&c.f.last.breath===0&&c.f.live.known.join('/')==='//01/2/0/12'},
    ...endings.map(([key,name],i)=>({name,steps:[hearing,compose('trial',0,1,i),premiere(1,true),S('desk','shelf','review','load2')],
      check:c=>c.done('stage:'+key)&&c.has('stageMask')&&c.f.play.source==='free'&&c.f.friends[0]})),
    {name:'An edition on the road',steps:[
      'go:green','helm','go:woods','cut:2','cut:1','wait','wait','wait','window','go:green','go:market','buy:ink',
      'go:quay','go:free','stage:found','go:court',
      S('players','cast2','write','memoir','deed0','cut0','cut1','cut2','shelf','save0'),premiere(2),
      S('resident','share','print','road','ridestill','players','cast1','listen'),compose('still',1,0,0),premiere(0),
      travel('mine'),compose('mine',0,1,2),premiere(0,true),S('resident','share'),'rest','rest','rest'],
      check:c=>c.done('stage:press')&&c.done('stage:memoir')&&c.f.friends[1]&&c.f.friends[2]&&c.has('ore')&&c.f.shelf[0].key==='core:window'},
    {name:'Cancel and revive',steps:[start,compose('free',0,0,0),S('open','play0'),'go:quay',S('abandon'),
      'go:free',S('desk','read'),premiere(1),S('rights')],check:c=>c.f.runs===1&&!c.f.offer&&!c.f.live}
  ]
}
