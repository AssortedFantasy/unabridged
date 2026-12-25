import {page,rank} from './base.mjs'
import {weather} from '../weather/climate.mjs'

// Recipe keys beginning + take a tagged ingredient, with a concrete
// fallback after a slash. The actual item and quantity always appear in cost.
const recipes={
  dairy:[
    ['Cream',{'+milk/ranchMilk':2},1,'Let it rise in a broad pan. Skim the top with the back of a scallop.','Whey'],
    ['Curds',{'+milk/ranchMilk':1,salt:1},1,'You push one hand under the surface of the whey. When you bring it up the first curd is tangled between your fingers.','Whey'],
    ['Butter',{Cream:1,salt:1},2,'The handle on the churn comes suddenly loose in your hand. Marn sticks a finger in to tell if it’s ready.','Whey'],
    ['Honey',{Milk:1,'+sugar honey/ranchCream':1},2,'You scrape and turn the milk, thinner at every turn, until a dark sticky sheet rolls off the bottom of the pot.'],
    ['MilkCan',{iron:1,Raw:1},1,'You sink it to the bottom of the cattle trough and bring it up dry. Even the scrape of a calf’s tongue on the lid comes through muffled.'],
    ['Muslin',{cloth:1},2,'A strip of cloth in one hand, a long white thread in the other. The harder you pull the finer the mesh.']
  ],
  meat:[
    ['Broth',{'+bone/ranchBone':1,'+vegetable root herb/herb':1},1,'You set the cracked bones on the back of the stove all afternoon. The broth sets solid as the air cools.'],
    ['Sausage',{'+meat/ranchMeat':1,'+grain/ranchOats':1},2,'A little vinegar keeps the skins from slipping when you tie the knot.'],
    ['Bacon',{Meat:1,salt:1,wood:1},2,'Green wood goes in the box. The meat has to hang just out of reach of the flame.'],
    ['Tallow',{'+fat/ranchMeat':1,wood:1},1,'One last piece of gristle floats to the surface and stops at the rim.'],
    ['Glue',{'+bone/ranchBone':1,wood:1},2,'The pot boils down to a heel. The stockman can tell how well it will hold by the sound it makes as it cools.'],
    ['Medicine',{'+herb/herb':1,'+fat/ranchTallow':1},2,'You mince the leaves fine enough to go through a stocking, then work them into the fat.'],
    ['Cake',{'+grain/ranchOats':2},1,'The board press leaves a pattern in the hard cake like the bark of willow.','oil'],
    ['Salt',{'+salt/salt':1,ore:1},2,'Set on the ground, the salt brick immediately grows four heads. They have to take turns.']
  ],
  hides:[
    ['Raw',{'+hide/ranchHide':1},3,'You stake out the hide and cut a thong up to the middle in one continuous spiral.'],
    ['Bag',{HideRoll:2,wood:1},1,'The two loads hang from the cross piece. Slip the heavier one up a notch.'],
    ['Saddle',{HideRoll:2,Raw:2,wood:1},1,'You pack the pad with old wool, testing each seam against the heel of your palm.'],
    ['Mitten',{HideRoll:1,'+wool fiber/ranchFleece':1},1,'Turn it inside out, blow it up and feel for a draught.'],
    ['Boot',{HideRoll:1,Raw:1,oil:1},1,'There is a lot of work in the eyelets for no one ever to see it under the hem.'],
    ['Lash',{Raw:2,rope:1},1,'Two short pieces and one that goes all the way round the crush.'],
    ['Draft',{Raw:1,wood:2},1,'At sunset the ash has taken the proper bend. You sit on the bows until they cool.'],
    ['Wrap',{'+fur/ranchPelt':2,HideRoll:1},1,'You put the two darkest pieces just under the chin.']
  ],
  bench:[
    ['Quill',{'+feather/ranchGoose':1,ink:1},1,'Try a little of the ink on the thumbnail. There is room to write the name of the maker.'],
    ['Pipes',{Horn:1,'+bone/ranchBone':1},1,'The high note on one pipe brings in the yard cat, the low one clears the rafters.'],
    ['Comb',{Horn:1},1,'File the gaps from alternate sides to avoid splitting.'],
    ['String',{Hair:1,wood:1},1,'A little fiddle resin gives a mean bite to the string.'],
    ['Brush',{Hair:1,wood:1},1,'A fat wad of tail hair lies across your knee. The last thing to go in the block is a plug of wax.'],
    ['Scope',{Horn:1,'+glass crystal/gem':1},1,'It’s a long job getting the two pictures to stay together.'],
    ['Kid',{'+bone/ranchBone':1,'+shell/ranchHorn':1},2,'Punch the blanks, turn the edges, pick out the darkest eyes for the top line.'],
    ['Stick',{wood:1},1,'Bend the root back on itself to make a knuckle big enough for a winter glove.']
  ],
  cloth:[
    ['Cap',{'+wool/ranchFleece':1},1,'Pound the wet mat until it takes the shape of the wooden bowl.'],
    ['Cloak',{'+wool/ranchFleece':2,'+fur/ranchKemp':1},1,'You work warm grease into the seams of the cloak. The first drop of rain beads up and rolls away.'],
    ['Nest',{'+reed fiber/rope':1,wood:1},1,'The lid must be strong enough for the biggest bird in the yard to sit on.'],
    ['cloth',{Fleece:1},2,'The small hand loom rattles sideways on the bench.'],
    ['rope',{Hair:1,Raw:1},2,'Even the thin end will hold a pony.'],
    ['Soil',{Dung:2},2,'Fork out the dark centre of the steaming pile. The red worms all express a preference for the shade.'],
    ['Mush',{Soil:1},2,'You cut them from the black soil under the farrier’s bench with the point of a knife.']
  ]
}
const titles={dairy:'Dairy',meat:'Kitchen and fat pans',hides:'Harness room',bench:'Horn and hair',cloth:'Wool and wicker'}
const item=(c,k)=>c.items['ranch'+k]?'ranch'+k:k
// Tags describe finished goods too. A thong is hide, but cannot be cut
// into three more thongs or tanned back into full sides of leather.
const processed=new Set([...Object.values(recipes).flat().map(([k])=>'ranch'+k),
  'ranchHideRoll','ranchWhey','ranchBlue'])
