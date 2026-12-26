import {works} from '../wright/local.mjs'
// A season is a hydraulic trial, not a clock. Reports persist as food,
// fen, orchard, drought, flood. The lock game reads fen and food only.
const hamlets=['Quill','Mutton','Dolly','Furze','Jack','Doon']
const crops=[
 // name, preferred head at thaw/rain/heat, take, upper slack, pay, item, scene
 ['paddy',[6,4,3],2,2,2,'bread','In winter the stubble will be full of small wild horses hunting the spilled grain.'],
 ['cedar',[4,4,3],1,4,1,'wood','The first new roots make a comb for the mud, fine as a fringe of lashes.'],
 ['flax',[4,2,1],1,1,3,'cloth','They take the fibres out of the water all together. A field of women with a field of long pale hair.'],
 ['date',[3,3,2],1,3,3,'herb','The dates are yellow and so crisp your teeth ring when you bite them.'],
 ['lotus',[2,1,1],1,1,2,'fish','Little green boats with a maroon eye in the bottom. In summer each will be a plate for a wedding.'],
 ['oats',[3,2,1],1,2,1,'bread','All the horses in the village spend the night leaning hard against the fences.'],
 ['musk pear',[4,3,2],2,1,5,'oil','They extract the oil by hand. For the next three months you can tell a picker from fifteen yards away.'],
 ['fallow',[0,0,0],0,99,0,null,'The plain is coming up in wild marigolds.']
]
const climate=[
 ['Ordinary year',[15,10,6],'The pools in the hair roots fill and empty as regularly as ladles at a soup kitchen.'],
 ['Dust year',[11,8,4],'A wind blows out of those holes you took to be caves. It has been days since you saw either horn.'],
 ['Melt year',[18,13,8],'On the terraces at the height of the cheek the children have taken to swimming in the streets.']
]
const home=[0,1,2,3,4,5]
export const fieldInit=()=>({year:0,bank:0,west:[9,5,2],cuts:[0,0],pumps:false,crop:[...home],lastSale:home.map(()=>null),plot:-1,cycles:0})
const cuts=x=>x===0?'straight':x>0?x+' west':-x+' east'
const fields=f=>climate[f.year][1].map((v,i)=>v+(i-1)*f.bank+(f.pumps?2:0)+(f.secondSun?1:0))
export function runoff(f){
  const supply=fields(f),water=hamlets.map(()=>[]),marsh=[]
  for(let t=0;t<3;t++){
    let w=Math.min(f.west[t],supply[t]),streams=[w,supply[t]-w]
    for(let row=0;row<3;row++){
      streams=streams.map((n,x)=>{
        const p=row*2+x
        water[p].push(n)
        return Math.max(0,n-crops[f.crop[p]][2])
      })
      if(row===2)break
      const flow=Math.max(-streams[0],Math.min(streams[1],f.cuts[row]))
      streams[0]+=flow;streams[1]-=flow
    }
    marsh.push(streams[0]+streams[1])
  }
  const cropsOK=water.map((flow,j)=>{
    const [,needs,,slack]=crops[f.crop[j]]
    return flow.map((v,i)=>v<needs[i]?'−':v>needs[i]+slack?'+':'·').join('')
  })
  const ripe=f.crop.map((k,j)=>k!==7&&cropsOK[j]==='···')
  const fen=marsh.every(n=>n>=1&&n<=7)
  const count=ripe.filter(Boolean).length
  // Each hamlet buys a fresh rotation. A failed crop cannot refresh
  // demand. Repeat crops still feed the town and supply field samples.
  const pay=f.crop.map((k,j)=>f.lastSale[j]===k?0:crops[k][4])
  const profit=pay.reduce((n,v,j)=>n+(ripe[j]?v:0),0)
  return {supply,water,marsh,cropsOK,ripe,fen,count,profit,pay}
}
const fit=([,v,t,s])=>s===99?'Passes all water.':'Needs '+v.join('/')+' to '+v.map(x=>x+s).join('/')+'. Takes '+t+'.'
const line=(f,r,j)=>hamlets[j]+' · '+crops[f.crop[j]][0]+' '+r.water[j].join('/')+' '+(f.crop[j]===7?'resting':r.ripe[j]?r.pay[j]?'ripe':'ripe · store full':r.cropsOK[j])
const verdict=r=>r.count+'/6 plots · '+r.profit+' silver · Marsh '+r.marsh.join('/')+(r.fen?' clear':' needs 1–7')
export function fieldScene(c){
  const f=c.f,r=runoff(f),j=f.plot
  if(j>=0)return line(f,r,j)+'. The old crop is '+crops[home[j]][0]+'. A trial variety must still grow in all three seasons. Diversions apply even to a lost crop.'
  return climate[f.year][0]+'. Thaw / rain / heat supply '+r.supply.join('/')+'. Send west '+f.west.join('/')+' at most and the rest east. Bank '+f.bank+' from thaw to heat. Lift '+(f.pumps?'on':'off')+'.\n\n'+
   [0,2,4].map((j,i)=>line(f,r,j)+'  |  '+line(f,r,j+1)+(i<2?'  →  '+cuts(f.cuts[i]):'')).join('\n')+
   '\n\n'+verdict(r)+'. Read down each bank. − too dry, + too wet. '+(f.cycles?'A full store only gives samples. Harvest a different crop or leave the plot fallow for a year to sell there again.':'Try to ripen all six old crops and keep the marsh alive.')
}
export function fieldActions(c,add){
  const f=c.f,r=runoff(f),j=f.plot
  if(j>=0){
    crops.forEach((crop,k)=>{
      const alt=runoff({...f,crop:f.crop.map((v,i)=>i===j?k:v)})
      add('plant'+k,crop[0]+(home[j]===k?' · old crop':'')+' · '+(k===7?'rest the plot':alt.pay[j]?alt.pay[j]+' silver':'store full'),{group:hamlets[j],hours:0,hint:fit(crop)+' '+verdict(alt)},()=>{
        f.crop[j]=k;f.plot=-1;c.log('You mark '+crop[0]+' on the allotment board. '+crop[6])
      })
    })
    return
  }
  function turn(id,label,hint,changes,group='Cut and carry'){
    const next=runoff({...f,...changes})
    add(id,label,{hours:0,group,hint:hint+' '+verdict(next)},()=>{
      Object.assign(f,changes);c.log('The water on the model settles. '+verdict(next)+'.')
    })
  }
  add('crop','Take the fields through a year',{hours:5-works(c,'garden'),group:'Dew terraces',hint:r.profit+' silver and one sample of each ripe variety. Each hamlet buys a different crop next year or rests a year fallow.'},()=>{
    f.cycles++
    f.crop.forEach((k,i)=>{if(k===7||r.ripe[i])f.lastSale[i]=k})
    if(r.profit)c.give('coin',r.profit)
    const won=[...new Set(f.crop.filter((_,i)=>r.ripe[i]))]
    for(const k of won)c.give(crops[k][5])
    c.log('At daybreak the shadows of the children are long as grown men. By noon the fields have aged a summer. '+(won.length?c.pick(won.map(k=>crops[k][6])):'The millstones stand still.')+' '+verdict(r)+'.')
    if(r.count>=4&&!f.food){
      f.food=true;c.mark('harvest','Fed the terrace towns');c.xp('wild',2)
      c.log('Mayor Pol fixes a spoon to the door of every house. From now on you can eat at any table in the rice country. A grain barge is ready on the stair.')
    }
    if(r.fen&&r.count>=3&&!f.fen){
      f.fen=true;c.mark('marsh','Brought back the fen runners');c.xp('wild',2)
      c.log('The first runner in two generations is a bird with such large feet the nest has split open. Its parents have moved the twigs over it like a tent. The marsh will feed two extra measures to the locks.')
    }
    if(r.count===6&&f.crop.every((k,i)=>k===home[i])&&!f.orchard){
      f.orchard=true;c.mark('roots','Kept all six ancestral crops');c.give('oxSeed')
      c.log('Old Doon comes limping across the palm bridge to Furze. The two villages have finally agreed to a wedding. The dowry comes in a creased envelope, twelve generations of oats folded into a single seed.')
    }
    if(f.year&&r.fen&&r.count>=5){
      const key=f.year===1?'dust':'melt'
      if(!f[key]){
        f[key]=true;c.mark(key,'Kept five harvests in a '+climate[f.year][0].toLowerCase());c.give('gem')
        c.log(f.year===1?'When Pol takes down the yellow flag a pair of doves flies out of a fold. They have lived in there since the last dry year.':'The lowest cottages stand on stilts now. A little brass plaque above each front step gives the high-water mark. Somebody has had to add a short mast to the schoolhouse.')
      }
    }
  })
  add('climate','Next trial · '+climate[(f.year+1)%3][0],{hours:0,group:'Dew terraces',hint:'Keep gates and planting. Extra prize for five crops and a living marsh in dust or melt.'},()=>{
    f.year=(f.year+1)%3;c.log(climate[f.year][2])
  })
  add('fieldbook','Walk the banks with Pol',{hours:0,group:'Dew terraces',hint:'How to read the model.'},()=>{
    c.log('“See those grey hairs? Measure from one to the next. That’s how far a year can run before it stops. You can plant, reap, have tea and plant again. Don’t take your good boots.”\n\nFor each season, reserve water first, divide at the head, then each plot takes its share and passes the rest down. The numbered cuts move what they can across the slope after a row. Each plot wants the total passing its gate within range before it takes water. Whatever passes the last two feeds the marsh. Four plots feed the towns. Three plus a healthy marsh bring back the runners.')
  })
  ;['thaw','rain','heat'].forEach((t,i)=>{
    for(const a of [-1,1]){
      const v=f.west[i]+a
      if(v<0||v>20)continue
      turn('west'+i+(a>0?'up':'down'),t+' west → '+v,'All remaining flow goes east.',{west:f.west.map((x,k)=>i===k?v:x)},'Head gates')
    }
  })
  turn('bank','Bank '+((f.bank+1)%6)+' for heat','Shift 0–5 measures from thaw.',{bank:(f.bank+1)%6})
  f.cuts.forEach((v,i)=>turn('cut'+i,(i?'Lower':'Upper')+' cut → '+cuts(v===2?-2:v+1),'Cycle from 2 east to 2 west.',{cuts:f.cuts.map((x,k)=>k===i?v===2?-2:v+1:x)}))
  if(f.motors[1])turn('pump',(f.pumps?'Stop':'Start')+' the elevator','Adds two to each season.',{pumps:!f.pumps})
  else add('pump','Pump two extra per season',{disabled:'Fit the dew elevator at Vel’s.',group:'Cut and carry'},()=>c.log('The blades turn.'))
  if(f.parishes?.[5]===5)turn('mirrorWater',f.secondSun?'Shade the second sun':'Use the second sun','The mirror adds one to each season.',{secondSun:!f.secondSun})
  hamlets.forEach((h,i)=>add('plot'+i,h+' · '+crops[f.crop[i]][0],{group:'Planting',hours:0,hint:fit(crops[f.crop[i]])},()=>{
    f.plot=i;c.log('You walk into '+h+' under a silk banner sewn with the image of a '+['porcupine','sheep','spinning doll','gorse bush','knave','girl in a red hat'][i]+'.')
  }))
  if(f.food&&c.hp<c.maxHp)add('rice','Take a bowl of rice',{group:'Dew terraces'},()=>{c.heal(8);c.log('A smear of hot pepper and a fan of salted leaves. You can feel your ears again.')})
}
