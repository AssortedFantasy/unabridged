// The flying beam over the Yellow House. Its centre determines the only
// public stop. Each unordered pair of adjacent houses tells its story once.
const houses=[
  null,
  ['Hives','orchard','The bees pull towards the Yearwood.'],
  ['Seed beds','vine','The roots turn in the direction of the Red Cantons.'],
  ['Salt widow','rim','At night the widow sets her lamp for Rimhaven.'],
  ['Chapel','court','Below the Last Court a place is kept for the bell.'],
  ['Smithy','red','The iron needle in the floor dips towards Kettle Country.']
]
const friendships={
  '12':['clothInkYellow','In the morning the flower beds are full of little yellow boots. The gardener takes one pinch of pollen from each returning bee.'],
  '13':['salt','The widow has seen a queen swarm at sea. She describes the raft of sleeping bees, a great black heart beating on the water.'],
  '14':['clothLace','A comb grows inside the bell. The first stroke of every hour shakes the windows. The next eleven are soft and sweet.'],
  '15':['clothButton','The smith makes a little copper gate, one bee wide. Every drone coming home has to wait its turn.'],
  '23':['herb','There is a kind of grass you can only grow in salt. When the ears come in the widow makes a little loaf and eats it all herself, crying.'],
  '24':['clothInkRed','The first wedding above the river. Two handfuls of seeds instead of rice. In a year’s time you can follow the whole procession in poppies.'],
  '25':['clothShears','“You asked for secateurs,” says the smith. “I’ve made something a little bigger.” The gardener hands you the first pair.'],
  '34':['clothInkBlue','The widow teaches them a service that can be said without a candle or a book in the bottom of a small boat. She can’t get through it without laughing.'],
  '35':['iron','A black handprint appears on the salt barrel. The widow says nothing. Inside a week two chairs are drawn up at the fire.'],
  '45':['clothThimble','A tiny bell drops out of the mould when the smith taps it. Kit tries it on the end of her thumb.']
}
const pull=a=>a.reduce((s,n,i)=>s+(i-2)*n,0)
const near=a=>a.slice(1).map((x,i)=>[x,a[i]].sort().join(''))
const names=a=>a.map((n,i)=>houses[n][0]+' ('+(i-2)+' × '+n+')').join(' / ')
const end=a=>houses[a[2]]?.[1]
export const beamInit=()=>({moor:{posted:[],draft:null,met:[]}})
export function beamText(c){
  const {posted,draft,met}=c.f.moor
  if(draft){
    const t=pull(draft)
    return 'Choose left to right. Multiply each weight by its place (−2, −1, 0, 1, 2) and add. Balance at zero. You can trim a pull of one with a bar of iron or a pair of Twin sheaves.\n\n'+
      (names(draft)||'No houses on the beam.')+'\nPull '+t+(end(draft)?' · mooring at '+c.place(end(draft)).name:'')+'\n'+
      near(draft).filter(p=>!met.includes(p)).map(p=>houses[p[0]][0]+' and '+houses[p[1]][0]+' will meet.').join(' ')
  }
  return (posted.length?names(posted)+'\nMooring · '+c.place(end(posted)).name:'Kit and her mother want a flying school above the river. String the five houses on the beam. The middle one will choose where the village can land.')+'\n'+met.length+'/10 neighbours introduced.'
}
function launch(c){
  const b=c.f.moor,a=b.draft
  b.posted=a;b.draft=null
  c.log('The village rocks once on the great iron pivot. The houses hang level. '+houses[a[2]][2])
  if(c.mark('perch','Slung a village from a single beam'))c.xp('craft',4)
  for(const key of near(a)){
    if(b.met.includes(key))continue
    b.met.push(key)
    const [id,story]=friendships[key]
    c.give(id);c.log(story+' You receive '+c.item(id).name+'.')
  }
  if(b.met.length===10&&c.mark('allnear','Made neighbours of the entire Yellow House')){
    c.give('clothYoke')
    c.log('Kit’s mother has cut five rooms into the little wooden bar she gives you. Lift the lid and you can see a tiny version of yourself, visiting from door to door.')
  }
}
export function village(c,add){
  const b=c.f.moor,a=b.draft,to=end(b.posted)
  if(c.at===to){
    add('ridehome','Board the Yellow House',{group:'Travel',hint:'Cross to the flying school in the Draper’s Yard.'},()=>{
      c.move('clothBeam');c.log('Someone throws a knotted washing line down to you.')
    })
    return
  }
  if(c.at!=='clothBeam')return
  add('afloat','Back to flying school',{group:'Travel'},()=>{c.move('clothSchool');c.log('The roof comes up fast. A dozen pupils catch you.')})
  if(to)add('alight','Land at '+c.place(to).name,{group:'Travel',hint:'You can board here again until you move the mooring.'},()=>{
    c.move(to);c.log('The village lowers a wicker cradle on the end of a long tape.')
  })
  if(!a){
    add('hanghouses',to?'Rearrange the houses':'Lay out the village',{hours:0,hint:'The old layout stays in use until you launch.'},()=>{
      b.draft=[];c.log('The pupils hang little bags of sand on the ends of a ruler.')
    })
    return
  }
  for(let i=1;i<6;i++)if(!a.includes(i)){
    const [name,,hint]=houses[i]
    add('house'+i,name+' · weight '+i,{hours:0,hint:hint+' New pull '+pull([...a,i])+'.'},()=>{
      a.push(i);c.log(name+' at place '+(a.length-3)+'.')
    })
  }
  if(a.length===5){
    const t=Math.abs(pull(a)),iron=t===1&&!c.state.bag.loomSheave
    add('castoff','Launch the village',{disabled:t>1?'Bring the pull within one of zero.':'',hours:2,cost:iron?{iron:1}:{},
      hint:(t===1&&!iron?'Use the Twin sheaves for free trim. ':'')+'Open a two-way route to '+c.place(end(a)).name+'. Replace any old mooring.'},()=>launch(c))
  }
  if(a.length)add('lasthouse','Remove last house',{hours:0},()=>{a.pop();c.log('You ease the knot over the hook.')})
  add('unhang','Discard the draft',{hours:0},()=>{b.draft=null;c.log('You put the sandbags back in the box.')})
}
