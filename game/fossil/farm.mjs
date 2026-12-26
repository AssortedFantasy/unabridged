// Living casts seed the three vats at Spillway Farm. A turn advances only
// with the wheel. Surplus is moved simultaneously after births and feeding.
import {foot} from './land.mjs'
import {prints} from './migrate.mjs'
export const farm='fossilFarm'
export const pools=['Head','Middle','Tail']
export const farmPlace={name:'Spillway Farm',desc:c=>c.f.weathered?'Stands of small young trees shade the old dust pits. Wax carries a tin drum on his rounds. In the long grass his cast-iron apron is rusting away.':'The three old dust pits are filling up with life. At the wheel a man in a cast-iron apron carries a little tin drum to draw the animals out. His name is Wax. He has been working this quarry since he was seven.',links:[]}
const start=()=>[
  {w:1,g:3,n:[0,0,0,0]},
  {w:2,g:2,n:[0,0,0,0]},
  {w:3,g:0,n:[0,0,0,0]},
]
export const farmInit=()=>({pool:start(),pit:-1,openBook:false,sweep:1,years:0,safe:0,breeds:[],weathered:false,tower:false})
export const strains=['Orchard bell','Diving shears','Wax ferries','Mud runners']
const stock=['fossilYoke','fossilSnip','fossilHive','fossilRunner']
export const farmItems={
  fossilYoke:{name:'Orchard bell',slot:'mount',traits:{haul:3,wild:1},desc:'A little plum tree has taken root on her shoulder. She loves you because you can reach the high branches.'},
  fossilSnip:{name:'Diving shears',slot:'offhand',traits:{blade:1,sail:2},desc:'Offer them a finger and they open out into a bronze fan with a very sharp edge.'},
  fossilHive:{name:'Wax ferries',slot:'head',traits:{rain:2,heart:1},desc:'These little yellow bees will build anything in wax if you can explain it to them clearly enough. Today, a hat.'},
  fossilRunner:{name:'Mud runners',slot:'feet',traits:{speed:2,stealth:2},desc:'They fill your shoes, keeping your feet just clear of the ground, and ask for nothing but a sight of the moon.'},
  fossilKite:{name:'Grown soot kite',slot:'mount',traits:{speed:3,sight:2},desc:'The great bird has to bank away to swallow a morsel. She knows the way to the quarry and the hill over the Cutting.'},
}
const details=[
  'Two bells and two swarms on the same ground. The little trees won’t take without help.',
  'Two hunters in deep water (3) with eels to hunt. Teach them to breathe between strokes.',
  'Three swarms on flooded ground (3). Look for tiny rafts.',
  'Two eels exposed on dry mud (0). Watch their fins.',
]
const discoveries=[
  'From a distance the wood looks as though it’s walking. Wax hoists you onto his shoulders so you can see the length of the roots knitting into the hide.',
  'The first hunter to come up is carrying an eel in each hand and blowing the water out of its lungs through the lash holes between its eyes.',
  'A handful of drowning workers build a boat round themselves. The next ones begin with oars. Wax catches one for you in the crown of his hat.',
  'You laugh at their ridiculous little knees until one of them takes a running jump and lands on the other side of the pit.',
]
const cap=(x,n)=>Math.min(n,Math.max(0,x))
const allAlive=ps=>prints.every((_,k)=>ps.some(p=>p.n[k]))
const current=(s,i)=>s===1?(i+1)%3:(i+2)%3
const format=p=>'water '+p.w+' · grass '+p.g+' · '+(p.n.map((n,k)=>n?prints[k]+' '+n:'').filter(Boolean).join(', ')||'empty')
const choose=(p,w)=>{
  const [b,h,s,e]=p.n
  return [b>=2&&s>=2,h>=2&&w===3&&e>0,s>=3&&w===3,e>=2&&!w]
}
const wheels=[[0,0,0],[1,0,-1],[-1,1,0],[0,-1,1]]
const turn=['Hold levels','Tail → Head','Head → Middle','Middle → Tail']
const hours=4
// n indexes bell, hunter, bee, eel, in that order. Predation is *after*
// births. An excess over four migrates in the selected current.
export function season(f,t){
  const newKinds=[],pits=[],drift=[]
  for(const [i,p] of f.pool.entries()){
    const w=cap(p.w+wheels[t][i],3)
    const [b,h,s,e]=p.n
    choose(p,w).forEach((v,k)=>{if(v&&!f.breeds.includes(k)&&!newKinds.includes(k))newKinds.push(k)})
    let g=cap(p.g+([1,2].includes(w)?1:-1)+(s?1:0),5)
    const n=[
      b?b+(g>=b?1:-1):0,
      h,
      s?s+(w===3?-1:g>=2?1:-1):0,
      e?e+(w>=2?1:!w?-1:0):0,
    ]
    g=Math.max(0,g-b)
    if(h){
      const prey=n[3]>=n[0]?3:0
      if(n[prey]){n[prey]--;n[1]++}
      else n[1]--
    }
    for(let k=0;k<4;k++)if(n[k]>4){
      n[k]=4; drift.push([current(f.sweep,i),k])
    }
    pits.push({w,g,n})
  }
  for(const [i,k] of drift)pits[i].n[k]=Math.min(4,pits[i].n[k]+1)
  return {pits,newKinds,steady:allAlive(pits)}
}
function trace(o){
  const n=o.newKinds.map(k=>strains[k]).join(', ')
  return o.pits.map((p,i)=>pools[i]+' '+format(p)).join('. ')+'.'+(n?' New strain — '+n+'.':'')
}
const book=[
  'A year passes in four hours of falling dust. Only the wheel turns time here. Adjust water by one depth between the indicated pits (0–3) or hold all levels. Read each forecast before you turn. One stroke can run dry or spill.',
  'Once water changes, check new strains, then grow grass. Grass (0–5) gains 1 at water 1 or 2, loses 1 otherwise. Any swarm adds another 1. Bells eat one grass each. Enough for all means a birth, hunger costs one bell. Swarms grow with two grass before grazing, dwindle otherwise and always lose one at depth 3.',
  'Eels grow at depth 2 or 3, die back at 0. After births, hunters bite the larger herd (eels win ties). They eat one and gain one or lose one to hunger. The fifth of any animal drifts with the current. No room means it swims away.',
  'Keep all four lines alive three consecutive turns without restocking to settle the farm. No time passes between wheel turns. You can always make a new pair of any lost line from its cast.',
]
export function farmScene(c){
  const f=c.f
  if(f.openBook)return [...book,...details.filter((_,k)=>!f.breeds.includes(k))].join('\n\n')
  if(f.pit!==-1)return pools[f.pit]+' · '+format(f.pool[f.pit])+'. Moving stock keeps your run. Printing fresh animals resets it.'
  return ['Year '+f.years+' · overflow '+(f.sweep===1?'Head → Middle → Tail → Head':'Head → Tail → Middle → Head')+' · '+(f.weathered?'farm settled':'all four alive '+f.safe+'/3')+' · strains '+f.breeds.length+'/4',...f.pool.map((p,i)=>pools[i]+' · '+format(p)),!f.breeds.length?'Look in the stock book for breeding conditions.':''].filter(Boolean).join('\n')
}
function openPit(c,add){
  const f=c.f,i=f.pit,p=f.pool[i]
  add('yard','Return to the wheel',{hours:0},()=>{f.pit=-1;c.log('The wheel is free.')})
  for(const [k,name] of prints.entries()){
    if(!f.casts[k])continue
    if(!p.n[k])add('birth'+k,'Cast two · '+name,{hours:1,hint:'Restock. Resets the uninterrupted run.'},()=>{
      p.n[k]=2; f.safe=0;c.log('Wax opens the mould like a book. The two halves crawl away from one another.')
    })
    if(p.n[k]){
      for(let j=0;j<3;j++)if(i!==j&&f.pool[j].n[k]<4){
        add('shift'+k+j,name+' to '+pools[j],{hours:0,group:'Move one'},()=>{
          p.n[k]--;f.pool[j].n[k]++;c.log('Wax beats out a quick step on his little drum.')
        })
      }
      if(f.breeds.includes(k)&&!c.has(stock[k]))add('keep'+k,'Raise '+strains[k],{hours:2,group:'Companions',hint:'Take one animal from this pit.'},()=>{
        p.n[k]--;c.give(stock[k]);c.log(discoveries[k]);c.xp('wild')
      })
      if(p.n[k]>=3)add('yield'+k,['Milk the bells','Trim the claws','Take the honey','Fish for eels'][k],{group:'Harvest',hint:'One group leaves the pit.'},()=>{
        p.n[k]--
        const [id,n]=[['bread',3],['ore',2],['fossilPerfume',2],['fish',3]][k]
        c.give(id,n);c.log(['You bake three loaves with the thick curd. The dry cows head for the hills.','A couple of hunters slip the pen while you gather the metal shavings.','The oldest queen takes her workers out through a gap in the veil.','They turn opaque in the pan. Wax cooks the rest for his family.'][k])
      })
    }
  }
  const dig=f.roof===1||c.trait('dig')>=2
  for(const d of [-1,1])if(cap(p.w+d,3)!==p.w)add('sluice'+(d+1),d===1?'Deepen the pit':'Drain one level',{hours:dig?1:3,group:'Earthworks',hint:'Change water now. No year passes.'},()=>{
    p.w+=d;c.log('The water eats out another ring round the wall of the pit.')
  })
}
function year(c,o){
  const f=c.f
  f.pool=o.pits;f.years++; f.safe=o.steady?Math.min(3,f.safe+1):0
  c.log('Year '+f.years+'. '+(o.steady?'All four lines survive.':'Dust drifts down through the evening light.'))
  for(const k of o.newKinds){
    f.breeds.push(k);c.xp('wild',2);c.log(discoveries[k]+' You can raise '+strains[k]+' from your stock.')
  }
  if(f.safe===3&&!f.weathered){
    f.weathered=true;c.give('coin',13);c.mark('farm','Settled a living fossil reserve')
    c.log('The inspector spends a day up to his knees in yellow mud. He comes to the fence at last and pays you out of the little bag at his waist. “It’s a farm,” he says. “The saws will have to go somewhere else.” Wax takes off the apron for the first time since you met him.')
  }
}
export function openFarm(c,add){
  const f=c.f
  if(c.at===foot&&f.casts.some(Boolean))add('farm','Follow the casts to Spillway Farm',{hint:'Raise living fossils and breed new forms.'},()=>{
    c.move(farm);c.log('In the dust pits the casts lie drying on the grass. You watch a foreleg come free of the stone.')
  })
  if(c.at!==farm)return
  if(f.pit>=0)return openPit(c,add)
  add('manual',f.openBook?'Close the stock book':'Read the stock book',{hours:0},()=>{f.openBook=!f.openBook;c.log('Wax wipes his hands on a rag.')})
  if(f.openBook)return
  roost(c,add)
  add('quit','Walk to Sawyers’ Lip',{group:'Travel'},()=>{c.move(foot);c.log('You leave Wax in charge.')})
  for(const [i,name] of pools.entries())add('pit'+i,'Tend '+name,{hours:0,group:'Stock',hint:'Introduce, move, harvest and raise animals. Change depth.'},()=>{
    f.pit=i;c.log('You step across the little stream at the gate.')
  })
  for(const [t,label] of turn.entries()){
    const o=season(f,t)
    add('flow'+t,label+' · one year',{group:'Wheel',hours,hint:trace(o)},()=>year(c,o))
  }
  add('reverse','Reverse the overflow',{hours:0,group:'Wheel'},()=>{f.sweep*=-1;c.log('All the little vanes turn about.')})
}
export function roost(c,add){
  const f=c.f
  if(!f.tower)add('hatch','Brood the soot kite’s egg',{
    disabled:!f.whole.includes(2)?'Ride five Kite tracks from the foot.':!f.all?'Bring all four lines through one migration.':!f.weathered?'Settle the farm.':'',
    hours:6,hint:'Install the great wing on the vane. Let a bird make the next move.',
  },()=>{
    f.tower=true;c.give('fossilKite');c.mark('soot','Raised the last of the soot kites')
    c.log('You fit the black feather back into the ash wing, just behind the pouch. The vane swings round. For the first time in an age the egg inside the ash is warm all the way through.\n\nWax spends his first free afternoon playing leapfrog with a bird the size of the old weighing shed. As the sun goes down she learns to keep going up. She can fly you between the quarry and the Meridian.')
  })
  if(f.tower)add('soar','Fly to the Meridian',{group:'Travel',hint:'Call the kite there to return.'},()=>{
    c.move('clock');c.log('One beat carries you across the whole breadth of the desert. Near the rails she drops something from her foot. The cast of a human toe.')
  })
}
export function returnFlight(c,add){
  if(c.at==='clock'&&c.f.tower)add('return','Fly to Spillway Farm',{group:'Soot kite'},()=>{
    c.move(farm);c.log('You circle the dust pits once, counting the new animals.')
  })
}
