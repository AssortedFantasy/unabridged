// A chart is five files of five parishes. Each leap has two bends. Preview, play
// and the private chart tests all use step(). No inventory effects in previews.
export const names = ['Crumb','Thimble']
const files = 'ABCDE'
const x = p => files.indexOf(p[0])
const y = p => Number(p[1])
const at = (i,j) => (i>=0 && i<5 && j>=1 && j<=5) ? files[i]+j : ''
export const squares = [...files].flatMap(a=>[1,2,3,4,5].map(n=>a+n))
const dist = (a,b) => [Math.abs(x(a)-x(b)),Math.abs(y(a)-y(b))]
const aligned = (a,b,slant) => {
  if (!b || a===b) return false
  const [i,j] = dist(a,b)
  return i*j===0 || !!slant && i===j
}
export function between(a,b,slant=false) {
  if (!aligned(a,b,slant)) return []
  const dx=Math.sign(x(b)-x(a)), dy=Math.sign(y(b)-y(a))
  return Array.from({length:Math.max(...dist(a,b))-1},(_,k)=>at(x(a)+dx*(k+1),y(a)+dy*(k+1)))
}
export function leaps(b,k,inside=b.inside) {
  const start=b.p[k]
  return squares.flatMap(end=>{
    if(b.p.includes(end))return []
    const [i,j]=dist(start,end)
    if(b.straight) return i+j===2 && i*j===0 ? [{k,end,bend:at((x(start)+x(end))/2,(y(start)+y(end))/2)}] : []
    if(i*j!==2)return []
    const bend=(i===2)!==inside ? end[0]+start[1] : start[0]+end[1]
    return [{k,end,bend}]
  })
}
const enemy = {
  tower:['tower','row or file',(i,j)=>i*j===0],
  owl:['owl','diagonal',(i,j)=>i===j],
  hawk:['hawk','knight’s leap',(i,j)=>i*j===2],
  dog:['hound','adjacent',(i,j)=>Math.max(i,j)===1],
  sun:['sun','row, file or diagonal',(i,j)=>i*j===0||i===j],
  nail:['pin','no shot',()=>false]
}
export const foe = (type,spots,hp=2,fire=0,lord='') => ({
  type,path:spots.split(' '),hp,fire,lord
})
const title=e=>e.lord||enemy[e.type][0]
const pos=(b,e)=>e.path[b.n%e.path.length]
const fires=(b,e)=>e.type!=='nail' && (!e.fire || e.fire===(b.n%2)+1)
const textList=a=>a.join(' · ')
const foeNote=(b,e)=>{
  const next=e.path[(b.n+1)%e.path.length]
  return title(e)+' '+pos(b,e)+(next===pos(b,e)?'':' → '+next)+' ('+e.hp+', '+(fires(b,e)?enemy[e.type][1]:'silent')+')'
}
const strung=b=>b.p.length===2?between(...b.p,b.slant):[]
const mirror=p=>at(4-x(p),6-y(p))
const occupied=(b,p)=>b.p.includes(p)||b.cub?.at===p
export const objectives=b=>[
  b.touch.length && 'Bend or land at '+b.touch.join(', '),
  b.land.length && 'Land at '+b.land.join(', '),
  b.cut.length && 'Stretch gold across '+b.cut.join(', '),
  b.gates.length && 'Hold '+b.gates.map(g=>g+(occupied(b,g)?' ✓':'')).join(' and ')+' together',
  b.rescue && (b.carrier<0?'Land at '+b.rescue[0]+' then carry to '+b.rescue[1]:names[b.carrier]+' to '+b.rescue[1]),
  ...b.enemy.filter(e=>e.lord).map(e=>'Beat '+e.lord),
  b.clear && b.enemy.length && 'Clear all foes'
].filter(Boolean)
const victory=b=>!b.touch.length&&!b.land.length&&!b.cut.length&&b.gates.every(g=>occupied(b,g))
  &&!b.rescue&&!b.enemy.some(e=>b.clear||e.lord)
