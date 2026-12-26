// Four shafts x five landings. The works run on their own closed cistern.
// A stroke is an edge, a wait, or a lift. No off-site air drain or timed penalty.
import {held,has,nav} from './basin.mjs'
import {lives,memory} from './lives.mjs'

const chambers=[
  ['Windlass','There is a bell rope running straight down out of sight. When you pull it the answering tug comes from above.'],
  ['Coat hooks','Twelve coats bulge with little silver fish. The pockets have been turned out.'],
  ['Pay window','The queue still bends around the room. It consists of empty boots on a wire.'],
  ['Linen room','The linen has wound itself over the surface of the air under the ceiling. You can see the whole water level rise and fall in the shape of a bed.'],
  ['Salt shelf','A cup of fresh water sits in a cup of salt. Your breath disturbs the interface. A tiny weather front crosses the cup.'],
  ['Black kitchen','A stove as big as the one upstairs. On it stands a kettle full of tiny, still ticking clocks.'],
  ['Bunks','Someone has painted a hairline behind the pillow on every bunk. A little soot remains in the groove where you would rest your head.'],
  ['Small chapel','An enormous diving helmet turns its empty face towards the aisle. The helmet has been christened Peter.'],
  ['Test bath','An eel has got into one of the glass lungs. For a moment it has the unpleasant appearance of a pulse.'],
  ['Measuring room','Cloth tapes caught on the nails form a long green grass. You part it with your hands.'],
  ['High office','The manager has built a little bridge between her desk and the door so the clerks must pass beneath her feet.'],
  ['Toll stairs','A fan of paper boats against the bars. No two of them are folded alike.'],
  ['First landing','The name has been chipped into the stone in two hands. One says FIRST and the other says LAST.'],
  ['Clerk’s nest','The pages of the old books have come away from the bindings and arranged themselves like the gills of a mushroom.'],
  ['Firing range','They tested rivets here with a crossbow. In the old wood behind the target there are still a number of holes the exact size of a penny.'],
  ['Boiler','A pair of china dogs looks out of the cold furnace. Their gold collars have survived the fire.'],
  ['School under the hill','A well shaft comes down through the ceiling. Somebody up there is humming the seven times table. You remember the tune.'],
  ['Nursery','A cradle suspended from two chains. A second pair of chains exactly a cradle’s width away.'],
  ['Paddle house','A single paddle turns the whole column of trapped water, over and over. You can feel it moving through your teeth.'],
  ['The spare year','Behind a sheet of glass a woman in a brown apron is counting people past her door. She sees you and holds up a finger. Wait.']
]
const tides=['falling','slack low','rising','slack high']
const between=(a,b)=>Math.min(a,b)*20+Math.max(a,b)
const bars=[[2,6],[6,7],[8,9],[10,14],[13,14],[9,13],[17,18]].map(([a,b])=>between(a,b))
const traps=[6,14,18] // hatches open once reached, enabling return lifts.
const tanks=[3,12,15]
const row=n=>Math.floor(n/4),col=n=>n%4,title=n=>chambers[n][0]
const roomNo=n=>'ABCD'[col(n)]+row(n)
const dives=[5,7,16,14,19]
const finds=['pudding stone','little red coat','stoker’s tin','border bell','wooden spoon']
const moves=n=>[n-4,n+4,n-1,n+1].filter(k=>k>=0&&k<20&&Math.abs(col(n)-col(k))<=1&&!bars.includes(between(n,k)))
const choose=(add,id,label,hint,go,disabled='',hours=0,group='Inside the works')=>add('deep'+id,label,{group,hint,disabled,hours},go)
const capacity=c=>10+Number(has(c.f,'sound'))*3+Number(!!c.f.bell)*2+Number(held(c.f,2))+Number(c.trait('focus')>=2)+Number(c.done('village:mileWater'))*2
const spot=(n,f)=>{
  const a=dives.indexOf(n)
  return a>=0&&a<f.book.length&&!f.book[a].raised?a:-1
}
const notes=(n,f)=>[
  tanks.includes(n)?'air valve':'',
  traps.includes(n)?'service hatch':'',
  spot(n,f)>=0?finds[spot(n,f)]:'',
  n===0?'exit':''
].filter(Boolean).join(', ')
export function depthIntro(c){
  const f=c.f
  return 'Behind the dam is a sealed test lake. It holds one year for every life lived above. The keeper at the bottom is waiting to return them.\n\n'+
    'Your air holds '+capacity(c)+' breaths. Return one keepsake at a time to A0. Travel with the flow costs no air, against it costs three, across or at slack costs one. Carrying a keepsake adds one going up. You can always pull out without it.\n\n'+
    f.book.map((r,i)=>roomNo(dives[i])+' · '+r.head+' · '+finds[i]+' · '+(r.raised?r.chose?'settled':'ready to open':'below')).join('\n')
}
export function depthScene(c){
  const f=c.f,d=f.dive
  if(!d)return depthIntro(c)
  const n=d.n
  return roomNo(n)+' · '+title(n)+' · '+d.air+'/'+d.max+' air · '+tides[d.beat]+' → '+tides[(d.beat+1)%4]+(d.load>=0?' · carrying '+finds[d.load]:'')+'.\n\n'+chambers[n][1]+
    (d.chart?'\n\n'+chambers.map((r,i)=>roomNo(i)+' '+r[0]+' → '+moves(i).map(roomNo).join(', ')+(notes(i,f)?' · '+notes(i,f):'')).join('\n'):
    '\n\n'+(d.load>=0?'Return to A0.':f.book.map((r,i)=>r.raised?'':roomNo(dives[i])+' '+finds[i]).filter(Boolean).join(' · ')||'Nothing left at this depth.')+' Air at D0, A3 and D3. Service hatches C1, C3 and C4.')
}
function ripple(d,cost){
  d.air-=cost
  d.beat=(d.beat+1)%4
  d.chart=false
}
function back(c,extract){
  const f=c.f,d=f.dive
  f.dive=null
  if(extract&&d.load>=0){
    const r=f.book[d.load]
    r.raised=true
    c.xp('wild',2)
    c.log('You pass the '+finds[d.load]+' up through the hatch. '+r.head+' has put a whole year inside it. Open it here at the windlass.')
    if(d.load===4)c.mark('bottom','Came home from the spare year')
  }else c.log('The house draws you up on the bell rope.'+(d.load>=0?' You let the '+finds[d.load]+' sink back to its resting place.':''))
}
export function depthActions(c,add){
  const f=c.f,d=f.dive
  if(!d){
    choose(add,'Enter','Dive under the dam','No project required. Each dive takes one outside hour.',()=>{
      const max=capacity(c)
      f.dive={n:0,air:max,max,beat:0,load:-1,used:[],chart:false}
      c.log('The kitchen rises above you like the underside of a ship.')
    },'',1)
    f.book.forEach((r,i)=>{if(r.raised&&!r.chose)nav(c,add,'open'+i,'Open '+r.head+'’s '+finds[i],'o'+i)})
    return
  }
  const {n,beat}=d
  if(d.chart){choose(add,'Map','Close the chart','',()=>{d.chart=false;c.log('The lines of black thread across your wrist fold out of sight.')});return}
  for(const k of moves(n)){
    const dy=row(k)-row(n)
    const tide=beat===0?1:beat===2?-1:0
    const cost=(!dy||!tide?1:tide===dy?0:3)+Number(dy<0&&d.load>=0&&!f.buoy)
    choose(add,'Go'+k,roomNo(k)+' '+title(k)+' · '+cost+' air',notes(k,f),()=>{
      d.n=k;ripple(d,cost)
      c.log('You enter '+title(k)+'. '+tides[d.beat]+' water.')
    },cost>d.air?'Too little air':'')
  }
  choose(add,'Stay','Let one stroke pass','Costs 1 air. Next water '+tides[(beat+1)%4]+'.',()=>{
    ripple(d,1);c.log('You hook an elbow around a rail and hang on.')
  },d.air?'':'No air')
  if(tanks.includes(n)&&!d.used.includes(n))choose(add,'Breathe','Take air at the valve','Full tank once per valve per dive. No stroke.',()=>{
    d.used.push(n);d.air=d.max;c.log('The taste of a kitchen far above you. They are frying onions.')
  })
  if(traps.includes(n)){
    if(!f.hatches.includes(n))choose(add,'Unbolt','Unbolt the service hatch','Permanent express route between this room and A0. Costs 2 air to enter, 4 to return.',()=>{
      f.hatches.push(n);c.log('The whole lid comes away. A column of silver bubbles goes up the pipe.')
    })
    else choose(add,'Ride','Ride the service lift · 4 air','Ascend to A0 with any cargo.',()=>{
      ripple(d,4);d.n=0;c.log('The lift tips you into the basket at A0.')
    },d.air<4?'Need 4 air':'')
  }
  if(!n)for(const h of f.hatches)choose(add,'Drop'+h,'Drop to '+roomNo(h)+' · 2 air',title(h),()=>{
    d.n=h;ripple(d,2);c.log('You descend in a cloud of fine rust.')
  },d.air<2?'Need 2 air':'')
  const i=spot(n,f)
  if(d.load<0&&i>=0)choose(add,'Take','Raise the '+finds[i],'One air. Return it to A0. Ascending takes an extra breath per level unless buoyed.',()=>{
    d.load=i;ripple(d,1);c.log('The weight of one year settles between your shoulder blades.')
  },d.air?'':'Need 1 air')
  choose(add,'Chart','Read the works chart','Show all galleries and ventilators.',()=>{d.chart=true;c.log('You hold a wrist to the light.')},'',0,'Bell rope')
  choose(add,'Out',!n?'Step out at A0':'Pull the escape cord',n&&d.load>=0?'Lose this load. Return to the windlass.':'Return to the windlass.',()=>back(c,!n),'',0,'Bell rope')
}
const incidents=[
  ['The king has sent a pudding and you are standing in line with your parent. You are much too small to see over the table. “Tell them what was in it,” you whisper.',
   'It was full of grit. We were meant to leave before we had even tasted it.',
   'It was full of apple pips. They meant for us to put down roots.'],
  ['A little red coat with a name tacked over the old name on the pocket. On a rail in the post office a child is turning slowly, looking at a reflection in the window.',
   'You knew about the letters. You paid the foreman to write them.',
   'You didn’t know either. You kept the coat because it fitted both of us.'],
  ['There is a clock inside the tin with a single hand. In a room behind a plate of glass your parent is walking a slow, endless circle, turning the hand.',
   'You took our shift at the wheel. We should have known.',
   'You liked it down here. Nobody asked you a single question.'],
  ['On one side of the line a wedding, on the other a funeral. The bell is in the middle where it can do both jobs.',
   'You missed our wedding. We counted every empty seat.',
   'You stayed with the dying. I was always glad of that.'],
  ['In the dimness a woman in a brown apron raps on the glass with a spoon. It is your mother’s mother, at an age you cannot possibly remember. She mouths a question. Have I got you all?',
   'Only the ones you counted. There was always another child.',
   'Every one. You can put down the pencil.']
]
export function openText(f,i){
  const r=f.book[i]
  return r.head+'’s year. '+incidents[i][0]+'\n\nYou remember — '+memory(i*4+1,f.story[i*4+1])+'\n\nA year can be lived a second time, once. Spend it at home or release it to the country outside.'
}
const inside=['Carry keepsakes without the ascent penalty.','One extra berth up to five. Then gain 4 timber instead.','Leave every apprenticeship open. A free change of trade each turn.','Future shared titles need no timber.','Gain a silver year dial.']
const outside=['Add a sight inlay to the travelling key.','Add a speech inlay to the key.','Add a craft inlay to the key.','Add a heart inlay to the key.','Return a year to the Yearwood and gain a white apple.']
export function openActions(c,add,i){
  const f=c.f,r=f.book[i]
  nav(c,add,'depths','Back to the windlass','depths')
  for(let k=0;k<2;k++)choose(add,'Choice'+k,incidents[i][k+1],(k?'Release the year. '+outside[i]:'Keep it. '+inside[i])+' Final.',()=>{
    r.chose=k?'away':'here'
    if(i===4)c.give(k?'legacyApple':'legacyDial')
    else if(k){
      const t=['sight','speech','craft','heart'][i]
      f.inlay[t]=Math.min(4,(f.inlay[t]||0)+1)
    }else if(!i)f.buoy=true
    else if(i===1){if(f.space<5)f.space++;else f.wood+=4}
    else if(i===2){f.post=true;f.mail=true}
    else f.free=true
    c.log('You hear the click as the hand of the clock moves forward. For the first time in your life you can picture '+r.head+' at your age. '+(k?outside[i]:inside[i]))
    f.page='depths'
    if(f.book.filter(b=>b.chose).length===5){
      c.mark('five','Recovered five lifetimes from the test lake')
      c.log('The last name has been crossed off. The woman in the apron goes off duty. It takes three men and a rope to get the big book up the stairs.')
    }
  })
}
