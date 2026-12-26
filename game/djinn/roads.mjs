// Qes has its own roads, made of the tracks that other elephants left in the sky.
// Each landing specifies food, water and guard spent on arrival. Trade goods use
// basket indices in the save. A stockade is persistent, even after the hunt.
export const goods={
  pearl:['river pearls','gem'],bolt:['dyed linen','cloth'],flame:['blue fire','oil'],honey:['white honey','bread'],cinder:['star iron','iron']
}
export const land={
  sun:[1,4,0,'flame','pearl','The shadow of the trunk falls across the red arch. Baskets of dates and letters go up first. People follow in pairs.'],
  jade:[2,0,2,'pearl','cinder','The water comes up to the second storey. The pilot has tied all the children to his belt on long red ribbons.'],
  steppe:[0,3,2,'honey','bolt','There are men in the grass, mounted and barefoot, driving a herd of sunburnt houses before them.'],
  high:[3,2,1,'bolt','flame','Snow packed hard in the creases of a foot. The steps buckle where the elephant tests them.'],
  sky:[4,2,1,'cinder','honey','At this height the city is lighter than the elephant. It tugs at its moorings like a child with somewhere to go.'],
  frost:[4,1,2,'pearl','flame','A crack in the ice exposes a neat double row of tusks. Some are hollow, full of pilgrims.'],
  glass:[2,3,1,'flame','bolt','A road between the reflections opens only when a great flat foot comes down on it.'],
  vine:[1,2,2,'bolt','pearl','The bell tower scrapes against the balconies. A hand reaches out from an upstairs bedroom to offer a glass of water.'],
  brass:[2,3,3,'cinder','pearl','They lower the chimneys into the ground to let you over. Overhead, men in dark coats pass from factory to factory on gold wires.'],
  under:[3,0,3,'pearl','honey','To cross, the elephant has to keep its trunk up like a periscope. Those who drowned at the horse steps need no instruction.'],
  still:[2,1,2,'bolt','cinder','Everybody stands by the west ear and looks down. Over on the east bank, everybody who used to live in Qes is looking up.'],
  bone:[3,3,1,'honey','flame','Tusk and rib catch for an instant. A cook drops his ladle and runs. Then you are through and the dust rises in a great arch.'],
  rim:[2,0,2,'honey','bolt','An old battleship follows you like a duckling until the driver finds the brake.'],
  court:[2,2,3,'cinder','honey','A motion to place the elephant under arrest is carried on the first reading. The officer sent to serve it comes aboard and asks for a job.'],
  clock:[3,2,1,'flame','cinder','One by one all the clocks stall. When the tip of the tail leaves the platform they start up again.']
}
// This circuit is also the order of the stampede. Chords are player shortcuts.
export const rim='sun jade rim bone under still court vine glass frost high sky clock brass steppe'.split(' ')
const chords=['sun high','sun clock','jade bone','rim vine','under glass','still brass','court brass','vine steppe','frost sky','glass high','bone steppe','clock court']
export const around=n=>rim[(n+rim.length)%rim.length]
export const roads=Object.fromEntries(rim.map((at,n)=>[at,[around(n+1),around(n-1),...chords.map(s=>s.split(' ')).filter(l=>l.includes(at)).map(l=>l.find(o=>o!==at))]]))
export const stories={
  voice:{
    goal:'A living voice · The Lantern Sea or Stillwater',
    at:{
      under:['Lower the trunk into the black water','The lake gives you the voice of a cow calling to her calf, over and over again. Only when she stops do you hear the faint dragging noise after each note. A chain, a mile long.'],
      still:['Ask the keeper of the east bank','He remembers her. “Two elephants,” he says. “The little one came ashore for a drink. There’s a law against taking anything once you’re over here. We let her go with a warning.”']
    },
    boon:'Hear the chain. The next turn of the stampede is visible.'
  },
  debt:{
    goal:'The bill of sale · The Red Cantons or the Ninth Borough',
    at:{
      vine:['Find the auctioneer’s birthplace','The auctioneer’s mother has kept her son’s first contract in a little gold frame. One female elephant sold for ten pennyweights and two airships, delivery to be made at the moon.'],
      brass:['Count the great links in the foundry','They melted down the chains before you arrived. The man who did it shows you his commission. He cannot read. His mark, next to the king’s, is a little bowl of soup.']
    },
    boon:'Get your hands on a spare collar. Carry one more freight.'
  },
  star:{
    goal:'The moon chart · The Blue Stair or the Pale Reach',
    at:{
      sky:['Fit a lens into the empty socket of the moon','On the mountains of the moon a small herd moves in a circle, tethered by the ankles. One of the posts has been torn clean out of the ground.'],
      frost:['Go inside the tallest tusk','The pilgrim at the very tip draws a line of warm oil on your palm. “One circuit down here for every month up there. If they ever stop walking, down comes the moon.”']
    },
    boon:'Know where to put your feet. Travel one hour faster.'
  }
}
export const hints={
  heart:{
    light:'Take one less food per march. Sleep aboard in the open air.',
    deep:'Take two less water per march.',
    swift:'Cross in two fewer hours.',
    true:'Double the silver at a freight delivery.',
    many:'Take two more freight. Old freight stays aboard if you withdraw this word.',
    hush:'Ignore a storm and cross in half the usual guard, rounded down.'
  },
  feet:{
    light:'Jump over one stop along the stampede circuit in either direction.',
    deep:'Collect two water on arrival.',
    swift:'Shorten the crossing by two hours. Keep ahead of the stampede.',
    true:'Use hidden roads to any stockade you’ve built.',
    many:'Take two less food per march.',
    hush:'Pass without moving the runaway. A bell you’ve laid still holds.'
  },
  tusk:{
    light:'Sweep two guard off every toll.',
    deep:'Pick up two food on arrival.',
    swift:'Retake two guard on arrival.',
    true:'A bell in the road holds the runaway for two extra marches.',
    many:'Load two baskets for one payment if you have room.',
    hush:'Slip through all guard posts without paying.'
  }
}
export const names={heart:'Heart',feet:'Feet',tusk:'Tusks'}
