import {privateDebt,later} from './intimate.mjs'
import {keys,houses,actor,people,atHouse,sum,like,gain,talk,count} from './shared.mjs'

// Opposition is constitutive. Even a unanimous ministry has to live with the law it made.
const seasons={
 Pike:{
  title:'An honour guard',
  law:f=>f.draft[0]?'A band of soldiers let go when the gates were opened has sold the spring uniforms to a company of footpads. The two companies met on the high road at dawn. Nobody can tell you who won.':
    'The collection of tolls has brought back an old profession. There are now at least seventeen knights complete with horses and pages engaged in the conveyance of people too poor to pay.',
  remedy:'Put the knights of the road on salary',
  service:'You stand for pay parade with Linn. One at a time they come up on bended knee for their money. You have the delightful sensation that you’re kneeling to hand it over to yourself. Some of those helmets have a suspiciously familiar visor.',
  bluff:'Send in Linn with an empty purse',
  blow:'The marshal, without changing her expression once, reads aloud your proposal that they be paid entirely in glory. Half the men go home in disgust. The other half point out, with considerable justice, that this is the first time they’ve had a seat on the Council of War.',
  love:'Linn looks in the direction of the bedchamber. Out comes the prince’s old uniform. It shines at the knees where he used to crawl about in it. “I could sell these buttons and get us through a winter.” You do so, but keep two back, for luck.',
  job:['Drill the new cadets','Turn and advance. Turn and retire. On the road back one of them comes to tell you how good he is with a needle and thread in case you’ve a vacancy in a less forward position.','iron','blade']
 },
 Fig:{
  title:'The days of plenty',
  law:f=>f.draft[1]?'Twelve children of the household have been denounced as purchasers of human flesh. The youngest is just beginning to get his teeth. Their signatures consist entirely of berry juice.':
    'On every trunk in the orchard someone has written the name of a person they are looking for. At noon the fruit on one tree starts to call out in a thin, abandoned voice.',
  remedy:'Pay the families to come and testify',
  service:'Lace washes the faces of the witnesses in the same bowl between depositions. By the end of the day she has put together a name, an address, a decent suit of clothes and the beginnings of a fortune for each of them. The rent rolls for next year are suspiciously clean.',
  bluff:'Declare the orchard a sanctuary',
  blow:'Every gate in the country has a little twig of fig hung on it and everyone this side of the river has a thriving business in indulgences. There’s a little extra charge for an indulgence you can take in out of the rain.',
  love:'Lace sends her late husband’s second-best hat round the pickers. It comes back piled high with letters from people who would gladly adopt the whole lot of them, soldiers and all.',
  job:['Help with the preserving','You get the stones hot enough to split and let the bitter little nutmeats inside fall out into the boiling fruit. Two pots for you.','bread','wild']
 },
 Veil:{
  title:'Interest on the unborn',
  law:f=>f.draft[2]===2?'Every woman who’s living under the old palace roof has stopped paying rent. The bank is taking it out of the men who come to see them at night and the door has got very quiet.':
    'A small fortune has been made on the expectation that the head of state will have a child. Speculators in younger siblings are to be seen lurking round the doors of the palace with embroidered bonnets in their fists.',
  remedy:'Buy the outstanding paper at par',
  service:'The crowd carries the last speculator shoulder high down to the river and shows him how deep it is with a plumb line and a little lead duck. There’s a marked improvement in the rates by the time he gets back.',
  bluff:'Let the bank close for a season',
  blow:'For three months all debts are measured in days of work. It takes Viol the best part of the summer to pay off his wine merchant. When you see him in the autumn he’s got lovely firm forearms and a look of blank wonder on his face.',
  love:'In your lap Viol lays a very small black book. The sum of all the bribes he’s paid over the years amounts to very nearly the debt of the nation. He calls them in. The scrabbling goes on for days.',
  job:['Sort the miniature portraits','One for every soul in the country of marriageable age. Yours has a little slip over it with a question mark in a lady’s hand.','ink','lore']
 },
 Reed:{
  title:'The mothers of the Sluice',
  law:f=>f.draft[0]?'Since the gates opened a great many people have ceased to wait for a ferry. Mother Otter wants the right to look at their feet before they go to make sure they belong to the people wearing them.':
    'There’s a small war going on in the mud over the question of whether a dead person is liable for the fee on the road between the capital and the Sluice. Nobody has yet thought to ask the dead.',
  remedy:'Hire midwives to check the registers',
  service:'The midwives come up on the backs of two old cart horses. They know every one of the little whirlpools that come and go on the river. They take off their big skirts to cover the feet of the dead while they examine them.',
  bluff:'Order a boat made from the border posts',
  blow:'There’s just enough wood left for a steerboard and a sweet little figurehead of a cow looking longingly towards the meadow on the other bank. “Free for all,” says Mother Otter, looking into the future with some apprehension.',
  love:'',
  job:['Serve on the night ferry','Two strokes to put you in the running water and two more to get you clear of it. Watch your head on the moon.','fish','heart']
 }
}
const notices={
 grant:'A red demand for the price of your concession is pinned to the door.',
 force:'There is a long thin knife waiting for you in a convenient crack. Your secret isn’t worth much since the affair of the bed.'
}

