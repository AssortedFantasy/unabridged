import {weather} from '../weather/climate.mjs'
import {walks,title,all,summary,onDay,give} from './roads.mjs'
import {read,voice} from './bench.mjs'

// Hand routes accept anything that actually gets the player to the destination.
// The date is absolute. A late or damaged bag still has somewhere to go.
const jobs=[
  ['The lengths of a dress','One green paper strip for the front and two slightly different ones for the back. “You’re the only person who’s going to know about the extra room at the waist.”',
    'As you come round the corner the cutter rises from her seat with a strip of tape dangling from her mouth. By the time you’re leaving there is a round little place in the lining for a child.',1,'dry'],
  ['An eye in a box','The man puts a little china egg in your hand. A brown iris like a live thing. The girl who ordered it has to choose whether she wants to be looking straight or a little away.',
    'There is a whole tray of eyes in the shop. The young woman asking for yours tries it against her cheek. “You can see yourself in it,” she tells you, putting a hand over her other one.',1,'glass'],
  ['A tin bath','The superintendent of the lying-in ward wants it back. On the bottom is a list of names, each scratched on at a different angle by someone holding a baby.',
    'It turns out the woman in charge was the first to be washed in it. She puts both feet in, shoes and all, to show you where her mother told her she lay.',3,'iron'],
  ['Under the lute','Plain packet to a musician’s lodging. The brass strings on the outside are to go to a different room. It is important to keep the two parts of this matter separate.',
    'On the second floor they give you an orange for the packet. On the third a smell of burnt sugar comes out with a man in his smallclothes. “My strings.” He is nearly in tears.',1,'seal'],
  ['School milk','An order to pay for the milk at the little school. The dairyman himself has rolled it up and fitted it inside one of the churn handles. “They know where to look.”',
    'Nobody knows where to look. You have the whole of the first form on the floor when a little girl asks very politely if you have tried feeling round the handle.',1,'dry'],
  ['Hornets’ nest','A dead winter nest the size of a good head. The professor will cut it in two to show how the rooms are arranged. She says there is nothing in it. She has been wrong before.',
    'A small brown thing falls to the floor as the professor cuts. The room empties astonishingly quickly. It is the end of a pencil.',2,'glass'],
  ['Pages of a calendar','All the loose pages for the next year, in date order. The printer tells you the man who paid for them wants to be able to put his birthday first.',
    'A very old man in a nightcap looks through them until he finds the page he wants. He folds a day of next March into a small boat and puts it beside his bed.',1,'dry'],
  ['Boot money','A purse with a piece of lead sewn into the neck. It can go past the garrison without being opened on the strength of the colonel’s promise.',
    'You wait to see the boot money counted. It goes round the room as far as a young man with a wooden foot, who takes his full share. Nobody says a thing.',2,'seal'],
  ['A large doll','Cloth head on a brass neck pin. The box is exactly the length of a real child and the weight in the arms is unnerving. The gentleman says it is for teaching purposes.',
    'A new fire crew takes the doll from you. There are ropes to the top storeys and a row of mattresses in the alley. Every man gets to try bringing her down.',2,'dry'],
  ['Half a wheel','“It went under the cart all right when it was new. No reason not to mend it.” The wright points out that each of the surviving spokes still has its full head of nails.',
    'The old man runs a finger along the inside of the rim. “Twenty-four years,” he says, “and the blessed thing comes back to me with the same lump.”',3,'iron'],
  ['Kiss papers','A paper fan to be handed to a bride at the door of her lodging. Paste diamonds along the edge. When you hold it to the light there are little half-moons near the handle.',
    'The bride holds it to her nose. Her sister across the road made it and must have kissed it a dozen times on the way to the post.',1,'dry'],
  ['Arrears of rent','The front is stiff with wax. Everything about this envelope except the address is printed. The clerk asks you to please be sure they take the letter inside before they open it.',
    'You stand on the step listening. Behind the door someone begins to read out the sums in a high rather disbelieving voice. At the end a deep, drawn out whistle.',1,'seal'],
  ['A pear under glass','The fruit grew inside the bottle before it was filled. If you hold it up to the light you can see the place a worm tried to get in through the narrow end of the neck.',
    'The recipient nearly drops it. “A pear,” he says. “I was to have the whole orchard.” Then he reads the note fastened under the base.',2,'glass'],
  ['A door weight','Six pounds of iron with one end flattened by the hammer. Wrapped quite unnecessarily in new brown paper with a little bit of lace on the top.',
    'It is the last thing to go in place in a new house. The front door stands open on it and you are invited in through the kitchen for tea.',3,'iron'],
  ['A sealed declaration','A list of the men aboard when the ship put out, and as close a list as can be managed of those who were on her when she came home.',
    'The two lists are read out at the same time in different corners of the room. A woman at the door is listening for a name she has a little difficulty pronouncing.',1,'seal'],
  ['One bulb','A root like a large onion, its new growth protected by a little cage of willow switches. “This side up” in four different languages, all pointing the same way.',
    'A little bed of warm sand is waiting on the sill. The man receiving it tells you he hopes to have a flower for you by next spring.',1,'glass']
]
const rules={
  dry:['Keep dry. Rain 2 or waxed canvas protects it.','A corner has run.'],
  glass:['Pack well. Craft 4 or focus 2 protects it.','Something gives inside the wrapping.'],
  iron:['Carry level. Haul 2 or might 2 protects it.','There is a fresh dent in the box.'],
  seal:['Watch the seal. Guile 3 or sight 2 protects it.','Someone has put a nail under the seal.']
}
const shield=(c,b)=>{
  const k=jobs[b.kind][4]
  return b.cover||k==='dry'&&c.trait('rain')>=2||k==='glass'&&(c.rank('craft')>=4||c.trait('focus')>=2)||
    k==='iron'&&(c.trait('haul')>=2||c.trait('might')>=2)||k==='seal'&&(c.rank('guile')>=3||c.trait('sight')>=2)
}
const exposed=(c,b,w)=>{
  const k=jobs[b.kind][4]
  if(k==='dry')return w.wet
  if(k==='glass')return w.storm||w.fog||['high','sky','pass','mine','bone','glass'].includes(c.at)
  if(k==='iron')return b.steps>2||w.wet
  return ['court','free','green','market','quay','spire','sun'].includes(c.at)
}
const capacity=c=>2+Math.max(0,c.trait('haul')+c.trait('mail'))+Number(c.rank('wild')>=4)
const load=f=>f.jobs.reduce((n,b)=>n+jobs[b.kind][3],0)
// A signed-for carrier express uses the same space as a hand letter. Its
// destination, deadline and payment stay on the carrier's original docket.
const express=c=>Number(!!c.state.flags.fleet?.express.some(b=>b.hand))
export const sparePlaces=c=>capacity(c)-load(c.state.flags.messenger)-express(c)
export const arrived=c=>c.f.jobs.filter(b=>b.to===c.at)
const pay=(c,b)=>b.coins+Number(!b.hurt)*3+Number(c.hour<=b.due)*4
const kit=(c,b)=>b.hurt?'Damaged':b.cover?'Wrapped':shield(c,b)?'Protected':'Exposed'
const place=(c,b)=>jobs[b.kind][0]+' → '+title(c,b.to)
const itinerary=(c,path)=>path.map(k=>title(c,k)).join(' → ')
export function handNote(c){
  const jobs=c.f.jobs
  const live=jobs.filter(b=>b.due>=c.hour)
  const b=(live.length?live:jobs).reduce((a,b)=>a.due<=b.due?a:b)
  const h=b.due-c.hour
  const time=h<0?-h+'h late':h?h+'h left':'due now'
  const route=all.includes(c.at)?walks(c,c.at).get(b.to):null
  const next=!route?'':!route.length?' · Hand in here':route.length===1?' · One road away':' · Next via '+title(c,route[0])+' ('+route.length+' roads)'
  return 'Hand post ('+jobs.length+(live.length&&live.length<jobs.length?', '+(jobs.length-live.length)+' overdue':'')+') · '+place(c,b)+' · '+time+next+'.'
}
function offers(c){
  const paths=walks(c,c.at)
  const idx=all.indexOf(c.at),seed=(idx*11+c.day*5)%jobs.length
  return [0,1,2].map(i=>{
    const kind=(seed+i*7)%jobs.length, zone=Array.from(paths).filter(([k,way])=>i===0?way.length===1:i===1?way.length>=2&&way.length<=3:way.length>=4)
    const [to,path]=zone[(seed+i*5)%zone.length],distance=path.length
    return {kind,to,path,key:c.day+'-'+c.at+'-'+i,n:c.f.serial+1,src:c.at,stop:c.at,coins:distance+jobs[kind][3]+1,
      due:c.hour+distance+1+Number(i===2)+Math.min(2,Math.max(c.trait('speed'),0)),hurt:false,steps:0,cover:false}
  })
}

