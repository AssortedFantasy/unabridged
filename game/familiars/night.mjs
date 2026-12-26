// Nothing on the nine-square shirt advances until the player pulls the thread.
// resolve() works on a copy for both the forecast and the actual beat.
import {body,home,adults,count} from './litter.mjs'
export const loom='familiarsShirt'
const squares=['woods','high','sun','court','free','sky','fen','under','coast']
const names=['Wood','Steps','Ibis','Court','City','Stair','Fen','Sea','Bay']
const rim=[0,1,2,5,8,7,6,3]
const ring=[3,0,1,2,5,8,7,6]
const cross=[1,4,5,4,7,4,3,4]
const maps=[
  {name:'A mouse in the lining',start:0,parcel:[4],exit:0,turns:6,need:1,guards:[cross],
   job:'Carry the mouse from City to Wood. Stand with a passenger to pick them up. A catch drops them.',
   into:'Meck has left a note. It has eaten through two pockets and is working on a third. “He liked them to find their own way home,” says Bette. “It kept the postage down.”',
   win:'The note lies down, sides heaving. On the fine grey fur of its belly you read: BET, KEEP THE CHILDREN INSIDE. I HAVE BEEN TAKEN BY THE HUNT. — M.'},
  {name:'The three whistles',start:4,bells:[0,2,8],turns:5,need:2,guards:[ring,[5,8,7,6,3,0,1,2]],
   job:'Occupy Wood, Ibis and Bay at the end of the same beat. Your three whistles will split the seam.',
   into:'Through the little hole in the lining you can see half a mile of brass cages. A red-faced woman is trying to open them with a key the size of her little fingernail. She puts three fingers to her mouth.',
   win:'Every whistle in the Hunt goes off. At the first peep the woman slips her key in. Before the last note dies, thirty-seven men and women in borrowed fur are running for home. “Leave him where he is,” says the woman. “He’ll catch us all again.”'},
  {name:'Two up on the dresser',start:4,parcel:[2,6],exit:4,turns:7,need:2,guards:[cross],flood:true,
   job:'Carry the sisters from Ibis and Fen to City. One passenger per body. A different row floods each beat. Only a pike can stay in it.',
   into:'Two very old women are arguing from the tops of their dressers as the river rises. “He swore we’d keep the wings.” “He swore we’d keep our hands.” The water is full of little spoons.',
   win:'The twins shake the water off their skirts. Both have your witch’s big square handwriting where their wings used to be. “Read it,” says Bette. The words are all the same. RETURN TO OWNER.'},
  {name:'The man who walked backwards',start:4,stag:true,turns:7,need:2,guards:[[8,4,0,4,2,4,6,4]],
   job:'Pin the huntsman on his circuit. Finish a beat on all three named squares together. The chase turns a corner every beat.',
   into:'A small man in a hunting coat is walking backwards round the rim of the shirt, drawing two lines in the mud with his heels. Behind him, in those lines, hundreds of very small creatures are being reeled home.',
   win:'You catch him by the chin. Meck’s face. There is a print round his throat the precise width of a dog lead. “Bet?” he says. “I made a mistake. I made it go both ways.”'},
  {name:'Unpick the Hunt',start:4,seam:[0,8,2,6,4],turns:9,need:3,guards:[ring,cross],echo:true,
   job:'Unpick Wood, Bay, Ibis, Fen, City in order. Hold the previous stitch while touching the next. One stitch per beat. After beat one, every square occupied last beat also has a keeper.',
   into:'The great hunt is a very simple spell. If a familiar strays, send it back. If a witch strays, send the witch back too. It has no idea what to do about animals that have grown up and gone away.',
   win:'A single red thread runs out between your teeth. The cages sag. Two thousand little doors open at once. The man in the hunting coat falls over on his hands and knees, grey at the temples.\n\nBette tucks her muzzle under his arm. “Meck,” she says. “Which of us ran off?”'}
]
const name=k=>names[k]
const spots=a=>a.map(name).join(', ')
const owner=(c,id)=>id==='self'?'You':id==='wolf'?body(c.f,'wolf')?.name||c.state.flags.pack?.name||'Rush':body(c.f,id).name
const roles={self:'Lamp',hare:'Hare',bird:'Pie',pike:'Pike',wolf:'Wolf'}
const habits={self:'Hold a lamp here. This square stays safe from keepers.',hare:'Bound two straight.',bird:'Fly diagonally between corners and City.',pike:'Swim from any bottom square to either of the others. Immune to floods.',wolf:'Follow any other body to its present square.'}
const story=(c,r)=>r.job||maps[r.chapter]
export const nextHunt=f=>maps[f.night]
const allies=c=>['self',...adults(c.f),...(c.done('pack:escort')&&!c.f.skipWolf?['wolf']:[])]
const forecastStart=(c,id,m)=>id==='wolf'&&!body(c.f,id)?4:c.f.posts&&c.f.rider!==id&&squares.includes(body(c.f,id).at)?squares.indexOf(body(c.f,id).at):m.start
function create(c,job=null){
  const f=c.f,m=job||maps[f.night]
  const crew=allies(c)
  const actors={}
  for(const id of crew)actors[id]={at:forecastStart(c,id,m),hush:0,uses:id==='self'||id==='wolf'?1:count(body(f,id))-1,
    song:id==='self'?'lamp':id==='wolf'?'thorns':body(f,id).song}
  return {actors,chapter:f.night,job,who:crew[1],plan:{},turn:0,clipped:0,stitch:0,
    bags:(m.parcel||[]).map(at=>({at,carrier:'',saved:false})),lamp:-1,echo:[],quiet:0}
}
function ways(r,id){
  const o=r.actors[id].at
  return names.flatMap((_,at)=>{
    if(at===o)return []
    const row=Math.abs(Math.floor(at/3)-Math.floor(o/3)),col=Math.abs(at%3-o%3)
    return row+col===1||id==='hare'&&(!row||!col)||id==='bird'&&[0,2,4,6,8].includes(o)&&[0,2,4,6,8].includes(at)
      ||id==='pike'&&o>=6&&at>=6||id==='wolf'&&Object.values(r.actors).some(a=>a.at===at)?[at]:[]
  })
}
function forces(m,r,offset=0){
  const t=r.turn+offset
  const guards=[...new Set([...m.guards.map(a=>a[t%a.length]),...(m.echo&&offset===0?r.echo:[])])]
  const flood=m.flood?[0,3,6].map((_,i)=>[0,6,3][t%3]+i):[]
  const need=m.stag?[0,1,2].map(n=>rim[(n+t)%8]):m.bells||m.seam?.slice(Math.max(0,r.stitch-1),r.stitch+1)||[]
  return {guards,flood,need}
}
function describe(m,r){
  const {guards,flood,need}=forces(m,r)
  return (need.length?'Hold '+spots(need)+'. ':'')+'Keepers at '+spots(guards)+'.'+
    (flood.length?' Flood at '+spots(flood)+'.':'')
}
const unit=(c,id)=>roles[id]+' '+owner(c,id)
function resolve(c,r){
  const m=story(c,r),{guards,flood,need}=forces(m,r)
  const a=JSON.parse(JSON.stringify(r)),events=[]
  const pairs=Object.entries(a.actors)
  for(const [id,v]of pairs){
    const step=a.plan[id]
    if(!step)continue
    if(step.to!==undefined){v.at=step.to;continue}
    v.uses--
    if(v.song==='hush')v.hush=3
    if(v.song==='thorns')a.quiet=1
    if(v.song==='lamp')a.lamp=v.at
  }
  // Calls resolve after movement, in the order shown on the roster.
  for(const [id,v]of pairs)if(a.plan[id]?.call)a.actors[a.plan[id].call].at=v.at
  const caught=[]
  for(const [id,v]of pairs){
    const wet=flood.includes(v.at)&&id!=='pike'
    if(wet||guards.includes(v.at)&&v.at!==a.lamp&&!a.quiet&&!v.hush){
      events.push(roles[id]+(wet?' flooded':' caught')+' at '+name(v.at))
      for(const b of a.bags)if(b.carrier===id){b.carrier='';b.at=v.at}
      v.at=m.start;a.clipped++;caught.push(id)
    }
    if(v.hush)v.hush--
  }
  if(a.quiet)a.quiet--
  const safe=pairs.filter(([id])=>!caught.includes(id))
  for(const b of a.bags)if(!b.saved){
    if(!b.carrier){
      const pick=safe.find(([id,v])=>v.at===b.at&&!a.bags.some(q=>q.carrier===id))
      if(pick){b.carrier=pick[0];events.push(roles[b.carrier]+' picks up a passenger')}
    }
    if(b.carrier&&a.actors[b.carrier].at===m.exit){
      b.saved=true;b.carrier='';events.push('Passenger safe at '+name(m.exit))
    }
  }
  const occupied=safe.map(([,v])=>v.at)
  const held=need.length&&need.every(at=>occupied.includes(at))
  if(held&&m.seam){a.stitch++;events.push('Stitch '+a.stitch+' opens')}
  a.echo=[...new Set(pairs.map(([,v])=>v.at))]
  a.turn++;a.plan={}
  const win=m.seam?a.stitch===m.seam.length:m.parcel?a.bags.every(b=>b.saved):!!held
  if(win)events.push('Clear the Hunt')
  else if(a.turn>=m.turns)events.push('Out of beats')
  return {a,win,line:events.length?events.join('. ')+'.':'All clear. Keep moving.'}
}
function planLine(c,r,id){
  const a=r.actors[id],p=r.plan[id]
  return unit(c,id)+' at '+name(a.at)+(a.hush?' (hidden '+a.hush+')':'')+' → '+(!p?'wait':p.to!==undefined?name(p.to):p.call?'call '+roles[p.call]:a.song)
}
export function nightScene(c){
  const f=c.f,r=f.run
  if(!r){
    const m=nextHunt(f)
    if(!m)return 'The last stitch is undone. In a little dark space between two rows of buttonholes, things that nobody has ever called are learning to answer.\n\n'+(f.pact?'Bette and Meck have found their feet. You can still take lost things across the nine squares.':'Meck is afraid to take off the coat. Bette is afraid to tell him why he should. Hear them both.')
    return m.name+' · '+m.job+' '+m.turns+' beats. '+m.need+' adult'+(m.need>1?'s':'')+' needed.\n\n'+
      allies(c).map(id=>unit(c,id)+' starts at '+name(forecastStart(c,id,m))).join('. ')+'. '+(f.posts?'A sleeper at a lesson post starts on its own square.':'Everyone starts together.')+' Your bodies stay safe outside.'
  }
  const m=story(c,r),preview=resolve(c,r)
  return m.name+' · beat '+(r.turn+1)+'/'+m.turns+' · '+r.clipped+' catches. '+m.job+
    (m.seam?' '+r.stitch+' of '+m.seam.length+' open.':'')+
    (r.bags.length?' Passengers — '+r.bags.map(b=>b.saved?'safe':b.carrier?'with '+roles[b.carrier]:name(b.at)).join(', ')+'.':'')+
    '\n\nWood — Steps — Ibis\nCourt — City — Stair\nFen — Sea — Bay\n\n'+
    describe(m,r)+(r.lamp>=0?' Lamp at '+name(r.lamp)+'.':'')+
    (r.turn+1<m.turns&&!preview.win?' Then — '+describe(m,preview.a):'')+'\n\n'+Object.keys(r.actors).map(id=>planLine(c,r,id)).join('\n')+
    '\n\nOrders for '+unit(c,r.who)+'. '+habits[r.who]+' If you pull now — '+preview.line
}
function pay(c,a){
  const f=c.f,m=story(c,a)
  f.run=null;f.undo=null
  if(a.job){
    f.errands++;c.give('coin',a.clipped?6:10);c.give('familiarsThread',a.clipped?1:2)
    c.log('The little household takes its first steps on the other side of the seam. '+(a.clipped?'Six coin and a red thread.':'Nobody caught. Ten coin and two red threads.'))
    c.mark('post','Ran a rescue through the shirt')
    return
  }
  f.night++;c.xp('heart',2);c.give('familiarsThread');c.log(m.win+' You keep a length of red thread.')
  if(f.night===1)c.mark('mouse','Read the fur of a letter')
  if(f.night===maps.length)c.mark('loose','Undid the spell of the Wild Hunt')
}
function orders(c,add){
  const f=c.f,r=f.run,m=story(c,r),id=r.who,v=r.actors[id],cast=(step,line)=>{r.plan[id]=step;c.log(roles[id]+' · '+line+'.')}
  const g='Orders for '+unit(c,id)
  const {a,win,line}=resolve(c,r)
  add('beat','Pull the thread',{group:'All together',hours:0,hint:'Resolve all orders. '+line},()=>{
    if(win){pay(c,a);return}
    if(a.turn===m.turns){
      f.undo=null;f.run=create(c,r.job);c.log(line+' Bette shakes the shirt. Everything slides back into place. Try again.');return
    }
    f.undo=r;f.run=a;c.log(line)
  })
  if(f.undo)add('undo','Unpick the last beat',{hours:0,group:'All together',hint:'Return to the previous orders, once.'},()=>{
    f.run=f.undo;f.undo=null;c.log('You pick up the little loop with a fingernail and pull.')
  })
  for(const k of Object.keys(r.actors))if(k!==id)add('order'+k,'Give orders to '+unit(c,k),{group:'Choose a body',hours:0,hint:planLine(c,r,k)+'. '+habits[k]},()=>{
    r.who=k;c.log(planLine(c,r,k)+'.')
  })
  for(const at of ways(r,id))add('step'+at,'Move '+roles[id]+' to '+name(at),{hours:0,group:g},()=>cast({to:at},name(at)))
  if(r.plan[id])add('wait','Cancel '+roles[id]+'’s order',{group:g,hours:0},()=>{delete r.plan[id];c.log(roles[id]+' will wait.')})
  if(v.uses){
    const h={lamp:'Leave a permanent light here. It protects every body here from keepers.',thorns:'Drive off all keepers this beat.',hush:'Hide from keepers for this beat and two more.'}
    if(v.song==='bells'){
      for(const k of Object.keys(r.actors))if(id!==k)add('pull'+k,'Call '+roles[k]+' to '+name(v.at),{group:'Lullaby · '+v.uses+' left',hours:0,hint:'After movement, before catches. Calls resolve in roster order.'},()=>cast({call:k},'call '+roles[k]))
    }else add('spell',({lamp:'Set the lamp',thorns:'Show your teeth',hush:'Hide under the hem'})[v.song],{group:'Stand still · '+v.uses+' left',hours:0,hint:h[v.song]},()=>cast({spell:true},v.song))
  }
  add('reset','Shake out the shirt',{hours:0,group:'The shirt',hint:'Start this run over. Recheck sleeping posts and adult familiars.'},()=>{f.run=create(c,r.job);f.undo=null;c.log('A long deliberate shake. A shower of pins.')})
  add('quit','Clear the orders and end this run',{hours:0,group:'The shirt'},()=>{f.run=null;f.undo=null;c.log('Everyone out of the shirt.')})
}
export function threshold(c,add){
  const f=c.f,m=nextHunt(f)
  if(!adults(f).length)return
  add('hunt',f.run?'Continue the night run':'Turn the shirt inside out',{group:'The Hunt',hint:m?m.name+' · '+m.need+' adult'+(m.need===1?'':'s')+' needed.':'Visit Bette and Meck. Take a rescue.'},()=>{
    c.move(loom);c.log('On the inside of Meck’s nightshirt there is a map. Nine little patches of cotton with nine little pictures on them. Each of your spells recognises three.')
  })
}
export function runNight(c,add,endings){
  const f=c.f,m=nextHunt(f)
  if(f.run)orders(c,add)
  else {
    if(m)add('begin','Run “'+m.name+'”',{hours:0,hint:m.into,disabled:adults(f).length<m.need?'Raise '+m.need+' familiars at the washing line.':''},()=>{
      f.run=create(c);c.log(m.into)
    })
    else endings(c,add,create)
    if(c.done('pack:escort'))add('kennel',f.skipWolf?'Bring the wolf on the next run':'Rest the wolf for the next runs',{hours:0,hint:'An extra runner can follow allies and drive off keepers, but its catches count. Keep this choice until you change it.'},()=>{f.skipWolf=!f.skipWolf;c.log(f.skipWolf?'The wolf curls up on a clean piece of flannel.':'A nose appears under the bottom button.')})
    add('station',f.posts?'Start together':'Use sleeping posts',{hours:0,hint:'Let sleepers at any lesson post begin on that square. Otherwise use the default start.'},()=>{f.posts=!f.posts;c.log(f.posts?'You pull on the sleepers’ end of the thread.':'Everyone back together.')})
  }
  add('rules','Ask Bette how to run',{hours:0,group:'The shirt'},()=>c.log('“Read across the three rows. Up, down, left, right. Some of you have longer legs. Give an order to anyone you want to move. Everyone else waits. Pull the thread to move together. You can edit until you pull. Then the keepers strike, even if you stood still. Anyone caught goes back to the start and can’t help this beat. You never get hurt.”\n\n“Use a trick instead of moving. You can do it once per run, twice for a full childhood. Keep an eye on what’ll happen before you pull.”'))
  add('outside','Go back to the washing line',{group:'The shirt',hours:0,hint:'Your run waits for you.'},()=>{c.move(home);f.page='';c.log('The room gets very big all at once.')})
}

