// inn:seat from both rumour games (or Warril’s reconciliation). The raid
// runs wholly on table turns and can be put down. Loot leaves only via
// the landing. The second job travels for real with the players.
import {list,knows,holds} from './common.mjs'
const job=list('Behind the settle')
const stations={
  quay:['Sound the customs lighter','The chain across the channel rattles with every tide.','A gap in the booms under the bow. A boat can come up underneath. On the port side a hatch as wide as an oven door. You mark a route to the cold hold on the back of your hand.','A shortcut into the hold.'],
  free:['Visit the glassblower’s widow','A woman is buying bottles by the pound.','“My wife made a hundred jars for the king. One for every promise he couldn’t keep. The man at the yard says they’re empty. Tell me then, why does she wake up every night asking for her mother?” She shows you how to ease the lids up without a sound.','Open the jars quietly.'],
  court:['Walk the length of the waiting line','People have brought chairs and embroidery.','At the foot of the colonnade is a desk barely larger than a bird table. You sign on as a temporary searcher of vessels. The clerk stamps a little hand on your shirtfront. It holds still as long as you can keep from sweating.','Ignore the first guard encounter.'],
  mine:['Try the little locks at the adit','The locks on the miners’ baskets bear the same crown mark as the customs boat.','You file down the edge of a copper washer until it will fit any lock of this kind. You keep one eye on the owner of the basket, who is happily showing you how to do it.','Take a key aboard.'],
  still:['Ask the dead for a diversion','A man is throwing stones at his own house.','“A serenade? For the customs men? Leave it to us.” A group of dead smugglers practise their parts under the arches. The youngest is no more than a pair of lungs.','Call for a song to buy four turns.']
}
const deck=[
  ['Landing',[1,3],'Two cork fenders rub together with a sound like the breathing of a dog.'],
  ['Galley',[0,2,4],'A kettle boils on a low fire. The cook sleeps with an ear to the lid.'],
  ['Office',[1,5],'The searcher’s ink is still wet on the manifest. A purse hangs from the chair.'],
  ['Chain locker',[0,4,6],'Mile on mile of rusty chain. Something small and quick is trapped in the heap.'],
  ['Watch',[1,3,5,7],'Two stools and a row of patrol tokens on pegs. A little brass key hangs on the spare hook.'],
  ['Strongroom',[2,4,8],'A row of wine bins filled with gold. On the last lies a roll of thin white vellum.'],
  ['Cold hold',[3,7],'It smells of pears. White jars are wedged in the ice, each labelled with a parish.'],
  ['Pumps',[4,6,8],'Each stroke of the great handle lifts another inch of river into the bilge.'],
  ['Kiln',[5,7],'A blue flame glows beneath an iron rack. Newly fired jars are cooling on the floor.']
]
const patrol=[1,2,5,8,7,4,3,0]
const guard=r=>patrol[r.turn%8]
const next=r=>patrol[(r.turn+1)%8]
function exits(c,r){
  const xs=deck[r.at][1].slice()
  if(c.f.scout.quay||knows(c,'oar')){
    if(r.at===0)xs.push(6)
    if(r.at===6)xs.push(0)
  }
  return xs
}
function show(r){
  return ['jars','manifest','charter','gold','kit','proof'].filter(k=>r[k]).map(k=>({kit:'fox cub',proof:'mould'}[k]||k)).join(', ')||'empty'
}
function ship(r){
  return 'Landing — Galley — Office\nChain locker — Watch — Strongroom\nCold hold — Pumps — Kiln\n\nMove along rows and columns. The guard walks Galley → Office → Strongroom → Kiln → Pumps → Watch → Chain locker → Landing → repeat. Each action advances him once. Only sharing a stop after the move counts.\n\n'+
    deck[r.at][0]+' · '+deck[r.at][2]+'\nGuard at '+deck[guard(r)][0]+', next '+deck[next(r)][0]+'. '+r.left+' moves left · Alarm '+r.heat+'/3'+(r.pass?' · pass':'')+(r.key?' · key':'')+'.\nCarrying '+show(r)+'. Get the jars out via Landing before the last move runs out. Landing and spending your last move there is safe.'
}
function raid(c){
  const f=c.f
  f.raid={at:0,turn:0,left:14+(knows(c,'bell')?3:0),heat:0,pass:!!(f.scout.court||knows(c,'twins')),key:!!f.scout.mine,slow:!!(f.scout.still||holds(c,'knBell'))}
  c.log('The men with lanterns go up the gangway first. You come after, in their shadows. In the kitchen at the Firkin a game of bone goes quietly on, establishing your whereabouts.')
}
function leave(c){
  const f=c.f,r=f.raid
  if(!r.jars){
    c.log('You come away empty. The boat will put in again on the next tide. Nothing lost but an evening.')
  }else{
    f.booty={...r};f.phase=2
    c.mark('raid','Lifted the jars off the customs lighter')
    if(r.gold)c.give('coin',12)
    if(r.kit)c.give('innCub')
    c.xp('guile',3)
    c.log('Back in the snug the little voice slides out of the floorboards. You see its owner for the first time. A girl in a red coat no bigger than your hand, with a number sewn to her breast.\n\n“One hundred and six,” she says. “I was the king’s promise that nobody else would have to go into the barley after my brother. He went back on that too.”'+(r.gold?' Your 12 coin are dry.':'')+(r.kit?' A six-legged fox cub is wriggling in your sleeve.':''))
  }
  f.raid=null
}
function step(c,text,alarm=0){
  const f=c.f,r=f.raid
  r.left--;r.turn++;r.heat+=alarm
  if(guard(r)===r.at){
    if(r.pass){r.pass=false;text+=' The guard salutes your borrowed badge. It slips off your shirt.'}
    else{r.heat++;text+=' The guard lights a match. Alarm +1.'}
  }
  c.log(text)
  if(r.heat>=3||(!r.left&&r.at!==0)){
    f.raid=null;c.log('Light floods the deck. You have just time to dive. The lighter sails off with everything still aboard. Try another tide, with the same preparations.')
  }else if(!r.left)leave(c)
}
function aboard(c,add,r){
  const f=c.f
  for(const i of exits(c,r))job(add,'deck'+i,deck[i][0],(i===next(r)?r.pass?'Spends the pass. ':'Guard · +1 alarm. ':'')+deck[i][2],()=>{
    r.at=i;step(c,deck[i][2])
  },{group:'Move aboard'})
  const take=(id,title,hint,text,noise=0)=>{
    if(!r[id])job(add,'loot'+id,title,hint+(noise?' +'+noise+' alarm.':''),()=>{r[id]=true;step(c,text,noise)})
  }
  switch(r.at){
    case 0:job(add,'land',r.jars?'Disembark with the jars':'Slip off empty-handed','End the run. Only keep loot with the jars. No move spent.',()=>leave(c));break
    case 1:
      if(!r.tea)job(add,'tea','Tip the kettle over','Reduce alarm by 2, once.',()=>{
        r.tea=true;r.heat=Math.max(0,r.heat-2);step(c,'The cook runs for a cloth. All eyes on him.')
      })
      break
    case 2:
      take('manifest','Take the manifest','Names each promise and its beneficiary.','A long list. There’s a thumbprint next to every name, from someone small enough to live in a thimble.')
      take('gold','Cut the purse','12 coin.','Silver rings on silver.',1);break
    case 3:take('kit','Free the fox cub','A live animal to bring home.','Six little legs scrabble at your sleeve. You hold the animal tight against your ribs.');break
    case 4:take('key','Take the master key','Open the strongroom chest and jars.','It has two teeth. Both try to bite you.');break
    case 5:
      if(r.key||holds(c,'knSteel'))take('charter','Open the strongbox','A charter licensing the trade in broken promises.','You fold up the whole authority of the Crown and slide it under your shirt.')
      else job(add,'locked','Inspect the strongbox','Key at Watch, a washer from the mine or Long Petal.',()=>{c.log('Two tiny tooth marks. You will need a key.')})
      break
    case 6:take('jars','Unfasten the jars','Required. Key cuts alarm by 1. The widow cuts it by 2.','A hundred voices pipe up. “Shhh,” you whisper, and a hundred voices shush you back.',f.scout.free?0:r.key?1:2);break
    case 7:
      if(!r.pump)job(add,'pump','Flood the watch','Skip two patrol stops before the next move. Costs one move itself.',()=>{
        r.pump=true;r.turn+=2;step(c,'The water goes over the threshold. Two watchmen run aft to change their socks.')
      })
      break
    case 8:take('proof','Pocket a crooked mould','Expose the maker’s trick at the private table.','Inside is a fine network of channels. A second promise could be cast in the space left by the first.');break
  }
  if(r.slow)job(add,'slow','Call the singers','Add 4 moves. The guard stays put.',()=>{
    r.slow=false;r.left+=4;c.log('An unearthly chorus rises from below the gunwale. Four more moves.')
  })
  if(c.job==='palm'&&!r.key&&r.at===next(r))job(add,'lift','Lift the guard’s key','The guard passes your hiding place. A safe move and the master key.',()=>{
    r.key=true;r.turn+=1;step(c,'You slip the key off his belt as he passes, leaving the cord tied just as it was. The guard goes on one more stop.')
  })
  if(c.job==='ward'&&!r.shield)job(add,'shield','Relieve the guard','One change of watch. Guard skips three stops and alarm falls by one. No move spent.',()=>{
    r.shield=true;r.turn+=3;r.heat=Math.max(0,r.heat-1);c.log('You take his place with the familiar little rattle of buckles on the rail. He gratefully cuts across the deck.')
  })
  if(c.job==='folio'&&r.manifest&&!r.charter&&r.at===2)job(add,'facsimile','Copy the charter on the flyleaf','Obtain the charter without visiting the strongroom. One move.',()=>{
    r.charter=true;step(c,'The impression on the paper is almost perfect. You draw in the top of the crown yourself.')
  },{cost:{ink:1}})
  if(c.job==='salt'&&!r.false)job(add,'canvas','Open a false bottom','Once per raid. Put the jars under canvas and lose all alarm. No move spent.',()=>{
    r.false=true;r.heat=0;c.log('You know which nail to pull. A scratch of canvas on wood and the deck looks empty again.')
  },{disabled:r.jars?'':'Take the jars first'})
  job(add,'hide','Let the guard pass','A move in hiding. Safe from the guard.',()=>{
    r.turn++;r.left--;c.log('A pair of hobnailed boots comes into view between the boards and disappears.')
    if(!r.left){if(r.at===0)leave(c);else{f.raid=null;c.log('You miss the tide and swim back empty-handed. You can try again.')}}
  })
  job(add,'swim','Abandon the raid','Swim back and retry. Lose this run’s haul.',()=>{f.raid=null;c.log('A narrow strip of black water separates you from safety. You swim it underwater.')},{group:'Overboard'})
}
const landings=[
  ['woods','The axe gang','A promise of dry boots to the cutters on winter duty.','The bootmaker is dead. Three generations of feet still come up to the counter to be measured.','cloth','core:home','A woman in a green apron goes round the whole company herself with a ball of string.','A stand of boot trees goes in by the road. By next winter all the woodcutters will have boots that fit their feet exactly.'],
  ['ruin','The abbots’ boys','A promise of release from the colours after a single harvest.','The old abbot has indeed released them. He had the harvest put back till the end of time.','bread','key:house','A little company of volunteers scythes a whole field in a day and carries in the harvest on mouseback.','You leave a single ear of rye to be gathered by each man as he pleases. Some choose to see out the summer.'],
  ['under','The drowned widow','A promise of a second ship for the woman whose husband went down with the first.','She wants to sail back for his body. She has a map drawn in the movements of moths about a lamp.','wood','inn:oar','Petrich brings his old boat. He has rigged it with a fine net for catching ghosts.','The mast bends under the pressure of the dark. In the morning there are two wet pairs of shoes by the fire.'],
  ['vine','The cooper’s child','A promise to return a child sent to court as a hostage.','A grandmother comes out to meet you. She has a birthmark in the shape of a little red cask. “I was the child. I’ve outlived every soul who would have known me.”','ink','core:post','Rue looks back through the years and finds the coopers waiting at the wrong gate. She sends them round to the vine fields.','She dictates a letter to her parents in the local tongue of the dead. The reply is a little red barrel of the wine they saved for her return.'],
  ['free','The lamp girls','A promise of light on the stairs down to the river.','Men have been waiting there to take the girls’ wages after the last shift. The mayor sends his regrets, together with a very substantial escort for his regrets.','oil','inn:twins','Two identical clerks go down the stairs in opposite directions. Each arrests the other. The attention of the city is very firmly on the stairs.','For the first time in a year the girls leave their tools at work. The lamps go all the way down to the landing.'],
  ['high','The snow guard','A promise to put the moon back over the pass.','The king borrowed the moon for a hunt. In the tent where he slept a white disk shudders under a cloth.','rope','inn:bell','Jaw lifts the moon with the aid of a sling and the bells give tongue for miles around.','You reel her out like a kite. There is a long silence as people check to see if she’ll stay up.']
]
const patron=c=>landings[c.f.route]
// Each household can supply two others. second travels alongside route.
// Once the first jar opens, sponsor keeps the goods safe through a seizure.
// Completed pairs become permanent two-way carriers, independent of the flag.
const trades=[
  {2:['boot trees','A cutter listens at the trunk. “This one wants to be a ship.” He puts the whole stand at the widow’s disposal.'],
   3:['oak galls','A child fills a little sack with oak apples. Each one, she says, has a letter inside. The grown-ups know how to get the ink out.']},
  {0:['old colours','The youngest lays the company colours on the table. “I’d sooner see those wrapped round a warm pair of feet.”'],
   5:['harvest rope','They twist a rope out of the stubble, passing the free end down the line until it reaches a field where it is already night.']},
  {4:['lamp oil','The widow pours out her last keg of lamp oil. “I used to keep one burning for him. Let him find me by all the lights of the town.”'],
   1:['ship’s biscuit','One thing the sea has never taken from her is her appetite. She sends six dozen biscuits with orders to soak them first.']},
  {4:['casks of oil','She taps a little cask behind the counter. A drop of oil quivers on the lip. She has saved enough, she says, to see a whole street home.'],
   5:['barrel hoops','The cooper’s child undoes the rope hoops on a hundred casks. They have held in a good deal more than the moon.']},
  {3:['lampblack','The girls hold a saucer over each lamp. A little water, a little gum and the whole city can write by its own light.'],
   0:['work aprons','One by one they take off their thick work aprons. “We’d better have those back. With pockets.”']},
  {1:['field bread','The guard open their packs. Each loaf has a hole through it for the sling. You thread the loaves on an arm.'],
   2:['sledge runners','In the moonlight a pair of sledge runners cast a single shadow. The guard turn them keel up and there is the start of a boat.']}
]
const destination=(c,i)=>landings[i][1]+' at '+c.place(landings[i][0]).name
function pack(c,add){
  const f=c.f
  if(f.route<0||f.sponsor>=0)return
  const i=f.route
  for(const key in trades[i]){
    const j=Number(key)
    if(f.delivered.includes(j)||f.second===j)continue
    const extra=f.plan!=='cloak'&&!covered(f)
    job(add,'pair'+j,'Also carry · '+landings[j][1],c.place(landings[j][0]).name+'. First stop supplies '+landings[j][4]+'. '+(extra?'Two jars add 1 suspicion. ':'Second jar hidden. ')+forecast(c,i,c.done(landings[i][5]),true)+' Finish both for a permanent ride.',()=>{
      f.second=j;c.log('Two jars in one sling. The voices start trading addresses. '+jobJournal(c))
    },{group:'Second jar'})
  }
  if(f.second>=0)job(add,'single','Carry just one jar','Leave the second promise here.',()=>{f.second=-1;c.log(jobJournal(c))},{group:'Second jar'})
}
export function jobScene(c){
  const f=c.f
  if(f.raid)return ship(f.raid)
  if(!f.phase)return 'The black hound raises a lip at you, thinks better of it and goes back to sleep. Under the settle hangs a little curtained door the size of a penny.'
  if(f.phase===1)return 'The customs lighter · Take the jars in the cold hold and get back to Landing. The manifest in the office, charter in the strongroom and mould in the kiln will shape the next job. You can also steal the wages or rescue a trapped animal. At alarm 3 or out of time, swim back empty and retry.\n\nPreparations · '+(Object.keys(f.scout).map(x=>stations[x][3]).join(' ')||'None yet.')+' Two leads will do. The regulars can help.'
  if(f.phase===2)return 'A hundred mouths ask you to keep the promises the king broke. “There’s only six need actual carrying,” says the girl. “But you’ll have his Excise after you. Get them proof, or get them on side.”\n\nHaul · '+show(f.booty)+'.'
  if(f.phase===3)return 'Six households · '+f.delivered.length+'/6 kept. Suspicion '+f.risk+'/5. At five, customs seizes the cargo until you recover it at the Last Court.'+(f.risk>=5?'':f.delivered.length===5?' The last delivery clears suspicion.':covered(f)?' Copies cover the next '+(2-f.delivered.length)+' without suspicion.':' Hide the boat between runs to clear suspicion. A friend’s help saves the distance tax.')+'\n\n'+jobJournal(c)
  if(f.phase===4)return 'A little blue flag flies under the settle. The girl in the red coat sits there with her feet in a thimble of water. She has one last errand for you.'
  if(f.phase===5)return 'The girl pulls your collar up round her ears. “He used to whistle when he went looking for me. No tune, just the one note.”\n\n'+jobJournal(c)
  if(f.phase===6)return 'The shield bearer hangs his coat on a nail. His sister hangs hers on the same nail. “Where are we going to live?”'
  if(f.result==='fleet')return 'The little blue flag is gone. On its nail you find a letter in a very small hand. “Today he let me take her out alone.” A smear of river mud serves for a seal.'
  if(f.result==='potter')return 'The siblings have set up a kiln in the old grate. A queue of new clay people waits to have their names cut into the soles of their feet.'
  return 'A little blue flag flies over the snug. Behind the red curtain the shield bearer is reading to his sister. On the sill a whole row of thimbles has sprouted green.'
}
export function jobJournal(c){
  const f=c.f
  if(f.raid)return 'A raid on the customs lighter is waiting at the private table.'
  if(f.phase===1){
    const n=Object.keys(f.scout).length
    if(n>=2||knows(c,'oar'))return 'Ready to board the lighter at the Firkin’s private table. '+n+' of 5 leads scouted.'
    return 'Scout '+(n?'one more lead':'two leads')+' at '+Object.keys(stations).filter(k=>!f.scout[k]).map(k=>c.place(k).name).join(', ')+'. Plan the raid in the taproom.'
  }
  if(f.phase===2)return 'Decide how to move the promises at the Firkin’s private table.'
  if(f.phase===3){
    if(f.risk>=5)return 'Recover the cargo at the Last Court.'
    if(f.route===-1)return 'Choose a promise at the private table in the Firkin.'
    const [at,title,desc,,,mark]=patron(c)
    const goods=f.sponsor>=0?'Carrying '+trades[f.sponsor][f.route][0]+' from '+landings[f.sponsor][1]+'.':c.done(mark)?'A friend can help.':'Bring '+patron(c)[4]+'.'
    return title+' at '+c.place(at).name+'. '+desc+' '+goods+' '+forecast(c,f.route,c.done(mark),f.second>=0)+(f.second>=0?' Then '+destination(c,f.second)+'.':'')
  }
  if(f.phase===4)return 'Ask after the last little passenger behind the settle.'
  if(f.phase===5)return returned(c)?'Call the old company at the Firkin’s private table or look for the shield bearer on Brackenford Green or at Saint Orra’s Keep.':
    'Look for the shield bearer at Saint Orra’s Keep'+(c.done('key:house')?'.':' or in the Hundred Acre War under the knight’s room.')
  if(f.phase===6)return 'Choose a home for the siblings at the private table.'
}
function board(c,add){
  const f=c.f,r=f.booty
  const plans=[
    ['cloak','Smuggle them under wool',true,'Begin at 1 suspicion. Spend cloth to hide the boat.',1,'Nettle sews a hundred thin pockets into the lining of an old blanket. Each one has a little hole for a nose.'],
    ['papers','Sail under royal charter',r.charter,'No distance tax. The Crown will collect a toll on future voyages.',0,'The harbourmaster peers at the Great Seal. He sticks out his tongue to taste the wax and bows you through.'],
    ['public','Print the manifest',r.manifest,'Each job pays 4 coin from subscribers. Begin at 2 suspicion.',2,'By dawn there are a dozen angry people outside the print shop. By noon there are two hundred. A little boy is collecting for your passage in his father’s shoe.'],
    ['copies','Leave a second cargo in bond',r.proof,'The first two jobs add no suspicion. The copies will want a home too.',0,'You press a little beeswax into the mould and breathe on it. Something shrugs. By morning you have a second boatload of promises, every one to be with you through thick and thin.']
  ]
  for(const [id,title,yes,hint,n,text] of plans)if(yes)job(add,id,title,hint,()=>{
    f.plan=id;f.risk=n;f.phase=3;c.log(text)
    c.mark(id,title)
  })
}
const covered=f=>f.plan==='copies'&&f.delivered.length<2
function risk(c,i,help,double){
  if(covered(c.f))return 0
  const base=help||c.f.plan==='papers'||c.job==='ford'||i<2||c.trait('sail')>=2?1:2
  return base+(double&&c.f.plan!=='cloak'?1:0)
}
function forecast(c,i,help=false,double=false){
  if(c.f.delivered.length===5)return 'Last delivery clears suspicion.'
  const next=c.f.risk+risk(c,i,help,double)
  return 'Suspicion '+c.f.risk+' → '+next+(next>=5?' · boat seized.':'.')
}
function deliver(c,help){
  const f=c.f,[,,,story,,,line,closing]=patron(c)
  const change=risk(c,f.route,help,f.second>=0),i=f.route
  f.risk+=change;f.delivered.push(i);f.route=-1
  if(f.plan==='public')c.give('coin',4)
  c.xp(help?'heart':'craft',2)
  c.log(story+'\n\n'+(help?line:closing)+(f.delivered.length===6?' Suspicion cleared.':' Suspicion +'+change+'.')+(f.plan==='public'?' Subscribers pay 4 coin.':''))
  if(f.second>=0){
    f.sponsor=i;f.route=f.second;f.second=-1
    c.log(trades[i][f.route][1]+' Next stop · '+destination(c,f.route)+'. Supplies aboard.')
  }else if(f.sponsor>=0){
    f.carriers.push([f.sponsor,i])
    c.log('The first return load goes back in a cart with a seat beside the driver. Ride either way between '+c.place(landings[f.sponsor][0]).name+' and '+c.place(landings[i][0]).name+' whenever you like.')
    f.sponsor=-1
  }
  if(f.delivered.length===6){
    f.phase=4;f.risk=0;c.mark('cover','Kept six promises on the King’s behalf');c.give('innFlag')
    c.log('The last jar breaks along its seam like a ripe fruit. All over the river boats are lowering their flags to you. You have the freedom of the water. Back at the Firkin there is still one small voice behind the settle.')
  }else if(f.risk>=5)c.log('The next morning the boat is gone. On the piling a neat little note gives the number of the Excise desk at the Last Court.')
}
function found(c){
  c.f.phase=6;c.mark('brother','Found One Hundred and Six’s brother')
  c.log('A man in a red coat holds out two fingers for the girl to climb aboard. “Little lamb. What did they tell you?”\n\nShe stands up very straight. “They promised you were the last.”\n\nHe opens the little buckle at his throat. Inside is a picture of an old woman who could easily be his mother. “This was my sister the last time I saw her. Looks like I got you both.”')
}
function returned(c){
  return c.done('key:wake')||c.done('key:ride')
}
export function jobActions(c,add){
  const f=c.f
  if(f.raid)return aboard(c,add,f.raid)
  if(!f.phase)job(add,'knock','Knock on the little door','Take a river job.',()=>{
    f.phase=1;c.log('“They’re taking the rest up to the kiln.” A voice comes through the door. “They fire the jars full, then they sell the silence. I was the only one that rolled out.”\n\nA little paper plan slides out, the deck of a customs boat. “Get them off. Please. We’re still alive in there.”'+(knows(c,'oar')?' Warril traces the line of the hull. He knows this boat.':''))
  })
  else if(f.phase===1){
    const n=Object.keys(f.scout).length
    for(const [k,[title,,,benefit]] of Object.entries(stations))if(!f.scout[k])job(add,'tip'+k,c.place(k).name,title+'. '+benefit,()=>{
      c.log(title+' at '+c.place(k).name+'. '+benefit)
    },{group:'Leads'})
    job(add,'raid','Board the lighter',n+' of 5 leads. All preparations persist after failure.',()=>raid(c),{hours:3,disabled:n<2&&!knows(c,'oar')?'Follow two leads or reconcile Warril and Petrich.':''})
  }
  else if(f.phase===2)board(c,add)
  else if(f.phase===3&&f.risk<5){
    pack(c,add)
    landings.forEach(([at,title,desc,,,mark],i)=>{
      if(!f.delivered.includes(i)&&f.route!==i)job(add,'promise'+i,title,c.place(at).name+'. '+desc+' '+(c.done(mark)?'With help · ':'')+forecast(c,i,c.done(mark))+(f.sponsor>=0?' Give up the return load and ride.':f.second>=0?' Unpack both jars first.':''),()=>{
        f.route=i;f.second=-1;f.sponsor=-1;c.log(jobJournal(c))
      })
    })
    const chart=f.path.reed===3&&f.branch.reed===0&&f.chartDay!==c.day
    if(f.risk)job(add,'conceal',chart?'Hide the boat under the post office':'Hide the boat',chart?'Clear suspicion with Reed’s chart. Once a day.':'Remove all suspicion. Spend cloth, or use guile 4 or stealth 2.',()=>{
      f.risk=0
      if(chart){
        f.chartDay=c.day
        c.log('The searcher puts his finger down exactly where your boat lies. “Two upstairs windows,” he says, “and a box for the outgoing post.”')
      }else c.log('Three long strips of grey and a handful of dandelion seeds. The customs boys pass your little patch of fog half a dozen times.')
    },{hours:chart?1:3,cost:chart||c.rank('guile')>=4||c.trait('stealth')>=2?{}:{cloth:1}})
  }else if(f.phase===4)job(add,'brother','Hear the one they left behind','Her brother fought for Sir Pim.',()=>{
    f.phase=5;c.log('“My brother used to carry Sir Pim’s shield. After the barley nobody came back to the village, so I walked all the way to court to ask the king.”\n\nShe climbs into your collar. “They put my words in a little jar. Here I am. Do you think he’d know me?”')
  })
  else if(f.phase===5&&returned(c))job(add,'roll','Call the old company','Find the man with the scar on his red cuff.',()=>found(c))
  else if(f.phase===6){
    const settle=(id,title,hint,text,item)=>{
      job(add,id,title,hint,()=>{
        f.phase=7;f.result=id;c.give(item);c.mark(id,title);c.xp('heart',3)
        c.log(text+(f.plan==='copies'?' The hundred little keepers of the boat ask if they can stay in your service. The next time you go out in rough water a hundred little hands hold you up.':''))
      })
    }
    settle('safe','Build a snug in the settle','They stay here. Receive the small key, a charm for speech and spirit.','You put a partition in and paper the back wall with an old map. At closing time you see a light come on behind the little red curtain. Two shadows go by it, first one way and then the other, as the brother teaches his sister the long march home.','innSmall')
    settle('fleet','Give them the little boat','They take work on the river. Receive the pilot’s coat for rain and sail.','Nettle breaks a tiny bottle of cordial across the bow. The brother holds the line till the last possible instant and leaps. His sister has the tiller firmly in her two hands. She is, she tells you later, the first of her kind to make a promise. To write.','innCoat')
    if(f.booty.proof)settle('potter','Give them the mould','They make new bodies for the broken promises. Receive clay gloves for craft and fire.','The body of a promise needs very little clay. The first one made is for a woman who gave her word she’d be home by Christmas. It goes off at once, barefoot, in the snow.','innGloves')
  }
  if(f.phase===7&&f.result==='safe'&&f.stew!==c.day)job(add,'stew','Send a crumb into the snug','A tiny helping of herbs for a loaf.',()=>{
    f.stew=c.day;c.give('herb',2);c.log('One entire green leaf, two of you to carry it. They have started a physic garden under the seat.')
  },{cost:{bread:1}})
  if(holds(c,'innCub')&&!f.fox)job(add,'cub','Find a den for the fox cub','Teach it to find valuables in the woods.',()=>{
    f.fox=true;c.log('Oates touches the little antler buds with an awed finger. The cub bites him, very gently. In Hartwood it can follow a trail no hound can smell.')
  })
}
export function jobRoad(c,add){
  const f=c.f
  if(f.phase===1&&stations[c.at]&&!f.scout[c.at]){
    const [title,hint,text,benefit]=stations[c.at]
    job(add,'scout'+c.at,title,hint+' '+benefit,()=>{
      f.scout[c.at]=true;c.xp('guile');c.log(text+' '+benefit)
    },{hours:1,group:'The customs lighter'})
  }
  if(f.phase===3&&f.risk>=5&&c.at==='court'){
    const order=f.path.reed===3&&f.branch.reed===1
    const argue=order||c.trait('speech')>=2||c.rank('heart')>=4,pay=!argue&&c.has('coin',3)
    const release=work=>()=>{
      f.risk=0
      if(order)c.log('The seal is good. The clerk brings the boat round himself and insists on going with you as far as the bank to put in an hour with a shovel.')
      else c.log((work?'You copy seizure notices until your thumb is black.':pay?'You pay three pennies. The clerk makes a great business of blotting the receipt.':'You have to tell the whole story four times.')+' The clerk opens a drawer under the desk. There is the boat, sailing in an inch of ink.')
    }
    job(add,'release',order?'Show Reed’s public works order':'Recover the seized boat',order?'Recover the boat and clear suspicion for free.':argue?'Argue your case and clear suspicion.':pay?'Pay the fine and clear suspicion.':'Work off the fine and clear suspicion.',release(!argue&&!pay),{hours:argue?1:pay?2:8,cost:pay?{coin:3}:{}})
    if(pay)job(add,'workfine','Work off the fine','Recover the boat and clear suspicion. Keep your money.',release(true),{hours:8})
  }
  if(f.phase===3&&f.risk<5&&f.route>=0&&patron(c)[0]===c.at){
    const [,title,,hint,material,mark,line]=patron(c)
    const supplied=f.sponsor>=0
    job(add,'keep','Keep the promise · '+title,(supplied?'Use the '+trades[f.sponsor][f.route][0]+'. ':hint+' ')+forecast(c,f.route,false,f.second>=0),()=>deliver(c,false),{hours:2,cost:supplied?{}:{[material]:1}})
    if(c.done(mark))job(add,'aid','Ask for help · '+title,line+' '+forecast(c,f.route,true,f.second>=0),()=>deliver(c,true),{hours:1})
  }
  for(const pair of f.carriers){
    const side=pair.findIndex(i=>landings[i][0]===c.at)
    if(side<0)continue
    const j=pair[1-side],at=landings[j][0],load=trades[pair[0]][pair[1]][0]
    job(add,'carrier'+j,'Ride to '+c.place(at).name,'On the '+load+' cart. Free in either direction.',()=>{
      c.move(at);c.log('The driver taps the board beside her. “Still got your seat.” A hundred little voices rattle in the spokes all the way to '+c.place(at).name+'.')
    },{group:'Household carriers',hours:1})
  }
  if(f.phase===5&&(['knMarch','ruin'].includes(c.at)||returned(c)&&c.at==='green'))job(add,'look','Look for the little shield bearer','The girl in your collar knows his name.',()=>found(c),{hours:1})
  if(f.fox&&c.at==='woods'&&f.hunt!==c.day)job(add,'hunt','Follow the six-footed cub','Recover a trinket once a day.',()=>{
    f.hunt=c.day;const item=c.pick(['ink','oil','iron','gem']);c.give(item)
    c.log('A glint of white among the roots. You kneel, and a six-footed streak of fur hits you in the chest. The prize is '+item+'.')
  },{hours:2})
  const ports=['quay','free','still','under','coast']
  if(f.phase>=4&&ports.includes(c.at))for(const p of ports)if(c.at!==p)job(add,'boat'+p,c.place(p).name,f.result==='fleet'?'Free passage with the siblings.':'Aboard the little boat.',()=>{
    c.move(p);c.log(f.result==='fleet'?'You whistle a single note. A girl in a red coat puts the tiller hard over and comes alongside to take you aboard.':'The little blue flag goes up. All the water between here and there slides under the keel.')
  },{group:'Free of the river',hours:1,cost:f.plan==='papers'&&f.result!=='fleet'?{coin:1}:{}})
}
