// The civic clock advances at the Round House, on the player's signal.
// Every preview and settlement uses the same pure forecast, including
// propagation from the previous turn. No district jumps twice in a turn.
import {homes} from './people.mjs'
import {seasons} from './signs.mjs'
import {aided,count,ease,friends,goodwill,grant,place} from './care.mjs'

export const district=[0,1,2,3,4]
const next=i=>(i+1)%5
const back=i=>(i+4)%5
const local=(f,i)=>f.houses[i]
const trained=f=>district.filter(i=>local(f,i).taught).length
const span=f=>2+Number(trained(f)>=3)+Number(f.manual==='roads')+Number(f.picnic)
const number=f=>f.turn%4
const season=f=>seasons[number(f)]
const weather=[
  ['Daughter roads','Two smaller roads have sprung up beside the main one. Families arriving at supper find themselves expected in three houses at once.'],
  ['The long bright noon','Even in the dark of a cellar you can see your shadow right under your feet. At the centre of the light the day is a mile high.'],
  ['The giving up','Roofs are letting go of chimneys. The wind is carrying the names off the road signs.'],
  ['The short step','A step from the high road to the gate has begun to take an entire afternoon. People are sitting down between one foot and the next.'],
]
const supports=[
  ['Open the schoolhouse','Families with more than one road home can leave a word on the slate.'],
  ['Stretch a long awning','Two long strips of linen catch the excess light. The washerfolk can use it to dry the sheets.'],
  ['Send out the name gatherers','Children go in pairs with big paper bags. As one writes down the name the other pins it back on.'],
  ['Run the night coach','A coach with four lanterns at each knee makes a long detour through the warmth of the stables.'],
]
// Field rights are earned by responding to petitions. Each petitioner
// returns later to tell the doctor how the decision actually played out.
const petitions=[
  {
    title:'A seat on the wheel',
    ask:'“Everybody coming to me wants to know where to send their bad years,” says Cas. “Why don’t we put them on an old wheel? There’s plenty of room between one spoke and the next.” A girl from the school wants the wheel for a roundabout.',
    choices:[
      ['Build the roundabout','School gains 2 trust. Remove all drift there.','The children paint every spoke a different colour. One has had to invent a new colour for the last spoke.','The school sends you a drawing of the roundabout. Round the outside of it the children have written the names of all the games they can remember.',0],
      ['Lend Cas the wheel','Ropewalk gains 2 trust. An extra measure of protection every spring.','Cas fits the wheel on a long rod high above the shed. Now and then a very small winter turns slowly through the air.','Two of the seasons have nested between the spokes. There are little flurries of flowers in the ropewalk every morning.',1],
    ],
  },
  {
    title:'Who owns a good hour?',
    ask:'A broker from Lorn offers to buy the hour the visitors save by sharing a horse. The barge crew ask you to keep it free. They have somebody on board who would like just a little longer to say goodbye.',
    choices:[
      ['Sell the hour for the practice','Gain 6 funds. Barge loses 1 trust.','The broker rolls up a very small piece of sky and puts it in his pocket. On deck a woman in black makes a little gesture to the shore.','The hour is now on display at the Exchange. Every time you pass under the clock you see a woman lift her hand and the start of a wave.',2],
      ['Stand the hour on deck','Barge gains 2 trust. Trained visitors here can also help the Ropewalk.','Someone brings two chairs. As you turn away, you hear a long breath and the words “I thought you’d never ask.”','A letter arrives addressed to the person who stood the hour on end. It contains the names of two children who have just met their grandfather.',2],
    ],
  },
  {
    title:'A price for directions',
    ask:'Neri has drawn a map of the orchard that changes when a road goes astray. He can sell it to the coach company, or print a few copies on the backs of your accounts.',
    choices:[
      ['Give the drivers the map','One fund at each future turning.','The drivers take the map out to show it the roads. By the time they get back it has taught them a new route to the ferry.','A coach has arrived on time for the first time in living memory. For want of anyone ready to board it had to wait an hour.',3],
      ['Print the map for everyone','Press gains 2 trust. A free extra call at the focus every autumn.','Neri works all night. There are little holes in the map where the private houses should be.','People have begun drawing their own houses in the blank spaces. The maps no longer agree, but ask at any door and you can find a way through.',3],
    ],
  },
  {
    title:'Someone to carry the sun',
    ask:'The donkey from the Painted Sun is quite capable of carrying daylight round the orchard. The players can spare him if you pay a boy to take his part in the new play. The boy would rather play the moon.',
    choices:[
      ['Pay for a moon and a donkey','Spend 3 funds. Every winter, protect the centre of the cold.','The cast expands by two. Crown looks at the boy in the donkey’s head, then at Sil. He puts one ear down carefully.','The moon and the donkey have run off with the applause. Crown, waiting outside with the morning in a bag, appears quite content.',4],
      ['Give the company a holiday','Wagons gain 2 trust. All houses lose 1 drift.','Pip climbs into the body of the paper moon. They roll him down the hill in it, shouting the names of the stars as they go.','On the first day of the new season the players put on a little show about their holiday. It goes on for three nights.',4],
    ],
  },
  {
    title:'The empty chair',
    ask:'There is a sixth chair at the Round House. A patient whose name was kept off the register has asked to sit in it, facing away from the rest of the room. The clerk says someone ought to know who is there.',
    choices:[
      ['Let the patient choose a witness','Gain 2 study leaves. Sealed cases bring 1 extra fund.','A small hand closes round a much larger one. The two figures take their seats with their backs to the room.','You receive a packet of anonymous notes about ways to make the journey to a strange house less frightening. One begins, “Put the name of the visitor on the door.”',0],
      ['Make it a chair for the absent','Gain 1 trust everywhere. The chair stays empty.','At the start of each meeting someone will read a letter at the empty chair. The first one is a request to move it nearer the stove.','Letters pour in from people who left the valley years ago. The clerk, reading the one from his brother, has to stop and start over.',0],
    ],
  },
]
const rule=(f,i,n)=>f.petitions[i]===n
function petition(c,add) {
  const f=c.f,j=f.petitions.length
  if (j>=petitions.length || j>f.turn) return
  const p=petitions[j]
  const group='Petition · '+p.title
  for (const [n,[title,hint,line,,i]] of p.choices.entries()) add('vote'+n,title,{
    group,hint,disabled:j===3&&!n&&f.fund<3?'Need 3 practice funds.':'',
  },()=>{
    if (!j) {
      goodwill(local(f,i),2)
      if (!n) ease(f,i,4)
    } else if (j===1) {
      goodwill(local(f,i),n?2:-1)
      if (!n) grant(f,6)
    } else if (j===2 && n) goodwill(local(f,i),2)
    else if (j===3) {
      if (!n) f.fund-=3
      else {
        goodwill(local(f,i),2)
        district.forEach(d=>ease(f,d,1))
      }
    } else if (j===4) {
      if (n) district.forEach(d=>goodwill(local(f,d),1))
      else f.study+=2
    }
    f.petitions.push(n)
    f.letters.push({at:f.turn+2,j})
    c.xp('heart')
    c.log(line)
    if (j===4) c.mark('bench','Heard the five petitions of the orchard')
  })
}
function storm(f) {
  const a=f.focus,s=number(f),v=[0,0,0,0,0]
  v[a]=s===1?3:2
  if (s!==1) v[back(a)]=1
  if (s!==3) v[next(a)]=1
  if (s===2) v[next(next(a))]=1
  if (s===3) v[back(back(a))]=1
  return v
}
// Each household needs someone to come to the door every third bell.
// A trained visitor can look in next door. A season-wide measure cannot.
function neighbours(f,i) {
  if (!local(f,i).taught) return []
  const help=[next(i)]
  if (i===2&&rule(f,1,1)) help.push(back(i))
  if (f.pact==='circle') help.push(back(i))
  return help
}
export function forecast(f) {
  const gust=storm(f),shield=district.map(()=>0),spill=district.map(()=>0)
  const seen=new Set(f.team)
  if (local(f,f.focus).station) shield[f.focus]++
  if (number(f)===0&&rule(f,0,1)) shield[f.focus]++
  if (number(f)===2&&rule(f,2,1)) shield[f.focus]++
  if (number(f)===3&&rule(f,3,0)) shield[f.focus]++
  if (f.relief) for (const i of district) if (gust[i]) shield[i]++
  for (const i of f.team) {
    shield[i]+=2
    for (const j of neighbours(f,i)) { shield[j]++; seen.add(j) }
  }
  for (const i of district) {
    if (f.drift[i]>=3 && !f.team.includes(i) && f.manual!=='shelter') spill[next(i)]++
  }
  const missed=district.map(i=>seen.has(i)?0:Math.min(3,(local(f,i).missed||0)+1))
  const result=district.map(i=>Math.min(4,Math.max(0,f.drift[i]+gust[i]+spill[i]+Number(missed[i]===3)-shield[i])))
  const clear=result.every(n=>n<=2)
  if (clear&&f.outreach[0]&&result[1]) { shield[1]++; result[1]-- }
  return {gust,shield,spill,missed,result,clear}
}
const signed=n=>n>0?'+'+n:String(n)
const description=(f,r)=>district.map(i=>{
  const n=r.gust[i]+r.spill[i]
  const visit=f.team.includes(i)?'sent':!r.missed[i]?'neighbour':r.missed[i]===3?'overdue':r.missed[i]===2?'due next turn':''
  return place(i)+' '+f.drift[i]+' '+signed(n)+(r.missed[i]===3?' +1':'')+' −'+r.shield[i]+' → '+r.result[i]+(visit?' · '+visit:'')
}).join('\n')

