// Internal map indices run west to east, starting at the ice. A river cell
// owns its outgoing spill, never its incoming water. Travel on foot is free of
// local time. Only pulses advance the river, including when riding a salmon.
export const ice=15, house=16
const land=[
  ['Comb','The Comb','A flight of basalt teeth holds back the ice. Cow parsley leans over a crevasse, its white face looking at the dark for something.','rock'],
  ['Mantle','The Green Mantle','Soft larches up to your waist, five hundred years old. Every branch points south. It looks as though you could roll the whole forest up and carry it.','wood'],
  ['Drum','Drum Head','A very thin skin of stone over a tremendous quantity of water. You can feel a party of hares go by a good half mile away.','rock'],
  ['Honey','Honey Trees','Fish skeletons twenty feet up a spruce. A bear has come here to eat in peace and brought a great deal of the river with him.','wood'],
  ['Font','Rain Chapel','The roof fell in. All the seats face a birch that has grown up in the aisle. On the back of one pew a row of nails with little felt caps.','wood'],
  ['Yarn','The White Mile','A seam of white clay crosses a red hill. Ptarmigan working their way along the line in their winter coats vanish one by one.','grass'],
  ['Ash','The Burn','Standing charcoal, the smell of carnations. Ash sticks to the grease on the laces of your boots. There is a camp of three skin tents between the trunks.','ash'],
  ['Horn','The Ox Horn','Here the old channel meets itself coming round a bend. A round island turns without haste in the neck of the loop.','grass'],
  ['Bark','Cradle Wood','The birches stand in their white stockings. Each has a little square of bark cut away at cradle height. Each square bears a name.','wood'],
  ['Spear','Tusk Bridge','The bridge has no boards. Two lines of tusks curve out of the banks and come together over the water. Under the arch, a yellow strand of hair.','rock'],
  ['Web','The Net House','Hanging nets in strips of light and dark. A woman stands on a barrel putting a thick blue thread through every seventh knot.','grass'],
  ['Cup','Honeycomb Bog','The holes in the moss are deep enough to take a horse. Great floating discs of peat swing about at the ends of their roots.','grass'],
  ['Pitch','The Amber Stand','Spruce upon spruce. Blisters of resin on the bark hold the afternoon sun a little way into the night.','wood'],
  ['Mill','The Bone Mill','A waterwheel in a deep wooden flume. Below it a row of hammers comes down on caribou bones. The flour is pale and full of stars.','grass'],
  ['Foam','Milk Falls','The white water goes into the hill in one piece and comes out in a hundred separate ribbons. Water ouzels walk on the bottom.','rock'],
  ['Bay','The Navel of the Ice','Three rivers run out from under a blue cliff. Above it a great circle in the ice, full of grass. Above that a sky full of cranes.'],
  ['House','The Birch Hospice','A long low house built to the shape of a lying cow. There are heat stains on the lintel from the ears of the sick coming and going. North of the yard, a print big enough to bathe in.'],
]
export const ids=land.map(r=>'taiga'+r[0])
export const places=Object.fromEntries(land.map(([,name,desc],i)=>[ids[i],{name,desc,links:i===house?['frost']:[]}]))
export const name=i=>land[i][1]
export const short=i=>name(i).replace(/^The /,'')
export const index=c=>ids.indexOf(c.at)
export const cells=Array.from({length:15},(_,i)=>i)
export const initialLand=()=>cells.map(i=>land[i][3])
export const adjacent=i=>i===ice?[0,1,2]:i===house?[12,13,14]:
  [i<3?ice:i-3,...i%3?[i-1]:[],...i%3<2?[i+1]:[],i>11?house:i+3]
