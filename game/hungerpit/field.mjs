// A raft is a shallow record. Survey previews and passage both use cross().
// Damage is before guard. All local stock vanishes when you cut away.
export const lanes=['Wall','Shaft','Plume']
export const ceilings={root:6,belly:8,grass:10,herd:6,cats:3}
export const names={root:'roots',belly:'fullness',grass:'clover',herd:'snails',cats:'stoats',gold:'amber',shell:'shells'}
export function gain(r,k,n) { r[k]=Math.max(0,Math.min(ceilings[k]??999,r[k]+n)) }
export function begin(c,rig) {
  return {seed:(c.state.seed*937+39+c.f.falls*35173)&65535,ring:0,lane:1,rig,root:rig==='raft'?6:5,belly:6,grass:5,
    herd:rig==='herder'?4:2,cats:rig==='hunter'?1:0,gold:0,shell:rig==='raft'?1:0,
    cow:false,hungry:false,task:'',reserve:'',found:!!(c.f.home||c.f.dairy),
    // Supplies and achievements on this fall, not on the next.
    kills:0,bites:0,light:false,red:0,blue:0,stars:0,sprint:0,share:0}
}
function beats(r,hit,notes){
  const fed=[],starved=[]
  if(r.guest==='gilly'){
    if(r.herd){
      r.herd--;r.shell++;r.kills++
      fed.push('Gilly boils one snail')
    }else{
      if(r.belly<4)hit(7)
      gain(r,'belly',-4)
      starved.push('Gilly has to eat out of your bowl')
    }
  }
  if(r.guest==='pip'){
    if(r.shell){r.shell--;fed.push('Pip burns a shell')}
    else{gain(r,'root',-1);starved.push('Pip burns a root')}
  }
  if(r.cow){
    if(r.grass>=2){
      r.grass-=2
      r.hungry=false
      gain(r,'belly',2)
      fed.push('Lark gives milk (+2 fullness)')
    }else if(r.hungry){
      r.cow=false
      starved.push('Lark jumps ship for a passing hayrick. Try again next fall')
    }else{
      r.hungry=true
      starved.push('Lark goes dry. Find two clover before the next meal or lose her')
    }
  }
  const kills=Math.min(r.cats,r.herd),wild=r.cats-kills
  r.herd-=kills
  r.shell+=kills
  if(kills)fed.push(kills+' stoat kills ('+kills+' shells)')
  if(wild&&r.escort===1)fed.push('the iron ray lets hungry stoats sleep under its fins')
  else if(wild){
    hit(3*wild+1)
    starved.push(wild+' stoats turn on you and jump')
    r.cats=kills
  }
  const eaten=Math.min(r.grass,r.herd),lost=r.herd-eaten
  r.grass-=eaten
  r.herd=eaten
  if(lost&&r.escort===0){r.shell+=lost;fed.push('the willow ray gathers '+lost+' fallen shells')}
  else if(lost){
    gain(r,'root',-lost)
    starved.push(lost+' snails chew through a root apiece and fall')
  }
  if(eaten>=2){
    const brood=eaten>=4?2:1
    gain(r,'herd',brood)
    fed.push('snails hatch')
  }
  // Stoat droppings are the only source of nitrogen on the journey.
  const shoots=2+2*kills
  gain(r,'grass',shoots)
  fed.push('clover grows '+shoots)
  notes.push('Supper. '+[...starved,...fed].join('. ')+'.')
}
// label / brief effect / passage / apply. h is damage, x is shared skills.
const tiles={
  hay:['Hay cloud','4 clover','A whole meadow goes by, still smelling of June. A brown trout wriggles in the hay.',r=>gain(r,'grass',4)],
  dew:['Stone dew','2 roots, 1 clover','In the concentrated drip from the cliff, roots burst through the felt like fingertips.',r=>{gain(r,'root',2);gain(r,'grass',1)}],
  farm:['Loose fold','2 snails','The little flock comes across in single file on a bright bridge of spit.',r=>gain(r,'herd',2)],
  cat:['Stoat den','1 stoat','A rust-coloured streak leaves the rotten birdhouse for the inside of your shirt.',r=>gain(r,'cats',1)],
  fruit:['Pie tree','3 fullness, 1 clover','You bite through the soft crust. Purple scalding stuff runs down your chin.',r=>{gain(r,'belly',3);gain(r,'grass',1)}],
  rain:['Shell rain','2 shells, lose 1 root','The first shell bounces away. You hold your hat out for the next two.',r=>{r.shell+=2;gain(r,'root',-1)}],
  kite:['Pale kites','Stoat wins 1 amber. Else lose 2 snails or take 6 damage','Kites in the updraft. The old birds bark to teach the young ones how to dive.',(r,h)=>{
    if(r.cats)r.gold++
    else if(r.herd>=2)r.herd-=2
    else h(6)
  }],
  hive:['Honey bees','2 amber, 2 fullness, 5 damage. Less with wild 3','Thousands of wings, each as small and as hard as a thumbnail, beat against your lips.',(r,h,x)=>{r.gold+=2;gain(r,'belly',2);h(x.wild?2:5)}],
  ore:['Sun tear','3 amber, lose 2 roots','Liquid gold freezes into hard cakes. You have to cut them out of the mat.',r=>{r.gold+=3;gain(r,'root',-2)}],
  rot:['Grey rot','Lose 3 clover or 2 roots','The stems go limp. A forest of tiny grey mushrooms grows and dies in the space of a breath.',r=>r.grass>=3?r.grass-=3:gain(r,'root',-2)],
  thorns:['Thorn net','Lose 1 root, 3 damage, 3 clover','A trail of ribbons below you. Old parachutes. The thorns are just coming into leaf.',(r,h)=>{gain(r,'root',-1);gain(r,'grass',3);h(3)}],
  ash:['Cinders','Burn 2 clover, take 5 damage. Less with fire protection','Even here a smith is at work. You can hear her children turning the wheel.',(r,h,x)=>{gain(r,'grass',-2);h(x.fire?2:5)}],
  crag:['Chimney','Lose 2 roots or spend 1 shell','Nothing to see in the yellow fog. The sound of a cliff whistling past your left ear.',r=>r.shell?r.shell--:gain(r,'root',-2)],
  wolf:['Fisher','Takes a stoat or 2 roots. Fight back with blade 3','The long neck comes down like a broken crane. At the end of it, a mouth full of clanking spoons.',(r,h,x)=>{
    if(x.blade)r.shell++
    else if(r.cats)r.cats--
    else gain(r,'root',-2)
  }],
  spring:['Warm rain','3 roots, 2 clover, 1 snail','You can see the shape of the water coming, quite distinct, a little running stream with no banks.',r=>{gain(r,'root',3);gain(r,'grass',2);gain(r,'herd',1)}],
  pearl:['Snail palace','1 snail, 2 shells, 1 amber','A flash of towers and terraces. Through a window you see a snail as large as a house, wearing a diadem of amber.',r=>{gain(r,'herd',1);r.shell+=2;r.gold++}],
  cow:['The byre','2 clover. Catch Lark here','An old cow stands at a gate waiting to be let through. She has been there so long that mice have made a nest in her tail.',r=>gain(r,'grass',2)],
  dame:['Gilt tassels','2 fullness. Land on the moving town','You plunge through a mile of wet black hair hung with something like prayer flags. Each little flag turns out to be a bedsheet.',r=>gain(r,'belly',2)]
}
const ordinary=[
  ['farm','cat','dew','hay','rain','kite','thorns','rot'],
  ['fruit','hive','pearl','ore','ash','crag','spring','wolf'],
  ['hay','fruit','dew','farm','thorns','kite','rot','ash']
]
const rough=['wolf','ash','crag','rain','thorns','rot','kite']
function roll(seed,n,lane){
  let a=(seed+n*104729+lane*9176)>>>0
  a=Math.imul(a^(a>>>16),0x7feb352d)
  a=Math.imul(a^(a>>>15),0x846ca68b)
  return (a^(a>>>16))>>>0
}
// Guarantee a passable early course and a different decision at each fork.
export function terrain(r,n){
  if(n===12)return ['dame','dame','dame']
  const out=[]
  for(let l=0;l<3;l++){
    const a=roll(r.seed,n,l), danger=Math.min(8,Math.floor((n-1)/5))
    const deck=a%10<danger?rough:ordinary[l]
    let i=(a>>>8)%deck.length
    while(out.includes(deck[i]))i=(i+1)%deck.length
    out.push(deck[i])
  }
  if(n===1)return ['farm','hive','hay']
  if(n===2)return ['cat','dew','fruit']
  if(n===3)out[1]='spring'
  if(n===6)out[1]=r.found?'pearl':'cow'
  if(n===8)out[1]='hay'
  if(n>12&&n%4===0)out[roll(r.seed,n,3)%3]='spring'
  if([3,6,8].includes(n)){
    // A fixed stop sometimes replaced an ordinary tile with its neighbour.
    for(const i of [0,2])if(out[i]===out[1])out[i]=ordinary[i].find(k=>!out.includes(k))
  }
  return out
}
export const tileName=k=>tiles[k][0]
export const skill=c=>({wild:c.rank('wild')>=3,fire:c.trait('fire')>0,blade:c.rank('blade')>=3,
  guard:Math.min(5,Math.max(0,Math.floor(c.trait('guard'))))})