// Each rival house pays exactly what the other one needs. Winter cases
// remain open after parting. f.relief records repairs without rewriting history.
const bills={
  Pike:['The old knights get to work on the least profitable road into town, because there they are sure to meet the people who can least afford to hit back.',
    'bread',2,'Feed the pickets at the Lodge','the Fig kitchens','At first they come in armour. On the third morning there are two little boys in the queue and a horse with a napkin tucked into its halter. The cadets get the road back for drill.'],
  Fig:['The first new shrine of Fig opens in a man’s left coat pocket. He is selling exemptions from hunger to people who can still afford to pay.',
    'iron',1,'Fasten the orchard gates open','Pike drill','You forge two great hooks to hold the gates against the wind. Under the last tree the man in the coat is showing an old lady how to tell when a green fig is ripe. He has a surprisingly delicate touch.'],
  Veil:['You learn the taste of beer that costs three hours at the back of a plough. The man beside you has just spent a month buying everyone a round.',
    'fish',2,'Pay the portrait clerks in fish','Reed’s night ferry','The clerks have been charging each other for the time taken to go to dinner. You invite the whole office to lunch on the steps. For the first time since the bank closed, every little clock stops.'],
  Reed:['There’s a perfectly respectable business in turning people away from the free boat and selling them tickets to go round the long way.',
    'ink',1,'Paint the free fare on the hull','Veil’s portrait room','FREE. You put the same word on the bottom of the boat, for the benefit of the dead who come up underneath. The first one to see it gives such a thump that Mother Otter drops her hat.']
}
const trouble=(f,k)=>f.wins[k]==='risk'&&!f.relief?.[k]

