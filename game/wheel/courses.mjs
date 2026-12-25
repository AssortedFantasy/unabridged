// Hand laid courses. A reverse meeting also reverses climbs but keeps wind.
const course=(name,road,desc,landmarks,goal=0)=>({name,legs:road.split(' '),desc,landmarks:landmarks.split('|'),goal})
export const courses={
  cork:course('The Corks','d3=0 d2=7 s1+0 d3-0 d2=6',
    'Two cork oaks a hundred yards apart. The last man to round the second without hitting the first gets his name carved in the bark.',
    'The starters take hold of the rail.|A branch brushes the yardarm.|Woodsmoke blowing straight down the hill.|The lower gate flies by.|A little boy holds out a knife for the winner.'),
  dune:course('The Golden Girls','s3+0 s4-7 d0=0 s2+6 s3-0 d1=5',
    'The three walking dunes have been trying to get to the sea for about a thousand years. This morning the smallest overtook her sister.',
    'The top slips downward under your feet.|Sand runs off the crest like hair down a shoulder.|You hit a pocket of utter stillness.|The amber stripe leads up to the top of the second.|She shivers. Somewhere under the boat a whole village falls over.|Half the crowd is still trying to get here.'),
  jetty:course('Low Water Trophy','p3=7 y2-6 y1=0 d3=0 y3+5 p4=0',
    'Out along the long pier, back under it at low water. The lamp crew bets on how many masts they will have to cut free.',
    'Warehouses close in on both sides.|The pier has a hinge here.|Saltweed flicks your toes.|Fishermen draw their nets up against the joists.|A sharp climb out by the net loft.|Clear of the houses, the canvas fills with a bang.'),
  axle:course('Potters’ Hill','p1+0 a2+8 p0=4 b3-0 a3-6 p2=4',
    'The urns lining the descent are all cracked seconds. Nobody wants the ashes of a champion spilled across the road.',
    'The pottery girls wave wet hands.|Pale dust rises in little flags.|The weather vane hangs limp.|The bones of the old road show through.|Someone has stretched a banner across the turn.|The last hedge is made of china.'),
  pans:course('Forty White Miles','t2=0 t3=0 t2=8 t0=5 t1=0 t4=0 t3=0',
    'The salt pan holds a second fleet upside down. Head for the point where the two red sails touch.',
    'First the surface crackles.|It changes to a steady ringing.|The horizon begins to curve.|You can hear the other skippers swallowing.|At the windward mark two salt statues stare out to sea.|The white fleets exchange places.|The wheel rims shine like new coins.'),
  fire:course('The Ash Banquet','d4+0 f3-8 f2=5 b1=0 f3+7 f4-0 d0=6',
    'There is a roast laid on at the far end. By tradition every boat carries a potato in the axle box.',
    'Six dinners and a bottle ride past in a service cart.|Under the crust something red and lovely is running uphill.|The fire leans away from you.|A little trail of smoke points to the rim.|The runners climb on their hands.|The smell of rosemary, unmistakable.|The cooks applaud with iron tongs.'),
  ice:course('Horseshoe Lake','n2=0 i3=6 i1=5 i4=8 i3=4 n2+0 i3-7',
    'All the way round a frozen oxbow, once through the narrows between the old cavalrymen. Both men and horses are very well preserved.',
    'Camp smoke blows flat over the snow.|The horses canter under your feet.|Gaps in the ice sing in four parts.|The back straight is a single sheet of blue.|Copper coins on the eyes of the riders.|A ridge of snow taps the bottom of the punt.|The ice road groans, a long slow question.'),
  fair:course('Six Bells Market','p2+0 p0=5 y3-5 p2=4 y1=0 p4=5 p0=4',
    'The old city grants the right of way once a year. Some stallholders insist that the sheds should move with the traffic.',
    'Weavers, the smell of hot dye.|In the tannery lane a skin tries to get aboard.|A bridge counterweights itself with a boatload of cabbages.|Every apple in the street rolls to one side.|The spice road makes you sneeze.|Five fish on a board, all priceless.|The bells drown out the haggling.'),
  mirror:course('The Estimable Cup','g4=8 g3=7 h1+0 g0-6 g3=0 g1=4 g4=0 d2=0',
    'The oldest cup on wheels is run through a forest reflected in the ground. The judges carry little white rods for beating away the reflections of birds.',
    'Your keel brushes the tips of the firs.|On your left the other you is working the tiller with the wrong hand.|A sudden hill of very real heather.|Root tips break the surface like knuckles.|Ahead a man on a ladder polishes the road.|A bird flies through your shadow.|Three judged miles and a little bit more.|A ring of people stands in the sun.'),
  storm:course('Window of the Storm','h2=0 r4+7 m1=0 r0=5 h4-0 m4=8 r2=5',
    'Velvet wants to put an old argument to bed. Race the width of a thunderhead while the flag above the hearse is still dry.',
    'The air has a taste of copper.|A sole oak wears a ragged crown of light.|Mud sucks both hands down.|For a moment everything is yellow.|The far side breaks open.|The whole field slides sideways together.|Behind you the hill is still lit.',52),
  low:course('The Bread Run','p3=0 y2=6 y1=5 d4=0 p0=4',
    'Carry a tray of warm buns to the lighthouse. The path ends at the kitchen door. The cook requires a finish at speed five or below.',
    'The tray balances neatly on your knees.|The lighthouse steps are slick.|The rail comes to a sudden end.|You can smell the glaze starting to run.|A cook waits with her apron open.',29),
  irons:course('The Ten Ton Bet','a2+0 b3-0 a3=6 b4-7 t2=0 s1+6 d3=0',
    'Hester has put a stack of old irons under the seat. The axles must survive the run without a breakdown. Two speed lost, two timber gained.',
    'The irons clank together.|The old ribs make a xylophone of your hull.|A stack starts to rock.|The hill comes away in chunks.|Salt picks out the cracks in the rim.|The wheels sink to the hub.|Hester has her arm in the air.',44),
  cut:course('Hundredth Mile','s3=0 t4=0 t3=0 t1=0 s4=8 t4-0',
    'Finn wants to take an accurate measurement of speed at the north trap. Cross the last stripe at fourteen or more.',
    'First pair of stakes.|The mast has a voice of its own.|The needle taps the glass.|Something silver goes by at knee height.|The last turn is a single footprint.|Finn runs with you for an impossible instant.',56),
  rings:course('Box the Compass','d0=0 d1=0 d2=8 d3=7 d4=0 d1=0',
    'Little Jud has memorised his father’s flag book. Call six different orders in six sectors to show the boy how it works.',
    'White rag, still air.|Red to the face.|Two blue triangles.|Black and gold downwind.|The ragged green of a storm.|A shirt on a stick stands in for the last one.',34),
  mule:course('The Common Race','h2=0 m1=5 s3+0 a4-6 p3=0 d0=4 t3=0',
    'An open road meeting. Every yard lends out exactly the same ship. Punt, lug sail, ash hoops, clock drum. No passengers or sponsors.',
    'The flags are old nightshirts.|A pig starts off smartly in the lead.|The first footpath joins the road.|From a ridge comes the long hiss of kettles.|Every window is open.|The judge is standing on a barrel.|The whole hillside empties onto the track.'),
  bell:course('Night Mail','t2=0 t3=0 a0=7 d3=0 b4=6 y2=5 y3=0',
    'The railway mail goes through three tunnels to reach the coast. You are to go over the top and beat the whistle to the harbour.',
    'Your lamp skates on the salt.|The whistle comes once from the left.|A flash of fire in a cutting.|You sail straight over the signal box.|The road sounds hollow.|A queue of handcarts breaks ranks.|A green light comes bobbing down the wharf.',58)
}
// Most landmarks can be met from either direction. Keep starts, finishes
// and descriptions of climbing or descending tied to the actual sector.
courses.cork.back={0:'The boy with the knife cuts the cord that holds you.',4:'The starters have climbed the rail to see who makes it home.'}
courses.dune.back={0:'The crowd parts at a blast of the horn.',2:'Down the amber stripe on the back of the second dune.',5:'The smallest dune gets to the flag a wheel ahead of you.'}
courses.jetty.back={0:'The lamp crew whistles you off from the end of the pier.',1:'A sharp drop by the net loft.'}
courses.axle.back={0:'A lane through two ranks of china opens at the bell.'}
courses.pans.back={0:'The old wheel marks run straight under you.',6:'The last thin crust snaps shut over the ruts.'}
courses.fire.back={0:'Iron tongs strike a copper pot and the fleet pulls out.',2:'A line of runners comes tumbling down beside you.',6:'The dinners are gone. The potato in the axle is ready.'}
courses.ice.back={0:'The starters sound the ice with two long spears.'}
courses.fair.back={0:'At the sixth bell the stallholders throw back their awnings.'}
courses.mirror.back={0:'The ring of onlookers breaks open at the flag.',1:'The first mile runs through a patch of blue sky.',5:'Down the heel of a hill covered in very real heather.'}
export const cups={
  reed:{name:'The Reed Plate',tracks:['cork','dune','jetty'],field:['red','fen'],prize:16,part:'spring',gift:'Bowed spokes'},
  kiln:{name:'The Founders’ Chain',tracks:['axle','pans','fire'],field:['red','mill','fen'],prize:24,part:'hose',gift:'White hose'},
  queen:{name:'The Crown on Wheels',tracks:['ice','fair','mirror'],field:['blue','mill','red','fen'],prize:40,part:'leaf',gift:'Morrow leaf'}
}
export const drivers={
  red:{name:'Bette',yard:'Redjaw',boat:'Daughter of Thunder',build:['cross','tent','basket','pump','level'],risk:0.35,voice:'“If you bend it I can straighten it. Can you say that about a horse?”'},
  mill:{name:'Jo',yard:'Cold Iron',boat:'Forty Feet',build:['punt','mill','twin','drum','tail'],risk:1,voice:'“A gust at the fifth pylon and a lull at the third. I can give you the time to a minute.”'},
  blue:{name:'Ado',yard:'Morrow',boat:'Possibly',build:['leaf','blue','spur','foot','level'],risk:0.65,voice:'“No, I’m just holding the boat for Mother. I’ll get one of my own when I’ve paid for this one.”'},
  fen:{name:'Don',yard:'Free Wheelers',boat:'It Will Pass',build:['lug','fan','ash','jack','level'],risk:1.8,voice:'“Been driving since I was six. I’d like to stop some day and meet a few people.”'}
}
export const trials=['low','irons','storm','cut','rings','bell']
export const ships=['Willow Wren','The Dry Kiss','Big June','Mind the Dog','The Bent Penny','A Small Mistake']
