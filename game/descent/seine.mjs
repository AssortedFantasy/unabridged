import {advance,arrows,cap,castIssue,catchText,table,tow,xy} from './net.mjs'
import {count} from './wreck.mjs'
export const pools=[
  ['The pocket','A folded paper skiff in the blanket chest, wet through. Then a second one sailing alongside it. Two sculls at the ends of a long square net are trying to herd them out of the window.',
    'It takes Bess a long while to get the first one to eat. Then she leaves it in the sink with a little tin of lamp oil and by morning the tin is empty.',8,24,[16,26],[10],[],[],'ew',12],
  ['Coin rain','Old Gant was paid in full on a Tuesday. Someone tipped a bag of copper through a hole in the hearth. Little boats have been chasing it up and down the roof ever since.',
    'Inside each purse you find the name of a house and a diagram showing how to put it up again. Bess recognises the names. The houses came down in a slide when she was very young.',14,30,[8,23,39],[15,42],[18,38],[],'sewn',15],
  ['Chains of office','The chains of a dead mayor close on empty air. You can cut through one if you hold the net steady and have someplace else to be afterwards.',
    'The mayor’s widow would like the pieces back. “He was a poor sort of husband,” she says, “but he had a very fine neck.”',4,32,[3,16,34],[18,29],[3,19,23,32],[],'swe',15],
  ['The scissors','Those little silver fish with two tails are going for the keels. At the end of every second stroke each fish swims one square towards the nearest young boat.',
    'The children make bright little pairs of scissors out of the bones. They cut the pictures of the royal family out of a schoolbook and put all the heads on backwards.',16,32,[12,23,31,47],[8,44],[17,33],[0,41],'nnse',16],
  ['The bell tower','All around the belfry a perfectly square cloud. On the underside of it you can just make out the far bank of the Orr.',
    'A clapper comes up in the net. Each time it swings, the clock downstairs gives up a minute. Bess says it would come in useful on the pressure launch at Copper Delve.',28,44,[4,7,32,46],[13,29],[3,11,16,43],[14,26],'wnss',18],
  ['The lost procession','Brides in their best dresses wade out to welcome their boats back. Each has spent a little of her dowry on a berth. Very few know where to.',
    'The young ones tuck themselves up in the folds of the wet dresses. Where each couple had planned to sleep, a third pillow is needed.',0,16,[8,12,24,29,40],[1,13,47],[0,15,26,33],[34,42],'wsen',19],
  ['The hand at the window','Look down. A woman at the bottom of the sky holds one hand up to you. She wants the net. She wants to catch the ship that brought her here.',
    'You send the net through. A little girl puts one hand through the mesh and a very old woman takes it in hers. You reel the two in hand over hand. They walk straight through the wall and come out on the right side of the river.',18,34,[1,6,19,27,37],[12,21,38],[2,10,20,24,31],[11,44,48],'sseenw',21]
]
export const netItems={
  descentClock:{name:'Belfry clapper',desc:'Ring the pressure launch backwards at the wreck of the Marchioness. The attack skips to the previous beat.',slot:'charm',tags:'instrument bronze tool',traits:{focus:2,luck:1}},
  descentSeine:{name:'Sky seine',desc:'A square of the sky. Its little lead weights are as cold as stars.',slot:'tool',tags:'tool rope net',traits:{sail:2,haul:3,wild:1}}
}
function race(c,id){
  const f=c.f,open=id===7
  const [,,,a,b,young,purse,anchors,shears,wind,limit]=pools[open?6:id]
  const z=f.seine={id,a,b,young,purse,anchors,shears,wind,limit,steam:4,turn:0,net:4,spare:id<3?0:1,coin:0,saved:0,lost:0,tab:'',stop:false,reverse:false,wide:false,dash:false,below:c.done('deep:under')}
  if(open){
    const slots=Array.from({length:49},(_,i)=>i)
    const pick=n=>Array.from({length:n},()=>slots.splice(c.rand(slots.length),1)[0])
    z.young=pick(6);z.purse=pick(4);z.anchors=pick(5);z.shears=pick(3)
    z.wind=Array.from({length:7},()=>c.pick(Object.keys(arrows))).join('')
  }
  c.move('descentPool')
  c.log('Pay out the net. At each corner a boat tugs gently on its line.')
}
const name=id=>id===7?'The open tide':pools[id][0]
export function seineScene(c){
  const n=c.f.seine
  const upcoming=Array.from({length:4},(_,i)=>arrows[n.wind[(n.turn+i)%n.wind.length]])
  if(n.stop)upcoming[0]='–'
  if(n.reverse)upcoming[0]=arrows[{n:'s',s:'n',w:'e',e:'w'}[n.wind[n.turn%n.wind.length]]]
  return [
    name(n.id)+' · '+(n.limit-n.turn)+' strokes · Net '+n.net+' · Steam '+n.steam,
    !n.turn&&n.id<7?pools[n.id][1]:'',
    table(n),
    'Haul now · '+catchText(n)+'\nDrift '+upcoming.join(' ')+(n.turn%2&&!n.stop?' · Shears swim':'')+' · '+n.saved+' safe · '+n.lost+'/'+n.spare+' losses allowed',
    n.id===0&&!n.turn?'Haul first. Move either corner to enclose the other S, then haul again. Young drift after each action. The forecast shows what the next haul would catch.':'',
    n.tab==='rules'?'A and B are opposite corners. The entire rectangle, including both boats, is your net. Cover up to 9 squares. A single row, column or point works too.\n\nYoung drift with the current and purses against it, wrapping at edges. Each purse gives 1 steam now and 1 coin if you finish. An anchor costs 2 net. A pair of shears costs 1 net to haul, swims one step toward the nearest young boat every second stroke and takes one if they meet.\n\nSteam lasts one stroke. Widen just before hauling. Still water stops pursuit, but shears touching a young boat still cut. Exceed the loss limit, run out of net or leave a young boat loose when time runs out and you lose the catch. Bring them all home for a clean sail.':'',
    n.below?'Ilsa’s sphere can reverse the current for one stroke.':''
  ].filter(Boolean).join('\n\n')
}
function finish(c,r){
  const f=c.f,n=r.b
  c.log(r.hint+'.')
  f.seine=n
  if(!r.failed&&!r.done)return
  f.seine=null
  c.move('descentCrane')
  if(r.failed){
    c.log('Bess leans out to cut the line. “Let go. I can get you another net.” The river takes the catch and every purse with it. Try the tide again at the winch.')
    return
  }
  const first=!f.sails[n.id]
  const score=10*n.saved+2*n.coin+n.limit-n.turn+n.net
  f.sails[n.id]=Math.max(f.sails[n.id]||0,score)
  if(n.lost===0&&!f.clean.includes(n.id))f.clean.push(n.id)
  c.log('Catch · '+n.saved+' safe, '+n.coin+' purses. '+score+' points. Best '+f.sails[n.id]+'.')
  if(n.coin)c.give('coin',n.coin)
  if(first&&n.id<7){
    c.xp('wild',2)
    c.log(pools[n.id][2])
    if(n.id===4){c.give('descentClock');c.mark('clapper','Brought down a clock from Old Gant')}
    if(n.id===6){
      c.give('descentSeine')
      c.mark('net','Caught the sisters in the flying seine')
      if(c.done('deep:captain'))c.log('Rill’s hair is still white. Ilsa is still a little girl. But when they pass under the clock again the minute hand moves just once, for both of them.')
    }
  }
  if(n.id===7&&score>=65){
    c.give('gem')
    c.log('A boil in the tide rolls over and leaves a bright stone between the boards.')
  }
  if(f.clean.length===8&&!c.done('descent:whole')){
    c.mark('whole','Brought every young boat home on eight tides')
    c.give('coin',30)
    c.log('All eight fleets turn as you pass. Eight whistles, the last one so low you feel it rather than hear it. The towns put thirty coin together to have your portrait painted.')
  }
}
export function seineActions(c,add){
  const n=c.f.seine
  function choose(k,d,label,group){
    const r=advance(n,k,d)
    add('net'+k+d,label,{group,hint:r.hint,hours:0},()=>finish(c,r))
  }
  const problem=castIssue(n)
  const controls='Flying seine'
  if(problem)add('netcast','Haul the net',{hours:0,group:controls,disabled:problem},()=>{})
  else choose('cast','','Haul the net',controls)
  choose('wait','','Drift without moving',controls)
  for(const k of ['a','b'])for(const d in arrows){
    const i=tow(n,k,d)
    if(i!==-1)choose(k,d,k.toUpperCase()+' '+arrows[d]+' '+xy(i),'Move '+k.toUpperCase()+' from '+xy(n[k]))
  }
  const power=n.steam-Number(n.dash||n.wide)-Number(n.stop||n.reverse)
  const boost=(id,other,label,hint)=>{
    add('net'+id,(n[id]?'Cancel · ':'')+label,{hours:0,hint:'1 steam on next stroke. '+hint,group:'Steam',disabled:n[id]||n[other]||power>0?'':'No steam'},()=>{
      n[id]=!n[id];n[other]=false
      c.log(n[id]?'The valve sticks open for one stroke.':'The valve closes.')
    })
  }
  boost('dash','wide','Move two squares','Either boat on the next move.')
  boost('wide','dash','Open the long net','Cover 16 squares instead of 9.')
  boost('stop','reverse','Still the water','No drift or pursuit. A shear in contact can still cut.')
  if(n.below)boost('reverse','stop','Reverse the tide','Reverse young and purse drift. Shears stay active.')
  add('netrules',n.tab?'Close the net book':'Read net rules',{hours:0,group:controls},()=>{n.tab=n.tab?'':'rules';c.log('The pages smell of fish.')})
  add('netout','Return to the winch',{hours:0,group:'Travel',hint:'Pause this tide with the catch aboard.'},()=>{c.move('descentCrane');c.log('The water in the rigging stands still.')})
  add('cutnet','Abandon this catch',{hours:0,group:'Travel',hint:'Lose this tide’s catch and purses. Choose a fresh tide at the winch.'},()=>{c.f.seine=null;c.move('descentCrane');c.log('The boats turn their bows upstream. Both lines go slack.')})
}
export function netMenu(c,add){
  const f=c.f
  if(f.tab==='seine'){
    for(let i=0;i<8;i++){
      if(i&&!f.sails[i-1])break
      add('pool'+i,name(i),{group:'Flying seine',hint:(f.sails[i]?'Best '+f.sails[i]+(f.clean.includes(i)?' · All safe':''):'New tide')+(i===7?' · Different every time. 65 earns a gem.':''),hours:1},()=>{
        f.tab=''
        race(c,i)
      })
    }
    return
  }
  if(f.tab||count(f)<3&&!c.done('deep:under'))return
  add('seine',f.seine?'Resume the flying seine':'Fish with the flying seine',{group:'Winch',hours:0,hint:'Move two boats to catch a school of young skiffs in the air.'},()=>{
    if(f.seine)c.move('descentPool')
    else f.tab='seine'
    c.log('A stretch of the old river hangs over the ship, just out of reach of the masts.')
  })
}

