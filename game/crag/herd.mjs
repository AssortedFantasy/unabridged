// Optional ledge work after the Ash Road. The two yearlings remain where
// called even if the player bails. No change to climbing odds or pack weight.
const names=['Glass','Coal']
const skill=['ice','rock']
const moves=[
  '',
  '',
  'A little shower of ice under the black hooves. Glass dances on the frozen fish as if to wake it.',
  'One at a time the yearlings push their noses into the wall. Their breath comes out as a chord on the organ pipes.',
  'The kettle swings on the air from four flaring nostrils. Somebody in the hut below drops a spoon.',
  'A very slow crossing in front of the falls. Halfway over Coal stops to drink the water before it hits the rock.',
  'In the vertical lake a pair of black-eyed yearlings hangs head down. Glass licks her double on the nose.',
  'You come out of the shade into acres of long grass. The hoofprints turn sideways. The two yearlings run across the whole white face of Tod, leap the churchyard wall, which is also sideways, and fall to feeding.'
]
const condition=x=>'Glass '+x.feet[0]+'/5 · Coal '+x.feet[1]+'/5'
export function flockNote(c){
  const y=c.f.dogs,x=y?.herd
  if(!y?.ash)return ''
  if(!x)return 'Lead the two yearlings from the Horse up to Slippery Acre.'
  if(x.h===7)return !x.called?'On ledge seven, call the yearlings out of the long grass.':''
  return 'Yearlings at ledge '+x.h+'. Call from '+(x.h+1)+' or above. '+condition(x)+'.'
}
function climb(c,x,k,price){
  if(k<0)x.feet=x.feet.map((n,i)=>n-price[i])
  else{x.feet[k]-=price[k];x.feet[1-k]=Math.min(5,x.feet[1-k]+1)}
  x.h++;x.leads.push(k)
  c.log(moves[x.h]+' '+condition(x)+'.')
  if(x.h===7){
    c.mark('pasture','Led two young slate does up the wall of Mount Tod')
    c.xp('wild',3)
    c.log('Under the rim of the meadow a slow tide of grass is rolling down the mountain. It will be at the Horse tomorrow. You can call a doe there to carry you over the first three ledges above it.')
    if(!x.meals){c.mark('hooves','Taught the yearlings a route without a feeding stop');c.give('gem');c.log('A clear piece of quartz falls out of Coal’s coat. They have made the whole trip on the strength of their legs.')}
  }
}
export function flock(c,add,h,pitches){
  const f=c.f,y=f.dogs,x=y.herd,group='Slate yearlings'
  if(!y.ash||f.fall)return
  if(!x){
    if(h===1)add('yearlings','Teach the fawns a mountain path',{group,hours:0,hint:'Call Glass and Coal from higher ledges. They will wait between expeditions.'},()=>{
      y.herd={h:1,feet:[5,5],leads:[],meals:0}
      c.log('The two from the fire cradles have come up to your shoulder. There’s no grazing at the hive. Get them to Slippery Acre on seven, one ledge at a time. Glass likes ice, Coal likes rock. A leader takes the strain while the other rests. You can climb ahead before calling them.')
    })
    return
  }
  if(x.h===7){
    if(h===7&&!x.called)add('bleat','Call the yearlings out of the grass',{group,hours:1},()=>{
      x.called=true
      c.mark('whistle','Learned to whistle to a herd on either side of up')
      c.log('You try the seven notes of the Organ. Two heads come up through the grass. Then a hundred. Beyond the old wall the slopes are thick with slate does and every one of them is listening.\n\nYou can now call the herd on the Table from any square, even without salt. At the Horse a doe will carry the party as far as the Kettle.')
    })
    if(h===1&&f.goal!=='race'&&!f.doeRide)add('rideDoe','Ride the herd to Camp Kettle',{group,hours:2,hint:'Once per expedition. Skip to ledge four with no trail for the descent.'},()=>{
      f.doeRide=true
      while(f.path.length<4)f.path.push({route:-1,when:c.hour})
      f.style='free'
      c.move('crag4');c.log('Two old does stoop to take your weight. For the length of the ride it seems perfectly reasonable that the longest part of the horizon should hang straight down.')
    })
    return
  }
  if(h<x.h)return
  if(h>x.h){
    const route=f.path[x.h]?.route,kind=route===-1?'snow':pitches[x.h][route][1]
    const cost=skill.map((t,n)=>kind==='snow'?2:t===kind?1:kind==='air'?2:3)
    const stock=condition(x)+' · '+kind+' to '+(x.h+1)+'. '
    for(let k=0;k<2;k++){
      const far=k===0?'Glass':'Coal',other=names[1-k]
      add('call'+k,'Call '+far+' in front · ledge '+(x.h+1),{group,hint:stock+far+' spends '+cost[k]+'. '+other+' recovers one.',disabled:x.feet[k]<cost[k]?'Leader too tired.':''},()=>{
        climb(c,x,k,cost)
      })
    }
    const sum=cost.map(n=>Math.max(1,n-1))
    add('together','Call both abreast · ledge '+(x.h+1),{group,hours:0,hint:stock+'No time. Spend '+sum[0]+' and '+sum[1]+' respectively.',disabled:x.feet.some((n,i)=>n<sum[i])?'Too tired to run together.':''},()=>{
      climb(c,x,-1,sum)
    })
  }
  if(x.feet.some(n=>n<5))add('hay','Send down a feed to ledge '+x.h,{group,hours:f.food?1:5,hint:condition(x)+'. '+(f.food?'Use one packed supper.':'Gather lichens for five hours.')+' Restore all strength.'},()=>{
    if(f.food)f.food--;x.meals++;x.feet=[5,5];c.log('The little net comes back empty. The yearlings sit on their haunches for the length of a song, chewing.')
  })
}