const complete=f=>Object.keys(f.wins).length
export function winterScene(c){
  const f=c.f,k=atHouse(c.at)
  if(!f.crowned)return
  if(c.at==='miStair'&&!f.end)return f.returned?'Bring both lives here. As Tuesday choose what to take from the body. As yourself finish the separation.':'Go under the stair for Friday. There’s a winter’s worth of trouble up here if you can bear to stick around.'
  if(k&&trouble(f,k))return bills[k][0]+' The extra work costs two hours on every shift.'
  if(k&&!f.wins[k]){
    const a=seasons[k]
    return a.title+'. '+a.law(f)+'\n\n'+(notices[f.debts[k]]|| (f.cabinet.includes(k)?'They helped you steal a bed. They expect something back.':'The people you left behind saw as much as the ones who came.'))+
      (f.end?'':' You needn’t stay unless there’s somebody here you’d miss.')
  }
}
function remedy(c,add,k){
  const f=c.f,d=seasons[k],group=d.title
  if(f.wins[k]){
    const delayed=trouble(f,k)
    if(delayed){
      const [,id,qty,offer,source,line]=bills[k]
      add('relief'+k,offer,{group,cost:{[id]:qty},hours:1,hint:'Restore three-hour shifts permanently. Bring supplies from '+source+' or your own pack.'},()=>{
        f.relief??={}
        f.relief[k]=true
        gain(c,k,1)
        c.log(line+' Shifts here take three hours again.')
      })
    }
    if(f['day'+k]===c.day)return
    const [label,result,item,skill]=d.job,n=item==='iron'||item==='ink'?1:2
    add('job'+k,label,{hours:delayed?5:3,group,hint:n+' '+c.item(item).name.toLowerCase()+'. Once a day.'},()=>{
      f['day'+k]=c.day
      c.log(result)
      c.give(item,n)
      c.xp(skill,2)
    })
    return
  }
  const debt=f.debts[k],jobs={Pike:['ward','edge','wolf'],Fig:['house','field','hand'],Veil:['barter','oath','palm'],Reed:['ford','salt','join']}
  const trade=!f.tue&&jobs[k].includes(c.job)
  const price=trade?0:(f.cabinet.includes(k)?1:3)+(debt?2:0)+(c.count('coin')>=60?6:0)
  function settle(id,text,n){
    f.wins[k]=id
    if(id==='save'&&trade)c.log(({Pike:'“God alive. What are we paying them for when we can send you down there?” They make it clear all further outlay will be deducted from your imaginary salary.',Fig:'The first thing they want from you is half an hour to watch the children while the mothers get the men out of the door. By the time you’ve got them down for a nap the people you came to pay have gone home.',Veil:'A book of accurate addresses can be worth a great deal more than a coin. You find three in the space usually used to record expenses. Viol won’t be sending you a bill.',Reed:'Every back in the yard has an old injury. Yours is the only one they can be reasonably certain won’t give way. You spend a long day with a collar round your shoulders and the weight of a funeral on your back.'})[k])
    gain(c,k,n)
    c.log(text)
    if(debt)c.log(debt==='grant'?'They let you have the gloves with which the bed was moved. You’re square.':'The knife has been very carefully worked out of the crack and the hole stopped up with bread.')
    if(f.kept[k]&&f.kept[k]===actor(f))c.log(({Pike:'Linn takes your hand in full view of her troops. You see her daring them to smile.',Fig:'She comes down from the tree with her hair unbound. “Lunch in the little house,” she whispers. “In about two minutes’ time.”',Veil:'“Can you spare another three or four years?” Viol asks. “I think we were just getting somewhere.”'})[k])
    if(complete(f)===4)c.mark('winter','Saw the wood through its first winter')
    c.xp(n>0?'heart':'guile',2)
  }
  add('save'+k,d.remedy,{group,hint:trade?'They’ll take a shift of your labour.':'Pay extra for debts or a rich reputation.',cost:price?{coin:price}:{},hours:trade?5:2},()=>settle('save',d.service,1))
  const [,id,qty]=bills[k]
  add('risk'+k,d.bluff,{group,hint:'No fee. Standing −1. Work here takes five hours instead of three until you bring '+qty+' '+c.item(id).name.toLowerCase()+'.',hours:2},()=>settle('risk',d.blow,-1))
  if(!f.end&&f.kept[k]===actor(f))add('love'+k,'Ask '+houses[k].name+' to intervene',{group,hint:'Call on your lover. Gain extra goodwill.'},()=>settle('love',d.love,2))
  if(!f.end&&f.other===c.at&&sum(f,k)>=4)add('common'+k,'Make them pay twice for the same service',{group,hint:'Two rings with 4 joint standing. Gain goodwill.'},()=>settle('together',
    'One job. One face. Two pay packets. You collect yours directly after Tuesday’s finished fishing the last coin out of the box.\n\n'+d.service,1))
}
const affairs={
 Pike:['Ask for a commission for life','A little badge of silver wire, depicting a horse in the act of throwing off a soldier. “Yours for so long as you honourably discharge the duties of looking after me when I’m old,” says Linn. “I’m quite an age already. You may start with a little brandy.”'],
 Fig:['Plant a tree together','There’s an empty stretch between the pear and the little gate. You set it there. “If we like one another by harvest,” Lace says, “we’ll try another.” Each of you has a hand in the dirt patting the roots down so they’ll get the idea this is where they belong.'],
 Veil:['Take a share in Viol’s business','He writes your name next to his on the little brass plate that hangs outside the private office. He’s never had to do this before. There are three tiny holes in the first letter where his hand has slipped.']
}
export function winter(c,add){
  const k=atHouse(c.at),f=c.f
  if(!f.crowned||!k)return
  remedy(c,add,k)
  if(f.end||!f.wins[k]||f.kept[k]!==actor(f))return
  privateDebt(c,add,k)
  const [ask,line]=affairs[k]
  talk(c,add,'vow'+k,ask,line+later(c,k),{group:'Private life',hint:f.tue?'Promise to stay here as a citizen. This replaces any other choice at the stair.':'Keep this relationship when you let the other ring go.'},()=>{
    c.mark('vow'+k,'Made a home with '+houses[k].name+' for '+people[actor(f)])
    f.vows??={}
    f.vows[actor(f)]=k
    if(f.tue&&f.motion&&f.motion!=='citizen'){
      c.log(f.motion==='road'?'I send my berth back to the captain. He sends me a little drawing of the view I’ll be missing. I give him one of my own, from the window we’ll have upstairs.':'I tell Friday I’ve changed my mind. “I was rather counting on another pair of hands,” he says. “You shall have them,” I tell him. “You’ll just have to come round and knock.”')
      f.motion='citizen'
    }
  })
}

