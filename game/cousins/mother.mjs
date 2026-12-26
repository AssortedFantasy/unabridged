import {decks,kin,who,names,tempers,gifts} from './kin.mjs'
import {open,back,giftsOf,ids,tie,relation,skilled,nurse,change} from './table.mjs'

// Guest pairs have two needs apiece. All combinations are possible on the original
// sixteen skills. A fourth berth takes evacuees from the Hall of the Two Wives.
const rooms=[
  ['Two folding cots','Minka','Len',
    ['I sleep sitting up. Can you saw the legs off one end?','I want someone who won’t mind the shape of my face in the morning.'],
    ['Could we have a story? Something with a dog in it.','I want the wrong people to be afraid of us for a change.'],
    0,0,1,3,
    'The dog in the story has eight legs, all of them very short. Someone gets up to mark the length of the cot in chalk. By the time the saw arrives the two visitors are fast asleep.'],
  ['The low cabin','Jo','Grace',
    ['Why are there two doors lettered OUT?','I like a person who knows a good insult. I collect them now.'],
    ['The teacher took my other shoe. Don’t go in there alone.','Would somebody wake me at six sharp? I want to see my first sunrise outside.'],
    2,2,3,1,
    'Grace comes back wearing both shoes and, for good measure, the teacher’s hat. Jo writes a terrible word on the door in a confident hand.'],
  ['The chapel','The widow','The widower',
    ['Tell me how many times he’s done this.','I haven’t had a good night out in six months.'],
    ['Can someone make a chest for his clothes?','I could do with someone who knows about housekeeping.'],
    2,3,0,1,
    'The spouses count out the good silver. Exactly two sets. The widow takes him out on the town. The chest is ready by morning. They burn the clothes.'],
  ['Pilot room','A passenger','Toll, the porter',
    ['I want someone who can answer when the other island calls.','I need to hear a kind voice in the dark.'],
    ['It’s only a dream. I’d like somebody to tell it to anyway.','I want the sort of person who can make a joke about it.'],
    1,0,3,2,
    'People on a far shore can hear the laughter. A little yellow flag breaks out on the mast. For the first time since she came ashore the Aunt has a crew.']
].map(([name,l,r,left,right,a,b,d,e,end],i)=>({i,name,l,r,left,right,a,b,d,e,end}))
export const motherInit=()=>({berths:[[],[],[],[]],boarded:[],received:[],bunk:0,berthDeck:0,launch:''})
const available=c=>c.done('pair:firstChair')?rooms:rooms.slice(0,3)
const visible=c=>Object.keys(c.f.clients).length===3
const visitor=c=>c.state.flags.pair?.chair?.pilot
function crossing(c,add){
  if(!c.f.name||!c.done('pair:firstChair')||!c.items.pairFork)return
  const f=c.f,guest=visitor(c)
  if(!f.page){
    button(add,'pilotRoom','Show the porter to the pilot room',()=>{f.bunk=3;open(f,'berth')},'Two hosts can take in '+(guest?.name||'a passenger')+' from Saltwich and the porter.')
    if(c.done('cousins:pilot'))add('pilotBoat','Take the pilot boat to the porter’s steps',{hint:'Straight to the rescue at the Hall of the Two Wives.'},()=>{
      c.move('pairSteps');c.log('The ferry lands on a piece of wedding cake the size of a small island. Behind it the chairs are lined up in rows.')
    })
  }
}
const request=r=>r.l+' needs '+gifts[r.a]+' and someone '+tempers[r.b]+'. '+r.r+' needs '+gifts[r.d]+' and someone '+tempers[r.e]+'.'
function service(f,r,crew=f.berths[r.i]){
  return [
    [gifts[r.a],crew.some(i=>skilled(f,i,r.a))],
    [tempers[r.b],crew.some(i=>kin[i].temper===r.b)],
    [gifts[r.d],crew.some(i=>skilled(f,i,r.d))],
    [tempers[r.e],crew.some(i=>kin[i].temper===r.e)],
    ['friendly hosts',crew.length===2&&tie(f,...crew)>=1],
    ['trust 2 each',crew.length===2&&crew.every(i=>f.trust[i]>=2)]
  ].filter(([label,ready])=>!ready).map(([label])=>label)
}
function status(f,r){
  const crew=f.berths[r.i],todo=service(f,r)
  return (crew.length?names(crew):'Unstaffed')+' · '+(f.boarded.includes(r.i)?'sleeping':todo.length?'needs '+todo.join(', '):'ready')
}
function line(c){
  const f=c.f
  return [
    'A page in Grandmother Helda’s hand. “What you earn out of this house you owe to the folk as come in through the door. When you have had three paid jobs on my account, let all six sleep over. Then you can have the ship.”',
    f.clients.wedding==='sea'?'Two young sailors are ashore on leave.':'The ex-fiancés have brought their very small dog.',
    f.clients.window==='escape'?'Grace slipped out of school after Jo in a borrowed coat.':'Jo has brought her oldest pupil, Grace.',
    f.clients.move==='open'?'The three-door house is full of solicitors. Both spouses want a break.':'The two spouses have turned up with half a funeral wreath apiece.',
    'Give each room two different Nocks for the night. Between them they need both skills and both temperaments. Feed them if they need trust or a better tie. A host can only serve one room. Reopen a room to change its hosts.',
    available(c).map(r=>r.name+' · '+status(f,r)).join('\n'),
    f.launch?'The Mustard Aunt is in service as '+(f.launch==='ship'?'a relief ship.':'a school for spare relations.'):''
  ].filter(Boolean).join('\n\n')
}
export function motherScene(c){
  const f=c.f
  if(f.page==='mother')return line(c)
  if(f.page==='berth'){
    const r=rooms[f.bunk]
    const guest=f.bunk===3&&visitor(c)
    return [r.name+'\n'+(guest?guest.name+', '+guest.trade:r.l)+' · “'+r.left.join(' ')+'”\n'+r.r+' · “'+r.right.join(' ')+'”',
      request(r),status(f,r),f.boarded.includes(r.i)?r.end:''].filter(Boolean).join('\n\n')
  }
}
const button=(add,id,label,fn,hint='',group='Mother’s account')=>add(id,label,{group,hours:0,hint},fn)
export function motherActions(c,add){
  const f=c.f
  crossing(c,add)
  if(!visible(c)&&!(f.page==='berth'&&f.bunk===3))return false
  if(!f.page||f.page==='office'){
    button(add,'mother','Open Mother’s account',()=>open(f,'mother'),'A place to sleep for everyone the Nocks have worked for.')
    return false
  }
  if(f.page==='mother'){
    back(f,add)
    for(const r of available(c))button(add,'bunk'+r.i,r.name+' · '+r.l+' & '+r.r,()=>{f.bunk=r.i;open(f,'berth')},request(r)+' '+status(f,r))
    if(!f.launch&&[0,1,2].every(i=>f.boarded.includes(i))){
      add('launch','Refloat the Mustard Aunt',{hours:6,hint:'Permanent. Carry a spare galley for chair rescues. Gain a captain’s coat and ferry passage to the Red Cantons.'},()=>{
        f.launch='ship';c.mark('launch','Launched the Mustard Aunt');c.give('cousinsCoat')
        c.log('The first inch is the worst. The ship goes down her ways in silence, turns at the bottom and knocks the end off a pier. “Mother would have liked that,” says Lou. The family will keep the gangplank down at Rimhaven between missions.')
      })
      add('school','Keep the hull on blocks',{hours:6,hint:'Permanent. Train relief workers for chair rescues. Gain the school bell. Allow teaching on the same deck.'},()=>{
        f.launch='school';c.mark('school','Opened a school for relatives');c.give('cousinsBell')
        c.log('At seven the first pupils arrive in sailor suits. At eight they are practised in the art of sitting up with a sick dog. At nine one of the lads puts his hand up. “If nobody needs us, can we be related to each other?” At ten there is a very large wedding.')
      })
    }
    return true
  }
  if(f.page!=='berth')return false
  const r=rooms[f.bunk],crew=f.berths[r.i],todo=service(f,r)
  if(visible(c))button(add,'mother','See all cabins',()=>open(f,'mother'))
  else back(f,add)
  if(f.boarded.includes(r.i)){
    button(add,'swap','Change the watch',()=>{f.boarded=f.boarded.filter(i=>i!==r.i)},'Reopen this room. You keep your rewards.')
    return true
  }
  add('tuck','Tuck them in',{disabled:todo.join(', '),hours:2,hint:'Keep this pair here for the night. Both gain trust on the first match.'},()=>{
    c.log(r.end)
    f.boarded.push(r.i)
    if(!f.received.includes(r.i)){
      f.received.push(r.i)
      for(const i of crew)nurse(f,i)
      change(f,...crew,1);c.xp('heart',2)
      if(r.i===3){c.mark('pilot','Gave a chair passenger a place to sleep');c.give('cousinsFlag');c.log('You can keep the yellow flag. Fly it to call another family in from the water.')}
    }
    if([0,1,2].every(i=>f.boarded.includes(i))&&c.mark('mother','Made good on Mother’s account')){
      c.log('Hal fishes an envelope out of the cutlery drawer and slides it down the table to you. “That’s the ship, Cousin. Now what are we going to do with her?”')
    }
    open(f,visible(c)?'mother':'')
  })
  for(const i of crew)button(add,'dismiss'+i,'Release '+who(i),()=>crew.splice(crew.indexOf(i),1))
  if(crew.length<2){
    for(const [j,[label]] of decks.entries())if(f.berthDeck!==j)
      button(add,'dorm'+j,label,()=>{f.berthDeck=j},names(ids.slice(4*j,4*j+4)),'Other decks')
    for(const i of ids.slice(4*f.berthDeck,4*f.berthDeck+4)){
      if(crew.includes(i))continue
      const used=f.berths.findIndex(p=>p.includes(i))
      const missing=service(f,r,[...crew,i])
      if(used<0)add('assign'+i,'Ask '+who(i),{hours:0,group:decks[f.berthDeck][0],hint:giftsOf(f,i)+', '+tempers[kin[i].temper]+', trust '+f.trust[i]+(crew.length?', '+relation(tie(f,i,crew[0])):'')+'. '+(missing.length?'Still need '+missing.join(', '):'Ready.')},()=>crew.push(i))
    }
  }
  return true
}