export const directions=(i,j)=>i===house||j===ice?'N':i===ice||j===house?'S':j===i+1?'E':j===i-1?'W':j>i?'S':'N'
export const starts=[[3,1,2],[2,1,3],[1,2,3],[1,3,2],[2,3,1],[3,2,1]]
export const flow=(f,pulse=f.pulse,gate=f.gate)=>{
  const water=[...starts[pulse%6],...Array(12).fill(0)],edges=[]
  for(let i=0;i<12;i++){
    const side=gate[i], n=side?Math.min(2,water[i]):0
    water[i+3]+=water[i]-n
    if(n)water[i+3+side]+=n
    if(n)edges.push([i,i+3+side,n])
    if(water[i]>n)edges.push([i,i+3,water[i]-n])
  }
  for(let i=12;i<15;i++)if(water[i])edges.push([i,house,water[i]])
  for(let i=0;i<3;i++)edges.push([ice,i,water[i]])
  return {water,edges}
}
const channel=d=>['dry bed','ankle ford','deep run','in spate','white water','great flood','all three rivers'][d]
export const kind={wood:'timber',grass:'grass',rock:'rock',ash:'burn',glade:'clearing',grove:'fruit wood'}
export function ground(f,i){
  return [kind[f.land[i]],f.logs.includes(i)&&'log road',f.pool.includes(i)&&'nursery',f.redds.includes(i)&&'red gravel',f.blind.includes(i)&&'fish shelter'].filter(Boolean).join(', ')
}
export const addOnce=(list,i)=>{if(!list.includes(i))list.push(i)}
export const other=(list,i)=>list.filter(n=>n!==i)
export const headline=f=>'Melt '+(f.pulse%6+1)+'/6 · sources W–E '+starts[f.pulse%6].join('/')+' → '+starts[(f.pulse+1)%6].join('/')
const spill=g=>g<0?'↙':g>0?'↘':'↓'
export function chart(f,here){
  const {water}=flow(f), next=flow(f,f.pulse+1).water
  const rows=[]
  for(let i=0;i<15;i+=3)rows.push([i,i+1,i+2].map(j=>{
    const who=f.herd.map((p,k)=>p===j?['Gun','Pip','Red'][k]:'').filter(Boolean)
    if(f.run?.pos===j)who.push('fish')
    return (here===j?'• ':'')+short(j)+' '+water[j]+spill(f.gate[j])+next[j]+(who.length?' ('+who.join(', ')+')':'')+(f.pool.includes(j)?' ◯':'')+(f.logs.includes(j)?' =':'')
  }).join('  |  '))
  return ['Ice at the top, Hospice below. West to east. Each pair gives depth now and next melt. The arrow sends water to the row below. ◯ nursery, = log road.',...rows].join('\n')
}
export function riverScene(f,i){
  let line=headline(f)
  if(i<ice){
    const d=flow(f).water[i], next=flow(f,f.pulse+1).water[i]
    line+='\n'+ground(f,i)+' · '+channel(d)+' ('+d+' → '+next+')'
    if(i<12)line+=' · spilling '+(f.gate[i]?'up to 2 to '+short(i+3+f.gate[i]):'straight to '+short(i+3))
  }
  return line
}
export function walk(c,add,i){
  const f=c.f,{water}=flow(f)
  for(const j of adjacent(i)){
    const there=f.herd.map((p,k)=>p===j?['Gun','Pip','Red'][k]:'').filter(Boolean)
    const hint=[j<ice&&ground(f,j),j<ice&&'depth '+water[j],there.join(', '),f.run?.pos===j&&'shoal'].filter(Boolean).join(' · ')
    add('walk'+j,directions(i,j)+' · '+name(j),{hours:c.trait('speed')>0?1:2,group:'On foot',hint},()=>c.move(ids[j]))
  }
  if(i!==house&&!adjacent(i).includes(house))add('home','Take the hill path to the Hospice',{group:'On foot',hours:5,hint:'The animals stay put. No melt passes.'},()=>c.move(ids[house]))
  if(f.herd.length&&i!==f.herd[0]&&!adjacent(i).includes(f.herd[0]))add('catch','Catch up with Gun at '+short(f.herd[0]),{hours:3,group:'On foot'},()=>c.move(ids[f.herd[0]]))
}
export function sluices(c,add,i){
  const f=c.f,group='Waterworks'
  if(i<12){
    const {water}=flow(f)
    for(const g of [-1,0,1]){
      if(g===f.gate[i]||i%3+g<0||i%3+g>2)continue
      const gate=f.gate.slice()
      gate[i]=g
      const future=flow(f,f.pulse,gate).water
      const diff=water.flatMap((d,j)=>d===future[j]?[]:[short(j)+' '+d+'→'+future[j]])
      add('gate'+(1+g),g?'Spill up to 2 into '+short(i+3+g):'Restore the straight channel',{group,hours:c.rank('craft')>=3?1:2,hint:diff.join(' · ')||'No water to move this melt.'},()=>{
        f.gate[i]=g
        c.log((g?'The old log pivots in its socket.':'You prop the wing clear of the stream.')+' '+(diff.join(' · ')||'Dry for now.'))
      })
    }
  }
  if(i<ice){
    if(!f.logs.includes(i))add('road','Lay a corduroy road',{group,cost:{wood:1},hint:'Protect Pip at any depth. Covers the ground and any nursery. Lift to recover the wood.'},()=>{
      f.logs.push(i)
      c.log('A hundred little wooden bridges, side by side. The first traveller is a shrew.')
    })
    else add('lift','Lift the log road',{group,hint:'Recover the wood. Expose the ground again.'},()=>{
      f.logs=other(f.logs,i);c.give('wood');c.log('You put your shoulder under the road and give the river back its bed.')
    })
    if(f.land[i]==='wood')add('fell','Fell the stand for two wood',{group,hours:3,hint:'Turn timber into a clearing. Gun will find no bark here.'},()=>{
      f.land[i]='glade';c.give('wood',2);c.log('The crack of the spruce goes from hill to hill. Sun to the forest floor for the first time in a century.')
    })
    if(f.lens&&!f.blind.includes(i))add('blind','Sink a fish shelter',{group,cost:{wood:1},hint:'The shoal can hide from any hunter here, even in a dry bed.'},()=>{
      f.blind.push(i);c.log('You sink a split trunk into the mud. A spider of the river walks into the hollow on a bubble of air.')
    })
  }
}
