import {authors as gods,ids,page,bless,barred,maxDev} from './vows.mjs'
import {lives,jobs} from './lives.mjs'
import {join,enlist,dismissal} from './office.mjs'

// Drafts do nothing until signed. The same virtue, transgression and rite
// functions govern a written rule and its parent chapters.
const chapters={
  supper:['Gain bread (+1), then fish (+2), alternating by turn','lose the last of your bread or fish on a turn'],
  night:['Start a timed turn from 19 to 04 (+1)','start a timed turn from 10 to 14 (exclude Wait and Rest from both)'],
  wing:['Three ordinary roads outside the last five prints (+2) without a repeat','step straight back to the preceding footprint on an ordinary road'],
  coal:['Pay materials without coin (+1 per kind spent after sparks, up to 3)','pay a coin cost'],
  ox:['Lose health (+1 per point to 3)','rest at full health'],
  ear:['Earn XP in a new leading skill (+1, +3 on the third, then reset)','repeat a leading skill in an incomplete verse'],
  coin:['Lose coin net (+1 per two rounded up to 3, except purchases at resale price)','earn 4 or more net coin'],
}
const nouns=['Watch','Flight','Hearth','Company','Choir','Family']
const epithets=['the Drowned Star','the Missing Mile','the Last Match','the Fallen Roof','the Inner Room','the Long Penny']
function name(d) {return 'The '+(d.love==='supper'?'Supper':nouns[ids.indexOf(d.love)])+' of '+(d.fear==='supper'?'the Long Hunger':epithets[ids.indexOf(d.fear)])}
const gospel=c=>['guest','pair','last','body'].some(id=>c.done('gospel:'+id))
function text(d) {return chapters[d.love][0]+'. Taboo · '+chapters[d.fear][1]+'. Taboo wins ties. Rest and Wait are exempt from all hour-of-day tests. Miracles of '+gods[d.gift].name+'.'}
const keys=['love','fear','gift']
const stages=['Choose the observance','Choose the taboo','Choose the miracles','Seal the rule']
const costs=['stores','learning','trust']
const parishes={
  green:[0,'The kitchen on wheels','The wheels once belonged to an execution cart. Cook puts the tablecloth over the stain on her bad days.','bread',3],
  quay:[1,'The school for pilots','Until the pilots took a vote the teacher had to run up and down the bank to give her lessons.','ink',1],
  pass:[2,'The half-mile truce','A narrow strip of pasture where no quarrel, not even a domestic one, can be pursued for profit.','cloth',2],
  still:[0,'The widow’s vineyard','Some of the grapes are alive, some quite dead. She has a market for both.','fish',2],
  free:[2,'The flight of steps','A meeting house wide enough for all the city, provided half the audience stands on another half’s feet.','oil',2],
  under:[1,'The diving school','The pupils keep a little breath in their hands and release a bubble whenever they have a question.','gem',1]
}
// Each parish adds two of its own and consumes one of the next resource.
// A negative harvest is clamped to zero. The council shows net arithmetic.
function income(f) {
  const d=[1,1,1]
  for(const i of Object.values(f.seats))d[i]++
  for(const k of f.houses){
    const [i]=parishes[k];d[i]+=2;d[(i+1)%3]--
  }
  if(f.policy==='federal')for(let i=0;i<3;i++)d[i]++
  return d
}
const show=(ns,signed=false)=>ns.map((n,i)=>(signed&&n>0?'+':'')+n+' '+costs[i]).join(' · ')
const held=(f,i)=>Object.values(f.seats).includes(i)
const events=[
  ['The flour saint',
    'Maya the carter has seen a saint in the last barrel of flour. People are paying a penny to come and see. Cook stands in the doorway flour-white to the elbows. “That barrel was the week’s bread.”',
    ['Buy flour elsewhere',[3,0,0],'The line thins at sunset. Maya will not be moved. You get up in the grey dawn and go and look. You can almost make it out. A little nose like your own.'],
    ['Ask her to draw the face',[0,2,1],'Maya can draw, as it turns out. She earns a living doing faces at the fair. The ones that keep best are on fresh eggs.'],
    ['Bake it, with due ceremony',[0,0,3],'Each family gets one slice. An old man asks for the heel. For the rest of his life he tells people how it felt to be able to feed himself.']],
  ['The new word',
    'A teacher in the south is having trouble with the word for grace. The nearest equivalent, she tells you, is the word for an animal that has grown up among us and then gone wild again.',
    ['Take the school to the south',[4,1,0],'The first time you hear it used in earnest is in a passage on bad weather. A cow comes by to see what you are doing.'],
    ['Print both words side by side',[1,4,0],'At the end of the chapter they have switched places. You look at each other. Leave it, says the teacher.'],
    ['Let the children choose',[0,1,4],'They choose the animal, naturally. Soon she has a little herd following her from school to school.']],
  ['The prince’s hand',
    'He pays well for a place at the rail and would like to choose the next reader. His hand, very clean and pale, is on Maya’s shoulder. Maya has not moved for some minutes.',
    ['Return every penny',[6,0,0],'When he leaves everyone begins to talk about something else with great force. The lamps are shabby that year.'],
    ['Make the appointment by examination',[0,5,1],'Maya applies under a false name. He knows the trick and laughs when he hears the results. She reads wonderfully.'],
    ['Let the congregation choose by lot',[1,0,5],'Cook comes up. “I can’t read,” she says. “But I know the whole thing off by heart.” Her version is quite different in places.']],
  ['The lockout',
    'A rope has been tied round the doors. Under it, a list of grievances from the dead. They want a turn at the lectern and an end to the custom of eating at their funerals.',
    ['Build a second lectern at Stillwater',[6,1,0],'There is silence from the far side. A long silence. At last a woman steps up. She wants to talk about pears. You give her your whole attention.'],
    ['Translate the list into bird signs',[1,6,0],'They say the birds nest in the mouths of the dead. It takes an afternoon to establish contact and a fortnight to agree a menu.'],
    ['Join them outside the door',[0,1,6],'You wrap your cloak around a shape in the fog. Two cold little hands reach out of the folds and tuck it in. Nobody discusses food.']],
  ['The missing house',
    'You left a little chapel on the road last spring. Where it stood there is a fair-sized hole. People are still dropping pennies in it as they go by. From below comes a smell of woodsmoke and cabbage.',
    ['Pay a crew to lower you down',[7,0,1],'“We were tired of the noise,” they admit. There is a fine bell in the kitchen. They ring it for supper.'],
    ['Teach the collection to climb',[0,7,1],'It takes a strong magnet, a gentleman from High and an evening of patient work with the edges of the hole.'],
    ['Recognize their independence',[1,0,7],'The first envelope arrives by way of a little parachute like a mushroom turned inside out. It contains an invitation to a ball.']],
  ['The last of the first congregation',
    'Maya says it is time to give the keys to somebody else. Her coat has been mended a great many times. From the inside pocket she draws a sheet of paper bearing all your names in what you recognize now as a child’s hand.',
    ['Settle her pension for life',[8,1,1],'She buys the cart out from under the ovens. The new wheels are very good, but some of us miss the company of the old ones.'],
    ['Make her keeper of the first book',[1,8,1],'She sits in the window with a glass of water for her brushes, adding dabs of color wherever she thinks fit. Once, a whole wet summer in green.'],
    ['Walk home with her in procession',[1,1,8],'There is a shout from a doorway and a boy comes running to take the handles of her barrow. You stop the whole procession and ask to be introduced.']]
]
const special=[
  ['Show Mag’s spoon in the bread','saintpot','Cook knocks out eleven little dents in the crust, then a twelfth with her thumb. “There. Enough for everybody.”'],
  ['Sound the Boy’s own whistle','witness','The children understand the sound at once. When you leave they have names for three kinds of wildness.'],
  ['Read a charter of dissent','heretic','You get to the clause on subscriptions before the prince removes his hand. Maya rubs the place for a long time.'],
  ['Let Ellen ferry a speaker','saintwick','Under the rope, a steady light. Over the rope, a surprisingly lively debate about funeral biscuits.'],
  ['Lower the ox’s stair','stairs','They take the steps gratefully, one by one. You make a regular arrangement for going down on Sundays.'],
  ['Open the sky to a second generation','midwives','The cart fills up with a lively crowd of strangers. Maya takes the pencil from her ear. More names.']
]
const event=f=>f.round%events.length
const cap=30
function credit(f,i,n) {f.goods[i]=Math.min(cap,Math.max(0,f.goods[i]+n))}
const devotion=(f,n)=>Math.min(n,maxDev(f)-page(f).dev)
const reward=n=>n?'Gain '+n+' devotion.':'Devotion is full.'
function conclude(c,i,line,cost) {
  const f=c.f
  cost.forEach((n,j)=>credit(f,j,-n))
  const d=income(f),before=f.goods.slice(),gain=devotion(f,2)
  d.forEach((n,j)=>credit(f,j,n))
  f.tally[i]++
  f.round++
  c.xp(['craft','lore','heart'][i],2);bless(c,2)
  c.log(line+'\n\nThe houses settle their accounts. '+show(f.goods.map((n,j)=>n-before[j]),true)+'. '+reward(gain))
  if(f.round===6)c.mark('council','Kept faith through six councils')
  if(f.round%6===0)c.log('The next generation takes the old cases out of their cabinet. You can convene a teaching council and try other judgments.')
}
export function councilScene(c) {
  const f=c.f,d=f.draft
  if(d)return stages[d.step]+'. '+(d.step===3?name(d)+' · '+text(d):keys.slice(0,d.step).map(k=>gods[d[k]].name).join(' · '))
  if(!f.rule)return 'A woman is sitting on an upturned handcart writing an address on the palm of her hand. “Maya. There are seven of us who would like to join your religion,” she says. “Where shall we meet?” '+(gospel(c)?'She recognizes your last chapter. You can borrow from Sweeting’s teaching here.':'Bring a saint, a completed temple mystery, a defense of heresy or the completed Gospel from Rimhaven.')
  const r=f.rule
  if(f.order!=='own')return r.name+' · '+r.text+' Resume leadership to convene a council. The congregation keeps its place while you are away.'
  const state=show(f.goods)+' (limit 30 each). After each council · '+show(income(f),true)+'. '+f.houses.length+'/6 houses. '+f.round+' councils.'
  if(f.meeting==='office')return state+'\n\nEach saint may fill one office. Each office brings in one extra share after every judgment. '+(Object.entries(f.seats).map(([k,i])=>lives[k].name+' · '+jobs[i]).join(' · ')||'All seats empty.')
  if(f.meeting==='houses')return state+'\n\nFound houses in person. Each earns two of one share but consumes one of the next after a case. A shortage stops at zero.\n\n'+Object.entries(parishes).map(([k,[i,n]])=>c.place(k).name+' · '+n+' ('+costs[i]+')'+(f.houses.includes(k)?' ✓':'')).join('\n')
  if(f.meeting==='policy')return state+'\n\nPrecedents · charity '+f.tally[0]+' · scholarship '+f.tally[1]+' · fellowship '+f.tally[2]+'. Elect one permanent constitution after six councils. Other parish work can continue.'
  const [title,story]=events[event(f)]
  return r.name+' · '+state+'\n\n'+(f.round>=6?'Teaching case · ':'')+title+'. '+story
}
function draft(c,add) {
  const f=c.f,d=f.draft,group=stages[d.step]
  if(d.step===3)add('sign','Sign the rule of '+name(d),{group,hint:(f.rule?'Replace the existing rule. Keep your people and accounts. ':'')+dismissal,cost:f.rule?{ink:1}:{}},()=>{
    f.rule={love:d.love,fear:d.fear,gift:d.gift,name:name(d),text:text(d)}
    f.draft=null;f.meeting=''
    enlist(c,'own')
    if(c.mark('founder','Founded a new faith')) {
      c.give('shBook')
      c.log('You dictate the first rule to Maya. “And the spelling?” she asks. You wave your hand. For the next six hundred years it will be a matter of controversy.')
    } else c.log('The founding hand stays under the new strokes, quite legible in the sunlight.')
  })
  else for(const k of gospel(c)?[...ids,'supper']:ids) {
    const g=gods[k]
    add('write'+k,g.name,{group,hours:0,hint:[chapters[k][0],chapters[k][1],g.gift][d.step]},()=>{
      d[keys[d.step]]=k;d.step++
      c.log(councilScene(c))
    })
  }
  if(d.step)add('back','Erase one line',{group,hours:0},()=>{d.step--;c.log(councilScene(c))})
  add('scrap','Set the draft aside',{group,hours:0,hint:'Discard the draft.'},()=>{f.draft=null;c.log('The members of the assembly take turns folding the sheet into the smallest possible square.')})
}
function policies(c,add) {
  const f=c.f,group='Constitution'
  if(f.policy)return
  const options=[
    ['federal','Free houses','Three different houses. Each council earns an extra share of every kind.',f.houses.length>=3,'Maya makes copies of the key. Nobody knows how many. From now on you are as likely to find a room full of goats as one full of clergy. Both will be fed.'],
    ['school','Theology by examination','Three scholarly precedents or a complete deposition. Trade learning for devotion at will.',f.tally[1]>=3||c.has('shDeposition'),'The first question paper consists of a drawing of the City Boy and one question. “Where would you put the city?” Most of the candidates stay the whole day.'],
    ['refuge','Right of refuge','Every office filled or three fellowship precedents. Gain bread and herbs on resting at the inn as leader.',Object.keys(f.seats).length===3||f.tally[2]>=3,'You take the hinges off the doors. “You could have started with that,” says the old man with the spoon.'],
    ['abbey','Community of goods','Three charitable precedents or Dowry’s freedom. Turn stores into coin at will.',f.tally[0]>=3||c.done('shrine:name'),'The entire treasury passes into the keeping of an apprentice with no living relations, a good head for figures and one serious weakness. She likes to buy things for her friends. You set her to making friends.']
  ]
  for(const [id,label,hint,ok,line] of options)add('policy'+id,label,{group,hint,disabled:f.round<6?'Finish six councils':ok?'':'Condition unmet'},()=>{
    f.policy=id;f.accounts.own.end=label
    c.mark('church','Left a lasting constitution')
    c.mark('rule'+id,label)
    c.log(line+' Your church can now hold sixteen devotion before bonuses.')
    f.meeting=''
  })
}
export function govern(c,add) {
  const f=c.f, group='Chapter house'
  if(f.draft)return draft(c,add)
  const ready=Object.keys(f.saints).length || ids.some(k=>f.accounts[k].end) || c.has('shTract') || gospel(c)
  if(!f.rule||f.order==='own')add('draft',f.rule?'Amend the written rule…':'Write a rule for a new faith…',{group,hours:0,disabled:ready?'':'Canonize a saint, finish a temple mystery, write a tract or finish the Gospel at Rimhaven',hint:'Borrow one observance, one taboo and one set of prayers. Amendments cost one ink to sign.'},()=>{
    f.draft={step:0}
    c.log('Maya lays a fresh sheet on the seat of the cart. Which acts will you honor?')
  })
  if(!f.rule)return
  if(f.order!=='own')return join(c,add,'own',group)
  for(const [k,label] of [['','Hear the case'],['office','Appoint saints'],['houses','Parish map and gifts'],['policy','Choose a constitution']]){
    if(f.meeting===k||k==='policy'&&f.policy)continue
    add('chair'+k,label,{group,hours:0},()=>{
      f.meeting=k;c.log(councilScene(c))
    })
  }
  if(f.policy==='school'||f.policy==='abbey'){
    const school=f.policy==='school',i=Number(school)
    const gain=devotion(f,3)
    add('treasury',school?'Sit an exam':'Draw 6 coin from the treasury',{group,hint:'Spend 3 '+costs[i]+'.'+(school?' '+reward(gain):''),disabled:f.goods[i]<3?'Insufficient shares':''},()=>{
      f.goods[i]-=3
      if(school)bless(c,3)
      else c.give('coin',6)
      c.log(school?'You answer in the form of a little diagram. The examiner turns it over twice before she understands. '+reward(gain):'They bring you the money wrapped tightly in a child’s mitten.')
    })
  }
  if(f.meeting==='policy')return policies(c,add)
  if(f.meeting==='houses'){
    costs.forEach((name,i)=>{
      const amount=Math.min(4,cap-f.goods[i])
      add('gift'+i,amount?'Give '+amount+' '+name:'Give '+name,{group:'Stock the houses',cost:[{bread:2},{ink:1},{cloth:1}][i],disabled:amount?'':'Full'},()=>{
        credit(f,i,4);c.log('Maya rules off another column in her book. '+show(f.goods)+'.')
      })
    })
    add('visit','Visit the sick for a day',{hours:8,group:'Stock the houses',hint:'Two of each share, up to 30. No outside judgment.'},()=>{
      f.goods.forEach((_,i)=>credit(f,i,2))
      c.log('You sit and listen to the ordinary many-sided griefs of other people until your own seem part of a much larger household. Everyone has sent something home with you.')
    })
    return
  }
  if(f.meeting==='office'){
    for(const [k,roles] of Object.entries(f.saints)) {
      const name=lives[k].name
      if(Object.hasOwn(f.seats,k))add('free'+k,'Release '+name,{group:'Stewards',hours:0},()=>{
        delete f.seats[k];c.log('There is a brief rustling in the pages of the calendar as '+name+' sits down.')
      })
      else for(const i of roles)if(!held(f,i))add('sit'+k+i,name+' as '+jobs[i],{group:'Stewards',hours:0,hint:'+1 '+costs[i]+' after each council.'},()=>{
        f.seats[k]=i
        c.log('“You know the work,” Maya says, and lays a little clay likeness of '+name+' by the book.')
      })
    }
    if(!Object.keys(f.saints).length)add('seek','Find saints in the Hall of Faces',{group:'Stewards',hours:0,disabled:'None canonized'},()=>c.log('No saints yet.'))
    return
  }
  const j=event(f), [title,,...answers]=events[j], [label,mark,line]=special[j]
  const basis=['charity','scholarship','fellowship']
  const gain=reward(devotion(f,2))
  answers.forEach(([name,cost,text],i)=>add('judge'+i,name,{group:title,hours:2,hint:show(cost)+' · '+basis[i]+'. '+gain,disabled:cost.some((n,i)=>n>f.goods[i])?'Need shares. See Parish map and gifts.':''},()=>conclude(c,i,text,cost)))
  if(c.done('shrine:'+mark))add('exception',label,{group:title,hours:1,hint:'A precedent in '+basis[j%3]+' without expense. '+gain},()=>conclude(c,j%3,line,[0,0,0]))
}
export function parish(c,add) {
  const f=c.f,house=parishes[c.at]
  if(f.order!=='own'||!house)return
  const [i,name,desc,k,n]=house
  if(!f.houses.includes(c.at))add('charterhouse','Found '+name,{group:f.rule.name,hours:2,disabled:barred(f,3),cost:{[k]:n},hint:'3 devotion. Each council adds 2 '+costs[i]+' and uses 1 '+costs[(i+1)%3]+'. Receive local gifts here.'},()=>{
    page(f).dev-=3;f.houses.push(c.at)
    c.log(desc+' Maya touches the door post with her pencil. “Write to us.”')
    if(f.houses.length===6)c.mark('province','Opened six houses of faith')
  })
  else if(f.tithe!==c.day)add('hospitality','Accept hospitality at '+name,{group:f.rule.name,hint:'One temple gift per day. Take '+n+' '+k+' for 2 '+costs[i]+'.',disabled:f.goods[i]<2?'The house needs '+costs[i]:''},()=>{
    f.goods[i]-=2;f.tithe=c.day;c.give(k,n)
    c.log(desc+' They pack '+n+' '+k+' for you.')
  })
}