// The hound, the bell and the blackbird must cross the winter river. The shepherd
// is the active hand, the other player works the sluice. An exhibit or a personal
// tie can remove one source of friction. Idle time never advances a crossing.
const bits={dog:1,bird:2,bell:4}
const animal={dog:'hound',bird:'blackbird',bell:'silver bell'}
const bank=(f,n)=>Object.keys(bits).filter(k=>Number(!!(f.ferry&bits[k]))===n)
export function belowScene(c){
  const f=c.f
  if(c.at!=='miWhite')return
  if(f.end)return 'There’s a white passage up to the stair.'
  if(!f.below)return 'The sixth finger is pointing to a door in the shape of an open mouth.'
  if(!f.shore){
    const side=f.boat?'Friday’s':'your'
    return ['Near bank · '+(bank(f,0).map(k=>animal[k]).join(', ')||'empty')+'. Far bank · '+(bank(f,1).map(k=>animal[k]).join(', ')||'empty')+'. Boat on '+side+' side.',
      'Carry one at a time. Left alone, the hound goes for the bird and the bird steals the bell.'+(f.lead?' The hound is tethered.':'')+(f.tame?' The blackbird is fed.':'')+' Bad crossings can be undone.'].join('\n\n')
  }
  if(!f.returned)return 'At the heart of the animal there’s a man in a white coat, asleep beside an empty bed. Wake him as Tuesday or as yourself.'
  return 'Bring both rings to the Antler Stair. The little man in the white coat knows the way out.'
}
function ferry(c,add){
  const f=c.f,group='A river of glass'
  if(!f.below){
    talk(c,add,'below','Enter the mouth','On a little bank of green sand there’s a hound, a blackbird and a silver bell. The three things that belonged to Friday before he was sold. Over the river a tiny man puts a paper boat in the water. With every inch it travels it grows a foot. By the time it bumps against your ankles you can just about get in.\n\n“Take them over. You can’t bring him out without them,” the little man calls. “Mind the dog. He’s a terror for birds. And don’t on any account leave the bird with anything shiny.”',{group},()=>{f.ferry=0;f.boat=0})
    return
  }
  if(!f.lead&&(f.proof.boots||c.has('rope')))talk(c,add,'lead','Tether the hound',f.proof.boots?'The little boots have a pair of very long laces. A double knot holds.':'You arrange the rope in a long loop so the dog can go backwards and forwards on either bank without going faster than a bird can hop.',{group,cost:f.proof.boots?{}:{rope:1},hint:'Safe to leave dog with bird.'})
  if(!f.tame&&(f.proof.flesh||c.has('bread')))talk(c,add,'tame','Show the blackbird a better meal',f.proof.flesh?'You tell the bird about a great wooden box underneath a ship, quite full of grubs. It sits with its head on one side, considering.':'The blackbird is a little taken aback by the size of its dinner.',{group,cost:f.proof.flesh?{}:{bread:1},hint:'Safe to leave bird with bell.'})
  for(const k of ['alone',...bank(f,f.boat)]){
    const rest=bank(f,f.boat).filter(x=>x!==k)
    const bad=rest.includes('bird')&&(!f.lead&&rest.includes('dog')||!f.tame&&rest.includes('bell'))
    add('row'+k,k==='alone'?'Row alone':'Carry the '+animal[k],{group,hours:0,hint:(f.boat?'To the near bank.':'To the far bank.')+(bad?' Risk a mishap.':'')},()=>{
      if(bad){
        c.log(rest.includes('dog')?'The hound makes a dive, the bird goes up and the dog makes a second determined attempt to follow on foot. You turn round before anything worse happens.':'A silver note at your back. The blackbird is trying to get the bell round a corner. You turn back for it.')
        return
      }
      f.ferry^=bits[k]||0
      f.boat=1-f.boat
      c.log(({alone:'You lean into the strings of a harp on the other side of the water. A chord of extraordinary sweetness.',dog:'He sits with his feet in your lap and his tongue in your ear.',bird:'The bird gives a very good performance of a creaking rowlock on the approach to land.',bell:'The silver warms in your hand. The little note it makes is like the sound of a spoon against a stair.'})[k])
      if(f.ferry===7&&f.boat){
        f.shore=true
        c.xp('lore',3)
        c.log('You follow them from the bank up a sharp slope to where the heart of the deer lies beating in a little hollow. As you climb they go on getting smaller until at the top the man can get all three under one hand.')
      }
    })
  }
}
function truth(c,add){
  const f=c.f,group='At the heart'
  if(!f.friday){
    talk(c,add,'friday',f.tue?'Wake my brother':'Ask the doctor after Friday',
      f.tue?'He calls me Friday. I pat him on the belly till he comes properly awake. He calls me Friday again.\n\n“Oh no,” I say. “No. I’m the one who gets out.”\n\nHe has a face so like mine I’m quite ill. I make him take it off. Underneath, the little white face of a stag. The shape our mother had.':
      '“I’m Friday,” he says. “Well, part of him. I have his medical training. Learned it on the job.” He opens his coat. Just behind the heart there’s an empty space in the shape of a person.\n\n“I need your friend Tuesday back. We were one fellow split into shifts by an employer of uncommon ingenuity. I believe they call me their brother.”',
      {group},()=>{f.first=actor(f)})
    return
  }
  if(actor(f)===f.first){
    if(f.other!==c.at)talk(c,add,'cry','Send a cry up the stair','It goes all the way up the throat of the beast, brushing against the little soft hairs of the gullet. The other ring slips down to meet you. Hear this out through their ears.',{group},()=>{f.other=c.at})
    else add('turn','Let the other one listen',{group,hours:0},()=>{f.tue=!f.tue;c.log('A little sideways movement, like the dodge of the needle that takes the thread through cloth.')})
    return
  }
  talk(c,add,'returned','Listen to the other half of the story',
    (f.tue?'“Hullo, Tuesday,” the little fellow in the coat says to me. “Come and sit down.” I do. And a whole week’s worth of memories goes through me like a knife through an apple.':'“Your friend,” says the doctor, “is the part of me I set aside to go and get help. I’ve split off nearly a week of us. None of the others came back.”')+
    '\n\nThe stag under the stairs used to be an ordinary man. He and Rian tried to get themselves killed in order to get away together. Friday grew a new country from the wound, this white place, to keep the part of him that loved the prince safe. The whole matter would have been settled if only Tuesday had managed to die.\n\n“I do beg your pardon,” says Tuesday. “I quite forgot.”\n\nThe three of you agree to take this up in the open air.',{group},()=>{c.mark('seventh','Found the rest of Friday');f.will+=f.first==='tue'?1:0})
}
export function underneath(c,add){
  const f=c.f
  if(c.at==='miWhite'){
    add('up','Climb out at the stair',{group:'Friday’s country'},()=>{c.move('miStair');c.log('A foot in the ribs, a hand on the windpipe and you’re out among the flowers.')})
    if(!f.shore)ferry(c,add)
    else if(!f.returned)truth(c,add)
    return
  }
  if(!f.crowned||c.at!=='miStair'||f.end)return
  if(!f.returned)add('down','Go down under the stair',{group:'Friday’s country',hours:f.pass?0:1,hint:'Find the man who took the arrow.'},()=>{
    c.move('miWhite')
    c.log(f.pass?'A little way in behind the red jam pot. Tuesday has pushed the dark back with a folded-up piece of paper.':'Your feet slip off the rungs but you go on falling at a dignified rate, as if the man in charge had his hand on the brake.')
  })
}

