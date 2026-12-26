import {weather} from '../weather/climate.mjs'
import {paths} from './stations.mjs'
import {roadNames} from './debate.mjs'
import {current,clamp,name} from './board.mjs'

// An interpretation of a route stays in the journal, a way of life is an
// independent choice. A naturalist can keep a vigil and a devout person
// can work accounts. Charges accrue only while practicing that way.
const practice={
  hearth:['House visitor',{heart:1,warmth:1},'Finish an outside turn with more bread or fish.','Provide a hot meal · heal 8 and make 2 rations','You lay the dishes on the bed instead of asking the sick man to get up. A thick soup, black bread, a cup of beer that has had a hot poker in it. You eat some yourself.'],
  steps:['Intercessor',{speech:2,guard:1},'Earn Blade or Heart experience outside the hospice.','Write two witness sheets and earn 2 Heart','When you have heard both of their accounts they sit together in the doorway. One has her foot outside, as if ready to leave. It is an hour before either of them stirs.'],
  flour:['Day laborer',{craft:1,haul:2},'Spend two hours or more on one outside job. Rest and Wait never count.','Call in a debt of labor · choose timber, cloth or coin','A cart arrives with three workers clinging to the back. You wash up together before the day’s accounting.'],
  coal:['Reader to the blind',{lore:1,focus:2},'Spend ink or oil, or earn Lore outside the hospice.','Give a lesson · learn 3 XP in any skill','You sit with your backs against the wall, the book on your knees. Halfway through a paragraph the listener interrupts. You have missed the point entirely. She takes you back three pages.'],
  ridge:['Winter walker',{wild:1,warmth:2},'Travel an ordinary road in bad weather or between 19 and 05.','Set a warm camp · heal fully, make two dressings','You find a place the width of two sleepers where the air is still. A little smoke collects under the branches. Someone has made a pillow out of a roll of bandages.'],
  salt:['Fellow of the widows',{sail:2,guile:1},'Lose coin net, including purchases, outside the hospice.','Draw a pension · 6 coin, or feed and protect a local ward','Four households kept this money for a rainy day. There has been some argument at the paying house about the definition of rain. The wives have carried the motion.']
}
const describe=k=>Object.entries(practice[k][1]).map(([s,n])=>'+'+n+' '+s).join(', ')+'. '+practice[k][2]+' Four such acts earn a use. '+practice[k][3]+'.'
export function bonuses(c) {
  return c.f.way?practice[c.f.way][1]:undefined
}
export function observe(c,a,prev) {
  const f=c.f
  if(c.at!==prev.at) {
    f.door=''
    f.pack=''
    f.station=false
  }
  if(a.id.startsWith('pilgrim:')||!f.way||f.count>=8||['rest','wait'].includes(a.id))return
  const w=f.way
  const earned=id=>c.state.xp[id]>prev.xp[id]
  const gain=id=>c.count(id)>(prev.bag[id]||0)
  let ok=false
  if(w==='hearth')ok=gain('bread')||gain('fish')
  if(w==='steps')ok=earned('heart')||earned('blade')
  if(w==='flour')ok=a.hours>=2&&!a.scheduled
  if(w==='coal')ok=a.cost.ink||a.cost.oil||earned('lore')
  if(w==='salt')ok=c.count('coin')<(prev.bag.coin||0)
  if(w==='ridge'&&a.id.startsWith('go:')){
    const sky=weather(c,prev.at,prev.hour)
    ok=sky.wet||sky.frost||sky.heat||sky.fog||prev.hour%24>=19||prev.hour%24<=5
  }
  if(ok) {
    f.count++
    if(f.count%4===0)c.log(practice[w][0]+' · '+f.count/4+' uses ready in your road book.')
  }
}
function apply(c,add) {
  const f=c.f,w=f.way,group='Practice',need=f.count>=4?'':'Need four acts of service'
  function use(id,label,effect) {
    add('use'+id,label,{group,disabled:need,hours:1},()=>{
      f.count-=4
      c.log(practice[w][4]);effect()
    })
  }
  switch(w){
    case 'hearth':use('meal',practice[w][3],()=>{c.heal(8);c.give('pgLoaf',2)});break
    case 'steps':use('page',practice[w][3],()=>{c.xp('heart',2);c.give('pgPage',2)});break
    case 'flour':
      for(const [k,n] of [['wood',4],['cloth',3],['coin',7]])use(k,'Collect '+n+' '+k,()=>c.give(k,n))
      break
    case 'coal':
      for(const k of Object.keys(c.state.xp))use(k,'Teach '+k+' (+3 XP)',()=>c.xp(k,3))
      break
    case 'ridge':use('camp',practice[w][3],()=>{c.heal(c.maxHp);c.give('pgSalve',2)});break
    case 'salt': {
      const d=current(c)
      use('pension','Draw 6 coin',()=>c.give('coin',6))
      if(d)use('widow','Feed and protect this district (−2 want, −2 fear)',()=>{
        d.want=clamp(d.want-2);d.fear=clamp(d.fear-2)
        d.fed=d.peace=true
      })
    }
  }
}
export function wayStatus(f) {
  return f.way?practice[f.way][0]+' · '+f.count+'/8 acts. '+describe(f.way):''
}
const point=(f)=>paths[f.route.k].places[f.route.i]
const canMeet=r=>r.startedWith&&!r.friend&&!r.metAgain
// A walk with one stop of each kind leaves a question for the local meeting.
// walks[k] keeps all readings, so a second trip cannot erase a pending return.
const questions={
  hearth:'The cook can have a bed as long as she can work. Two girls carry her to the stove on a stool. “How many winters,” one asks, “before she can lie down?”',
  steps:'The woman who paid to bring the prisoners home has kept every ticket. She deals them out in four rows of eleven. One left in her hand. “And who pays for the man on the other end of the rope?”',
  flour:'A tenant lays an old survey across the table. Where the mill race ought to be, two fine lines run through the orchard. “What do you suppose the lord owes us for closing a public road?”',
  coal:'A widow draws a wick in the margin of the pay book for every day her husband’s lamp burned. Two wicks hang off the end of the last entry. “Who drew the money for those days?”',
  ridge:'The tailor has a mouthful of pins. He is trying to put the names back in the coats. “I could send a rider to every camp,” he says. “Would anybody speak to a man in a stolen coat?”',
  salt:'One clerk has written DROWNED on the receipt. Another has crossed it out and written OWING. The wife turns the paper over. “Where do I put the day he came home?”'
}
const unanswered=c=>Object.keys(c.f.walks).filter(k=>c.f.walks[k].includes(4)&&!c.done('pilgrim:return'+k))
export const returns=c=>unanswered(c).map(k=>roadNames[k]+' · open the road book at '+c.place(paths[k].ward).name+' to answer a question.')
function settle(c,add,k){
  const d=current(c),group=roadNames[k]
  add('returnfile','Call the witnesses back',{group,hours:6,disabled:c.done('pilgrim:living'+k)?'The testimony is already on file.':'',hint:'Settle the question. Establish permanent standing in this ward.'},()=>{
    c.mark('return'+k,'Reopened the record on '+roadNames[k])
    c.mark('living'+k,'Found living witnesses on '+roadNames[k])
    c.log(paths[k].finding+' The findings enter the rolls at '+name(c.at)+'.')
  })
  add('returnwork','Leave the names out and organize relief',{group,hours:4,disabled:d.fed&&d.peace?'Already fed and protected this term.':'',hint:'Settle the question. Feed and protect this ward for the term. No new public record.'},()=>{
    c.mark('return'+k,'Kept the confidence of '+roadNames[k])
    if(!d.fed)d.want=clamp(d.want-1)
    if(!d.peace)d.fear=clamp(d.fear-1)
    d.fed=d.peace=true
    c.log('You turn the page over. One column for the kitchen, one for the watch. All afternoon people come in to make a cross. A man asks whether he can put his in both columns. The clerk lends him a ruler.')
  })
}
function relief(p,answers=[]){
  const count=i=>Math.min(2,answers.filter(a=>a===i).length)
  return 'At journey’s end · '+name(p.ward)+' · rites protect ('+count(0)+'/2), practical stops feed ('+count(1)+'/2), research establishes local standing ('+count(2)+'/2).'
}
function effort(c) {
  const w=weather(c)
  const cold=Number(w.frost&&c.trait('warmth')<2)
  const wet=Number(w.wet&&c.trait('rain')<2)
  const heat=Number(w.heat&&c.rank('wild')<3)
  const steep=Number(['high','red','frost','pass','fell','under'].includes(c.at)&&c.trait('haul')<2)
  return {w,n:1+cold+wet+heat+steep}
}
export function routeStatus(c) {
  const f=c.f,r=f.route
  if(!r)return
  const [at,title]=point(f)
  const p=paths[r.k]
  return roadNames[r.k]+' · '+r.i+'/4 · next '+title+' at '+c.place(at).name+'. Strain '+r.load+'/6. '+(r.friend?p.companion+' · trust '+r.trust+'/3. ':canMeet(r)?'You can wait for '+p.companion+' at a stop. ':'')+'Use the road book to rest, dress wounds or turn back.'
}
export function roadScene(c){
  const f=c.f,r=f.route
  if(r&&f.station) {
    const [,title,desc]=point(f),{w,n}=effort(c)
    return title+' · '+w.kind+', '+w.temp+'° · '+n+' strain · carrying '+r.load+'/6.\n'+relief(paths[r.k],r.answers)+'\n\n'+desc+(r.friend?' '+paths[r.k].companion+' waits nearby. Trust '+r.trust+'/3.':'')
  }
  if(f.pack==='book')return [routeStatus(c),wayStatus(f),...unanswered(c).filter(k=>paths[k].ward===c.at).map(k=>questions[k])].filter(Boolean).join('\n\n')
  if(f.pack==='ways')return 'Choose a practice. It changes your traits while active. Outside work builds up to two uses. Changing or leaving loses accumulated uses.'
}
export function roadBook(c,add) {
  const f=c.f,r=f.route
  if(!r&&!Object.keys(f.walks).length)return
  const group='Road book'
  if(!f.pack)add('book','Open your road book'+(f.way?' · '+f.count+'/8':''),{group,hours:0,hint:'Practice a way of life, use earned gifts or rest on pilgrimage.'},()=>{
    f.pack='book';c.log(roadScene(c)||'On the blank side of the itinerary somebody has set out a list of occupations.')
  })
  else {
    add('put','Put away the road book',{group,hours:0},()=>{f.pack='';c.log('You do up the little clasp.')})
    if(f.pack==='ways') {
      for(const k of Object.keys(f.walks))if(k!==f.way)add('way'+k,practice[k][0],{group:'Ways of life',hours:0,hint:describe(k)},()=>{
        f.way=k;f.count=0;f.pack=''
        c.log('You make a little alteration to the way you introduce yourself. '+wayStatus(f))
      })
      if(f.way)add('retire','Leave your practice',{group,hours:0,hint:'Remove bonuses and clear stored work.'},()=>{
        f.way='';f.count=0;f.pack='';c.log('You send word to the ordinary houses along your route. Please strike out the occupation after my name.')
      })
    } else {
      if(Object.keys(f.walks).length)add('ways','Choose or leave a way of life…',{group,hours:0},()=>{
        f.pack='ways'; c.log(roadScene(c))
      })
      if(f.way)apply(c,add)
      for(const k of unanswered(c))if(paths[k].ward===c.at)settle(c,add,k)
      if(c.hp<c.maxHp)add('dress','Bind a wound (+7 health)',{group,hours:0,cost:{pgSalve:1}},()=>{
        c.heal(7);c.log('You undo the little roll. It takes the full length and a scrap of thread to make it hold.')
      })
      if(r) {
        if(r.load)add('roadrest','Lay out your mat',{group,hours:4,hint:'Remove all road strain. Time alone and ordinary Rest do not change it.'},()=>{
          r.load=0;c.log('You work the knots out of your legs with the flat of your hand. After a time it is possible to stand upright again.')
        })
        if(r.load||r.friend&&r.trust<3)add('lunch','Break for a meal',{group,hours:1,cost:{pgLoaf:1},hint:'Remove three strain and earn a companion’s trust (up to three).'},()=>{
          r.load=Math.max(0,r.load-3)
          if(r.friend)r.trust=Math.min(3,r.trust+1)
          c.log('You shake the crumbs into your palm. Each one has taken a little of the taste of the onion.')
        })
        add('withdraw','Turn back from this route',{group,hours:0,hint:'Lose these stops, stay here. Start any route at the hospice.'},()=>{
          f.route=null;f.pack='';f.station=false
          c.log('The carrier takes your letter back to the hospice. You have no appointments to keep.')
        })
      }
    }
  }
}
export function gateScene(c) {
  const f=c.f
  if(f.route)return routeStatus(c)
  if(f.chosen) {
    const p=paths[f.chosen]
    return p.intro+'\n\n'+p.places.map(([k])=>c.place(k).name).join(' → ')+'. '+p.companion+' · '+p.desire+'\n\n'+relief(p)+' '+p.boon+' Opens '+practice[f.chosen][0]+' in the road book.'
  }
  return 'Each road calls at four places in order. Read an itinerary, take your share of the rations and invite someone with a reason to go. The first completion gives equipment and opens a new practice anywhere. '+Object.keys(f.walks).length+'/6 walked.'
}
export function itineraries(c,add) {
  const f=c.f,group='Itineraries'
  if(f.route)return
  if(f.chosen) {
    const k=f.chosen,p=paths[k]
    for(const friend of [false,true])add(friend?'together':'alone',friend?'Invite '+p.companion:'Walk alone',{group,hours:1,hint:friend?'A rushed stop costs trust. Share meals or spend time to bring the traveler all the way.':'An unaccompanied walker can cross a stage quickly without losing trust.'},()=>{
      f.route={k,friend,startedWith:friend,trust:2,i:0,load:0,answers:[]}
      f.chosen=''
      if(!f.bagged){c.give('pgLoaf',2);f.bagged=true;c.log('Two rations for the first journey, on the house.')}
      c.log(p.intro+'\n\n'+routeStatus(c))
    })
    add('different','Read another road',{group,hours:0},()=>{f.chosen='';c.log(gateScene(c))})
  } else for(const [k,p] of Object.entries(paths))add('road'+k,roadNames[k]+(f.walks[k]?' ✓':''),{group,hours:0,hint:p.places.map(([at])=>c.place(at).name).join(' → ')+'. '+practice[k][0]+'.'},()=>{
    f.chosen=k;c.log(gateScene(c))
  })
}
function arrive(c,r) {
  const f=c.f,p=paths[r.k],k=r.k
  const witness=r.answers.filter(n=>n===2).length
  const count=r.answers.filter(n=>n===0).length
  const practical=r.answers.filter(n=>n===1).length
  const reading=r.answers.every(n=>n===3)?2:witness>=2?3:count>=2?0:practical>=2?1:new Set(r.answers).size===4?4:5
  if(!f.walks[k]) {
    c.mark(k,'Walked '+roadNames[k])
    c.give(p.gift)
    c.log('The old walkers leave you '+c.item(p.gift).name+'. '+p.boon+' Practice as a '+practice[k][0]+' through the road book.')
  }
  f.walks[k]=[...new Set([...(f.walks[k]||[]),reading])]
  if(reading===4)c.log(questions[k]+(c.done('pilgrim:return'+k)?' The district remembers your answer.':' Open your road book at '+c.place(p.ward).name+' to answer at the local meeting.'))
  else if(reading===5)c.log('The clerk turns back to '+p.places[r.answers.indexOf(3)][1]+'. “Just the name?” You nod. She folds the page to leave room for another hand.')
  else c.log(reading===3?p.finding:reading===2?p.silent:!r.friend&&reading===0&&p.alone?p.alone:p.finish[reading])
  const d=f.towns[p.ward]
  if(count>=2&&!d.peace){
    d.peace=true;d.fear=clamp(d.fear-1)
    c.log('The walkers take the watch at '+name(p.ward)+'. Protected this term. Fear '+d.fear+'.')
  }
  if(practical>=2&&!d.fed){
    d.fed=true;d.want=clamp(d.want-1)
    c.log('The people you helped send a cart of provisions to '+name(p.ward)+'. Fed this term. Want '+d.want+'.')
  }
  if(r.friend) {
    c.log(p.stays)
    if(c.mark('with'+k,'Brought '+p.companion+' all the way')){
      c.give('pgPage',2); c.xp('heart',3)
      c.log('Your companion leaves two sheets of testimony with you.')
    }
  }
  if(witness>=2) {
    if(c.mark('living'+k,'Found living witnesses on '+roadNames[k]))
      c.log('The findings enter the rolls at '+name(p.ward)+'. You have permanent standing there for pledges and the lodgers’ case.')
    c.give('pgTaper',3)
    c.log('A return party is already setting out to check the old accounts against what you saw. They give you three lights for the road.')
  }
  if(Object.keys(f.walks).length===6)c.mark('all','Walked the six roads of the poor')
  f.route=null;f.pack=''
}
export function station(c,add) {
  const f=c.f,r=f.route
  if(!r)return
  const [at,title,desc,left,ltext,right,rtext,marks,testimony,ttext]=point(f)
  if(c.at!==at)return
  const group=roadNames[r.k]
  if(!f.station) {
    add('stop','Stop at '+title,{hours:0,group,hint:'Read the account and choose how to keep this station.'},()=>{
      f.station=true;c.log(desc)
    })
    return
  }
  const {n}=effort(c)
  const friend=r.friend
  if(canMeet(r))add('reunite','Wait for '+paths[r.k].companion+' on the long road',{group,hours:6,cost:{pgLoaf:2},hint:'Share supper. Once this walk, bring your companion back at one trust and remove three strain.'},()=>{
    r.friend=true;r.trust=1;r.metAgain=true;r.load=Math.max(0,r.load-3)
    c.log(paths[r.k].wait+' '+routeStatus(c))
  })
  function option(id,label,hours,amount,index,hint,text,trust=0) {
    add('keep'+id,label,{group,hours,hint:amount+' strain. '+hint+(trust<0&&friend?' Lose one trust. At zero your companion leaves.':''),disabled:r.load+amount>6?'Rest or eat through your road book':''},()=>{
      r.answers.push(index);r.i++;r.load+=amount;f.station=false
      if(index<3)c.xp(['heart','craft','lore'][index],2)
      c.log(text)
      if(r.friend) {
        r.trust=Math.min(3,r.trust+trust)
        if(!r.trust) {
          c.log(paths[r.k].companion+' waits for you to finish, then folds up a letter and puts it in your hand. “Tell them I’ll come the long way round.” You are traveling alone now.')
          r.friend=false
        }
      }
      if(r.i===4)arrive(c,r)
      else c.log(routeStatus(c))
    })
  }
  option('rite',left,c.rank('heart')>=4?1:3,n,0,'Observe the old custom. Heart 4 saves two hours.',ltext)
  option('hand',right,2,Math.max(1,n-Number(c.rank('craft')>=3)),1,'Take practical action. Craft 3 reduces strain above one.',rtext)
  option('fast','Pass in silence',0,0,3,'Record only the name.','You scratch the name of the place in the margin of your little book. Behind you someone has begun a long account in a carrying voice.',-1)
  if(marks.split(' ').some(k=>c.done(k)))option('proof',testimony,1,0,2,'Use your own experience. Gain trust and a lesson in Lore.',ttext,1)
  if(c.rank('lore')>=5||c.trait('focus')>=3)option('study','Compare the two oldest accounts',3,0,2,'Lore 5 or Focus 3. Gain trust and a lesson in Lore.',paths[r.k].archive[r.i],1)
}
