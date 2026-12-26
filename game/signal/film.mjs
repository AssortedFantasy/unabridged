// A jump cut changes the subject. A match cut carries the previous
// actor through. Everything in the actor's pocket survives either cut.
const clips={
  window:['The window','girl','sun','bird','An apprentice with a stone in her pocket taps at the glass.'],
  gun:['The gun deck','guard','bird','hand','A soldier carries a small key on his belt.'],
  cage:['The cage','bird','hand','eye','A nightjar puts its beak through the lock.'],
  lens:['The darkroom','girl','eye','sun','A bath of fixer. Under the red light something shines at the bottom.'],
  sea:['The shore','bird','sun','hand','A hundred mouths are open in the sand.'],
  fire:['The burning house','guard','hand','sun','The front door has swollen shut. Somebody inside is trying to get out.'],
  aisle:['The last showing','girl','eye','bird','A girl sitting between two empty seats.']
}
const props={key:'brass key',bird:'nightjar',film:'negative',ring:'wedding ring',child:'child',stone:'stone'}
function cut(s,k,force){
  const [title,actor,first,exit,desc]=clips[k]
  const match=s.exit===first||force
  const who=match?s.who:actor
  const items=s.items.slice()
  let message=desc
  function get(what,line,cost){
    if(items.includes(what))return
    if(cost)items.splice(items.indexOf(cost),1)
    items.push(what);message=line
  }
  if(k==='window'&&who==='girl')get('stone','She prises a loose stone out of the sill.')
  if(k==='gun'&&who==='guard')get('key','The guard takes the key from his belt.')
  if(k==='cage'&&items.includes('key'))get('bird','The brass key turns. A small bird runs up inside a sleeve.','key')
  if(k==='sea'){
    if(who==='bird')get('ring','The nightjar plucks a gold ring out of the sand.')
    else if(items.includes('stone'))get('ring','One of the mouths trades you a gold ring for a stone.','stone')
  }
  if(k==='lens'&&who==='girl')get('film','She holds the negative up. The sun at the back of the frame has a man’s face.')
  if(k==='fire'){
    if(who==='bird')get('child','The bird slips down the chimney. A little hand catches its tail and holds on all the way out.')
    else if(items.includes('stone'))get('child','The glass breaks and a child in a nightgown drops into your arms.','stone')
  }
  if(k==='aisle')message='The girl turns around. Where her face should be is your reflection.'
  return {items,who,exit,match,caption:title+' · '+(match?'Match':'Jump')+' to '+who+'. '+message}
}
function project(f,tape=f.movie){
  let s={items:[],who:'',exit:'',caption:''}
  for(const [i,k] of tape.entries())s=cut(s,k,f.splice===i)
  return s
}
const commissions={
  bird:['A bird in the house','Free the nightjar. Carry it into the last showing as the guard.',s=>s.items.includes('bird')&&s.who==='guard',
    'A shadow runs up the inside of the screen and out into the pine trees. The guard finds a feather inside his cap. For the rest of his life he can hear beetles under the bark.'],
  fire:['Slow motion','Take a child and a wedding ring into the last showing.',s=>s.items.includes('child')&&s.items.includes('ring'),
    'A woman holds her hand up in the crowd. When the ring touches her finger the child begins to grow. You sit with her for nearly an hour until she stands taller than her mother.'],
  sun:['The second sun','Take the negative to the last showing as a bird.',s=>s.who==='bird'&&s.items.includes('film'),
    'A nightjar holds a strip of film against the sky. The man in the sun has his hand up for silence. “Ivo,” says Lo. “I didn’t know you’d got into the picture.”\n\n“If I could get into the picture,” he says, “I could get between the lights.”']
}
function qualifies(f,s,k){
  return f.movie.at(-1)==='aisle'&&commissions[k][2](s)
}
function pocket(s){return s.items.map(x=>props[x]).join(', ')||'empty'}
export function filmScene(c){
  const f=c.f,s=project(f)
  return ['At a match the actor stays. On a mismatch you get the new shot’s actor. Props always travel. Use shots repeatedly, up to seven. End on The last showing.',
    f.movie.length?f.movie.map(k=>clips[k][0]).join(' → '):'The first shot supplies the actor.',
    (s.who?'Playing '+s.who+' · cut from '+s.exit+' · ':'')+'Pocket · '+pocket(s)+'.',
    Object.entries(commissions).map(([k,[title,job]])=>title+' · '+(f.reels.includes(k)?'shown':qualifies(f,s,k)?'ready':job)).join('\n')].join('\n\n')
}
export function film(c,add){
  const f=c.f,s=project(f),t=f.movie,group='Cutting room'
  if(t.length<7)for(const [k,[title,actor,begin,end]] of Object.entries(clips)){
    const p=cut(s,k,f.splice===t.length)
    add('clip'+k,title+' · '+begin+' → '+end,{group:'Film canisters',hours:0,hint:actor+' · '+(p.match?'match':'jump')+' to '+p.who+' · pocket '+pocket(p)},()=>{
      t.push(k);c.log(p.caption)
    })
  }
  if(t.length){
    add('snip','Snip the last shot',{group,hours:0},()=>{
      t.pop();if(f.splice>=t.length)f.splice=-1;c.log('Back one shot. The clock goes on.')
    })
    add('spool','Start a fresh reel',{group,hours:0},()=>{f.movie=[];f.splice=-1;c.log('You thread the leader through.')})
    if(t.length<7&&f.splice<0&&(f.ears.includes('film')&&f.ears.includes('station')||c.rank('craft')>=4))
      add('splice','Force the next match',{group,hours:0,hint:'Keep your current actor through the next cut. Once per reel.'},()=>{
        f.splice=t.length;c.log('A thumbprint joins the two ends.')
      })
  }
  for(const [k,[title,,test,text]] of Object.entries(commissions))if(!f.reels.includes(k)&&t.at(-1)==='aisle'&&test(s))
    add('show'+k,'Screen '+title,{group,hint:'Earn 8 coin. Two different screenings earn the projector.'},()=>{
      f.reels.push(k);c.log(text);c.give('coin',8);c.xp('lore',2);f.movie=[];f.splice=-1
      if(f.reels.length===2){
        f.ends.film=k;c.give('signalLantern');c.mark('project','Cut two living pictures on the Glass Marches')
        c.log('The keeper shows you how to carry the whole cinema on a strap across your chest.')
      }
      if(f.reels.length===3){c.give('gem');c.mark('films','Held a full season at the Little Thrill')}
    })
  add('script','Read the property list',{group,hours:0},()=>c.log('The girl gets a stone at the window and a negative in the darkroom. The guard gets a key on the gun deck. A key opens the cage. At the shore trade a stone for a ring, or pick it up as a bird. At the burning house rescue the child as a bird or break a pane with a stone.'))
}
