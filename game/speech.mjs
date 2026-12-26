// The Day Committee • speaking rooms off quay, ruin, vine, free and court.
// Marks speech:day/roll/purse, town/visits/six, stay/licence/exile,
// resident/dues/vacant, partners/paid/lockout, kept, voice0..3,
// delegate/visitor/factor/barred, back. Decisions and testimony persist.
// Equipment, shared bonuses, opt-in pay rates and language queries are in
// speech/voice.mjs. Other modules may import trained(c,index), active(c)
// and projection(c) without depending on this module's presence.
import {names,seats,modes,detail,gear,voiceBonus,rate,paid,stock,coach,schoolScene,terms} from './speech/voice.mjs'
import {cases,result,afterlife,planks} from './speech/rooms.mjs'
import {room,location,address,debate,debateScene,dueText,experience,checkDebt,promised} from './speech/council.mjs'
import {shift,shiftScene} from './speech/strike.mjs'
import {examine,examScene,makeGood,fileName} from './speech/exam.mjs'

const group='The day committee'
const places={
  speechRoom:{name:'The ferry speaking room',links:['quay'],desc:'Under the stairs at the Orr landing there is a long room, level with the water at full tide. A steam of damp wool rises from the benches. The only window looks straight out at the drum of the winch.'},
  speechAlms:{name:'Saint Orra’s alms room',links:['ruin'],desc:'The lower wall of the keep has been pointed with a pale mortar. Somebody has set a row of little stones in it to carry a board for the bowls. Inside, two women are drawing clean water out of a black stone tank.'},
  speechGate:{name:'The third wall',links:['vine'],desc:'Black timbers lie on the far side of the road in the shape of a roof. There’s a little line of brass studs where the harness used to hang. A woman with a long stick is turning over the ash.'},
  speechChamber:{name:'The Lorn toll chamber',links:['free'],desc:'You come in on the first floor, at the level of the lamps. In the street below a boy is trying to count how many people have come by their feet. At the end of the room four inkstands share a pen.'},
  speechInquiry:{name:'Office of public accounts',links:['court'],desc:'A bright and very cold room. A woman in a heavy brown skirt is having the windows opened one at a time so she can see if anyone is listening outside.'}
}
const init=()=>({
  joined:false,mode:-1,menu:'',lessons:[0,0,0,0],claims:Array(4).fill(null),trust:[0,0,0,0],debts:Array(4).fill(null),
  begun:Array(4).fill(false),results:Array(4).fill(null),ledger:Array(4).fill(null),floor:null,draft:[],charter:null,
  visit:Array(4).fill(false),proofs:Array(4).fill(false),exposed:Array(4).fill(false),fixed:Array(4).fill(false),
  relief:Array(4).fill(false),examination:Array(4).fill(null),query:-1,pact:null,trades:false,workdays:0
})
const directions=[
  'the speaking room at Orr Ferry','the alms room at Saint Orra’s Keep','the third wall in the Red Cantons','the toll chamber in Lorn'
]
function task(c) {
  const f=c.f
  if(f.floor)return 'Continue the debate in '+directions[f.floor.k]+'.'
  if(f.stoppage)return 'Relief boat · tide '+f.stoppage.tide+'/6 at Orr Ferry. Only crossings and passing a tide advance the stoppage.'
  if(f.verdict){
    const outstanding=seats.filter(i=>!f.relief[i]&&(f.verdict==='barred'||f.examination[i]==='admit'))
    return outstanding.length?'Restitution outstanding at '+outstanding.map(i=>directions[i]).join(', ')+'.':'The public examination is over. Review rates and voices at any committee room.'
  }
  if(f.called)return 'Answer the summons at the Office of Public Accounts off the Last Court.'
  const open=seats.filter(i=>i<3&&f.results[i]===null)
  return open.length?'Local meetings · '+open.map(i=>directions[i]).join(', ')+'.':'Choose two instructions in Lorn. Settle any relief shift at the ferry before the election.'
}
function notes(c){
  const f=c.f
  return seats.map(i=>cases[i].title+' · '+(f.results[i]===null?'pending':result(i,f.results[i]))+
    (f.exposed[i]&&!f.fixed[i]?' · a source needs help':'')+
    (f.called?' · '+fileName(i)+' '+(f.relief[i]?'received help':f.verdict==='barred'||f.examination[i]==='admit'?'awaiting restitution':f.examination[i]==='pass'&&f.verdict?'will not meet you':'has a file at the hearing'):'')).join('\n')+
    '\n\nStanding · '+(detail(f.trust)||'even')+'. '+(f.mode===-1?'Ordinary voice.':modes[f.mode]+' voice.')+
    '\n\n'+terms(c)
}
function scene(c) {
  if(!Object.hasOwn(places,c.at))return
  const f=c.f,k=room(c)
  if(!f.joined)return 'A piece of paper pinned to the door. “Ask for Marn. A person to speak at the meeting wanted. No fee.”'
  if(f.floor)return [debateScene(c)||task(c),dueText(c)].filter(Boolean).join('\n\n')
  if(f.menu)return schoolScene(c)
  if(k<0)return examScene(c)
  if(k===0&&f.stoppage)return shiftScene(c)
  const notice=f.results[k]===null?cases[k].open:afterlife(k,f.results[k])
  return notice+(k===3&&!f.called?'\n\nInstructions · '+(f.draft.map(i=>planks[i][0]).join(', ')||'none')+'.':'')+
    (f.exposed[k]&&!f.fixed[k]?'\n\nA witness you named needs help.':'')
}
function slipPay(f){
  if(f.finding==='lockout')return 'One of the new men passes you three pennies through a gap in the staves. The place where Marn kept her coat has been painted over.'
  if(f.examination[0]==='pass')return 'The boy at the winch gives you three pennies. Marn has her back to you.'
  if(f.finding==='partners')return 'They take three pennies from the gang’s box. It takes two hands to open it. Marn has one of the keys.'
  if(f.results[0]===0)return 'The girl with the slate has put you down from the minute you came over the hill. Three pennies from the office, still cold.'
  if(f.results[0]===1)return '“You’re on today.” Marn points to your name on the list. The clerk pays you three pennies through the hatch. There are still four men under the steps.'
  if(f.results[0]===2)return 'Marn pays you three pennies out of her own pocket. She waits while you find somewhere to put them apart from Rook’s money.'
  return 'Marn gives you three pennies out of her own pocket.'
}
// Each district's day job can be done while a pledge is due, even during
// another meeting. Only one debate can hold the floor at a time.
function local(c,add,k,pledgeOnly=false){
  const f=c.f
  if(k===0){
    add('rig','Rig the slip before the bell',{group:'The early shift',hours:2,hint:'Take an early turn for 3 coin. First-hand knowledge for the hands.'},()=>{
      c.give('coin',3)
      c.xp('craft',2)
      c.log('The fairlead has to be freed with a hammer. Ten minutes before the bell the first cart is already on the boat. '+slipPay(f))
    })
    if(pledgeOnly)return
    if(f.claims[1]===null)add('dress','Help change Cott’s dressing',{group:'The early shift',cost:{cloth:1},hint:'First-hand knowledge for the parish.'},()=>{
      c.xp('heart')
      c.log('Cott puts the back of his head against your shoulder. “Bear down a bit, will you? If I’m going to shove it helps to have something to shove against.”')
    })
    shift(c,add)
  }
  if(k===1)add('mealRun','Deliver a meal to the chapel',{group:'At the hatch',cost:{bread:1,fish:1},hint:'First-hand knowledge for the parish. Keep a meal pledge.'},()=>{
    c.xp('heart')
    c.log('The man who takes the parcel puts out a hand to give you the wrapping back. There’s a smear of butter in the crease. “Keep it for your bread,” you say.')
  })
  if(k===2)add('sign','Translate a public notice',{group:'The yard',hours:2,hint:'First-hand knowledge for travellers. Keep a translation pledge.'},()=>{
    c.xp('guile',2)
    c.log('“The fire store is open day and night.” It takes another five words to explain this means they can take the buckets whether a man is there to give permission or not.')
  })
  if(k===3)add('audit','File your accounts with Holt',{group:'Clerk’s counter',hours:1,hint:'First-hand knowledge for the bench. Keep a promise to open your books.'},()=>{
    c.xp('lore')
    c.log(f.examination[3]==='pass'?'Holt returns the papers through a slot in the wall. In red pencil under your name he has put the date of the hearing.':'“You have the total right,” Holt says. “I’d like the date, though, if you think you can find me that.” You turn the little heap of slips over twice before you see it.')
  })
  if(!pledgeOnly)makeGood(c,add,k)
}
function actions(c,add){
  const f=c.f,k=room(c)
  if(!Object.hasOwn(places,c.at))return
  if(!f.joined) {
    add('join','Ask for Marn',{group,hint:'Learn the local languages and speak for the ferry hands, the poor and the carriers. You can take the meetings in any order.'},()=>{
      f.joined=true
      c.log('Marn wraps your hand round a wooden handle worn flat on one side by the previous holder’s thumb. “It’s a bit of the winch. Hold it up. Till you put it down again they have to let you finish.”\n\n“Don’t promise anybody anything the first time you stand up. They remember the exact words. They remember for years.”\n\nThere are three meetings to be heard before the valley election. The old speakers can teach you at any of them.')
    })
    return
  }
  if(f.floor){
    if(k>=0&&promised(c,k))local(c,add,k,true)
    return debate(c,add)
  }
  if(f.menu){
    add('back','Return to the meeting',{group,hours:0},()=>{
      f.menu=''
      c.log('You put the handle down on the table. There are a few minutes before the next speaker.')
    })
    if(f.menu==='kit')stock(c,add)
    else coach(c,add)
    return
  }
  for(const [id,label,hint] of [
    ['coach','Train a speaking voice','Study, check your credentials or use one voice across the country.'],
    ['kit','Visit the committee workshop','Make speaking gear, collect meals and manage committee pay.'],
    ['notes','Read the district reports','Current agreements, outstanding cases and standing.']
  ])add(id,label,{group,hours:0,hint},()=>{
    if(id==='notes')c.log(notes(c))
    else{
      f.menu=id
      c.log(hint)
    }
  })
  if(k>=0){
    local(c,add,k)
    address(c,add,k)
  }else examine(c,add)
}
function after(c,a,old){
  const f=c.f
  if(!f.joined)return
  if(c.at!==old.at)f.menu=''
  if(f.claims.includes(null))experience(c,a)
  paid(c,a,old)
  checkDebt(c,a)
}
function journal(c){
  if(!c.f.joined)return
  return [task(c),dueText(c)].filter(Boolean).join(' ')
}
const G=(...loc)=>loc.map(k=>'go:'+k)
const S=(...ids)=>ids.map(k=>'speech:'+k)
const entry=[G('green','market','quay','speechRoom'),S('join')]
const full=S('listen','proof','floor','cover','say0','say1','say2','say3','cite','resolve0')
const remaining=[G('quay','market','pass','ruin','speechAlms'),S('mealRun'),full,
  G('ruin','pass','market','green','vine','speechGate'),S('sign'),full,
  G('vine','free','speechChamber'),S('audit','plank0','plank1'),full]
