import {styles,tier,awake} from './common.mjs'

// A tide is an explicit six-hour school shift. Unassigned pupils rest.
// Pairs in f.relays teach a signal used on the long bench (convoy.mjs). Nothing
// ever expires because the player took a long trip. Labour and food are local.
export const schoolPlaces={
  mkFerry:{name:'The dry ferry',links:['mkYard'],desc:'There used to be a river here. The boat lies on its side, the upturned deck forming one long wall. There is already a chalkboard where the waterline ought to be.'}
}
export const schoolItems={
  mkBoat:{name:'The dry ferry’s oar',desc:'Your successor has the other one. At the Orr Ferry you can row a crew straight back to school.',slot:'hand',traits:{sail:3,guard:1},tags:'hardwood tool'},
  mkBook:{name:'The common book',desc:'As many hands here as there are leaves. When the ground opens, these people will answer.',slot:'offhand',traits:{heart:1,lore:1},tags:'book'}
}
const empty=()=>({skill:[0,0,0],tired:0,choice:'',called:false})
export const schoolDefaults=()=>({
  rule:'',boat:[empty(),empty(),empty(),empty(),empty()],focus:-1,classwork:{},tides:0,rice:3,
  roof:1,task:0,stories:[],scholar:-1,returns:0,relays:{}
})
const folk=[
  {
    name:'Lilt',base:[1,2,0],wish:1,
    hello:'Lilt has taken the job of feeding the pony very seriously. She feeds it her breakfast and then comes back to class cross as a ferret.',
    event:'A dealer has laid nine coins on the pony’s back in a neat little row. Lilt is counting the coins over and over again. “I could buy a boat. A real one. What happens to the pony if I grow up and go away?”',
    replies:[
      ['Put the pony on the payroll','“Ferryman, second class,” Lilt reads. The pony has already eaten one corner of the appointment. It will haul your supplies every tide.','A sack of rice every tide.'],
      ['Ask the dealer for a second berth','She goes away in a little boat, riding the pony. When she comes back she knows every shoal between here and the sea.','Two Rain, even beyond the usual ceiling.']
    ],
    after:['She never does grow very tall. The pony outgrows her and has two foals.','She takes a boat down the Orr on moonless nights and names the shoals for her friends.'],
    lead:'She puts the youngest child present in charge of the staff. Every morning, names go into a hat.'
  },
  {
    name:'Keel',base:[2,0,1],wish:0,
    hello:'A potter who hurt her wrist. She has a baby in the hood of her coat. When she bends over he gets a good look at the rest of the world.',
    event:'Keel has fired one last load of bowls. In each one the print of her son’s hand. “I could start again if I could use my foot. You’d have to hold the baby.”',
    replies:[
      ['Build a treadle for the wheel','The first pot off it has a great lovely wobble in the rim. The second is a perfect copy. They sell as a pair.','Gain two planks and three rice.'],
      ['Start a nursery on the ferry','By the third day even the baby has a timetable. There is a very long interval after lunch for looking at clouds.','Each idle student loses all fatigue.']
    ],
    after:['Her pots find their way into kitchens up and down the coast. The children count the little fingers.','She teaches every child in the nursery how to render a likeness of the sky in a bowl.'],
    lead:'She has someone knock a hole in the wall at the height of a crawling child. “For people who prefer to make their own entrances.”'
  },
  {
    name:'Fenner',base:[0,1,2],wish:2,
    hello:'Fenner keeps accounts in an old hymnbook. He came to dance but likes to stand still until he has the whole thing in his head.',
    event:'Fenner has made a dance out of the accounts. It has everything in it, even the shortages. In the middle there is a solo showing exactly how the last steward got his house.',
    replies:[
      ['Invite the steward to the front row','At the end the man goes home on foot. He leaves a pouch with Fenner, who takes a long, deep bow.','Gain eight rice.'],
      ['Give the steward his own part','They rehearse for weeks. On opening night the two men take one another by the sleeve and turn, very slowly, until one of them can bear to speak.','Two Hollow.']
    ],
    after:['He buys the old house and makes a theatre of the drawing room.','They take the dance to the Last Court and perform it on the steps.'],
    lead:'He puts the school accounts up in the window, along with a schedule of performances.'
  },
  {
    name:'Pigeon',base:[2,1,1],wish:2,
    hello:'A woman with a lump of coal in each pocket. “For the weight,” she explains. “Above ground I tend to go up on my toes.”',
    event:'There is a hole in the earth under Pigeon’s bed. All night you can hear her down there arguing with somebody in a loud, affectionate voice. “My wife,” she tells you. “She’s a very long way away.”',
    replies:[
      ['Put a speaking tube through the floor','Over the next few weeks everybody at school gets to know Pigeon’s wife. She has an excellent ear for a false excuse.','Each lesson in Hollow gains an extra level.'],
      ['Send Pigeon home on leave','She comes back with the pockets of her coat filled with letters of introduction, old jokes and a piece of very good fruitcake.','Two Root and one Rain.']
    ],
    after:['Her wife becomes a teacher on the other end of the speaking tube.','She and her wife start a guide service for people who are afraid of the sky.'],
    lead:'The school goes underground in the hot months. You can tell where the students are practising by the way the little flowers shake.'
  },
  {
    name:'Jey',base:[0,2,2],wish:0,
    hello:'The smallest child in the glass has come to school. She puts a stone in the rolled-up hem of her skirt before walking out into the yard.',
    event:'Jey has to go back to the witness trees. “A good witness remembers everything,” she says. “I can’t remember what I looked like before I came here.” She asks you to draw her.',
    replies:[
      ['Ask every student to draw one line','No two of the eyes are the same height. It may be the only picture you have ever seen of someone in the act of thinking.','One Hollow for every current student.'],
      ['Sit with her at the mirror','All the way back from the glass she watches the ground. Her two feet keep meeting at the toes, quite deliberately.','Two Root.']
    ],
    after:['For the rest of her life a portrait travels on ahead of her.','She steps out onto the earth every morning with a look of mild astonishment.'],
    lead:'In her school everyone gives a different account of the first day. She writes them all down.'
  }
]
const rules={
  pot:['The Open Pot','Start with nine rice. Rest clears two fatigue per tide instead of one.'],
  loft:['The Night School','Start a tide between 18:00 and 05:00 to teach one extra level per lesson.'],
  bridge:['The Bridge Crew','Start with three boards and room for three lessons per tide. Repairs fit two boards at a time.']
}
const active=f=>f.boat.map((p,i)=>p.called?i:-1).filter(i=>i!==-1)
const name=i=>folk[i].name
const rank=p=>p.skill.reduce((a,b)=>a+b,0)
const ready=(f,i)=>f.boat[i].skill[folk[i].wish]>=3&&rank(f.boat[i])>=6
const done=f=>active(f).filter(i=>f.boat[i].choice!=='')
function roster(f){
  return active(f).map(i=>{
    const p=f.boat[i],k=f.classwork[i]
    return name(i)+' • '+p.skill.join('/')+' • Fatigue '+p.tired+'/3 • '+(k===undefined?'Rest':jobNames[k])+(p.choice!==''?' • settled':ready(f,i)?' • needs you':' • seeks '+styles[folk[i].wish])
  }).join('\n')
}
const jobNames=['Root','Rain','Hollow','Kitchen','Repairs']
const jobs=[
  ['Hold the toll chain','A barge is running loose with five families asleep in it. The ferryman needs someone strong enough to hold a chain at the landing, and someone who can get across the water with it.',[3,2,0],
    'A dozen voices take up the count. On three, the chain comes taut. A man in a nightcap opens a cabin door to ask if you could possibly hold the noise down.'],
  ['The market fire','Lamp oil in the gutters. People running into one another. Somebody must get them all to walk, slowly, towards the river.',[0,3,3],
    'It looks like the end of a wedding. People walk arm in arm through the square. At the river they go on walking until the water comes up to their knees.'],
  ['Call off the hunt','There is a white deer in the abbot’s orchard and a lord with a pack of dogs at the gate. Someone has to hold the gate and someone has to turn the man round.',[4,0,4],
    'The lord goes home with some of the small hard apples in a bag. The deer stays long enough to eat the rest.'],
  ['Raise the dry ferry','The river has come back. All the houses down the bank are under water. If the boat can be turned over there’s room on it for half the village.',[4,4,4],
    'The boat trembles and lifts. The children of the school, who have never once seen a river at this spot, shriek and hang over the side to watch the standing stones go under.']
]
const gain=(p,k,n)=>{if(p.skill[k]<5)p.skill[k]=Math.min(5,p.skill[k]+n)}
const has=(f,i,v)=>f.boat[i].choice===v
// A call or a personal decision can make an earlier booking impossible.
// Clear it before quoting the rice bill, including lessons lifted to 5.
function release(c,i){
  const f=c.f,p=f.boat[i],k=f.classwork[i]
  if(k===undefined||p.tired<3&&!(k<3&&p.skill[k]>=5))return
  delete f.classwork[i]
  c.log(name(i)+' comes off the list for '+jobNames[k]+'. '+(p.tired>=3?'Time for a rest.':'That lesson is already learned.'))
}
const signals=[
  ['Shoulder','Unload every box and collect a store for each.','Two taps under the pole mean “I have it.” They practise with a full bowl balanced on the box. It takes most of the afternoon to get both pairs of boots dry.'],
  ['Flying change','Gain three time and shed two strain.','An open hand held low, palm backwards. You run up behind and slip your hand under it. For half a stride you have the very peculiar sensation of running on four legs.'],
  ['The long question','Turn up to three strain into listening.','“When did you last go home?” One finger goes up beside the ear. They wait so long that the woman hanging out sheets on the old river bed looks over and says, “Nine years come Tuesday.”']
]
function partners(c,add,i){
  const f=c.f,p=f.boat[i],k=folk[i].wish
  if(p.choice===''||p.skill[k]<4||f.relays?.[k])return
  for(const j of active(f)){
    if(i===j)continue
    const q=f.boat[j],gainBy=Math.max(0,Math.min(p.skill[k],5)-q.skill[k])
    const disabled=p.tired>=3||q.tired>=3?'Both need to be rested.':!f.rice?'Need one rice.':''
    const [signal,help,line]=signals[k]
    add('pair'+j,'Teach '+name(j)+' • '+signal,{group:name(i)+'’s '+styles[k]+' class',hours:3,disabled,
      hint:'Spend one rice. Both gain one fatigue. '+(gainBy?name(j)+' gains '+Math.min(2,gainBy)+' '+styles[k]+'. ':'')+'One pair per style. On the carrier road, instead of ordinary relief • '+help},()=>{
      f.rice--;p.tired++;q.tired++;gain(q,k,Math.min(2,gainBy))
      ;(f.relays??={})[k]=[i,j]
      c.log(name(i)+' shows '+name(j)+' the signal. '+line+' They draw it on a leaf for the common book. Underneath, in two hands, they sign their names.')
      release(c,i);release(c,j)
    })
  }
}
export function relay(c,add,g){
  for(const [k,[i,j]] of Object.entries(c.f.relays||{})){
    const [signal,help]=signals[k],pair=name(i)+' and '+name(j)
    add('signal'+k,signal+' • '+pair,{hours:0,group:'Ferry signals',hint:help+' Choose one signal or ordinary relief per journey.',
      disabled:k==='0'&&g.boxes<=0?'No boxes left.':k==='2'&&!g.strain?'No strain to share.':''},()=>{
      g.shelter=true
      const n=Math.min(3,g.strain)
      if(k==='0'){g.stores+=g.boxes;g.boxes=0}
      if(k==='1'){g.left+=3;g.strain=Math.max(0,g.strain-2)}
      if(k==='2'){g.belief+=n;g.strain-=n}
      c.log('You make the sign that '+pair+' drew in the book. '+[
        'Tap tap. The team at the cart takes the weight. A can of milk stands on the last box to go aboard. Nothing spills. The driver pays the freight in hot cakes.',
        'A warm hand meets yours from behind. You step out of the way and the chair goes by at a run. The passenger is still watching you, waiting for the jolt.',
        'A stranger takes your share of the pole. You walk beside the chair, one finger to your ear. Beyond the next bend your passenger says, very quietly, “Which home?”'
      ][k])
    })
  }
}
const count=(f,k)=>Object.values(f.classwork).filter(n=>n===k).length
const limit=f=>f.roof>=3?3:2
function perform(c) {
  const f=c.f
  const lessons=Object.values(f.classwork).filter(k=>k<3).length
  f.rice-=lessons
  let report=[]
  for(const i of active(f)){
    const p=f.boat[i],k=f.classwork[i]
    if(k===undefined){
      p.tired=Math.max(0,p.tired-(has(f,1,1)?3:f.rule==='pot'?2:1));continue
    }
    p.tired++
    if(k===3){
      const n=3+Number(p.skill[1]>=3)
      f.rice+=n;report.push(name(i)+' brings in '+n+' rice.')
    } else if(k===4){
      const n=f.rule==='bridge'?2:1
      f.roof+=n;report.push(name(i)+' fits '+n+' new boards.')
    } else {
      const n=1+Number(f.depth[k]>=2)+Number(f.rule==='loft'&&(c.time<6||c.time>=18))+Number(k===2&&has(f,3,0))
      gain(p,k,n)
      report.push(name(i)+' practises '+styles[k]+' • '+[
        'Take the weight of the beam on the heel. Now let go with one hand.',
        'Walk the loose boards. Try to leave the cat asleep.',
        'Ask the empty stool a question. Keep the next breath for the answer.'
      ][k])
    }
  }
  if(has(f,0,0))f.rice++
  f.tides++;f.classwork={}
  c.log(report.join('\n')||'Everyone takes the afternoon off. The hull ticks softly in the sun.')
  if(f.tides%3===0){
    const weather=c.pick(['A swift comes in with a white feather and leaves it in a pupil’s shoe.','A shower passes down the old river bed, following every curve.','Someone finds a carved name on the underside of a bench. Everyone knows the man and nobody knows how old he is.'])
    c.log(weather)
  }
  f.focus=-1
}
function choosePupil(c,add,i){
  const f=c.f,p=f.boat[i],a=folk[i]
  add('roll','Back to the register',{hours:0,group:'Dry ferry'},()=>{f.focus=-1;c.log('You unfold the register.')})
  if(!p.called){
    add('admit'+i,'Admit '+a.name,{hours:1,group:'Dry ferry',hint:'One more voice in the boat.'},()=>{
      p.called=true;p.skill=a.base.slice();f.focus=-1
      c.log(a.hello)
    })
    return
  }
  if(ready(f,i)&&p.choice==='')a.replies.forEach(([label,line,hint],n)=>add('care'+n,label,{hours:2,group:a.name,hint},()=>{
    p.choice=n;c.log(line);c.xp('heart')
    if(!i&&n)p.skill[1]+=2
    if(i===1&&!n){f.roof+=2;f.rice+=3}
    if(i===2){if(n)p.skill[2]+=2;else f.rice+=8}
    if(i===3&&n){p.skill[0]+=2;p.skill[1]++}
    if(i===4){if(n)p.skill[0]+=2;else for(const j of active(f))f.boat[j].skill[2]++}
    for(const j of active(f))release(c,j)
  }))
  const others=Object.entries(f.classwork).filter(([j])=>Number(j)!==i)
  const cap=others.filter(([,k])=>k<3).length
  jobNames.forEach((label,k)=>{
    const reason=p.tired>=3?'Needs rest.':k<3&&cap>=limit(f)?'Teaching places full.':k<3&&p.skill[k]>=5?'Learned all you can teach.':''
    add('assign'+k,k<3?'Teach '+label:'Work • '+label,{hours:0,group:'Next tide',disabled:reason,hint:k<3?'Spend one rice. Teaching limit 5.':k===3?'Gather 3–4 rice.':'Fit planks. At three, teach three pupils.'},()=>{
      f.classwork[i]=k;f.focus=-1;c.log(a.name+' • '+label+'.')
    })
  })
  add('idle','Put down for rest',{hours:0,group:'Next tide'},()=>{
    delete f.classwork[i];f.focus=-1;c.log(a.name+' is free for the next tide.')
  })
  if(f.task<jobs.length){
    const target=jobs[f.task][2]
    target.forEach((n,k)=>{
      if(!n)return
      const old=f.stories[k]
      add('crew'+k,'Send for '+styles[k],{group:'Village call',hours:0,hint:'Needs '+n+' '+styles[k]+'.'+(old>=0?' Replaces '+name(old)+'.':''),disabled:p.tired>=3?'Needs rest.':p.skill[k]<n?'Needs '+n+' '+styles[k]+'.':''},()=>{
        f.stories=f.stories.map(o=>o===i?-1:o);f.stories[k]=i;f.focus=-1;c.log(name(i)+' steps up for the '+styles[k]+' position.')
      })
    })
  }
  partners(c,add,i)
  if(f.task===4&&p.choice!==''&&f.scholar<0)add('pass','Give the other oar to '+a.name,{group:'Succession',hours:6,hint:'Appoint your successor. The school remains open.'},()=>{
    f.scholar=i;f.focus=-1;c.give('mkBoat');c.mark('oarship','Left the dry ferry to '+a.name)
    c.log('Half the village is asleep under the benches when you put the oar in '+a.name+'’s hands. '+a.lead+'\n\n'+done(f).map(j=>folk[j].after[f.boat[j].choice]).join('\n'))
  })
}
const eligible=(f,i)=>i<3||i===3&&f.roads[0]==='shut'||i===4&&f.roads[2]==='named'
function village(f){
  if(f.task===4)return f.scholar===-1?'Choose a settled student to inherit the other oar.':name(f.scholar)+' holds the other oar. '+folk[f.scholar].lead
  const [title,intro,target]=jobs[f.task]
  return title+' • '+intro+'\n'+target.map((n,i)=>n?styles[i]+' '+n+' • '+(f.stories[i]>=0?name(f.stories[i]):'vacant'):'').filter(Boolean).join(' / ')
}
export function ferryScene(f){
  if(tier(f)<3)return 'Study at least one lesson with each teacher to earn the right to teach here.'
  if(!f.rule)return 'A punt is as good a place as any to begin a school. Decide how to keep it going. Your first pupils are waiting on the bank.'
  if(f.focus!==-1){
    const i=f.focus,a=folk[i],p=f.boat[i]
    if(!p.called)return a.hello
    return a.name+' • Root / Rain / Hollow '+p.skill.join('/')+' • Fatigue '+p.tired+'/3\n\n'+(p.choice!==''?a.after[p.choice]:ready(f,i)?a.event:'Reach 3 '+styles[a.wish]+' and six total levels to hear what is on their mind.')+'\n\n'+village(f)
  }
  const learned=Object.entries(f.relays||{}).map(([k,[i,j]])=>signals[k][0]+' • '+name(i)+' and '+name(j))
  const school=done(f).length?'\n'+(learned.length<3?'Settled pupils with 4 in their preferred style can teach a ferry signal to a classmate. ':'')+learned.join(' / '):''
  return rules[f.rule][0]+' • Tide '+(f.tides+1)+' • Rice '+f.rice+' • Boards '+f.roof+'\nRoot / Rain / Hollow\n'+(roster(f)||'No students yet.')+'\n\nChoose a student to assign lessons, work or a place on the village crew. Teach up to '+limit(f)+' people at once. Rest at fatigue 3.'+school+'\n\n'+village(f)
}
export function ferry(c,add){
  const f=c.f
  if(c.has('mkBoat')&&c.at==='quay')add('oar','Row to the dry ferry',{group:'House of Weight',hours:1},()=>{
    c.move('mkFerry');c.log('Someone on the far bank takes one stroke for each of yours. The boat leaps onto dry land.')
  })
  if(c.at!=='mkFerry'||tier(f)<3)return
  if(!f.rule){
    for(const [k,[label,hint]] of Object.entries(rules))add(k,'Found '+label,{hours:4,hint},()=>{
      f.rule=k;if(k==='pot')f.rice=9;if(k==='bridge')f.roof=3
      f.stories=[-1,-1,-1]
      c.mark('founded','Founded '+label)
      c.log('You scrub the deck. The river mud is still damp underneath the benches. When the last board is clean an old nail works its way up through the wood, as if the boat would like to volunteer a finger.')
    })
    return
  }
  if(f.focus!==-1)return choosePupil(c,add,f.focus)
  folk.forEach((a,i)=>{
    if(!eligible(f,i))return
    const p=f.boat[i]
    add('pupil'+i,(p.called?'See ':'Meet ')+a.name,{group:'Register',hours:0,hint:p.called?ready(f,i)&&p.choice===''?'Needs a word.':'Choose a task.':'Root / Rain / Hollow '+a.base.join('/')},()=>{
      f.focus=i;c.log(a.name+' takes the seat beside you.')
    })
  })
  const due=[0,1,2].reduce((n,k)=>n+count(f,k),0)
  if(active(f).length)add('tide','Teach the next tide',{hours:6,group:'School',disabled:f.rice<due?'Short by '+(due-f.rice)+' rice. Reassign someone to kitchen duty first.':'',hint:'Spend '+due+' rice. All unassigned pupils rest.'},()=>perform(c))
  if(f.rice<4)add('food','Bring a loaf to class',{cost:{bread:1},group:'School',hint:'Two rice.'},()=>{
    f.rice+=2;c.log('You barter the crust for rice at the mill. A mouse under the floorboards gets the softest part.')
  })
  if(f.task<jobs.length){
    const [title,,skills,story]=jobs[f.task]
    const missing=skills.findIndex((n,k)=>n&&(f.stories[k]<0||f.boat[f.stories[k]].tired>=3))
    add('answer',title,{group:'Village call',hours:3,hint:'Send a different pupil for each requested style. No tide needed. Everyone on the crew gains one fatigue.',disabled:missing>=0?'Send a rested pupil trained in '+styles[missing]+'.':''},()=>{
      c.log(story)
      for(const i of f.stories)if(i>=0){f.boat[i].tired++;release(c,i)}
      f.task++;f.stories=[-1,-1,-1];f.rice+=2;c.xp('heart')
      if(f.task===4){
        c.give('mkBook');awake(c,'common','Put a boat back on a dry river','Everyone who can write puts their name in the book. Everyone who can’t draws a careful little boat. You can call them when the ground opens.')
      }
    })
  } else if(f.scholar!==-1&&f.returns!==c.day)add('schoolpay','Share the ferry money',{hours:2,group:'School',hint:'Once daily, take 5 coin and a loaf.'},()=>{
    f.returns=c.day;c.give('bread');c.give('coin',5)
    c.log(folk[f.scholar].after[f.boat[f.scholar].choice]+' You share the takings under the stern.')
  })
}

