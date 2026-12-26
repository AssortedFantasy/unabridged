import {houses} from './houses.mjs'
import {routes,docks} from './timetable.mjs'

const neighbours=(f,dock)=>Object.keys(f.houses).map(Number).filter(i=>routes[f.houses[i]].dock===dock)
export const works=f=>Object.keys(f.projects).length
export const addressBook=f=>Object.entries(docks).map(([k,n])=>{
  const ns=neighbours(f,Number(k))
  return ns.length?n+' · '+ns.map(i=>houses[i].name+(f.projects[i]?' ✓':'')).join(', '):''
}).filter(Boolean).join(' / ')
export function preview(f,i,d){
  const shop=jobs[i],helper=shop.need
  if(f.festival)return ''
  const together=neighbours(f,d).includes(helper)||routes[f.book[helper]]?.dock===d
  const help=houses[helper].name
  return shop.benefit+' '+(together?help+' provides free supplies here.':'Free supplies if '+help+' lands here.')
}
export function ward(c){
  const f=c.f,n=neighbours(f,f.p)
  if(!n.length)return ''
  return f.ward!=null?houses[f.ward].life[f.p/4]+' '+(f.projects[f.ward]?jobs[f.ward].benefit:jobs[f.ward].request):
    'New neighbours at '+docks[f.p]+' · '+n.map(i=>houses[i].name+(f.projects[i]?' ✓':'')).join(', ')+'.'
}
export const products={
  glacierBoots:{name:'Sounding boots',slot:'feet',traits:{dig:2,warmth:2},tags:'leather boot',desc:'Fur on the inside and little iron hammers sewn under the soles. A mountain guide can hear every step.'},
  glacierLens:{name:'Long yellow spectacles',slot:'head',traits:{focus:2,sight:2},tags:'glass',desc:'The whole world looks like the first day of harvest.'},
  glacierWire:{name:'Cold drawn steel',tags:'steel metal material',value:7,desc:'Braided threads of steel. File into two pitons at Mount Tod.'},
  glacierOrange:{name:'Pocket sun',tags:'orange fruit food spice',value:4,desc:'A small orange. It lives on the heat of your hand.'}
}
// Optional supplies can be furnished by a neighbour. If the houses landed
// apart, the shore road can bring in a contractor or the player can donate.
const jobs=[
  {
    request:'There is a woman who calls for help every time the pool freezes over. The attendant says the reflection in the floor of the bath must be a skylight. She needs someone to go through it.',
    task:'Go down through the floor',need:4,item:'herb',benefit:'A hot bath fully heals you in an hour.',
    helper:'The surgeon fills your lungs with something which tastes of chicken broth.',
    done:'A short swim and you come up in a long bright room with a pink wall at one end. The laundress is trapped in there with a stack of towels five years high. You come up together, pulling the skylight away after you. Hot water floods through.',
    run(c,offer){offer('Take the hot bath','Restore all health.',{},()=>{c.heal(c.maxHp);c.log('The water climbs up the back of your neck like a bashful cat.')})}
  },
  {
    request:'You can eat the little oranges, but you have to take your gloves off and hold one for a whole hour. The gardener is looking for a way to store sunlight in the pith.',
    task:'Light the orchard from below',need:7,item:'oil',benefit:'Harvest pocket suns and bread once a day.',
    helper:'The cable men leave the iron sun here overnight.',
    done:'You take an orange off its branch and put it in a dark pocket. A blade of light comes straight out through the seam.',
    run(c,offer){offer('Pick the ripe row','Two pocket suns and a loaf.',{},()=>{c.give('glacierOrange',2);c.give('bread');c.log('A basket of fruit and a loaf of bread made with the ground pips.')})}
  },
  {
    request:'The tall man in the coffin is in excellent health. He would like to live here, but will need an affidavit from somebody who was present at his birth. That was a long time ago.',
    task:'Conduct a funeral in reverse',need:3,item:'ink',benefit:'Take the hearse between the three southern docks without turning the ice.',
    helper:'The school rehearses every detail backwards, right down to the hymns.',
    done:'The mourners recover their flowers. People sit quietly until they feel the tears going back into their eyes. The man opens a little book at a blank page and signs his own birth certificate.',
  },
  {
    request:'In the dance of the six mountains the children have to come over the ice with no warning. They need somewhere to practise falling.',
    task:'Stretch a net over the gorge',need:0,item:'rope',benefit:'Slide three columns at once on the ice without cattle.',
    helper:'The old attendant fishes fifty wet sheets out of the pool and sews them head to tail.',
    done:'For a long moment every face in the audience is turned towards the wrong door. When they turn back the children are suspended upside down over open water.'
  },
  {
    request:'The apprentice has two heartbeats in one hand. The surgeon is trying to save them both. If she knew what they were saying to each other she could do it easily.',
    task:'Make a stethoscope for the thumb',need:6,item:'iron',benefit:'Fit sounding boots. Dig 2 and warmth 2.',
    helper:'The keeper fetches an old speaking tube, once used to call the birds down in bad weather.',
    done:'The second pulse turns out to be an egg. You put it in the oven and wait. At midnight the tiniest snake you have ever seen comes out and takes its first breath. The apprentice has already started on another. He makes you some boots with his good hand.',
    reward:'glacierBoots'
  },
  {
    request:'The Treasury has several million little round holes in its accounts. The porter has a stack of old glass money with the same holes. Perhaps something can be saved.',
    task:'Grind lenses from the last coinage',need:1,item:'salt',benefit:'Fit yellow spectacles. Focus 2 and sight 2.',
    helper:'The gardener uses his window glass as a guide.',
    done:'You can read the small print on a bond so old the paper is transparent. This note payable in perpetuity to the first person who can read this note. Two pairs of glasses. You divide the spoils.',
    reward:'glacierLens'
  },
  {
    request:'The new loft faces the old city. Every bird goes straight down into the water the moment you release it. Perhaps there’s something they care about more than home.',
    task:'Turn the birds towards one another',need:8,item:'bread',benefit:'Pigeon relay. Follow the pilot for half the hours, rounded up. The ice still moves each beat.',
    helper:'Coe pairs them by smell.',
    done:'You part two birds who have been keeping company since the first thaw. They sail straight across the river into one another’s wings. By evening the loft is burbling with the sound of a hundred reconciliations.'
  },
  {
    request:'The last coil of braided steel was too precious to take into the sun. When they opened it on the river bank they found it had got itself into a single knot.',
    task:'Draw a whole wire through itself',need:2,item:'wood',benefit:'Make cold drawn steel from one ore once a day.',
    helper:'The tall man was a sailor once. He teases a short end out from under his boot.',
    done:'As the last loop falls through, the wire tightens like a muscle. On the far shore a whole row of trees leans forward, holds for an instant, and comes back up again.',
    run(c,offer){offer('Draw two coils of steel','Two steel. A coil files into two pitons on Mount Tod.',{ore:1},()=>{c.give('glacierWire',2);c.log('The steel comes away soft between your fingers. The wind hardens it instantly.')})}
  },
  {
    request:'Coe has taken up her father’s trade in addition to her own. She sits by his bed, reading maps to him from a little black book. She wants a map of a road he never took.',
    task:'Show Coe a road through the sky',need:5,item:'cloth',benefit:'Join the caravan directly from the works.',
    helper:'The porter brings a map on which the north pole is a little hole made with a pin.',
    done:'You take the map to pieces and put it together again inside out. You travel all afternoon across the roof of the tent. In the evening Coe’s father lets her settle him in his chair and wheel him down to see the ice.'
  }
]
export function district(c,add){
  const f=c.f,group='South wall',z={group,hours:0}
  if(c.at==='glacierWorks'){
    if(f.projects[8])add('caravan','Go straight to Coe’s caravan',{hint:docks[routes[f.houses[8]].dock]},()=>{
      f.p=routes[f.houses[8]].dock;c.move('glacierRiver');c.log('The boy has put a little leather chair in the sling.')
    })
    return
  }
  if(!(f.p in docks))return false
  if(f.ward==null){
    if(f.projects[2])for(const d of [0,4,8])if(d!==f.p)add('hearse'+d,'Ride the hearse to '+docks[d],{group,hint:'One hour. No beats.'},()=>{
      f.p=d;c.log('The tall man whistles through his teeth all the way along the bank.')
    })
    const ns=neighbours(f,f.p)
    for(let i of ns)add('ward'+i,'Visit '+houses[i].name,{hours:0,group:i<5?'New neighbours':'New neighbours · upper street',hint:(f.projects[i]?'Open. ':'')+jobs[i].benefit},()=>{
      f.ward=i;c.log(houses[i].life[f.p/4])
    })
    return false
  }
  const i=f.ward,j=jobs[i]
  if(!f.projects[i]){
    const help=neighbours(f,f.p).includes(j.need)
    function complete(){
      f.projects[i]=true;c.xp(i%2?'craft':'heart',2)
      c.log((help?j.helper+' ':'')+j.done)
      if(j.reward)c.give(j.reward)
      if(works(f)===9){c.mark('mayor','Found work for the nine households');c.give('coin',18);c.log('The clerk wears her map to the ceremony. You receive a year’s wages in a bird’s nest. Eighteen gold pieces.')}
    }
    add('project',j.task,{group,hours:2,cost:help?{}:{[j.item]:1},hint:j.benefit+(help?' '+houses[j.need].name+' will supply the materials.':' Free if '+houses[j.need].name+' moves here.')},complete)
    if(!help)add('hire','Hire hands for the same job',{group,hours:c.rank('heart')>=3?3:6,hint:j.benefit+' Pay by working a shift on the wharf.'},complete)
  }else j.run?.(c,(title,hint,cost,effect)=>{
    add('supply',title,{group,hint,cost,disabled:i!==0&&f.used[i]===c.day?'Back tomorrow.':''},()=>{f.used[i]=c.day;effect()})
  })
  add('street','Back to the street',z,()=>{f.ward=null;c.log('You step out onto the bank.')})
  return true
}
