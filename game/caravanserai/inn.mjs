import {name,rating} from './cliff.mjs'

export function innText(c,i){
  const f=c.f
  if(!i){
    if(f.freight&&f.arrears&&!f.stop)return 'The first passenger coach hangs from two hooks. Send it down the freight line to choose a permanent stop in the gardens.'
    if(!f.visited.includes(10))return 'Senna, the innkeeper, holds a live coal in a pair of tongs. “For the signal fire. I’ve got my aunt down there with the last caravan. Clear a wheel on each tier on your way down. I’ll get the road working.”'
    if(f.moved.tel&&!f.arrears)return 'A crew of twelve is sitting cross-legged in the yard. They have come to ask Aunt Tel about nine years’ pay.'
    if(f.arrears==='crew')return 'The brake crew owns the road. On the gate in red paint, a passage timetable and twelve signatures.'
    if(f.arrears==='paid')return f.stop?'The boy in the green coat is calling out the stops. “'+name(f.stop)+'! Tin Beach! Mind your hats!”':'The crew has taken its back pay. A boy sells half-hour visits to the far side of the rail on a string.'
    return f.kin?'Three pairs of children’s shoes and a big row of muddy travellers’ boots stand outside the long room.':f.foster?'Thirty sets of shoes sit in tidy rows outside the dormitory.':'The mules turn their heads together when the brake is turning.'
  }
  if(i===10)return 'On the black water a rope lifts and falls in small arches. It leads to a folded boat. A man up to his knees in the water is teaching a rock to come when he whistles.'
  return 'Bearing '+rating(f,i)+(f.braced.includes(i)?' · braced':'')+'. '+(f.line.includes(i)?'The cable comes through here.':'The wheel stands idle.')
}
function accounts(c,add){
  const f=c.f
  if(!f.moved.tel||f.arrears)return
  const group='Nine years’ wages'
  if(!f.secret&&!f.hearing&&!f.moved.judge&&!f.tally){
    add('question','Ask who owns the road',{group,hours:0},()=>{
      f.tally=true;c.log('“I do,” says Tel. “We do,” says Senna. A man in overalls brings you a receipt issued by the crown for the purchase of one vertical highway out of his own wages. “You can check the stubs at Brake House. Or send the judge down to look.”')
    })
  }
  const proof=f.hearing||f.secret||f.moved.judge||f.stubs
  const price=f.hearing?0:c.rank('heart')>=4||c.done('road:canal')?4:10
  add('deed','Register the road to the crew',{group,cost:price?{coin:price}:{},disabled:proof?'':'Search Brake House or send the judge down',hint:'Permanent. An extra hand on the brake (+1) and a crew harness. Public testimony waives the fee.'},()=>{
    f.arrears='crew';c.mark('crew','Conveyed the vertical road to the people who built it');c.give('caravanseraiBelt');c.xp('heart',3)
    c.log('The man in overalls signs for the first yard of cable. The others take a yard apiece until the end of the first page. “And the rest,” says Tel, and draws a long line all the way to the foot of the book.\n\nThey take the locks off the brake. There will be two hands on it from now on.')
  })
  add('buyout','Auction the naming rights',{group,hint:'Permanent. The crew gets cash, Tel keeps the road. Receive 18 coins and name the inn.',input:{label:'Name on the arch',initial:'The Long Drop',limit:36}},text=>{
    f.inn=text||'The Long Drop';f.arrears='paid';c.give('coin',18);c.mark('paid','Settled a debt of nine years at the Long Drop')
    c.log('“'+f.inn+'.” The painter tests it on the air first. Senna pours out a sack of coin on the ground like grain. By the time the first coat dries the whole crew is drinking under the new sign. Eighteen coins come back to you as auctioneer’s share.')
  })
}
function family(c,add){
  const f=c.f,group='The long room'
  if(!f.moved.cradle)return
  if(f.foster&&!f.kin){
    add('nameDay','Hold a naming day',{group,hours:3,disabled:!f.moved.letters&&!f.moved.teachers&&c.rank('heart')<3?'Find the post, send the teachers or bring heart 3':'',hint:'Trace the children’s families. Keep the long room open as a hostel for travellers.'},()=>{
      f.kin=true;c.mark('kin','Put thirty families back in touch')
      c.log('For every child there is a place at the table and for every place a sheet of paper. They draw kitchens and the view out of windows. People come from eighty miles away to look, and to put an address on the back. Three of the children carry on sleeping here by choice.')
    })
    if(!f.ward)add('house','Make the long room a permanent school',{group,cost:{bread:2},hint:'Open a school before the reunion. The children give you a way to address one animal at a time on the lake.'},()=>{
      f.ward=true;c.xp('heart',2);c.log('The first lesson is a note high enough to set a cup ringing. “That’s his name,” one of the boys says. “They’ve all got different names.” Your new pupils teach you three notes for the beasts on the Sound.')
    })
  }else if(!f.parcel)add('parcel','Open the families’ parcel',{group,hours:0},()=>{
    f.parcel=true;c.give('bread',3);c.give('cloth',1);c.log('There is a small ember wrapped in bread, still hot, and a length of cloth with thirty black handprints on it.')
  })
}

