// Two names on each of five old leases found under the hearthstone.
// [departure, destination, title, travellers, introduction, arrival,
//  scene on a shared comfortable crossing, consequences of two replies]
export const tenants=[
  ['Arch','Quince','The log',
    [['Jib',2,'A man in a wheelbarrow, with the remains of a very long beard.'],['Lett',0,'A carpenter carrying one end of a log. The other end sticks out into the rain.']],
    'They have been carrying that log between two of them since the wedding. On the wedding night the house took off. Jib has been pretending ever since that that was what they meant by a honeymoon.',
    'The log goes down with a thump. A little green tuft comes out of it sideways. “There,” says Lett. “First tree in the yard.”',
    'Jib whispers to Lett in the dark. “I know it was you that untied the house.” There is a long pause. “I keep hoping you’ll do it again.”',
    [['yard','Set their house down among the orchards','The log takes root. With two knocks you call the lift to the kitchen.','A four-hour passage between Quince and the Arch.'],
      ['roam','Give them a berth for life','Jib stays under the eaves of the Small Mercy, carving rosettes into the beams. Lett walks along behind him with a broom.','The joiners rig an extra setting for the boiler.']]],
  ['Cinder','Loom','Lost wages',
    [['Coal',-2,'A tall woman in a suit made of little ceramic cylinders.'],['Welter',0,'An old miner with a pension book dated twenty years from now.']],
    'Between them they have served the same shift twice. Coal is going to the factory to get the money. Welter wants the time back.',
    'The clerk has never seen the like. He counts their fingers and then their teeth before admitting them both on a single ticket.',
    'There in the middle of the night watch they unscrew the cylinders one at a time. There is a rolled-up payslip inside every one. The two of them have been keeping accounts on the rest of us.',
    [['fund','Establish a fund for late wages','A barrel of coppers rolls very slowly down a slope towards the oldest hands on the wheel. A few find their way into your hand.','Take 24 coins.'],
      ['sundays','Ask for the missing Sundays','The family gets every one of its Sundays back. Some have gone a bit stale in the packet. You put those by to use for something else.','Take three hour pearls.']]],
  ['Lilt','Cinder','An independent enquiry',
    [['Syllable',2,'A drop of water in a little glass carriage.'],['The Hon. Mere',3,'A whole aristocracy in a damp woollen sock.']],
    'They are taking the question of their independence to the schools on Cinder. Neither will say which of them wants it.',
    'The headmistress brings a white plate from the dining room and pours them onto it. Two distinct beads, quite easy to tell apart.',
    'One globule is shaking with the effort of keeping away from the other. On the window glass Syllable writes I AM ALL OF US. The sock, almost simultaneously, spells out the same words.',
    [['ink','Draw a line between them','The line wavers a little in the middle and then holds. From either side of it the students pass notes on some of the wider leaves.','An independent court makes ink for you on Cinder.'],
      ['well','Give them a common well','One small lid, two quite separate echoes when you lift it. A little water in the bucket declines to go home.','Their water can temper a berth by one degree.']]],
  ['Quince','Lilt','Two footprints',
    [['Kip',1,'A recent footprint, carried flat on a slate.'],['Parson Ash',1,'The man who stepped in the wet cement, still limping.']],
    'The print wants a licence to preach. “What will you do when it starts to rain?” the parson asks. In answer it points at the ocean on the chart.',
    'The parson steps down on the water. His left foot sinks. His right stays firmly on the surface, several yards in front of him.',
    'You hear Kip practising the blessing of the nets. “Who taught you that?” the parson asks. “Your mother, same as you.”',
    [['sole','Ordain the print','On Sundays the boats line up to ride in the wake of a single preacher’s shoe. A second impression of the foot stays in the slate.','A pair of boots that add Sail and Speed.'],
      ['dock','Invite both to the mission boat','Kip and Ash make a pontoon out of the slate. All through the night, the cries of the tide come creeping into the house.','Lilt can refill your sun jars for free in one hour.']]],
  ['Loom','Arch','All the rent',
    [['Annis',-1,'A young woman with an iron box in her lap.'],['Old Nan',3,'A woman with a hole worn right through the knee of her good dress.']],
    'Old Nan was your knight’s landlady. Annis wants to know how a woman with no house to her name can own quite so many rooms.',
    'On the windowsill at number six the old woman raps out a particular knock. Without anyone touching it the lid of the box swings back.',
    'Annis holds up a small brass key. Old Nan undoes the hem of her dress, takes out a coin, holds it to her ear and bursts out laughing. “That girl,” she says. “She’s paid the rent for the lot of us.”',
    [['open','Put the coin back in the meter','The meter begins, very quietly, to count backwards. One warm room is waiting on the far side of every journey.','Stay at the Arch for a free meal and healing each day.'],
      ['key','Pass the key from hand to hand','Annis has a bit of brass left over from the lock. She makes you a little whistle that opens doors all over March.','Open a passage between the Arch and the moon’s kitchen without landing.']]]
]
export const climates={Arch:1,Cinder:3,Lilt:2,Quince:0,Loom:-1,Black:-2}
export const berths=['Window','Stove end','Door']
export const claimant=n=>tenants[Math.floor(n/2)][3][n%2]
export const home=n=>tenants[Math.floor(n/2)][0]
export const goal=n=>tenants[Math.floor(n/2)][1]
export const short=n=>claimant(n)[0]
export const mark=n=>claimant(n)[1]
