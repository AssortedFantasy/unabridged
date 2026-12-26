// Each print is a fixed ray path. A later exposure can remove its support without
// rewriting history. All tests of light use the ARRIVAL frame, even on a hold.
export const films={
  bus:{
    title:'Request stop',who:'Dovey',limit:8,
    map:['..a#.','.S.AX','.P.#.'],
    lead:'A bus stands on end. A woman in a peaked cap grips the strap at the front. Everyone else has fallen out through the windscreen. She keeps looking behind her to see why nobody has rung.',
    tip:'Walk north, east. Print that walk. Your image will hold the a pedal at C1 while you walk east through A.',
    end:'You pull the cord. Dovey puts one foot through the screen. There is a general shriek upstairs in the cheap seats. “There,” she says, and picks up the little folding step to let you off.',
    prop:'a conductor’s punch',gift:'singularPunch',
    detail:'It bites a star out of the corner of the ticket. Out in the street, an actual star goes out. Tip puts the punch in a bag.',
  },
  flood:{
    title:'A man in the dam',who:'Crick',limit:13,
    map:['.#..X','.##~.','S##~#','.~~~#','P####'],
    lead:'Crick has climbed the spillway to photograph the last salmon run. Around his waist are the spent bodies of the adults. Their roe in the gravel below him is shining through twenty feet of concrete.',
    tip:'An image on the left bank can light a whole row of water. Give it time to stand at A4 as you go east, then have it climb north in step with you.',
    end:'Crick comes through dripping. No sooner has he touched the boards than he lies down and puts his ear to them. The eggs are under there. He can hear the little jaws knocking.',
    prop:'a tin of fish eggs',gift:'singularTin',
    detail:'Tip wipes the tin dry with her apron. The fry all turn on their sides as one and show you the same silver face.',
  },
  weather:{
    title:'The evening forecast',who:'Marr',limit:18,
    map:['....##','.#####','S!!!AX','.#####','...aP#'],
    lead:'A television studio open to the weather. The woman with the pointer is trying to find a polite way to put the news. Off camera there is a great struggling sound as the audience gets into its coats.',
    tip:'Send one image to the pedal below. Send another north twice, then east across the top. Follow it under the teeth of the sun, two beats late.',
    end:'“Coming on to rain,” she says finally, and steps off the map. Behind her the rain begins. All over the floor of the studio bullet holes appear in the parquet.',
    prop:'a broken weather vane',gift:'singularVane',
    detail:'The tip points down with such conviction that the floorboards creak. Marr used to climb into the rigging in a gale and hold it still between her knees.',
  },
  wood:{
    title:'A wood goes to court',who:'Pipkin Wood',limit:18,
    map:['P.##..a','#.##.##','S.B..O#','.######','b#O.A.X'],
    lead:'Trees in handcuffs on the steps of the courthouse. The charge is moving across a national boundary without papers. The last of the accused is still making its way up through the meadows.',
    tip:'Keep b down for the second image to pass B and go up to a. In your own walk go straight to the round window O. It drops you at its twin.',
    end:'The whole wood goes through the little hole in the screen. A smell of rotting leaves. The sound of a chain barrowing itself down the aisle. Then a very small green shoot coming up through a crack in Tip’s shoe.',
    prop:'the evidence',gift:'singularSeed',
    detail:'A chestnut. The only one the prosecution could prove had fallen on both sides of the border.',
  },
  booth:{
    title:'The woman in the light',who:'Tip Bell',limit:21,
    map:['....###','.#P####','S!!!a##','.######','.~~~.AX'],
    lead:'An old woman has got up on a chair to change the carbon rods. Through the window behind her you can see yourself in the audience. The old woman in the booth above you has also got up on a chair.',
    tip:'Have the image that shades the sun double back and go all the way down to A5. Its light can do a second job there. Wait for it before you cross the water.',
    end:'The old woman comes down off her chair. The old woman comes down the aisle to meet her. They have the same coat with the same darns. “I thought you’d be younger,” they say, almost together.',
    prop:'a coil of black leader',gift:'singularLeader',
    detail:'You hold the unexposed film up to the house lights. In the margin is an entire marching band. Their big drum says NIGHT SHIFT.',
  },
}
export const letters='ABCDEFG'
export const tile={S:'start',P:'keepsake',a:'pedal a',b:'pedal b',A:'gate A',B:'gate B',X:'exit','~':'water','!':'sun',O:'window'}
export const moves={N:'North',E:'East',S:'South',W:'West','.':'Hold'}
export const square=(g,i)=>letters[i%g.w]+(1+Math.floor(i/g.w))
export const stop=(p,t)=>p.path[Math.min(t,p.path.length-1)]
export const frame=r=>r.path.length-1
export const fresh=g=>({path:[g.start],script:'',prints:[],flash:0})
export function compile(g){
  g.w=g.map[0].length
  g.board=g.map.join('')
  g.start=g.board.indexOf('S')
  g.features=Object.keys(tile).filter(s=>g.board.includes(s)).map(s=>[s,[...g.board].flatMap((ch,i)=>ch===s?[square(g,i)]:[]).join(' ')])
  return g
}
for(const g of Object.values(films))compile(g)

export function preview(g,r,m,flash){
  const i=r.path.at(-1), w=g.w,t=r.path.length
  if(t>g.limit)return {block:'End of film. Print, cut back or rewind.'}
  const j=i+({N:-w,E:1,S:w,W:-1,'.':0})[m]
  const s=g.board[j]
  if(!s||s==='#'||Math.abs(i%w-j%w)>1)return {block:'Wall'}
  const echoes=r.prints.map(p=>stop(p,t))
  let block=''
  if((s==='A'||s==='B')&&!echoes.some(p=>g.board[p]===s.toLowerCase()))
    block='Need an image on '+s.toLowerCase()
  if(s==='~'&&!echoes.some(p=>Math.floor(p/w)===Math.floor(j/w)))block='Need light in row '+(1+Math.floor(j/w))
  if(s==='!'&&!echoes.some(p=>p%w===j%w&&p<j))block='Need shade above in column '+letters[j%w]
  const burn=!!block&&flash&&!r.flash
  const dest=s==='O'&&m!=='.'?(j===g.board.indexOf('O')?g.board.lastIndexOf('O'):g.board.indexOf('O')):j
  return {block:burn?'':block,burn,dest,label:square(g,j)+(s==='O'&&j!==dest?' → '+square(g,dest):'')+(tile[s]?' · '+tile[s]:'')+(burn?' · use flash':'')}
}
export function advance(g,r,script,flash){
  for(const m of script){
    if(!Object.hasOwn(moves,m))return 'Unknown step “'+m+'”. Use N E S W or a dot.'
    const result=preview(g,r,m,flash)
    if(result.block)return moves[m]+' at frame '+r.path.length+' · '+result.block+'.'
    if(result.burn)r.flash=r.path.length
    r.path.push(result.dest)
    r.script+=m
  }
  return ''
}
