import {lands,places,goods,gifts,kinAt,adult,idName,person,orders,short,describe,spend,sub,back,grant,free,status,summary,peace,scars,addGoods} from './common.mjs'
import {income,guard} from './years.mjs'

export const provincePlaces={
  crownGold:{name:'Greengold',links:['crownHall'],desc:'A field of corn from horizon to horizon. Here and there a little onion dome sticks up above the ears and a flock of pigeons gets up in a panic.'},
  crownSpurs:{name:'The Spurs',links:['crownHall'],desc:'Two great spurs of stone jut out over the pass. In the gap hangs a bridge made of the bones of old giants. Horses boggle at the teeth.'},
  crownPort:{name:'Merrowick',links:['crownHall'],desc:'The tall houses lean so far out over the harbour that the sailors can buy a glass of rum through a bedroom window. A ship of the line is turning in the current.'},
  crownVesper:{name:'Vesper',links:['crownHall'],desc:'Golden ladders let down from the stars. A line of pilgrims in deep blue toils up into the evening. On the way down each carries an unlit lantern.'}
}
const works=[
  ['windmill','war stud','A wheel turns over the sea of corn. In the lee of the mill a mare foals a little horse with four white sails instead of feet.'],
  ['smithy','imperial mint','They take the iron collar off the old general and stamp out a handful of shining new money. His face on one side. The woman who freed him on the other.'],
  ['graving dock','star fleet','The first ship back leaves a trail of light over the sea. Her master has brought home a whole constellation asleep in a net.'],
  ['observatory','hanging fields','The men come down the ladders with their shirts full of corn. In the night sky four perfectly straight lines of gold run from east to west.']
]
const pleas=[
  ['Mayor Hay has called you underneath the great windmill. In his hands is a child’s doll in full armour. “For every ten we send,” he says, “we get one of these back.”',
   'Let straw men go to war','Lift the levy on the fields',
   'When soldiers begin to come back with straw poking out of their wounds there are many reconciliations.',
   'Mayor Hay goes out into the fields with a great heap of dolls. It takes him until dark to bury them all.'],
  ['The widows have taken the bridge. They want the bones of their first husbands returned. On the far side are the giants who would like the bones of theirs.',
   'Enlist the giants','Dismantle the old bridge',
   'The first giant kneels to receive a kiss on his great brow. Even then it takes a good running jump.',
   'For a season everyone goes the long way round. The new bridge has the names of all the men who lay there written underneath in letters big and small.'],
  ['A whale surfaces in the fish market with a crown of barnacles. In a voice like the mooring chain running out she asks that her daughter be made a captain.',
   'Give her the flagship','Give her the mail packet',
   'The shipworms in the fleet are put on notice. From now on there is an admiral below the waterline as well.',
   'The first mail from the drowned city arrives in the mouths of herrings. There is a little difficulty working out what people down there mean by yesterday.'],
  ['A star has come to the foot of the ladder in the shape of a boy. He would like to stay. The people in charge of the night sky insist you find him a job.',
   'Enrol him in the watch','Make him a lamplighter',
   'At nightfall the men bring their mending to the bright place at his feet.',
   'Years later there are people willing to swear that the lights go on down the avenue in time to a little tune they knew when they were young.']
]
export function fiefScene(f,i){
  const d=f.fiefs[i]
  return [d.taken?scars[i]:peace[i],
    'Local year '+d.years+' · '+status(f,i)+' · '+(free(f,i)?'tribute '+describe(income(f,i))+' · guard '+guard(f,i):'no tribute')+
    (d.work?' · '+works[i][d.work-1]:'')+(d.law?' · '+(d.law==='guard'?'royal guard':'free charter'):'')+'.',
    kinAt(f,i).map(p=>p.name+' '+p.age).join(' · '),summary(f),
    !d.law&&d.years>=6&&free(f,i)?pleas[i][0]:''].filter(Boolean).join('\n\n')
}
function recover(c,add,i){
  const f=c.f,d=f.fiefs[i]
  if(d.taken){
    const n=f.cities[1]===2?1:2
    add('rally','Rally the householders',{hours:2,group:'The occupation',disabled:orders(f,n),hint:'Use '+n+' order(s) to drive out the Hunt, even if the treasury is empty.'},()=>{
      spend(f,[],n);d.taken=false
      c.log('Near midnight a woman opens a shutter. Over the rooftops the lights come on in their hundreds. When the last one is lit you see the riders streaming up the road into the dark.')
      grant(c,'rally','Drove the white riders out by torchlight')
    })
    add('charge','Lead a charge',{group:'The occupation',disabled:orders(f)||short(f,[0,2]),hint:'One order, 2 knights. Break the siege and take an antler.'},()=>{
      spend(f,[0,2]);d.taken=false;f.horns++
      c.log('Your horse goes through a wall of thorns. For a moment you see a porch covered with little pink roses. Behind you a man comes riding through with a white antler on the point of his spear.')
      c.xp('blade')
    })
    return
  }
  const p=person(f,d.rebel)
  add('pardon','Meet '+p.name+' under safe conduct',{hours:2,group:'Secession',disabled:orders(f,p.sworn||c.rank('heart')>=4?1:2),
    hint:(p.sworn||c.rank('heart')>=4?'One order with friendship or Heart 4.':'Two orders. Swear friendship at the high table or reach Heart 4 to save one.')+' Reconcile for good.'
  },()=>{
    spend(f,[],p.sworn||c.rank('heart')>=4?1:2);d.rebel=0;p.sworn=true;p.met=true
    c.log('For a little while you and '+p.name+' walk the field at the head of two armies. You come to an old trough. “We used to swim in that,” says '+p.name+'. By the time you come back the lines have broken up into little knots of men exchanging news of home.')
    grant(c,'peace','Reunited a divided house')
  })
  add('buy','Recognise a hereditary estate',{group:'Secession',disabled:short(f,[0,0,3]),hint:'Pay 3 silver without using an order. They may press their claim again.'},()=>{
    spend(f,[0,0,3],0);d.rebel=0;c.log('The great seals meet in a puddle of scarlet wax. '+p.name+' keeps the land. The crown gets its tribute.')
  })
}
export function local(c,add,i){
  const f=c.f,d=f.fiefs[i]
  if(!free(f,i)){recover(c,add,i);return}
  const p=pleas[i]
  if(d.years>=6&&!d.law){
    for(const [n,law] of ['guard','commons'].entries())add(law,p[n+1],{group:'Charter',hint:'Permanent · '+(n?'one extra '+goods[i]+' per span.':'two extra guard here.')},()=>{
      d.law=law;c.log(p[n+3])
      if(f.fiefs.every(q=>q.law))grant(c,'laws','Granted charters in every corner of the Yearwood','crownSeal')
    })
  }
  const make=(id,label,cost,hint,fn)=>add(id,label,{group:'Estate',hint:'One order, '+describe(cost)+'. '+hint,disabled:orders(f)||short(f,cost)},()=>{spend(f,cost);fn();c.xp('craft')})
  if(d.work<2)make('work','Build the '+works[i][d.work],d.work?[2,0,2,1]:[1,0,1],d.work?'Add 2 '+goods[(i+1)%4]+' per span.':'Add 1 '+goods[i]+' per span.',()=>{
    d.work++;c.log(d.work===1?'The '+works[i][0]+' opens to a crowd of onlookers. A small child pulls a cord and the whole apparatus starts up with a sound like a flock of geese.':works[i][2])
    if(f.fiefs.every(q=>q.work===2))grant(c,'works','Raised the four great works of the Yearwood','crownShip')
  })
  if(d.wall<2)make('wall',d.wall?'Raise a second curtain':'Build a stone keep',d.wall?[2,0,3]:[1,0,2],'+2 permanent guard here.',()=>{
    d.wall++;c.log('The engineer has left a stair to the battlements just wide enough for two people abreast. He says people should be able to come up here for other reasons.')
  })
}
export function treasuryActions(c,add){
  const f=c.f
  back(c,add)
  const trade=(id,label,cost,gain,word)=>add(id,label,{hours:0,group:'Exchange',hint:'One order. '+describe(cost)+' for '+describe(gain)+'.',disabled:orders(f)||short(f,cost)|| (gain.some((n,i)=>n+f.stock[i]>40)?'Granaries or vaults full':'')},()=>{
    spend(f,cost);addGoods(f,gain);c.log(word)
  })
  trade('raise','Muster the sworn lances',[2,0,1],[0,f.cities[0]===1?6:4],'The troops come in two by two with a sack of meal between them.')
  trade('melt','Sell an hour of starlight',[0,0,0,1],[0,0,3],'The goldsmith pays in little slivers of the sun.')
  trade('feast','Buy a harvest',[0,0,1],[4],'The carts come in all through the night. By morning the stones of the yard have turned white with flour.')
  trade('pray','Hire the royal astrologer',[0,0,2],[0,0,0,2],'She has to go a long way up the ladder to find stars of the right size.')
  if(!f.watch)add('watch','Link the beacon towers',{group:'Exchange',disabled:orders(f)||short(f,[0,0,2,2]),hint:'One order, 2 silver, 2 stars. Any other free fief with a wall adds one guard, once.'},()=>{
    spend(f,[0,0,2,2]);f.watch=true;c.log('The test signal goes round the kingdom so quickly it sets fire to the seat of the man who sent it.')
  })
  if(!f.imported){
    const imports=[
      ['bread',2,[3]],['iron',1,[0,2]],['gem',1,[0,0,4]],['ink',1,[0,0,0,1]]
    ]
    if(f.cities[2]===2)for(const row of imports)row[2]=row[2].map(x=>2*x)
    for(const [id,n,gain] of imports)add('import'+id,'Bring in '+c.item(id).name,{group:'Across the border',cost:{[id]:n},hint:'Once per council, free of orders. Gain '+describe(gain)+'.',disabled:gain.some((x,j)=>f.stock[j]+x>40)?'Stores full':''},()=>{
      addGoods(f,gain);f.imported=true;c.log('The customs officer asks for the year of manufacture, thinks it over and draws a little flower in the box instead.')
    })
  }
}
