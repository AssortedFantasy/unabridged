// Persistent world consequences of desk play. A shift, a deployed runner
// and the strip kept by an independent apprentice all use frozen copies.
// Editing a practice strip can never silently change someone's working day.
import {rail,railStep,railView,series,fixtures} from './rail.mjs'
import {factory,orders,services,railPass,cards,fitRail} from './works.mjs'
import {ladder} from './ring.mjs'
import {names,lessonSummary} from './editor.mjs'
export const papers={
  door:['inn','Syb','A blue bowl on the sill means Syb has kept your share of the morning porridge warm.','bread',3],
  wash:['green','the laundries','A little over half the washing on the village green is hung up by two children on opposite ends of one plank.','cloth',2],
  beat:['market','Sal','A market boy watches Sal’s wooden feet going all by themselves, then goes back to make change in half steps.','coin',6],
  rescue:['mine','the rescuers','A canvas cradle comes out of the hole with a neat little pile of rock in it. Chalk on the side reads NO CASUALTIES.','ore',3],
  mail:['clock','Merren','A runner with two dark glass eyes hangs a pouch on the correct hook, waits a beat and goes away a stranger.','ink',2]
}
const trials={
  door:{refuse:(s,b)=>b.x===5&&s.t<12,ask:(s,b)=>b.x===5&&!s.calls[5]&&s.t>=12,
    task:'Syb is on a longer shift at the inn. No offers until beat 12. Take two loaves. Ring once when called.'},
  wash:{refuse:(s,b)=>b.x===1&&s.t%2===0,queue:'wwrr',
    task:'New truce on the green. The red dock refuses on even beats, the white never does. Sort four bundles with no protests.'},
  beat:{limit:16,pass:s=>s.notes.join(',')==='2,4,8,10,14,16',
    task:'There are four more beats at the market. Ring on 2, 4, 8, 10, 14 and 16. No extra bells.'},
  mail:{blind:'rrww',task:'Post four new letters at the Meridian. Blue to 1, plain to 7. Forget each address by the end of the delivery beat.'},
  rescue:{vents:(t,x)=>x===6,task:'Two baskets to Copper Delve. The vents have moved to stop 6. Two bells together raise the shutter for nine beats, or twelve with a signal relay. Avoid all steam.',
    tip:'Protect your carrier from the steam at 6. Also remember the spring when turning back from the dock.'}
}
export function service(f,id){
  const p=services[id]
  return f.posts[id]?.failed?{...p,...trials[id],name:p.name+' · repair'}:p
}
export const activeStrips=f=>[f.racks[f.a].slice(),f.racks[f.b].slice()]
const count=obj=>Object.keys(obj).length
export const medals=f=>ladder.filter(k=>f.wins[k]).length
export const proofs=f=>Object.keys(cards).filter(k=>f.wins[k]).length
export const jobs=f=>Object.keys(services).filter(k=>f.wins[k]).length
// A rehearsal earns the certificate. A household counts for wages once
// its actual timetable has worked, even if the locker has since been emptied.
const served=f=>Object.values(f.posts).filter(p=>p.met||p.earned).length
export const readyPosts=f=>Object.keys(f.posts).filter(k=>f.posts[k].earned)
function hire(c,id,saved){
  const f=c.f
  const p=factory(saved||f,id)
  const code=(saved?.code||f.s?.strips||activeStrips(f)).map(strip=>strip.slice())
  f.shift={id,p,s:rail(p),code,charter:!!f.charter}
  f.shift.due=c.hour+hoursToBell(f.shift)
  c.log('On the paid line the first bell rings. The reader holds a copy of '+(saved?'the last full order’s':'today’s')+' tools and strips. Six beats an hour, even when you go above ground.')
}
// Paid work has no random input. Stop the wait at the same hour the
// order bell would ring if you stayed away and advanced an hour at a time.
function hoursToBell(w){
  const trial=structuredClone(w.s)
  while(!trial.finished)railStep(trial,w.p,w.code)
  return Math.ceil((trial.t-w.s.t)/6)
}
function settleShift(c){
  const f=c.f,{s,id}=f.shift,o=orders[id]
  const n=s.give
  if(n){
    c.give(o.result,o.rate*n)
    if(o.wage) c.give('coin',n*o.wage)
    c.xp('craft',2)
  }
  c.log('Shift over. '+n+' of 4 pieces delivered. '+(n?'Collect '+n*o.rate+' × '+c.item(o.result).name+(o.wage?' and '+n*o.wage+' coin':'')+'.':'The contractor charges the materials to your account.'))
  if(n>=o.need&&!f.filled[id]){
    f.filled[id]=true; c.give('coin',5)
    c.log('The buyer signs off on '+o.name.toLowerCase()+'. Five silver for your first full order.')
    if(count(f.filled)===3) c.mark('works','Kept three short lines in business')
    if(count(f.filled)===count(orders)){ c.mark('master','Filled every book in the order house');c.give('lgHeart') }
  }
  if(n>=o.need){
    const {p,code}=f.shift
    f.orders[id]={tools:p.line.slice(1,-1),pair:p.starts.length>1,rig:p.rig||'',code,n}
  }
  if(f.shift.charter&&n>=o.need){
    c.give('coin',3)
    c.log('After wages, three silver remain for the shop that cut the strips.')
  }
  f.invoice={id,n,trace:s.trace}
  f.shift=null
}
// A service runner serves once per day and holds at most three lots.
// The first night switches to the household's real timetable.
export function tick(c,from,to){
  const f=c.f
  if(!f.joined) return
  if(f.shift&&!f.shift.done){
    const {p,s,code}=f.shift
    const cap=(to-from)*6
    for(let t=0;t<cap&&!s.finished;t++) railStep(s,p,code)
    if(s.finished){
      f.shift.done=true
      c.log('The order bell rings from the Ninth Borough. Return to the Short Line to collect your shift.')
      f.invoice={id:f.shift.id,n:s.give,trace:s.trace}
    }

  }
  for(const [id,post] of Object.entries(f.posts)){
    if(post.failed||post.due>to) continue
    const p=fitRail({...services[id],...trials[id]},post.rig),s=rail(p)
    while(!s.finished)railStep(s,p,post.code)
    if(!railPass(s,p)){
      post.failed=true
      delete f.repaired[id]
      c.log('News from '+papers[id][1]+'. The old timetable fails at '+c.place(papers[id][0]).name+'. Rehearse the repair on Eight Doors Lane.')
      if(f.site==='street'&&f.id===id&&f.s){
        // Never splice the new test onto the tail of the old rehearsal.
        f.s=null
        if(f.panel==='trace')f.panel=''
        c.log('The reader rewinds for the changed timetable. Your strips are safe.')
      }
    }else{
      const days=1+Math.floor((to-post.due)/24)
      post.earned=Math.min(3,post.earned+days)
      post.due+=24*days
    }
  }
}
export function outpost(c,add){
  const f=c.f
  for(const [id,post] of Object.entries(f.posts)){
    const [where,who,text,item,n]=papers[id]
    if(c.at===where&&post.earned) add('pay'+id,'Collect from '+who,{hint:post.earned+(post.earned===1?' day':' days')+' · '+post.earned*n+' × '+c.item(item).name+'. Three days fit in the locker.'},()=>{
      c.give(item,n*post.earned)
      post.earned=0
      c.log(text)
      if(!post.met){
        post.met=true;c.xp('heart',2)
        c.log({
          door:'Syb has painted a round white clock on the hatch. When the hand goes up the numbers disappear under the sleeve.',
          wash:'Somebody has taught the body to say “no”. It says it to a child carrying a very small cat.',
          beat:'Sal has taken on an assistant. For a moment you think you recognize the fellow. It is the doctor who fitted her feet.',
          rescue:'A miner shows you the first length of rope they lowered after the accident. He has tied a knot for every man they brought up.',
          mail:'Merren introduces you to the person who receives all her unsigned letters. It is a woman about her age, carrying a book of blank pages.'
        }[id])
      }
    })
  }
  if(c.at==='clock'&&c.done('loop:witness')&&!f.archive){
    add('railpaper','Request the foundry pay annex',{hint:'Use your evidence at Little Sunday to find the old owners of Wool.'},()=>{
      f.archive=true;c.log('The pay office has a second ledger for limbs. A row of charges to a man called Dorr. Left hand, right. Recurring charge, instruction to return home. Signed by Tay Dorr, aged six.')
    })
  }
  if(c.at==='wdSchool'&&c.done('words:student')&&!f.speech){
    add('voice','Let Wool borrow the bell’s voice',{hint:'Give Wool the chance to testify before the House of Shares.'},()=>{
      f.speech=true;c.log('I from bell to runner, Et. The brass mouth opens. “We were thirty-two and a half on the morning shift.” Sallow, who has heard the little place inside the snow, finds a chair.')
    })
  }
}
export function officeView(f){
  const bits=['Certificate cards '+proofs(f)+'/9','rehearsals '+jobs(f)+'/5','households served '+served(f)+'/5','bouts '+medals(f)+'/6','orders '+count(f.filled)+'/6']
  const history=[
    f.archive&&'The sale of Dorr’s movements is on file.',
    f.speech&&'Wool can address the House.',
    f.testimony&&'The old hands have a seat.',
    f.apprentice&&'The apprentice has demonstrated independent work.',
    f.free&&'The new body belongs to its occupant.',
    f.charter&&'Wages are paid to everyone at the line.'
  ]
  return [bits.join(' · '),history.filter(Boolean).join(' ')].filter(Boolean).join('\n\n')
}
export function office(c,add,show){
  const f=c.f
  if(!f.archive){
    add('book','Find Dorr in the old payroll',{hours:2,disabled:!f.story?'Ask Tay about Wool after The missing tooth.':'',hint:'Search the House records. Another copy survives in the Meridian rail inquiry.'},()=>{
      f.archive=true
      c.log('Dorr is indexed under Components. The House claims the right to reproduce his muscle memory in perpetuity. The receipt says ONE PAIR. The countersignature was printed very carefully by a child.')
    })
  }
  if(!f.speech) add('alphabet','Build a two-note speaking drum',{hours:3,disabled:!f.wins.beat&&!f.wins.choir?'Help Sal with the beat on Eight Doors Lane or solve Both banks at once.':'',hint:'An alternative to borrowing a voice at the School of Cases.'},()=>{
    f.speech=true
    c.log('A short ring for the first half of the board. Long for the second. The room empties before Wool has spelled out the first word, but Tay stays. WE. The next word is WERE.')
  })
  if(f.archive&&!f.testimony) add('witness','Put Wool in the witness box',{disabled:!f.speech?'Give Wool a voice.':'',hours:2},()=>{
    f.testimony=true;c.mark('hands','Won a seat for the old hands');c.xp('heart',3)
    c.log('“We were thirty-two and a half on the morning shift. A boy called Half went first. They gave him the short end of the rule, and he stayed there when the rest of us went home.”\n\nA man in the gallery stands up with his hat under his arm. He has been called Half for sixty years. It is the first time he has heard his name said in that particular voice since his foreman died.')
  })
  if(f.testimony&&!f.settled){
    const resolve=(id,label,text,prize,why)=>add(id,label,{group:'Dorr’s settlement',hint:why+' Choose once. Both settlements allow a wage charter.'},()=>{
      f.settled=id;c.give(...prize);c.log(text)
    })
    resolve('akin','Return the dies to the families','Tay and Half lift the dies into a handcart. The first household wants its man back. The second wants the right to refuse him. They carry that die home to Tay’s.',['lgReed',3],'Receive three blank reeds to seat the returned hands.')
    resolve('commons','Put the dies in common','The vote is close. They let anybody carry a copy, provided it goes home each evening to the House. By the end of the month there is a long queue at closing time and no queue at all in the mornings.',['coin',20],'Receive twenty silver from copying fees.')
  }
  if(!f.free) add('freedom','Seat Wool’s pupil in a body',{group:'Citizenship',cost:{lgReed:1,lgHeart:1},hours:3,
    disabled:!f.apprentice?'Have Wool learn and pass a job with its own strip.':'',
    hint:'Keeps the demonstrated strip permanently. Extra reeds come from the Short Line, hearts from the championship or split escapement orders.'},()=>{
    f.free=true;c.mark('citizen','Seated an apprentice of the second generation');c.xp('lore',3)
    c.log('The new body does just what the strip predicts. Then the drum tries to turn for the next job. The second pawl comes down across it. For a moment the runner sits at the end of the line, held in place by its own refusal.\n\n“I’d like to see the lake,” it writes. Nobody you taught has ever said anything of the sort.\n\nIt leaves you a copy of its first strip, '+f.apprentice.name+'. In the pattern cabinet, under Gifts.')
  })
  if(f.free&&!f.lake) add('lake','Take the pupil to the Lantern Sea',{hours:4,hint:'Go together to the black beach under the mountains.'},()=>{
    f.lake=true;c.move('under')
    c.log('The runner takes off its wheels and sits in the water with the axles exposed. “When you switched me off,” it says, “there used to be a light some way below.” You sit there a long time waiting for it to come on.')
  })
  if(f.testimony&&!f.charter) add('charter','Negotiate wages for the line',{hours:4,disabled:!f.settled?'Settle the question of the old dies.':count(f.filled)<2?'Fill two different paid orders.':!f.free&&served(f)<3?'Seat an apprentice or complete a day’s service at three households ('+served(f)+'/3).':'',
    hint:'Full factory orders earn three extra silver after wages.'},()=>{
    f.charter=true;c.mark('charter','Made payday apply to every body');c.xp('heart',3)
    c.log('The first wages are accepted for filing by a little banking engine with a green shade. The second are refused. The banking engine has just discovered it has wages too and would like a word with its manager.')
  })
  if(f.learned.length) show('research','Inspect the last lesson','See the rules Wool inferred from your demonstrations.',()=>{c.log(lessonSummary(f))})
}
export function lineView(c){
  const f=c.f
  const w=f.shift
  return [
    'Heads · '+series(f.tools)+'\nCrew · '+names[f.a]+(f.pair?' and '+names[f.b]:' alone')+' · quotas met '+count(f.filled)+'/6',
    w?[w.p.name+' · '+(w.done?'waiting for collection':(w.due-c.hour)+'h to go'),railView(w.s,w.p)].join('\n'):'A shift runs up to ten hours. Every hour buys six beats. Paid work uses your materials. Rehearsals are free.'
  ].join('\n\n')
}
export function lineHub(c,add,show){
  const f=c.f,w=f.shift
  show('pair',f.pair?'Use one body':'Use two bodies','For the next order. Both can share a program.',()=>{
    f.pair=!f.pair;c.log(f.pair?'Two readers slide into place. Set strip B in rehearsal.':'The second body goes back on its hook.')
  })
  show('tools','Arrange the five heads','Swap any two tools. Existing paid work keeps its layout.',()=>{f.toolsFrom=0;f.panel='tools';c.log('The jib crane moves up over the short line.')})
  if(f.invoice) show('receipt','Read the last shift record','Inspect every beat of your last paid shift.',()=>{f.panel='receipt';c.log('The clock has printed an account of the whole shift.')})
  if(w){
    if(w.done) add('settle','Collect '+w.p.name.toLowerCase(),{hours:0,hint:w.s.give+' pieces delivered. Materials already paid for.'},()=>settleShift(c))
    else add('watch','Stay until shift end',{scheduled:true,hours:w.due-c.hour,hint:'Wait until the order bell rings.'},()=>c.log('Tay turns a lamp down on the wheel shed. You watch the patterns come and go.'))
  }
  if(!w)for(const [id,saved] of Object.entries(f.orders)){
    const o=orders[id]
    add('repeat'+id,'Repeat '+o.name.toLowerCase()+' · '+saved.n+'/4',{hours:0,cost:o.fee,group:'Paid repeats',
      hint:'Start a paid shift with the last crew, tools, fitting and strips that met quota. Keeps your current setup. '+saved.n*o.rate+' × '+c.item(o.result).name+'.'},()=>hire(c,id,saved))
  }
  for(const [id,o] of Object.entries(orders)) show('order'+id,'Rehearse · '+o.name+(f.filled[id]?' · filled':''),series(o.recipe)+' · quota '+o.need+'/4. '+o.desc,()=>{
    f.site='factory'; f.id=id; f.s=null;c.log(o.desc)
  },'','Order book')
}
export function crane(f,c,show){
  for(let i=0;i<5;i++){
    const v=f.tools[i]
    show('head'+i,(f.toolsFrom?'Swap with ':'Move ')+fixtures[v]+' at '+(i+2),'Swap the positions of two heads.',()=>{
      if(f.toolsFrom){
        const j=f.toolsFrom-1
        const data=[...f.tools]
        ;[data[i],data[j]]=[data[j],data[i]]
        f.tools=data.join(''); f.toolsFrom=0;c.log('New sequence · '+series(f.tools)+'.')
      }else{ f.toolsFrom=i+1; c.log('Move '+fixtures[v]+' to which station?') }
    },f.toolsFrom===i+1?'Already selected.':'','Jib crane')
  }
}
export function authorize(c,add){
  const f=c.f,id=f.id,o=orders[id]
  add('hire',f.s?.pupil?'Start a paid shift with Wool’s strip':'Start a paid shift',{cost:o.fee,hours:0,group:'Order',disabled:f.shift?'Collect the previous shift first.':'',
    hint:'Irrecoverable materials. Workers copy the strips on the bench and the layout for up to 10h.'+(f.s?.pupil?' Rewind to use your own strip A.':'')+' Per delivery · '+o.rate+' × '+c.item(o.result).name+(o.wage?' + '+o.wage+' silver':'')+'.'},()=>{
    hire(c,id);f.site='';f.s=null
  })
}
export function deploy(c,add){
  const f=c.f,id=f.id
  const post=f.posts[id]
  if(!f.wins[id]||post&&!post.failed) return
  const [place,who]=papers[id]
  const letter=f.rig==='guild'&&c.state.bag.stSheet
  add('post',(post?'Refit a runner for ':'Place a runner with ')+who,{group:'Neighbourhood',cost:post?{}:letter?{stSheet:1}:{lgDial:1},hours:1,
    disabled:post&&!f.repaired[id]?'Pass the new timetable first.':'',
    hint:'Uses the last passing strips for this job. Earn a parcel each day at '+c.place(place).name+'. Local schedules can differ from rehearsal.'},()=>{
    f.posts[id]={code:f.wins[id].strips.map(s=>s.slice()),rig:f.wins[id].rig||'',earned:0,due:c.hour+24}
    c.log('There is a little hook on the wall at '+c.place(place).name+' with your name on it. Call back after a day.')
  })
}
