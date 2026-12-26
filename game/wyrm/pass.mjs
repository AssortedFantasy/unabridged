// A real mountain road briefly laid across the body of a sleeping dragon.
// Exposure is paid only on explicit moves, no tick while a player is away.
import {weather} from '../weather/climate.mjs'
import {tale,mouths,price,need,pay,stores} from './marrow.mjs'
export const wear={
  wyrmSilk:['cloth silk waterproof',14,'back',{warmth:2,rain:2}],
  wyrmPin:['tooth bone spirit',26,'hand',{dig:2,spirit:1}],
  wyrmGem:['gem amber',32,'charm',{speech:2,heart:1}],
  wyrmRoad:['map paper',18,'tool',{sight:1,wild:1}],
  wyrmCoin:['gold metal currency',18],
  wyrmRing:['wax seal',20,'charm',{speech:1,lore:1}],
  wyrmBoot:['leather boot',16,'feet',{speed:2,warmth:1}],
  wyrmNeedle:['compass metal instrument',20,'tool',{sight:2,focus:2}],
  wyrmStar:['tooth bone light',28,'charm',{spirit:2,focus:1}],
  wyrmPearl:['pearl gem',24],
  wyrmHide:['leather dragon cloth',20,'body',{guard:1,fire:2,warmth:1}],
  wyrmTrace:['rope instrument',17,'tool',{haul:2,sail:1}],
  wyrmCup:['metal silver vessel',26,'offhand',{heart:1,spirit:2}]
}
const groups=[
  {
    name:'Lark’s household',land:0,job:'Take five people and a crate of cuttings to the other side.',
    start:'A man with an arm in a sling comes out to greet you. “They turned us out of the house last winter. There’s a tenancy for us in Dun Spear, if that’s really where this road goes.” Lark’s five-year-old has tucked the entire orchard under her coat in a bundle of twigs.',
    pass:'The road comes to a place where two mountains open and close like a pair of scissors. A small brass button stands out of the stone at shoulder height.',
    options:[
      ['Turn the button','craft','iron','You get a purchase under the head of the pin. Both mountains fold flat for the length of one breath. Lark is waiting on the far side with the last of the boxes.'],
      ['Speak the drover’s word','lore','ink','Here even the hills are cattle. You draw a brand on a sheet of snow and call them off the road in the language that cattle keep for their own use.']
    ],
    risk:'You wait for the widest part of the stroke. Two boxes go through at once. A third catches on the lip and the whole party has to go back for the contents.',
    end:'The first person to shake Lark’s hand is a girl in heavy boots. You show them where to plant the orchard. The twigs turn up at the ends like sleeping fingers.',
    home:'Three years’ growth on the apple trees. Lark’s little girl sends you a cutting in a very large pot, with both handles missing. “Only fair,” she says.',
    pay:'wyrmHide'
  },
  {
    name:'The velvet jury',land:1,job:'Return three does and an antlered judge to the moving shrines.',
    start:'The court was hearing a claim for damages when the ice split. The defendant got away. Three does and a judge have been sleeping under an overhang with a human woman who insists on being tried in his place.',
    pass:'A chain of wet footprints comes up out of the valley, prints of people and of small hard feet. The judge has stopped. There is someone here he has sworn never to meet again.',
    options:[
      ['Agree on neutral ground','heart','bread','You break bread between the two banks and the two sides of the case. By the time you are brushing away crumbs both parties are sitting on the same rock.'],
      ['Build a screen of branches','wild','wood','You lean the boughs into each other, taking care to leave gaps at the bottom where the small feet can pass. A stag goes by on the other side. Nobody turns their head.']
    ],
    risk:'You follow the tracks all the way back up and down the neighbouring slope. When you get back to your own prints you meet a stag going the other way. The judge closes both eyes at once.',
    end:'They hold court under the trees that have come to meet them. The woman is fined three small stones for falsely claiming to be the defendant. She goes laughing into the forest to find the money.',
    home:'The judge sends you the defendant’s harness. One side is stretched where he pulled against the bit. You want to know what happened to him. The judge just smiles.',
    pay:'wyrmTrace'
  },
  {
    name:'The sailors’ choir',land:2,job:'Bring the grieving families to the wake on the glacier.',
    start:'The women have the names of the drowned sewn into the sleeves of their coats. The men wear no coats. Nobody has talked about the voyage. They sit in rows with their mouths open, trying the depth of the air.',
    pass:'At the head of the pass a frozen swell stands up a hundred feet high. There are shapes in it that the singers would like to see more closely.',
    options:[
      ['Pass the word to breathe together','heart','herb','At first they have nothing in common but the need to breathe. You give them a pace to walk at. They give it back to you in a low tune that loses a voice and picks it up again.'],
      ['Tilt the ice like a lens','lore','gem','You hold a stone at the angle of a rising moon. A wall of light runs over the ice fish and the frozen sails. The shapes in the wave are birds.']
    ],
    risk:'The singers insist on taking the high path across the back of the wave. They look straight down all the way. Nobody tells you what they saw.',
    end:'The sailors have put out lamps. Each lamp comes with the name of a single man and a length of string on which to send it down under the ice. The last song of the evening is sung facing the sea.',
    home:'On the far side of the glass you see the man who led the singing go down on his knees to drink from his hands. When he stands up there is a cup on your side.',
    pay:'wyrmCup'
  }
]
const locations=[
  ['Pale Reach','frost','A blue scar in the ice. Through it you see the eroded knife edge of a pass.'],
  ['Ladder slope','frost','Every few yards an iron rung sticking out of the snow.'],
  ['The chimney','high','The walls nearly touch. There is a soft booming noise coming up from underneath.'],
  ['Crossing','high','Air streams out of a ragged hole in the sky and round the back of your neck.'],
  ['The other side','fell','The trees are the wrong colour here. There are white spots on every leaf.'],
  ['Mile of grass','green','One last slope. Someone at the bottom has lit a fire.'],
  ['The three doors','green','The prints of little feet at the edge of the sleeping giant’s nostril.']
]
const lineage=f=>f.crossings||{}
const settled=f=>Object.keys(lineage(f)).length
const road=(c,i)=>weather(c,locations[i][1])
const describe=w=>w.kind+' '+w.temp+'° / wind '+w.wind
function estimate(c,t,distance,cover=false){
  const pos=t.pos+distance
  const w=road(c,pos)
  const chill=(w.temp<=0?1:0)+(w.temp<=-10?1:0)+Number(w.storm)+Number(w.wind>=4)
  const blind=Number(w.fog||w.snow)
  const extra=distance>1?1:0
  const warm=Math.min(2,Math.floor((c.trait('warmth')+c.trait('rain'))/2))
  const guide=c.trait('sight')+c.rank('wild')>=3
  const cold=cover?0:Math.max(0,chill-warm-Number(t.fire>0))
  const stress=cover?0:Math.max(0,blind-Number(guide))+extra+Number(w.storm)
  const extraFood=distance===1&&w.wind===5&&!cover&&!c.trait('haul')
  return {pos,cold,stress,cost:extraFood?2:1,w}
}
function outcome(c){
  const f=c.f,t=f.trip,q=groups[t.id]
  if(t.warm<=0||t.courage<=0||t.food<0){
    c.log('A long silence in the line. Somewhere a pack comes off and is laid neatly in the snow. You get your wings under the whole party and lift them back to camp. They will wait for you there.')
    f.trip=null;return
  }
  if(t.pos!==6)return
  const home=f.villages[q.land]
  f.crossings[t.id]=true
  home.size=5;home.fear=0;home.ward=true
  f.gold[q.land]+=3
  c.give(q.pay);c.xp('heart',2);c.log(q.end+' '+q.home+' You bring back '+c.item(q.pay).name+'.')
  tale(c,'bridge'+t.id,'Brought home '+q.name)
  f.trip=null
  if(settled(f)===3){
    c.mark('crossing','Kept the dragon pass open for all three companies')
    c.log('There is a family going up the road alone. A little girl turns back to wave to you. The dragons have begun to mark a place for the human world on the Bench.')
  }
}
export function crossingScene(c){
  const f=c.f,t=f.trip
  if(!t)return 'From here you can look out through the shell. On the Pale Reach right now · '+describe(road(c,0))+'. Camps moved '+settled(f)+'/3. Travel at your own pace. Only steps and camp actions spend the party’s stores.\n\n'+stores(f)
  const q=groups[t.id],p=locations[t.pos]
  return q.name+' · '+p[0]+' '+t.pos+'/6. '+p[2]+'\n\nWarmth '+t.warm+'/8 · courage '+t.courage+'/6 · food '+t.food+' · breath '+t.air+' · shelter '+t.fire+' moves. If warmth or courage falls to zero, or food below zero, you carry everyone back.\n\n'+(t.pos===3&&!t.pass?q.pass:'At the next camp · '+describe(road(c,Math.min(6,t.pos+1)))+'.')
}
function expedition(c,add,t){
  const f=c.f,q=groups[t.id]
  if(t.pos===3&&!t.pass){
    for(const [i,[label,skill,item,text]] of q.options.entries()){
      const bonus=skill==='heart'?'speech':'focus'
      const trained=c.rank(skill)+Math.floor(c.trait(bonus)/2)>=3
      add('bridge'+i,label,{group:'At the crossing',cost:trained?{}:{[item]:1},hint:'Spend a supply or use '+skill+' + half '+bonus+' at 3. Gain a point of courage.'},()=>{
        t.pass=true;t.courage=Math.min(t.courage+1,6);c.log(text);c.xp(skill)
      })
    }
    add('round','Take the long way round',{group:'At the crossing',hours:2,hint:'Costs 1 food and 2 warmth.'},()=>{
      t.pass=true;t.food--;t.warm-=2;c.log(q.risk);outcome(c)
    })
  }else for(const n of [1,2]){
    if(t.pos+n>6||t.pos<3&&t.pos+n>3)continue
    for(const carry of [false,true]){
      if(carry&&!t.air)continue
      const {pos,cold,stress,cost,w}=estimate(c,t,n,carry)
      add('hike'+n+Number(carry),(carry?'Carry to ':'March to ')+locations[pos][0],{group:'Crossing',hint:describe(w)+'. Costs '+cost+' food, '+cold+' warmth, '+stress+' courage'+(carry?' and 1 breath.':'.')},()=>{
        t.pos=pos;t.warm-=cold;t.courage-=stress;t.food-=cost
        if(carry)t.air--
        if(t.fire)t.fire--
        c.log(carry?'They climb the ladder up the side of your neck and sit down in pairs just behind your ears.':locations[pos][2])
        outcome(c)
      })
    }
  }
  if(t.food<7)add('supply','Open a travelling loaf',{group:'Camp',cost:{bread:1},hint:'Add 3 food.'},()=>{
    t.food+=3;c.log('You cut the first slice. A slice cut to dragon scale lasts a long time.')
  })
  if(t.warm<8)add('camp','Dig in together',{group:'Camp',hint:'Recover 4 warmth, 2 courage and 1 breath for 1 food.'},()=>{
    t.food--;t.warm=Math.min(t.warm+4,8);t.air=Math.min(t.air+1,3);t.courage=Math.min(t.courage+2,6)
    c.log('You put the soft underside of a wing over them. In the dark someone begins to laugh. “When we were little we used to be frightened of these things.”')
    outcome(c)
  })
  if(t.air&&t.fire<2)add('tent','Shelter the road with '+mouths[f.breath],{group:'Camp',hint:'Spend one breath. Reduce cold by 1 for the next '+(f.breath===0?4:2)+' marches or carries.'},()=>{
    t.air--;t.fire=f.breath===0?4:2
    c.log(['An orange light goes ahead of you along the ground.','You drive a low wall of ice in front of the wind.','The snow compacts with a long zipper sound. You can walk in the lee of the ridge.'][f.breath])
  })
  if(t.courage<6&&t.spoken!==t.pos){
    const bonus=1+Math.min(3,c.rank('heart')+c.trait('speech'))
    add('rally','Ask for a story',{group:'Camp',hint:'Gain '+bonus+' courage. Once at each stop.'},()=>{
      t.courage=Math.min(6,t.courage+bonus);t.spoken=t.pos
      c.log(['Lark tells you what an apple tastes like when it is very cold and still alive on the tree.','A doe tells you how the deer came to wear velvet in court. The judge corrects her on a small matter of law.','The youngest singer was born at sea. Until he was six years old he thought the land a rumour put about to make the long voyages bearable.'][t.id])
    })
  }
  add('withdraw','Carry everyone back to camp',{group:'Crossing',hours:0},()=>{
    f.trip=null;c.log('They come back across the short way under one broad wing.')
  })
}
export function crossing(c,add){
  const f=c.f,t=f.trip
  if(t)return expedition(c,add,t)
  for(const [id,q] of groups.entries())if(!f.crossings[id]){
    const v=f.villages[id]
    add('party'+id,q.name,{group:'The dragon pass',hint:q.job+' Allied valleys contribute extra food and courage.'},()=>{
      const ally=v.status==='friend'
      f.trip={id,pos:0,warm:8,courage:ally?6:4,food:(ally?7:5)+Math.min(2,c.trait('haul')),air:f.age>=3?2:1,fire:0}
      c.log(q.start)
    })
  }
  if(settled(f))airTreaty(c,add)
}
function airTreaty(c,add){
  const f=c.f
  const current=['frost','high','sky','green'][f.funnel]
  for(const [i,p] of ['frost','high','sky','green'].entries())if(p!==current)add('aim'+i,'Aim at '+c.place(p).name,{group:'The open throat',hours:0},()=>{
    f.funnel=i;c.log('The little circle of daylight over your head swings towards '+c.place(p).name+'.')
  })
  const traits=c.trait('spirit')+Number(!!f.build.archive)
  const h=8+Math.min(8,traits*2)
  const w=weather(c,current)
  for(const [j,k] of ['clear','snow','storm'].entries()){
    if(j!==f.breath&&settled(f)<3)continue
    const cost=[0,0,0];cost[j]=j===f.breath?1:2
    add('exhale'+j,'Breathe '+k+' over '+c.place(current).name,{group:'The open throat',hint:'Now '+describe(w)+'. Change the actual district for '+h+' h. Give '+price(cost)+'.',disabled:need(f,cost)},()=>{
      pay(f,cost)
      f.outflow=f.outflow.filter(t=>t.end>c.hour-72)
      f.outflow.push({region:w.region,start:c.hour,end:c.hour+h,kind:k})
      c.log(['The little circle brightens until you can feel the sun on your face.','Snow pours upwards in an almost unbroken white column.','The thunder goes round the curve of the shell. Something up there has broken a very large window.'][j]+' '+c.place(current).name+' · '+k+' for '+h+' h.')
      c.mark('outflow','Changed the weather outside the egg')
    })
  }
}
