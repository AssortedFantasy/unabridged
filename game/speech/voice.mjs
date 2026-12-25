// Portable skill, reputation and equipment. It is safe to import these queries
// without loading speech.mjs. No bonuses unless the speaker selects a voice.
export const names=['Hands','Parish','Travellers','Bench']
export const modes=['Yard','Porch','Crossing','Minutes']
export const keys=['craft','heart','guile','lore']
export const seats=[0,1,2,3]
export const span=(v,a,b)=>Math.max(a,Math.min(b,v))
export const sign=n=>n>0?'+'+n:String(n)
export const detail=d=>d.map((n,i)=>n?names[i]+' '+sign(n):'').filter(Boolean).join(' · ')
export const contacts=[
  ['silk:union','silk:strike','silk:board','silk:master','stage:mine','wheel:shops','fire:smith','song:home2','host:compact','press:rent','bar:law6','mask:washer'],
  ['kin:rounds','kin:families','core:home','gaol:rescue','gaol:reform','inn:feast','monk:vowed','stage:inn','song:home1','winter:family','hall:wedding','mask:trust','feast:host'],
  ['core:post','host:peace','sail:pilot','stage:vine','song:land','song:return','spy:accord','atlas:finish','tide:govern','marrow:concord','wheel:post','bar:law2','mask:equal'],
  ['school:graduate','bar:admitted','press:publisher','heist:trial','stage:court','kin:charter','song:hearing','spy:leak','silk:brief','words:graduate','gaol:served','winter:letter','host:fraud']
]
const got=(c,i)=>contacts[i].filter(k=>c.done(k))
export const knownAs=(c,i)=>got(c,i).map(k=>c.state.marks[k].title)
const lessons=(c,i)=>c.state.flags.speech?.lessons?.[i]||0
export const hear=(c,i)=>Math.min(4,lessons(c,i)+Math.min(2,got(c,i).length))
// 0 novice, 1 familiar, 2 fluent, 3 advocate, 4 master
export const fluency=(c,i)=>Math.min(4,Math.floor((2*hear(c,i)+c.rank(keys[i])+span(c.trait('speech'),0,3))/3))
export const projection=c=>span(c.trait('voice'),0,4)
export const grades=['new','familiar','fluent','advocate','master']
export const trained=(c,i,n=2)=>!!c.state.flags.speech?.joined&&fluency(c,i)>=n
export const active=c=>c.state.flags.speech?.mode??-1
const bonuses=[
  {voice:2,craft:1},{heart:1,speech:1},{guile:1,speech:1},{lore:1,focus:1}
]
export const voiceBonus=c=>bonuses[c.f.mode]
export const gear={
  speechTube:{name:'Tinned speaking trumpet',desc:'A wooden bell lined with beaten tin. Carry the last word across a crowd.',slot:'offhand',tags:'wood metal tool voice',traits:{voice:2},value:10},
  speechBook:{name:'Bound account book',desc:'Numbered leaves. A red thread holds the page in place while you speak.',slot:'tool',tags:'paper tool',traits:{focus:2,lore:1},value:12},
  speechCoat:{name:'Lined speaker’s coat',desc:'Cut in the plain style of a parish proctor. Wear it to call on a stranger.',slot:'body',tags:'cloth garment wool',traits:{speech:1,warmth:2},value:14},
  speechRoll:{name:'Interpreter’s warrant',desc:'Your words on the record have the same weight in either language.',slot:'charm',tags:'paper',traits:{speech:1,guile:1}},
  speechBadge:{name:'Quay delegate’s badge',desc:'A small circle of lead stamped with a pulley.',tags:'metal lead',slot:'charm',traits:{voice:1,heart:1}},
  speechDocket:{name:'Speaker’s original minutes',desc:'Every word of the final hearing, including the interruptions.',slot:'tool',tags:'paper',traits:{speech:2,focus:1}},
  speechToken:{name:'Meal token',desc:'Exchange for food through the day committee.',tags:'wood',value:2},
  speechMap:{name:'Safe lodging list',desc:'Addresses of approved houses from Lorn to the Red Cantons. Use at the day committee.',tags:'paper'},
  speechPin:{name:'Mutual aid pin',desc:'The committee’s two hands, laid one over another.',slot:'charm',tags:'iron metal',traits:{speech:1,voice:1,heart:1}},
  speechBrief:{name:'Factor’s papers',desc:'A letter of credit, renewed after inspection of your accounts.',slot:'tool',tags:'paper',traits:{guile:1,speech:2}}
}
export const voiceDesc=[
  'Voice +2, Craft +1. Put the last word across a yard full of machinery.',
  'Heart +1, Speech +1. Speak to one person in a crowded room.',
  'Guile +1, Speech +1. Interpret, preserving what each side meant.',
  'Lore +1, Focus +1. Fix an exact wording before witnesses.'
]
const teachers=[
  ['Marn, winch tender','She has an ugly little scar in the shape of a nail at the corner of her mouth. Her tongue finds it each time she draws breath.'],
  ['Brother Cleve, parish visitor','When you arrive he is folding a stocking over his hand and touching each of the places where it has been darned before. He puts it down in the light and waits for you to begin.'],
  ['Sima Darr, carrier','She walks ten miles between her first and second languages, then leans a shoulder against a stone gatepost and makes two copies of the bill of carriage. One for the man who owns the cart. One for herself.'],
  ['Holt, clerk of requests','An afternoon copying behind a locked grille has left a square patch on his face where the colour comes up. “Four years to my pension,” he says as he unlocks the door.']
]
// A lesson introduces a distinction. The application asks for a choice in
// another setting. Incorrect answers teach the reason and allow another try.
const school=[
  [
    ['Under the wheels','“They’ll hear the edges. Keep the dangerous word for the edge. I once called out ‘No, he’s underneath’ and six men heard ‘Heave’.”','A line has gone round a wrist. The gang on the far side can only catch the ends of a sentence.',
      ['Hold that load. Hold!','Don’t haul yet, there’s a man down.','Look where the line’s got him!'],0,'One order, twice, with a closed mouth at the end. No one has to work out which way to pull.'],
    ['The price of waiting','“A piece is the name they put on what they buy. A turn is what it cost the woman to make it. Everything interesting happens in between.”','The owner says the hands have been paid for every bolt. What will tell you about their earnings?',
      ['How many yards did you sell?','What time did you first report?','How many bolts can a good hand finish?'],1,'The room may have stood for half the day for want of thread. The owner still has the use of her time.'],
    ['The right to speak','“A girl can know a whole town and still speak for nobody in it. Ask where I got my badge. Ask when they can take it back.”','A dozen men say the night shift wants a stoppage. You want authority to announce it.',
      ['Will you swear to it?','Who here worked last night?','Who put you up to speak, and on what terms?'],2,'A delegate who can’t tell you the limit of her powers is about to exceed them.'],
    ['Call and release','“Don’t ask who’s with you if the man who hires them can see their hands. Let them go home with all ten fingers and the promise of work.”','The pay clerk takes his place at the gate just before a close vote.',
      ['Pass a closed hat. One pebble each.','Go first. Put your own name down.','Ask the foremen to leave.'],0,'“I keep my yes in my left pocket and my no in my right. You won’t know which one I used.”']
  ],[
    ['A short visit','“When poor people tell you they have had enough, pay attention to what they’re looking at. I’ve seen a woman turn down a good meal because she hated the cloth on my table.”','At the door of the alms room a man fixes his eyes on the queue and says he has eaten.',
      ['Our food is perfectly good.','Would you carry a parcel home for me?','Then give your place to the next man.'],1,'It lets him go home with dinner. It also lets him say no and still have a civil word with you tomorrow.'],
    ['A brother’s question','“I used to ask people in trouble if they could forgive. They said yes with such regularity I began to suspect I was getting in the way.”','A roof has fallen in. The owner asks you to bring the family to prayers in his pew.',
      ['Ask them privately what they need of him.','Tell the family he’s sorry.','Find a reading on the uses of hardship.'],0,'A new roof, as it happens. You bring that fact to prayers instead.'],
    ['What the text says','“I can find an authority for every bad thing I ever wanted to do. A neighbour’s harder to come by.”','A donor offers to supply twelve beds, quoting the rule that the giver decides the use.',
      ['Accept at once.','Whose name goes on the door?','Who will get the last word on admissions?'],2,'A bed can do a great deal of work for a man who has the power to leave it empty.'],
    ['The visit after','“The first week after a death they’re sick with food. The second the good cups go away. The third week it is a kindness to be something of a bore.”','A neighbour has stopped coming to the evening meal.',
      ['Speak about loss on Sunday.','Ask him to mend a bench on Thursday.','Send a note saying you haven’t forgotten.'],1,'A definite hour and a job he can do. Bring the tools yourself so you have to go back for them.']
  ],[
    ['Who owns the cart','“In the valley the word for ‘ours’ has two endings. One invites you in. The other tells you in a very civil fashion to get off.”','A carrier speaks of “our load” with the short ending. The buyer reaches for a sack.',
      ['Tell him the price.','Ask how much is his.','Tell him to wait for the carrier.'],2,'He isn’t included yet. Getting the ending right once can save you an afternoon of shouting.'],
    ['The polite future','“My aunt will tell you ‘I shall do it when my son comes back.’ Her son is buried up on the road. This is how we keep the peace in the hills.”','A driver promises to return with a horse “when the hill comes down.”',
      ['He has declined. Find another driver.','He needs help on the road.','He will return after the thaw.'],0,'At home it’s understood. In town the man taking the order has already sold the horse.'],
    ['A doubtful word','“Our word for a person between houses is also the word for a woman at her first lying-in. I leave it alone in a court of law until I know.”','A constable wants to enter “vagrant” against three women in the hostel.',
      ['Suggest “mothers” instead.','Repeat the original. Explain both meanings.','Ask the oldest woman to say where she lives.'],1,'Let the witness supply the difference. A pause in an answer belongs on the record too.'],
    ['Whose anger','“A man thumps the table. I say, ‘I will take you to the river and throw you in.’ The clerk looks up. He’s just understood something about my trade.”','The magistrate asks you to describe a threat in milder language.',
      ['She seems very upset.','She says you’re in danger.','I’ll put your head through that door.'],2,'You give her the exact words, in the first person. It is a dangerous business to improve on what was said.']
  ],[
    ['The verb','“I copied ‘a man was removed’ for six years before I was asked who took him out. I was the one who took him out.”','The minute says “the day was shortened.” Which question comes first?',
      ['Who gave the instruction?','Was it a regular day?','Will the hours be made up?'],0,'Until you can put a name in front of the verb you have nobody to serve with a complaint.'],
    ['The weight of an and','“A cart and a horse for every two men. I have known three places that went to war over a sentence about that long.”','The board will feed “the sick and the children of members.” What is in doubt?',
      ['How old the children are.','Which sick people may eat.','Whether the members are hungry.'],1,'Read it twice, moving the pause. Someone lying in the street will feel the difference.'],
    ['Preserve the objection','“Shouting is a poor method of preservation. Put your short question before the chair and ask the clerk to read it back.”','The chair refuses to hear a witness and wants to adjourn immediately.',
      ['Call the chair a coward.','Demand a second witness.','Ask for the refusal and grounds in writing.'],2,'A refusal on paper travels further than any of us. Sometimes the very idea of it gets you what you want.'],
    ['What survives a death','“When one gentleman promises another gentleman something in a letter I like to ask them what’s to become of it when they’re both gone.”','A merchant offers an annual payment for the poor in return for a permanent licence.',
      ['Have the charge entered against the licence.','Get the merchant’s personal seal.','Tell the crowd what he promised.'],0,'His grandchildren can sell the licence. The next purchaser will still have to pay for the soup.']
  ]
]
const lesson='Learn to speak'
const outfit='Speaker’s kit'
const use=(c,tag,fallback)=>c.tagged(tag).find(k=>k!==fallback&&!c.items[k].slot&&
  (c.items[k].value||Infinity)<=6&&!c.items[k].tags.includes('art'))||fallback
