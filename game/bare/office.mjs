import {gates} from './gates.mjs'
import {named,options} from './common.mjs'
import {titles,contract,detail,relief} from './relief.mjs'
import {appointment,secondShift,splitOffice} from './split.mjs'

const mode={rotation:'The rota',keys:'The row of houses',boss:'Your pay window',scatter:'The last bench'}
const at=c=>gates.findIndex(g=>g.at===c.at)
const rate=(w,i)=>w.vote==='boss'?(w.lock.includes(i)?5:2):
  w.lock.includes(i)?0:w.vote==='rotation'&&w.faced.includes(i)?3:w.records.includes(i)?2:1
const pay=(w,i)=>w.window===gates[i].at&&w.windowRate>0
export function aftermath(c,w,i){
  // One additional slip follows the latest local shift independently of Mave.
  w.window=gates[i].at;w.windowRate=rate(w,i)
  secondShift(c,w,i)
}
export function officeText(c,w){
  const i=at(c),d=w.duty
  if(d)return c.at!==gates[d.i].at&&d.i!==3?d.hint:detail(c,w,d)
  return mode[w.vote]+' · '+rate(w,i)+'d extra here per shift · '+w.records.length+'/4 jobs secured.\n'+
    gates.map((g,k)=>g.name+' · '+(w.records.includes(k)?'secured':w.lock.includes(k)?'names struck off':w.faced.includes(k)?'represented':'outside')).join('   ')+
    '\n\n'+(appointment(c,w)||(w.records.length===4&&!w.charter?'Go to the bench on High Drovers’ Road.':'Look for each job at its own gate. A new gate shift replaces an unclaimed supplement.'))
}
const dispatch=[
  ['bedtime','Stay the short night','Sleep three hours for 10 health and tomorrow’s bread.','You sleep in the place that is warm all the way down to the feet. When you go out the next occupant is on the sill eating an onion.'],
  ['safety','Take the air watch','Two hours for 4 pennies and an ore.','It takes two entire hours for the man on the other end of the hose to ask if you have got a minute.'],
  ['patrol','Stand by the river wall','Two hours for a rope and two fish.','Half way through the morning a boot comes up. The man on the steps goes as far as putting out a hand before he remembers it is Otta’s signal.'],
  ['cartage','Carry for the women','Two hours for three salt.','All the way up the road the woman in front of you is explaining how she thought she would know when she was well off. “I’d put the whole of one of them in the bath.”']
]
function local(c,add,w,i){
  const pick=options(add,'Work secured'),[id,name,hint,text]=dispatch[i]
  const second=w.charter==='dead',key=second&&c.time>=12?i+4:i
  pick(id,name,hint+(second?' Once per half day.':' Once a day at this gate.'),()=>{
    w.days??={};w.days[key]=c.day
    if(i===0){c.heal(10);c.give('bread')}
    if(i===1){c.give('coin',4);c.give('ore')}
    if(i===2){c.give('rope');c.give('fish',2)}
    if(i===3)c.give('salt',3)
    c.log(text)
  },{hours:i===0?3:2,disabled:w.days?.[key]===c.day?'Already worked this shift.':''})
}
function closing(c,add,w){
  const f=c.f,pick=options(add,'Names on the other side')
  if(!w.charter){
    pick('circle','Give the other side of the sheet to the line','Offer places to those without addresses. Name a place on the Red Cantons road for new arrivals.',answer=>{
      w.charter='line';w.house=answer||'The Open Row';c.mark('openrow','A place for people without an address')
      c.log('The address is '+w.house+'. The first person to come through the door is the one who came round with the list. The women ask him what he wants. He tells them he wants a place, same as everybody else. They let him go to the back of the line.'+
        (f.walkWord?'\n\nIn the stairwell somebody has been practising a word for the walk. “'+f.walkWord+'.” It is a word you would know anywhere.':''))
    },{input:{label:'An address for the hiring book',initial:'The Open Row',limit:30}})
    pick('old','Give the survivors the first pick','Reserve regular places for returning workers. Your first four-gate shift each day earns another 3d.',()=>{
      w.charter='old';c.mark('roll','The roll of returning workers')
      const r=f.saw.fish||''
      c.log('There is room at the top of the sheet for a spare line. Otta puts down '+(r.includes('s')?'Sis':r.includes('b')?'Bo':r.includes('f')?'Lotta':'the name of the boy who takes the gate money')+'. She takes the pen out of your hand when you try to draw the closing stroke underneath.')
    })
    if(w.crew===6||c.done('necro:stand'))pick('unseen','Give the second line to the dead','Set up a joint hiring desk with the Marrow Press. The dead cover the night jobs. Keep the first line for the living.',()=>{
      w.charter='dead';c.mark('second','A second line for the buried workers')
      c.log('The first day you try it there are two names against every place in the book. The second day you see the marks of a little argument about whose turn it is to go in first. On the third they are writing down the names of their children.')
    })
  }else if(!w.witnessed)pick('endbench','Sit with Jack before daylight','A last conversation about the names at the window.',()=>{
    w.witnessed=true
    c.log('“What did you think we’d end up with?” Jack wants to know. He has brought one of the dogs to sit between you. Its nose is nearly white.'+
      (w.vote==='boss'?'\n\nHe touches the cane on the sill very lightly with his first finger. “We can always tell which side of it you’ve been on by the way you put your hand out for a penny.”':
        w.came?'\n\nHe asks you to spell the name you gave the man at the door. He has been writing it down one letter at a time when he wants to see which fingers still hurt.':
        f.pay>=5?'\n\nYou ask if he has seen Mave. He puts his hand down in the dog’s warm ear and leaves it there. “You know what she said to me once? She said if you agreed to two to a place you ought to get to come out together.”':
        '\n\nHe has kept the first slip with your name on it. He turns it over so you can see the second one on the back. “I kept wondering what sort of name '+named(c)+' was. I never asked you.”'))
  })
}
export function office(c,add,w){
  const i=at(c),pick=options(add,mode[w.vote])
  if(pay(w,i)){
    const extra=w.charter==='old'&&w.extra!==c.day?3:0,n=w.windowRate+extra
    pick('draw','Collect the '+n+'d supplement','For the last shift at this gate. Separate from the pay window with Mave.',()=>{
      w.window='';if(extra)w.extra=c.day;c.give('coin',n)
      c.log((w.vote==='boss'?'“It’s all right to put your hand in the drawer. That’s what it’s for.”':'A penny changes hands so many times that you know the warm side of it.')+' '+n+'d.')
    })
  }
  if(w.duty){relief(c,add,w);return}
  splitOffice(c,add,w,i)
  if(!w.records.includes(i))pick('secure','Take up the job · '+titles[i],'Secure places for the people at this gate. Leave and return freely. No previous injury or death can be undone.',()=>contract(c,w,i))
  if(w.records.includes(i)||(w.vote==='keys'&&i===0))local(c,add,w,i)
  if(w.charter==='line'&&w.loaf!==c.day)pick('rolls','Collect a meal at '+w.house,'Two loaves, once a day across the four gates.',()=>{
    w.loaf=c.day;c.give('bread',2);c.log('A little bag with a very long string, for letting the bread down into the street.')
  })
  if(w.records.length===4&&i===0)closing(c,add,w)
}
