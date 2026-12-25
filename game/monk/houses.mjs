import {weather} from '../weather/climate.mjs'
import {styles} from './common.mjs'

// Two directions round one physical circuit. Only the eight atlas places
// below are stops. A trip is content local to a road, never a travel lock.
export const stops=['red','frost','high','pass','market','green','woods','fell']
export const stopNames=['Kettle Country','Pale Reach','Windward Steps','High Drovers’ Road','Cloth Market','Brackenford Green','Hartwood','Houndfell']
export const neighbour=(i,d)=>(i+d+8)%8
export const restPlaces={
  mkLong:{name:'The long bench',links:['red','mkFerry'],desc:c=>!c.f.line.begun?'Behind the boat, on the path to the kettle, a bench cut into the rock runs all the way round a sharp bend. Someone has chalked the fares for three different sorts of passenger on the seat.':
    c.f.line.end?'A broad shelf above the bench holds mugs, left at this end by people who mean to come back. The clothes pegs all have names.':'Just round the bend stands a low building with a slip of bright glass where the wall meets the roof. In the room beneath the light a tailor sits cross-legged making a sling big enough for a man.'}
}
export const restItems={
  mkWrap:{name:'Carrier’s shoulder wrap',desc:'Folded sailcloth with three rows of hand stitching to stop the filling from working out.',slot:'body',tags:'garment canvas',traits:{warmth:2,rain:2,vigor:4},value:21},
  mkStick:{name:'Rest-house stick',desc:'The grip is carved to take the weight through the heel of the hand.',slot:'hand',traits:{wild:1,speed:1,might:1},tags:'tool hardwood',value:17},
  mkLetter:{name:'Letter for the night porter',desc:'Good for a bed in the House of Weight’s chain of rest houses. Present it to the night porter at Pear Court too.',slot:'charm',traits:{heart:1,speech:1}},
  mkNet:{name:'Ice net',desc:'A frame of little metal links fitted over the boot. A ferryman’s design.',slot:'feet',traits:{speed:2,warmth:2},tags:'garment metal'},
  mkBench:{name:'One end of a bench',desc:'An armrest worn smooth by a line of working hands. At the long bench, choose a practice to carry out into the world.',slot:'offhand',traits:{focus:2,guard:2}}
}
const rookie=()=>({signed:false,answer:-1,lesson:-1,served:[],care:0,skill:[1,1,1],life:-1,age:-1})
export const restDefaults=()=>({
  line:{begun:false,mode:'',opened:-1,plan:-1,found:[-1,-1,-1,-1,-1,-1,-1,-1],localDay:{},stores:4,day:0,
    staff:Array.from({length:4},rookie),tryout:null,lead:-1,work:null,home:[],map:[],mentor:[],report:[],last:[],end:'',support:'',watch:0,
    chapter:1,finalCrew:[],promise:-1,ink:[],passage:null,passengers:[],meeting:0,visits:[],board:[]}
})
export const chartered=l=>l.found.filter(v=>v!==-1).length
export const recruits=l=>l.staff.map((v,i)=>v.lesson>=0?i:-1).filter(v=>v!==-1)
export const where=c=>stops.indexOf(c.at)
export const wardens=['Lilt','Keel','Fenner','Pigeon','Jey']
export const routes=['Frost route','River road','Ridge road']
export const trail=(a,b,d)=>{
  const xs=[a]
  while(xs.at(-1)!==b)xs.push(neighbour(xs.at(-1),d))
  return xs
}
export const keepers=[
  ['Bunk room','Rest here once per day. Full health and one bread. On a journey, reduce strain by three on arrival.','Carpenters rig up a screen of old boards. On the night of the opening you take it in turns to try the three bunks. The highest is best.'],
  ['Hot table','Cook here for bread and food money once a day. A journey gains two provisions on arrival.','The first pot on the hook smells faintly of the rope factory. The second is better. After midnight a family comes by to ask if there is anything left.'],
  ['Repair shed','Work for tools and coin once a day. Restore two time in a journey on arrival.','The smith sets the sockets into the bench at two heights. A seated worker leans forward to test the reach and nods.']
]
const plots=[
  ['The rope house','Used to be the changing room for the pit. Hands coming off a shift still take the long way round the yard as though they had to wash off the dust before they could go home.','The pit steward comes by with his old key on a bootlace. He asks for a half day every week when he can sit in the warm.'],
  ['High hut','Two of the windows rattle so badly the travellers have been sleeping standing up. One frame is still sound.','The woman from the far side of the waterfall brings her boy to face the roof with chips of ice. Between the two of them it takes half a morning.'],
  ['The broken camp','Twelve refugees over four nights. A single row of pegs still stands in the broken ground.','Below the second turn the herdsmen can see the new door half a day out. The first group comes up in the dark carrying a hot cake in the hood of a coat.'],
  ['The south pens','There is a rack for feeding the young cattle and a pile of straw. The owner has turned down three offers for the stone.','The owner wants his grandchildren to see the height of the flood mark. You leave a little of the old wall, with the date cut into the stones.'],
  ['The cotton room','Here the unsold lengths used to be carried in from the market. A ball of fluff the size of a rabbit rolls into the gutter every time you open the door.','A woman at the nearest stall insists on supplying the awning. Her father lost his leg on the way down from the pass.'],
  ['The side of the well','There is a low alcove behind the public pump. People have been leaving home-made crutches here for whoever needs them next.','You have to move the crutches. For hours they lie in the road. When you go to put them back the whole village is busy cleaning and pairing them.'],
  ['Charcoal burner’s stand','The earth stays black for years after a fire. Under the old mound there’s a pavement of good hard brick.','When you dig below the roots you find a bone button and a single bright blue bead. One of the woodmen asks to have them.'],
  ['The long wall','A stretch of old wall runs through the site. The gap in it moves with the hills.','You build an arch twice the size of the opening. In the morning the hills on the far side of the wall have come up to look through.']
]
export const usable=(c,tags)=>[...new Set(tags.flatMap(k=>c.tagged(k)))].filter(k=>!c.item(k).slot&&k!=='coin'&&k!=='key')
export const schools=[
  {at:0,name:'Sal',age:17,need:0,base:[2,1,0],why:'Sal is holding up a corner of a horse blanket. Underneath it her father is trying to get his feet down over the edge of the cot. “I’m not leaving him here unless they promise to wait.”',
    choices:[
      ['Watch the yard while she gets him up','Thirty minutes from cot to door. All the while you stand in front of the gate to stop the wagons leaving. She is watching to see how you manage it.'],
      ['Make a low seat for the cart','You turn the feed box on its side and wedge it between two sacks. He sits with his boots on the axle. Sal tests it with both feet before she lets go.']
    ],
    cue:[0,1,0,2],gloss:'She keeps looking over her shoulder. When you step in front of her father, she follows your feet.',
    trained:'You go over the gate together. Her father is asleep against the side of the cart and for once she does not stop to look behind her.'},
  {at:5,name:'Nanjo',age:29,need:2,base:[0,1,2],why:'The barber who works the green on fair days has a customer who cannot walk the length of the street without resting. In the winter Nanjo carries his chair all the way to the house.',
    choices:[
      ['Let him lead the lesson with the chair','He turns it over. You can see where the legs have worn short on one side from standing on the slope outside the customer’s window.'],
      ['Make a frame that rests on the well','There is a wet mark down the back of his shirt from carrying the chair. He doesn’t ask for help until he has tried each of the joints.']
    ],
    cue:[2,2,1,0,2],gloss:'When you tell him to get a shorter chair, he holds up one hand for silence. His client sits an inch higher than you.',
    trained:'He catches you by the elbow as you turn. “The chair comes after the person,” he says. “Even if it’s you who have to ask.”'},
  {at:3,name:'Orra Venn',age:38,need:1,base:[0,2,1],why:'Her husband lies on a stretcher with two men on the lower handles. They are refusing to go any further. Orra asks if you’re going down. She has been taking their weight since the last turn.',
    choices:[
      ['Pay the carriers for the return walk','They put the poles in their places and wait for her to lead. Neither will meet your eye until the foot of the hill.'],
      ['Braid handles for a third pair of hands','The load pulls the braid tight in an instant. Suddenly she can move her shoulders. She rolls them once all the way round.']
    ],
    cue:[1,0,2,1,1],gloss:'She has spent the past year walking shorter and shorter steps. She knows the distance between one foothold and the next before you do.',
    trained:'The men at the back fall in behind her, matching their feet to hers. In the little dip before the gate the man on the stretcher opens one eye.'},
  {at:1,name:'Ivo',age:23,need:1,base:[1,2,0],why:'A runner on the ice with the beginnings of a fine red beard. He has a letter in the breast of his coat that he has failed to deliver three times. The last person beyond the fall has moved into a tent on this side of it.',
    choices:[
      ['Find the family and take him along','He knows his cousin is dead. What he doesn’t know is whether it’s all right to sit at that table again. His aunt moves her chair to make room.'],
      ['Carry the empty post bag back together','A little less than a pound of leather, scarcely a weight at all. A long way to walk without saying anything.']
    ],
    cue:[2,1,0,1,2,0],gloss:'His long legs always have a step left over when everyone else has stopped.',
    trained:'You take the old tracks home. At the door of the tent he turns round and thanks you for asking him to come.'}
]
const portraits=[
  ['Lilt no longer rides. She keeps the saddles in good order in case a neighbour wants to borrow one. There is a pale streak up one side of her hair where a stirrup caught her on the temple.','She sets out the map with a weight on either side. “I want a place where it’s all right to sit down.”'],
  ['Keel’s son takes you in a handcart to see his mother. The wrists which used to lift him out of the hood of her coat are the size of apples now.','She reads you a list of people who stopped coming to market when it got too far to walk. Her own name is halfway down the page.'],
  ['Fenner can no longer keep a tune. He still marks time with his left foot as he goes down the stairs.','On a sheet of old music paper he has marked the places where he had to stop for breath. They join up in a great circle.'],
  ['Pigeon has come up for air. She is wearing a dress with little weights sewn into the hem. Her wife leans on the rail, looking out at the sky from under the brim of a broad old hat.','“Take us round,” they say. “We’ve got a season yet.”'],
  ['Jey is a grown woman now. She has a row of coloured stones down one side of her skirt. Her youngest is sorting them by size.','“I know quite a few people who’ve walked away from something,” she says. “It’s a long way back.”']
]
export function found(c,add){
  const f=c.f,l=f.line
  if(l.begun||f.scholar<0)return
  add('circle','Read the letter from '+wardens[f.scholar],{hours:4,group:'The long bench',hint:'Step into the road as it will be in fifteen years. Earlier classes remain open on the near side.'},()=>{
    l.begun=true;l.stores+=Number(f.rule==='pot')*2+Number(f.roads[0]==='turn')
    c.log('The long bench goes round the bend in the road and out of sight. You sit for the length of an afternoon. The sun warms your knees. When you reach the far end fifteen years have passed at the dry ferry.\n\n'+portraits[f.scholar].join('\n\n')+'\n\nYou agree to train a crew and open a chain of rest houses. The route starts in Kettle Country. Look for Sal at the first stop.')
    c.mark('bench','Agreed to keep the road open')
  })
}
function close(l){l.opened=-1;l.plan=-1;l.mode=''}
function teachStart(c,i,j){
  const l=c.f.line,p=l.staff[i],a=schools[i]
  p.signed=true;p.answer=j;p.skill=a.base.slice()
  if(j===0)p.care++
  else p.skill[a.need]++
  c.log(a.choices[j][1]+'\n\n'+a.gloss)
}
function flowHint(g,a,k){
  const next=(g.hand+k)%3
  return [next,next===a.cue[g.at]]
}
// The pupil remembers one hand position from the preceding move. The
// teacher supplies the other. One can release the grip to reset the sum.
function exercise(c,add,l,i){
  const g=l.tryout,a=schools[i],p=l.staff[i]
  styles.forEach((s,k)=>{
    const [next,matched]=flowHint(g,a,k)
    add('show'+k,'Offer '+s+' ('+k+')',{hours:0,group:'Two-handed form',hint:'The pupil answers '+styles[next]+'. '+(matched?'A match.':'They have to catch themselves.')},()=>{
      g.path.push([g.at,g.hand,g.stumble])
      g.hand=next
      if(!matched){
        g.stumble++
        c.log(a.name+' shifts the weight to the wrong hand. “Slower, please.”')
        if(g.stumble===3){l.tryout=null;c.log('Take a little time out. You can start the form again.')}
        return
      }
      g.at++;c.log(['Both hands against the earth.','The weight passes from hand to hand.','You open the fingers and there is room for air.'][next])
      if(g.at!==a.cue.length)return
      // The student's own lesson will be chosen after the form.
      p.care+=Number(!g.stumble);p.lesson=-2;l.tryout=null;c.log(a.trained)
    })
  })
  if(g.path.length)add('repeat','Take the last gesture back',{hours:0,group:'Two-handed form'},()=>{
    const [at,hand,stumble]=g.path.pop();Object.assign(g,{at,hand,stumble});c.log('You take the place of the passenger. The last exchange is done in reverse.')
  })
}
function recruit(c,add,l,i){
  const p=l.staff[i],a=schools[i]
  if(l.tryout?.id===i){exercise(c,add,l,i);return}
  if(p.lesson===-2){
    styles.forEach((s,k)=>add('roadstyle'+k,'Teach '+s+' on the road',{hours:2,group:'Field lesson',hint:['Root reduces strain from bearing.','Rain adds time on the move.','Hollow builds trust through listening.'][k]+' Gain two levels.'},()=>{
      p.lesson=k;p.skill[k]+=2;l.lead=i;c.xp(['blade','wild','heart'][k],2)
      c.log(a.name+' sits at the end of the bench with the old teacher’s cord round one wrist. “I’ll take the first stretch.”')
      c.mark('runner'+i,'Trained '+a.name+' on the road');close(l)
    }))
    return
  }
  if(p.signed){
    add('hands','Practise the two-handed form',{hours:1,group:a.name,disabled:l.tryout?'Finish the other pupil’s lesson first.':''},()=>{
      l.tryout={id:i,hand:0,at:0,path:[],stumble:0}
      c.log('At the head of the chair the pupil holds one handle. You join hands over the other. They will follow the sum of your last two moves, counted from zero.')
    })
    return
  }
  a.choices.forEach(([label],j)=>{
    const fee=j===0&&i===2&&!c.done('school:teacher')?2:0
    add('meet'+j,label,{hours:j?Math.max(1,4-Math.floor((c.rank('craft')+c.trait('focus'))/2)):Math.max(1,4-Math.floor((c.rank('heart')+c.trait('speech'))/2)),group:a.name,cost:fee?{coin:fee}:{},hint:j?'Improve their strongest technique.':'Earn one care. Heart saves time.'},()=>teachStart(c,i,j))
  })
}
function build(c,add,l,i){
  const [plot]=plots[i]
  if(l.plan===-1){
    keepers.forEach(([label,hint],j)=>add('roof'+j,label,{hours:0,group:plot,hint},()=>{
      l.plan=j;c.log('You mark out the site with the heel of your boot. '+plots[i][1])
    }))
    return
  }
  const j=l.plan,w=weather(c),held=usable(c,[['cloth','canvas','wool','wood'],['metal','stone','clay','wood'],['metal','ore','stone','wood']][j])
  const discount=Number(c.f.rule==='bridge'||c.done('fire:smith')||c.done('school:court'))
  const base=3-discount
  function place(key,labour=false){
    const due=labour?0:Math.max(0,base-(key?2:0))
    const hours=labour?Math.max(6,12-c.rank('heart')-c.trait('speech')):Math.max(1,6-c.rank('craft')-c.trait('dig'))+Number(w.wet&&c.trait('rain')<1)
    add(labour?'labour':'frame'+key,labour?'Call a voluntary work day':key?'Fit '+c.item(key).name:'Use stores from the ferry',{group:keepers[j][0],hours,cost:key?{[key]:1}:{},disabled:due>l.stores?'Not enough stores.':'',hint:due+' stores. '+(labour?'Heart and speech save time.':'Craft and digging save time.')},()=>{
      l.stores-=due;l.found[i]=j;c.xp(labour?'heart':'craft',2);close(l)
      c.log(plots[i][2]+'\n\n'+keepers[j][2])
      if(chartered(l)===3){
        c.mark('houses','Opened three rest houses');c.give('mkLetter')
        c.log('Three signatures at the end of a letter. “Good for a bed. At any hour.”')
      }
      if(chartered(l)===8){
        c.mark('ring','Put a roof on every stage of the road');c.give('mkNet')
        c.log('In the first hour of the morning every house on the road hangs out a lamp. One of the carriers gives you a pair of ice nets to mark the day.')
      }
    })
  }
  place('');place('',true);held.slice(0,5).forEach(k=>place(k))
  add('consider','Consider another use',{group:plot,hours:0},()=>{l.plan=-1;c.log('You go round to look from the other side.')})
}
function home(c,add,l,i){
  const type=l.found[i]
  if(l.localDay[i]!==c.day){
    const label=['Take a bunk','Cook the noon meal','Work with the fitter'][type]
    add('bed',label,{hours:[5,3,3][type],group:keepers[type][0],hint:[keepers[type][1],'Three bread and two coin.','Two iron and two coin.'][type]+' Once a day.'},()=>{
      l.localDay[i]=c.day
      if(!type){c.heal(c.maxHp);c.give('bread')}
      else {c.give(type===1?'bread':'iron',type===1?3:2);c.give('coin',2)}
      c.log(['There is a hole in the shutter the exact size of a far off tree. You watch the leaves until you fall asleep.','You sit in the doorway and cut the crust off for a man with very few teeth.','The fitter shows you the best angle for bending a bar that has been cold all night.'][type])
    })
  }
  const next=[-1,1].map(d=>neighbour(i,d)).filter(j=>l.found[j]!==-1)
  if(!l.work&&c.has('mkLetter'))for(const j of next)add('relay'+j,'Take the relay to '+stopNames[j],{hours:0,group:'Porter’s letter',hint:l.end===1?'A free family seat.':'One store for a lift on a passing wagon.',disabled:l.stores||l.end===1?'':'Need a store.'},()=>{
    if(l.end!==1)l.stores--;c.move(stops[j]);close(l);c.log('The relay cart takes you with the laundry. You smell of wood ash for the rest of the day.')
  })
}
export function localScene(c){
  const l=c.f.line,i=where(c)
  if(l.opened!==i||i<0)return
  if(l.mode==='recruit'){
    const j=schools.findIndex(a=>a.at===i),a=schools[j],p=l.staff[j],g=l.tryout
    if(g?.id===j)return a.name+' • Match '+(g.at+1)+'/'+a.cue.length+' • Stumbles '+g.stumble+'/3\nTheir hand '+styles[g.hand]+' ('+g.hand+'). Add your offer, wrap at 3. Match the next gesture. A wrong answer changes the hand but leaves the target in place.\nRemaining • '+a.cue.slice(g.at).map(k=>styles[k]).join(' → ')
    return p.lesson===-2?'Choose a discipline to teach '+a.name+'. They will take the lead on the next journey.':p.signed?a.gloss:a.name+', '+a.age+'. '+a.why
  }
  return plots[i][0]+' • '+l.stores+' stores\n'+plots[i][1]+'\n\n'+(l.found[i]!==-1?keepers[l.found[i]][1]:l.plan===-1?'Decide what to build here. Each site takes one house. Use materials, stores or a community work day.':keepers[l.plan][1])
}
export function local(c,add){
  const i=where(c),l=c.f.line
  if(i<0||!l.begun)return
  const j=schools.findIndex(a=>a.at===i)
  if(l.opened!==i){
    const k=l.found[i]
    add('station',k===-1?'Open a rest house':keepers[k][0]+' • '+plots[i][0],{group:'The long bench',hours:0,hint:k===-1?'Raise a permanent shelter on the road.':keepers[k][1]},()=>{
      close(l);l.opened=i;c.log(plots[i][1])
    })
    if(j>=0&&l.staff[j].lesson<0&&!l.work&&l.chapter===1)add('teacher','Meet '+schools[j].name+' on the road',{group:'The long bench',hours:0,hint:'Train a new carrier.'},()=>{
      close(l);l.opened=i;l.mode='recruit';c.log(schools[j].why)
    })
    return
  }
  add('leavehouse','Step back onto the road',{group:'The long bench',hours:0},()=>{close(l);c.log('You step out to check the weather.')})
  if(l.mode==='recruit')recruit(c,add,l,j)
  else if(l.found[i]===-1)build(c,add,l,i)
  else home(c,add,l,i)
}
