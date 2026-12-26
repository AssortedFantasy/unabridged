// One spoon through two tops. Each table has its own declared lead,
// colour and bank. A plate hit in the far room takes the opposite sign.
import {people} from './people.mjs'
import {seat,beginTurn,response,finishTurn,fair} from './match.mjs'
import {rollValues,layout,lights,windows,cost,stroke,mark,boards,rack} from './ring.mjs'
export const pairs=[
  {title:'The serving hatch',ids:[1,0],boards:[0,2],kit:['wick','wick','wick'],sign:-1,
    ask:'Win the combined score. The two dining rooms look at opposite sides of the same spoon.',
    opens:'There are two floors to the kitchen. Push down on the spoon in one and the other end comes up through a hole in the ceiling below. A ball sits at either end. The sisters don’t even have to count.',
    closes:'A long shriek of delight comes from the pantry. “You can do it after all!” Two faces appear in the hatch. For once both girls are in the same room. One is four or five years older than the other.'},
  {title:'The twins’ terms',ids:[2,1],boards:[2,0],sign:1,
    ask:'Win in each dining room. Both spoons point the same way. Bring your own rack.',
    opens:'Noon replaces the handle with a wishbone. “One thumb to do two people’s work. I could sack half the boys.” Both of the sisters look at you.',
    closes:'Noon sets a second place at the long table for the first time. The sisters have insisted on two wages, too. “Any more arguments,” says the smaller one, “and we’ll take up separate sports.”'},
  {title:'Rescue the supper',ids:[4,6],boards:[4,5],sign:-1,
    ask:'Protect the back room. Lose or draw at the front while winning the back by at least five. Bring your own rack.',
    opens:'A good, loud game out front will keep the owner in his box. A quiet burglary at the rear will get two hot pies and a crock of cream away to the street before it gets cold.',
    closes:'Only the cream gets away. The old man of the shop opens a window and catches a pie in either hand. Half an hour later he sends for a spoon. You get your share in the end.'},
  {title:'A private party',ids:[7,8],boards:[6,0],sign:-1,
    ask:'Beat Old Sunday on her board and Polly on your house board at the same time.',
    opens:'A gentleman in the smoking room looks up just in time to see two women of very different sizes shake hands across a pincushion.',
    closes:'Sunday sends you the pincushion. Polly has worked a little map of the two games in it with stitches so small you need a glass to follow the run.'}
]
export function startDouble(c,i){
  const f=c.f,q=pairs[i]
  const games=q.ids.map((id,j)=>{
    const p=people[id],t=i===3&&j===1?f.board:boards[q.boards[j]]
    const m=seat(p,q.kit||f.rack,t,6)
    beginTurn(m,p);return m
  })
  f.double={i,games,turn:0,flips:1,flip:false,book:false,retire:false}
  c.log(q.opens)
}
const margin=s=>s[0]-s[1]
export function wonPair(i,a,b){
  if(i===0)return margin(a)+margin(b)>0
  if(i===2)return margin(a)<=0&&margin(b)>=5
  return margin(a)>0&&margin(b)>0
}
const state=m=>[
  people[m.enemy].name+' · '+m.t.board.title+' · bank '+m.bank.join('–')+' · lights '+windows(m.t.w)+' · fair '+fair(m).join(', ')+'.',
  layout(m.t)+'. '+lights(m.t)
].join('\n')
const orientation=d=>pairs[d.i].sign*(d.flip?-1:1)
export function doublesScene(d){
  const q=pairs[d.i]
  if(d.book)return [
    'You shoot once into each of two games. The second spoon either follows or reverses the first. You can change the link on one turn only. Six thread pay for both shots together. No swaps.',
    'Your moving balls light amber. Small letters light blue. Impacts pass the remaining steps along, including the one that hit. Bank two per fair window every second turn. Add one per light at the end. In the previews, amber comes first on both tables.',
    ...d.games.map(m=>m.t.board.title+' · '+m.t.board.rule+' Fairs · '+m.t.board.fair.join(', ')+'. '+people[m.enemy].name+' · '+rack(m.t.types.slice(3))+'.')
  ].join('\n\n')
  return [
    q.title+' · '+q.ask,
    ...d.games.map(state),
    'Flick '+mark(d.turn%3)+' · '+(d.turn+1)+'/6 · '+d.games[0].thread[0]+' thread. Back room '+(orientation(d)===1?'follows':'reverses')+'. '+(d.turn%2?'Fairs pay now.':'Fairs pay after the next pair.')+' '+rack(d.games[0].t.types.slice(0,3))+'.'
  ].join('\n\n')
}
function finish(c,d,results){
  const f=c.f,a=results[0].total,b=results[1].total
  const win=wonPair(d.i,a,b)
  f.double=null
  c.log('Front '+a.join('–')+', back '+b.join('–')+'. '+(win?'Both spoons come up together.':'Someone hangs up the spoon. You can try again.'))
  if(!win)return
  if(!f.pairs.includes(d.i)){
    c.log(pairs[d.i].closes)
    f.pairs.push(d.i)
    c.give('coin',7);c.xp('guile',2);c.log('Seven coin for a first win.')
    if(!d.i)c.mark('twins','Played both sides of the serving hatch')
    if(d.i===1){c.give('mastersFork');c.log('The wishbone is yours. Carry it in your hand for a second swap in ordinary lamp bowls.')}
    if(d.i===2){c.give('bread',4);c.heal(10)}
    if(d.i===3){c.give('mastersCushion');c.mark('party','Beat Old Sunday and Polly with the same spoon')}
  }else{c.give('coin',3);c.log('Three coin from the kitchen.')}
}
export function doublesActions(c,add,d){
  if(d.book){
    add('plate','Return to the serving hatch',{hours:0},()=>{d.book=false;c.log('Each side goes quiet in turn.')})
    return
  }
  for(const r of rollValues){
    const hits=[r,orientation(d)*r],results=d.games.map((m,i)=>response(m,hits[i]))
    const preview=results.map(x=>x.trail+' · '+(d.turn===5?'total '+x.total.join('–'):'lights '+x.before+(d.turn%2?' bank +'+x.points.join('–'):''))).join(' / ')
    const wins=d.turn===5&&wonPair(d.i,results[0].total,results[1].total)
    add('serve'+r,stroke(r)+' front · '+stroke(hits[1])+' back'+(cost(r)?' · '+cost(r)+' thread':''),{
      hours:0,group:'The two spoons',hint:preview+(wins?' · wins':''),disabled:cost(r)>d.games[0].thread[0]?'Short of thread.':''
    },()=>{
      c.log(preview+'.')
      d.games.forEach((m,i)=>{
        finishTurn(m,hits[i],results[i])
        if(m.turn<6)beginTurn(m,people[m.enemy])
      })
      if(d.flip){d.flip=false;d.flips=0}
      d.retire=false
      if(++d.turn===6)finish(c,d,results)
    })
  }
  if(d.flips)add('reverse',d.flip?'Reset the handle':'Reverse the back spoon',{hours:0,hint:'Once per game. Commit by shooting.'},()=>{d.flip=!d.flip;c.log('A pin comes out and goes in again.')})
  add('twinrules','Check the tables and rules',{hours:0},()=>{d.book=true;c.log('A list on the back of yesterday’s menu.')})
  add('endpair',d.retire?'Abandon both games':'Leave the hatch…',{hours:0,hint:'Walk away to save both. Shoot to keep playing.'},()=>{
    if(d.retire){c.f.double=null;c.log('The sisters hang up the spoons.')}
    else{d.retire=true;c.log('One pull to leave, one shot to stay.')}
  })
}
