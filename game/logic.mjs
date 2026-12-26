// The Short Line. Entry lgYard off brass, then lgLine, lgLane, lgHouse,
// lgRing. Stable goods lgHeart, lgReed, lgDial. Marks logic:apprentice,
// logic:champion, logic:works, logic:master, logic:hands, logic:charter,
// logic:citizen, logic:designer; individual services in logic/works.mjs.
// logicBath (pool.mjs) adds the Lower Bell, :seventeen and :light. Punch
// f.echoTape for the Six Trees. See divers.mjs for the shared flag alphabet.
// Paid lines and posts advance away from home in logic/story.mjs. Cleared
// services can install a permanent runner at inn, green, market, mine, clock.
// Optional encounters at wdSchool and clock use words:student, loop:witness.
import {cards,services,orders,factory,railPass,fittings,fitRail,gearMenu} from './logic/works.mjs'
import {rail,railStep,railView,peek,series} from './logic/rail.mjs'
import {rivals,ladder,boutRules,bout,senses,fight,boutView} from './logic/ring.mjs'
import {broken,begin,editor,editScene,names,lessonSummary,teach,recordStrip,manual} from './logic/editor.mjs'
import {tick,outpost,office,officeView,lineHub,lineView,crane,authorize,activeStrips,service,deploy,medals,proofs,papers} from './logic/story.mjs'
import {listing} from './logic/wheel.mjs'
import tests from './logic/routes.mjs'

