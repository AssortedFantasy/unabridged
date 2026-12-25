import {board,copy,sail,start,shuffle,boats,crew,cur,desc,face,lanes,modes,name,prize,showMove,tag,toll,totals,compare} from './battle.mjs'
import {choose} from './pilot.mjs'
import {initializeTable,reception} from './circles.mjs'
import {opening,pause,pauseScene,pauseActions,settleNight} from './stair.mjs'
import {bench,list,table} from './people.mjs'
import {get} from './album.mjs'

const rules=[
  'Nine bells. Play one card each per bell. You may board any ferry. Higher total power on the departing ferry wins 1 point in the first three bells, 2 in the middle three and 3 in the last three. Ties add the unclaimed prize to the next bell. High score after nine wins. An exact draw counts as a draw.',
  'First player alternates. Both hands and the next draws are public. Choose a card for a preview. If you lead, your rival can answer after seeing your play. Both draw after the bell. Cards left aboard other ferries wait. The sailing ferry empties into the archives. The strongest or weakest tied target is the oldest aboard.',
  'An ordinary passage is free. Each side that didn’t win takes 1 brass, up to 9. Pay 2 when boarding to add 2 power before the card takes effect. Brass lasts for one game.',
  'Boarding effects happen once, immediately. Wake effects fire after scoring and archiving, oldest first, even on the last bell. “Next” looks one bell ahead, looping after nine. Growth ↑ and decay ↓ apply after all Wakes, even to new arrivals. Power stays between 0 and 30.',
  'Ward ◇ blocks one enemy operation, then breaks. Silence × removes ward, rate and Wake. Silent copies use their printed suit and name but skip boarding and Wake. They can still gain a new ward or rate. Effects copied onto a card use its own name, suit and location. Copies may copy once more. At 30 passengers only plays from hand can add more.'
]
const sides=['You','Rival']
const join=xs=>xs.join(' · ')||'—'
function computer(g){
  const m=choose(g.b,1,g.level)
  const id=g.b.hand[1][m.i]
  const message=g.title+' boards '+showMove(g.b,1,m)+'. '+desc(id)
  board(g.b,1,m)
  g.last=id
  return message
}
export function launch(c,id,custom){
  const f=c.f,r=custom||bench[id],lesson=id==='lesson'
  const decks=[r.ours||f.deck,Array.isArray(r.deck)?r.deck:list(r.deck)]
  const b=start(c,lesson?decks:decks.map(d=>shuffle(c,d)),r.mode,r.first??1)
  if(r.press)initializeTable(b,r.press,decks[0])
  const g=f.game={b,id,title:r.title,level:r.level,origin:c.at,info:'',i:null,last:null,custom:!!custom}
  if(r.night){g.night=r.night;opening(c,b,r.night)}
  c.move(table)
  c.log(r.greet+(b.first?'\n\n'+computer(g):' You board first.'))
}
function showBoard(b){
  return lanes.map(l=>{
    const row=[0,1].map(s=>join(crew(b,l,s).map(tag)))
    return boats[l]+(l===cur(b)?' sails':'')+' '+totals(b,l).join('–')+'  '+row.join('  /  ')
  }).join('\n')
}
function data(g){
  const b=g.b
  if(g.info==='rules')return rules.join('\n\n')
  if(g.info==='past')return [
    b.results.map((r,i)=>(i+1)+' '+boats[r.lane]+' '+r.sums.join('–')+' · '+(sides[r.winner]||'Tied')+' ('+r.stake+')').join('\n'),
    ...sides.map((s,i)=>s+' · archive in order\n'+join(b.archive[i].map(name)))
  ].filter(Boolean).join('\n\n')||'No crossings yet.'
  if(g.info==='study'){
    const ids=new Set([...b.hand[1],...b.units.map(x=>x.id),...b.draw.map(d=>d[0]).filter(Boolean)])
    return [...ids].map(id=>face(id)+' · '+desc(id)).join('\n')
  }
  const selected=g.i==null?'':face(b.hand[0][g.i])+' · '+desc(b.hand[0][g.i])+'\n'
  return 'Bell '+(b.t+1)+'/9 · You '+b.score[0]+' – '+b.score[1]+' '+g.title+' · brass '+b.brass.join('–')+'\n'+
    'Prize '+prize(b)+' · '+b.route.slice(b.t).map(l=>boats[l]).join(' → ')+(b.mode==='home'?'':'\n'+modes[b.mode].join(' · '))+'\n\n'+
    showBoard(b)+'\n\n'+
    'Rival holds '+join(b.hand[1].map(face))+(b.draw[0].length?'\nNext draws · '+b.draw.map(d=>face(d[0])).join(' / '):'')+'\n\n'+
    (b.press?b.press.info+'\n':'')+selected+(b.first?'Rival has boarded. Your play closes the bell.':'You lead. Rival will answer.')
}
export function tableScene(c){
  const g=c.f.game
  if(pause(g))return pauseScene(c,g,showBoard(g.b))
  if(g.night&&g.confirm)return 'Walk out? You lose the '+g.night.wage+' coin already posted.'
  if(g.confirm)return 'Leave the table? No prizes for a concession. In a contest this ends your run.'
  return (g.night?'Stake '+g.night.wage+' each · ':'')+data(g)
}
function preview(b,m){
  const a=copy(b)
  board(a,0,m)
  const score=totals(a)
  const winner=compare(a,score)
  const now=boats[cur(a)]+' '+score.join('–')+' · '+prize(a)+' pt'
  const waiting=lanes.filter(l=>l!==cur(a)).map(l=>boats[l]+' '+totals(a,l).join('–'))
  if(b.first){
    sail(a)
    const result=now+' · '+(winner>0?'Win':winner<0?'Lose':'Tie')+' → score '+a.score.join('–')
    if(a.t===9)return result+' · '+(a.score[0]>a.score[1]?'Victory':a.score[0]<a.score[1]?'Defeat':'Draw')
    return result+' · brass '+a.brass.join('–')+' · next '+boats[cur(a)]+' '+totals(a).join('–')+' for '+prize(a)
  }
  return now+' before reply · '+waiting.join(', ')
}
function finish(c,end,quit=false){
  const f=c.f,g=f.game,b=g.b
  c.move(g.origin)
  f.game=null
  const win=!quit&&b.score[0]>b.score[1],draw=!quit&&b.score[0]===b.score[1]
  if(quit)c.log('You tip your last passenger into your palm. The river goes dry.')
  else{
    const earned=win?3:2
    c.log((win?'Victory':draw?'Draw':'Defeat')+' · '+b.score.join('–')+' · '+earned+' proofs.')
    f.proofs+=earned;f.games++
    if(win){f.victories++;c.xp('guile',2)}
    else c.xp('heart')
  }
  if(g.id==='show'){reception(c,g,win,draw,quit);return}
  if(g.night){settleNight(c,g,win,draw,quit);return}
  if(g.custom){end(c,g,win,draw,quit);return}
  if(win){
    if(!f.won[g.id]){
      c.log(bench[g.id].after)
      if(g.id.length===3){get(c,g.id);c.give('coin',3)}
      else if(g.id==='lesson'){c.mark('lesson','Turned over Ada’s ferry board');c.give('ink')}
      else c.give('coin',2)
    }
    f.won[g.id]=(f.won[g.id]||0)+1
    const options=list(bench[g.id].deck).filter(id=>!f.album.includes(id)&&!bench[id])
    if(options.length)get(c,c.pick(options))
  }
}
function commit(c,m,end){
  const g=c.f.game,b=g.b
  const report=['You board '+showMove(b,0,m)+'.']
  board(b,0,m)
  if(!b.first)report.push(computer(g))
  const r=sail(b)
  report.push(boats[r.lane]+' '+r.sums.join('–')+' · '+(r.winner<0?'tied':(r.winner?g.title:'You')+' +'+r.stake)+'.')
  g.i=null
  if(b.t<9&&b.first)report.push(computer(g))
  c.log(report.join(' '))
  if(b.t===9)finish(c,end)
}
export function tableActions(c,add,end){
  const g=c.f.game,b=g.b
  if(pause(g)){pauseActions(c,add,g);return}
  function menu(id,label,fn,hint='',group='Table'){
    add(id,label,{hours:0,group,hint},()=>{fn();c.log(label+(label.endsWith('…')?'':'.'))})
  }
  if(g.confirm){
    menu('cancel','Keep playing',()=>{g.confirm=false})
    add('resign','Concede now',{hours:0},()=>finish(c,end,true))
    return
  }
  if(g.info){
    menu('return','Return to game',()=>{g.info=''})
    return
  }
  if(g.i==null){
    b.hand[0].forEach((id,i)=>menu('pick'+i,face(id),()=>{g.i=i},desc(id),'Your hand'))
    add('suggest','Ask Ada for a line',{hours:0,hint:'Suggest a play from public information. You still choose the ferry.',group:'Table'},()=>{
      const m=choose(b,0,2)
      g.i=m.i
      c.log('Ada points to '+showMove(b,0,m)+'. “I’d try that.”')
    })
  }else{
    for(const pay of b.brass[0]>=toll(b)?[false,true]:[false])for(const lane of lanes){
      const m={lane,i:g.i,pay}
      add('board'+lane+(pay?'p':''),boats[lane]+(pay?' · pay '+toll(b)+' for +2':''),{
        group:'Board '+name(b.hand[0][g.i]),hours:0,hint:preview(b,m)
      },()=>commit(c,m,end))
    }
    menu('hand','Choose another card',()=>{g.i=null})
  }
  for(const [id,label] of [['rules','Rules'],['study','Read rival and board cards'],['past','Scores and archives']]){
    menu(id,label,()=>{g.info=id})
  }
  menu('concede','Concede…',()=>{g.confirm=true})
}