export function stock(r) {
  return 'Fullness '+r.belly+'/8 · roots '+r.root+'/6 · clover '+r.grass+' · snails '+r.herd+' · stoats '+r.cats+' · shells '+r.shell+' · amber '+r.gold
}
export function change(a,b) {
  const out=[]
  for(const k of Object.keys(names)){
    const diff=b[k]-a[k]
    if(diff)out.push((diff>0?'+':'')+diff+' '+names[k])
  }
  return out.join(', ')
}
export function cross(old,lane,x,bonus=null){
  const r={...old},notes=[],hits=[]
  function hit(n){hits.push(n)}
  r.ring++
  r.lane=lane
  r.task=''
  r.sprint=0
  const k=terrain(old,r.ring)[lane], [label,hint,line,effect]=tiles[k]
  if(bonus)bonus(r,hit,notes)
  effect(r,hit,x)
  if(r.reef&&r.ring>24&&r.ring%4===0){
    if(r.reef&1)gain(r,'grass',2)
    if(r.reef&2)r.shell++
    if(r.reef&4)gain(r,'belly',2)
    if(r.reef&8)gain(r,'root',1)
    notes.push('The wild school comes visiting.')
  }
  if(r.ring%3===0)beats(r,hit,notes)
  // Hunger at zero on entry to the night is a separate hit.
  const meal=r.guest==='pip'?2:1
  if(r.belly<meal&&r.escort===2&&r.gold){r.gold--;gain(r,'belly',4);notes.push('Your coal ray cracks an amber cake. Four fullness.')}
  if(r.belly<meal){
    r.belly=0
    r.bites++
    hit(8)
    notes.push('An empty belly. You wake with the collar of your coat in your mouth.')
  }else r.belly-=meal
  if(!r.root&&r.coal){r.root=2;r.coal=false;notes.push('The anchoring fire takes hold. Two roots left.')}
  if(r.root===0)notes.push('The last roots give. You go down through a ragged black hole in the turf.')
  const damage=hits.reduce((n,v)=>n+Math.max(0,v-x.guard),0)
  const delta=[change(old,r),old.cow&&!r.cow?'Lark leaves':r.cow&&!old.hungry&&r.hungry?'Lark hungry':'',
    old.coal&&!r.coal?'last coal spent':''].filter(Boolean).join(', ')
  const why=['kite','wolf','rot','ash','hive','crag'].includes(k)?hint+'. ':''
  return {r,k,hits,line:[line,...notes].join(' '),damage,label,hint:why,delta}
}
