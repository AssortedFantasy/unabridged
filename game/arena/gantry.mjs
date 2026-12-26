// arena:driver unlocks Lorn's travelling fair. lift.record is the most
// recent completed drum. lift.keep is the player's protected copy.
import {clubs} from './people.mjs'
import {total,post} from './field.mjs'
import {pulls,velocity,trimNames,beginHaul,viewPull,preview,moveWinch,playText,works,paperMap,routeText,stationName} from './winch.mjs'
import {contracts,access,crews,how,card} from './railbook.mjs'

export const liftState=()=>({menu:'floor',cleared:[],stars:[],haul:null,rail:works[0],mate:'',record:null,keep:null,source:'record',face:0,
  challenges:[],tours:0,nights:0,applied:false})
const enrolled=l=>l.cleared.includes(0)
const mate=l=>crews.find(a=>a[0]===l.mate)
const tape=l=>l[l.source]||l.record
const faceName=l=>['Forward','Backwards','Mirror','Home stretch'][l.face]
export const pattern=l=>{
  const steps=tape(l).steps.slice()
  if(l.face===1)return steps.reverse().map(n=>-n)
  if(l.face===2)return steps.map(n=>-n)
  if(l.face===3)return steps.slice(-4)
  return steps
}
const drums=a=>a.map(n=>n===0?'0':velocity(n)).join(' ')
const eventDescription=h=>{
  const q=contracts[h.id]
  return playText(h)+'\n\n'+q.name+' · '+q.tally(h)+' '+q.goal+'\n\n'+(h.g.log.at(-1)||'Pick a speed. The preview shows the actual outcome of the play.')
}
export function liftScene(c){
  const f=c.f,l=f.lift,h=l.haul
  if(l.menu==='help')return how
  if(h)return eventDescription(h)
  if(l.menu==='bids')return 'One hour a shift. You can leave in the middle. All shifts here are neutral and leave the two clubs’ league records alone.\n\nPassed '+l.cleared.length+'/'+contracts.length+'. Stars '+l.stars.length+'. Current crew · '+(mate(l)?.[1]||'alone')+'. '+routeText(l.rail)+'.'
  if(l.menu==='crew')return 'One partner at the winch. '+(mate(l)?.slice(1).join(' · ')||'You have the rail to yourself.')+'\n\n'+routeText(l.rail)+'. Crossings and automatic brakes act on landing. Lorn boards wrap windows 9–12 to 1–4. The first two different fair marks become steam posts.'
  if(l.menu==='press'||l.menu==='opponents'){
    return [
      'Now mounted · '+tape(l).title+' · '+faceName(l)+'. '+drums(pattern(l))+'. The drum repeats to the final whistle.',
      'Latest · '+l.record.title+'. '+(l.keep?'Saved · '+l.keep.title+'.':'Save a copy to protect a favourite before your next shift.'),
      'Beat three rival clubs in full games using a drum. Wins · '+(l.challenges.map(k=>clubs[k].name).join(', ')||'none')+'. The Sootwings’ regular league rules stay the same.'
    ].join('\n\n')
  }
  return [
    !enrolled(l)?'Two pairs of feet above you. Eight athletes in all, four on each side. On the level below, a woman in a boiler suit sits at the foot of the moving chimney. “I’ve got a spare pair of gloves,” she says. “See what the game looks like from here.”':
      'Dolly’s programme · '+l.cleared.length+'/'+contracts.length+' shifts passed, '+l.stars.length+' stars. '+(mate(l)?.[1]||'Solo')+'. '+routeText(l.rail)+'.',
    l.record?'Last night · '+l.record.summary+'. '+drums(l.record.steps)+'.':'',
    l.cleared.includes(6)?'All along the rail children have been practising their signatures on the iron.':'',
    c.state.bag.mastersStrip?'A strip the size of a seed. Someone has written WHEEL OR BUST on the front in spider silk.':''
  ].filter(Boolean).join('\n\n')
}
function finishHaul(c,h){
  const f=c.f,l=f.lift,g=h.g,job=contracts[h.id],done=job.done(h),star=done&&job.star(h)
  l.nights++
  l.record={title:job.name,steps:h.calls,summary:job.name+' · '+g.score.join('–')+' · '+(done?star?'passed with star':'passed':'missed')}
  l.haul=null;l.menu='floor';l.source='record';l.face=0
  c.log(l.record.summary+'. '+job.tally(h)+' The winch has punched a drum of your route.')
  if(!done){c.log('Dolly chalks a cross on your programme. “I have a collection of those at home.” No penalty. Try again or use the drum.');return}
  const first=!l.cleared.includes(h.id)
  const wages=first?5:2
  c.give('coin',wages);c.xp('craft',first?2:1)
  if(first){
    l.cleared.push(h.id);c.log(job.closing)
    if(h.id===0){
      c.mark('driver','Drove the chimney at the Wheel')
      c.give('arenaDrum')
      c.log('Dolly gives you a brass pattern drum. Ask for a travelling fair at the Smoke Parlour in Lorn. Two crew and all three local rails are available.')
    }
    if(h.id===6){
      c.mark('fifth','Won the fifth side a share of the gate')
      c.give('arenaLever')
      c.log('Keep Dolly’s brake lever. Every drum fixture you finish now pays two more coins and a drill for the crew.')
    }
  }
  if(star&&!l.stars.includes(h.id)){
    l.stars.push(h.id)
    c.give('coin',3);c.log('A brass star goes on the programme. Three extra coin.')
    if(l.stars.length===contracts.length){c.mark('railstar','Took every star under the Wheel');c.give('arenaMitts')}
  }
  c.log(wages+' coin in a roll of programme paper.')
}
function begin(c,i){
  const l=c.f.lift,j=contracts[i]
  l.haul=beginHaul(c,j,i,l.rail,l.mate)
  l.haul.pulley=!!c.state.bag.mastersPulley
  l.menu='playing';l.abandon=false
  c.log(j.opening+'\n\n'+j.goal+' Star · '+j.extra)
}
function run(c,add,h,l){
  const job=contracts[h.id]
  for(const v of h.pulley?[...pulls,3,-3]:pulls){
    const q=viewPull(h,v)
    add('pull'+v,velocity(v)+' → '+q.p+' '+stationName(q.p),{
      hours:0,group:'Winch · choose new speed',hint:preview(h,q),
      disabled:q.tax>h.steam?'Need '+q.tax+' steam before this pull.':''
    },()=>{
      l.abandon=false
      c.log(moveWinch(c,h,q))
      if(h.g.n===total(h.g))finishHaul(c,h)
    })
  }
  for(const v of [0,1,-1])if(v!==h.trim){
    add('trim'+v,trimNames[v+1],{hours:0,group:'Trim before pulling',hint:v===0?'Return to ordinary odds.':(v>0?'+':'−')+(h.helper==='dolly'?27:18)+' points to the attack.'+(h.helper==='pin'?' Free.':' One steam on release.'),disabled:!h.steam&&v&&h.helper!=='pin'?'Empty boiler.':''},()=>{
      h.trim=v;c.log('Dolly leans on the counterweight.')
    })
  }
  if(h.extra)add('secondcall','Ask Vern for the second call',{hours:0,group:'Trim before pulling',hint:'Once only. Replace the referee rolls for this play, keeping the teams’ decisions.'},()=>{
    h.extra--;h.roll=[c.rand(100),c.rand(100)];c.log('Vern’s gloves go round twice.')
  })
  add('conditions','Read the programme',{hours:0,group:'Rail',hint:'Star · '+job.extra},()=>{
    l.menu='help';c.log('The notice has been copied out in a large hand.')
  })
  add('yieldrail',l.abandon?'Abandon this shift':'End shift early…',{hours:0,group:'Rail',hint:'No drum or pay. Pull again to continue instead.'},()=>{
    if(l.abandon){l.haul=null;l.abandon=false;l.menu='floor';c.log('Dolly takes the brake.')}
    else{l.abandon=true;c.log('One more tug on the bell to leave. Any pull cancels.')}
  })
}
function crew(c,add,l){
  for(const [key,title,text] of crews){
    if(key===l.mate||key==='pin'&&!c.state.bag.mastersStrip)continue
    add('crew'+key,'Ask '+title,{hours:0,group:'Winch partner',hint:text,
      disabled:key==='tin'&&!l.cleared.includes(2)?'Pass the signal class.':''},()=>{
      l.mate=key
      c.log(key==='pin'?'The little players march out under the hem of your sleeve. Vern sets up a row of pins for them to push.':title+' takes the other seat.')
    })
  }
  if(l.mate)add('alone','Take the shift alone',{hours:0,group:'Winch partner'},()=>{l.mate='';c.log('The second seat folds away.')})
  works.forEach((b,i)=>add('track'+i,'Fit '+b.title,{hours:0,group:'Fit a rail',hint:routeText(b)},()=>{l.rail=b;c.log('The bolts bite cleanly.')}))
  const b=c.state.flags.masters?.board
  if(b&&c.done('masters:played'))add('lorndie','Copy the house board from Lorn',{hours:0,group:'Fit a rail',hint:routeText(paperMap(b))},()=>{
    l.rail=paperMap(b);c.log('Eight pins under twelve windows. The transfer paper slips a little as you lift it. “Well,” says Dolly, “we’ll soon find out.”')
  })
}
function press(c,add,l,startGame){
  const f=c.f
  if(l.menu==='opponents'){
    const ids=Object.keys(clubs)
    ids.slice(7*l.page,7*l.page+7).forEach(id=>add('drum'+id,'Play '+clubs[id].name+(l.challenges.includes(id)?' · beaten':''),{
      hours:2,group:'Drum challenge',hint:'Home match using the mounted drum. Standard gate, wear and rivalry.',
      disabled:f.match?'Finish your regular match first.':''
    },()=>{
      startGame(c,{id,type:'drum',law:'drum',sky:'clear',drum:pattern(l)})
      l.menu='floor'
    }))
    if(ids.length>7)add('nextcard','More opponents',{hours:0},()=>{l.page=(l.page+1)%Math.ceil(ids.length/7);c.log('You turn over the card.')})
    return
  }
  if(l.keep)add('mount',l.source==='keep'?'Mount latest':'Mount saved',{hours:0},()=>{l.source=l.source==='keep'?'record':'keep';c.log('The old pin slides out.')})
  if(l.source!=='keep')add('keeper',l.keep?'Replace saved drum':'Keep this drum',{hours:0,hint:'Keep the latest shift through future nights. Stores the original forward route.'},()=>{
    l.keep={...l.record,steps:[...l.record.steps]};l.source='keep';c.log('Dolly puts a little bag of green flannel over it.')
  })
  for(const i of [0,1,2,3])if(l.face!==i){
    const config={...l,face:i}
    add('face'+i,faceName(config),{hours:0,hint:drums(pattern(config))},()=>{l.face=i;c.log('The spring gives a turn.')})
  }
  add('exhibit','Challenge another club',{hours:0,hint:'A full match with your team on this route. Leaves league and cup fixtures alone.',
    disabled:!f.joined?'Join the Sootwings at the Wheel.':f.match?'Finish your regular match first.':''},()=>{
    l.menu='opponents';l.page=0;c.log('The visiting managers look your paper over.')
  })
}
export function liftActions(c,add,startGame){
  const f=c.f,l=f.lift
  if(l.menu==='help'){
    add('closepaper','Fold up the programme',{hours:0},()=>{l.menu=l.haul?'playing':'floor';c.log('You tuck it into the front of your overalls.')})
    return
  }
  if(l.haul)return run(c,add,l.haul,l)
  if(l.menu!=='floor')add('raildoor',l.menu==='opponents'?'Back to the press':'Back to the winch room',{hours:0,group:'Door'},()=>{
    l.menu=l.menu==='opponents'?'press':'floor';c.log('The ball rattles overhead.')
  })
  if(l.menu==='bids'){
    contracts.forEach((j,i)=>add('shift'+i,j.name+(l.stars.includes(i)?' · star':l.cleared.includes(i)?' · passed':''),{
      hint:card(j)+' Star · '+j.extra,disabled:access(l,i),group:'Night shifts'
    },()=>begin(c,i)))
    return
  }
  if(l.menu==='crew')return crew(c,add,l)
  if(l.menu==='press'||l.menu==='opponents')return press(c,add,l,startGame)
  if(!enrolled(l))add('learnrail','Take Dolly’s gloves',{hint:card(contracts[0])},()=>begin(c,0))
  const door=(id,title,menu,hint)=>add(id,title,{hours:0,hint},()=>{l.menu=menu;c.log(title+'.')})
  if(enrolled(l)){
    door('nights','Choose a night shift','bids','The pie sellers, the blind stand and the tenants under the rail.')
    door('railcrew','Crew and rails','crew','Choose a partner and fit a different track.')
  }
  if(l.record)door('press','Mount a pattern drum','press','Play a full match on your last route or store it for later.')
  door('paper','Read the winch rules','help','Speeds, steam and what the forecasts mean.')
}

export function drumFinish(c,g,won){
  const f=c.f,l=f.lift,id=g.ids[1]
  l.tours++
  if(l.cleared.includes(6)){
    c.give('coin',2);f.drills++
    c.log('A share for the fifth side. Two more coin and one drill.')
  }
  if(won&&!l.challenges.includes(id)){
    l.challenges.push(id)
    if(l.challenges.length===3){
      c.mark('drum','Beat three clubs on the moving rail')
      c.give('arenaCrank');f.marks+=4
      c.log('Three visiting clubs have signed Dolly’s petition. Next year the makers of the goal go on the programme beside the players. Four marks and a little silver crank for your lapel.')
    }
  }
}