const toCourt=[G('quay','market','pass','ruin','speechAlms'),S('privateSettle'),
  G('ruin','pass','market','green','vine','speechGate'),S('privateSettle'),G('vine','free','speechChamber'),S('privateSettle'),G('free','court','speechInquiry'),S('hear')]
const cheap=[entry,S('privateSettle'),toCourt]
const crossing=party=>[entry,S('privateSettle','strike','board0','cross','board2','cross','board4','cross','board5','board6','cross',party,'cross','board10','cross')]
const tests=[
  {name:'A delegate with the book',steps:[G('green'),'spin','go:market','buy:fish',G('quay','speechRoom'),S('join','rig','dress'),full,
    remaining,G('free','court','speechInquiry'),S('hear','file0','prove','file1','prove','file2','prove','file3','prove','judgment')],
    check:c=>c.done('speech:delegate')&&c.has('speechDocket')},
  {name:'The private rooms',steps:[cheap,S('file0','pass','file1','pass','file2','admit','file3','admit','judgment')],
    check:c=>c.done('speech:barred')&&!c.f.trades},
  {name:'Private settlements still cost hearing time',steps:[cheap,S('file1','admit','file2','admit','file0','prove')],
    check:c=>c.f.minutes===0},
  {name:'Four receipts survive removal from the roll',steps:[cheap,S('file0','pass','file1','pass','file2','admit','file3','admit'),
    G('court','free','quay','market'),'buy:cloth','buy:cloth','buy:bread','buy:wood','buy:rope',
    G('pass','ruin','speechAlms'),S('relief'),G('ruin','pass','market','quay','speechRoom'),S('relief'),
    G('quay','market','green','vine','speechGate'),S('relief'),G('vine','free','speechChamber'),S('relief'),
    G('free','court','speechInquiry'),S('judgment','kit','terms')],
    check:c=>c.done('speech:barred')&&c.done('speech:back')&&c.f.trades},
  {name:'A meal promised',steps:[entry,S('floor','promise1','adjourn'),G('quay'),'fish',G('market','pass','ruin','speechAlms'),S('mealRun')],
    check:c=>c.f.debts[1].state==='kept'&&c.has('speechToken')},
  {name:'A late signature from the chapel',steps:[entry,S('proof','floor','cover','promise1','say0','say0','say0','say0'),
    G('quay'),'fish',G('market','pass','ruin','speechAlms'),S('mealRun'),G('ruin','pass','market','quay','speechRoom'),S('vouch2','resolve0')],
    check:c=>c.done('speech:day')&&c.f.debts[1].state==='kept'&&c.f.ledger[0].join('')==='0000'},
  {name:'The notice came too late',steps:[entry,S('floor','promise2'),G('quay'),Array(9).fill('rest'),G('speechRoom')],
    check:c=>c.f.floor.votes[2]===0&&c.f.debts[2].state==='broken'&&c.f.trust[2]===-2},
  {name:'A rate by choice',steps:[entry,S('privateSettle','kit','terms','back'),'go:quay','fish'],
    check:c=>c.count('coin')===22&&c.f.trades},
  {name:'Marn crosses out one name',steps:[cheap,S('file0','pass','file1','admit','file2','admit','file3','admit','judgment','kit','terms'),
    G('court','free','quay'),'fish'],check:c=>c.f.trades&&c.done('speech:factor')&&c.count('coin')===44},
  {name:'The unpaid turn',steps:[cheap,S('file0','admit','kit','terms'),G('court','free','quay'),'fish','go:speechRoom',
    S('serve'),'go:quay','fish'],check:c=>c.f.relief[0]&&c.count('coin')===28},
  {name:'On the record',steps:[entry,S('proof','floor','name','promise0','adjourn','source'),Array(7).fill('rest')],
    check:c=>c.f.fixed[0]&&c.f.debts[0].state==='broken'},
  {name:'Run the relief boat',steps:[crossing('board8'),toCourt,S('file0','prove')],
    check:c=>c.done('speech:partners')&&c.f.minutes===0},
  {name:'A memorial after the tide took the coat',steps:[crossing('board9'),toCourt,S('file0'),
    G('court','free','quay','market'),'buy:wood','buy:rope',G('quay','speechRoom'),S('relief'),
    G('quay','free','court','speechInquiry'),S('prove')],
    check:c=>c.f.minutes===1&&c.f.relief[0]&&!c.f.shiftLog.includes(8)},
  {name:'Speak through tin',steps:[G('green','market'),'buy:iron','buy:wood',G('quay','speechRoom'),
    S('join','coach','learn0','answer0','learn0','answer1','use0','back','kit','makespeechTube'),'wear:speechTube'],
    check:c=>c.trait('voice')>=4&&c.f.lessons[0]===2},
  {name:'Minutes on stage',steps:[entry,S('rig'),full,G('quay','free'),
    'stage:found','stage:write','stage:minutes0','stage:omit3','stage:cut0','stage:cut1','stage:cut2',
    'wear:speechBadge','stage:invite1','stage:practice','stage:open','stage:play01','stage:play01','stage:play1','stage:play2','stage:play2','stage:play2'],
    check:c=>c.done('stage:report0')&&c.has('stageBook')},
  {name:'Harbour surety',steps:[entry,S('coach','learn0','answer0','learn0','answer1','use0','learn3','answer0','learn3','answer1','back'),
    G('quay','coast','rim','jade','songSteps'),'song:join','song:sea','song:jar1','song:comb','song:jar2','song:land',
    'song:council','song:crew0','song:launch0','song:return0','song:bond','song:bond1','song:bond0',
    'song:unbond','rest','song:bond','song:bond0'],
    check:c=>c.done('song:shelter0')&&c.done('song:home0')}
]
export default {
  id:'speech',title:'The Day Committee',guide:{at:'quay',text:'Speak for the hands injured before the bell. Learn four public languages and answer for the promises you make.'},
  places,items:gear,init,actions,after,journal,scene,modify:rate,bonuses:voiceBonus,needs:['stage','song'],tests
}
