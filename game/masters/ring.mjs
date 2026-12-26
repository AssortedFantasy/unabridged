// Lorn lamp bowls. Use 1..12 throughout. The six men A B C a b c are
// numbered 0..5. A window is blank (0), amber (1) or blue (2).
export const bulbs = {
  clay:['Alley','Plain fired clay. Passes its roll to the next ball it hits.'],
  wick:['Wick','Lights the starting window too when flicked.'],
  lead:['Sinker','When hit, stays put and kills the roll. Moves normally on its own turn.'],
  bird:['Swallow','Jumps occupied streets, one step to the next vacancy.'],
  gilt:['Gold leaf','On a one or two, also lights the window across from its final stop.'],
  top:['Twister','When hit, reverses the roll once per shot.'],
  pearl:['Dew','At rest, lights both neighbouring windows if both are dark.'],
  dye:['Blue John','When flicked, the entire roll paints in your colour, even after a collision.'],
  coach:['Post chaise','Doubles the length of each step. Can hit other balls at even distances.'],
  fly:['Spark','Goes one step farther when flicked at full power.'],
  cat:['Cat’s eye','When flicked on one, lands across the ring in a single step.'],
  smoke:['Chimney','When flicked, blacks out enemy lights in the two streets beside the start.'],
  dawn:['Morning','Ends any roll by lighting every dark window it neighbours, even if struck.']
}
export const name = type=>bulbs[type][0]
export const rack = types=>types.map(name).join(' · ')
export const mark = i=>'ABCabc'[i]
export const ring = i=>1+((i-1)%12+12)%12
export const sides = ['dark','amber','blue']
export const places = ['','Pie Lane','Violet','Barracks','Milk Street','Lantern','Fish Hall','Blue Steps','Court','Washtub','Lime','Bird Market','Ferry']
export const boards = [
  {title:'The Saucer',men:[1,5,9,7,11,3],fair:[3,9,6,12,2,8],rule:'No street tricks.'},
  {title:'Two Rivers',men:[1,4,7,2,8,11],fair:[1,2,5,11,8,7],holes:[3,9],rule:'Enter 3 or 9 to light both and cross, once per roll. A ball at the exit takes the remaining steps.'},
  {title:'Cobbler’s Walk',men:[12,5,9,3,6,11],fair:[4,10,5,7,2,11],tar:[4,10],rule:'Sticking paste at 4 and 10 ends a roll.'},
  {title:'The Washing',men:[1,3,5,12,10,8],fair:[1,12,4,9,7,6],wash:true,rule:'Rain clears all lights after fairs one and two. Banked points stay.'},
  {title:'Toll Road',men:[6,9,3,12,1,11],fair:[6,12,5,10,4,11],holes:[6,12],tar:[3,9],rule:'3 and 9 stop a roll. 6 and 12 connect once per roll, lighting both.'},
  {title:'A Day in Bed',men:[4,1,7,10,5,11],fair:[3,7,4,6,9,11],tar:[1,7],wash:true,rule:'1 and 7 stop a roll. Rain clears all lights after the first two fairs.'},
  {title:'The Cloister',men:[6,8,4,9,2,12],fair:[3,4,8,9,1,2],holes:[2,8],wash:true,rule:'2 and 8 connect once per roll, lighting both. Rain clears lights after fairs one and two.'}
]
export const rollValues = [-1,1,-2,2,-3,3,-4,4]
export const cost = r=>Math.max(0,Math.abs(r)-2)
export const stroke = r=>(r>0?'+':'−')+Math.abs(r)
export const blank = ()=>Array(13).fill(0)
export const count = (w,side)=>w.filter(v=>v===side).length
export const owner = i=>i<3?1:2
export const newTable = (board,types)=>({men:[...board.men],types:[...types],w:blank(),board})

// Pure simulation shared by competitive games, the study folio and the cistern.
// A collision transfers the unspent step. Even a loop of chained impacts
// (a Twister against the hand that moved it) ends at the first repeated pair.
export function shoot(t,who,r){
  const {types,board}=t, men=t.men.slice(), w=t.w.slice()
  const n=Math.abs(r), start=men[who], ink=types[who]==='dye'
  let i=who, left=n+Number(types[who]==='fly'&&n===4), dir=Math.sign(r)
  let crossed=false, turned=false, blocked=false
  const trail=[], hits=[], touched=[], pairs=new Set()
  const paint=p=>{w[p]=owner(ink?who:i);touched.push(p)}
  const bump=j=>{
    const key=i*6+j
    hits.push(j)
    trail.push('→'+mark(j))
    if(pairs.has(key)||types[j]==='lead'){blocked=true;left=0;trail.push('stop');return}
    pairs.add(key)
    i=j
    if(types[i]==='top'&&!turned){turned=true;dir*=-1}
  }
  if(types[i]==='wick')paint(start)
  if(types[i]==='smoke')for(const p of [ring(start-1),ring(start+1)])if(w[p]===3-owner(i))w[p]=0
  trail.push(mark(i))
  while(left>0){
    const type=types[i]
    const stride=type==='coach'?2:type==='cat'&&i===who&&n===1?6:1
    let p=ring(men[i]+stride*dir)
    if(type==='bird')while(men.includes(p))p=ring(p+dir)
    const j=men.indexOf(p)
    if(j>=0){bump(j);continue}
    left--;pairs.clear();men[i]=p;paint(p);trail.push(String(p))
    if(board.holes?.includes(p)&&!crossed){
      crossed=true
      const q=board.holes.find(x=>x!==p), k=men.indexOf(q)
      paint(q);trail.push('↔'+q)
      if(k>=0){if(left)bump(k)}else men[i]=q
    }
    if(board.tar?.includes(men[i]))left=0
  }
  if(!blocked){
    const type=types[i], p=men[i], a=ring(p-1), b=ring(p+1)
    if(type==='gilt'&&n<=2)paint(ring(p+6))
    if(type==='pearl'&&!w[a]&&!w[b]||type==='dawn'){
      if(!w[a])paint(a)
      if(!w[b])paint(b)
    }
  }
  return {t:{board,types,men,w},trail:trail.join(' '),hits,touched,crossed,blocked}
}

export const windows = w=>[1,2].map(s=>count(w,s)).join('–')
export const atLights = (w,side)=>w.flatMap((v,i)=>v===side&&i?[i]:[]).join(', ')||'none'
export const layout = t=>t.men.map((p,i)=>mark(i)+' at '+p).join(' · ')
export const lights = t=>'Amber at '+atLights(t.w,1)+' / Blue at '+atLights(t.w,2)+'.'
export const legend = 'Twelve windows in a ring. + climbs the numbers, − goes back. 12 meets 1. Each step lights the window for the moving ball. Hit a ball and it takes the remaining steps, including the step that hit it.'
