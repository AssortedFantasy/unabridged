import {cards} from './stock.mjs'
import {name,desc,face,modes,shuffle} from './battle.mjs'
import {bench,list} from './people.mjs'
import {get,stock,back,link} from './album.mjs'
import {launch} from './match.mjs'

const cups={
  apprentices:{
    label:'Bootmakers’ Cup',condition:'Any deck. Two wins in three for a purse of 5 coin.',
    rounds:['lesson','house','Q17'],modes:['home','guild','lee'],coin:5,
    story:'The apprentices pass a leather hat round the room. The lining is red. “We chipped in for the purse,” says a lad with a nail in his mouth. “The hat you can have for free.”'
  },
  salt:{
    label:'Salt Circuit',condition:'At most three suits. Two wins in three for 8 coin and a gem.',
    rounds:['O17','G18','I18'],modes:['fire','moon','low'],coin:8,
    story:'On the last night the salt merchants walk out to meet the tide. Where the water takes their ankles they stop, bend down and pull a single blue crystal from the sea. The whole tide is made of them.'
  },
  palace:{
    label:'Royal Regatta',condition:'Bring at least two restored masterworks. Two wins in three for the crown and 15 coin.',
    rounds:['C18','O18','queen'],modes:['loan','rain','frost'],coin:15,
    story:'The monarch stares at the result, then at your forehead. “Suppose we try something.” The paper crown rests on your head for three breaths. In that time the road under the palace turns itself to face Brackenford. The royal baggage starts out at once.'
  },
  draft:{
    label:'Widow’s Draft',condition:'Borrow twelve cards. Beat the drafter twice in three games to keep up to three new prints.',
    rounds:['widow','widow','widow'],modes:['home','guild','wreck'],coin:4,
    story:'The widow slides the best three portraits out of the pack. “I remember having my picture taken. It was winter. By the time the print came out there was enough snow in the picture to bury me.”'
  }
}
const challengers={
  queen:{title:'The paper queen',level:3,deck:'Q21 M21 O21 C21 G21 I19 C1 C8 Q6 G16 I4 M12',
    greet:'The queen has a small piece missing from one ear where the royal mouse once tried to nibble her. A paper soldier pats you down for matches.'},
  widow:{title:'Hester Wood',level:2,greet:'Hester cuts the deck with the edge of a thumbnail. “My husband’s still in here somewhere. Put him in a good seat if you draw him.”'}
}
function reason(f,id){
  if(id==='palace'&&f.deck.filter(key=>cards[key].no===21).length<2)return 'Need two masterworks in play deck.'
  if(id==='salt'&&new Set(f.deck.map(k=>k[0])).size>3)return 'Bring at most three suits.'
  return ''
}
function rival(r){
  const cup=cups[r.id],id=cup.rounds[r.round]
  return {...(challengers[id]||bench[id]),mode:cup.modes[r.round],first:r.round===1?0:1}
}
function make(c,id){
  const r=c.f.run={id,wins:0,round:0,choices:[],other:[],pack:[],pool:[]}
  if(id==='draft'){
    r.pool=shuffle(c,stock).slice(0,24)
    r.pack=r.pool.splice(0,8)
    c.log('Hester unties three packets of eight, all different. Take the first pick in each packet. She takes one after each of your picks. You will play against the twelve she keeps.')
  }else c.log('The porter writes your name beside '+cups[id].label+'.')
}
function draftPick(c,id){
  const r=c.f.run
  r.choices.push(id)
  const left=r.pack.filter(k=>k!==id)
  // The widow prizes a shared suit and riders for her growing themes.
  const affinity={M:['M','O'],O:['O','I'],I:['I','C'],G:['G','M'],Q:['Q','G'],C:['C','Q']}
  function value(k){
    const card=cards[k]
    const matches=r.other.filter(x=>affinity[k[0]].includes(x[0])).length
    const synergy=matches*.36+(card.no>=13?1:0)
    return Math.min(card.p,6)+(card.p<3?2:0)+(card.wake?1:0)+synergy
  }
  const chosen=left.slice().sort((a,b)=>value(b)-value(a))[0]
  r.other.push(chosen)
  r.pack=left.filter(k=>k!==chosen)
  if(!r.pack.length)r.pack=r.pool.splice(0,8)
  c.log('You keep '+name(id)+'. Hester takes '+face(chosen)+' · '+desc(chosen))
}
export function contestScene(c){
  const f=c.f,r=f.run
  if(f.screen==='practice')return 'Choose a local law. Test your deck against the night porter. Games earn proofs, with no stakes or portrait prizes.'
  if(f.screen!=='events')return
  if(!r)return 'The Silver Thimble · '+Object.values(f.cups).reduce((n,v)=>n+v,0)+' trophies\n\nEach contest lasts up to three games. You can leave between rounds and change your deck within the entry rules. Conceding a game ends the contest.'
  if(r.cancel)return 'Give up '+cups[r.id].label+'? Your collection stays intact. Drafted cards return to the house.'
  const score=cups[r.id].label+' · '+r.wins+' wins in '+r.round+' games. Need 2 wins.'
  if(r.pack.length)return 'Packet '+(1+Math.floor(r.choices.length/4))+'/3 · pick '+(1+r.choices.length)+'/12\n\n'+
    'You · '+(r.choices.map(face).join(', ')||'—')+'\nHester · '+(r.other.map(face).join(', ')||'—')
  const npc=rival(r)
  return score+'\n\n'+npc.title+' · '+modes[npc.mode].join(' · ')+'\n'+(r.id==='draft'?
    'Your picks · '+r.choices.map(face).join(', ')+'\nHester · '+r.other.map(face).join(', '):
    'Their deck · '+list(npc.deck).map(face).join(', '))
}
export function contests(c,add){
  const f=c.f,r=f.run
  if(f.screen==='practice'){
    Object.entries(modes).forEach(([mode,[label,hint]],i)=>{
      add('try'+mode,label,{hint,group:i<5?'House rules':'River rules'},()=>launch(c,'spar',{...bench.house,mode}))
    })
    link(c,add,'events','Return to contests','','events')
    return true
  }
  if(f.screen!=='events')return false
  if(!r){
    for(const [id,cup] of Object.entries(cups)){
      add('cup'+id,cup.label+(f.cups[id]?' · ×'+f.cups[id]:''),{hours:0,hint:cup.condition+' '+cup.modes.map(m=>modes[m][0]).join(' / '),disabled:reason(f,id)},()=>make(c,id))
    }
    link(c,add,'practice','Play a friendly','Choose from ten local rules.','practice')
  }else if(r.cancel){
    add('forfeit','Withdraw from contest',{hours:0},()=>{f.run=null;c.log('The porter rubs out your name.')})
    add('stay','Keep your place',{hours:0},()=>{r.cancel=false;c.log('Your chair is ready.')})
    return true
  }else{
    if(r.pack.length)for(const id of r.pack){
      add('draft'+id,face(id),{hours:0,hint:desc(id),group:'Draft one'},()=>draftPick(c,id))
    }
    else{
      const npc=rival(r)
      add('round','Face '+npc.title,{hint:r.round===1?'You lead on odd bells.':'You lead on even bells.',disabled:reason(f,r.id)},()=>{
        if(r.id==='draft'){npc.deck=r.other;npc.ours=r.choices}
        launch(c,'circuit',npc)
      })
      if(r.id!=='draft')link(c,add,'deck','Change your deck',cups[r.id].condition,'deck')
    }
    add('withdraw','Withdraw…',{hours:0},()=>{r.cancel=true;c.log('The porter pauses with his chalk.')})
  }
  back(c,add)
  return true
}
export function settle(c,g,win,draw,quit){
  if(g.id!=='circuit')return
  const f=c.f,r=f.run
  r.round++
  if(win)r.wins++
  const cup=cups[r.id]
  if(quit||r.wins+3-r.round<2){
    c.log('Out of the running for '+cup.label+'. The porter returns your entry slip. “Keep it. Next time all you do is change the date.”')
    f.run=null
    return
  }
  if(r.wins<2){
    c.log((draw?'A drawn game costs a round. ':'')+'Still in the running for '+cup.label+'.')
    return
  }
  f.cups[r.id]=(f.cups[r.id]||0)+1
  c.give('coin',cup.coin);c.xp('heart',2)
  c.log(cup.story)
  if(r.id==='palace'){
    c.mark('champion','Won the Royal Regatta')
    c.give('cardsToken')
  }
  if(r.id==='salt')c.give('gem')
  if(r.id==='draft'){
    c.mark('drafter','Beat Hester at the Widow’s Draft')
    const missing=r.choices.filter(id=>!f.album.includes(id)).sort((a,b)=>cards[b].no-cards[a].no)
    for(const id of missing.slice(0,3))get(c,id)
  }
  f.run=null
}
