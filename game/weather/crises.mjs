import {weather,hazard,zones} from './climate.mjs'
// Each peak samples three watches of real weather. Community losses remain
// on the regional ledger. No work, gear or health is taken while travelling.
// An early warning, permanent works, rescue and magical relief can combine.
const crises={
  orr:[
    'The slates of Thread Row','Hett the laundress',
    'The old rent court has put up a fourth storey on timber props. The poor live at the top. From the lane you can see a little girl leaning out with a bucket to catch the first drops.',
    'A slate flattens itself against the pump. Hett has counted the families on the green twice and still comes up short.',
    ['Brace the stair','craft','wood','You drive a prop under the lowest tread. A great deal of weight settles into your hands. By ones and twos the people come down beside you.'],
    ['Put the tenants to work','heart','rope','You find the missing family already passing children down through a skylight. You form a second chain for the old people. Last down is a sulky white cat in a tea cloth.'],
    'At dusk the old court stands open to the stars. Hett sets her table in the street. She keeps the chipped bowl for herself and puts an onion by every place.',
    'The upper landing goes first. By morning every doorway in the village has a mattress laid across it.',
    'Roof the rent court','There is a long hairline crack in the plaster above the stairs. It goes round three corners. The girl with the bucket has painted little legs along the bottom of it.'
  ],
  shore:[
    'The return of the sea','Captain Lale',
    'At low tide you walk out half a mile and see land going on and on to the west. Old Lale can remember seeing the bones of the pier only once before. He lost his brother that day.',
    'There are people out among the stranded fish with open sacks. Beyond them a line of water rises higher without seeming to come any closer.',
    ['Heave the bell out of the sand','might','rope','A dozen men haul on the frayed ends. You take the strain and feel it move. The big sound rolls a mile across the flats and people start to run.'],
    ['Show the tide path','wild','wood','You lead them along the cartilage of dry white sand between the black pools. The children run ahead. By the time you get back they have made a handrail out of the handles of fishing nets.'],
    'Lale lays a paving stone on top of the highest wet mark on the beach. He puts a sprig of rosemary under it first.',
    'The water goes through the fish market waist high. A greasy layer of scales glitters on the floorboards of the church.',
    'Rebuild the tide wall','The next morning there is a pair of clean sea boots outside every shop door, toes exactly in line.'
  ],
  steppe:[
    'Grass running west','Manna of the wagons',
    'The lightning has been going down to the grass all night without a drop of rain. Manna has rubbed the children’s faces with grease. The sky south of the wagons is the colour of a bad tooth.',
    'A rabbit runs through the camp and does not stop for the dogs. A minute later the smoke comes down to the level of a man’s mouth.',
    ['Cut a firebreak','might','iron','At the feel of the spade the roots come up in a mat. You roll the dark soil over on itself until there is a long brown line between the flame and the camp.'],
    ['Read the turning wind','sight','cloth','You watch the bent blades stir under the weight of the smoke. Manna puts her wagons in motion at the change of breath, straight out through the one cold patch.'],
    'The dogs paw at the blackened grass. Under the first dark inch the earth is fat with sleeping things.',
    'Grown people sit on the road with their collapsed roofs folded neatly across their knees.',
    'Replant the fodder belt','Manna takes you out on the new grass. “Don’t step on the little blue ones,” she says. She has been counting them.'
  ],
  sun:[
    'No shadow at noon','Bertin the water seller',
    'A horse stands with its muzzle down a well. The traders on the other side have begun to offer twice the ordinary price for water. Bertin has turned his board to the wall.',
    'Every time they let a cup down into the well the people below send it up empty. A watchman has a hand on his knife.',
    ['Ration the last barrel','speech','salt','You mark out the measure for a day’s sweat. When the watchman objects you drink from a smaller cup. After a time he does the same.'],
    ['Sink a shaft under the dune','dig','wood','You go four feet down in the lee of a dune. The sand turns first cool, then dark. A very small frog looks up at you in surprise.'],
    'The night caravans get through with water still slapping in the bags. Bertin washes his entire face in a saucer.',
    'At the afternoon sale the buyers have to lead the camels up to the kneeling owners so that they can put a thumbprint on the paper.',
    'Line the drinking cistern','Bertin hangs up a new board. On the back he has painted a line for the height of the water and the names of those who kept it there.'
  ],
  jade:[
    'The green water','Sister Avra',
    'The rain is warm enough to bathe in. Behind the seawall the little pools have joined hands and the drinking stones are beginning to grow a soft green skin.',
    'A line of girls in green wraps forms outside the sick house. Each has brought a little jar of water. Sister Avra is holding them up to the light one at a time.',
    ['Run the boiling house','craft','oil','You plug the worst of the leaks with clay and bring the long copper pipe to a ringing boil. The first drops on the lid are clear. You let them fall on the back of your hand.'],
    ['Find a clean spring','lore','herb','Where the old sea road rises there is a patch of pale grass. You go down to your knees in it. The spring wells up in a little collar of white shells, cold enough to hurt.'],
    'The girls bring their empty jars back as lamps and line the edge of the seawall with them. A boy well enough to play sets out alone to blow them all out.',
    'In the sick house they have had to push two beds together to make room for three.',
    'Lay a clean water pipe','The first to drink are two girls still wearing their green wraps. One of them never takes her eyes off you.'
  ],
  court:[
    'Coal fog','The runner Liff',
    'The stoves have been lit since before breakfast and the smoke hangs level with the balconies. Liff goes by with a white mark on her sleeve. It is where she has wiped her nose.',
    'From the upper windows you can see the tops of the church towers. Somebody has lit a barrel of tar at the head of the street to help people find their way.',
    ['Guide a line through the alleys','sight','rope','You find the clean seam of air by touch. Each small hand closes on the cord behind you. One goes slack, catches, holds on tight.'],
    ['Order the furnaces shut','guile','ink','Liff signs for the Chamberlain. You sign for Liff. The boiler boys look from one seal to the other with relief and throw open the ash doors.'],
    'The wind comes late. Liff stands for a while on a chimney stack reading the names of the streets as they come back into view.',
    'By the third bell there is such a run on the physic shops that the sellers begin to cut their cough drops in half.',
    'Move the public chimneys','Smoke begins to pass over the top of the old city in a single dark arch. Liff goes back to running.'
  ],
  high:[
    'The second avalanche','Drover Hild',
    'Everywhere on the slope a hard lid of ice sits above a foot of powder. Hild has counted twelve loaded sleighs that ought to have arrived by now.',
    'The first slide has stopped. Out on the field of churned snow a wooden pole waves slowly from side to side.',
    ['Probe the snow','focus','wood','You lie flat and guide the searchers with your fingers. In the pocket of air by the pole a woman has been warming a puppy against her tongue.'],
    ['Open a safe traverse','wild','rope','You go first, with crampons biting down through the lid to rock. The sleighs follow your line. The second slide takes the marker poles away in one piece like a row of teeth.'],
    'Hild sends the first sleigh back up empty. The woman sits on the tail with her puppy in a mitten.',
    'The lower road is full of spilled grain. The packmen are digging for their beasts with cooking pots.',
    'Restring the snow ladders','The new ladders are hung flat against the slope, twelve steps between every line of red paint.'
  ],
  frost:[
    'The blind lighthouse','Old Peer',
    'For two hours the lighthouse beam has come round white. The window is icing over on the inside. The people on the ice have no other way of knowing which way to turn.',
    'In the engine room the rollers have stopped turning. Someone knocks on the outside of the glass, three hundred feet up.',
    ['Free the rollers','craft','oil','You take off your gloves for the last half turn. The rollers begin to hum. On the far side of the glass a man who has been hanging there by his waist belt lets go and slides onto the next balcony.'],
    ['Walk a flare out to the sledges','warmth','cloth','The flare spits against your cheek. They see it and turn. You lead the way back walking backwards so they can see your whole face and know you are real.'],
    'Peer feeds wick into the lamps one by one. The smell of hot fat gets into your clothes. It lasts the rest of the winter.',
    'A string of frozen sledges comes back with twice the load on each. Peer goes from one to the next asking for news.',
    'Put a second light on the ice','Old Peer raises a lamp under the glass floor. Now you can see the light from beneath the ice as well.'
  ],
  sky:[
    'Lightning in the tackle','The haulier Des',
    'A piano hangs in iron chains between two swifts. There is a hard blue spark at the end of every string. Des has sent her son down to the lower landing with a note.',
    'The chains on the first bird are red hot and there is smoke coming up from the sounding board. From below someone is playing a scale with the tips of two insulated poles.',
    ['Earth the load','lore','iron','You pay out a thin wire towards the highest point of rock below. For an instant you see the guts of the piano against white light. Then the smell of cooked varnish.'],
    ['Take a towline aloft','sail','rope','Des takes you up close enough to put a hook through the pedal box. You cut the chains with the heels of your boots and the whole load rolls into the wind.'],
    'Des plays one low note. The birds go on singing it when she has let it go.',
    'Most of the keys are found stuck upright in a bank of snow. The landing has to be taken down plank by plank.',
    'Rehang the stair landing','The boards are new. Des beats time on them with her feet while her son practises on a smaller instrument.'
  ],
  marsh:[
    'Water at the sill','Nan Ford',
    'Each mark on Nan’s doorpost is the height the river reached in a particular year. Just now she is standing on a box to put the new mark above the others.',
    'The water has come round the other way through the cattle gate. Inside the long sheds something kicks and kicks at a wall.',
    ['Swim the gate','might','rope','You get the rope over the bar at the third try. The first cow through swims calmly up the main street and into Nan’s parlour.'],
    ['Keep the herd together','heart','bread','You walk backwards calling every name Nan can remember. A white nose comes out of the water, then another. You hand out crumbs all the way to the hill.'],
    'At the top of the hill the cows turn to look at the water. The people sit below them with their backs against the warm flanks.',
    'There are black tidemarks inside the bedsteads. Nan starts with a needle, a sack and the driest of the loose straw.',
    'Cut a relief ditch','Nan paints a small blue fish at the height of the last flood. She paints a smaller one where the water stops now.'
  ]
}
export const districts=Object.keys(crises)
export const day=h=>'day '+(1+Math.floor(h/24))+' '+String(h%24).padStart(2,'0')+':00'
export const nextEvent=c=>{
  const n=Math.floor(c.hour/72),a=hazard(c,n)
  return c.hour<a.peak?a:hazard(c,n+1)
}
const local=(c,z)=>{
  const a=nextEvent(c)
  if(a.z===z)return a
  const last=hazard(c,a.n-1)
  if(last.n>=0&&last.z===z&&c.hour<last.end)return last
}
export function record(f,n){return f.plans[n]||{}}
function readings(c,a){
  return [a.peak-8,a.peak-4,a.peak-1].map(h=>{
    const w=weather(c,zones[a.z][0],h)
    // A white gale still tears off roofs, and snow still feeds a flood.
    const unsafe=a.kind==='storm'?w.storm:a.kind==='rain'?w.wet:a.kind==='heat'?w.heat:w.kind===a.kind
    return {h,kind:w.kind,unsafe}
  })
}
export function score(c,a){
  const f=c.f,d=record(f,a.n),samples=readings(c,a)
  const risk=samples.filter(x=>x.unsafe).length*2
  // Old saves store true. A new project only protects a verdict it finishes by.
  const works=f.works[a.z]
  const backed=works===true||works&&works<=a.peak?2:0,prepared=(d.warn||0)+(d.crew||0)+(d.saved||0)+backed
  const harm=Math.max(0,risk-prepared)
  return {risk,prepared,harm,loss:harm>3?2:harm>0?1:0,samples}
}
export function note(c,a,detail=false){
  const d=score(c,a)
  const times=detail?'\nReadings · '+d.samples.map(({h,kind,unsafe})=>(h<c.hour?'taken ':h===c.hour?'now ':'in '+(h-c.hour)+'h ')+kind+(unsafe?' +2':' safe')).join(' / '):''
  return crises[a.z][0]+' · '+zones[a.z][1]+' at '+c.place(zones[a.z][0]).name+'. '+a.kind+' from '+day(a.start)+' · decision '+day(a.peak)+'. Protection '+d.prepared+'/'+d.risk+'. '+(d.loss?d.loss+(d.loss===1?' block':' blocks')+' at risk.':'Covered.')+times
}
export function localBrief(c,z){
  const a=local(c,z),d=crises[z],lost=c.f.damage[z]||0
  const out=[]
  if(lost)out.push('Still displaced · '+lost+' blocks. Field work pays less until the district rebuilds.')
  if(c.f.works[z])out.push('Public works protect 2 points here.')
  if(a)out.push(c.hour>=a.peak?record(c.f,a.n).ending||'The worst is over.':note(c,a,true)+'\n'+d[c.hour<a.start?2:3])
  return out.join('\n')
}
export function settle(c,from,to){
  const f=c.f
  if(!f.signed)return
  // A year's work on Black Shale can span two visits to one district.
  // Resolve every verdict, including preparations made just before leaving.
  for(let n=Math.floor(from/72);n<=Math.floor(to/72);n++){
    const a=hazard(c,n)
    if(a.peak<=from||a.peak>to||a.peak<=f.signed)continue
    const q=score(c,a),d=crises[a.z],x=record(f,n)
    x.ending=d[q.loss?7:6]
    f.damage[a.z]=Math.min(4,(f.damage[a.z]||0)+q.loss)
    const displaced=q.loss+(q.loss===1?' block':' blocks')
    f.recent.unshift(d[0]+' · '+(q.loss?displaced+' displaced':'safe')+'. '+x.ending)
    if(f.recent.length>4)f.recent.length=4
    if(!q.loss){
      f.saves++
      c.mark('watch','Kept a district safe on weather watch')
      if(!f.kept.includes(a.z))f.kept.push(a.z)
      if(f.kept.length===10)c.mark('all','Kept all ten weather districts safe')
      f.pay+=6
    }
    if(c.at.startsWith('weather')||f.field===c.at)c.log(d[0]+'. '+x.ending+(q.loss?' Displaced · '+displaced+'.':' Six coin waiting at the yard.'))
    f.plans[n]=x;delete f.plans[n-2]
  }
}
const skill=(c,name)=>['lore','guile','craft','heart','wild'].includes(name)?c.rank(name):c.trait(name)
export function warn(c,add,a,remote=false){
  const f=c.f,d=record(f,a.n),where=zones[a.z][1]
  if(c.hour>=a.start||d.warn)return
  const value=1+Number(c.rank('heart')+c.trait('speech')>=3||f.keepers[a.z]||!!c.state.bag.wyrmRoad)
  add('warn','Send warning to '+where,{group:'Watch',hours:1,disabled:remote&&!f.stations[a.z]?'Link the district first.':'',hint:'+'+value+' protection before onset. Heart and speech 3, local trust or a Three-handed map improves response.'},()=>{
    d.warn=value;f.plans[a.n]=d
    c.log('The warning goes out in short words. Who is in danger. Where to go. How long they have. '+crises[a.z][1]+' sends back a count of those who heard.')
    c.xp('heart')
  })
}
export function protect(c,add,z){
  const f=c.f,a=local(c,z),d=crises[z]
  if(a&&c.hour<a.peak){
    const x=record(f,a.n)
    warn(c,add,a)
    if(!x.crew){
      for(const [id,n,hh,cost] of [['gang',2,3,{}],['paid',2,1,{coin:4}]]){
        const party=add(id,id==='gang'?'Organise a work party':'Hire the night crew',{group:'Watch',hours:hh,cost,hint:'Two protection. Only one crew per event.'},()=>{
          x.crew=n;f.plans[a.n]=x
          c.log(d[1]+' goes door to door and comes back with six people who own their own tools. You put the strongest in charge of getting tea to the others.')
        })
        if(!party.disabled&&c.hour+party.hours>a.peak)party.disabled='Too late to finish.'
      }
    }
    if(c.hour>=a.start&&!x.saved){
      for(const [i,[title,key,item,text]] of d.slice(4,6).entries()){
        const quick=skill(c,key)>=(['heart','lore','craft','wild','guile'].includes(key)?2:1)
        add('save'+i,title,{group:'Rescue',hours:1,cost:quick?{}:{[item]:1},hint:'Three protection. '+(quick?'Your '+key+' supplies the advantage.':'Training in '+key+' replaces the supply.')+' One rescue per event.'},()=>{
          x.saved=3;f.plans[a.n]=x;f.keepers[z]=true;c.log(text);c.xp(i?'heart':'craft',2)
          c.mark('rescuer','Stood with the weather crews at the height of a disaster')
        })
      }
    }
  }
  if(!f.works[z]||f.damage[z]){
    const mend=f.damage[z]>0,exper=c.rank('craft')+c.trait('haul')>=3
    // Rebuilt fire districts and other trades can shorten the displayed job.
    const work=add('repair',mend?'Rehouse a block':d[8],{group:'Public works',hours:exper?2:4,cost:{wood:exper?1:2,cloth:1},hint:mend?'Repair one displaced block.':'Permanent +2 protection here.'},()=>{
      if(mend)f.damage[z]--
      else f.works[z]=c.hour+work.hours
      f.keepers[z]=true
      c.log(mend?'One by one the streets begin to smell of cooking again. '+d[1]+' gets the first bowl.':d[9])
      c.xp('craft',2)
      if(Object.keys(f.works).length>=5)c.mark('works','Built permanent defences in five weather districts')
    })
    if(!mend&&a&&c.hour<a.peak&&c.hour+work.hours>a.peak)work.hint+=' Too late for this decision.'
  }
  if(f.damage[z]){
    add('house','Spend a day rebuilding',{group:'Public works',hours:8,hint:'Repair one block with local materials.'},()=>{
      f.damage[z]--;c.xp('heart',2);f.keepers[z]=true
      c.log('You start with what is left of the old place. At dusk the first kettle goes on in a kitchen made out of six other kitchens and a cart.')
    })
  }
}
