// Two to a place. A direct instruction and the previous reflected one
// resolve together. Exchanging the speaker does NOT exchange the queued echo.
import {dirs,start,play,objective,picture,forecast} from './board.mjs'
const free={hours:0}
const reverse={north:'south',south:'north',east:'west',west:'east',raise:'raise',still:'still'}
const room=(map,extras={})=>({map,...extras})
export const cases=[
  {
    name:'The torn slip',turns:9,
    a:room(['o...','#.##','....','...v']),
    b:room(['v...','....','##.#','...o']),
    text:'The slip comes apart between your fingers. It is your own name on the front. From the back another you, still in your good coat, asks how much they are paying you. The two sheets have been lying face to face. Your words read backwards through the paper, a beat late.',
    win:'You lay the two halves of the slip together. For the first time you see what the word at the fold actually says. “Substitute.”'
  },
  {
    name:'Room and board',turns:12,
    a:room(['#..o','bv#.','..=.','w.+x']),
    b:room(['.x.w','.d#.','.#b.','o+.=']),
    text:'You find the bed where your substitute sleeps. Under one leg a complete list of the things that can be taken off your pay. The last two are “room” and “board”. The bed they have brought to the other side is very small.',
    win:'Your substitute has put one of your old shirts on. It is the one you remember ruining when you were little. “You get younger here,” they explain. “It’s the only way to get the rate down.”'
  },
  {
    name:'The longest shift',turns:14,
    a:room(['ov#*','.=.b','.w..','x+.d']),
    b:room(['w..x','.b#v','*#=.','.+.o'],{kill:1}),
    text:'Two more hands detach from the wall. One is twelve years older than you. It wears a ring you have never seen. The other is your father’s, bare to the first joint. The hound on the lower sheet has been taught to come when you say your name.',
    win:'On the morning after the end of the world, somebody has paid your other self one penny. They show it to you in the open palm of your own right hand.'
  },
  {
    name:'The four foremen',turns:15,
    a:room(['x.#w','b..d','w=.b','o+.*'],{kill:2}),
    b:room(['#o=w','d..#','b..+','w.x*'],{kill:2}),
    text:'A last fold in the paper. Four great black dogs are asleep on it. Each is wearing a different man’s boots. Somebody has been walking them the length of the line to learn the smell of dissent.',
    win:'For several minutes you listen to the men counting their feet on the other side of the paper. They have come up short. The workers on both shifts agree to give them a pair of boots and an honest place in the line.'
  }
]
const blank=()=>({hold:false,straight:false})
export function openCase(i,credit=1){
  const j=cases[i]
  return {i,a:start({...j.a,turns:j.turns}),b:start({...j.b,turns:j.turns}),first:'a',echo:'still',credit,...blank()}
}
export function runOrder(old,id){
  const j=cases[old.i],r={...old,...blank(),echo:reverse[id]},events=[]
  if(old.hold||old.straight)r.credit--
  for(const key of ['a','b']){
    const name=key==='a'?'Top':'Lower'
    const order=key===old.first?id:old.straight?id:old.hold?'still':old.echo
    const result=play(old[key],order)
    r[key]=result.r
    events.push(name+' '+order+' · '+forecast(result))
  }
  const done=objective(j.a,r.a).done&&objective(j.b,r.b).done
  return {r,events,done}
}
function rolled(c){return !c.state.flags.bare?.away}
function known(c,...ids){return rolled(c)&&ids.some(k=>c.done('bare:'+k))}
const credits=c=>1+Number(known(c,'rotation','roof','contract'))+Number(c.f.won.roots>0)+Number(c.f.twin==='bind')
const extras=c=>known(c,'places')||c.f.won.roots&&c.f.won.mint
export function counter(c,add){
  const f=c.f
  if(!f.won.per||!(f.won.seal||f.won.mint||known(c,'rotation','contract','roof')||f.copy||f.twin))return
  if(f.page!=='echo'){
    add('counter','Read the second pay slip',{...free,hint:'Speak to two cellars at once. A reflection arrives a beat late.'},()=>{
      f.page='echo';c.log('The man at the desk takes your name. “Oh,” he says, “you’re in already.”')
    })
    return
  }
  if(f.copy)add('continue','Return to the folded sheet',free,()=>{c.move('necroEcho');f.page='';c.log('Same name, same writing.')})
  for(let i=0;i<cases.length;i++){
    if(i>f.echoes||i===3&&!extras(c)&&f.echoes<4)continue
    const j=cases[i]
    add('fold'+i,j.name+(i<f.echoes?' · open again':''),{hours:2,hint:j.turns+' beats, '+credits(c)+' silences.'+(f.copy?' Replaces the suspended attempt.':'')},()=>{
      f.copy=openCase(i,credits(c));f.lastCopy=null;f.page='';c.move('necroEcho');c.log(j.text)
    })
  }
  if(f.echoes>=3&&!f.twin){
    add('share','Divide the penny',{hint:'Keep the substitute free. Wear half a penny for Craft, Focus and Heart. Open joint employment at the short bench.'},()=>{
      f.twin='share';c.give('necroHalf');c.mark('joint','Two wages under one name')
      c.log('The blade doesn’t quite go through the copper. You have to stand on it together, arms round one another for balance. It is the first time in years you have done a thing badly and had somebody there to help.')
    })
    add('bind','Take the whole last shift',{hint:'Become your own substitute. One more will underground and one extra silence on folded sheets. At the short bench, work as the second person yourself.'},()=>{
      f.twin='bind';c.mark('double','Worked both halves of a life')
      c.log('You fold the other you into your shirt pocket. After a while the small pressure there is indistinguishable from the beating of your heart. The only thing you miss is the sound of your voice coming toward you across a room.')
    })
  }
  add('back','Put away the paper',free,()=>{f.page='';c.log('One sheet again.')})
}
export function echoText(c){
  const f=c.f,r=f.copy,j=cases[r.i]
  return j.name+' · '+r.a.turns+' beats left · '+r.credit+' silences\n'+
    'Speak to '+(r.first==='a'?'Top':'Lower')+' now. '+(r.first==='a'?'Lower':'Top')+' gets '+(r.straight?'the same command':r.hold?'silence':r.echo)+'. '+(r.a.age%2?'Dogs hunt.':'No hunt.')+
    '\n\nTop · '+objective(j.a,r.a).label+'\n'+picture(r.a)+'\n\nLower · '+objective(j.b,r.b).label+'\n'+picture(r.b)
}
function complete(c,r){
  const f=c.f,i=r.i,j=cases[i]
  f.lastCopy=null;f.copy=null;f.page='echo';c.move('necroPress')
  c.give('necroGold',1+r.a.gold+r.b.gold)
  c.log(j.win)
  if(i===f.echoes){
    f.echoes++;c.xp('lore',2)
    if(i===2)c.log('Your substitute holds out the penny. Decide what to do with the last shift at the second pay slip.')
    if(i===3){c.mark('dogs','Retired the four foremen');c.give('necroBoots');c.log('A second pair of foreman’s boots has followed you home.')}
  }
}
export function echoActions(c,add){
  const f=c.f,r=f.copy
  if(r.a.turns){
    const list=[...Object.keys(dirs),'still','raise']
    for(const id of list){
      const {r:next,events,done}=runOrder(r,id)
      add('call'+id,id==='still'?'Let the echo through':id==='raise'?'Raise the dead':id[0].toUpperCase()+id.slice(1),{...free,group:'Call across the fold',hint:events.join(' / ')+(done?' · Both clear':'')},()=>{
        f.lastCopy={...r,...blank()};f.copy=next;c.log(events.join('\n'))
        if(done)complete(c,next)
        else if(!next.a.turns)c.log('The pay window shuts on your fingers. Undo or start the sheet again.')
      })
    }
    add('swap','Speak to the other side',{...free,hint:'Exchange who takes the direct order and who takes the waiting echo.'},()=>{
      r.first=r.first==='a'?'b':'a';c.log('The sheet turns over. The waiting echo stays the same.')
    })
    if(r.credit)add('silence',r.hold?'Restore the echo':'Mute the waiting echo',{...free,hint:'One silence on your next order. The hunt goes ahead.'},()=>{
      r.hold=!r.hold;r.straight=false;c.log(r.hold?'A hand covers the far mouth.':'The hand comes away.')
    })
    if(r.credit&&(known(c,'second','openrow')||f.won.roots))add('unison',r.straight?'Release the chorus':'Speak to both at once',{...free,hint:'Spend one silence next order. Both take your direct command.'},()=>{
      r.straight=!r.straight;r.hold=false;c.log('Two mouths to one name.')
    })
  }
  if(f.lastCopy)add('copyUndo','Undo this beat',free,()=>{f.copy=f.lastCopy;f.lastCopy=null;c.log('The ink comes off on your finger.')})
  add('explain','Read the reflection rules',free,()=>{
    c.log('Both sheets follow cellar rules. Your direct command is stored for next beat with the direction reversed. A raise stays a raise. Let the echo through to do nothing directly and store silence. Swap the speaker for free. The waiting echo always goes to the side you aren’t speaking to.\n\nClear both sets of objectives at once. A dog escaping the gate is still alive. Gold is optional.')
  })
  add('copyReset','Restart the folded sheet',free,()=>{f.copy=openCase(r.i,credits(c));f.lastCopy=null;c.log(cases[r.i].text)})
  add('copyPause','Suspend both sheets',free,()=>{f.page='echo';c.move('necroPress');c.log('The man at the window takes the paper in both hands.')})
}