const scenes=[
  ['Kett and the parcel wall',
   'Kett has set all the bags in a row across the road. A boy in a grey shirt stands at the far end of it. “I can pick mine out if he’d only let me touch one,” he says. His mother has stitched a message into the lining and he cannot read the outside.',
   ['Let him feel along the row','heart',0,1,'He finds a little herringbone along the bottom. “She’s got the job,” he says. The message runs the whole width of the bag.',{msgThread:3}],
   ['Read the collection marks to him','lore',3,0,'Each mark gives a town, a trade and the first letter of the road. He has a finger on the right one before you get as far as the cotton mill.',{msgWafer:3}]],
  ['A dog in the shafts',
   'Vin has left the cart on the road with the dog tied to the trace. There is a small noise from under the bank. Every time a wheel goes round you hear it again.',
   ['Go down the bank','wild',0,1,'She is sitting on a mossy stone holding her wrist. The dog has been barking under its breath so as not to scare the horse. You get her back up by letting down the reins.',{msgSeat:2}],
   ['Get the dog to fetch help','wild',4,0,'The stable boys hear him from quite a way off. They are there in time to get a sling round her wrist and a shoulder under each arm.',{msgSoles:1}]],
  ['The twins disagree',
   'One of the twins is going to work for the railway. The other wants to keep the route. The superintendent has called for “both halves of the one person” at nine in the morning and they cannot agree who ought to go.',
   ['Take them to the hiring office','heart',0,2,'One talks and the other looks down at her hands. When the clerk asks her to sign alone for the first time she writes both their names out of habit.',{coin:5}],
   ['Show a precedent for a split route','lore',5,0,'A husband who drove in the mornings and a wife who took over after the one o’clock bag. The clerk copies it into the minute book and strikes out the word wife.',{msgFrame:1}]],
  ['Horse thief',
   'A crowd hands you a loose bridle and a man who has been accused of taking Dale’s horse. The horse is on the steps of the public house behind him, waiting for Dale to see the message tied to its neck.',
   ['Wait until Dale comes out','heart',0,1,'Dale stands in the doorway with a look of great disgust. This is his own brother. He asked him to come. You lend him the pencil to make this plain.',{msgSheet:4}],
   ['Take the lead rope in the yellow pony’s way','guile',3,0,'You make the small signal from the road and the pony steps between the men. Dale is there before anyone thinks to take the man’s hands again.',{rope:3}]],
  ['The lead plate',
   'In the dust of the road lies a plate bearing an entire column of a paper backwards. Rain is about to come down. A big patch of soft lead has been rubbed away where the name should go.',
   ['Wrap it up for the printer','craft',0,1,'The printer looks very long at the rubbed place. “A poor way of withdrawing an accusation,” she says. She’ll melt the metal down now for something else.',{ink:2}],
   ['Read the small print at the edge','lore',4,0,'The name has been moved to the first line of the next column with the words UNDER NO CIRCUMSTANCES. The printer pays you for saving a great deal of money on the next day’s corrections.',{coin:9}]],
  ['Two horses for a burial',
   'Somebody has hung a black strip on two of the posthorses. A line of very thin men are holding up a cart by its shafts while two others put a door in place for the tailboard. One of them asks about the loan of a driver.',
   ['Walk beside them for the length of the street','heart',0,2,'Nobody knows quite what to do at the end of the street. In the end each takes a turn with the reins. On the way back the men sing almost under their breath.',{msgSash:1}],
   ['Have the street turn out','heart',5,0,'It is a long way up to the field but there is someone every five yards to hold a bit of the weight. For the last hundred nobody knows the name of the dead man.',{msgSash:1}]],
  ['A nest in the blue box',
   'A swallow has got into the mail box under the eaves and now there are four little bodies right on top of the first bundle. The collector is trying to figure out how long he can afford to wait for them to fly.',
   ['Pull out one sheet at a time','craft',0,2,'At the very end you find they have used a corner of the ecclesiastical returns to hold the whole thing together. You leave it there and note the exemption.',{msgSheet:6}],
   ['Cut a second door from behind','craft',4,0,'A section the size of a hand comes away. The whole bag slides out underneath and the birds tip very gently into the next compartment.',{msgCanvas:3}]],
  ['The sharp one',
   'Somewhere on the road a sabre has cut the postman’s belt. The bag came down on his foot. He has one hand on a knife which is in the other man’s belt and the other man is very reluctant to move.',
   ['Call to the people on the road','heart',0,1,'Three unarmed drovers get between the men with some difficulty. The postman will have his new belt on the other man’s account.',{knife:1}],
   ['Catch the flat of the sabre in the strap','blade',4,0,'You turn the blade downwards until its owner steps back in alarm. The weight of the bag is enough to carry it right out of his hand.',{iron:2}]]
]

