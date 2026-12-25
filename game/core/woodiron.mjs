import {active,begin,cancel,feeds,finish,hasTool,known,rank,trained,weatherFor,working,pack} from './bench.mjs'

// A run of numbered feet. The straight portion must remain uninterrupted.
// A bend inside a blank is an asset to a shipwright, a defect on a board.
const logs=[
  '....x..b....','..b...x.....','...x.....b..',
  'x....b.....x','.....x..b...','....x....b..',
]
const clean=(c,q)=>hasTool(c,'wood')||q.scored||c.trait('focus')>=3
const size=x=>[...x].map(k=>k==='x'?'knot':k==='b'?'bend':'—').join(' ')
function left(q,n) { return q.line.slice(0,n) }
function yieldOf(q,n) {
  const x=left(q,n)
  if (n===1) return 'coreCurl'
  if (n===2) return x.includes('x')?'coreCurl':'corePeg'
  if (x.includes('x')) return 'corePeg'
  const i=x.indexOf('b')
  if (i<0) return 'coreBoard'
  if (i>0&&i<x.length-1) return 'coreCrook'
  return 'corePeg'
}
function goodsFrom(q) {
  const pay={...q.pay}
  if (q.line.length>=2) pay.corePeg=(pay.corePeg||0)+1
  if (q.line.length%2) pay.coreCurl=(pay.coreCurl||0)+1
  return pay
}
export function pitScene(c) {
  const q=active(c,'wood')
  if (!q) return 'Cut four feet clear for a board, or centre a bend in a four-foot piece for knee timber. Knots spoil long cuts. A wet day means more waste unless you cover the log. Bring timber or take on a fallen bole here.'
  return (q.line.length?'Start here → '+size(q.line)+' · '+q.line.length+' ft':'The bed is empty.')+'\n'+
    (q.line.length?'A cut longer than one foot costs '+(clean(c,q)?0:1)+' ft of saw waste. ':'')+
    'Set aside · '+(pack(c,q.pay)||'nothing yet')+'. Two boards or knees make first quality.'
}
function setLog(c,k) {
  const w=weatherFor(c,'wood'),exposed=w.wet&&c.trait('rain')<1&&!trained(c,'wood')
  let line=c.pick(logs)
  if (k&&c.item(k).tags.includes('hardwood')) line='..b...x......'
  if (exposed) line=line.slice(1)
  if (known(c,'wood')==='left'||c.done('core:home')) line+='..'
  begin(c,'wood',{line,pay:{},scored:false,marks:0},(exposed?
    'The wet end is soft. You lose a foot bringing it back to sound wood.':
    'The log comes up over the skids with a shout from the man in the pit.')+' The marks in blue are at one-foot intervals.')
}
export function pitActions(c,add) {
  const q=active(c,'wood'),group='Saw bed'
  if (!q) {
    add('pit:free','Take the next fallen bole',{group,hours:3,hint:'Work the estate’s share off first, then cut the rest for yourself.'},()=>setLog(c,null))
    for (const k of feeds(c,add,'wood',['timber','hardwood','softwood'],3,['coreBoard','coreCrook','corePeg'])) {
      add('pit:start'+k,'Bring in '+c.item(k).name.toLowerCase(),{group,cost:{[k]:2},hint:'Hardwood guarantees a bend suitable for a boat frame.'},()=>setLog(c,k))
    }
    return
  }
  const len=q.line.length
  for (const n of [4,2,1]) {
    if (n>len) continue
    const item=yieldOf(q,n)
    const cut=n+Number(n>1&&n<len&&!clean(c,q))
    add('pit:cut'+n,n===1?'Pare one foot':'Saw off '+n+' ft',{group,hours:0,
      hint:c.item(item).name+' · uses '+cut+' ft. '+(cut<len?'Left · '+size(q.line.slice(cut)):'End of timber.')},()=>{
      q.line=q.line.slice(cut)
      q.pay[item]=(q.pay[item]||0)+1
      q.scored=false
      c.log(({coreCrook:'The grain runs clean around the corner. A joint here would have taken two nails and a day’s work.',
        coreBoard:'You sight along the board. Straight from one blue line to the other.',
        coreCurl:'A curl as broad as a ribbon falls away from the edge.',
        corePeg:'You split the short sound pieces for pegs.'})[item])
    })
  }
  if (len>1) {
    add('pit:roll','Work from the far end',{group,hours:0,hint:size([...q.line].reverse().join(''))},()=>{
      q.line=[...q.line].reverse().join('')
      c.log('You take your end of the saw round to the other skid.')
    })
    if (!clean(c,q)) add('pit:score','Score the next cut',{group,hours:trained(c,'wood')&&!q.marks?0:1,hint:'Prevent one foot of saw waste on the next cut. Two shifts or Blade 3 give a free first score.'},()=>{
      q.scored=true
      q.marks++
      c.log('A thin line and a dozen patient strokes before the first full pull.')
    })
  }
  const pay=goodsFrom(q)
  if (Object.keys(q.pay).length) add('pit:pack','Tie up the load',{group,hours:1,hint:pack(c,pay)+'. Remaining offcuts yield up to one bundle each of pegs and shavings.'},()=>{
    const prime=(pay.coreBoard||0)+(pay.coreCrook||0)>=2
    if (prime&&rank(c,'wood')>=5) pay.coreBoard=(pay.coreBoard||0)+1
    finish(c,'wood',pay,'The carrier puts a hand under the lashings. Tight enough to lift the whole load together.',prime)
  })
}