export function roundScene(c) {
  const f=c.f
  if (!count(f)) return 'Complete a call, including the follow-up, to join the turning of the season.'
  const r=forecast(f),[name]=weather[number(f)]
  const j=f.petitions.length,p=j<=f.turn&&petitions[j]
  return [
    season(f)+' · '+name+' over '+place(f.focus)+'. '+f.team.length+'/'+span(f)+' visits planned · '+f.fund+' funds · '+f.streak+'/4 calm turns.',
    'Drift now + arrivals − care → forecast. Keep all five at 2 or below. A third turn without a visitor adds 1 drift each turn until someone calls.',
    description(f,r),
    p?p.ask:'',
  ].filter(Boolean).join('\n\n')
}
const results=[
  ['The side roads lead to the same door again. No one has had to eat supper twice.','A second lane turns up under an old bed. The household has barricaded it with a wardrobe.'],
  ['The long light shrinks back under the doors. Someone in a garden strikes a match for the pleasure of seeing it.','The sun is still up behind the town clock. A watch has been set to tell people when to go to bed.'],
  ['The last loose name is found caught in the twigs of an apple tree.','A whole street has come away from the orchard like a dead leaf. Weights must be hung on it to keep it from blowing away.'],
  ['For a moment all the clocks agree. There is a scrabble of feet and the last passengers arrive.','The coach is still on its way. In two places people are living in the space between one footfall and another.'],
]
function advance(c) {
  const f=c.f,r=forecast(f),s=number(f)
  const pay=(r.clear?3:1)+Number(rule(f,2,0))+Number(f.pact==='grant')+Number(Boolean(r.clear&&f.outreach[1]))
  grant(f,pay)
  f.streak=r.clear?Math.min(4,1+f.streak):0
  f.clear+=Number(r.clear)
  f.drift=r.result
  for (const i of district) local(f,i).missed=r.missed[i]
  f.turn++
  if (f.saturday.taken) f.saturday.balance+=4
  f.picnic=false
  f.relief=false
  f.team=[]
  f.focus=(f.focus+1+c.rand(4))%5
  c.log(results[s][r.clear?0:1]+' The practice receives '+pay+' funds.')
  c.xp('heart',r.clear?2:1)
  if (r.clear) c.give('coin',3)
  if (f.turn===4) {
    c.mark('year','Saw the Yearwood through all four seasons')
    c.log('At the far end of the table a woman stands up, shakes out her travelling coat and disappears. For an instant you saw the stitching inside the collar. MERE.')
  }
  if (f.streak===4&&c.mark('calm','Kept all five houses steady for four turns running')) {
    c.give('kinWheel')
    c.log('Cas has wound five little roads onto a wheel no bigger than a penny. Set it turning at the practice and you can visit two households with a single step.')
  }
  for (const {at,j} of f.letters) if (at===f.turn) c.log(petitions[j].choices[f.petitions[j]][3])
  f.letters=f.letters.filter(t=>t.at>f.turn)
}

