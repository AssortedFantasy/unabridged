import {names,lives,skills,trades,roll,qualified,earn,wages,weatherAt,exposure,yardMenu,material} from './night.mjs'
import {subjects} from './common.mjs'

// Every contract is also a lesson. Each apprentice can take a turn in each
// trade. A teacher can correct a demonstration without taking over the job.
// The apparent goal and the client's private request are often different.
export const calls=[
  {name:'The apprentice’s room',person:'Willa',starter:'A cabinet maker has lost her place, with six weeks of her indenture to run. Her employer says her tools must stand good for the room.',
    wish:'“My father made the saw. It goes home with me.”',need:[3,1,1],extra:[0,0,2],gear:'wood',favourite:0,
    lines:['The key is in a bowl with the keys of the other six workers. You call them out to identify their own.','You lay a place for Willa at the corner table. She eats half the bread and puts the rest between the folds of her apron.','An old inventory in the hanging press describes the notch in the handle. A little half moon.'],
    saved:'At the door Willa checks the saw against her thumb. At home her father will make the same gesture, in the same place.',basic:'The cabinet maker surrenders the room. The saw remains in the shop. The next apprentice is handed it on Saturday.',lost:'A neighbour lets Willa sleep in the parlour. She gets her tools back by agreeing to an extra winter.'},
  {name:'The soup ticket',person:'Mara',starter:'There is flour in the warehouse for a fortnight. The relief office insists on a ticket for each household. Eight families share a single house number.',
    wish:'“Do we really have to put all our names on the door?”',need:[1,4,1],extra:[2,0,1],gear:'grain',favourite:1,
    lines:['A clerk brings out an unused book of meal tickets. The county stamp on the cover is still quite clear.','In the yard a row of pots is strung over an open fire. The bottoms are all at different heights.','You ask people to count the children who slept in their bed last night. A woman sends to the next landing to check.'],
    saved:'The tickets say one adult, one child, one more. Nobody puts down a name. Mara comes last and the soup is still hot.',basic:'Every family gets a ticket. The rent collector pays a visit to each of the new names on the door.',lost:'Only one pot comes back from the yard. Mara waters it down, twice.'},
  {name:'The widow’s plate',person:'Hay',starter:'The coroner put the wrong address in his report. A stranger has been sent the death notice. Hay’s landlord says he will give her a day to find her husband alive.',
    wish:'“His other wife is here. Can we see him together?”',need:[1,1,4],extra:[1,2,0],gear:'cloth',favourite:2,
    lines:['The porter lets you in at the back of the building. There is a whole corridor of people waiting for a door to open.','You borrow a second clean cup for the second visitor and find a stool to go with it.','On the underside of a pewter plate an address is stamped backwards. It prints cleanly on a piece of soft bread.'],
    saved:'One woman tells the other where to look for the little scar. They stay sitting side by side long after the body is carried away.',basic:'The report is corrected. The porter only has authority to let one woman in.',lost:'Hay leaves her things at the corner and takes the long road to her sister’s house. In the morning a man from the court asks for her there.'},
  {name:'Seven rooms of smoke',person:'Mel',starter:'A dye vat has caught fire. The upper rooms are empty except for an old woman whom the landlord has reported to the insurance office as a piece of machinery.',
    wish:'“My little press has two handles. There’s another woman on it at night. Find her.”',need:[5,2,1],extra:[0,1,2],gear:'metal',favourite:0,
    lines:['From the roof above you can see both alleys and the carts jammed wheel to wheel between them. A ladder on its side makes a good bridge.','The hot washhouse is empty. You put the people who came out in their shirts between two rows of drying sheets.','A second pair of wooden shoes sits just out of reach of the heat. Someone has written a date and a name above each peg.'],
    saved:'Both women turn up at the inquest. The insurance clerk asks if there is another copy of the policy. There is.',basic:'Mel is safe. The official account of the fire says a single machine was lost.',lost:'Mel spends three nights on a kitchen floor before the landlord will pay for a bed. The press is back in use by noon.'},
  {name:'A line of children',person:'Mick',starter:'The last ferry of the day put a party of schoolchildren down on the wrong bank. A man claims to be their master but cannot tell you the names of the smallest three.',
    wish:'“My mam will come looking at the old landing. Could somebody stay there?”',need:[2,4,3],extra:[2,1,0],gear:'food',favourite:1,
    lines:['The gangway is hauled back across both decks. A boatman volunteers to make another trip.','There is an apple for every child. The older ones cut them up into quarters and keep an eye on the knives.','You get the older children to draw a picture of the walk to school. In every drawing there is a little man with a red cap at the same bend.'],
    saved:'Mick’s mother is halfway down the old landing before she sees you. “Have you got him?” she says. You have never heard a voice so level.',basic:'Mick is in a bed by nine. His mother goes from landing to landing looking for him until morning.',lost:'They are all accounted for in the end. It is two days before anybody can get a straight answer about the man who took them over.'},
  {name:'The debt behind the gate',person:'Vetch',starter:'Three generations of one family have cleaned the stairs of the prison in return for the release of a man who has been dead for thirty years.',
    wish:'“There’s a scrape on the wall for every year. I’d like them to see what a year looks like.”',need:[4,2,4],extra:[1,0,3],gear:'paper',favourite:2,
    lines:['You prop the wicket with a mop handle. A warder who used to work here under the same terms brings out his old certificate.','A woman from the neighbourhood association brings lunch to the people who have been standing at the wicket since first light.','You put tracing paper against the wall and run the end of a candle down the length of it. Every year comes out in white.'],
    saved:'The rubbings are laid out down the steps of the office. It takes the superintendent almost a minute to walk to the door. Vetch times him.',basic:'The obligation ends at once. The superintendent has the steps scrubbed that night and the wall washed over with lime.',lost:'There is no agreement. Vetch tells his daughter to go and look for another job. He can manage the stairs himself.'}
]
const required=(b,extra)=>b.need.map((n,i)=>n+(extra?b.extra[i]:0))
const enough=(g,b,extra)=>required(b,extra).every((n,i)=>n<=g.net[i])
const need=v=>v.map((n,i)=>trades[i]+' '+n).join(' • ')
const diff=(g,b)=>required(b,true).map((n,i)=>Math.max(0,n-g.net[i]))
const lead=c=>c.f.yard.lesson
const faculty=['Malva','Odo','Kit']
const affinity=['gaol','soup','wake']
// The college keeps its marks. An appointed pupil can instead sign a
// working qualification for the one trade their teacher never passed.
const examiner=(f,i,k)=>{
  const p=f.yard.people[i]
  return !f.qualified.includes(affinity[k])&&p.job&&p.trust>=3&&p.skill[k]>=4
}
const lessons=[
  '“Who gets the key?” You name the porter. Your examiner closes your hand over the teeth. “Now try getting out again, with him off sick.” You ask for a second key to be left with the household.',
  'You stir the pot and call out the number of portions. Your examiner puts down a little bowl. “And the person who did the stirring?” You count again.',
  'You have left a space beside the witness’s name. Your examiner runs a finger down it. “Is that for what they said or what you understood?” You rule the space into two columns.'
]
const core=['sight','focus','speech']
const grade=(c,k)=>Math.floor((c.rank(skills[k])+c.trait(core[k]))/3)
const former=(f,k)=>f.bond[[2,3,0][k]]>=3
function maxHours(c,w){
  const y=c.f.yard
  return 7+Number(y.room.includes(3))+Number(y.mentor===1)-exposure(c,w)
}
const subsidy=y=>y.charter==='college'?2:0
function bill(y,b,g){
  const grade=enough(g,b,true)?2:enough(g,b,false)?1:0
  const union=y.charter==='tenants',wages=g.team.length
  const rent=union&&!grade?0:2
  const fee=grade?(grade===2?8:6)+2*Number(y.room.includes(2))+2*Number(union):union?wages:2
  const delta=fee-rent-wages-subsidy(y)
  return {grade,delta,text:'Fee '+fee+' − rent '+rent+' − wages '+wages+(subsidy(y)?' − college 2':'')+' = '+delta+' school coin.'}
}
function close(c,b,g) {
  const f=c.f,y=f.yard,{grade:n,delta,text}=bill(y,b,g),done=n>0,full=n===2
  const fresh=!y.book.some(r=>r.id===g.id)
  y.balance+=delta
  c.log([b.lost,b.basic,b.saved][n])
  if(done&&fresh)y.petition+=n
  if(done&&fresh)c.xp(skills[b.favourite],n)
  g.team.forEach(i=>{
    const p=y.people[i],k=g.talent[i]
    if(k!==undefined){
      if(!p.worked.includes(g.id)){
        p.worked.push(g.id);p.skill[k]=Math.min(6,p.skill[k]+1)
        c.log(names[i]+' keeps the case for a reference. '+trades[k]+' +1.')
      }
      if(full)earn(y,i,1)
    } else c.log(names[i]+' was present but did no work. No reference.')
  })
  // The receipt follows the people who did the work, even if an idle
  // classmate later receives an appointment.
  y.book.push({id:g.id,grade:n,team:g.team.slice(),workers:g.team.filter(i=>g.talent[i]!==undefined)})
  if(g.exam){
    const {i,k}=g.exam
    if(full){
      f.qualified.push(affinity[k])
      c.mark('nightpass','Qualified in '+subjects[affinity[k]]+' under '+names[i])
      c.xp(skills[k])
      c.log(names[i]+' draws a careful line through the word “pupil” on the form. Underneath, in the same small hand, “examiner”. You can take '+subjects[affinity[k]]+' work at Orr Ferry.')
    }else c.log(names[i]+' puts the pen away. “They asked us for something else as well.” You can try for the qualification on another call.')
  }
  y.lesson=null;y.planned=-1;yardMenu(y)
  c.log(text+' Cash '+y.balance+'.'+(y.balance<0?' Clear the arrears before another call. Take paid shifts at the desk.':''))
  if(full&&fresh)c.mark('voice'+g.id,'Honoured '+b.person+'’s private request')
  if(y.book.length===3)c.log('People are asking what became of the first students. When you have appointed at least two, there will be letters.')
}
function worth(c,p,k,b){
  const f=c.f,y=f.yard,g=y.lesson
  return p.skill[k]+1+Number(k===1&&y.room.includes(1))+Number(y.mentor===[2,3,0][k]&&former(f,k))+Number(g.coach===k)+Number(g.coach===k&&g.id===5&&c.done('bar:silk'))
}
function work(c,g,amount,k,hours) {
  g.net[k]+=amount;g.time-=hours;g.coach=-1;g.offer=null
  if(g.time===0)c.log('The doors are closing. There is time to file the account.')
}
const teamLabel=g=>g.team.map(i=>names[i]).join(' and ')
export function callsScene(c){
  const f=c.f,y=f.yard,g=y.lesson
  if(g){
    const b=calls[g.id],r=diff(g,b)
    return b.name+' • '+teamLabel(g)+' • '+g.time+' hours left\n'+b.starter+'\n'+b.person+' • '+b.wish+'\n\nDone • '+need(g.net)+'\nMinimum • '+need(b.need)+'\nWith the request • '+need(required(b,true))+'\n\n'+(enough(g,b,true)?'All requests met.':enough(g,b,false)?'The basic job is done. Still needed • '+need(r):'Reach the minimum in all three trades.')+' Each student can try each trade once. At least one pupil must work to file.\n'+g.team.map(i=>names[i]+' • '+(g.talent[i]===undefined?'idle':y.people[i].worked.includes(g.id)?'returning worker':'reference in '+trades[g.talent[i]])).join(' / ')
  }
  if(y.planned===-1){
    const w=weatherAt(c)
    return 'Staff two people at most. They earn one coin each. Room rent is two. '+(subsidy(y)?'College share two. ':'')+(y.charter==='tenants'?'Union fees 8 or 10. On failure the union waives rent and covers wages.':'Base fees 2, 6 or 8 depending on the result.')+'\n\nLorn • '+w.kind+', '+w.temp+' °C. '+maxHours(c,w)+' case hours.'+(exposure(c,w)?' Lost time in bad weather. Wear rain or warmth gear or improve the rooms.':'')+'\n\nCases may be repeated for other pupils. Only new cases build public trust.'
  }
  const b=calls[y.planned]
    const missed=affinity.findIndex(k=>!f.qualified.includes(k))
    return b.starter+'\n'+b.wish+'\n\nMinimum • '+need(b.need)+'\nWith the request • '+need(required(b,true))+'\n\nChoose one or two people. '+(y.work.map(i=>names[i]).join(', ')||'No one selected')+'. Each worker may try each trade once.'+
      (missed<0?'':'\n\nYou can still qualify in '+subjects[affinity[missed]]+'. Let an appointed pupil with trust 3 and '+trades[missed]+' 4 work that trade before you demonstrate it. Take their practical immediately, then meet the private request.')
}
export function cases(c,add) {
  const f=c.f,y=f.yard,g=y.lesson
  if(!g){
    if(y.planned===-1){
      calls.forEach((b,i)=>{
        const grades=y.book.filter(e=>e.id===i).map(e=>e.grade)
        add('filework'+i,b.name+(grades.length?' • '+['unresolved','basic','full'][Math.max(...grades)]:''),{group:'Current calls',hours:0,hint:need(b.need),disabled:!roll(y).length?'Recruit a pupil.':y.balance<0?'Pay off the arrears.':''},()=>{
          y.planned=i;y.work=[];c.log(b.starter)
        })
      })
      return
    }
    roll(y).forEach(i=>{
      const p=y.people[i],on=y.work.includes(i)
      const licence=affinity.find((_,k)=>examiner(f,i,k))
      add('signon'+i,(on?'Release ':'Send ')+names[i],{group:'Team',hours:0,hint:'Release / Kitchen / Witness '+p.skill.join('/')+(licence?' • can examine you in '+subjects[licence]+'.':'')+(p.worked.includes(y.planned)?' • already served this case.':''),disabled:!on&&y.work.length===2?'Only two people.':''},()=>{
        if(on)y.work=y.work.filter(j=>j!==i)
        else y.work.push(i)
        c.log(names[i]+(on?' stays in the office.':' puts on a coat.'))
      })
    })
    add('beginwork','Go to work',{group:'Team',hours:1,hint:maxHours(c,weatherAt(c))+' case hours. Weather locks when you start.',disabled:!y.work.length?'Choose a pupil.':y.balance<0?'Clear arrears.':''},()=>{
      y.lesson={id:y.planned,time:maxHours(c,weatherAt(c)),team:y.work.slice(),used:[],net:[0,0,0],talent:{},coach:-1,shown:[],supplied:false}
      c.log(calls[y.planned].wish)
    })
    add('newwork','Look at another case',{hours:0,group:'Team'},()=>{y.planned=-1;c.log('You put the file back.')})
    return
  }
  const b=calls[g.id]
  if(g.time>0){
    g.team.forEach(i=>{
      const p=y.people[i]
      trades.forEach((t,k)=>{
        const key='job'+i+k
        if(g.used.includes(key))return
        const amount=worth(c,p,k,b)
        const offer=examiner(f,i,k)&&!g.shown.includes(k)&&g.time>=2
        add('yard'+key,names[i]+' • '+t+' +'+amount,{hours:1,group:'On the job',hint:(g.talent[i]===undefined&&!p.worked.includes(g.id)?'Their reference will be in '+t+'. ':'')+'One case hour.'+(offer?' Follow with a practical to qualify in '+subjects[affinity[k]]+'.':'')},()=>{
          g.used.push(key);g.talent[i]??=k;work(c,g,amount,k,1)
          c.log(names[i]+' • '+b.lines[k])
          if(offer)g.offer={i,k}
        })
      })
    })
    if(g.offer){
      const {i,k}=g.offer
      add('sitnight','Sit '+subjects[affinity[k]]+' under '+names[i],{hours:1,group:'A working practical',hint:'Use your demonstration for +2 '+trades[k]+'. Meet the private request to qualify. Taking another task first closes this opening.'},()=>{
        g.shown.push(k);work(c,g,2,k,1);g.exam={i,k}
        c.log(lessons[k]+' '+names[i]+' will sign if you can meet the private request.')
      })
    }
    trades.forEach((t,k)=>{
      if(g.shown.includes(k))return
      const n=1+Number(f.qualified.includes(affinity[k]))+Math.min(3,grade(c,k))+Number(y.people.some(p=>p.job&&p.trust>=3&&p.skill[k]>=4))
      add('teach'+k,'Demonstrate '+t+' +'+n,{hours:1,group:'Teaching',hint:'One hour. Improve the next student’s '+t+' by one. Uses '+skills[k]+' and '+core[k]+'.'},()=>{
        g.shown.push(k);work(c,g,n,k,1);g.coach=k;c.log('You show the class how to begin. '+b.lines[k])
      })
    })
    if(!g.supplied){
      const stuff=material(c,[b.gear])
      for(const key of stuff.slice(0,4))add('pass'+key,'Supply '+c.item(key).name,{cost:{[key]:1},group:'Materials',hours:0,hint:'Add two '+trades[b.favourite]+'. Does not take a case hour.'},()=>{
        g.supplied=true;g.net[b.favourite]+=2;c.log('With the materials close to hand the second half goes much faster.')
      })
    }
  }
  if(!g.team.some(i=>g.talent[i]!==undefined)){
    add('cancelwork','Send the class home',{group:'Close the case',hours:0,hint:'Pay '+g.team.length+' in wages. No filing, fee or references. Supplies already used are spent.'},()=>{
      y.balance-=g.team.length
      y.lesson=null;y.planned=-1;yardMenu(y)
      c.log('The pupils sign for their wages. A thumbprint on an empty sheet where the client’s name would go. The file goes back on the shelf. Cash '+y.balance+'.')
    })
    return
  }
  add('endwork','File the account',{group:'Close the case',hours:0,hint:(enough(g,b,true)?'All requests met.':enough(g,b,false)?'Basic job done. Leaves the private request unmet.':'Unresolved.')+' '+bill(y,b,g).text+(g.exam?(enough(g,b,true)?' Earn the qualification.':' No qualification yet.'):'')},()=>close(c,b,g))
}

