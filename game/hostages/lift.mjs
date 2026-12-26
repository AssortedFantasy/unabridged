// The swan lifts a deque of districts. A record of end and destination is
// sufficient to undo any number of placements, including reversed loads.
export const town={
  F:['Forge',2,'Sol and the horse guard. Bay wants to live here.'],
  C:['Lancers',3,'Marshal Hurran. Will seize the nursery and fight the dowager if in reach.'],
  N:['Nursery',1,'Both replacement wards. Keep away from the lancers.'],
  M:['Market',2,'The owners of the ferry winch. Can carry one passenger across the gap.'],
  P:['Prison',1,'The prisoner in the mountain. Eren needs to be here. Keep away from the loom.'],
  L:['Loom',3,'The dowager’s retinue. Can silence the prisoner or fight the lancers.'],
  H:['Hospice',2,'Shelter, medicine and a surgeon for casualties.']
}
export const ids=Object.keys(town)
const name=k=>town[k][0]
const weight=k=>town[k][1]
const token=k=>name(k)+' '+weight(k)
const names=keys=>keys.map(name).join(', ')||'—'
export const charter=f=>f.debriefB&&f.visitB==='charter'
export const pact=f=>f.compact==='knife'&&f.ties>=3
function rig(f){
  const q=ids.slice(),left=[],right=[],shore=[]
  let turns=0
  for(const [end,to] of f.plan){
    const k=end==='l'?q.shift():q.pop()
    if(to==='v')shore.push(k)
    else {
      if(to!==end)turns++
      ;(to==='l'?left:right).push(k)
    }
  }
  const mass=z=>z.reduce((a,k)=>a+weight(k),0)
  const l=mass(left),r=mass(right)
  return {q,left,right,shore,l,r,turns}
}
const turnMax=(f,c)=>Number(!!c.state.bag.gaolClasp)+Number(!!f.debriefE)+Number(!!f.brace)+Number(f.E>=3&&f.B>=3)
export const residents=(f,x)=>ids.filter(k=>f.sky.includes(k)===Boolean(x))
export const above=(f,k)=>f.sky.includes(k)
export const together=(f,a,b)=>above(f,a)===above(f,b)
export const address=x=>x?'Aloft':'Vale'
export const where=(f,k)=>address(above(f,k))
export function forecast(f){
  const same=(a,b)=>together(f,a,b)
  return [
    same('C','N')&&!charter(f)&&!pact(f)?'Hurran will arrest the next wards.':'The children are clear of Hurran.',
    same('L','P')&&!f.voice?'The dowager can silence the prisoner.':'The prisoner can speak.',
    same('C','L')&&!pact(f)?'The two armies will fight.':'No pitched battle.',
    same('P','F')?'The pilots can stay together.':'The pilots intend to part.'
  ].join(' ')
}
const limit=f=>f.song?2:1
function reason(f,s){
  if(s.q.length)return 'Assign all seven districts.'
  if(Math.abs(s.l-s.r)>limit(f))return 'Trim to within '+limit(f)+' weight. Undo a lift or start again.'
}
export function liftScene(c){
  const f=c.f,s=rig(f)
  return 'The mountain was a swan asleep with her bill under one wing. Now she wants to go south. On the model, work in from either end of the street. Lower up to four districts to the Vale. The swan can lift 8 weight. Her wings must finish within '+limit(f)+' of each other.\n\n'+
    (s.q.length?'West → '+s.q.map(token).join(' · ')+' ← East':'All districts assigned.')+
    '\nWest wing '+s.l+' — '+names(s.left)+'\nEast wing '+s.r+' — '+names(s.right)+
    '\nVale '+s.shore.length+'/4 — '+names(s.shore)+'\nCrossings left '+Math.max(0,turnMax(f,c)-s.turns)+'.'+
    (!s.q.length?'\n\n'+forecast({...f,sky:s.left.concat(s.right)}):'')
}
export function liftActions(c,add){
  const f=c.f,s=rig(f)
  const planning='Windlass model'
  for(const [end,k] of [['l',s.q[0]],['r',s.q.at(-1)]]){
    if(!k)continue
    for(const [to,dest] of [['v','Vale'],['l','west wing'],['r','east wing']]){
      const across=to!=='v'&&to!==end
      if(across&&s.turns>=turnMax(f,c))continue
      const group=end==='l'?'West hook':'East hook'
      add('pin'+end+to,(end==='l'?'West · ':'East · ')+token(k)+' → '+dest+(across?' (cross)':''),{
        hours:0,group,hint:town[k][2],disabled:to==='v'?(s.shore.length>=4?'Vale full.':''):(s.l+s.r+weight(k)>8?'Too heavy for the swan.':'')
      },()=>{
        f.plan.push(end+to);c.log(name(k)+' → '+dest+'. '+town[k][2])
      })
    }
  }
  add('map','Read the pilot’s notes',{hours:0,group:planning},()=>c.log(ids.map(k=>token(k)+' — '+town[k][2]).join('\n')+'\n\nCross a load onto the opposite wing once each for a Cuff of the little hours, a double bridle, Eren’s field report and both pilots at trust 3. The long call increases safe imbalance by one. The pilots’ knife pact at friendship 3 prevents a battle and arrests. Bay’s command charter also prevents arrests. Pava’s voice counters the loom.'))
  if(f.plan.length){
    add('undo','Undo last placement',{hours:0,group:planning},()=>{f.plan.pop();c.log('A little house comes back to the street.')})
    add('clear','Clear the model',{hours:0,group:planning},()=>{f.plan=[];c.log('The street is whole again.')})
  }
  add('table','Go back to the ledge',{hours:0,group:planning,hint:'Keep your model and return to unfinished business.'},()=>{f.draft=false;c.log('You cover the model with a cloth.')})
  if(!s.q.length)add('lift','Pull the two pins',{hours:4,group:planning,disabled:reason(f,s),hint:'Permanent. Ends ledge visits, promises and preparations. '+forecast({...f,sky:s.left.concat(s.right)})},()=>{
    f.sky=s.left.concat(s.right);f.draft=false;f.plan=[]
    f.warden=together(f,'C','N')&&!charter(f)&&!pact(f)
    f.silenced=together(f,'L','P')&&!f.voice
    f.war=together(f,'C','L')&&!pact(f)
    f.pilots={E:above(f,'P'),B:above(f,'F')}
    c.mark('moult','Lifted a country on a swan')
    c.xp('craft',3);c.give('hostagesQuill')
    c.log('First a quake and then the sound of the biggest sheet in the world being pulled off a bed. Under the snow every vane of every feather is green. The streets concertina, tilt, hold. Great slabs of blue ice come loose and rise, for a moment, faster than the bird.\n\nEren flies to the prison and Bay to the forge. Between them the gold cord goes taut. '+(together(f,'F','P')?'They land side by side.':'Bay lets go. The ends sing like bees all the way down.')+'\n\n'+forecast(f)+' One great quill stays behind, a road between two places.')
  })
}


