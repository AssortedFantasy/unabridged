// Two bells at the pithead. Accept explicitly, then only railway beats count.
// A delayed rescue never deletes a person from the game. The injury determines
// who can work, how the inquest opens and where to look for them.
// deep:shift, deep:lifted, deep:paybook, deep:families, deep:accord / deep:wages.
// Aul checks marks and letters. No dependencies on the far side of a crossing.
import {bench,stock,benchInit} from '../marrow/kit.mjs'
export const stores={
  deepPearl:stock('Pressure pearl','Firedamp condensed by water. Nell buys these or sets them in lamps.','gem shell jewel precious luxury white',9,'charm',{sight:1,luck:1}),
  deepHorn:stock('Winding horn','Drive off a railway beast at the risk of a rockburst.','instrument tool bone',22,'offhand',{wild:1,speech:2}),
  deepShell:stock('Glass nautilus','A fossil still occupied by the sea. Useful for horns, taps and taming lice.','material fossil shell glass jewel',12),
  deepRind:stock('Blue scale','The dark, hard outer rind of ore at the waterline.','material ore mineral copper blue metal',3),
  deepChalk:stock('Tailor’s chalk','A dusty seam between two levels of jet. Sticks to wet cloth.','material stone rock mineral chalk abrasive powder white',2),
  deepPitch:stock('Mine pitch','Distilled from jet. Fills cracks and burns fiercely in the lamp.','oil resin fuel wax black',4),
  deepGlass:stock('Threaded spar','Light doubles through this clear stone. You can see the fibers that run through it.','crystal glass gem abrasive material',7),
  deepHide:stock('Shed pit hide','Scrape the inner side before sewing.','leather fur hide material',4),
  deepProp:stock('Screw prop','Hold up a broken roof or lever a slab aside.','wood brace tool',6),
  deepMallet:stock('Dead-blow hammer','A little lead shot in the head takes up the force that would run down the handle.','tool hammer',14,'hand',{dig:2,might:2}),
  deepLamp:stock('Blue safety lamp','Carry in the off hand. Adds five beats to each new wick and shows the second beast move.','tool metal lamp',20,'offhand',{sight:2,fire:1}),
  deepBoots:stock('Driver’s clogs','Iron toes and a trick heel with room for most of a purse.','garment footwear wood',15,'feet',{stealth:1,might:2,haul:1}),
  deepCap:stock('Surveyor’s hood','Chalk grid on the visor. It measures distance without taking either hand off a rope.','garment cloth tool',22,'head',{lore:1,dig:1,sight:2}),
  deepPack:stock('Pit panniers','Turn the wooden frame sideways to carry an injured person.','garment wood furnishing',20,'back',{haul:4,guard:1}),
  deepHound:stock('Retired pit hound','Little, irritable and very fond of baths. Knows the way home.','animal companion',24,'mount',{wild:2,stealth:1,sight:2}),
  deepOilskin:stock('Tern oilskins','A miner’s long jacket. Each button is tied on separately with copper wire.','garment cloth waterproof',24,'body',{rain:3,warmth:2,fire:1,guard:1}),
  deepSquare:stock('Forewoman’s square','Stamped with the mine stamp. Accepted at the assay office.','tool metal',25,'tool',{craft:2,focus:2}),
  deepBook:stock('Sol’s paybook','The timekeeper started a second record after somebody erased his shifts. Show this at the Court of Open Wills in Aul.','key paper record',1),
  deepWatch:stock('Pit watch','Stopped on the descent. Nell’s scratches on the back count the hands who came up.','key clock brass',20,'charm',{heart:1,luck:1,spirit:1})
}
const plans=[
  ['deepMallet',{deepRind:1},['wood','stick','hardwood'],'A plug holds the shot in. Nell taps your wrist to see how the weight comes back.'],
  ['deepBoots',{deepRind:1},['leather','wood','cloth'],'The driver insists on a little brass nail under the instep. Counts as a spare if you throw one in the field.'],
  ['deepLamp',{oil:1,deepRind:1},['gem','glass','crystal'],'In the old lamps the men used to see themselves in the flame. Yours makes a little blue circle on the ground.',1],
  ['deepCap',{deepChalk:1,deepGlass:1},['cloth','fur','felt'],'You square the chalk grid against a house on the opposite hill.',1],
  ['deepPack',{deepHide:1,wood:1},['rope','fiber','leather'],'Nell adjusts the buckles. They sit so close you can feel them when you breathe.',1],
  ['deepOilskin',{deepPitch:1,deepRind:1},['cloth','canvas','leather'],'The lining below the collar is light enough to write a home address. Nell has done that part herself.',2],
  ['deepSquare',{deepGlass:1,deepChalk:1},['metal','steel','bronze'],'You cut a true right angle by scribing a circle on the table. The new mark goes right across the names of the last shift.',2]
]
export const newRail=()=>({
  ...benchInit(), samples:{}, bell:'',barriers:[3,4,5],petUses:0,rescued:[],late:[],time:0,
  spoken:[],proof:[],court:'',claims:[],compDay:0,
  hound:false,tribute:false,stone:false
})
const crew=[
  ['Ena Vell',4,'2C','You see the lamp first. A woman, knees drawn up to her chest, is turning the knob of the broken lamp with her good hand.','She asks for the time three times on the way up. The third time you tell her it’s getting on for supper and you’re buying.'],
  ['Pell',10,'4C','An old man stands with his palms against the roof. It hasn’t moved for an hour and a half but every time he shifts his feet he feels the weight coming down again.','A young man runs to embrace him. Pell bites him hard on the shoulder. Only then do you see him let go of the rope.'],
  ['Nias',16,'6C','The apprentice is wrapped up in the canvas they use for the dead. The sound you thought was water in a gutter is a series of short hard breaths.','For a moment his teeth will not let the cloth go. The pit dog noses under the blanket and he turns away to laugh.']
]
const remaining=f=>crew.flatMap(([n,,p],i)=>f.rescued.includes(i)?[]:[n+' at '+p]).join(', ')
const people=xs=>xs.map(i=>crew[i][0]).join(', ')||'none'
function resolve(c) {
  const f=c.f
  f.bell='home'
  f.late=crew.flatMap((_,i)=>f.rescued.includes(i)?[]:[i])
  c.mark('shift','Accounted for the night shift at Copper Delve')
  if(f.late.length) c.log('The main chain begins to jump on the drum. The reserve crew goes in under the old road and gets the rest out after dark. They carry '+people(f.late)+' away on boards. Meet the families at the Fox and Firkin.')
  else {
    c.mark('lifted','Brought three workers out before the chain slipped')
    c.log('The last person you lift is still in the air when the chain slips. Only when Nell stops winding do you hear the sound coming from her. Go to the Fox and Firkin when you are ready.')
    c.give('deepWatch')
  }
  c.log('The timekeeper is dead. He died on the first fall. Nobody has told his girl yet.')
}
export function rescueBeat(c,noise) {
  const f=c.f
  if(f.bell!=='running') return
  f.time-=1+Number(noise>=4)
  if(f.time<=0) resolve(c)
  else if(f.time<4) c.log('The chain jumps. '+f.time+' beats left before the reserve crew takes over.')
}
export function incident(c) {
  const f=c.f
  if(f.bell==='ready') return 'The bell keeps sounding. Descend to start the rescue. Prepare props at the mine before you go.'
  if(f.bell==='running') {
    const i=crew.findIndex(x=>x[1]===f.at)
    return 'Reserve clock · '+f.time+' beats. '+remaining(f)+'. Only railway beats advance the clock. Loud shocks (4+ strain) cost one extra.'+
      (c.at==='deepPit' && i>=0 && !f.rescued.includes(i)?'\n\n'+crew[i][3]+' Obstruction '+f.barriers[i]+'. Lift clear at zero.':'')
  }
  if(c.at==='mine' && f.bell==='home') return 'Families are waiting at the Fox and Firkin.'
  if(c.at==='mine' && f.bell==='account' && !f.court) return 'The inquiry needs two pieces of evidence or a record from Aul. Found · '+(f.proof.join(', ')||'nothing')+'. Look at 3E, 5C and 7W.'
}
export function lead(f) {
  if(f.bell==='running') return remaining(f)+'. '+f.time+' beats.'
  if(f.bell==='ready') return 'Descend to start the night shift rescue.'
  if(f.bell==='home') return 'Meet the families at the Fox and Firkin.'
  if(f.bell==='account' && !f.court) return 'Inquire at Copper Delve. Search 3E, 5C, 7W. Take Sol’s paybook to Aul.'
  if(f.court && !f.tribute) return 'Find Ena at the Fox and Firkin.'
}
export function startShift(c) {
  const f=c.f
  if(f.bell==='ready') {
    f.bell='running'
    f.time=15+Math.min(3,Math.floor(c.rank('lore')/3))+Number(c.done('after:warden'))+Number(c.done('marrow:school'))
    c.log('Nell backs off the ratchet and the little wheel begins to chatter. '+f.time+' railway beats. At zero the reserve crew gets the rest out badly hurt. Keep to the central landings.')
  }
}
export function dogsAndTools(c,add) {
  const f=c.f
  if(!f.tours)return
  bench(c,add,plans,'Nell’s tool room')
  if(f.needle)return
  if(f.bell==='running'||f.bell==='ready')add('reserve','Send the reserve crew instead',{
    group:'The night shift',hours:6,
    hint:'Final. End your rescue. '+remaining(f)+' will come up injured. Keep everyone already lifted safe.'
  },()=>{
    f.time=0
    c.log('You leave the bell cord in Nell’s hand. She draws the long slow signal for the back road.')
    resolve(c)
  })
  add('props','Cut screw props',{group:'Pit supplies',cost:{wood:1,ore:1},hint:'Spend below to lever a fall or relieve strain. Two props. Three at craft 3.'},()=>{
    c.give('deepProp',2+Number(c.rank('craft')>=3))
    c.xp('craft',2)
    c.log('One hand turns the screw, the other stays on the roof timber to feel the instant it takes the weight.')
  })
  if(c.has('deepChalk') && c.has('oil')) add('boil','Boil a kettle of pitch',{group:'Pit supplies',cost:{deepChalk:1,oil:1},hint:'Gain two mine pitch for lamps or waterproofing.'},()=>{
    c.give('deepPitch',2);c.xp('craft')
    c.log('The jet dust settles to the bottom of the kettle. The thick black liquid tastes of wintergreen.')
  })
  if(f.recruits.length && !f.hound) add('hound','Bring the old dog home',{group:'Pit supplies',cost:{bread:1}},()=>{
    f.hound=true;c.give('deepHound')
    c.log('There was a hound in the shed the first time you came here. He has watched you with your pit guard every trip. Today when the other dogs go down he waits with you at the gate.')
  })
  if(!f.bell) add('bell','Answer two bells from below',{group:'The night shift',hint:'Lead a rescue on your next descent. Three screw props help. The clock runs only on railway beats.'},()=>{
    f.bell='ready'
    c.log('It goes on too long for a test. Nell puts one hand over her mouth. “There are four people below and I can hear three lines. You go in the front way. If that goes we’ll try the back.”\n\nEna Vell at 2C. Pell at 4C. Nias at 6C. Clear each fall and lift the miner. Fifteen beats or more, starting on descent.')
  })
}
export function debris(c,add,beat) {
  const f=c.f
  if(f.bell!=='running')return
  const i=crew.findIndex(x=>x[1]===f.at)
  if(i<0 || f.rescued.includes(i))return
  const [name]=crew[i]
  const work=(key,label,hint,effect,extra={})=>add(key,label,{group:'Rescue · '+name,hint,...extra},effect)
  if(!f.barriers[i]) {
    work('lift','Signal the rescue chair','One beat. No need to leave the mine.',()=>{
      f.rescued.push(i)
      c.log(crew[i][4])
      c.xp('heart',2)
      if(f.rescued.length===crew.length) resolve(c)
      beat(c)
    })
    return
  }
  const strength=1+Math.floor((c.trait('dig')+c.trait('might')+c.rank('craft'))/3)
  function clear(n,line,noise=0) {
    f.barriers[i]=Math.max(0,f.barriers[i]-n)
    c.log(line+(f.barriers[i]?' Obstruction '+f.barriers[i]+'.':' Clear. Send for the chair.'))
    beat(c,noise)
  }
  if(strength>0) work('pry','Break rock by hand · '+strength,'One strain. Dig, might and craft add up.',()=>clear(strength,'With each stroke you can hear the block knock against the wall.',1))
  else work('pry','Lever a loose rail · 1','Two strain. Use your weight when you lack the strength to dig.',()=>clear(1,'You sit on the end of the rail. A tooth of rock comes loose with a crack.',2))
  work('jack','Take the weight on a screw prop','Clear the fall in one beat.',()=>clear(6,'A few inches is enough. Push a board in. Let the prop down gently.'),{cost:{deepProp:1}})
  if(f.wet.includes(f.at)) work('float','Float the block on floodwater','Clear four. The cistern must be running through here.',()=>clear(4,'The block moves as soon as it becomes somebody else’s problem.'))
  if(!f.spoken.includes(i)) {
    const n=Math.min(6,1+Math.floor((c.rank('heart')+c.trait('speech'))/2))
    work('talk','Get them to work with you · '+n,'One try each. Heart and speech help. Gain one beat at 3 or more.',()=>{
      f.spoken.push(i)
      if(n>=3) f.time++
      c.xp('heart')
      clear(n,['She puts the lamp down. “Tell me what to pull.”','He cannot hear. You get him to feel you counting on the back of his hand.','He asks you to look away while he gets up. You do.'][i])
    })
  }
  if(c.state.bag.mrSilk) work('line','Use the nerve line','Clear the fall. Gain two beats.',()=>{
    f.time+=2
    clear(6,'Seth’s knot. All the lines must come tight at once. The block all but jumps over your shoulder.')
  },{cost:{mrSilk:1}})
}
const evidence=[
  [8,'black ticket','Recover the pay ticket','A rejected husband sits with his paper folded to the share prices. On the back is an impression of last Friday’s pay ticket. The last line has been pasted over.'],
  [13,'false bell','Measure the wire','You measure from the bell to the junction. It was cut twenty inches short. Before the emergency cable went in, the night shift could ring all it wanted. Nobody could hear.'],
  [18,'lead penny','Weigh the pensions','Every third penny in the pit fund is lead washed with silver. You rub a stain on the cuff of your shirt.']
]
export function collect(c,add,beat,pack) {
  const f=c.f,r=f.rooms[f.at]
  if(f.bell==='account' && !f.court) {
    const record=evidence.find(x=>x[0]===f.at)
    if(record && !f.proof.includes(record[1])) add('record',record[2],{group:'The inquiry',hint:'One beat. A beast still gets its turn.'},()=>{
      f.proof.push(record[1]);c.log(record[3]);c.xp('lore',2)
      beat(c)
    })
  }
  const source=f.at%3===0?'deepHide':f.at%3===2?'deepGlass':Math.floor(f.at/3)%2?'deepChalk':'deepRind'
  const name=c.item(source).name
  const n=1+Number(c.trait('dig')>=2 || c.rank('lore')>=4)
  if(f.samples[f.at]!==f.cycle) add('scrape','Salvage '+name.toLowerCase(),{group:'Work the seam',hint:n+' × '+name+'. Once per station per seam. No strain.'},()=>{
    f.samples[f.at]=f.cycle
    pack(c,source,n)
    c.xp('lore')
    c.log(({deepRind:'You slide a flat chisel behind a dark patch on the face. A blue scale as broad as a shovel comes off in one piece.',deepChalk:'A piece breaks off along the grain, good and square for a tailor.',deepHide:'You shake the lice out of a shed skin and turn it inside out for the journey up.',deepGlass:'Light pulls away from the edge of the fault. You pick up a fistful of cold splinters.'})[source])
    beat(c)
  })
  if(f.strain && c.has('deepProp')) add('brace','Prop the roof',{group:'Work the seam',cost:{deepProp:1},hint:'Clear strain and block the next blow.'},()=>{
    f.strain=0
    c.log('A lump of rock the size of your boot lands where your head just was.')
    beat(c,0,20)
  })
  if(c.state.bag.afterCandle && f.lamp<10) add('candle','Light the five wicks',{group:'Work the seam',cost:{afterCandle:1},hint:'Add 12 lamp beats and calm the surrounding rock.'},()=>{
    f.lamp+=12;f.strain=0
    c.log('Five flames lift in the shape of a hand. All around you the little cracking sounds cease.')
  })
  if(c.has('deepPitch') && f.lamp<9) add('burn','Feed pitch to the lamp',{group:'Work the seam',cost:{deepPitch:1},hint:'Add eight beats. No time on the rescue clock.'},()=>{
    f.lamp+=8
    c.log('You scrape the black gum into the reservoir and warm the back of your hand over the flame.')
  })
}
function award(c,key) {
  const f=c.f
  f.court=key
  if(key==='accord') {
    c.give('coin',9)
    c.log('Three names go on the winding shed door. Any two can stop the cage and draw full pay while they inspect the line. Nell is one of them. She asks you if you really think she didn’t know about the bell.')
    c.mark('accord','Gave the pit crews the right to stop work')
  } else {
    c.give('coin',22)
    c.log('The clerk brings out a tray of coins. Pell tests the first one against his tooth and pays his son back for the money the boy spent on candles the night he sat up with him. The bell will have to wait.')
    c.mark('wages','Recovered the withheld pay at Copper Delve')
  }
}
export function family(c,add) {
  const f=c.f
  if(c.at==='inn' && f.bell==='home') add('kin','Sit with the pit families',{group:'The night shift'},()=>{
    f.bell='account'
    f.van=8
    c.mark('families','Sat with the families of the night shift')
    c.give('deepBook')
    c.log('The widow makes you go through it again, this time without the part about not feeling anything. She wants to know if anybody went back for Sol. The answer is no.\n\nEna Vell has lost the use of a hand. With the other she slides a paybook across the table. “He wrote down every hour. They said he hadn’t worked for them in weeks.” Look for evidence at 3E, 5C and 7W, or take the book to the Court of Open Wills in Aul.')
    c.log(f.late.length?'At the long table there is a collection to pay for beds for '+people(f.late)+'.':'Pell and Nias get the old dog to drink ale. Its belch breaks the silence that’s been hurting everybody’s ears.')
    c.log('Dene waits until the others go home. “His pay van’s at the Bright Heap, 3E. Get it up to 1C and I can take him the rest of the way.”')
  })
  if(c.at==='inn' && f.bell==='account') {
    for(const i of f.late) if(!f.claims.includes(i)) add('bed'+i,'Pay for '+crew[i][0]+'’s bed',{group:'The night shift',cost:c.wears('deepWatch') || c.rank('heart')>=4?{bread:1}:{coin:3},hint:'Helps the families take the case to the mine.'},()=>{
      f.claims.push(i)
      c.log(['She asks you to bring the little file from her apron pocket. “For my nails. I know how it sounds.”','He asks for a private room until he can make it to the privy by himself.','He had arranged to get married next week. No one has got round to telling his girl.'][i])
      c.xp('heart',2)
    })
    if(f.court && !f.tribute) add('ena','Take Ena for a walk',{group:'The night shift'},()=>{
      f.tribute=true
      c.mark('ena','Promised to find a hand that fit')
      c.log('At the gate Ena puts her good hand through the rail to lift the latch. It takes a long time. She asks you to break off the handle and leave the gate open. Then she asks, “Is it true they grow arms out at the Rib Roads?” Find Rusk at Stitcher’s Landing.')
    })
  }
  if(c.at!=='mine' || f.bell!=='account') return
  const official=c.done('after:sol')
  if(!f.court) {
    if(!f.proof.includes('timesheet') && c.rank('lore')+c.trait('focus')>=4) add('forensic','Read Sol’s book by lamplight',{group:'The inquiry',hint:'Lore plus focus 4. Adds one piece of evidence.'},()=>{
      f.proof.push('timesheet')
      c.log('The days add up. The wages don’t. Three times somebody has taken a week out of the middle and moved the dates on the next page back to hide it.')
      c.xp('lore',2)
    })
    if(!f.proof.includes('deposition') && (f.claims.length+f.rescued.length===3 || c.rank('heart')+c.trait('speech')>=5)) add('deposition','Take the sworn account',{group:'The inquiry',hint:'One piece of evidence. Help all three families, or use heart and speech.'},()=>{
      f.proof.push('deposition')
      c.log('Pell gives you the name of the man who cut the bell cord and the name of the man who told him to do it. The second is his own.')
      c.xp('heart',2)
    })
    const disabled=f.proof.length>=2 || official?'':'Gather two pieces of evidence or get Sol’s record from Aul'
    for(const [key,label,hint] of [
      ['accord','Call a pit meeting','Stop-work rights. Permanent +2 strain tolerance and 9 coin.'],
      ['wages','Obtain a pay order','22 coin and a daily pension at Copper Delve.']
    ]) add(key,label,{group:'The inquiry',hint,disabled},()=>award(c,key))
  } else {
    if(f.court==='wages' && f.compDay<c.day) add('pension','Collect your pit pension',{group:'Pit fund',hint:'Three coin daily. Five with Sol’s certified record.'},()=>{
      f.compDay=c.day
      c.give('coin',official?5:3)
      c.log('You compare the number on the receipt with the coins in your hand. So does the man in the queue behind you.')
    })
    if(official && !f.stone) add('stone','Set Sol’s name on the wall',{group:'Pit fund',cost:{deepChalk:1},hint:'Bring a copy of the certified roll. The crew gives you a surveyor’s hood.'},()=>{
      f.stone=true
      c.give('deepCap')
      c.mark('stone','Returned Sol to the pit roll')
      c.log('Half an inch high. The name of his street. A number. Already the dust has got into the grooves and you can read it all the way across the yard.')
    })
  }
}
