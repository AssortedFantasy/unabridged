import {courses,next,calls,note,finished} from './flight.mjs'
import {loc} from './river.mjs'

const horn=80
const strength=c=>Number(c.f.outcome==='milk'||!!c.f.confessed)+Number(!!c.f.projects[6])+Number(c.done('winter:tern'))+Number(c.done('winter:wings'))*2
const results=f=>Object.keys(f.records).length
const power=c=>strength(c)+1
const remain=c=>power(c)-c.f.score.path.filter(m=>m[1]!=null).length
const course=i=>({i,path:[],list:courses[i][2].map(b=>b[1]),solo:null})
function summary(s,q){
  return courses[s.i][2].map(([n,,d],k)=>n+' '+(q[k]===d?'home':loc(q[k],s.path.length+1))).join(', ')
}
export function hornText(c){
  const f=c.f,s=f.score
  if(!s)return ''
  const [title,story,birds]=courses[s.i]
  return [
    title+' · next beat '+s.path.length+'/18 · '+remain(c)+' solo calls left. '+(s.solo!=null?'Only '+birds[s.solo][0]+' hears the next call.':'All birds hear the next call.'),
    !s.path.length?story:'',
    note(s.i,s.list,s.path.length),
    s.path.map(([k,j])=>calls[k]+(j==null?'':' ('+birds[j][0]+')')).join(' · '),
    finished(s.i,s.list)?'All home. Play the score out loud to bring them in.':
    'The model runs from beat zero. A call takes one step, then the ice moves. Birds ride in place if blocked by a boulder, an end or the wrong gate. They can share ice. Safe birds stay home. Only a live performance turns the real ice.'
  ].filter(Boolean).join('\n\n')
}
export function hornActions(c,add){
  const f=c.f,s=f.score,group='Horn',z={group,hours:0}
  if(f.p===4&&(f.outcome||c.done('winter:tern'))&&!f.driving){
    add('bird','Catch the lift to Horn',{group,hint:'Guide flocks of continental terns across the Pother. No beats.'},()=>{
      f.p=horn;f.menu='';c.log('The high wire hums. A wing the size of a new field passes over it. At the other end of the wire a woman catches you by both elbows.')
    })
  }
  if(f.p!==horn||f.driving)return false
  if(!f.atHorn){
    add('pipe','Put a hand on the bronze lung',{group,hint:'Work out a score for the young birds. One call steers a whole flock.'},()=>{
      f.atHorn=true;f.menu=''
      c.log('The woman has to take her mask off to sing into the lung. Her face has been pressed into the shape of it.\n\n“See those?” Some distance away a white field lifts at the edges and flaps twice, very hard. “They’ll be countries, when they’re grown. But they have to go all the way round the river as children.” She shows you a model under glass. Skiers on the real river put little red flags back where the boulders used to be so the chicks will know all the places to avoid.')
      if(c.done('winter:tern'))c.log('The woman feels the medal on your collar. “You’ve seen the mother? All the way up from the bottom of the sea. I used to worry about her on the long nights, keeping us all warm.”')
    })
    return false
  }
  if(f.atHorn==='list'){
    const n=results(f)
    for(let [i,[title,,birds]] of courses.entries())add('song'+i,title,{group:'Practice on the model',hours:0,hint:birds.length+' birds · '+(f.records[i]?'best '+f.records[i]+' beats':power(c)+' solo calls'),disabled:i>=n+2&&!c.done('winter:wings')?'Complete '+(i-1)+' different scores first.':''},()=>{
      f.score=course(i);f.atHorn=true;c.log(courses[i][1])
    })
    add('stop','Leave the model',z,()=>{f.atHorn=true;c.log('The birds call overhead.')})
    return true
  }
  if(!s){
    add('model','Rehearse a migration · '+results(f)+'/8',{...z,hint:power(c)+' solo calls. Earn more with the dairy, the pigeon loft or Sidra’s terns.'},()=>{
      f.atHorn='list';f.menu='';c.log('The woman winds the model back to the joint where the river begins.')
    })
    return false
  }
  const [title,,birds]=courses[s.i]
  if(finished(s.i,s.list)){
    const wait=(18-f.t%18)%18,beats=wait+s.path.length
    add('play','Play '+title+' on the lung',{group,hours:beats,hint:'Wait '+wait+' beats to line up. Run '+s.path.length+' beats. '+(f.records[s.i]?'Try to improve your time.':'Earn '+(3+birds.length)+' coin.')},()=>{
      f.t+=beats
      if(!f.records[s.i]){c.give('coin',3+birds.length);c.xp('wild',2)}
      f.records[s.i]=Math.min(f.records[s.i]||99,s.path.length);f.score=null
      c.log('The last note climbs out over the ice. For a long time the air goes on fluttering. '+birds.map(b=>b[0]+' at '+loc(b[2],f.t)).join('. ')+'.')
      if(c.mark('call','Taught a country to walk'))c.log('The woman punches a hole in your coat and puts a little whistle on a string through it. Stand on one of the three moving lamps and call to fly across the fold.')
      if(results(f)>=4&&c.mark('choir','Found a choir for the Pother')){
        c.give('glacierHorn')
        c.log('Your half of the lung. Blow into the mouthpiece from the watch bill on the Oatcake to clear a storm. On the Pother, you can call from any moving slab.')
      }
      if(results(f)===8&&c.mark('flock','Brought the last young country over the ice')){
        c.give('glacierWing')
        c.log('On the far side of the river the lands stretch out before taking to the sea. They are close enough for you to step from wing to wing. The old woman sits herself down on one of them and lets her legs hang over the edge. You are a little startled by the sight of your own legs down there, through the ice. One trouser leg rolled to the knee.')
      }
    })
  }else if(s.path.length<18){
    for(const [k,what] of Object.entries(calls)){
      if(k==='ride'&&s.solo!=null)continue
      const q=next(s.i,s.list,s.path.length,k,[],s.solo)
      add('say'+k,what,{...z,hint:summary(s,q)},()=>{
        c.log(summary(s,q)+'.');s.path.push([k,s.solo]);s.solo=null;s.list=q
      })
    }
    if(s.solo!=null)add('chorus','Call the whole flock',z,()=>{s.solo=null;c.log('You lift your hand from the hole.')})
    else if(remain(c)&&birds.length>1)birds.forEach(([n,,d],k)=>{
      if(s.list[k]===d)return
      add('solo'+k,'Call only '+n,{group:'Solo',hours:0,hint:'The rest will ride their slabs in place.'},()=>{s.solo=k;c.log(n+' cocks an ear.')})
    })
  }
  if(s.path.length){
    add('unsay','Undo last beat',{...z,hint:'Recover any solo call.'},()=>{
      const old=course(s.i)
      old.path=s.path.slice(0,-1)
      old.path.forEach(([k,j],t)=>{old.list=next(s.i,old.list,t,k,[],j)})
      f.score=old;c.log('The model winds back one beat.')
    })
    add('fromtop','Rewind the whole song',z,()=>{f.score=course(s.i);c.log('A click every time a bird comes back to its original post.')})
  }
  add('abandon','Put the score away',{group:'Practice',hours:0,hint:'Discard this rehearsal.'},()=>{f.score=null;c.log('You let go of the mouthpiece.')})
  return true
}