const options=[
  ['speechTube',[['metal','iron'],['wood','wood']],3,'Marn shows you how to bend the lip back against the wood so you can press hard and keep speaking. You go to work between trains of carts. The first person to hear you is on the other side of the river.'],
  ['speechCoat',[['cloth','cloth'],['cloth','cloth']],2,'The last seam runs down the centre of the back. When you lift your arms it lies flat. An old woman at the door remarks that at least you won’t have to stand up in court with your shirt sticking out.'],
  ['speechBook',[['paper','cloth'],['ink','ink']],4,'Holt stitches the quires, numbers every leaf, then counts backwards from the last one looking for a mistake. He finds one.']
]
export function stock(c,add){
  const f=c.f
  for(const [item,list,cut,line] of options) {
    const cost={}
    for(const [tag,k] of list) {
      const chosen=c.has(k,(cost[k]||0)+1)?k:use(c,tag,k)
      cost[chosen]=(cost[chosen]||0)+1
    }
    const able=c.rank('craft')>=cut
    if(!able)cost.coin=3
    add('make'+item,'Make a '+c.item(item).name.toLowerCase(),{group:outfit,cost,hours:able?1:3,
      hint:c.item(item).desc+' '+(able?'You know the work.':'Craft '+cut+' saves 3 coin and 2 hours.')},()=>{
      c.give(item)
      c.xp('craft',2)
      c.log(line)
    })
  }
  if(c.has('speechMap')) add('bed','Use the lodging list',{group:outfit,hours:4,hint:'A room, a meal and full health.'},()=>{
    c.heal(c.maxHp)
    c.give('bread')
    c.log('An attic bed with the blankets turned back. In the morning your boots have been greased and moved right up to the grate.')
  })
  if(c.has('speechToken')) add('meal','Redeem a meal token',{group:outfit,cost:{speechToken:1},hint:'Gain bread and fish.'},()=>{
    c.give('fish')
    c.give('bread')
    c.log('The old man at the hatch knows the weight of your token by feel. He passes the fish out wrapped in the bread.')
  })
  if(!f.trades) add('terms','Use your standing on the job',{group:outfit,hours:0,hint:'Opt in to day rates, discounts and commissions won through the committee. Turn off here any time.',disabled:f.verdict==='barred'&&!f.restored?'Make restitution in every district.':''},()=>{
    f.trades=true
    c.log('You put your name on the visiting list. At hiring time and in the Cloth Market people can check your terms.')
  })
  else add('private','Trade as a private person',{group:outfit,hours:0,hint:'Pause committee wages, commissions and discounts.'},()=>{
    f.trades=false
    c.log('You fold the list shut. What you ask for you’ll pay for like any other customer.')
  })
}
export function schoolScene(c){
  const f=c.f
  if(f.menu==='kit') return 'The workshops take ordinary iron, wood, cloth and ink. If you run short they can substitute loose materials. Equip finished work from Character.\n\n'+terms(c)
  if(f.menu==='coach') return 'Take a lesson or use what you know. Two lessons or equivalent experience unlock a speaking voice. Keep one voice active across adventures.\n\n'+seats.map(i=>modes[i]+' · '+grades[fluency(c,i)]+' · '+f.lessons[i]+'/4 lessons · '+got(c,i).length+' credentials'+(f.mode===i?' · active':'')).join('\n')
  if(f.menu==='lesson'){
    const i=f.student
    return teachers[i][0]+' · '+modes[i]+'\n\n'+school[i][f.lessons[i]][1]+'\n\n'+school[i][f.lessons[i]][2]
  }
}
export function coach(c,add){
  const f=c.f
  if(f.menu==='lesson'){
    const i=f.student,n=f.lessons[i],q=school[i][n]
    q[3].forEach((a,j)=>add('answer'+j,a,{group:lesson,hours:0},()=>{
      if(j!==q[4]) return c.log('“That’s a thing you might do. But listen to what I said again.” '+q[1])
      f.lessons[i]++
      c.xp(keys[i],2)
      f.menu='coach'
      c.log(q[5]+'\n\n'+modes[i]+' · '+(n+1)+'/4 lessons.')
      if(n===3)c.mark('voice'+i,'Learnt the language of the '+modes[i].toLowerCase())
    }))
    return
  }
  seats.forEach(i=>{
    const n=f.lessons[i]
    if(n<4) add('learn'+i,modes[i]+' · '+school[i][n][0],{group:lesson,hint:teachers[i][0]+'. Train '+keys[i]+'.'},()=>{
      f.menu='lesson'
      f.student=i
      c.log(teachers[i][1]+' '+school[i][n][1])
    })
    if(f.mode!==i) add('use'+i,'Speak in the '+modes[i]+' voice',{group:'Speaking voice',hours:0,hint:voiceDesc[i],
      disabled:hear(c,i)<2?'Two lessons or credentials needed.':''},()=>{
      f.mode=i
      c.log(teachers[i][0]+' nods. '+voiceDesc[i]+' This stays with you until you change it.')
    })
  })
  if(f.mode!==-1) add('plain','Use your ordinary voice',{group:'Speaking voice',hours:0},()=>{
    f.mode=-1
    c.log('The muscles at the back of your neck relax. No one is waiting for a word.')
  })
  add('credit','Ask what has gone before you',{group:lesson,hours:0},()=>{
    c.log(seats.map(i=>modes[i]+' · '+(knownAs(c,i).join(' / ')||'No credentials yet.')).join('\n')+'\n\nUp to two deeds per language can stand in for lessons.')
  })
}

