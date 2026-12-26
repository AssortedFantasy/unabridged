import {weather} from '../weather/climate.mjs'
import {stable,days,here,work,food,price,social,money,move,friend,bond,ward,west,addOnce,close} from './town.mjs'
import {cast,companion,namesOf,schedule} from './faces.mjs'

export const items={
  portToken:{name:'Reader’s stamp',desc:'The letters of two alphabets on opposite faces.',slot:'tool',traits:{lore:1,speech:1},tags:'seal metal',value:15},
  portLexicon:{name:'Book of bridges',desc:'Two sets of word cards, each with a different drawing of the same thing.',slot:'offhand',traits:{lore:2,speech:2},tags:'book paper language',value:24},
  portPaper:{name:'Weighwater sheet',desc:'Printed in the Song House. Useful in an election.',tags:'paper letter',value:2},
  portType:{name:'Journeyman’s composing stick',desc:'The brass measure is the right size to set a column of type.',slot:'tool',traits:{craft:2,focus:1},tags:'brass metal tool',value:18},
  portGrain:{name:'Red vetch',desc:'Mealies in a dry pod. Eat cooked, or save for planting.',tags:'seed vegetable grain food',value:2},
  portSpice:{name:'Tarsa pepper',desc:'Pale skins with dark orange berries.',tags:'spice food fruit',value:4},
  portFruit:{name:'Pressed dates',desc:'A brick of fruit tied with part of a palm leaf. Keeps on a voyage.',tags:'food fruit ration',value:3},
  portBun:{name:'Tide bread',desc:'Two ropes of dough baked with date skins. Carries well.',tags:'food bread ration',value:4},
  portStew:{name:'House supper',desc:'A covered bowl for one. Share it to earn trust.',tags:'food meal',value:4},
  portTea:{name:'Evening cordial',desc:'A pepper syrup for the watchman and the homesick.',tags:'drink tea',value:4},
  portLadle:{name:'Black iron ladle',desc:'The cooks’ mark. Hangs from its own little hook on an apron.',slot:'hand',traits:{heart:1,craft:1},tags:'iron metal tool',value:12},
  portApron:{name:'Waxed carrying hood',desc:'Wool lining, canvas on top and a long flap to cover your shoulders.',slot:'head',traits:{rain:2,haul:2},tags:'hat cloth wool',value:13},
  portDye:{name:'Renn red',desc:'A cake of pressed colour from the works. One corner rubbed thin to test it.',tags:'dye pigment red',value:6},
  portBolt:{name:'Verge cloth',desc:'A roll of new wool, dyed through to the heart.',tags:'cloth wool textile',value:9},
  portCoat:{name:'Dyer’s Sunday coat',desc:'The colour changes between two steps in the sun.',slot:'body',traits:{warmth:3,speech:2,craft:1},tags:'garment cloth wool',value:27},
  portKey:{name:'Door with a foot',desc:'The working key to your own room at the Eight Doors.',tags:'key metal house',value:30},
  portCane:{name:'Old street cane',desc:'A yardstick with a little brass ferrule for tapping out a walking tune.',slot:'hand',traits:{speed:1,heart:1},tags:'wood tool',value:14}
}
const name=k=>items[k]?.name||k
const stall={
  Market:[['bread',2],['oil',3],['cloth',3],['wood',2],['ink',4],['fish',3],['portGrain',2],['salt',2]],
  Jetty:[['portFruit',2],['portSpice',3],['portGrain',2],['fish',2],['salt',1],['bread',3],['wood',3],['oil',3]],
  Works:[['cloth',3],['salt',2],['herb',2],['ink',4],['portDye',5]],
  Bank:[['rope',4],['oil',3],['portFruit',4],['portSpice',5],['cloth',3],['portGrain',3],['salt',2]],
  Hill:[['portFruit',5],['portSpice',6],['portTea',7],['portBolt',12],['gem',12]],
  Palm:[['ink',4],['rope',5],['portFruit',2],['portSpice',3],['herb',2],['cloth',4]]
}
const orders={
  Bank:[['portFruit',5],['portSpice',6],['portBolt',5],['portStew',3]],
  Hill:[['portTea',8],['portBolt',13],['portSpice',7]],
  Jetty:[['portBolt',16],['portDye',9],['rope',6],['portPaper',4]],
  Market:[['portStew',4],['portBun',5],['portGrain',2],['portFruit',4]]
}
export const merchant=c=>!!stall[here(c)]
export function market(c,add){
  const f=c.f,k=here(c),sale=(f.sales[k]?.day===c.day?f.sales[k].count:0)
  for(const [id,cost] of stall[k]){
    const n=cost+Number(id==='portGrain'&&f.garden==='dry'&&west(k))
    add('buy'+id,'Buy '+c.item(id).name,{group:'Goods for sale',hours:0,cost:{coin:n}},()=>{
      c.give(id)
      c.log('The seller pushes your purchase over the bench into your open hands.')
    })
  }
  for(const [id,rate] of orders[k]||[]){
    if(!c.has(id))continue
    const n=rate+Number(work(c,'guile','speech')>=4)+Number(f.permit)-Number(f.laws.tithe)
    const cap=f.citizen?6:3
    add('sell'+id,'Supply '+c.item(id).name+' for '+n,{group:'Standing orders',cost:{[id]:1},disabled:sale>=cap?'Full until tomorrow.':undefined,
      hint:'Accepts '+cap+' deliveries here per day. Citizens can fill six orders.'},()=>{
      f.sales[k]={day:c.day,count:sale+1}
      money(c,n,'A wooden counter moves down the wire.')
      c.xp('guile')
    })
  }
  if(k==='Market'&&f.catchDay!==c.day)
    add('catch','Sort the morning catch',{group:'Fish stall',hours:2,hint:'Once daily. Paid in fish, with a share for a helper.'},()=>{
      const n=2+Number(companion(c,'fish'))+Number(work(c,'wild','sight')>=4)
      c.give('fish',n)
      f.catchDay=c.day
      c.log('The fish pass under your hands like a bright ribbon broken into little lengths. You take '+n+' small ones home.')
      c.xp('wild')
    })
}
const shifts={
  Gate:['Throw the gangplank','blade','might',5,7,'hand','An old hand gives you a strip of dry leather to wrap round your wrist. There is a right way to stand and a wrong way to lose a thumb.'],
  Mill:['Walk the spinning floor','craft','haul',5,7,'hand','After your first hundred yards you stop turning your head. The sound of another foot coming towards you is quite enough.'],
  Lane:['Carry coal up the hill','wild','haul',4,5,'table','You come down with half your face black, the clean half printed on the sleeve of your shirt.'],
  Hill:['Sit for a house portrait','guile','speech',4,6,'keel','You keep very still with a pen in your hand while a student paints you over the shoulder of a man you have never met.'],
  Kitchen:['Wash the soup cauldrons','heart','might',3,4,'table','There is always one more cauldron in the corner under the shelf. The last one has a ring of dried porridge inside it like mortar.'],
  Chapel:['Keep the beds','heart','focus',4,5,'lamp','At the last bed you are asked to hold up a picture while the woman in it describes a place she has not seen in forty years.'],
  Stairs:['Take down letters','lore','speech',3,4,'table','You are asked to cross out the word darling. After considerable thought you are asked to put it back.'],
  Light:['Take a line from a ship','wild','sail',4,6,'hand','The men on the deck send down a can of small beer with the end of the line. It comes up empty.'],
  Cliff:['Cut replacement steps','craft','dig',5,7,'hand','You make an inch of progress on a stone that six generations have worn down by a foot.'],
  Banker:['Grade salt samples','lore','sight',4,6,'keel','The fine pink costs twice the price of the white. Only when you see the two on separate pieces of paper can you tell which is which.'],
  Hearth:['Help the mourners carry water','heart','warmth',3,5,'lamp','You stand near enough to put down the water but far enough back to leave them the silence.'],
  Field:['Take the early hoe','wild','might',5,6,'table','Even after you put it down you can feel the handle shuddering against the heel of your hand.']
}
export function shift(c,add){
  const f=c.f,k=here(c),s=shifts[k]
  if(!s)return
  const [label,skill,trait,duration,base,seat,text]=s
  const outdoors=['Gate','Lane','Cliff','Field','Light'].includes(k), sky=weather(c,west(k)?'sun':'coast')
  const chill=outdoors&&((sky.wet&&c.trait('rain')<2)||(sky.frost&&c.trait('warmth')<2)||(sky.heat&&c.trait('fire')<2))
  const late=c.time>=18||c.time<6
  const help=k==='Mill'&&companion(c,'hand')
  const effort=work(c,skill,trait)
  const time=Math.max(2,duration-Number(help)-Number(effort>=5))+Number(chill)
  const extra=Number(k==='Mill'&&f.lockout==='union')*3
  const wage=base+Math.min(3,Math.floor(effort/2))+extra+Number(f.laws.wage)+Number(late)*2+Number(help)*2
  const pay=(k==='Chapel'&&companion(c,'nurse')?2:1)*wage
  if(k==='Mill'&&f.lockout==='standing')return
  const reason=late&&!['Gate','Chapel','Lane','Kitchen','Light'].includes(k)?'Day shift only, 06–17.':f.shifts[k]===c.day?'One shift here per day.':undefined
  add('shift',label+' · '+pay+' coin',{group:'Day work',hours:time,disabled:reason,hint:skill+' and '+trait+' improve pay.'+(chill?' Exposed shift takes an extra hour in this weather.':'')+' Supports the '+ward[seat]+'.'},()=>{
    f.shifts[k]=c.day
    f.jobs++
    money(c,pay,text)
    c.xp(skill,2)
    move(f,seat)
    if(k==='Mill'){f.turns++;bond(f,'darm')}
    if(k==='Chapel')f.nights++
    if(k==='Gate'&&f.jobs>=2&&!c.has('portApron')){c.give('portApron');c.log('The foreman gives you a proper hood with a long flap for the wet.') }
    if(f.jobs===10){c.give('portCane');c.mark('work','Earned ten days of city wages')}
  })
}
const meals={
  broth:['Boil up a supper','food',['fish','vegetable','grain'],['fish','portGrain'],'portStew',2,'A long, slow boil and a handful of salt. The broth has the thick white look of bread soaked in milk.'],
  bake:['Bake tide bread','fruit',['fruit','honey'],['portFruit'],'portBun',2,'You turn two lengths of sweet dough together, drawing the upper one clear of the coal black floor at each turn.'],
  tea:['Steep an evening cordial','spice',['spice','herb','tea'],['herb','portSpice'],'portTea',1,'A thin scum of spice on the surface. If you pour carefully it will go into the last cup, which is the one for the cook.']
}
export const furnished=(f,key)=>f.furniture.includes(key)
export function cook(c,add){
  const f=c.f
  const gain=Number(companion(c,'cook')||c.wears('portLadle'))
  for(const [k,[label,kind,tags,ids,out,n,desc]] of Object.entries(meals)){
    const sub=food(c,tags,ids).filter(x=>x!==out&&!['portStew','portTea','portBun'].includes(x)).slice(0,2)
    if(!sub.length)sub.push(ids[0])
    for(const id of sub){
      const cost={[id]:1}
      const secondary=k==='broth'?'salt':k==='bake'?'portGrain':'bread'
      cost[secondary]=(cost[secondary]||0)+1
      add(k+id,label+' with '+c.item(id).name,{group:'Common stove',cost,hours:k==='bake'?2:1,hint:'Makes '+(n+gain)+' × '+name(out)+' using a local '+kind+' or substitute.'},()=>{
        c.give(out,n+gain)
        c.log(desc)
        c.xp(k==='tea'?'lore':'craft')
        if(addOnce(f.recipes,k)&&f.recipes.length===3){
          c.give('portLadle')
          c.log('Rose hangs up a black ladle for you. “Take it in your hand when you cook. The last helping in the pot is yours.”')
        }
      })
    }
  }
  if(c.has('portStew')&&f.kettle!==c.day)
    add('pot','Put supper on the street table',{group:'Common stove',cost:{portStew:1},hint:'A meal for the lodgers, once a day. Build credit toward a room.'},()=>{
      f.kettle=c.day
      f.meals++
      move(f,'table',2)
      bond(f,'rose')
      c.xp('heart',2)
      c.log('Word passes along the hill. They come down carrying the bowls up against their chests, to keep them warm.')
    })
}
const furniture={
  loft:['Sleep loft',{wood:2,rope:1},'Room for one more lodger.'],
  desk:['Copying desk',{wood:1,ink:1},'Produce ink from soot and water once daily.'],
  oven:['Clay range',{wood:1,ore:1},'Cook here and keep the extra fuel.'],
  linen:['Linen cupboard',{cloth:2,wood:1},'Room for another lodger and higher board.'],
  shrine:['Niche in the wall',{oil:1,wood:1},'Keep the lamp by your bed. Gains one mark of observance at supper.'],
  stair:['Private stair',{wood:2,iron:1},'Slip straight out to the Far Berths, the Court or Kingside.']
}
export const beds=f=>1+Number(furnished(f,'loft'))+Number(furnished(f,'linen'))
export function roomText(c){
  const f=c.f
  if(!stable(c))return f.rent?'The lease has run out. Your furniture and the names on the roll are kept for renewal.':'An empty room is going at the Eight Doors. Buy the key or take it for three days.'
  return (f.deed?'Your own room.':'Rent paid for '+days(c)+' more days.')+' '+f.housemates.length+'/'+beds(f)+' beds · '+(namesOf(f.housemates)||'no lodgers')+'. '+(f.furniture.map(k=>furniture[k][0]).join(' · ')||'Bare boards.')
}
export function rooms(c,add){
  const f=c.f,open=stable(c),hire=f.laws.rent?4:7
  const act=(id,label,opt,fn)=>add(id,label,{group:'Household',...opt},fn)
  if(!f.deed){
    act('rent','Rent the room for three days',{cost:{coin:hire},hint:'Extend any current lease. No automatic deductions.'},()=>{
      f.rent=Math.max(c.hour,f.rent)+72
      c.log('The room has a southern window. An old woman has left a little pile of apricot stones on the sill.')
    })
    const purchase=()=>{
      f.deed=true
      c.give('portKey')
      c.mark('home','Owned a room at the Eight Doors')
      c.log('The seller takes you across the yard and shows you where to put your foot when you want the door to open without waking the house. Until that moment you had not thought of staying.')
    }
    act('buyroom','Buy the front room',{cost:{coin:Math.max(18,38-2*friend(f,'ava')-Number(f.laws.rent)*6)},hint:'Permanent home. Ava’s friends get a lower rate.'},purchase)
    if(f.meals>=3)act('roomcredit','Claim a room on kitchen credit',{hours:2,hint:'Three meals for the street table pay for a permanent room.'},purchase)
  }
  if(!open)return
  if(furnished(f,'desk')&&f.inkDay!==c.day)act('desk','Mix lampblack ink',{},()=>{
    f.inkDay=c.day
    c.give('ink')
    c.log('You grind the dry black on the sill with a little gum. The first sentence comes out watery.')
  })
  if(f.company&&!west(schedule(f,f.company)[0])&&!f.housemates.includes(f.company)){
    const k=f.company
    act('lodge','Offer a bed to '+cast[k].name,{disabled:f.housemates.length>=beds(f)?'Build another bed or part with a lodger.':undefined},()=>{
      f.housemates.push(k)
      f.company=''
      bond(f,k)
      c.log('The new tenant brings a small bent key for a door in another country. You hang it by the stove.')
    })
  }
  for(const k of f.housemates)
    add('let'+k,'Find another room for '+cast[k].name,{group:'Lodgers',hint:'Keep your friendship. This lodger returns to their old schedule.'},()=>{
      f.housemates=f.housemates.filter(n=>n!==k)
      c.log('You help with the blankets and the little things that fell behind the box. The bed is ready again.')
    })
  if(f.housemates.length&&f.board!==c.day){
    const pay=f.housemates.length*((furnished(f,'linen')?3:2)-Number(f.laws.rent))
    act('board','Collect '+pay+' coin in board',{hours:0,hint:'Or take supper together. One choice per day.'},()=>{
      f.board=c.day
      money(c,pay,'In the earthen pot under the stair the money is dry and warm.')
    })
    act('feast','Eat together at the long table',{cost:{portStew:1},hint:'Improve every lodger’s bond and recover 12 health.'},()=>{
      f.board=c.day
      for(const k of f.housemates)bond(f,k)
      if(furnished(f,'shrine'))f.lamps++
      c.heal(12)
      c.log('The youngest person at the table tells a very long story. Every time they come to the end someone thinks of another detail that ought to go in.')
      if(f.housemates.length===3)c.mark('table','Set a table for four at the Eight Doors')
    })
  }
  if(furnished(f,'stair'))for(const k of ['Bank','Hill','Court'])
    add('steps'+k,'Private stair to '+c.place('port'+k).name,{group:'Private stair',hours:0},()=>{
      c.move('port'+k)
      close(f)
      c.log('Three short flights down to the street.')
    })
}
export function fits(c,add){
  const f=c.f
  for(const [id,[label,cost,hint]]of Object.entries(furniture))if(!furnished(f,id)){
    add('build'+id,'Build '+label,{group:'Furnishings',cost,hours:work(c,'craft')>=4?1:3,hint},()=>{
      f.furniture.push(id)
      c.xp('craft',2)
      c.log(label+' fitted. '+hint)
      if(f.furniture.length===6)c.mark('furnished','Made a bare room into a home')
    })
  }
}


