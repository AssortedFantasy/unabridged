import {law} from './board.mjs'

const supply=(name,desc,tags,value)=>({name,desc,tags,value})
const kit=(name,desc,tags,value,slot,traits)=>({...supply(name,desc,tags,value),slot,traits})
export const items={
  pgLoaf:supply('Hospice ration','A packet of dry bread and onion. Issued in fours at the hospice. Feed a ward or carry it on a long stage.','food ration grain',2),
  pgPatch:supply('Fuller’s square','Close felt, twice beaten, with a place to run a cord. For repairs, kit and sleeping mats.','cloth felt wool textile',4),
  pgTaper:supply('Burial light','A little wick stiffened in a mixture of tallow and beeswax. Hospitals, hearses and readers all use them.','wax fuel light',3),
  pgBoard:supply('Seasoned plank','A mill mark on the end guarantees the wood against rot for one winter.','wood timber material',4),
  pgPage:supply('Sheet in two hands','Testimony copied twice with the witnesses in different rooms. For canvassing, teaching and public notices.','paper document',4),
  pgSalve:supply('Wound dressing','A strip of boiled lint in a painted tin. Bind wounds while walking or treat a casualty at the hospice.','medicine',4),
  pgRice:supply('Mother Dain’s dole','A small measured sack of rice. Keeps well on the road. Food for the hospice kitchen.','food grain',3),
  pgSlate:kit('Pupil’s slate','A notch for every child you have taught to sign. Useful when making corroborated copies.','stone slate tool',11,'offhand',{focus:2,lore:1}),
  pgCrutch:kit('Forked staff','A pad of sheep’s wool tied at the fork. On a steep stage you can put nearly all your weight on it.','tool wood',8,'hand',{haul:2,speed:1}),
  pgScarf:kit('Burial band','Black wool with a neat white hem. Worn by the person designated to speak for a family.','wool cloth garment',12,'head',{warmth:2,speech:2}),
  pgHood:kit('Fuller’s hood','The rain runs into a little channel at the back.','garment wool waterproof',14,'head',{rain:3,warmth:1}),
  pgCloak:kit('Tenant’s cloak','Nine different farm marks on the patches. It doubles as a light tent.','garment textile wool',19,'back',{rain:2,warmth:3,haul:1}),
  pgLamp:kit('Sickroom lamp','A metal screen turns to throw light upon a single pillow.','tool light metal',18,'offhand',{sight:2,heart:1}),
  pgBuckle:kit('Hearth plate','A discarded breastplate, repaired for use by the night patrol.','iron metal armor',26,'body',{guard:1,might:1,vigor:4}),
  pgClogs:kit('Slater’s clogs','Little flat nails secure a leather sole to the wood.','wood garment',13,'feet',{speed:2,guard:1}),
  pgCross:kit('Pilgrim’s crossing','Two plain sticks joined with a loop of wool. Lets the bearer speak in the Road Meeting.','sacred',8,'charm',{speech:1,spirit:2}),
  pgPaper:kit('Circular of the eight wards','The election return with the names of the poor written on the other side.','document',20,'tool',{lore:1,guile:1}),
  pgMitts:kit('Ada’s oven gloves','Repaired with seven little crescents of kid.','garment wool leather',13,'offhand',{fire:2,craft:1}),
  pgRosary:kit('Row of hard seeds','Each has a name cut in it, taken from the list of the escort on Black Wednesday.','sacred',16,'charm',{focus:2,heart:1}),
  pgBall:kit('Dented lead ball','A soldier kept it in a little bag for the rest of his service.','lead relic',6,'charm',{guard:1,sight:1}),
  pgBell:kit('Door bell of the hospice','A brass bell barely wider than a thumb. On a dark road, a signal for help.','brass metal',17,'charm',{speech:1,heart:1}),
  pgLand:kit('A tenant’s bond','For the first time on the road the line marked tenant includes a child’s name.','document',32,'tool',{speech:2,craft:1}),
}
const fats=['oil','wax','resin','fat']
const foods=['food','fruit','nut','grain','vegetable','honey','berry','sugar']
const weaves=['fiber','cloth','thread','wool','felt','fur','leather','silk','linen','cotton','textile']
const beams=['timber','wood','hardwood','softwood','stick','bamboo']
const salves=['herb','medicine','moss','honey']
const pages=['dye','pigment','ink','charcoal']
const omit=['pgLoaf','pgPage','pgBoard','pgPatch','pgTaper','pgSalve']
// Player picks an exact item to spend. No automatic selection even when a
// single tagged item is available. Tiers apply to the yield, not the price.
const batches={
  bread:['Bake for the road','pgLoaf',foods,'heart',2,'The onion goes in last, straight from the pan. You tie up the hot packets with a warning to open them before they sweat.'],
  felt:['Beat out lining','pgPatch',weaves,'craft',1,'A steady knock in the back room of the wash house. Steam comes up between the boards. Eventually you have to stand on the felt to get the last of the water out.'],
  cut:['Cut planks','pgBoard',beams,'craft',1,'The long iron blade thrusts up through the pit. It is wet with the sap of the outer wood. You chalk a little line beneath the mill mark.'],
  wick:['Dip lights','pgTaper',fats,'craft',2,'The women at the dipping bench are making a long wick for an all-night wake. You work beside them, pinching off the ends as they cool.'],
  write:['Corroborate a deposition','pgPage',pages,'lore',1,'You lay the sheets side by side and run a nail under each word. The distance between “I saw” and “he saw” is the width of a thumbnail.'],
  lint:['Roll dressings','pgSalve',salves,'heart',1,'In the wash house someone has written an old soldier’s observation above the boiler. All wounds look alike from this end of the bandage.']
}
const recipes={
  pgCrutch:[0,{pgBoard:1},'You try the fork under each arm before cutting the staff to length.'],
  pgScarf:[1,{pgPatch:1,pgTaper:1},'You run the thread through the wax. The hem rolls up in the palm of your hand.'],
  pgHood:[2,{pgPatch:1,pgTaper:2},'You melt down the lights to seal the seams. A cup of water runs right off the crown.'],
  pgCloak:[3,{pgPatch:3,rope:1},'You leave a loop of stout cord at each corner. A line of children try their strength against it.'],
  pgLamp:[2,{iron:1,pgTaper:2},'The patient in the next bed is fast asleep by the time the dresser finishes her rounds.'],
  pgBuckle:[4,{iron:2,pgPatch:2},'An old puncture at the breast has been covered by a little flower. You choose to leave it there.'],
  pgClogs:[2,{pgBoard:1,pgPatch:1},'A hammer, an awl, a curb to walk up and down until the last loose nail has been found.'],
  pgSlate:[1,{pgPage:1,pgBoard:1},'The first lesson is the difference between a single line, meaning one sack, and a single line meaning ten.']
}
function material(c,key){
  const tags=batches[key][2]
  return Object.keys(c.state.bag).filter(k=>{
    const i=c.items[k]
    return i&&!omit.includes(k)&&!i.tags.includes('poison')&&!i.tags.includes('currency')&&i.tags.some(t=>tags.includes(t))
  })
}
function amount(c,key,k) {
  const [,product,,skill,n]=batches[key]
  const fine=c.rank(skill)>=4 || key==='write'&&c.wears('pgSlate') || key==='bread'&&c.wears('pgMitts')
  return n+(c.item(k).value>=7?1:0)+Number(fine)+Number(product==='pgLoaf'&&law(c.f,'granary'))
}
export function kitchenScene(c) {
  const f=c.f
  if(f.mix){
    const [label,product,tags,skill,n]=batches[f.mix]
    return label+' · choose one ingredient for '+n+' '+c.item(product).name+' before bonuses. '+skill+' 4 adds one. Value 7 adds one. Suitable materials · '+tags.join(', ')+'. Equipped pieces and rare stock will be consumed if chosen.'
  }
  if(f.works==='kit')return 'You can cut and fit gear on your own, or pay Ada two coin per missing point of Craft. Equipment works anywhere while worn. All materials on this bench come from the kitchen or the ordinary market.'
  if(f.works==='trade')return 'The hospice buys up to eight consignments of supplies per term. '+(8-f.sold)+' left. Hospital stock bought for coin here can go on your journeys or into the district houses.'
  return 'A narrow stair from the wash house runs up through a saw pit to the kitchen. Ada has bought the place twice over and the chapter still charges her rent.\n\nPrepare supplies with materials from your pack. Craft, Lore and Heart 4 improve batches. You can hire out here even with empty pockets.'
}
export function workshop(c,add) {
  const f=c.f, group='Hospice work'
  if(!f.mix)for(const [k,label] of [['','Prepare supplies'],['kit','Make equipment'],['trade','Hospital stores']])if(f.works!==k)add('work'+k,label,{group,hours:0},()=>{
    f.works=k;c.log(kitchenScene(c))
  })
  if(f.works==='kit'){
    for(const [k,[rank,materials,line]] of Object.entries(recipes)){
      const cost={...materials},n=Math.max(0,rank-c.rank('craft'))
      if(n)cost.coin=n*2
      const i=c.item(k)
      add('fit'+k,'Make '+i.name,{group:'Fitting bench',hours:2,cost,hint:i.slot+' · '+Object.entries(i.traits).map(([t,x])=>t+' +'+x).join(', ')+(n?'. Ada helps for '+n*2+' coin. Craft '+rank+' needs no help.':'')},()=>{
        c.give(k);c.xp('craft',2);c.log(line)
      })
    }
    return
  }
  if(f.works==='trade'){
    for(const [k,price] of [['pgLoaf',2],['pgPatch',4],['pgBoard',4],['pgTaper',3],['pgPage',5],['pgSalve',4]]) {
      const item=c.item(k).name
      add('shop'+k,'Buy '+item,{group:'In stock',hours:0,cost:{coin:price}},()=>{
        c.give(k);c.log('Ada puts the coins through a crack in the lid of a biscuit tin. You take a '+item+'.')
      })
      const pay=price-1+Number(c.rank('heart')>=5)
      if(c.has(k))add('send'+k,'Deliver '+item+' for '+pay+' coin',{group:'Consignments',hours:0,cost:{[k]:1},disabled:f.sold>=8?'Orders filled until next term':'',hint:'Heart 5 earns the full market price.'},()=>{
        f.sold++;c.give('coin',pay);c.log('She signs the slip on the broad back of a ladle. '+pay+' coin.')
      })
    }
    return
  }
  if(!f.mix){
    for(const [k,[label,id,,skill,n]] of Object.entries(batches)) {
      add('batch'+k,label+'…',{group:'Preparation',hours:0,hint:n+' '+c.item(id).name+' before bonuses. '+skill+' 4 adds one. Value 7 adds one.'},()=>{
        f.mix=k;f.offset=0;c.log(kitchenScene(c))
      })
    }
    add('scull','Work in the scullery',{group,hours:4,hint:'Earn 3 coin, a ration, a light and a lesson in Craft.'},()=>{
      c.give('coin',3);c.give('pgLoaf');c.give('pgTaper');c.xp('craft',2)
      c.log('From the door of the chapel to the last place at table every stone in the floor has to be done by hand. Ada works from the other end and you meet in the middle. Three pennies, a light and something to eat.')
    })
    return
  }
  const key=f.mix, [,out,,skill,,text]=batches[key]
  const eligible=material(c,key)
  const size=6, offset=f.offset<eligible.length?f.offset:0
  for(const k of eligible.slice(offset,offset+size)) {
    const n=amount(c,key,k)
    add('process'+k,'Spend '+c.item(k).name+' → '+n+' '+c.item(out).name,{group:'Choose material',cost:{[k]:1},hours:2,hint:(c.wears(k)?'Equipped. ':'')+'Uses this item permanently. '+c.item(k).desc},()=>{
      c.give(out,n);c.xp(skill,2)
      f.mix='';f.offset=0
      c.log(text+' You take '+n+' '+c.item(out).name+'.')
    })
  }
  if(eligible.length>size)add('more','Next materials ('+(offset+1)+'–'+Math.min(offset+size,eligible.length)+' of '+eligible.length+')',{group,hours:0},()=>{
    f.offset=offset+size>=eligible.length?0:offset+size;c.log('You bring another armful up from the store room.')
  })
  add('unpack',eligible.length?'Put the materials away':'No suitable materials · return',{group,hours:0},()=>{
    f.mix='';c.log('You wipe the bench down with the flat of your hand.')
  })
}
