// Downstream of the wreck at 6C. Rows are mutually exclusive during a voyage.
// Each attack is [compartment, water]. The room ring in launch.mjs runs 0..5.
export const reaches=[
  ['spire'],['boiler','garden','coins'],['oars','pike','wife'],['keel','throat'],['light']
]
export const sites={
  spire:{
    name:'The church under Second Sky',beast:'weathercock',distance:4,life:5,need:2,
    attack:[[1,2],[5,2],[3,2]],
    text:'Down through the blue floor. A village green between your shoes. A tin cock on a church spire puts both feet down on the iron of your bow and begins to peck.',
    target:'The bell founder’s little diving sphere',
    find:'A girl’s head inside the little bronze sphere. Her hands under her chin. Alive and looking right back at you. She pops the lid, leans out and says, “I was winning.”',
    secret:'Ilsa and her sister Rill raced each other to the bottom of the river the morning it left the surface. Rill came down hanging on to an anchor from the Marchioness. Ilsa lost her by half a mile.',
    item:'deepBathysphere',crew:'ilsa'
  },
  boiler:{
    name:'The cold end of the Stable',beast:'kettle eel',distance:6,life:7,need:3,
    attack:[[4,3],[5,2],[4,2],[2,2]],rule:'Fires twice when you fire.',
    text:'A metal box the size of an inn full of cold water and horses’ skulls. A single filament in their eye sockets begins to glow.',
    target:'The left cylinder of the steam horse',
    find:'The horses are all one horse. They tried a new sort of engine down here, made an animal that ate coal instead of oats and forgot how to die.',
    secret:'They put Rill in charge of the boiler the year the river ran dry. She laughed all through the interview and asked for three weeks at the seaside every summer. It’s in the contract.',
    item:'deepValve'
  },
  garden:{
    name:'The gardeners’ ward',beast:'pruning fan',distance:5,life:8,need:4,
    attack:[[3,3],[2,3],[1,2]],rule:'The fan cuts 1 from every thrust while alive.',
    text:'The garden at 6E has roots. A mile of them. The same coughing hedges on the far side, cut into the shape of human lungs.',
    target:'The orchard keeper in the trellis',
    find:'The man in the trellis puts his thumb out for a lift. “D’you know, it’s funny. Every time they chop a bit off my pear tree, I get a cold.”',
    secret:'Bo Gully set the trees to catch the noise of an accident. The loudest hedge preserves the crack of an anchor chain parting. A girl is giving orders in an unfamiliar language.',
    item:'herb',crew:'bo'
  },
  coins:{
    name:'Under the Bed of Coins',beast:'toll fish',distance:7,life:6,need:4,
    attack:[[0,3],[4,3],[0,3]],rule:'An unguarded live fish drinks 1 extra air each bell.',
    text:'In the light of the glass a million pennies show their backs. They have gathered themselves into a school. They all change direction at once.',
    target:'A strongbox belonging to the oarsmen',
    find:'A boatman’s last wages. The coins have all had little notches cut in them to tell them from the money that fell out of the miners’ pockets.',
    secret:'The men paid into a fund for two orphans. Last payment signed by Rill, acting master of the Marchioness. One line for the boys. Another, with a much heavier figure, for their mother.',
    item:'coin',qty:14
  },
  oars:{
    name:'The ninth bench',beast:'blind cox',distance:7,life:10,need:4,
    attack:[[1,3],[3,2],[1,3],[5,3]],rule:'Claw takes 2 extra water while working under fire.',
    text:'Nine huge hands beat the transparent water of the Rowing School above you. Each stroke sends a little procession of hills past the portholes.',
    target:'The ninth oar under its bench',
    find:'The ninth hand comes with it. Then an arm, a shoulder and quite a little man. He tells you the name of every hill he’s moved.',
    secret:'The ninth oarsman is called Till. For half a crown he used to rock a boat that wouldn’t sleep. The girl at the helm had to be asleep before he started, or she’d join in.',
    item:'wood',qty:4,crew:'till'
  },
  pike:{
    name:'The White Narrow',beast:'glass pike',distance:6,life:9,need:4,
    attack:[[5,3],[2,2],[0,4]],rule:'A dry gun reflects its own shot, flooding itself by 2.',
    text:'One ray of light goes in. Nine come back. A fish with silver behind its scales tracks you in the mirrors.',
    target:'A word on the back of the looking glass',
    find:'You turn a little slice of the mirror edgeways to the lamp. The silver has been scratched through with a needle. MOTHER.',
    secret:'The Marchioness was carrying Rill’s own mother below the waterline, in a white box with shell handles. There’s a thumbprint in the silver they used to see if she was still breathing.',
    item:'deepGlass',qty:3
  },
  wife:{
    name:'Tern bathhouse',beast:'wedding train',distance:8,life:10,need:5,
    attack:[[2,3],[4,4],[3,2]],rule:'Water above 3 spills both ways here.',
    text:'Eight hundred pairs of feet hanging in hot salt water. Sloughed skeletons scuttle back and forth handing out towels.',
    target:'The laundry basket that swims upstream',
    find:'A salt woman crouching in a tangle of washing. On each of her fingers a little white ring, growing out of the bone.',
    secret:'“Mother” was the name given to the first skeleton lifted out of a husband. The one Rill put in the hold had never had a husband. She was born on the boat.',
    item:'salt',qty:5,crew:'min'
  },
  keel:{
    name:'The upside of the keel',beast:'shipworm',distance:8,life:11,need:5,
    attack:[[4,4],[1,3],[5,4],[3,3]],rule:'Chews an extra hole (+2 water) when you pump.',
    text:'The underside of a great ship with a whole other ship growing from it, like the second set of teeth at the back of a child’s mouth.',
    target:'A plank from the cradle',
    find:'In the belly of the new ship a little bed is growing, a complete cradle with a sail at either end. Something as big as your thumb flexes a rudder in it.',
    secret:'Rill’s log calls the ship a mother in two senses. It brings the drowned back with it. It has also begun to have boats.',
    item:'deepSprig'
  },
  throat:{
    name:'The trout’s third eye',beast:'lash',distance:8,life:10,need:5,
    attack:[[2,3],[0,4],[3,3],[4,4]],rule:'Two extra water on every even bell.',
    text:'A leathery curtain goes up. It’s looking out through you, trying to see itself. You feel an odd tightness just above your nose.',
    target:'A splinter in the eye',
    find:'It takes two sets of tongs to get it out. A little brass key to an even smaller door. The eye weeps enough to run a mill for a month.',
    secret:'The trout watched Rill send the anchors up on the morning the Orr was restored, or will watch her if it ever is. Down here the future is as clear as a stone in a shallow pool.',
    item:'deepShell',qty:2
  },
  light:{
    name:'The ship at the end of the river',beast:'anchor watch',distance:10,life:15,need:6,
    attack:[[3,4],[1,4],[4,4],[2,4],[0,4],[5,4]],rule:'Every claw order costs 1 extra air while the watch lives.',
    text:'A flare as bright as a star. The last lamp on the old river. A figure in a long coat walks on the far side of the glass.',
    target:'Captain Rill and the ship’s lamp',
    find:'The captain comes up with a nursery of little boats in the lining of her coat. She is very, very old. “Was my time good?” she asks.',
    secret:'Rill won the race. She’s held the light ever since, waiting for her sister to come in. It has been a full human lifetime on one side of the church spire and a fraction of a morning on the other.',
    item:'deepStern'
  }
}
export const hands={
  ilsa:['Ilsa, the bell founder’s girl','Start with 4 extra air. Each finished haul adds 2 more.'],
  bo:['Bo Gully, gardener','Once a reach, a flooded room sprouts a lung. Clear it and breathe 2 air.'],
  till:['Till of the ninth bench','Gain 1 distance whenever you shoot at a living beast.'],
  min:['Min in the basket','Brace drains 1 from every wet room if the bow itself is wet.']
}

