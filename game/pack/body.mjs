// The first life has the memory of a human occupation. The second may be
// imprinted on a particular quarry. Read c.job at the act, never on arrival.
const bodies={
  siege:[
    'There it is again. The drum. A single blow, water in a wooden bowl trembling at the rim. Then the wind lifts and you hear a horse trying to get its foot out of a hole on the far side of the wall.',
    'You have slept upright on a parapet. That particular exhaustion has a taste, like the inside of a brass cap. The spearmen give it off from the soft parts behind their knees. It is as good as blood.',
    'The tired horse gives its rider away. Two extra breath on a wolf catcher.'
  ],
  chart:[
    'The wall turns. Behind it the hill turns the other way. Once you spent an evening running your finger along the little black mark for home. Now it is travelling in your direction.',
    'One side of a nettle smells different from the other. Here was the rain when it fell. Here is the wind that dried it. There are a thousand countries in a yard of ditch.',
    'Your first catch on each hill signs the next hill too.'
  ],
  field:[
    'There are mouse holes along the mortar line. Under the last one there will be a little hard mound of clean wheat, enough to cup in two hands. You know because you have eaten it.',
    'One meal. Two. Another if they boil the hide. The black stubble goes by under your chest at the speed of flight. The part of you that used to count portions is still at work.',
    'Put by a private ration from every kill that gives meat. This reserve feeds the pack before the cache.'
  ],
  mill:[
    'The top stone rocks. You can see what wants doing here. A wedge at the trailing corner, a little packing under the bed. You get down on your hands and knees.',
    'Load on the forefeet. Weight of the hindquarters bearing down on the spring. When it lets go your spine nearly doubles in length. You do it again and again, purely for the use of the machine.',
    'Creep to load your hind legs. The next rush takes only one breath.'
  ],
  cell:[
    'There is somebody looking. You feel it in your face before you see the two yellow eyes below the coping. The thick smell of wet cloth comes back to you.',
    'Coat against the mouth. Wool under the tongue. Men shouting at a thing in the street. The pain arrived later. What you have kept of that day is the exact interval between the turn of a head and the closing of an eye.',
    'Once on each trail, turn an escape into silence. The quarry stays and alarm drops to zero.'
  ],
  court:[
    'A woman is singing a third below you. You close your mouth and the lower part goes on. The sound comes out through the crumbling mortar of the wall.',
    'You have much more throat than before. You put the dead groom’s part into it. Somewhere on the hill a dog stands up in its sleep and answers in the bride’s voice.',
    'A partner joins your bay. Together you raise no alarm with it and add four hold instead of two.'
  ]
}
export const opening=c=>bodies[c.past]?.[0]||'A smear of hair on the mortar. A sudden flood of saliva. Whatever passed under this wall is still close.'
export const remember=c=>bodies[c.past]?.[1]||'Your knuckles hit the ground. One shoulder slips, sockets turning over, and your full weight comes down on your wrists. You swallow a mouthful of grass.'
export const instinct=c=>bodies[c.past]?.[2]
export function denSmell(c){
  const f=c.f
  if(f.page==='circle'&&f.who!==null)return [
    'She lets you smell her mouth. Mud, stomach acid, a little silver grit from the bend in the river.',
    'Gall is asleep across the entrance. The forearm is swollen where an iron jaw once shut on it.',
    'The old dog is going blind. She bears down on the spot you occupied three seconds ago.'
  ][f.who]
  if(f.cub)return f.cub.age===0?'There is an odour particular to the navel of a new pup. When the wind changes you get up, turn round and check the hole again.':
    'The young one has begun coming back from the burn with blood on the hair above the eyes. So far, always its own.'
  if(f.still)return 'The floor has stopped lifting. You lie awake with all four feet planted, waiting for the breath that used to come through the turf. A sweet smell is getting into the bedding.'
  if(f.end==='empty')return 'Too much meat. You dig it up, drag it to the other side of the den and bury it again. In the morning the birds have found it.'
  if(f.generation)return 'The groove in the dirt was made by a heavier body. The one that left you a name. A tick, swollen hard as a bead, crawls out of the dry fur in the bottom.'
  if(f.taste)return 'From the gap in your back teeth the smell comes up, very faint now, and your stomach contracts.'
  return 'Bones bow out of the ground and go back in. Dry sleeping dirt under them. In the root of your tongue an ache for something warm.'
}
export function hillSmell(c,land){
  const f=c.f,h=f.hills[f.i],t=f.track
  if(t){
    if(t.gap===0)return 'Close enough to lose the shape of it. One patch of skin. The pulse moving under it.'
    if(t.gap===1)return 'The warm air off the body parts the hair around your nose.'
    if(t.cry)return 'First the hammering of your own voice in your head. Then the space it leaves in the air.'
    if(t.noise>=2)return 'The ears are up. A foot goes down so hard you feel it through your wrist.'
    return [
      'The wind pours the animal over your face. It has eaten. It has lain down beside something old.',
      'The scent comes in pieces. Head right. Head left. There it is.',
      'Your own track is going on ahead of you, much faster than you can go.'
    ][t.wind]
  }
  if(h.picked)return 'Crows walking in a ring where you fed. Nobody in the ring will move until you are well past it.'
  if(f.end==='empty'&&f.i===2)return 'Long grass over a ridge of little pale bones. No bell. The scent of a fox in the old lambing shed.'
  if(f.still)return [
    'The ground is warm under a thin crust. The hares have come out of it and will not go back in.',
    'A thick yellow skin on the water. Flies sit so close together that they look like the stones of a ford.',
    'A line of ewes is leaving the hill. No dog behind them, no boy with a crook ahead.',
    'The trees are leaning. Something is giving way underground. The air tastes of the back of your throat.',
    'A roll of fat under the turf has split in the sun. At night the smell goes all the way down to the river.',
    'Nothing here now to lift a single hair. At the edge a broad ditch is filling with rain.'
  ][f.i]
  return land[1]
}
export function grudge(c){
  const f=c.f
  if(f.end)return false
  return f.killers>0&&c.fame>=5
}
export function human(c){
  const f=c.f
  if(f.end==='empty')return 'A line of soot at the height of the old roofs. The sheep wash is full of rain and nettles. No smoke, no dogs. In the hard earth at the gate, a hundred identical prints of one cart wheel.'
  if(f.end==='cross')return 'Men folded up asleep in the straw. The dogs are on the benches. Each animal has kept a little of its old smell.'
  if(f.end==='toll')return 'The two legs under you are a warning. When they come down the path a woman gets up from the milking stool with her bucket still half empty.'
  if(f.end==='law')return 'Out beyond the agreed stones, the rib cage of a ewe. On this side of them, a boy throws a lump of turf at you to see if you will run.'
  if(grudge(c))return 'A strip of a dead rider’s shirt hangs from the lintel. On it, in sheep dye, the name '+c.name+'. Whoever wrote it had to start twice. The hand shook that badly.'
  if(c.done('plot:fair'))return 'The shepherd has one of your gourds over his door. He offers to cut it open. Visible through the thin green skin, a family of red spiders.'
  if(c.done('flora:common'))return 'The first woman through the gate was at the borough bench when they gave the verge back. She makes a space for you without asking the name.'
  if(c.done('flora:carriers'))return 'You recognise the blue carts from the borough hearing. At the gate the owner puts out a hand for his money.'
  if(c.fame>=9)return 'A girl in a yellow scarf mouths your name. She is making up her mind whether to call the dogs.'
  return {
    cell:'On the beam, a list of debts. Somebody has kept the old abbreviations. Your eye goes straight to the little hook that authorises the use of the lash.',
    siege:'The spears are leaning against the wall in sixes. There are sleeves over the points to keep them out of sight of the horses.',
    court:'The woman in the doorway is wearing a widow’s strip of white at the wrist. You know the verse she will have to sing when they cut it off.',
    field:'Three scoops to a pail and the boy shakes one level with the back of a knife. They have started measuring the feed.',
    chart:'On a fence post you find a mark from the survey. Half a mile out. The post went walking when the shadow of the hill passed over it.',
    mill:'A gate sags under its own weight. The carpenter has hung it with the diagonal taking the load in the wrong direction.'
  }[c.past]||'Roofs of turf reaching almost to the ground. Between them the steaming backs of sheep. Eve has a spear propped on her shoulder.'
}

