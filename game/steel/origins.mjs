// A calling contributes one play per fight. A past contributes an entire
// reckoning. Changes of calling do not change which debt was incurred.
import {beasts} from './beasts.mjs'
const role=(name,text,opts)=>({name,text,min:1,max:6,cost:0,type:'guard',power:0,...opts})
export const calls={
  ward:role('Take the door','Guard 10. Riposte in close quarters for seven.',{block:10,counter:7}),
  wolf:role('Ride it down','Close four, strike and ride two clear.',{type:'point',step:4,max:2,power:7,back:2,leap:1}),
  edge:role('Collect the price','Cut through a guard. Finish below half life for eight extra.',{type:'edge',step:2,max:2,power:6,bypass:1,execute:8}),
  folio:role('Read the marginalia','Recover five spark. Silence and daze.',{type:'spirit',power:3,spark:5,mute:3,daze:2}),
  oracle:role('Count the broken bones','Four spirit harm plus three per broken part. Unnerve.',{type:'spirit',power:4,grave:1,fear:6}),
  glass:role('Bring the sun to a point','Set fire to an exposed part at any distance. Triple part damage.',{type:'fire',power:6,part:3,burn:2,blaze:1}),
  waste:role('Knife in the seam','Strip six armour with a splinter of glass. Blind the foe.',{type:'point',max:3,step:1,power:5,pierce:6,shred:6,daze:2}),
  join:role('Throw up a stake','Set a ten-force point, guard five and recover three breath.',{brace:10,block:5,regen:3}),
  clock:role('Stop the escapement','Hold an enemy fast and silence its spells. Recover breath.',{type:'spirit',power:3,pin:3,mute:3,regen:4}),
  palm:role('Pull the purse cord','Drag three through cover. Go through guard. Bleed.',{type:'edge',power:5,bypass:1,pull:3,bleed:3}),
  barter:role('Make terms','Offer a way out. Guard four and take twelve nerve.',{type:'spirit',power:1,bypass:1,fear:12,block:4}),
  salt:role('Empty the cask','Cask oil fouls the enemy. Pin for two. Recover three spark.',{type:'edge',power:4,pin:2,oil:1,spark:3}),
  field:role('Twist the reap hook','Close two. Lame and bleed a foe. Recover five breath.',{type:'edge',max:2,power:5,pin:2,bleed:3,step:2,regen:5}),
  bear:role('Deep sleep','Shake off all ailments. Guard nine, heal five.',{clean:1,heal:5,block:9}),
  ford:role('Breach a weir','Soak and drive the foe three spaces. Double collision damage.',{type:'water',power:4,soak:1,push:3,ram:1}),
  hand:role('Needle and thread','Clear all ailments, heal nine and step back.',{heal:9,clean:1,back:1,block:3}),
  house:role('Show the back way','Change places. Aim, guard eight and recover four breath.',{flip:1,aim:1,block:8,regen:4}),
  oath:role('Speak the old penalty','Bypass guard, silence for four and shake morale.',{type:'spirit',power:4,bypass:1,mute:4,fear:8}),
}
export const utter={
  ward:'The children had gone through the gap one at a time. Now you are broad enough to fill it.',
  wolf:'You stand in the stirrups of a horse that died under you a long way from here.',
  edge:'You work at the price negotiated. One clean stroke and no witnesses.',
  folio:'In the corner of a book you copied at fourteen there was a curse against thieves. You put the right name in the blank.',
  oracle:'The bones turn in the pouch. You know which side of the body they came from.',
  glass:'You can smell the hair rising from the back of your own hand.',
  waste:'The rag man’s thumb finds the worn place.',
  join:'Two strokes to drive it in. A third to split the head into prongs.',
  clock:'You put your nail to the invisible pin. The whole thing catches.',
  palm:'A twist of two fingers. Everything tied on the far end comes with it.',
  barter:'You name the one thing an enemy has that cannot be sold twice. Another morning.',
  salt:'A long wet line on the ground. You know better than to be standing in it when the light comes.',
  field:'The old movement comes up from the hips. All those acres of stubble and you can still straighten your back.',
  bear:'For the space of a breath the snow is over your head and nothing can reach you.',
  ford:'The river shoves back like a door with an army behind it.',
  hand:'Your fingers know where the ends of things should meet.',
  house:'You can find your way blind across a room full of broken furniture.',
  oath:'The last six words of the oath were never spoken at a wedding. You know all six.',
}
const origins={
  siege:{
    id:'toll',at:'ruin',title:'The last man through the breach',
    hook:'A knight in a quartered coat sells souvenirs from the siege. Among the knives and powder horns you see the two little ivory teeth you knocked out of your captain’s mouth getting him to breathe.',
    win:'He opens his hands and the teeth fall. “He lived,” he says. “I saw him take bread in the north camp. He got home.” For the first time since the wall came down you can breathe clear to the bottom of your lungs.',
    gift:'Three extra starting breath in a fight, up to your cap, and a free opening aim.',extra:'Veterans of the line know where a shield is weakest. Break the shield to save the captain’s letters.',test:b=>b.parts.some(p=>p.type==='plate'&&!p.hp),
    prize:'steelPlate',rare:'You take six letters out of the split shield. The last has your name on the outside. Inside, in big laborious letters, is a single word. BROTHER.',
  },
  chart:{
    id:'wyvern',at:'sky',title:'Cartographer’s fall',
    hook:'You know the ink stain around the brass hurricane’s eye. It came from the bottle that broke when your travelling companion went over the edge. The harness is still caught on the wing.',
    win:'The brass beast falls six miles straight down. The force of the air coming back up tears every cloud over the country into rags. For the first time you see the entire working of the old roads below you, laid out like the web of a spider.',
    gift:'Open every fight with two extra spark.',extra:'Bring down the wing to recover your companion’s last map.',test:b=>b.parts.some(p=>p.type==='wing'&&!p.hp),
    prize:'steelWing',rare:'A waterproof tube under the buckle. Across the sheet the line you drew in two hands goes on to the coast. Somebody finished the journey.',
  },
  mill:{
    id:'wheel',at:'red',title:'The machine that ate the house',
    hook:'You would know the shape of that axle anywhere. The carpenter was your uncle. He sharpened his chisels on the same stone he marked for your grave. He reckoned nobody could outrun a burst wheel.',
    win:'You catch the last spoke on its way round. For the first time in years there is silence at the bottom of the mill leat. Through the broken hub you can see the cradle your uncle hid you in.',
    gift:'Every enemy starts with one fewer armour.',extra:'Open the boiler before the end. Find the maker’s mark.',test:b=>b.parts.some(p=>p.type==='spell'&&!p.hp),
    prize:'steelDie',rare:'The mark is yours. A lump of lead with a small dirty hand pressed into it, every line still sharp.',
  },
  cell:{
    id:'band',at:'free',title:'The judge who took your name',
    hook:'The salvage judge has put his version of your confession through seven editions. A whole school of law was founded on the confession of a person who could never get a pencil in the cell.',
    win:'You drive the point through the paper pinned to his chest. Hundreds of pages scream out through the hole and go sailing up over the rooftops. On every one the signature at the bottom is his own.',
    gift:'Enemies begin with three fewer nerve.',extra:'Take the judge alive and force the cell doors open.',test:b=>b.resolution==='spare'||b.resolution==='take',
    prize:'steelLedger',rare:'The judge goes down the row with the key in his hand. When the last door is open the released prisoners turn as one and sing your name back to you.',
  },
  field:{
    id:'pig',at:'woods',title:'The white acre',
    hook:'There used to be a field so bright with ripe barley the old men called it the white acre. On the day you went hungry somebody turned swine into it. On the flank of this sow is the mark you saw then.',
    win:'You put a hand on the earth where the roots have been turned up. A pale shoot uncurls against your palm. After all the winters, after all the empty sacks, one crop left in the ground.',
    gift:'Begin each encounter with fresh healing wax in reserve. Bind once without spending an herb.',extra:'Leave the sow alive and follow her back to the hidden grain.',test:b=>b.resolution==='spare',
    prize:'steelSeed',rare:'A dry cave, stacked with grain behind a woven gate. You set the whole village to hauling it out and do not stop until every house has a light in the window.',
  },
  court:{
    id:'saint',at:'court',title:'At the bride’s right hand',
    hook:'The wedding singer used to stand on a little step halfway up the aisle. You remember seeing the sister of the rent make her entry on the last verse. By the next morning the bride was listed as payment for a debt.',
    win:'You draw the silver thread from the sister’s hem. At the far end of the room a woman in a wedding dress stands up, takes off a crown of black wire and throws it so hard at the wall that it goes through.',
    gift:'One silent opening beat. Enemy spell attacks fail on the first exchange.',extra:'Break the speaking mouth and end the vow forever.',test:b=>b.parts.some(p=>p.type==='spell'&&!p.hp),
    prize:'steelJar',rare:'The woman sings the last verse in her own voice. On the long road down from the court every door that opens is opened by a bride.',
  },
}
export function offer(c,add){
  const f=c.f,o=origins[c.past]
  if(!o||f.home) return
  add('memory',o.title,{group:'Your past',hint:'Take a personal trail to '+c.place(o.at).name+'. '+o.extra},()=>{
    f.home={id:o.id,at:o.at,past:c.past,done:false}
    c.log(o.hook+' Find the '+beasts[o.id].name+' at '+c.place(o.at).name+'. '+o.extra)
  })
}
export function memory(f,b){
  const h=f.home
  return h&&!h.done&&b.id===h.id&&b.at===h.at?origins[h.past]:null
}
export function remembered(f,k){return !!f.home?.done&&f.home.past===k}
export function settle(c,b){
  const o=memory(c.f,b)
  if(!o) return
  c.f.home.done=true
  c.mark('past','Survived '+o.title)
  c.give('coin',15)
  c.log(o.win+' '+o.gift)
  if(o.test(b)){
    c.mark('legacy','Recovered the old life on the blood road')
    c.give(o.prize)
    c.log(o.rare)
  }
}
