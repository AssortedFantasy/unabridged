// One continuous seam. Cross the numbered buttons in order, ignoring all
// unmarked cells until the entire cloth has been covered exactly once.
const sheets=[
  ['Tebb’s walking coat',4,3,[0,7,4,11],[],'Keep his fire inside until he decides what to do with it.'],
  ['Swifts’ hood',4,4,[0,12,10,3,1],[5,6],'A hood against the wind, for Sight and Speed.'],
  ['Clothes for two people',5,4,[1,4,18,12,10,5],[0,11,6],'A back wrap made for carrying someone, for Haul and Warmth.'],
  ['Night window',5,5,[2,5,16,23,4,12],[6,13],'A sail you can see the stars through, for Sail and Focus.']
]
export const laundry=()=>({sewn:[],stitch:-1,path:[]})
const columns='ABCDE'
const pos=(i,w)=>columns[i%w]+(1+Math.floor(i/w))
export const around=(i,w,h)=>[i-w,i+1,i+w,i-1].filter(j=>j>=0&&j<w*h&&(Math.abs(i%w-j%w)+Math.abs(Math.floor(i/w)-Math.floor(j/w))===1))
const garment=['','planetHood','planetWrap','planetSail']
const arrivals=[
  'The coat stands up on its own. While you work the last button it holds your scissors for you. A curled hair inside the collar is too hot to touch.',
  'You pull it down over your ears. For an instant you can see the chalk outlines of all the roads you might take home.',
  'Whin climbs in to test the straps. She is small and terribly light. She tells you how she carried Tebb like this when he was a boy.',
  'You hold the black square out at arm’s length. It has a little field of stars in it, much deeper than your hand.'
]
export function laundryScene(f){
  if(f.stitch<0)return [
    'In white cages on the washing line, solar flares turn over and over with a soft bump. A woman with iron nails lifts a steaming sheet out of a trough. “Some day he’ll want to take a walk without setting everyone alight.”',
    f.sewn.length?'She has set out her other patterns for you.':'“He put his Sunday suit away twelve years ago. Not a chance he’ll still fit in that.”'
  ].join('\n\n')
  const [name,w,h,buttons,darns]=sheets[f.stitch],last=f.path.at(-1)
  const marks=buttons.filter(i=>!f.path.includes(i))
  return [
    name+' · '+pos(last,w)+' · '+f.path.length+'/'+(w*h-darns.length)+' squares · next button '+pos(marks[0],w)+'.',
    Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>{
      const i=y*w+x
      return pos(i,w)+' '+(last===i?'YOU':darns.includes(i)?'hole':f.path.includes(i)?'sewn':buttons.includes(i)?'•'+(1+buttons.indexOf(i)):'—')
    }).join('   ')).join('\n'),
    'Use every sound square exactly once, passing buttons in order. Finish on the last button. You can unpick as many stitches as you like.'
  ].join('\n\n')
}
export function stitch(c,add){
  const f=c.f
  if(f.stitch<0){
    sheets.forEach(([name,w,h,buttons,darns,hint],n)=>{
      if(f.sewn.includes(n)||n&&!f.sewn.length)return
      add('pattern'+n,'Lay out '+name,{hint:(w*h-darns.length)+' stitches. '+hint},()=>{
        f.stitch=n;f.path=[buttons[0]];c.log('The needle bites at '+pos(buttons[0],w)+'. The thread runs up into the sky.')
      })
    })
    if(!f.sewn.length&&(c.state.bag.mothSilk||c.state.bag.voidHood||c.rank('craft')>=5))add('join','Have the washerwoman sew the coat',{hours:2,hint:'Show her lunar silk, a cook’s hood or Craft 5. Keep the sample.'},()=>{
      f.sewn.push(0);c.log('She looks at the stitching, sniffs, and makes a better job of it herself. '+arrivals[0])
    })
    return
  }
  const n=f.stitch,[name,w,h,buttons,darns]=sheets[n],used=f.path
  const next=buttons.find(i=>!used.includes(i)),length=w*h-darns.length
  for(const j of around(used.at(-1),w,h)){
    if(darns.includes(j)||used.includes(j))continue
    const early=buttons.includes(j)&&j!==next?'Reach '+pos(next,w)+' first.':j===buttons.at(-1)&&used.length<length-1?'Save this for the end.':''
    add('sew'+j,'Sew to '+pos(j,w),{hours:0,disabled:early},()=>{
      used.push(j)
      if(used.length<length)return
      f.sewn.push(n);f.stitch=-1;f.path=[];c.xp('craft',2)
      if(n)c.give(garment[n])
      c.log(arrivals[n])
      if(f.sewn.length===4)c.mark('tailor','Sewed all four patterns in the solar laundry')
    })
  }
  if(used.length>1)add('unpick','Unpick one stitch',{hours:0},()=>{used.pop()})
  add('fold','Put away '+name,{hours:0,hint:'Unpick the whole seam.'},()=>{f.path=[];f.stitch=-1})
}