// Work agreements are voluntary. Nothing here changes a job's hours or
// removes access to paid work. The campaign can change what a day earns.
const jobs=['fish','ore','forge','smelt','spin','bake','salt','oil','wood','herb','wash']
// Agreements remain law. A delegation can refuse to include its advocate
// on its own list without cancelling anyone else's agreement.
function rates(f){
  const open=i=>f.examination[i]!=='pass'&&(f.examination[i]!=='admit'||f.relief[i])
  return {results:f.results.map((v,i)=>open(i)?v:null),charter:open(3)?f.charter:null}
}
export function terms(c){
  const f=rates(c.f),out=[]
  c.f.examination.forEach((answer,i)=>{
    if(answer==='pass')out.push(names[i]+' have struck you off their list.')
    if(answer==='admit'&&!c.f.relief[i])out.push(names[i]+' rates suspended until restitution.')
  })
  if(f.results[0]===0)out.push('Day work pays 2 extra coin.')
  if(f.results[0]===1)out.push('Day work pays 1 extra coin, and 2 more for baking or spinning.')
  if(f.results[0]===2)out.push('Day work at Orr Ferry pays 2 extra coin.')
  if(f.results[1]===0)out.push('Bread, fish and herbs cost 1 less at market.')
  if(f.results[1]===1)out.push('Baking pays a meal token.')
  if(f.results[2]===0)out.push('Rope and cloth cost 1 less.')
  if(f.results[2]===1)out.push('Iron and ink cost 2 less.')
  if(f.charter?.includes(0))out.push('An extra coin on every day job.')
  if(f.charter?.includes(1))out.push('Buy oil for 1 less.')
  if(f.charter?.includes(2))out.push('Delivery and shore work pay 2 coin extra.')
  if(f.charter?.includes(3))out.push('A 2 coin commission with every signed edition sold or paid flyting won.')
  return (c.f.trades?'Using the list. ':'Private terms. ')+(out.length?out.join(' '):'No agreements yet.')
}
export function rate(c) {
  if(!c.f.trades)return
  const f=rates(c.f)
  return a=>{
    let cut=0
    if(f.results[1]===0&&['buy:bread','buy:fish','buy:herb'].includes(a.id)) cut=1
    if(f.results[2]===0&&['buy:rope','buy:cloth'].includes(a.id)) cut=1
    if(f.results[2]===1&&['buy:iron','buy:ink'].includes(a.id)) cut=2
    if(f.charter?.includes(1)&&a.id==='buy:oil') cut=1
    if(cut&&a.cost.coin>1){
      a.cost.coin=Math.max(1,a.cost.coin-cut)
      a.hint+=' Day committee rate.'
    }
    const n=wages(f,a.id)
    if(n>0)a.hint+=' Committee rate +'+n+' coin.'
    if(a.id==='bake'&&f.results[1]===1)a.hint+=' Includes a meal token.'
  }
}
function wages(f,id){
  let n=0
  if(jobs.includes(id)) {
    if(f.results[0]===0)n+=2
    if(f.results[0]===1)n+=['bake','spin'].includes(id)?3:1
    if(f.results[0]===2&&id==='fish')n+=2
    if(f.charter?.includes(0))n++
  }
  if(f.charter?.includes(2)&&['deliver','song:pearl','song:shape','song:salt','song:wood','song:iron'].includes(id))n+=2
  return n
}
export function paid(c,a,old){
  if(!c.f.trades)return
  const f=rates(c.f)
  let n=wages(f,a.id)
  if(f.charter?.includes(3)&&(a.id==='stage:sell'||(a.id.startsWith('song:jab')||a.id==='song:spite')&&(old.bag.coin||0)<c.count('coin')))n+=2
  if(n)c.give('coin',n)
  const food=a.id==='bake'&&f.results[1]===1
  if(c.f.verdict==='delegate'&&jobs.includes(a.id)&&++c.f.workdays%4===0){
    c.give('speechToken')
    c.log('For your fourth day on the list, a meal token from the committee.')
  }
  if(food)c.give('speechToken')
  if(n||food)c.log('Under the day agreement you also take '+[n?n+' coin':'',food?'a meal token':''].filter(Boolean).join(' and ')+'.')
}