import {lakeView,poolActions} from './logic/pool.mjs'
import poolTests from './logic/tideTests.mjs'
const places={
  logicBath:{name:'The Lower Bell',links:['lgHouse'],desc:'Beneath the House of Shares a line of diving suits hangs on hooks. Each holds a little model of an old man.'},
  lgYard:{name:'Tay’s Wheel Shed',links:['brass'],desc:'An open lift in the ground takes you down to a wooden shed just small enough to fit inside the first turn of a great wheel. A woman in a leather cap picks black grit out of the threads of a long screw.'},
  lgLine:{name:'The Short Line',links:['lgYard'],desc:'Seven stops from the hopper to the dock. Five machine heads hang on a single rail under a hand crane. Orders go up on the board at the beginning of the shift and sometimes stay there for years.'},
  lgLane:{name:'Eight Doors Lane',links:['lgYard'],desc:'Six of the doors are down steps. The seventh is in the ceiling, with a rope. At the eighth there is a little shelf for letters and a block of wood worn hollow by the weight of a hand.'},
  lgHouse:{name:'The House of Shares',links:['lgYard'],desc:'A row of very old men on a bench. Beside each a smaller and much newer man on a footstool, writing down what his elder would like to have said in later life.'},
  lgRing:{name:'The Boot Ring',links:['lgYard'],desc:'A low platform chalked off into nine squares. Under the middle one a brass cup catches the blood and oil and lost teeth of a century of municipal sport.'}
}
const items={
  logicGlass:{name:'Fitting-room lens',slot:'head',traits:{sight:2,focus:2},tags:'glass tool',value:13,desc:'Each hand moves a little differently. Through the lens the difference is as clear as handwriting.'},
  logicLung:{name:'Brass lung',slot:'back',traits:{vigor:5,sail:2},tags:'metal brass waterproof',value:20,desc:'Draws clean air even from lake water. Comes with a note in Tay’s hand. Remember to breathe.'},
  lgHeart:{name:'Split escapement',tags:'metal brass tool',value:18,slot:'charm',traits:{spirit:2,focus:1},desc:'A second pawl allows a body to refuse an order. Fit one at the House of Shares.'},
  lgDial:{name:'Pocket dial',tags:'metal glass tool',value:9,slot:'tool',traits:{focus:1,craft:1},desc:'Install a service runner on Eight Doors Lane. Made on the Short Line.'},
  lgReed:{name:'Blank reed',tags:'wood material',value:4,desc:'A sliver of steamed pear wood. The House of Shares uses them when seating independent runners.'}
}
const tables={bench:cards,street:services,ring:rivals,factory:orders}
const area={bench:'lgYard',street:'lgLane',factory:'lgLine',ring:'lgRing'}
const atDesk=c=>c.f.site&&area[c.f.site]===c.at
const ring=f=>f.site==='ring'
const plan=f=>f.site==='factory'?factory(f,f.id):f.site==='ring'?{...rivals[f.id],rig:f.rig}:fitRail(f.site==='street'?service(f,f.id):cards[f.id],f.rig)
const start=(f,p)=>ring(f)?bout(p):rail(p)
const passed=(f,s,p)=>ring(f)?s.verdict===1:f.site==='factory'?s.give>=orders[f.id].need:railPass(s,p)
const title=f=>plan(f).name
function script(f,p){
  const strips=activeStrips(f)
  if(ring(f)) strips[1]=p.strip
  return strips
}
function award(c,p,s){
  const f=c.f,id=f.id, old=f.wins[id]
  const ok=passed(f,s,p)
  if(ring(f)) f.scouted[id]=true
  if(!ok){
    c.log(ring(f)?'The chalk is swept away. Inspect the rival’s strip or replay the bout beat by beat.':
      (p.goal&&s.give<p.goal?'Delivered '+s.give+' of '+p.goal+'. '+(p.advice||'Read the trace or ask for a hint.'):p.feedback||'Below quota. A paid shift still pays per good piece.'))
    return
  }
  if(s.pupil&&!f.apprentice){
    f.apprentice={name:p.name,strip:s.strips[0].slice()}
    c.log('Wool has done it without borrowing your strip. The House of Shares can seat a pupil in a body with this pattern.')
  }
  f.wins[id]={strips:s.strips.map(code=>code.slice()),best:Math.min(old?.best??Infinity,s.t-1),rig:f.rig||''}
  if(f.posts[id]?.failed) f.repaired[id]=true
  if(old){
    c.log((p.again||'The last passing strips are in the job book.')+' Best time · '+f.wins[id].best+' beats.')
    return
  }
  if(f.site==='bench'){
    c.log(p.won); c.xp('craft',2)
    if(id==='cradle'){
      c.give('lgDial');c.mark('apprentice','Cut a working strip at Tay’s wheel shed')
      c.log('Tay pays you with a pocket dial. Use it to put a runner to work on Eight Doors Lane. The Carrier pattern is now in your cabinet.')
    }
    if(proofs(f)===Object.keys(cards).length){
      c.mark('designer','Passed every card in the wheel shed');c.give('lgHeart')
      c.log('In a little green box, the second pawl. A clock which can decide when to stop.')
    }
  }else if(f.site==='street'){
    c.mark(p.mark,p.title);c.log(p.won); c.give('coin',4);c.xp('heart',2)
  }else if(ring(f)){
    c.log(p.win);c.xp('blade',2);c.give('coin',5+ladder.indexOf(id))
    if(medals(f)===ladder.length){
      c.mark('champion','Won the brass cup at the Boot Ring')
      c.give('lgHeart')
      c.log('Palla fishes a second pawl out of the cup. “If I had had one of these I could have got out of there long ago.”')
    }
  }else c.log('Quota reached on the test line. A paid shift takes your materials and runs while you travel.')
}
function play(c,p,n,pupil=false){
  const f=c.f
  if(!f.s){
    f.s=start(f,p)
    f.s.strips=script(f,p)
    if(pupil){f.s.pupil=true;f.s.strips[0]=f.learned.slice()}
  }
  const s=f.s
  for(let i=0;i<n&&!s.finished;i++) (ring(f)?fight:railStep)(s,p,s.strips)
  c.log(n===1?s.trace.at(-1):'Beat '+(s.t-1)+' · '+(s.finished?'drum stopped.':'paused.'))
  if(s.finished)award(c,p,s)
}
function runView(f){
  const p=plan(f),s=f.s||start(f,p),q=ring(f),crew=!q&&s.bots.length>1
  const setting=q?p.story+' '+(p.centre?'Centre beats decide first.':'Grit first.'):p.task+(f.site==='factory'?' '+series(orders[f.id].recipe):'')
  const lead=(s.finished?(passed(f,s,p)?'Passed':'Try again')+' after '+(s.t-1)+' beats':'Next beat '+s.t+'/'+p.limit)
  const strips=s.strips||script(f,p)
  const coding=(s.pupil?'A · Wool’s own strip':'A · '+names[f.a])+(crew?'   B · '+names[f.b]:'')
  return [
    p.name+' · '+lead,setting,f.rig&&fittings[f.rig][0]+' · '+fittings[f.rig][1],
    q?boutView(s,p):railView(s,p),
    coding+'\n'+listing(strips[0]),
    s.trace.slice(-3).join('\n')
  ].filter(Boolean).join('\n\n')
}
function subView(f){
  switch(f.panel){
    case 'gear':return 'One fitting at a time. '+(f.rig?'Active · '+fittings[f.rig][0]+' · '+fittings[f.rig][1]:'No active fitting.')+' Paid shifts and installed runners keep the fitting used when set up.'
    case 'tools':return 'Stops 2 to 6 · '+series(f.tools)+'\nThe hopper and dock stay fixed at 1 and 7.'
    case 'receipt':return orders[f.invoice.id].name+' · '+f.invoice.n+' delivered\n'+f.invoice.trace.join('\n')
    case 'learner':return lessonSummary(f)
    case 'manual':return manual
    case 'fight':return boutRules
    case 'trace':return f.s.trace.join('\n')
    case 'tip':return plan(f).tip||plan(f).hint
    case 'rival':return title(f)+'\n'+listing(plan(f).strip)
    case 'sensors':{
      const p=plan(f),s=f.s||start(f,p),strips=s.strips||script(f,p)
      return s.bots.map((b,i)=>peek(s,p,i,strips[i],ring(f)?senses:null)).join('\n\n')
    }
  }
}
function desk(c,add,show){
  const f=c.f,p=plan(f),s=f.s, q=ring(f),code=script(f,p)
  const disabled=p.max&&code[0].length>p.max?'Use at most '+p.max+' rules.':''
  const deskButton=(id,label,hint,fn,why='')=>show(id,label,hint,fn,why,'Test bench')
  const panel=(id,label,hint='')=>show(id,label,hint,()=>{f.panel=id;c.log(label+'.')},'','Inspect')
  if(!s?.finished){
    deskButton('run',q?'Fight to the finish':'Run to the end','Practice costs no stock. Every beat goes into the trace.',()=>play(c,p,p.limit),disabled)
    deskButton('step','Step one beat','Act once, then pause.',()=>play(c,p,1),disabled)
    deskButton('five','Run five beats','Pause early at the end of the run.',()=>play(c,p,5),disabled)
    panel('sensors','Read sensors','See which rule the runner will use on the next beat.')
    if(!s&&f.learned.length) show('pupil','Let Wool try its own strip','Use the pupil’s learned rules for body A. On success it can apply for a body of its own.',()=>play(c,p,p.limit,true),p.max&&f.learned.length>p.max?'Wool’s strip is too long for this test.':'','Lessons')
  }
  if(s){
    deskButton('restart','Rewind','Clear the current run. Keep awards and passing solutions.',()=>{f.s=null;c.log('The drum returns to the first beat.')})
    panel('trace','Read all beats','The number after # identifies the rule that fired.')
    if(s.finished&&!s.taught&&Object.keys(s.school[0]).length) show('teach','Teach Wool from this run','Learn A’s actions, including mistakes. Newer examples replace older examples with the same readings. Stores up to 96 readings.',()=>{
      teach(f,s,f.id);s.taught=true;f.panel='learner'
      c.log('Wool follows the strip with a fine wire. At each beat it tries to write a shorter rule. The pencil runs off the page once and has to be rescued.')
    },'','Lessons')
  }
  if(f.learned.length)panel('learner','Read Wool’s strip','Inspect its attempts to reproduce your examples.')
  deskButton('edit','Edit strip A · '+names[f.a],'Cut rules, switch slots or undo the last edit.',()=>{begin(f,'a');c.log('You open the reader.')})
  if(!q&&p.starts?.length===2) deskButton('editB','Edit strip B · '+names[f.b],'Can share the first strip or read another.',()=>{begin(f,'b');c.log('You open the second reader.')})
  if(f.wins[f.id]) show('restore','Load passing strip A','Copy the last successful A program into '+names[f.a]+'. Undo in the editor.',()=>{
    recordStrip(f,f.a,f.wins[f.id].strips[0]);c.log('A fresh copy of the strip that passed.')
  },'','Job book')
  if(!q&&p.starts?.length===2&&f.wins[f.id]?.strips[1]) show('restoreB','Load passing strip B','Copy into '+names[f.b]+'. If A shares this wood, both change.',()=>{
    recordStrip(f,f.b,f.wins[f.id].strips[1]);c.log('The second strip goes in.')
  },'','Job book')
  panel('tip','Ask for a hint')
  panel(q?'fight':'manual',q?'Read bout rules':'How to read a strip')
  if(q){
    if(f.scouted[f.id])panel('rival','Read the rival’s strip')
    if(!f.talked[f.id]) show('talk','Speak with '+p.owner,'',()=>{f.talked[f.id]=true;c.log(p.told)},'','Gallery')
  }
  if(f.site==='factory')authorize(c,add)
  if(f.site==='street')deploy(c,add)
  deskButton('leave','Leave the bench','Put away this run and choose another. Keep your strips and awards.',()=>{f.site='';f.s=null;c.log('You turn off the drive.')})
}
function choose(c,site,show){
  const f=c.f
  for(const [index,[id,entry]] of Object.entries(tables[site]).entries()){
    const p=site==='street'?service(f,id):entry
    const label=(f.posts[id]?.failed?'Repair · ':f.wins[id]?'Passed · ':'')+p.name
    const why=site==='bench'&&index&&!f.wins.cradle?'Pass The missing tooth first.':site==='ring'&&index>2&&medals(f)<index-1?'Win '+(index-1)+' bouts against different rivals.':''
    show('try'+id,label,p.task||p.story,()=>{
      f.site=site;f.id=id;f.s=null;c.log(p.story)
    },why,site==='bench'?index<5?'Tay’s cards':'Higher certificates':site==='street'?'Eight Doors':'Challenge')
  }
}
export default {
  id:'logic',title:'The Short Line',guide:{at:'brass',text:'Descend to Tay’s Wheel Shed to teach an automaton, lay out a factory or challenge the mechanical boxers.'},
  places,items,tests:[...tests,...poolTests],tick,
  init:()=>({racks:[broken.slice(),...names.slice(1).map(()=>[])],a:0,b:0,panel:'',site:'',editor:null,s:null,tools:'HPQLC',
    filled:{},orders:{},wins:{},talked:{},scouted:{},posts:{},repaired:{},memory:{},sources:{},learned:[],fittings:{},rig:''}),
  after(c,action,previous){
    if(c.at===previous.at||!Object.hasOwn(places,previous.at))return
    const f=c.f
    f.editor=null; f.panel=''; f.site=''; f.s=null
  },
  scene(c){
    const f=c.f
    if(!f.joined){
      if(Object.hasOwn(places,c.at)&&c.at!=='lgYard') return 'Take a reader at Tay’s Wheel Shed first.'
      return
    }
    if(!Object.hasOwn(places,c.at))return
    if(f.editor)return editScene(f)
    if(f.panel)return subView(f)
    if(atDesk(c))return runView(f)
    switch(c.at){
      case 'logicBath':return lakeView(c)
      case 'lgYard':return !f.wins.cradle?'Take The missing tooth to try your first strip. Work from the top. Only the first matching rule acts.':'Wool waits on the bench, testing its wheel against the grain of the wood. '+proofs(f)+'/9 certificates. Your strips travel with you.'
      case 'lgLine':return lineView(c)
      case 'lgRing':return medals(f)+'/6 rivals beaten. Both bodies decide before either moves. Your opponent’s strip is open to inspection after a bout.'
      case 'lgHouse':return officeView(f)
      case 'lgLane':return ['Rehearse on the public rail first. A pocket dial lets you send a passing runner home with a client. Earnings collect at the client’s address for up to three days.',...Object.entries(f.posts).map(([id,p])=>c.place(papers[id][0]).name+' · '+(p.failed?'repair requested':p.earned+' waiting, next in '+(p.due-c.hour)+'h'))].join('\n')
    }
  },
  actions(c,add){
    const f=c.f,at=c.at
    const show=(id,label,hint,run,disabled='',group='Wheel shed')=>add(id,label,{hours:0,group,hint,disabled},run)
    if(!f.joined){
      if(at==='lgYard') add('join','Take the reader from Tay',{hint:'Free instruction and a runner of your own.'},()=>{
        f.joined=true
        c.log('Tay passes you a little brass cart with a tuft of wool caught in one axle. “This is Wool. Doesn’t matter what I call it. That’s what it calls itself.” On its back, under a clear thumb of amber, there is room for a narrow strip of wood.')
      })
      return
    }
    if(!Object.hasOwn(places,at))return outpost(c,add)
    if(f.editor)return editor(c,show)
    if(at==='logicBath')return poolActions(c,add)
    if(f.panel){
      show('back','Back','Return to work.',()=>{f.panel='';c.log('You close the book.')})
      if(f.panel==='tools')crane(f,c,show)
      if(f.panel==='gear')gearMenu(c,add,show)
      return
    }
    if(atDesk(c))return desk(c,add,show)
    if(at==='lgYard'){
      choose(c,'bench',show)
      if(f.wins.cradle)show('gear','Fit the runner','Apply field skills, college licences or reagents to a reusable fitting.',()=>{
        f.panel='gear';c.log('Tay lays the clamps out in a line along the bench.')
      })
      if(f.wins.cradle&&!f.story) show('why','Ask Tay where Wool came from','',()=>{
        f.story=true
        c.log('“My father, Dorr. They paid extra when he could do a job in fewer moves. One day they sat him down at the press, laid a soft piece of wood across his knees and took a copy. Mum bought a stove with the money. I put my name on the receipt. I was very proud of being able to write it.”\n\nShe fetches a box of old reeds. “I’ve found seventeen of him so far. The House of Shares is supposed to keep a count.”')
      })
    }
    if(at==='lgLine')lineHub(c,add,show)
    if(at==='lgLane')choose(c,'street',show)
    if(at==='lgRing')choose(c,'ring',show)
    if(at==='lgHouse')office(c,add,show)
  },
  journal(c){
    const f=c.f
    if(!f.joined)return
    const notes=[]
    if(f.pool&&!c.done('logic:light'))notes.push('Lower Bell beneath the House of Shares · '+Object.keys(f.pool.wins).length+'/11 dives.')
    if(!f.wins.cradle)notes.push('Finish The missing tooth at Tay’s Wheel Shed in the Ninth Borough.')
    if(f.shift)notes.push('Short Line · '+f.shift.p.name+(f.shift.done?' ready to collect.':' in production.'))
    for(const [id,p] of Object.entries(f.posts))if(p.failed||p.earned)notes.push(p.failed?'Repair '+services[id].name+' on Eight Doors Lane.':p.earned+(p.earned===1?' parcel at ':' parcels at ')+c.place(papers[id][0]).name+'.')
    if(f.apprentice&&!f.free)notes.push('Bring a blank reed and a split escapement to the House of Shares for the pupil.')
    if(f.testimony&&!f.charter)notes.push('The House of Shares is accepting a wage petition.')
    return notes.join(' ')||undefined
  }
}