function supply(c,tags,fallback,n=1,reserved={}){
  const eligible=id=>{
    const i=c.item(id)
    return c.count(id)>=(reserved[id]||0)+n&&!i.slot&&!i.tags.some(t=>t==='live'||t==='poison')
  }
  if(eligible(fallback)&&tags.split(' ').some(t=>c.item(fallback).tags.includes(t)))return fallback
  return tags.split(' ').flatMap(c.tagged).find(id=>!processed.has(id)&&eligible(id))||fallback
}
function cost(c,raw){
  const price={}
  // Set aside the fixed requirements before looking up substitutions.
  for(const [k,n] of Object.entries(raw))if(!k.startsWith('+'))price[item(c,k)]=n
  for(const [k,n] of Object.entries(raw))if(k.startsWith('+')){
    const [tags,fallback]=k.slice(1).split('/')
    const id=supply(c,tags,fallback,n,price)
    price[id]=(price[id]||0)+n
  }
  return price
}
export const works=['workshop','pond','vat',...Object.keys(recipes)]
export function shopScene(c){
  const f=c.f
  if(f.tab==='pond'){
    const p=f.pond
    if(!p)return 'A little spring on the boundary. Bring wood to put a lip across it.'
    return 'Pond · water '+p.water+'/5 · '+p.fish+' fish · '+(p.food?'fed':'hungry')+' · '+(p.net?'netted':'open')+'. '+(p.due?'Next shoal in '+Math.max(0,p.due-c.hour)+'h.':'Feed to grow another shoal.')
  }
  if(f.tab==='vat')return 'One cheese and one tan liquor at a time. The clock keeps running wherever you go. '+(f.cheese?'Cheese '+(c.hour-f.cheese)+'h. ':'')+(f.tan?'Hide '+(c.hour-f.tan)+'h.':'')
  if(f.tab==='workshop')return 'Work with your own stock or with goods brought in. Inspect the cost before using a substitute. Craft and focus 5 halves bench time.'
  return titles[f.tab]+'. Craft and focus 8 make the first batch of ordinary goods each day yield an extra piece.'
}
function vats(c,add){
  const f=c.f
  if(!f.cheese)add('press','Press a cheese',{cost:{ranchCurds:1,salt:1},hint:'Grey after 8h. Blue after 24h with fungus. Keeps indefinitely.'},()=>{
    f.cheese=c.hour;c.log('Salt on the outside, then a clean cloth and the stone. A milky trickle runs to the drain.')
  })
  else{
    const age=c.hour-f.cheese
    for(const blue of [false,true]){
      const h=blue?24:8,req=blue?{[supply(c,'fungus','ranchMush')]:1}:{}
      add(blue?'blue':'grey',blue?'Needle in the blue':'Take a grey wheel',{disabled:age<h?(h-age)+'h to go.':'',cost:req,hint:blue?'Cellar blue. Better for distant buyers.':'Marl grey cheese.'},()=>{
        f.cheese=0;c.give(blue?'ranchBlue':'ranchWheel');c.xp('craft',2)
        c.log(blue?'You cut into the first narrow tunnel and smell the cool damp of the orchard floor.':'A knuckle on the rind gives a short hollow note. Marn lifts the edge, smells it and chalks the date on top.')
      })
    }
  }
  if(!f.tan)add('tan','Steep a hide',{cost:cost(c,{'+hide/ranchHide':1,'+tannin bark/wood':1}),hint:'Leather after 6h. A second piece after 18h.'},()=>{
    f.tan=c.hour;c.log('The water goes brown. A dog looks in over the edge and the steam makes him sneeze.')
  })
  else{
    const n=1+Number(c.hour-f.tan>=18)
    add('lift','Lift '+n+' leather',{disabled:c.hour-f.tan<6?'Wait '+(6+f.tan-c.hour)+'h.':'',hint:'A longer steep lets you split the grain.'},()=>{
      f.tan=0;c.give('ranchHideRoll',n);c.xp('craft',2)
      c.log('You drag it out with the short hook and rub it over a smooth rail until it takes on a shine.')
    })
  }
  for(const h of [6,12,24])add('wait'+h,'Tend the vats for '+h+'h',{hours:h,hint:'Time passes everywhere.'},()=>c.log('Every few hours you turn everything in reach.'))
}
function pond(c,add){
  const f=c.f,p=f.pond
  if(!p){
    add('pond','Dam the spring',{hours:3,cost:{wood:2},hint:'Bring perch fry from the Orr or pay the keeper for a brood.'},()=>{
      f.pond={water:4,net:false,fish:0,food:false,due:0}
      c.log('A frog comes down the slope at the last minute and walks into the new water.')
    })
    return
  }
  if(p.fish<2)add('fry','Stock the pond',{cost:c.state.bag.angFry?{angFry:1}:{coin:4},hint:'Add four perch.'},()=>{
    p.fish+=4;c.log('They go out in a little file. You can see the last one’s gills working until it turns.')
  })
  if(!p.net)add('net','Stretch netting',{cost:{rope:1},hint:'Keep the heron off. Two extra fish per brood.'},()=>{
    p.net=true;c.log('The heron walks around the new pond once and is last seen at a good height over the vicarage.')
  })
  if(p.water<5)add('pour','Walk the sluice',{hint:'Fill to five. Water rises or falls each booked night.'},()=>{p.water=5;c.log('The sound of running water extends the length of the yard.')})
  if(!p.due&&p.fish>=2){
    const water=weather(c,'green')
    const hours=water.frost?24:water.heat?6:12
    add('pondfood','Feed the perch',{cost:{[supply(c,'insect grain','bread')]:1},hint:'Grow a brood in '+hours+'h. The pond holds 16 fish.',disabled:p.fish>=16?'Use the net first.':''},()=>{
      p.due=c.hour+hours;p.food=true;c.log('The whole surface seems to rise an inch as you throw in the last handful.')
    })
  }else if(p.due){
    add('shoal','Count a new shoal',{disabled:c.hour<p.due?'Wait '+(p.due-c.hour)+'h.':p.water<2?'Refill to two water.':'',hint:'Gain '+(p.net?5:3)+' fish up to 16, and pond silk.'},()=>{
      p.fish=Math.min(16,p.fish+(p.net?5:3));p.water-=2;p.food=false;p.due=0;c.give('ranchFly');c.xp('wild')
      c.log('Caught against the grate at the outlet are little floating rafts made of silk and bits of bark. You wind off the silk with a stick.')
    })
  }
  if(p.fish>2)add('catch','Net the surplus',{hint:'Keep two adults. Pack '+(p.fish-2)+' pond perch.'},()=>{
    c.give('ranchPerch',p.fish-2);p.fish=2;c.log('Two dark backs slip out of the mouth of the net. The rest go in the creel.')
  })
  if(c.has('ranchPerch'))add('clean','Dress pond perch',{cost:{ranchPerch:1},hours:0,hint:'One regular fish for the kitchen.'},()=>{
    c.give('fish');c.log('A single smooth pull and most of the bones come away with the head.')
  })
}
export function workshop(c,add){
  const f=c.f
  if(f.tab==='workshop'){
    for(const [k,name] of Object.entries(titles))page(c,add,k,name,recipes[k].map(([id])=>c.item(item(c,id)).name).join(', '))
    page(c,add,'vat','Cheese press and tan pit','Timed batches of leather and cheese.')
    page(c,add,'pond','Stock pond','Grow perch and gather pond silk.')
    for(const [id,n] of [['Broth',12],['Sausage',7],['Bacon',8],['Blue',15],['Wheel',10],['Honey',6]])if(c.has('ranch'+id)&&c.hp<c.maxHp)add('eat'+id,'Eat '+c.item('ranch'+id).name,{group:'At the stove',cost:{['ranch'+id]:1},hours:0,hint:'Restore '+n+' health.'},()=>{
      c.heal(n);c.log('You take it in one hand and go back to work with the other.')
    })
    return
  }
  if(f.tab==='vat')vats(c,add)
  else if(f.tab==='pond')pond(c,add)
  else for(const [k,raw,n,text,by] of recipes[f.tab]){
    const id=item(c,k),name=c.item(id).name,skill=rank(c,'craft','focus')
    const plus=skill>=8&&!c.item(id).slot&&f.quality!==c.day
    const count=n+Number(plus)
    add('make'+k,'Make '+count+' '+name,{hours:skill>=5?1:2,cost:cost(c,raw),group:titles[f.tab],hint:c.item(id).desc+(by?' Also yields '+c.item(item(c,by)).name+'.':'')},()=>{
      c.give(id,count);if(by)c.give(item(c,by));if(plus)f.quality=c.day
      c.xp('craft');c.log(text)
    })
  }
  page(c,add,'workshop','Workshop','Other benches.')
}
