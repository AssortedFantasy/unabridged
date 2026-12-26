import {letters,wind,above,arrows,neighbor,around,canBurn,life,row,marks,highSight,wingAt,unique,paces,flightReady,homeNames,grass} from './table.mjs'

export function ignite(f,i){
  f.fire[i]=life(f.land[i])
  f.drawn=f.drawn.filter(n=>n!==i)
}
export function ash(f,i){
  f.fire[i]=0
  unique(f.black,i)
  unique(f.flowers,i)
}
export function tide(f){
  if(f.freeze>0)return f.fire.slice()
  const next=f.fire.map(n=>Math.max(n-1,0))
  for(const [i,n] of f.fire.entries())if(n){
    const j=neighbor(i,wind(f))
    if(canBurn(f,j))next[j]=life(f.land[j])
  }
  return next
}
export const distance=(i,j)=>Math.abs(i%4-j%4)+Math.abs(Math.floor(i/4)-Math.floor(j/4))
function range(f,i){
  const targets=f.salt>=0?[f.salt]:f.flowers
  if(!targets.length)return 0
  return Math.min(...targets.map(n=>distance(n,i)))
}
function herd(f){
  for(const [n,i] of [...f.antelope.entries()].sort(([a],[b])=>f.calves[a]-f.calves[b])){
    // Shortest clear step to a flower. Ties favour north, east, south, west.
    const choices=[i,...around(i)].filter(j=>!f.fire[j])
    if(!choices.length)continue
    const j=choices.sort((a,b)=>range(f,a)-range(f,b))[0]
    f.antelope[n]=j
    if(f.flowers.includes(j)){
      f.flowers=f.flowers.filter(x=>x!==j)
      f.calves[n]=Math.min(2,f.calves[n]+1)
      if(f.calves[n]===2&&!f.braids.includes(n)&&!f.prong.some(x=>x[0]===n))f.prong.push([n,j])
      // Dung changes the next succession, never the current fire front.
      unique(f.taste,j)
    }else if(grass(f,j)&&!f.breaks.includes(j))f.breaks.push(j)
  }
  if(f.salt>=0&&--f.saltTime<=0)f.salt=-1
}
export function pulse(c){
  const f=c.f,next=tide(f),old=f.fire
  f.fire=next
  for(let i=0;i<12;i++){
    if(old[i]&&!next[i])ash(f,i)
    if(!old[i]&&next[i])f.drawn=f.drawn.filter(j=>j!==i)
  }
  if(f.freeze>0)f.freeze--
  f.handFire=-1;herd(f)
  f.beat=(f.beat+1)%12
}
export function heat(c,i){
  if(c.f.fire[i]&&!c.f.wetStep){
    const dmg=Math.max(0,3-c.trait('fire')-(c.f.homes[2]===-2?1:0))
    if(dmg){c.hurt(dmg);c.log('Your boot comes down in the flames. Lost '+dmg+' health. Step clear, douse the fire with water or pull Tin’s cord.')}
  }
  c.f.wetStep=false
}
export function map(c,at=-1){
  const f=c.f
  const grid=row(f.land.map((k,i)=>(i===at?'•':'')+letters[i]+(f.fire[i]?'!'+f.fire[i]:wingAt(f,i)>=0?'⌂':f.black.includes(i)?(f.flowers.includes(i)?'*':'–'):marks[k]+(f.breaks.includes(i)?'|':''))))
  const gales=Array.from({length:highSight(c)?6:3},(_,n)=>arrows[wind(f,n)]).join(' ')
  const spread=tide(f).map((n,i)=>n&&!f.fire[i]?letters[i]:'').join('')
  const sky=flightReady(f)?'  Wood '+letters[above(f)]+' → '+letters[above(f,1)]+' → '+letters[above(f,2)]+'.':''
  return grid+'\nWind now → later '+gales+'.'+(f.freeze>0?' Fire held for '+f.freeze+' watches.':'')+(spread?' Next fire at '+spread+'.':'')+sky
}
export function animals(f){
  const where=f.antelope.map((i,n)=>paces[n]+' '+letters[i]+' ('+f.calves[n]+'/2)').join(' · ')
  const sheds=f.prong.map(([n,i])=>paces[n]+' at '+letters[i]).join(', ')
  return where+(sheds?'. Shed antler · '+sheds:'')+(f.salt>=0?'. Salt at '+letters[f.salt]+' for '+f.saltTime+' watches.':'')
}
export function legend(c){
  c.log('The Table reads west to east. ABCD north, EFGH middle, IJKL south. Your place has a dot. Wind blows TOWARD its letter. The arrows by the Wood show where it will drift over the next two watches.\n\np sail pine · u cup fir · t tar larch · c flute cedar · g grass · ~ spring · | firebreak · ! watches of fire left · * fire flowers · – plain ash · ⌂ settlement.\n\nA step, a fire watch, a launch or a flight leg lets fire run one square downwind. Grass burns once, larch three times, other trees twice. Fire cannot cross wet ground, a break, a settlement or ash. End a ground watch in fire and lose 3 health less Fire protection. Other work, resting and time away leave the front alone.')
}
export function refresh(f){
  for(let i=0;i<12;i++){
    // A browsed burn brings cup firs. Other burnt stands return as grass.
    if(f.fire[i]||f.black.includes(i))f.land[i]=f.taste.includes(i)?1:4

  }
  // Tin tends a nursery by the spring. There is always a way up.
  const nursery=[9,4,5,10,6,0,1,2,3,7,11].find(i=>!coldNext(f,i))
  if(nursery!=null&&f.land[nursery]===4)f.land[nursery]=0
  f.year++
  f.fire.fill(0);f.freeze=0

  f.black=[];f.breaks=[];f.taste=[];f.flowers=[];f.drawn=[];f.holds=[];f.watched=[]
  f.jug=2;f.salt=-1
}
const coldNext=(f,i)=>f.land[i]===5||wingAt(f,i)>=0
export const safety=(f,i)=>wingAt(f,i)>=0?homeNames[wingAt(f,i)]:f.land[i]===5?'spring':f.breaks.includes(i)?'firebreak':f.black.includes(i)?'ash':''
export const wildlifeHere=(f,i)=>f.antelope.map((j,n)=>j===i?paces[n]:'').filter(Boolean)
export function beasts(c,add,i){
  const f=c.f,group='Slate does'
  const found=wildlifeHere(f,i)
  if(c.done('crag:whistle'))add('whistle','Whistle the seven notes',{group,hours:0,hint:'Guide every doe here for six watches without salt. Track the herd.'},()=>{
    f.tracking=true;f.salt=i;f.saltTime=6
    c.log('The grass bends uphill in three places. The does are coming to the call you learned on Mount Tod.')
  })
  if(found.length||f.tracking||f.prong.some(x=>x[1]===i)){
    const fed=f.calves.reduce((a,b)=>a+b)
    add('herd',f.tracking?'Fold the tracking sheet':'Track the three does',{group,hours:0,hint:'Watch their diet and movements on the Table.'},()=>{
      f.tracking=!f.tracking
      c.log(!f.tracking?'You roll up the skin.':'The does walk one square per watch toward the nearest fire flower, eating it on arrival. North first in a tie, then east, south, west. Fire blocks them. Their pellets bring cup firs after rain. They crop grass to a firebreak wherever they stand. Hungry does get first pick. Each sheds a fork after two flowers. Tin wants one of each.\n\n'+animals(f))
    })
    if(f.tracking){
      const salt=c.has('salt')
      add('lick',salt?'Lay out a salt lick':'Rub sweat on a stone',{group,hours:salt?0:1,cost:salt?{salt:1}:{},hint:'The whole herd steers here for '+(salt?6:3)+' watches, ignoring flowers at a distance.'},()=>{
        f.salt=i;f.saltTime=salt?6:3;c.log('Already the blue nostrils have turned your way.')
      })
      add('off','Scatter the lick',{group,hours:0,disabled:f.salt>=0?'':'No lure down.'},()=>{f.salt=-1;c.log('The wind clears the salt.')})
    }
    if(found.length&&!f.studied.includes(i))add('study','Draw the does at '+letters[i],{group,hours:1,hint:'Three different grounds teach you to call a doe.'},()=>{
      f.studied.push(i);c.xp('wild')
      c.log(f.studied.length===1?'The old does have a complete set of new legs tucked against the belly. Then one of the little legs kicks. A joey lifts her head.':f.studied.length===2?'A breeze makes the skirts of fur fly open. The joeys can reach out to pick flowers as their mothers walk.':f.studied.length===3?'Brief calls her joey with a series of soft ticks. You try with your thumbnail against your teeth. All three heads come up. You can call them at the Calving Stone.':'You catch the shape of the earth in the thin strong lines of their legs.')
    })
    for(const [n,j] of f.prong)if(j===i)add('pick'+n,'Collect '+paces[n]+'’s shed fork',{group,hours:0},()=>{
      f.prong=f.prong.filter(x=>x[0]!==n);f.braids.push(n);c.xp('wild',2)
      c.log('A new ring of green horn under the old. '+f.braids.length+' of three forks for Tin at the ladder.')
    })
    if(found.length&&c.state.bag.wildsCamera&&c.state.bag.wildsPlate&&!f.camera.includes(i))add('photo','Photograph the does',{group,cost:{wildsPlate:1},hint:'A field record. Deliver to the Hartwood Collection for 6 coin.'},()=>{
      f.camera.push(i);f.photos=(f.photos||0)+1
      c.log('The glass is still warm when the feet come clear. You can see every root below the thin stone.')
    })
    if(i===11&&f.studied.length>=3&&found.length===3&&!f.birth)add('birth','Call the young out of their pouches',{group,hours:2,disabled:fed<3?'The herd needs '+(3-fed)+' more fire flowers.':'',hint:'The first naming in seven dry years.'},()=>{
      f.birth=true;c.xp('heart',3);c.mark('calves','Called the slate fawns out on the Calving Stone')
      c.log('You wait a long time after the third tick. Step by step the young climb down and stand on their own weight for the first time. On the Table beneath them three blank names turn dark. One is your own.\n\nNow you can ride a doe between any two members of the herd in a single watch.')
    })
  }
}
