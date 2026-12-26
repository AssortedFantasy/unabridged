// Bell tag. The caller's move, then a deterministic rival move. Positions
// are indexed by side 0/1, head first. Carrying the bell exposes your tail.
// No world effects or RNG here, including the rival's bounded lookahead.
import {neighbor,stepIds,steps,loc} from './burrow.mjs'
const court=({rows,...r})=>{
  const width=rows[0].length,tiles=rows.join(''),size=tiles.length
  const find=v=>tiles.indexOf(v)
  const roster=letters=>[...letters].map(find).filter(i=>i>=0)
  const teams=[roster('12345'),roster('ABCDE')]
  const jump=[find('@'),tiles.lastIndexOf('@')]
  return {...r,width,size,tiles,teams,goals:roster('XY'),ball:find('*'),check:find('+'),jump}
}
export const courts=[
 court({name:'The washhouse',rival:'Edda',takes:'a short line to the bell',
  rows:['X...#Y','.#...A','.##.CB','..*...','1..#..','23....'],
  opening:'Edda puts her chin against the little white calf’s ear and whispers a word. Some private joke between them. “The bell goes on the tail. First one to bring their head home wearing it wins.”',
  closing:'The calf comes to a stop so suddenly that Edda sails the length of the yard into a very large basin. She sits in the heap of washing with her hands in her lap, laughing.'}),
 court({name:'The flour race',rival:'Tul',takes:'the shortest path, turning tail if it helps',
  rows:['..#..Y','3..#..','21...C','.#*#AB','..#.+.','X...#.'],
  flips:1,opening:'Every sack in the mill has sprung a leak. Tul turns out to be considerably older than he looks when he is powdered white from head to toe.',
  closing:'The mill stops. We can hear the bells of the afternoon shift. “When this is all over,” Tul says, “I’m going to learn to be lazy.”'}),
 court({name:'The hollow post',rival:'Folt',takes:'the safe way, using the hollow posts',
  rows:['X.@..Y','.#.##.','.3...A','.21.#B','.#.#.C','.*..@.'],
  flips:1,shy:true,opening:'“See those two posts?” Folt calls. “One post. Goes round underneath.” A long white nose comes up through the boards right under your foot.',
  closing:'Folt makes you walk both calves back and forth through the posts until they’ll come on a whistle. An old man comes to watch. The next day he is waiting with a parcel for the other side.'}),
 court({name:'The fossil bed',rival:'Nack',takes:'the quickest turns and guards the bell',
  rows:['..ABC..','Y##.#..','.+..#.@','.#.*.#.','@.#.1..','..#.23.','...X.4.'],
  flips:2,shy:true,opening:'There is an old racecourse under the pit offices. Nack has played every night since they drained the pool. He has a finger missing where the bell caught him.',
  closing:'The foreman writes down the finishing time and sticks it to the wall. A long column of figures in a careful small hand. At the very bottom a drawing of a child, very proud, on the back of a calf.'}),
 court({name:'The bare hill',rival:'the white calf',takes:'any opening and needs no rider',
  rows:['@..X...','..##.#.','.321.#.','+4.*.D.','.#.ABC.','.#.##..','...Y..@'],
  flips:3,shy:true,opening:'At dawn on the day of the last match the calf comes in alone, with the bridle in her teeth. She puts it down at your feet.',
  closing:'They run the length of the hill together, long shadows that go right over the houses and fall on the far edge of the glass. You find both bridles hanging from the same branch.'}),
 court({name:'The old gum',rival:'the bridge under the city',takes:'long measured steps between the stone teeth',
  rows:['X#...@.','..##.#.','.321.+#','54.#.AB','#..*.DC','.#.##E.','.@...#Y'],
  flips:2,shy:true,opening:'All the grass of the hill goes still. Great teeth rise out of it, each one with two sets of initials on its crown. The animal from beneath the city wants a turn.',
  closing:'There is no end to the back of the old animal. By the time you climb off it the sky has changed and there are two lights on in the windows of the bridge.'})
]
export function serve(m,kit='bare'){
  return {b:m.teams,hold:-1,flips:[kit==='pivot'?2:1,m.flips||0],ward:kit==='guard',turn:0,won:-1,checked:m.check<0,rests:2}
}
const opponent=i=>1-i
const tail=(s,i)=>s.b[i].at(-1)
const edge=(m,i,j)=>stepIds.some(k=>neighbor(m,i,k)===j)
const exposed=(m,s,i)=>s.hold===opponent(i)&&edge(m,s.b[i][0],tail(s,opponent(i)))
function exit(m,j){
  if(j<0||m.tiles[j]==='#')return -1
  if(m.tiles[j]==='@')return m.jump.find(i=>i!==j)
  return j
}
const legal=(m,s,i,k)=>{
  const body=s.b[i],j=neighbor(m,body[0],k),to=exit(m,j)
  if(to<0)return -1
  const free=x=>!body.slice(0,-1).includes(x)&&!s.b[opponent(i)].includes(x)
  return free(j)&&free(to)?to:-1
}
function act(m,s,i,k){
  const a={...s,b:s.b.slice(),flips:s.flips.slice()}
  if(k==='catch'){
    if(!exposed(m,s,i))return
    if(i===1&&s.ward)a.ward=false
    else a.hold=i
  }else if(k==='turn'){
    if(!s.flips[i])return
    a.flips[i]--
    a.b[i]=s.b[i].slice().reverse()
  }else if(k==='rest'){
    if(!s.rests)return
    a.rests--
  }else{
    const j=legal(m,s,i,k)
    if(j<0)return
    a.b[i]=[j,...s.b[i].slice(0,-1)]
  }
  if(a.hold===-1&&m.ball===a.b[i][0])a.hold=i
  if(a.hold===i&&m.check===a.b[i][0])a.checked=true
  if(a.hold===i&&a.checked&&m.goals[i]===a.b[i][0])a.won=i
  return a
}
function distance(m,s){
  const target=s.hold===0?tail(s,0):s.hold===1?(s.checked?m.goals[1]:m.check):m.ball
  const q=[s.b[1][0]],h=[0],seen=new Set(q)
  // Forecast assumes Red holds still and White's own body will clear.
  for(let i=0;i<q.length;i++){
    if(s.hold===0?edge(m,q[i],target):q[i]===target)return h[i]
    for(const k of stepIds){
      const j=neighbor(m,q[i],k),to=exit(m,j)
      if(to<0||seen.has(to)||s.b[0].includes(j)||s.b[0].includes(to))continue
      seen.add(to);h.push(h[i]+1);q.push(to)
    }
  }
  return m.size
}
function reply(m,s){
  const moves=['catch',...stepIds,'turn']
  let best=Infinity,pick
  for(const k of moves){
    const next=act(m,s,1,k)
    if(!next)continue
    if(next.won===1||k==='catch')return [k,next]
    let cost=distance(m,next)+(k==='turn'?0.3:0)
    if(s.hold!==1&&next.hold===1)cost-=m.size+1
    if(m.shy&&exposed(m,next,0))cost+=m.size
    if(cost<best){best=cost;pick=[k,next]}
  }
  return pick||['rest',s]
}
export function play(m,s,k){
  if(s.won!==-1)return
  const red=act(m,s,0,k)
  if(!red)return
  const [answer,white]=red.won===0?['',red]:reply(m,red)
  const n={...white,turn:s.turn+1}
  if(n.turn>=22&&n.won===-1)n.won=2
  return {n,answer,red}
}
export const keys=['catch',...stepIds,'turn','rest']
export const intents=(m,s)=>keys.flatMap(k=>{
  const r=play(m,s,k)
  return r?[{k,...r}]:[]
})
export const order=(m,k,r)=>{
  if(k==='catch')return 'Take the tail bell'
  if(k==='turn')return 'Reverse · '+loc(m,r.b[0][0])
  if(k==='rest')return 'Hold position'
  return steps[k][2]+' · '+loc(m,r.b[0][0])
}
export const status=(m,s)=>s.hold<0?'Bell loose at '+loc(m,m.ball):'Bell on '+(s.hold?'white':'red')+' tail '+loc(m,tail(s,s.hold))