export function civicActions(c,add) {
  const f=c.f
  if (!count(f)) return
  const r=forecast(f),group='Plan the round'
  for (const i of district) {
    const assigned=f.team.includes(i),coverage=neighbours(f,i)
    const support=[...new Set(coverage)].map(j=>coverage.filter(k=>k===j).length+' at '+place(j))
    add('route'+i,(assigned?'Recall from ':'Send to ')+place(i),{group,hours:0,
      disabled:!assigned&&f.team.length>=span(f)?'Recall a visitor to free a slot.':'',
      hint:'Prevent 2 drift here'+(support.length?' and '+support.join(' and '):'')+'. Stops drift spilling from this house.'},()=>{
      if (assigned) f.team.splice(f.team.indexOf(i),1)
      else f.team.push(i)
      c.log((assigned?'You lift a boot from the map at ':'You put a small carved boot at ')+place(i)+'.')
    })
  }
  const price=f.outreach[2]?1:2
  if (!f.relief) add('aid',supports[number(f)][0],{group,disabled:f.fund<price?'Need '+price+' in practice funds.':'',
    hint:'Spend '+price+' from the practice for 1 protection wherever the season hits this turn.'},()=>{
    f.fund-=price
    f.relief=true
    c.log(supports[number(f)][1])
  })
  add('ring','Turn the season',{group:'At the bell',hours:4,hint:r.clear?'Calm forecast. 3 coin and at least 3 practice funds.':'High drift. Breaks the calm streak and makes ribbons harder locally.'},()=>advance(c))
  add('rules','Read the route board',{group:'At the bell',hours:0},()=>{
    c.log(weather[number(f)][1]+'\n\nVisits prevent 2 drift, even clearing old drift. Train a household visitor and their call helps the next house down the list too. Wagons lead back to School. At three trained visitors you can send a third.\n\nA house missed for three turns gains 1 drift each turn until visited. A trained neighbour counts. You can also make a follow-up, work or share food in person. Only the bell turns the season.\n\nA place already at 3 or 4 spills one drift into the next unless you send someone there. Fit a shelter to protect the centre of the storm.')
  })
  petition(c,add)
}

