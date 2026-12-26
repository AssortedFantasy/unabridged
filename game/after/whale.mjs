// The petition of a whole animal. A navy takes up three city squares.
// Swallow the next building, empty it into the water left by the tail.
// Saved maps are short arrays of cell numbers. Undo stores at most 40 frames.
// sounding → free countercurrent in river. country → floating district.
const business=[
  {
    title:'One fish or several',
    open:'A great fish has come ashore dead. Her head is at the old city wall and her tail is in a different county. The Office will register a head. It will even, on production of a witness, register a tail. What it cannot do is issue one bed and one bowl to a creature with an entire town in her stomach.\n\nThe applicant’s name is Downstairs. She proposes to demonstrate her capacity for useful work. There is a tea shop and a bell in the way of a funeral. Put them on A1 and B1 respectively.',
    pieces:['Tea','Bell'],at:[3,7],
    offers:[['Make a way for the funeral',[0,1],'The tea comes through hot. The bell, following closely behind it, rings once, with a curious thick quality to the note. “Useful,” the deputy writes. “And, subject to a counting of the teeth, apparently one individual.”']]
  },
  {
    title:'A lease on a shadow',
    open:'The terrier at Eight Ladles Lane has leased the shade of his elm to the owners of the laundry. Now his tenant, a woman who washes shirts, is asking for damages. The moment she pegs a shirt out to dry it turns quite green.\n\nThe terrier has brought a stick to court. When you pick it up he sits.',
    pieces:['Elm','Line','Soap'],at:[6,5,9],
    offers:[
      ['Keep the shade',[0,1,2],'In the new shadow of the elm the laundry begins making green shirts for mourners on the west bank. The terrier’s cut of the profits is a small rubber ball.'],
      ['Give her the sun',[9,1,2],'The sun strikes the laundry. A hundred clean white shirts fill out at the same time as if astonished by the daylight. The dog sets out briskly to mark the new bounds of his property.']
    ]
  },
  {
    title:'The argument of the sons',
    open:'The two sons of a man called Bean have brought his kitchen to court, in two pieces. Both claim his soup. The soup, after long consideration, elects to go to the city.\n\nThe elder boy would honour the decision of the soup. The younger wants to build a little kitchen where the old man, who is after all here in Aul, can start again.',
    pieces:['Pot','Stove','Ladle'],at:[10,11,5],
    offers:[
      ['Public pot',[1,2,5],'A little cart carries the broth up the hill. The sons shake hands. The old man, following on foot, is seen to slip a large yellow onion into the pot as it passes the arch.'],
      ['A kitchen for Bean',[1,9,14],'Old Bean spits on his thumb to try the stove. There is a savage hiss. “Father!” say the two boys together, as if half a century had never happened.']
    ]
  },
  {
    title:'The hospital for drowned beds',
    open:'In the season of Scalding it is customary to tip the sick out of bed and wash the beds. This year four of the beds have got away and are asking for a downhill berth. The sick have sent in a petition of their own. They would like to stay together.\n\nA narrow woman with a bolster sits up on one elbow to make sure you get this right.',
    pieces:['Pillow','Foot','Rails','Bell'],at:[7,5,4,10],
    offers:[
      ['Give the beds their quay',[1,3,7,4],'The beds set off down the steps into the water. In the morning they are back with clean white wakes trailing at their feet and their brass knobs newly polished.'],
      ['Move the whole ward',[1,3,9,4],'At the last minute every patient is lifted back on and the ward goes to sea. The boy at the foot of the last bed has been waiting fifty years for a chance like this.']
    ]
  },
  {
    title:'An hour in irons',
    open:'An hour in July, formerly the property of a bell ringer, was imprisoned for stealing a few minutes from the day of a hanging. Edra wants her hour back. The prisoner, after a long spell inside, asks if it might be allowed to join a commune of unemployed afternoons.\n\nIt is a warm hour with a little thunder in it.',
    pieces:['Hour','Cloud','Tower','Key'],at:[10,14,8,5],
    offers:[
      ['Return the hour to Edra',[6,7,14,5],'Edra goes straight home and spends every minute of her hour sitting in the doorway peeling an apple. She does it once, in one long unbroken red spiral.'],
      ['Let the hour go free',[8,7,14,12],'A low roll of thunder in the hill of the afternoons. The hour lies down on a patch of warm paving stone and is soon fast asleep. Several small children ride past it on a dog.']
    ]
  },
  {
    title:'The paper republic',
    open:'A school lifted whole from the bed of the river. The pupils, being all of one mind on the subject of early rising, have turned the school into a paper factory. The headmaster has got as far as the front gate with a box of chalk.\n\nThere is heated debate on the merits of a day shift and of an evening class in which the headmaster will learn to read.',
    pieces:['Gate','Reed','Press','Chalk','Desk'],at:[5,6,9,11,7],
    offers:[
      ['Charter the mill',[7,0,11,5,9],'The first product of the great new press is an illustrated prospectus for shares in the mill. It is the most beautiful thing anybody has seen in Aul for years.'],
      ['School after dark',[7,3,11,1,0],'The headmaster puts his tongue out and with infinite difficulty makes a letter A. He puts a little chimney on it with smoke coming out. “Home,” he says. The class applauds.']
    ]
  },
  {
    title:'A city of her own',
    open:'Downstairs gets her papers. The name of her last residence, however, is the high sea. As a former subject of no known kingdom she is entitled only to a short stay at the Gate.\n\nSeven citizens are prepared to come aboard. Put them where the survey says they must go to qualify as a country. The dog wants the front garden.',
    pieces:['Dog','Elm','Bean','Beds','Edra','School','Bell'],at:[3,7,9,5,6,12,14],
    offers:[['Put a new country on the map',[6,5,7,13,12,0,8],'The dog lifts his leg against the frontier. A boy on a bicycle crosses it, turns at the end of the street, and comes back a traveller. When the little country takes a breath and swims away there is a long rectangular hole in the sea, through which, for a moment, you can see the stars.']]
  },
  {
    title:'The house under the house',
    open:'A landlord has appeared beneath the new country. According to his deed the undersides of all houses, having been always in the dark, belong to a man in a cellar at the bottom of the sea.\n\nYou send for him. He is the size of a pin, and carries a great wet book. Turn the whole street inside out so he can see what he has bought.',
    pieces:['Lamp','Roof','Gate','Bar','Well','Road','Chair','Bed'],at:[6,5,4,9,10,11,7,3],
    offers:[['Give him the daylight',[3,7,13,1,2,8,0,14],'On page one of his book in the hand of a child there is a picture of a room, drawn from below. All the furniture is on the ceiling. When the landlord sees his little bed he puts away the book and climbs in. From now on he can see the sky.']]
  }
]
const letters='ABCD'
const cell=n=>letters[n%4]+(1+(n>>2))
const adj=(a,b)=>Math.abs(a%4-b%4)+Math.abs((a>>2)-(b>>2))===1
const same=(a,b)=>a.every((v,i)=>v===b[i])
const held=(f,i)=>f.basin.ruled[i]>=0
const starts=i=>({i,body:[2,1,0],stuff:business[i].at.slice(),trace:[],n:0,selected:-1,boat:false})
const count=f=>f.basin.ruled.filter(v=>v>=0).length
const vote=(f,i)=>f.basin.ruled[i]
export const docks={
  afterBasin:{name:'Basin of Whole Animals',links:['afterReed'],desc:'A spillway below the floating capital. A woman in oilskins points out a tall black warehouse, a little white hut and a hill covered in pine. “Same fish,” she says.'},
  afterCountry:{name:'The Free State of Downstairs',links:[],desc:'The frontier is a painted line on the deck of a ferry. A little dog in a knitted waistcoat sits at the customs post. His mind is clearly on other things.'}
}
export const portInit=()=>({basin:{game:null,ruled:business.map(()=>-1),strokes:[],gift:false,works:[],lamp:false,anthem:false}})
export const register={
  afterTurns:{name:'Reversible pilot coat',desc:'Two rows of brass buttons, a pocket on either face. The collar sits just as well on the back of your neck as under your chin.',tags:'cloth waterproof garment',slot:'body',traits:{sail:2,rain:2,guile:1},value:22},
  afterBell:{name:'Bell of the underside',desc:'A note that falls through the floor before rising again through the roof.',tags:'brass music instrument',slot:'offhand',traits:{speech:2,sight:2,heart:1},value:28}
}
const skills=[
  ['Steer the countercurrent on the Min.',''],
  ['Get cloth from the laundry.','Get white cloth and lower suspicion.'],
  ['Get three stew.','Learn to make a meal from a fish.'],
  ['Take a bed to sea for glass pears.','Open a floating hospital ward.'],
  ['Buy a bottled minute.','Invite an afternoon to tea.'],
  ['Sell reeds to the mill.','The school prints paper.'],
  ['Open the Free State and move between districts.',''],
  ['Take the Bell of the underside.','']
]
const extra=[
  '“Are you sure she can turn?” asks the deputy. “The last thing we had this size reversed all the way through a hundred acres of orchard.”',
  'The terrier’s lawyer would like it understood that the shade was recently improved at great expense by the addition of leaves.',
  'The younger boy has a tiny scroll with the signature of the soup on it. A round stain, exactly the size of a bowl.',
  'The beds make their statement by rapping their four feet upon the ground. In the third row a nurse is quite overcome.',
  'The clock has sent twelve witnesses. The last to arrive is the first to deny that anything happened at all.',
  'The pupils have arrived on a long narrow raft made of rulers. The shortfall at either end is a matter of inches.',
  'The little country will need a name, a national dress, a way of life and somebody to get the milk in. Downstairs is prepared to do the last.',
  'The landlord is obliged to look up at everybody from the brim of a hat. When counsel bows he falls off.'
]
const allowed=(f,i)=>i===0||held(f,0)&&(i<=5||i===6&&count(f)>=4||i===7&&held(f,6))
const claim=(p,k)=>p.offers[k][1].map((x,i)=>p.pieces[i]+' '+cell(x)).join(' · ')
const part=(m,k)=>['Nose','Back','Tail'][m.body.indexOf(k)]||business[m.i].pieces[m.stuff.indexOf(k)]||'–'
const matrix=m=>Array.from({length:4},(_,row)=>Array.from({length:4},(_,col)=>{
  const x=row*4+col
  return cell(x)+' '+part(m,x)
}).join('   /   ')).join('\n')
const roll=(p,m)=>p.offers.map(([title,goal],k)=>title+' · '+goal.filter((x,i)=>x===m.stuff[i]).length+'/'+goal.length+'\n'+claim(p,k)).join('\n')
function board(c,m){
  const p=business[m.i],f=c.f
  return p.title+' · Moves '+m.n+'\n\n'+(!m.n?p.open+'\n\n':'')+matrix(m)+'\n\n'+roll(p,m)+'\n\n'+
    (m.selected>=0?'Tug ready at '+cell(m.stuff[m.selected])+'. Choose an empty square.':
      'Swim one square from the nose. A swallowed building comes out at the old tail ('+cell(m.body[2])+'). Match every address of one proposal.'+
      (!m.i&&!m.n?' Try D1, then D2.':'')+(held(f,m.i)?' This is a practice map. The ruling stands.':''))
}
export function basinText(c){
  const f=c.f,b=f.basin
  if(c.at==='afterBasin'){
    if(b.game)return board(c,b.game)
    return (held(f,0)?'The whole animal is now on the register. You can run the countercurrent on the Min.':'Hear the petition of a fish large enough to qualify for city status.')+'\n\n'+
      'Settle three neighbourhood disputes after the hearing to found a country. Only signing an order takes a season. Play old maps for practice.'+
      (c.done('river:boat')?' The ferry’s shaving can move one building per map.':' A curl of wood from the Pitch House at Stillwater would do for a tug.')
  }
  if(c.at==='afterCountry')return countryText(c)
}
function remember(m){
  if(m.trace.length>=40)m.trace.shift()
  m.trace.push([m.body.slice(),m.stuff.slice(),m.boat]);m.n++
}
function advance(m,x){
  const t=m.body[2],i=m.stuff.indexOf(x)
  remember(m)
  m.body=[x,m.body[0],m.body[1]]
  if(i>=0)m.stuff[i]=t
}
const squares=Array.from({length:16},(_,i)=>i)
function route(c,add,desk){
  const f=c.f,b=f.basin,m=b.game,p=business[m.i]
  const order=desk(c,add,'Ruling'),helm=desk(c,add,'Downstairs'),shave=desk(c,add,'The little tug')
  if(m.selected>=0){
    for(const x of squares)if(!m.body.includes(x)&&!m.stuff.includes(x))shave('tow'+x,'Tow to '+cell(x),{},()=>{
      remember(m);m.stuff[m.selected]=x;m.selected=-1;m.boat=true
      c.log('A curl of wood, a tuft of thread. The whole building comes away at the roots and floats after it.')
    })
    shave('untie','Cancel the tow',{},()=>{m.selected=-1;c.log('The little boat bobs in the shadow of the great one.')})
    return
  }
  p.offers.forEach(([title,goal,end],k)=>{
    if(!same(goal,m.stuff))return
    const practice=held(f,m.i)
    order('award'+k,practice?'Complete the practice':title,{season:!practice,hint:practice?'Previous decision stands.':'Final. Earn four bowls and two votes. '+skills[m.i][k]},()=>{
      if(!practice){
        b.ruled[m.i]=k;f.bowls+=4;f.public+=2;c.xp('lore',2)
        if(!m.i)c.mark('sounding','Admitted a whole navy to Aul')
        if(m.i===6){c.mark('country','Founded a country on the back of a fish');c.give('afterTurns')}
        if(m.i===7){c.mark('inverted','Made a place for the underside');c.give('afterBell')}
      }
      const prev=b.strokes.find(x=>x[0]===m.i)
      if(prev)prev[1]=Math.min(prev[1],m.n)
      else b.strokes.push([m.i,m.n])
      c.log(end+(practice?'\nPractice only. The original ruling stands.':'\n'+skills[m.i][k])+' '+m.n+' moves.')
      b.game=null
    })
  })
  for(const x of squares)if(adj(m.body[0],x)&&!m.body.includes(x)){
    const h=m.stuff.indexOf(x),t=cell(m.body[2])
    helm('swim'+x,'Swim to '+cell(x),{hint:h>=0?p.pieces[h]+' goes to '+t+'.':'Clear water. Tail leaves '+t+'.'},()=>{
      advance(m,x)
      c.log(h<0?'A small wave passes through the district.':p.pieces[h]+' surfaces at '+t+'.'+(m.n===1?' '+extra[m.i]:''))
    })
  }
  if(c.done('river:song')||held(f,6)||f.rule==='custom')helm('reverse','Swim tail first',{hint:'The nose and tail trade places.'},()=>{
    remember(m);m.body.reverse();c.log('The other end of the city opens an eye.')
  })
  if(!m.boat&&(c.done('river:boat')||b.gift))p.pieces.forEach((s,i)=>shave('tug'+i,'Tow '+s+' from '+cell(m.stuff[i]),{hint:'Once on this map. Any empty square.'},()=>{
    m.selected=i;c.log('A sailor no taller than your thumb throws a line round '+s+'.')
  }))
  const edit=desk(c,add,'Survey')
  if(m.trace.length)edit('undoSwim','Undo a move',{hint:'Remember the last forty.'},()=>{
    const [body,stuff,boat]=m.trace.pop();Object.assign(m,{body,stuff,boat,n:m.n-1})
    c.log('The surveyor rubs out a single stroke.')
  })
  edit('details','Hear the petition again',{hint:'Compare the benefits of each ruling.'},()=>c.log(p.open+'\n\n'+p.offers.map(([title],k)=>title+' · '+skills[m.i][k]).join('\n')))
  if(m.n)edit('resetMap','Start this map over',{},()=>{b.game=starts(m.i);c.log('The fish backs out through the city gates.')})
  edit('backMap','Set aside this petition',{hint:'Lose this map’s moves. Walking away instead will keep them.'},()=>{b.game=null;c.log('The fish closes her mouth.')})
}
export function basin(c,add,desk,free){
  const f=c.f,b=f.basin
  if(c.at==='afterCountry'){country(c,add,desk);return}
  if(c.at!=='afterBasin')return
  if(b.game)return route(c,add,desk)
  const first=desk(c,add,'Petitions'),again=desk(c,add,'Practice')
  if(held(f,6))first('embassy','Cross the painted frontier',{},()=>{c.move('afterCountry');c.log('A cold nose to the ankle. You are through.')})
  service(c,add,desk,free)
  if(!b.gift&&!c.done('river:boat')&&held(f,0))first('littleTug','Charter a little tug',{price:4,hint:'Tow one building per map to any empty cell. The Pitch House ferry gives this for free.'},()=>{
    b.gift=true;c.log('Some boats are made by taking the bad wood off a good tree. This one is made by taking the good wood off a bad chair.')
  })
  business.forEach((p,i)=>{
    if(!allowed(f,i))return
    const done=held(f,i),best=b.strokes.find(x=>x[0]===i)
    ;(done?again:first)('map'+i,p.title,{hint:done?p.offers[vote(f,i)][0]+' · Best '+best[1]+' moves.':p.pieces.length+' buildings. '+p.offers.map(([s])=>s).join(' or ')+'.'},()=>{
      b.game=starts(i);c.log(p.open)
    })
  })
}

