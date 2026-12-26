import {dirs,who,active,start,objective,play,picture,forecast,count} from './board.mjs'
import {vaults} from './vaults.mjs'

const free={hours:0}
const back=(c,add)=>add('back','Fold the plan',free,()=>{c.f.page='';c.log('The chalk goes back behind your ear.')})
const orderLabel={raise:'Raise all bones and skulls',west:'West ←',east:'East →',north:'North ↑',south:'South ↓',cave:'Dulcet · break the walls',howl:'Silt · stop the hunt',reap:'Call the pike square'}
const special={cave:'Turn all walls to loose bones.',howl:'No hunts this beat or the next two.',reap:'Guards slay all adjacent dogs without falling.'}
const ready=(f,k)=>({
  per:true,dog:f.won.per,doc:f.won.per,lord:f.won.doc||f.won.dog,
  band:f.won.per,mint:f.won.band,seal:f.won.lord&&f.won.doc&&f.won.dog,roots:f.won.seal
})[k]
const will=c=>1+Number(!!c.f.won.lord)+Number(c.rank('lore')>=4||c.trait('spirit')>=2)+Number(c.f.twin==='bind')
const extra=c=>Number(!!c.state.bag.knBell)+Number(c.f.metronome)+Number(c.done('bare:twoshifts')&&!c.state.flags.bare?.away)
export function stairs(c,add){
  const f=c.f
  if(f.run){
    add('resume','Resume '+vaults[f.chamber].name,free,()=>{c.move('necroChalk');c.log('Your voice drops back into the dark.')})
  }
  add('plan','Read the cellar plans',{...free,hint:f.run?'Starting a fresh descent abandons the suspended attempt.':'Raise the buried. Take teeth from gold squares to spend in the yard.'},()=>{
    f.page='plan';c.log('A four-square treadle scratched into the dirt. The body follows the foot.')
  })
}
export function select(c,add){
  const f=c.f
  for(const [k,job] of Object.entries(vaults)){
    if(!ready(f,k))continue
    const best=f.won[k]
    add('dig'+k,job.name+(best?' · best '+best:''),{hours:2,group:'Cellars',hint:(job.turns+extra(c))+' beats. '+job.hint+(best?' '+(f.perfect[k]?'Clean harvest recorded.':'For a clean harvest, take all gold without losing a soul even briefly.'):'')},()=>{
      f.run=start(job,extra(c),will(c));f.prev=null;f.chamber=k;f.page='';f.pick='';f.undo=true
      c.move('necroChalk');c.log(job.start)
    })
  }
  back(c,add)
}
export function planText(c){
  const f=c.f
  const next=!f.won.per?'Begin in the screw pit.':!f.won.lord?'The master is below the infirmary and the drain. Free either to find his bath.':
    !f.won.seal?'The master, the doctor and Silt can open the bottle wall together.':'The cellar is open to its oldest layer.'
  return next+' Possessions per descent · '+will(c)+' (one more with Lore 4 or Spirit 2, one for the master).'+
    (c.state.bag.knBell?' Your Supper bell gives one more beat.':'')+
    (f.run?' A new descent will replace your suspended attempt.':'')
}
export function boardText(c){
  const {run:r,chamber:k,pick}=c.f,job=vaults[k]
  if(!r)return
  const instruction=pick==='hold'?'Pin a single walker. The next order leaves it in place, even during the hunt. Others can still strike it.':
    pick==='solo'?'Possess one walker. Only it will obey your next direction. The hunt still follows.':
    !r.turns?'The press has stopped. Undo if you can or start again.':
    k==='per'&&!r.age?'First raise the skull. The gate is at A1 in the northwest corner. Gold is optional.':
    'A direction moves all walkers one space, front first. '+(r.u.includes('w')?(r.quiet?'Hunt silent for '+r.quiet+' more beats.':r.age%2?'Dogs hunt after this order.':'No hunt this beat.'):'')
  const treasure=job.gold?'':' · Gold '+r.gold+'/'+count(job.map.join(''),'*')
  const missed=job.kill&&r.escaped?' A dog got away. Undo or start again.':''
  return job.name+' · '+r.turns+' beats left · '+r.will+' will\n'+objective(job,r).label+treasure+
    '\n\n'+picture(r)+'\n\n'+instruction+(r.age&&r.u.includes('d')?' Raise to wake a skull.':'')+missed
}
function finish(c,r){
  const f=c.f,k=f.chamber,job=vaults[k],first=!f.won[k]
  const clean=!r.lost&&r.gold===count(job.map.join(''),'*')
  const newClean=clean&&!f.perfect[k]
  f.won[k]=Math.min(f.won[k]||Infinity,r.age)
  if(clean)f.perfect[k]=true
  const teeth=r.gold+(first?2:0)+(newClean?1:0)
  if(teeth)c.give('necroGold',teeth)
  if(first){
    c.mark(k,job.deed);c.xp(k==='band'?'blade':'lore',2)
    c.log(job.win)
  }else c.log('The dead perform the old escape in '+r.age+' beats. Up in the yard somebody shuts a book.')
  if(newClean)c.log('A clean harvest. Merrin sets a fresh gilt tooth into your palm.')
  c.log('Back in the press yard. '+teeth+' gold teeth recovered.'+(first&&k==='per'?' Ask Perrin to ride in your shadow at the trestle.':''))
  f.run=null;f.prev=null;f.pick='';c.move('necroPress')
}
function focus(c,add){
  const f=c.f,r=f.run,k=f.pick
  for(const i of active(r))add('choose'+i,(k==='solo'?'Possess ':'Pin ')+who(r,i),{...free,group:'Choose a walker'},()=>{
    r.hold=-1;r.solo=-1;r[k]=i;f.pick='';c.log(who(r,i)+(k==='solo'?' will walk alone.':' stays behind.'))
  })
  add('cancel','Cancel selection',free,()=>{f.pick='';c.log('The walkers wait.')})
}
export function commands(c,add){
  const f=c.f,r=f.run
  if(!r){add('yard','Return to the yard',free,()=>{c.move('necroPress');c.log('Back in the yard.')});return}
  if(f.pick){focus(c,add);return}
  const job=vaults[f.chamber]
  if(r.turns){
    function command(id){
      const result=play(r,id),{r:next,events}=result
      const done=objective(job,next).done
      const hint=(special[id]?special[id]+' ':'')+forecast(result)+(done?' · Complete':'')
      add(id,orderLabel[id],{...free,group:'Common voice',hint},()=>{
        f.prev={...r,hold:-1,solo:-1};f.run=next
        c.log(orderLabel[id]+' · '+(events.join(' · ')||'A jointed shuffle underground.'))
        if(done)finish(c,next)
        else if(!next.turns)c.log('The wine rises. Every mouth goes under at the same instant. Restart or take back the last beat.')
      })
    }
    if(/[db]/.test(r.u)&&r.solo<0)command('raise')
    if(active(r).length)for(const id of Object.keys(dirs))command(id)
    if(r.solo<0){
      if(f.won.dog&&!r.quiet&&r.u.includes('w'))command('howl')
      if(f.won.doc&&r.g.includes('#'))command('cave')
      if((f.won.mint||c.state.bag.knSteel)&&r.u.includes('s')&&r.u.includes('w'))command('reap')
    }
    if(r.hold>=0||r.solo>=0)add('release','Release the walker',free,()=>{r.hold=-1;r.solo=-1;c.log('One voice again.')})
    if(active(r).length>1){
      if(f.won.per)add('hold','Pin one walker',{...free,hint:'Free. One walker stays put for a beat.'},()=>{f.pick='hold';c.log('Turn the iron nail in your hand.')})
      if(r.will)add('solo','Possess one walker',{...free,hint:'Next direction costs 1 will. Only the chosen walker moves before the hunt.'},()=>{f.pick='solo';c.log('The inside of every eye lights up.')})
    }
  }
  if(f.prev&&(f.undo||c.state.bag.afterMinute)){
    add('undo','Take back the last beat',{...free,cost:f.undo?{}:{afterMinute:1},hint:f.undo?'Free once per descent.':'Use a minute from Aul.'},()=>{
      f.undo=false;f.run=f.prev;f.prev=null;c.log('The sound of your last order breaks against the back of your teeth.')
    })
  }
  if(r.age)add('again','Restart this descent',free,()=>{
    f.run=start(job,extra(c),will(c));f.prev=null;f.undo=true;c.log(job.start)
  })
  add('instructions','How the dead walk',free,()=>{
    c.log('All souls, guards and dogs step together. North is toward A, west toward 1. Gates take walkers off the field. Letting a dog out can cost a kill objective. Any walker opens all grilles at the latch. A soul or guard collects gold.\n\nA pit collapses under its first walker. A dog and guard destroy one another on contact. Dogs bite souls back to skulls. Raise all loose bones to guards and all skulls to souls in one beat. Walkers swap places with loose bones.\n\nAfter even beats each dog takes an extra step toward the nearest walking soul if it can get closer. Ties go in reading order. The order hints show the result including hunts. You can pause, restart or undo one beat.')
  })
  add('pause','Suspend and climb out',free,()=>{c.move('necroPress');c.log('Merrin knows a knot that will hold a breath indefinitely.')})
}