const manuals=[
  ['roads','Walking in Company','Gain one visit each turning.'],
  ['shelter','A Roof Over Time','High drift can never spill into a neighbouring house.'],
  ['hands','Many Hands at the Loom','Start every ribbon with two extra moves.'],
]
export function officeActions(c,add) {
  const f=c.f,group='Practice'
  if (!count(f)) return
  if (f.study>=3||f.manual) {
    for (const [id,title,hint] of manuals) if (f.manual!==id) {
      add('manual'+id,'Adopt “'+title+'”',{group:'Practice handbook',hours:1,
        disabled:f.manual==='roads'&&f.team.length>=span(f)?'Recall a visitor at the Round House before giving up the extra slot.':'',
        hint:hint+(f.manual?' Replaces the active handbook.':' Spend 3 study leaves once, then change freely.')},()=>{
        if (!f.manual) f.study-=3
        f.manual=id
        c.log('You put “'+title+'” on the stand. '+hint)
        c.mark('book','Put the orchard casebooks to work')
      })
    }
  }
  add('account','Read the practice account',{group,hours:0},()=>{
    const files=f.houses.flatMap(h=>h.files)
    const totals=kind=>files.filter(t=>t.record===kind).length
    c.log(f.fund+' funds · '+f.study+' leaves of study · '+(f.manual?manuals.find(([id])=>id===f.manual)[1]:'no handbook in use')+'. File unnamed patterns, train household visitors or keep useful magic to collect leaves. Three buy the use of the handbook stand.\n\n'+totals('named')+' signed, '+totals('sketch')+' unnamed and '+totals('private')+' private accounts. '+aided(f)+' households seen, '+friends(f)+' at 3 trust or better. '+trained(f)+' trained, '+f.clear+' calm rounds.')
  })
  add('give','Put money in the practice box',{group,hours:0,cost:{coin:4},hint:'Add 2 practice funds for shelters or seasonal relief.'},()=>{
    grant(f,2)
    c.log('The box has a slot just the width of a silver piece. Four small clinks, two measures of help.')
  })
  if (c.done('feast:host')&&!f.inn) add('beds','Arrange beds with the White Apron',{group,hint:'The inn will contribute 5 funds and a night of respite.'},()=>{
    f.inn=true
    grant(f,5)
    district.forEach(i=>ease(f,i,1))
    c.log('You know the stairs and the small sloping ceiling in the apple loft. A bed there, a little bread at supper, and the road home is shorter. The White Apron sends its first payment.')
  })
}