// Each ruling opens a different way of working a season. Keep satchel
// goods on the customs side of the register until a real crossing.
function service(c,add,desk,free){
  const f=c.f,work=desk(c,add,'Waterfront')
  const offer=(k,label,hint,fn,opts={})=>work(k,label,{hint,season:true,...opts},fn)
  if(held(f,1)){
    if(!vote(f,1))offer('greenShirts','Work in the shade','Two cloth.',()=>{
      c.give('cloth',2);c.log('A handkerchief hung up white comes down the exact green of a young leaf. The woman at the mangle tears you off a length.')
    })
    else offer('whites','Put out the whites','One cloth. Lose two suspicion.',()=>{
      c.give('cloth');f.heat=Math.max(0,f.heat-2);c.log('A line full of sheets, and a hundred clear yards to the customs gate. Nobody knows which shape to follow.')
    })
  }
  if(held(f,2)){
    if(!vote(f,2))offer('soupCart','Push Bean’s cart','Three stew.',()=>{
      f.stew+=3;c.log('No brakes on the cart. They line up with spoons at the foot of the hill and the boy on the running board goes to work with the ladle.')
    })
    else offer('fishpie','Cook a fish with Bean','Four stew and two bread.',()=>{
      f.stew+=4;c.give('bread',2);c.log('“Anything that breaks,” says Bean, “can go under a crust.” He has a fork in each hand and flour on the end of his nose.')
    },{cost:{fish:1}})
  }
  if(held(f,3)){
    if(!vote(f,3))offer('seaBed','Skim pears from a mattress','Two glass pears for customs.',()=>{
      f.fruit+=2;c.log('The beds have drifted through the lower branches of an orchard. You strip the ticking gingerly, feeling for the hard lumps.')
    })
    else offer('ward','Take a turn in the ward','Spend one stew. Restore health and earn a vote and three bowls.',()=>{
      f.stew--;f.public++;f.bowls+=3;c.heal(c.maxHp)
      c.log('There is one more patient to wash before you go. Someone turns a mirror round and hands you the sponge.')
    },{disabled:f.stew?'':'Need one stew.'})
  }
  if(held(f,4)){
    if(!vote(f,4))offer('bottling','Take a minute home','Pack a Minute in a bottle, 2 bulk. Still subject to customs.',()=>{
      f.cargo.push(1);c.log('Edra closes your hand on a tiny bottle. “Mind you don’t use it all at once.”')
    },{price:2,disabled:free<2?'Leave two bulk free.':''})
    else offer('afternoon','Invite an afternoon to tea','A glass pear and four bowls. Pass one season.',()=>{
      f.bowls+=4;f.fruit++;c.log('July has brought the scent of cut grass, two long shadows, and a pear that must be held up to the window to be seen.')
    },{cost:{afterTea:1}})
  }
  if(held(f,5)){
    if(!vote(f,5))offer('reedMill','Sell reeds to the school','Seven bowls and a vote.',()=>{
      f.bowls+=7;f.public++;c.log('The pupils acknowledge receipt by shredding and pulping the receipt. In a few days it will come round again as a prospectus.')
    },{cost:{afterReed:1}})
    else offer('nightSchool','Work the night press','Two old reed paper and a lore lesson.',()=>{
      c.give('afterReed',2);c.xp('lore');c.log('The headmaster is setting up a new alphabet. In the margin you find the first rough drawing of a fish big enough to live on.')
    })
  }
}