// Taste is acquired by eating the same kind twice in succession. It is
// attached to a particular body, so the heir gets to start without it.
const flavours={
  grouse:'the last breath trapped in the shaft of a feather',
  hare:'the clear salt under the skin at the back of a hare’s leg',
  deer:'the dark muscle along the spine of a buck',
  fish:'the cold of the water, still in the belly of the pike',
  sow:'that thick rind over the shoulder of a sow',
  ram:'mutton, and the grit caught between the folds of the fleece',
  rider:'the taste of the little white buttons on a rider’s cuff',
  ghost:'a man’s last breath coming out through your teeth'
}
export const diet=f=>f.taste?'Fixed on '+f.taste+' · +3 hold on that prey, −1 on others.':f.lastKill?'Last kill · '+f.lastKill+'. Two of a kind fix the taste.':''
export function pressure(f,id){
  return f.taste?(f.taste===id?3:-1):0
}
export function forgotten(f){
  f.taste=null; f.lastKill=null
}
export function readKill(c,h,meat){
  const f=c.f, id=h.id
  if(id==='rider'){
    f.killers=(f.killers||0)+1
    if(f.killers===1){
      c.mark('blood','Left a rider on the fell')
      c.log('By daylight they will have the smell of you in a strip of her sleeve. If they learn your name, the cost of peace goes up.')
    }
  }
  if(meat){
    f.hills[f.i].picked=true
    if(c.past==='field'&&f.fat<6){
      f.fat++; c.log('A little goes against the cold days. Fat under the skin · '+f.fat+'/6.')
    }
    if(c.job==='field')c.give('packMeat')
    if(c.job==='hand')c.heal(3)
    if(c.job==='bear')f.fat=Math.min(6,f.fat+2)
    if(c.job==='waste'&&!['fish','grouse'].includes(id))c.give('packPelt')
    if(c.job==='oracle'&&!['fish','grouse'].includes(id)&&f.bonesAt!==f.turn){
      f.echo++; f.bonesAt=f.turn
      c.log('A short life in the spaces between the ribs. When the light goes through it you can take that memory into the den.')
    }
  }
  if(c.job==='edge'&&id==='rider'){
    c.give('coin',8)
    c.log('A clipped coin on a leather thong in the woman’s shirt. Worth eight to the company that hired you.')
  }
  if(c.job==='palm'&&['rider','ram'].includes(id))c.give('coin',3)
  if(!flavours[id])return
  if(f.lastKill===id&&f.taste!==id){
    f.taste=id
    c.mark('taste','Learnt to crave a single kind of prey')
    c.log('What the mouth remembers is '+flavours[id]+'. Everything else has started to taste of water. '+diet(f))
  }
  f.lastKill=id
}
export function shift(c,id){
  const f=c.f,h=f.track
  if(c.past==='siege'&&id==='rider'){
    h.air+=2;c.log('A weave in the horse’s gait. You heard it a hundred times outside the gate in winter. Two extra breath.')
  }
  if(c.job==='wolf'&&['deer','hart','rider'].includes(id)){
    h.gap=Math.max(1,h.gap-2)
    c.log('There is a lip of land downwind that will take a horse at full gallop. You come up behind it.')
  }
  if(c.job==='ford'&&id==='fish'){h.gap=0;c.log('You put your head down in the slack water. The current brings the fish up against your jaw.')}
  if(c.job==='glass')h.watch=true
  if(c.job==='salt'&&id==='rider')h.scent=3
  if(c.job==='clock')h.fixed=true
  if(c.job==='oath'&&id==='ghost')h.air+=3
  if(c.job==='hand'&&id==='sow')h.scent=2
}
export function guide(c,add){
  const f=c.f, h=f.track
  if(!h)return
  if(c.past==='chart'&&!h.contour&&h.gap>1){
    const j=(f.i+1)%6
    add('contour','Cut across a contour',{group:'The slope',hint:'Close two lengths. Use one trail on the next hill.',
      disabled:f.hills[j].stock?undefined:'Next hill stripped.'},()=>{
      f.hills[j].stock--;h.contour=true;h.gap-=2
      c.log('Along the same line of damp running through the grass. When you turn in, the clean smell comes so hard against your mouth that you cough.')
    })
  }
  if(c.job==='folio'&&f.taken.includes(h.id)&&!h.copied)add('repeat','Repeat an old approach',{group:'The slope',hint:'Once per hunt of a familiar animal. Clear alarm and restore one breath.'},()=>{
    h.copied=true;h.noise=0;h.air++
    c.log('You trace the shape left by the last kill, exactly as it was written into the ground.')
  })
  if(c.job==='glass'&&!h.reflected&&h.gap>0)add('glare','Wait for the glare',{group:'The slope',hint:'Close one, no alarm. Costs two hours.',hours:2},()=>{
    h.reflected=true;h.gap--;c.log('Against the low sun your shadow stretches right up to the stone. The white rim round the eye is all you see of the movement.')
  })
}
export function callings(c){
  return {
    clock:'A rush or creep leaves the wind where it was.',
    wolf:'Cut two lengths from a long chase after a buck, rider or the hart.',
    oracle:'One catch of a four-footed beast each season gives a memory.',
    ford:'A pike comes straight into reach.',
    edge:'Eight extra coin on a rider.',
    bear:'Meat kills bank two extra winter rations.',
    waste:'Skin a second pelt on four-footed prey.',
    hand:'A meat kill heals three. Two silent moves against sows.',
    field:'One more meat per edible kill.',
    palm:'Lift three coins from the bell strap or saddle.',
    salt:'Three silent approaches to a rider.',
    glass:'Use the glare to close a length.',
    folio:'Repeat a familiar hunt to clear alarm.',
    oath:'Three extra breath against the marquis.'
  }[c.job]
}
export function butcher(c,add){
  const f=c.f,group='The kill'
  if(f.taste)add('fast','Go hungry until the taste fades',{group,hours:c.job==='bear'?2:8,hint:'Lose the hold bonus and penalty. Keep all your meat.'},()=>{
    forgotten(f);c.log('The first time the sound of a jaw working in the dark wakes you, you get up. The second time you let it go on. By morning you are ready for anything.')
  })
  if(f.echo&&f.generation&&!f.voice&&f.lost&&!f.gifts.includes(f.lost))add('echo','Call the vanished wolf',{group,hint:'Spend a memory to get back the first gift lost to succession.'},()=>{
    f.echo--;f.gifts.push(f.lost);f.voice=true
    c.log('A sound comes out of the dark that only you will ever hear. For an instant you feel the weight of the old animal on your back.')
  })
}