function sovereign(f){
  return f.draft[2]===0?'On the first day of each month Rian sits an hour on the bottom stair with a very tame blackbird. When he gets up there is always a little blood on the stone.':
    f.draft[2]===1?'The twin thrones creak in the changing weather. Every year at the hunt two people go into the wood in splendid coats and come out in one another’s clothes.':
    'They eat every horse in the stable, beginning with the one the king rode in on. After that they go down to the wood in little groups with the spears he kept for the hunt.'
}
function wish(f){
  if(f.vows?.tue||f.will>=1)return 'citizen'
  if(f.will<=-1||f.enemy)return 'road'
  return 'whole'
}
const speech={
 citizen:'“I like it here,” says Tuesday. “Sometimes when the window opens at night I think how easy it would be to roll over and put the whole person I used to be on again. And then I think of the work I’ve put into being this tiresome.”',
 road:'“Here’s the truth,” says Tuesday. “I want to go to sea. I want to get on a little ship and look back and see this place go from the size of a penny to a speck to nothing at all. I’ve arranged passage for two.”',
 whole:'“I’m missing an awful lot of myself,” says Tuesday. “I know there’s some things I shall miss about having you in here too. But I should like to find out where I was the night we fell in love.”'
}
const finals={
 citizen:['Grant Friday and Tuesday separate lives','Tuesday puts two feet down in the muck. Two shadows stretch from the same pair of feet. For a while they walk about that way, bumping gently into one another, before Tuesday gets the idea of trying a step to the left. They part with a sound like the tearing of good bread.\n\nYou pass the little doctor from time to time on the road to the river with a black bag in his hand. On cold nights, if you look in the mirror, you can see Tuesday standing in front of the fire warming the backs of their legs.','Two citizens out of one'],
 road:['Open the road for the brothers','The ship is called the Early Mistake. Friday gets on via the gangplank with the doctor’s bag under one arm. Tuesday dives in from the bank with the bell in their teeth. You watch a silver head bobbing about on the water, catching up.\n\nMost of the letters come to you in a language you can no longer read. You find that if you fold one into a boat and float it in a basin it will make straight for the side of the world where your friends are.','A berth on the Early Mistake'],
 whole:['Help Friday take himself back','You unpin the silver rings from one another. Noiselessly, as the scene coming up behind you in a looking glass, there’s a young man in the room. A scrap of peach down on his upper lip and two short lines between the eyebrows from years of looking into a difficult case. “Hullo,” he says, in a voice like the middle note of a chord.\n\nHe’s on his way downstairs before the little bell he left in your hand starts to ring.','A week complete'],
 free:['Cut the bond between the prince and the forest','You read the record of Friday’s sale from the first line to the signatures. You show them the two names on the arrow. You ask a very simple question. Who here has ever been paid?\n\nThe whole forest moves sideways a foot, as if it wanted to step out of an awkward conversation. One by one the great windows come down. In each a man or a woman or a great sweating horse gets to its feet and comes out into the world. No one ever died for a prince here again.','Brought down the windows of the hunt']
}
function conclude(c,id){
  const f=c.f,w=wish(f)
  f.end=id
  f.twist=id==='free'?w:id
  f.tue=false
  c.mark(id,finals[id][2])
  c.log(finals[id][1])
  if(id==='free')c.log(finals[w][1])
  c.log(sovereign(f))
  for(const k of keys)if(trouble(f,k))c.log(bills[k][0])
  if(f.indexOnly)c.log('A woman in a very clean dress asks where the list said she could find her father. You only got out the index. It’s perfectly clear to her from your face that you don’t have the rest.')
  if(f.vows?.hand)c.log('You have your own key to a door in the house of '+houses[f.vows.hand].name+'. It gets a good deal of use.')
  if(f.vows?.tue)c.log('Tuesday’s letter to '+houses[f.vows.tue].name+' comes by hand, with the author in attendance.')
  c.give('miBell')
  c.log('The little silver bell answers to water. Try it at Orr Ferry or the Reeds to cross the distance between them.')
}
export function judgment(c,add){
  const f=c.f,group='One body too many'
  if(!f.returned||f.end||c.at!=='miStair')return
  if(f.other!==c.at){
    add('collect','Come together at the foot of the stair',{group},()=>{f.other=c.at;c.log('Both silver rings come together under the eaves.')})
    return
  }
  if(!f.motion){
    if(!f.tue)talk(c,add,'ask','Ask Tuesday what they want',()=>speech[wish(f)]+'\n\n“If I take his hand, you have to let go at the right time. We’ll have one try at this.” Let Tuesday reach first.',{group,hours:0})
    else{
      const w=wish(f)
      if(!f.dispute&&!f.word&&count(f)<3&&!f.vows?.tue)talk(c,add,'dispute','Ask the traveller to stop touching me','“Take your hand off. It’s been there since we met. I can feel every time you use that finger to scratch your arse. I’ve been using your bad knee in preference to my own good one. Take it off for a moment and let me feel how I should have been by myself.”\\n\\nThey do. It’s like falling from a great height.'.replaceAll('\\n','\n'),{group,hint:'Consider a different future.'})
      for(const id of ['citizen','road','whole']){
        if(id!==w&&f.vows?.tue)continue
        add('move'+id,finals[id][0],{group,hint:id===w?'Tuesday’s own wish.':'Make a different choice. A private vow takes precedence.',disabled:id!==w&&count(f)<3&&!f.word&&!f.dispute?'Talk about Tuesday’s first lie, confront them here or find three exhibits.':''},()=>{
          f.motion=id
          c.log(speech[w]+'\n\n'+(w===id?'I take my brother’s hand. It’s the size of a paw. I take hold of yours.':'I tell my brother what I’ve decided. He leans over to have a look at you. “Oh. In that case I can quite see why.”')+'\n\nYou’ll have to let go, my dear.')
        })
      }
    }
    return
  }
  if(f.tue) add('alter','Pull my hand back',{group,hours:0},()=>{delete f.motion;c.log('The doctor goes on waiting for me, rocking a little on his heels.')})
  else{
    // Earlier saves could keep a proposal made before Tuesday's private vow.
    const motion=f.vows?.tue?'citizen':f.motion
    add('judge','Let go · '+finals[motion][0],{group,hint:'End your shared life. Complete any private vows first.'},()=>conclude(c,motion))
    add('abolish',finals.free[0],{group,hint:'End all service in the windows. Tuesday chooses their fate.',disabled:!f.proof.money||!f.proof.shaft||count(f)<4?'Need the pay list, the half arrow and two more exhibits.':''},()=>conclude(c,'free'))
  }
}
export function post(c,add){
  const f=c.f
  if(!f.end)return
  if(['miBar','quay'].includes(c.at)&&c.has('miBell')){
    const to=c.at==='miBar'?'quay':'miBar'
    add('ring','Ring for '+c.place(to).name,{group:'Friday’s bell',hours:1,hint:'Cross by funeral barge.'},()=>{
      c.move(to)
      c.log('The hand that comes to help you aboard the little boat has six fingers. You give the last one an extra squeeze for luck.')
    })
  }
  const k=atHouse(c.at)
  if(k&&f.vows?.hand===k&&f.date!==c.day)add('visit','Go home to '+houses[k].name,{hours:4,hint:'Spend time together. Full recovery once daily.'},()=>{
    c.log(({Pike:'An evening at the barracks, the oilcloth on the table, two pairs of hands deep in the same dismantled lamp. “Hold that still while I get my mouth to it, would you?”',Fig:'Lace reads to you with one foot on your knee. You rub little circles in the arch of it until she says the same line three times and sets the book upside down on the table.',Veil:'You play for matchsticks. He’s got as far as mortgaging the house and all the little children he hasn’t had yet when you catch him slipping you an ace.'})[k])
    c.heal(c.maxHp)
    f.date=c.day
  })
}