// The drawings have four stations. Drawing or upsetting at a seam
// transfers a unit of metal across it. The forge can start at either end.
const shapes=[
  ['coreNail','Clench nails',[3,1,1,3],2,'Leave a heavy head at each end. Cut the nails from the middle.'],
  ['coreHead','Socketed head',[1,1,2,4],1,'The smith uses the thin end to roll the socket. The heavy end takes the edge.'],
  ['coreSteel','Edge steel',[1,3,3,1],1,'Draw both backs out to fine tails and leave the centre thick for folding.'],
]
const read=bar=>bar.join('  ·  ')
const fits=q=>read(q.bar)===read(shapes[q.form][2])
const forgeHeat=c=>3+Number(trained(c,'ore'))+Number(hasTool(c,'ore')||c.trait('fire')>=2)+Number(weatherFor(c,'ore').heat)
const flip=(c,q)=>hasTool(c,'ore')||rank(c,'ore')>=4||!q.turned
function hammer(bar,i,d) {
  const b=bar.slice()
  b[i]-=d
  b[i+1]+=d
  return b
}
function distance(bar,t) {
  // The absolute surplus to the left of each seam tells how often
  // that seam has to be crossed, independent of the order of blows.
  let delta=0,n=0
  for (let j=0;j<3;j++) {
    delta+=bar[j]-t[j]
    n+=Math.abs(delta)
  }
  return n
}
export function forgeScene(c) {
  const q=active(c,'ore')
  if (!q) return 'Forge a billet with eight measures of metal. Each blow shifts one measure across a seam. The drawings cost nothing to change before you strike. Two sorting shifts or Blade 3 give another hot blow.'
  if (q.form<0) return 'Billet · '+read(q.bar)+'. Choose a drawing. Either end can go into the jaws.'
  const [k,,t]=shapes[q.form]
  return c.item(k).name+' · heat '+q.heat+' · '+q.reheats+' reheats.\nAt hand · '+read(q.bar)+'\nDrawing · '+read(t)+'\n'+
    (fits(q)?'The measures agree.':'At least '+distance(q.bar,t)+' blows without turning. First quality within one reheat and six blows.')
}
function billet(c,k) {
  const metal=k!=='ore'
  const bar=metal?[2,2,2,2]:c.pick([[1,2,2,3],[3,1,2,2],[2,3,2,1],[2,1,3,2]])
  begin(c,'ore',{bar,form:-1,heat:forgeHeat(c),hits:0,reheats:0,turned:false,last:null,barStock:metal},
    'The forge boy weighs the piece twice, first hot and then very hot. He has a bet on with his brother. You chalk three dividing lines across the face.')
}
export function forgeActions(c,add) {
  const q=active(c,'ore'),group='Edge house'
  if (!q) {
    for (const k of feeds(c,add,'ore',['metal'],4,['coreNail','coreSteel','coreHead'])) {
      const ore=k==='ore'
      add('edge:start'+k,'Heat '+c.item(k).name.toLowerCase(),{group,cost:ore?{ore:2}:{[k]:1},
        hint:ore?'A rough billet, unevenly divided.':'Four equal divisions. An extra bundle of nails on a first quality job.'},()=>billet(c,k))
    }
    return
  }
  if (q.form<0) {
    shapes.forEach(([,name,t,,line],i)=>add('edge:plan'+i,name,{group,hours:0,hint:read(t)+' · '+line},()=>{
      q.form=i
      c.log('You put a stone on the corner of the drawing to stop the draught taking it up the chimney.')
    }))
    return
  }
  const [k,,t,n]=shapes[q.form]
  if (fits(q)) {
    const prime=q.hits<=6&&q.reheats<=1
    const pay={[k]:n+Number(prime)}
    if (prime&&q.barStock) pay.coreNail=(pay.coreNail||0)+1
    if (known(c,'ore')==='left'&&q.reheats===0) pay.iron=1
    add('edge:set','Set the work on the rack',{group,hint:pack(c,pay)+(prime?' · first quality.':'.')},()=>{
      finish(c,'ore',pay,'On the rack each piece has its own note. The boy knows the sound of a crack from the other side of the yard.',prime)
    })
    return
  }
  if (q.heat) {
    for (let i=0;i<3;i++) for (const d of [1,-1]) {
      const b=hammer(q.bar,i,d)
      if (b.some(n=>n<1||n>5)) continue
      const closer=distance(b,t)<distance(q.bar,t)
      add('edge:'+i+(d>0?'r':'l'),'Seam '+(i+1)+' · draw '+(d>0?'right':'left'),{
        group:'Hammer blows',hours:0,hint:read(b)+(closer&&(rank(c,'ore')>=2||c.trait('focus'))?' · nearer the drawing':'')},()=>{
        q.last=[...q.bar]
        q.heat--
        q.hits++
        q.bar=b
        c.log('The bar gives a little under the hammer. '+read(b)+'.')
      })
    }
  }
  if (flip(c,q)) add('edge:flip','Turn end for end',{group,hours:0,hint:read([...q.bar].reverse())+'. Free once per job, unlimited with Blade 4 or wolf-jaw tongs.'},()=>{
    q.turned=true
    q.bar.reverse()
    q.last=null
    c.log('With a couple of quick taps you settle the new end back into the notch.')
  })
  if (q.heat<forgeHeat(c)) {
    add('edge:warm','Use the common fire',{group,hint:'Refill heat. A second reheat costs first quality.'},()=>{
      q.heat=forgeHeat(c)
      q.reheats++
      q.last=null
      c.log('You wait your turn on the short bench nearest the mouth of the fire.')
    })
    const fuel=c.tagged('fuel').find(k=>!c.wears(k)&&k!=='oil')
    if (fuel) add('edge:fuel','Bank with '+c.item(fuel).name.toLowerCase(),{group,hours:0,cost:{[fuel]:1},hint:'Refill heat without counting a reheat.'},()=>{
      q.heat=forgeHeat(c)
      q.last=null
      c.log('The fire answers at once. Your neighbour shifts his piece out of the brightest part.')
    })
  }
  cancel(c,add,'ore')
}