export function launch(d,kit={}) {
  const hp=(d.hp||6)+(kit.pad||0)
  return {
    n:0,p:[...(d.start||['A1','E1'])],hp,max:hp,limit:d.limit+(kit.time||0),
    enemy:d.enemy||[],touch:d.touch||[],land:d.land||[],cut:d.cut||[],gates:d.gates||[],
    rescue:d.rescue||null,carrier:-1,clear:!!d.clear,
    fire:d.fire||[],fruit:d.fruit||[],star:d.star||'',bonus:false,prisoner:false,
    slant:!!kit.slant,inside:false,straight:false,dash:kit.dash||0,shield:kit.shield||0,
    mirror:!!d.mirror||kit.cub?.trick==='glass',mercy:!!kit.mercy,hook:!!kit.hook,flawless:true,strokes:0,down:0,
    cub:kit.cub&&d.start?.length!==1?{name:kit.cub.name,trick:kit.cub.trick,at:'C1',follow:false}:null
  }
}
export function step(b,{k,end,bend}) {
  const r={...b,p:[...b.p]},notes=[]
  r.p[k]=end
  if(r.straight){ r.dash--;r.straight=false }
  const line=strung(r)
  if(b.cub){
    const move=b.cub.follow||end===b.cub.at
    r.cub={...b.cub,at:move?b.p[k]:b.cub.at}
    if(move)notes.push(b.cub.name+' to '+r.cub.at)
    if(b.cub.trick==='spin')for(const p of between(r.cub.at,end,b.slant)){
      if(!line.includes(p))line.push(p)
    }
  }
  for(const gate of b.gates)if(occupied(b,gate)!==occupied(r,gate))
    notes.push((occupied(r,gate)?'hold ':'leave ')+gate)
  const shadow=b.mirror?mirror(end):''
  const touch=p=>p===bend||p===end||p===shadow
  if(shadow)notes.push('echo '+shadow)
  function collect(list,test,what) {
    return list.filter(p=>{
      if(!test(p))return true
      notes.push(what+' '+p)
      return false
    })
  }
  r.touch=collect(b.touch,touch,'take')
  r.land=collect(b.land,p=>p===end,'reach')
  r.cut=collect(b.cut,p=>line.includes(p)||b.mirror&&line.includes(mirror(p)),'free')
  if(b.star && touch(b.star)){r.bonus=true;r.star='';notes.push('get star')}
  if(b.fruit.includes(end)){
    r.fruit=b.fruit.filter(p=>p!==end)
    r.hp=Math.min(r.max,r.hp+3)
    notes.push('eat fruit')
  }
  if(b.rescue){
    if(b.carrier<0&&end===b.rescue[0]){r.carrier=k;notes.push('lift')}
    else if(b.carrier===k&&end===b.rescue[1]){r.rescue=null;r.carrier=-1;notes.push('deliver')}
    else if(b.carrier!==-1&&k!==b.carrier&&bend===b.p[b.carrier]){
      r.carrier=k
      notes.push('take passenger')
      if(end===b.rescue[1]){r.rescue=null;r.carrier=-1;notes.push('deliver')}
    }
  }
  let hit=0
  r.enemy=b.enemy.flatMap(e=>{
    const p=pos(b,e), rope=line.includes(p)||b.mirror&&line.includes(mirror(p))
    const strike=(p===end?(k===0?3:2):p===bend?(k===1||b.hook?2:1):0)+Number(p===shadow)*2
    const hp=e.hp-strike-Number(rope)
    if(rope)r.strokes++
    if(hp<=0){
      if(e.lord&&rope&&e.hp>strike){r.prisoner=true;notes.push('bind '+title(e))}
      else notes.push('fell '+title(e))
      r.down++
      return []
    }
    if(hp!==e.hp)notes.push(title(e)+' to '+hp)
    if(fires(b,e)){
      const aims=q=>p===q||enemy[e.type][2](...dist(p,q))
      const shots=r.p.filter(aims).length
      if(shots&&r.cub?.trick==='guard'&&aims(r.cub.at))notes.push('draw '+title(e))
      else hit+=shots
    }
    return [{...e,hp}]
  })
  if(b.fire.includes(end)){hit+=2;notes.push('in fire')}
  if(hit && b.shield && r.p.length===2 && aligned(...r.p,r.slant)){hit--;r.shield--;notes.push('ward')}
  if(hit){
    r.hp-=hit
    r.flawless=false
    notes.push('−'+hit+' nerve')
    if(r.hp<=0&&b.mercy){r.hp=1;r.mercy=false;notes.push('reprieve')}
  }
  r.n++
  const won=r.hp>0&&victory(r)
  const lost=!won&&(r.hp<=0||r.n>=r.limit)
  return {b:r,won,lost,note:textList([...notes,won?'victory':lost?'retreat':r.hp+' nerve'])}
}
function chart(b) {
  // Use equal-width characters even in a proportional reading face.
  const glyph=p=>p===b.p[0]?'Ｃ':p===b.p[1]?'Ｔ':p===b.cub?.at?'Ｙ':b.enemy.some(e=>p===pos(b,e))?'Ｘ':
    b.gates.includes(p)||b.touch.includes(p)||b.land.includes(p)||b.cut.includes(p)||b.rescue?.includes(p)?'Ｏ':
    b.fire.includes(p)?'＃':b.fruit.includes(p)?'＋':p===b.star?'＊':'・'
  return '　ＡＢＣＤＥ\n'+[1,2,3,4,5].map(j=>'１２３４５'[j-1]+[...files].map(f=>glyph(f+j)).join('')).join('\n')
}
export function describe(b,d) {
  return [
    d.name+' · Leap '+(b.n+1)+'/'+b.limit+' · '+b.hp+'/'+b.max+' nerve',
    textList(b.p.map((p,i)=>names[i]+' '+p).concat(b.slant?'Diagonal gold':[], b.shield?b.shield+' wards':[],b.mercy?'Reprieve':[])),
    b.cub&&'Y · '+b.cub.name+' '+b.cub.at+' · '+(b.cub.follow?'follows into the square you leave':'stays unless displaced')+' · '+({stay:'holds gates',spin:'gold to moving rider',guard:'draws fire',glass:'glass echoes'})[b.cub.trick],
    textList(objectives(b))+'.',
    chart(b),
    textList(b.enemy.map(e=>foeNote(b,e))),
    textList([b.fire.length&&'Fire −2 on landing '+b.fire.join(' '),b.fruit.length&&'Fruit +3 on landing '+b.fruit.join(' '),b.star&&'Star at '+b.star+' by bend or landing',b.bonus&&'Star taken'].filter(Boolean)),
    b.mirror&&'Glass reflects through C3. Opposite your landing, touch and strike for 2. Gold cuts on both sides.',
    d.tip||''
  ].filter(Boolean).join('\n')
}
export function fly(c,add,d,finish,home) {
  const f=c.f,b=f.flight
  for(let k=0;k<b.p.length;k++) {
    for(const a of leaps(b,k)){
      const {b:r,won,lost,note}=step(b,a)
      add((k?'t':'c')+a.end,names[k]+' to '+a.end+' via '+a.bend,{group:names[k]+' from '+b.p[k],hint:note},()=>{
        f.flight=r
        c.log(names[k]+' turns at '+a.bend+' and lands at '+a.end+'. '+note+'.')
        if(won)finish(c,r)
        if(lost){
          c.log(r.hp<=0?'A rush of cat breath. Both birds run for home. The silk is safe.':'The parish slides out of reach. The only light above is a lantern kept burning for you.')
          home(c)
        }
      })
    }
  }
  if(b.cub)add('follow',b.cub.follow?'Tell '+b.cub.name+' to stay':'Call '+b.cub.name+' to follow',{group:'Maneuvers',hours:0,hint:'Following takes the square you leave each leap. Landing on the cub always swaps places. The cub can hold a gate.'},()=>{
    b.cub.follow=!b.cub.follow;c.log(b.cub.follow?'An eager ripple runs up the little beast’s tail.':'One claw folds neatly under a white breast.')
  })
  if(!b.straight)add('bend',b.inside?'Take the long side first':'Take the short side first',{group:'Maneuvers',hours:0,hint:'Change bends for both birds. Same landings, different cuts.'},()=>{
    b.inside=!b.inside;c.log(b.inside?'The gryphons turn sharp.':'The gryphons stretch out before turning.')
  })
  if(b.enemy.length)add('scout','Read the enemy routes',{group:'Maneuvers',hours:0},()=>{
    c.log(b.enemy.map(e=>title(e)+' · '+e.hp+' left · '+enemy[e.type][1]+(e.fire===1?', odd leaps':e.fire===2?', even leaps':', every leap')+' · '+e.path.map((_,i)=>e.path[(i+b.n)%e.path.length]).join(' → ')).join('\n'))
  })
  if(b.dash)add('dart',b.straight?'Return to crooked flight':'Fly two straight · '+b.dash+' left',{group:'Maneuvers',hours:0,hint:'The halfway point counts as your bend. Changing your mind is free.'},()=>{
    b.straight=!b.straight;c.log(b.straight?'The line goes stiff. A straight run.':'You loosen the line again.')
  })
  add('drill','Read the flight rules',{group:'Maneuvers',hours:0},()=>{
    c.log('Move one gryphon each leap. Fly two squares in one direction and one across, or reverse the order. At the bend Crumb hits for '+(b.hook?2:1)+', Thimble for 2. On landing Crumb hits for 3, Thimble for 2. Cross the carrier at the bend to take their passenger.\n\nGold stretches between the birds in a row or file'+(b.slant?' or along a diagonal':'')+'. Everything strictly between takes 1 more. Bind a lord alive by dealing the last point with gold.\n\nX foes shoot both birds in the stated pattern after your attack, costing 1 shared nerve per hit. Survivors always hit a bird on their square unless silent. Arrows show where enemies move after shooting. O marks goals, # fire, + fruit, * a star. Only leaps advance the fight.')
  })
  add('quit','Withdraw to the roost',{group:'Maneuvers',hours:0,hint:'Abandon this attempt. You can start it again for free.'},()=>{
    c.log('You loose the straps a notch and let the pair take you home.');home(c)
  })
}
