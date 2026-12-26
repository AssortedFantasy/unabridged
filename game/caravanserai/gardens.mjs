import {name,menu} from './cliff.mjs'

const beds=['Oyster Shelf','Bat Parliament','Red Foot']
const stage=n=>['dust','tacky mud','mud','shallows','pool','deep pool','full pool'][n]
const outlets=['retain all','share west','share east','spill all to lake']
const words=[
  ['Oyster hatch','Keep 4 or more here for two consecutive runs. The young shellfish clean the lake water.'],
  ['Moth flight','Fall from 4 or more to 1–3 in one run. Bats wait for the larval tunnels to open.'],
  ['Red rushes','Rise from dust to 2–4 in one run with bees on the cliff. Or hand-pollinate the wet rushes.']
]
export function forecast(f,w,line=f.line){
  const old=f.pool
  const pool=old.map((n,i)=>Math.max(0,n-(f.mats[i]?0:1)))
  const j=line[2]-7
  let spill=0
  if(f.valve[j]===3)spill=w
  else if(f.valve[j]){
    const k=j+(f.valve[j]===1?-1:1)
    pool[k]+=Math.floor(w/2)
    pool[j]+=Math.ceil(w/2)
  }else pool[j]+=w
  for(let i=0;i<3;i++){
    spill+=Math.max(0,pool[i]-6);pool[i]=Math.min(pool[i],6)
  }
  const events=[old[0]>=4&&pool[0]>=4,old[1]>=4&&pool[1]>0&&pool[1]<=3,!!f.moved.bees&&old[2]===0&&pool[2]>=2&&pool[2]<=4]
  const flight=f.life.every((v,i)=>v||events[i])&&pool[0]>=4&&pool[1]>=1&&pool[1]<=3&&pool[2]>=2&&pool[2]<=4
  return {pool,events,flight,spill}
}
export function changeText(f,p){
  const changes=p.events.flatMap((v,i)=>v&&!f.life[i]?[words[i][0]]:[])
  return 'Gardens west to east · '+f.pool.join('/')+' → '+p.pool.join('/')+(p.spill?' · '+p.spill+' to lake':'')+
    (changes.length?' · '+changes.join(', '):'')+(p.flight?' · spoonbills land':'')+'.'
}
function wake(c,i){
  const f=c.f
  f.life[i]=true
  c.xp('wild',2)
  if(i===0){
    c.log('The pavement moves. First one lid lifts, then a dozen, then the whole bed of the pool opens like a book. Oyster spat have lain in the dry shells all these years. Their work will clear the upper layer of the Sound.')
    c.mark('oysters','Woke a bed of fossil oysters');c.give('caravanseraiShell')
  }else if(i===1){
    c.log('The moths pull themselves out of the dark with trembling wet wings. A silence goes along the long roof under the cliff. Then bat after bat falls upwards into the evening. You find a fallen spider lantern in the dust.')
    c.mark('flight','Fed the parliament of bats');c.give('caravanseraiGlow')
  }else{
    c.log('The salt rim round the little pool turns red. You run a finger along the edge. Each pinprick of blood is a perfect six-petalled flower. In an hour there are stems stout enough for cordage. Two more lengths for the Long Drop.')
    c.mark('rush','Raised a crop on the bare face of the earth')
  }
}
export function irrigate(c,w){
  const f=c.f,p=forecast(f,w)
  c.log(changeText(f,p))
  f.pool=p.pool
  // A fresh lens on the brine carries a boat through the rough water.
  f.lens=Math.min(9,f.lens+p.spill)
  for(let i=0;i<3;i++)if(p.events[i]&&!f.life[i])wake(c,i)
  if(p.flight){
    f.honey=true
    if(!f.colony){
      f.colony=true;c.mark('colony','Brought the cloud of spoons home to the cliff')
      c.give('caravanseraiPlume');c.xp('wild',3)
      c.log('A flock like another country coming over the rim. Pink birds settle shoulder to shoulder on the three ledges. Some take the red rushes in their bills, some the moths, some broken shell for grit. For a little while, at noon, you have a perfectly round shadow on the lake.\n\nA long pink plume drops at your feet. On Tin Beach the pilots have a name for the shadow. They call it the road.')
    }
  }
}
export function gardenText(f){
  return 'Every haul dries each garden by one first, then tips ballast at the lowest wheel. The pools hold six each. Overflow feeds the fresh lens on the Sound ('+f.lens+'/9). Only a haul can bring wildlife.\n\n'+
    beds.map((bed,i)=>bed+' · '+f.pool[i]+'/6 '+stage(f.pool[i])+' · '+outlets[f.valve[i]]+(f.mats[i]?' · lined':'')+'\n'+words[i][0]+(f.life[i]?' established.':' · '+words[i][1])).join('\n\n')+
    '\n\n'+(f.colony?'The spoonbills feed here. Restore the landing levels on another haul to gather more honey.':'To call the spoonbills, establish all three kinds of life, then finish a haul with west 4–6, middle 1–3, east 2–4. The last hatch can coincide with the landing.')
}
export function gardens(c,add,i){
  const f=c.f,k=i-7
  if(k>=0&&k<=2){
    const group=name(i)
    for(let v=0;v<4;v++)if(v!==f.valve[k]&&!(v===1&&!k)&&!(v===2&&k===2))
      add('valve'+v,'Set spillway · '+outlets[v],{group,hint:v===3?'Bypass this garden.':v?'Sends half the arriving ballast, rounded down.':'Keep the whole flow until the pool overflows.'},()=>{
        f.valve[k]=v;c.log('You set a long tile on its edge and pack the joint with black clay. '+name(i)+' will '+outlets[v]+'.')
      })
    add('linePool',f.mats[k]?'Pull up the reed mat':'Cover the water with a reed mat',{group,hours:2,hint:f.mats[k]?'Water recedes one on every run.':'Stop evaporation here until removed. Use even in a dry pool.'},()=>{
      f.mats[k]=!f.mats[k];c.log(f.mats[k]?'A green lid falls over the pool. The frogs get the first look at the workmanship.':'You roll the mat up for the winter. A whole family of beetles comes out.')
    })
    if(f.pool[k])add('drain','Drain the pool to the lake',{group,hint:'Empty this pool. Adds '+f.pool[k]+' to the fresh lens, up to 9. No hatch.'},()=>{
      f.lens=Math.min(9,f.lens+f.pool[k]);f.pool[k]=0;c.log('Water falls out into space. Halfway down it bursts into a shower of diamonds. The wet rock dries white.')
    })
    if(k===2&&!f.life[2])add('brush','Hand-pollinate the rushes',{group,hours:c.rank('wild')>=3?1:4,disabled:f.pool[2]<2||f.pool[2]>4?'Need 2–4 water in this garden':'',hint:'Replace the wild bees. This also works after a slow rise.'},()=>{wake(c,2)})
    if(f.honey)add('comb','Lift a comb of cliff honey',{group,hint:'Once per spoonbill landing. Two combs, good for eight health each.'},()=>{
      f.honey=false;c.give('caravanseraiHoney',2);c.log('The cut edge runs clear as water. Then the light catches it and it turns to gold.')
    })
  }else if(i!==10)menu(c,add,'reach','Find the garden sluices','','Walk down to Oyster Shelf, Bat Parliament or Red Foot. Open the gardens there to set spillways and cover pools.')
}
