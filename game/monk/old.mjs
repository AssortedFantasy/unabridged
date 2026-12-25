import {schools,chartered,recruits,wardens,keepers,stopNames} from './houses.mjs'
import {varied} from './convoy.mjs'

// A career changes the way this person leads. In old age it also changes
// who can afford to hand the poles back. Pupils never die on a global tick.
const posts=[
  {
    question:'Sal’s father has a bed in a ward above the baths. His rail is made out of the pole she learnt with. “I’d take him home. I know how to move him. The question is who’s going to pay either one of us once we get there.”',
    trade:'home carrier',office:'ward supervisor',
    answers:[
      ['Pay relatives a share of the fare','A relative takes the front handle on every run. Half the people on the books are women whose names were omitted from the old accounts.','Sal starts each trip with two more listening.'],
      ['Give Sal the night ward','The first request she puts in is for a door that closes from both sides. The old one had a handle only on the outside.','Sal starts with two extra stores.']
    ],
    later:['Sal’s father died in his own room. His last six months on the books are listed as teaching. Twenty years later the district is asking for the money back.',
      'Sal is forty now. Night after night there is somebody in the ward whose family wants to take them home. She has started making private arrangements with a team on the early shift.'],
    choices:[
      ['Hold up payment until they withdraw','She and her father’s old friends come up for the first time with their names written on slips of paper for the reporter.'],
      ['Move the work out of the ward','They strip the room and make a cupboard of the end nearest the door. The other end stays furnished in case anybody wants it.']
    ]
  },
  {
    question:'Nanjo wants to join the night team. The other barbers have offered to buy the chair. Without it he will have no clients. “I thought I’d be pleased,” he says, feeling the brass stud on the headrest with his thumb.',
    trade:'travelling barber',office:'dispatcher',
    answers:[
      ['Keep the chair on the road','He bolts a little wooden tray to the underside of the seat. At each stop there is a line of people waiting for a shave.','Nanjo can pause for one hour anywhere.'],
      ['Sell the chair to the younger men','He unscrews the armrest where generations of nervous boys have picked at a loose thread. At work he uses it for a paperweight.','Three extra hours when Nanjo leads.']
    ],
    later:['His hands have begun to shake. He has not used the blade on another person for a year. Every morning there is a row of little boys outside who come to sit in the chair.',
      'Nanjo can tell you exactly how fast any of the pupils can get from here to the first house. He has used that knowledge to refuse work to his own daughter.'],
    choices:[
      ['Teach a class for workers changing trades','The first class includes a mason who can no longer lift his hammer, a singer with no voice and a girl who is afraid she has chosen wrong.'],
      ['Start a shorter round within the village','At the farthest house the team knocks and waits. A very small boy comes to the door and asks if he may ride as far as the well.']
    ]
  },
  {
    question:'Orra has two possible futures chalked out on the table. In one she can be home most nights before her husband takes his evening meal. In the other she can afford to feed him.',
    trade:'route teacher',office:'mountain forewoman',
    answers:[
      ['Give the short round a teaching rate','At the next crossing four new hands crowd round the poles. Orra keeps three and lets the littlest one sit with the passenger.','Orra carries one less box.'],
      ['Put Orra on the summit wage','She takes an overnight room with a window in the side of the mountain. Her husband and the boy from the store have a complicated arrangement about the cooking.','Orra gains three strain capacity.']
    ],
    later:['She draws a curve on the table with the wet bottom of the cup. “I should have taken him up at least once. Before the last winter. He came down on a clear day and he loved it.”',
      'Orra has sent wages home for so long that there is money still coming to her husband four years after he died. She keeps it in a blue bag tied to the head of the bed.'],
    choices:[
      ['Give a pair of new carriers their first winter','The two of them go up on foot. At the last step they turn to wave. You see Orra raise a hand without looking up.'],
      ['Give the last of the money to the housekeepers','Three of the old keepers have never been paid for the winters they slept in the kitchens. A blue bag passes through several sets of hands.']
    ]
  },
  {
    question:'Ivo’s aunt has offered him the post on the ice. He doesn’t want to make that trip every day. He has not worked out how to say no to the person who set him a place at her table.',
    trade:'mail carrier',office:'ice scout',
    answers:[
      ['Take the mail to the lower towns','His aunt reads his first letter aloud to her neighbours, including the part where he explains why he had to go.','Ivo can send boxes ahead without needing a silver tongue.'],
      ['Offer a trial season on the ice','After one month he has a list of every dark patch on the road, including several he made himself with the boiled water test.','Ivo ignores delays from fog and frost strain.']
    ],
    later:['A sack from the lower towns has been lost in the fall. Ivo thinks there was a letter in it telling him the date of a burial.',
      'The ice has pulled away from the old landing. There is an open stretch of water that will have to be crossed by boat for the first time in living memory.'],
    choices:[
      ['Settle new landings for the post','He drives the end of the pole into the mud. In a little while it is leaning over towards the old road. You place a stone against it.'],
      ['Send someone to every house on the list','A reply to the question he was afraid to ask. His aunt is alive and wants the pot she lent him at midsummer.']
    ]
  }
]
const generations=[
  ['Lilt has the same short way of slipping under the rail. She puts out one hand for help getting upright again.','At home the granddaughter of the pony is asleep on her feet under a tree.'],
  ['Keel’s son has taken his mother’s place on the bench. The handprint in the bowls belongs to his own child now.','One of the bowls is passed round full of dried apples. There is a hairline crack across the little fingers.'],
  ['Fenner’s old pencil marks can still be read on the wall. When the family took his things away they left a pair of boots on the floor beneath the longest line.','A young man in the back taps the heel of his right boot to the floor twice. Somebody on the other side takes it up.'],
  ['Pigeon has come up from below to listen. Her wife was too tired for the walk. She keeps a hand on the floorboard all the while.','The faintest knock from below. Pigeon puts her ear down and answers.'],
  ['Jey is nearly the age of her teacher when you first met her. “It is a great pity,” she says, “that we never got to be the same age at the same time.”','The line of little stones down her skirt makes a sound like a bit of loose harness.']
]
const terms=[
  ['The family round','A relative may ride without paying. Fewer seats for a second household.','Free relays on the local road. Carry the lesson of the open hand.'],
  ['An hourly wage','Pay for the whole walk home. Longer waits for a team in the outlying settlements.','Two extra coin per trip. Carry the lesson of endurance.'],
  ['Control of the chair','Only the passenger can call the next stop. The service can no longer promise an arrival hour.','Add two listening on departure. Carry the lesson of attention.']
]
const support=[
  ['Open hand',{heart:1,speech:1}],['Endurance',{might:1,vigor:5}],['Attention',{focus:2,sight:1}]
]
export function roadBonus(c){
  const l=c.f.line
  if(l?.end&&l.support)return support[l.end-1][1]
}
const waiting=l=>recruits(l).filter(i=>l.staff[i].served.length>=2&&l.staff[i].life===-1)
const adults=l=>recruits(l).filter(i=>l.staff[i].life>=0)
const left=l=>adults(l).filter(i=>l.staff[i].age<0)
export const status=l=>{
  if(!l.begun||l.end)return ''
  if(l.chapter===2)return 'At the long bench, hear the old hands and sit in the chair.'
  if(l.chapter===3)return 'Write the road charter at the long bench.'
  if(waiting(l).length)return waiting(l).map(i=>schools[i].name).join(', ')+' ready for a post at the long bench.'
  return ''
}
function options(l,i){
  const a=posts[i],p=l.staff[i]
  return p.life===-1?a.question+'\n\n'+(p.care>=3?'They trust your advice.':'They would like another hand to share the load. A post will need one store.'):a.later[p.life]
}
function toll(l,i){
  return i===0?Math.max(0,5-l.visits.filter(x=>x===0).length-Math.floor(chartered(l)/3)):
    i===1?(l.report.some(r=>r.id===4&&r.good)?0:4)-Math.min(1,l.visits.filter(x=>x===1).length)*Number(!l.report.some(r=>r.id===4&&r.good)):
    Math.max(0,6-l.report.filter(r=>r.heard).length-Number(l.passage.heard))
}
const info=l=>adults(l).map(i=>schools[i].name+' • '+(l.staff[i].life===0?posts[i].trade:posts[i].office)+(l.staff[i].age>=0?' • heard':'')).join('\n')
export function oldScene(c){
  const f=c.f,l=f.line
  if(l.mode==='future')return options(l,l.promise)
  if(l.mode==='crew'||l.mode==='board'||l.mode==='map')return
  if(l.end)return terms[l.end-1][0]+' • '+l.stores+' stores\n'+terms[l.end-1][2]+'\n\n'+info(l)+'\n\nActive practice • '+(l.support?support[l.end-1][0]:'none')+'. You may still run the road.'
  if(l.chapter===2)return generations[f.scholar][0]+'\n\n'+info(l)+'\n\nHear each carrier who stayed in the trade. Then take the chair around the whole circuit. Choose a carrier from the old hands to bring you back.'
  if(l.chapter===3)return generations[f.scholar][1]+'\n\n'+info(l)+'\n\nYou have '+l.stores+' stores. Decide which promise the school can make for good. The charge is the cost of putting it into effect. Earn supplies on the night watch.'
}
function conversation(c,add,i){
  const l=c.f.line,p=l.staff[i],a=posts[i],young=p.life===-1
  add('table','Leave the table',{group:'The long bench',hours:0},()=>{l.mode='';l.promise=-1;c.log('You get up to give them a little time.')})
  if(young)a.answers.forEach(([label,line,hint],j)=>{
    const n=p.care>=3?0:1
    add('stay'+j,label,{hours:2,group:schools[i].name,hint:hint+(n?' Spend one store.':''),disabled:n>l.stores?'Need one store.':''},()=>{
      l.stores-=n;p.life=j;l.mode='';l.promise=-1;c.xp('heart',2)
      c.log(line);c.mark('stayed'+i,'Found a permanent place for '+schools[i].name)
    })
  })
  else a.choices.forEach(([label,line],j)=>add('returning'+j,label,{hours:2,group:schools[i].name,hint:j?'Their friends support hourly wages.':'Their friends support free family travel.'},()=>{
    p.age=j;l.visits.push(j);l.mode='';l.promise=-1
    c.log(line+'\n\n'+schools[i].name+' sits down with the people who have come to argue for '+(j?'a wage by the hour.':'a seat for the family.'))
  }))
}
function charter(c,add){
  const f=c.f,l=f.line
  terms.forEach(([label,show,help],i)=>{
    const n=toll(l,i)
    add('term'+i,label+' • '+n+' stores',{group:'A permanent promise',hours:4,disabled:n>l.stores?'Earn stores on the night watch.':'',hint:show+' '+help},()=>{
      l.end=i+1;l.stores-=n;c.give('mkBench')
      c.mark('law'+i,'Put '+label.toLowerCase()+' into the road charter')
      c.log([
        'In the first month fifty people ride without paying. There are arguments about who is family. The porter makes a little space on the form for the passenger to answer in their own words.',
        'In the first month seventeen people get home for supper on money they have already earned. In the hills a man has to wait until morning for the next pair of hands.',
        'In the first month the timetable is amended thirty times, then taken down. The sound of somebody in the chair asking for a look at the water becomes a quite ordinary sound.'
      ][i]+'\n\nThey take up the old bench to make room for a longer one. You ask to keep the end that used to go round the bend. At home, in the sun, it has the smell of wet wool.')
      c.log('At the long bench you may now practise '+support[i][0]+'. This optional benefit follows you beyond the school.')
    })
  })
}
export function oldBench(c,add){
  const f=c.f,l=f.line
  if(l.mode==='future'){conversation(c,add,l.promise);return true}
  if(l.end){
    const [label,boost]=support[l.end-1]
    add('practice',(l.support?'Lay aside ':'Practise ')+label,{group:'A travelling practice',hours:0,hint:'Toggle a benefit everywhere. '+Object.entries(boost).map(([k,v])=>k+' +'+v).join(', ')+'.'},()=>{
      l.support=l.support?'':label
      c.log(l.support?'You tie a loop of cord through the arm of the bench. The old lesson comes back into your hands.':'You untie the cord and leave it on the bench.')
    })
    return false
  }
  if(l.chapter===3){charter(c,add);return false}
  for(const i of l.chapter===1?waiting(l):left(l)){
    add('place'+i,'Sit with '+schools[i].name,{hours:0,group:l.chapter===1?'A living on the road':'At the other end of the bench'},()=>{
      l.mode='future';l.promise=i;c.log(options(l,i))
    })
  }
  if(l.chapter===1){
    if(!adults(l).length)return false
    const needs=chartered(l)<3?'Build at least three houses.':varied(l)<3?'Carry three different passengers.':l.tryout?'Finish the teaching exercise.':''
    add('years','Walk to the far end of the bench',{hours:5,group:'The last circuit',disabled:needs,hint:'Twenty-three years pass on this road only. Recruitment and career decisions close. All ordinary jobs remain after the final passage.'},()=>{
      l.chapter=2;l.lead=adults(l)[0];l.mode=''
      c.log('The first winter goes by in an afternoon. The next twenty-two go by in the time it takes to get to your feet. Halfway along the bench somebody has put an armrest just where you want a hand to push against.\n\n'+generations[f.scholar][0]+'\n\n'+info(l))
    })
    return false
  }
  return false
}
export const choiceLeft=l=>left(l).length