// A dye bath holds two to four turns of colour. Beating fixes the newest
// layer. Rinsing removes the most recent unfixed layer.
const shades=[
  ['Dark wine','rrb','Dame Cole orders this shade every year on the anniversary of her first launch.'],
  ['Swallow’s egg','byy','A bolt for the first child entered at the chapel after the thaw.'],
  ['Green bronze','yybb','The customs men will take a hundred yards of it if it looks right in the wet.'],
  ['Faded brick','yrr','The kind of red you see on the cliffs above Dar.'],
  ['Hospital grey','rby','The sisters call it grey because the charter forbids clothing of any colour.']
]
const pigments={r:'madder',b:'woad',y:'onion skin'}
const recipe=index=>shades[index][1].split('').map(x=>pigments[x]).join(' → ')
export function bathScene(f){
  const d=f.dyed
  const index=f.order%shades.length
  return shades[index][0]+'. '+shades[index][2]+' Order · '+recipe(index)+'.'+(d?' In bath · '+(d.colors.split('').map(x=>pigments[x]).join(' → ')||'uncoloured')+'. Heat '+d.heat+'/4. Finish at 2–4.':'')
}
export function dye(c,add){
  const f=c.f,d=f.dyed,k=f.order%shades.length
  const use=(id,label,o,fn)=>add(id,label,{group:'Dye bath',...o},fn)
  if(!d){
    use('soak','Dress a bolt for the vat',{cost:{cloth:1,salt:1},hint:'The dye house supplies the bath. Meet the colour order to earn 8 coin and keep a bolt.'},()=>{
      f.dyed={colors:'',heat:2}
      c.log('The cloth is clean and wet all the way through. '+bathScene(f))
    })
    if(k>=1||f.order||c.has('portBolt',2))use('coat','Cut a Sunday coat',{cost:{portBolt:2},hours:2,hint:'Bring two bolts from the vats or Kingside. The coat grants 3 warmth, 2 speech and 1 craft.'},()=>{
      c.give('portCoat')
      c.log('Idel puts in two neat little pockets. “For when your hands don’t know what to do with the rest of you.”')
    })
    return
  }
  for(const [id,text]of Object.entries(pigments)){
    const h=d.heat+({r:2,y:-1,b:1}[id])
    use('dip'+id,'Dip in '+text,{hint:'Heat becomes '+h+'.',disabled:d.colors.length>=4?'Rinse or take out.':h<0||h>4?'Keep heat between 0 and 4.':undefined},()=>{
      d.colors+=id
      d.heat=h
      c.log('A stripe of '+text+' runs down the pole. '+bathScene(f))
    })
  }
  use('shake','Shake out in the yard',{hint:'Cool by two, to a minimum of zero.'},()=>{
    d.heat=Math.max(0,d.heat-2)
    c.log('Warm drops on your forehead. Heat '+d.heat+'.')
  })
  if(d.colors)use('rinse','Wash off the last colour',{hint:'Undo one dip. Reset heat to 2.'},()=>{
    d.colors=d.colors.slice(0,-1)
    d.heat=2
    c.log('The wash runs into the outer stream.')
  })
  const waste=work(c,'craft','fire')>=3
  use('fire',waste?'Draw waste heat from the flue':'Throw a log on',{cost:waste?{}:{wood:1},hint:'Reset heat to 2. Craft plus fire of 3 saves the wood.'},()=>{
    d.heat=2
    c.log('The surface begins to move again.')
  })
  const done=d.colors===shades[k][1]&&d.heat>=2
  use('take','Take the cloth out',{hint:done?'Matches order. Keep a bolt and 8 coin.':'Salvage ordinary cloth. Order stays open.'},()=>{
    f.dyed=null
    if(!done){
      c.give('cloth')
      c.log('They strip it back in the rinse pit and hand you a perfectly ordinary piece of wet cloth.')
      return
    }
    f.order++
    c.give('portBolt')
    c.give('coin',8)
    c.xp('craft',2)
    bond(f,'idel')
    move(f,'hand')
    c.log('Idel takes the cloth to the street to see the colour against an actual human face. “That one can go.”')
    if(f.order===5){
      c.mark('dye','Matched the five colours of the city')
      c.give('portDye',3)
    }
  })
}