export function carry(c,prev) {
  const f=c.f
  if(!f.jobs.length||c.at===prev.at||!all.includes(c.at))return
  const w=weather(c)
  let moved=false
  for(const b of f.jobs) {
    // Leaving a shop or carrier office at the same stop isn't a road journey.
    // A coach taken from inside that office to another stop still counts.
    if((b.stop??(b.steps?prev.at:b.src))===c.at)continue
    b.stop=c.at
    moved=true
    b.steps++
    if(!b.hurt&&!shield(c,b)&&exposed(c,b,w)){
      b.hurt=true
      c.log(jobs[b.kind][0]+' · '+rules[jobs[b.kind][4]][1]+' You can repack at a post stop or deliver for 3 coin less.')
    }
  }
  if(!moved)return
  f.steps++
  if(f.steps%3===1&&f.incident<0&&f.nextScene<scenes.length) {
    f.incident=f.nextScene++
    c.log('On the mail road · '+scenes[f.incident][0]+'. You may stop to help in the post book or keep going.')
  }
}

export function bagScene(c) {
  const f=c.f
  if(f.page==='jobs')return (load(f)+express(c))+'/'+capacity(c)+' places. '+(express(c)?'One place for the carrier’s express. Hand it in at the next named carrier office. ':'')+'A full bag still lets you finish a round. Carry jobs in person by any means. Each pays a base fee, 4 more for arriving on time, 3 for good condition. Speed adds up to two hours of grace. Damage is checked on arrival at a public stop.\n\n'+
    f.jobs.map(b=>place(c,b)+' · '+kit(c,b)+' · '+onDay(b.due)).join('\n')
  if(f.page==='incident')return scenes[f.incident]?.slice(0,2).join('\n\n')
  if(f.page==='hand') {
    const b=f.jobs.find(x=>x.n===f.piece)
    const path=walks(c,c.at).get(b.to)
    return place(c,b)+' · '+onDay(b.due)+' · '+kit(c,b)+'\n'+(path.length?'On foot · '+itinerary(c,path):'Hand in here.')+'\n\n'+jobs[b.kind][1]+'\n\n'+rules[jobs[b.kind][4]][0]+' '+(b.hurt?'Repack before turning in for the full fee.':'Wrap it to protect against all damage.')
  }
}
function deliver(c,b,show) {
  const f=c.f
  c.give('coin',pay(c,b))
  c.xp('wild',2)
  if(!b.hurt&&b.due>=c.hour) {
    f.perfect++
    if(f.perfect%3===0)c.give('msgWaybill')
  }
  f.jobs=f.jobs.filter(x=>x.n!==b.n)
  f.delivered++
  f.served[b.to]=true
  if(f.delivered===5)c.mark('five','Carried five bags by hand')
  if(Object.keys(f.served).length>=12)c.mark('twelve','Took the mail to twelve different stops')
  if(f.perfect===12){
    c.give('msgCrown')
    c.mark('perfect','Carried twelve sound bags in good time')
  }
  show('jobs',jobs[b.kind][2]+'\n\n'+pay(c,b)+' coin for the trip.')
}

