// A school has two common techniques, two branches of two techniques and
// an exclusive capstone per branch. Technique numbers index the mastery page.
// Energy, min/max range after movement, force, injury type, special rules.
const attack=(name,cost,min,max,power,type,text,opts={})=>({name,cost,min,max,power,type,text,...opts})
const schools={
  knife:{
    name:'Knife',stat:'guile',desc:'Fight inside the guard. Bleeding and bad angles make a little knife dangerous.',
    starter:'knife',moves:[
      attack('Nick',1,1,1,3,'edge','Start bleeding for two beats.',{bleed:2}),
      attack('Duck under',2,1,1,3,'point','Slip through an adjacent foe to its far side. The next strike is from behind.',{pass:1,block:2}),
      attack('Open the stitch',2,1,1,4,'edge','Double your bleed damage for this strike. Refresh bleeding.',{bleed:3,cut:1}),
      attack('Thumb in the wound',3,1,1,5,'point','Against an injured part, +1 force and three extra integrity damage. Bleeding spoils its attack.',{gouge:3,sicken:1}),
      attack('Heel prick',1,1,1,3,'point','Step away after striking. Pin the target where it stands.',{back:1,pin:2}),
      attack('Last word',3,1,2,6,'point','Close one. +5 force from behind. Ignore armour.',{step:1,pierce:8,ambush:5}),
    ],
    crowns:[['Barber','Bleeding always lasts a beat longer and deals one extra harm.'],['Cutpurse','Slipping past steals two energy. Attacks from behind pierce all armour.']],
  },
  sword:{
    name:'Sword',stat:'blade',desc:'Sword and buckler measure the interval between two blows. Meet a charge or turn a parry into a killing stroke.',
    starter:'steelBack',moves:[
      attack('Diagonal cut',2,1,2,5,'edge','One point of cover while you strike.',{block:1}),
      attack('Counterguard',1,1,1,0,'guard','Guard 5. Return a close blow for five force.',{block:5,counter:5}),
      attack('False opening',2,1,2,4,'point','Ignore a raised guard and strip two armour.',{pierce:2,shred:2,bypass:1}),
      attack('Fleche',4,1,2,8,'point','Close up to two. A broken part gives back three energy.',{step:2,returning:3}),
      attack('Hanging ward',2,1,2,3,'edge','Guard 5. A counter deals three force.',{block:5,counter:3}),
      attack('Bind and turn',3,1,1,6,'crush','Stun after a successful parry. Otherwise knock back one.',{follow:1,push:1}),
    ],
    crowns:[['Long point','A moving cut or thrust hits twice as hard against an unarmoured part.'],['Second intention','Every clean counter recovers one breath and arms your next blow for +4.']],
  },
  axe:{
    name:'Axe',stat:'might',desc:'Wreck a joint or peel away protection. Bring the enemy close and make the next stroke count.',
    starter:'steelAdze',moves:[
      attack('Hew',2,1,1,6,'edge','Break one armour.',{shred:1}),
      attack('Haul in',2,1,3,3,'edge','Pull two. Strip the guard.',{pull:2,bypass:1}),
      attack('Split mail',3,1,2,5,'edge','Ignore and strip up to four armour.',{shred:4,pierce:4}),
      attack('Cull',4,1,1,7,'edge','Add six against a foe below half health.',{execute:6}),
      attack('Hinge cut',2,1,1,4,'edge','Triple the harm to a part. One bleed.',{part:3,bleed:1}),
      attack('Timber fall',4,1,2,6,'crush','Close one. Shove three. Double collision damage.',{push:3,step:1,ram:1}),
    ],
    crowns:[['Red wages','Recover two health on breaking a part. Gain three force below half health.'],['Woodward','All axe blows strip two additional armour and a collision stuns.']],
  },
  spear:{
    name:'Spear',stat:'wild',desc:'Hold a line at two or three paces. A planted point can stop a charging animal cold.',
    starter:'steelLance',moves:[
      attack('Prod',1,2,3,4,'point','Shove one at the end of the thrust.',{push:1}),
      attack('Set the butt',1,1,1,0,'guard','Plant a point. Guard 3 and intercept a closing foe for 7.',{block:3,brace:7}),
      attack('Slip the shaft',2,1,2,4,'crush','Open the range by two after hitting. Guard 2.',{back:2,block:2}),
      attack('Fence the road',3,2,3,5,'point','Hold the point after the strike. Intercept for eight.',{brace:8}),
      attack('Leap thrust',2,1,3,5,'point','Close two over broken ground. +3 against a pinned foe.',{step:2,leap:1,pinned:3}),
      attack('Transfix',4,1,3,7,'point','Ignore two armour, pin for three and start bleeding.',{pin:3,pierce:2,bleed:2}),
    ],
    crowns:[['Hedge of ash','All thrusts also set a five-force point and bracing adds three.'],['Horse killer','Strikes against a moving foe gain four force. All thrusts pierce two armour.']],
  },
  hammer:{
    name:'Hammer',stat:'craft',desc:'A hammer deals with armour and stone. Aim for a wall behind your opponent.',
    starter:'steelMaul',moves:[
      attack('Drive home',2,1,1,5,'crush','Knock back two and strip one armour.',{push:2,shred:1}),
      attack('Shoulder in',2,1,1,4,'crush','Close up to two. Guard 3.',{step:2,block:3}),
      attack('Ring the helm',3,1,1,5,'crush','Stagger. An armoured target is stunned.',{daze:2,shock:1}),
      attack('Tilt hammer',4,1,2,8,'crush','Strip three armour. Double the harm to parts.',{shred:3,part:2}),
      attack('Earth wave',3,2,4,5,'crush','Pin anything on the ground and knock it back one.',{ground:1,push:1,pin:2}),
      attack('Gate knocker',4,1,1,6,'crush','Close two, drive three and double collision harm.',{step:2,push:3,ram:1}),
    ],
    crowns:[['Bell metal','Every blow against metal or armour gains four force.'],['Mason','Ignore rough ground and take no harm from collisions. Knocking a foe into a wall deals five extra.']],
  },
  bow:{
    name:'Bow',stat:'sight',desc:'Draw a bead behind cover. Arrows refill between fights. Make their feet stop working before they reach you.',
    starter:'steelBow',moves:[
      attack('Loose',1,2,6,5,'point','One arrow. Distance and weather matter.',{arrows:1}),
      attack('Bow stave',1,1,1,2,'crush','Shove two, guard 2 and recover an arrow.',{push:2,block:2,salvage:1}),
      attack('Nail down',2,2,6,4,'point','One arrow. Pin for two. Double part damage.',{arrows:1,pin:2,part:2}),
      attack('Bodkin',3,2,6,7,'point','One arrow. Ignore armour and cover.',{arrows:1,pierce:8,true:1}),
      attack('Running shot',2,1,5,4,'point','One arrow. Step away two after loosing.',{arrows:1,back:2}),
      attack('Broad shower',3,2,6,8,'edge','Two arrows. Bleed and stagger.',{arrows:2,bleed:3,daze:1}),
    ],
    crowns:[['Grey goose','A shot from four or more paces ignores weather and gains four force.'],['Fletcher','Start with three extra arrows. When you move the string bites for three extra on your next attack.']],
  },
  chain:{
    name:'Chain',stat:'focus',desc:'Catch a moving foot, drag an enemy out of cover or swing the hook round a shield.',
    starter:'steelFlail',moves:[
      attack('Rake back',2,1,3,4,'edge','Pull two through hazards.',{pull:2}),
      attack('Let out',1,1,2,3,'crush','Guard 2 and retreat a pace after impact.',{block:2,back:1}),
      attack('Tie short',2,1,2,3,'crush','Pin for two beats. Moving enemies lose their attack.',{pin:2,trip:1}),
      attack('Haul down',3,1,3,6,'crush','Bring down a flying target. A pinned target takes five more.',{pinned:5,fall:1}),
      attack('Round the shield',2,2,4,5,'crush','Bypass guard and ignore two armour.',{pierce:2,bypass:1}),
      attack('Cast the hook',4,2,5,6,'point','Pull three, tear two armour and bleed.',{pull:3,bleed:2,shred:2}),
    ],
    crowns:[['River man','Dragging a foe over water roots and shocks it for four. All forced movement gains a pace.'],['Spiked chain','A hit beyond one pace opens a bleeding wound. Your chain ignores the guard.']],
  },
  hand:{
    name:'Open hand',stat:'heart',desc:'Fight bare-handed. Break the spirit without necessarily breaking the body. At touching distance a wall can be a second weapon.',
    starter:'steelCestus',moves:[
      attack('Short cross',1,1,1,3,'crush','One guard. Shake morale.',{block:1,fear:2}),
      attack('Low tackle',2,1,1,3,'crush','Close two. Pin through your next beat to set up a wrist lock.',{step:2,pin:2}),
      attack('Wrist lock',2,1,1,3,'crush','Spend a pin to stun the opponent. Double harm to parts.',{part:2,lock:1}),
      attack('Hip throw',3,1,1,5,'crush','Swap places, then throw the enemy two more.',{flip:1,push:2,ram:1}),
      attack('Two palms',1,1,1,0,'guard','Guard 5. Answer a blow by shaking morale.',{block:5,counter:2,fear:5}),
      attack('Count the ribs',3,1,1,5,'crush','Ignore armour and shake morale hard.',{pierce:8,fear:6}),
    ],
    crowns:[['The ox','Gain three force per close attack when fighting something larger than you.'],['No grave','Take any victory as a surrender. Each hit removes three extra morale.']],
  },
  staff:{
    name:'Staff',stat:'lore',desc:'Work at the border between wood and sorcery. Gather spark as you fight.',
    starter:'steelCrook',moves:[
      attack('Ferrule',1,1,2,3,'crush','Draw two spark from the ground.',{spark:2}),
      attack('Ward circle',2,1,1,0,'guard','Guard 4 and recover three spark.',{block:4,spark:3}),
      attack('Torch end',2,1,2,4,'fire','Cost 1 spark. Burn for two.',{mana:1,burn:2}),
      attack('Break the seal',2,1,3,7,'storm','Cost 3 spark. Blast a wet target and throw it back.',{mana:3,push:1}),
      attack('Crook the ankle',2,1,3,3,'crush','Pull two and recover two spark.',{pull:2,spark:2}),
      attack('Cold socket',3,1,3,5,'ice','Freeze wet flesh. Gain two spark.',{spark:2,pin:1}),
    ],
    crowns:[['Starved sun','Cast for one less spark. Every spell does two extra harm.'],['Walker','Regain a spark every beat and guard 2 while using the staff.']],
  },
}
export {schools}
export const kinds=Object.keys(schools)
export const common={
  step:attack('Advance',0,1,1,0,'move','Advance two, or three with speed. Recover two breath.',{step:2,regen:2}),
  away:attack('Fall back',0,1,1,0,'move','Retreat two. Recover one breath.',{back:2,regen:1}),
  cover:attack('Cover',0,1,1,0,'guard','Guard 5 and recover three breath. A shield adds 3.',{block:5,regen:3}),
  focus:attack('Take aim',0,1,1,0,'move','Recover two breath and two spark. Your next blow gains 3 and ignores weather.',{regen:2,spark:2,aim:1}),
  rest:attack('Breathe',0,1,1,0,'move','Recover all breath. Recover two arrows.',{regen:12,salvage:2}),
}
export const spells={
  coal:attack('Coal moth',1,1,5,4,'fire','Cost 2 spark. Burn the target and the ground under it.',{mana:2,burn:3,blaze:1}),
  well:attack('Open the well',1,1,6,2,'water','Cost 1 spark. Soak the target. Extinguish all fires.',{mana:1,soak:1}),
  cold:attack('Pale fetter',1,1,4,5,'ice','Cost 3 spark. Pin for two. Freeze a wet target.',{mana:3,pin:2}),
  bolt:attack('Bright nail',2,1,6,6,'storm','Cost 4 spark. Lightning doubles against a soaked foe.',{mana:4}),
  briar:attack('Wild hedge',1,1,4,3,'edge','Cost 2 spark. Pin for two, plant thorns and make the target bleed.',{mana:2,pin:2,bleed:2,sow:1}),
  door:attack('House key',1,1,1,0,'guard','Cost 3 spark. Change places, gain 6 guard and reach the far side.',{mana:3,flip:1,block:6,aim:1}),
  red:attack('Red tithe',1,1,3,4,'spirit','Cost 3 spark. Steal four health from a bleeding foe.',{mana:3,leech:4}),
  silence:attack('Still bell',1,1,5,4,'spirit','Cost 2 spark. Silence spell attacks for three beats. Weakens morale.',{mana:2,mute:3,fear:4}),
  knot:attack('Mother’s knot',0,1,1,0,'guard','Cost 3 spark. Clear your ailments and guard 7.',{mana:3,clean:1,block:7}),
  grave:attack('A winter grave',3,1,6,9,'spirit','Cost 5 spark. Add 3 harm per damaged part. Cut morale.',{mana:5,grave:1,fear:4}),
}
export const supplies={
  remedy:[attack('Bind wounds',1,1,1,0,'guard','Heal 6. Clear ailments. Guard 2.',{heal:6,clean:1,block:2}),'herb','medicine'],
  net:[attack('Throw a snare',2,1,4,1,'point','Pin for three beats. Pull one.',{pin:3,pull:1}),'rope','rope'],
  dust:[attack('Blind with salt',1,1,2,1,'edge','Daze for three beats and break a guard.',{daze:3,bypass:1}),'salt','salt'],
  pitch:[attack('Sling oil',1,1,4,1,'point','Make fire doubly effective until it burns away.',{oil:1}),'oil','oil'],
  stone:[attack('Sling a stone',1,1,5,3,'crush','Interrupt a moving foe.',{trip:1}),'ore','stone'],
  fang:[attack('Fang paste',1,1,1,0,'guard','Coat your next three weapons with poison. Guard 3.',{venom:3,block:3}),'steelBile','poison'],
}
export const requirements={
  coal:c=>true,well:c=>true,
  cold:c=>c.rank('lore')>=2||c.trait('warmth')>=2,
  bolt:c=>c.rank('lore')>=3||c.trait('spirit')>=2,
  briar:c=>c.rank('wild')>=2||c.done('core:home'),
  door:c=>c.rank('guile')>=3||c.done('core:post'),
  red:c=>c.rank('blade')>=3||c.f.infamy>=3,
  silence:c=>c.rank('heart')>=2||c.wears('fireBell'),
  knot:c=>c.rank('craft')>=3||c.trait('guard')>=3,
  grave:c=>c.f.dead>=1||c.done('host:peace'),
}
export const lessons={
  coal:'Learned at the post.',well:'Learned at the post.',cold:'Lore 2 or warmth 2.',bolt:'Lore 3 or spirit 2.',briar:'Wild 2 or rescue the oak crew.',door:'Guile 3 or keep the post at the oak door.',red:'Blade 3 or three infamy.',silence:'Heart 2 or a Stoke bell.',knot:'Craft 3 or guard 3.',grave:'Fall once in a road fight or settle the army’s debt.',
}
export const kits={
  steelBack:['Hanger','A workmanlike backsword worn across the belly.','sword blade','hand',{blade:1},6],
  steelLance:['Ash spear','An eight foot shaft tipped with a grey iron leaf.','spear wood','hand',{wild:1},5],
  steelAdze:['Boarding axe','A short axe with a hooked beard.','axe metal','hand',{might:1},6],
  steelMaul:['Lead mallet','Heavy enough to crack a wheel hub.','hammer tool','hand',{craft:1},6],
  steelBow:['Hunting bow','Unvarnished yew with a spare cord sewn into the grip.','bow wood','hand',{sight:1},6],
  steelFlail:['Wharf chain','An iron weight spliced into the first four links.','chain metal','hand',{focus:1},5],
  steelCestus:['Bound knuckles','Several turns of oiled leather.','fist leather','hand',{might:1},4],
  steelCrook:['Wayfarer’s staff','The bark has been left at the foot to give a spell something to catch on.','staff wood','hand',{lore:1},4],
  steelBoss:['Iron buckler','Wicker and rawhide over a beaten boss.','shield metal','offhand',{guard:1},6],
}
export const gear=data=>Object.fromEntries(Object.entries(data).map(([id,[name,desc,tags,slot,traits,value]])=>[id,{name,desc,tags,slot,traits,value}]))
