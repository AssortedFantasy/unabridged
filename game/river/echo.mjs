// One generation between the action and its visible consequence. The last
// four are read on the return. Visits in the current draft are never facts.
const later=[
  [
    'The wheel of the burnt haywain is a table in the auction room now. Three families hold an equal interest in the hole at its centre.',
    'The men who came to measure the willow wood found that every house in the town had a dog. They have sent to the mainland for a surveyor with no sense of smell.',
    'Under the millstone at the bottom of the river a small bank of silt is rising. They have already sold the fishing rights on either side.',
    'The widow’s great milk pot serves as a bell. You can hear it all over the water calling the lots to sale.'
  ],
  [
    'Up in the old net between the houses the children have hung a hundred little tin mugs. When it rains you can hear every note in the scale.',
    'The cider pier is a hospital now. It has been twenty-eight years since anyone drank the stuff and the patients still complain of a headache.',
    'No gulls came back. The little crabs on the mud have had to grow quite large to get through all the work that gulls used to do.',
    'The beadle is an old man. He spends an hour each day at the corner where the queue broke, describing the pattern on a very particular stocking.'
  ],
  [
    'An old jam jar has broken at the back of the free kitchen. For a mile round they are finding silver scales among the potatoes.',
    'The missing teeth of the brass comb have turned up on the breasts of half the officers of the new regiment. Awarded for distinction in the preservation of the fisheries.',
    'A mare, walking the tread of a capstan, has worn a great ring of little ponds in the earth. Every one is alive with fry.',
    'The sick wharf has sent two hundred blankets to the front. Spread out side by side, they make an almost perfect picture of a fish.'
  ],
  [
    'The watchman went to prison for playing the wrong tune. He has come out with a fine head of white hair and a good second part for the waltz.',
    'There is a footbridge between the banks made of all the pieces of the gate. Until today it has seemed a rather excessive provision for so small a stream.',
    'The two boys from the ford run the horse fair now. They still wear the same clothes. All they will let slip is that one of them used to be on the other side.',
    'They never took the battery back. Three of the gunners sell little paper bags of cherries on the glass road.'
  ],
  [
    'Set upright in its bed of sand, the mile of road has become an immense window through which you can see the bottom of the river.',
    'A lean old horse on a long rope is standing patiently up to his knees in water. He will go on pulling until you tell him to stop.',
    'The cold pipe runs to every tap on the near bank. A little spring rain and the whole street can hear something moving about in there.',
    'The woman in the front row is in charge of the booth. On the white wall by the door you can still see the marks of two hands spread as wide as they would go.'
  ],
  [
    'Under the paint there is another boat. And another. A great fleet, side by side in the thickness of a plank.',
    'The boy with the white flag grows up to make sheets. He takes a great deal of trouble over the corners.',
    'The beam of the lamp comes round once in the darkness below your belly. For an instant you can see every pebble on the bed of the Min.',
    'At the bottom of the empty bucket, a little crescent of silver. The first thing you shed.'
  ]
]
export const note=h=>h.words?'\nOn the underside of the bench, in a cramped hand, “'+h.words+'”':''
export const trace=(h,g)=>h?(h.stops||[]).map(i=>later[g][i]).join(' ')+note(h):''
export const houses=f=>new Set(f.history.map(h=>h.heir%4)).size
export const traditions=['Boll','Ott','Little','Ash']
export const family=i=>traditions[i%4]
