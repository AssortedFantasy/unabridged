// The dark under the hive. Pulling needles is a reversible rehearsal until
// both lids are bare. Keep the history as the two stations for each move.
export const loft='clockworksLoft'
const original=['RRRBGY','BBBYGY','YGBRRG','GBYRYG','','']
const where=['Brow','Beak','Cheek','Ear','Thimble','Lens']
const shades={R:'red',B:'blue',Y:'yellow',G:'green'}
function replay(moves){
  const a=original.slice(),songs=[]
  for(const code of moves){
    const [i,j]=code
    if(code.length===3)a[j]=a[i][0]
    else{
      songs.push(a[i][0]);a[j]=a[j].slice(1)
    }
    a[i]=a[i].slice(1)
  }
  return {a,songs}
}
const fragments=[
  'A red thread comes up after the first needle. Suse puts it between her teeth. “For tying off veins,” she says. She has seen this done before.',
  'The upper lid is warm now, an unmistakeable pulse under your hand. An empty needle rustles as you set it down.',
  '“That’s my father’s fastening.” Mina separates a pair and shows you the hinge. “But Dad only made them for upholstery.”',
  'A tuft of horsehair. Then two. Each needle turns out to have been packed with the stuffing of an expensive chair.',
  'The creature shifts its weight. For a second half the house rests on your shoulder. You feel as strong as an ox for several minutes afterwards.',
  'It was a pretty dining set. Six chairs with legs like a little deer. Suse begins to tell you who sat where.',
  '“Dad brought it up on his back,” says Mina. “Three at a time. He’d have weighed fifteen stone at the pit head with all that on him.”',
  'You ease a long fibre out of the duct and lay it on the palm of your hand. It is very fine blue human hair.',
  'A sharp undertone to the rustle in the pins. There is a roomful of people speaking down there.',
  '“They used to buy people’s hands at the bottom of the pit,” says Mina. “My father took a job there after the accident.”',
  'There is a little bit of a man in the hinge of every pin. All twelve joints bend exactly as far as a carpenter’s thumb.',
  'The last pair comes away. Through the hole at the centre of an immense golden iris you see people moving round a table. They are just about to sit.'
]
export function pinView(c){
  const h=c.f.hen
  if(!h)return 'Bird down fills the stairwell. The blind eye is held closed by twelve long pins. Each pin has two coloured ends. You can only get a grip on the outermost one in each fold.'
  if(h.open)return
  const {a,songs}=replay(h.moves),lens=c.state.bag.logicGlass||h.lens
  return [
    'Mirror rehearsal · '+songs.length+'/12 pins · '+(songs.join('')||'none yet'),
    a.slice(0,lens?6:5).map((s,i)=>where[i]+' · '+(s?shades[s[0]]+'   '+s:'clear')).join('\n'),
    'Match two exposed ends of the same colour. Work from the left. A thimble can hold one end aside until its mate is exposed. You can use it to pull two in a row from the same fold.',
    songs.length===12?'Both lids bare. It is safe to go downstairs.':h.moves.length?'You can undo any operation.':'Start by lifting the red end at the brow. Match it to the red just underneath.'
  ].join('\n\n')
}
export function pinActions(c,add){
  const f=c.f,h=f.hen
  if(!h){
    add('mirror','Lay a mirror against the closed eye',{hours:0},()=>{
      f.hen={open:false,moves:[]}
      c.log('Mina wedges a spoon between the frame and the floor. “The reflection gives you as many tries as you like. We only get one on the hen.”')
    })
    return
  }
  const {a,songs}=replay(h.moves),lens=c.state.bag.logicGlass||h.lens
  const move=(code,text)=>{if(code.includes('5'))h.lens=true;h.moves.push(code);c.log(text)}
  if(songs.length===12){
    add('unpin','Take the pins out of the real eye',{hours:2},()=>{
      h.open=true;h.letters=songs.join('');delete h.moves
      c.mark('sight','Gave the cockatrice her second eye');c.xp('heart',4);c.give('clockworksNeedle')
      c.log('Mina loosens the first pin. Your hands, well rehearsed, do the rest. When the cockatrice opens her eye the kitchen ceiling rolls back like the top of a desk.\n\nUnder it there is a dining room full of people who have been waiting a very long time to finish a meal.')
    })
  }else{

    for(let i=0;i<6;i++)if(a[i])for(let j=i+1;j<6;j++)if(a[j]?.[0]===a[i][0]){

      add('pin'+i+j,'Pull '+shades[a[i][0]]+' · '+where[i]+' and '+where[j],{group:'Pins',hours:0},()=>move(''+i+j,fragments[songs.length]))
    }

    for(const j of [4,5])if(!a[j]&&(j===4||lens))for(let i=0;i<4;i++)if(a[i]){
      add('hold'+i+j,where[i]+' → '+where[j]+' · '+shades[a[i][0]],{hours:0,group:'Lift to '+where[j]},()=>move(''+i+j+'h','You ease the end into the '+where[j].toLowerCase()+'. One more turns up just underneath.'))
    }
    if(!lens)add('lens','Grind a second holder',{cost:{gem:1},hours:2,hint:'Easier with two storage places. A fitting-room lens from the Lower Bell also works. Both are optional.'},()=>{h.lens=true;c.log('The polished socket will keep another end out of the way.')})
  }
  if(h.moves.length){
    add('unpick','Undo a lift or pull',{hours:0},()=>{h.moves.pop();c.log('Move your head a fraction to the left and the last operation has never happened.')})
    add('rewindPins','Begin the reflection again',{hours:0},()=>{h.moves=[];c.log('The surface clears. Downstairs the bird hasn’t moved.')})
  }
}