export function inn(c,add,i){
  const f=c.f,group='Cliff work'
  if(!i){
    accounts(c,add);family(c,add)
    if(f.moved.palm&&f.picked<f.runs)add('pick','Pick the black dates',{hint:'Once per haul. Eat at a landing for six health.'},()=>{
      f.picked=f.runs;c.give('caravanseraiDates');c.log('A bird eats the first one on the way down. You get the next.')
    })
    if(f.moved.ark)add('coast','Take a sand boat to Shingle Bay',{hours:2,hint:'One way. Return by Ibis Gate.'},()=>{
      c.move('coast');c.log('The runners part the sand like butter. For a moment the curling lips of the dunes and the long white breakers are the same thing.')
    })
  }else if(i===10){
    if(f.moved.teachers&&!f.lesson)add('lesson','Learn the three private calls',{group,hint:'Signal a single beast on the Sound.'},()=>{
      f.lesson=true;c.log('The masters smack the soft pads of their thumbs on little clay pots. The open lip is for a bull. A hand laid flat on the mouth of the pot calls the mother. Close it with your cheek to call the calf.')
    })
    if(!f.call&&!f.horn)add('horn','Make a horn for the bull',{group,hours:c.rank('craft')>=3?1:3,hint:'Drive the bull away from your boat. Or let the boats and tide organ pass in midair.'},()=>{
      f.horn=true;c.log('A carpenter gives you a hollow section of mast. You stretch a bladder over the end and wet it in the shallows. Your first note knocks a row of birds off the wire.')
    })
  }else{
    if(!f.braced.includes(i))add('brace','Brace the guide wheel',{group,hours:2,
      cost:f.moved.masons||c.rank('craft')>=4?{wood:1}:{wood:1,iron:1},hint:'Raise the bearing here by two. The bridge builders brace a whole line on passage.'},()=>{
      f.braced.push(i);c.xp('craft');c.log('The axle settles into the new bed. Bearing '+rating(f,i)+' at '+name(i)+'.')
    })
    if(i===1&&!f.mane)add('combHair','Separate the tails with a comb',{group,hours:2,hint:'Take one coil of spare line.'},()=>{
      f.mane=true;c.give('rope');c.log('The tails reach all the way into the cloud. Most are black. One white one comes away in your hands, a perfect rope.')
    })
    if(i===2&&!f.stubs&&!f.arrears)add('stubs','Read the copper pay stubs',{group},()=>{
      f.stubs=true;c.log('Each brass tongue ends in a number and a hole. Strung on a wire, they make a ladder nine years long. Up at the top, in place of a final payment, a small stamped picture of the road itself.')
    })
    if(i===3&&!f.chisel)add('carve','Fit a second horn to the gate',{group,hours:2,hint:'Keep the shavings and a spare timber.'},()=>{
      f.chisel=true;c.give('wood',2);c.log('The man in the apron lets you shave the last horn to a point like its twin. You take two lengths of dry cedar home.')
    })
    if(i===4&&!f.birds)add('birds','Look under the bird sieve',{group},()=>{
      f.birds=true;c.give('caravanseraiRing');c.log('“Not for eating,” the girl warns you. “Look at their legs.” Each bird carries a metal ring from a different waterhole. One of them bears the five little teeth of the Blue Pans, hundreds of miles away. The girl lets you take the ring.')
    })
    if(i===5&&!f.heard)add('listen','Whistle through the arches',{group,hint:'Learn how the beasts on the lake hear.'},()=>{
      f.heard=true;c.xp('lore');c.log('Four echoes in an exact straight line. When you put your hand across one ear only the last one comes back. The little boy who has been copying you points down at the lake. “You can turn them with that. As long as they see the same bit of sky.”')
    })
    if(i===6&&!f.bath)add('bathe','Sleep in the steam caves',{group,hours:3,hint:'Heal fully and gather mineral salt.'},()=>{
      f.bath=true;c.heal(c.maxHp);c.give('salt',3);c.log('Salt crystals make a little necklace round your wrist where it lies just above the steaming water.')
    })
  }
  for(const [id,hp] of [['caravanseraiDates',6],['caravanseraiHoney',8]])if(c.has(id)&&c.hp<c.maxHp)
    add('eat'+id,'Eat '+c.item(id).name,{group:'Provisions',hours:0,cost:{[id]:1},hint:'Heal '+hp+'.'},()=>{c.heal(hp);c.log('Sweetness on your fingers for the rest of the day.')})
}
