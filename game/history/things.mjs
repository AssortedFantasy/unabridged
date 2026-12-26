// Cabinet loans are made against casts. The donor keeps the original,
// so an object can have both a practical future and a second afterlife.
export const things=[
  {
    name:'A wheel from the mail cart',
    intro:'The head porter calls you into the stairwell. “The little iron wheels don’t fit the prams. The wooden ones do. I’ve been swapping them after dark.” In the keeper’s book, under missing, she has entered her own name.',
    ends:[
      [[4,2,null],'Wheel a patient','Beds','The wood swells in the warmth of the surgery. It is just the right size. From now on Elsel can put a bed out into the street when a new train comes. The porter crosses her name off the list of thieves.'],
      [[0,2,4],'Trace the empty rim','Roads','On the first lap of the wheel you hear the ticket man. On the second a child crying. The last turn sounds like the rumble of a summer afternoon. Every road the porter kept off the books is printed, end to end, on a small circle of air. Vea could play back the roll of missing persons with this, even after the trains have gone.']
    ],
    work:'The living wheel adds one infirmary berth before dispatch.'
  },
  {
    name:'A drinking lip',
    intro:'Ot rolls a little clay into a crescent. “A proper Queen can’t drink before we fire her. This we can put on and take off. Only reason you never see it in the portraits.” It wrinkles up into a smile in your hand.',
    ends:[
      [[5,0,3],'Give the Queen a drink','Water','You fix it firmly to the young Queen’s chin. The children troop in from every quarter with their smallest cups. A sip here and there. From now on a cup of lake water may be carried up the steps to the ovens.'],
      [[0,5,3],'Keep her first smile','Heat','A smile runs loose between the rows of pot houses. You wait for it at the door of an old woman who has lost the use of her mouth. When it gets there she goes straight out in search of someone.']
    ],
    work:'The drinking lip opens a reversible single measure between the harbour and ovens before the breach.'
  },
  {
    name:'A pup’s wooden jaw',
    intro:'An old dog with a grey muzzle brings it to you and puts it down at your feet. The back teeth are fixed with pitch. One front tooth has come loose, in exactly the way that means a shiver of delight in a dog’s face.',
    ends:[
      [[5,4,0],'Make the wordless pass','Roads','You close the jaw on a pressed leaf. A dozen wet noses come forward at once. It takes you a little while to realise they all want to carry it. Where the tooth was missing there is a space for the smell of the dog who holds it.'],
      [[5,0,4],'Let the jaw speak','Voice','The old dog tests the jaw on the back of a chair. It speaks very softly. “My boy has a blanket with a hole in it. If he won’t eat let him sleep in front of the fire.” You sit with her for a long time, writing it all down.']
    ],
    work:'The wordless pass opens an escort for the kennel dogs at the sniffing gate.'
  },
  {
    name:'A bowl for two',
    intro:'The river twins eat out of opposite sides of a shell. There is a little wall down the middle. They look very much alike when asleep, when eating and when deeply offended. They are all three in the space of a minute.',
    ends:[
      [[5,5,0],'Divide a fish','Food','The seam holds the fish still while the two knives cut it away, one on each side. The twins discover the usefulness of a quantity that has no owner. They offer you the middle.'],
      [[0,5,5],'Eat at a distance','Voice','At the bottom of the hole you see the other side of the river. A spoon comes up, quite empty, and waits. You pop a crumb into it. The twins take turns feeding an old man in the other camp until he begs them to stop.']
    ],
    work:'A divided fish can provision the crosses at Gann or a weary traveller.'
  },
  {
    name:'A left sandal',
    intro:'The midwife unwinds the grass from a little shoe that might once have fitted her hand. One of the toe loops has never been used. “It came down here with the first ashes. There were tracks going the wrong way.”',
    ends:[
      [[5,3,3],'Walk a mile in it','Beds','One foot goes down soft, the other hard. A trail of alternating prints appears over a ridge the mother has never managed to climb. In each of the prints is room to sleep the night.'],
      [[0,0,5],'Listen for a footfall','Heat','All that is left of this traveller is a succession of faint thuds. The cabinet keeper shuts her eyes. On the fourth beat she puts down her bare foot. The sound stops. “I think you have found the way back.”']
    ],
    work:'One night in the prints restores the black mother’s breath and nerve on the march.'
  }
]
export const pair=['working','echo']
export const workshop=['B','W','R','F','B']
export const showcase=['R','H','V','V','H']
export const service=(f,q)=>{
  const m=f.mounts?.[q]??-1
  return m<0?'':(m%2?showcase:workshop)[Math.floor(m/2)]
}
