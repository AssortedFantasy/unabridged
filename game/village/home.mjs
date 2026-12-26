// The cottage remains useful to single parents, widows and established
// partners from the Firkin and Pair. Children share the village clock.
import {houses,age,alive,adults,person,closeness,join,traits,bond,clamp,act,menu,oneOf,can,note,record,jobName,trades,jobs,make,name,whereabouts} from './common.mjs'
import {vacancy,bedsFor,dependants,ready} from './sim.mjs'
import {phase} from './diary.mjs'
import {privateScene,privacy,childWords} from './intimate.mjs'
const home=act('Long Cottage')
const parent=act('Around the table')
const date=act('Walking out')
export const domestic=()=>({family:[],homeView:'',spouse:0,walking:0,courted:0,dates:[],vows:0,keeps:[],pupil:0,call:0,bairn:0,nest:'',pantry:0})
export const familyItems={
  villageRing:{name:'Malt End wedding band',desc:'A line of little dashes inside shows the distance home in miles.',tags:'metal silver',slot:'charm',traits:{heart:1,spirit:1},value:12},
  villagePin:{name:'Parent’s pin',desc:'A crooked little silver animal, made to fasten two pieces of a family together.',tags:'metal art',slot:'charm',traits:{vigor:4,focus:1},value:14},
  villageLunch:{name:'Dinner tied in a cloth',desc:'The second helping. Eat for 7 health on the road.',tags:'food',value:4},
  villageMap:{name:'School map of Brackenford',desc:'Drawn from the height of a child. All the gaps in the hedges are marked.',slot:'offhand',tags:'paper art',traits:{speed:1,sight:2},value:9}
}
// The deed records a promise, even if the two have since parted. A
// temporary stay back at the hall (no pair.away) keeps the key.
const atHall=c=>({S:'Sella',M:'Moth',J:'Joa'})[c.state.flags.pair?.partner]
const sharesKey=c=>c.f.other&&(c.f.other===atHall(c)||c.f.other==='your companion')
const housemate=c=>sharesKey(c)?c.state.flags.pair?.split?'':atHall(c)||c.f.other:c.f.other
export function returnedKey(c){
  const f=c.f
  if(!c.state.flags.pair?.split||!sharesKey(c))return
  const who=atHall(c)||f.other
  f.other=''
  note(c,who+' gives back the key to Long Cottage. There’s a loop of string through it now, long enough to wear round your neck.'+
    (f.bairn?' The midwife still has the date down in her book.':f.family.length?' You put it aside for the children.':''),true)
}
function elsewhere(c){
  const inn=({lin:'Linnet',reed:'Reed',war:'Warril'})[c.state.flags.inn?.vow]
  if(c.done('inn:wedding'))return inn||'your spouse at the Firkin'
  if(!c.state.flags.pair?.split&&(c.done('pair:home')||c.done('pair:road')))return atHall(c)||'your companion'
  if(c.done('inn:flat'))return inn||'your housemate at the Firkin'
  return ''
}
const nursery=f=>f.family.map(k=>person(f,k)).filter(Boolean)
const stages=[
  [0,'Infancy','There’s a small hard bump in the gum where the first tooth will come. Everyone who calls at the cottage brings an opinion.'],
  [3,'First errands','A jug of milk has to go round to the bakehouse. It comes back half full of leaves and a small, determined snail.'],
  [6,'School days','On the way to school there is a wall high enough to walk along and a ditch deep enough to drown in. One morning you catch the whole school doing the journey on its hands.'],
  [10,'The first wage','Two pennies on the table from the cart yard. “One of them is for you, for what you spent when I was little.”'],
  [14,'Independence','There’s a bag by the door. Inside it are three sandwiches, a stone with a hole in it and a letter addressed to you. The letter starts with I AM FINE in very large capitals.'],
  [18,'Coming of age','A hand goes up to the beam over the door. There is no room for any more marks there. Someone will have to reach for a chair.']
]
const lesson=[
  [['Take the night shift','You walk the boards all night. At dawn a head finally comes to rest on your shoulder.','heart','merry'],['Carve a teething ring','At three in the morning there is a small, determined sawing noise and then, miraculously, silence.','craft','shy']],
  [['Let the child finish the errand','You follow at a distance. At the bakehouse a small voice asks for a receipt. “Only they’ll say I drank it.” The baker writes one in flour on a sleeve.','wild','steady'],['Draw a map of the way','A dot for every dog. A cross for the big one. A picture of a hat to stand for you.','lore','careful']],
  [['Go along the top together','The ground looks a good deal farther off than you expected. A warm hand takes yours.','blade','fierce'],['Organise a race round the safe way','The first three finishers get to ring the school bell. The last gets to call time.','guile','proud']],
  [['Take the penny seriously','You get the book out and enter it in the ledger. A small finger follows the nib from one column to the next.','lore','careful'],['Spend both pennies on a holiday','You are at the ferry before the morning mist has lifted. On the way home you see an otter turn a stone over with its foot.','wild','steady']],
  [['Arrange a place on a cart','The carrier has the good sense to pay a proper wage. The first letter you get has a picture of a waterfall on the back.','guile','proud'],['Ask to be shown the road','It takes you an hour to get your breath back at the top of the pass. From here the whole of Malt End would fit in a pocket.','heart','merry']],
  [['Hand over a set of tools','The little brass hasp on the chest snaps shut as well as it ever did. You have no idea what to do with the space under the stairs.','craft','shy'],['Offer a key to the cottage','You leave the key on the table, beside a stack of clean clothes. It’s gone in the morning. At midnight the familiar scrape of it in the lock.','heart','steady']]
]
function household(f,p){
  const n=phase(f,p)
  return p.name+' · '+age(f,p)+' · '+stages[n][1]+' · '+jobName(p.trade)+' · Trust '+p.trust+' · '+(p.memories||[]).length+' shared memories.\n\n'+(!p.memories?.includes(n)?stages[n][2]:'You have a piece of this time in the book. '+(n<5?'The next chapter starts at '+stages[n+1][0]+'.':'A grown child can take up work, marry and have a family in the lane.'))
}
export function homeScene(c){
  const f=c.f
  if(f.homeView==='private')return privateScene(c)
  if(!f.made.cottage)return 'The last house stands empty. A cat goes in and out by the hole where the lock should be. Put up the rent or do the repairs to make a home. You can share it with a partner or raise a family on your own.'
  if(f.homeView==='family'&&person(f,f.pupil))return household(f,f.people[f.pupil])
  if(f.homeView==='love'){
    const p=person(f,f.walking)
    if(!p)return 'Walking out · Invite an interested adult you know at trust 3. A widow or widower needs time. Those you have raised belong to your family for life.'
    return p.name+' · '+traits[p.nature][0]+' · '+f.dates.length+'/3 outings · Trust '+p.trust+'.\nOne date a day. At least three together and trust 6 for a proposal. You can stop at any time.'
  }
  if(f.homeView==='care')return 'Each new arrival needs a bed. Take a child in from the parish, offer a place to an orphan in the lane, or plan a baby with a partner. All are entered in your family book and continue to grow while you travel.'
  if(f.homeView==='kitchen')return 'A good meal takes something filling and something to season it. Use two things from your pack. Stock · '+(f.nest?c.item(f.nest).name:'pot empty')+'. Leftovers · '+f.pantry+' portions.'
  const p=person(f,f.spouse),other=housemate(c)
  const hook=f.chairLeft?'There’s a pale patch where '+f.widow+'’s coat used to hang.':'The hook by the door still holds '+f.widow+'’s coat.'
  return 'Long Cottage · '+vacancy(f,6)+' free beds. '+(p?'Married to '+p.name+'.':other?'You keep house with '+other+'.':f.widow?hook:'An empty chair at the table.')+'\n\n'+(nursery(f).map(q=>q.name+' · '+age(f,q)+' · '+stages[phase(f,q)][1]).join('\n')||'A row of old pencil marks gives the height of people who grew up in this house.')+(f.bairn?'\nA birth expected on day '+f.bairn+'.':'')
}
const courting=[
  ['merry','Dance on the green','The first time round you hit the same patch of loose gravel in the same way. The second time each of you has made a private plan to save the other. The result is a long sit in the grass.','heart'],
  ['shy','Read in the chapel porch','A book open on two knees. The page has a good hundred words on it and a fine engraving of a deer, but you spend the whole evening conscious of a thumb.','lore'],
  ['careful','Help with the accounts','The books balance to a penny. The whole of the next page disappears under a drawing of a house, each of you adding a room in turn.','craft'],
  ['steady','Walk to the water','The sea is out. You walk for a long time before either of you thinks of turning round. When you do, you find someone has written a question in the sand with a stick.','wild'],
  ['proud','Play for the price of supper','You get the high throw. Your companion asks for another and a third. By the time you stop you have paid for supper twice and taken the cook into your confidence.','guile'],
  ['fierce','Fence with the bean poles','A stinging touch on the wrist. You surprise yourself by laughing. Your opponent stands there holding the pole out at full stretch, very pleased.','blade']
]
const relative=(f,p)=>p.ward||p.raised||f.family.includes(p.id)||p.parents.some(k=>f.family.includes(k))||p.line?.some(k=>f.family.includes(k))
function dates(c,add){
  const f=c.f,p=person(f,f.walking)
  if(!p){
    for(const q of adults(f))if(ready(f,q)&&!relative(f,q)&&!q.spouse&&q.h!==6){
      date(add,'ask'+q.id,q.name,traits[q.nature][0]+' · Trust '+q.trust+'.',()=>{
        f.walking=q.id;q.walking=true;f.dates=[];c.log('“Yes,” says '+q.name+'. Then, after a moment, “That was rather quick, wasn’t it?”')
      },{group:houses[q.h],disabled:q.trust<3?'Needs trust 3':''})
    }
    return
  }
  for(const [i,[kind,title,line,skill]] of courting.entries())if(!f.dates.includes(i))date(add,'outing'+i,title,kind===p.nature?'A favourite. +2 trust.':'+1 trust.',()=>{
    f.dates.push(i);f.courted=f.day;bond(p,kind===p.nature?2:1);c.xp(skill,2);c.log(line)
  },{hours:3,disabled:f.courted===f.day?'Another day':''})
  const kids=dependants(f,p)
  const busy=vacancy(f,6)<kids.length+bedsFor(p)
  if(f.dates.length>=3)date(add,'marry','Ask '+p.name+' to marry you','Move in together'+(kids.length?' with '+kids.length+' dependent children':'')+'. Exclusive while married.',()=>{
    f.spouse=p.id;p.spouse=true;f.vows++;f.weds++;f.walking=0;p.walking=false;p.h=6
    for(const q of kids){
      q.h=6;q.ward=true
      if(!f.family.includes(q.id))f.family.push(q.id)
      if(!q.parents.includes(0))q.parents.push(0)
    }
    if(kids.length)c.mark('parent','Welcomed a child at Long Cottage')
    f.homeView='';c.mark('married','Married in the lane');c.give('villageRing')
    note(c,p.name+' stands beside you with a little nosegay of bog mint. You both take a bite out of the same loaf and turn the key together. The crowd has left you a path to the door exactly wide enough for two people holding hands.',true)
  },{cost:{bread:1,cloth:1},hours:4,disabled:p.trust<6?'Needs trust 6':busy?'Make room in the cottage first':c.done('inn:wedding')?'Already married at the Firkin':''})
  date(add,'finish','End the courtship','Stay on friendly terms.',()=>{
    p.walking=false;f.walking=0;f.dates=[];p.stop=f.day+7
    c.log('You walk home by separate roads. There is a painful moment where the roads come together again at the well. Then one of you smiles.')
  })
}
export function addChild(c,p,story,coParent=c.f.spouse,other=housemate(c)){
  const f=c.f
  f.family.push(p.id);p.h=6;p.ward=true;p.trust=Math.max(2,p.trust);p.memories=[]
  if(coParent&&!p.parents.includes(coParent))p.parents.push(coParent)
  // People from outside the lane have names but no local resident ID.
  // The entry belongs to the child even after a cottage key is returned.
  if(other)p.otherParent=other
  if(!p.parents.includes(0))p.parents.push(0)
  f.homeView='';c.mark('parent','Welcomed a child at Long Cottage')
  note(c,story+' '+p.name+' has a bed at Long Cottage.',true)
}
export function bornAtHome(c){
  const f=c.f
  if(!f.bairn||f.day<f.bairn)return
  const p=make(f,6,0,{parents:[0]})
  f.born++;f.bairn=0
  addChild(c,p,'A new cry in the house. For three minutes nobody thinks to do anything but stare.',f.second,f.expectedWith||'')
  f.second=0;f.expectedWith=''
  c.mark('birth','Entered a birth in the book at Malt End')
}
function foster(c,add){
  const f=c.f
  const free=vacancy(f,6)
  const full=free<=0?'Make room first':alive(f).length>=30?'The lane is full':''
  if((f.spouse||housemate(c))&&!f.bairn)home(add,'expect','Plan for a baby','The midwife expects a new arrival in 21 days. Reserve a bed.',()=>{
    f.bairn=f.day+21;f.second=f.spouse;f.expectedWith=housemate(c)||''
    note(c,'The spare room is to be whitewashed. You go to bed that night with a long list of names, and wake up to find they have all been crossed out but one.',true)
  },{cost:{cloth:1,herb:1},hours:2,disabled:full})
  for(const [years,title,story] of [[1,'Take in the foundling','The nurse gives you the little brown hat that came in the basket. There’s a pair of initials inside in three different hands.'],[7,'Offer a home to a schoolchild','The child comes down the stairs in a pair of polished shoes much too big. “I know how to wash up and put out fires. I expect you want to know what happened to my last house.”'],[16,'Give the older youth a place','“I’ve got two years on the parish list. Everyone always takes the little ones.” The young person looking you over has already worked out where to keep a bicycle.']]){
    home(add,'foster'+years,title,'Age '+years+'. Permanent family. Requires bread, time and a free bed.',()=>{
      const q=make(f,6,years);addChild(c,q,story)
    },{hours:3,cost:{bread:2},disabled:full})
  }
  for(const q of alive(f))if(age(f,q)<18&&!q.ward&&!q.parents.some(id=>person(f,id)))parent(add,'take'+q.id,'Offer a home to '+q.name,'Become family.',()=>{
    addChild(c,q,'You accompany the cart on foot. For the first mile neither of you looks back.')
  },{hours:2,disabled:free<1?'Needs a bed':q.trust<2?'Needs trust 2':''})
}
function child(c,add,p){
  const f=c.f,n=phase(f,p),y=age(f,p)
  childWords(c,add,p)
  if(!p.memories?.includes(n))lesson[n].forEach(([title,line,skill,kind],i)=>{
    parent(add,'parent'+i,title,'Remember this together. Shape temperament · '+kind+'.',()=>{
      ;(p.memories??=[]).push(n);p.nature=kind;bond(p,2);c.xp(skill,2)
      f.keeps.unshift('Day '+f.day+' · '+p.name+' at '+y+'. '+line);f.keeps=f.keeps.slice(0,18)
      c.log(line)
      if(p.memories.length===3){c.give('villagePin');c.mark('pin','Filled three pages of a child’s book')}
      if(n===2)c.give('villageMap')
      if(n===5){c.mark('grown','Raised a child to adulthood');p.raised=true}
    },{hours:2})
  })
  if(y<18)parent(add,'play','Take the afternoon out','Share a meal. Gain 2 trust and one extra lesson if studying.',()=>{
    p.played=f.day;bond(p,2);if(p.study)p.lessons=clamp(p.lessons+1,0,8)
    c.log(y<4?'A prolonged game involving the corner of a blanket and the spectacular reappearance of your face.':y<10?'You plot the course of a floating stick from the ditch at the bottom of the lane to the mouth of the Orr. It gets stuck under a hen.':'You go through the old rate book together looking for the year a whole year’s wages disappeared under the heading “Necessary repairs”.')
  },{hours:3,cost:{bread:1},disabled:p.played===f.day?'Already spent time today':''})
  if(y>=18&&p.h===6){
    const children=dependants(f,p)
    for(let h=0;h<6;h++)if(vacancy(f,h)>=bedsFor(p)+children.length)parent(add,'launch'+h,'Help move to '+houses[h],
      'An independent room and three coin to get started.'+(children.length?' Dependent children come too.':'')+(p.due?' Reserve a bed for the baby.':''),()=>{
      p.h=h;p.money+=3;bond(p)
      for(const q of children)q.h=h
      note(c,p.name+' has a key of their own at '+houses[h]+'. For the first three weeks the fire is laid on both hearths by someone with the same early habit.',true)
    },{hours:2,cost:{coin:3},group:'Leaving home'})
  }
  if(y>=18&&trades[p.trade]&&p.trust>=5&&p.helped!==f.day)parent(add,'errand','Ask for help with errands','One delivery from their trade and a day’s pay.',()=>{
    p.helped=f.day;const id=trades[p.trade][5];c.give(id);c.give('coin',2)
    c.log('A knock and the familiar lift of the latch. “I got you the '+id+'. And there was change.”')
  },{hours:1})
  parent(add,'childDoor','Visit '+p.name,'Teach a trade, give a gift or meet the neighbours.',()=>{
    f.focus=p.id;f.detail='';f.homeView='';menu(c,'door','You find '+p.name+' at '+whereabouts(c,p)+'.')
  })
}
function kitchen(c,add){
  const f=c.f
  if(!f.nest){
    const bases=[...new Set(['bread','fish',...['grain','vegetable','food','meat'].flatMap(t=>c.tagged(t))])].filter(k=>c.has(k))
    for(const id of (bases.length?bases:['bread']).slice(0,6))home(add,'put'+id,'Cook '+c.item(id).name,'One serving pot. Season next.',()=>{
      f.nest=id;c.log('You hang the pot on the high hook. Enough for everybody if you stretch it with a little stock.')
    },{cost:{[id]:1}})
  }else{
    const herbs=[...new Set(['salt','herb','oil',...['spice','fruit','honey','fungus','vegetable'].flatMap(t=>c.tagged(t))])].filter(k=>c.has(k))
    for(const id of [...herbs.slice(0,5),''])home(add,'finishPot'+id,id?'Season with '+c.item(id).name:'Make it plain',id?'Feed the whole household. Two lunches left, three at craft + focus 5.':'Feed the household. No leftovers.',()=>{
      const household=alive(f).filter(p=>p.h===6)
      for(const p of household)if(p.meal!==f.day){p.meal=f.day;bond(p);p.illness=Math.max(0,p.illness-1)}
      for(const p of household)for(const q of household)if(p.id<q.id&&id)join(f,p.id,q.id,1)
      c.heal(id?8:4);f.pantry+=id?(can(c,'craft','focus')>=5?3:2):0
      c.log('The smell of '+c.item(f.nest).name.toLowerCase()+(id?' and '+c.item(id).name.toLowerCase():'')+' gets all the way down the lane. '+(household.length?'At table nobody speaks until the second helping.':'You sit by the window where the late light comes in.'))
      f.nest=''
    },{hours:2,cost:id?{[id]:1}:{}})
  }
  if(f.pantry)home(add,'wrap','Pack '+f.pantry+' dinners','Carry the leftovers. Heal 7 each on the road.',()=>{
    c.give('villageLunch',f.pantry);f.pantry=0;c.log('You tie a knot at each corner of the cloth. In your pack the parcels keep one another warm.')
  })
}
export function homeActions(c,add){
  const f=c.f
  if(!f.made.cottage){
    function own(){
      f.made.cottage=true;c.mark('cottage','Settled at Long Cottage')
      note(c,'All the way down the lane people are on their steps watching you. You turn the key wrong twice, then the cat pushes past you and the door comes open.',true)
    }
    home(add,'rent','Take a lifetime lease','Pay for the deed once. Two beds for family.',own,{cost:{coin:8},hours:1})
    home(add,'restore','Repair the cottage for the deed','Free with material and labour.',own,{cost:{wood:2,cloth:1},hours:Math.max(1,8-can(c,'craft','might'))})
    return
  }
  if(f.homeView){
    if(f.homeView==='private')privacy(c,add)
    if(f.homeView==='family'&&person(f,f.pupil))child(c,add,f.people[f.pupil])
    if(f.homeView==='care')foster(c,add)
    if(f.homeView==='kitchen')kitchen(c,add)
    if(f.homeView==='love')dates(c,add)
    if(f.homeView==='memories')home(add,'album','Read the family album','Most recent eighteen moments.',()=>c.log(f.keeps.join('\n\n')))
    home(add,'rooms','Back to the cottage','',()=>{f.homeView='';c.log('You set the kettle on.')})
    return
  }
  const other=elsewhere(c),p=person(f,f.spouse)
  const view=(id,title,hint)=>home(add,id,title,hint,()=>{f.homeView=id;c.log(title+'.')})
  if(p||f.widow)view('private',p?f.homecoming?'Talk about the journey':'Time alone with '+p.name:f.chairLeft?'Remember '+f.widow:'Stand by the old coat','Promises, old loves and the time you spend away.')
  if(!p&&!housemate(c)){
    if(other&&!f.walking)home(add,'invite','Invite '+other+' to keep house','Keep your other home. Share the cottage and plan for children.',()=>{
      f.other=other;note(c,'You leave a second key under a stone. At dusk two pairs of shoes stand side by side under the settle.',true)
    })
    if(!other&&!c.state.flags.inn?.sweet||f.walking)view('love',f.walking?'Walk out with '+name(f,f.walking):'Look for a partner','Court an adult neighbour or propose marriage.')
  }
  if(p)home(add,'together','An evening with '+p.name,'Spend time together. Recover 6 health and earn trust.',()=>{
    p.evening=f.day;bond(p);c.heal(6);c.log('There is a place worn smooth in the table where your elbows meet. You sit there talking till you’ve let the fire go out.')
  },{hours:3,disabled:p.evening===f.day?'Spent the evening together':''})
  view('care','Welcome a child','Plan a family or offer a child a home.')
  view('kitchen','Cook for the household','Prepare meals and take leftovers on the road.')
  if(f.keeps.length)view('memories','Look back','Memories of growing up.')
  if(!f.made.loft)home(add,'loft','Put two beds in the loft','Increase capacity to four beds.',()=>{
    f.made.loft=true;c.xp('craft',3);c.log('A nail sticking through the roof gives you a place to hang a candle lantern. From the pillow you can see the whole street.')
  },{cost:{wood:2,cloth:1,rope:1},hours:4})
  for(const q of nursery(f))parent(add,'family'+q.id,q.name,'Visit the family book at age '+age(f,q)+'.',()=>{
    f.pupil=q.id;f.homeView='family';c.log('You find the page with a lock of hair pressed into the fold.')
  })
}