export function hands(c,add,show) {
  const f=c.f
  if((f.page==='jobs'||f.page==='book')&&f.incident!==-1)add('incident',scenes[f.incident][0],{group:'On the road',hours:0,hint:'A stop on the way. Your deadlines still run.'},()=>show('incident','You stop to see what has happened.'))
  if(f.page==='incident') {
    const event=scenes[f.incident]
    event.slice(2).forEach(([label,skill,r,hours,text,goods],i)=>{
      const rank=skill==='heart'?voice(c):skill==='lore'?read(c):c.rank(skill)
      add('help'+i,label,{group:event[0],hours,hint:summary(c,goods),disabled:rank<r?'Need '+skill+' '+r:''},()=>{
        give(c,goods);c.xp(skill,2)
        f.incident=-1
        f.helped++
        if(f.helped===scenes.length)c.mark('drivers','Helped eight people on the mail road')
        show('jobs',text)
      })
    })
  }
  if(f.page==='jobs'||f.page==='book')for(const b of arrived(c))add('deliver'+b.n,'Hand in '+jobs[b.kind][0],{hours:0,group:'Deliver here',hint:kit(c,b)+' · '+pay(c,b)+' coin.'},()=>deliver(c,b,show))
  if(f.page==='jobs') {
    offers(c).forEach((b,i)=>{
      const [name,,,size,type]=jobs[b.kind],locked=f.taken[b.key]
      if(locked)return
      add('take'+i,place(c,b),{group:'New bags',hours:0,disabled:size>sparePlaces(c)?'Need '+size+' free places':'',
        hint:size+' spaces · up to '+(b.coins+7)+' coin · by '+onDay(b.due)+'. '+rules[type][0]+(b.path.length>1?' Route · '+itinerary(c,b.path):'')},()=>{
        if(f.jobDay!==c.day){f.jobDay=c.day;f.taken={}}
        f.taken[b.key]=true
        f.serial++;f.jobs.push(b);f.piece=b.n
        show('hand','You sign for '+name+'.')
      })
    })
    for(const b of f.jobs)add('piece'+b.n,place(c,b),{group:'In your care',hours:0,hint:kit(c,b)+' · '+onDay(b.due)},()=>{
      f.piece=b.n;show('hand','You look under the strap.')
    })
  }
  if(f.page==='hand') {
    const b=f.jobs.find(j=>j.n===f.piece)
    if(!b.cover) {
      const protect=()=>{b.hurt=false;b.cover=true;c.xp('craft');c.log('You add a stiffener and run a line of packing all round the inside edge. It will take any amount of handling now.')}
      add('wrap',b.hurt?'Repack the bag':'Protect the bag',{group:'Hand post',hours:0,cost:{msgCanvas:1}},protect)
      add('bind','Bind and pad the corners',{group:'Hand post',hours:c.rank('craft')>=5?0:1,cost:c.rank('craft')>=3?{msgThread:1}:{cloth:1}},protect)
    }
    if(b.to===c.at)add('deliver'+b.n,'Hand it in for '+pay(c,b)+' coin',{group:'Hand post',hours:0},()=>deliver(c,b,show))
    add('resign','Give it to a substitute',{group:'Hand post',hours:0,hint:'Leave this job without pay.'},()=>{
      f.jobs=f.jobs.filter(x=>x.n!==b.n)
      show('jobs','A man in an old pair of climbing boots signs below your name and takes it on.')
    })
    add('jobs','Back to hand post',{group:'Hand post',hours:0},()=>show('jobs','The foot post goes in every direction.'))
  }
}