// A shadow of each settlement on the living fish needs a place among
// the dead. Aboard / ashore is fixed only at river:born. No cross-writes.
const treaties=[
  ['Eggs','The little bell inside a fish','The bell at the gate rings once for every birth. The deputy has tried to put a cushion on it.','A thousand unregistered children are standing in the stream and they would like their grandmothers to know.','The bell ringer copies the address of every egg onto the back of the egg, in letters only the creature inside can read.'],
  ['Tenement','Where to put the stairs','The occupants of the upper floor cannot be expected to give up the sea view just because they are dead.','All the ground-floor tenants want to be buried in the back garden. All the back gardens are now in different counties.','A carpenter puts a hinge in the flight. A family now needs to own only one set of stairs between the two worlds.'],
  ['Oysters','A right to keep silent','The council has never had a deputation sit so still, with its mouth clamped firmly on a bit of string.','The men selling pearls have neglected to list the original owners as interested parties.','The hearing takes place at low water. Every shell now keeps a tiny white copy of the verdict, adding to it at the rate of a page a year.'],
  ['Kitchen','Two sides at dinner','There is a menu in the uniform of each army. Both are serving exactly the same thing.','If the bride lives on the other side of the frontier from the groom there is some question as to who must pay the duty on the cake.','The two halves of the wedding cake are reunited for the first time since the war. The soldier on top is missing a leg. His wife knows just where it is.'],
  ['Spring','The upper end of a pipe','The pipe now runs upstream on alternate days, to the great confusion of those already in the bath.','The new spring is clear enough to see right through into another country. Who has the right to dam it?','An old swimmer turns a tap in a public bath. A cloud rises out of the water on the other shore.'],
  ['Watch','The evening star','For more than a century the night watch has held the same point in the sky to be a lamp in a window.','The men have kept the light on all night in the expectation of a ship that has long since been broken up.','The keeper raises his glass. Half a mile out on the calm water he makes out a neatly written LATE. Then, about half a mile behind that, an apology.']
]
const neighbours=['afterReed','afterCourt','afterRow','afterHouse','afterHall','afterMarket','afterGate']
const shadow=c=>c.state.flags.river?.town
function countryText(c){
  const b=c.f.basin,t=shadow(c)
  return 'The new country offers a launch to any of seven districts. You will still have to pass through customs at the Register.\n\n'+
    (!t?'Downstairs has drawn a second, smaller fish on her flag. For news of the child, try the Pitch House on the other side of Stillwater.':
    'Treaty with '+c.state.flags.river.boat+' · '+b.works.length+'/6. The living households afloat can send a delegate for two bowls. Bring stew for the journey from shore. Three agreements give the two fish a common signal. Six keep a diplomatic pouch open at customs.'+
    (b.works.length<6?'\n\n'+treaties.flatMap(([s,title,water,land],i)=>b.works.includes(i)?[]:[title+' · '+(t.board.includes(i)?water:land)]).join('\n'):''))+
    (c.done('river:beacon')&&!b.lamp?' The keeper has seen your signal in the sky.':'')
}
export function ferry(c,add,desk){
  if(!c.done('after:country')||!neighbours.includes(c.at))return
  desk(c,add,'Downstairs')('launchFree','Take the Free State launch',{hint:'Change here for seven Aul districts.'},()=>{
    c.move('afterCountry');c.log('A little dog standing in the bow of the launch indicates the foreign shore with his nose.')
  })
}
function country(c,add,desk){
  const f=c.f,b=f.basin,t=shadow(c)
  const post=desk(c,add,'The two fish')
  if(t)treaties.forEach(([s,title,,,end],i)=>{
    if(b.works.includes(i))return
    const water=t.board.includes(i)
    post('treaty'+i,title,{season:true,price:water?2:0,disabled:!water&&!f.stew?'Need a stew for the delegate.':'',hint:s+' · '+(water?'Invite the delegate aboard.':'Send one stew to shore.')},()=>{
      b.works.push(i);if(!water)f.stew--
      c.log(end)
      if(b.works.length===3){c.mark('treaty','Taught two countries to speak to one another');c.log('The station has learnt the shape of your kite. On the Min you can now ask the dead to hold the line.') }
      if(b.works.length===6){c.mark('pouch','Opened a diplomatic pouch across Stillwater');c.log('A white envelope the length of your arm. Customs must allow the contents through unread. Two extra concealment on every journey.')}
    })
  })
  if(c.done('river:beacon')&&!b.lamp)post('answerSky','Light the other window',{hint:'Give the watch a way home. Earn two visiting passes and three votes.'},()=>{
    b.lamp=true;f.days+=2;f.public+=3
    c.log('The watchman puts his hand over the mouth of the lantern. For a long time nothing. Then, in a window a great way out over the sea, a light goes out and comes on again. “I should go and put the kettle on,” he says.')
    c.mark('window','Answered the light from a living ship')
  })
  const sail=desk(c,add,'Launch')
  for(const k of ['afterBasin',...neighbours])sail('county'+k,'Launch to '+c.place(k).name,{},()=>{
    c.move(k);c.log('Downstairs rolls a little on her side to let you off.')
  })
}
