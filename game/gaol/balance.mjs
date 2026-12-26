// The three chains. Legal reform, the great descent and the hearing for
// the years are independent. A player may do all three in one lifetime.
import {at,offer,panel,proof,people,within,exit,quiet} from './rules.mjs'

const gears=['Dog','Bell','Spade']
const setting=f=>f.dials.join('')
const rings=f=>gears.map((k,i)=>k+' '+f.dials[i]).join(' / ')
const track=['laundry stair','quarry lift','red bridge']
const cohorts=[
  ['Mill',3,'Six men on the treadle can run the quarry lift at double speed.'],
  ['Cradles',1,'They go in baskets. Only the laundry stair can take them.'],
  ['Long room',2,'Thirty-one old women, all leaning in the same direction. No stairs.'],
  ['Greys',2,'Warders and families. Their coats will draw the next patrol.'],
  ['Quay gang',3,'They can file past a single painted mark. Take any route as a group of two.'],
  ['Choir',2,'The choir can sing a marching pace and quiet a panic.']
]
const crossing=w=>[w.people[w.focus],...(w.partner!=null?[w.partner]:[])]
const names=party=>party.map(i=>cohorts[i][0]).join(' and ')
const load=party=>party.reduce((sum,i)=>sum+size(i),0)
const guards=w=>w.lure>=0?w.lure:w.beat
const gate=(w,i)=>w.gates[i]
const size=i=>i===4?2:cohorts[i][1]
const space=(f,i)=>{
  const w=f.wave,j=w.people[w.focus]
  return [2,2,3][i]+Number(f.camp.includes(i))+Number(i===1&&(j===0||!!w.fast))
}
const restriction=(i,r)=>i===1&&r!==0?'Cradles need the laundry stair':i===2&&r===0?'The long room needs a level road':''
const blocked=(f,party,i)=>party.map(j=>restriction(j,i)).find(Boolean)||(gate(f.wave,i)?'Path cooling':space(f,i)<load(party)?'Need '+load(party)+' places':'')
function tell(f){
  const w=f.wave,party=crossing(w)
  return 'Patrol at the '+track[guards(w)]+'. Next regular post, '+track[(w.beat+1)%3]+'. A used path closes for one turn. Each hold costs a turn. Move all six wards before turn ten ends.\n\nTurn '+w.round+' of 10 · alarm '+w.alarm+'/4 · '+w.tricks+' false bells. '+w.people.length+' wards remain.\n\n'+names(party)+' · '+load(party)+' places needed. '+party.map(j=>cohorts[j][2]).join(' ')+'\n'+track.map((name,i)=>name+': '+(gate(w,i)?'cooling':space(f,i)+' places'+(guards(w)===i?' (+2 alarm)':''))).join(' · ')
}
export function balanceScene(c){
  const f=c.f
  if(f.wave)return tell(f)
  if(f.menu==='dial')return 'Each wheel is marked 0 to 5. A pull advances one wheel and backs the next by one. The last wraps to the first. Four pulls heat the bearing. Let it cool or grease it.\n\n'+rings(f)+' · heat '+f.friction+'/4\n\n2 / 3 / 1 opens the little door below the bridge. 4 / 2 / 0 sets the lead years walking. 1 / 1 / 4 lands the prison in the potters’ field.'
}
function success(c){
  const f=c.f
  const remaining=people.filter(k=>within(f,k))
  f.crew=remaining;f.wave=null;f.bellFree=true
  c.log('The choir on the road take up the names of the six wards in turn. Every one of them answers. The big iron hounds are waist deep now in soft red clay.')
  c.log('Keeper Voss has one boot on and one off. His daughter comes down with the other boot full of eggs, and he puts his hand very clumsily on her head. “I’ve locked the door,” she tells him.')
  c.mark('descent','Landed the Hundredweight with every ward alive')
  c.give('gaolLink');c.xp('heart',3)
  f.hot=false
  for(const k of people)f.claims[k]=false
  exit(c,'snow','The potters have marked a place for every family in chalk. You are one heavy link of chain richer. Nobody will weigh a prisoner here again. By morning a general pardon is on the table.')
}
function launch(c){
  const f=c.f
  f.wave={people:[0,1,2,3,4,5],focus:0,fast:false,partner:null,gates:[false,false,false],beat:c.day%3,lure:-1,alarm:0,
    tricks:1+Number(quiet(c))+Number(f.camp.length===3)+Number(c.has('gaolBird')),round:1}
  f.menu=''
  c.log('The gauge settles. Three narrow crossings down into the field. Red light running down the hill above, a party of mounted men coming in a great circle. You get ten turns before the chains pull taut.')
  c.log('Point out a ward. Choose its crossing. Each crossing cools for one turn, each patrol advances one stop per turn. Four alarm scatters everyone back to their beds. You can try again.')
}
function wave(c,add){
  const f=c.f,w=f.wave
  const act=offer(c,add,'The descent')
  const stop=()=>{
    f.wave=null;f.menu='';f.dials=[0,0,0]
    c.log('You let go the lever. The valley drops away. By the time the officer gets his boots on the last family is back in bed. You can reset the wheels and try again.')
  }
  const advance=(path=-1)=>{
    if(w.alarm>=4)return stop()
    if(!w.people.length)return success(c)
    if(w.round>=10)return stop()
    w.round++
    w.beat=(w.beat+1)%3
    w.gates=track.map((_,i)=>i===path)
    w.lure=-1
  }
  const party=crossing(w),team=names(party)
  if(w.partner!=null)act('split','Separate the wards',{hours:0,hint:'Keep '+cohorts[party[0]][0]+' at the mark.'},()=>{
    w.partner=null;c.log('The two lines draw apart. A narrow strip of grass is left standing between them.')
  })
  else for(const [idx,i] of w.people.entries()){
    if(idx===w.focus)continue
    act('ward'+i,'Signal the '+cohorts[i][0]+' · '+size(i),{hours:0,group:'Waiting wards',hint:cohorts[i][2]},()=>{
      w.focus=idx;c.log(cohorts[i][0]+' at the mark. '+cohorts[i][2])
    })
    const pair=[party[0],i],ways=track.filter((_,r)=>!blocked(f,pair,r))
    if(ways.length)act('beside'+i,'Bring '+cohorts[i][0]+' alongside '+team,{hours:0,group:'Share one crossing',hint:load(pair)+' places on '+ways.join(' or ')+'. Both wards in one turn. '+cohorts[i][2]},()=>{
      w.partner=i;c.log('They knot two ward flags on one pole. '+names(pair)+' will cross together.')
    })
  }
  for(const [i,name] of track.entries()){
    const alert=guards(w)===i?2:0
    const change=Math.max(-w.alarm,alert-Number(party.includes(5)))
    act('road'+i,'Send '+team+' by the '+name,{hours:0,
      disabled:blocked(f,party,i),
      hint:(change>0?'+'+change:change)+' alarm'+(w.alarm+change>=4?' · dispersal!':'')},()=>{
      w.alarm=Math.max(0,w.alarm+change)
      for(const j of party)c.log([
        'The men from the mill leap up and drag the rope through their hands. The quarry lift bangs down the shaft like a piston.',
        'Small dark bundles. No one moves until the last blanket has been tucked in.',
        'Each old lady keeps one hand on the next one’s hip. The last gives you a stately nod as she passes.',
        'Grey in the first light. Every guard on the hillside rides hard towards the flash of metal on a cap.',
        'Hands on shoulders. The gang pours round the bend and is gone in an instant.',
        'The first note is a long breath out. You feel a hundred shoulders drop.'
      ][j])
      if(alert)c.log('Hooves on the hard ground. You hear the click of a crossbow being set.')
      if(party.includes(0))w.fast=true
      w.people=w.people.filter(j=>!party.includes(j));w.focus=0;w.partner=null
      advance(i)
      if(party.includes(3)&&f.wave)w.lure=i
    })
  }
  act('lure','Sound a false bell',{hours:0,disabled:w.tricks?'':'None left',hint:'Move the patrol to the next path for this turn. No time lost.'},()=>{
    w.tricks--;w.lure=(guards(w)+1)%3
    c.log('The horses turn in unison. They follow the sound towards the '+track[w.lure]+'.')
  })
  act('hold','Hold until the riders pass',{hours:0,hint:'Use a turn. −1 alarm. Reopen all paths.'},()=>{
    w.alarm=Math.max(0,w.alarm-1)
    c.log('Gravel rattles against the rail. A coat flaps loose. You give the all clear.')
    advance()
  })
  act('abort','Recall all the wards',{hours:0,hint:'Reset the wheels. The landing crews stay.'},stop)
}
export function dial(c,add){
  const f=c.f
  if(f.wave)return wave(c,add)
  const act=offer(c,add,'Weigh house'),full=f.friction===4
  for(const [i,k] of gears.entries()){
    const pair=(i+1)%3
    act('pull'+i,'Advance '+k+', back '+gears[pair],{hours:0,disabled:full?'Bearing too hot':''},()=>{
      f.dials[i]=(f.dials[i]+1)%6;f.dials[pair]=(f.dials[pair]+5)%6
      f.friction++;c.log(rings(f)+'.')
    })
  }
  if(f.friction){
    act('cool','Let the bearing cool',{hint:'Clear heat, keep the setting'},()=>{
      f.friction=0;c.log('Vapour shrieks through the split in the housing. The big wheel turns freely again.')
    })
    act('grease','Grease the spindle',{hours:0,need:{tallow:1}},()=>{
      f.friction=0;c.log('Hot fat runs smoking through the collar.')
    })
  }
  if(setting(f)!=='000')act('zero','Release the ratchets',{hours:0,hint:'All three wheels to zero'},()=>{
    f.dials=[0,0,0];c.log('The iron dogs slip. With a thump the machine returns to rest.')
  })
  if(setting(f)==='231')act('turn','Leave by the little door',{hint:'Take your whole crew to Broken Cups. Leave a way back.'},()=>{
    f.open.door=true;exit(c,'turn','A door opens under the balance, in the side of a cliff. The woman at the long table moves her chair to let you through.')
  })
  if(setting(f)==='420'&&!f.years)act('wake','Start the clock in the lead room',{hours:1,hint:'Wake the served years. Meet them at Broken Cups in six hours.'},()=>{
    f.years=c.hour+6;proof(c,'the years served twice');c.mark('lead','Put a second life into circulation')
    c.log('The first figure opens its mouth and finishes a song begun forty summers ago. The second wipes off a kiss and the third starts weeping for the sheer relief of at last being able to do it. They climb down through the ironwork like spiders.')
  })
  if(setting(f)==='114'&&!f.bellFree)act('land','Lower six wards into the valley',{hours:0,hint:'Begin a ten-turn evacuation. Failure resets the wheels.',
    disabled:!f.camp.length?'Recruit a landing party at Broken Cups first':''},()=>launch(c))
}
export function belly(c,add){
  if(at(c)!=='Belly')return
  const f=c.f,act=offer(c,add,'The lead room')
  if(!f.seen.lead)act('lead','Read the face of the nearest figure',{hours:0},()=>{
    f.seen.lead=true;proof(c,'the lead receipts')
    c.log('A man with a high shoulder and the stump of a cigarette. At his feet a row of little lead Bennets, one for each year that Bennet has served. All living out the morning on which he was sentenced, again and again.')
    c.log('On the wall, worked into the brickwork, the old settings. For deliveries, 231. To call the years home, 420. To lower the house to earth, 114. For this last you will want men on the ground at Broken Cups.')
  })
  else panel(c,add,'dial','Set the three wheels','The lead room','Open a hidden door, wake the lead figures or land the prison')
  if(!f.years&&!f.bellFree&&!f.events.dummy){
    act('cast','Cast an extra year of your own',{need:c.state.bag.belowBallast?{}:{mould:1},hint:'Three spare weighings. A piece of deep ballast replaces the mould.'},()=>{
      f.events.dummy=true;f.cover+=3;f.cash+=5
      c.log('It opens its eyes as it comes out of the mould. “Don’t,” it says. You find a half-crown under it and for the first time see how they pay the guards.')
      proof(c,'the price of a year')
    })
  }
}
const preparations=[
  ['Light the laundry stair',{oil:1},'They’ve drilled holes straight through the rock. From one to the next a tiny flame leans out towards the stairs.'],
  ['Rig another lift cage',{rope:1},'The stone cutters put their names in a hat. A beaming old man gets to ride down first.'],
  ['Widen the red bridge',{wood:2},'Everybody carries a plank. By evening you can lead two sheep over abreast.']
]
export function valley(c,add){
  const f=c.f
  if(c.at!=='gaolHouse'||!f.started)return
  if(!f.bellFree&&f.seen.lead){
    const act=offer(c,add,'A landing party')
    for(const [i,[label,cost,log]] of preparations.entries()){
      if(f.camp.includes(i))continue
      const help=people.some(k=>f.out[k])||c.has('gaolSeal')||c.done('silk:union')
      act('camp'+i,label,{cost:help?{}:cost,hint:'Add one place to the '+track[i]+'. One team is enough for a descent, three give an extra false bell.'},()=>{
        f.camp.push(i);c.log(log+' You can lower the prison at the three wheels now.')
      })
    }
    if(!f.camp.length)act('marshal','Train a gang of potters',{hours:5,hint:'Free labour on the laundry stair. Enough to try a landing.'},()=>{
      f.camp.push(0);c.log('You teach them to brace a man against the cliff without putting a hand on his throat. Two old women stay to watch the lanterns.')
    })
  }
  if(f.years&&c.hour>=f.years&&!f.judgment){
    const act=offer(c,add,'The served years')
    if(!f.hearing)act('hearing','Hear the claim of the little people',{},()=>{
      f.hearing=true
      c.log('A company of thumb-high people, so many you think at first a hive is casting. All born in gaol. Many have people of their own down there. At the foot of the table, the last man to die in the old king’s service, rubbing the mark of the rope on his neck.')
      c.log('The first motion, to get into their old bodies and take up where they left off, goes down by one vote. The second is that they should be paid. That one is unanimous. In the time allowed to discuss what money is, someone cuts a loaf into six thousand pieces.')
    })
    else{
      act('purse','Give them the counting club',{price:12,hint:'They take the trade in years. Collect a small dividend at the house.'},()=>{
        f.judgment='club';f.dividend=c.hour+24;c.mark('little','Set a thousand small shareholders up in business')
        c.log('The first dividend is a pot of paint. They go about in pairs, one with a brush and one with a pail, putting colour in one another’s cheeks. Next the suits of clothes. By autumn they are lending money to princes.')
      })
      act('years','Grant the years a common field',{hours:4,hint:'Win their service in the Hundredweight. Your first six hours inside are always blind.'},()=>{
        f.judgment='farm';c.mark('farm','Gave six thousand years a field')
        c.log('An acre under the bridge. At one end the first house with its little door, at the other end the tallest wheat in the world. They put a row of their people in every lock and keyhole in the Hundredweight on your behalf.')
      })
    }
  }
  if(f.judgment==='club'&&c.hour>=f.dividend)add('dividend','Collect the little dividend',{hint:'4 coin every 24 hours. Collect in person. No arrears.'},()=>{
    f.dividend=c.hour+24;c.give('coin',4);c.log('The bank sends four dozen very small men with the money. The last one carries the pen.')
  })
}

