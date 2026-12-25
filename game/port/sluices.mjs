import {food,work,friend,move,bond,money} from './town.mjs'
import {companion} from './faces.mjs'
import {weather} from '../weather/climate.mjs'

// Salt follows the water to the next bed. The brine at the outlet can be
// sold. Crops are judged at each of three dawns, even on the opposite shore.
// When the farm is idle the simulation takes no time.
const names=['North field','Brick field','The Acre']
const crop={
  peas:['Red vetch',2,3,2,'portGrain',5,'Under a hard dry shell the first seeds are very tender. A line of little white scars on the inside of your thumbnail.'],
  fen:['Blue madder',1,2,1,'portDye',3,'Three rinses and already the little pit is a brilliant blue. You have stained two unwary feet.'],
  reed:['Salt reed',0,5,4,'portMat',3,'Half the labour is getting the stalks clean. Even when laid up for the year the polished stems can put a thorn under a finger.']
}
export const beds=()=>[3,2,1].map(s=>({s,w:0,key:'',n:0,good:0}))
const more=(c)=>1+Number(companion(c,'field'))+Number(work(c,'wild','dig')>=4)
function detail(b){
  const type=crop[b.key]
  return 'water '+b.w+' · salt '+b.s+(type?' · '+type[0]+' '+(b.n===3?'ready':b.n+'/3 days')+', '+b.good+' good':' · fallow')
}
const nextSky=(c,h)=>weather(c,'sun',h)
export function rows(c){
  const f=c.f
  const w=nextSky(c,(Math.floor(c.hour/24)+1)*24)
  return 'Next dawn · '+w.kind+'. Check water and salt first. Then '+(w.wet?'rain adds one water.':w.heat?'lose two water.':'lose one water.')+' Head tank '+f.tank+'/9 · brine '+f.brine+'.\n'+f.pans.map((b,i)=>names[i]+' · '+detail(b)).join('\n')
}
export function dawn(c,from,to){
  const f=c.f
  if(!f.farm)return
  // Even after a long absence only the first three dawns can still affect a crop.
  const end=Math.floor(to/24)
  for(let d=Math.floor(from/24)+1;d<=end;d++){
    const w=nextSky(c,d*24)
    for(const b of f.pans){
      if(b.key&&b.n<3){
        const [,lo,hi,max]=crop[b.key]
        if(b.w>=lo&&b.w<=hi&&b.s<=max)b.good++
        b.n++
        if(b.n===3&&c.at==='portField')c.log('The last of the three farm dawns. The '+crop[b.key][0].toLowerCase()+' can be cut now.')
      }
      b.w=Math.max(0,Math.min(5,b.w+(w.wet?1:w.heat?-2:-1)))
    }
    f.tank=Math.min(9,f.tank+1+Number(f.garden==='open'))
  }
}
function harvest(c,b,i){
  const f=c.f,[name,,,,id,n,line]=crop[b.key]
  const count=Math.floor(n*b.good/3)
  if(count){
    c.give(id,count)
    c.xp('wild',b.good)
    f.bales+=count
    bond(f,'oro')
    c.log(line+' Yield '+count+' × '+c.item(id).name+'.')
    if(b.good===3&&!f.fine.includes(b.key)){
      f.fine.push(b.key)
      if(f.fine.length===3){
        c.mark('field','Raised a full crop of every colour in the White Quarter')
        c.give('portHoe')
        c.log('Oro brings you a hoof of iron on the end of a six-foot stick. “My mother could turn over a whole field with this before you or I had our trousers on.”')
      }
    }
  }else c.log('The '+name+' has gone woody. The goats will not touch it. You put the dry stalks back on the ground.')
  if(b.key==='reed')b.s=Math.max(0,b.s-b.good)
  b.key=''
  b.good=0
  b.n=0
}
export function field(c,add){
  const f=c.f
  const act=(id,label,opts,fn)=>add(id,label,{group:'Sluice house',...opts},fn)
  if(!f.farm){
    act('rentfield','Borrow the three strips',{hint:'Three dawns to mature. The tenant supplies all seed. No fee.'},()=>{
      f.farm=true
      c.log('Oro draws three little boxes in the ground. “Water down from the head tank, north to south. Brine at the tail. Crop first thing in the morning. If you’re on the other side of the world we’ll leave it standing for you.”')
    })
    return
  }
  act('lift','Lift water into the tank',{hours:2,hint:'Add '+(1+more(c))+' water. Capacity 9.',disabled:f.tank>=9?'Full':undefined},()=>{
    f.tank=Math.min(9,f.tank+1+more(c))
    c.log('The treadle is wet. Each time you lose your step the water loses a little of its head. '+f.tank+' in the tank.')
  })
  if(f.brine)act('pan','Scrape the salt crust',{hours:2,hint:'Take up to four salt from the tail pan.'},()=>{
    const n=Math.min(4,f.brine)
    c.give('salt',n)
    f.brine-=n
    c.log('You rake out '+n+' measures of rough pink salt. There are tiny claws like commas in the bottom of the pan.')
  })
  for(const [i,b]of f.pans.entries()){
    if(i!==f.strip)act('strip'+i,'Walk to '+names[i],{hours:0,hint:detail(b)},()=>{
      f.strip=i
      c.log(names[i]+' · '+detail(b)+'.')
    })
  }
  const i=f.strip,b=f.pans[i],next=f.pans[i+1]
  const cmd=(k,label,hint,fn,disabled)=>add(k,label,{group:names[i],hint,disabled},fn)
  cmd('wet','Water '+names[i],'Spend one tank water. Add two water to this strip, up to 5.',()=>{
    f.tank--
    b.w=Math.min(5,b.w+2)
    c.log('A low hiss of water entering the dry ground. '+detail(b)+'.')
  },!f.tank?'Fill the tank.':b.w>=5?'Saturated.':undefined)
  cmd('drain','Run the water downhill','Send up to two water and one salt to '+(next?names[i+1]:'the brine pan')+'.',()=>{
    const n=Math.min(2,b.w),s=Math.min(1,b.s)
    if(next){next.w=Math.min(5,next.w+n);next.s+=s}
    else f.brine+=s
    b.w-=n
    b.s-=s
    c.log('You lift the shutter at the foot of the strip. Two little tongues of brown water meet in the ditch.')
  },!b.w?'No water yet.':undefined)
  if(!b.key){
    for(const [id,[title,lo,hi,salt]]of Object.entries(crop))cmd('sow'+id,'Sow '+title,'At dawn · water '+lo+'–'+hi+', salt at most '+salt+'.'+(id==='reed'?' Each good day removes a salt at harvest.':''),()=>{
      b.key=id
      c.log('You walk out to the far end by the dry path and come back in short rows. '+title+' sown.')
    })
  }else if(b.n===3)cmd('cutcrop','Cut '+crop[b.key][0],'Better yield for each good day.',()=>harvest(c,b,i))
  if(f.garden)return
  act('dike','Rebuild the public weir',{cost:{portMat:2,wood:2},hours:5,hint:'Extra tank water each day. The Tor family can keep its holdings. Ends negotiations with the salt buyers.'},()=>{
    f.garden='open'
    c.mark('weir','Brought fresh water back to the White Quarter')
    c.xp('craft',3)
    bond(f,'lio',3)
    move(f,'hand',2)
    c.log('At the top of the bank a little trickle runs down the wrong side. Lio waits until there is water in both branches and then sits in it in his good clothes. “You know what this place smelled like? Onions.”')
  })
  act('lease','Lease the outlet for salt',{hours:3,hint:'Earn 20 coin. Vetch costs more west of the Strait. The Tor family loses grazing rights. Private strips remain yours.'},()=>{
    f.garden='dry'
    move(f,'keel',3)
    bond(f,'lio',-2)
    c.mark('salt','Sold the common outlet to the salt buyers')
    money(c,20,'The new men put a post at the foot of the marsh and a little brass bell where they want the road to go. There is a space between the palings where a goat can still come in.')
  })
}

