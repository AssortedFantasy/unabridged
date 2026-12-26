// Public crossover tapes are short words over RBYPGO. f.ribbon is copied
// only when printing, so changes to either machine leave the other alone.
import {testsAtTree,drive,gear,stock,sprig,display,toolLabel,tools,fruit,crops,sum,moveName} from './drive.mjs'
import {program} from './guest.mjs'
import {tones} from './press.mjs'
import {flight} from './flight.mjs'
import {garden,sketch} from './board.mjs'
export const fruitItems=Object.fromEntries(fruit.map((v,i)=>['clockworksFruit'+i,{
  name:['Tallow pear','Ivory quince','Aged medlar','Brown sugar cherry','Well fig','Scare plum'][i],tags:'food fruit '+v,
  desc:'From the six trees behind the watchmaker’s house. '+['A little translucent at the tip.','Coppery, bitter and wonderfully fragrant.','Ready when the skin looks ruined.','A pit as small as a button.','The inside is a great pink ear.','A rattle of stones in a purple skin.'][i],value:2
}]))
const fresh=()=>({b:stock(),d:gear(),panel:'hub',slots:[null,null,null],basket:[0,0,0,0,0,0],silver:0,won:[],job:-1})
export const vine='clockworksRound'
const bindings=d=>[...tones].map(k=>k+' '+toolLabel(d.keys[k])).join(' · ')
const rewind=p=>{p.b.lit=false;p.b.tooth=0;p.b.echo=0;p.panel='hub'}
const frame=(kind,trees,mouse)=>()=>{
  const b=stock()
  b.trees=trees.map(([v,s],i)=>({...sprig(v,s),m:mouse?.[i]||0}))
  if(kind==='plague')b.trees[0].f=3
  return b
}
export const trials=[
  {name:'Six lanterns',make:stock,n:2,pass:b=>b.peak===6,
    goal:'Set fruit on all six at one dusk by watch 2.',
    tip:'Give G the turn tool and right step. Use a single-colour strip.',
    open:'Six silver lamps hang over the six trees. Each takes its oil from one fruit, by an arrangement of roots. “My husband said the right light could soften stone,” says Mina. “He tried it on himself.”',
    win:'What you took for the stump of a climbing rose opens an eye. The eye is missing a little gold ring through the lid. There is a new gold ring on Suse’s finger.'},
  {name:'Nine skins',make:frame('',[[2,2],[3,0],[2,2],[3,0],[2,2],[3,0]]),n:2,pass:b=>b.picked[2]>=12&&b.picked[3]>=3&&!b.fell,
    goal:'Pick 12 medlars and 3 cherries by watch 2. Keep all trees.',
    tip:'Copy PG at Suse’s windowsill. Turn in place and pick right on alternate teeth.',
    open:'There is an old charm for children born in winter. Suse learned it from the woman who came to deliver her small brother. A medlar wrapped in a cherry skin. A winter hidden inside a summer.',
    win:'“Hold this to his lips.” The stone swallows the winter fruit. Suse’s brother, busy with a cartwheel, looks over his shoulder at you. “I don’t remember him. I remember the noise of him coming back.”'},
  {name:'The red rat',make:frame('plague',[[0,2],[0,2],[0,2],[0,2],[0,2],[0,2]],[2,2,2,2,2,2]),n:2,swarm:[1,2],pass:b=>b.stone>=14&&!b.fell,
    goal:'Collect 14 stone feathers without losing a tree. Swarms add two mice at 1 and then 2 just before feeding.',
    tip:'Call the cockatrice and step right. It needs a second circuit to eat the swarm at 1. Clear the fruit there before the swarm, or make your first call there early and your second one right on time.',
    open:'In his left fist the watchmaker’s husband has a dog lead without a dog. Mina follows the tracks of four tiny feet. They stop in the earth under a pear tree. “No. That wasn’t what I thought it was at all.”',
    win:'The young bird coughs up a tin collar stamped I AM RANSOM. IF FOUND SEND TO THE WATCHMAKER. Somewhere in the wall a latch lifts. A very small door swings open.'},
  {name:'Bare branches',make:frame('',[[5,1],[2,1],[5,1],[2,1],[5,1],[2,1]]),n:3,
    pass:b=>b.years>=6&&sum(b.picked)===0&&!b.fell&&b.trees.every(t=>!t.m),
    goal:'Pass six New Years, pick nothing and leave no mice or stumps by watch 3.',
    tip:'Turn right around the ring until plums drop, then until medlars drop. Try calling the bird after a double turn and a single turn. Plums clear mice from their neighbours when they fall.',
    open:'The little door opens into the study of a rat. Hooks for a hat. Meat hung by a thread. A copy of the lease on the house, signed by Ransom. In the grate is a coal as big as the grate itself.',
    win:'The rat comes out to inspect his inheritance and becomes, in the absence of anything to eat, quite approachable. He points a quill at Suse. “The ring, miss. If you please.”'},
  {name:'The last rent day',make:frame('',[[4,1],[4,1],[4,1],[4,1],[4,1],[4,1]]),n:3,
    pass:b=>b.picked[4]>=30&&!b.fell,
    goal:'Pick 30 figs from six summer trees by watch 3. Keep all trees.',
    tip:'Stake each summer tree, turn it to autumn and pick. Move only on the last of the three colours. Use a stripe of three different colours.',
    open:'Suse turns the ring over in her palm. Ransom held the deed while her father was stone. Another year would have made him owner. The rent was charged in figs. He has kept a very exact record.',
    win:'The rat signs with both feet and the ring drops into its old hole in the stone eyelid. A man bends forward into your arms with a mouth full of dead leaves. “He paid the rent?” he says. “Dear old rat.”'}
]
const goods=p=>fruit.map((x,i)=>p.basket[i]+' '+x).filter((_,i)=>p.basket[i]).join(' · ')||'empty'
const limits=p=>p.job<0?null:trials[p.job]
const preview=p=>drive(p.b,p.d,p.horizon||1,limits(p)||{})
const home=p=>p.job<0
function outcome(p,r){
  const j=limits(p)
  if(j)return j.pass(r.b)?'Pass':'Short of the goal'
  const gain=r.b.picked.map((v,i)=>v-p.b.picked[i]),plumes=r.b.stone-p.b.stone
  const waste=gain.reduce((n,v,i)=>n+Math.max(0,p.basket[i]+v-50),0)
  const lost=Math.max(0,p.silver+plumes-99)
  const crop=gain.flatMap((n,i)=>n?[n+' '+fruit[i]]:[]).join(', ')
  return 'Picked '+(crop||'0')+(waste?' ('+waste+' over capacity)':'')+' · '+plumes+' new feathers'+(lost?' ('+lost+' over capacity)':'')
}
export function roundView(c){
  const p=c.f.round
  if(!p)return 'Six different seasons, each one tied to a lever. A rat in a tin collar is eating a hole in the pay book.'
  const {b,d,panel}=p,j=limits(p),r=preview(p)
  if(p.auto)return 'Under power · '+p.auto+' watches remaining. The machine runs while you travel.\n'+display(b)+'\n\nPanniers · '+goods(p)+'\nStone feathers · '+p.silver
  const head=(j?j.name+' · '+j.goal:'Home trees · watch '+b.day+' · '+b.years+' New Years · '+p.silver+' stone feathers')+'\n'
  const directions=d.guest?'Seventh guest · lamp '+(b.lit?'on':'off')+'\n'+program(d.guest):d.tape+' · next tooth '+(b.tooth+1)+'\n'+bindings(d)+(d.aux?'\nOn '+testsAtTree[d.test][0]+' · '+d.aux+' · reply '+((b.echo||0)+1):'')
  if(panel==='look')return head+directions+'\n\n'+r.trace.join('\n')+'\n\n'+display(r.b)+'\n'+outcome(p,r)
  if(panel==='rules')return 'The hand works on the marked tree and then moves. Right from 6 is 1. A colour strip repeats until you stop running it. Six teeth make a watch. Travel elsewhere between watches.\n\nTurn advances spring to summer, autumn, winter and back to spring. Each tree keeps its own season. Most set fruit in autumn. Stake once before setting for two extra. Pick first or a turn drops all fruit, drawing one mouse per two fruit rounded up.\n\nAt dusk mice at a laden tree eat one fruit and multiply by one. Quince clears its own mice. Three or more mice fell the tree and send one mouse next door each way. Hoe a stump or replant it by hand. Call the bird for a feather per mouse.\n\n'+fruit.map((v,i)=>v+' · '+crops[i]).join('\n')
  if(panel==='aux')return directions+'\nOn a match, work the next answer from the Lower Bell instead. Only a match advances the reply. The main strip turns every beat. Selecting a test copies the latest punch and restarts both strips.'
  if(panel==='store')return 'Panniers, 50 per kind · '+goods(p)+'\nStone feathers · '+p.silver+'\n\nPack a basket of four for one portable fruit or press it into syrup. A mixed crate takes three of each kind.'
  if(panel==='syrup')return 'Suse drops syrup on a little iron tooth. It catches, holds and falls away hard as amber. “A pear takes one tick. A plum takes six. I can make a bee wait as long as I please.”\n\nEach first pressing leaves a reusable stop. Fit it under Move the launch gates in your own beds. Keep the bottle for food or sugar.'
  if(panel==='cases')return 'The six trees used to belong to Suse’s father. Rebuild the circumstances of his disappearance. Trials start with borrowed trees and use one unbroken run. Your own grove will wait.'
  if(panel==='jobs')return head+display(b)+'\n\n'+j.tip
  if(panel==='plant')return display(b)+'\nChoose which tree to replace. New trees start clean in spring.'
  if(panel==='variety')return 'Tree '+(p.tree+1)+' · '+fruit[b.trees[p.tree].v]+'\n'+fruit.map((v,i)=>v+' · '+crops[i]).join('\n')
  const ready='Forecast for '+(p.horizon||1)+((p.horizon||1)===1?' watch · ':' watches · ')+outcome(p,r)+' · '+(r.b.fell-b.fell)+' trees lost'
  return head+display(b)+'\n\n'+directions+'\n'+ready+(panel==='bind'?'\nSelect a colour, tool and movement after working.':panel==='step'?'\n'+p.channel+' · '+tools[p.tool][0]+' · '+tools[p.tool][1]:panel==='tool'?'\nChoose a tool for '+p.channel+'.':panel==='tape'?'\nTake the first 24 dyes of any drawing by printing a strip at the apiary. A clean strip can also come from the Ninth Borough.':'')
}
function result(c,p,n,quiet=false){
  const j=limits(p),r=drive(p.b,p.d,n,j||{})
  if(j){
    c.log(r.totals.join('\n'))
    if(j.pass(r.b)){
      if(!p.won.includes(p.job)){
        p.won.push(p.job);c.give('coin',6);c.xp('lore',2)
        c.log(j.win)
        if(p.job===4){
          c.mark('ransom','Paid Ransom his final rent');c.give('clockworksRat')
        }
      }else c.log('Every tree takes its appointed season.')
    }else c.log('The model slips. The trees go back to their starting positions.')
    return
  }
  const old=p.b
  for(let i=0;i<6;i++)p.basket[i]=Math.min(50,p.basket[i]+r.b.picked[i]-old.picked[i])
  p.silver=Math.min(99,p.silver+r.b.stone-old.stone)
  p.b=r.b
  if(!quiet)c.log(r.totals.join('\n'))
  if(old.fell<r.b.fell){
    if(!quiet)c.log('A sudden expensive noise like a stairway coming unstuck from a wall. The mice pour out in a grey wave. Use a hoe or replant the stumps.')
    if(!p.collapse){p.collapse=true;c.give('clockworksNest');c.log('Among the roots a nest of spun silver, the size of a thumb.') }
  }
  if(sum(old.picked)<10&&sum(r.b.picked)>=10){c.mark('picker','Taught a clock to harvest fruit');c.xp('craft',3)}
}
function trial(p,i){
  if(home(p))p.saved=p.b
  p.job=i
  p.b=i<0?p.saved:trials[i].make()
  if(i<0){delete p.saved;p.b.tooth%=p.d.tape.length;p.b.echo=(p.b.echo||0)%(p.d.aux?.length||1)}
  p.horizon=i<0?1:trials[i].n;p.panel='hub'
}
export function printStrip(c,add){
  const f=c.f
  if(f.mode!=='play'||!f.cleared.length)return
  const r=flight(garden(f),sketch(f))
  add('ribbon','Copy flight to a colour strip',{hours:0,group:'The Six Trees',disabled:!r.seq?'Make a dye first':'',hint:'Copy the first 24 dyes to use on the picking hand. Replaces your travelling strip.'},()=>{
    f.ribbon=r.seq.slice(0,24);c.log('The little brass recorder knocks out '+f.ribbon+'. Mount it at the Six Trees, behind the apiary.')
  })
}
export function roundActions(c,add){
  const f=c.f,p=f.round
  const act=(id,label,fn,hint='',disabled='',hours=0,group='Picking hand',cost)=>add('round'+id,label,{hours,group,hint,disabled,cost},fn)
  if(!p){
    act('join','Take the hand off its hook',()=>{
      f.round=fresh()
      c.log('The picker has a wedding ring on the third finger. A lever inside the cuff turns time on a single tree. Suse threads GGO through it. “Green, green, orange. Two turns and a pick. Look ahead three watches.”')
    })
    return
  }
  const {b,d,panel}=p,j=limits(p)
  if(p.auto){
    act('halt','Catch the descending weight',()=>{p.auto=0;c.log('The hand comes to a shuddering stop. The trees hold their seasons.')},'Stop here with the present crop.')
    add('roundwait','Watch until the weight runs out',{group:'Picking hand',scheduled:true,hours:p.auto},()=>c.log('The timbers creak in time with the work.'))
    return
  }
  const page=(key,label,hint,group)=>act(key,label,()=>{p.panel=key;c.log(label+'.')},hint,'',0,group)
  if(panel!=='hub')page('hub','Back to the hand')
  if(panel==='hub'){
    if(!j){
      for(const n of [1,3,6])act('wind'+n,'Run '+n+(n===1?' watch':' watches'),()=>result(c,p,n),outcome(p,drive(b,d,n))+' · '+6*n+' teeth','',n)
      const next=drive(b,d,12)
      act('auto','Leave it running for 12 watches',()=>{p.auto=12;c.log('Suse shows you the little needle that measures the descent of the weight. One watch each hour.')},outcome(p,next)+' · '+(next.b.fell-b.fell)+' trees lost. Panniers hold 50 per variety, quills 99.','',1,'Fit the hand',{oil:1})
      page('plant','Replant a tree','Replace any tree with a new spring graft.')
      page('store','Use fruit and feathers',goods(p))
    }else{
      act('try','Play all '+j.n+' watches',()=>result(c,p,j.n),'Borrowed trees reset at each attempt.','',1)
      page('jobs','Ask Mina for a hint')
      act('home','Return to your home trees',()=>{trial(p,-1);c.log('The pickers change places. Your settings travel with you.')})
    }
    page('look','Read the forecast','See each movement before committing.')
    page('rules','Read the husbandry book')
    page('cases','Investigate the rat in the tin collar',f.cleared.includes(6)?'Reconstruct the old lease on these trees.':'Finish the stair under the hive first.','Rent book')
    page('tape','Mount a colour strip','Read a design from the apiary, a foundry echo or a spare strip.','Fit the hand')
    if(!d.guest)page('bind','Change a colour’s tool','Choose the work and then the distance to move.','Fit the hand')
    if(!d.guest&&(c.state.flags.logic?.echoTape||d.aux))page('aux','Fit a second pawl','Let a reply from the Lower Bell interrupt the strip.','Fit the hand')
    page('slots','Keep or recall settings','Includes the strip and all six tools.','Fit the hand')
    if(home(p)){
      act('rewind','Return the hand to tree 1',()=>{b.q=0;rewind(p);c.log('The arm rattles back on its chain.')},'Start at the first tooth. Trees remain as they are.')
    }
    return
  }
  if(panel==='look'&&home(p))for(const n of [1,3,6,12])act('see'+n,'Look ahead '+n+(n===1?' watch':' watches'),()=>{p.horizon=n;c.log('The paper runs between your fingers.')})
  if(panel==='cases'){
    for(const [i,t] of trials.entries())if(i===0||p.won.includes(i-1)){
      act('case'+i,(p.won.includes(i)?'✓ ':'')+t.name,()=>{trial(p,i);c.log(t.open)},t.goal,!f.cleared.includes(6)?'Bring Suse’s mother down the ladder first.':'')
    }
  }
  if(panel==='bind')for(const k of tones)act('channel'+k,k+' · '+toolLabel(d.keys[k]),()=>{p.channel=k;p.panel='tool';c.log('The '+k+' clutch is out.')})
  if(panel==='tool')for(const [k,[name,hint]] of Object.entries(tools))act('tool'+k,name,()=>{p.tool=k;p.panel='step';c.log(hint)},hint)
  if(panel==='step')for(const [dist,label] of Object.entries(moveName))act('step'+(dist==='-1'?'back':dist),label,()=>{
    d.keys[p.channel]=p.tool+dist;p.panel='bind';c.log(p.channel+' · '+toolLabel(d.keys[p.channel])+'.')
  })
  if(panel==='tape'){
    const take=(id,label,str,hint)=>act('take'+id,label+' · '+str,()=>{delete d.guest;d.tape=str;rewind(p);c.log('Tooth one is back under the little hammer. The hand stays put.')},hint)
    if(f.hen?.lessons?.length)act('guest','Set the seventh guest to work',()=>{
      d.guest=f.hen.lessons.slice();rewind(p);c.log('The hand climbs into the cuff and bends each finger in turn. Mount a colour strip to release it.')
    },'Use the rules taught at dinner instead of the strips. The lamp starts dark.')
    take('old','Old harvest','GGO','Starter settings turn twice and pick right.')
    take('plain','Uncut','G','Repeat green alone.')
    if(f.ribbon)take('mine','Apiary',f.ribbon,'The copy in your pocket.')
    const echo=c.state.flags.logic?.echoTape
    if(echo)take('echo','Ninth Borough',echo,'The latest dialogue between the old hands.')
    act('reset','Restore the original hand',()=>{p.d=gear();rewind(p);c.log('Mina’s marks are back in line.')},'Replace all tools and the strip.')
  }
  if(panel==='aux'){
    const reply=c.state.flags.logic?.echoTape
    if(d.aux)act('lift','Lift the second pawl',()=>{delete d.aux;delete d.test;rewind(p);c.log('The extra lever clicks clear.')})
    if(reply)for(const [key,[name]] of Object.entries(testsAtTree))act('if'+key,'Play '+reply+' on '+name,()=>{
      d.aux=reply;d.test=key;rewind(p);c.log('You set a hair trigger for '+name+'.')
    })
  }
  if(panel==='slots')for(let i=0;i<3;i++){
    const copy=d=>({...d,keys:{...d.keys},...(d.guest?{guest:d.guest.slice()}:{})})
    act('file'+i,'Copy to drawer '+(i+1),()=>{p.slots[i]=copy(d);c.log('Strip and teeth put away together.')},p.slots[i]?'Replaces '+p.slots[i].tape+'.':'')
    if(p.slots[i])act('load'+i,'Use drawer '+(i+1)+' · '+p.slots[i].tape,()=>{p.d=copy(p.slots[i]);rewind(p);c.log('The drum settles into the old grooves.')},p.slots[i].guest?program(p.slots[i].guest):bindings(p.slots[i]))
  }
  if(panel==='plant')for(let i=0;i<6;i++)act('tree'+i,(i+1)+' · '+fruit[b.trees[i].v],()=>{p.tree=i;p.panel='variety';c.log('Suse brings out the grafting knife.')})
  if(panel==='variety')for(let i=0;i<fruit.length;i++)act('kind'+i,'Plant '+fruit[i],()=>{
    b.trees[p.tree]=sprig(i);p.panel='hub';c.log('Wet clay holds the cut until it heals. A new spring comes.')
  },crops[i]+' Replaces the old tree and loses any crop.',i>1&&!f.cleared.includes(6)&&!f.paid.length?'Print any dye order or save Mina first.':'',1)
  if(panel==='store'){
    page('syrup','Press four fruit into syrup','Each variety sets a different delay for the glasshouse bees. Keep the syrup.')
    for(let i=0;i<6;i++)if(p.basket[i])act('pack'+i,'Pack '+fruit[i]+' · '+p.basket[i]+'/4',()=>{
      p.basket[i]-=4;c.give('clockworksFruit'+i);c.log('You roll the best fruit in a square of newspaper.')
    },'Four in the pannier make one choice fruit.',p.basket[i]<4?'Need four':'',0,'Panniers')
    act('eat','Make boiled fruit for 6 health',()=>{
      for(let i=0;i<4;i++)p.basket[p.basket.findIndex(n=>n>0)]--
      c.heal(6);c.log('The spoon will stand up in the pan.')
    },'Uses the first four in the panniers.',sum(p.basket)<4?'Need four fruit':'',1)
    act('crate','Sell a mixed crate for 14 coin',()=>{
      p.basket=p.basket.map(n=>n-3);c.give('coin',14);c.log('All six varieties share a box. The carrier nails the lid down before anyone can ask about samples.')
    },'Three of each kind.',p.basket.some(n=>n<3)?'Need three each':'',1)
    act('quill','Grind six feathers for a gem',()=>{
      p.silver-=6;c.give('gem');c.log('The silver shafts flake away. The six white stones underneath fit together exactly.')
    },'Earn stone feathers with the Call tool.',p.silver<6?'Need six feathers':'',2)
  }
  if(panel==='syrup')for(const [i,name] of fruit.entries()){
    const delay=(i+1)+(i?' beats':' beat')
    act('press'+i,'Press '+name+' · '+p.basket[i]+'/4',()=>{
      p.basket[i]-=4
      c.give('clockworksSyrup')
      const drops=p.drops??={}
      c.log(drops[i]?'The bottle gives a low whistle as the stopper goes in.':'You fill a bottle. Suse takes the hardened drop from the tooth. Your launch gates can now hold a bee for '+delay+'.')
      drops[i]=true
    },'One bottle. '+(p.drops?.[i]?'Stop fitted':'New stop')+' · '+delay+'.',p.basket[i]<4?'Need four '+name:'',1,'Syrup press')
  }
}


export function roundTick(c,from,to){
  const p=c.f.round
  if(!p?.auto)return
  const n=Math.min(p.auto,to-from)
  p.auto-=n
  result(c,p,n,true)
  if(!p.auto&&c.at===vine)c.log('The weight touches bottom. Panniers · '+goods(p)+'.')
}
