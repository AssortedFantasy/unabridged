// Standalone reverse crossings and the paper residents. All appear under
// one optional doorway in the parlour. Job sites are the only field hooks.
import {cases,inspections,names} from './backs.mjs'
import {make,source,voyageActions,voyageScene} from './turnover.mjs'
import {home} from './people.mjs'
import {face,modes} from './battle.mjs'
import {blankPost,postMenu,postProgress,postScene,postSign,postTravel} from './nightpost.mjs'
import {active} from './edition.mjs'
export const under='cardsVerso'
export const versoInit=()=>({game:null,stock:'plain',best:{},people:{},mate:'',focus:'',visits:[],ending:'',rewards:{},page:'river',post:blankPost()})
const crew=r=>Object.keys(r.people)
const settled=r=>crew(r).filter(k=>r.people[k]==='ashore')
const title=k=>cases[k].person
const seam=c=>c.f.verso.ending
const here=(c,k)=>c.place(cases[k].at).name
const status=(c,k)=>{
  const r=c.f.verso
  if(r.mate===k)return 'Your mate'
  return r.people[k]==='ashore'?'Lives at '+here(c,k):r.people[k]==='walk'?'Take to '+here(c,k):'At the landing'
}
export function versoDoor(c,add){
  const r=c.f.verso
  add('verso',r.game?'Resume the reverse crossing':'Turn over the green felt',{group:'Nine Crossings',hours:0,
    hint:'Solitaire. Control both sides of a printed card to get the people on the backs out alive.'},()=>{
    c.move(under)
    c.log(crew(r).length?'The paper town slides into view.':'At one corner of the game board you notice a patch of darning. Behind it, in black on green, a man is doing the other side. “They’ve begun cutting the backs off,” he says. “All this new work on the fronts.”')
  })
}
export function versoNote(c){
  const r=c.f.verso
  if(!r)return
  if(r.game)return 'Reverse crossing · '+(r.game.letter||cases[r.game.key].title)+'. Turn over the felt at the Silver Thimble.'
  const waiting=crew(r).filter(k=>r.people[k]==='walk')
  if(waiting.length)return 'Find homes · '+waiting.map(k=>title(k)+' at '+here(c,k)).join(', ')+'.'
  if(r.best.knot>=cases.knot.target&&!r.ending)return 'Choose a binding with Ada’s father under the green felt.'
}
export function versoScene(c){
  const r=c.f.verso
  if(r.game)return (r.game.parcels?postProgress(r.game)+'\n':'')+voyageScene(r.game)
  if(r.page==='post')return postScene(c)
  if(r.focus){
    const k=r.focus,p=cases[k]
    return title(k)+' · '+status(c,k)+'\n'+(r.people[k]==='ashore'?p.shore:p.ask)+'\nMate · '+p.power+'\nHome · '+here(c,k)+'. '+p.work+'.'
  }
  if(r.page==='people')return 'One mate at a time. Take someone home to meet them in the world instead. You can send a letter of recall from here.\n'+crew(r).map(k=>title(k)+' · '+status(c,k)).join('\n')
  if(r.page==='spine')return 'Ada’s father has found three ways to make the book last. The passengers have each brought a chair to the meeting. A few are sitting on the chairs. The rest are standing on them.\n'+
    'Rescued '+crew(r).length+'/6 · homes found '+r.visits.length+'/6 · living ashore '+settled(r).length+'.\n'+
    (c.f.ending?'Ada has brought the register you made. Bind it in for '+register[c.f.ending][2]+'.':'A blank page for the white ferry. Finish the wreck inquiry before binding to include the register and collect its reward.')
  const f=c.f
  return 'Turn one card to play both sides. Meet the inspection on enough departures in nine bells. Card powers, Wakes and brass work as usual. Both sides are yours.\n'+
    'Face · '+source[r.stock]+' deck. Back · local passengers. Mate · '+(r.mate?title(r.mate):'none')+'. '+crew(r).length+'/6 rescued.'+
    (crew(r).length<3?' Reach three to find the binder.':r.best.knot>=cases.knot.target?(r.ending?' Binding · '+bindings[r.ending].name+'.':' Speak to Ada’s father.'):' The knot is within reach.')+
    (r.stock==='open'?'\n'+active(f).map(face).join(' · '):'')
}
export function finish(c){
  const f=c.f,r=f.verso,g=r.game,k=g.key,p=cases[k]
  r.game=null
  const best=r.best[k]||0
  r.best[k]=Math.max(best,g.safe)
  if(g.safe<g.target){
    c.log('Only '+g.safe+' safe. Ada undoes the last knot with her teeth. “Back to where we started.”')
    return
  }
  c.log(g.safe+' safe crossings. The paper holds.')
  if(best<g.target){
    c.log(p.rescue)
    f.proofs+=4;c.xp(p.skill||'heart',2)
    if(k==='knot'){
      c.mark('binder','Found Ada’s father in the knot of the book')
      c.give('cardsNeedle')
      c.log('“If you tie it tight you’ll keep both sides safe,” he says. “If you leave it loose you can get a hand through. Best to ask them.”')
    }else{
      r.people[k]='here'
      c.mark('back'+k,'Brought '+p.person+' through the card')
      c.log('Four proofs and a new portrait for the small press. Find '+title(k)+' at the landing to invite a mate or take someone home.')
      if(crew(r).length===1){
        c.give('cardsPressman')
        c.log('A little jointed pressman stands up on your thumb. “I could keep a hand still for you,” he says. “Say on the back stairs, in Crow Court.”')
      }
      if(crew(r).length===6){c.mark('land','Brought six people off the backs');c.give('gem')}
    }
  }
  if(best<9&&g.safe===9){
    c.give('cardsToken');f.proofs+=3
    c.log('All nine safe. A white ferry token and three more proofs.')
    c.mark('together','Made nine safe crossings on the turn of a card')
  }
}
export function field(c,add){
  const r=c.f.verso
  if(!r)return
  postTravel(c,add)
  for(const k of crew(r)){
    const p=cases[k]
    if(c.at!==p.at)continue
    if(r.people[k]==='walk')add('settle'+k,'Find a home for '+title(k),{hours:c.rank(p.skill)>=3?0:2,group:'People on the backs',hint:'Available here for work. Recall by post at the Silver Thimble.'},()=>{
      r.people[k]='ashore';c.log(p.shore)
      if(!r.visits.includes(k)){
        r.visits.push(k);c.xp(p.skill,2)
        if(k==='helm'&&c.done('draughts:double'))c.log('The interpreter and your double have to sit on opposite sides of the room before their hands stop trying to shake one another.')
        if(r.visits.length===3){c.mark('neighbours','Found three homes for the backs');c.give('cardsToken',2)}
      }
    })
    if(r.people[k]==='ashore'&&c.hour>=(r.rewards[k]||0))add('help'+k,p.work,{group:'People on the backs',hours:1,
      hint:Object.entries(p.pay).map(([id,n])=>n+' '+c.item(id).name).join(' · ')+'. Every 24 hours.'},()=>{
      c.log(p.effect)
      for(const [id,n] of Object.entries(p.pay))c.give(id,n)
      r.rewards[k]=c.hour+24
    })
  }
}
function resident(c,add,k){
  const r=c.f.verso,p=cases[k],status=r.people[k],group=title(k)
  if(status==='here'){
    if(k!==r.mate)add('rvmate','Take '+title(k)+' as mate',{group,hours:0,hint:p.power+(r.mate?' Relieve '+title(r.mate)+'.':'')},()=>{
      r.mate=k;c.log('“I know a few things about getting by on the back of a card.”')
    })
    else add('rvstand','Stand down your mate',{group,hours:0},()=>{r.mate='';c.log('Off duty for the moment.')})
    add('rvescort','Offer a home at '+here(c,k),{group,hours:0,hint:'Visit the place to settle. Gives up the mate’s position.'},()=>{
      if(r.mate===k)r.mate=''
      r.people[k]='walk';r.focus='';c.log('You tuck '+title(k)+' into an empty pocket. Go to '+here(c,k)+'.')
    })
  }else{
    add('rvrecall',status==='ashore'?'Bring back by post':'Call off the journey',{hours:status==='ashore'?2:0,group,hint:'Work ashore stops. Available as mate again.'},()=>{
      r.people[k]='here';c.log(status==='ashore'?p.leave:'You keep a place at the landing.')
    })
    if(status==='ashore'&&r.ending==='loose'){
      add('rvdoor','Step through to '+here(c,k),{hours:0,group,hint:'Free one-way passage to a settled friend.'},()=>{
        c.move(p.at);r.focus='';r.page='river';c.log('The two covers snap shut behind you.')
      })
    }
  }
  add('rvalley','Back to the landing',{hours:0},()=>{r.focus='';c.log('The ferry bell carries right through the book.')})
}
const bindings={
  loose:{name:'Loose leaves',hint:'Reach any settled friend from here in an instant. Three different homes needed.',
    text:'Ada’s father passes the needle exactly once through the spine. The rest of the distance between the two worlds he leaves to the reader. By the morning a boy has made the journey eighteen times on a dare.'},
  thread:{name:'Double thread',hint:'Keep two extra cuts and one pardon for every further reverse voyage. Includes the night post.',
    text:'“Go on. As tight as you can.” You wind the thread around two fingers. Ada takes one side of her father and you take the other. His face no longer comes off on your thumb.'},
  leaf:{name:'A leaf of their own',hint:'Collect 3 proofs each day at the crossings. First printing pays 15 coin. Bring all six residents through.',
    text:'The people on the backs get a book of their own and immediately begin to ask difficult questions about the illustrations. For a frontispiece they choose you. You are the person in the background looking at the main picture.'}
}
// The register earns its one-time bonus only if complete at binding.
const register={double:['cardsToken',3,'3 White ferry tokens'],public:['coin',12,'12 coin'],blank:['ink',3,'3 ink']}
function bind(c,add){
  const r=c.f.verso
  for(const [key,b] of Object.entries(bindings)){
    add('rvbind'+key,b.name,{hours:2,hint:'Permanent. '+b.hint,
      disabled:key==='loose'&&r.visits.length<3?'Find three homes.':key==='leaf'&&crew(r).length<6?'Bring six through.':''},()=>{
      r.ending=key;r.page='river'
      c.mark('bound'+key,'Bound the two shores · '+b.name)
      if(key==='leaf')c.give('coin',15)
      c.log(b.text)
      if(c.f.ending){
        const [item,n,note]=register[c.f.ending]
        c.give(item,n)
        c.log('Ada fits the register inside the back cover. Your share for the white ferry pages · '+note+'.')
      }
    })
  }
}
export function versoActions(c,add){
  const r=c.f.verso
  const out=()=>add('rvout','Return to the parlour',{hours:0,group:'Green felt',hint:r.game?'Leave this crossing set.':''},()=>{
    c.move(home);c.log('The corner of the felt is back in place.')
  })
  if(r.game){
    if(r.game.parcels&&r.game.b.t===9&&!r.game.panel)postSign(c,add,r.game)
    return voyageActions(c,add,r.game,()=>finish(c),out)
  }
  if(r.focus)return resident(c,add,r.focus)
  const page=(key,text,hint)=>add('rv'+key,text,{group:'Green felt',hours:0,hint},()=>{r.page=key;c.log(text+'.')})
  if(r.page==='river'){
    for(const [k,p] of Object.entries(cases)){
      if(k==='knot'&&crew(r).length<3)continue
      const best=r.best[k]||0
      const hint=k==='knot'?'Changing inspections.':inspections[p.plan.split(' ')[0]][0]+(k==='helm'?', then swap sides.':'.')
      add('sail'+k,p.title+(best?' · best '+best+'/9':''),{hours:1,group:'Reverse crossings',hint:hint+' Need '+p.target+' safe. '+modes[p.mode][0]+'.'+(best>=p.target?' Rescued.':'')},()=>{
        r.game=make(c,k)
        c.log(p.pitch)
      })
    }
    const order=Object.keys(source),next=order[(order.indexOf(r.stock)+1)%order.length]
    add('rvstock','Use '+source[next].toLowerCase()+' deck',{hours:0,group:'Green felt',hint:'Cycle among Ada’s starter, your standard twelve and your open deck in their filed order.'},()=>{
      r.stock=next;c.log(source[next]+' deck to the front.')
    })
    if(crew(r).length)page('people','Visit the landing','Choose a mate or take someone home.')
    if(crew(r).length)page('post','Run the night post','Assemble a route from three packets of cards. Ride your own ferry between their addresses.')
    if(r.best.knot>=cases.knot.target&&!r.ending)page('spine','Talk to Ada’s father','Choose a permanent binding.')
    if(seam(c)==='leaf'&&c.day!==r.edition)add('rvprint','Collect the day’s printing',{hours:0,hint:'Three proofs.'},()=>{
      c.f.proofs+=3;r.edition=c.day;c.log('The book is doing particularly well among people who recognise themselves in the crowd.')
    })
  }else{
    if(r.page==='people')for(const k of crew(r))add('rvsee'+k,title(k),{hours:0,hint:status(c,k)+'. '+cases[k].power},()=>{
      r.focus=k;c.log(r.people[k]==='ashore'?'News from '+here(c,k)+'. You open the letter with the edge of a card.':cases[k].rescue)
    })
    if(r.page==='spine')bind(c,add)
    if(r.page==='post')postMenu(c,add)
    page('river','Back to the crossings')
  }
  out()
}
