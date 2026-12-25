import {attack} from './fight.mjs'
import {cheer,dayAtSea,has,market,pay,place,repair,start,t,territory,walk,wanted} from './sea.mjs'
import {saved,before,bothDays} from './yesterday.mjs'
import {recruit} from './loft.mjs'

const history=[
  ['The Admiralty’s account','On the fourteenth of May the fleet of the Inner Sea, commanded by Admiral Maud Cod, took up a position in the channel and engaged a force of pirates from three municipalities. No losses. No expenditure of shot. No prisoners. The day concluded without incident.'],
  ['The prisoners’ account','They came under white flags by invitation to give terms of surrender. The admiral asked for the use of the roads in perpetuity. We thought she meant the anchorage. She meant the roads of the sun, from morning to evening. In exchange we were to get as much use as we wanted out of one particular day.'],
  ['The paymaster’s account','Admiral Cod had only been given the command for a day. It made a difference to her pension. On her orders I wrote “the fourteenth” wherever there should have been a fifteen. I was sixteen years old.\n\nPetty Gray looks you square in the face. “I was going to take it back. I’d even sharpened the pen.”'],
  ['The missing years','“We kept a bit of the day with us, a little bit, like a splinter in a finger.” Petty shows you the red line under her nail. “Seven years ago they opened up the old roads, even the one you take to get to yesterday. Since then pieces of us have been turning up all over the coast.”\n\nShe takes her hand away. “I thought if I found somebody young enough and with a good ship …”']
]
const hands=[
  ['Petty’s boat',2,'Always available.',()=>true],
  ['The white squadron',3,'Have two escorts in line.',f=>f.line.length>=2],
  ['Caspar’s cables',3,'Rescue Ladder.',f=>f.cities[0]],
  ['The wedding fleet',3,'Bring the ring to Vesper.',f=>f.married],
  ['The school',2,'Bring Blue Kitt’s reader.',(f,c)=>has(c,'tideBook')],
  ['The League',4,'Govern two ports.',f=>territory(f)>=2],
  ['The pigeon service',2,'Recruit two contacts.',f=>f.spy.filter(s=>s.ally).length>=2],
  ['Pear Sea pilots',3,'Help the whale or master the Navel in the Pear Sea.',(f,c)=>c.done('sail:accord')||c.done('sail:pilot')||c.done('sail:escape')]
]
const lines=['East buoy','West buoy','Offshore']
function loads(c){
  const f=c.f
  const r=[0,0,0]
  for(const [i,[,w,,test]] of hands.entries())if(test(f,c))r[f.net[i]]+=w
  return r
}
const cargo=c=>loads(c).slice(0,2).join(' / ')
function caught(c){const [a,b]=loads(c);return a===b&&a>=5}
function cordon(c,add){
  const f=c.f
  for(const [i,[name,w,hint,test]] of hands.entries()){
    if(!test(f,c))continue
    const next=(f.net[i]+1)%3
    market(c,add,'unit'+i,name+' ('+w+') → '+lines[next],()=>{
      f.net[i]=next
      c.log(name+' report from '+lines[next]+'. East and west · '+cargo(c)+'.')
    },{group:'Relay stations',hint:'Now at '+lines[f.net[i]]+'. Click to cycle east, west, offshore.'})
  }
  market(c,add,'musterRoll','Review possible volunteers',()=>{
    c.log(hands.map(([name,w,hint,test])=>name+' ('+w+') · '+(test(f,c)?'ready':hint)).join('\n'))
  })
  add('relay','Send the recall',{disabled:caught(c)?'':'Balance east and west at 5 or more each',hint:'Save the crews of both fleets without firing. One sea turn.'},()=>{
    f.recall=true
    c.log('The first man lifts his arm in the east and a little puff of smoke goes up in the west. Two thin plumes approach one another over the water. The school of Fathom is reading the signals aloud.\n\n“Your … term … of … office … has … expired.”\n\nA long silence. The men at the oars on the nearest galley let go first. Then one of the captains steps down and goes for a swim. He is still swimming, very happily, when the last of the admiral’s flags come down.')
    c.move('tideMuster');dayAtSea(c);c.xp('heart',3)
    c.mark('recall','Ended an admiral’s command by semaphore')
  })
  walk(c,add,'return','Back to the muster','tideMuster','The two signal buoys swing on their chains.')
}
function law(c,add){
  const f=c.f
  const facts=[
    ['Witness','Bring Petty to the stand','Hear the paymaster’s account.',f.read.includes(2),'“Me,” she says. “It was me that changed the date.” Her voice carries the length of the deck. Nobody says a word about her age.'],
    ['Charter','Produce a writ','Govern any Crown charter port or carry two bounties.',f.services>=2||f.gov.some(g=>g?.kind==='chartered'),'Your commission goes down on the table. In the seventh paragraph a date. The fifteenth. Signed by the Crown. The advocate asks to borrow some spectacles.'],
    ['Copy','Read the roll of absences','Copy a muster in a loft or post the drowning list in the Pear Sea.',f.seenRoll||c.done('sail:inquest'),'You read from the list. As each name comes up, somebody in the crowd answers. Three hundred and ten witnesses are present without leave.'],
    ['Bell','Call the four watches','Govern all four ports or have an ally in each.',territory(f)===4||f.spy.every(x=>x.ally),'A bell begins to ring. Another takes it up, a fraction lower. Then the four great bells of the four royal ports are ringing together, in broad daylight, for a new year. The date on the writ is a little dusty.'],
    ['Marriage','Submit the wedding register','Deliver Edy’s ring.',f.married,'The bridegroom is still waiting. His evidence is the state of the wedding cake. A piece GROWN INTO A ROCK is passed round the court and weighed.']
  ]
  for(const [id,label,hint,done,msg] of facts)if(!f.proof.includes(id))market(c,add,'prove'+id,label,()=>{
    f.proof.push(id);c.log(msg)
  },{group:'Evidence',hint,disabled:done?'':hint})
  add('ruling','Seek a ruling',{disabled:f.proof.length<3?'Present any three exhibits':'',hint:'End the commission by law. No battle.'},()=>{
    f.trialWon=true;c.mark('trial','Won the case of the lost day');c.xp('lore',3)
    c.log('The judge speaks from behind a white napkin. She is eating her lunch.\n\n“On the first point,” she says, “this is excellent cake.” She considers the second point a long time. “As to the fourteenth, it seems to me you’ve all had quite enough of it.”\n\nThe writ is struck through. An enormous sigh runs up and down the line. The admiral, who has been standing on the edge of the crowd all this time, asks to see your paymaster.')
    c.move('tideMuster')
  })
  walk(c,add,'return','Back to the muster','tideMuster','The court grants you an adjournment.')
}
const over=f=>f.recall||f.lastBattle||f.trialWon
function clear(c){
  const f=c.f
  f.clear=true
  c.mark('tomorrow','Brought tomorrow to the lost fleets')
  c.give('tideWatch');cheer(f,6);repair(f,99);wanted(f,-6);f.threat=null
  c.log('Petty takes a penknife from the pocket behind her ear. It is a small thing with a tortoiseshell handle. She scrapes away the four and in its place, very carefully, she writes a five.\n\nYou hear a single click. A man steps forward and catches the cup that has hung all morning above the water. His sleeve is already wet with tea.\n\nAdmiral Maud Cod is walking down the gangway of her ship. At the bottom she stops and waves to a girl on the quarterdeck of yours. From beside you Petty waves back.\n\nThere’s a warm little tick in your pocket. It’s the admiral’s watch. The hands are moving.')
  c.move('tideNext')
}
function congress(c,add){
  const f=c.f
  if(f.clear){
    walk(c,add,'next','Visit the fifteenth','tideNext','For a hundred and thirty-nine years, the day after was a rumour. Now you know the way.')
    return
  }
  for(const [i,[label,msg]] of history.entries())market(c,add,'roll'+i,label,()=>{
    if(!f.read.includes(i))f.read.push(i)
    c.log(msg)
  },{group:'History of the war'})
  if(!over(f)){
    const soft=(f.spyOrders?4:0)+(f.local[3]==='salute'?3:0)+(f.mirror?3:0)
    attack(c,add,'last','Engage Admiral Cod','admiral',{soft,name:'Admiral Cod’s Little Mercy'},'Start against '+(20-soft)+' hull. Caspar, the pensioner’s salute and yesterday’s ship all weaken her.','','End the blockade')
    walk(c,add,'court','Contest the date in court','tideTrial','Petty asks for a clean shirt before going in.')
    walk(c,add,'net','Rig a recall by semaphore','tideNet','Blue Kitt’s plan is simplicity itself. Send the recall from both halves of the sea at once.',0,has(c,'tideBook')?'':'Bring Blue Kitt’s reader from Fathom')
  } else {
    add('fifteen','Advance to the fifteenth of May',{hint:'Recover the fleet. You can still visit the old day through the watch.',disabled:saved(f)<3?'Get all three cities through the bells':!f.read.includes(2)?'Hear Petty’s account':''},()=>clear(c))
  }
}
function next(c,add){
  const f=c.f
  if(!f.visitCod)add('visitCod','Find the old admiral',{},()=>{
    f.visitCod=true
    c.log('She has a place in the market selling fish. On a slow day, she tells you, she can disappoint as many as thirty people before breakfast.\n\n“Would I do it again? I don’t know. It was a fairly pleasant day. I’d lost a son the previous week, but he’d left a little girl behind. Used to do my copying for me. I thought if by some means I could keep her at the same age …”\n\nPetty, passing with a basket, stops to tell her grandmother what she thinks of the price of the fish.')
  })
  if(!f.retired)add('oldKnife','Launch a public packet service',{hint:'Spend 6 marks. Earn 4 coins per daily crossing between Rimhaven and the Jade Estuary.',disabled:f.chest<6?'Need 6 marks':''},()=>{
    f.retired=true; c.mark('packet','Opened a packet line for pirates and passengers')
    c.log('The first ticket is sold to a farmer with a hive under his arm. The ticket clerk asks how many passengers. He sits down on his hive and thinks about it for quite a while.')
  })
  if(!f.oath)add('oath','Ratify the Floating Articles',{disabled:territory(f)<2||new Set(f.law).size<3?'Govern two ports and pass three different articles':'',hint:'Set every port you hold to mood 5 with a full garrison. Gain 12 marks.'},()=>{
    f.oath=true;pay(f,12)
    for(const g of f.gov)if(g){g.mood=5;g.garrison=3}
    c.mark('oath','Founded the first Floating Parliament')
    c.log('Nobody will let the others have the seat of government. The seat is therefore carried out into the middle of the harbour and set down on four barrels. From the shore you can just hear the speaker calling the first parliament to order.')
  })
  if(!f.dance&&f.married)add('dance','Go to Edy’s wedding',{hours:4},()=>{
    f.dance=true;c.give('gem',2)
    c.log('The bride asks you to play something slow. The groom asks the opposite. You leave it to the drummer. They dance until their shoes come apart and even then neither of them will hear of stopping. The groom presents you with the rest of the wedding cake in a velvet bag.')
  })
  add('fifteenHome','Sail back to the quarterdeck',{},()=>{
    c.move('tideDeck'); c.log('The Knife Tide is still there. A mark on the water like the crease in a folded page.')
  })
}
export default {
  init:()=>({net:hands.map(()=>2),read:[],proof:[]}),
  places:{
    tideTrial:place('Prize court in extraordinary session','Every judge within a hundred miles of the water has been brought to the flagship. All but one have had to excuse themselves on the grounds of piracy. The one remaining is the quartermaster of a small merchant brig, enormously interested in questions of time.'),
    tideNet:place('The signal buoys','Two signal stations face one another across the tide. To send the same call at the same instant you must match the power at each end exactly. A little less than a hundred flags are being pressed and folded by the school.'),
    tideNext:place('The fifteenth of May','A perfectly ordinary morning. Rain falling in the harbour and two captains quarrelling over a chicken. On the quay a very old woman stands patiently holding the hand of a little girl while she learns to walk.')
  },
  items:{
    tideWatch:{name:'Admiral Cod’s watch',desc:'The only watch that keeps the fourteenth of May. Revisit the day at the red line or go straight to the fifteenth from the Little Knife.'}
  },
  scene(c){
    const f=c.f
    if(c.at==='tideMuster')return 'Rescued '+saved(f)+'/3. '+(f.clear?'Tomorrow is open.':over(f)?'The fleet has stood down. Save every city and hear Petty before advancing the date.':'Break the blockade in battle, by legal challenge or by Kitt’s signal relay.')
    if(c.at==='tideNet')return 'East / West · '+cargo(c)+'. Match at least 5 each.\n'+lines.map((label,n)=>label+' · '+hands.filter((h,i)=>f.net[i]===n&&h[3](f,c)).map(([name,w])=>name+' '+w).join(', ')).join('\n')
    if(c.at==='tideTrial')return 'Evidence entered '+f.proof.length+'/3. A third exhibit will bring the case to judgment.'
    if(c.at==='tideNext')return 'Fleet chest '+f.chest+' marks · '+territory(f)+' harbours · '+new Set(f.law).size+' articles passed.'
  },
  actions(c,add){
    if(c.at==='tideMuster')congress(c,add)
    if(c.at==='tideNet')cordon(c,add)
    if(c.at==='tideTrial')law(c,add)
    if(c.at==='tideNext')next(c,add)
    if(c.at==='tideDeck'&&c.f.clear)walk(c,add,'next','Wind the admiral’s watch','tideNext','You step out into a soft rain.')
  },
  tests:[
    {name:'first floating parliament',steps:[start,t('council toddy lawschool lawexiles lawboardLaw up map'),[0,1,2,3].map(i=>[t('port'+i),recruit,t('chart')]),t('patrol deck yesterday'),bothDays,t('muster roll2 court proveWitness proveBell proveCopy ruling fifteen oath')],check:c=>c.done('tide:oath')&&c.done('tide:league')&&c.done('tide:loft')},
    {name:'a pension for granny',steps:[before,bothDays,t('today map port3 streets groom history3 listen harbour chart deck yesterday muster roll0 roll1 roll2 roll3 court proveWitness proveCopy proveMarriage ruling fifteen visitCod oldKnife dance fifteenHome next fifteenHome dock go:rim packet')],check:c=>c.done('tide:tomorrow')&&c.f.retired&&c.at==='jade'},
    {name:'strike her colours',steps:[before,bothDays,t('today map port3 streets history3 listen harbour chart deck yesterday muster roll2 last in gun load gun load gun rescue fifteen')],check:c=>c.f.lastBattle},
    {name:'a signal from two sides',steps:[before,bothDays,t('today map port3 streets groom harbour chart deck yesterday muster roll2 net musterRoll unit3 unit0 unit2 unit2 unit4 unit4 relay fifteen')],check:c=>c.f.recall}
  ]
}
