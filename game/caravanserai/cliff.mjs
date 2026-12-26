// At either end the cable hangs in the middle. Within a tier the columns run west to east.
export const root='caravanserai'
export const cliff=[
 ['Inn of the Long Drop',0,'A team of mules goes in one gate and comes straight back out of another, unharnessed. On the far side of the straw yard the road ends at a rail. You look down between your boots into a hole in the desert big enough to hold weather. Halfway down, rain is falling.'],
 ['Raincomb',7,'A row of long black horse tails hangs off the parapet. The hair plucks a little water out of each cloud that goes by. Under the floor a brick cistern sings like a kettle.','8 water instead of 6'],
 ['Brake House',9,'A chain as thick as a boy’s neck comes out of a slot in the wall, crosses the road and goes back in. The links are polished bright where the women sit in a line to shell beans.','hold 3 excess instead of 1'],
 ['White Gate',10,'In the glare a wooden beast raises its horns. The horns are the two arms of a sheerlegs, each a cedar mast. A man in an apron is giving it a close shave with a drawknife.','tall loads'],
 ['Black Fig',8,'The fig has taken a thousand years to get a foot on the ground. You are standing on it. A girl in mourning white is trapping sparrows under a sieve.','shade and quiet'],
 ['Five Arches',10,'A canyon within the canyon. The arches are hoops of limestone left by a lost river, all in a line like the ribs of a great dog. Each casts a sharp black shadow into the next.','wide loads'],
 ['The Sweat',7,'The air comes up wet and hot. Shirts hang on the iron rail. Their owners in white salt crusts are opening a second cut in the mountain.','hot vapour'],
 ['Oyster Shelf',8,'Oysters the size of shields, standing on edge and packed so close they form a kind of pavement. Only the mineral ghosts of their bodies remain.','western garden'],
 ['Bat Parliament',9,'A million little feet curl round the ceiling. Under the bats is a paler ceiling of stars. Spiders, each with a brush of yellow light at the end of her abdomen.','middle garden'],
 ['Red Foot',9,'The red of the rock comes off on your hand. With an end of cloth you can give the whole mountain a shine. A shallow groove angles out into space.','eastern garden'],
 ['Tin Beach',0,'The bottom of the world is a long strip of broken crockery with black water on one side and a line of tents on the other. Above it a little blue hole, a long way off, lets in the sun. Somebody has drawn a larger one on the side of the inn.']
]
export const place=i=>root+i
export const places=Object.fromEntries(cliff.map(([name,,desc],i)=>[place(i),{name,desc,links:i?[]:['sun']}]))
export const row=i=>Math.ceil(i/3)
export const col=i=>i&&i!==10?(i-1)%3:1
export const name=i=>i==null?'unhung':cliff[i][0]
export const rowName=['Lip','Cloud','Roots','Scree','Lake']
export const tier=r=>r===0?[0]:r===4?[10]:[3*r-2,3*r-1,3*r]
export const wired=f=>f.line.every(i=>i!=null)&&f.visited.includes(10)
export const menu=(c,add,id,label,page,hint,group='The Long Drop')=>add(id,label,{hours:0,group,hint},()=>{
  c.f.page=page;c.log(hint||label+'.')
})
export const rating=(f,i)=>cliff[i][1]+(f.braced.includes(i)?2:0)
// The key replaces the shoe, not the extra hands. The first ascent uses the same rig.
export function brakeLimit(c,line=c.f.line){
  const f=c.f
  return (f.freight?6:line[0]===2?3:1)+Number(!!c.state.bag.roadFan)+Number(f.arrears==='crew')
}
export const steps=f=>f.line.map(name).join(' → ')
function visit(c,i){
  const f=c.f
  f.page='';c.move(place(i))
  if(f.visited.includes(i))return c.log(i===0?'The sky opens up like an umbrella.':'You knock the dust out of your shoes at '+name(i)+'.')
  f.visited.push(i)
  if(f.visited.length===11){
    c.give('caravanseraiBoots');c.mark('cliff','Walked every stair of the Long Drop')
    c.log('The cobbler measures the width of the soles you have left. “About as much as a moth’s wing. Take these, I want you to wear the mark of my shop.” You get a pair of wall shoes.')
  }
  if(i===10){
    c.mark('beach','Walked down through the clouds to Tin Beach')
    c.log('The woman with the trowel is patching a crack in a painted sun. Her laugh tells you she is Tel before you ask. “My niece sent you? How like her. Nine years we’ve lived down here, with no reason at all to go home. Now we’ve got a reason.”\n\nShe points out to a grey line that cuts the black water like a knife. “The brine’s coming up. Get our little ones out first. We’ll need the rest of the road for the big ones.”\n\nOpen the hoist from any landing. Pair a rising load with a descending one, or send water alone as a weight.')
    return
  }
  const k=row(i)-1
  const hang=f.line[k]==null
  if(hang)f.line[k]=i
  c.log('You free the guide wheel at '+name(i)+'. '+(hang?'The crew pays out a pilot line.':'The crew can swing the line over here at your signal.')+' Bearing '+rating(f,i)+' · '+cliff[i][3]+'.')
}
export function walk(c,add,i){
  const f=c.f,r=row(i)
  if(f.stop&&(i===0||i===10||i===f.stop)){
    for(const j of [0,f.stop,10])if(j!==i)add('coach'+j,'Ride the local to '+name(j),{hours:1,group:'Passenger service',
      hint:'The waiting coach runs on a separate line. Both freight bookings stay put.'},()=>visit(c,j))
  }
  const roads=[...(r<4?tier(r+1):[]),...tier(r).filter(j=>Math.abs(j-i)===1),...(r>0?tier(r-1):[])]
  for(const j of roads){
    const d=Math.abs(col(j)-col(i))
    const down=row(j)>r
    const verb=down?'Descend to ':row(j)===r?'Traverse to ':'Climb to '
    const time=Math.max(1,(row(j)<r?3:1)+d-(c.trait('speed')||c.rank('wild')>=4?1:0))
    add('walk'+j,verb+name(j),{hours:time,group:'Cliff paths',hint:(f.visited.includes(j)?'':'Unvisited. ')+(j&&j!==10?'Bearing '+rating(f,j)+' · '+cliff[j][3]+'.':j?'The stranded caravan.':'Exit to Ibis Gate.')},()=>visit(c,j))
  }
  if(i&&r>1)add('home','Take the post stair to the inn',{hours:f.runs?2:6,group:'Cliff paths',hint:'Return to the rim. Keep the line and both loads.'},()=>visit(c,0))
  if(i!==10&&r<3&&f.visited.includes(10))add('lake','Slide the post rope to Tin Beach',{hours:2,group:'Cliff paths'},()=>visit(c,10))
}
