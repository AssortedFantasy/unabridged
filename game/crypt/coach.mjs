// The night coach carries passengers along the real drainage graph, plus
// stair and personal crossings. No room visits or remote changes to fields.
// Explicit stops only. The night's schedule is a local, undoable puzzle.
import {around,pass} from './stone.mjs'
import {code,title,here} from './atlas.mjs'
import {page} from './base.mjs'
import {scores} from './duets.mjs'

export const coachStart=()=>({coach:null,manifests:[[],[]],bestShift:[0,0],companions:[]})
const shifts=['The change of shift','Going home from the fair']
const riders=(c,night)=>night===0?[
  [20,0,'The night watch','I want to see the edge of the daylight before I go to bed.',
    'She sits on the stone at the edge of the light and rubs her eyes. I have given her a morning.'],
  [4,1,'The kitchen boy',c.done('crypt:boots')?'I’ve got the key. I’ll have the stove lit by the time you come back.':'Watch him tip the pan and then tell me he hasn’t done this all his life.',
    c.done('crypt:boots')?'For the first time since the cook left there is a pot bubbling in the kitchen.':'He makes his way straight to the small low door by the fuel bin. In the kitchen a spoon falls.'],
  [9,20,'The stretcher','Mind my head. I was born with the nose that long.',
    'Five women lend a hand to get the stretcher through the doorway. They have to stand it on end. The patient laughs the whole way.',{size:2}],
  [1,21,'Mrs Proud','No uniform in the same compartment, if you please.',
    'A woman in a velvet jacket comes running across the bridge, hairpins dropping out of her mouth. She is the very image of her mother.',{avoid:0}],
  [17,4,'The assessor','I’ve been waiting ten years at this desk for a posting to the front.',
    'An old campaigner at the barracks steps forward and wrests the scales out of the assessor’s hands. Then he puts them away in his own footlocker.']
]:[
  [16,33,'The paper bride','My dress goes soft in the wet. Take the long way if you have to.',
    'A man holding a very large umbrella is weeping at the gangplank. He has dressed in the same fine paper.',{wet:2}],
  [32,53,'The lamp boy','I’ll have the best seat. I’m paying for it.',
    'Pel holds the little wick out to the last fire in the wood. For months afterward he lights it even when he doesn’t need a light.'],
  [42,44,'The class portrait','We have to be careful what we let the boy at the strand see.',
    c.done('crypt:music')?'Every child in the portrait puts a finger to their lips as the boy comes up the beach.':'There are sharp little tapping sounds in the frame. The boy at the strand presses it to his ear.',{avoid:1}],
  [40,57,'The dog show','Only the quiet ones. We can move the rest tomorrow.',
    'At the sight of the ancient wolves in the hall the three small dogs set up an unholy racket. The tallest wolf gets under a table.',{size:2}],
  [53,63,'The crow keeper','Please leave the windows open.',
    'A great black cloud rises out of his sleeves over the hunting stone. For a little while there are no stars. Then they come back in the wrong places.'],
  [59,79,'Iven’s neighbour','I never had a chance to thank her for the loan of this.',
    c.done('crypt:oldest')?'The neighbour sets down a clean, dry spade in the open country. “I think somebody else will need it.”':'She leans the spade up against the last stone. A shadow reaches across the grass for it.']
]
const extra=p=>p[5]||{}
const cap=c=>c.done('crypt:peace')||c.done('maze:charter')?3:2
const limit=(c,d)=>[22,48][d]+(c.done('maze:post')?6:0)
const mutual=(p,i,j)=>extra(p[i]).avoid===j||extra(p[j]).avoid===i
function rail(f){
  const paths=around.map((all,i)=>all.filter(j=>j>=0&&pass(f,i,j)))
  for(const [a,b] of [...f.flights.map(i=>scores[i].end),f.bridge,f.counter]){
    if(a!=null&&a!==b){
      paths[a].push(b);paths[b].push(a)
    }
  }
  return paths
}
// The paper dress travels dry if a dry route is worth the extra beats.
function measure(c,field,ps,s){
  const paths=rail(c.f),at=s.at
  const q=[at],dist={[at]:0},prev={},paper=s.on.some(i=>extra(ps[i]).wet)
  while(q.length){
    q.sort((i,j)=>dist[j]-dist[i])
    const i=q.pop()
    for(const j of paths[i]){
      const x=field[j]
      const cost=1+(x.volt||x.steam?1:0)+(paper&&x.water?2:0)
      if(dist[j]!=null&&dist[j]<=dist[i]+cost)continue
      dist[j]=dist[i]+cost;prev[j]=i
      if(!q.includes(j))q.push(j)
    }
  }
  return j=>{
    if(j===at)return {cost:0,road:'Here'}
    if(dist[j]==null)return {cost:Infinity,road:'No open route. Excavate, open sluices or compose a private stair.'}
    const road=[j]
    while(road[0]!==at)road.unshift(prev[road[0]])
    return {cost:dist[j],road:road.map(code).join(' → ')}
  }
}
const start=(night)=>({night,history:[{at:21,on:[],done:[],time:0,pairs:[]}]})
const seat=(ps,s)=>s.on.reduce((n,i)=>n+(extra(ps[i]).size||1),0)
const roll=(ps,list)=>list.map(i=>ps[i][2]).join(', ')||'empty'
export function coachText(c){
  const f=c.f,r=f.coach
  if(!r)return 'A carriage suspended on two cords of live muscle. The lettering over the lamp says PASSENGERS ONLY.\nBest nights · '+f.bestShift.join(' / ')+'. Get four fares home in a shift on each line for the inspector’s ring.'
  const s=r.history.at(-1),ps=riders(c,r.night)
  return [shifts[r.night]+' · '+title(s.at)+' · '+(limit(c,r.night)-s.time)+' beats left',
    'Seats '+seat(ps,s)+'/'+cap(c)+' · '+roll(ps,s.on),
    'Home '+s.done.length+'/'+ps.length+' · '+roll(ps,s.done),
    'Stop to collect or deliver one fare. The driver uses open ways, gaps and double stairs. Steam or current costs one extra beat, water two with the bride aboard. Passing a stop does nothing.'].join('\n')
}
export function busStop(c,add){
  const n=here(c)
  if(c.done('crypt:jaw')&&n===21)add('night','Dispatch the night coach',{hours:0,group:'Twin flights',hint:'Route passengers through the tunnels and stairs you made.'},()=>page(c,'coach','Bree knows every stop by the sound the wheels make on the approach.'))
}
const tools={hours:0,group:'Night coach'}
function collect(c,r,s){
  const f=c.f,i=r.night,fresh=s.done.filter(k=>!f.manifests[i].includes(k))
  f.manifests[i].push(...fresh)
  const newBest=s.done.length>f.bestShift[i]
  f.bestShift[i]=Math.max(f.bestShift[i],s.done.length)
  f.coach=null
  const pay=fresh.length*3+(newBest?2:0)
  if(pay)c.give('coin',pay)
  c.log('Bree locks up the carriage. '+s.done.length+' fares home.'+(pay?' '+pay+' coins for the new fares and records.':''))
  if(s.pairs.includes('0,1')&&s.done.includes(0)&&s.done.includes(1)&&!f.companions.includes(i)){
    f.companions.push(i)
    if(i===0){
      c.give('ctOil',3)
      c.log('The watch and the kitchen boy have agreed to share the cost of a light between the two houses. Bree gives me the lamp fat they no longer need.')
    }else{
      c.give('cryptParasol')
      c.log('Pel and the bride have made a small paper parasol together. He turns the handle in his fingers to show me how it throws off the wet.')
    }
  }
  if(f.bestShift.every(n=>n>=4)&&!c.done('crypt:coach')){
    c.give('cryptRingCoach');c.mark('coach','Kept both night coaches running')
    c.log('A silver ring from the girl at the dispatch window, small as an eyelet. It was made to take a bell cord. “Now you can pull both ends,” she says.')
  }
  if(f.bestShift[0]===5&&f.bestShift[1]===6&&!c.done('crypt:allFares')){
    c.mark('allFares','Brought everyone home on the night coach')
    c.give('gem',3)
    c.log('The last person on the last step turns around and waves. Nothing at all about this passenger to distinguish them from the others. But for a moment the whole length of the underground road is lit, end to end.')
  }
}
export function coach(c,add,field){
  const f=c.f,r=f.coach
  if(!r){
    shifts.forEach((name,i)=>add('coach'+i,name,{...tools,hours:1,hint:limit(c,i)+' beats · '+(i?6:5)+' parties · '+f.manifests[i].length+' unique fares home.'},()=>{
      f.coach=start(i)
      c.log(i?'A fair in the four buried towns. The animals came by the early service, the people by the late one.':'A soft rain. The first passenger, for the sunlit Postern, is standing under a coat outside the court.')
    }))
    return
  }
  const ps=riders(c,r.night),s=r.history.at(-1),room=cap(c)-seat(ps,s)
  const costTo=measure(c,field,ps,s)
  ps.forEach((p,i)=>{
    if(s.done.includes(i))return
    const off=s.on.includes(i),to=p[off?1:0],{cost,road}=costTo(to)
    const size=extra(p).size||1
    const disabled=!off&&size>room?'Needs '+size+' free seats.':!off&&s.on.some(j=>mutual(ps,i,j))?'Refuses this company.':
      !Number.isFinite(cost)?'No open route.':s.time+cost>limit(c,r.night)?'Out of time.':''
    const label=p[2]+' · '+code(to)+(Number.isFinite(cost)?' · '+cost+' beats':'')
    add('fare'+i,label,{group:off?'Set down':'Collect',hours:0,disabled,hint:road+(off?'':'. To '+code(p[1])+' · '+size+' seat'+(size>1?'s':''))},()=>{
      const pairs=s.pairs.slice()
      if(!off)for(const j of s.on)pairs.push([i,j].sort().join(','))
      const next={at:to,time:s.time+cost,on:off?s.on.filter(j=>j!==i):[...s.on,i],done:off?[...s.done,i]:s.done,pairs}
      r.history.push(next)
      c.log(p[2]+'. '+(off?p[4]:'“'+p[3]+'”'))
    })
  })
  if(s.done.length)add('payCoach','Close this shift',{...tools,hint:'Keep delivered fares. Others return to their stops.'},()=>collect(c,r,s))
  if(r.history.length>1)add('undoCoach','Undo last stop',tools,()=>{r.history.pop();c.log('Bree redraws the line on her slate.')})
  add('quitCoach','Cancel this shift',tools,()=>{f.coach=null;c.log('Bree leans out of the window to call the passengers back.')})
}
