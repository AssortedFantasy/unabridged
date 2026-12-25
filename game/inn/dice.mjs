// A wager is escrowed when the cup comes down. All rolls stay put through
// travel. Free games teach tells, paid wins earn seats at the Fox Cup.
import {list,names,here,bond,knows} from './common.mjs'
const play=list('Bone table')
const roll=c=>1+c.rand(6)
const dice=(c,n)=>Array.from({length:n},()=>roll(c))
const sum=xs=>xs.reduce((a,b)=>a+b,0)
const faces=xs=>[...new Set(xs)].sort()
const show=xs=>xs.join(' · ')||'—'
const remove=(xs,x)=>xs.splice(xs.indexOf(x),1)
const games=['The Vicar’s Orchard','Belfries','Redcap','Two Toll Roads']
const rules=[
  'Beat the vicar’s harvest in five picks or fewer. Pick a face you haven’t kept. If all three dice repeat you lose. Stop ahead for double your stake or fill all five baskets ahead for triple. Ties return the stake.',
  'Draft six dice between you. You open. Your rival takes two, you take two, they take the last. Highest wins each tower except the crooked one where lowest wins. More towers takes double. If level, the crooked tower decides it. Equal dice there leave the match drawn. Practise to preview the reply to your opening.',
  'Three bouts. Each of you rolls under a cup. Your rival claims high (4–6) or low (1–3), sometimes falsely. Fight for higher die, turn the cloth for lower once per match, or call a lie. Equal dice score neither. More points takes double, ties split.',
  'Two wagers in one. Divide three dice between two roads. Each die adds its face to that road. The first throw is yours to divide, then the house builds a barricade on each road and you get two more dice to divide. Equal or beat a barricade to recover twice that road’s stake. Each road costs the listed stake.'
]
const boasts=[
  'Nettle shakes two dice out of a little leather bag she says was her wedding dress.',
  '“Take a seat,” says Jaw. “Mind the hole. That’s where they used to drop the losers.”',
  'Reed cuts the ends off two cigars, offers you one and puts the other up their sleeve.',
  'The goblin counts out three sets of copper. “This one for the bridge. This one for the carts. This one to keep the duke’s men out of both.”'
]
const cup=['net','jaw','reed','pet']
const habits={
  net:['polishes a spoon','tastes the cider','glances at the door'],
  oat:['calls you captain','calls you my dear','calls for water'],
  lin:['taps a front tooth','twists a silver ring','stops humming'],
  jaw:['smiles very broadly','frowns at the boards','rubs a leathery elbow'],
  ros:['crosses her ankles','plants both feet wide','ties her shoe'],
  reed:['leans in','looks away','stretches like a cat'],
  war:['blinks very slowly','opens one eye wide','hums through the nose'],
  pet:['clears his throat','scratches his neck','strokes a whisker']
}
function setCap(c,g){
  g.you=roll(c);g.them=roll(c)
  const flip=Object.keys(habits).indexOf(g.foe)%2
  g.lie=c.rand(2)===1
  g.claim=(g.them>=4)!==g.lie?'high':'low'
  g.tell=c.rand(4)===0?2:flip^Number(g.lie)
}
function board(g){
  const title=games[g.i]+' against '+names[g.foe]+(g.cup?' · Fox Cup':'')+' · '+(g.stake?g.stake*(g.i===3?2:1)+' coin down':'practice')
  return title+'\n\n'+[
    ()=>`Vicar ${g.goal} · You ${sum(g.kept)} (${show(g.kept)}) · ${g.offered?'Stop or risk another throw.':'Next pick '+show(g.pool)}`,
    ()=>g.towers.map((x,k)=>`Tower ${k+1}${k===g.low?' · crooked ↓':' ↑'}  You ${x||'—'} / ${names[g.foe]} ${g.other[k]||'—'}`).join('\n')+'\nDice left  '+show(g.pool),
    ()=>`Bout ${g.round}/3 · You ${g.a} / ${names[g.foe]} ${g.b}\nYour die is ${g.you}. ${names[g.foe]} ${habits[g.foe][g.tell]} and calls “${g.claim}.”`,
    ()=>`North ${g.north} / ${g.first?'7–11':g.n} · South ${g.south} / ${g.first?'7–11':g.s}\n${g.first?'First throw':'Last throw'}  ${show(g.pool)}`
  ][g.i]()+'\n\n'+rules[g.i]
}
export function diceScene(c){
  const f=c.f
  if(f.game)return board(f.game)
  const rec=games.map((title,i)=>title+' '+(f.wins[i]||0)).join(' · ')
  const progress=f.cup===4?'Your name is cut into the cup.':f.wins.every(Boolean)?'Fox Cup · Beat '+names[cup[f.cup]]+' at '+games[f.cup]+'. A loss costs one rung.':'A win for coin at each game buys you a place in the Fox Cup.'
  return (f.die<0?'A brass rail runs round the table to catch runaways. A shallow cut through the middle holds blood, beer and a dead wasp.':rules[f.die])+'\n\nPaid wins · '+rec+'. Net '+f.net+' coin. '+progress
}
function open(c,i,stake,foe,match=false) {
  const f=c.f,g=f.game={i,stake,foe,cup:match}
  f.net-=stake*(i===3?2:1)
  if(i===0)Object.assign(g,{goal:10+roll(c),kept:[],pool:dice(c,3)})
  if(i===1)Object.assign(g,{low:c.rand(3),towers:[0,0,0],other:[0,0,0],pool:dice(c,6),hand:0})
  if(i===2){Object.assign(g,{a:0,b:0,round:1,turned:false});setCap(c,g)}
  if(i===3)Object.assign(g,{north:0,south:0,pool:dice(c,3),first:true})
  c.log(match?boasts[i]:names[foe]+' gives you the first throw. '+(stake?'The keeper chalks up the stakes.':'You play for buttons.'))
}
function finish(c,result,line,triple=false){
  const f=c.f,g=f.game
  const prize=g.stake*(g.i===3?2:1)*(result+1+Number(triple))+(g.insured&&result<0?g.insured:0)
  if(prize){c.give('coin',prize);f.net+=prize}
  c.log(line+' '+(result===1?'You win.':result===0?'A draw.':'You lose.')+(g.stake?' You collect '+prize+' coin.':''))
  if(!f.played.includes(g.foe)){
    bond(c,g.foe);f.played.push(g.foe)
    c.log(names[g.foe]+' tips you the cup to drink from. A silly custom. You get a mouthful of bone dust.')
  }
  if(g.stake && result===1){
    f.wins[g.i]++;c.xp('guile')
    if(f.wins.every(Boolean) && c.mark('bones','Won at all four games of bone'))c.log('Nettle brings out the Fox Cup, a two-handled drinking bowl, heavy even empty. “A good cup to be sick in.” You can challenge the four now.')
  }
  if(g.cup){
    f.cup=Math.max(0,f.cup+result)
    if(f.cup===4){
      c.mark('champion','Carried the Fox Cup');c.give('innCup');c.give('coin',25)
      c.log('The goblin shuts the two little boxes in which he keeps his money and opens a third with a sigh. “For the duke’s men, then.” You get a further 25 coin. Nettle runs a nail through your name in the soft silver.\n\nTwo brothers you’ve never seen before lift you shoulder high and take you round the room, ducking the beams for themselves. You go to bed with a bloody nose and a cup full of flowers.')
    }else c.log('Fox Cup · '+f.cup+' of 4 won. '+names[cup[f.cup]]+' is next.')
  }
  f.game=null
}
function orchard(c,add,g){
  const points=sum(g.kept)
  const shake=()=>{
    g.pool=g.oracle||dice(c,3);delete g.oracle
    delete g.offered
    if(g.pool.every(y=>g.kept.includes(y)))return finish(c,-1,'The throw comes up '+show(g.pool)+'. Every apple wormy.')
    c.log('You shake the tree. Down come '+show(g.pool)+'.')
  }
  if(c.job==='field'&&!g.glean&&g.kept.length&&!g.offered)play(add,'glean','Glean one apple','Once per game. Pick the lowest unused face outside the throw and lose the old throw.',()=>{
    const x=[1,2,3,4,5,6].find(x=>!g.kept.includes(x));g.glean=true;g.pool=[x]
    c.log('You kick the leaves aside. A small sound apple worth '+x+'.')
  })
  if(c.job==='oracle'&&!g.read)play(add,'foretell','Read the next throw','See the next three dice before choosing. The throw will stand.',()=>{
    g.read=true;g.oracle=dice(c,3);c.log('A tremor in the hollow bone of the little finger. The next three will be '+show(g.oracle)+'.')
  })
  if(g.oracle)play(add,'lookahead','Recall the next throw','Coming up · '+show(g.oracle)+'.',()=>c.log('You can still feel the shape of that throw.'))
  if(g.kept.length) play(add,'bank','Stop at '+points,points<g.goal?'Concede.':points===g.goal?'Draw.':'Take the win.',()=>finish(c,Math.sign(points-g.goal),'You close the basket.'))
  if(g.offered)play(add,'shake','Risk another throw','If every die repeats you lose the whole harvest.',shake)
  for (const x of faces(g.pool)) if(!g.kept.includes(x))play(add,'pick'+x,'Keep the '+x,'Harvest '+(points+x)+'.',()=>{
    g.kept.push(x); const score=sum(g.kept)
    if(g.kept.length===5)return finish(c,Math.sign(score-g.goal),'Five full baskets, '+score+' against '+g.goal+'.',score>g.goal)
    if(score>=g.goal){
      g.pool=[];g.offered=true
      c.log('The '+x+' goes in. '+(score===g.goal?'You’ve caught the vicar.':'You’re ahead.')+' The keeper puts a hand on the branch and waits for your nod.')
    }else shake()
  })
}
const strength=(g,k,v)=>k===g.low?7-v:v
function draft(g){
  const options=[]
  g.other.forEach((die,k)=>{
    if(die)return
    for(const x of g.pool){
      const own=strength(g,k,x),foe=g.towers[k] && strength(g,k,g.towers[k])
      // Buy a certain win cheaply, then control a free tower.
      options.push([foe?own>foe?16-own:own===foe?3:1:own,k,x])
    }
  })
  const [,k,x]=options.sort((a,b)=>b[0]-a[0])[0]
  g.other[k]=x;remove(g.pool,x)
  return x+' in tower '+(k+1)
}
function placement(g,k){
  let hint=k===g.low?'Lower wins. Breaks a tied match.':'Higher wins.'
  if(!g.stake&&g.pool.length===6){
    const trial=structuredClone(g)
    trial.towers[k]=g.hand;remove(trial.pool,g.hand)
    hint+=' '+names[g.foe]+' will put '+draft(trial)+' and '+draft(trial)+'.'
  }
  return hint
}
function towers(c,add,g){
  if(!g.hand)for(const x of faces(g.pool))play(add,'die'+x,'Take the '+x,'Choose a tower next.',()=>{g.hand=x;c.log('The '+x+' sits in your hand.')})
  else{
    play(add,'return','Put back the '+g.hand,'',()=>{g.hand=0;c.log('You change your mind.')})
    g.towers.forEach((x,k)=>{
      if(!x)play(add,'put'+k,'Set '+g.hand+' in tower '+(k+1),placement(g,k),()=>{
        g.towers[k]=g.hand;remove(g.pool,g.hand);g.hand=0
        if(g.pool.length===5)c.log(names[g.foe]+' puts '+draft(g)+' and '+draft(g)+'.')
        else if(g.pool.length===1){
          draft(g)
          const scores=g.towers.map((v,m)=>Math.sign(strength(g,m,v)-strength(g,m,g.other[m])))
          const diff=sum(scores),result=Math.sign(diff)||scores[g.low]
          finish(c,result,'The bells go mad. Your '+show(g.towers)+' against '+show(g.other)+', low in tower '+(g.low+1)+'.'+(!diff&&result?' Level on towers. The crooked bell breaks the tie.':''))
        }else c.log('One more tower to fill.')
      })
    })
  }
}
function redcap(c,add,g){
  const f=c.f,seen=f.tells[g.foe]||[]
  const tip=seen[g.tell] || (g.tell!==2&&c.rank('guile')>=3?(g.lie?'lie':'truth'):'')
  if(c.job==='glass'&&!g.glass)play(add,'lens','Look into your drinking glass','Read a die by reflection once. No point spent.',()=>{
    g.glass=true;c.log('In the curved edge of the water the underside of the cup is quite clear. '+g.them+' pips.')
  })
  for(const [k,label,hint] of [['fight','Fight','Higher die wins.'],['turn','Turn the cloth','Lower die wins. Once per match.'],['lie','Call a lie',g.tell===2?'An unreadable gesture.':tip?'This gesture gives away the '+tip+'.':'You’ll learn this tell.']]){
    if(k==='turn'&&g.turned)continue
    play(add,k,label,hint,()=>{
      const p=k==='lie'?(g.lie?1:-1):Math.sign(g.you-g.them)*(k==='turn'?-1:1)
      if(k==='turn')g.turned=true
      if(g.tell!==2){
        f.tells[g.foe]??=['',''];f.tells[g.foe][g.tell]=g.lie?'lie':'truth'
      }
      if(p>0)g.a++
      if(p<0)g.b++
      const result=names[g.foe]+' shows '+g.them+' against your '+g.you+'. '+(g.lie?'A lie.':'The truth.')+' '+(p>0?'Your point.':p<0?'Their point.':'Even.')
      if(++g.round>3 || Math.abs(g.a-g.b)>1)finish(c,Math.sign(g.a-g.b),result+' '+g.a+' to '+g.b+'.')
      else{setCap(c,g);c.log(result)}
    })
  }
}
function toll(c,add,g){
  const ways=faces(g.pool.reduce((s,x)=>[...s,...s.map(y=>y+x)],[0])).sort((a,b)=>a-b)
  for(const x of ways){
    const y=sum(g.pool)-x,n=g.north+x,s=g.south+y
    play(add,'split'+x,'North +'+x+' · South +'+y,g.first?'Then two more dice.':'Collect '+(g.stake*2*(Number(n>=g.n)+Number(s>=g.s)))+' coin.',()=>{
      g.north=n;g.south=s
      if(g.first){
        g.first=false;g.n=7+c.rand(5);g.s=7+c.rand(5);g.pool=dice(c,2)
        c.log('A stand of pikes in the north ('+g.n+'), a great toll chain in the south ('+g.s+').')
      }else finish(c,Number(n>=g.n)+Number(s>=g.s)-1,'North '+n+' against '+g.n+', south '+s+' against '+g.s+'.')
    })
  }
}
export function boneActions(c,add){
  const f=c.f,g=f.game
  if(g){
    if(c.job==='barter'&&g.stake>=3&&!g.insured)play(add,'hedge','Insure the stake','If you lose, recover half the stake rounded up. Costs one penny.',()=>{
      g.insured=Math.ceil(g.stake*(g.i===3?2:1)/2);f.net--;c.log('A little side contract on the back of the chalkboard. '+g.insured+' coin back on a loss.')
    },{group:'Stakes',cost:{coin:1}})
    ;[orchard,towers,redcap,toll][g.i](c,add,g)
    play(add,'fold','Forfeit the game','Lose the stake and any cup round.',()=>finish(c,-1,'You push the cup away.'),{group:'Stakes'})
    return
  }
  if(f.die<0){
    games.forEach((title,i)=>play(add,'game'+i,title,['Press your luck','Draft & placement','Bluff & read tells','Split a convoy'][i],()=>{f.die=i;c.log(rules[i])}))
    if(f.cup<4&&knows(c,'bones'))play(add,'cup','Challenge '+names[cup[f.cup]],games[f.cup]+'. '+rules[f.cup],()=>open(c,f.cup,2,cup[f.cup],true),{hours:1,cost:{coin:f.cup===3?4:2}})
    return
  }
  const players=here(c),foe=players.includes(f.opponent)?f.opponent:players[0]
  for(const stake of [0,1,3,8])play(add,'bet'+stake,(stake?'Stake '+stake+(f.die===3?' each road':' coin'):'Practise')+' with '+names[foe],stake?'Even money. Ties return the stake.':'No stakes or cup credit.',()=>open(c,f.die,stake,foe),{hours:1,cost:stake?{coin:stake*(f.die===3?2:1)}:{}})
  play(add,'games','Change games','',()=>{f.die=-1;c.log('You take a look round the other tables.')})
  for(const id of players)if(id!==foe)play(add,'face'+id,names[id],'Choose an opponent.',()=>{f.opponent=id;c.log(names[id]+' sits down across from you.')},{group:'Play against'})
}
